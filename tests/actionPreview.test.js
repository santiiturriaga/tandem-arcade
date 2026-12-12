import test from 'node:test'
import assert from 'node:assert/strict'
import {actionPreview} from '../lib/actionPreview.js'
import * as starhold from '../games/starhold.js'
import * as undertow from '../games/undertow.js'
import * as rollmate from '../games/rollmate.js'

const right={x:1,y:0},stop={x:0,y:0},dt=1/120
for(const [game,field,blocked,wall] of [[starhold,'pilots','stun',1249],[undertow,'divers','down',1225]]){
  test(game.meta.id+' previews local motion, respects walls and reconciles on release',()=>{
    const s=game.create(2,false,5),original=structuredClone(s)
    const preview=actionPreview(game.meta.id,3),p=s[field][3]
    const sim=structuredClone(s)
    game.update(sim,[stop,stop,stop,right,stop],dt,()=>{})
    let frame=preview(s,right,dt)
    assert.equal(frame[field][3].x,sim[field][3].x)
    assert.ok(frame[field][3].x>p.x)
    assert.equal(frame[field][1],s[field][1])
    for(let i=0;i<240;i++)frame=preview(s,right,dt)
    const x=frame[field][3].x
    assert.ok(x-p.x<=155)
    assert.ok(Math.abs(preview(s,stop,dt)[field][3].x-x)<4)
    for(let i=0;i<180;i++)frame=preview(s,stop,dt)
    assert.equal(frame,s)
    assert.deepEqual(s,original)
    p.x=wall-.5
    for(let i=0;i<12;i++)frame=preview(s,right,dt)
    assert.equal(frame[field][3].x,wall)
    p[blocked]=1
    assert.equal(preview(s,right,dt),s)
    p[blocked]=0
    assert.equal(preview(s,stop,dt),s)
  })
}
test('Rollmate previews only the guest pair and clears on course transition',()=>{
  for(const size of [2,4,5]){
    const s=rollmate.create(4,false,size),original=structuredClone(s)
    const preview=actionPreview('rollmate',size-1)
    const frame=preview(s,right,dt)
    assert.ok((frame.lanes?.at(-1)??frame).x>(s.lanes?.at(-1)??s).x)
    if(s.lanes)assert.equal(frame.lanes[0],s.lanes[0])
    assert.deepEqual(s,original)
    s.transition=1
    assert.equal(preview(s,right,dt),s)
  }
  assert.equal(actionPreview('other',1),null)
})
