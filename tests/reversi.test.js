import test from 'node:test'
import assert from 'node:assert/strict'
import {createTable,act,computer,targets} from '../tables/base.js'

test('Reversi opens with four black moves and rejects invalid placements',()=>{
  const s=createTable('reversi')
  assert.deepEqual(targets(s),[19,26,37,44])
  const initial=structuredClone(s)
  for(const i of [-1,0,19.5,28,64])assert.equal(act(s,i),false)
  assert.deepEqual(s,initial)
  assert.ok(act(s,19))
  assert.deepEqual(s.points,[4,1])
  assert.equal(s.board[27],1)
  assert.deepEqual(targets(s),[18,20,34])
})

test('every bracketed direction flips, with no wrap across files',()=>{
  const s=createTable('reversi')
  s.board.fill(0)
  s.board[8]=2
  s.board[9]=1
  assert.equal(act(s,7),false)
  s.board.fill(0)
  for(const d of [-9,-8,-7,-1,1,7,8,9]){
    s.board[27+d]=2
    s.board[27+2*d]=1
  }
  assert.ok(act(s,27))
  assert.deepEqual(s.points,[17,0])
  assert.equal(s.result.winner,0)
  assert.deepEqual(targets(s),[])
})

test('a forced pass leaves the mover in control until neither can play',()=>{
  const s=createTable('reversi')
  s.board.fill(1)
  s.board[0]=s.board[7]=0
  s.board[1]=s.board[6]=2
  assert.ok(act(s,0))
  assert.equal(s.turn,0)
  assert.match(s.status,/White passes/)
  assert.deepEqual(targets(s),[7])
  assert.ok(act(s,7))
  assert.deepEqual(s.points,[64,0])
  assert.equal(s.result.winner,0)
})

test('a tied count ends in a draw even with empty squares',()=>{
  const s=createTable('reversi')
  s.board.fill(0)
  s.board[1]=2
  s.board[2]=1
  s.board[61]=s.board[62]=s.board[63]=2
  assert.ok(act(s,0))
  assert.deepEqual(s.points,[3,3])
  assert.equal(s.result.winner,-1)
})

test('computer plays a whole legal match without changing the board during search',()=>{
  const s=createTable('reversi')
  while(!s.result){
    const before=structuredClone(s),i=computer(s)
    assert.deepEqual(s,before)
    assert.ok(targets(s).includes(i))
    assert.ok(act(s,i))
    assert.equal(s.points[0]+s.points[1],s.moves+4)
    assert.ok(s.moves<=60)
  }
  const [a,b]=s.points
  assert.equal(s.result.winner,a===b?-1:Number(b>a))
  assert.equal(computer(s),-1)
})
