import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import {lane,rail,ballRadius,gemEvidence,stones,mirrorPlan,mirrorAim,mazePlan,setupMechanism,stepMechanism,solveMechanism} from '../mystery/mechanisms.js'

const buttons={KeyA:1,KeyD:2,KeyW:4,KeyS:8,ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,Space:80}
function game(kind,seed,solo=false){
  const s={seed,solo,index:0,tasks:[kind],oldX:[0,0],clock:0,flash:0}
  s.clue={hold:0,...setupMechanism(s,0)}
  return s
}
function step(s,keys,dt=1/120){
  const input=keys.map(code=>unpack(buttons[code]))
  stepMechanism(s,input,dt,()=>{})
  s.oldX=input.map(k=>k.x||k.y)
  s.clock+=dt
}
test('Sun gallery • one detective cannot turn a partner’s mirrors, even when holding a key',()=>{
  for(const i of [0,1]){
    const s=game(1,208),v=s.clue,start=v.turns.slice()
    const keys=i?[null,'ArrowRight']:['KeyD',null]
    for(let n=0;n<720;n++)step(s,keys)
    assert.equal(v.turns[i],0)
    assert.deepEqual(v.turns,start.map((k,j)=>j===i?0:k))
    assert.ok(v.hold<1)
  }
})
test('Sun gallery • reflect through six mounted mirrors, then identify a matching or swapped gemstone',()=>{
  const seen=new Set()
  for(let seed=0;seed<64;seed++){
    const s=game(1,seed),v=s.clue,{pts,rays}=mirrorPlan(seed)
    const {color,expected,swapped}=gemEvidence(s)
    assert.equal(swapped,color!==expected)
    seen.add(color+swapped)
    assert.ok(v.turns.every(d=>Math.abs(d)>=2))
    for(let j=0;j<240&&v.light<.52;j++)step(s,solveMechanism(s))
    assert.ok(v.light>=.52)
    for(let j=0;j<6;j++){
      const a=mirrorAim(v,j,rays),d=Math.hypot(pts[j+2][0]-pts[j+1][0],pts[j+2][1]-pts[j+1][1])
      assert.ok(Math.abs(pts[j+1][0]+Math.cos(a)*d-pts[j+2][0])<1e-6)
      assert.ok(Math.abs(pts[j+1][1]+Math.sin(a)*d-pts[j+2][1])<1e-6)
    }
    if(color===stones[v.pick][0])step(s,['KeyD',null])
    step(s,['Space',null])
    assert.ok(s.flash>0&&v.hold<1&&!v.result)
    assert.ok(v.turns.every(n=>!n))
  }
  assert.equal(seen.size,8)
})
test('Labyrinth • each axis belongs to one player and the ball cannot escape the rim',()=>{
  for(let seed=1;seed<=32;seed++){
    const s=game(7,seed),b=s.clue.ball
    const start={...b}
    step(s,['KeyW','ArrowRight'],.1)
    assert.deepEqual(b,start)
    for(let n=0;n<30;n++){
      step(s,['KeyD','ArrowDown'],.1)
      assert.ok(Math.hypot(b.x,b.y)<=lane*4-rail-ballRadius+.00001)
    }
    assert.ok(b.tx>.95&&b.ty>.95)
  }
})
test('Labyrinth • raised walls stop the ball and their open gates let it through',()=>{
  const s=game(7,31,true),b=s.clue.ball,{r,a}=mazePlan(s.seed).gates[0]
  for(const opening of [false,true]){
    const angle=a+(opening?0:Math.PI),x=Math.cos(angle),y=Math.sin(angle)
    Object.assign(b,{x:(r+.42)*x,y:(r+.42)*y,dx:-6*x,dy:-6*y})
    step(s,[null,null],.18)
    const radius=Math.hypot(b.x,b.y)
    assert.ok(opening?radius<r:radius>=r+rail+ballRadius-.0001)
  }
})
for(const solo of [true,false])test('Mechanisms • keyboard clears both puzzles with 125 ms between choices • '+(solo?'solo':'two players'),()=>{
  for(const k of [1,7])for(let seed=0;seed<64;seed++){
    const s=game(k,seed,solo)
    for(let i=0;i<160&&s.clue.hold<1;i++){
      const keys=solveMechanism(s)
      if(solo)assert.equal(keys[1],null)
      for(let j=0;j<15&&s.clue.hold<1;j++)step(s,keys)
    }
    assert.equal(s.clue.hold,1,'mechanism '+k+' seed '+seed)
  }
})

test('Labyrinth • staggered remote key changes still steer through the openings',()=>{
  for(const lag of [15,32,52])for(let seed=0;seed<32;seed++){
    const s=game(7,seed)
    const pending=Array(lag).fill(null)
    let keys
    for(let frame=0;frame<120*25&&s.clue.hold<1;frame++){
      if(frame%10===0)keys=solveMechanism(s)
      pending.push(keys[1])
      step(s,[keys[0],pending.shift()])
    }
    assert.equal(s.clue.hold,1,'remote key delay '+lag+' ticks, seed '+seed)
  }
})
