import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as bounce from '../games/bounce.js'
import * as orchard from '../games/orchard.js'
import * as beat from '../games/beat.js'
import * as fireflies from '../games/fireflies.js'
import * as cosmos from '../games/cosmos.js'
import * as sprint from '../games/sprint.js'

function tick(game,s,a=0,b=0,n=1){
  for(let j=0;j<n;j++)game.update(s,[unpack(a),unpack(b)],1/120,()=>{})
}

test('Bounce Brigade • overlapping smashes save exactly one ball in the gap',()=>{
  for(const solo of [true,false]){
    const s=bounce.create(512,solo)
    tick(bounce,s,0,0,140)
    const [ball]=s.balls
    s.balls=[ball]
    for(let j=0;j<2;j++){
      Object.assign(ball,{x:640,y:526,vy:410,vx:0})
      tick(bounce,s,j?0:80,j?0:80)
      assert.equal(ball.vy<0,!j)
      assert.equal(s.bridge,0)
      assert.equal(s.net,0)
    }
  }
})

test('Pear Pressure • a drop unlocks the shared shelf, holding up cannot repeat',()=>{
  for(const solo of [true,false]){
    const s=orchard.create(512,solo),a=s.hands[0],b=s.hands.at(-1)
    const first=a.n,second=a.next
    tick(orchard,s,4)
    assert.equal(a.n,second)
    assert.equal(s.shelf,first)
    tick(orchard,s,4,4)
    tick(orchard,s,84,4)
    const next=b.n
    tick(orchard,s,4,4,70)
    assert.equal(s.shelf,first)
    tick(orchard,s)
    tick(orchard,s,solo?4:0,4)
    assert.equal(s.shelf,next)
    assert.equal(b.n,first)
    assert.equal(s.drops,1)
  }
})

test('Beat Street • holding a harmony saves just one shared miss in either lane',()=>{
  for(const solo of [true,false])for(const missed of solo?[0]:[0,1]){
    const s=beat.create(512,solo)
    tick(beat,s,0,0,383)
    tick(beat,s,80,80)
    tick(beat,s,16,16,40)
    assert.ok(s.cover)
    tick(beat,s,0,0,23)
    tick(beat,s,missed?160:0,missed?0:160)
    tick(beat,s,0,0,25)
    assert.equal(s.p[missed].tag,'SAVED')
    assert.equal(s.cover,false)
    const hits=s.hit
    tick(beat,s,0,0,38)
    tick(beat,s,missed?80:0,missed?0:80)
    tick(beat,s,0,0,25)
    assert.equal(s.hit,hits+(solo?0:1))
  }
})

test('Firefly Pact • linked pulses draw in a near firefly, leaving distant ones alone',()=>{
  for(const solo of [true,false]){
    const s=fireflies.create(512,solo)
    s.fire=[180,60].map(y0=>({x0:640,y0,phase:0,x:640,y:y0}))
    s.fire[1].x0=1150
    tick(fireflies,s,160,160)
    assert.ok(s.pull)
    tick(fireflies,s,0,0,55)
    assert.ok(s.fire[0].y0>180)
    assert.equal(s.fire[1].y0,60)
    tick(fireflies,s,0,0,150)
    assert.equal(s.pull,0)
  }
})

test('Gravity Well • docked pilot can catch a wide approach once per flight',()=>{
  for(const solo of [true,false]){
    const s=cosmos.create(512,solo),[a,b]=s.p
    b.mode=2
    Object.assign(a,{mode:1,x:1125,y:a.goal+90,vx:300})
    assert.equal(cosmos.preview(s,a,0).lock,false)
    tick(cosmos,s,0,80)
    assert.equal(a.mode,2)
  }
  // The human can also dock first and help their computer partner.
  const solo=cosmos.create(512,true)
  solo.p[0].mode=2
  Object.assign(solo.p[1],{mode:1,x:1125,y:solo.p[1].goal+90,vx:300})
  tick(cosmos,solo,80)
  assert.equal(solo.p[1].mode,2)
  const s=cosmos.create(512,false),[a,b]=s.p
  b.mode=2
  tick(cosmos,s,80)
  tick(cosmos,s,0,80)
  tick(cosmos,s,0,0,121)
  assert.equal(a.beam,0)
  tick(cosmos,s,0,80)
  assert.equal(a.beam,0)
})

test('Rain Check • gold landing leaves a temporary stationary crossing over open water',()=>{
  const s=sprint.create(512,false),[a,b]=s.p
  s.phase[5]=a.x-42*.4
  s.phase[4]=a.x-80+46*.45
  tick(sprint,s,80)
  tick(sprint,s,0,0,52)
  assert.ok(s.pads[0])
  Object.assign(b,{x:a.x,row:4,from:4})
  tick(sprint,s)
  assert.equal(b.row,4)
  assert.equal(b.x,s.pads[0].x)
  tick(sprint,s,0,0,421)
  assert.equal(s.pads[0],null)
})
