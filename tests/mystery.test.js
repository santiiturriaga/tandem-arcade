import test from 'node:test'
import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {venues} from '../mystery/cases.js'
import {create,update,meta,names,facts,testimony,evidence,tag,ready,witnesses,benches} from '../mystery/game.js'

// Interpret the same two clues and guest badges a player sees. The walkthrough
// never reads the answer in order to choose a suspect.
function deduce(s){
  const metal=evidence(s,0).match(/\b(brass|silver)\b/i)?.[0].toLowerCase()
  const shape=evidence(s,1).match(/\b(swallow|oak leaf)\b/i)?.[0].toLowerCase()
  const pins=s.pins.map(pin=>tag(pin).toLowerCase())
  assert.equal(pins.filter(p=>p.includes(metal)).length,2)
  assert.equal(pins.filter(p=>p.includes(shape)).length,2)
  const matches=pins.map((p,i)=>p.includes(metal)&&p.includes(shape)?i:-1).filter(i=>i>=0)
  assert.equal(matches.length,1,'the two clues must identify one guest')
  return matches[0]
}

test('Murder Mystery • all case files fit the book and all possible culprits match the clues',()=>{
  assert.deepEqual(venues.map(v=>v.id),['manor','museum','theatre','pool','stadium','observatory'])
  const limits={brief:175,cause:115,motive:125,evidence:125,alibi:85,twist:125}
  for(const venue of venues){
    assert.equal(new Set(venue.zones).size,3)
    assert.equal(venue.cases.length,4)
    for(const file of venue.cases){
      assert.ok(file.title&&file.victim&&file.brief.includes(file.victim))
      for(const [field,n] of Object.entries(limits))
        assert.ok(file[field]?.length>0&&file[field].length<=n,file.title+' / '+field)
    }
  }
  const pairs=new Set()
  for(let seed=1;seed<=4000;seed++){
    const s=create(seed,true),{file}=facts(s)
    assert.equal(new Set(s.cast).size,4)
    assert.equal(new Set(s.pins).size,4)
    const pick=deduce(s)
    assert.equal(pick,s.killer)
    for(let i=0;i<4;i++)assert.equal(testimony(s,i)===file.alibi,i===pick)
    assert.equal(evidence(s,2),file.evidence+' '+file.twist)
    pairs.add(file.title+'/'+names[s.cast[pick]])
  }
  assert.equal(pairs.size,24*names.length)
})

// Exercise the walking simulation via digital buttons along world axes.
// The separate browser test covers the local walk-and-turn mapping.
// Only the input adapter needs a window, and only while attaching listeners.
function keyboard(s){
  const target=new EventTarget(),previous=globalThis.window
  let input
  try{
    globalThis.window=target
    const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
    input=bindInputs(new EventTarget(),touch,!s.solo,()=>true)
  }finally{
    if(previous===undefined)delete globalThis.window
    else globalThis.window=previous
  }
  const held=[null,null]
  const send=(type,code)=>target.dispatchEvent(Object.assign(new Event(type),{code}))
  const press=(i,key)=>{
    if(held[i]===key)return
    if(held[i])send('keyup',held[i])
    if(key)send('keydown',key)
    held[i]=key
  }
  const silent=()=>{}
  function step(one=null,two=null){
    press(0,one)
    press(1,two)
    const [a,b]=input.sample()
    update(s,[unpack(a),unpack(b)],1/120,silent)
  }
  function wait(frames){
    for(let n=0;n<frames;n++)step()
  }
  function tap(one,two){
    step(one,two)
    step()
  }
  function until(done,act,seconds=12){
    for(let n=0;n<seconds*120&&!done();n++)act()
    assert.ok(done(),'timed out at '+s.view+' / '+s.index+' on seed '+s.seed)
  }
  return {s,step,tap,wait,until,dispose:input.dispose}
}

const steer=(d,i,dead=3)=>Math.abs(d)<=dead?null:
  i?(d<0?'ArrowLeft':'ArrowRight'):(d<0?'KeyA':'KeyD')
function walkTo({s,step,until},[x,z]){
  // Traverse the clear centre aisle, then approach the table or witness.
  const walkAxis=(axis,target,keys)=>{
    const move=i=>{
      if(i&&s.solo)return null
      const d=target(i)-s.p[i][axis]
      return Math.abs(d)<.05?null:keys[i][Number(d>0)]
    }
    until(()=>!move(0)&&!move(1),()=>step(move(0),move(1)))
    step()
  }
  const fore=[['KeyW','KeyS'],['ArrowUp','ArrowDown']]
  walkAxis('z',()=>0,fore)
  walkAxis('x',i=>x+(i?.33:-.33),[['KeyA','KeyD'],['ArrowLeft','ArrowRight']])
  walkAxis('z',()=>z-Math.sign(z)*1.14,fore)
  assert.equal(s.view,'walk')
}
function dismiss({s,wait,tap}){
  wait(36)
  if(s.solo)tap('Space')
  else tap(null,'Enter')
  assert.equal(s.view,'walk')
}
function shutter({s,step,tap,until}){
  if(!s.solo){
    tap(null,'Enter')
    assert.ok(s.flash>0,'a catch before lifting should fail')
    assert.equal(s.clue.n,0)
  }
  until(()=>s.clue.a>.7,()=>step('Space'))
  assert.equal(s.clue.n,0)
  const catches=new Set()
  until(()=>s.view==='evidence',()=>{
    const v=s.clue
    catches.add(v.n)
    const lock=!s.solo&&Math.abs(v.target-v.value)<.06
    step('Space',lock?'Enter':null)
  },15)
  assert.deepEqual([...catches],[0,1,2])
}
function mirror({s,step,wait,until}){
  const v=s.clue
  until(()=>v.a>=v.target,()=>step('KeyD'))
  if(!s.solo){
    wait(24)
    assert.equal(v.hold,0,'one aligned beam cannot solve the mirror')
    until(()=>v.b>=1-v.target,()=>step(null,'ArrowRight'))
  }
  until(()=>v.hold>.32,()=>step())
  until(()=>v.a<v.target-.16,()=>step('KeyA'))
  const progress=v.hold
  wait(18)
  assert.ok(v.hold<progress,'leaving the beam target loses progress')
  until(()=>s.view==='evidence',()=>step(steer(v.target-v.a,0,.01),
    s.solo?null:steer(1-v.target-v.b,1,.01)))
}
function ledger({s,step,until},takeRisk){
  if(takeRisk){
    // Searching through two patrols costs progress, but the same attempt can recover.
    let before=0
    until(()=>s.flash>0,()=>{
      before=s.clue.hold
      step(null,s.solo?null:'Enter')
    })
    assert.ok(s.clue.hold<before)
    assert.equal(s.found[2],false)
  }
  until(()=>s.view==='evidence',()=>{
    const patrol=s.clue.value>2.15/3.6
    step(patrol?'Space':null,!patrol&&!s.solo?'Enter':null)
  })
}
function investigate(driver,k,takeRisk){
  const {s,tap,wait}=driver
  walkTo(driver,witnesses[k])
  const score=s.score
  const interview=()=>!s.solo&&k%2?tap(null,'Enter'):tap('Space')
  interview()
  assert.equal(s.view,'witness')
  assert.equal(s.index,k)
  assert.ok(s.talk[k])
  assert.ok(testimony(s,k))
  dismiss(driver)
  interview()
  dismiss(driver)
  assert.equal(s.score,score+150,'a repeated interview should pay only once')
  if(k===3)return
  walkTo(driver,benches[k])
  tap('Space')
  assert.equal(s.view,'puzzle')
  assert.equal(s.index,k)
  wait(56)
  if(k===0)shutter(driver)
  if(k===1)mirror(driver)
  if(k===2)ledger(driver,takeRisk)
  assert.ok(s.found[k])
  assert.equal(s.view,'evidence')
  assert.ok(evidence(s,k))
  dismiss(driver)
  tap('Space')
  assert.equal(s.view,'evidence')
  dismiss(driver)
  assert.equal(s.score,score+550,'reviewing a clue must not award more points')
}

function accuse({s,tap,wait,until},mistakes){
  const suspect=deduce(s),{file}=facts(s)
  assert.equal(testimony(s,suspect),file.alibi)
  assert.equal(s.score,1800)
  if(s.solo)tap('ShiftLeft')
  else tap(null,'Slash')
  assert.equal(s.view,'book')
  assert.equal(s.page,0)
  wait(22)
  tap('KeyD')
  assert.equal(s.page,1)
  const confirm=()=>tap('Space',s.solo?null:'Enter')
  for(let round=0;round<=mistakes;round++){
    tap('Space')
    assert.equal(s.page,2)
    wait(22)
    if(!s.solo&&round===0){
      tap('Space')
      assert.deepEqual(s.agree,[true,false])
      tap(null,'ArrowLeft')
      tap(null,'Enter')
      assert.ok(s.flash>0)
      assert.deepEqual(s.agree,[false,false])
      assert.equal(s.attempts,0,'disagreeing is not a failed accusation')
    }
    const pick=round<mistakes?(suspect+1+round%3)%4:suspect
    until(()=>s.chosen[0]===pick,()=>tap('KeyD'),1)
    if(!s.solo)until(()=>s.chosen[1]===pick,()=>tap(null,'ArrowRight'),1)
    confirm()
    if(round<mistakes){
      assert.equal(s.view,'wrong')
      assert.equal(s.attempts,round+1)
      assert.equal(s.score,1800)
      assert.ok(!s.end)
      wait(36)
      tap('Space')
      assert.equal(s.view,'book')
      assert.equal(s.page,1)
      wait(22)
    }
  }
  assert.equal(s.view,'solved')
  assert.equal(s.score,Math.max(2100,2700-200*mistakes))
  assert.equal(s.score>=meta.target,mistakes<=2)
  wait(36)
  tap('Space')
  assert.ok(s.end?.win)
  assert.ok(s.end.detail.includes(names[s.cast[suspect]]))
  assert.ok(s.end.detail.includes(file.motive))
}

// Select one seed per case instead of relying on the random order of the files.
for(const [venue,room] of venues.entries()){
  for(const solo of [true,false])test('Murder Mystery • '+room.name+' • '+(solo?'solo':'two players')+' • four resolutions',()=>{
    const played=new Set()
    for(let seed=venue;seed<500&&played.size<4;seed+=venues.length){
      const s=create(seed,solo)
      assert.equal(facts(s).venue.id,room.id)
      if(played.has(s.caseNo))continue
      played.add(s.caseNo)
      const d=keyboard(s)
      try{
        if(s.caseNo===0)d.wait(680)
        else d.tap('Space')
        assert.equal(s.view,'brief')
        dismiss(d)
        for(let i=0;i<4;i++){
          assert.equal(ready(s),false)
          investigate(d,i,s.caseNo===3)
        }
        assert.ok(ready(s))
        accuse(d,[0,1,2,4][s.caseNo])
      }finally{d.dispose()}
    }
    assert.equal(played.size,4)
  })
}

test('Murder Mystery • early book, station rendezvous, cancellation and retry',()=>{
  const s=create(33,false),d=keyboard(s)
  const {tap,step,wait,until}=d
  try{
    tap(null,'Enter')
    dismiss(d)
    tap('ShiftLeft')
    wait(22)
    tap(null,'Enter')
    assert.equal(s.page,1)
    tap('Space')
    assert.equal(s.page,0,'no accusation before the evidence and interviews are complete')
    tap(null,'Slash')
    assert.equal(s.view,'walk')
    until(()=>s.p[0].x< -2.2,()=>step('KeyA'))
    until(()=>s.p[0].z< -3,()=>step('KeyW'))
    tap('Space')
    assert.equal(s.view,'walk')
    assert.ok(s.wait[0]>0,'a partner is required at the station')
    until(()=>s.p[1].x< -1.78,()=>step(null,'ArrowLeft'))
    until(()=>s.view==='puzzle',()=>step(null,'ArrowUp'))
    assert.equal(s.index,1)
    wait(60)
    tap(null,'Slash')
    assert.equal(s.view,'walk')
    assert.equal(s.score,0)
    assert.equal(s.found[1],false)
    tap('Space')
    wait(56)
    mirror(d)
    assert.equal(s.score,400)
  }finally{d.dispose()}
})

for(const solo of [true,false])test('Murder Mystery • ledger requires a lookout • '+(solo?'solo':'two players'),()=>{
  const s=create(23,solo),d=keyboard(s)
  try{
    d.tap('Space')
    dismiss(d)
    walkTo(d,benches[2])
    d.tap('Space')
    assert.equal(s.view,'puzzle')
    assert.equal(s.index,2)
    // Leave the scout idle while the partner searches through several patrols.
    let reset=false
    for(let n=0;n<120*24&&s.view==='puzzle';n++){
      const before=s.clue.hold
      d.step(null,solo?null:'Enter')
      if(before>0&&s.clue?.hold===0)reset=true
    }
    assert.equal(s.view,'puzzle','an unattended ledger must not award evidence')
    assert.ok(reset,'getting spotted resets the search')
    assert.equal(s.found[2],false)
    assert.equal(s.score,0)
    ledger(d,false)
    assert.ok(s.found[2])
    assert.equal(s.score,400)
  }finally{d.dispose()}
})
