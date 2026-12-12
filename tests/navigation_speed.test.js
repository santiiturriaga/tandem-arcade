import test from 'node:test'
import assert from 'node:assert/strict'
import {desks,closets,waypoint} from '../recital/game.js'

test('Open House directions follow both endpoints when players move in place',()=>{
  const visitor={x:-14,z:-4},player={x:10,z:-3}
  const first=waypoint(visitor,player)
  assert.deepEqual(first,{x:7.12,z:-4.03})
  assert.deepEqual(waypoint(visitor,desks[5]),{x:-4.88,z:-4.03})
  assert.deepEqual(waypoint(visitor,player),first)

  Object.assign(visitor,{x:-12,z:5})
  assert.deepEqual(waypoint(visitor,player),{x:-4.88,z:4.03})
  Object.assign(player,{x:-8,z:-6})
  assert.equal(waypoint(visitor,player).x,-9.94)

  // Both guides can request other destinations between visitor steps.
  for(const site of [...desks,...closets])waypoint(visitor,site)
  assert.equal(waypoint(visitor,player).x,-9.94)
  Object.assign(player,{x:-11,z:5})
  assert.equal(waypoint(visitor,player),player)
})
