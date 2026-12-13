"""Run with python tests/recital_online.py [Vite URL]. Uses a new real relay party.

Only same-floor walks are shortened via the dev inspector. Both Chromium
processes use real keyboard input, game clocks, and network delivery for
the arrival, stairways, repairs, interviews, votes, key hunt, ledger and crypt finale.
"""
import argparse
import asyncio
import secrets
from pathlib import Path

from playwright.async_api import async_playwright


OUT = Path('.tmp/recital-online/hotel')


async def both(pages, action):
    return await asyncio.gather(*(action(p) for p in pages))


async def wait(pages, condition, timeout=14000):
    try:
        await both(pages, lambda p: p.wait_for_function(
            '() => {const s=window.tandem().state; if(!s)throw Error("Game stopped during wait");'
            'return (' + condition + ')}', timeout=timeout))
    except Exception as exc:
        raise AssertionError(f'Waiting for {condition}') from exc


async def inspect(pages, expression):
    states = await both(pages, lambda p: p.evaluate(
        '() => {const s=window.tandem().state; return ' + expression + '}'))
    assert states[0] == states[1], states
    return states[0]


async def travel(pages, host=None, guest=None):
    # Inspectors run at different wall-clock times. Schedule the same
    # shortened walk on the same 120 Hz tick, or a patrol can see one client
    # a few frames sooner and the two sound and guard histories diverge.
    times = await both(pages, lambda p: p.evaluate('window.tandem().state.t'))
    tick = round(max(times) * 120) + 60
    await both(pages, lambda p: p.evaluate('''async ([tick,targets]) => {
        const {stations,walkable,nearby}=await import('./recital/game.js')
        const {level}=await import('./recital/hotel.js')
        const s=window.tandem().state
        function arrive(){
            targets.forEach((target,i)=>{
                if(target==null)return
                const q=stations[target],p=s.p[i]
                const {x,z}=q.approach || (q.suite!=null||target>=44?q:{x:q.x+(i ? .5 : -.5),z:q.z+2.05})
                if(s.view!=='walk'||!walkable(x,z,s)||level(p)!==level(q)||p.arrival||s.panels[i])
                    throw Error('Invalid travel for P'+(i+1)+' to '+target)
                Object.assign(p,{x,z})
                if(nearby(p,s)?.index!==q.index)throw Error('Out of reach: '+target+' at '+x+','+z)
            })
        }
        let time=s.t
        if(Math.round(time*120)>=tick)throw Error('Missed travel tick '+tick)
        await new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('Stopped before travel tick '+tick)),10000)
            Object.defineProperty(s,'t',{
                configurable:true,enumerable:true,
                get(){return time},
                set(value){
                    time=value
                    if(Math.round(time*120)<tick)return
                    Object.defineProperty(s,'t',{value,writable:true,enumerable:true,configurable:true})
                    clearTimeout(timer)
                    try{arrive();resolve()}catch(error){reject(error)}
                }
            })
        })
    }''', [tick, [host, guest]]))


async def audio(pages):
    await both(pages, lambda p: p.wait_for_function('''() => {
        const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return meter.context.state==='running' && samples.some(x=>Math.abs(x)>.001)
    }'''))


async def capture(pages, label):
    if label == 'win':
        await both(pages, lambda p: p.locator('[data-action=again]').wait_for())
        await both(pages, lambda p: p.locator('#modal').evaluate(
            'el => Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished))'))
    await asyncio.gather(*(p.screenshot(path=OUT / f'{label}-{i+1}.jpg', quality=90)
                           for i, p in enumerate(pages)))


async def start(pages):
    await pages[1].locator('[data-action=accept]').click()
    await both(pages, lambda p: p.locator('.scene-layer').wait_for(timeout=25000))
    await wait(pages, "s.view==='intro' && s.stage===-1 && !s.solo && s.clock>.8")
    seed, file, *_ = await inspect(pages, '[s.seed,s.file,s.route,s.code,s.check,s.signs,s.wiring,s.frequencies,s.scares]')
    for i, p in enumerate(pages):
        assert await p.evaluate("window.tandem().room==='connected'")
        assert await p.evaluate('window.tandem().active') == dict(id='recital', mode='online', me=i, seed=seed)
    assert await inspect(pages, 's.p.map(p=>[p.tool,p.lamp])') == [[0, False], [1, False]]
    print('PASS identical online setup', seed, file, flush=True)
    return file


async def passage(pages, station, destination):
    # Bands include landings and service rooms, so a lift isn't the only
    # way across. Verify each crossing independently on both clients.
    source = await inspect(pages, 'Math.floor((s.p[0].z+20)/40)')
    await travel(pages, station, station)
    await pages[1].keyboard.press('Space')
    await wait(pages, f'Math.abs(s.p[1].z-{40*destination})<20 && !s.p[1].arrival && '
               f'Math.abs(s.p[0].z-{40*source})<20', timeout=30000)
    await pages[0].keyboard.press('Space')
    await wait(pages, f's.p.every(p=>Math.abs(p.z-{40*destination})<20 && !p.arrival)', timeout=30000)
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')


async def dialogue(pages, person, label=None):
    await wait(pages, f"s.view==='dialogue' && s.reading==={person} && s.line===0")
    length = await pages[0].evaluate("""async () => {
        const {conversation}=await import('./recital/files.js')
        return conversation(window.tandem().state).lines.length
    }""")
    for line in range(length):
        await wait(pages, f"s.view==='dialogue' && s.line==={line} && s.clock>.4")
        if label and not line:
            await capture(pages, label)
        await pages[line % 2].keyboard.press('Space')
    await wait(pages, "s.view!=='dialogue'")


async def vote(pages, ending=False):
    host, guest = pages
    await wait(pages, "s.view==='choice' && s.clock>.4 && !s.signed.some(Boolean)")
    # Split the first vote (host breaks the tie for Irene). Both choose
    # the private line on the roof. A single signature never ends either vote.
    await guest.keyboard.press('d')
    await wait(pages, 's.choices[1]===1 && s.choices[0]===0')
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='choice' && s.signed[1] && !s.signed[0]")
    if ending:
        await host.keyboard.press('d')
        await wait(pages, 's.choices.every(n=>n===1) && s.signed[1]')
    await capture(pages, 'verdict' if ending else 'promise')
    await host.keyboard.press('Space')


async def empty_slots(pages):
    await wait(pages, 's.p.every(p=>!p.inventory && !p.hintTime && !p.slot)')
    # A slot tap lasts one simulation tick, often shorter than a render frame.
    # Observe each delivered command so a lost tap cannot pass as a no-op.
    await both(pages, lambda p: p.evaluate("""() => {
        window.slotTaps=window.tandem().state.p.map(p=>{
            const seen=[]
            let held=p.toolHeld
            Object.defineProperty(p,'toolHeld',{
                configurable:true,enumerable:true,get(){return held},
                set(v){held=v;if(v)seen.push(v)}
            })
            return seen
        })
    }"""))
    for i, p in enumerate(pages):
        await p.keyboard.press(str(i+3))
        await wait(pages, f"slotTaps[{i}].includes('slot{i+3}') && !s.p[{i}].toolHeld")
        await wait(pages, 's.p.every(p=>!p.inventory && !p.hintTime && !p.slot && !p.lamp && !p.moving)')
    await both(pages, lambda p: p.evaluate("""() => {
        for(const p of window.tandem().state.p)
            Object.defineProperty(p,'toolHeld',{value:p.toolHeld,writable:true,configurable:true,enumerable:true})
        delete window.slotTaps
    }"""))
    print('PASS idle lobby slot taps on both clients', flush=True)


async def visit(pages):
    host, guest = pages
    await guest.keyboard.down('Space')
    await wait(pages, "s.view==='intro' && s.skip>.2 && s.skip<1")
    await wait(pages, "s.view==='walk' && s.skip===1")
    await guest.keyboard.up('Space')
    await wait(pages, "s.view==='walk' && s.entered && s.stage===0 && s.p.every(p=>!p.arrival)")
    await capture(pages, 'entrance')
    await empty_slots(pages)
    await both(pages, lambda p: p.keyboard.down('w'))
    await wait([host], 's.p.every(p=>p.z<4.8)')
    await both(pages, lambda p: p.keyboard.up('w'))
    await wait(pages, 's.p.every(p=>!p.moving && p.z<4.8)')
    await inspect(pages, 's.p.map(p=>[p.x,p.z])')
    await host.keyboard.press('Space')
    await dialogue(pages, -1, 'clerk')
    await wait(pages, 's.stage===10')
    await guest.keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'map')
    await guest.keyboard.up('Shift')
    await wait(pages, '!s.p[1].map')
    await travel(pages, guest=13)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && !s.storm && s.stage===10 && s.p[1].hintTime>0 && s.p[1].z<20")
    await travel(pages, host=13)
    times = await host.evaluate("async () => (await import('./recital/carRide.js')).rideTimes")
    await host.keyboard.press('Space')
    await wait(pages, f"s.view==='lift' && s.clock>={times['open']} && s.clock<{times['enter']} && !s.storm")
    await capture(pages, 'lift')
    boarding = (times['enter'] + times['enterEnd']) / 2
    await wait(pages, f"s.view==='lift' && s.clock>={boarding} && s.clock<{times['enterEnd']} && s.power")
    await capture(pages, 'boarding')
    await wait(pages, f"s.view==='lift' && s.clock>={times['start']} && s.clock<{times['storm']} && !s.storm && s.power",
               timeout=30000)
    await wait(pages, f"s.view==='lift' && s.storm && s.power && s.clock>={times['storm']} && s.clock<{times['outage']}",
               timeout=30000)
    await wait(pages, "s.soundEvents.some(e=>e.kind==='thunder')")
    await audio(pages)
    await capture(pages, 'storm')
    await wait(pages, f"s.view==='lift' && !s.power && s.dark && s.lift.phase==='ride' && "
               f"s.clock>={times['outage']} && s.clock<{times['tool']}", timeout=40000)
    await wait(pages, f"s.view==='lift' && !s.power && s.lift.phase==='tool' && s.clock>={times['tool']} && s.lift.age>2",
               timeout=40000)
    await capture(pages, 'tool')
    await guest.keyboard.press('Space')
    await wait(pages, "s.lift.phase==='bolts' && s.lift.age>1 && !s.lift.progress && !s.lift.bolts")
    await host.keyboard.down('Space')
    await wait(pages, 's.lift.bolts===1')
    await host.keyboard.up('Space')
    await wait(pages, "s.lift.phase==='bolts' && s.lift.age>1 && !s.lift.working")
    await guest.keyboard.down('Space')
    await wait(pages, "s.lift.phase==='button' && s.lift.bolts===2")
    await guest.keyboard.up('Space')
    await wait(pages, "s.lift.phase==='button' && s.lift.age>1.5")
    await host.keyboard.press('Space')
    await wait(pages, "s.lift.phase==='pry' && s.lift.age>2 && !s.lift.pressure && !s.lift.open")
    await guest.keyboard.down('Space')
    await wait(pages, 's.lift.helpers===1 && s.lift.pressure>.15')
    await host.keyboard.down('Space')
    await wait(pages, 's.lift.helpers===2 && s.lift.pressure>.45')
    await capture(pages, 'pry')
    await wait(pages, "s.lift.phase==='exit' && s.lift.open===1")
    await both(pages, lambda p: p.keyboard.up('Space'))
    await wait(pages, "s.view==='walk' && s.stage===11 && s.p.every(p=>!p.arrival && p.z>160 && p.z<180)")
    print('PASS held skip, lift input gates, shared bolts, release and paired pull', flush=True)
    await both(pages, lambda p: p.keyboard.down('w'))
    await wait(pages, 's.cart>=0', timeout=35000)
    await both(pages, lambda p: p.keyboard.up('w'))
    await wait(pages, 's.p.every(p=>!p.moving)')
    await capture(pages, 'cart')
    await passage(pages, 41, 5)
    await travel(pages, guest=43)
    await guest.keyboard.press('Space')
    await wait(pages, 's.stage===12 && s.p.every(p=>p.z>180 && p.z<220)')
    await capture(pages, 'jammed')
    await passage(pages, 42, 4)
    await passage(pages, 40, 8)
    await passage(pages, 46, 2)
    print('PASS lobby arrival, check-in, map, blackout, trolley, blocked stair and service access', flush=True)


async def generator(pages):
    host, guest = pages
    await travel(pages, guest=32)
    await guest.keyboard.press('Space')
    await wait(pages, 's.kit && s.stage===8 && !s.p[1].lamp')
    await capture(pages, 'generator')
    # Only the lamp operator can toggle the inspection light.
    await guest.keyboard.down('f')
    await wait(pages, 's.p[1].hintTime>0 && !s.p[1].lamp')
    await guest.keyboard.up('f')
    await wait(pages, '!s.p[1].toolHeld')
    await host.keyboard.press('1')
    await wait(pages, '!s.p[0].lamp && s.p[0].slot===0')
    await host.keyboard.down('f')
    await wait(pages, 's.p[0].lamp && s.p[0].slot===1')
    await host.keyboard.up('f')
    await wait(pages, '!s.p[0].toolHeld')
    await guest.keyboard.press('3')
    await wait(pages, 's.p[1].slot===2 && !s.p[1].lamp')
    await travel(pages, 24, 25)
    await guest.keyboard.press('Space')
    await wait(pages, "s.panels[1]?.view==='breaker' && s.panels[1].time>.3")
    await guest.keyboard.press('Space')
    await wait(pages, 's.p[1].hintTime>0 && !s.breakers.some(Boolean) && !s.schematic')
    await host.keyboard.press('Space')
    await wait(pages, "s.panels[0]?.view==='chart' && s.panels[1]?.view==='breaker' && s.schematic")
    await capture(pages, 'wiring')
    wiring = await inspect(pages, 's.wiring')
    for j, on in enumerate(wiring):
        if j:
            await guest.keyboard.press('d')
            await wait(pages, f's.breakerPick==={j} && !s.old[1]')
        if on:
            await guest.keyboard.press('Space')
            await wait(pages, f's.breakers[{j}]')
        if not any(wiring[j+1:]):
            break
        await wait(pages, "s.panels[0]?.view==='chart' && !s.power")
    await wait(pages, 's.stage===13 && !s.power && !s.panels.some(Boolean)')
    assert await inspect(pages, 's.breakers') == wiring
    await travel(pages, guest=33)
    await guest.keyboard.down('Space')
    await wait(pages, 's.starter>0 && !s.power')
    await wait(pages, 's.stage===14 && s.power===1')
    await guest.keyboard.up('Space')
    await capture(pages, 'restored')
    await passage(pages, 21, 8)
    await passage(pages, 49, 1)
    print('PASS chart interlock, paired breaker panel, starter and restored lift', wiring, flush=True)


async def interviews(pages):
    host, guest = pages
    await travel(pages, 28, 28)
    await guest.keyboard.press('Space')
    await dialogue(pages, 3, 'phone')
    await wait(pages, 's.stage===15')
    await passage(pages, 14, 0)
    await travel(pages, 4, 4)
    await host.keyboard.press('Space')
    await dialogue(pages, -2, 'debrief')
    await wait(pages, 's.stage===1')
    route = await inspect(pages, 's.route')
    await travel(pages, *route[:2])
    for i, p in enumerate(pages):
        await p.keyboard.press('Space')
        await dialogue(pages, i, ['irene', 'victor'][i])
        if not i:
            await wait(pages, "s.view==='walk' && s.heard[0] && !s.heard[1] && s.storm")
    await wait(pages, "s.view==='choice' && s.heard.every(Boolean)")
    await vote(pages)
    await wait(pages, "s.view==='walk' && s.trust===0 && s.stage===6")
    print('PASS phone, debrief, both interviews and split vote', flush=True)


async def survey(pages, n, first):
    host, guest = pages
    await travel(pages, 15+n, 15+n)
    await both(pages, lambda p: p.keyboard.press('Space'))
    await wait(pages, f"s.panels.every(v=>v?.view==='survey' && v.n==={n} && v.time>.3)")
    if first:
        await capture(pages, 'surveys')
    pick = await inspect(pages, 's.panels[1].options.indexOf(s.signs[s.panels[1].n])')
    assert 0 <= pick < 4
    for step in range(pick):
        await guest.keyboard.press('d')
        await wait(pages, f's.panels[1]?.pick==={step+1} && !s.old[1]')
    if first:
        # A correct photograph without the lamp cannot identify the disturbance.
        await guest.keyboard.press('Space')
        await wait(pages, 's.panels[1]?.wait && !s.panels[1].identified && !s.miss')
    await host.keyboard.down('Space')
    await wait(pages, 's.panels[0]?.beam>=.9 && !s.panels[1].identified')
    await guest.keyboard.press('Space')
    if first:
        await wait(pages, 's.panels[1]?.identified && s.panels[1].repair>.1 && !s.fixed.length')
        await capture(pages, 'repair')
    await wait(pages, f'!s.panels.some(Boolean) && s.fixed.includes({n}) && !s.signs[{n}] && !s.miss')
    await host.keyboard.up('Space')


async def rounds(pages):
    await passage(pages, 13, 1)
    rooms, signs = await inspect(pages, '[s.check,s.signs]')
    assert len(set(rooms)) == 3 and all(signs[n] for n in rooms)
    await pages[1].keyboard.down('Shift')
    await wait(pages, 's.p[1].map && !s.p[0].map')
    await capture(pages, 'floor7')
    await pages[1].keyboard.up('Shift')
    await wait(pages, '!s.p[1].map')
    # The visitor now slows down under observation and retreats from light.
    # Wait for a real patrol, then meet it at the far end with our backs turned.
    await wait(pages, "s.ghost.mode==='search' && s.ghost.z===40 && !s.scare", timeout=90000)
    await travel(pages, 28, 28)
    await wait(pages, 's.scare>0 && s.scare<1.4 && s.distress && !s.end')
    kind = await inspect(pages, 's.scareKind')
    await capture(pages, 'scare')
    await wait(pages, "!s.scare && s.view==='walk' && s.stage===6 && !s.end")
    print('PASS shared hallway scare and recovery', kind, flush=True)
    for j, room in enumerate(rooms):
        await survey(pages, room, j == 0)
    await wait(pages, 's.stage===2 && !s.signs.some(Boolean)')
    fixed, observed = await inspect(pages, '[s.fixed,s.observed]')
    assert fixed == rooms and all(observed[n] == signs[n] for n in rooms)
    print('PASS paired lamp and camera repairs', [701+n for n in rooms], flush=True)


async def piano(pages):
    host, guest = pages
    await passage(pages, 14, 0)
    await travel(pages, host=1)
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.messageTime>0 && s.message.includes('Meet your party')")
    await travel(pages, guest=1)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='piano'")
    await audio(pages)
    for i, p in enumerate(pages):
        await wait(pages, f's.pin==={i} && !s.armed && !s.played && s.clock>.35')
        await pages[1-i].keyboard.press('Space')
        await wait(pages, f's.pin==={i} && s.armed && s.played===s.code[s.pin] && s.clock>s.playAt-.35')
        notes = await inspect(pages, 's.played')
        assert 1 <= notes <= 4
        for digit in range(2, notes+1):
            await p.keyboard.press('d')
            await wait(pages, f's.digit==={digit} && !s.old[{i}]')
        await capture(pages, f'dial{i+1}')
        await p.keyboard.press('Space')
    await wait(pages, "s.view==='possession' && s.stage===7 && s.pin===2 && !s.miss")
    print('PASS both piano dials', await inspect(pages, 's.code'), flush=True)


async def possession(pages):
    host, guest = pages
    await wait(pages, "s.possession.phase==='arrival' && s.possession.clock>1")
    await capture(pages, 'arrival')
    await wait(pages, "s.possession.phase==='hold'")
    aim = await inspect(pages, 's.possession.aim')
    assert aim in (0, 2)
    await guest.keyboard.press('Space')
    await wait(pages, "s.possession.early && !s.possession.light && s.possession.phase==='hold'")
    await host.keyboard.press('d' if aim == 0 else 'a')
    await wait(pages, 's.possession.aim===1 && !s.old[0]')
    await host.keyboard.down('Space')
    await wait(pages, "s.possession.light>=.9 && s.possession.phase==='hold'")
    await capture(pages, 'possession')
    await guest.keyboard.press('Space')
    await wait(pages, "s.possession.phase==='release'")
    await host.keyboard.up('Space')
    await wait(pages, 's.possession.progress>.4')
    await capture(pages, 'release')
    await wait(pages, "s.view==='walk' && s.possession.progress===1 && !s.miss")
    print('PASS early shutter rejected, centered lamp and camera release', flush=True)


async def corridor(pages):
    host, guest = pages
    await passage(pages, 13, 1)
    await travel(pages, 28, 28)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='corridor' && s.loop.phase==='walk'")
    await host.keyboard.down('w')
    await wait(pages, "s.loop.phase==='look' && s.loop.pass===0", timeout=30000)
    await capture(pages, 'original')
    previous = await inspect(pages, 's.loop.now')
    changes = []
    for number in range(1, 4):
        await wait(pages, f"s.loop.phase==='look' && s.loop.pass==={number}", timeout=35000)
        before, now = await inspect(pages, '[s.loop.before,s.loop.now]')
        assert before == previous
        # Derive the answer from the difference between two passes.
        answer = [1, 2, 4].index(before ^ now)
        changes.append(['poster', 'clock', 'portrait'][answer])
        previous = now
        i = number % 2
        player = pages[i]
        await player.keyboard.down('Shift')
        await wait(pages, f's.loop.photo[{i}] && !s.loop.photo[{1-i}]')
        await capture(pages, f'compare{number}')
        await player.keyboard.up('Shift')
        await wait(pages, '!s.loop.photo.some(Boolean)')
        if answer != 1:
            await host.keyboard.press('a' if answer == 0 else 'd')
        await wait(pages, f's.loop.picks[0]==={answer} && s.loop.picks[1]===1')
        await host.keyboard.press('Space')
        await wait(pages, f"s.loop.phase==='look' && s.loop.locked==={answer} && s.loop.operator===0")
        await guest.keyboard.press('Space')
        phase = 'escape' if number == 3 else 'turn'
        await wait(pages, f"s.loop.phase==='{phase}' && s.loop.who===1 && !s.miss")
    await host.keyboard.up('w')
    await dialogue(pages, 2, 'tenant')
    await wait(pages, "s.view==='walk' && s.stage===16 && s.seal && s.keys[0]")
    print('PASS personal photographs and all three corridor changes', changes, flush=True)


async def keys(pages):
    host, guest = pages
    await passage(pages, 14, 7)
    await passage(pages, 45, 11)
    await travel(pages, 51, 51)
    await host.keyboard.press('Space')
    await wait(pages, 's.p[0].hintTime>0 && !s.pool.pump && !s.pool.drain')
    await guest.keyboard.press('Space')
    await wait(pages, 's.pool.pump && s.p[1].slot===2')
    await travel(pages, host=52)
    await host.keyboard.press('Space')
    await wait(pages, 's.pool.drain>0 && s.p[0].lamp')
    await capture(pages, 'pool')
    await travel(pages, guest=53)
    await wait(pages, 's.pool.drain>=.86')
    await guest.keyboard.press('Space')
    await wait(pages, 's.keys[1] && !s.keys[2] && s.stage===17')
    await passage(pages, 50, 7)
    await passage(pages, 48, 6)
    await passage(pages, 44, 12)
    await travel(pages, 55, 55)
    await guest.keyboard.press('Space')
    await wait(pages, 's.p[1].hintTime>0 && !s.kitchen.oven && !s.kitchen.open')
    await host.keyboard.press('Space')
    await wait(pages, 's.kitchen.oven && s.p[0].lamp')
    await travel(pages, guest=56)
    await guest.keyboard.press('Space')
    await wait(pages, 's.kitchen.open>=.85 && s.p[1].slot===2')
    await capture(pages, 'kitchen')
    await travel(pages, host=57)
    await host.keyboard.press('Space')
    await wait(pages, 's.keys.every(Boolean) && s.stage===9')
    await passage(pages, 54, 6)
    await passage(pages, 47, 3)
    print('PASS pool, kitchen, puzzle interlocks and all three keys', flush=True)


async def rooftop(pages):
    host, guest = pages
    await capture(pages, 'roof')
    await travel(pages, 26, 26)
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.messageTime>0 && s.message.includes('beacon')")
    await travel(pages, guest=27)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='transmit' && s.clock>.35")
    frequencies = await inspect(pages, 's.frequencies')
    for i, channel in enumerate(frequencies):
        for step in range(1, channel+1):
            await pages[i].keyboard.press('d')
            await wait(pages, f's.tuning[{i}]==={step} && !s.old[{i}]')
        if not i:
            await wait(pages, '!s.tuning[1] && !s.beacon')
            await capture(pages, 'radio')
    await wait(pages, "s.view==='choice' && s.beacon===1")
    assert await inspect(pages, 's.tuning') == frequencies
    await vote(pages, ending=True)
    await wait(pages, "s.stage===21 && s.view==='walk' && s.verdict===1 && !s.cat.awake")
    print('PASS paired radio and beacon', frequencies, 'and private vote', flush=True)


async def ledger(pages):
    host, guest = pages
    await passage(pages, 22, 0)
    await travel(pages, host=4)
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='tag' && s.clock>.7")
    await capture(pages, 'tag')
    mark = await inspect(pages, 's.cat.mark')
    assert mark in (0, 1, 2)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.cat.awake && s.stage===21")
    await travel(pages, guest=68)
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='ledger' && s.clock>.45 && !s.book.read")
    pick = await inspect(pages, 's.book.pick')
    for _ in range((mark - pick) % 3):
        pick = (pick + 1) % 3
        await guest.keyboard.press('d')
        await wait(pages, f's.book.pick==={pick} && !s.old[1]')
    await wait(pages, 's.book.pick===s.cat.mark')
    await guest.keyboard.press('Space')
    await wait(pages, "s.view==='ledger' && s.book.read && s.clock>.6")
    await capture(pages, 'ledger')
    await host.keyboard.press('Space')
    await wait(pages, "s.view==='walk' && s.stage===18")
    print('PASS return to lobby, shared tag and matching ledger', flush=True)


async def crypt(pages):
    host, guest = pages
    await passage(pages, 13, 9)
    await travel(pages, host=58)
    await host.keyboard.press('Space')
    await wait(pages, 's.crypt.shelf>=.92')
    await capture(pages, 'basement')
    await travel(pages, host=59)
    await host.keyboard.press('Space')
    await wait(pages, 's.p[0].hintTime>0 && s.stage===18')
    await travel(pages, guest=59)
    await guest.keyboard.press('Space')
    await wait(pages, 's.stage===19 && s.p.every(p=>p.z>380 && !p.arrival)')
    await capture(pages, 'crypt')
    await travel(pages, host=60)
    await host.keyboard.press('Space')
    await wait(pages, 's.crypt.stone')
    await travel(pages, guest=61)
    await guest.keyboard.press('Space')
    await wait(pages, 's.crypt.thrown>=.92')
    await travel(pages, host=62)
    await host.keyboard.press('Space')
    await wait(pages, 's.projector && s.p.every(p=>p.slot===3)')
    await travel(pages, guest=63)
    await guest.keyboard.press('Space')
    await wait(pages, 's.p[1].hintTime>0 && !s.crypt.gate')
    await travel(pages, host=63)
    await host.keyboard.press('Space')
    await wait(pages, 's.stage===20 && s.crypt.gate>=.92')
    await capture(pages, 'gate')
    await wait(pages, 's.crypt.foes.length>0')
    await travel(pages, 64, 65)
    await both(pages, lambda p: p.keyboard.down('Space'))
    await wait(pages, 's.crypt.seals[0]===1 && s.crypt.seals[1]===1 && !s.crypt.seals[2]')
    await both(pages, lambda p: p.keyboard.up('Space'))
    await travel(pages, 66, 66)
    await both(pages, lambda p: p.keyboard.down('Space'))
    await wait(pages, 's.crypt.seals.every(n=>n===1) && !s.crypt.closed')
    await both(pages, lambda p: p.keyboard.up('Space'))
    await travel(pages, 67, 69)
    await capture(pages, 'breach')
    await both(pages, lambda p: p.keyboard.down('Space'))
    await wait(pages, 's.crypt.charging===1 && s.crypt.charge>0 && !s.crypt.emp && !s.crypt.closed')
    await wait(pages, 's.crypt.emp>0 && s.crypt.operator===1 && s.crypt.patchedBy===0 && '
               's.crypt.closed>0 && s.crypt.closed<1')
    await capture(pages, 'emp')
    await wait(pages, 's.crypt.closed===1')
    await both(pages, lambda p: p.keyboard.up('Space'))
    print('PASS hidden passage, pressure plate, projector, gate, guest EMP and host patch', flush=True)


async def checkout(pages):
    guest = pages[1]
    await wait(pages, "s.view==='result' && s.stage===5 && s.verdict===1 && s.dawn>.65 && !s.miss")
    await capture(pages, 'dawn')
    # The engine used to freeze this frame before “Space  Check out”
    # appeared. Look for its bright text on the HUD, above the WebGL sky.
    prompts = await both(pages, lambda p: p.locator('#game').evaluate("""canvas => {
        const w=canvas.width,h=canvas.height
        const pixels=canvas.getContext('2d').getImageData(.78*w,.89*h,.18*w,.06*h).data
        let lit=0
        for(let i=0;i<pixels.length;i+=4)
            if(pixels[i]>200 && pixels[i+1]>170 && pixels[i+3]>150)lit++
        return lit
    }"""))
    assert min(prompts) > 40, f'Missing checkout prompt: {prompts}'
    await guest.keyboard.press('Space')
    await wait(pages, 's.end?.win && window.tandem().finished')
    end, _, score, *_ = await inspect(pages, '[s.end,s.t,s.score,s.eventId,s.fixed,s.observed,s.trust,s.verdict,s.crypt.spawn,s.crypt.fight]')
    assert end['title'] == 'A private line' and score > 0
    await capture(pages, 'win')
    print('PASS shared ending', end['title'], score, 'points', flush=True)


async def run(pages, base):
    host, guest = pages
    url = base + '#party=' + secrets.token_urlsafe(18) + '&game=recital'
    await host.goto(url, wait_until='networkidle')
    await host.locator('#members').get_by_text('Party 1/2').wait_for(timeout=25000)
    await guest.goto(url, wait_until='networkidle')
    await both(pages, lambda p: p.locator('#members .live').wait_for(timeout=25000))
    await host.locator('.play[data-game=recital]').click()
    file = await start(pages)
    # Tap the real master bus without altering playback or the system volume.
    await both(pages, lambda p: p.evaluate("""async () => {
        const {music}=await import('./lib/audio.js')
        window.meter=music((ctx,master)=>master.connect(ctx.createAnalyser()))
    }"""))
    await audio(pages)
    await capture(pages, 'intro')
    await visit(pages)
    await generator(pages)
    await interviews(pages)
    await rounds(pages)
    await piano(pages)
    await possession(pages)
    await corridor(pages)
    await keys(pages)
    await rooftop(pages)
    await ledger(pages)
    await crypt(pages)
    await checkout(pages)
    reports = await both(pages, lambda p: p.evaluate(
        "JSON.parse(localStorage.getItem('tandem.profile.v1')).hotelReports"))
    assert reports == [[file], [file]], reports
    await host.locator('[data-action=again]').click()
    assert await start(pages) != file
    await wait(pages, 's.score===0 && !s.fixed.length && !s.storm && !s.entered && !s.end && !s.seal && '
               's.trust===-1 && s.verdict===-1 && !s.breakers.some(Boolean) && !s.tuning.some(Boolean) && '
               's.observed.every(n=>n===null) && !s.heard.some(Boolean) && !s.kit && !s.starter && '
               '!s.keys.some(Boolean) && !s.pool.pump && !s.kitchen.oven && !s.projector && '
               '!s.cat.awake && !s.book && !s.crypt.charge && !s.crypt.emp && '
               's.crypt.operator===-1 && s.crypt.patchedBy===-1 && '
               '!s.crypt.gate && !s.crypt.seals.some(Boolean) && !s.crypt.closed')
    await guest.keyboard.press('Escape')
    await wait(pages, 'window.tandem().paused')
    await host.locator('[data-action=exit]').click()
    await both(pages, lambda p: p.locator('#stage').wait_for(state='hidden'))
    await both(pages, lambda p: p.locator('#members .live').wait_for())
    print('PASS audio, saved progress, fresh rematch, guest pause and shared exit', flush=True)


async def main(base):
    OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    heartbeat = [asyncio.Event(), asyncio.Event()]
    async with async_playwright() as pw:
        browsers = [await pw.chromium.launch(headless=True, args=['--enable-gpu']) for _ in range(2)]
        pages = [await b.new_page(viewport={'width':1152, 'height':648}) for b in browsers]
        try:
            for i, p in enumerate(pages):
                p.set_default_timeout(14000)
                p.on('framenavigated', lambda frame, n=i: print(f'P{n+1} navigation', flush=True))
                # Leave broker traffic untouched and avoid Vite hot reloads during a match.
                await p.route_web_socket(base.replace('http','ws',1) + '?token=*', lambda socket: None)
                p.on('pageerror', lambda e, n=i: errors.append(f'P{n+1} {e.stack or e}'))
                p.on('console', lambda m, n=i: errors.append(f'P{n+1} {m.text[:400]}')
                     if 'continuing in 2D' in m.text or 'switched to 2D' in m.text else None)
                p.on('websocket', lambda ws, event=heartbeat[i]: ws.on(
                    'framereceived', lambda data: event.set() if data == b'\xd0\x00' else None))
            await run(pages, base)
            # MQTT PINGRESP is emitted every 18 seconds on the live relay.
            await asyncio.wait_for(asyncio.gather(*(event.wait() for event in heartbeat)), timeout=20)
            assert not errors, errors
            print('PASS relay heartbeats on both browsers, no page errors')
        except Exception:
            print(errors, flush=True)
            for p in pages:
                print(await p.evaluate("""() => {
                    const {state:s,room,paused}=window.tandem?.()||{}
                    return s ? [s.view,s.stage,s.clock,s.skip,s.lift,s.p,s.reading,s.line,s.trust,s.verdict,s.signed,s.choices,
                        s.breakers,s.wiring,s.check,s.fixed,s.panels,s.pin,s.digit,s.armed,s.possession,s.loop,s.tuning,s.frequencies,
                        s.message,s.scare,s.ghost,s.kit,s.starter,s.keys,s.pool,s.kitchen,s.cat,s.book,s.crypt,paused] : room
                }"""), flush=True)
            await capture(pages, 'failure')
            raise
        finally:
            await asyncio.gather(*(b.close() for b in browsers))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:4397/')
    asyncio.run(main(parser.parse_args().url.split('#')[0].rstrip('/') + '/'))
