import test from 'node:test'
import assert from 'node:assert/strict'
import {landingRoute,landingWalkable,cartTrigger,landingSpawn,centerZ,stair,galleryPlan} from '../recital/liftLayout.js'

const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)

// Trace the actual compass legs, checking the intervening space as well as
// the waypoint. A direct diagonal across a blind corner must never pass.
function trace(start,target,cart){
  const legs=[start]
  let length=0
  for(let n=0;n<20;n++){
    const a=legs.at(-1),b=landingRoute(a,target,cart),d=distance(a,b)
    assert.ok(d>.01,'stalled at '+JSON.stringify(a))
    const steps=Math.ceil(d/.05)
    for(let i=1;i<=steps;i++){
      const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
      assert.ok(landingWalkable(x,z,cart),'wall at '+x+', '+z)
    }
    legs.push(b)
    length+=d
    if(distance(b,target)<.01)return {legs,length}
  }
  assert.fail('compass loop')
}

test('The Hotel | the cart tips at close range and forces the full east detour',()=>{
  const start=landingSpawn(5),goal=stair(5,1)
  assert.ok(landingWalkable(0,176.9))
  assert.ok(start.z-160>=15)
  for(const p of [start,{x:0,z:162},{x:22.4,z:161.25},{x:0,z:201.5}])assert.equal(cartTrigger(p),false)
  const near={x:.31,z:161.79}
  assert.ok(cartTrigger(near))
  assert.ok(landingWalkable(near.x,near.z,0))
  assert.ok(trace(start,goal,-1).length<27)
  const {legs,length}=trace(near,goal,1)
  assert.ok(legs[1].z>168)
  assert.ok(legs.some(p=>p.x>21&&p.z>173))
  assert.ok(legs.some(p=>p.x>21&&p.z<159))
  assert.ok(length>58)
  for(let x=-1.68;x<1.69;x+=.09)assert.equal(landingWalkable(x,160,1),false)
})

test('The Hotel | both gallery wings lead back to either flight on each floor',()=>{
  for(let f=2;f<=6;f++){
    const p=galleryPlan(f===5),base=centerZ(f)
    for(const [x,z] of [[p.west+1,-2.5],[p.east-1,-2.5],[p.left+.65,p.z],[p.inner+1,p.turn+.71]]){
      for(const dir of [-1,1])trace({x,z:base+z},stair(f,dir),1)
    }
    assert.ok(landingWalkable(p.east-.5,base+p.end-.5))
    assert.equal(landingWalkable(p.east+.1,base+p.end-.5),false)
    assert.equal(landingWalkable(p.right+1,base+p.z),false)
    assert.equal(landingWalkable(0,base+p.rear),false)
  }
})
