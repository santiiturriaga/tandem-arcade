"""Shared party on Vite or Pages. Check local guest feedback and multiple game types."""
from pathlib import Path
import sys,secrets
from playwright.sync_api import sync_playwright
base=next((s for s in sys.argv if s.startswith('http')),'http://127.0.0.1:4397/')
url=base.split('#')[0]+'#party='+secrets.token_urlsafe(18)+'&seats=8&game=recital'
dev='4397/' in base
count=8 if '--eight' in sys.argv else 2 if '--two' in sys.argv else 3
out=Path('.tmp/party8')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    errors=[]
    pages=[]
    for i in range(count):
        p=b.new_page(viewport={'width':840,'height':526} if count>3 else {'width':1280,'height':770},device_scale_factor=1)
        p.set_default_timeout(30000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text[:160]) if 'unavailable, continuing' in m.text or 'switched to 2D' in m.text else None)
        if dev:p.route_web_socket('ws://127.0.0.1:4397/**',lambda ws:None)
        p.goto(url)
        pages.append(p)
        pages[0].locator('#members button',has_text=f'Party {i+1}/8').wait_for()
    a,g=pages[0],pages[-1]
    for p in pages:p.locator('#members .live',has_text=f'Party {count}/8').wait_for()
    def action(p,name):p.locator(f'[data-action={name}]:visible').first.click()
    action(g,'room')
    g.wait_for_timeout(250)
    g.screenshot(path=out/'seats.jpg')
    assert g.locator('.seat-grid .taken').count()==count
    action(g,'close')
    print('Group formed',count,flush=True)
    for game in ('recital','alibi','rollmate','skyline'):
        if game=='recital':a.locator('.play[data-game=recital]').click()
        else:
            a.locator('nav [data-tab=all]').click()
            a.locator('[data-game="'+game+'"]:visible').first.click()
        g.locator('[data-action=accept]').wait_for()
        for p in pages[1:]:
            action(p,'accept')
        for p in pages:p.locator('.scene-layer').wait_for()
        a.wait_for_timeout(1230)
        if game in ('recital','alibi'):
            a.keyboard.press('Space',delay=1800 if game=='recital' else 0)
            a.wait_for_timeout(1100)
            if game=='alibi':
                a.keyboard.press('Space')
                a.wait_for_timeout(970)
            if dev:
                for p in pages:p.wait_for_function("window.tandem().state?.view==='walk'")
                lag=g.evaluate("""async()=>{
                  const get=()=>window.tandem(),me=get().seat
                  const x=get().state.p[me].x
                  let local,host
                  const start=performance.now()
                  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}))
                  while(performance.now()-start<2800){
                    await new Promise(requestAnimationFrame)
                    const now=performance.now()-start
                    if(!local&&get().camera?.x>x+.004)local=now
                    if(get().state.p[me].x>x+.004){host=now;break}
                  }
                  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}))
                  return [local,host]
                }""")
                print(game,'first local camera and confirmed movement in ms',lag,flush=True)
                assert all(lag) and lag[0]<lag[1]
            else:
                g.keyboard.down('d')
                g.wait_for_timeout(640)
                g.keyboard.up('d')
        else:
            a.keyboard.down('w')
            g.keyboard.press('Space')
            g.wait_for_timeout(800)
            a.keyboard.up('w')
        g.wait_for_timeout(650)
        if game=='skyline' and count>2:
            assert 'P1 + P2' in g.locator('#points').inner_text()
        if dev:
            for p in pages:
                p.wait_for_function('window.tandem().state.t>.9')
                if game in ('recital','alibi'):assert p.evaluate('window.tandem().state.p.length')==count
        for i,p in enumerate([a,g]):p.screenshot(path=out/(game+str(i)+'.jpg'),quality=90)
        g.locator('#pause').click()
        a.locator('[data-action=resume]').wait_for()
        action(a,'exit')
        for p in pages:p.locator('#stage').wait_for(state='hidden')
        assert not errors,errors
        print('PASS',count,game,'joined, rendered, guest pause, shared exit',flush=True)
    b.close()
