"""Run with a Vite URL. --capture refreshes the tile from the real 3D opening."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
out=Path('.tmp/fps')
out.mkdir(exist_ok=True,parents=True)
base=next((s for s in sys.argv if s.startswith('http')), 'http://127.0.0.1:4397/')
capture='--capture' in sys.argv
def wait(test):
    p.wait_for_function('()=>{const s=window.tandem().state;return s&&('+test+')}',timeout=18000)
def shot(name):
    p.screenshot(path=out/(name+'.jpg'),quality=90)
def fire(code):
    p.keyboard.press(code,delay=48)
def hold(code,test):
    p.keyboard.down(code)
    try:wait(test)
    finally:p.keyboard.up(code)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--enable-gpu'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    p.route_web_socket(base.replace('http','ws',1)+'**',lambda w:None)
    p.set_default_timeout(16000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
    p.goto(base,wait_until='networkidle')
    for i in ([0] if '--quick' in sys.argv else range(7)):
        p.locator('.play').click()
        p.locator('.venue').select_option(str(i))
        p.locator('.case-file').select_option('8')
        shot('picker'+str(i))
        p.locator('[data-action=solo]').click()
        p.locator('.scene-layer').wait_for()
        wait("s.view==='intro'&&s.clock>.4")
        if i==0:
            shot('high')
            wait('s.clock>=1.99')
            shot('low')
            wait('s.clock>=3.78')
            if capture:
                hide=p.add_style_tag(content='#hud,#game{visibility:hidden!important}')
                p.screenshot(path=out/'cover.png')
                hide.evaluate('(el)=>el.remove()')
            shot('cast')
        fire('Space')
        wait("s.view==='brief'&&s.clock>.34")
        fire('Space')
        wait("s.view==='walk'&&s.clock>.39")
        assert p.evaluate("window.tandem().state.venue")==i
        assert p.evaluate("window.tandem().state.caseNo")==8
        shot('room'+str(i))
        if i==0:
            fire('Shift')
            wait("s.view==='book'&&s.clock>.7")
            if p.evaluate('!!document.fullscreenElement'):
                fire('f')
                p.wait_for_function("!document.fullscreenElement")
            p.set_viewport_size({'width':1280,'height':800})
            p.wait_for_timeout(250)
            assert p.locator('#game').evaluate("el=>el.getContext('2d').getImageData(160,220,1,1).data[3]>100")
            p.set_viewport_size({'width':1280,'height':720})
            fire('Shift')
            wait("s.view==='walk'")
            p.mouse.click(550,420)
            p.wait_for_function("document.pointerLockElement?.id==='game'")
            fire('l')
            p.wait_for_function("!document.pointerLockElement")
        p.mouse.move(900,390);p.mouse.down()
        p.mouse.move(635,320,steps=8);p.mouse.up()
        wait("s.p[0].yaw<-.65&&s.p[0].pitch>.06")
        shot('left'+str(i))
        p.mouse.move(635,320);p.mouse.down()
        p.mouse.move(900,390,steps=8);p.mouse.up()
        wait("Math.abs(s.p[0].yaw)<.15")
        hold('w','s.p[0].z<.08')
        x,z=p.evaluate("window.tandem().state.benches[0]")
        hold('a' if x<0 else 'd','s.p[0].x'+('<' if x<0 else '>')+str(x))
        hold('w' if z<0 else 's','s.p[0].z'+('<' if z<0 else '>')+str(z+(1.26 if z<0 else -1.26)))
        fire('Space')
        wait("s.view==='puzzle'&&s.index===0&&s.clock>.55")
        shot('station'+str(i))
        fire('Shift')
        wait("s.view==='walk'")
        p.locator('#pause').click()
        p.locator('[data-action=exit]').click()
        assert not errors,errors
        print('PASS venue',i,'mouse drag, first-person walk, station close-up, pause and exit',flush=True)
    p.locator('.play').click()
    p.locator('.venue').select_option('0')
    p.locator('[data-action=local]').click()
    p.locator('[data-action=local-go]').click()
    wait("s.view==='intro'&&s.clock>.1")
    fire('Enter')
    wait("s.view==='brief'&&s.clock>.4")
    fire('Space')
    wait("s.view==='walk'")
    hold('ArrowRight','s.p[1].yaw>.98')
    hold('ArrowUp','s.p[1].x>1.5')
    hold('q','s.p[0].yaw<-.74')
    shot('split')
    assert p.evaluate('window.tandem().state.p[0].z')==4.32
    assert not errors,errors
    print('PASS local split screen and independent turning')
    browser.close()
if capture:
    from PIL import Image
    Image.open(out/'cover.png').save('public/shots/alibi.webp',quality=95,method=6)
