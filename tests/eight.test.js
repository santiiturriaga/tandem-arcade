import test from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../lib/input.js'
import * as beat from '../games/beat.js'
import * as bounce from '../games/bounce.js'
import * as dragons from '../games/dragons.js'
import * as night from '../games/nightshift.js'
import * as haunt from '../games/haunt.js'
import * as museum from '../games/museum.js'
import * as fireflies from '../games/fireflies.js'
import * as runes from '../games/runes.js'

function tick(game,s,a=0,b=0,n=1){
  for(let k=0;k<n;k++)game.update(s,[unpack(a),unpack(b)],1/120,()=>{})
}

for(const solo of [true,false]){
  const mode=solo?'solo':'duo'
  test(mode+' • two relay returns power one net save',()=>{
    const s=bounce.create(327,solo)
    tick(bounce,s,0,0,140)
    const [ball]=s.balls
    s.balls=[ball]
    for(const i of [1,0]){
      Object.assign(ball,{x:s.p[i].x,y:526,vx:0,vy:410})
      tick(bounce,s)
      assert.ok(ball.vy<0)
    }
    assert.equal(s.net,2)
    for(const saved of [true,false]){
      Object.assign(ball,{x:640,y:615,vx:0,vy:410})
      tick(bounce,s)
      assert.equal(ball.vy<0,saved)
      assert.equal(s.net,0)
    }
  })

  test(mode+' • Beat Street rewards both sustained tails and preserves quick taps',()=>{
    function play(held){
      const s=beat.create(327,solo)
      for(let n=1;n<=425;n++){
        const key=n===384?80:n>384&&held?16:0
        tick(beat,s,key,solo?0:n===384?80:n>384?16:0)
      }
      return s
    }
    const quick=play(false),long=play(true)
    assert.equal(quick.chords,0)
    assert.equal(long.chords,1)
    assert.equal(quick.hit,long.hit)
    assert.equal(long.score-quick.score,60)
  })

  test(mode+' • an early wingmate star saves a wide approach',()=>{
    const s=dragons.create(327,solo),g=s.gates[0]
    s.owner=1;g.x=557
    tick(dragons,s)
    assert.equal(g.opened,true)
    g.x=491;g.y=s.p[1].y-92
    tick(dragons,s)
    assert.equal(s.sent,1)
    assert.equal(s.stars,1)
    assert.equal(g.center,false)
  })

  test(mode+' • dual flashlight banishment banks exactly one quarter repair',()=>{
    const s=night.create(327,solo)
    Object.assign(s.ghosts[0],{x:640,y:345,mode:2})
    tick(night,s,32,32,73)
    assert.equal(s.spark,true)
    Object.assign(s.team[0],{x:s.boxes[0].x,y:s.boxes[0].y})
    tick(night,s,16,0,3)
    assert.equal(s.spark,false)
    assert.ok(s.boxes[0].q>.25&&s.boxes[0].q<.27)
  })

  test(mode+' • synchronized radio locks freeze and release the shadow',()=>{
    const s=haunt.create(327,solo)
    for(const p of s.p)Object.assign(p,{...s.tower,tuning:true,dial:p.goal})
    Object.assign(s.shadow,{state:'stalk',x:s.tower.x-300,y:s.tower.y})
    const before=s.shadow.x
    tick(haunt,s)
    assert.equal(s.syncs,1)
    tick(haunt,s,0,0,120)
    assert.equal(s.shadow.x,before)
    tick(haunt,s,0,0,115)
    assert.ok(s.shadow.x>before)
  })

  test(mode+' • the lion switches refill cloaks and cannot retrigger in the same phase',()=>{
    const s=museum.create(327,solo)
    s.members.forEach((p,i)=>Object.assign(p,{x:i?843:437,y:371,cloak:0}))
    tick(museum,s,0,0,68)
    assert.ok(s.bypass>5.9)
    assert.ok(s.members.every(p=>p.cloak===1))
    tick(museum,s,0,0,810)
    assert.equal(s.bypass,0)
  })

  test(mode+' • the moth needs a firefly and can override an active thorn',()=>{
    const s=fireflies.create(327,solo)
    const target={x0:640,y0:360,phase:0}
    s.moth={...target}
    s.thorns=[{...target,sleep:0}]
    s.fire=[{...target,y0:166}]
    tick(fireflies,s,80)
    assert.ok(s.moth)
    assert.equal(s.score,0)
    tick(fireflies,s,0,0,34)
    s.fire[0].y0=360
    tick(fireflies,s,80)
    assert.equal(s.moth,null)
    assert.ok(s.thorns[0].sleep>3&&s.air>64)
  })

  test(mode+' • cast all six spells, including clockwise pair rules',()=>{
    const s=runes.create(327,solo),dirs=[4,2,8,1]
    const turns=new Set()
    for(let n=0;n<148*120&&!s.end;n++){
      if(s.mode!=='cast'){tick(runes,s);continue}
      const {value,rule,linked}=s.pairs[s.cursor]
      if(rule===3){
        assert.equal(value[linked],(value[1-linked]+1)%4)
        turns.add(s.level)
      }
      const cast=i=>s.locks[i]?0:80|dirs[value[i]]
      tick(runes,s,cast(0),cast(1))
    }
    assert.deepEqual([...turns],[5,6])
    assert.ok(s.end?.win)
    assert.equal(s.cleared,21)
  })
}
