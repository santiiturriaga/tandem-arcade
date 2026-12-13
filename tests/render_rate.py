"""Uncapped rAF throughput sampler. Measures rendered callbacks, not display presentation."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4381/'
out=Path('.tmp')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--disable-background-timer-throttling'])
    p=browser.new_page(viewport={'width':1920,'height':1080})
    p.set_default_timeout(7000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base,wait_until='networkidle')
    p.locator('nav [data-tab=all]').click()
    ids=sys.argv[2:] or p.locator('.card-name [data-game]').evaluate_all('els=>els.map(x=>x.dataset.game)')
    gpu=p.evaluate("()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)}")
    print('GPU',gpu,flush=True)
    data={}
    for g in ids:
        p.locator('[data-game="'+g+'"]:visible').first.click()
        p.locator('[data-action=solo]').click()
        p.locator('#stage').wait_for()
        p.wait_for_timeout(500)
        if p.locator('#bonus iframe').count():
            p.locator('#pause').click()
            p.locator('[data-action=exit]').click()
            continue
        if not p.locator('#game').is_visible():
            p.locator('#bonus canvas').wait_for()
        else:
            p.keyboard.down('d')
            p.keyboard.down('Space')
            p.keyboard.press('Shift')
        sample=p.evaluate("""async()=>{let a=[];await new Promise(done=>{let loop=()=>{a.push(performance.now());if(a.at(-1)-a[0]<1550)requestAnimationFrame(loop);else done()};requestAnimationFrame(loop)});
        let d=a.slice(1).map((v,i)=>v-a[i]).sort((a,b)=>a-b);return [Math.round((a.length-1)*1000/(a.at(-1)-a[0])),d[Math.floor(.95*d.length)],document.querySelector('#bonus canvas,#game:not([hidden])').width]}""")
        p.keyboard.up('d');p.keyboard.up('Space')
        data[g]=dict(fps=sample[0],p95_ms=round(sample[1],2),canvas_width=sample[2])
        print(g,data[g],flush=True)
        p.locator('#pause').click()
        p.locator('[data-action=exit]').click()
        assert not errors,errors
    (out/'benchmark.json').write_text(json.dumps(dict(gpu=gpu,games=data),indent=2))
    browser.close()
