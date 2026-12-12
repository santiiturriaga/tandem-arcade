import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {create,update,nearby,waypoint,walkable} from '../recital/game.js'
import {lifts,suites,upper,roundTargets,upperClosets,suiteAt} from '../recital/hotel.js'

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
  if(local){use[1]='Enter';right[1]='ArrowRight';notes[1]='Slash'}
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
    if(!done())assert.fail(JSON.stringify({seed,mode,size,stage:s.stage,view:s.view,end:s.end,p:s.p}))
  }
  const wait=(ticks,...codes)=>{for(let i=0;i<ticks;i++)step(...codes)}
  const tap=(i=0,key=use[i])=>{const codes=[];codes[i]=key;step(...codes);step()}
  function walk(...sites){
    const arrived=(q,i)=>!q||(!s.p[i].arrival&&nearby(s.p[i],s)===q)
    until(()=>!s.scare&&sites.every(arrived),()=>step(...sites.map((q,i)=>{
      const p=s.p[i]
      if(s.scare||p.arrival||arrived(q,i))return
      const a=waypoint(p,q.approach||q)
      const d=Math.atan2(a.x-p.x,p.z-a.z)-p.yaw
      const angle=Math.atan2(Math.sin(d),Math.cos(d))
      if(Math.abs(angle)<.018)return local&&i?'ArrowUp':'KeyW'
      return local&&i?(angle>0?'ArrowRight':'ArrowLeft'):(angle>0?'KeyE':'KeyQ')
    })))
    step()
  }
  function ride(up){
    walk(...all(lifts[up?0:1]))
    step(...use)
    for(let i=0;i<count;i++){
      assert.equal(upper(s.p[i]),up)
      assert.ok(s.p[i].arrival>0)
    }
    step()
    until(()=>!s.scare&&s.p.every(p=>!p.arrival))
  }
  function rounds(returnTogether=true){
    const first=s.stage===6
    assert.equal(s.stage,first?6:7)
    assert.equal(new Set(s.check).size,Math.min(6,3+Math.floor((count-1)/2)))
    if(first){
      assert.equal(s.view,'storm')
      assert.ok(s.storm&&s.dark)
      wait(155);tap()
      assert.equal(s.view,'walk')
      assert.ok(s.soundEvents.some(e=>e.kind==='thunder'))
    }
    ride(true)
    // Walk east to west across the hall. On the return trip verify at
    // least one unchanged room before reporting the one that differs.
    const order=roundTargets(s).sort((a,b)=>suites[b].x-suites[a].x)
    if(!first)order.push(...order.splice(order.indexOf(s.changed),1))
    let sheltered=false
    while(order.length){
      const batch=order.splice(0,count)
      walk(...batch.map(n=>suites[n]))
      step(...use.slice(0,batch.length));wait(32)
      for(const [i,n] of batch.entries()){
        const v=s.panels[i]
        assert.equal(v?.n,n)
        assert.equal(new Set(v.options).size,4)
        const target=v.options.indexOf(s.signs[n])
        assert.notEqual(target,-1)
        for(let j=0;j<4&&v.pick!==target;j++)tap(i,right[i])
        assert.equal(v.pick,target)
        tap(i)
        assert.equal(s.panels[i],null)
        if(first)assert.equal(s.observed[n],s.signs[n])
        else assert.ok(s.rechecked.includes(n))
      }
      if(count<=2&&!sheltered&&(s.ghost.mode==='search'||s.ghost.timer<10)){
        walk(...s.p.slice(0,count).map(p=>upperClosets[suiteAt(p)]))
        step(...use);step()
        assert.ok(s.p.slice(0,count).every(p=>p.hidden))
        until(()=>s.ghost.mode==='pass')
        until(()=>s.ghost.mode==='away')
        step(...use);step()
        assert.ok(s.p.every(p=>!p.hidden))
        sheltered=true
      }
    }
    assert.equal(s.stage,first?2:4)
    assert.ok(s.panels.every(v=>!v))
    if(returnTogether)ride(false)
  }
  return {s,all,use,right,notes,step,until,wait,tap,walk,ride,rounds}
}
