import test from 'node:test'
import assert from 'node:assert/strict'
import {create,desks,closets,folder,roomAt} from '../recital/game.js'
import {lifts,suites,timeName,upper} from '../recital/hotel.js'
import {keys} from './hotelKeys.js'

function play(t,seed,mode){
  const controls=keys(t,seed,mode)
  const {s,wait,walk,tap,step,until,use}=controls
  assert.equal(timeName(s),'8:17 PM')
  wait(65);tap()
  walk(desks[4]);tap()
  assert.equal(s.stage,1)
  const [a,b,power,copy]=s.route.map(i=>desks[i])
  function record(one=use[0],two=use[1]){
    until(()=>s.view==='record',()=>step(one,two))
    wait(60);tap()
    assert.equal(s.view,s.stage===6?'storm':'walk')
  }
  walk(a,s.solo?null:b)
  until(()=>s.view==='record',()=>step(use[0]))
  wait(60);tap()
  assert.ok(s.dark)
  return {...controls,record,b,power,copy}
}

for(const mode of ['solo','local','online'])for(const seed of [7,9,14,1,2,4]){
  test('The Hotel • '+mode+' • '+folder(create(seed,true)).title,t=>{
    const {s,walk,tap,step,wait,record,rounds,use,right,b,power,copy}=play(t,seed,mode)
    if(s.solo)walk(b)
    record(s.solo?use[0]:null)
    assert.equal(s.collected.length,2)
    rounds()
    walk(desks[1],s.solo?null:desks[1]);tap()
    assert.equal(s.view,'piano')
    wait(360);tap()
    assert.equal(s.miss,1)
    for(let pin=0;pin<2;pin++){
      const i=s.solo?0:pin
      let flashes=0
      for(let k=0;k<360;k++){
        const lit=s.blink>0
        step()
        if(!lit&&s.blink>0)flashes++
      }
      assert.ok(flashes>=1&&flashes<=4)
      for(let j=1;j<flashes;j++)tap(i,right[i])
      if(!s.solo){tap(1-i);assert.equal(s.pin,pin)}
      tap(i)
    }
    assert.equal(s.stage,3)
    if(s.solo){walk(power);tap();walk(copy)}
    else if(seed%2)walk(power,copy)
    else walk(copy,power)
    record()
    assert.equal(s.collected.length,3)
    assert.deepEqual(s.check.filter(n=>s.signs[n]!==s.observed[n]),[s.changed])
    rounds()
    walk(desks[4]);tap()
    assert.equal(s.view,'report')
    wait(40)
    function sign(){tap();if(!s.solo)tap(1)}
    if(!s.solo){
      tap(1,right[1]);sign()
      assert.equal(s.question,0)
      assert.match(s.message,/different/)
    }
    function choose(n){
      for(let i=0;i<(s.solo?1:2);i++)
        for(let j=0;j<3&&s.choices[i]!==n;j++)tap(i,right[i])
      sign()
    }
    for(let j=0;j<2;j++){
      const correct=s.questions[j].options.indexOf(folder(s).questions[j][1])
      if(!j){choose((correct+1)%3);assert.equal(s.miss,2);assert.equal(s.question,0)}
      choose(correct)
      assert.equal(s.question,j+1)
      wait(40)
    }
    walk(desks[6],s.solo?null:desks[6]);tap()
    assert.equal(s.view,'result')
    wait(100);tap()
    assert.equal(s.end.win,true)
    assert.match(timeName(s),/^6:\d\d AM$/)
    assert.ok(s.dawn>0)
  })
}

test('The Hotel • a wardrobe protects both players through a search',t=>{
  const {s,walk,step,until,use}=play(t,9,'local')
  walk(...s.p.map(p=>closets[roomAt(p)]))
  step(...use);step()
  assert.ok(s.p.every(p=>p.hidden))
  until(()=>s.ghost.mode==='pass')
  until(()=>s.ghost.mode==='away')
  assert.equal(s.damage,0)
  step(...use)
  assert.ok(s.p.every(p=>!p.hidden))
  assert.equal(s.soundEvents.filter(e=>e.kind==='emerge').length,2)
})

test('The Hotel • four captures end the shift',t=>{
  const {s,until}=play(t,7,'solo')
  until(()=>s.end,undefined,240)
  assert.equal(s.damage,4)
  assert.equal(s.end.win,false)
})

test('The Hotel • elevator locked before the storm and interrupted holds reset',t=>{
  const {s,walk,tap,step,wait,use}=keys(t,14,'solo')
  wait(62);tap()
  walk(lifts[0]);tap()
  assert.ok(!upper(s.p[0]))
  assert.match(s.p[0].hint,/key/)
  walk(desks[4]);tap()
  walk(desks[s.route[0]])
  wait(80,use[0])
  assert.ok(s.p[0].hold>0)
  step()
  assert.equal(s.p[0].hold,0)
  wait(80,use[0])
  assert.equal(s.view,'walk')
  assert.deepEqual(s.collected,[])
})

test('The Hotel • shared keyboard surveys stay independent and credit a room once',t=>{
  const {s,walk,tap,step,wait,until,record,ride,right,notes,use}=play(t,14,'local')
  record(null)
  assert.equal(s.view,'storm')
  tap()
  assert.equal(s.view,'storm')
  until(()=>s.view==='walk')
  ride(true)
  const n=s.check[0]
  walk(suites[n],suites[n])
  tap(1);wait(32)
  const v=s.panels[1]
  assert.equal(v.n,n)
  tap(1,right[1])
  assert.equal(v.pick,1)
  if(v.options[v.pick]===s.signs[n])tap(1,right[1])
  const score=s.score
  tap(1)
  assert.ok(v.error>0)
  assert.equal(s.miss,1)
  assert.equal(s.observed[n],null)
  assert.equal(s.score,score)
  tap(1,notes[1])
  assert.equal(s.panels[1],null)
  tap();wait(32)
  const before=s.p[1].yaw
  tap(1,right[1])
  assert.notEqual(s.p[1].yaw,before)
  tap(1);wait(32)
  for(const [i,panel] of s.panels.entries()){
    const target=panel.options.indexOf(s.signs[n])
    for(let j=0;j<target;j++)tap(i,right[i])
  }
  step(...use);step()
  assert.ok(s.panels.every(v=>!v))
  assert.equal(s.observed[n],s.signs[n])
  assert.equal(s.score,score+220)
  tap(1)
  assert.equal(s.panels[1],null)
  assert.match(s.p[1].hint,/checked/)
})
