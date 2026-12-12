"""Capture the actual 3D game viewport and transparent HUD with deterministic controls."""
from playwright.sync_api import sync_playwright
import base64,sys,os
from pathlib import Path
shots={'undertow':'2.45','gold':'0.55','drift':'1.06','frost':'2','rocket':'4.1','starhold':'8.58','pinball':'1.7','powder':'7.35&solo','rescue':'0.86&solo','galley':'3.55&solo','skyline':'2.26','bulwark':'31.7','tempest':'4.58','volley':'2.45','switchyard':'4.25','hollow':'2'}
shots['rollmate']='9.575&solo'
base=os.environ.get('STUDIO_URL','http://127.0.0.1:4397/')
out=Path('public/shots')
Path('.tmp').mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,args=['--enable-gpu'])
    for arg in (sys.argv[1:] or sorted(i.stem for i in Path('scenes').glob('*.js') if i.stem not in ('alibi','recital'))):
        name,_,val=arg.partition(':')
        if name=='alibi':raise SystemExit('Use tests/first_person.py --capture with the Vite server.')
        p=b.new_page(viewport={'width':1280,'height':720})
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text[:270]) if m.type=='error' else None)
        p.route_web_socket(base.replace('http','ws',1)+'**',lambda w:None)
        p.goto(base+'studio.html?g='+name+'&t='+(val or shots.get(name,'2'))+'&scale=1.25',wait_until='networkidle')
        if not p.evaluate('!!window.shotReady'):
            raise RuntimeError([name,errors])
        p.evaluate('()=>window.demo.paint()')
        p.wait_for_timeout(150)
        binary=p.evaluate('window.shot()')
        p.screenshot(path='.tmp/scene-'+name+'.png')
        assert not errors,(name,errors)
        (out/(name+'.webp')).write_bytes(base64.b64decode(binary.split(',')[1]))
        print(name,p.evaluate('window.demo.renderer.info.render'),len(binary),flush=True)
        p.close()
    b.close()
