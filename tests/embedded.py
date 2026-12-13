"""Run against Vite with python tests/embedded.py http://127.0.0.1:4397/."""
import sys
from playwright.sync_api import expect, sync_playwright

BASE = sys.argv[1].rstrip('/') + '/' if len(sys.argv) > 1 else 'http://127.0.0.1:4397/'
HARNESS = """<!doctype html><style>body{margin:0}#bonus{position:absolute;inset:0}</style>
<div id="bonus"></div><script type="module">
import {runEmbedded} from './lib/embedded.js'
window.start=(id,me=0,mode='online')=>{
  window.out=[]
  window.runner=runEmbedded({game:{meta:{id,title:id}},mode,me,size:3,root:bonus,
    seed:72,send:m=>out.push(m)})
}
</script>"""


def run(browser):
    errors = []

    def open_page():
        page = browser.new_page(viewport={'width': 1024, 'height': 640})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route(BASE + '__ports__', lambda r: r.fulfill(content_type='text/html', body=HARNESS))
        # Isolate the parent transport. drive_port.py exercises the full game.
        page.route('**/ports/drivesim/index.html*', lambda r: r.fulfill(
            content_type='text/html', body="""<script>
              window.inbox=[]
              addEventListener('message',e=>inbox.push(e.data))
              if(location.hash.includes('seat=0'))
                parent.postMessage({type:'drivesim-net',data:{cars:[]}},location.origin)
            </script>"""))
        page.goto(BASE + '__ports__')
        page.wait_for_function('typeof start==="function"')
        return page

    host, guest = open_page(), open_page()
    guest.evaluate("start('drivesim',2)")
    guest.evaluate("""()=>{
      for(const [seed,data,seat] of [[71,{},0],[72,null,0],[72,{},1],[72,{},3]])
        runner.receive({type:'port',seed,data},seat)
      runner.receive({type:'port',seed:72,data:{fleet:[]}},0)
    }""")
    host.evaluate("start('drivesim')")
    host.wait_for_function('out.length===1')
    packet = host.evaluate('out[0]')
    assert packet == dict(type='port', seed=72, data={'cars': []})
    guest.evaluate('m=>runner.receive(m,0)', packet)
    guest.wait_for_function("document.activeElement.tagName==='IFRAME'")
    for seat, page in [(0, host), (2, guest)]:
        assert page.frames[1].url.endswith(f'#tandem=1&seat={seat}&size=3')
    guest.frames[1].wait_for_function('inbox.length>=2')
    assert guest.frames[1].evaluate('inbox') == [
        {'type': 'drivesim-net', 'from': 0, 'data': data} for data in [{'fleet': []}, {'cars': []}]]
    for page in (host, guest):
        page.evaluate('runner.destroy()')
        expect(page.locator('#bonus>*')).to_have_count(0)

    # Queue a guest request in the same tick that the host frame is created.
    host.evaluate("""()=>{
      start('chimpillion')
      runner.receive({type:'port',seed:72,data:{kind:'sync'}},2)
    }""")
    host.wait_for_function("out.some(m=>m.data.kind==='state')")
    host.frames[1].locator('#daily').click()
    host.wait_for_function("out.some(m=>m.data.view==='play')")
    guest.evaluate("""m=>{
      start('chimpillion',2)
      runner.receive(m,0)
      runner.pause(true)
    }""", host.evaluate('out.at(-1)'))
    guest.locator('iframe').wait_for()
    player = guest.frames[1]
    player.wait_for_function("typeof view!=='undefined' && view==='play' && trekRoom.blocked")
    assert 'role=guest&seat=2&size=3' in player.url
    guest.evaluate('runner.pause(false)')
    player.wait_for_function('!trekRoom.blocked')
    assert guest.evaluate("document.activeElement.tagName==='IFRAME'")
    # The sandbox must let a real submit event reach Chimpillion.
    player.locator('#answer').fill(player.evaluate('current().lists[5][0].name'))
    player.locator('#answer').press('Enter')
    guest.wait_for_function("out.some(m=>m.data.kind==='answer')")
    guest.evaluate("""()=>{
      const data={type:'chimpillion-result',score:999}
      window.postMessage(data,location.origin)
      dispatchEvent(new MessageEvent('message',{data,origin:'https://invalid.example',
        source:document.querySelector('iframe').contentWindow}))
    }""")
    player.evaluate("parent.postMessage({type:'chimpillion-result',score:47},location.origin)")
    guest.wait_for_function('runner.state.score!==null')
    assert guest.evaluate('runner.state.score') == 47
    for page in (host, guest):
        page.evaluate('runner.destroy();runner.destroy()')
        expect(page.locator('iframe')).to_have_count(0)
        page.close()
    assert not errors, errors
    print('PASS DriveSim relay, seat validation, queued sync, pause, focus, score and teardown')


if __name__ == '__main__':
    with sync_playwright() as pw:
        run(pw.chromium.launch(headless=True, args=['--enable-unsafe-swiftshader']))
