import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {create,update,stations,jobs,dist,targetList} from '../recital/game.js'
import {deskCat,arenaCat} from '../recital/nightWatch.js'
import {rideCamera} from '../recital/rideMotion.js'
import {rideTimes} from '../recital/carRide.js'

const press={a:true,ap:true},hold={a:true}
function step(s,...keys){
  update(s,s.p.map((_,i)=>({x:0,y:0,a:false,b:false,...keys[i]})),1/60)
}
function until(s,done,...keys){
  for(let n=0;n<900&&!done();n++)step(s,...keys)
  assert.ok(done(),'condition timed out in '+s.view+' at stage '+s.stage)
}
function hotel(stage,solo=false){
  return Object.assign(create(512,solo),{stage,entered:true,kit:true,power:1,view:'walk',storm:true})
}
function place(p,index){
  const {x,z}=stations[index].approach||stations[index]
  Object.assign(p,{x,z})
}

test('Either investigator can reread the tag and retry a wrong ledger mark',()=>{
  const s=hotel(21)
  assert.deepEqual(jobs(s),[4])
  for(const p of s.p)Object.assign(p,{x:0,z:4})
  step(s,press)
  assert.equal(s.view,'tag')
  const mark=s.cat.mark
  assert.ok(s.cat.awake)
  until(s,()=>s.clock>=1)
  step(s,press)
  assert.equal(s.view,'walk')
  assert.deepEqual(jobs(s),[68])
  step(s,null,press)
  assert.equal(s.view,'tag')
  assert.equal(s.cat.mark,mark)
  until(s,()=>s.clock>=1)
  step(s,null,press)
  place(s.p[1],68)
  step(s,null,press)
  assert.equal(s.view,'ledger')
  until(s,()=>s.clock>=1)
  if(s.book.pick===mark)step(s,{x:1})
  const score=s.score
  step(s,press)
  assert.ok(s.book.wrong&&!s.book.read)
  assert.equal(s.secrets[0],0)
  assert.equal(s.score,score)
  assert.equal(s.stage,21)
  step(s,null,{x:(mark-s.book.pick+3)%3===1?1:-1})
  assert.equal(s.book.pick,mark)
  assert.ok(!s.book.wrong)
  step(s,null,press)
  assert.ok(s.book.read&&s.secrets[0]>0)
  until(s,()=>s.clock>=1)
  step(s,press)
  assert.equal(s.stage,18)
  assert.equal(s.view,'walk')
  assert.ok(s.score>score)
})

test('The sleeping desk cat repels a ghost before contact during the investigation',()=>{
  const s=hotel(3,true)
  Object.assign(s.p[0],{x:0,z:4})
  Object.assign(s.ghost,{x:0,z:4.5,mode:'search',timer:10})
  const before=dist(s.ghost,deskCat)
  step(s)
  assert.ok(s.cat.hiss>0)
  assert.equal(s.ghost.mode,'pass')
  assert.equal(s.danger,0)
  until(s,()=>s.ghost.mode==='away')
  assert.ok(dist(s.ghost,deskCat)>before)
  assert.equal(s.scareNo,0)
})

function arena(solo=false){
  const s=hotel(20,solo)
  s.cat.awake=true
  Object.assign(s.crypt,{gate:1,seals:[1,1,1],wave:Infinity})
  for(const p of s.p)place(p,69)
  return s
}
test('Sharing the EMP lever does not multiply charging speed',()=>{
  const one=arena(),both=arena()
  step(one,hold)
  step(both,hold,hold)
  assert.ok(one.crypt.charge>0)
  assert.equal(both.crypt.charge,one.crypt.charge)
})

test('The operator needs a partner to patch and the next field preserves their progress',()=>{
  const s=arena(),v=s.crypt
  until(s,()=>v.emp>0,null,hold)
  assert.equal(v.operator,1)
  place(s.p[1],67)
  step(s,null,hold)
  assert.equal(v.closed,0)
  place(s.p[0],67)
  until(s,()=>v.closed>.2,hold,hold)
  assert.equal(v.patchedBy,0)
  const partial=v.closed
  until(s,()=>!v.emp)
  assert.equal(v.closed,partial)
  step(s,hold)
  assert.equal(v.closed,partial)
  place(s.p[0],69)
  until(s,()=>v.emp>0,hold)
  assert.equal(v.closed,partial)
  assert.equal(v.operator,0)
  until(s,()=>v.closed===1,null,hold)
  until(s,()=>s.view==='result')
})

test('A solo investigator can both charge and patch',()=>{
  const s=arena(true)
  until(s,()=>s.crypt.emp>0,hold)
  place(s.p[0],67)
  until(s,()=>s.crypt.closed===1,hold)
  assert.equal(s.crypt.patchedBy,0)
})

test('The arena cat drives off guards before they can interrupt a player',()=>{
  const s=arena(true)
  Object.assign(s.p[0],arenaCat)
  s.crypt.foes=[0,1,2].map(kind=>({...arenaCat,kind,life:1,target:0,hit:0,phase:0}))
  step(s)
  assert.ok(s.cat.hiss>0)
  assert.equal(s.p[0].stagger,0)
  until(s,()=>!s.crypt.foes.length)
})

test('Boarding turns the camera around at head height with a level horizon',()=>{
  const camera=new PerspectiveCamera(),forward=new Vector3(),right=new Vector3()
  let sideways=false
  for(let i=0;i<=180;i++){
    const t=rideTimes.enter+(rideTimes.start-rideTimes.enter)*i/180
    rideCamera(camera,0,t,false,0,0,0)
    camera.getWorldDirection(forward)
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    assert.ok(Math.abs(right.y)<.01&&Math.abs(forward.y)<.08)
    assert.ok(camera.position.y>1.45&&camera.position.y<1.8)
    if(i===0)assert.ok(forward.z>.9)
    if(Math.abs(forward.x)>.9)sideways=true
  }
  assert.ok(sideways&&forward.z<-.9)
})

test('A lobby wardrobe cannot trigger the front desk scene',()=>{
  const s=hotel(21,true)
  Object.assign(s.p[0],{x:3.9,z:7.1})
  step(s,press)
  assert.equal(s.view,'walk')
  assert.equal(s.cat.awake,false)
})
test('The EMP does not send its operator to the partner’s station',()=>{
  const s=arena()
  until(s,()=>s.crypt.emp>0,null,hold)
  assert.deepEqual(targetList(s,0),[67])
  assert.deepEqual(targetList(s,1),[])
})
test('A shared kitchen door interaction takes priority over a scheduled ambient scare',()=>{
  const s=hotel(17)
  s.shock=0
  s.falseAlarm=true
  for(const p of s.p)place(p,44)
  step(s,null,press)
  assert.equal(s.scare,0)
  assert.ok(s.p[1].z>480)
  step(s,press)
  assert.ok(s.p[0].z>480)
})
test('The archive ward remains nonlethal and leaves the next passage quiet',()=>{
  const s=hotel(18,true)
  s.cat.awake=true
  Object.assign(s.p[0],{x:0,z:361})
  until(s,()=>s.cat.hiss>0)
  assert.ok(s.ghost.mode==='pass')
  until(s,()=>s.cat.gone)
  assert.equal(s.ghost.mode,'away')
  assert.equal(s.scare,0)
  assert.equal(s.stage,18)
})
