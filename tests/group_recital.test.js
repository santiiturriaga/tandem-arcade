import test from 'node:test'
import assert from 'node:assert/strict'
import {suites,upperClosets} from '../recital/hotel.js'
import {keys} from './hotelKeys.js'

for(const size of [3,4,5,6,7,8])for(const trust of [0,1]){
  const route=trust?'switchboard':'piano'
  test('The Hotel • '+size+' operators complete the '+route+' route together',async t=>{
    function play(context){
      const controls=keys(context,7,'online',size)
      assert.equal(controls.s.p.length,size)
      return controls.finish(trust,1-trust)
    }
    const s=play(t)
    if(size===3||size===8)await t.test('identical replay',child=>assert.deepEqual(s,play(child)))
  })
}

test('The Hotel • light stays in its room and two pairs can repair separate rooms together',t=>{
  const {s,entrance,interviews,basement,walk,step,wait,until,use,selectSign}=keys(t,7,'online',4)
  entrance();interviews();basement(1)
  const [a,b]=s.check,score=s.score
  walk(suites[a],suites[b],suites[b],suites[a])
  step(use[0],use[1]);wait(32)
  selectSign(1,b)
  wait(90,use[0]);step(use[0],use[1])
  assert.equal(s.panels[1].identified,false)
  assert.equal(s.miss,0)
  assert.equal(s.observed[b],null)
  step(undefined,undefined,use[2],use[3]);wait(32)
  selectSign(3,a)
  wait(90,use[0],undefined,use[2]);step(...use)
  assert.ok(s.panels[1].identified&&s.panels[3].identified)
  until(()=>s.fixed.length===2,()=>step(use[0],undefined,use[2]),3)
  assert.deepEqual(s.fixed.toSorted(),[a,b].toSorted())
  assert.ok(s.panels.every(v=>!v))
  assert.equal(s.score,score+560)
})

for(const size of [2,3,4,5,6,7,8]){
  test('The Hotel • '+size+' players share a wardrobe and the last one can draw the visitor away',t=>{
    const {s,all,entrance,interviews,basement,walk,step,tap,until,use}=keys(t,9,size===2?'local':'online',size)
    entrance();interviews();basement(1)
    walk(...all(upperClosets[2]))
    until(()=>s.ghost.mode==='search')
    const scares=s.scareNo
    step(...use);step()
    assert.ok(s.p.every(p=>p.hidden))
    until(()=>s.ghost.mode==='pass')
    until(()=>s.ghost.mode==='away')
    assert.equal(s.scareNo,scares)
    tap(size-1)
    assert.ok(s.p.slice(0,-1).every(p=>p.hidden))
    assert.ok(!s.p.at(-1).hidden)
    until(()=>s.ghost.mode==='search')
    assert.equal(s.ghost.target,size-1)
    assert.equal(s.end,null)
  })
}
