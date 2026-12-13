import test from 'node:test'
import assert from 'node:assert/strict'
import {frameBudget} from '../lib/frameBudget.js'

const cycle=(budget,hz,count=48)=>{for(let i=0;i<count;i++)budget.sample(1/hz)}
test('healthy displays retain the full image, including high refresh',()=>{
  for(const hz of [60,90,120,144,165,240]){
    const b=frameBudget()
    cycle(b,hz,240)
    assert.equal(b.scale,1)
    assert.ok(Math.abs(b.target-1/hz)<.00001)
    b.sample(.08);cycle(b,hz,143)
    assert.equal(b.scale,1)
  }
})
test('sustained missed frames reduce cost, then stable frames restore detail',()=>{
  const b=frameBudget()
  cycle(b,120,96)
  for(let i=0;i<96;i++)b.sample(i%3?1/120:1/60)
  assert.equal(b.scale,.84)
  cycle(b,24,600)
  assert.equal(b.scale,.65)
  cycle(b,60,1800)
  assert.equal(b.scale,1)
  b.reset()
  assert.equal(b.target,1/60)
})
test('moving a window from 144 to 60 Hz does not reduce clarity',()=>{
  const b=frameBudget()
  cycle(b,144,96)
  cycle(b,60,240)
  assert.equal(b.scale,1)
  assert.equal(b.target,1/60)
})
