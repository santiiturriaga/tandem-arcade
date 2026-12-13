"""Exercise DriveSim with two browser clients over a local Tandem transport.

python tests/drive_port.py [path-to-port | Vite URL]
Also checks the standalone manual PeerJS path with simulated local signaling.
"""
import json
import re
import sys
from collections import defaultdict
from contextlib import contextmanager, nullcontext
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

BASE = '/tandem-arcade/'
MOUNT = BASE + 'ports/drivesim/'
PORT = Path(__file__).resolve().parents[1] / 'public' / 'ports' / 'drivesim'
HARNESS = b'''<!doctype html><meta charset=utf-8><style>*{border:0;margin:0}iframe{width:100vw;height:100vh;display:block}</style>
<iframe title="DriveSim" allow="fullscreen; gamepad"></iframe>
<script>
const frame = document.querySelector('iframe')
const seat=Number(new URLSearchParams(location.hash.slice(1)).get('seat'))
const bus = new BroadcastChannel('test-party')
bus.onmessage = event=>receive(...event.data)
window.stats=[]
window.receive=(from,data)=>{
  if (data.fleet) window.fleet=data.fleet.length
  if (data.cars) window.cars=data.cars
  if (data.state) window.guest=data.state
  frame.contentWindow.postMessage({type:'drivesim-net',from,data},location.origin)
}
addEventListener('message', e => {
  if (e.source!==frame.contentWindow || e.origin!==location.origin || e.data?.type!=='drivesim-net')return
  stats.push([performance.now(),new TextEncoder().encode(JSON.stringify(e.data)).length])
  bus.postMessage([seat,e.data.data])
})
frame.src='./ports/drivesim/index.html'+location.hash
frame.onload=()=>frame.contentWindow.focus()
</script>'''


@contextmanager
def server(port):
    assert (port / 'index.html').is_file(), port

    class Pages(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=port, **kwargs)

        def do_GET(self):
            if self.path == BASE:
                self.send_response(200)
                self.send_header('Content-Type', 'text/html;charset=utf-8')
                self.end_headers()
                self.wfile.write(HARNESS)
            elif self.path.startswith(MOUNT):
                self.path = '/' + self.path[len(MOUNT):]
                super().do_GET()
            else:
                self.send_error(404)

        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), Pages) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{http.server_port}{BASE}'
        finally:
            http.shutdown()


def browser_for(pw):
    return pw.chromium.launch(channel='chrome', headless=True, args=[
        '--mute-audio', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'])


def run(browser, url, vite=False):
    errors, sockets = [], {}

    def signal(ws):
        source = parse_qs(urlsplit(ws.url).query)['id'][0]
        sockets[source] = ws

        def forward(raw):
            msg = json.loads(raw)
            if msg['type'] == 'HEARTBEAT':
                return
            if msg.get('dst') in sockets:
                sockets[msg['dst']].send(json.dumps(dict(msg, src=source)))
            else:
                ws.send(json.dumps(dict(type='EXPIRE', src=msg.get('dst'))))

        ws.on_message(forward)
        ws.send('{"type":"OPEN"}')

    def make_context(native):
        ctx = browser.new_context(viewport={'width': 960, 'height': 620}, service_workers='block')
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        if native:
            ctx.route_web_socket('**/*', signal)
        else:
            ctx.route_web_socket('**/*', lambda ws: errors.append('Unexpected socket: ' + ws.url))
        if vite:
            ctx.route(url, lambda route: route.fulfill(content_type='text/html', body=HARNESS))
        ctx.add_init_script("""window.RTCPeerConnection=class extends RTCPeerConnection {
          constructor(config) {super({...config,iceServers:[]})}
          createDataChannel(...args) {
            const d = super.createDataChannel(...args)
            d.addEventListener('message',e=>{
              const msg=JSON.parse(e.data)
              if (msg.fleet) window.fleet=msg.fleet.length
              if (msg.cars) window.cars=msg.cars
            })
            return d
          }
        }""")
        return ctx

    party = make_context(False)

    def open_frame(hash_, car, seat=None):
        ctx = make_context(True) if seat is None else party
        page = ctx.new_page()
        prefs = dict(quality='low', muted=True, car=car, route='bay', time='day', weather='clear',
                     traffic='dense' if car == 'm4' else 'off')
        page.add_init_script("localStorage.setItem('tandem.drivesim.prefs.v1', JSON.stringify("
                            + json.dumps(prefs) + '))')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.goto(url + hash_, wait_until='networkidle')
        frame = page.frames[1]
        frame.locator('#boot').wait_for(state='hidden', timeout=60000)
        return page, frame

    # Start the guest before a host exists, dropping its first hello.
    guest_page, guest = open_frame('#tandem=1&seat=1&size=2&name=Aki', 'e30', 1)
    expect(guest.locator('.friends-room')).to_contain_text('Waiting for the Tandem host')
    host_page, host = open_frame('#tandem=1&seat=0&size=2&name=Hiro', 'm4', 0)
    guest_page.wait_for_function('window.fleet===50 && window.cars?.some(c=>c.car==="m4")')
    host_page.wait_for_function('window.guest?.car==="e30"')
    for frame, name in ((host, 'Aki'), (guest, 'Hiro')):
        frame.get_by_role('button', name='Multiplayer', exact=True).click()
        expect(frame.locator('.fr-list')).to_contain_text(name)
        expect(frame.locator('.fr-list')).to_contain_text('Drivers · 2 / 2')
        expect(frame.locator('.friends-room')).to_contain_text('Tandem party')
        expect(frame.locator('.fr-code, [data-action="leave"], [data-action="join"]')).to_have_count(0)
    expect(guest.locator('[data-action="race"]')).to_have_count(0)
    guest.locator('[data-action="drive"]').click()
    host.locator('[data-action="trafficRace"]').click()
    for frame in (host, guest):
        expect(frame.locator('#remaining')).to_have_text('3.00 km')
        expect(frame.locator('#raceClock')).not_to_have_text('0:00.00')
    host_page.keyboard.down('w')
    try:
        guest_page.wait_for_function('window.cars?.some(c=>c.car==="m4" && c.speed>6)')
        expect(host.locator('#place')).to_have_text('1 / 2')
        expect(guest.locator('#place')).to_have_text('2 / 2')
    finally:
        host_page.keyboard.up('w')
    host.get_by_role('button', name='Multiplayer', exact=True).click()
    host.locator('[data-action="tour"]').click()
    expect(guest.locator('#progress')).to_be_hidden()
    assert not sockets
    for page in (host_page,guest_page):
        packets=page.evaluate('stats')
        buckets=defaultdict(int)
        for time,length in packets:
            buckets[int(time//150)] += length
        avg=sum(buckets.values())/len(buckets)
        peak=max(buckets.values())
        print(f'Tandem traffic per active 150 ms, average {avg:.0f} B, peak {peak} B',flush=True)
        assert avg < 7000 and peak < 14000
    # Reload the host after a non-zero race generation and test guest refresh too.
    for page,frame in ((host_page,host),(guest_page,guest)):
        with page.expect_event('framenavigated', predicate=lambda f: f == frame):
            page.evaluate('document.querySelector("iframe").contentWindow.location.reload()')
        frame.wait_for_load_state('networkidle')
        frame.locator('#boot').wait_for(state='hidden', timeout=60000)
        page.wait_for_function('document.querySelector("iframe").contentDocument.querySelector("#actions [data-page=online] span")?.textContent==="2"')
        frame.get_by_role('button',name='Multiplayer',exact=True).click()
        expect(frame.locator('.fr-list')).to_contain_text('Drivers · 2 / 2')
        frame.locator('[data-action="drive"]').click()
    party.close()

    # Standalone users can still opt into native rooms.
    host_page, host = open_frame('', 'm4')
    host.get_by_role('button', name='Multiplayer', exact=True).click()
    host.locator('[name="driver"]').fill('Hiro')
    host.locator('[data-action="host"]').click()
    expect(host.locator('.fr-code strong')).to_have_text(re.compile('[A-HJ-NP-Z2-9]{8}'))
    code = host.locator('.fr-code strong').inner_text()
    guest_page, guest = open_frame('', 'e30')
    guest.get_by_role('button', name='Multiplayer', exact=True).click()
    guest.locator('[name="driver"]').fill('Aki')
    guest.get_by_label('Room code or invite link').fill(code)
    guest.locator('[data-action="join"]').click()
    guest.wait_for_function('window.fleet===50 && window.cars?.some(c=>c.car==="m4")')
    guest.get_by_role('button',name='Multiplayer',exact=True).click()
    expect(guest.locator('.friends-room')).to_contain_text('Connected via WebRTC')
    guest_page.context.close()
    expect(host.locator('.fr-list')).to_contain_text('Drivers · 1 / 8')
    host_page.context.close()
    solo_page, solo = open_frame('', 'm4')
    solo.get_by_role('button', name='Garage (G)').click()
    expect(solo.locator('.fleet [data-key="car"]')).to_have_count(41)
    solo.locator('#filterCar').fill('X3')
    solo.locator('[data-key="car"][data-value="x3m"]').click()
    solo.locator('#tabs [data-page="controls"]').click()
    expect(solo.get_by_label('Input device')).to_be_visible()
    expect(solo.locator('[data-do="bridge"]')).to_have_count(0)
    solo.locator('#tabs [data-page="settings"]').click()
    expect(solo.get_by_role('link', name='Vehicle credits')).to_have_attribute('href', './cars/CREDITS.txt')
    solo.locator('#tabs [data-page="online"]').click()
    expect(solo.locator('[data-action="host"]')).to_be_visible()
    expect(solo.get_by_label('Room code or invite link')).to_have_value('')
    solo_page.context.close()
    assert not errors, errors
    print('PASS DriveSim party transport, refresh, traffic, race, driving, return, exit, manual WebRTC, garage and controls')


if __name__ == '__main__':
    expect.set_options(timeout=20000)
    arg = sys.argv[1] if len(sys.argv)>1 else ''
    vite = arg.startswith('http://')
    with (nullcontext(arg.rstrip('/')+'/') if vite else server(Path(arg).resolve() if arg else PORT)) as base, sync_playwright() as pw:
        browser = browser_for(pw)
        try:
            run(browser, base, vite)
        finally:
            browser.close()
