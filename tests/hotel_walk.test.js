import test from 'node:test'
import assert from 'node:assert/strict'
import {arrive,stops,doorAt,stroll,openDoor} from '../recital/walkthrough/stops.js'
import {floorAt} from '../recital/routes.js'
import {centerZ} from '../recital/liftLayout.js'

const visit=id=>arrive(stops.find(stop=>stop.id===id))
test('The Hotel tour has fourteen safe starts and movement cannot advance the investigation',()=>{
  assert.equal(new Set(stops.map(q=>q.id)).size,14)
  for(const stop of stops){
    const s=arrive(stop)
    assert.equal(s.p.length,1)
    assert.equal(s.tour,true)
    for(let n=0;n<2400;n++){
      s.p[0].yaw+=.004
      stroll(s,0,-1,1/60)
    }
    assert.equal(s.view,stop.view)
    assert.equal(s.ghost.mode,'away')
    assert.equal(s.soundEvents.length,0)
    assert.equal(s.scare,0)
    assert.equal(s.stage,0)
    assert.equal(s.haunt,null)
    assert.equal(s.signs.some(Boolean),false)
    assert.deepEqual(s.check,[])
    assert.equal(s.lift.phase,'ride')
  }
})
test('The tour opens ordinary doors and keeps the claim ticket hidden',()=>{
  const s=visit('lobby'),p=s.p[0]
  Object.assign(p,{x:4.65,z:5,yaw:Math.PI/2})
  const item=doorAt(s)
  assert.ok(item)
  openDoor(s)
  for(let i=0;i<30;i++)stroll(s,0,0,1/60)
  assert.equal(s.leaves[item.door].open,1)
  Object.assign(p,{x:15.55,z:4.5})
  assert.equal(doorAt(s),null)
  openDoor(s)
  assert.equal(s.drawerOut,false)
})
test('The tour permits real stair crossings but excludes story floors',()=>{
  for(const floor of [3,4,5]){
    const s=visit('stairs'),p=s.p[0]
    Object.assign(p,{x:1,z:centerZ(floor)-10.4})
    for(let i=0;i<45;i++)stroll(s,-1,0,1/60)
    assert.equal(floorAt(p),Math.min(5,floor+1))
    assert.equal(s.soundEvents.length,0)
  }
})
