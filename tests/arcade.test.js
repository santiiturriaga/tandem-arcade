import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync,existsSync } from 'node:fs'
import { unpack } from '../lib/input.js'
import { rng } from '../lib/kit.js'
const games=readdirSync(new URL('../games/',import.meta.url)).filter(x=>x.endsWith('.js'))
const expected=process.env.GAME_COUNT?Number(process.env.GAME_COUNT):31
test('complete arcade',()=>assert.equal(games.length,expected))
test('input byte preserves both edges',()=>{
  assert.deepEqual(unpack(2|4|16|32|64|128),{x:1,y:-1,a:true,b:true,ap:true,bp:true})
  assert.deepEqual(unpack(1|8|32),{x:-1,y:1,a:false,b:true,ap:false,bp:false})
})
const noSound=()=>{}
for(const file of games){
  const id=file.slice(0,-3)
  const {meta,create,update,draw}=await import('../games/'+file)
  test(id+' has an gameplay capture and game contract',()=>{
    assert.equal(meta.id,id)
    assert.ok(existsSync(new URL('../public/shots/'+id+'.webp',import.meta.url)))
    for(const x of ['title','goal','controls','tip'])assert.ok(meta[x]?.length)
    assert.ok(['Action','Adventure','Puzzle','Sports','Survival','Party'].includes(meta.genre))
    assert.ok(meta.target>0)
    assert.equal(typeof draw,'function')
  })
  for(const solo of [false,true])test(id+' '+(solo?'solo':'duo')+' synchronized replay',()=>{
    const seed=0x99a97a83
    const left=create(seed,solo),right=create(seed,solo)
    const random=rng(seed)
    const control=()=>[0,1,2,4,8,5,6,9,10][Math.floor(random()*9)]|(random()<.5?16:0)|(random()<.17?32:0)
    let p=0,q=0
    for(let n=0;n<120*100&&!left.end;n++){
      const a=n%17?p:control(),b=n%19?q:control()
      const k1=a|((a&~p&48)<<2),k2=b|((b&~q&48)<<2)
      for(const s of [left,right])update(s,[unpack(k1),unpack(k2)],1/120,noSound)
      p=a;q=b
      if(n%600===0) {
        assert.ok(Number.isFinite(left.score))
        assert.equal(JSON.stringify(left),JSON.stringify(right))
      }
    }
    assert.ok(left.t>0)
    assert.ok(Number.isFinite(left.score))
    assert.deepEqual(left,right)
    if(left.end)assert.ok(left.end.title&&left.end.detail)
  })
}
