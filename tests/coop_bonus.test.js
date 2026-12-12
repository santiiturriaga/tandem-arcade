import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as dive from '../games/undertow.js'
import * as relay from '../games/skyline.js'
import * as orbit from '../games/starhold.js'

function tick(game,s,a=0,b=0,n=1){
  for(let j=0;j<n;j++)game.update(s,[unpack(a),unpack(b)],1/120,()=>{})
}

test('Undertow • linked sonar interrupts a charge once, even with a late reply',()=>{
  const s=dive.create(327,false)
  tick(dive,s,80)
  tick(dive,s,0,0,325)
  assert.equal(s.lures.length,1)
  const h=s.sharks[0]
  Object.assign(h,{x:640,y:213,mode:'strike',wait:1})
  tick(dive,s,0,80)
  assert.equal(h.mode,'stun')
  assert.equal(s.score,25)
  tick(dive,s,0,0,340)
  assert.equal(s.score,25)
  assert.equal(h.mode,'sweep')
  assert.equal(s.lures.length,2)
})

test('Undertow • a second diver earns air, a repeated delivery from the same diver does not',()=>{
  for(const who of [0,1]){
    const s=dive.create(327,false)
    s.t=12
    for(const i of [0,who]){
      Object.assign(s.divers[i],{x:640,y:140,bag:true})
      tick(dive,s)
    }
    assert.equal(s.n,2)
    assert.equal(s.extra,who*2)
    assert.ok(Math.abs(s.air-(75+who*2-s.t))<1e-6)
    assert.equal(s.score,200+who*40)
  }
})

test('Undertow • the solo copilot answers sonar and rescues a stranded diver',()=>{
  const s=dive.create(93,true)
  tick(dive,s,80)
  assert.equal(s.lures.length,2)
  s.divers[0].down=8
  tick(dive,s,0,0,140)
  assert.equal(s.saves,1)
  assert.ok(s.divers.every(p=>!p.down && p.safe>0))
})

test('Skyline • two sync jumps buy a shared net for a single missed gap',()=>{
  const s=relay.create(327,false)
  for(let i=0;i<2;i++){
    const r=relay.roof(s.seed,i)
    for(const p of s.p)Object.assign(p,{x:r.end-55,y:r.y,on:true,roof:i})
    tick(relay,s,80,80)
    assert.equal(s.charge,i+1)
  }
  for(const p of s.p)Object.assign(p,{x:relay.roof(s.seed,1).end+38,y:609,v:460})
  tick(relay,s)
  assert.ok(s.p.every(p=>p.spring))
  assert.equal(s.charge,0)
  tick(relay,s,0,0,90)
  assert.ok(s.p.every(p=>p.on && p.roof===2))
  assert.equal(s.hp,5)
})

test('Skyline • a hoop needs two distinct runners and pays only once',()=>{
  const s=relay.create(327,false)
  const r=relay.roof(s.seed,4),n=relay.roof(s.seed,5)
  s.hp=3
  for(const i of [0,0,1,1]){
    Object.assign(s.p[i],{x:(r.end+n.x)/2,y:(r.y+n.y)/2-143,on:false,roof:4})
    tick(relay,s)
    assert.equal(s.rings,i)
    assert.equal(s.hp,3+i)
  }
})

test('Starhold • a link must cross the core, then the wave strikes each ship once',()=>{
  const s=orbit.create(327,false)
  s.spawn=20
  tick(orbit,s,160)
  tick(orbit,s,0,0,100)
  assert.equal(s.novas,0)
  for(const p of s.pilots)p.y=360
  const e={x:640,y:120,h:10,v:0,a:0,phase:0,k:2,flash:0}
  s.enemies.push(e)
  tick(orbit,s,0,0,160)
  assert.equal(s.novas,1)
  assert.equal(e.h,6)
  tick(orbit,s,0,0,100)
  assert.equal(s.novas,1)
  assert.equal(e.h,6)
})

test('Starhold • the link collects repairs between pilots, even when neither touches one',()=>{
  const s=orbit.create(51,false)
  s.hull=8
  s.cells.push([640,416,0])
  tick(orbit,s)
  assert.equal(s.hull,8)
  tick(orbit,s,0,160)
  assert.equal(s.hull,9)
  assert.equal(s.cells.length,0)
})
