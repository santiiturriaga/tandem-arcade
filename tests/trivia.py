"""Run python tests/trivia.py [site URL] against a real two-player room."""
import sys
from playwright.sync_api import expect, sync_playwright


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
    host.locator('[data-game=chimpillion]:visible').first.click()
    action(host, 'invite')
    action(guest, 'accept')


if __name__ == '__main__':
    from ports_online import chimpillion
    base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397/'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--disable-background-timer-throttling'])
        host,guest=browser.new_page(),browser.new_page()
        if base.startswith('http://127.0.0.1'):
            for page in (host,guest):
                page.route_web_socket(base.split('?')[0].replace('http','ws',1)+'**',lambda ws:None)
        connect(host, guest, base)
        chimpillion(host, guest)
        print('PASS room-code Chimpillion gameplay')
        browser.close()
