import test from 'node:test'
import assert from 'node:assert/strict'
import {startKalah,playKalah,kalahTargets,kalahComputer} from '../tables/kalah.js'

function game(){
  const s={board:Array(12),moves:0,last:-1,turn:0,result:null}
  startKalah(s)
  return s
}

test('Kalah opens south with four per pit and rejects out-of-turn or empty pits',()=>{
  const s=game(),before=structuredClone(s)
  assert.deepEqual(s.board,Array(12).fill(4))
  assert.deepEqual(kalahTargets(s),[6,7,8,9,10,11])
  for(const i of [-1,0,5,6.5,'7',12,13])assert.equal(playKalah(s,i),false)
  assert.deepEqual(s,before)
  assert.ok(playKalah(s,8))
  assert.deepEqual(s.sow,[9,10,11,12])
  assert.deepEqual(s.points,[1,0])
  assert.equal(s.turn,0)
  assert.equal(playKalah(s,8),false)
  assert.ok(playKalah(s,11))
  assert.deepEqual(s.sow,[12,5,4,3,2])
  assert.equal(s.turn,1)
  assert.deepEqual(kalahTargets(s),[0,1,2,3,4,5])
})

test('both directions skip the other store even on repeated laps',()=>{
  for(const side of [0,1]){
    const s=game(),from=side?0:11
    s.turn=side
    s.board.fill(1)
    s.board[from]=27
    playKalah(s,from)
    assert.deepEqual(s.points,side?[0,3]:[3,0])
    assert.equal(s.turn,side)
    assert.equal(s.board[from],2)
    assert.equal(s.sow.includes(13-side),false)
  }
})

test('capture requires an empty home pit and a nonempty opposite pit',()=>{
  for(const [from,to,across] of [[7,8,2],[4,3,9]]){
    for(const [home,away,take] of [[0,4,5],[0,0,0],[1,4,0]]){
      const s=game(),side=Number(from<6)
      s.turn=side
      s.board[from]=1
      s.board[to]=home
      s.board[across]=away
      playKalah(s,from)
      assert.equal(s.capture,take)
      assert.equal(s.points[side],take)
      assert.equal(s.board[across],take?0:away)
      assert.equal(s.board[to],take?0:home+1)
      assert.equal(s.turn,1-side)
    }
  }
})

test('empty row ends play even after store landing or capture, sweeping to the owner',()=>{
  const s=game()
  s.board.fill(0)
  s.board[11]=1
  s.board[0]=5
  s.points=[23,19]
  playKalah(s,11)
  assert.deepEqual(s.points,[24,24])
  assert.equal(s.result.winner,-1)
  assert.ok(!s.board.some(Boolean))
  const t=game()
  t.board=[0,0,3,0,0,0,2,1,0,0,0,0]
  t.points=[21,21]
  playKalah(t,7)
  assert.equal(t.capture,4)
  assert.deepEqual(t.points,[27,21])
  assert.equal(t.result.winner,0)
})

test('computer plays a legal match, preserving all 48 beads and leaving search inputs intact',()=>{
  const s=game()
  while(!s.result){
    const before=structuredClone(s),i=kalahComputer(s)
    assert.deepEqual(s,before)
    assert.ok(kalahTargets(s).includes(i))
    assert.ok(playKalah(s,i))
    assert.equal([...s.board,...s.points].reduce((a,b)=>a+b),48)
    assert.ok(s.moves<300)
  }
  assert.equal(s.points[0]+s.points[1],48)
  assert.deepEqual(kalahTargets(s),[])
  assert.equal(kalahComputer(s),-1)
  assert.equal(playKalah(s,6),false)
})
