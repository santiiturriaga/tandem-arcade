"""Live encrypted group transport smoke test. Run with the Vite dev server."""
import secrets
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397/').rstrip('/') + '/'
party = secrets.token_urlsafe(18)
errors = []


def join():
    page = browser.new_page()
    page.set_default_timeout(25000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Use an empty same-origin document so the full arcade never joins.
    page.route(base + 'transport-test', lambda route: route.fulfill(content_type='text/html', body='<title>Party</title>'))
    page.goto(base + 'transport-test')
    page.evaluate("""async party=>{
        const {GroupRoom}=await import('./lib/groupRoom.js')
        window.events=[];window.messages=[]
        window.room=new GroupRoom(party,(kind,why)=>events.push([kind,why]),
            (msg,from)=>messages.push([msg,from]))
    }""", party)
    return page


def check(pages):
    n = len(pages)
    for p in pages:
        p.wait_for_function('n=>room.connected && room.size===n', arg=n)
    rosters = [p.evaluate('room.roster') for p in pages]
    seats = [p.evaluate('room.me') for p in pages]
    assert all(r == rosters[0] for r in rosters)
    assert seats[0] == 0 and sorted(seats) == list(range(n)), seats
    assert pages[0].evaluate("""()=>{
        const params=new URLSearchParams(new URL(room.url).hash.slice(1))
        return room.host && params.get('seats')==='8' && Number(params.get('via'))===room.broker
    }""")
    print('Shared roster', seats, flush=True)


def exercise(pages):
    for p in pages:
        p.evaluate("""()=>{
            room.locked=true;messages.length=0
            // Drop the next two data publishes, leaving later frames to
            // arrive first. The receiver must restore order without echoes.
            let drops=2
            const post=room.link.post
            room.link.post=data=>{if(drops>0){drops--;return}post(data)}
            let i=0
            const timer=setInterval(()=>{
                if(room.host)room.send({type:'ticks',ticks:[i*2,i*2+1]})
                else room.send({type:'input',key:i})
                if(++i===72)clearInterval(timer)
            },1000/60)
        }""")
    host = pages[0]
    host.wait_for_function('n=>messages.length>=n', arg=72*(len(pages)-1))
    for p in pages[1:]:
        p.wait_for_function('messages.reduce((n,[m])=>n+m.ticks.length,0)>=144')
        assert p.evaluate("messages.every(([m,from])=>from===0&&m.type==='ticks')")
        assert p.evaluate("messages.flatMap(([m])=>m.ticks)") == list(range(144))
    received = host.evaluate("messages.map(([m,from])=>[m.key,from])")
    assert len(received) == 72*(len(pages)-1)
    for seat in range(1, len(pages)):
        assert [key for key, sender in received if sender == seat] == list(range(72))
    print('Ordered 120 Hz ticks and all guest input streams recovered', len(pages), flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-renderer-backgrounding','--disable-background-timer-throttling'])
    pages = []
    try:
        host = join()
        pages.append(host)
        host.wait_for_function("room.phase==='waiting'")
        pages.extend(join() for _ in range(2))
        check(pages)
        exercise(pages)
        extra = join()
        extra.wait_for_function("events.some(([k,m])=>k==='error'&&m.includes('progress'))")
        extra.close()
        for p in pages:
            p.evaluate('room.locked=false')
        pages.extend(join() for _ in range(5))
        check(pages)
        exercise(pages)
        pages.pop(1).evaluate('room.close()')
        check(pages)
        for p in pages:
            assert p.evaluate("events.some(([k])=>k==='left')&&!room.locked")
        pages.pop().evaluate('room.close()')
        check(pages)
        host.evaluate('room.close()')
        for p in pages[1:]:
            p.wait_for_function("events.some(([k,m])=>k==='error'&&m.includes('host'))")
        assert not errors, errors
        print('PASS late joins, locked rejection, active departure, idle departure and host exit')
    except Exception:
        for page in pages:
            print(page.evaluate('({events,size:room.size,me:room.me,broker:room.broker,history:room.history.size,received:messages.length})'))
        print(errors)
        raise
    finally:
        browser.close()
