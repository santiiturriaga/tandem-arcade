import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as star from '../games/starhold.js'
import * as dive from '../games/undertow.js'

const step=(game,s,keys=[])=>game.update(s,(s.divers||s.pilots).map((_,i)=>unpack(keys[i])),1/120,()=>{})
const steer=(p,x,y)=>(p.x<x-15?2:p.x>x+15?1:0)|(p.y<y-15?8:p.y>y+15?4:0)

test('Squads from three to eight have distinct spawns, colors and independent controls',()=>{
  for(const game of [dive,star]){
    for(const solo of [false,true])assert.deepEqual(game.create(21,solo),game.create(21,solo,2))
    assert.equal(new Set(game.suitColors||game.colors).size,8)
    for(let n=3;n<=8;n++){
      const s=game.create(21,false,n),players=s.divers||s.pilots
      assert.equal(players.length,n)
      assert.equal(new Set(players.map(p=>[p.x,p.y].join())).size,n)
      step(game,s,players.map((_,i)=>i%2?1:2))
      players.forEach((p,i)=>assert.equal(Math.sign(p.vx),i%2?-1:1))
    }
  }
})

test('Starhold links P8 to the opposite pilot, repairs and launches one shared shockwave',()=>{
  const s=star.create(51,false,8)
  s.spawn=20
  s.hull=8
  s.cells.push([640,360,0])
  step(star,s,{7:160})
  assert.deepEqual(s.pair,[7,3])
  assert.equal(s.hull,9)
  assert.equal(s.pilots[0].cool,0)
  assert.ok(s.pilots[7].cool>0)
  for(let j=0;j<340;j++)step(star,s)
  assert.equal(s.novas,1)
  assert.equal(s.link,0)
})

test('Starhold rotating eight-player formation can win all six scaled waves',()=>{
  const s=star.create(31,false,8)
  let boss=0
  for(let j=0;j<16000&&!s.end;j++){
    const keys=s.pilots.map((p,i)=>{
      const a=i*Math.PI/4+j/120*.84+Math.PI
      const link=!s.link&&!p.cool&&j%75===0&&s.enemies.length>=4
      return 16|steer(p,640+185*Math.cos(a),360+168*Math.sin(a))|(link?160:0)
    })
    step(star,s,keys)
    if(!boss)boss=s.enemies.find(e=>e.k===3)?.maxHp
  }
  assert.ok(boss>200)
  assert.ok(s.kills>350)
  assert.equal(s.end?.win,true)
})

test('Undertow keeps simultaneous nets independent and lets P8 revive P7',()=>{
  const s=dive.create(21,false,8)
  const a=s.divers[6],b=s.divers[7]
  Object.assign(s.sharks[0],{x:(a.x+b.x)/2,y:(a.y+b.y)/2,mode:'strike'})
  step(dive,s,[80,80,80,80,80,80,80,80])
  assert.equal(s.net,4)
  assert.equal(s.sharks[0].net,4)
  assert.equal(s.sharks[0].mode,'stun')
  Object.assign(a,{x:b.x,y:b.y,down:5})
  step(dive,s)
  assert.equal(s.saves,1)
  assert.ok(a.safe && b.safe && !a.down)
  for(let j=0;j<400;j++)step(dive,s)
  assert.equal(s.lures.length,0)
})

test('Undertow can recover all three dives with odd and even crews, under shark pressure',()=>{
  for(const size of [3,8]){
    const s=dive.create(327,false,size),initial=s.sharks.length
    for(let j=0;j<12000&&!s.end;j++){
      const loot=s.loot.slice()
      const keys=s.divers.map((p,i)=>{
        if(p.down)return 0
        loot.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))
        const target=p.bag?{x:640,y:142}:loot.shift()
        if(!target)return 0
        const danger=s.sharks.some(h=>h.mode==='lock'&&Math.hypot(p.x-h.tx,p.y-h.ty)<100)
        return steer(p,target.x,target.y)|(danger?160:0)|(j%920===i*5?80:0)
      })
      step(dive,s,keys)
    }
    assert.equal(s.end?.win,true)
    assert.equal(s.n,size*6)
    assert.equal(s.sharks.length,initial+1)
    assert.ok(s.pairs>0)
    assert.equal(s.loot.length,0)
  }
})
