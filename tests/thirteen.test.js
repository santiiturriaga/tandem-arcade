import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as switchyard from '../games/switchyard.js'
import * as tempest from '../games/tempest.js'
import * as kiln from '../games/kiln.js'
import * as pinball from '../games/pinball.js'
import * as orchard from '../games/orchard.js'
import * as rescue from '../games/rescue.js'
import * as rocket from '../games/rocket.js'
import * as bulwark from '../games/bulwark.js'
import * as bloom from '../games/bloom.js'
import * as gold from '../games/gold.js'
import * as cosmos from '../games/cosmos.js'
import * as sprint from '../games/sprint.js'
import * as wreck from '../games/wreck.js'

function tick(game,s,a=0,b=0,n=1){
  for(let i=0;i<n;i++)game.update(s,[unpack(a),unpack(b)],1/120,()=>{})
}

test('Switchyard • the express fare requires two correct, timely arrivals and pays once',()=>{
  for(const late of [false,true]){
    const s=switchyard.create(327,false)
    if(late)tick(switchyard,s,32,32,300)
    tick(switchyard,s,80,80)
    while(!s.delay&&!s.end)tick(switchyard,s)
    assert.equal(s.served,2)
    assert.equal(s.express,!late)
    tick(switchyard,s,0,0,60)
    assert.equal(s.score,218+(late?0:60))
  }
})

test('Tempest • paired repels protect against wreckage but still let coins aboard',()=>{
  for(const solo of [false,true]){
    const s=tempest.create(327,solo)
    s.next=12
    for(const p of s.guard)Object.assign(p,{arm:1,span:2})
    s.flotsam=[false,true].map(coin=>({x:s.x,y:s.y,coin}))
    tick(tempest,s,80,80)
    assert.equal(s.hull,6)
    assert.equal(s.coins,3)
    assert.equal(s.score,305)
    tick(tempest,s,0,0,276)
    s.flotsam.push({x:s.x,y:s.y,coin:false})
    tick(tempest,s)
    assert.equal(s.hull,5)
  }
})

test('Magma Run • a full sweep recharges both shields just once on a fork',()=>{
  const s=kiln.create(327,false)
  for(const p of s.p)p.cd=9
  tick(kiln,s,0,0,575)
  assert.equal(s.sweep,127)
  assert.ok(s.swept)
  assert.equal(s.gems,14)
  assert.equal(s.score,280)
  for(const p of s.p)assert.ok(Math.abs(p.cd-(7-s.t))<1e-6)
})

test('Double Tilt • four different bumpers arm exactly one drain save',()=>{
  const s=pinball.create(327,false)
  tick(pinball,s,0,0,92)
  const b=s.balls[0]
  for(const j of [0,1,2,3]){
    const [x,y,r]=pinball.posts[j]
    Object.assign(b,{x,y:y+r+13,vx:0,vy:-210})
    tick(pinball,s)
    assert.equal(s.lit,(2<<j)-1)
  }
  for(let i=0;i<2;i++){
    Object.assign(s.balls[0],{x:600,y:681,vx:0,vy:450})
    tick(pinball,s,0,0,13)
    assert.equal(s.lit,0)
    assert.equal(s.drains,i)
    if(!i){
      assert.equal(s.launch,2)
      assert.ok(s.balls[0].y<250)
    }
  }
})

test('Pear Pressure • third consecutive merge refreshes shakes, fourth does not repeat',()=>{
  for(const solo of [true,false]){
    const s=orchard.create(327,solo)
    s.fruit=[]
    for(let j=0;j<4;j++){
      for(const p of s.hands)p.bump=3
      const x=425+j*128
      for(const dx of [0,35])s.fruit.push({x:x+dx,y:580,n:0,w:0,a:0,v:0,u:0,r:0})
      tick(orchard,s)
      assert.equal(s.count,j+1)
      assert.ok(s.hands.every(p=>(p.bump===0)===(j===2)))
    }
  }
})

test('Sky Rescue • a steady lift keeps a full second of fuel even on the next tick',()=>{
  for(const swing of [0,.3]){
    const s=rescue.create(327,false)
    s.t=10
    const roof=s.roofs[2]
    s.x=rescue.spot(roof)
    s.len=roof.y-s.y-53
    tick(rescue,s)
    assert.equal(s.carrying,2)
    s.angle=swing
    tick(rescue,s,32,48,220)
    assert.equal(s.count,1)
    assert.equal(s.score,swing?160:185)
    assert.ok(Math.abs(s.clock+s.t-(swing?52:53))<1e-5)
  }
})

test('Pocket Racers • sand cancels a clean lap, the following lap is eligible again',()=>{
  const s=rocket.create(327,false),p=s.cars[0],len=rocket.circuit(s.seed).len
  s.go=0
  p.speed=210;p.lane=45
  tick(rocket,s)
  p.lane=0;p.d=len-1
  tick(rocket,s)
  assert.equal(s.score,400)
  assert.ok(p.tank<49)
  p.d=len*2-1
  tick(rocket,s)
  assert.equal(s.score,850)
  assert.ok(p.tank>=68&&p.cleanLap)
})

test('Bramble Keep • simultaneous roots consume one frost effect per goblin',()=>{
  const s=bulwark.create(327,false)
  const q=416,[x,y]=bulwark.position(q)
  for(const p of s.p)Object.assign(p,{x,y})
  s.mobs.push({q,h:30,m:30,k:0,v:100,slow:1,root:0,hit:0})
  tick(bulwark,s,160,160)
  const e=s.mobs[0]
  assert.equal(e.h,19)
  assert.equal(e.slow,0)
  assert.equal(s.score,10)
  assert.equal(e.q,q)
})

test('Bloom Buddies • flowers can join a single adjacent bouquet, never a diagonal one',()=>{
  const s=bloom.create(327,false)
  for(const i of [0,5,1,2]){
    Object.assign(s.beds[i],{stage:3,wait:.001})
    tick(bloom,s)
  }
  assert.equal(s.n,4)
  assert.equal(s.score,445)
  assert.deepEqual(s.bursts.map(e=>e.bouquet),[false,false,true,false])
})

test('Gold Rush • four-second express bonus stacks with the partner tip',()=>{
  const paid=delay=>{
    const s=gold.create(327,false)
    const o=s.orders[0]
    for(let i=0;i<2;i++){
      const item=s.items.findIndex(b=>b.n===o.want[i])
      Object.assign(s.riders[i],{mode:2,item,len:1})
      tick(gold,s)
      if(!i)tick(gold,s,0,0,delay)
    }
    assert.equal(s.links,1)
    assert.equal(s.n,1)
    return s.score
  }
  assert.equal(paid(478),paid(480)+80)
})

test('Gravity Well • previewed stars match flight and refund one spent retry on double docking',()=>{
  for(const solo of [true,false]){
    const s=cosmos.create(327,solo)
    s.retries=16
    for(const [i,p] of s.p.entries()){
      const plan=cosmos.preview(s,p,i)
      assert.ok(plan.lock&&plan.star)
    }
    tick(cosmos,s,80,80)
    tick(cosmos,s,0,0,430)
    assert.equal(s.stars,2)
    assert.equal(s.retries,17)
    assert.ok(s.transition>0)
  }
})

test('Rain Check • landing on a barge center releases the leap cooldown, edges do not',()=>{
  for(const offset of [0,24]){
    const s=sprint.create(327,false)
    s.phase[5]=s.p[0].x-42*.4+offset
    tick(sprint,s,80)
    tick(sprint,s,0,0,52)
    assert.equal(s.p[0].row,5)
    assert.equal(s.p[0].skip===0,!offset)
  }
})

test('Wrecking Crew • glass protection is assessed separately at each site',()=>{
  const s=wreck.create(327,false)
  s.left=0;s.glass=1
  tick(wreck,s)
  assert.equal(s.score,150)
  tick(wreck,s,0,0,134)
  assert.equal(s.site,2)
  const before=s.clock
  s.left=0
  tick(wreck,s,0,0,80)
  assert.equal(s.score,400)
  assert.ok(Math.abs(s.clock-before-4+1/120)<1e-5)
})
