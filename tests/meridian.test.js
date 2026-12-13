import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update,move,nearby,currentTask,targetList,stations,walkable,waypoint} from '../recital/game.js'
import {centerZ,flight,landingHeight} from '../recital/liftLayout.js'
import {floorAt} from '../recital/routes.js'
import {level} from '../recital/hotel.js'
import {hauntSpots} from '../recital/hauntSpots.js'
import {arrivalDuration} from '../recital/streetLayout.js'
import {unpack} from '../lib/input.js'

function arrive(s,i,k){
  const q=stations[k],to=q.approach||q
  Object.assign(s.p[i],to,{arrival:0,moving:false})
  assert.ok(walkable(to.x,to.z,s))
  assert.equal(nearby(s.p[i],s),q)
}
function run(s,frames,action=-1){
  for(let n=0;n<frames;n++)update(s,s.p.map((p,i)=>unpack(i===action?n?16:80:0)),1/120)
}
function scenario(n=2){
  const s=create(721,false,n)
  run(s,Math.ceil(arrivalDuration*120)+120)
  return s
}

test('The Hotel • arrival leaves hands free and no early hiding or danger',()=>{
  const s=scenario()
  assert.equal(s.stage,0)
  assert.equal(s.entered,true)
  assert.equal(s.storm,false)
  assert.equal(s.p[0].slot,0)
  Object.assign(s.p[0],{x:3.6,z:7.4})
  assert.notEqual(nearby(s.p[0],s)?.hide,true)
  run(s,600)
  assert.ok(s.p.every(p=>!p.inventory))
  assert.ok(s.soundEvents.some(e=>e.kind==='fuse'))
  assert.equal(s.scareNo,0)
  assert.equal(s.ghost.mode,'away')
})

test('The Hotel • floor five compass leads back around a blocked cart and the stair jam cannot be skipped',()=>{
  const s=scenario()
  Object.assign(s,{stage:11,checked:true,storm:true,dark:true,power:0,cart:1})
  Object.assign(s.p[0],{x:0,z:162})
  assert.match(currentTask(s,0),/east gallery/i)
  assert.equal(targetList(s,0)[0],41)
  assert.ok(waypoint(s.p[0],stations[41],s).z>s.p[0].z)
  assert.equal(walkable(0,160,s),false)
  arrive(s,0,40);run(s,1,0)
  assert.equal(level(s.p[0]),4)
  arrive(s,1,43);run(s,1,1)
  assert.equal(s.stage,12)
  run(s,1,0)
  assert.equal(level(s.p[0]),8)
})

test('The Hotel • a late partner stranded on six can follow restored power back to four',()=>{
  const s=scenario(3)
  Object.assign(s,{stage:14,checked:true,kit:true,storm:true,dark:true,power:1,cart:20})
  for(const [site,dest] of [[42,4],[40,8],[49,1]]){
    arrive(s,2,site)
    assert.equal(targetList(s,2)[0],site)
    run(s,1,2)
    assert.equal(level(s.p[2]),dest)
  }
})

test('The Hotel • lingering attention dislodges books once, with no hand or shutter action',()=>{
  const s=scenario()
  Object.assign(s,{stage:1,checked:true,kit:true,storm:true,dark:true})
  const p=s.p[1],q=hauntSpots[2]
  Object.assign(p,{x:q.x+2.1,z:q.z,yaw:-Math.PI/2})
  run(s,1,1)
  assert.ok(!p.focus&&!p.flash)
  run(s,400)
  assert.equal(s.haunt.index,2)
  assert.ok(s.soundEvents.some(e=>e.kind==='books'))
  run(s,820)
  assert.equal(s.seenHaunts.filter(i=>i===2).length,1)
})

test('The Hotel • sustained light repels a visitor, contact triggers a shared immediate reaction',()=>{
  const s=scenario()
  Object.assign(s,{stage:6,checked:true,kit:true,dark:true,storm:true})
  const p=s.p[0],g=s.ghost
  Object.assign(p,{x:4,z:40,slot:1,lamp:true,yaw:-Math.PI/2})
  Object.assign(g,{x:0,z:40,mode:'search',target:0,timer:12,exposure:0})
  run(s,120)
  assert.equal(g.mode,'pass')
  run(s,150)
  assert.equal(g.mode,'away')
  p.lamp=false
  Object.assign(g,{x:p.x-.8,z:p.z,mode:'search',target:0,timer:12})
  run(s,1)
  assert.equal(s.distress,1)
  assert.ok(s.scare>1.6)
  const {x,z}=p
  run(s,205)
  assert.ok(!s.scare&&s.aftershock>0)
  assert.deepEqual([p.x,p.z],[x,z])
  assert.equal(s.end,null)
})

test('The Hotel • the sealed maze stays quiet and the spirit flash sends a guard away',()=>{
  const s=scenario()
  Object.assign(s,{stage:19,checked:true,kit:true,storm:true,dark:true,shock:0})
  for(const p of s.p)Object.assign(p,{x:0,z:414})
  run(s,3600)
  assert.equal(s.scareNo,0)
  assert.ok(s.soundEvents.some(e=>e.kind==='scratch'||e.kind==='whisper'))
  s.stage=20;s.projector=true;s.crypt.gate=1
  Object.assign(s.p[0],{x:0,z:393,slot:3})
  s.crypt.foes.push({x:0,z:391,kind:0,life:1,hit:0,target:0})
  run(s,1,0)
  assert.equal(s.p[0].pulse,1)
  assert.equal(s.crypt.foes[0].fading,true)
  run(s,100)
  assert.equal(s.crypt.foes.length,0)
})

test('The Hotel • walking up and down each switchback preserves camera height at the half landing',()=>{
  const s=scenario(),p=s.p[0]
  const height=()=>floorAt(p)*2*flight.rise+landingHeight(p.x,p.z)
  for(const dir of [1,-1])for(let floor=dir===1?2:6;floor+dir>=2&&floor+dir<=6;floor+=dir){
    Object.assign(p,{x:dir,z:centerZ(floor)+flight.start+.5,yaw:0})
    const start=height()
    function stride(x,y,done){
      for(let i=0;i<300&&!done();i++){
        const before=height()
        move(p,{x,y},1/120,s)
        const delta=height()-before
        assert.ok(Math.abs(delta)<.05&&delta*dir>=-1e-10,JSON.stringify({floor,dir,delta,x:p.x,z:p.z}))
        assert.ok(walkable(p.x,p.z,s))
      }
      assert.ok(done())
    }
    stride(0,-1,()=>p.z<centerZ(floor)+flight.end-.8)
    assert.equal(floorAt(p),floor)
    stride(-dir,0,()=>p.x*dir<=-1)
    assert.equal(floorAt(p),floor+dir)
    stride(0,1,()=>p.z>centerZ(floor+dir)+flight.start)
    assert.ok(Math.abs(height()-start-dir*2*flight.rise)<1e-8)
  }
})
