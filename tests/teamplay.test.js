import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as drift from '../games/drift.js'
import * as frost from '../games/frost.js'
import * as volley from '../games/volley.js'

function tick(game,s,a=0,b=0,n=1){
  for(let j=0;j<n;j++)game.update(s,[unpack(a),unpack(b)],1/120,()=>{})
}

for(const solo of [false,true]){
  const mode=solo?'solo':'duo'
  test('Coral Current • '+mode+' two paired gates block just one jelly',()=>{
    const s=drift.create(327,solo)
    for(const g of s.gates)g.y=[342,524]
    tick(drift,s,0,0,445)
    assert.equal(s.pairs,2)
    const jelly=()=>({x:s.p[0].x,y:s.p[0].y,phase:-s.t*2.7})
    s.jellies.push(jelly())
    tick(drift,s)
    assert.equal(s.jellies.length,0)
    assert.equal(s.pairs,0)
    assert.equal(s.penalty,0)
    s.jellies.push(jelly())
    tick(drift,s)
    assert.ok(s.penalty>0)
  })
  test('Thin Ice • '+mode+' a partner can save a marked parent once',()=>{
    const s=frost.create(327,solo)
    s.active=3;s.attack=s.p[0].pos;s.warn=.3
    tick(frost,s,0,solo?0:160)
    assert.ok(s.sun>0&&s.save>0)
    assert.equal(s.attack,-1)
    tick(frost,s,0,160,65)
    assert.equal(s.score,60)
    assert.ok(s.left>59)
  })
  test('Sunset Volley • '+mode+' first serve, set and timed spike',()=>{
    const s=volley.create(327,solo)
    for(let n=0;n<600&&!s.combo;n++)tick(volley,s,32,volley.jumpWindow(s)?80:0)
    assert.equal(s.aces,1)
    assert.equal(s.score,90)
    assert.equal(s.last,1)
    assert.ok(s.ball.vx>1000)
  })
}

test('Thin Ice • paired deliveries recharge both parents',()=>{
  const s=frost.create(327,false)
  for(const p of s.p){p.freeze=8;p.bag.push(s.chicks.pop())}
  tick(frost,s,2,1)
  tick(frost,s,0,0,40)
  assert.equal(s.n,2)
  assert.equal(s.score,385)
  assert.ok(s.p.every(p=>p.freeze===0))
})

test('Sunset Volley • a grounded return after a set is still playable',()=>{
  const s=volley.create(327,false)
  tick(volley,s,32,0,615)
  assert.equal(s.aces,0)
  assert.equal(s.score,20)
  assert.equal(s.side,1)
})
