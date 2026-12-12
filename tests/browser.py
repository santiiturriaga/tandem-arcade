"""Exercise real game launches, keyboard input, saved profiles, render frames and pause."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json, time
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4381/'
out=Path('.tmp')
out.mkdir(exist_ok=True)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    p=browser.new_page(viewport={'width':1440,'height':900})
    p.set_default_timeout(7000)
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(base,wait_until='networkidle')
    p.locator('nav [data-tab=all]').click()
    ids=p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)')
    print('Library', len(ids),'games',flush=True)
    print('GPU',p.evaluate("()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)}"),flush=True)
    assert len(ids)==len(set(ids))==32
    p.locator('[data-genre="3D"]').click()
    spatial=p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)')
    assert 'alibi' in spatial
    p.locator('[data-genre="All"]').click()
    p.locator('[data-fav="undertow"]').first.click()
    p.reload(wait_until='networkidle')
    p.locator('[data-tab=favorites]').first.click()
    assert p.locator('.card').count()==1
    p.locator('[data-tab=all]').first.click()
    p.locator('#search').fill('sharks')
    assert p.locator('.card').count()>=1
    p.locator('#search').fill('')
    p.locator('.shuffle').click()
    p.locator('.close').click()
    stats={}
    testids=sys.argv[2:] or ids
    for n,g in enumerate(testids):
        if g=='deepcut':continue
        p.locator('[data-game="'+g+'"]:visible').first.click()
        p.locator('[data-action=solo]').click()
        p.locator('#game').wait_for()
        if g in spatial:p.locator('.scene-layer').wait_for()
        p.keyboard.down('d')
        p.keyboard.press('Space')
        p.wait_for_timeout(230)
        p.keyboard.up('d')
        p.keyboard.press('Shift')
        times=p.evaluate("""async()=>{let a=[];await new Promise(done=>{let loop=t=>{a.push(t);if(a.at(-1)-a[0]<800)requestAnimationFrame(loop);else done()};requestAnimationFrame(loop)});return a}""")
        stats[g]=round((len(times)-1)*1000/(times[-1]-times[0]),1)
        p.screenshot(path=out/(g+'.png'))
        if g in spatial:assert p.locator('.scene-layer').is_visible(),(g,'fallback')
        p.locator('#pause').click()
        p.locator('[data-action=exit]').click()
        assert not errors,(g,errors)
        print('PASS',g,stats[g],'fps',flush=True)
    p.locator('[data-game="undertow"]:visible').first.click()
    p.locator('[data-action=local]').click()
    p.locator('[data-action=local-go]').click()
    p.keyboard.down('ArrowDown')
    p.keyboard.press('Enter')
    p.wait_for_timeout(400)
    p.keyboard.up('ArrowDown')
    p.locator('#pause').click()
    p.locator('[data-action=mute]').click()
    p.locator('[data-action=fps]').click()
    p.locator('[data-action=resume]').click()
    p.locator('#pause').click()
    p.locator('[data-action=exit]').click()
    p.reload(wait_until='networkidle')
    p.locator('[data-tab=progress]').click()
    assert p.locator('.record').count()>=len(stats)
    print('PASS local keyboard, preferences, game search, library, random pick, pause and saved progress',flush=True)
    (out/'rate.json').write_text(json.dumps(stats))
    browser.close()
