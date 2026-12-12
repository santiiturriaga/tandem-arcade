"""Run against a Vite dev server with python tests/case_online.py [URL].

Requires PeerJS connectivity. The two Chromium processes play using only the
room UI and keyboard. The dev inspector supplies observations and timing.
"""
import re
import sys
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright


BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4396').rstrip('/') + '/'
OUT = Path('.tmp')


def action(page, name):
    page.locator(f'[data-action="{name}"]:visible').first.click()


def wait(page, condition, timeout=10000):
    page.wait_for_function(
        '() => {const s=window.tandem().state; return s && (' + condition + ')}',
        timeout=timeout,
    )


def observe(page, expression):
    return page.evaluate('() => {const s=window.tandem().state; return ' + expression + '}')


def both(pages, condition):
    for page in pages:
        wait(page, condition)


def connect(host, guest):
    host.goto(BASE, wait_until='networkidle')
    action(host, 'host')
    code = host.locator('[data-action=copy-code]').inner_text(timeout=22000).strip()
    assert len(code) == 7
    guest.goto(BASE + '#room=' + code, wait_until='networkidle')
    assert guest.locator('#roomcode').input_value() == code
    action(guest, 'connect')
    for page in (host, guest):
        page.locator('#members .live').first.wait_for(timeout=25000)
        page.locator('#sheet .primary').click()
    host.locator('nav [data-tab=all]').click()
    host.locator('[data-game=alibi]:visible').first.click()
    action(host, 'invite')
    action(guest, 'accept')


def check_start(pages):
    both(pages, "s.view==='intro' || s.view==='brief'")
    sessions = [p.evaluate('window.tandem().active') for p in pages]
    seed = sessions[0]['seed']
    for i, session in enumerate(sessions):
        assert session == dict(id='alibi', mode='online', me=i, seed=seed), session
        assert pages[i].evaluate("window.tandem().room==='connected' && !window.tandem().state.solo")
    print('Online host and guest connected, seed', seed, flush=True)
    return seed


def dismiss(pages):
    both(pages, 's.clock>.3')
    pages[1].keyboard.press('Space')
    both(pages, "s.view==='walk'")


def steer(pages, values, targets, tolerance, timeout=16, keys=("a","d")):
    """Steer each detective independently, including corrections for input latency."""
    held = [None, None]
    deadline = monotonic() + timeout
    try:
        while monotonic() < deadline:
            current = observe(pages[0], values)
            for i, (pos, target) in enumerate(zip(current, targets)):
                key = None if abs(pos-target) <= tolerance else keys[1] if pos < target else keys[0]
                if held[i] != key:
                    if held[i]:
                        pages[i].keyboard.up(held[i])
                    if key:
                        pages[i].keyboard.down(key)
                    held[i] = key
            if not any(held):
                pages[0].wait_for_timeout(100)
                if all(abs(x-y) <= tolerance for x, y in zip(observe(pages[0], values), targets)):
                    return
            pages[0].wait_for_timeout(20)
        raise AssertionError((values, current, targets))
    finally:
        for page, key in zip(pages, held):
            if key:
                page.keyboard.up(key)


def walk(pages, coords):
    x,z=coords
    # Use a shared aisle before approaching each station from its open side.
    steer(pages,'s.p.map(p=>p.z)',[0,0],.31,keys=('w','s'))
    steer(pages,'s.p.map(p=>p.x)',[x-.43,x+.43],.33)
    target=z+1.03 if z<0 else z-1.03
    steer(pages,'s.p.map(p=>p.z)',[target,target],.28,keys=('w','s'))


def shutter(host, guest):
    host.keyboard.down('Space')
    try:
        for catches in range(3):
            wait(guest, 's.clue.a>.7 && Math.abs(s.clue.value-s.clue.target)<.065')
            guest.keyboard.press('Space')
            both((host, guest), f"s.view==='evidence' || s.clue.n==={catches+1}")
    finally:
        host.keyboard.up('Space')


def mirror(host, guest):
    target = observe(host, 's.clue.target')
    steer((host, guest), '[s.clue.a,s.clue.b]', [target, 1-target], .045)


def ledger(host, guest):
    try:
        for _ in range(4):
            guest.keyboard.down('Space')
            wait(guest, "s.view==='evidence' || s.clue.value>.55")
            guest.keyboard.up('Space')
            if observe(guest, "s.view==='evidence'"):
                return
            host.keyboard.down('Space')
            # The guest may still be rendering the end of the previous patrol.
            both((host, guest), 's.clue.value<.1')
            host.keyboard.up('Space')
    finally:
        host.keyboard.up('Space')
        guest.keyboard.up('Space')
    raise AssertionError('Ledger search did not finish')


def read_card(page):
    # Only read the text the game displays on the currently open card.
    return page.evaluate("""async () => {
        const {tag, evidence} = await import('./mystery/game.js')
        const s = window.tandem().state
        if (s.view==='witness' && s.talk[s.index]) return tag(s.pins[s.index])
        if (s.view==='evidence' && s.found[s.index]) return evidence(s,s.index)
        throw Error('No unlocked card is open')
    }""")


def investigate(host, guest):
    pages = (host, guest)
    both(pages, "s.view==='brief'")
    dismiss(pages)
    # Each machine controls its own first-person heading. Return to true north
    # with an equal and opposite drag before the fixed-axis route below.
    for player,dx in zip(pages,[-160,160]):
        player.mouse.move(480,300)
        player.mouse.down()
        player.mouse.move(480+dx,300,steps=6)
        player.mouse.up()
    both(pages,"s.p[0].yaw<-.6 && s.p[1].yaw>.6")
    for player,dx in zip(pages,[-160,160]):
        player.mouse.down()
        player.mouse.move(480,300,steps=6)
        player.mouse.up()
    both(pages,"s.p.every(p=>Math.abs(p.yaw)<.01)")
    print('PASS independent camera turns on both peers',flush=True)
    witnesses, benches = host.evaluate("""async () => {
        const {witnesses, benches}=await import('./mystery/game.js')
        return [witnesses, benches]
    }""")
    pins, clues = [], []
    for index, x in enumerate(witnesses):
        walk(pages, x)
        pages[index % 2].keyboard.press('Space')
        both(pages, f"s.view==='witness' && s.index==={index} && s.talk[{index}]")
        pins.append(read_card(host).lower())
        assert pins[-1] == read_card(guest).lower()
        dismiss(pages)
        if index == len(benches):
            break
        walk(pages, benches[index])
        host.keyboard.press('Space')
        both(pages, f"s.view==='puzzle' && s.index==={index} && s.clock>.46")
        puzzle = (shutter, mirror, ledger)[index]
        puzzle(host, guest)
        both(pages, f"s.view==='evidence' && s.found[{index}] && s.score==={550*(index+1)}")
        clues.append(read_card(guest))
        assert clues[-1] == read_card(host)
        print('PASS', puzzle.__name__, 'both clients', flush=True)
        dismiss(pages)
    both(pages, 's.score===1800 && s.talk.every(Boolean) && s.found.every(Boolean)')
    metal = re.search(r'brass|silver', clues[0].lower()).group()
    shape = re.search(r'swallow|oak leaf', clues[1].lower()).group()
    suspect, = [i for i, pin in enumerate(pins) if metal in pin and shape in pin]
    print('Four witnesses and three clues, guest', suspect+1, metal, shape, flush=True)
    return suspect


def verdict(host, guest, suspect):
    pages = (host, guest)
    host.mouse.click(475,325)
    host.wait_for_function("document.pointerLockElement?.id==='game'")
    guest.keyboard.press('Shift')
    both(pages, "s.view==='book' && s.clock>.17")
    host.keyboard.press('Space')
    both(pages, 's.page===2 && s.clock>.17')
    for i, player in enumerate(pages):
        for choice in range(1, suspect+1):
            player.keyboard.press('d', delay=90)
            both(pages, f's.chosen[{i}]==={choice} && !s.oldX[{i}]')
        player.keyboard.press('Space')
        if i == 0:
            both(pages, 's.agree[0] && !s.agree[1]')
    both(pages, "s.view==='solved' && s.clock>.3 && s.score===2700 && !s.attempts")
    guest.keyboard.press('Space')
    both(pages, 's.end?.win && window.tandem().finished')
    host.wait_for_function('!document.pointerLockElement')
    results = []
    for i, page in enumerate(pages):
        page.locator('[data-action=again]').wait_for()
        result = observe(page, '[s.score,s.end,s.t,s.chosen]')
        sheet = page.locator('#sheet').inner_text()
        assert result[1]['title'] == 'Case closed' and result[1]['detail'] in sheet
        assert '2700 points' in sheet.replace(',', '') and 'Medal earned' in sheet
        page.screenshot(path=OUT / f'case-online-verdict-{i}.png')
        results.append(result)
    assert results[0] == results[1], results
    print('PASS identical results', results[0], flush=True)


def main():
    OUT.mkdir(exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browsers = [pw.chromium.launch(headless=True, args=['--enable-gpu']) for _ in range(2)]
        pages = [b.new_page(viewport={'width': 1080, 'height': 710}, locale='en-US') for b in browsers]
        host, guest = pages
        for p in pages:
            # Ignore Vite hot reloads during the case. PeerJS uses its own remote socket.
            p.route_web_socket(BASE.replace('http', 'ws', 1) + '**', lambda socket: None)
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.set_default_timeout(12000)
        try:
            connect(host, guest)
            seed = check_start(pages)
            suspect = investigate(host, guest)
            verdict(host, guest, suspect)
            action(guest, 'again')
            action(host, 'accept')
            assert check_start(pages) != seed
            both(pages, "s.view==='brief' && s.score===0 && !s.found.some(Boolean) && !s.talk.some(Boolean)")
            dismiss(pages)
            host.keyboard.press('Escape')
            guest.locator('[data-action=resume]').wait_for()
            action(guest, 'exit')
            for p in pages:
                p.locator('#stage').wait_for(state='hidden')
            assert not errors, errors
            print('PASS guest-initiated rematch, reset, pause and exit')
        except Exception:
            for i, p in enumerate(pages):
                print(i, errors, p.locator('#sheet').inner_text()[:300], flush=True)
                print(p.evaluate("""() => {
                    const {state:s,room}=window.tandem()
                    return s ? [s.view,s.index,s.clock,s.p,s.clue,s.score,s.chosen,s.agree] : room
                }"""), flush=True)
                p.screenshot(path=OUT / f'case-online-failure-{i}.png')
            raise
        finally:
            for b in browsers:
                b.close()


if __name__ == '__main__':
    main()
