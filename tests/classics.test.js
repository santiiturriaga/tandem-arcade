import test from 'node:test'
import assert from 'node:assert/strict'
import {createTable,act,computer,targets,wordHint} from '../tables/rules.js'

function play(s,...cells) {
  for (const i of cells) assert.equal(act(s,i),true,s.id+' click '+i+' · '+s.status)
}

test('chess validates opening moves, mate and threefold repetition',()=>{
  const s = createTable('chess',2)
  assert.equal(s.board[60],'wK')
  assert.equal(act(s,4),false)
  play(s,53)
  assert.deepEqual(targets(s).sort(),[37,45])
  assert.equal(act(s,38),false)
  play(s,45,12,28,54,38,3,39)
  assert.equal(s.result.winner,1)
  assert.match(s.result.detail,/Checkmate/)
  const t = createTable('chess',3)
  for (let n=0;n<2;n++) play(t,62,45,6,21,45,62,21,6)
  assert.deepEqual(t.result,{winner:-1,detail:'Threefold repetition'})
})

test('chess handles castling, en passant, and automatic promotion',()=>{
  const castle = createTable('chess')
  play(castle,52,36,12,28,62,45,1,18,61,34,6,21,60,62)
  assert.deepEqual(castle.board.slice(60),['','wR','wK',''])
  const pass = createTable('chess')
  play(pass,52,36,8,16,36,28,11,27,28,19)
  assert.equal(pass.board[27],'')
  assert.equal(pass.points[0],1)
  const promo = createTable('chess')
  promo.fen='7k/P7/8/8/8/8/8/7K w - - 0 1'
  play(promo,8,0)
  assert.equal(promo.board[0],'wQ')
})

test('draughts forces the entire jump, crowns, and allows backward king moves',()=>{
  const s = createTable('draughts')
  s.board.fill(0)
  s.board[40]=s.board[46]=1
  s.board[33]=s.board[19]=2
  assert.deepEqual(targets(s),[40])
  play(s,40,26)
  assert.equal(s.turn,0)
  assert.deepEqual(targets(s),[12])
  assert.equal(act(s,46),false)
  play(s,12)
  assert.equal(s.result.winner,0)
  assert.equal(s.points[0],2)
  const t = createTable('draughts')
  t.board.fill(0)
  t.board[17]=1
  t.board[10]=t.board[12]=2
  play(t,17,3)
  assert.equal(t.board[3],3)
  assert.equal(t.turn,1)
  play(t,12,21,3)
  assert.ok(targets(t).includes(10))
})

test('four respects gravity, prevents overflow, blocks threats, and finds diagonal wins',()=>{
  const s = createTable('four')
  play(s,0,7,14,21,28,35)
  assert.equal(act(s,0),false)
  const t = createTable('four')
  play(t,0,6,1,6,2)
  assert.equal(computer(t)%7,3)
  play(t,6,3)
  assert.equal(t.result.winner,0)
  const d = createTable('four')
  play(d,0,1,1,2,3,2,2,3,5,3,3)
  assert.deepEqual(d.line.sort(),[17,23,29,35])
})

test('words permits diagonal paths, undo and passes, scores once, gives each player five turns',()=>{
  const s = createTable('words',76)
  assert.equal(wordHint(s).length,2)
  s.board = [...'CXXXOAXXDXTXEXXS']
  play(s,0)
  assert.equal(act(s,15),false)
  play(s,5)
  assert.equal(act(s,0),false)
  play(s,5)
  assert.deepEqual(s.path,[0])
  play(s,5,10,15,-1)
  assert.deepEqual(s.found,['CATS'])
  play(s,0,5,10,15,-1)
  assert.equal(s.turn,1)
  assert.equal(s.moves,1)
  play(s,-2,0,4,8,12,-1)
  assert.deepEqual(s.points,[4,4])
  play(s,0,5,10,-1)
  for(let i=0;i<7;i++) play(s,-1)
  assert.equal(s.result.winner,0)
  assert.equal(s.moves,10)
})

test('cards keeps a miss visible until the next flip and awards another turn for a pair',()=>{
  const s = createTable('cards',11)
  const other = s.board.findIndex(v=>v!==s.board[0])
  const pair = s.board.lastIndexOf(s.board[0])
  play(s,0,other)
  assert.deepEqual(s.open,[0,other])
  play(s,pair)
  assert.deepEqual(s.open,[pair])
  assert.equal(computer(s),0)
  play(s,0)
  assert.deepEqual(s.points,[0,1])
  assert.equal(s.turn,1)
  assert.equal(act(s,pair),false)
})

test('fleet places complete ships, tracks outgoing guesses and marks entire sunk vessels',()=>{
  const s = createTable('fleet',42)
  for(const fleet of s.fleets) {
    assert.equal(new Set(fleet.flat()).size,17)
    assert.deepEqual(fleet.map(ship=>ship.length),[5,4,3,3,2])
  }
  const water = targets(s).filter(i=>!s.fleets[0].flat().includes(i))
  for(const i of s.fleets[1].flat()) {
    play(s,i)
    if (s.result) break
    play(s,water.pop())
    assert.equal(act(s,i),false)
  }
  assert.equal(s.result.winner,0)
  assert.equal(s.shots[0].filter(v=>v===3).length,17)
})

test('computer choices do not depend on unrevealed ships or card faces',()=>{
  const fleet = createTable('fleet',9)
  const [bow] = fleet.fleets[1][0]
  play(fleet,bow,0)
  const next = computer(fleet)
  fleet.fleets = [[],[]]
  assert.equal(computer(fleet),next)
  const cards = createTable('cards',19)
  play(cards,0)
  const expected = computer(cards)
  cards.board = cards.board.map((v,i)=>i ? cards.board[0] : v)
  assert.equal(computer(cards),expected)
})

for(const id of ['chess','draughts','four','words','cards','fleet','kalah']) {
  test(id+' computer finishes a deterministic round across JSON snapshots',()=>{
    let s = createTable(id,1)
    assert.deepEqual(s,createTable(id,1))
    for(const i of [1.1,NaN,undefined,null,-3,s.board.length]) assert.equal(act(s,i),false)
    for(let clicks=0; !s.result && clicks<600; clicks++) {
      const before = JSON.stringify(s)
      const action = computer(s)
      assert.equal(JSON.stringify(s),before)
      s = JSON.parse(before)
      play(s,action)
    }
    assert.ok(s.result)
    assert.deepEqual(targets(s),[])
    assert.equal(act(s,0),false)
  })
}
