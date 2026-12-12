from playwright.sync_api import sync_playwright
from pathlib import Path
import secrets,sys
base=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4418/?relay=1')
url=base.split('#')[0]+'#party='+secrets.token_urlsafe(18)
Path('.tmp').mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-gpu','--disable-renderer-backgrounding','--disable-background-timer-throttling'])
    a,g=[b.new_page(viewport={'width':1280,'height':720}) for _ in range(2)]
    for p in (a,g):
        p.add_init_script("Object.defineProperty(window,'RTCPeerConnection',{value:undefined})")
        p.on('pageerror',lambda e:print('ERR',e,flush=True))
        p.set_default_timeout(12000)
    a.goto(url)
    a.locator('#members').get_by_text('Party 1/2',exact=False).wait_for()
    g.goto(url)
    for p in (a,g):
        p.locator('#members .live').wait_for()
        print(p.locator('#members').inner_text().strip(),flush=True)
    a.locator('.play').click()
    g.locator('[data-action=accept]').wait_for()
    g.screenshot(path='.tmp/party-prompt.png')
    g.locator('[data-action=accept]').click()
    for p in (a,g):p.locator('.scene-layer').wait_for(timeout=18000)
    a.wait_for_timeout(1300)
    a.keyboard.press('Space')
    g.wait_for_timeout(1200)
    g.keyboard.press('Space')
    a.wait_for_timeout(750)
    for i,p in enumerate([a,g]):
        if '127.0.0.1:4417' in base:print('view',p.evaluate('window.tandem().state.view'))
        p.screenshot(path='.tmp/partyscene'+str(i)+'.jpg')
    g.locator('#pause').click()
    a.locator('[data-action=exit]').click()
    g.locator('#stage').wait_for(state='hidden')
    print('PASS shared party, invitation, both 3D clients and exit',flush=True)
    b.close()
