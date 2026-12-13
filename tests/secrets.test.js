import test from 'node:test'
import assert from 'node:assert/strict'
import {secrets,nearestSecret} from '../recital/secrets.js'
import {create,nearby,walkable,waypoint} from '../recital/game.js'
import {level,lifts} from '../recital/hotel.js'

for(const [i,q] of secrets.entries()){
  test('The Hotel • '+q.name+' can be reached from the lift without crossing furniture',()=>{
    const s=create(1938,true),p=s.p[0]
    Object.assign(p,lifts[q.level].approach)
    const goal=q.approach
    assert.equal(level(goal),q.level)
    assert.ok(walkable(goal.x,goal.z))
    for(let n=0;n<1000;n++){
      if(Math.hypot(p.x-goal.x,p.z-goal.z)<.01)break
      const a=waypoint(p,goal),dx=a.x-p.x,dz=a.z-p.z
      const step=.07/Math.max(.07,Math.hypot(dx,dz))
      p.x+=dx*step;p.z+=dz*step
      assert.ok(walkable(p.x,p.z),JSON.stringify(p))
    }
    assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z)<.01)
    assert.equal(nearby(p,s),null)
    p.yaw=Math.atan2(q.x-p.x,p.z-q.z)
    s.secrets=secrets.map(()=>0)
    for(const tool of [0,1]){
      p.tool=tool
      assert.equal(nearestSecret(s,p),i)
      assert.equal(nearestSecret(s,{...p,yaw:p.yaw+Math.PI}),-1)
      assert.equal(nearestSecret(s,{...p,hidden:true}),-1)
    }
    for(const value of [.01,.5,1]){
      s.secrets[i]=value
      assert.equal(nearestSecret(s,p),-1)
    }
  })
}

test('The Hotel • the hall directory cannot open from inside either adjacent suite',()=>{
  const s=create(1925,false)
  for(const x of [5.4,6.6]){
    const p={x,z:37.35,yaw:Math.PI}
    assert.ok(walkable(p.x,p.z))
    assert.equal(nearestSecret(s,p),-1)
  }
})
