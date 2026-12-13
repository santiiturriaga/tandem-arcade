"""Exercise the public Crown of Crestwood WASM game through a controlled party.

Run python tests/crown_bridge.py with Chrome and network access. Only the
parent test page and bridge module are supplied by Playwright. The actual game
runs unmodified on GitHub Pages. No Crown signaling service should be used.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ORIGIN = 'https://santiiturriaga.github.io'
PARENT = ORIGIN + '/tandem-bridge-test/'
BRIDGE = Path(__file__).resolve().parents[1] / 'lib' / 'crownBridge.js'
HARNESS = """<!doctype html><meta charset=utf-8><body style="margin:0">
<script type=module>
import {installCrown} from './crownBridge.js'
const bridges=[], lifetime=new AbortController()
window.events=[[],[]]
window.sizes=[[],[]]
window.active=[false,false]
window.stopTest=()=>lifetime.abort()
window.tap=(i,key,code)=>{
  const w=frames[i], canvas=w.document.getElementById('glcanvas')
  canvas.focus()
  const event=type=>canvas.dispatchEvent(new w.KeyboardEvent(type,{key,code,bubbles:true,cancelable:true}))
  event('keydown')
  setTimeout(()=>event('keyup'),140)
}
function launch(me,code){
  const frame=document.createElement('iframe')
  frame.width=710
  frame.height=610
  frame.sandbox='allow-scripts allow-same-origin allow-pointer-lock allow-downloads'
  frame.src='/tandem-arcade/ports/greymere/index.html?launch='+crypto.randomUUID()+(code?'#join='+code:'')
  frame.onload=()=>{
    const w=frame.contentWindow
    const event=w.twEvent
    w.twEvent=value=>{
      events[me].push(value.startsWith('data:')?value.slice(0,25):value)
      event(value)
    }
    function send(data){
      const wire=JSON.stringify({type:'port',seed:123,data})
      sizes[me].push(new TextEncoder().encode(wire).length)
      setTimeout(()=>{
        const message=JSON.parse(wire).data
        if(!me&&message.kind==='invite')launch(1,message.code)
        else bridges[1-me]?.receive(message,me)
      },30)
    }
    bridges[me]=installCrown(frame,{me,size:2,send,signal:lifetime.signal,seed:123})
    if(!bridges[me])throw Error('Crown transport unavailable')
    const wait=setInterval(()=>{
      if(!w.crestwoodReady)return
      clearInterval(wait)
      setTimeout(()=>{
        active[me]=true
        if(me)tap(1,'Enter','Enter')
        else tap(0,'m','KeyM')
      },180)
    },100)
  }
  document.body.append(frame)
}
launch(0)
</script>"""


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=[
            '--mute-audio', '--enable-unsafe-swiftshader', '--disable-renderer-backgrounding'])
        page = browser.new_page(viewport={'width': 1440, 'height': 620})
        errors, sockets = [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('websocket', lambda socket: sockets.append(socket.url))
        page.route(PARENT, lambda route: route.fulfill(body=HARNESS, content_type='text/html'))
        page.route(PARENT + 'crownBridge.js', lambda route: route.fulfill(
            path=BRIDGE, content_type='text/javascript'))
        page.set_default_timeout(90000)
        page.goto(PARENT)
        page.wait_for_function('window.active?.[0]')
        page.wait_for_timeout(500)
        page.evaluate("tap(0,'Enter','Enter')")
        page.wait_for_function("events.every(list=>list.filter(s=>s.startsWith('data:')).length>=10)")
        events = page.evaluate('events')
        assert events[0][:2] == ['ready', 'connected'] and events[1][0] == 'connected', events
        assert any(s.startswith('data:{"version"') for s in events[0]), events[0][:4]
        assert not any(s.startswith('error:') for log in events for s in log), events
        assert not errors and not sockets, (errors, sockets)
        largest = page.evaluate('sizes.map(list=>Math.max(...list))')
        assert max(largest) < 14000, largest
        page.evaluate('stopTest()')
        count = page.evaluate('sizes.map(a=>a.length)')
        page.wait_for_timeout(400)
        assert page.evaluate('sizes.map(a=>a.length)') == count
        print('Crown guest joined, bidirectional game updates, no second socket. Largest packets', largest)
        browser.close()


if __name__ == '__main__':
    main()
