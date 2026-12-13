import test from 'node:test'
import assert from 'node:assert/strict'
import {create,folder} from '../recital/game.js'
import {lifts,suites,level,service} from '../recital/hotel.js'
import {outcome} from '../recital/files.js'
import {keys} from './hotelKeys.js'

for(const mode of ['solo','local','online'])for(const seed of [7,9,14,1,2,4]){
  const file=folder(create(seed,true))
  for(const trust of [0,1]){
    const verdict=(seed+trust)%2
    test(['The Hotel',mode,file.title,trust?'switchboard':'piano',verdict?'private':'broadcast'].join(' • '),t=>{
      const s=keys(t,seed,mode).finish(trust,verdict)
      assert.equal(outcome(s).text,verdict?file.private:file.broadcast)
    })
  }
}

test('The Hotel • the elevator is locked before the interviews',t=>{
  const {s,entrance,walk,tap}=keys(t,14,'solo')
  entrance()
  walk(lifts[0]);tap()
  assert.equal(level(s.p[0]),0)
  assert.ok(s.p[0].hint)
})

test('The Hotel • a solo detective must see the wiring chart before operating the breakers',t=>{
  const {s,entrance,interviews,vote,ride,walk,tap,wait,notes}=keys(t,14,'solo')
  entrance();interviews();vote(1)
  ride(0,2)
  walk(service[1]);tap();wait(40)
  assert.equal(s.panels[0]?.view,'breaker')
  tap()
  assert.equal(s.power,0)
  assert.ok(s.breakers.every(value=>!value))
  assert.ok(s.p[0].hintTime>0)
  tap(0,notes[0])
  assert.equal(s.panels[0],null)
  walk(service[0]);tap()
  assert.equal(s.schematic,true)
})

test('The Hotel • the lamp cannot read the chart and the camera cannot switch breakers',t=>{
  const {s,entrance,interviews,vote,ride,walk,step,use}=keys(t,14,'local')
  entrance();interviews();vote(0)
  ride(0,2)
  walk(service[0],service[1])
  step(...use)
  assert.deepEqual(s.panels,[null,null])
  assert.equal(s.schematic,false)
  assert.equal(s.power,0)
  assert.ok(s.p.every(p=>p.hintTime>0))
})

test('The Hotel • shared keyboard surveys need sustained light and credit a repair only once',t=>{
  const {s,entrance,interviews,basement,selectSign,walk,tap,step,wait,until,right,notes,use}=keys(t,14,'local')
  entrance();interviews();basement(0)
  const n=s.check[0],sign=s.signs[n]
  walk(suites[n],suites[n])
  tap(1);wait(32)
  selectSign(1,n)
  const score=s.score
  tap(1)
  assert.equal(s.panels[1].identified,false)
  assert.equal(s.miss,0)
  assert.equal(s.observed[n],null)
  assert.equal(s.score,score)
  tap(1,notes[1])
  assert.equal(s.panels[1],null)
  tap();wait(32)
  const before=s.p[1].yaw
  tap(1,right[1])
  assert.notEqual(s.p[1].yaw,before)
  tap(1);wait(32)
  const v=s.panels[1]
  selectSign(1,n)
  wait(12,use[0]);step(...use)
  assert.equal(v.identified,false)
  assert.equal(s.miss,0)
  wait(60,use[0]);step(use[0],right[1]);step(use[0])
  assert.notEqual(v.options[v.pick],sign)
  step(...use)
  assert.ok(v.error>0)
  assert.equal(s.miss,1)
  assert.equal(s.observed[n],null)
  step()
  selectSign(1,n)
  wait(60,use[0]);step(...use)
  assert.ok(v.identified)
  wait(80,use[0])
  const partial=v.repair
  assert.ok(partial>0&&partial<1)
  wait(32,undefined,use[1])
  assert.ok(v.repair<partial)
  assert.equal(s.signs[n],sign)
  until(()=>s.panels.every(v=>!v),()=>step(use[0]),3)
  step()
  assert.deepEqual(s.fixed,[n])
  assert.equal(s.observed[n],sign)
  assert.equal(s.signs[n],0)
  assert.equal(s.score,score+280)
  tap(1)
  assert.equal(s.panels[1],null)
  assert.ok(s.p[1].hint)
  assert.equal(s.score,score+280)
})

test('The Hotel • arrival plays through unaided and cannot skip the hotel entrance',t=>{
  const {s,wait,tap,until}=keys(t,7,'solo')
  tap()
  wait(16.4*120-3) // Two ticks went to the early tap. Stop one tick short.
  assert.equal(s.view,'intro')
  until(()=>s.view==='walk',undefined,.05)
  assert.equal(level(s.p[0]),-1)
  assert.equal(s.stage,-1)
})

test('The Hotel • repeated scares leave the score, investigation and controls intact',t=>{
  const {s,entrance,interviews,basement,until,rounds}=keys(t,7,'solo')
  entrance();interviews();basement(0)
  const score=s.score,scares=new Set()
  for(let i=0;i<5;i++){
    until(()=>s.scare>0,undefined,100)
    scares.add(s.scareKind)
    until(()=>!s.scare)
    assert.equal(s.end,null)
    assert.equal(s.score,score)
    assert.equal(s.stage,6)
    assert.equal(s.trust,0)
  }
  assert.equal(scares.size,5)
  rounds()
  assert.equal(s.stage,2)
})
