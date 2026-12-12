import {solveMechanism} from '../mystery/mechanisms.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {bindInputs,unpack} from '../lib/input.js'
import {venues} from '../mystery/cases.js'
import {castSeed} from '../mystery/game.js'
import {create,update,names,guestIDs,facts,caseLead,testimony,detail,evidence,exhibit,reasons,tag,ready} from '../mystery/game.js'

const files=venues.flatMap(v=>v.cases)
const scripts=venues.flatMap((v,venue)=>v.cases.map((_,caseNo)=>caseLead({venue,caseNo})))
const identities=new Set([0,1,2,3,4,5,6,7,10,11,12,13,14,15,16,17])
test('the first cast includes Lina and Santi, then rotates guests and puzzles without changing the selected file',()=>{
  for(let venue=0;venue<venues.length;venue++)for(let index=0;index<10;index++){
    const n=(0xffffffff-venue*71-index*113)>>>0
    const first=create(castSeed(n,venue,index),false)
    assert.ok(first.cast.some(i=>names[i].startsWith('Lina '))&&first.cast.some(i=>names[i].startsWith('Santi ')))
    const second=create(castSeed(n,venue,index,first),false)
    for(const state of [first,second])assert.deepEqual([state.venue,state.caseNo],[venue,index])
    assert.ok(second.cast.every(id=>!first.cast.includes(id)))
    assert.ok(second.tasks.some(id=>!first.tasks.includes(id)))
  }
})
const witnessCard=(s,i)=>({pin:tag(s.pins[i]).toLowerCase(),statement:testimony(s,i),size:s.sizes[i]})

// Identify the story from the recovered evidence, then compare what was said
// with its disputed account. No access to the seed or the assigned roles.
function deduce({guests,clues}){
  const metal=clues[0].match(/\b(brass|silver)\b/i)?.[0].toLowerCase()
  const shape=clues[1].match(/\b(swallow|oak leaf)\b/i)?.[0].toLowerCase()
  for(const trace of [metal,shape]){
    const count=guests.filter(g=>g.pin.includes(trace)).length
    assert.ok(count>2&&count<guests.length,'each trace should narrow the field')
  }
  const matches=guests.flatMap(({pin},i)=>pin.includes(metal)&&pin.includes(shape)?[i]:[])
  assert.equal(matches.length,2,'the badge must leave two plausible guests')
  const size=Number(clues.at(-1).match(/\bEU (\d+)\b/)?.[1])
  const prints=guests.flatMap((g,i)=>g.size===size?[i]:[])
  assert.equal(prints.length,2,'the footprint alone must leave two plausible guests')
  const stories=files.filter(f=>clues[2]===f.evidence&&clues[3]===f.twist)
  assert.equal(stories.length,1)
  const file=stories[0],script=scripts.find(c=>c.title===file.title)
  const suspects=matches.filter(i=>guests[i].statement===file.alibi)
  assert.equal(suspects.length,1,'the evidence must contradict exactly one matching guest')
  const suspect=suspects[0],other=matches.find(i=>i!==suspect)
  assert.deepEqual(matches.filter(i=>prints.includes(i)),[suspect],
    'only the guest with the contradicted alibi should match both the badge and footprint')
  assert.equal(guests[other].statement,script.truths[0])
  const excluded=guests.flatMap((_,i)=>matches.includes(i)?[]:[i])
  return {file,script,suspect,other,excluded,size}
}

function proofFor(options,script){
  assert.deepEqual([...options].sort(),[...script.why].sort())
  return options.indexOf(script.why[0])
}

test('Murder Mystery • all 70 case files and witness scripts fit the book',()=>{
  assert.deepEqual(venues.map(v=>v.id),['manor','museum','theatre','pool','stadium','observatory','liner'])
  assert.deepEqual(scripts.map(c=>c.title),files.map(f=>f.title))
  assert.equal(new Set(files.map(f=>f.title)).size,70)
  for(const script of scripts){
    for(const [field,count,limit] of [['truths',3,100],['follow',4,100],['why',3,65]]){
      assert.equal(script[field].length,count)
      assert.equal(new Set(script[field]).size,count)
      assert.ok(script[field].every(line=>line.trim()&&line.length<=limit),script.title+' / '+field)
    }
    assert.ok(script.object&&script.inscription)
  }
  const limits={brief:175,cause:115,motive:125,evidence:125,alibi:85,twist:125,record:125}
  for(const venue of venues){
    assert.equal(new Set(venue.zones).size,3)
    assert.equal(venue.cases.length,10)
    for(const file of venue.cases){
      assert.ok(file.title&&file.victim&&file.brief.includes(file.victim))
      for(const [field,n] of Object.entries(limits))
        assert.ok(file[field]?.length>0&&file[field].length<=n,file.title+' / '+field)
    }
  }
})

test('Murder Mystery • each of 16 guests can be identified in every case',()=>{
  assert.deepEqual(guestIDs,[...identities])
  assert.ok([...identities].every(id=>names[id]?.trim()))
  assert.equal(new Set([...identities].map(id=>names[id])).size,16)
  for(const first of ['Lina','Santi'])assert.ok([...identities].some(id=>names[id].split(' ')[0]===first),first)
  const pairs=new Set(),orders=new Set(),sizes=new Set(),counts=new Set()
  const total=files.length*identities.size
  for(let seed=1;seed<=30000&&pairs.size<total;seed++){
    const s=create(seed,true),{file}=facts(s)
    sizes.add(s.cast.length)
    counts.add(s.found.length)
    assert.equal(new Set(s.cast).size,s.cast.length)
    assert.ok(s.cast.every(id=>identities.has(id)))
    for(const list of [s.witnesses,s.pins,s.sizes,s.talk,s.pressed])assert.equal(list.length,s.cast.length)
    assert.ok(s.sizes.every(size=>Number.isInteger(size)&&size>=36&&size<=46))
    assert.equal(s.benches.length,s.found.length)
    assert.equal(s.tasks.length,s.found.length)
    assert.equal(new Set(s.tasks).size,s.tasks.length)
    assert.ok(s.tasks.every(k=>Number.isInteger(k)&&k>=0&&k<solvers.length))
    assert.equal(s.tasks.at(-1),6)
    const guests=s.cast.map((_,i)=>witnessCard(s,i)),clues=s.benches.map((_,i)=>evidence(s,i))
    const {suspect:pick,script,size}=deduce({guests,clues})
    assert.equal(pick,s.killer)
    assert.equal(size,s.printSize)
    const lines=[file.alibi,...script.truths]
    assert.equal(new Set(guests.map(g=>g.statement)).size,guests.length)
    for(const [part,line] of lines.entries()){
      const i=guests.findIndex(g=>g.statement===line)
      assert.notEqual(i,-1,file.title+' / '+line)
      assert.equal(detail(s,i),script.follow[part])
    }
    for(const [i,g] of guests.entries()){
      const reply=detail(s,i)
      assert.ok(g.statement?.trim()&&reply?.trim(),file.title+' / guest '+i)
      assert.notEqual(reply,g.statement)
      if(s.parts[i]>=4&&script.twomore){
        assert.equal(g.statement,script.twomore[s.parts[i]-4])
        assert.equal(reply,script.twoanswers[s.parts[i]-4])
      }
    }
    assert.equal(clues[2],file.evidence)
    assert.equal(clues[3],file.twist)
    assert.equal(new Set(clues).size,clues.length)
    if(clues.length===6)assert.equal(clues[4],file.record)
    const item=exhibit(s)
    assert.equal(item.number,files.indexOf(file)+1)
    assert.equal(item.title,file.title)
    assert.equal(item.victim,file.victim)
    assert.equal(item.object,script.object)
    assert.equal(item.inscription,script.inscription)
    assert.equal(item.metal+' · '+item.emblem,tag(s.pins[pick]))
    const options=reasons(s)
    assert.equal(s.reasons[proofFor(options,script)],0)
    orders.add(options.map(o=>script.why.indexOf(o)).join())
    pairs.add(file.title+'/'+s.cast[pick])
  }
  assert.equal(pairs.size,total)
  assert.deepEqual(sizes,new Set([4,5,6]))
  assert.deepEqual(counts,new Set([5,6]))
  assert.equal(orders.size,6)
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
function walkTo({s,step,until},[x,z],player=null){
  // Traverse the clear centre aisle, then approach the table or witness.
  const walkAxis=(axis,target,keys)=>{
    const move=i=>{
      if((i&&s.solo)||(player!==null&&player!==i))return null
      const d=target(i)-s.p[i][axis]
      return Math.abs(d)<.05?null:keys[i][Number(d>0)]
    }
    until(()=>s.view!=='walk'||(!move(0)&&!move(1)),()=>step(move(0),move(1)))
    step()
  }
  const fore=[['KeyW','KeyS'],['ArrowUp','ArrowDown']]
  walkAxis('z',()=>z>18?40:0,fore)
  walkAxis('x',i=>x+(i?.33:-.33),[['KeyA','KeyD'],['ArrowLeft','ArrowRight']])
  walkAxis('z',()=>z-Math.sign(z-(z>18?40:0))*1.14,fore)
  if(player!==1)assert.equal(s.view,'walk')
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
  until(()=>s.clue.a>.63,()=>step('Space'))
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
function mechanism({s,step,until}){
  until(()=>s.view==='evidence',()=>step(...solveMechanism(s)),35)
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
    assert.equal(s.found[s.index],false)
  }
  until(()=>s.view==='evidence',()=>{
    const patrol=s.clue.value>2.15/3.6
    step(patrol?'Space':null,!patrol&&!s.solo?'Enter':null)
  })
}
function radio({s,step,wait,until}){
  const v=s.clue,[a,b]=v.frequency
  until(()=>v.a>=a,()=>step('KeyD'))
  if(!s.solo){
    wait(24)
    assert.equal(v.hold,0,'both frequencies must be tuned')
    until(()=>v.b<=b,()=>step(null,'ArrowLeft'))
  }
  until(()=>v.hold>.35,()=>step())
  until(()=>v.a<a-.2,()=>step('KeyA'))
  const progress=v.hold
  wait(18)
  assert.ok(v.hold<progress,'losing the signal should cost progress')
  until(()=>s.view==='evidence',()=>step(steer(a-v.a,0,.01),s.solo?null:steer(b-v.b,1,.01)))
}
function safe({s,tap,until}){
  const v=s.clue
  if(v.a===v.dials[0][0])tap('KeyA')
  tap('Space')
  assert.ok(s.flash>0&&!v.ready[0],'an incorrect dial cannot be confirmed')
  assert.equal(v.n,0)
  for(const [n,[a,b]] of v.dials.entries()){
    until(()=>v.a===a,()=>tap('KeyD'),1)
    tap('Space')
    if(!s.solo){
      assert.equal(v.n,n,'the second detective must confirm their dial')
      assert.deepEqual(v.ready,[true,false])
      until(()=>v.b===b,()=>tap(null,'ArrowLeft'),1)
      tap(null,'Enter')
    }
    assert.equal(v.n,n+1)
  }
  assert.equal(v.n,3)
}
function cipher({s,tap}){
  const v=s.clue
  const type=(i,d)=>i?tap(null,steer(d,i,0)):tap(steer(d,i,0))
  type(0,v.code[0])
  assert.equal(v.n,1)
  if(!s.solo){
    type(0,v.code[1])
    assert.equal(v.n,1,'the detectives must alternate')
  }
  type(s.solo?0:1,-v.code[1])
  assert.ok(s.flash>0)
  assert.equal(v.n,0,'a wrong letter loses one character')
  for(const [i,d] of v.code.entries()){
    type(s.solo?0:i%2,d)
    assert.equal(v.n,i+1)
  }
  assert.equal(v.n,6)
}
function footprint({s,tap,until,step}){
  const v=s.clue,score=s.score
  assert.equal(v.size,41)
  // Move one step away from the answer so even a size 41 print gets a retry.
  const delta=s.printSize>=41?-1:1
  tap(steer(delta,0,0))
  assert.equal(v.size,41+delta)
  tap('Space')
  assert.equal(s.view,'puzzle')
  assert.ok(s.flash>0)
  assert.equal(s.found[s.index],false)
  assert.equal(s.score,score)
  until(()=>!s.flash,()=>step())
  until(()=>v.size===s.printSize,()=>{
    const before=v.size,d=Math.sign(s.printSize-before)
    if(s.solo)tap(steer(d,0,0))
    else tap(null,steer(d,1,0))
    assert.equal(v.size,before+d)
  },1)
  tap('Space')
}
const solvers=[shutter,mechanism,ledger,radio,safe,cipher,footprint,mechanism]
function interviewGuest(driver,notes,k){
  const {s,tap,wait}=driver
  walkTo(driver,s.witnesses[k])
  const score=s.score
  const interview=()=>!s.solo&&k%2?tap(null,'Enter'):tap('Space')
  interview()
  assert.equal(s.view,'witness')
  assert.equal(s.index,k)
  assert.ok(s.talk[k])
  assert.equal(s.focus,k)
  assert.equal(s.press,false)
  assert.equal(s.pressed[k],false)
  notes.guests.push(witnessCard(s,k))
  // Finish some cases without pressing anyone. For the rest, check both
  // detectives can switch between the two answers without earning more.
  if(s.caseNo!==0){
    wait(36)
    tap('ShiftLeft')
    assert.equal(s.view,'witness')
    assert.ok(s.press&&s.pressed[k]&&detail(s,k))
    wait(36)
    if(s.solo)tap('ShiftLeft')
    else tap(null,'Slash')
    assert.equal(s.press,false)
    assert.equal(s.pressed[k],true)
  }
  dismiss(driver)
  interview()
  assert.equal(s.pressed[k],s.caseNo!==0)
  assert.deepEqual(witnessCard(s,k),notes.guests[k])
  dismiss(driver)
  assert.equal(s.score,score+150,'a repeated interview should pay only once')
}
function investigate(driver,notes,k){
  const {s,tap,wait}=driver
  walkTo(driver,s.benches[k])
  const score=s.score
  tap('Space')
  assert.equal(s.view,'puzzle')
  assert.equal(s.index,k)
  wait(56)
  solvers[s.tasks[k]](driver,s.caseNo===3)
  assert.ok(s.found[k])
  assert.equal(s.view,'evidence')
  notes.clues[k]=evidence(s,k)
  assert.equal(s.examYaw,0)
  assert.equal(s.examTilt,0)
  if(s.solo){
    tap('ArrowRight')
    tap('ArrowUp')
  }else{
    tap('KeyD','ArrowUp')
  }
  assert.ok(s.examYaw>0&&s.examTilt<0)
  dismiss(driver)
  tap('Space')
  assert.equal(s.view,'evidence')
  assert.equal(s.examYaw,0)
  assert.equal(s.examTilt,0)
  assert.equal(evidence(s,k),notes.clues[k])
  dismiss(driver)
  assert.equal(s.score,score+400,'reviewing a clue must not award more points')
}

function clearStudy({s,step,until,wait,tap}){
  assert.ok(!ready(s))
  const v=s.study
  const drive=(x,z,a,b,c,d)=>Math.abs(x)>.04?(x>0?b:a):Math.abs(z)>.04?(z>0?d:c):null
  const go=(who,x,z,hold=false)=>{
    const p=s.p[who]
    until(()=>Math.abs(x-p.x)<.05&&Math.abs(z-p.z)<.05,()=>{
      const key=drive(x-p.x,z-p.z,...(who?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']:['KeyA','KeyD','KeyW','KeyS']))
      if(who)step(hold?'Space':null,key)
      else step(key)
    })
  }
  for(let i=0;i<(s.solo?1:2);i++){
    go(i,s.p[i].x,40)
    go(i,i?.2:-1.75,40)
  }
  go(0,-1.75,36.65)
  if(!s.solo){
    step('Space');wait(160)
    assert.ok(v.caught>0&&!v.solved)
  }
  step('Space')
  until(()=>v.open>.95,()=>step('Space'))
  const lead=s.solo?0:1
  if(!lead){step();go(0,0,36.65)}
  go(lead,.15,26.1,true)
  const tapBook=k=>{step(s.solo?k:'Space',s.solo?null:k);step(s.solo?null:'Space')}
  const pull=lead?'Enter':'Space'
  tapBook(pull)
  assert.equal(s.view,'books')
  for(let i=0;i<40;i++)step(s.solo?null:'Space')
  if(v.pick===v.target)tapBook(lead?'ArrowRight':'KeyD')
  tapBook(pull)
  assert.ok(s.flash>0&&!v.solved)
  until(()=>v.pick===v.target,()=>tapBook(lead?'ArrowRight':'KeyD'))
  const score=s.score
  tapBook(pull)
  assert.equal(s.view,'secret')
  assert.ok(v.solved)
  assert.equal(s.score,score+500)
  wait(220)
  assert.equal(v.reveal,1)
  dismiss({s,wait,tap})
}
function accuse({s,tap,wait,until},notes,mistakes){
  const {suspect,other,excluded,file,script}=deduce(notes)
  const base=500+150*notes.guests.length+400*notes.clues.length
  assert.equal(s.score,base)
  if(s.solo)tap('ShiftLeft')
  else tap(null,'Slash')
  assert.equal(s.view,'book')
  assert.equal(s.page,0)
  wait(22)
  for(let i=0;i<notes.guests.length;i++){
    if(s.solo)tap('ArrowRight')
    else tap(null,'ArrowRight')
    assert.equal(s.page,0)
    assert.equal(s.focus,i)
    assert.deepEqual(witnessCard(s,i),notes.guests[i])
  }
  const confirm=()=>tap('Space',s.solo?null:'Enter')
  function vote(choices,pick,disagree){
    if(!s.solo&&disagree){
      tap('Space')
      assert.deepEqual(s.agree,[true,false])
      tap(null,'ArrowLeft')
      tap(null,'Enter')
      assert.ok(s.flash>0)
      assert.deepEqual(s.agree,[false,false])
      assert.equal(s.attempts,0,'disagreeing is not a failed accusation')
      assert.equal(s.score,base)
    }
    until(()=>choices[0]===pick,()=>tap('KeyD'),1)
    if(!s.solo)until(()=>choices[1]===pick,()=>tap(null,'ArrowRight'),1)
    confirm()
  }
  for(let round=0;round<=mistakes;round++){
    tap('Space')
    assert.equal(s.page,2)
    wait(22)
    // Exercise both bad arguments against the right guest, the innocent
    // guest with the same pin and someone eliminated by physical evidence.
    const pick=round===mistakes?suspect:[suspect,other,...excluded][round]
    vote(s.chosen,pick,round===0)
    assert.equal(s.view,'proof')
    assert.deepEqual(s.agree,[false,false])
    assert.deepEqual(s.proof,[0,0])
    assert.equal(s.score,base)
    wait(30)
    const options=reasons(s),right=proofFor(options,script)
    if(round===0&&mistakes===0){
      tap('ShiftLeft')
      assert.equal(s.view,'book')
      assert.equal(s.page,0)
      assert.equal(s.attempts,0)
      wait(22)
      tap('Space')
      wait(22)
      vote(s.chosen,pick,false)
      assert.equal(s.view,'proof')
      assert.deepEqual(reasons(s),options)
      wait(30)
    }
    const wrongProof=round<mistakes&&pick===suspect
    vote(s.proof,wrongProof?(right+(s.solo?1:2))%3:right,round===0)
    if(round<mistakes){
      assert.equal(s.view,'wrong')
      assert.match(s.failure,pick===suspect?/statement/i:pick===other?/footprint/i:/emblem and the metal/i)
      assert.equal(s.focus,pick)
      assert.equal(s.attempts,round+1)
      assert.equal(s.score,base)
      assert.ok(!s.end)
      wait(36)
      tap('Space')
      assert.equal(s.view,'book')
      assert.equal(s.page,1)
      wait(22)
    }
  }
  assert.equal(s.view,'solved')
  assert.equal(s.attempts,mistakes)
  assert.equal(s.score,base+Math.max(300,900-200*mistakes))
  wait(36)
  tap('Space')
  assert.ok(s.end?.win)
  assert.ok(s.end.detail.includes(names[s.cast[suspect]]))
  assert.ok(s.end.detail.includes(file.motive))
  const score=s.score
  confirm()
  assert.equal(s.score,score,'closing the case again cannot repeat the award')
}

// Select one seed per case instead of relying on the random order of the files.
for(const [venue,room] of venues.entries()){
  for(const solo of [true,false])test('Murder Mystery • '+room.name+' • '+(solo?'solo':'two players')+' • ten resolutions',()=>{
    const played=new Set(),solved=new Set()
    for(let seed=venue;seed<2000&&played.size<room.cases.length;seed+=venues.length){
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
        const notes={guests:[],clues:[]}
        for(let i=0;i<s.cast.length;i++){
          assert.equal(ready(s),false)
          interviewGuest(d,notes,i)
        }
        for(const wing of [false,true]){
          if(wing){
            walkTo(d,[15.06,0])
            d.tap('Space')
            if(!solo)d.tap(null,'Enter')
            assert.ok(s.p.every(p=>p.z>39))
          }
          for(const [i,bench] of s.benches.entries())if((bench[1]>18)===wing){
            assert.equal(ready(s),false)
            investigate(d,notes,i)
            solved.add(s.tasks[i])
          }
        }
        clearStudy(d)
        assert.ok(ready(s))
        accuse(d,notes,[0,1,2,s.cast.length][s.caseNo%4])
      }catch(error){
        error.message+=` (seed ${seed}, ${facts(s).file.title}, ${s.view}, slot ${s.index})`
        throw error
      }finally{d.dispose()}
    }
    assert.equal(played.size,room.cases.length)
    assert.deepEqual(solved,new Set(solvers.keys()))
  })
}

test('Murder Mystery • early book, station rendezvous, cancellation and retry',()=>{
  const s=create(33,false),d=keyboard(s)
  const {tap,wait}=d
  try{
    tap(null,'Enter')
    dismiss(d)
    tap('ShiftLeft')
    wait(22)
    tap('KeyA')
    assert.equal(s.focus,s.cast.length-1)
    assert.equal(s.page,0)
    tap(null,'Enter')
    assert.equal(s.page,1)
    tap(null,'ArrowRight')
    assert.equal(s.focus,0)
    assert.equal(s.page,1)
    tap('Space')
    assert.equal(s.page,0,'no accusation before the evidence and interviews are complete')
    tap(null,'Slash')
    assert.equal(s.view,'walk')
    const k=s.benches.findIndex(([x])=>Math.abs(x)>8)
    walkTo(d,s.benches[k],0)
    tap('Space')
    assert.equal(s.view,'walk')
    assert.ok(s.wait[0]>0,'a partner is required at the station')
    walkTo(d,s.benches[k],1)
    assert.equal(s.view,'puzzle')
    assert.equal(s.index,k)
    wait(60)
    tap(null,'Slash')
    assert.equal(s.view,'walk')
    assert.equal(s.score,0)
    assert.equal(s.found[k],false)
    tap('Space')
    wait(56)
    solvers[s.tasks[k]](d)
    assert.ok(s.found[k])
    assert.equal(s.score,400)
  }finally{d.dispose()}
})

for(const solo of [true,false])test('Murder Mystery • ledger requires a lookout • '+(solo?'solo':'two players'),()=>{
  let s
  for(let seed=1;seed<=100;seed++){
    s=create(seed,solo)
    if(s.tasks.includes(2))break
  }
  const k=s.tasks.indexOf(2)
  assert.notEqual(k,-1)
  const d=keyboard(s)
  try{
    d.tap('Space')
    dismiss(d)
    walkTo(d,s.benches[k])
    d.tap('Space')
    assert.equal(s.view,'puzzle')
    assert.equal(s.index,k)
    // Leave the scout idle while the partner searches through several patrols.
    let reset=false
    for(let n=0;n<120*24&&s.view==='puzzle';n++){
      const before=s.clue.hold
      d.step(null,solo?null:'Enter')
      if(before>0&&s.clue?.hold===0)reset=true
    }
    assert.equal(s.view,'puzzle','an unattended ledger must not award evidence')
    assert.ok(reset,'getting spotted resets the search')
    assert.equal(s.found[k],false)
    assert.equal(s.score,0)
    ledger(d,false)
    assert.ok(s.found[k])
    assert.equal(s.score,400)
  }finally{d.dispose()}
})
