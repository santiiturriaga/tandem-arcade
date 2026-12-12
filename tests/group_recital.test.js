import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import {create,update,stations,closets,roomAt,folder,spares,walkable} from '../recital/game.js'
import {lifts,upper} from '../recital/hotel.js'
import {keys} from './hotelKeys.js'

const dt=1/120,press=80
function shift(t,size,seed){
  const {s,all,step,wait,tap,walk,rounds,until,use,right}=keys(t,seed,'online',size)
  const last=size-1
  function file(){
    assert.equal(s.view,'record')
    wait(61);tap(last)
    assert.equal(s.view,s.stage===6?'storm':'walk')
  }
  assert.equal(s.p.length,size)
  assert.ok(s.p.every(p=>walkable(p.x,p.z)))
  assert.equal(new Set(s.p.map(p=>p.x+','+p.z)).size,size)
  assert.equal(new Set(s.circuit).size,size)
  assert.equal(s.dark,false)
  wait(62);tap(last)
  walk(...s.p.map((_,i)=>i===last?stations[4]:null));tap(last)
  assert.equal(s.stage,1)
  walk(...s.p.map((_,i)=>stations[s.route[i%2]]))
  for(let k=0;k<2;k++){
    const held=[];held[k]=use[k]
    wait(160,...held);file()
  }
  assert.ok(s.dark)
  rounds()
  walk(...s.p.map((_,i)=>i===last?null:stations[1]))
  tap(0);assert.equal(s.view,'walk')
  walk(...all(stations[1]));tap(last)
  assert.equal(s.view,'piano')
  const beforePiano=s.score
  for(let i=0;i<size;i++){
    wait(360)
    for(let j=1;j<s.code[i];j++)tap(i,right[i])
    tap((i+1)%size)
    assert.equal(s.pin,i)
    tap(i)
  }
  assert.equal(s.stage,3)
  assert.equal(s.score,beforePiano+500)
  walk(...s.circuit.map(k=>stations[k]))
  const missing=use.slice(0,last)
  wait(90,...missing);assert.equal(s.copy,0)
  until(()=>s.view==='record',()=>step(...use),15)
  file()
  assert.deepEqual(s.collected,[s.route[0],s.route[1],s.route[3]])
  rounds(false)
  // Let the last operator stay upstairs. The report must wait for them.
  walk(...all(lifts[1]))
  step(...use.slice(0,last));step()
  assert.ok(s.p.slice(0,last).every(p=>!upper(p)))
  assert.ok(upper(s.p[last]))
  walk(stations[4]);tap(0)
  assert.equal(s.view,'walk')
  assert.match(s.message,/everyone/)
  tap(last)
  until(()=>!s.scare&&!s.p[last].arrival)
  assert.ok(!upper(s.p[last]))
  tap(0)
  assert.equal(s.view,'report')
  wait(41)
  tap(last,right[last]);step(...use);step()
  assert.match(s.message,/different/)
  assert.ok(s.signed.every(x=>!x))
  for(let q=0;q<2;q++){
    wait(41)
    const correct=s.questions[q].options.indexOf(folder(s).questions[q][1])
    for(let i=0;i<size;i++)for(let j=0;j<3&&s.choices[i]!==correct;j++)tap(i,right[i])
    const pending=use.slice(0,last)
    step(...pending);assert.equal(s.question,q)
    tap(last);assert.equal(s.question,q+1)
  }
  walk(...s.p.map((_,i)=>i===last?null:stations[6]))
  tap(0);assert.equal(s.view,'walk')
  walk(...all(stations[6]));tap(last);assert.equal(s.view,'result')
  wait(100);tap(last)
  assert.ok(s.end.win)
  return s
}
for(const size of [3,4,5,6,7,8]){
  test('The Hotel • '+size+' operators walk the circuit and file a unanimous report',async t=>{
    const s=shift(t,size,7)
    if(size===3||size===8)await t.test('identical replay',child=>assert.deepEqual(s,shift(child,size,7)))
  })
  test('The Hotel • '+size+' people share wardrobes and the last player can be pursued',()=>{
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
