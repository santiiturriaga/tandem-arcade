import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startCorridor,stepCorridor,previousView,stride} from '../recital/corridor.js'

function play(seed,size,dt=1/60){
  const s={seed,solo:size===1,p:Array(Math.max(2,size)).fill({}),miss:0,clock:0,t:0}
  const events=[]
  startCorridor(s)
  const l=s.loop
  function tick(keys=[]){
    s.t+=dt;s.clock+=dt
    return stepCorridor(s,keys,dt,(_,kind)=>events.push(kind))
  }
  function until(cond,keys=[]){
    for(let i=0;i<22/dt&&!cond();i++)tick(keys)
    assert.ok(cond(),JSON.stringify(l))
  }
  function arrive(){
    const keys=[]
    keys[size-1]={y:-1}
    until(()=>l.phase==='look'&&l.pass>0,keys)
    assert.equal(l.d,stride)
    assert.equal(l.before^l.now,1<<l.answer)
  }
  return {s,l,tick,until,arrive,events}
}

test('Hallway • all party sizes can solve from the last seat and get one escape',()=>{
  const types=new Set()
  for(let n=1;n<=8;n++)for(let seed=0;seed<12;seed++){
    const {l,arrive,tick,events}=play(seed,n,1/30)
    let prior=0,last=-1
    for(let pass=1;pass<=3;pass++){
      arrive()
      assert.equal(l.pass,pass)
      assert.equal(l.before,prior)
      assert.notEqual(l.answer,last)
      types.add(l.answer)
      prior=l.now;last=l.answer
      const keys=[]
      keys[n-1]={x:l.answer-1,ap:true}
      assert.equal(tick(keys),false)
      assert.equal(l.phase,pass===3?'escape':'turn')
      assert.equal(l.who,n-1)
    }
    let done=false
    for(let i=0;i<90&&!done;i++)done=tick()
    assert.equal(done,true)
    assert.equal(events.filter(e=>e==='success').length,3)
    assert.equal(events.filter(e=>e==='stretch').length,4)
  }
  assert.equal(types.size,3)
})
test('Hallway • photo is personal online, shared on split screen and safe to inspect',()=>{
  const {l,arrive,tick}=play(855,2)
  arrive()
  tick([{}, {x:1,b:true,ap:true}])
  assert.equal(l.phase,'look')
  assert.equal(previousView(l,{me:1}),true)
  assert.equal(previousView(l,{me:0}),false)
  assert.equal(previousView(l,{me:0,local:true}),true)
  for(let i=0;i<720;i++)tick([{}, {x:1,b:true}])
  assert.deepEqual(l.picks,[1,2])
  tick()
  assert.equal(previousView(l,{me:0,local:true}),false)
  tick([{}, {x:1}])
  assert.deepEqual(l.picks,[1,0])
})
test('Hallway • wrong answers repeat only the current pass, simultaneous correct input wins',()=>{
  const {s,l,tick,arrive}=play(826,8)
  arrive()
  tick([{x:l.answer-1,ap:true}])
  arrive()
  const {before,now,answer,pass}=l
  const bad={x:(answer+1)%3-1,ap:true}
  tick([bad])
  assert.equal(l.wrong,true)
  assert.equal(s.miss,1)
  arrive()
  assert.deepEqual([l.before,l.now,l.answer,l.pass],[before,now,answer,pass])
  tick([bad,{x:answer-1,ap:true}])
  assert.equal(l.who,1)
  assert.equal(l.wrong,false)
  assert.equal(s.miss,1)
})
test('Hallway • no input is required for the first memory, walking faster changes only the pace',()=>{
  const a=play(41,1),b=play(41,1)
  a.until(()=>a.l.phase==='look'&&a.l.pass===0)
  a.until(()=>a.l.phase==='look'&&a.l.pass===1)
  b.arrive()
  assert.ok(b.s.clock<a.s.clock)
  assert.deepEqual([a.l.before,a.l.now],[b.l.before,b.l.now])
  assert.equal(a.l.picks.length,1)
})
