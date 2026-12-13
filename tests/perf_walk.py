"""Measure walking frame intervals and submitted geometry on a running build. No network or copied saves."""
import sys, time, json
from playwright.sync_api import sync_playwright
url=sys.argv[1]
args=['--enable-gpu','--disable-background-timer-throttling']
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=args)
    for game in ['recital','alibi','rollmate']:
        errors=[]
        p=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=2)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""let nativeRandom=crypto.getRandomValues.bind(crypto)
        crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?a.fill(14971):nativeRandom(a)
        window.counters={calls:0,tris:0}
        const proto=WebGL2RenderingContext.prototype
        for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
          const draw=proto[name]
          proto[name]=function(...args){
            counters.calls++
            if(args[0]===4)counters.tris+=args[name.startsWith('drawElements')?1:2]*(name.endsWith('Instanced')?args.at(-1):1)/3
            return draw.apply(this,args)
          }
        }""")
        p.goto(url+'#game='+game,wait_until='networkidle')
        if game=='alibi':
            p.locator('select.venue').select_option('0')
            p.locator('select.case-file').select_option('1')
        t=time.monotonic()
        p.locator('[data-action=solo]').click()
        p.locator('.scene-layer').wait_for(timeout=20000)
        elapsed=round(1000*(time.monotonic()-t))
        p.wait_for_timeout(1150)
        if game!='rollmate':
            p.keyboard.press('Space',delay=1800 if game=='recital' else 40)
            p.wait_for_timeout(480)
            if game=='alibi':p.keyboard.press('Space',delay=40)
            p.wait_for_timeout(300)
            p.keyboard.down('e')
        else:p.keyboard.down('w')
        p.wait_for_timeout(400)
        result=p.evaluate("""async()=>{let a=[]; await new Promise(done=>requestAnimationFrame(()=>{counters.calls=counters.tris=0
          function next(){a.push(performance.now());if(a.at(-1)-a[0]<2900)requestAnimationFrame(next);else done()}next()}))
          let n=a.length-1,d=a.slice(1).map((t,i)=>t-a[i]).sort((a,b)=>a-b)
          return {fps:Math.round(n*1000/(a[n]-a[0])),p95_ms:+d[Math.floor(n*.95)].toFixed(2),draws:Math.round(counters.calls/n),triangles:Math.round(counters.tris/n),width:document.querySelector('.scene-layer').width}
        }""")
        assert not errors and result['draws']>0, errors
        print(game,json.dumps(dict(load_ms=elapsed,**result)),flush=True)
        p.close()
    b.close()
