"""Two fresh Chromium clients on the real party relay. Pass an optional site URL."""
import re
import secrets
import sys
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check(pages, step, turn, status):
    for seat, page in enumerate(pages):
        page.locator(f'#bonus canvas[data-step="{step}"][data-turn="{turn}"][data-busy="0"]').wait_for()
        prompt = status
        if seat == turn and (status == 'Pick a column' or status.startswith('Dropped in column')):
            prompt = 'Grab a teal disc from the right' if turn else 'Grab a coral disc from the left'
        expect(page.locator('.move-text span')).to_have_text(prompt)
        if status != 'Four in a row':
            expect(page.locator('.move-text b')).to_have_text(
                'Your turn' if seat == turn else f'Player {turn+1}’s turn')


def start(pages, game, again=False):
    host, guest = pages
    if again:
        host.locator('[data-action=again]').click()
    else:
        host.locator('nav [data-tab=all]').click()
        host.locator(f'.name[data-game="{game}"]').click()
    guest.locator('[data-action=accept]').click()
    for seat, page in enumerate(pages, 1):
        page.locator(f'#stage[data-game="{game}"][data-party="Party 2/8 · P{seat}"]').wait_for()
        page.mouse.move(1, 1)
    if game == 'fleet':
        for page in pages:
            page.locator('#bonus canvas[data-phase="setup"][data-busy="1"]').wait_for()
            page.get_by_role('button', name='Shuffle', exact=True).click()
        guest.locator('.fleet-ready').click()
        guest.locator('#bonus canvas[data-phase="waiting"][data-busy="1"]').wait_for()
        expect(host.locator('#bonus canvas')).to_have_attribute('data-phase', 'setup')
        host.locator('.fleet-ready').click()
        for page in pages:
            page.locator('#bonus canvas[data-phase="play"][data-busy="0"][data-step="0"]').wait_for()
            page.mouse.move(1, 1)
    elif game == 'kalah':
        check(pages, 0, 0, 'Choose a gold pit · Sow toward the right store')
    else:
        check(pages, 0, 0, 'Pick a column' if game == 'four' else 'White to move')


def leave(pages, seat):
    pages[seat].locator('#pause').click()
    pages[1-seat].locator('[data-action=resume]').wait_for()
    pages[seat].locator('[data-action=exit]').click()
    for page in pages:
        page.locator('#stage').wait_for(state='hidden')
        expect(page.locator('#bonus canvas')).to_have_count(0)
        page.locator('#members .live', has_text='Party 2/8').wait_for()


def play(pages):
    host, guest = pages
    start(pages, 'four')
    for step in range(1, 8):
        player = pages[(step-1) % 2]
        if step <= 2:
            player.keyboard.press('ArrowRight')
            if step == 2:
                player.keyboard.press('ArrowRight')
        player.keyboard.press('Space')
        check(pages, step, step % 2, 'Four in a row' if step == 7 else
              f'Dropped in column {4 if step % 2 else 5}')
    for page, title, score in [(host, 'You win', '1,000'), (guest, 'Player 1 wins', '100')]:
        expect(page.locator('#modalTitle')).to_have_text(title, timeout=20000)
        expect(page.locator('.quick .best')).to_have_text(score + ' points')
    print('PASS Four in a Row, seven synchronized drops and winner/loser scores', flush=True)
    start(pages, 'four', again=True)
    host.keyboard.press('Space')
    check(pages, 1, 1, 'Dropped in column 4')
    leave(pages, 1)
    print('PASS rematch and guest exit', flush=True)

    start(pages, 'fleet')
    for seat, player in enumerate(pages):
        player.keyboard.press('Space')
        for page in pages:
            page.locator(f'#bonus canvas[data-step="{seat+1}"][data-turn="{1-seat}"][data-busy="0"]').wait_for()
        shot = player.locator('.move-text span').inner_text()
        assert re.fullmatch(r'[A-J](?:10|[1-9]) · (Hit|Miss)', shot), shot
        expect(pages[1-seat].locator('.move-text span')).to_have_text(shot)
    leave(pages, 0)
    print('PASS independent fleet deployments, waiting, synchronized shots', flush=True)

    start(pages, 'kalah')
    host.keyboard.press('Space')
    check(pages, 1, 1, 'Turquoise pits · Sow left')
    guest.keyboard.press('Space')
    check(pages, 2, 0, 'Gold pits · Sow right')
    leave(pages, 1)
    print('PASS Mancala, both players sowed beads', flush=True)

    start(pages, 'chess')
    for page in pages:
        expect(page.locator('.elo-slider')).to_have_count(0)
    for seat, (source, move) in enumerate([('A2', 'a3'), ('B8', 'Nc6')]):
        # Space twice selects the first legal piece and its first legal destination.
        pages[seat].keyboard.press('Space')
        check(pages, seat*2+1, seat, source + ' · Choose a lit square')
        pages[seat].keyboard.press('Space')
        check(pages, seat*2+2, 1-seat, move)
    leave(pages, 0)
    print('PASS chess a3 Nc6 and host exit', flush=True)


def run(browser, base):
    pages, errors = [], []
    url = base + '#party=' + secrets.token_hex(16) + '&seats=8&game=four'
    site = urlsplit(base)
    for seat in (1, 2):
        page = browser.new_page(viewport={'width': 1100, 'height': 680},
                                locale='en-US', reduced_motion='reduce')
        pages.append(page)
        page.on('pageerror', lambda err, n=seat: errors.append(f'P{n} {err}'))
        if site.hostname in ('localhost', '127.0.0.1'):
            hmr = re.compile(r'^ws(s)?://' + re.escape(site.netloc + site.path) + r'\?token=')
            page.route_web_socket(hmr, lambda ws: ws.send('{"type":"connected"}'))
        page.goto(url, wait_until='domcontentloaded')
        page.locator('#members', has_text=f'Party {seat}/8').wait_for()
    pages[0].locator('#members .live', has_text='Party 2/8').wait_for()
    try:
        play(pages)
    finally:
        if errors:
            print('Page errors', errors)
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--enable-gpu', '--disable-renderer-backgrounding',
                                           '--disable-background-timer-throttling', '--mute-audio'])
        try:
            run(browser, sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397/')
        finally:
            browser.close()
