"""Run against a Vite dev server with python tests/case_online.py [--party] [URL].

Use --party to exercise the single-link relay instead of a room code.
Both Chromium processes play with mouse and keyboard, using the dev
inspector only for observations and timing.
"""
import argparse
import re
import secrets
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright


OUT = Path('.tmp/netqa')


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


def connect(host, guest, base, party):
    if party:
        url = base + '#party=' + secrets.token_urlsafe(18)
        host.goto(url, wait_until='networkidle')
        host.locator('#members').get_by_text('Party 1/2').wait_for(timeout=25000)
        guest.goto(url, wait_until='networkidle')
        for page in (host, guest):
            page.locator('#members .live').wait_for(timeout=25000)
        host.locator('.play[data-game=alibi]').click()
        guest.get_by_role('button', name='Join game', exact=True).click()
        return
    host.goto(base, wait_until='networkidle')
    action(host, 'host')
    code = host.locator('[data-action=copy-code]').inner_text(timeout=22000).strip()
    assert len(code) == 7
    guest.goto(base + '#room=' + code, wait_until='networkidle')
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


def steer(pages, values, targets, tolerance, speed=3.9, keys=('a', 'd')):
    """Steer each detective independently, including corrections for input latency."""
    held = [None, None]
    released = [False, False]
    remote_start = None
    sample = "s.view==='evidence' ? null : " + values
    deadline = monotonic() + 16
    try:
        while monotonic() < deadline:
            current = observe(pages[0], sample)
            if current is None:
                return
            for i, (pos, target) in enumerate(zip(current, targets)):
                if released[i] or target is None:
                    continue
                # Release the remote key early. A queued key-up travels the
                # same path as the key-down before the host stops moving.
                lead = speed * .16 if i and held[i] and pos != remote_start else 0
                key = None if abs(pos-target) <= max(tolerance, lead) else keys[1] if pos < target else keys[0]
                if held[i] != key:
                    if held[i]:
                        pages[i].keyboard.up(held[i])
                        released[i] = True
                        key = None
                    else:
                        pages[i].keyboard.down(key)
                        if i:
                            remote_start = pos
                    held[i] = key
            if not any(held):
                # The host applies both keys. Wait for its release tick
                # before deciding whether a short correction is needed.
                wait(pages[0], '!s.oldX.some(Boolean)')
                rest = observe(pages[0], sample)
                if rest is None or all(y is None or abs(x-y) <= tolerance for x, y in zip(rest, targets)):
                    return
                released = [False, False]
            pages[0].wait_for_timeout(20)
        raise AssertionError((values, current, targets))
    finally:
        for page, key in zip(pages, held):
            if key:
                page.keyboard.up(key)


def walk(pages, coords):
    x,z=coords
    # Use a shared aisle before approaching each station from its open side.
    aisle = 40 if z > 20 else 0
    steer(pages,'s.p.map(p=>p.z)',[aisle,aisle],.31,keys=('w','s'))
    steer(pages,'s.p.map(p=>p.x)',[x-.25,x+.25],.4)
    target=z+.95 if z<aisle else z-.95
    steer(pages,'s.p.map(p=>p.z)',[target,target],.35,keys=('w','s'))


def enter_wing(pages):
    steer(pages, 's.p.map(p=>p.z)', [0, 0], .3, keys=('w', 's'))
    steer(pages, 's.p.map(p=>p.x)', [15.2, 15.2], .36)
    for i, page in enumerate(pages):
        page.keyboard.press('Space')
        both(pages, f's.p[{i}].z>40')
    both(pages, "s.view==='walk' && s.p.every(p=>p.z>40)")
    print('PASS both detectives entered the private wing', flush=True)


def study(pages, score):
    host, guest = pages
    steer(pages, 's.p.map(p=>p.z)', [40, 40], .32, keys=('w', 's'))
    steer(pages, 's.p.map(p=>p.x)', [-1.75, 0], .32)
    steer(pages, 's.p.map(p=>p.z)', [36.65, None], .31, keys=('w', 's'))
    host.keyboard.down('Space')
    try:
        both(pages, 's.study.open>.94')
        steer(pages, 's.p.map(p=>p.z)', [None, 26.1], .4, keys=('w', 's'))
        guest.keyboard.press('Space')
        both(pages, "s.view==='books' && s.clock>.46")
        host.screenshot(path=OUT / 'case-online-guard.png')
        guest.screenshot(path=OUT / 'case-online-books.png')
        pick = observe(guest, 's.study.pick')
        target = observe(host, 's.study.target')
        assert pick in range(5) and target in range(5)
        for _ in range((target-pick) % 5):
            pick = (pick+1) % 5
            hold_until(pages, 1, 'd', f's.study.pick==={pick}')
        guest.keyboard.press('Space')
        both(pages, "s.view==='secret' && s.study.solved")
    finally:
        host.keyboard.up('Space')
    both(pages, f"s.view==='secret' && s.clock>2 && s.score==={score+500}")
    dismiss(pages)
    print('PASS guard, bookshelf and secret passage', flush=True)
    return score+500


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
    pages = (host, guest)
    both(pages, 's.clue.turns.length===6 && s.clue.turns.every(Boolean)')
    host.screenshot(path=OUT / 'case-online-mirrors.png')
    for i, turn in enumerate(observe(host, 's.clue.turns')):
        hold_until(pages, i % 2, 'd' if turn < 0 else 'a', f's.clue.turns[{i}]===0')
    both(pages, 's.clue.light>.55')
    guest.screenshot(path=OUT / 'case-online-stone.png')
    color = guest.evaluate("""async () => {
        const {stones,gemEvidence}=await import('./mystery/mechanisms.js')
        const lit=gemEvidence(window.tandem().state).color
        return stones.findIndex(([name])=>name===lit)
    }""")
    assert color in range(4)
    for pick in range(1, color+1):
        hold_until(pages, 1, 'd', f's.clue.pick==={pick}')
    guest.keyboard.press('Space')
    both(pages, "s.view==='evidence' || s.clue.result>0")


def maze(host, guest):
    pages = (host, guest)
    host.screenshot(path=OUT / 'case-online-labyrinth.png')
    # Read the direction to the next opening from the host's current ball
    # position. Only physical keyboard events are sent to the two clients.
    held = [None, None]
    keys = {'KeyA': 'a', 'KeyD': 'd', 'ArrowUp': 'w', 'ArrowDown': 's', None: None}
    deadline = monotonic() + 55
    try:
        while monotonic() < deadline:
            desired = host.evaluate("""async () => {
                const {solveMechanism}=await import('./mystery/mechanisms.js')
                const s=window.tandem().state
                return s.view==='puzzle' && !s.clue.sink ? solveMechanism(s) : null
            }""")
            if desired is None:
                return
            for i, key in enumerate(desired):
                key = keys[key]
                if held[i] != key:
                    if held[i]:
                        pages[i].keyboard.up(held[i])
                    if key:
                        pages[i].keyboard.down(key)
                    held[i] = key
            host.wait_for_timeout(45)
        raise AssertionError(('Maze timed out', observe(host, 's.clue.ball')))
    finally:
        for page, key in zip(pages, held):
            if key:
                page.keyboard.up(key)


def ledger(host, guest):
    try:
        for _ in range(6):
            guest.keyboard.down('Space')
            wait(guest, "s.view==='evidence' || s.clue.value>.46")
            guest.keyboard.up('Space')
            if observe(guest, "s.view==='evidence'"):
                return
            host.keyboard.down('Space')
            # The guest may still be rendering the end of the previous patrol.
            both((host, guest), "s.view==='evidence' || s.clue.value<.2")
            if observe(guest, "s.view==='evidence'"):
                return
            host.keyboard.up('Space')
    finally:
        host.keyboard.up('Space')
        guest.keyboard.up('Space')
    raise AssertionError('Ledger search did not finish')


def radio(host, guest):
    frequencies = observe(host, 's.clue.frequency')
    steer((host, guest), '[s.clue.a,s.clue.b]', frequencies, .14, speed=.68)


def safe(host, guest):
    pages = (host, guest)
    for n, digits in enumerate(observe(host, 's.clue.dials')):
        for i, field in enumerate(('a', 'b')):
            value = observe(pages[i], f's.clue.{field}')
            delta = (digits[i] - value + 5) % 10 - 5
            for _ in range(abs(delta)):
                value = (value + (1 if delta > 0 else -1)) % 10
                hold_until(pages, i, 'd' if delta > 0 else 'a', f's.clue.{field}==={value}')
            pages[i].keyboard.press('Space')
            if i == 0:
                both(pages, 's.clue.ready[0]')
        both(pages, f"s.view==='evidence' || s.clue.n==={n+1}")


def cipher(host, guest):
    for n, direction in enumerate(observe(host, 's.clue.code')):
        hold_until((host, guest), n % 2, 'd' if direction > 0 else 'a',
                   f"s.view==='evidence' || s.clue.n==={n+1}")


def footprint(host, guest):
    pages = (host, guest)
    target, score = observe(host, '[s.printSize,s.score]')
    assert target in range(36, 47)
    both(pages, f's.printSize==={target} && s.clue.size===41')
    guest.screenshot(path=OUT / 'case-online-footprint.png')
    # Let the host make a bad measurement, then have the guest correct it.
    size = 40 if target >= 41 else 42
    hold_until(pages, 0, 'a' if size == 40 else 'd', f's.clue.size==={size}')
    host.keyboard.press('Space')
    both(pages, f"s.view==='puzzle' && s.flash>0 && !s.found[s.index] && s.score==={score}")
    both(pages, '!s.flash')
    size = observe(host, 's.clue.size')
    for _ in range(abs(target - size)):
        key = 'd' if size < target else 'a'
        size += 1 if key == 'd' else -1
        hold_until(pages, 1, key, f's.clue.size==={size}')
    guest.keyboard.press('Space')


def read_card(page):
    # Only read the text the game displays on the currently open card.
    return page.evaluate("""async () => {
        const {tag, testimony, detail, evidence, reasons} = await import('./mystery/game.js')
        const s = window.tandem().state
        if (s.view==='witness' && s.talk[s.index])
            return [tag(s.pins[s.index]),s.press?detail(s,s.index):testimony(s,s.index),s.sizes[s.index]]
        if (s.view==='evidence' && s.found[s.index]) return evidence(s,s.index)
        if (s.view==='proof') return reasons(s)
        throw Error('No unlocked card is open')
    }""")


def deduce(page, guests, clues):
    # Match the evidence to the authored story independently of the live
    # assignments and ordering. The pin and the print each leave two candidates.
    story, = page.evaluate("""async ([evidence,twist]) => {
        const {venues}=await import('./mystery/cases.js')
        return venues.flatMap(v=>v.cases)
            .filter(f=>f.evidence===evidence && f.twist===twist)
    }""", clues[2:4])
    metal = re.search(r'brass|silver', clues[0].lower()).group()
    shape = re.search(r'swallow|oak leaf', clues[1].lower()).group()
    matches = [i for i, (pin, _, _) in enumerate(guests) if metal in pin.lower() and shape in pin.lower()]
    assert len(matches) == 2, matches
    if len(clues) == 6:
        assert clues[4] == story['record']
    size = int(re.search(r'\bEU (\d+)\b', clues[-1]).group(1))
    prints = [i for i, (_, _, shoe) in enumerate(guests) if shoe == size]
    assert len(prints) == 2, prints
    suspect, = [i for i in matches if guests[i][1] == story['alibi']]
    other, = [i for i in matches if guests[i][1] == story['truths'][0]]
    assert suspect != other
    assert set(prints).intersection(matches) == {suspect}
    print('PASS', story['title'], metal, shape, 'evidence contradicts guest', suspect+1, flush=True)
    return suspect, story['why']


def hold_until(pages, i, key, condition):
    pages[i].keyboard.down(key)
    try:
        both(pages, condition)
    finally:
        pages[i].keyboard.up(key)
    both(pages, f'!s.oldX[{i}]')


def investigate(host, guest):
    pages = (host, guest)
    both(pages, "s.view==='brief'")
    dismiss(pages)
    guest.keyboard.press('j')
    both(pages, 's.p[1].height>.1 && !s.p[0].height')
    both(pages, 's.p.every(p=>p.height===0 && p.vy===0 && !p.jumpHeld)')
    print('PASS guest jump and landing on both peers', flush=True)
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
    layout = '[s.cast,s.witnesses,s.benches,s.tasks]'
    cast, witnesses, benches, tasks = observe(host, layout)
    assert [cast, witnesses, benches, tasks] == observe(guest, layout)
    assert 4 <= len(witnesses) == len(cast) == len(set(cast)) <= 6
    puzzles = (shutter, mirror, ledger, radio, safe, cipher, footprint, maze)
    assert 5 <= len(benches) == len(tasks) == len(set(tasks)) <= 6
    assert all(0 <= task < len(puzzles) for task in tasks)
    assert tasks[-1] == 6
    print('PASS shared layout,', len(cast), 'witnesses and tasks', tasks, flush=True)
    guests, clues = [None] * len(cast), [None] * len(tasks)
    score = 0
    # Sweep each wing once in each direction. Keep cards indexed by slot,
    # regardless of the order in which the detectives reach them.
    for index, coords in sorted(enumerate(witnesses), key=lambda item: item[1][0]):
        walk(pages, coords)
        pages[index % 2].keyboard.press('Space')
        score += 150
        both(pages, f"s.view==='witness' && s.index==={index} && s.talk[{index}] && s.score==={score}")
        guests[index] = read_card(host)
        assert guests[index] == read_card(guest)
        assert guests[index][2] in range(36, 47)
        if index == 0:
            both(pages, 's.clock>.3')
            guest.keyboard.press('Shift')
            both(pages, f"s.view==='witness' && s.press && s.pressed[0] && s.score==={score}")
            follow = read_card(guest)
            assert follow == read_card(host) and follow[1] != guests[0][1]
            dismiss(pages)
            host.keyboard.press('Space')
            both(pages, f"s.view==='witness' && !s.press && s.pressed[0] && s.score==={score}")
            assert read_card(host) == read_card(guest) == guests[0]
        dismiss(pages)
    both(pages, f's.focus==={index} && s.talk.every(Boolean)')
    print('PASS all witnesses and follow-up question', flush=True)
    entered = False
    for index, coords in sorted(enumerate(benches), key=lambda item: (item[1][1] > 20, -item[1][0])):
        if coords[1] > 20 and not entered:
            enter_wing(pages)
            entered = True
        walk(pages, coords)
        host.keyboard.press('Space')
        both(pages, f"s.view==='puzzle' && s.index==={index} && s.clock>.46")
        puzzle = puzzles[tasks[index]]
        puzzle(host, guest)
        score += 400
        both(pages, f"s.view==='evidence' && s.index==={index} && s.found[{index}] && s.score==={score}")
        clues[index] = read_card(guest)
        assert clues[index] and clues[index] == read_card(host)
        if puzzle is footprint:
            assert f"EU {observe(guest, 's.printSize')}" in clues[index]
        hold_until(pages, 0, 'ArrowRight', 's.examYaw>.2')
        hold_until(pages, 1, 'ArrowUp', 's.examTilt<-.15 && s.examYaw>.2')
        if index == 2:
            dismiss(pages)
            guest.keyboard.press('Space')
            both(pages, f"s.view==='evidence' && s.index===2 && !s.examYaw && !s.examTilt && s.score==={score}")
            assert read_card(host) == read_card(guest) == clues[index]
        print('PASS', puzzle.__name__, 'both clients', flush=True)
        dismiss(pages)
    both(pages, f's.score==={score} && s.talk.every(Boolean) && s.found.every(Boolean)')
    if not entered:
        enter_wing(pages)
    score = study(pages, score)
    return (*deduce(host, guests, clues), score)


def vote(pages, field, pick, score):
    # Disagree once at each step, then settle on the shared conclusion.
    host, guest = pages
    host.keyboard.press('Space')
    both(pages, 's.agree[0] && !s.agree[1]')
    hold_until(pages, 1, 'ArrowRight', f's.{field}[1]===1')
    guest.keyboard.press('Space')
    both(pages, f's.flash>0 && !s.agree.some(Boolean) && !s.attempts && s.score==={score}')
    hold_until(pages, 1, 'ArrowLeft', f's.{field}[1]===0')
    for i, player in enumerate(pages):
        for choice in range(1, pick+1):
            hold_until(pages, i, 'd', f's.{field}[{i}]==={choice}')
        player.keyboard.press('Space')
        if i == 0:
            both(pages, 's.agree[0] && !s.agree[1]')


def verdict(host, guest, suspect, reasons, score):
    pages = (host, guest)
    focus, count = observe(host, '[s.focus,s.cast.length]')
    host.mouse.click(475,325)
    host.wait_for_function("document.pointerLockElement?.id==='game'")
    guest.keyboard.press('Shift')
    both(pages, f"s.view==='book' && s.page===0 && s.focus==={focus} && s.clock>.7")
    # The casebook caches its canvas after the opening animation. Check the
    # actual overlay is repainted for both peers when browsing a new guest.
    def overlay(page):
        return page.locator('#game').evaluate('canvas=>canvas.toDataURL()')
    before = [overlay(p) for p in pages]
    hold_until(pages, 1, 'ArrowRight', f"s.view==='book' && s.page===0 && s.focus==={(focus+1)%count}")
    for i, p in enumerate(pages):
        assert overlay(p) != before[i], f'Player {i+1} still sees the old casebook page'
    host.keyboard.press('Space')
    both(pages, 's.page===2 && s.clock>.17')
    vote(pages, 'chosen', suspect, score)
    both(pages, f"s.view==='proof' && s.clock>.25 && !s.agree.some(Boolean) && s.score==={score}")
    options = read_card(host)
    assert options == read_card(guest) and sorted(options) == sorted(reasons)
    host.screenshot(path=OUT / 'case-online-proof.png')
    proof = options.index(reasons[0])
    vote(pages, 'proof', proof, score)
    score += 900
    both(pages, f"s.view==='solved' && s.clock>.3 && s.score==={score} && !s.attempts")
    both(pages, f"s.chosen.every(i=>i==={suspect}) && s.proof.every(i=>i==={proof})")
    guest.keyboard.press('Space')
    both(pages, 's.end?.win && window.tandem().finished')
    host.wait_for_function('!document.pointerLockElement')
    results = []
    for i, page in enumerate(pages):
        page.locator('[data-action=again]').wait_for()
        result = observe(page, '[s.score,s.end,s.t,s.chosen,s.proof]')
        sheet = page.locator('#sheet').inner_text()
        assert result[1]['title'] == 'Case closed' and result[1]['detail'] in sheet
        assert f'{score} points' in sheet.replace(',', '') and 'Medal earned' in sheet
        page.screenshot(path=OUT / f'case-online-verdict-{i}.png')
        results.append(result)
    assert results[0] == results[1], results
    print('PASS identical results', results[0], flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4397')
    parser.add_argument('--party', action='store_true', help='Use a fresh shared party link')
    args = parser.parse_args()
    base = args.url.split('#', 1)[0]
    vite = base.split('?', 1)[0].rstrip('/').replace('http', 'ws', 1) + '/**'
    OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browsers = [pw.chromium.launch(headless=True, args=['--enable-gpu']) for _ in range(2)]
        pages = [b.new_page(viewport={'width': 1080, 'height': 710}, locale='en-US') for b in browsers]
        host, guest = pages
        for p in pages:
            # Ignore local Vite reloads without intercepting the remote relay.
            p.route_web_socket(vite, lambda socket: None)
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.set_default_timeout(12000)
        try:
            connect(host, guest, base, args.party)
            seed = check_start(pages)
            suspect, reasons, score = investigate(host, guest)
            verdict(host, guest, suspect, reasons, score)
            action(guest, 'again')
            action(host, 'accept')
            assert check_start(pages) != seed
            both(pages, "s.view==='brief' && s.score===0 && !s.found.some(Boolean) && !s.talk.some(Boolean)")
            both(pages, '!s.pressed.some(Boolean) && !s.proof.some(Boolean) && !s.agree.some(Boolean) && !s.attempts')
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
                    return s ? [s.view,s.index,s.clock,s.p,s.clue,s.score,s.focus,s.chosen,s.proof,s.agree] : room
                }"""), flush=True)
                p.screenshot(path=OUT / f'case-online-failure-{i}.png')
            raise
        finally:
            for b in browsers:
                b.close()


if __name__ == '__main__':
    main()
