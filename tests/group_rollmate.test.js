import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update,center,offset,LENGTH,width} from '../games/rollmate.js'
import {unpack} from '../lib/input.js'

const tick=(s,...keys)=>update(s,Array.from({length:s.size},(_,i)=>unpack(keys[i])),1/120,()=>{})

test('every party seat has a distinct character and can steer its own lane',()=>{
  for(let n=3;n<=8;n++){
    const base=create(9,false,n)
    assert.equal(base.lanes.length,Math.ceil(n/2))
    assert.equal(base.items.filter(o=>o.kind==='ring').length,base.lanes.length*4)
    assert.equal(base.lanes.filter(b=>b.pilot).length,n%2)
    assert.equal(width(base,0),base.lanes.length*4.5)
    for(let i=0;i<n;i++){
      const s=create(9,false,n),b=s.lanes[Math.floor(i/2)]
      assert.ok(b.runner===i||b.roller===i)
      const keys=Array(n).fill(0)
      keys[i]=2
      tick(s,...keys)
      assert.ok(b.x>b.start)
      for(const lane of s.lanes)if(lane!==b)assert.equal(lane.x,lane.start)
      assert.equal(s.distance,0)
    }
  }
})

test('runners share speed, paired swaps are local, and a pilot controls both actions',()=>{
  const slow=create(12,false,5),fast=create(12,false,5)
  for(let i=0;i<90;i++){
    tick(slow,0,0,0,0,4)
    tick(fast,4,0,4,0,4)
  }
  assert.ok(slow.distance>0&&fast.distance>slow.distance)
  tick(fast,0,0,160,160,160)
  assert.deepEqual(fast.lanes.map(b=>b.runner),[0,3,null])
  assert.ok(fast.lanes[2].boost&&!fast.lanes[0].boost)
  tick(fast,0,0,0,80,80)
  assert.ok(fast.lanes[1].dash&&fast.lanes[2].hop)
  assert.equal(fast.lanes[0].hop,0)
})

test('a dash and hop across lanes grant a magnet to the entire pack',()=>{
  const s=create(20,false,8)
  tick(s,80,0,0,0,0,0,0,80)
  assert.ok(s.lanes.every(b=>b.magnet>1))
  assert.ok(s.lanes[0].dash&&s.lanes[3].hop)
  assert.ok(s.lanes[1].on&&s.lanes[2].on)
  for(let i=0;i<180;i++)tick(s,4)
  assert.ok(s.lanes.every(b=>!b.magnet))
})

for(const size of [3,8])test(size+' players can clear all three courses and earn full-pack hoop bonuses',()=>{
  const s=create(327,false,size),replay=create(327,false,size)
  const launches=Array(s.lanes.length).fill(0)
  for(let i=0;i<120*120&&!s.end;i++){
    const keys=Array(size).fill(0),air=s.lanes.map(b=>b.fly)
    for(const b of s.lanes){
      const ring=b.items.find(o=>o.kind==='ring'&&o.d>s.distance&&o.d-s.distance<16)
      const aim=center(s,s.distance)+(ring?offset(s,ring):b.start)-b.x-b.vx*.16
      const steer=aim<-.35?1:aim>.35?2:0
      const bar=b.items.some(o=>o.kind==='bar'&&o.d>s.distance&&o.d-s.distance<6)
      const dash=s.distance%100>20&&s.distance%100<21&&!b.dash
      if(!b.pilot)keys[b.runner]=4|steer|(dash?80:0)
      keys[b.roller]=steer|(bar&&b.on?80:0)|(b.pilot?4|(dash?160:0):0)
    }
    tick(s,...keys);tick(replay,...keys)
    for(const b of s.lanes)if(b.fly&&!air[b.id])launches[b.id]++
  }
  assert.equal(s.check,LENGTH)
  assert.ok(s.end?.win&&s.stage===2)
  assert.ok(launches.every(n=>n===12))
  assert.ok(s.sweeps>0&&s.lanes.every(b=>b.hoops>0))
  assert.equal(s.rings,s.lanes.reduce((n,b)=>n+b.hoops,0))
  assert.deepEqual(s,replay)
})
