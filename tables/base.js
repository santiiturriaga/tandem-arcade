import {startReversi,playReversi,reversiTargets,reversiComputer} from './reversi.js'
import {rng} from '../lib/kit.js'
import {startChess,startDraughts,playPiece,pieceTargets,pieceComputer} from './rulesPieces.js'
let words
export function installWords(module){words=module}

const sizes = {reversi:[8,8],chess:[8,8],draughts:[8,8],four:[7,6],fleet:[8,8],cards:[5,4],words:[4,4]}
const indices = n => Array.from({length:n},(_,i)=>i)
const pick = (list,random) => list[Math.floor(random()*list.length)]
function shuffled(list,random) {
  for (let i=list.length-1; i>0; i--) {
    const j = Math.floor(random()*(i+1))
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
  return list
}

export function createTable(id,seed=1) {
  const [cols,rows] = sizes[id]
  const random = rng(seed)
  const s = {id,seed,cols,rows,turn:0,moves:0,board:Array(cols*rows).fill(0),
    selected:-1,last:-1,points:[0,0],status:'',result:null}
  switch(id) {
    case 'reversi': startReversi(s); break
    case 'chess': startChess(s); break
    case 'draughts': startDraughts(s); break
    case 'words': words.dealWords(s,random); break
    case 'four': Object.assign(s,{line:[],status:'Pick a column'}); break
    case 'cards':
      Object.assign(s,{open:[],matched:s.board,memory:[],status:'Turn over two cards',
        board:shuffled(indices(20).map(i=>i%10+1),random)})
      break
    case 'fleet':
      s.fleets = [placeFleet(random),placeFleet(random)]
      s.shots = [s.board.slice(),s.board.slice()]
      s.status = 'Pick a square to search'
      break
  }
  return s
}

export function targets(s) {
  if (s.result) return []
  switch(s.id) {
    case 'chess': case 'draughts': return pieceTargets(s)
    case 'reversi': return reversiTargets(s)
    case 'four': return drops(s.board)
    case 'words': return words.wordTargets(s)
    case 'cards': return indices(20).filter(i => !s.matched[i] && s.selected !== i)
    case 'fleet': return indices(64).filter(i => !s.shots[s.turn][i])
  }
}

export function act(s,i) {
  if (s.result || !Number.isInteger(i) || i>=s.board.length || i<(s.id==='words' ? -2 : 0)) return false
  let changed
  switch(s.id) {
    case 'chess': case 'draughts': changed=playPiece(s,i); break
    case 'reversi': changed=playReversi(s,i); break
    case 'four': return drop(s,i%7)
    case 'words': changed=words.playWord(s,i); break
    case 'cards': changed=flip(s,i); break
    case 'fleet': changed=search(s,i); break
  }
  if (changed && i>=0) s.last=i
  if (s.result) s.status = s.result.detail
  return changed
}

export function computer(s) {
  if (s.result) return -1
  const random = rng((s.seed|0)^Math.imul(s.moves+1,0x9e3779b1))
  switch(s.id) {
    case 'chess': case 'draughts': return pieceComputer(s,random)
    case 'reversi': return reversiComputer(s)
    case 'four': return fourComputer(s,random)
    case 'words': return words.wordComputer(s)
    case 'cards': return cardComputer(s,random)
    case 'fleet': return fleetComputer(s,random)
  }
}

function landing(board,col) {
  for (let i=35+col; i>=0; i-=7) if (!board[i]) return i
  return -1
}
function drops(board) {
  return [3,2,4,1,5,0,6].map(col => landing(board,col)).filter(i=>i>=0)
}
function lineAt(board,i) {
  for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
    const line = [i]
    for (const d of [-1,1]) {
      let x = i%7 + dx*d, y = Math.floor(i/7) + dy*d
      while (x>=0 && x<7 && y>=0 && y<6 && board[y*7+x] === board[i]) {
        line.push(y*7+x)
        x+=dx*d
        y+=dy*d
      }
    }
    if (line.length>=4) return line
  }
  return []
}
function drop(s,col) {
  const i = landing(s.board,col)
  if (i<0) return false
  s.board[i]=s.turn+1
  s.last=i
  s.moves++
  s.line = lineAt(s.board,i)
  if (s.line.length) {
    s.points[s.turn]++
    s.result = {winner:s.turn,detail:'Four in a row'}
  } else if (s.moves===42) s.result = {winner:-1,detail:'Board full'}
  s.status = s.result?.detail || 'Dropped in column '+(col+1)
  s.turn ^= 1
  return true
}
function fourComputer(s,random) {
  const board = [...s.board]
  function score(i,p,depth) {
    board[i] = p
    let value = (3-Math.abs(i%7-3))*.1
    if (lineAt(board,i).length) value = 100+depth
    else if (depth) {
      let reply = -Infinity
      for (const j of drops(board)) {
        reply = Math.max(reply,score(j,3-p,depth-1))
        if (reply>=100) break
      }
      if (Number.isFinite(reply)) value -= reply
    }
    board[i] = 0
    return value
  }
  return drops(board).map(i=>({i,v:score(i,s.turn+1,3)+random()*.08})).sort((a,b)=>b.v-a.v)[0].i
}

function flip(s,i) {
  if (s.matched[i] || s.selected===i) return false
  s.memory = [...s.memory.filter(j=>j!==i),i].slice(-8)
  if (s.selected<0) {
    s.selected = i
    s.open = [i]
    s.status = 'Find the other '+s.board[i]
    return true
  }
  const first = s.selected
  s.selected = -1
  s.moves++
  if (s.board[first] === s.board[i]) {
    s.matched[first] = s.matched[i] = s.turn+1
    s.memory = s.memory.filter(j=>!s.matched[j])
    s.open = []
    s.points[s.turn]++
    s.status = 'A pair! Go again'
    if (s.matched.every(Boolean)) {
      const [a,b] = s.points
      s.result = {winner:a===b ? -1 : Number(b>a),detail:'All ten pairs found'}
    }
  } else {
    s.open = [first,i]
    s.status = 'No match · Turn changes'
    s.turn ^= 1
  }
  return true
}
function cardComputer(s,random) {
  // Only compare remembered faces. Unknown cards are equally likely choices.
  const known = s.memory.find(i=>s.selected>=0 ?
    i!==s.selected && s.board[i]===s.board[s.selected] :
    s.memory.some(j=>i!==j && s.board[i]===s.board[j]))
  if (known != null) return known
  const legal = targets(s)
  return pick(legal.filter(i=>!s.memory.includes(i)),random) ?? pick(legal,random)
}

const sea = indices(64)
const adjacent = sea.map(i=>sea.filter(j=>Math.abs(i%8-j%8)+Math.abs((i>>3)-(j>>3))===1))
const lengths = [4,3,3,2,2]
const placements = lengths.map(size => sea.flatMap(i => {
  const spans = []
  if (i%8+size<=8) spans.push(indices(size).map(k=>i+k))
  if ((i>>3)+size<=8) spans.push(indices(size).map(k=>i+8*k))
  return spans
}))
function placeFleet(random,ships=[],blocked=new Set()) {
  if (ships.length===lengths.length) return ships
  const allowed = placements[ships.length].filter(ship=>ship.every(i=>!blocked.has(i)))
  for (const ship of shuffled(allowed,random)) {
    const next = new Set(blocked)
    for (const i of ship) {
      next.add(i)
      for (const j of adjacent[i]) next.add(j)
    }
    const fleet = placeFleet(random,[...ships,[...ship]],next)
    if (fleet) return fleet
  }
}
function search(s,i) {
  const grid = s.shots[s.turn]
  if (grid[i]) return false
  const ship = s.fleets[1-s.turn].find(cells=>cells.includes(i))
  const name = 'ABCDEFGH'[i%8]+(1+(i>>3))
  grid[i] = ship ? 2 : 1
  s.status = name+(ship ? ' · Hit' : ' · Miss')
  if (ship) {
    s.points[s.turn]++
    if (ship.every(j=>grid[j]===2)) {
      for (const j of ship) grid[j]=3
      s.status = name+' · Ship sunk ('+ship.length+')'
    }
    if (s.points[s.turn]===14) s.result={winner:s.turn,detail:'All five ships sunk'}
  }
  s.moves++
  s.turn ^= 1
  s.board = [...s.shots[s.turn]]
  return true
}
function fleetComputer(s,random) {
  const grid = s.shots[s.turn]
  const legal = targets(s).filter(i=>!adjacent[i].some(j=>grid[j]===3))
  const near = legal.filter(i=>adjacent[i].some(j=>grid[j]===2))
  const even = legal.filter(i=>(i%8+(i>>3))%2===0)
  return pick(near.length ? near : even.length ? even : legal,random)
}
