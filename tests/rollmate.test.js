import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update,center,surface,gap,width,LENGTH} from '../games/rollmate.js'
import {unpack} from '../lib/input.js'

const tick=(s,a=0,b=0)=>update(s,[unpack(a),unpack(b)],1/120,()=>{})
const advance=(s,frames,a,b)=>{for(let i=0;i<frames;i++)tick(s,a,b)}

test('only the runner can push the team forward from rest',()=>{
  const s=create(91,false)
  advance(s,1200,0,4)
  assert.equal(s.distance,0)
  advance(s,120,4,0)
  assert.ok(s.distance>4)
})

test('rollmate waits for the players, swaps once on a shared tap and transfers both actions',()=>{
  const s=create(14,false)
  advance(s,400)
  assert.equal(s.distance,0)
  tick(s,160,160)
  assert.equal(s.runner,1)
  tick(s,160)
  assert.equal(s.runner,1)
  tick(s,80)
  assert(!s.on&&s.vy>0&&!s.boost)
  tick(s,0,80)
  assert(s.boost>0&&s.dash>0)
  advance(s,60,16,4)
  assert(s.glide)
})
test('rollmate launches off the lip, gives the roller air control and lands across the gap',()=>{
  const s=create(7,false)
  Object.assign(s,{distance:67.97,v:14,x:center(s,68),y:surface(s,68)})
  tick(s,4)
  assert(s.fly&&!s.on&&gap(s.distance))
  const other=structuredClone(s)
  advance(s,40,4,2)
  advance(other,40,4,1)
  assert(s.x-other.x>2)
  advance(s,156,4)
  assert(s.on&&s.distance>84&&s.saves===0)
})
test('rollmate saves the last flag after a fall and keeps collected rewards spent',()=>{
  const s=create(1,true)
  for(let i=0;i<120*13&&s.distance<112;i++)tick(s,4)
  assert.equal(s.check,100)
  for(let i=0;i<120*12&&!s.fall;i++)tick(s,6)
  assert(s.fall>0)
  const flag=s.check,score=s.score,used=s.items.filter(o=>o.used).length
  while(s.fall)tick(s)
  assert.equal(s.distance,flag)
  assert.equal(s.x,0)
  assert.equal(s.score,score)
  assert.equal(s.items.filter(o=>o.used).length,used)
})
test('rollmate solo helper covers either role through three courses on several seeds',()=>{
  for(const seed of [7,91,327])for(const runner of [0,1]){
    const s=create(seed,true)
    if(runner)tick(s,160)
    for(let i=0;i<120*120&&!s.end;i++)tick(s,4)
    assert(s.end?.win)
    assert(s.stars>60&&s.rings>=3&&s.stage===2)
    assert.equal(s.runner,runner)
  }
})
test('rollmate two players can finish all three courses using packed directional and action inputs',()=>{
  const s=create(327,false)
  let flights=0
  for(let i=0;i<120*120&&!s.end;i++){
    const aim=center(s,s.distance+s.v*.38)-s.x-s.vx*.16
    const steer=aim<-.45?1:aim>.45?2:0
    const air=s.fly
    const hurdle=s.items.find(o=>o.kind==='bar'&&o.d>s.distance&&o.d-s.distance<5.8)
    tick(s,4|steer,steer|(hurdle&&s.on?80:0))
    if(!air&&s.fly)flights++
    if(s.on)assert(Math.abs(s.x-center(s,s.distance))<width(s,s.distance)+.5)
  }
  assert.equal(s.check,LENGTH)
  assert(s.end?.win)
  assert.equal(flights,12)
  assert.equal(s.saves,0)
})
test('rollmate varied seeds change the course but identical action streams replay exactly',()=>{
  const a=create(314,true),b=create(314,true)
  assert.notDeepEqual(a.bends,create(315,true).bends)
  for(let i=0;i<3500;i++){
    const input=4|(i%380===100?80:0)|(i%671===0?160:0)
    tick(a,input);tick(b,input)
  }
  assert.deepEqual(a,b)
})

test('rollmate only grants the team magnet when the two actions overlap',()=>{
  const team=create(1,false),late=create(1,false)
  tick(team,80,80)
  assert(team.magnet>1)
  tick(late,80)
  advance(late,35,4)
  tick(late,0,80)
  assert.equal(late.magnet,0)
  advance(team,180,4)
  assert.equal(team.magnet,0)
})
