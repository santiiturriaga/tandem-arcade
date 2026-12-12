import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update} from '../mystery/game.js'
import {canSee,walkable,stationFront,benches,nearest} from '../mystery/floor.js'
import {unpack} from '../lib/input.js'
import {validLook} from '../lib/look.js'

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
  run(s,{...unpack(4),look:[-Math.PI/2,0]},{...unpack(4),look:[Math.PI/2,-1]},440)
  assert.ok(s.p[0].x< -14&&s.p[1].x>14)
  for(const p of s.p)assert.ok(Math.abs(p.z-z)<1e-6)
  run(s,{...unpack(4),look:[0,1]},unpack(),600)
  assert.ok(s.p[0].z>=-5.55&&s.p[0].z< -5.5)
  assert.ok(s.p[1].x>14&&Math.abs(s.p[1].z-z)<1e-6)
})
test('true sightlines through arches and collisions with scenery and apparatus',()=>{
  assert.equal(canSee({x:5,z:5.5},{x:7,z:5.4}),false)
  assert.equal(canSee({x:5,z:4},{x:7,z:3}),true)
  for(const [i,[x,z]] of benches.entries()){
    assert.equal(walkable(x,z),false)
    const p={x,z:z+stationFront(i)*1.38,yaw:0}
    assert.ok(walkable(p.x,p.z))
    const item=nearest({p:[p]},0)
    assert.ok(item&&!item.person&&item.index===i)
    assert.ok(!nearest({p:[{x,z:0,yaw:0}]},0))
  }
  const s=arrive()
  run(s,unpack(1),unpack(),46)
  run(s,unpack(4),unpack(),440)
  assert.ok(s.p[0].z> -3.74&&s.p[0].z< -3.69)
})
test('do not accept invalid angles in room messages',()=>{
  for(const bad of [null,undefined,true,[],[0,1,1],[0,Infinity],[4,0],[0,-5],['0',1]])assert.equal(validLook(bad),false)
  assert.equal(validLook([-Math.PI,.54]),true)
})
