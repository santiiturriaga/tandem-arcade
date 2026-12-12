import test from 'node:test'
import assert from 'node:assert/strict'
import {create,ready,update} from '../mystery/game.js'
import {fileNumber} from '../mystery/cases.js'
import {returnsResult} from '../mystery/returns.js'
import {unpack} from '../lib/input.js'

test('Lost & Found • two necessary clues identify a single owner in all 70 files',()=>{
  const files=new Set(),items=new Set()
  for(let seed=0;seed<1600;seed++){
    const s=create(seed,true)
    files.add(fileNumber(s))
    assert.deepEqual(create(seed,false,8).desk,s.desk)
    const {claims}=s.desk
    assert.equal(claims.length,3)
    assert.equal(new Set(claims.map(c=>c.owner)).size,3)
    assert.equal(new Set(claims.map(c=>c.item)).size,3)
    for(const {item,owner,clues:[a,b]} of claims){
      items.add(item)
      assert.ok(a.fits.length>=2&&b.fits.length>=2)
      assert.deepEqual(a.fits.filter(i=>b.fits.includes(i)),[owner])
    }
  }
  assert.equal(items.size,35)
  assert.equal(files.size,70)
})

const up={y:-1},forward={x:1},act={ap:true},back={bp:true}
function step(s,keys={},frames=1){
  for(let f=0;f<frames;f++)update(s,s.p.map((_,i)=>({...unpack(),...keys[i]})),1/120,()=>{})
}
for(const size of [1,2,3,8])test('Lost & Found • '+size+' player(s) share returns without changing accusations or score',()=>{
  const s=create(131,size===1,size),i=size-1
  s.view='walk'
  const tap=key=>{step(s,{[i]:key});step(s)}
  tap(back)
  step(s,{},25)
  const panel=s.panels?.[i]||s
  tap(up)
  assert.equal(panel.page,3)
  tap(act)
  assert.equal(s.desk.errors,0)
  assert.equal(s.desk.returned,0)
  s.talk.fill(true)
  const moveTo=owner=>{
    for(let n=0;n<s.cast.length&&panel.focus!==owner;n++)tap(forward)
    assert.equal(panel.focus,owner)
  }
  if(size===2){
    moveTo((s.desk.claims[0].owner+1)%s.cast.length)
    tap(act)
    assert.equal(s.desk.errors,1)
    assert.ok(panel.flash>0)
    step(s,{},40)
  }
  if(s.panels){
    step(s,{0:back});step(s,{},25);step(s,{0:up});step(s)
    assert.equal(s.panels[0].page,3)
    s.panels[0].focus=s.desk.claims[0].owner
  }
  for(const [j,claim] of s.desk.claims.entries()){
    moveTo(claim.owner)
    step(s,{[i]:act,...(j===0?{0:act}:{})})
    assert.equal(s.desk.returned,j+1)
    assert.equal(s.desk.errors,Number(size===2))
    step(s,{},45)
  }
  assert.match(returnsResult(s),size===2?/3\/3/:/first try/)
  assert.equal(s.score,0)
  assert.ok(!ready(s))
  s.study.solved=true;s.found.fill(true);s.pressed.fill(true)
  assert.ok(ready(s))
  tap(up)
  assert.equal(panel.page,0)
  tap(act)
  assert.equal(s.page,2)
  assert.equal(s.view,'book')
  assert.equal(s.attempts,0)
})
