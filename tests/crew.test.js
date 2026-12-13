import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {cup,crewGoal,isCup,standings} from '../lib/cup.js'
import {runArcade} from '../lib/engine.js'
import {unpack} from '../lib/input.js'

const noop=()=>{},dt=1/120
const game={
  meta:{id:'test',target:101},
  create:(_,solo)=>({score:0,t:0,solo}),
  update(s,[a],dt){s.t+=dt;s.score+=a.x;s.end=a.done}
}

test('all duo games keep the same courses, inputs and AI in crew mode',async()=>{
  for(const file of readdirSync(new URL('../games/',import.meta.url))){
    if(!file.endsWith('.js')||!isCup(file.slice(0,-3),3))continue
    const title=await import('../games/'+file)
    for(let size=3;size<=8;size++){
      const crew=cup(title,4321,size-1,size,true),race=cup(title,4321,size-1,size)
      assert.equal(crew.goal,Math.ceil(title.meta.target*.75*Math.ceil(size/2)),file)
      for(const round of [race,crew])round.update(Array.from({length:size},(_,i)=>unpack(i+1)),dt,noop)
      assert.deepEqual(crew.teams,race.teams,file)
    }
  }
})

test('odd crew sees the remaining clock and contributions until the final pair finishes',()=>{
  const round=cup(game,1,4,5,true),status={},el={parentElement:{querySelector:()=>status}}
  const paint=standings(round,5,el)
  round.update([{x:102,done:true},{},{x:70,done:true},{},{x:28}],5,noop)
  paint()
  assert.match(el.textContent,/200 \/ 228.*2:55 left/)
  assert.match(el.textContent,/P1 \+ P2 +102 ✓.*P3 \+ P4 +70 ✓.*★ P5 \+ AI +28/)
  assert.equal(round.result,null)
  round.update([null,null,null,null,{x:28,done:true}],1,noop)
  assert.equal(round.remaining,174)
  assert.equal(round.result.win,true)
  assert.equal(round.result.score,76)
  assert.match(round.result.detail,/228 \/ 228/)
  assert.deepEqual(round.teams.map(s=>s.score),[102,70,56])
})

test('everyone shares the result and a win alone does not confer a medal',()=>{
  assert.equal(crewGoal(game,4),152)
  for(const [total,win,score] of [[0,false,0],[151,false,75],[152,true,76],[201,true,100],[202,true,101]]){
    let first
    for(let me=0;me<4;me++){
      const round=cup(game,123,me,4,true)
      round.update([{x:total},{},{x:0},{}],179,noop)
      assert.equal(round.result,null)
      round.update([{x:0},{},{x:0},{}],1,noop)
      assert.equal(round.result.win,win)
      assert.equal(round.result.score,score)
      assert.equal(round.result.target,undefined)
      first??=round.result
      assert.deepEqual(round.result,first)
    }
  }
})

test('engine forwards the crew average to finish and preserves the competitive default',()=>{
  const saved={window:globalThis.window,devicePixelRatio:globalThis.devicePixelRatio,
    requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame}
  Object.assign(globalThis,{window:new EventTarget(),devicePixelRatio:1,requestAnimationFrame:noop,cancelAnimationFrame:noop})
  const canvas=Object.assign(new EventTarget(),{clientWidth:1280,getContext:()=>({})})
  const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
  const title={...game,update(s,[a]){s.score=a.x*160;s.end=true}}
  try{
    for(const options of [{cooperate:true},{}]){
      let result
      const engine=runArcade({...options,game:title,mode:'online',size:4,me:3,seed:1,canvas,touch,
        send:noop,finish:(score,end)=>{result=[score,end.win]}})
      try{
        engine.receive({type:'ticks',ticks:[[[0,2]]]})
        engine.flush()
        assert.deepEqual(result,options.cooperate?[80,true]:[0,false])
        assert.equal(engine.state.score,0)
      }finally{engine.destroy()}
    }
  }finally{Object.assign(globalThis,saved)}
})
