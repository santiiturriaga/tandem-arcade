"""Run with two isolated Chromium contexts against the preview or a Pages URL."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json
BASE = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4381/'
out=Path('.tmp')
out.mkdir(exist_ok=True)
events=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    a,b=[browser.new_page(viewport={'width':1080,'height':710}) for _ in range(2)]
    for p in (a,b):
        p.set_default_timeout(12000)
        p.on('pageerror',lambda e:events.append(str(e)))
        p.on('console',lambda m:print('console',m.text[:190]) if m.type=='error' else None)
    def button(p,action):
        p.locator('[data-action="'+action+'"]').first.click()
    def wait(p,sel,timeout=15000):
        p.locator(sel).first.wait_for(state='visible',timeout=timeout)
    def choose(p,game):
        p.locator('nav [data-tab=all]').click()
        p.locator('[data-game="'+game+'"]:visible').first.click()
    try:
        a.goto(BASE,wait_until='networkidle')
        button(a,'host')
        wait(a,'[data-action=copy-code]',22000)
        code=a.locator('[data-action=copy-code]').inner_text().strip()
        assert len(code)==7
        b.goto(BASE+'#room='+code,wait_until='networkidle')
        assert b.locator('#roomcode').input_value()==code
        button(b,'connect')
        for p in (a,b):
            wait(p,'#members .live',24000)
            if 'relay=' in BASE:assert 'Relay' in p.locator('#sheet').inner_text()
            p.locator('#sheet .primary').click()
        print('Connected two clients', 'via relay' if 'relay=' in BASE else 'automatically',flush=True)
        for i,game in enumerate(sys.argv[2:] or ['undertow','skyline','starhold']):
            first,other=[(a,b),(b,a)][i%2]
            choose(first,game)
            button(first,'invite')
            button(other,'accept')
            for p in (a,b):wait(p,'#stage')
            if game=='chimpillion':
                a.wait_for_timeout(2200)
                for j,p in enumerate((a,b)):
                    p.screenshot(path=out/f'online-{game}-{j}.png')
                    print('Trivia',p.frame_locator('#bonus iframe').locator('body').inner_text()[:200])
            else:
                a.keyboard.down('d')
                b.keyboard.down('a')
                b.keyboard.press('Space')
                b.wait_for_timeout(830)
                a.keyboard.up('d')
                b.keyboard.up('a')
                b.wait_for_timeout(300)
                b.locator('#pause').click()
                for p in (a,b):wait(p,'#sheet [data-action=resume]')
                if i==0:
                    for j,p in enumerate((a,b)):p.locator('#screen').screenshot(path=out/f'online-{game}-{j}.png')
                button(a,'resume')
                a.wait_for_timeout(200)
            a.locator('#pause').click()
            wait(b,'#sheet [data-action=resume]')
            button(b,'exit')
            for p in (a,b):p.locator('#stage').wait_for(state='hidden')
            print('PASS',game,'2 clients, synchronized pause and exit',flush=True)
        assert not events,events
        button(b,'room')
        button(b,'leave')
        wait(a,'#sheet [data-action=room]')
        print('PASS friend left and host can reinvite')
    except Exception:
        for j,p in enumerate((a,b)):
            print(j,p.locator('#sheet').inner_text()[:500],events[:5])
            p.screenshot(path=out/f'room-failure-{j}.png')
        raise
    finally:browser.close()
