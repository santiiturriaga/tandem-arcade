"""Run the seven classics through the public arcade controls."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
import sys

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/'
out=Path('.tmp/classics')
out.mkdir(exist_ok=True,parents=True)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--enable-gpu','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':760})
    page.route_web_socket(base.replace('http','ws',1)+'**',lambda ws:None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.set_default_timeout(16000)
    page.goto(base)
    page.locator('nav [data-tab=all]').click()
    page.locator('[data-genre=Classics]').click()
    expect(page.locator('.card')).to_have_count(7)
    for game in ['chess','fleet','draughts','cards','words','four','reversi']:
        page.locator(f'#grid [data-game={game}]').click()
        page.locator('[data-action=solo]').click()
        board=page.locator('#bonus canvas')
        board.wait_for()
        page.wait_for_timeout(2320)
        page.screenshot(path=out/(game+'.jpg'))
        page.locator('.table-music').click()
        expect(page.locator('.table-music')).to_have_text('Music off')
        page.locator('.table-music').click()
        if game in ['chess','fleet']:
            if game=='fleet' and page.locator('.table-actions button').first.inner_text()=='My fleet':
                page.locator('.table-actions button').first.click()
            page.locator('.inspect').click()
            page.wait_for_timeout(300)
            page.screenshot(path=out/(game+'-close.jpg'))
            page.mouse.move(500,300)
            page.mouse.down(button='right')
            page.mouse.move(600,320,steps=8)
            page.mouse.up(button='right')
            page.get_by_text('Overhead',exact=True).click()
            page.screenshot(path=out/(game+'-overhead.jpg'))
            page.keyboard.press('r')
            if game=='fleet':page.get_by_text('Search grid',exact=True).click()
        page.mouse.move(1,1)
        def step(n):
            page.locator(f'#bonus canvas[data-step="{n}"][data-busy="0"]').wait_for()
        if game=='words':
            page.get_by_text('Hint',exact=True).click()
            page.keyboard.press('Space')
            step(1)
            page.get_by_text('Clear',exact=True).click()
            step(2)
            page.get_by_text('Pass',exact=True).click()
            page.locator('#bonus canvas[data-turn="0"][data-busy="0"]').wait_for()
        else:
            page.keyboard.press('Space')
            step(1)
            if game in ('chess','draughts','cards'):
                page.keyboard.press('Space')
                step(2)
            page.locator('#bonus canvas[data-turn="0"][data-busy="0"]').wait_for()
        page.locator('#pause').click()
        page.locator('[data-action=exit]').click()
        expect(board).to_have_count(0)
        assert not errors, errors
        print('PASS',game,'controls, music, computer, teardown',flush=True)
    page.locator('#grid [data-game=fleet]').click()
    page.locator('[data-action=local]').click()
    page.locator('#bonus canvas').wait_for()
    page.keyboard.press('Space')
    page.get_by_text('Pass to Player 2').wait_for()
    page.get_by_text('Show my board').click()
    page.locator('#bonus canvas[data-turn="1"][data-busy="0"]').wait_for()
    assert not errors,errors
    print('PASS fleet handoff')
    browser.close()
