"""Render genuine in-game frames with repeatable two-player control sequences.

Run from repo root. Supply a game ID to recapture just one, or no args for all.
Deep Cut uses the running production build at PREVIEW_URL.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys, base64
base=Path(__file__).resolve().parents[1]
out=base/'public'/'shots'
out.mkdir(exist_ok=True,parents=True)
games=sorted(x.stem for x in (base/'games').glob('*.js'))
selected=sys.argv[1:] or [g for g in games if not (base/'scenes'/(g+'.js')).exists()]+['alibi','deepcut']
def serve(route):
    path=route.request.url.split('127.0.0.1:4001/')[-1]
    if path=='':
        route.fulfill(content_type='text/html',body='<body style="margin:0"><canvas width="1600" height="900"></canvas>')
    elif path.startswith(('games/','lib/','mystery/')):
        route.fulfill(content_type='text/javascript',path=base/path)
    elif path.startswith('case/'):
        route.fulfill(content_type='image/webp',path=base/'public'/path)
    elif path=='font':
        route.fulfill(content_type='font/woff2',path=base/'node_modules/@fontsource/outfit/files/outfit-latin-800-normal.woff2')
    else:route.abort()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--enable-gpu'])
    p=browser.new_page(viewport={'width':1600,'height':900})
    p.route('http://127.0.0.1:4001/**',serve)
    p.goto('http://127.0.0.1:4001/')
    p.evaluate("""async()=>{ document.fonts.add(await new FontFace('Outfit','url(/font)',{weight:'800'}).load()) }""")
    for game in selected:
        if game=='alibi':
            url=p.evaluate('''async()=>{
              const g=await import('/mystery/game.js')
              const {loadRoom}=await import('/mystery/scene.js')
              await loadRoom('manor').decode()
              const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
              const s=g.create(108,false)
              for(let n=0;n<305;n++){
                const u={x:0,y:n>448&&n<515?1:0,ap:n===421}
                g.update(s,[u,u],1/120,()=>{})
              }
              c.setTransform(1.25,0,0,1.25,0,0)
              g.draw(c,s,{me:0,local:true,time:s.t,cover:false})
              return canvas.toDataURL('image/webp',.94)
            }''')
            (out/'alibi.webp').write_bytes(base64.b64decode(url.split(',')[1]))
            continue
        if game=='deepcut':
            p.goto(os.environ.get('PREVIEW_URL','http://127.0.0.1:4381/'),wait_until='networkidle')
            p.locator('nav [data-tab=all]').click()
            p.locator('[data-game="deepcut"]:visible').first.click()
            p.locator('[data-action=solo]').click()
            p.wait_for_selector('#bonus canvas')
            p.wait_for_timeout(1100)
            p.screenshot(path=out/'deepcut.jpg',quality=91)
            continue
        assert game in games
        frame=p.evaluate("""async id=>{
          const g=await import('/games/'+id+'.js')
          const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false})
          const s=g.create(id==='undertow'?13:id==='sprint'?123:327,false)
          const seconds={undertow:3.5,skyline:2.15,starhold:8.58,nightshift:8.4,hollow:2.1,
            galley:1.16,powder:4.2,volley:3.8,switchyard:2.9,fireflies:1.22,
            tempest:8.3,kiln:3.54,pinball:7.25,museum:1.95,orchard:13.2,
            rescue:3.48,rocket:5.64,bulwark:10.46,runes:1.18,bloom:1.55,
            drift:1.24,bounce:1.7,frost:1.2,haunt:10.2,gold:2.35,
            cosmos:2.2,sprint:1.9,beat:11.66,wreck:1.75,dragons:2.3}
          const pad=(i,n)=>{
            const t=n/120,dir=i?1:-1
            let x=0,y=0,a=false,b=false,ap=false,bp=false
            switch(id){
              case 'undertow':
                x=i?(t<1.1?1:t<1.75?-1:0):(t<.75?1:0); y=t<(i?.95:1.42)?1:0
                ap=n===(i?310:338);break
              case 'skyline':ap=n===(i?190:161)||n===(i?251:226);x=i?1:0;break
              case 'starhold':
                x=(n<96?1:0)*dir;y=n>782?dir:0;a=true;ap=!n;bp=n===892;break
              case 'nightshift': x=t<1.45?dir:t>8.22?-dir:0;y=t<1.35?-1:0;b=t>7.2;break
              case 'hollow': x=dir;y=t<.98?-1:0;a=true;break
              case 'galley': x=dir;y=1;a=true;break
              case 'powder': ap=n===(i?438:456);b=true;break
              case 'volley':ap=n===(i?396:423);break
              case 'fireflies': x=dir;y=dir;break
              case 'tempest': x=t<1?1:0;y=t<.6?-1:0;break
              case 'kiln':ap=n===(i?372:398);break
              case 'pinball':ap=(n+i*11)%68===0;a=(n+i*11)%68<14;break
              case 'museum': x=t<1.12?dir:0;y=-1;b=t>1.25;break
              case 'orchard':x=Math.round(Math.sin(n*.013+i*2.56));ap=(n+i*38)%81===0;a=ap;break
              case 'rescue':x=t<.8?1:0;y=i?1:0;break
              case 'rocket':x=t>4.99?1:0;break
              case 'bulwark':a=true;ap=n%65===0;bp=n===1230;break
              case 'bloom': x=t<.65?dir:0;y=t<.93?-1:0;a=true;break
              case 'drift':bp=n===60;break
              case 'frost':x=t<.29?dir:0;y=t>.57&&t<.79?dir:0;break
              case 'haunt':x=t<1.2?1:0;bp=i&&n===1130;break
              case 'gold':ap=n===(i?188:220);break
              case 'sprint':break
              case 'wreck':ap=n===(i?180:187);break
              default:ap=n===(i?56:89)
            }
            return {x,y,a:a||ap,b:b||bp,ap:!!ap,bp:!!bp}
          }
          for(let n=0;n<Math.round((seconds[id]||2)*120)&&!s.end;n++)g.update(s,[pad(0,n),pad(1,n)],1/120,()=>{})
          c.save();c.setTransform(1.25,0,0,1.25,0,0)
          g.draw(c,s,{me:0,local:true,time:s.t,cover:false})
          c.restore()
          return {url:canvas.toDataURL('image/webp',.91), t:s.t}
        }""",game)
        (out/(game+'.webp')).write_bytes(base64.b64decode(frame['url'].split(',')[1]))
        print(game,round(frame['t'],2))
    browser.close()
