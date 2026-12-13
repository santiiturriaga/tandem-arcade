"""Walk each safe location. Capture from the running Vite renderer with --capture."""
from pathlib import Path
from io import BytesIO
import sys
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright, expect

base = next((s for s in sys.argv if s.startswith('http')), 'http://127.0.0.1:4397/')
capture = '--capture' in sys.argv
out = Path('.tmp/tour16')
out.mkdir(exist_ok=True, parents=True)
if capture:
    from PIL import Image
    Path('public/tour').mkdir(exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--enable-gpu', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:300]) if m.type=='error' and '404' not in m.text else None)
    if base.startswith('http://127.0.0.1'):
        page.route_web_socket(base.replace('http', 'ws', 1) + '**', lambda ws: None)
    if capture:
        page.route('**/tour/*.webp', lambda r:r.fulfill(path='public/shots/recital.webp'))
    page.goto(urljoin(base,'tour.html'))
    page.set_default_timeout(14000)
    photos = page.locator('nav button')
    expect(photos).to_have_count(9)
    if not capture:
        assert page.evaluate("async()=>{let a=[...document.images]; await Promise.all(a.map(i=>i.decode()));return a.every(i=>i.naturalWidth>=1280)}")
        page.screenshot(path=out/'tour.jpg')
    for i in range(photos.count()):
        photos.nth(i).click()
        slug = page.url.split('#')[1]
        page.locator('#enter').click()
        page.wait_for_function("!document.getElementById('live').hidden || document.getElementById('notice').textContent.includes('WebGL')")
        assert page.locator('#live').is_visible(), (slug,errors)
        if capture and (slug=='lift' or '--lift-only' not in sys.argv):
            if slug=='avenue':
                page.evaluate("tourState().clock=11.9")
            if slug=='lift':
                page.evaluate("tourState().clock=14.25")
            page.wait_for_timeout(210)
            css=page.add_style_tag(content='#live>*:not(canvas){visibility:hidden!important}')
            photo=Image.open(BytesIO(page.screenshot()))
            assert photo.size==(1600,900)
            photo.save('public/tour/'+slug+'.webp',quality=91,method=6)
            css.evaluate('e=>e.remove()')
        page.mouse.move(673, 409)
        page.mouse.down()
        page.mouse.move(750, 424, steps=5)
        page.mouse.up()
        if slug not in ('lift','avenue'):
            page.keyboard.down('w')
            page.wait_for_timeout(190)
            page.keyboard.up('w')
            page.locator('#lights').click()
            page.keyboard.press('f')
            expect(page.locator('#torch')).to_have_attribute('aria-pressed','true')
        page.locator('#reset').click()
        if page.evaluate("typeof window.tourState==='function'"):
            assert page.evaluate("""()=>{const s=tourState();return s.tour && !s.scare && !s.haunt &&
              s.ghost.mode==='away' && s.p.length===1 && !s.soundEvents.length &&
              !s.check.length && !s.signs.some(Boolean)&& !s.p[0].lamp}""")
        page.keyboard.press('Escape')
        expect(page.locator('#folio')).to_be_visible()
        assert not errors, (slug,errors)
        print('PASS',slug,flush=True)
    assert page.evaluate('localStorage.length===0')
    page.set_viewport_size({'width':390,'height':844})
    page.reload()
    expect(page.locator('h1')).to_have_text('The Baths')
    page.locator('#next').click()
    expect(page.locator('h1')).to_have_text('Grand Lobby')
    page.screenshot(path=out/'mobile.jpg')
    assert not errors,errors
    browser.close()
