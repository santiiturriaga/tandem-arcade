import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {create,update,nearby,waypoint,walkable,desks,stations} from '../recital/game.js'
import {lifts,suites,level,roundTargets,threshold,service,outside,timeName} from '../recital/hotel.js'
import {conversation,notebook,outcome} from '../recital/files.js'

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
    const input=bindInputs(new EventTarget(),touch,local,()=>true,walking)
    return {target,input}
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
    for(const p of s.p)assert.ok(walkable(p.x,p.z))
  }
  function until(done,act=step,seconds=30){
    for(let i=0;i<seconds/dt&&!s.end&&!done();i++)act()
    if(!done())assert.fail(JSON.stringify({seed,mode,size,stage:s.stage,view:s.view,end:s.end,p:s.p,panels:s.panels,message:s.message}))
  }
  const wait=(ticks,...codes)=>{for(let i=0;i<ticks;i++)step(...codes)}
  const tap=(i=0,key=use[i])=>{const codes=[];codes[i]=key;step(...codes);step()}
  function walk(...sites){
    assert.equal(s.view,'walk')
    const arrived=(q,i)=>!q||(!s.p[i].arrival&&nearby(s.p[i],s)===q)
    until(()=>!s.scare&&sites.every(arrived),()=>step(...sites.map((q,i)=>{
      const p=s.p[i]
      if(s.scare||p.arrival||arrived(q,i))return
      const a=waypoint(p,q.approach||q)
      const d=Math.atan2(a.x-p.x,p.z-a.z)-p.yaw
      const angle=Math.atan2(Math.sin(d),Math.cos(d))
      if(Math.abs(angle)<.018)return forward[i]
      return local&&i?(angle>0?'ArrowRight':'ArrowLeft'):(angle>0?'KeyE':'KeyQ')
    })))
    step()
  }

  function ride(from,to){
    walk(...all(lifts[from]))
    step(...use)
    for(let i=0;i<count;i++){
      assert.equal(level(s.p[i]),to)
      assert.ok(s.p[i].arrival>0)
    }
    until(()=>!s.scare&&s.p.every(p=>!p.arrival))
  }
  function entrance(){
    assert.equal(timeName(s),'5:17 PM')
    assert.equal(s.stage,-1)
    assert.equal(s.view,'intro')
    assert.equal(new Set(s.p.slice(0,count).map(p=>p.x+','+p.z)).size,count)
    assert.deepEqual(s.p.map(p=>p.tool),s.p.map((_,i)=>i%2))
    wait(65);tap(last)
    assert.equal(s.view,'walk')
    // Every spawn has a straight route from the taxi to the entrance.
    until(()=>s.p.slice(0,count).every(p=>nearby(p,s)===outside),()=>step(...forward),5)
    step()
    if(last){
      step(...use.slice(0,last));step()
      assert.equal(level(s.p[last]),-1)
      assert.equal(s.stage,-1)
    }
    tap(last)
    until(()=>s.stage===0&&!s.p.some(p=>p.arrival))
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
  function interviews(){
    walk(...all(desks[4]));tap(last)
    dialogue(-1,last)
    assert.equal(s.stage,1)
    const [a,b]=s.route.map(k=>desks[k])
    walk(a,last?b:null);tap()
    dialogue(0,0)
    assert.deepEqual(s.heard,[true,false])
    if(!last)walk(b)
    tap(last?1:0);dialogue(1,last)
    assert.deepEqual(s.heard,[true,true])
    assert.equal(notebook(s).length,3)
    assert.equal(s.view,'storm')
    assert.ok(s.storm&&s.dark)
    tap()
    assert.equal(s.view,'storm')
    wait(155);tap(last)
    assert.ok(s.soundEvents.some(e=>e.kind==='thunder'))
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
  function basement(trust){
    vote(trust)
    assert.equal(s.trust,trust)
    assert.equal(s.stage,8)
    ride(0,2)
    const reader=last?1:0
    if(last){
      walk(service[1],service[0])
      tap();wait(40)
      assert.equal(s.panels[0]?.view,'breaker')
      tap()
      assert.ok(s.breakers.every(value=>!value))
      assert.ok(s.p[0].hintTime>0)
    }else walk(service[0])
    tap(reader)
    assert.ok(s.schematic)
    assert.equal(s.panels[reader]?.view,'chart')
    if(!last){
      wait(36);tap(0,notes[0]);walk(service[1])
      tap();wait(40)
      assert.equal(s.panels[0]?.view,'breaker')
    }
    for(let j=0;j<4&&s.stage===8;j++){
      assert.equal(s.breakerPick,j)
      if(s.wiring[j])tap()
      if(s.stage===8)tap(0,right[0])
    }
    assert.deepEqual(s.breakers,s.wiring)
    assert.equal(s.power,1)
    assert.equal(s.stage,6)
    assert.ok(s.panels.every(v=>!v))
    ride(2,1)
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
    assert.equal(s.stage,9)
  }
  function roof(verdict){
    ride(1,3)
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
    assert.equal(s.view,'result')
    const fate=outcome(s)
    assert.equal(fate.headline,verdict===0?'On the air':'A private line')
    wait(150);tap(last)
    assert.equal(s.end?.win,true)
    assert.equal(s.end.title,fate.headline)
    assert.ok(s.end.detail.includes(fate.after))
    assert.match(timeName(s),/^6:\d\d AM$/)
    assert.ok(s.dawn>0)
  }
  function finish(trust,verdict){
    entrance();interviews();basement(trust);rounds()
    if(trust===0)piano()
    else circuit()
    possession();hallway();roof(verdict)
    return s
  }
  return {s,all,use,right,notes,step,until,wait,tap,walk,ride,entrance,interviews,vote,basement,selectSign,rounds,finish}
}
