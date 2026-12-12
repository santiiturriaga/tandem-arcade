"""Run python tests/trivia.py [site URL] against a real two-player room."""
import json
from pathlib import Path
import subprocess
import sys

from playwright.sync_api import expect, sync_playwright


def load_answers():
    # Evaluate the local ES modules independently of the running site.
    script = """
        import {readdirSync} from 'node:fs'
        const topics = []
        for (const file of readdirSync('./packs').filter(f => f.endsWith('.js'))) {
            topics.push(...(await import('./packs/' + file)).default)
        }
        console.log(JSON.stringify(topics))
    """
    data = subprocess.check_output(
        ['node', '--input-type=module', '-e', script],
        cwd=Path(__file__).resolve().parents[1] / 'trivia',
    )
    return {t['prompt']: t['answers'] for t in json.loads(data)}


def action(page, name):
    page.locator(f'[data-action="{name}"]:visible').first.click()


def connect(host, guest, url):
    host.goto(url)
    action(host, 'host')
    code = host.locator('[data-action=copy-code]').inner_text(timeout=25000).strip()
    assert len(code) == 7
    guest.goto(url.split('#')[0] + '#room=' + code)
    expect(guest.locator('#roomcode')).to_have_value(code)
    action(guest, 'connect')
    for page in (host, guest):
        page.locator('#members .live').wait_for(timeout=25000)
        page.locator('#sheet .primary').click()
    tab = host.locator('[data-tab=all]:visible').first
    if tab.count():
        tab.click()
    host.locator('[data-game=deepcut]:visible').first.click()
    action(host, 'invite')
    action(guest, 'accept')
    expect(guest.locator('.dc-theme')).to_be_disabled()
    host.get_by_role('button', name='Relaxed').click()
    expect(guest.get_by_role('button', name='Relaxed')).to_have_attribute('aria-pressed', 'true')
    host.get_by_role('button', name='Start game').click()


def play(host, guest, bank):
    pages = (host, guest)
    history = []
    for n in range(5):
        for page in pages:
            expect(page.locator('.dc-clock')).to_have_text('Relaxed')
            expect(page.locator('.dc-challenge')).to_contain_text(f'Round {n + 1} / 5')
        prompt = host.locator('#dc-question').text_content()
        expect(guest.locator('#dc-question')).to_have_text(prompt)
        assert prompt not in history
        history.append(prompt)
        answers = bank[prompt]
        # The first and last entries are always worth 20 and 100.
        # Match on the first round to check that it earns no team bonus.
        picks = [answers[0].split('|')[0], answers[-1 if n else 0].split('|')[0]]
        if not n:
            field = host.locator('.dc-input')
            field.fill('invalid_answer_999999')
            field.press('Enter')
            expect(host.locator('#dc-feedback')).to_contain_text('Try another')
        first = n % 2
        for i in (first, 1 - first):
            field = pages[i].locator('.dc-input')
            field.fill(picks[i])
            if i == first:
                field.press('Enter')
                expect(pages[i].locator('.dc-locked')).to_be_visible()
                expect(pages[1-i].locator('.dc-remote')).to_have_text('Partner locked in')
            else:
                pages[i].get_by_role('button', name='Lock in').click()
        scores = [20 * (n + 1), 20 + 100 * n, 40 + 145 * n]
        for page in pages:
            expect(page.locator('.dc-pick')).to_have_text(picks)
            expect(page.locator('.dc-gain')).to_have_text(['+20', '+100' if n else '+20'])
            expect(page.locator('.dc-notes')).to_contain_text('+25 team bonus' if n else 'no bonus')
            expect(page.locator('.dc-hud .dc-value')).to_have_text(list(map(str, scores)))
        print(f'Round {n + 1}: {prompt!a} {picks!a} {scores}', flush=True)
        host.get_by_role('button', name='See results' if n == 4 else 'Next round').click()

    for page in pages:
        expect(page.locator('.dc-summaryScore')).to_have_text('620 team points')
        expect(page.locator('.dc-recap h2')).to_have_text('Player 2 wins!')
        expect(page.locator('.dc-logpoints')).to_have_text(['20', '20'] + ['20', '100'] * 4)
        for i, prompt in enumerate(history):
            expect(page.locator('.dc-logline').nth(i)).to_have_attribute('title', prompt)
    host.get_by_role('button', name='Finish').click()
    for page in pages:
        expect(page.locator('#modalTitle')).to_have_text('Player 2 wins!')
        expect(page.locator('#sheet .best')).to_have_text('620 points')
        expect(page.locator('#sheet')).to_contain_text('Medal earned')
        expect(page.locator('#sheet [data-action=again]')).to_be_visible()


if __name__ == '__main__':
    url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4394/'
    bank = load_answers()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--enable-gpu', '--disable-background-timer-throttling',
                                           '--disable-renderer-backgrounding'])
        errors = []
        try:
            host, guest = [browser.new_page(viewport={'width': 1080, 'height': 710}) for _ in range(2)]
            for page in (host, guest):
                page.set_default_timeout(15000)
                page.on('pageerror', lambda e: errors.append(str(e)))
            connect(host, guest, url)
            play(host, guest, bank)
            assert not errors, errors
            print('PASS Deep Cut online: P1 100, P2 420, bonuses 100, team 620')
        finally:
            browser.close()
