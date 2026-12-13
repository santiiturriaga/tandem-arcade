import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {create,update,nearby,waypoint,walkable,desks,stations} from '../recital/game.js'
import {lifts,suites,level,roundTargets,threshold,service,timeName} from '../recital/hotel.js'
import {conversation,notebook,outcome} from '../recital/files.js'
import {rideTimes} from '../recital/carRide.js'

const dt=1/120
// One physical keyboard for split screen, one per seat online. Every step
// including camera turn, elevator boarding and survey input goes through
// the game's key listeners and edge latches.
export function keys(t,seed,mode,size=2){
  const local=mode==='local',s=create(seed,mode==='solo',size)
  const count=s.solo?1:size,all=value=>Array(count).fill(value)
  const {window,document}=globalThis
  globalThis.document=new EventTarget()
  const pads=Array.from({length:local?1:count},(_,seat)=>{
    const target=globalThis.window=new EventTarget()
    const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
    const walking=(i=0)=>s.view==='walk'&&!s.panels[local?i:seat]
    const canvas=new EventTarget()
    const input=bindInputs(canvas,touch,local,()=>true,walking,true)
    return {target,input,canvas}
  })
  t.after(()=>{
    for(const pad of pads)pad.input.dispose()
    for(const [k,v] of Object.entries({window,document}))if(v===undefined)delete globalThis[k];else globalThis[k]=v
  })
  const held=[],use=all('Space'),right=all('KeyD'),notes=all('ShiftLeft')
  const last=count-1,forward=all('KeyW')
  if(local){forward[1]='ArrowUp';use[1]='Enter';right[1]='ArrowRight';notes[1]='Slash'}
  function step(...codes){
    for(let i=0;i<count;i++){
      if(held[i]===codes[i])continue
      const {target}=pads[local?0:i]
      const send=(type,code)=>target.dispatchEvent(Object.assign(new Event(type),{code}))
      if(held[i])send('keyup',held[i])
      if(codes[i])send('keydown',codes[i])
      held[i]=codes[i]
    }
    const controls=[]
    for(const {input} of pads){
      input.look.frame(dt)
      const pair=input.sample()
      for(let i=0;i<(local?2:1);i++){
        const key=unpack(pair[i])
        key.look=input.look.sample(i)
        controls.push(key)
      }
    }
    const before=s.minutes
    update(s,controls,dt)
    if(s.minutes<before)assert.fail('clock reversed from '+before+' to '+s.minutes+' in '+s.view)
    for(const p of s.p)assert.ok(walkable(p.x,p.z,s))
  }
  function until(done,act=step,seconds=30){
    for(let i=0;i<seconds/dt&&!s.end&&!done();i++)act()
    if(!done())assert.fail(JSON.stringify({seed,mode,size,stage:s.stage,view:s.view,end:s.end,p:s.p,panels:s.panels,message:s.message}))
  }
  const wait=(ticks,...codes)=>{for(let i=0;i<ticks;i++)step(...codes)}
  const tap=(i=0,key=use[i])=>{const codes=[];codes[i]=key;step(...codes);step()}
  function scroll(deltaY){
    pads[0].canvas.dispatchEvent(Object.assign(new Event('wheel'),{deltaY}))
    step();step()
  }
  function walk(...sites){
    assert.equal(s.view,'walk')
    const arrived=(q,i)=>!q||(!s.p[i].arrival&&nearby(s.p[i],s)===q)
    until(()=>!s.scare&&sites.every(arrived),()=>step(...sites.map((q,i)=>{
      const p=s.p[i]
      if(s.scare||arrived(q,i)||p.arrival)return
      const a=waypoint(p,q,s)
      const d=Math.atan2(a.x-p.x,p.z-a.z)-p.yaw
      const angle=Math.atan2(Math.sin(d),Math.cos(d))
      if(Math.abs(angle)<.018)return forward[i]
      return local&&i?(angle>0?'ArrowRight':'ArrowLeft'):(angle>0?'KeyE':'KeyQ')
    })),sites.some(q=>q?.index===41)?68:36)
    step()
  }

  const engineer=last?1:0
  function cross(index,to){
    walk(...all(stations[index]))
    step(...use)
    for(const p of s.p.slice(0,count)){
      assert.equal(level(p),to)
      assert.ok(p.arrival>0)
    }
    until(()=>!s.scare&&s.p.slice(0,count).every(p=>!p.arrival))
  }
  const ride=(from,to)=>cross(lifts[from].index,to)
  function visit(index,i=0){
    walk(...all(null).map((_,seat)=>seat===i?stations[index]:null))
    // A scare can take control on the very tick the action key goes down.
    const press=all(null)
    press[i]=use[i]
    step(...press)
    if(s.scare){
      until(()=>!s.scare)
      assert.equal(nearby(s.p[i],s),stations[index])
      step(...press)
    }
    step()
  }
  function entrance(){
    assert.equal(timeName(s),'5:17 PM')
    assert.equal(s.stage,-1)
    assert.equal(s.view,'intro')
    assert.equal(new Set(s.p.slice(0,count).map(p=>p.x+','+p.z)).size,count)
    assert.deepEqual(s.p.map(p=>p.tool),s.p.map((_,i)=>i%2))
    assert.equal(s.p.length,count)
    wait(65)
    const skip=all(null)
    skip[last]=use[last]
    until(()=>s.view!=='intro',()=>step(...skip),1.3)
    step()
    assert.equal(s.view,'walk')
    until(()=>s.stage===0&&s.p.slice(0,count).every(p=>!p.arrival))
    assert.ok(s.p.slice(0,count).every(p=>level(p)===0))
  }
  function dialogue(index,seat){
    assert.equal(s.view,'dialogue')
    assert.equal(s.reading,index)
    for(const [i,line] of conversation(s).lines.entries()){
      assert.equal(s.line,i)
      assert.ok(line.length)
      assert.equal(s.view,'dialogue')
      wait(48);tap(seat)
    }
    assert.notEqual(s.view,'dialogue')
  }
  function generator(){
    walk(...all(desks[4]));tap(last)
    dialogue(-1,last)
    assert.equal(s.stage,10)
    walk(...all(lifts[0]));tap(last)
    assert.equal(s.view,'lift')
    const v=s.lift
    // Stop on the last tick before each transition, then cross it once.
    const before=time=>until(()=>s.clock+dt>=time)
    before(rideTimes.storm)
    assert.ok(!s.storm&&!s.dark&&s.power)
    const id=s.eventId
    step()
    assert.ok(s.storm&&!s.dark&&s.power)
    assert.ok(s.soundEvents.some(e=>e.id>id&&e.kind==='thunder'))
    before(rideTimes.outage)
    assert.ok(s.storm&&!s.dark&&s.power)
    step()
    assert.ok(s.dark&&!s.power)
    assert.equal(v.phase,'ride')
    before(rideTimes.tool)
    assert.equal(v.phase,'ride')
    step()
    assert.equal(v.phase,'tool')
    until(()=>v.age>.2)
    tap(last)
    assert.equal(v.phase,'bolts')
    until(()=>v.bolts===1,()=>step(use[0]),2)
    until(()=>v.bolts===2,()=>step(use[0]),2)
    assert.equal(v.phase,'button')
    until(()=>v.age>.6)
    tap(last)
    assert.equal(v.phase,'pry')
    until(()=>v.pressure>0,()=>step(...use),2)
    assert.equal(v.helpers,count)
    until(()=>v.phase==='exit',()=>step(...use),4)
    assert.equal(v.open,1)
    until(()=>s.stage===11,step,4)
    assert.equal(v.exit,1)
    cross(41,5)
    assert.ok(s.cart>=0)
    visit(43)
    assert.equal(s.stage,12)
    cross(42,4);cross(40,8);cross(46,2)
    if(last){
      visit(32)
      assert.ok(!s.kit)
    }
    visit(32,engineer)
    assert.ok(s.kit)
    assert.equal(s.stage,8)
  }
  function interviews(first){
    ride(1,0)
    visit(4)
    dialogue(-2,last)
    assert.equal(s.stage,1)
    const second=1-first
    walk(desks[s.route[first]],last?desks[s.route[second]]:null);tap()
    dialogue(first,0)
    assert.deepEqual(s.heard,[first===0,first===1])
    if(!last)walk(desks[s.route[second]])
    tap(engineer);dialogue(second,last)
    assert.deepEqual(s.heard,[true,true])
    assert.equal(notebook(s).length,3)
    assert.equal(s.view,'choice')
  }
  function vote(choice){
    assert.equal(s.view,'choice')
    wait(48)
    // In a tie the host decides. Larger parties can outvote the host.
    for(let i=0;i<count;i++){
      const dissent=count===2?i===last:count>2&&i===0
      if(s.choices[i]!==(dissent?1-choice:choice))tap(i,right[i])
    }
    if(last){
      step(...use.slice(0,last));step()
      assert.equal(s.view,'choice')
    }
    tap(last)
    assert.notEqual(s.view,'choice')
  }
  function power(){
    generator()
    if(last){
      walk(service[0],service[1])
      tap(engineer);wait(40)
      assert.equal(s.panels[engineer]?.view,'breaker')
      tap(engineer)
      assert.ok(s.breakers.every(value=>!value))
      assert.ok(s.p[engineer].hintTime>0)
    }else walk(service[0])
    tap()
    assert.ok(s.schematic)
    assert.equal(s.panels[0]?.view,'chart')
    if(!last){
      wait(36);tap(0,notes[0]);walk(service[1])
      tap();wait(40)
      assert.equal(s.panels[0]?.view,'breaker')
    }
    for(let j=0;j<4&&s.stage===8;j++){
      assert.equal(s.breakerPick,j)
      if(s.wiring[j])tap(engineer)
      if(s.stage===8)tap(engineer,right[engineer])
    }
    assert.deepEqual(s.breakers,s.wiring)
    assert.equal(s.power,0)
    assert.equal(s.stage,13)
    assert.ok(s.panels.every(v=>!v))
    visit(33,engineer)
    assert.ok(s.starter>0&&s.starter<1)
    until(()=>s.stage===14,()=>step(...use.map((key,i)=>i===engineer?key:undefined)),3)
    assert.equal(s.power,1)
    cross(21,8);cross(49,1)
    walk(...all(threshold));tap(last)
    dialogue(3,last)
    assert.equal(s.stage,15)
    assert.ok(s.slip)
  }
  function beginRounds(trust){
    entrance();power();interviews(trust);vote(trust)
    assert.equal(s.trust,trust)
    assert.equal(s.stage,6)
    ride(0,1)
  }
  function selectSign(i,n){
    const v=s.panels[i]
    assert.equal(v?.n,n)
    assert.equal(new Set(v.options).size,4)
    const target=v.options.indexOf(s.signs[n])
    assert.notEqual(target,-1)
    for(let j=0;j<4&&v.pick!==target;j++)tap(i,right[i])
    assert.equal(v.pick,target)
  }
  function rounds(){
    const order=roundTargets(s).sort((a,b)=>suites[b].x-suites[a].x)
    const beforeRepairs=s.signs.slice()
    assert.equal(order.length,Math.min(6,2+Math.ceil(count/2)))
    assert.equal(new Set(order.map(n=>beforeRepairs[n])).size,order.length)
    assert.ok(order.every(n=>beforeRepairs[n]>0))
    for(const n of order){
      const camera=last?1:0
      walk(suites[n],last?suites[n]:null)
      step(...use.slice(0,2));wait(32)
      selectSign(camera,n)
      const before=s.score
      if(s.solo)tap()
      else{
        wait(60,use[0])
        assert.equal(s.panels[camera].identified,false)
        step(use[0],use[camera])
      }
      assert.equal(s.panels[camera].identified,true)
      assert.ok(!s.fixed.includes(n))
      until(()=>s.fixed.includes(n),()=>step(use[0]),5)
      step()
      assert.equal(s.score,before+280)
      assert.equal(s.observed[n],beforeRepairs[n])
      assert.equal(s.signs[n],0)
    }
    assert.equal(s.stage,s.trust===0?2:3)
    assert.ok(s.panels.every(v=>!v))
    assert.equal(roundTargets(s).length,0)
    ride(1,0)
  }
  function piano(){
    if(last){
      walk(desks[1]);tap()
      assert.equal(s.view,'walk')
    }
    walk(...all(desks[1]));tap(last)
    assert.equal(s.view,'piano')
    const score=s.score
    for(let pin=0;pin<s.code.length;pin++){
      const i=s.solo?0:pin
      if(last){
        wait(48);tap(i)
        const same=s.p.findIndex((p,j)=>j!==i&&p.tool===s.p[i].tool)
        if(same>=0)tap(same)
        wait(90)
        assert.equal(s.played,0)
        const partner=s.p.findLastIndex(p=>p.tool!==s.p[i].tool)
        tap(partner)
      }
      // The opening sequence has at least two notes. A one-note guess replays it.
      if(pin===0){
        const misses=s.miss
        wait(360);tap()
        assert.equal(s.miss,misses+1)
        assert.equal(s.pin,0)
      }
      let flashes=0
      for(let k=0;k<360;k++){
        const lit=s.blink>0
        step()
        if(!lit&&s.blink>0)flashes++
      }
      assert.ok(flashes>=1&&flashes<=4)
      for(let j=1;j<flashes;j++)tap(i,right[i])
      if(last){tap((i+1)%count);assert.equal(s.pin,pin)}
      tap(i)
      assert.equal(s.pin,pin+1)
    }
    assert.equal(s.score,score+500)
  }
  function circuit(){
    const [power,copy]=s.route.slice(2).map(k=>stations[k])
    if(s.solo){
      walk(power);tap();walk(copy)
    }else{
      const posts=s.circuit?s.circuit.map(n=>stations[n]):[power,copy]
      assert.equal(new Set(posts).size,count)
      if(count===2){
        walk(copy,power);wait(90,...use)
        assert.equal(s.copy,0)
        assert.equal(s.cable,0)
        step()
      }
      walk(...posts)
      wait(90,...use.slice(0,last))
      assert.equal(s.copy,0)
      step()
    }
    until(()=>s.view==='possession',()=>step(...use),15)
    step()
  }
  function possession(){
    assert.equal(s.view,'possession')
    const scene=s.possession
    assert.equal(scene.phase,'arrival')
    until(()=>scene.phase==='hold',step,6)
    const center=scene.aim===0?'KeyD':'KeyA'
    if(last){
      const aim=scene.aim
      tap(1,aim===0?right[1]:local?'ArrowLeft':'KeyA')
      assert.equal(scene.aim,aim)
      wait(90,use[0])
      assert.equal(scene.light,0)
    }
    tap(0,center)
    assert.equal(scene.aim,1)
    if(last){
      tap(1)
      assert.equal(scene.phase,'hold')
      until(()=>scene.light>=.8,()=>step(use[0]),4)
      assert.equal(scene.phase,'hold')
      step(use[0],use[1])
    }else{
      until(()=>scene.light>=.8,step,4)
      tap()
    }
    assert.equal(scene.phase,'release')
    until(()=>s.view==='walk',step,4)
    assert.equal(scene.progress,1)
  }
  function hallway(){
    assert.equal(s.stage,7)
    ride(0,1)
    if(last){
      walk(threshold);tap()
      assert.equal(s.view,'walk')
    }
    walk(...all(threshold));tap(last)
    assert.equal(s.view,'corridor')
    const loop=s.loop
    for(let pass=1;pass<=3;pass++){
      until(()=>loop.phase==='look'&&loop.pass===pass,()=>step(...forward))
      step(...notes)
      assert.ok(loop.photo.every(Boolean))
      step()
      const change=loop.now^loop.before
      const answer=[1,2,4].indexOf(change)
      assert.notEqual(answer,-1)
      for(let k=0;k<3&&loop.picks[0]!==answer;k++)tap(0,right[0])
      tap()
      if(last){
        assert.equal(loop.phase,'look')
        tap(1)
      }
      assert.equal(loop.who,last?1:0)
      assert.equal(loop.wrong,false)
    }
    until(()=>s.view==='dialogue')
    dialogue(2,last)
    assert.equal(notebook(s).length,4)
    assert.equal(s.stage,16)
    assert.deepEqual(s.keys,[true,false,false])
  }
  function amenities(){
    ride(1,7);cross(45,11)
    visit(51,engineer);assert.ok(s.pool.pump)
    visit(52);until(()=>s.pool.drain===1)
    visit(53)
    assert.equal(s.stage,17)
    assert.deepEqual(s.keys,[true,true,false])
    cross(50,7);cross(48,6);cross(44,12)
    visit(55);assert.ok(s.kitchen.oven)
    visit(56,engineer);until(()=>s.kitchen.open===1)
    visit(57)
    assert.equal(s.stage,9)
    assert.deepEqual(s.keys,[true,true,true])
    cross(54,6);cross(47,3)
  }
  function roof(verdict){
    if(last){
      walk(...all(service[2]))
      tap()
      assert.equal(s.view,'walk')
    }
    walk(...Array.from({length:count},(_,i)=>service[2+i%2]));tap(last)
    assert.equal(s.view,'transmit')
    wait(48)
    for(let i=0;i<count;i++){
      if(i===last){
        wait(230)
        assert.equal(s.beacon,0)
      }
      for(let j=0;j<s.frequencies[i];j++)tap(i,right[i])
      assert.equal(s.tuning[i],s.frequencies[i])
    }
    until(()=>s.view==='choice')
    vote(verdict)
    assert.equal(s.verdict,verdict)
    assert.equal(s.stage,21)
  }
  function crypt(verdict,waitForGuard){
    ride(3,0)
    visit(4);assert.equal(s.view,'tag');wait(95);tap(last)
    assert.ok(s.cat.awake)
    visit(68);assert.equal(s.view,'ledger');wait(51)
    for(let n=0;n<3&&s.book.pick!==s.cat.mark;n++)tap(0,right[0])
    tap();assert.ok(s.book.read);wait(54);tap(last)
    assert.equal(s.stage,18)
    ride(0,9)
    visit(58);until(()=>s.crypt.shelf===1)
    walk(...all(stations[59]));tap(last)
    assert.equal(s.stage,19)
    visit(60);assert.ok(s.crypt.stone)
    visit(61);until(()=>s.crypt.thrown===1)
    visit(62);assert.ok(s.projector)
    walk(...all(stations[63]));tap(last)
    assert.equal(s.stage,20)
    until(()=>s.crypt.gate===1)
    assert.ok(s.p.slice(0,count).every(p=>p.slot===3))
    for(const j of verdict?[2,1,0]:[0,1,2]){
      const seat=j%count
      const posts=all(null),hold=all(null)
      posts[seat]=stations[64+j]
      hold[seat]=use[seat]
      walk(...posts)
      until(()=>s.crypt.seals[j]===1,()=>step(...hold),8)
      step()
      if(waitForGuard&&j===1){
        // Leave the projector idle until a guard interrupts a partially sealed arena.
        const seals=s.crypt.seals.slice()
        until(()=>s.p[0].stagger>0)
        assert.equal(s.end,null)
        assert.deepEqual(s.keys,[true,true,true])
        assert.deepEqual(s.crypt.seals,seals)
        until(()=>!s.p[0].stagger)
      }
    }
    walk(...(s.solo?[stations[69]]:[stations[67],stations[69]]))
    const operator=s.solo?0:1,charge=[]
    charge[operator]=use[operator]
    until(()=>s.crypt.emp>0,()=>step(...charge),10)
    assert.equal(s.crypt.operator,operator)
    step()
    if(s.solo)walk(stations[67])
    until(()=>s.crypt.closed===1,()=>step(use[0]),7)
    until(()=>s.view==='result')
    const fate=outcome(s)
    assert.equal(fate.headline,verdict===0?'On the air':'A private line')
    wait(150);tap(last)
    assert.equal(s.end?.win,true)
    assert.equal(s.end.title,fate.headline)
    assert.ok(s.end.detail.includes(fate.after))
    assert.match(timeName(s),/^6:\d\d AM$/)
    assert.ok(s.dawn>0)
  }
  function finish(trust,verdict,waitForGuard=false){
    beginRounds(trust);rounds()
    if(trust===0)piano()
    else circuit()
    possession();hallway();amenities();roof(verdict);crypt(verdict,waitForGuard)
    return s
  }
  return {s,all,use,right,notes,step,until,wait,tap,scroll,walk,ride,entrance,generator,beginRounds,selectSign,rounds,finish}
}
