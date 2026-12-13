"""Run with python tests/alpine_bridge.py. Requires the live Alpine site and WebGL."""
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright

# Mock only the Tandem pages and their private delivery channel. The real
# Alpine documents, scripts, renderer and network code load from GitHub Pages.
base = 'https://santiiturriaga.github.io/Tandem/'
html = """<!doctype html><body><script type=module>
import {installAlpine} from './alpineBridge.js'
const frame=document.createElement('iframe')
frame.sandbox='allow-scripts allow-same-origin allow-pointer-lock allow-downloads'
frame.width=840
frame.height=500
frame.src='/alpine/?start=roundhouse'
window.outbox=[]
localStorage.setItem('alpine.multiplayer',location.search==='?0'?'off':'on')
frame.addEventListener('load',()=>{
  const solo=location.search==='?solo',me=solo?0:Number(location.search[1])
  window.ctrl=new AbortController()
  window.bridge=installAlpine(frame,{me,size:solo?1:2,send:rows=>outbox.push(rows),signal:ctrl.signal})
  window.game=frame.contentWindow
  window.probe=()=>{
    const m=game.__alpine?.multiplayer
    const peer=m?.peers.values().next().value
    return {
      connected:m?.connected, peers:m?.peers.size,
      visible:peer?.actor?.frame.visible,
      position:peer?.pose.slice(0,3),
      loading:frame.contentDocument.querySelector('#load-status')?.textContent,
    }
  }
},{once:true})
document.body.append(frame)
</script>"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--enable-gpu', '--disable-background-timer-throttling',
                                       '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])
    sockets, errors, pages = [], [], []
    for seat in range(2):
        page = browser.new_page(viewport={'width': 864, 'height': 520})
        page.route(base+'bridge?*', lambda r: r.fulfill(body=html, content_type='text/html'))
        page.route(base+'alpineBridge.js', lambda r: r.fulfill(path=Path('lib/alpineBridge.js'), content_type='text/javascript'))
        page.route_web_socket('**/*', lambda ws: sockets.append(ws.url))
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(base+'bridge?'+str(seat), wait_until='domcontentloaded')
        pages.append(page)

    def until(ready, timeout=25):
        deadline = monotonic()+timeout
        while monotonic() < deadline:
            states = []
            for seat, page in enumerate(pages):
                state, outbox = page.evaluate('()=>[window.probe?.(),window.outbox?.splice(0)]')
                states.append(state or {})
                for rows in outbox or []:
                    pages[1-seat].evaluate('([data,from])=>window.bridge?.receive(data,from)', [rows, seat])
            assert not errors and not sockets, (errors, sockets)
            if ready(*states):
                return states
            pages[0].wait_for_timeout(90)
        raise AssertionError(states)

    first = until(lambda *states: all(s.get('connected') and s.get('peers') == 1 and
                                      s.get('visible') for s in states), 120)
    pages[0].evaluate('()=>game.focus()')
    pages[0].keyboard.down('w')
    moved = until(lambda host, guest: guest.get('visible') and guest['position'] != first[1]['position'])
    pages[0].keyboard.up('w')
    print('Remote skier moved', first[1]['position'], 'to', moved[1]['position'])
    pages[0].evaluate("()=>game.document.querySelector('#lobby-toggle').click()")
    until(lambda host, guest: guest.get('peers') == 0 and not host.get('connected'))
    for seat, page in enumerate(pages):
        assert page.evaluate("()=>localStorage.getItem('alpine.multiplayer')") == ('on' if seat else 'off')
        page.evaluate('()=>ctrl.abort()')
    print('Private join, visible skiers, movement, departure and saved preference passed. No public sockets.')
    solo = pages[1]
    solo.goto(base+'bridge?solo', wait_until='domcontentloaded')
    solo.wait_for_function('()=>window.probe?.().peers===0 && game.document.querySelector("#lobby-toggle")?.disabled',timeout=120000)
    solo.wait_for_timeout(1800)
    assert solo.evaluate("()=>!probe().connected && localStorage.getItem('alpine.multiplayer')==='on' && game.localStorage.getItem('alpine.multiplayer')==='off'")
    assert not sockets and not errors,(sockets,errors)
    print('Solo launch preserved the public multiplayer preference without opening a socket.')
    browser.close()
