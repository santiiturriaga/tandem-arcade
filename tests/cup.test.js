import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {cup,isCup,players,standings} from '../lib/cup.js'
import {unpack} from '../lib/input.js'
import {rng} from '../lib/kit.js'

const seed=0xc0ffee,dt=1/120,silent=()=>{}
const files=readdirSync(new URL('../games/',import.meta.url)).filter(f=>f.endsWith('.js'))
const duos=files.map(f=>f.slice(0,-3)).filter(id=>isCup(id,3))

test('the cup can replay all 28 duo simulations including the two retired games',()=>{
  assert.equal(duos.length,28)
  for(const id of duos){
    assert.equal(isCup(id,2),false)
    assert.equal(isCup(id,8),true)
  }
  for(const id of ['undertow','starhold','rollmate','alibi','recital','chimpillion','drivesim','greymere','alpine','sunward','fractle','tidefall','chess','cards','four','words','draughts','fleet','reversi','kalah'])
    for(const n of [3,8])assert.equal(isCup(id,n),false)
})

function controls(size){
  const random=rng(seed),held=Array(size).fill(0)
  return tick=>held.map((old,i)=>{
    if(tick%(15+i))return old
    const next=[0,1,2,4,8,5,6,9,10][Math.floor(random()*9)]|(random()<.55?16:0)|(random()<.2?32:0)
    held[i]=next
    return next|((next&~old&48)<<2)
  })
}

for(const id of duos){
  const game=await import('../games/'+id+'.js')
  for(const size of [3,8])test(id+' cup with '+size+' players matches isolated lanes',()=>{
    const round=cup(game,seed,size-1,size),read=controls(size)
    const lanes=Math.ceil(size/2)
    assert.equal(round.own,lanes-1)
    assert.equal(round.state,round.teams[lanes-1])
    assert.equal(new Set(round.teams).size,lanes)
    const isolated=Array.from({length:lanes},(_,i)=>game.create(seed,i*2+1===size))
    for(let tick=0;tick<180*120+1&&!round.result;tick++){
      const keys=read(tick)
      round.update(keys.map(unpack),dt,silent)
      isolated.forEach((state,i)=>{
        if(!state.end)game.update(state,[unpack(keys[i*2]),unpack(keys[i*2+1])],dt,silent)
      })
    }
    assert.ok(round.result)
    assert.ok(round.remaining===0||isolated.every(s=>s.end))
    assert.deepEqual(round.teams,isolated)
    assert.ok(isolated.every(s=>s.t>0&&Number.isFinite(s.score)))
    const scores=isolated.map(s=>Math.round(s.score)),best=Math.max(...scores)
    assert.equal(round.result.win,scores.at(-1)===best)
    assert.equal(round.result.detail,scores.map((s,i)=>players(i,size)+'   '+s).join('   ·   '))
    round.update([],dt,silent)
    assert.deepEqual(round.teams,isolated)
  })
}

test('each seat hears its lane and finished pairs wait for the last team',()=>{
  const game={
    create:(_,solo)=>({solo,score:0}),
    update(s,[a,b],dt,fx){s.score+=a.x+b.x;fx(a.x);s.end=!s.solo||s.score===6}
  }
  const keys=[1,1,2,3,3].map(x=>({x}))
  for(let me=0;me<5;me++){
    const round=cup(game,seed,me,5),sounds=[],status={},el={parentElement:{querySelector:()=>status}}
    const board=standings(round,5,el)
    assert.equal(round.own,Math.floor(me/2))
    round.update(keys,dt,x=>sounds.push(x))
    assert.equal(round.result,null)
    board()
    assert.equal(status.textContent,me===4?'Cup':'Finished')
    assert.ok(el.textContent.includes('★ '+['P1 + P2','P3 + P4','P5 + AI'][round.own]))
    round.update(keys,dt,x=>sounds.push(x))
    assert.deepEqual(sounds,[[1],[2],[3,3]][round.own])
    assert.deepEqual(round.teams.map(t=>t.score),[2,5,6])
    assert.equal(round.result.win,me===4)
    assert.equal(round.result.title,'P5 + AI win the cup!')
  }
})

test('the clock ends unfinished games and all tied leaders win',()=>{
  const game={create:()=>({score:0}),update(s,[a]){s.score=a.x}}
  const keys=[7.1,0,6.9,0,6,0].map(x=>({x}))
  for(const me of [0,2,4]){
    const round=cup(game,seed,me,6)
    round.update(keys,179,silent)
    assert.equal(round.remaining,1)
    assert.equal(round.result,null)
    round.update(keys,1,silent)
    assert.equal(round.remaining,0)
    assert.equal(round.result.title,'Tied at 7')
    assert.equal(round.result.win,me!==4)
  }
})
