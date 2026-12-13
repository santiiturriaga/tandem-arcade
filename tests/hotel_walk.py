"""Run the packed preview locally offline or pass its GitHub Pages URL."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out=Path('.tmp/walkcheck')
out.mkdir(parents=True,exist_ok=True)
url=sys.argv[1] if len(sys.argv)>1 else Path('docs/temp/hotel/index.html').resolve().as_uri()
stops='lobby desk property dining windows piano lift east stairs candles baths pump kitchen arrival'.split()
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-gpu','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':720})
    page.set_default_timeout(15000)
    errors=[]
    requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    page.add_init_script("""window.sounds=0;window.AudioContext=class extends AudioContext{constructor(...args){super(...args);sounds++}}""")
    if url.startswith('file:'):
        page.context.set_offline(True)
    page.goto(url)
    def at(stop):
        assert not errors,errors
        page.locator('body[data-stop="'+stop+'"] #veil.ready').wait_for(state='attached')
        page.wait_for_timeout(320)
        assert not errors,errors
    for i,slug in enumerate(stops):
        if i:page.keyboard.press('Space')
        at(slug)
        page.screenshot(path=out/(slug+'.jpg'),quality=82)
        if slug not in ('arrival','lift'):
            page.keyboard.down('w')
            page.wait_for_timeout(350)
            page.keyboard.up('w')
            page.keyboard.press('f')
            expect(page.locator('#torch')).to_have_attribute('aria-pressed','true')
            page.keyboard.press('l')
            page.keyboard.press('r')
            expect(page.locator('#torch')).to_have_attribute('aria-pressed','false')
        page.mouse.move(500,320)
        page.mouse.down()
        page.mouse.move(570,351,steps=4)
        page.mouse.up()
        print('PASS',slug,flush=True)
    page.keyboard.press('n')
    at('lobby')
    page.keyboard.press('p')
    at('arrival')
    page.locator('#next').click()
    at('lobby')
    page.keyboard.press('g')
    page.wait_for_function('()=>/^[1-9][0-9]* FPS$/.test(document.querySelector("#stats").textContent)')
    page.keyboard.press('h')
    expect(page.locator('main')).to_be_hidden()
    page.keyboard.press('Escape')
    page.locator('#info').click()
    expect(page.locator('dialog')).to_be_visible()
    page.keyboard.press('Space')
    at('lobby')
    if not url.startswith('file:'):
        with page.expect_download() as download:
            page.locator('#save').click()
        assert download.value.path().read_bytes()==Path('docs/temp/hotel/index.html').read_bytes()
        print('PASS downloaded a byte-identical standalone HTML file')
    page.keyboard.press('Escape')
    expect(page.locator('dialog')).to_be_hidden()
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=out/'phone.jpg')
    page.locator('#previous').click()
    at('arrival')
    page.keyboard.press('r')
    page.keyboard.press('Space')
    at('lobby')
    assert page.evaluate("!window.sounds && !localStorage.length")
    assert not errors,errors
    if url.startswith('file:'):
        assert requests==[],requests
    else:
        # Downloads can go straight to the browser download manager.
        assert requests in ([url],[url,url+'index.html']),requests
    print('PASS no extra requests, audio or saves, FPS, help, clean view, reset, previous and wrap')
    phone=browser.new_page(viewport={'width':320,'height':700},has_touch=True,is_mobile=True)
    phone.goto(url)
    phone.locator('body[data-stop=lobby] #veil.ready').wait_for(state='attached')
    pad=phone.locator('#pad').bounding_box()
    prev=phone.locator('#previous').bounding_box()
    assert pad['x']+pad['width']<prev['x']
    phone.locator('#previous').tap()
    expect(phone.locator('body')).to_have_attribute('data-stop','arrival')
    phone.locator('#next').tap()
    expect(phone.locator('body')).to_have_attribute('data-stop','lobby')
    print('PASS 320 px touch controls')
    browser.close()
