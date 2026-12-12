import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update} from '../mystery/game.js'
import {canSee,walkable,stationFront,nearest,jump,takeStep} from '../mystery/floor.js'
import {unpack} from '../lib/input.js'
import {validLook,lookControls} from '../lib/look.js'

function run(s,a,b,frames=1){
  for(let i=0;i<frames;i++)update(s,[a,b],1/120,()=>{})
}
function arrive(){
  const s=create(42,false)
  run(s,unpack(64),unpack(0))
  run(s,unpack(),unpack(),45)
  run(s,unpack(64),unpack())
  assert.equal(s.view,'walk')
  return s
}
test('the two detectives move independently in their own camera coordinates',()=>{
  const s=arrive()
  // Pass through the center aisle. The southern route hits the shutter desk.
  run(s,unpack(4),unpack(4),132)
  const z=s.p[0].z
  // Reach the outside walls so the northbound path clears every bench layout.
  run(s,{...unpack(4),look:[-Math.PI/2,0]},{...unpack(4),look:[Math.PI/2,-1]},480)
  assert.ok(s.p[0].x< -15.85&&s.p[1].x>15.85)
  for(const p of s.p)assert.ok(Math.abs(p.z-z)<1e-6)
  run(s,{...unpack(4),look:[0,1]},unpack(),600)
  assert.ok(s.p[0].z>=-5.55&&s.p[0].z< -5.5)
  assert.ok(s.p[1].x>14&&Math.abs(s.p[1].z-z)<1e-6)
})
test('true sightlines through arches and collisions with scenery and apparatus',()=>{
  assert.equal(canSee({x:5,z:5.5},{x:7,z:5.4}),false)
  assert.equal(canSee({x:5,z:4},{x:7,z:3}),true)
  const plans=new Set()
  for(let seed=0;seed<300;seed++){
    const s=create(seed,false)
    plans.add(JSON.stringify(s.benches))
    assert.equal(s.targets.length,s.cast.length+s.tasks.length)
    for(const [i,[x,z]] of s.benches.entries()){
      assert.equal(walkable(x,z,s),false)
      const p={x,z:z+stationFront(s,i)*1.38,yaw:0}
      assert.ok(walkable(p.x,p.z,s))
      const item=nearest({...s,p:[p]},0)
      assert.ok(item&&!item.person&&item.index===i)
      const aisle=nearest({...s,p:[{x,z:z>18?40:0,yaw:0}]},0)
      assert.ok(!aisle||aisle.kind==='up')
    }
    const [x,z]=s.benches[0]
    const d=stationFront(s,0)
    const start={...s.p[0],x,z:z+d*1.5}
    s.p[0]=start
    s.view='walk'
    run(s,unpack(d>0?4:8),unpack(),150)
    assert.ok(Math.abs(start.z-z)>=.72&&Math.abs(start.z-z)<.76)
  }
  assert.equal(plans.size,300)
})
test('do not accept invalid angles in room messages',()=>{
  for(const bad of [null,undefined,true,[],[0,1,1],[0,1,'jump'],[0,1,true,0],[0,Infinity],[4,0],[0,-5],['0',1]])assert.equal(validLook(bad),false)
  assert.equal(validLook([-Math.PI,.54]),true)
  assert.equal(validLook([Math.PI,-1.28,true]),true)
})

test('jump follows one gravity arc, with a single landing and no airborne footsteps',()=>{
  const s=arrive(),p=s.p[0],sounds=[]
  const fx=(...args)=>sounds.push(args)
  const forward={...unpack(4),look:[0,0,true]}
  const tick=()=>takeStep(s,0,forward,1/120,fx)
  jump(p,fx)
  assert.equal(p.height,0)
  for(let n=1;n<=66;n++){
    tick()
    if(n===18)jump(p,fx)
    const t=n/120
    assert.ok(Math.abs(p.height-(4.4*t-8*t*t))<1e-9)
    assert.equal(s.p[1].height,0)
  }
  assert.equal(p.height,0)
  assert.equal(p.vy,0)
  assert.equal(p.step,0)
  assert.ok(p.z<2.3)
  assert.equal(sounds.length,2)
  for(let n=0;n<80;n++)tick()
  assert.equal(p.height,0)
  takeStep(s,0,unpack(),1/120,fx)
  tick()
  assert.ok(p.height>0)
})

test('Space and Enter jump in the aisle and interact at a lead',()=>{
  for(const i of [0,1]){
    const s=arrive(),buttons=[unpack(),unpack()]
    buttons[i]=unpack(64)
    for(const p of s.p)p.z=0
    assert.equal(nearest(s,i),null)
    run(s,...buttons)
    run(s,unpack(),unpack(),33)
    assert.ok(s.p[i].height>.6)
    assert.equal(s.p[1-i].height,0)
    run(s,unpack(),unpack(),33)
    const [x,z]=s.benches[0]
    for(const [j,p] of s.p.entries())Object.assign(p,{x:x+(j?.32:-.32),z:z+stationFront(s,0)*1.3})
    run(s,...buttons)
    assert.equal(s.view,'puzzle')
    assert.equal(s.owner,i)
    assert.equal(s.p[i].vy,0)
  }
})

test('a split-screen jump at a lead still collides with its bench',()=>{
  const s=arrive(),p=s.p[1],[x,z]=s.benches[0],d=stationFront(s,0)
  Object.assign(p,{x,z:z+d*1.4})
  assert.ok(nearest(s,1))
  const u={...unpack(d>0?4:8),look:[0,0,true]}
  run(s,unpack(),u,33)
  assert.equal(s.view,'walk')
  assert.ok(p.height>.6)
  assert.equal(s.p[0].height,0)
  assert.ok((p.z-z)*d>=.72&&(p.z-z)*d<.76)
  run(s,unpack(),u,33)
  assert.equal(p.height,0)
  assert.ok(walkable(p.x,p.z,s))
})

test('J and K preserve quick taps across render samples and clear on blur',()=>{
  const oldWindow=globalThis.window,oldDocument=globalThis.document
  globalThis.window=new EventTarget()
  globalThis.document=new EventTarget()
  const input=lookControls(new EventTarget(),true,()=>true,()=>true,()=>{})
  const fire=(type,code)=>window.dispatchEvent(Object.assign(new Event(type),{code}))
  try{
    fire('keydown','KeyJ')
    fire('keyup','KeyJ')
    assert.deepEqual(input.sample(0,false),[0,0,true])
    assert.deepEqual(input.sample(1),[0,0])
    assert.deepEqual(input.sample(0),[0,0,true])
    assert.deepEqual(input.sample(0),[0,0])
    fire('keydown','KeyK')
    assert.deepEqual(input.sample(1),[0,0,true])
    assert.deepEqual(input.sample(1),[0,0,true])
    assert.deepEqual(input.sample(0),[0,0])
    fire('blur')
    assert.deepEqual(input.sample(1),[0,0])
  }finally{
    input.dispose()
    if(oldWindow===undefined)delete globalThis.window
    else globalThis.window=oldWindow
    if(oldDocument===undefined)delete globalThis.document
    else globalThis.document=oldDocument
  }
})
