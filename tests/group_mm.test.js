import test from 'node:test'
import assert from 'node:assert/strict'
import {create,update,ready} from '../mystery/game.js'
import {stationFront,walkable} from '../mystery/floor.js'
import {perspective} from '../mystery/group.js'
import {guard,shelf} from '../mystery/study.js'
import {solveMechanism} from '../mystery/mechanisms.js'
import {teammate} from '../mystery/teammate.js'
import {unpack} from '../lib/input.js'

const tap={ap:true,a:true},back={bp:true,b:true}
function step(s,keys={},frames=1){
  const inputs=s.p.map((_,i)=>({...unpack(0),...keys[i]}))
  for(let i=0;i<frames;i++)update(s,inputs,1/120,()=>{})
}
function begin(n){
  const s=create(142,false,n)
  step(s,{[n-1]:tap});step(s,{},40);step(s,{[n-1]:tap})
  assert.equal(s.view,'walk')
  return s
}
function atTable(s,i,k,d){
  const [x,z]=s.benches[k],dir=stationFront(s,k)
  Object.assign(s.p[i],{x,z:z+dir*d,yaw:dir>0?0:Math.PI})
}
for(const n of [3,8]){
  const a=n-1,b=n-2
  test(n+' investigators can interview, browse and move independently',()=>{
    const s=begin(n)
    assert.equal(s.p.length,n)
    assert.ok(s.p.every(p=>walkable(p.x,p.z,s)))
    assert.equal(new Set(s.p.map(p=>[p.x,p.z].join())).size,n)
    const [x,z]=s.witnesses[0]
    Object.assign(s.p[a],{x,z:z-Math.sign(z)})
    step(s,{[a]:tap,[b]:back})
    assert.equal(perspective(s,a).view,'witness')
    assert.equal(perspective(s,b).view,'book')
    step(s,{0:{y:-1,look:[.1,0]}},42)
    assert.ok(s.p[0].z<4)
    step(s,{[a]:back,[b]:back})
    assert.ok(s.pressed[0]);assert.equal(perspective(s,b).view,'walk')
  })
  test(n+' players use the closest pair, restrict observers and solve mirrors',()=>{
    const s=begin(n),k=s.tasks.indexOf(1)
    atTable(s,0,k,1.47);atTable(s,a,k,1);atTable(s,b,k,1.22)
    step(s,{0:tap})
    assert.deepEqual(s.tables[k].pair,[a,b])
    step(s,{},60)
    const before=[...s.tables[k].clue.turns]
    step(s,{0:{x:1,bp:true}})
    assert.deepEqual(s.tables[k].clue.turns,before)
    assert.equal(perspective(s,0).view,'walk')
    const keys={KeyD:{x:1},KeyA:{x:-1},ArrowLeft:{x:-1},ArrowRight:{x:1},Space:tap}
    for(let count=0;count<1600&&!s.found[k];count++){
      const [left,right]=solveMechanism(s.tables[k])
      step(s,{[a]:keys[left],[b]:keys[right]})
    }
    assert.equal(s.found[k],true)
    assert.equal(s.score,400)
    assert.equal(perspective(s,a).view,'evidence')
    assert.equal(perspective(s,b).view,'evidence')
  })
  test(n+' investigators coordinate the guard and reader then vote unanimously',()=>{
    const s=begin(n)
    s.found.fill(true);s.talk.fill(true)
    Object.assign(s.p[a],{x:guard.x,z:guard.z+1})
    Object.assign(s.p[b],{x:shelf.x,z:shelf.z+1})
    step(s,{[a]:tap})
    step(s,{[a]:{a:true},[b]:tap})
    assert.equal(perspective(s,a).owner,b)
    assert.equal(perspective(s,b).view,'books')
    assert.equal(perspective(s,0).view,'walk')
    step(s,{[a]:{a:true}},40)
    for(let i=0;i<s.study.target;i++){
      step(s,{[a]:{a:true},[b]:{x:1}})
      step(s,{[a]:{a:true}})
    }
    step(s,{[a]:{a:true},[b]:tap})
    assert.ok(s.study.solved)
    assert.ok(!ready(s))
    s.pressed.fill(true,0,Math.min(n-2,s.cast.length))
    assert.ok(ready(s))
    step(s,{0:back});step(s,{},30);step(s,{0:tap})
    assert.equal(s.page,2)
    const vote=(count,action)=>Array.from({length:count},()=>action)
    for(const index of [s.killer,s.reasons.indexOf(0)]){
      step(s,{},35)
      for(let j=0;j<index;j++){
        step(s,vote(n,{x:1}));step(s)
      }
      const before=s.view
      step(s,vote(n-1,tap))
      assert.equal(s.view,before)
      step(s,{[a]:tap})
      assert.notEqual(s.view,before)
    }
    assert.equal(s.view,'solved')
    step(s,{},40);step(s,{[a]:tap})
    assert.ok(s.end.win)
  })
}
test('two separate tables run together, cancellation is scoped to the table',()=>{
  const s=begin(8),k=s.tasks.indexOf(1),l=s.tasks.indexOf(7)
  for(const [i,j] of [[2,k],[6,l]]){
    atTable(s,i,j,1);atTable(s,i+1,j,1.3)
  }
  step(s,{2:tap,7:tap});step(s,{},70)
  assert.equal(Object.keys(s.tables).length,2)
  step(s,{2:back,7:{y:-1},6:{x:1}})
  assert.equal(s.tables[k],undefined)
  assert.ok(s.tables[l].clue.ball.ty<0&&s.tables[l].clue.ball.tx>0)
  assert.equal(perspective(s,3).view,'walk')
  assert.equal(perspective(s,7).view,'puzzle')
})
test('the six additional investigators each cost just three mesh draws',()=>{
  for(let i=2;i<8;i++){
    const actor=teammate(i)
    actor.animate(1,.2,true)
    let count=0
    actor.root.traverse(o=>{if(o.isMesh){count++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))}})
    assert.equal(count,3)
  }
})

test('the guard can release early while a separate team keeps their puzzle',()=>{
  const s=begin(8),k=0
  for(const kind of [1,7])s.found[s.tasks.indexOf(kind)]=true
  atTable(s,4,k,1.05);atTable(s,5,k,1.25)
  Object.assign(s.p[6],{x:guard.x,z:guard.z+1})
  step(s,{4:tap,6:tap})
  Object.assign(s.p[7],{x:shelf.x,z:shelf.z+1})
  step(s,{6:{a:true},7:tap})
  assert.equal(perspective(s,6).owner,7)
  step(s,{},145)
  assert.equal(s.study.guard,-1)
  assert.equal(perspective(s,7).view,'walk')
  assert.ok(s.p[7].z>34)
  assert.deepEqual(s.tables[k].pair,[4,5])
})
