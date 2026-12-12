"""Run with python tests/recital_online.py [Vite URL]. Uses a new real relay party.

The dev inspector only moves players within their current floor. Both players
ride the elevators, log their own observations and sign the report with keys.
Both Chromium processes use their own keyboards and real game/network clocks.
"""
import argparse
import asyncio
import secrets
from pathlib import Path

from playwright.async_api import async_playwright


OUT = Path('.tmp/recital-online')


async def both(pages, action):
    return await asyncio.gather(*(action(p) for p in pages))


async def wait(pages, condition, timeout=14000):
    await both(pages, lambda p: p.wait_for_function(
        '() => {const s=window.tandem().state; if(!s)throw Error("Game stopped during wait");'
        'return (' + condition + ')}', timeout=timeout))


async def inspect(pages, expression):
    states = await both(pages, lambda p: p.evaluate(
        '() => {const s=window.tandem().state; return ' + expression + '}'))
    assert states[0] == states[1], states
    return states[0]


async def travel(pages, host=None, guest=None):
    # Station numbers use the same table as waypoint guidance. Coordinate
    # pairs are hallway positions for the encounter on the second night.
    await both(pages, lambda p: p.evaluate('''async targets => {
        const {stations,walkable,nearby}=await import('./recital/game.js')
        const {upper}=await import('./recital/hotel.js')
        const s=window.tandem().state
        targets.forEach((target,i)=>{
            if(target==null)return
            const q=stations[target],p=s.p[i]
            const {x,z}=Array.isArray(target)?{x:target[0],z:target[1]}:
                q.approach || (q.suite!=null?q:{x:q.x+(i ? .5 : -.5),z:q.z+(target===6?-1:2.05)})
            if(!walkable(x,z)||upper(p)!==upper({z})||p.arrival||s.panels[i])
                throw Error('Invalid travel for P'+(i+1)+' to '+target)
            Object.assign(p,{x,z})
            if(q&&nearby(p,s)?.index!==target)throw Error('Out of reach: '+target)
        })
    }''', [host, guest]))


async def audio(pages):
    await both(pages, lambda p: p.wait_for_function('''() => {
        const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return meter.context.state==='running' && samples.some(x=>Math.abs(x)>.001)
    }'''))


async def capture(pages, label):
    if label in ('win', 'loss'):
        await both(pages, lambda p: p.locator('[data-action=again]').wait_for())
        await both(pages, lambda p: p.locator('#modal').evaluate(
            'el => Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished))'))
    await asyncio.gather(*(p.screenshot(path=OUT / f'{label}-{i+1}.jpg', quality=90)
                           for i, p in enumerate(pages)))


async def start(pages, accepting=1):
    await pages[accepting].locator('[data-action=accept]').click()
    await both(pages, lambda p: p.locator('.scene-layer').wait_for(timeout=25000))
    await wait(pages, "s.view==='intro' && !s.solo && s.clock>.8")
    seed, file, *_ = await inspect(pages, '[s.seed,s.file,s.route,s.questions,s.code,s.check,s.signs,s.changed,s.replacement]')
    for i, p in enumerate(pages):
        assert await p.evaluate("window.tandem().room==='connected'")
        assert await p.evaluate('window.tandem().active') == dict(id='recital', mode='online', me=i, seed=seed)
    print('PASS identical online setup', seed, file, flush=True)
    return file


async def lift(pages, up, check_report=False):
    floor = 'p.z>20' if up else 'p.z<20'
    site = 13 if up else 14
    await travel(pages, site, site)
    await pages[1].keyboard.press('Space')
    await wait(pages, f's.p.filter(p=>{floor}).length===1 && s.p[1].arrival!=null')
    if check_report:
        await wait(pages, 's.p[1].arrival===0')
        await travel(pages, guest=4)
        await pages[1].keyboard.press('Space')
        await wait(pages, "s.view==='walk' && s.messageTime>0 && s.message.includes('come down')")
    await pages[0].keyboard.press('Space')
    await wait(pages, f's.p.every(p=>({floor}) && !p.arrival)')
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')


async def visit(pages, photos=True):
    host, guest = pages
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='walk'")
    await both(pages, lambda p: p.keyboard.down('w'))
    await wait([host], 's.p.every(p=>p.z<4.8)')
    await both(pages, lambda p: p.keyboard.up('w'))
    await wait(pages, 's.p.every(p=>!p.moving && p.z<4.8)')
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')
    await host.keyboard.press('Space')
    await wait(pages, 's.stage===1')
    if photos:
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
        await p.keyboard.down('Space')
        await wait(pages, f"s.view==='record' && s.reading==={i} && s.clock>.5")
        await p.keyboard.up('Space')
        await pages[1-i].keyboard.press('Space')
        if not i:
            await wait(pages, "s.view==='walk' && s.dark && !s.storm")
    await wait(pages, "s.view==='storm' && s.storm && s.stage===6 && s.clock>.5")
    assert await inspect(pages, 's.collected') == route[:2]
    await wait(pages, "s.soundEvents.some(e=>e.kind==='thunder')")
    if photos:
        await audio(pages)
        await capture(pages, 'storm')
    await wait(pages, "s.view==='storm' && s.clock>1.25")
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='walk'")
    await lift(pages, True)
    print('PASS check-in, both complaints, storm, thunder and independent elevator rides', flush=True)


async def survey(pages, rooms, label=None):
    # Open both panels before answering either. The first submission must
    # leave the other player's different room and selection intact.
    await travel(pages, *(15+n for n in rooms))
    await both(pages[:len(rooms)], lambda p: p.keyboard.press('Space'))
    for i, n in enumerate(rooms):
        await wait(pages, f's.panels[{i}]?.n==={n} && s.panels[{i}].time>.3')
    if label:
        await capture(pages, label)
    picks = await inspect(pages, 's.panels.map(v=>v?.options.indexOf(s.signs[v.n]))')
    for i, n in enumerate(rooms):
        assert 0 <= picks[i] < 4
        for step in range(picks[i]):
            await pages[i].keyboard.press('d')
            await wait(pages, f's.panels[{i}]?.pick==={step+1} && !s.old[{i}]')
    for i, n in enumerate(rooms):
        await pages[i].keyboard.press('Space')
        await wait(pages, f'!s.panels[{i}] && (s.observed[{n}]===s.signs[{n}] || s.rechecked.includes({n}))')
        if i+1 < len(rooms):
            await wait(pages, f's.panels[1]?.n==={rooms[1]} && s.panels[1].pick==={picks[1]}')
    await wait(pages, '!s.miss && !s.panels.some(Boolean)')


async def rounds(pages):
    rooms = await inspect(pages, 's.check')
    assert len(set(rooms)) == 3
    await pages[1].keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'floor7')
    await pages[1].keyboard.up('Shift')
    # Let the first harmless scare play on both clients before opening panels.
    await wait(pages, 's.scareNo===1 && s.scare>0 && s.scare<1.32 && !s.damage', timeout=45000)
    await capture(pages, 'event')
    remaining = await both(pages, lambda p: p.evaluate('window.tandem().state.scare'))
    assert min(remaining) > .47, remaining
    await wait(pages, '!s.scare && !s.damage')
    await survey(pages, rooms[:2], 'surveys')
    await survey(pages, rooms[2:])
    await wait(pages, 's.stage===2 && s.check.every(n=>s.observed[n]===s.signs[n])')
    await inspect(pages, '[s.observed,s.score,s.scareNo]')
    await lift(pages, False)
    print('PASS floor 7 map, shared scare, simultaneous inspections, three logged rooms', rooms, flush=True)


async def solve(pages):
    host, guest = pages
    await travel(pages, 1, 1)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='piano'")
    await audio(pages)
    for i, p in enumerate(pages):
        await wait(pages, f's.pin==={i} && s.played===s.code[s.pin] && s.clock>s.playAt-.35')
        notes = await inspect(pages, 's.played')
        for digit in range(2, notes+1):
            await p.keyboard.press('d')
            await wait(pages, f's.digit==={digit} && !s.old[{i}]')
        await p.keyboard.press('Space')
    await wait(pages, 's.stage===3 && !s.miss')
    await travel(pages, *await inspect(pages, 's.route.slice(2)'))
    await guest.keyboard.down('Space')
    await wait(pages, 's.p[1].hintTime>0 && !s.copy && !s.cable')
    await host.keyboard.down('Space')
    await wait(pages, 's.copy>.2 && s.cable>0')
    await capture(pages, 'cooperation')
    await wait(pages, "s.view==='record' && s.collected.length===3 && s.clock>.5")
    await both(pages, lambda p: p.keyboard.up('Space'))
    rooms, observed, signs, changed = await inspect(pages, '[s.check,s.observed,s.signs,s.changed]')
    assert [n for n in rooms if signs[n] != observed[n]] == [changed]
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.stage===7")
    await lift(pages, True)
    unchanged = next(n for n in rooms if n != changed)
    await survey(pages, [unchanged, changed], 'recheck')
    await wait(pages, 's.stage===4')
    assert await inspect(pages, 's.rechecked') == [unchanged, changed]
    await lift(pages, False, check_report=True)
    await travel(pages, 4, 4)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='report'")
    await capture(pages, 'report')
    print('PASS both piano dials, simultaneous power and trace, changed room', 701+changed, flush=True)
    for question in range(2):
        await wait(pages, f's.question==={question} && s.clock>.35')
        option = await host.evaluate("""async () => {
            const {folder}=await import('./recital/game.js')
            const s=window.tandem().state
            return s.questions[s.question].options.indexOf(folder(s).questions[s.question][1])
        }""")
        assert option >= 0
        for j in range(option):
            await both(pages, lambda p: p.keyboard.press('d'))
            await wait(pages, f's.choices.every(n=>n==={j+1}) && !s.old.some(Boolean)')
        await host.keyboard.press('Space')
        await wait(pages, 's.signed[0] && !s.signed[1]')
        if question:
            await travel(pages, 6, 6)
        await guest.keyboard.press('Space')
    await wait(pages, 's.stage===5 && s.dawn>.65 && !s.miss')
    await capture(pages, 'dawn')
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='result' && s.clock>.85")
    await guest.keyboard.press('Space')
    await wait(pages, 's.end?.win && window.tandem().finished')
    await inspect(pages, '[s.end,s.t,s.collected,s.score,s.damage,s.eventId]')
    await capture(pages, 'win')
    print('PASS signed report, dawn, shared departure and identical win', flush=True)


async def loss(pages):
    await visit(pages, photos=False)
    # Split up in the hallway and stay exposed. The visitor enters opposite
    # the host, right next to the guest. Let every approach run in real time.
    await travel(pages, [15, 40], [-15, 40])
    for damage in (1, 2, 3, 4):
        await wait(pages, f's.damage==={damage} && s.distress && s.scare>0 && !s.end', timeout=70000)
        if damage < 4:
            await wait(pages, f'!s.scare && s.damage==={damage} && s.messageTime>0')
        print('PASS natural capture', damage, flush=True)
    await wait(pages, 's.damage===4 && s.end?.win===false && window.tandem().finished')
    await inspect(pages, '[s.end,s.t,s.damage,s.score,s.scareNo,s.eventId]')
    await capture(pages, 'loss')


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
    await rounds(pages)
    await solve(pages)
    await host.locator('[data-action=again]').click()
    assert await start(pages) != file
    await wait(pages, 's.score===0 && !s.damage && !s.collected.length && !s.storm && s.observed.every(n=>n===null)')
    await loss(pages)
    await guest.locator('[data-action=again]').click()
    await start(pages, accepting=0)
    await wait(pages, '!s.damage && !s.end && !s.storm && !s.rechecked.length')
    await guest.keyboard.press('Escape')
    await host.locator('[data-action=exit]').click()
    await both(pages, lambda p: p.locator('#stage').wait_for(state='hidden'))
    await both(pages, lambda p: p.locator('#members .live').wait_for())
    print('PASS active audio on both clients, rematches, loss, pause and shared exit', flush=True)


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
                p.on('pageerror', lambda e: errors.append(str(e)))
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
                    const {state:s,room,paused}=window.tandem()
                    return s ? [s.view,s.stage,s.clock,s.p,s.damage,s.scare,s.pin,s.digit,s.copy,s.check,s.observed,s.panels,s.rechecked,s.message,s.ghost,paused] : room
                }"""), flush=True)
            await capture(pages, 'failure')
            raise
        finally:
            await asyncio.gather(*(b.close() for b in browsers))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4397/')
    asyncio.run(main(parser.parse_args().url.split('#')[0].rstrip('/') + '/'))
