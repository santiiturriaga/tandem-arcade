"""Run with python tests/recital_online.py [Vite URL]. Uses a new real relay party.

The dev inspector skips travel between rooms and stages encounters.
Both Chromium processes use their own keyboards and real game/network clocks.
"""
import argparse
import asyncio
import secrets
from pathlib import Path

from playwright.async_api import async_playwright


OUT = Path('.tmp/recital-online')
ENCOUNTER = """
    s.dark=true;s.night=6
    Object.assign(s.ghost,{mode:'search',x:s.p[0].x,z:s.p[0].z})
"""


async def both(pages, action):
    return await asyncio.gather(*(action(p) for p in pages))


async def wait(pages, condition):
    await both(pages, lambda p: p.wait_for_function(
        '() => {const s=window.tandem().state; return s && (' + condition + ')}'))


async def inspect(pages, expression):
    states = await both(pages, lambda p: p.evaluate(
        '() => {const s=window.tandem().state; return ' + expression + '}'))
    assert states[0] == states[1], states
    return states[0]


async def stage(pages, code):
    await both(pages, lambda p: p.evaluate('''async () => {
        const {desks}=await import('./recital/game.js')
        const s=window.tandem().state
        const place=(i,k)=>Object.assign(s.p[i], {
            x:desks[k].x+(i ? .5 : -.5), z:desks[k].z+(k===6 ? -1 : 2.05)
        })
        ''' + code + '}'))


async def capture(pages, label):
    if label in ('win', 'loss'):
        await both(pages, lambda p: p.locator('[data-action=again]').wait_for())
        await both(pages, lambda p: p.locator('#modal').evaluate(
            'el => Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished))'))
    await asyncio.gather(*(p.screenshot(path=OUT / f'{label}-{i+1}.jpg', quality=90)
                           for i, p in enumerate(pages)))


async def start(pages):
    host, guest = pages
    await guest.locator('[data-action=accept]').click()
    await both(pages, lambda p: p.locator('.scene-layer').wait_for(timeout=25000))
    await wait(pages, "s.view==='intro' && !s.solo && s.clock>.8")
    seed, file, *_ = await inspect(pages, '[s.seed,s.file,s.route,s.questions,s.code]')
    for i, p in enumerate(pages):
        assert await p.evaluate("window.tandem().room==='connected'")
        assert await p.evaluate('window.tandem().active') == dict(id='recital', mode='online', me=i, seed=seed)
    print('PASS identical online setup', seed, file, flush=True)
    return file


async def visit(pages):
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
    await guest.keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'map')
    await guest.keyboard.up('Shift')
    await wait(pages, '!s.p[1].map')
    await stage(pages, 'place(0,s.route[0]);place(1,s.route[1])')
    for i, p in enumerate(pages):
        await p.keyboard.down('Space')
        await wait(pages, f"s.view==='record' && s.reading==={i} && s.clock>.5")
        await p.keyboard.up('Space')
        if i:
            # One real capture on the first walk tick after closing the card.
            await stage(pages, 'place(0,1);place(1,1);' + ENCOUNTER)
        await pages[1-i].keyboard.press('Space')
        await wait(pages, "s.view==='walk' && s.dark")
    await wait(pages, 's.damage===1 && s.scareNo===1 && s.scare>0 && s.scare<1.32')
    await capture(pages, 'event')
    remaining = await both(pages, lambda p: p.evaluate('window.tandem().state.scare'))
    assert min(remaining) > .47, remaining
    await wait(pages, 's.scare===0 && s.damage===1 && s.messageTime>0')
    await inspect(pages, '[s.collected,s.message,s.damage,s.score,s.scareNo]')
    print('PASS movement, guest map, two records, overlapping event and recovery', remaining, flush=True)


async def solve(pages):
    host, guest = pages
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='piano'")
    for i, p in enumerate(pages):
        await wait(pages, f's.pin==={i} && s.played===s.code[s.pin] && s.clock>s.playAt-.35')
        notes = await inspect(pages, 's.played')
        for digit in range(2, notes+1):
            await p.keyboard.press('d')
            await wait(pages, f's.digit==={digit} && !s.old[{i}]')
        await p.keyboard.press('Space')
    await wait(pages, 's.stage===3 && !s.miss')
    await stage(pages, 'place(0,s.route[2]);place(1,s.route[3])')
    await guest.keyboard.down('Space')
    await wait(pages, 's.p[1].hintTime>0 && !s.copy && !s.cable')
    await host.keyboard.down('Space')
    await wait(pages, 's.copy>.2 && s.cable>0')
    await capture(pages, 'cooperation')
    await wait(pages, "s.view==='record' && s.collected.length===3 && s.clock>.5")
    await both(pages, lambda p: p.keyboard.up('Space'))
    await stage(pages, 'place(0,4);place(1,4)')
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk'")
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='report'")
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
            await stage(pages, 'place(0,6);place(1,6)')
        await guest.keyboard.press('Space')
    await wait(pages, 's.stage===5')
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='result' && s.clock>.85")
    await guest.keyboard.press('Space')
    await wait(pages, 's.end?.win && window.tandem().finished')
    await inspect(pages, '[s.end,s.t,s.collected,s.score,s.damage,s.eventId]')
    await capture(pages, 'win')
    print('PASS alternating dials, simultaneous hold, signed report and identical win', flush=True)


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
    await both(pages, lambda p: p.wait_for_function("""() => {
        const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return meter.context.state==='running' && samples.some(x=>Math.abs(x)>.001)
    }"""))
    await capture(pages, 'intro')
    await visit(pages)
    await solve(pages)
    await host.locator('[data-action=again]').click()
    assert await start(pages) != file
    await wait(pages, 's.score===0 && !s.damage && !s.collected.length')
    await stage(pages, ENCOUNTER)
    await host.keyboard.press('Space')
    # Queue the next encounter while both simulations are in the same cut.
    # The game itself increments damage and decides when the shift is over.
    for damage in (1, 2):
        await wait(pages, f's.damage==={damage} && s.scare>0 && !s.end')
        await stage(pages, ENCOUNTER)
    await wait(pages, 's.damage===3 && s.end?.win===false && window.tandem().finished')
    await inspect(pages, '[s.end,s.t,s.damage,s.score]')
    await capture(pages, 'loss')
    await guest.locator('[data-action=again]').click()
    await host.locator('[data-action=accept]').click()
    await wait(pages, "s.view==='intro' && s.clock>.6 && !s.damage && !s.end")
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
                    return s ? [s.view,s.stage,s.clock,s.p,s.damage,s.scare,s.pin,s.digit,s.copy,paused] : room
                }"""), flush=True)
            await capture(pages, 'failure')
            raise
        finally:
            await asyncio.gather(*(b.close() for b in browsers))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4397/')
    asyncio.run(main(parser.parse_args().url.split('#')[0].rstrip('/') + '/'))
