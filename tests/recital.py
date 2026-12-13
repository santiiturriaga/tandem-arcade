"""Run against Vite. Add --capture to refresh the seven Hotel gallery frames."""
from datetime import datetime, timedelta, timezone
from io import BytesIO
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

base = next((s for s in sys.argv if s.startswith('http')), 'http://127.0.0.1:4397/')
out = Path('.tmp/recital')
out.mkdir(exist_ok=True, parents=True)
errors = []


def launch(browser, start=None):
    p = browser.new_page(viewport={'width': 1280, 'height': 720})
    p.route_web_socket(base.replace('http', 'ws', 1) + '**', lambda socket: None)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:280]) if m.type == 'error' and '404' not in m.text else None)
    p.set_default_timeout(20000)
    if start:
        p.clock.install(time=start)
    p.goto(base + '#game=hotel', wait_until='networkidle')
    p.locator('[data-action=solo]').click()
    p.locator('.scene-layer').wait_for()
    p.wait_for_function("window.tandem().state.clock > .5")
    return p


def capture(browser):
    from PIL import Image

    # Freeze only this page's clock. Advance two render frames per shot so
    # shader compilation cannot change the timing of the cab or lightning.
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    p = launch(browser, start)
    p.clock.pause_at(start + timedelta(minutes=2))
    p.add_style_tag(content='#game{opacity:0!important}#hud,#fps,#score,#touch{visibility:hidden!important}')
    shots = Path('public/shots')
    (shots / 'scenes').mkdir(exist_ok=True)

    def frame(index, state):
        p.evaluate('()=>{const s=window.tandem().state;' + state + '}')
        p.clock.run_for(32)
        assert not errors, errors
        assert p.locator('.scene-layer').is_visible()
        image = Image.open(BytesIO(p.screenshot()))
        assert image.size == (1280, 720)
        path = shots / (f'scenes/recital-{index}.webp' if index else 'recital.webp')
        image.save(path, quality=89, method=6)
        print('Saved', path, flush=True)

    def walk(index, x, z, yaw, pitch, state):
        # The first-person controller owns the camera, even in inspector mode.
        # Turn by dragging the live game canvas, using its mouse sensitivity.
        actor = p.evaluate('window.tandem().state.p[0]')
        dx = round((yaw - actor['yaw']) / .0045)
        dy = round((actor['pitch'] - pitch) / .0045)
        p.mouse.move(640 - dx/2, 360 - dy/2)
        p.mouse.down()
        p.mouse.move(640 + dx/2, 360 + dy/2)
        p.mouse.up()
        assert p.evaluate("async ([x,z])=>(await import('./recital/game.js')).walkable(x,z)", [x, z])
        frame(index, f'Object.assign(s.p[0],{{x:{x},z:{z}}});s.t=10.5;s.bolt=0;' + state)

    frame(1, 's.clock=6.14')
    frame(2, 's.clock=18.95')
    p.keyboard.press('Space')
    p.clock.run_for(32)
    assert p.evaluate("window.tandem().state.view==='walk'")
    walk(0, -.12, 8.85, .013, .091, 's.stage=0;s.p[0].arrival=0')
    frame(3, "s.view='dialogue';s.reading=-1;s.clock=1.2;s.line=0")
    frame(4, "s.view='lift';s.clock=3.65;s.stage=10")
    p.evaluate("window.tandem().state.view='walk'")
    walk(5, 13.9, 40, -1.57, .055, 's.stage=6;s.storm=true;s.dark=true;s.backup=90;s.power=1')
    walk(6, .22, 449.33, -.095, .043, 's.stage=16;s.power=1;s.keys[0]=true')
    p.close()


def play(browser):
    p = launch(browser)

    def action(key):
        p.locator('[data-action=' + key + ']').click()

    def wait(cond):
        p.wait_for_function('()=>{const s=window.tandem().state;return s&&(' + cond + ')}')

    def hold(key, cond):
        p.keyboard.down(key)
        try:
            wait(cond)
        finally:
            p.keyboard.up(key)

    def shot(name):
        assert not errors, errors
        assert p.locator('.scene-layer').is_visible()
        p.screenshot(path=out / (name + '.jpg'), quality=93)

    def leave():
        p.locator('#pause').click()
        action('exit')

    wait("s.view==='intro' && s.stage===-1 && s.clock>.5")
    shot('intro')
    p.keyboard.press('Space')
    wait("s.view==='walk' && s.stage===0 && s.entered && !s.p[0].arrival")
    assert p.evaluate("window.tandem().state.p[0].slot===0")
    shot('entrance')
    hold('w', 's.p[0].z < 4.58')
    shot('register')
    p.keyboard.press('Space')
    for line in range(4):
        wait(f"s.view==='dialogue' && s.reading===-1 && s.line==={line} && s.clock>.4")
        shot('manager'+str(line))
        p.keyboard.press('Space')
    wait("s.view==='walk' && s.stage===10")
    p.keyboard.down('Shift')
    wait('s.p[0].map')
    shot('map')
    p.keyboard.up('Shift')
    wait('!s.p[0].map')
    p.mouse.move(513, 386)
    p.mouse.wheel(0, 76)
    wait('s.p[0].slot===1 && s.p[0].lamp && s.p[0].inventory>0')
    shot('lamp')
    p.keyboard.press('1')
    wait('s.p[0].slot===0 && !s.p[0].lamp')
    wait('!s.p[0].inventory')
    shot('bare')
    leave()

    p.locator('.play').click()
    action('local')
    action('local-go')
    p.locator('.scene-layer').wait_for()
    wait("s.view==='intro' && !s.solo && s.clock>.5")
    p.keyboard.press('Enter')
    wait("s.view==='walk'")
    hold('ArrowRight', 's.p[1].yaw>.95')
    hold('w', 's.p[0].z < 5')
    wait('s.p[0].yaw===0 && s.p[1].z > 6.8 && s.p[1].yaw>.95')
    shot('split')
    leave()
    p.close()
    assert not errors, errors
    print('PASS The Hotel arrival, check-in, dialogue, map and independent split-screen controls')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--enable-gpu'])
    try:
        if '--capture' in sys.argv:
            capture(browser)
        play(browser)
    finally:
        browser.close()
