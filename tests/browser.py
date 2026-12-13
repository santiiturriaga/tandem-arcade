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
    if base.startswith('http://127.0.0.1'):
        p.route_web_socket(base.replace('http','ws',1)+'**',lambda ws:None)
    p.goto(base,wait_until='networkidle')
    p.locator('nav [data-tab=all]').click()
    ids=p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)')
    print('Library', len(ids),'games',flush=True)
    print('GPU',p.evaluate("()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)}"),flush=True)
    solo={'sunward','fractle','tidefall'}
    embedded=solo|{'chimpillion','drivesim','greymere','alpine'}
    assert len(ids)==len(set(ids))==46 and embedded<=set(ids) and not {'deepcut','joyshift','blina','haunt','powder'}.intersection(ids)
    for name,expected in [('Solo only',solo),('Multiplayer',set(ids)-solo)]:
        p.locator(f'[data-genre="{name}"]').click()
        assert set(p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)'))==expected
    assert '1–2 players' in p.locator('.card:has([data-game="greymere"]) .info').inner_text()
    p.locator('[data-genre="3D"]').click()
    spatial=p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)')
    assert 'alibi' in spatial and set(spatial)&embedded=={'drivesim','alpine','fractle','tidefall'}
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
        if g in embedded|{'chess','reversi','draughts','words','four','cards','fleet','kalah'}:continue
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
    # A retired trivia favorite should follow its replacement. Do not award a
    # medal or show a score on a game that only reports launches.
    p.evaluate("""()=>{
        const key='tandem.profile.v1',profile=JSON.parse(localStorage.getItem(key))
        profile.favorites.push('deepcut','joyshift','blina','haunt','powder')
        profile.games.powder={plays:7,duos:5,last:Date.now(),wins:2,best:286,cleared:false}
        profile.games.sunward={plays:1,duos:0,last:Date.now(),wins:0,best:0,cleared:false}
        localStorage.setItem(key,JSON.stringify(profile))
    }""")
    p.reload(wait_until='networkidle')
    p.locator('nav [data-tab=favorites]').click()
    assert p.locator('#grid [data-game=chimpillion]').count()==1
    assert not set(p.locator('.card-name [data-game]').evaluate_all('a=>a.map(x=>x.dataset.game)')) & {'joyshift','blina','haunt','powder'}
    assert p.evaluate("JSON.parse(localStorage.getItem('tandem.profile.v1')).games.powder.best")==286
    p.locator('nav [data-tab=progress]').click()
    assert p.locator('.record[data-game=sunward] small').all_inner_texts()==['Plays']
    assert not errors,errors
    print('PASS local keyboard, preferences, game search, library, random pick, pause and saved progress',flush=True)
    (out/'rate.json').write_text(json.dumps(stats))
    browser.close()
