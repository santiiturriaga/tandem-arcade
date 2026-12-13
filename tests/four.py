"""Exercise local tray pickup, column placement and the animated rematch on Vite."""
from io import BytesIO
from pathlib import Path
import sys
import time

from PIL import Image
from playwright.sync_api import expect, sync_playwright


base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397/'
out = Path('.tmp/four')
out.mkdir(exist_ok=True, parents=True)


def teal_below_board(image, bounds):
    # Exclude both reserve trays. During a release,
    # teal discs cross the wood below the lowest row and the numbered latch.
    x, y, w, h = (bounds[k] for k in ('x', 'y', 'width', 'height'))
    frame = Image.open(BytesIO(image)).convert('RGB')
    pixels = frame.crop((x + w*.35, y + h*.78, x + w*.65, y + h*.985))
    data = pixels.get_flattened_data() if hasattr(pixels, 'get_flattened_data') else pixels.getdata()
    return sum(g > 100 and b > 110 and min(g, b) > r + 60 for r, g, b in data)


def play(page):
    page.goto(base)
    page.locator('nav [data-tab=all]').click()
    page.locator('#grid [data-game=four]').click()
    page.locator('[data-action=local]').click()
    board = page.locator('#bonus canvas')
    board.wait_for()
    page.get_by_text('Recenter', exact=True).click()
    bounds = board.bounding_box()
    x, y, w, h = (bounds[k] for k in ('x', 'y', 'width', 'height'))
    center = x + w/2, y + h/2

    def ready(n):
        page.locator(f'#bonus canvas[data-step="{n}"][data-busy="0"][data-turn="{n%2}"]').wait_for()

    def move(n, drag):
        side = 1 if n % 2 else -1
        source = center[0] + side*h*.50, y + h*.82
        target = center[0] + (n % 2)*h*.091, center[1]
        ready(n)
        page.mouse.move(*source)
        page.mouse.down()
        if not drag:
            page.mouse.up()
        page.mouse.move(*target, steps=9)
        if n == 0:
            page.wait_for_timeout(250)
            page.screenshot(path=out/'held.png')
        if not drag:
            page.mouse.down()
        page.mouse.up()
        ready(n + 1)

    ready(0)
    page.mouse.click(*center)
    expect(board).to_have_attribute('data-step', '0')
    for n in range(7):
        move(n, n % 3 != 1)
    expect(page.locator('.move-text span')).to_have_text('Four in a row')
    settled = page.screenshot(path=out/'win.png')
    expect(page.locator('#modalTitle')).to_have_text('Player 1 wins')
    page.locator('[data-action=again]').click()
    expect(board).to_have_attribute('data-busy', '1')
    peak = 0
    deadline = time.monotonic() + 15
    while board.get_attribute('data-busy') == '1' and time.monotonic() < deadline:
        frame = page.screenshot()
        area = teal_below_board(frame, bounds)
        if area > peak:
            peak = area
            (out/'release.png').write_bytes(frame)
    ready(0)
    empty = page.screenshot(path=out/'reset.png')
    still = max(teal_below_board(image, bounds) for image in (settled, empty))
    assert peak > still + 500, ('Expected discs below board during rematch', still, peak)
    move(0, True)
    page.locator('#pause').click()
    page.locator('[data-action=exit]').click()
    expect(board).to_have_count(0)
    print(f'PASS local tray drags, clicks, win, spill ({peak} teal pixels), reset and next drop')


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--enable-gpu', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 760}, reduced_motion='no-preference')
    page.route_web_socket(base.replace('http', 'ws', 1) + '**', lambda ws: None)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
    page.set_default_timeout(16000)
    try:
        play(page)
        assert not errors, errors
    except Exception:
        page.screenshot(path=out/'failure.png')
        if errors:
            print(errors)
        raise
    finally:
        browser.close()
