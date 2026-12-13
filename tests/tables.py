"""Run the eight classics through the public arcade controls."""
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
    # Observe the real engine so a fallback computer cannot pass this test.
    page.add_init_script("""(() => {
        window.engineLog = []
        window.Worker = class extends Worker {
            constructor(url, ...options) {
                super(url, ...options)
                this.chess = String(url).includes('stockfish-')
                if (this.chess) this.addEventListener('message', ({data}) => {
                    if (String(data).startsWith('bestmove ')) engineLog.push(data)
                })
            }
            postMessage(command, ...args) {
                if (this.chess) engineLog.push(command)
                return super.postMessage(command, ...args)
            }
        }
    })()""")
    page.set_default_timeout(30000)
    page.goto(base)
    page.locator('nav [data-tab=all]').click()
    page.locator('[data-genre=Classics]').click()
    expect(page.locator('.card')).to_have_count(8)
    for game in ['chess','fleet','kalah','draughts','cards','words','four','reversi']:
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
            if game=='fleet':
                expect(board).to_have_attribute('data-phase','setup')
                expect(board).to_have_attribute('data-busy','1')
                page.get_by_role('button',name='Rotate',exact=True).click()
                page.get_by_role('button',name='Shuffle',exact=True).click()
                expect(board).to_have_attribute('data-step','0')
                page.locator('.fleet-ready').click()
                page.locator('#bonus canvas[data-phase="play"][data-busy="0"]').wait_for()
                page.get_by_text('My fleet',exact=True).click()
            else:
                slider=page.locator('input.elo-slider[type=range]')
                expect(slider).to_be_visible()
                slider.press('Home')
                expect(slider).to_have_value('200')
                slider.press('End')
                expect(slider).to_have_value('3190')
                board.focus()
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
            if game=='chess':
                log=page.evaluate('engineLog')
                assert 'setoption name UCI_Elo value 3190' in log,log
                assert any(line.startswith('bestmove ') for line in log),log
            if game=='kalah':
                assert int(board.get_attribute('data-step'))>=2
                expect(page.locator('.table-name')).to_have_text('Mancala')
        page.locator('#pause').click()
        page.locator('[data-action=exit]').click()
        expect(board).to_have_count(0)
        assert not errors, errors
        print('PASS',game,'controls, music, computer, teardown',flush=True)
    page.locator('#grid [data-game=fleet]').click()
    page.locator('[data-action=local]').click()
    board=page.locator('#bonus canvas')
    def handoff(player):
        page.get_by_text(f'Pass to Player {player}',exact=True).wait_for()
        expect(board).to_have_attribute('data-busy','1')
        expect(page.locator('.table-bar')).to_have_attribute('inert','')
        expect(page.locator('.table-pass button')).to_be_focused()
        page.get_by_text('Show my board',exact=True).click()
    for receiver in (2,1):
        expect(board).to_have_attribute('data-phase','setup',timeout=30000)
        expect(board).to_have_attribute('data-busy','1')
        page.get_by_role('button',name='Shuffle',exact=True).click()
        page.locator('.fleet-ready').click()
        handoff(receiver)
    page.locator('#bonus canvas[data-phase="play"][data-turn="0"][data-busy="0"]').wait_for()
    page.mouse.move(1,1)
    page.keyboard.press('Space')
    handoff(2)
    page.locator('#bonus canvas[data-turn="1"][data-step="1"][data-busy="0"]').wait_for()
    assert not errors,errors
    print('PASS both fleet deployments and private handoff after a shot')
    browser.close()
