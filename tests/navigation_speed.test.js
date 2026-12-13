import test from 'node:test'
import assert from 'node:assert/strict'
import {desks,closets,waypoint,walkable,nearby,visible,roomAt,stations} from '../recital/game.js'
import {lifts,suites,upperClosets,level,outside,service,threshold,lockers} from '../recital/hotel.js'

test('The Hotel • directions follow both endpoints when players move in place',()=>{
  const visitor={x:-14,z:-4},player={x:10,z:-3}
  const first=waypoint(visitor,player)
  // The staircase and the extra tables reshape the shortest paths.
  // Check the new approaches and cache identity, including reverse turns.
  assert.deepEqual(first,{x:-5.035,z:-4.48})
  assert.deepEqual(waypoint(visitor,desks[5]),{x:-11.49,z:1.12})
  assert.deepEqual(waypoint(visitor,player),first)

  Object.assign(visitor,{x:-12,z:5})
  assert.deepEqual(waypoint(visitor,player),{x:-4.88,z:4.49})
  Object.assign(player,{x:-8,z:-6})
  assert.equal(waypoint(visitor,player).x,-9.94)

  // Both guides can request other destinations between visitor steps.
  for(const site of [...desks,...closets])waypoint(visitor,site)
  assert.equal(waypoint(visitor,player).x,-9.94)
  Object.assign(player,{x:-11,z:5})
  assert.equal(waypoint(visitor,player),player)
})

test('The Hotel • guides enter each doorway and visibility stops at walls',()=>{
  for(const q of suites){
    const {x,z,side}=q
    const hall={x,z:40},door={x,z:40-side*1.4}
    assert.equal(roomAt(hall),12)
    assert.equal(roomAt(q),q.room)
    assert.equal(nearby(q),q)
    assert.equal(visible(hall,q),true)
    assert.equal(visible({x:x+5,z:40},q),false)
    assert.equal(visible(q,desks[4]),false)
    assert.equal(visible(desks[4],q),false)
    assert.ok(walkable(x,40-side*2))
    assert.ok(!walkable(x+2,40-side*2))
    const closet=upperClosets[q.suite]
    assert.ok(!walkable(closet.x,closet.z))
    const safe=waypoint(q,closet)
    assert.ok(walkable(safe.x,safe.z))
    assert.equal(nearby(safe),closet)
    assert.ok((waypoint(door,q).z-door.z)*side<0)
    assert.ok((waypoint(q,desks[4]).z-z)*side>0)
  }
})

test('The Hotel • the lobby elevator cannot reach the relay through the wall',()=>{
  const s={stage:3,circuit:[12]}
  assert.equal(nearby(stations[12].approach,s),stations[12])
  for(const lift of lifts){
    assert.ok(walkable(lift.approach.x,lift.approach.z))
    assert.equal(nearby(lift.approach,s),lift)
  }
})

test('The Hotel • street, service aisles, roof and hidden door have reachable interaction points',()=>{
  for(const q of [outside,...service,threshold,...lockers]){
    const p=q.approach
    assert.ok(walkable(p.x,p.z))
    assert.equal(roomAt(p),q.room)
    assert.equal(nearby(p),q)
    if(!q.hide)assert.equal(stations[q.index],q)
    for(const lift of lifts)if(level(lift)!==level(q)){
      assert.equal(visible(p,lift.approach),false)
      assert.equal(visible(lift.approach,p),false)
    }
  }
  for(const q of [...service,...lockers]){
    const lift=lifts[level(q)]
    // Take the shortest clear path, including direct approaches from the lift.
    const p={...lift.approach}
    for(let j=0;j<700&&nearby(p)!==q;j++){
      const next=waypoint(p,q),dx=next.x-p.x,dz=next.z-p.z
      const k=.04/Math.max(.04,Math.hypot(dx,dz))
      p.x+=k*dx;p.z+=k*dz
      assert.ok(walkable(p.x,p.z))
    }
    assert.equal(nearby(p),q)
    assert.deepEqual(waypoint(q.approach,desks[4]),waypoint(q.approach,lift))
  }
})

test('The Hotel • the expanded dining room has a clear aisle back to the lobby',()=>{
  const p={x:-24.9,z:5}
  assert.equal(roomAt(p),3)
  assert.ok(walkable(p.x,p.z))
  assert.ok(!walkable(p.x,0))
  assert.ok(!walkable(-23.46,2.7))
  assert.ok(!walkable(-23.46,7.3))
  for(let i=0;i<800&&roomAt(p)!==4;i++){
    const next=waypoint(p,desks[4]),dx=next.x-p.x,dz=next.z-p.z
    const k=.04/Math.max(.04,Math.hypot(dx,dz))
    p.x+=k*dx;p.z+=k*dz
    assert.ok(walkable(p.x,p.z))
  }
  assert.equal(roomAt(p),4)
})
