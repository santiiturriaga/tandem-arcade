"""Play through the standalone Sunward port. Use --shots to refresh library previews."""
import argparse
from base64 import b64decode
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser(description=__doc__)
args.add_argument("base", nargs="?", default="http://127.0.0.1:4397/")
args.add_argument("--shots", action="store_true")
options = args.parse_args()
url = urljoin(options.base.rstrip("/") + "/", "ports/sunward/index.html")
shots = Path(__file__).resolve().parents[1] / "public" / "shots"
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 720}, has_touch=True)
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: errors.append(req.url)
            if req.url.startswith("http") and req.url != url else None)
    page.goto(url, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    cdp = page.context.new_cdp_session(page)

    def capture(name):
        if options.shots:
            page.wait_for_timeout(1450 if page.locator(".stage.flight").count() else 500)
            frame = cdp.send("Page.captureScreenshot", {"format": "webp", "quality": 97})
            (shots / (name + ".webp")).write_bytes(b64decode(frame["data"]))

    def hit(action):
        page.locator(f'[data-act="{action}"]:enabled').first.tap()

    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('sunward-v1-save'))")

    # Select instant dialogue. Resume the first conversation after a real reload.
    for action in ["settings", "text", "text", "close", "new", "guided", "intro", "next"]:
        hit(action)
    before = saved()
    assert before["screen"] == "dialogue" and before["guided"]
    capture("scenes/sunward-1")
    page.reload(wait_until="networkidle")
    page.keyboard.press("Enter")
    assert saved() == before
    page.keyboard.press("Escape")
    page.locator("#overlay.active").wait_for()
    page.keyboard.press("Escape")

    # Take the first available choice and skip optional missions through the UI.
    for leg in range(8):
        if leg:
            hit("sail")
            assert page.locator(".stage.flight").evaluate(
                "el => getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)'")
            if leg == 2:
                capture("scenes/sunward-2")
            if leg == 6:
                capture("sunward")
        page.evaluate("""() => {
            const actions = {flight:'skip', dialogue:'next', brief:'pass'};
            for (let step = 0; step < 100; step++) {
                const {screen} = JSON.parse(localStorage.getItem('sunward-v1-save'));
                if (screen === 'port' || screen === 'victory') return;
                const selector = screen === 'decision' ? '[data-act^="pick:"]'
                    : '[data-act="' + actions[screen] + '"]';
                document.querySelector('#deck ' + selector + ':enabled').click();
            }
            throw Error('Crossing did not end');
        }""")
        assert saved()["leg"] == leg + 1
    assert saved()["screen"] == "victory" and saved()["sleepers"] == 240
    page.set_viewport_size({"width": 390, "height": 844})
    hit("home")
    for action in ["new", "replace", "classic", "refit:1", "crew", "talk:ivo"]:
        hit(action)
    assert saved()["screen"] == "dialogue" and not saved()["guided"]
    assert page.locator("#deck").evaluate("el => el.scrollWidth === el.clientWidth")
    browser.close()
    assert not errors, errors
    print("PASS Sunward: eight crossings, restore, pause, Classic touch controls, no asset requests")
