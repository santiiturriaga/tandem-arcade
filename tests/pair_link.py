"""Real relay, two WebRTC peers, interrupted direct channel and a third arrival.
Run with Vite. Uses fresh, isolated browser contexts and no existing party.
"""
import secrets
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/').rstrip('/')+'/'
token = secrets.token_urlsafe(18)
errors = []

def join():
    page=browser.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(22000)
    page.route(base+'pair-test',lambda r:r.fulfill(content_type='text/html',body='<title>Direct</title>'))
    page.goto(base+'pair-test')
    page.evaluate("""async secret=>{
        const {GroupRoom}=await import('./lib/groupRoom.js')
        window.events=[];window.messages=[];window.connections=[]
        const Native=RTCPeerConnection
        window.RTCPeerConnection=class extends Native{
          constructor(conf){super(conf);connections.push(this)}
        }
        window.room=new GroupRoom(secret,(kind,info)=>events.push([kind,info]),
          (m,from)=>messages.push([m.id,from]))
        window.sendSeries=(start,n)=>{let i=start;const timer=setInterval(()=>{
          room.send({type:'tap',id:i++})
          if(i===start+n)clearInterval(timer)
        },9)}
    }""",token)
    return page

def state(page,value):
    page.wait_for_function('v=>room.pair?.state===v',arg=value)

def verify(page,start,n,seat):
    page.wait_for_function('n=>messages.length>=n',arg=n)
    got=page.evaluate('messages.splice(0)')
    assert got==[[i,seat] for i in range(start,start+n)],(len(got),got[:6],got[-5:])

with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    pages=[]
    try:
        a=join()
        pages.append(a)
        a.wait_for_function("room.phase==='waiting'")
        b=join()
        pages.append(b)
        for p in pages:p.wait_for_function('room.connected&&room.size===2')
        a.evaluate('room.pair.enable()')
        state(b,'invited')
        assert all(p.evaluate('connections.length===0') for p in pages)
        b.evaluate('room.pair.enable()')
        for p in pages:state(p,'direct')
        print('PASS both players opted in and connected directly',flush=True)
        # The established connection should keep moving through a brief
        # broker outage, including both sides' acknowledgements.
        for p in pages:p.evaluate('window.savedLink=room.link;room.link={open:false}')
        a.evaluate('sendSeries(0,36)')
        b.evaluate('sendSeries(200,36)')
        verify(b,0,36,0)
        verify(a,200,36,1)
        for p in pages:p.evaluate('room.link=savedLink')
        # Simulate a send accepted by the browser just before a wire failure.
        # The first 5 messages disappear from the data channel, then it closes.
        a.evaluate("""()=>{
          const native=RTCDataChannel.prototype.send
          let sent=0
          RTCDataChannel.prototype.send=function(bytes){
            if(++sent===5){
              RTCDataChannel.prototype.send=native
              this.close()
            }
          }
          sendSeries(36,80)
        }""")
        for p in pages:state(p,'relay')
        verify(b,36,80,0)
        b.evaluate('sendSeries(236,12)')
        verify(a,236,12,1)
        print('PASS direct delivery and interrupted switch to relay with no missing or repeated taps',flush=True)
        for p in pages:p.evaluate('room.pair.enable()')
        for p in pages:state(p,'direct')
        c=join()
        pages.append(c)
        for p in pages:p.wait_for_function('room.size===3&&room.conn.relay&&!room.pair')
        a.evaluate('sendSeries(116,12)')
        verify(b,116,12,0)
        verify(c,116,12,0)
        assert not errors,errors
        print('PASS direct reconnect, third guest and relay group playback')
    except Exception:
        for p in pages:
            print(p.evaluate('({events,active:room.pair?.active,state:room.pair?.state,count:messages.length,history:room.history.size,pcs:connections.map(c=>[c.signalingState,c.iceConnectionState])})'))
        print(errors)
        raise
    finally:browser.close()
