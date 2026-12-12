import test from 'node:test'
import assert from 'node:assert/strict'
import {partyInputs} from '../lib/partyInputs.js'
import {guestCamera} from '../lib/guestCamera.js'
import {unpack} from '../lib/input.js'

test('P8 movement reacts on frame one, stays inside the room and reconciles with authority',()=>{
  const cam=guestCamera(x=>x<=2.45,4,7)
  const p={x:0,z:0},s={p:Array.from({length:8},()=>({...p})),view:'walk'}
  let prev=0
  for(let i=0;i<36;i++){
    const next=cam(s,unpack(2),[0,0],1/60)
    assert.ok(next.x>prev);prev=next.x
  }
  assert.equal(s.p[7].x,0)
  for(let i=0;i<30;i++)assert.ok(cam(s,unpack(2),[0,0],1/60).x<=2.45)
  s.p[7].x=2.1
  for(let i=0;i<64;i++)cam(s,unpack(),[0,0],1/60)
  assert.equal(cam(s,unpack(),[0,0],1/60).x,2.1)
  s.panels=Array(8).fill({view:'puzzle'})
  assert.equal(cam(s,unpack(2),[0,0],1/60),null)
  s.panels=null;s.p[7].z=43
  assert.equal(cam(s,unpack(),[0,0],1/60).z,43)
})
test('one group packet carries each changed seat once and preserves independent taps',()=>{
  for(const size of [3,4,5,6,7,8]){
    const host=partyInputs(size,true),client=partyInputs(size,true)
    for(let i=1;i<size;i++){
      host.receive(i,{key:80,eye:[i*.1,0,true]})
      host.receive(i,{key:4,eye:[0,.8]})
    }
    const tick=()=>{
      const delta=host.sample(0,[0,0])
      assert.ok(client.valid(delta))
      const got=client.read(structuredClone(delta))
      assert.deepEqual(host.read(delta),got)
      return got
    }
    assert.ok(tick().slice(1).every(p=>p.ap&&p.look[2]))
    assert.ok(tick().slice(1).every(p=>!p.ap&&p.y===-1&&!p.look[2]))
    assert.deepEqual(host.sample(0,[0,0]),[])
    host.reset();client.reset()
    assert.ok(tick().every(p=>p.y===0))
    assert.equal(client.valid([[size,1]]),false)
    assert.equal(client.valid([[1,1,[30.4,0]]]),false)
  }
})
