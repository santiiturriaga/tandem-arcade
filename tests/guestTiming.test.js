import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {runArcade} from '../lib/engine.js'
import {lanePreview} from '../lib/lanePreview.js'
import {guestCamera} from '../lib/guestCamera.js'
import {unpack} from '../lib/input.js'
import {isCup} from '../lib/cup.js'

const noop=()=>{},dt=1/120
test('online host advances between 5 Hz frames and sends every tick exactly once',()=>{
  let frame,wake,now=0,engine
  const packets=[],stub={window:new EventTarget(),devicePixelRatio:1,performance:{now:()=>now},
    requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:noop,
    setInterval:f=>{wake=f;return 2},clearInterval:()=>{wake=null}}
  const saved=Object.fromEntries(Object.keys(stub).map(k=>[k,globalThis[k]]))
  const canvas=Object.assign(new EventTarget(),{clientWidth:1280,getContext:()=>({setTransform:noop,save:noop,restore:noop})})
  const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
  const game={meta:{id:'test'},create:()=>({t:0,score:0,taps:0}),
    update(s,[,k]){s.score++;if(k.ap)s.taps++},draw:noop}
  try{
    Object.assign(globalThis,stub)
    engine=runArcade({game,seed:2,mode:'online',me:0,send:m=>packets.push(m.ticks),finish:noop,canvas,touch,scoreEl:{},fpsEl:{}})
    frame(0)
    engine.receive({type:'input',key:80})
    engine.receive({type:'input',key:0})
    for(let i=1;i<=60;i++){
      now=i*1000/60
      if(i<=48)wake()
      if(i===1)assert.equal(engine.state.taps,1)
      if(i%12===0)frame(now)
    }
    assert.equal(engine.state.score,120)
    assert.equal(engine.state.taps,1)
    assert.ok(packets.every(p=>p.length<=13))
    assert.equal(packets.flat().length,120)
    engine.pause(true)
    assert.equal(wake,null)
    now+=10000
    engine.pause(false)
    frame(now)
    assert.equal(engine.state.score,120)
    engine.destroy()
    assert.equal(wake,null)
  }finally{engine?.destroy();Object.assign(globalThis,saved)}
})

test('all non-rhythm Cup lanes can replay silently without writing to the match',async()=>{
  for(const file of readdirSync(new URL('../games/',import.meta.url))){
    const game=await import('../games/'+file)
    if(!isCup(game.meta.id,3)||game.meta.id==='beat')continue
    const state=game.create(42,false),original=structuredClone(state)
    const lane=lanePreview(game,state,3,true)
    assert.ok(lane,file)
    for(let i=0;i<40;i++)lane.render(i===0?82:2,1/60)
    assert.deepEqual(state,original,file)
  }
})

test('local taps predict immediately, recover from a different partner input and stop at 300 ms',()=>{
  const game={meta:{id:'volley'},update(s,[a,b],dt,fx){
    s.t++;s.x+=b.x;s.partner+=a.x
    if(b.ap){s.taps++;s.score++;fx('pop')}
  }}
  const state={t:0,x:0,partner:0,taps:0,score:0}
  const lane=lanePreview(game,state,3,true)
  let frame=lane.render(82,dt)
  assert.equal(frame.taps,1)
  assert.equal(frame.x,1)
  assert.equal(frame.score,0)
  for(let i=0;i<80;i++)frame=lane.render(2,dt)
  assert.equal(frame.t,36)
  assert.equal(state.t,0)
  for(const key of [0,82,2,...Array(45).fill(0)]){
    const keys=[0,0,1,key].map(unpack)
    lane.confirm(keys)
    game.update(state,keys.slice(2),dt,noop)
    frame=lane.render(0,dt)
  }
  assert.equal(frame.taps,1)
  assert.equal(frame.score,1)
  assert.equal(frame.x,state.x)
  assert.equal(frame.partner,-frame.t)
})

test('Mystery jump reacts before echo, respects interactions and cancels at panels',()=>{
  const cam=guestCamera(()=>true,3.9,2,s=>s.item)
  const p={x:0,z:0,height:0,vy:0},s={p:[{}, {},p],view:'walk',item:true}
  assert.equal(cam(s,unpack(64),[0,0],dt).height,undefined)
  assert.ok(cam(s,unpack(),[0,0,true],dt).height>0)
  assert.equal(p.height,0)
  p.height=.5
  for(let i=0;i<70;i++)cam(s,unpack(),[0,0],dt)
  assert.equal(cam(s,unpack(),[0,0],dt).height,0)
  p.height=0
  cam(s,unpack(),[0,0],dt)
  s.item=null
  assert.ok(cam(s,unpack(64),[0,0],dt).height>0)
  s.panels=[null,null,{view:'book'}]
  assert.equal(cam(s,unpack(),[0,0],dt),null)
})

test('late and early echoes settle to the same pose without a large one-frame snap',()=>{
  for(const delay of [2,7,16,24,32]){
    const game={meta:{id:'volley'},update(s,[,k]){s.p[1].x+=k.x}}
    const s={p:[{}, {x:0,y:0}]},lane=lanePreview(game,s,1,delay>10)
    const key=t=>t>=80&&t<180?2:0
    let last=0
    for(let i=0;i<250;i++){
      const controls=[unpack(),unpack(key(i-delay))]
      lane.confirm(controls)
      game.update(s,controls)
      const x=lane.render(key(i),dt).p[1].x
      if(i===80)assert.ok(x>0)
      assert.ok(Math.abs(x-last)<=2.01)
      last=x
    }
    assert.equal(last,100)
    assert.equal(last,s.p[1].x)
  }
})
