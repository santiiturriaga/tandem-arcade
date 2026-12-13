"""Check scene rotation against Vite or a preview build. Run python tests/gallery.py [URL]."""
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route_web_socket(base.replace('http', 'ws', 1) + '**', lambda socket: None)
    page.goto(base, wait_until='networkidle')
    page.set_default_timeout(12000)
    hero = page.locator('#hero game-preview')
    assert hero.get_attribute('data-id') == 'alibi'
    page.wait_for_function("document.querySelector('#hero game-preview').index !== 0")
    assert page.locator('#hero .play').get_attribute('data-game') == 'alibi'
    page.get_by_role('button', name='Pause slideshow').click()
    page.wait_for_function("!document.querySelector('#hero game-preview').loading")
    page.emulate_media(reduced_motion='reduce')
    seen = [0, hero.evaluate('el=>el.index')]
    for _ in range(12):
        page.get_by_role('button', name='Next scene').click()
        page.wait_for_function("!document.querySelector('#hero game-preview').loading")
        seen.append(hero.evaluate('el=>el.index'))
    assert len(set(seen[:7])) == len(set(seen[7:])) == 7, seen
    assert seen[6] != seen[7]
    assert page.locator('#hero .play').get_attribute('data-game') == 'alibi'
    page.keyboard.press('ArrowRight')
    assert hero.get_attribute('data-id') == 'recital'
    assert hero.evaluate('el=>el.stopped()')
    page.locator('nav [data-tab=all]').click()
    cards = page.locator('#grid game-preview')
    assert cards.count() == 49
    assert cards.evaluate_all('els=>els.slice(0,7).map(el=>el.dataset.id)') == [
        'alibi','recital','drivesim','sunward','chimpillion','greymere','alpine']
    frames = cards.evaluate_all('els=>els.flatMap(el=>el.frames)')
    assert len(set(frames)) == len(frames) == 155
    for start in range(0, len(frames), 6):
        page.evaluate("""urls => Promise.all(urls.map(async url=>{
            const img=new Image()
            img.src=url
            await img.decode()
            if(!img.naturalWidth) throw Error(url)
        }))""", frames[start:start+6])
    page.emulate_media(reduced_motion='no-preference')
    page.locator('#grid [data-game=chimpillion]').click()
    panel = page.locator('#modal game-preview')
    assert panel.get_attribute('data-id') == 'chimpillion'
    assert panel.evaluate('el=>el.index') != 0
    page.get_by_role('button', name='Next scene').click()
    page.wait_for_function("!document.querySelector('#modal game-preview').loading")
    assert not cards.evaluate_all('els=>els.some(el=>el.active())')
    page.locator('#modal .close').click()
    page.wait_for_function("document.querySelector('#grid game-preview').active()")
    assert not cards.last.evaluate('el=>el.active()')
    page.locator('#grid [data-game=beat]').click()
    page.locator('[data-action=solo]').click()
    page.locator('#stage').wait_for()
    assert not page.locator('game-preview').evaluate_all('els=>els.some(el=>el.active())')
    assert not errors, errors
    print('PASS gallery, shuffle, motion settings, screen visibility, gameplay and',len(frames),'images')
    browser.close()
