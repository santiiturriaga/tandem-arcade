"""Run against Vite with python tests/group_play.py [base_url] [--eight]."""
import argparse
import secrets
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


def join(browser, url, size, pages, errors):
    viewport = {'width': 800, 'height': 480} if size == 8 else {'width': 1100, 'height': 680}
    dev = urlsplit(url)
    hmr = ('wss' if dev.scheme == 'https' else 'ws') + '://' + dev.netloc + '/**'
    for n in range(1, size + 1):
        # Each new page gets a fresh browser context and independent player identity.
        p = browser.new_page(viewport=viewport, reduced_motion='reduce')
        pages.append(p)
        p.set_default_timeout(25000)
        p.on('pageerror', lambda error, seat=n: errors.append(f'P{seat}: {error}'))
        # Ignore local Vite reloads. All encrypted relay traffic runs normally.
        p.route_web_socket(hmr, lambda ws: ws.send('{"type":"connected"}'))
        p.goto(url, wait_until='networkidle')
        if n == 1:
            p.locator('#members').get_by_text('Party 1/8').wait_for()
        else:
            pages[0].locator('#members .live', has_text=f'Party {n}/8').wait_for()
    for i, p in enumerate(pages):
        p.locator('#members .live', has_text=f'Party {size}/8').wait_for()
        seat = p.evaluate('() => [window.tandem().seat, window.tandem().size]')
        assert seat == [i, size], seat
    print(f'PASS Party {size}/8 on all clients', flush=True)


def launch(pages, picker, game):
    if picker is pages[0]:
        picker.locator(f'.play[data-game="{game}"]').click()
    else:
        picker.locator('nav [data-tab=all]').click()
        picker.locator(f'[data-game="{game}"]:visible').first.click()
    invited = [p for p in pages if p is not picker]
    for p in invited[:-1]:
        p.locator('[data-action=accept]').click()
    # The host must still be waiting even when only one vote is missing.
    pages[0].wait_for_function(
        "n => document.querySelectorAll('.group-ready .voted').length === n", arg=len(pages) - 1)
    assert pages[0].locator('#stage').is_hidden()
    invited[-1].locator('[data-action=accept]').click()

    sessions = []
    for p in pages:
        p.locator('#stage .scene-layer').wait_for()
        p.wait_for_function('window.tandem().state?.t > 0.1')
        # state.seed advances with each random draw. Compare the initial seed.
        session = p.evaluate("""() => {
            const {active, state} = window.tandem()
            return {...active, count: (state.pilots || state.divers).length}
        }""")
        sessions.append(session)
    for i, s in enumerate(sessions):
        assert (s['mode'], s['id'], s['me'], s['count']) == ('online', game, i, len(pages)), sessions
        assert isinstance(s['seed'], int) and s['seed'] == sessions[0]['seed'], sessions
    print(f'PASS {game} invite, unique seats, shared seed and 3D scenes', flush=True)


def control(pages):
    guest = pages[-1]
    initial = pages[0].evaluate("""() => {
        const s = window.tandem().state
        return (s.pilots || s.divers).map(p => p.y)
    }""")
    guest.keyboard.down('w')
    guest.keyboard.down('Space')
    try:
        # Starhold's Space needs an enemy in range. Undertow's sonar gives
        # deterministic evidence of the same action key reaching every peer.
        for p in pages:
            p.wait_for_function("""before => {
                const s = window.tandem().state
                const team = s.pilots || s.divers
                return team.at(-1).y < before.at(-1) - 12 &&
                    (!s.divers || team.at(-1).sonar > 0)
            }""", arg=initial)
            others = p.evaluate("""() => {
                const s = window.tandem().state
                return (s.pilots || s.divers).slice(0, -1).map(p => p.y)
            }""")
            assert others == initial[:-1], (others, initial)
            assert p.locator('.scene-layer').is_visible()
    finally:
        guest.keyboard.up('Space')
        guest.keyboard.up('w')
    print(f'PASS independent P{len(pages)} controls on all clients', flush=True)


def pause(pages):
    pages[-1].locator('#pause').click()
    for p in pages:
        p.locator('[data-action=resume]').wait_for()
        assert p.evaluate('window.tandem().paused')


def resume(pages):
    pause(pages)
    times = [p.evaluate('window.tandem().state.t') for p in pages]
    pages[-1].locator('[data-action=resume]').click()
    for p, t in zip(pages, times):
        p.wait_for_function('t => !window.tandem().paused && window.tandem().state.t > t + 0.1', arg=t)
    print('PASS guest pause and resume', flush=True)


def exercise(pages):
    for game, picker in [('starhold', pages[0]), ('undertow', pages[-1])]:
        launch(pages, picker, game)
        control(pages)
        if game == 'starhold':
            resume(pages)
        pause(pages)
        pages[-1].locator('[data-action=exit]').click()
        for p in pages:
            p.locator('#stage').wait_for(state='hidden')
            p.locator('#members .live', has_text=f'Party {len(pages)}/8').wait_for()
            assert not p.evaluate('window.tandem().active')
        print(f'PASS guest exit from {game}, party intact', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base_url', nargs='?', default='http://127.0.0.1:4397/')
    parser.add_argument('--eight', action='store_true', help='Use all eight seats instead of three')
    args = parser.parse_args()
    url = args.base_url.split('#')[0] + '#party=' + secrets.token_urlsafe(18) + '&seats=8&game=starhold'
    pages, errors = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, args=[
            '--enable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
            '--disable-backgrounding-occluded-windows',
        ])
        try:
            join(browser, url, 8 if args.eight else 3, pages, errors)
            exercise(pages)
            assert not errors, errors
        except Exception:
            for n, p in enumerate(pages, 1):
                print(f'P{n}', p.evaluate("""() => ({
                    party: document.querySelector('#members')?.textContent,
                    dialog: document.querySelector('dialog[open] h2')?.textContent,
                    active: window.tandem?.().active, time: window.tandem?.().state?.t,
                    paused: window.tandem?.().paused
                })"""))
            print('Page errors', errors)
            raise
        finally:
            browser.close()
