import test from 'node:test'
import assert from 'node:assert/strict'
import * as sushi from '../games/galley.js'
import * as cave from '../games/hollow.js'
import * as ski from '../games/powder.js'

const idle={x:0,y:0}
const step=(game,s,a=idle,b=idle)=>game.update(s,[a,b],1/120,()=>{})
const walk=(p,x,y,hold=true)=>({
  x:Math.abs(x-p.x)>12?Math.sign(x-p.x):0,
  y:Math.abs(y-p.y)>12?Math.sign(y-p.y):0,a:hold
})

test('A gold order needs both ingredients and only pays its tip once',()=>{
  const s=sushi.create(327,false),o=s.orders[s.start]
  for(const [i,p] of s.cats.entries())Object.assign(p,{x:252+388*s.start,y:316,hand:o.needs[i]})
  const hold={...idle,a:true}
  step(sushi,s,hold)
  assert.equal(s.score,0)
  step(sushi,s,hold,hold)
  assert.equal(s.score,170)
  assert.equal(s.rush,5)
  for(let i=0;i<21;i++)step(sushi,s,hold,hold)
  assert.equal(s.tips,1)
  assert.equal(s.score,170)
})

test('Beacon pairs stun every jelly once per chamber and restore both dashes',()=>{
  const s=cave.create(313,false)
  for(const [i,p] of s.team.entries())Object.assign(p,s.beacons[i],{cool:1})
  step(cave,s)
  assert.equal(s.links,1)
  assert.equal(s.score,90)
  assert.ok(s.team.every(p=>!p.cool))
  assert.ok(s.jellies.every(j=>j.stun>4.9))
  for(let i=0;i<660;i++)step(cave,s)
  assert.equal(s.links,1)
  assert.equal(s.surge,0)
})

test('Missed bonuses leave the original objectives intact',()=>{
  const s=sushi.create(77,false),o=s.orders[s.start]
  for(let i=0;i<1500;i++)step(sushi,s)
  assert.equal(o.gold,0)
  assert.ok(o.life>0)
  const h=cave.create(84,false)
  Object.assign(h.team[0],h.beacons[0])
  step(cave,h)
  for(let i=0;i<610;i++)step(cave,h)
  assert.equal(h.lit,-1,'staying on a beacon cannot renew the timer')
  Object.assign(h.team[0],h.beacons[1])
  step(cave,h)
  assert.equal(h.links,0)
  assert.equal(h.lit,1)
})

test('A single rider earns ring points without the paired distance boost',()=>{
  const s=ski.create(101,false),m=ski.row(s.seed,3)
  s.row=4;s.d=3+ski.ringOffset-.001
  Object.assign(s.p[0],{x:ski.ringX(m,0),h:120,ramp:3})
  Object.assign(s.p[1],{x:ski.ringX(m,1),h:62,ramp:0})
  for(let i=0;i<3;i++)step(ski,s)
  assert.equal(s.rings,1)
  assert.equal(s.score,35)
  assert.ok(s.gap<84)
})

for(const solo of [true,false]){
  const mode=solo?'solo':'co-op'
  test('Serve a full lunch rush from the bins • '+mode,()=>{
    const s=sushi.create(327,solo)
    for(let i=0;i<9100&&!s.end;i++){
      const moves=s.cats.map((p,j)=>{
        const choices=s.orders.flatMap((o,k)=>o.wait?[]:o.needs.map((food,n)=>({food,k,n,o})))
          .filter(({food,n,o})=>!(o.mask&(1<<n))&&(j?food===0:food!==0))
          .sort((a,b)=>b.o.gold-a.o.gold||a.o.life-b.o.life)
        if(!choices.length)return idle
        const {food,k}=choices.find(c=>c.food===p.hand)||choices[0]
        const x=p.hand===food?252+k*388:166+food*316,y=p.hand===food?311:502
        return walk(p,x,y,Math.abs(x-p.x)<65)
      })
      step(sushi,s,...moves)
    }
    assert.ok(s.end?.win)
    assert.ok(s.tips>=2)
  })
  test('Clear all three chambers and connect beacons on the way • '+mode,()=>{
    const s=cave.create(327,solo)
    for(let i=0;i<120*105&&!s.end;i++){
      const o=s.ore.find(o=>o.p<1)
      const target=s.lit===2?o:s.beacons[s.lit===0?1:0]
      const moves=s.team.map(p=>target?walk(p,target.x,target.y,s.lit===2):idle)
      step(cave,s,...moves)
    }
    assert.ok(s.end?.win)
    assert.equal(s.total,18)
    assert.equal(s.links,3)
  })
  test('Carve through every ring and finish the run • '+mode,()=>{
    for(const seed of [34,327,922]){
      const s=ski.create(seed,solo)
      for(let i=0;i<120*90&&!s.end;i++){
        const m=ski.row(seed,s.row),d=s.row-s.d
        const moves=s.p.map((p,j)=>{
          const target=p.ramp&&d>1-ski.ringOffset?ski.ringX(ski.row(seed,p.ramp),j):j?m.right:m.left
          const dx=target-p.x-p.v*(p.h?.17:.09)
          return {x:Math.abs(dx)>.02?Math.sign(dx):0,ap:m.kind===2&&d<.16&&d>.12,b:true}
        })
        step(ski,s,...moves)
      }
      assert.ok(s.end?.win)
      assert.equal(s.rings,14)
      assert.equal(s.spins,14)
    }
  })
}
