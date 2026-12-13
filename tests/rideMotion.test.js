import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {rideTimes as at} from '../recital/carRide.js'
import {rideMotion,rideCamera,previewLift} from '../recital/rideMotion.js'
import {arrive,stops} from '../recital/walkthrough/stops.js'

test('Lift doors open before entering, close behind the player and stay closed during the climb',()=>{
  const camera=new PerspectiveCamera()
  let previous=0
  for(let frame=0;frame<=30*60;frame++){
    const t=frame/60,r=rideMotion(t)
    rideCamera(camera,0,t,false,r.shake,0,0)
    if(Math.abs(camera.position.z)<.8)assert.equal(r.opened,1)
    if(t<=at.open||t>=at.shut)assert.equal(r.opened,0)
    if(t<=at.start)assert.equal(r.lift,0)
    assert.ok(r.lift>=previous&&r.lift<=4)
    previous=r.lift
  }
  assert.equal(previous,4)
})

test('The rooftop strike is framed in the window and power fails before the emergency light',()=>{
  const camera=new PerspectiveCamera()
  const {lift,storm,flash,strike,emergency,shake}=rideMotion(at.outage)
  assert.equal(storm,1)
  assert.equal(flash,1)
  assert.equal(strike,1)
  assert.equal(emergency,0)
  assert.ok(at.bolt<at.outage&&at.outage<at.emergency&&at.emergency<at.tool)
  assert.equal(rideMotion(at.tool).emergency,1)
  rideCamera(camera,0,at.outage,false,shake,0,0)
  const rod=new Vector3(-17,17.36-3.43*lift,-9)
  const atGlass=camera.position.clone().lerp(rod,(-1.58-camera.position.x)/(rod.x-camera.position.x))
  assert.ok(atGlass.y>1&&atGlass.y<2.4&&atGlass.z>.62&&atGlass.z<2.45)
  camera.updateMatrixWorld()
  for(const aspect of [16/9,9/16,4/3]){
    camera.aspect=aspect;camera.updateProjectionMatrix()
    const screen=rod.clone().project(camera)
    assert.ok(Math.abs(screen.x)<.2&&Math.abs(screen.y)<.28)
  }
  for(const t of [at.distant,at.bolt+.13,at.outage,at.outage+.06]){
    const reduced=rideMotion(t,true)
    assert.equal(reduced.strike,0)
    assert.equal(reduced.shake,0)
  }
})

test('Preview never enters the live repair or story even if left at the blackout',()=>{
  const s=arrive(stops.find(q=>q.id==='lift'))
  previewLift(s,at.storm)
  assert.ok(s.storm&&s.power&&!s.dark)
  previewLift(s,at.outage-at.storm)
  assert.ok(s.dark&&!s.power)
  previewLift(s,600)
  assert.equal(s.lift.phase,'ride')
  assert.equal(s.view,'lift')
  assert.equal(s.stage,0)
  assert.equal(s.scare,0)
  assert.deepEqual(s.soundEvents,[])
})
