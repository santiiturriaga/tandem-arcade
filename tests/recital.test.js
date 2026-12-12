import test from 'node:test'
import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {create,update,desks,closets,nearby,folder,roomAt} from '../recital/game.js'
import {waypoint} from '../recital/navigation.js'

const dt=1/120
function play(t,seed,mode){
  const local=mode==='local',online=mode==='online',s=create(seed,mode==='solo')
  // Use the keyboard adapter, including its turn rate, edge latches and
  // split-screen bindings. Online players each have a separate keyboard.
  const {window,document}=globalThis
  globalThis.document=new EventTarget()
  const pads=Array.from({length:online?2:1},()=>{
    const target=globalThis.window=new EventTarget()
    const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
    const input=bindInputs(new EventTarget(),touch,local,()=>true,()=>s.view==='walk')
    return {target,input}
  })
  t.after(()=>{
    for(const pad of pads)pad.input.dispose()
    for(const [k,v] of Object.entries({window,document}))if(v===undefined)delete globalThis[k];else globalThis[k]=v
  })
  const held=[],use=['Space',local?'Enter':'Space'],right=['KeyD',local?'ArrowRight':'KeyD']
  function step(...keys){
    for(let i=0;i<(s.solo?1:2);i++){
      const {target}=pads[online?i:0]
      const send=(type,code)=>target.dispatchEvent(Object.assign(new Event(type),{code}))
      if(held[i]===keys[i])continue
      if(held[i])send('keyup',held[i])
      if(keys[i])send('keydown',keys[i])
      held[i]=keys[i]
    }
    const controls=pads.flatMap(({input})=>{
      input.look.frame(dt)
      return input.sample().slice(0,local?2:1).map((n,i)=>({...unpack(n),look:input.look.sample(i)}))
    })
    update(s,controls,dt)
  }
  function until(done,act=step,seconds=30){
    for(let i=0;i<seconds/dt&&!s.end&&!done();i++)act()
    assert.ok(done(),JSON.stringify([seed,mode,s.view,s.stage,s.end,s.p]))
  }
  const wait=n=>{for(let i=0;i<n;i++)step()}
  const tap=(i=0,key=use[i])=>{step(i?null:key,i?key:null);step()}
  function walk(...sites){
    const arrived=(q,i)=>!q||nearby(s.p[i])===q
    until(()=>!s.scare&&sites.every(arrived),()=>step(...sites.map((q,i)=>{
      if(s.scare||arrived(q,i))return
      const p=s.p[i],a=waypoint(p,q)
      const d=Math.atan2(a.x-p.x,p.z-a.z)-p.yaw
      const angle=Math.atan2(Math.sin(d),Math.cos(d))
      if(Math.abs(angle)<.018)return local&&i?'ArrowUp':'KeyW'
      return local&&i?(angle>0?'ArrowRight':'ArrowLeft'):(angle>0?'KeyE':'KeyQ')
    })))
    step()
  }
  wait(65);tap()
  walk(desks[4]);tap()
  assert.equal(s.stage,1)
  const [a,b,power,copy]=s.route.map(i=>desks[i])
  function record(one=use[0],two=use[1]){
    until(()=>s.view==='record',()=>step(one,two))
    wait(60);tap()
    assert.equal(s.view,'walk')
  }
  walk(a,s.solo?null:b)
  until(()=>s.view==='record',()=>step(use[0]))
  wait(60);tap()
  assert.ok(s.dark)
  return {s,walk,tap,step,wait,until,record,use,right,b,power,copy}
}

for(const mode of ['solo','local','online'])for(const seed of [7,9,14,1,2,4]){
  test('Open House • '+mode+' • '+folder(create(seed,true)).title,t=>{
    const {s,walk,tap,step,wait,until,record,use,right,b,power,copy}=play(t,seed,mode)
    if(s.solo)walk(b)
    record(s.solo?use[0]:null)
    assert.equal(s.collected.length,2)
    walk(desks[1],s.solo?null:desks[1]);tap()
    assert.equal(s.view,'piano')
    wait(360);tap()
    assert.equal(s.miss,1)
    for(let pin=0;pin<2;pin++){
      const i=s.solo?0:pin
      let flashes=0
      for(let k=0;k<360;k++){
        const lit=s.blink>0
        step()
        if(!lit&&s.blink>0)flashes++
      }
      assert.ok(flashes>=1&&flashes<=4)
      for(let j=1;j<flashes;j++)tap(i,right[i])
      if(!s.solo){tap(1-i);assert.equal(s.pin,pin)}
      tap(i)
    }
    assert.equal(s.stage,3)
    if(s.solo){walk(power);tap();walk(copy)}
    else if(seed%2)walk(power,copy)
    else walk(copy,power)
    record()
    assert.equal(s.collected.length,3)
    walk(desks[4]);tap()
    assert.equal(s.view,'report')
    wait(40)
    function sign(){tap();if(!s.solo)tap(1)}
    if(!s.solo){
      tap(1,right[1]);sign()
      assert.equal(s.question,0)
      assert.match(s.message,/different/)
    }
    function choose(n){
      for(let i=0;i<(s.solo?1:2);i++)
        for(let j=0;j<3&&s.choices[i]!==n;j++)tap(i,right[i])
      sign()
    }
    for(let j=0;j<2;j++){
      const correct=s.questions[j].options.indexOf(folder(s).questions[j][1])
      if(!j){choose((correct+1)%3);assert.equal(s.miss,2);assert.equal(s.question,0)}
      choose(correct)
      assert.equal(s.question,j+1)
      wait(40)
    }
    walk(desks[6],s.solo?null:desks[6]);tap()
    assert.equal(s.view,'result')
    wait(100);tap()
    assert.equal(s.end.win,true)
  })
}

test('Open House • a wardrobe protects both players through a search',t=>{
  const {s,walk,step,until,use}=play(t,9,'local')
  walk(...s.p.map(p=>closets[roomAt(p)]))
  step(...use);step()
  assert.ok(s.p.every(p=>p.hidden))
  until(()=>s.ghost.mode==='pass')
  until(()=>s.ghost.mode==='away')
  assert.equal(s.damage,0)
  step(...use)
  assert.ok(s.p.every(p=>!p.hidden))
})

test('Open House • three captures end the shift',t=>{
  const {s,until}=play(t,7,'solo')
  until(()=>s.end,undefined,240)
  assert.equal(s.damage,3)
  assert.equal(s.end.win,false)
})
