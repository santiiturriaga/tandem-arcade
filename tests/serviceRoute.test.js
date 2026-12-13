import test from 'node:test'
import assert from 'node:assert/strict'
import {extraFloor,lifts,service} from '../recital/hotel.js'
import {serviceRoute} from '../recital/serviceRoute.js'

function follow(p,target){
  const goal=target.approach||target
  for(let tick=0;tick<1000;tick++){
    const next=serviceRoute(p,target)
    const dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz)
    if(d<=.1){
      assert.deepEqual(next,goal)
      return
    }
    const step=Math.min(1,.04/d)
    p.x+=dx*step
    assert.ok(extraFloor(p.x,p.z),'blocked on horizontal movement')
    p.z+=dz*step
    assert.ok(extraFloor(p.x,p.z),'blocked on vertical movement')
  }
  assert.fail('route did not converge')
}

test('Basement guidance clears the breaker and both sides of the stanchion',()=>{
  follow({x:7,z:74.85},lifts[2])
  follow({x:4.65,z:85},service[0])
  follow({x:4.65,z:85},service[1])
})

test('Rooftop guidance clears the chimney on the way to the lift',()=>{
  follow({x:6,z:128},lifts[3])
})

test('The visitor follows a player who moves behind the opposite breaker',()=>{
  const visitor={x:-9,z:80},player={x:-7,z:74.85}
  const first=serviceRoute(visitor,player)
  player.x=7
  assert.notDeepEqual(serviceRoute(visitor,player),first)
  follow(visitor,player)
})
