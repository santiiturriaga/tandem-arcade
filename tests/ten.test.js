import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as galley from '../games/galley.js'
import * as powder from '../games/powder.js'
import * as volley from '../games/volley.js'
import * as skyline from '../games/skyline.js'
import * as hollow from '../games/hollow.js'
import * as starhold from '../games/starhold.js'
import * as undertow from '../games/undertow.js'
import * as rollmate from '../games/rollmate.js'
import * as drift from '../games/drift.js'
import * as frost from '../games/frost.js'

function tick(game,s,...keys){
  game.update(s,Array.from({length:s.size||s.divers?.length||s.pilots?.length||2},(_,i)=>unpack(keys[i]||0)),1/120,()=>{})
}

test('Rush Hour requires two chefs inside the handoff window on a regular order',()=>{
  for(const delay of [0,245]){
    const s=galley.create(4,false),index=(s.start+1)%3,o=s.orders[index]
    s.cats.forEach((p,i)=>Object.assign(p,{x:252+388*index,y:320,hand:o.needs[i],cd:3}))
    tick(galley,s,16)
    for(let n=0;n<delay;n++)tick(galley,s)
    tick(galley,s,0,16)
    assert.equal(s.score,delay?110:150)
    assert.equal(s.cats.every(p=>!p.cd),!delay)
  }
})

test('Powder Rush caps the center streak and separates ordinary hits from misses',()=>{
  const s=powder.create(3,false)
  for(const [index,n] of [1,2,4,5,8].entries()){
    const row=powder.row(s.seed,n),score=s.score
    s.row=n;s.d=n-.001
    s.p[0].x=row.left+(index===4?.14:0);s.p[1].x=row.right
    tick(powder,s)
    assert.equal(s.precision,[1,2,3,3,0][index])
    assert.equal(s.score-score,210+s.precision*30)
  }
})

test('Sunset Volley pays once on an aimed spike landing and rotates the next target',()=>{
  for(const seed of [335,336]){
    const s=volley.create(seed,false),short=s.short
    for(let n=0;n<700&&!s.targets;n++){
      const aim=s.ball.vy>0&&s.p[1].y-s.ball.y<135&&short&&!s.shot
      tick(volley,s,32,volley.jumpWindow(s)?80:aim?1:0)
    }
    assert.equal(s.targets,1)
    assert.equal(s.score,90+100+65)
    for(let n=0;n<206;n++)tick(volley,s)
    assert.equal(s.short,!short)
    assert.equal(s.bullseye,false)
  }
})

test('Skyline keeps shard progress across staggered landings, once per gap',()=>{
  const s=skyline.create(327,false)
  for(const p of s.p)p.cooldown=6
  for(let n=0;n<400;n++)tick(skyline,s,...s.p.map(p=>p.on&&p.x>skyline.roof(s.seed,p.roof).end-70?80:0))
  assert.ok(s.shards[0].every(count=>count>=6))
  assert.equal(s.sweeps,1)
  assert.ok(s.p.every(p=>p.cooldown<.2))
})

test('Crystal Hollow gives faster mining and one bonus for sustained opposite beams',()=>{
  for(const opposing of [false,true]){
    const s=hollow.create(21,false),o=s.ore[0]
    s.team.forEach((p,i)=>Object.assign(p,{x:o.x+(i&&opposing?50:-50),y:o.y-35}))
    for(let n=0;n<60;n++)tick(hollow,s,16,16)
    assert.equal(s.total,opposing?1:0)
    for(let n=0;n<22;n++)tick(hollow,s,16,16)
    assert.equal(s.score,opposing?165:130)
  }
})

test('Starhold needs two distinct pilots to break armor, once per ship',()=>{
  for(const n of [2,5,8]){
    const s=starhold.create(5,false,n),keys=Array(n).fill(0)
    s.spawn=20
    s.pilots.forEach(p=>Object.assign(p,{x:385,y:360}))
    const e={k:2,x:300,y:360,h:10,a:0,v:0,phase:0,flash:0}
    s.enemies.push(e)
    keys[0]=16
    for(let j=0;j<48;j++)tick(starhold,s,...keys)
    assert.equal(s.breaks,0)
    keys[n-1]=16
    tick(starhold,s,...keys)
    assert.equal(e.h,5)
    for(let j=0;j<48;j++)tick(starhold,s,...keys)
    assert.equal(s.breaks,1)
    assert.equal(s.score,20)
  }
})

test('Undertow needs a fresh pearl contact and protects the entire group',()=>{
  for(const n of [2,5,8]){
    const s=undertow.create(22,false,n),o=s.pearl
    s.sharks=[]
    s.divers[0].x=o.x;s.divers[0].y=o.y
    for(let j=0;j<500;j++)tick(undertow,s)
    assert.equal(o.first,-1)
    s.divers.at(-1).x=o.x;s.divers.at(-1).y=o.y
    tick(undertow,s)
    assert.equal(s.score,0)
    s.divers[0].x+=80;tick(undertow,s)
    s.divers[0].x=o.x;tick(undertow,s)
    assert.ok(s.divers.every(p=>p.safe===3))
    for(let j=0;j<40;j++)tick(undertow,s)
    assert.equal(s.score,60)
  }
})

test('Rollmate grants each lane its own dash refill after five opening stars',()=>{
  for(let n=2;n<=8;n++){
    const s=rollmate.create(n===2?2:327,false,n),lanes=s.lanes||[s]
    for(let j=0;j<130;j++)tick(rollmate,s,...Array(n).fill(j===0?84:4))
    assert.ok(lanes.every(l=>l.trails[0]===5&&!l.dash))
    assert.equal(s.score,150*lanes.length)
  }
})

test('Coral Current refills a directed kick only through the star center',()=>{
  for(const offset of [0,40]){
    const s=drift.create(72,false),p=s.p[0],g=s.gates[0]
    g.x=p.x+32;g.y[0]+=offset
    tick(drift,s,82)
    assert.equal(s.score,offset?30:55)
    assert.equal(!p.cool,!offset)
  }
})

test('Thin Ice awards a fish once, including simultaneous arrivals',()=>{
  const s=frost.create(22,false),tile=s.fish[0]
  assert.equal(s.floes[tile],1)
  for(const p of s.p)Object.assign(p,{pos:tile,wait:.001})
  tick(frost,s)
  assert.equal(s.score,35)
  assert.ok(s.left>61.9&&!s.fish.includes(tile))
})
