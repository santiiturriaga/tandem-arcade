"""Run with python tests/recital_online.py [Vite URL]. Uses a new real relay party.

Only same-floor walks are shortened via the dev inspector. Both Chromium
processes use real keyboard input, game clocks, and network delivery for
the street, lifts, conversations, paired investigations, possession, puzzles and votes.
"""
import argparse
import asyncio
import secrets
from pathlib import Path

from playwright.async_api import async_playwright


OUT = Path('.tmp/recital-online/hotel')


async def both(pages, action):
    return await asyncio.gather(*(action(p) for p in pages))


async def wait(pages, condition, timeout=14000):
    try:
        await both(pages, lambda p: p.wait_for_function(
            '() => {const s=window.tandem().state; if(!s)throw Error("Game stopped during wait");'
            'return (' + condition + ')}', timeout=timeout))
    except Exception as exc:
        raise AssertionError(f'Waiting for {condition}') from exc


async def inspect(pages, expression):
    states = await both(pages, lambda p: p.evaluate(
        '() => {const s=window.tandem().state; return ' + expression + '}'))
    assert states[0] == states[1], states
    return states[0]


async def travel(pages, host=None, guest=None):
    # Use real station approaches and reject any attempt to skip a lift.
    await both(pages, lambda p: p.evaluate('''async targets => {
        const {stations,walkable,nearby}=await import('./recital/game.js')
        const {level}=await import('./recital/hotel.js')
        const s=window.tandem().state
        targets.forEach((target,i)=>{
            if(target==null)return
            const q=stations[target],p=s.p[i]
            const {x,z}=q.approach || (q.suite!=null?q:{x:q.x+(i ? .5 : -.5),z:q.z+2.05})
            if(s.view!=='walk'||!walkable(x,z)||level(p)!==level(q)||p.arrival||s.panels[i])
                throw Error('Invalid travel for P'+(i+1)+' to '+target)
            Object.assign(p,{x,z})
            if(nearby(p,s)!==q)throw Error('Out of reach: '+target)
        })
    }''', [host, guest]))


async def audio(pages):
    await both(pages, lambda p: p.wait_for_function('''() => {
        const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return meter.context.state==='running' && samples.some(x=>Math.abs(x)>.001)
    }'''))


async def capture(pages, label):
    if label == 'win':
        await both(pages, lambda p: p.locator('[data-action=again]').wait_for())
        await both(pages, lambda p: p.locator('#modal').evaluate(
            'el => Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished))'))
    await asyncio.gather(*(p.screenshot(path=OUT / f'{label}-{i+1}.jpg', quality=90)
                           for i, p in enumerate(pages)))


async def start(pages):
    await pages[1].locator('[data-action=accept]').click()
    await both(pages, lambda p: p.locator('.scene-layer').wait_for(timeout=25000))
    await wait(pages, "s.view==='intro' && s.stage===-1 && !s.solo && s.clock>.8")
    seed, file, *_ = await inspect(pages, '[s.seed,s.file,s.route,s.code,s.check,s.signs,s.wiring,s.frequencies,s.scares]')
    for i, p in enumerate(pages):
        assert await p.evaluate("window.tandem().room==='connected'")
        assert await p.evaluate('window.tandem().active') == dict(id='recital', mode='online', me=i, seed=seed)
    assert await inspect(pages, 's.p.map(p=>[p.tool,p.lamp])') == [[0, False], [1, False]]
    print('PASS identical online setup', seed, file, flush=True)
    return file


async def lift(pages, source, destination):
    station = [13, 14, 21, 22][source]
    await travel(pages, station, station)
    await pages[1].keyboard.press('Space')
    # A guest riding alone must leave P1 on the original floor.
    await wait(pages, f'Math.abs(s.p[1].z-{40*destination})<10 && Math.abs(s.p[0].z-{40*source})<10')
    await pages[0].keyboard.press('Space')
    await wait(pages, f's.p.every(p=>Math.abs(p.z-{40*destination})<10 && !p.arrival)')
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')


async def dialogue(pages, person, label=None):
    await wait(pages, f"s.view==='dialogue' && s.reading==={person} && s.line===0")
    length = await pages[0].evaluate("""async () => {
        const {conversation}=await import('./recital/files.js')
        return conversation(window.tandem().state).lines.length
    }""")
    for line in range(length):
        await wait(pages, f"s.view==='dialogue' && s.line==={line} && s.clock>.4")
        if label and not line:
            await capture(pages, label)
        await pages[line % 2].keyboard.press('Space')
    await wait(pages, "s.view!=='dialogue'")


async def vote(pages, ending=False):
    host, guest = pages
    await wait(pages, "s.view==='choice' && s.clock>.4 && !s.signed.some(Boolean)")
    # Split the first vote (host breaks the tie for Irene). Both choose
    # the private line at dawn. A single signature never ends either vote.
    await guest.keyboard.press('d')
    await wait(pages, 's.choices[1]===1 && s.choices[0]===0')
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='choice' && s.signed[1] && !s.signed[0]")
    if ending:
        await host.keyboard.press('d')
        await wait(pages, 's.choices.every(n=>n===1) && s.signed[1]')
    await capture(pages, 'verdict' if ending else 'promise')
    await host.keyboard.press('Space')


async def visit(pages):
    host, guest = pages
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.stage===-1")
    await capture(pages, 'street')
    await both(pages, lambda p: p.keyboard.down('w'))
    await wait([host], 's.p.every(p=>p.z< -44.4)')
    await both(pages, lambda p: p.keyboard.up('w'))
    await wait(pages, 's.p.every(p=>!p.moving && p.z< -44.4)')
    await guest.keyboard.press('Space')
    await wait(pages, 's.p[1].z>0 && !s.p[1].arrival && s.p[0].z< -40 && s.stage===-1 && !s.entered')
    await capture(pages, 'entrance')
    await host.keyboard.press('Space')
    await wait(pages, 's.entered && s.stage===0 && s.p.every(p=>!p.arrival)')
    await both(pages, lambda p: p.keyboard.down('w'))
    await wait([host], 's.p.every(p=>p.z<4.8)')
    await both(pages, lambda p: p.keyboard.up('w'))
    await wait(pages, 's.p.every(p=>!p.moving && p.z<4.8)')
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')
    await host.keyboard.press('Space')
    await dialogue(pages, -1, 'clerk')
    await wait(pages, 's.stage===1')
    await guest.keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'map')
    await guest.keyboard.up('Shift')
    await wait(pages, '!s.p[1].map')
    await travel(pages, guest=13)
    await guest.keyboard.press('Space')
    await wait(pages, 's.p[1].hintTime>0 && s.p[1].z<20 && !s.storm')
    route = await inspect(pages, 's.route')
    await travel(pages, *route[:2])
    for i, p in enumerate(pages):
        await p.keyboard.press('Space')
        await dialogue(pages, i, ['irene', 'victor'][i])
        if not i:
            await wait(pages, "s.view==='walk' && s.heard[0] && !s.heard[1] && !s.storm")
    await wait(pages, "s.view==='storm' && s.heard.every(Boolean) && s.storm && s.stage===8 && !s.power")
    await wait(pages, "s.soundEvents.some(e=>e.kind==='thunder')")
    await audio(pages)
    await capture(pages, 'storm')
    await wait(pages, 's.clock>1.25')
    await guest.keyboard.press('Space')
    await vote(pages)
    await wait(pages, "s.view==='walk' && s.trust===0")
    print('PASS street, separate entry, check-in, map, both interviews, thunder and split vote', flush=True)


async def basement(pages):
    host, guest = pages
    await lift(pages, 0, 2)
    await capture(pages, 'basement')
    await wait(pages, 's.p.every(p=>p.lamp)')
    await guest.keyboard.down('f')
    await wait(pages, '!s.p[1].lamp && s.p[0].lamp')
    await guest.keyboard.up('f')
    await wait(pages, '!s.p[1].toolHeld')
    await travel(pages, 25, 24)
    await host.keyboard.press('Space')
    await wait(pages, "s.panels[0]?.view==='breaker' && s.panels[0].time>.3")
    await host.keyboard.press('Space')
    await wait(pages, 's.p[0].hintTime>0 && !s.breakers.some(Boolean) && !s.schematic')
    await guest.keyboard.press('Space')
    await wait(pages, "s.panels[1]?.view==='chart' && s.panels[0]?.view==='breaker' && s.schematic")
    await capture(pages, 'wiring')
    wiring = await inspect(pages, 's.wiring')
    for j, on in enumerate(wiring):
        if j:
            await host.keyboard.press('d')
            await wait(pages, f's.breakerPick==={j} && !s.old[0]')
        if on:
            await host.keyboard.press('Space')
            await wait(pages, f's.breakers[{j}]')
        if not any(wiring[j+1:]):
            break
        await wait(pages, "s.panels[1]?.view==='chart' && !s.power")
    await wait(pages, 's.stage===6 && s.power===1 && !s.panels.some(Boolean)')
    assert await inspect(pages, 's.breakers') == wiring
    await capture(pages, 'restored')
    print('PASS independent lift, chart interlock, paired breaker panel and lights', wiring, flush=True)


async def survey(pages, n, first):
    host, guest = pages
    await travel(pages, 15+n, 15+n)
    await both(pages, lambda p: p.keyboard.press('Space'))
    await wait(pages, f"s.panels.every(v=>v?.view==='survey' && v.n==={n} && v.time>.3)")
    if first:
        await capture(pages, 'surveys')
    pick = await inspect(pages, 's.panels[1].options.indexOf(s.signs[s.panels[1].n])')
    assert 0 <= pick < 4
    for step in range(pick):
        await guest.keyboard.press('d')
        await wait(pages, f's.panels[1]?.pick==={step+1} && !s.old[1]')
    if first:
        # A correct photograph without the lamp cannot identify the disturbance.
        await guest.keyboard.press('Space')
        await wait(pages, 's.panels[1]?.wait && !s.panels[1].identified && !s.miss')
    await host.keyboard.down('Space')
    await wait(pages, 's.panels[0]?.beam>=.9 && !s.panels[1].identified')
    await guest.keyboard.press('Space')
    if first:
        await wait(pages, 's.panels[1]?.identified && s.panels[1].repair>.1 && !s.fixed.length')
        await capture(pages, 'repair')
    await wait(pages, f'!s.panels.some(Boolean) && s.fixed.includes({n}) && !s.signs[{n}] && !s.miss')
    await host.keyboard.up('Space')


async def rounds(pages):
    await lift(pages, 2, 1)
    rooms, signs = await inspect(pages, '[s.check,s.signs]')
    assert len(set(rooms)) == 3 and all(signs[n] for n in rooms)
    await pages[1].keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'floor7')
    await pages[1].keyboard.up('Shift')
    await wait(pages, '!s.p[1].map')
    # Stay in the open at the lift. Let the visitor cross the whole hall
    # in real time, then check that both players can continue after a scare.
    await wait(pages, 's.scare>0 && s.scare<1.4 && s.distress && !s.end', timeout=65000)
    kind = await inspect(pages, 's.scareKind')
    await capture(pages, 'scare')
    await wait(pages, "!s.scare && s.view==='walk' && s.stage===6 && !s.end")
    print('PASS shared hallway scare and recovery', kind, flush=True)
    for j, room in enumerate(rooms):
        await survey(pages, room, j == 0)
    await wait(pages, 's.stage===2 && !s.signs.some(Boolean)')
    fixed, observed = await inspect(pages, '[s.fixed,s.observed]')
    assert fixed == rooms and all(observed[n] == signs[n] for n in rooms)
    print('PASS paired lamp and camera repairs', [701+n for n in rooms], flush=True)


async def piano(pages):
    host, guest = pages
    await lift(pages, 1, 0)
    await travel(pages, host=1)
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.messageTime>0 && s.message.includes('Meet your party')")
    await travel(pages, guest=1)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='piano'")
    await audio(pages)
    for i, p in enumerate(pages):
        await wait(pages, f's.pin==={i} && !s.armed && !s.played && s.clock>.35')
        await pages[1-i].keyboard.press('Space')
        await wait(pages, f's.pin==={i} && s.armed && s.played===s.code[s.pin] && s.clock>s.playAt-.35')
        notes = await inspect(pages, 's.played')
        assert 1 <= notes <= 4
        for digit in range(2, notes+1):
            await p.keyboard.press('d')
            await wait(pages, f's.digit==={digit} && !s.old[{i}]')
        await capture(pages, f'dial{i+1}')
        await p.keyboard.press('Space')
    await wait(pages, "s.view==='possession' && s.stage===7 && s.pin===2 && !s.miss")
    print('PASS both piano dials', await inspect(pages, 's.code'), flush=True)


async def possession(pages):
    host, guest = pages
    await wait(pages, "s.possession.phase==='arrival' && s.possession.clock>1")
    await capture(pages, 'arrival')
    await wait(pages, "s.possession.phase==='hold'")
    aim = await inspect(pages, 's.possession.aim')
    assert aim in (0, 2)
    await guest.keyboard.press('Space')
    await wait(pages, "s.possession.early && !s.possession.light && s.possession.phase==='hold'")
    await host.keyboard.press('d' if aim == 0 else 'a')
    await wait(pages, 's.possession.aim===1 && !s.old[0]')
    await host.keyboard.down('Space')
    await wait(pages, "s.possession.light>=.9 && s.possession.phase==='hold'")
    await capture(pages, 'possession')
    await guest.keyboard.press('Space')
    await wait(pages, "s.possession.phase==='release'")
    await host.keyboard.up('Space')
    await wait(pages, 's.possession.progress>.4')
    await capture(pages, 'release')
    await wait(pages, "s.view==='walk' && s.possession.progress===1 && !s.miss")
    print('PASS early shutter rejected, centered lamp and camera release', flush=True)


async def corridor(pages):
    host, guest = pages
    await lift(pages, 0, 1)
    await travel(pages, 28, 28)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='corridor' && s.loop.phase==='walk'")
    await host.keyboard.down('w')
    await wait(pages, "s.loop.phase==='look' && s.loop.pass===0", timeout=30000)
    await capture(pages, 'original')
    previous = await inspect(pages, 's.loop.now')
    changes = []
    for number in range(1, 4):
        await wait(pages, f"s.loop.phase==='look' && s.loop.pass==={number}", timeout=35000)
        before, now = await inspect(pages, '[s.loop.before,s.loop.now]')
        assert before == previous
        # Derive the answer from the difference between two passes.
        answer = [1, 2, 4].index(before ^ now)
        changes.append(['poster', 'clock', 'portrait'][answer])
        previous = now
        i = number % 2
        player = pages[i]
        await player.keyboard.down('Shift')
        await wait(pages, f's.loop.photo[{i}] && !s.loop.photo[{1-i}]')
        await capture(pages, f'compare{number}')
        await player.keyboard.up('Shift')
        await wait(pages, '!s.loop.photo.some(Boolean)')
        if answer != 1:
            await host.keyboard.press('a' if answer == 0 else 'd')
        await wait(pages, f's.loop.picks[0]==={answer} && s.loop.picks[1]===1')
        await host.keyboard.press('Space')
        await wait(pages, f"s.loop.phase==='look' && s.loop.locked==={answer} && s.loop.operator===0")
        await guest.keyboard.press('Space')
        phase = 'escape' if number == 3 else 'turn'
        await wait(pages, f"s.loop.phase==='{phase}' && s.loop.who===1 && !s.miss")
    await host.keyboard.up('w')
    await dialogue(pages, 2, 'tenant')
    await wait(pages, "s.view==='walk' && s.stage===9 && s.seal")
    print('PASS personal photographs and all three corridor changes', changes, flush=True)


async def rooftop(pages):
    host, guest = pages
    await lift(pages, 1, 3)
    await capture(pages, 'roof')
    await travel(pages, 26, 26)
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.messageTime>0 && s.message.includes('beacon')")
    await travel(pages, guest=27)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='transmit' && s.clock>.35")
    frequencies = await inspect(pages, 's.frequencies')
    for i, channel in enumerate(frequencies):
        for step in range(1, channel+1):
            await pages[i].keyboard.press('d')
            await wait(pages, f's.tuning[{i}]==={step} && !s.old[{i}]')
        if not i:
            await wait(pages, '!s.tuning[1] && !s.beacon')
            await capture(pages, 'radio')
    await wait(pages, "s.view==='choice' && s.beacon===1")
    assert await inspect(pages, 's.tuning') == frequencies
    await vote(pages, ending=True)
    await wait(pages, "s.view==='result' && s.stage===5 && s.verdict===1 && s.dawn>.65 && !s.miss")
    await capture(pages, 'dawn')
    # The engine used to freeze this frame before “Space  Check out”
    # appeared. Look for its bright text on the HUD, above the WebGL sky.
    prompts = await both(pages, lambda p: p.locator('#game').evaluate("""canvas => {
        const w=canvas.width,h=canvas.height
        const pixels=canvas.getContext('2d').getImageData(.78*w,.89*h,.18*w,.06*h).data
        let lit=0
        for(let i=0;i<pixels.length;i+=4)
            if(pixels[i]>200 && pixels[i+1]>170 && pixels[i+3]>150)lit++
        return lit
    }"""))
    assert min(prompts) > 40, f'Missing checkout prompt: {prompts}'
    await guest.keyboard.press('Space')
    await wait(pages, 's.end?.win && window.tandem().finished')
    end, _, score, *_ = await inspect(pages, '[s.end,s.t,s.score,s.eventId,s.fixed,s.observed,s.trust,s.verdict]')
    assert end['title'] == 'A private line' and score > 0
    await capture(pages, 'win')
    print('PASS paired radio and beacon', frequencies, 'shared ending', end['title'], score, 'points', flush=True)


async def run(pages, base):
    host, guest = pages
    url = base + '#party=' + secrets.token_urlsafe(18) + '&game=recital'
    await host.goto(url, wait_until='networkidle')
    await host.locator('#members').get_by_text('Party 1/2').wait_for(timeout=25000)
    await guest.goto(url, wait_until='networkidle')
    await both(pages, lambda p: p.locator('#members .live').wait_for(timeout=25000))
    await host.locator('.play[data-game=recital]').click()
    file = await start(pages)
    # Tap the real master bus without altering playback or the system volume.
    await both(pages, lambda p: p.evaluate("""async () => {
        const {music}=await import('./lib/audio.js')
        window.meter=music((ctx,master)=>master.connect(ctx.createAnalyser()))
    }"""))
    await audio(pages)
    await capture(pages, 'intro')
    await visit(pages)
    await basement(pages)
    await rounds(pages)
    await piano(pages)
    await possession(pages)
    await corridor(pages)
    await rooftop(pages)
    reports = await both(pages, lambda p: p.evaluate(
        "JSON.parse(localStorage.getItem('tandem.profile.v1')).hotelReports"))
    assert reports == [[file], [file]], reports
    await host.locator('[data-action=again]').click()
    assert await start(pages) != file
    await wait(pages, 's.score===0 && !s.fixed.length && !s.storm && !s.entered && !s.end && !s.seal && '
               's.trust===-1 && s.verdict===-1 && !s.breakers.some(Boolean) && !s.tuning.some(Boolean) && '
               's.observed.every(n=>n===null) && !s.heard.some(Boolean)')
    await guest.keyboard.press('Escape')
    await wait(pages, 'window.tandem().paused')
    await host.locator('[data-action=exit]').click()
    await both(pages, lambda p: p.locator('#stage').wait_for(state='hidden'))
    await both(pages, lambda p: p.locator('#members .live').wait_for())
    print('PASS audio, saved progress, fresh rematch, guest pause and shared exit', flush=True)


async def main(base):
    OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    heartbeat = [asyncio.Event(), asyncio.Event()]
    async with async_playwright() as pw:
        browsers = [await pw.chromium.launch(headless=True, args=['--enable-gpu']) for _ in range(2)]
        pages = [await b.new_page(viewport={'width':1152, 'height':648}) for b in browsers]
        try:
            for i, p in enumerate(pages):
                p.set_default_timeout(14000)
                p.on('framenavigated', lambda frame, n=i: print(f'P{n+1} navigation', flush=True))
                # Leave broker traffic untouched and avoid Vite hot reloads during a match.
                await p.route_web_socket(base.replace('http','ws',1) + '**', lambda socket: None)
                p.on('pageerror', lambda e, n=i: errors.append(f'P{n+1} {e}'))
                p.on('console', lambda m, n=i: errors.append(f'P{n+1} {m.text[:400]}')
                     if 'continuing in 2D' in m.text or 'switched to 2D' in m.text else None)
                p.on('websocket', lambda ws, event=heartbeat[i]: ws.on(
                    'framereceived', lambda data: event.set() if data == b'\xd0\x00' else None))
            await run(pages, base)
            # MQTT PINGRESP is emitted every 18 seconds on the live relay.
            await asyncio.wait_for(asyncio.gather(*(event.wait() for event in heartbeat)), timeout=20)
            assert not errors, errors
            print('PASS relay heartbeats on both browsers, no page errors')
        except Exception:
            print(errors, flush=True)
            for p in pages:
                print(await p.evaluate("""() => {
                    const {state:s,room,paused}=window.tandem?.()||{}
                    return s ? [s.view,s.stage,s.clock,s.p,s.reading,s.line,s.trust,s.verdict,s.signed,s.choices,
                        s.breakers,s.wiring,s.check,s.fixed,s.panels,s.pin,s.digit,s.armed,s.possession,s.loop,s.tuning,s.frequencies,
                        s.message,s.scare,s.ghost,paused] : room
                }"""), flush=True)
            await capture(pages, 'failure')
            raise
        finally:
            await asyncio.gather(*(b.close() for b in browsers))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4397/')
    asyncio.run(main(parser.parse_args().url.split('#')[0].rstrip('/') + '/'))
