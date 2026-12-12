import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import {create,update,nearby,waypoint,stations,closets,roomAt,folder,spares,walkable} from '../recital/game.js'

const dt=1/120,press=80,hold=16
function shift(size,seed){
  const s=create(seed,false,size),last=size-1
  const all=n=>s.p.map(()=>n)
  function step(keys=[]){update(s,s.p.map((p,i)=>unpack(keys[i])),dt)}
  function wait(ticks,keys){for(let i=0;i<ticks;i++)step(keys)}
  function tap(i=last,n=press){const keys=[];keys[i]=n;step(keys);step()}
  function walk(sites){
    for(let t=0;t<120*22;t++){
      if(!s.scare&&sites.every((q,i)=>!q||nearby(s.p[i],s)===q))return
      const u=s.p.map((p,i)=>{
        const q=sites[i]
        if(!q||nearby(p,s)===q)return unpack()
        const via=waypoint(p,q.approach||q)
        return {...unpack(4),look:[Math.atan2(via.x-p.x,p.z-via.z),0]}
      })
      update(s,u,dt)
    }
    assert.fail(JSON.stringify({sites,p:s.p,end:s.end}))
  }
  function file(){
    assert.equal(s.view,'record')
    wait(61);tap();assert.equal(s.view,'walk')
  }
  assert.equal(s.p.length,size)
  assert.ok(s.p.every(p=>walkable(p.x,p.z)))
  assert.equal(new Set(s.p.map(p=>p.x+','+p.z)).size,size)
  assert.equal(new Set(s.circuit).size,size)
  assert.equal(s.dark,false)
  wait(62);tap()
  walk(s.p.map((_,i)=>i===last?stations[4]:null));tap()
  assert.equal(s.stage,1)
  walk(s.p.map((_,i)=>stations[s.route[i%2]]))
  for(let k=0;k<2;k++){
    const keys=all(0);keys[k]=hold
    wait(160,keys);file()
  }
  assert.ok(s.dark)
  walk(s.p.map((_,i)=>i===last?null:stations[1]))
  tap(0);assert.equal(s.view,'walk')
  walk(all(stations[1]));tap()
  assert.equal(s.view,'piano')
  for(let i=0;i<size;i++){
    wait(360)
    for(let j=1;j<s.code[i];j++)tap(i,2)
    tap((i+1)%size)
    assert.equal(s.pin,i)
    tap(i)
  }
  assert.equal(s.stage,3)
  assert.equal(s.score,1700)
  walk(s.circuit.map(k=>stations[k]))
  const missing=all(hold);missing[last]=0
  wait(90,missing);assert.equal(s.copy,0)
  for(let i=0;i<120*15&&s.view==='walk';i++)step(all(hold))
  file()
  assert.deepEqual(s.collected,[s.route[0],s.route[1],s.route[3]])
  walk([stations[4]]);tap(0)
  assert.equal(s.view,'report')
  wait(41)
  tap(last,2);step(all(press))
  assert.match(s.message,/different/)
  assert.ok(s.signed.every(x=>!x))
  for(let q=0;q<2;q++){
    wait(41)
    const correct=s.questions[q].options.indexOf(folder(s).questions[q][1])
    for(let i=0;i<size;i++)for(let j=0;j<3&&s.choices[i]!==correct;j++)tap(i,2)
    const pending=all(press);pending[last]=0
    step(pending);assert.equal(s.question,q)
    tap();assert.equal(s.question,q+1)
  }
  walk(s.p.map((_,i)=>i===last?null:stations[6]))
  tap(0);assert.equal(s.view,'walk')
  walk(all(stations[6]));tap();assert.equal(s.view,'result')
  wait(100);tap()
  assert.ok(s.end.win)
  return s
}
for(const size of [3,4,5,6,7,8]){
  test('Open House • '+size+' operators walk the circuit and file a unanimous report',()=>{
    const s=shift(size,7)
    if(size===3||size===8)assert.deepEqual(s,shift(size,7))
  })
  test('Open House • '+size+' people share wardrobes and the last player can be pursued',()=>{
    const s=create(2,false,size),u=s.p.map(()=>unpack())
    s.view='walk';s.dark=true;s.night=6;s.shock=100
    for(const p of s.p){
      const q=closets[roomAt(p)]
      Object.assign(p,{x:q.x-1.7,z:q.z-1.3})
    }
    update(s,s.p.map(()=>unpack(press)),dt)
    assert.ok(s.p.every(p=>p.hidden))
    Object.assign(s.ghost,{mode:'search',timer:10})
    update(s,u,dt);assert.equal(s.ghost.mode,'pass')
    for(let j=0;j<120*7;j++)update(s,u,dt)
    assert.equal(s.damage,0)
    u[size-1]=unpack(press)
    update(s,u,dt);u[size-1]=unpack()
    const last=s.p.at(-1),spare=spares(s)
    Object.assign(s.ghost,{mode:'search',timer:10,x:last.x,z:last.z})
    update(s,u,dt)
    assert.equal(s.ghost.target,size-1)
    assert.equal(s.scare,1.65)
    assert.equal(spares(s),spare-1)
  })
}
