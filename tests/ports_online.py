"""Run python tests/ports_online.py against live Pages, or pass --build docs
to substitute just the local Vite build. Both clients use the real group relay.
"""
import argparse
import secrets
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import expect, sync_playwright

BASE = 'https://santiiturriaga.github.io/tandem-arcade/'


def proxy(route, build):
    path = unquote(urlsplit(route.request.url[len(BASE):]).path) or 'index.html'
    file = (build / path).resolve()
    if file.is_relative_to(build) and file.is_file():
        route.fulfill(path=file)
    else:
        route.fulfill(status=404)


def frame(page):
    locator = page.locator('#bonus iframe.port-game')
    locator.wait_for()
    return locator.element_handle().content_frame()


def alpine(host, guest):
    pose = """() => {
        const m=window.__alpine?.multiplayer
        const peer=m?.peers.values().next().value
        return m?.connected && m.peers.size===1 && peer?.actor?.frame.visible &&
            peer.pose.slice(0,3)
    }"""
    for page in (host, guest):
        frame(page).wait_for_function(pose, timeout=120000)
    before = frame(guest).evaluate(pose)
    host.keyboard.down('w')
    try:
        frame(guest).wait_for_function("""before => {
            const pos=(%s)()
            return pos && pos.some((x,i)=>Math.abs(x-before[i])>.1)
        }""" % pose, arg=before)
    finally:
        host.keyboard.up('w')
    print('Visible skiers, remote movement', before, frame(guest).evaluate(pose), flush=True)


def chimpillion(host, guest):
    a, b = frame(host), frame(guest)
    expect(b.locator('#daily')).to_be_disabled()
    a.locator('#daily').click()
    answer = b.locator('#answer')
    answer.wait_for()
    answer.fill(b.evaluate('current().lists[5][0].name'))
    b.locator('#send').click()
    for f in (a, b):
        f.locator('#next').wait_for(timeout=10000)
        assert f.evaluate('run.answers.length===1 && run.answers[0].seat===1 && total()===100')
    a.locator('#menu').click()
    a.locator('#homeGo').click()
    a.locator('#duel').click()
    a.locator('#beginDuel').click()
    for i in range(7):
        for f in (a,b):
            f.locator('#answer').wait_for()
            assert f.evaluate('run.duel && run.answers.length') == i
        assert a.evaluate('current().id') == b.evaluate('current().id')
        first,second=(b,a) if i%2 else (a,b)
        if i==2:
            first.locator('#skip').click()
        else:
            first.locator('#answer').fill(first.evaluate('current().lists[%d][0].name'%(5 if not i else 1)))
            first.locator('#send').click()
        first.locator('#duelWait').wait_for()
        second.wait_for_function('run.locks.some(Boolean)')
        assert second.evaluate('view==="play" && run.answers.length===run.rival.length && !run.locks[run.player]')
        if i==3:
            a.evaluate('endAt=performance.now()+150;trekRoom.sync()')
        else:
            second.locator('#answer').fill(second.evaluate('current().lists[%d][0].name'%(0 if not i else 1)))
            second.locator('#send').click()
        for f in (a,b):
            f.locator('#next').wait_for()
            if i==0: assert f.evaluate('duelTotals()') == [90,20]
            if i==1: assert f.evaluate('duelTotals()') == [117,53]
        assert a.evaluate('duelTotals()')==b.evaluate('duelTotals()')
        second.locator('#next').click()
    for f in (a,b):
        expect(f.locator('.duelLine')).to_have_count(7)
    assert a.locator('#summary .duelTitle').inner_text()==b.locator('#summary .duelTitle').inner_text()
    a.locator('#again').click()
    for f in (a,b):
        f.locator('#answer').wait_for()
        assert f.evaluate('run.duel&&total()===0&&run.rival.length===0')
    print('Duel passed hidden picks, independent scoring, catch-up, skip, timeout and rematch',flush=True)


def drivesim(host, guest):
    a, b = frame(host), frame(guest)
    for f in (a, b):
        f.locator('#boot').wait_for(state='hidden', timeout=60000)
        f.get_by_role('button', name='Multiplayer', exact=True).click()
        expect(f.locator('.fr-list')).to_contain_text('Drivers · 2 / 2', timeout=30000)
    b.locator('[data-action="drive"]').click()
    a.locator('[data-action="trafficRace"]').click()
    for f in (a, b):
        expect(f.locator('#remaining')).to_have_text('3.00 km', timeout=20000)
        expect(f.locator('#raceClock')).not_to_have_text('0:00.00', timeout=20000)
    host.keyboard.down('w')
    try:
        b.wait_for_function('window.remoteCars?.some(c=>c.speed>6)')
        expect(b.locator('#place')).to_have_text('2 / 2')
    finally:
        host.keyboard.up('w')


def greymere(host, guest):
    host.locator('.port-note').wait_for(timeout=90000)
    host.wait_for_timeout(500)
    frame(host).locator('#glcanvas').press('Enter', delay=150)
    for page in (host, guest):
        f = frame(page)
        f.locator('#glcanvas').wait_for()
        f.evaluate("""() => {
            const event=twEvent
            window.received=0
            window.twEvent=value=>{
                if(value.startsWith('data:')) received++
                return event(value)
            }
        }""")
    for page in (host, guest):
        frame(page).wait_for_function('received>=10', timeout=90000)


GAMES = {fn.__name__: fn for fn in (alpine, chimpillion, drivesim, greymere)}


def run(browser, args, pages, errors):
    url = BASE + '#party=' + secrets.token_urlsafe(18) + '&seats=8&game=alpine'
    for n in range(2):
        page = browser.new_page(viewport={'width': 1040, 'height': 640}, reduced_motion='reduce')
        pages.append(page)
        page.set_default_timeout(30000)
        page.on('pageerror', lambda err: errors.append(str(err)))
        if args.build:
            page.route(BASE+'**', lambda r: proxy(r, args.build.resolve()))
        page.add_init_script("""if (location.pathname.endsWith('/ports/drivesim/index.html')) {
            localStorage.setItem('tandem.drivesim.prefs.v1',JSON.stringify({quality:'low',muted:true}))
            addEventListener('message',e=>{
                if(e.data?.type==='drivesim-net'&&e.data.data.cars)window.remoteCars=e.data.data.cars
            })
        }""")
        page.goto(url, wait_until='domcontentloaded')
        page.locator('#members', has_text=f'Party {n+1}/8').wait_for()
    host, guest = pages
    for game in args.games:
        print('Starting', game, flush=True)
        host.locator('#members .live', has_text='Party 2/8').wait_for()
        host.locator('nav [data-tab=all]').click()
        host.locator(f'.name[data-game="{game}"]').click()
        guest.locator('[data-action=accept]').click()
        for seat, page in enumerate(pages, 1):
            page.locator(f'#stage[data-game="{game}"][data-party="Party 2/8 · P{seat}"]').wait_for()
        GAMES[game](host, guest)
        guest.locator('#pause').click()
        host.locator('[data-action=resume]').wait_for()
        guest.locator('[data-action=exit]').click()
        for page in pages:
            page.locator('#stage').wait_for(state='hidden')
            expect(page.locator('#bonus iframe')).to_have_count(0)
            page.locator('#members .live', has_text='Party 2/8').wait_for()
        assert not errors, errors
        print('PASS', game, 'gameplay, guest exit and party intact', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build', type=Path)
    parser.add_argument('--games', nargs='+', choices=GAMES, default=list(GAMES))
    pages, errors = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--enable-gpu', '--disable-background-timer-throttling',
            '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--mute-audio'])
        try:
            run(browser, parser.parse_args(), pages, errors)
        except Exception:
            print('Errors', errors)
            for n, page in enumerate(pages):
                for f in page.frames:
                    print(n, f.locator('body').inner_text(timeout=3000)[:350].encode('ascii', 'replace'))
            raise
        finally:
            browser.close()
