import {Chess} from 'chess.js'

const square = i => 'abcdefgh'[i%8] + (8-(i>>3))
const cell = name => (8-Number(name[1]))*8 + name.charCodeAt(0)-97
const pieceValue = {p:1,n:3,b:3,r:5,q:9,k:100}
const position = fen => fen.split(' ').slice(0,4).join(' ')
function record(s, game) {
  s.fen = game.fen()
  s.history.push(position(s.fen))
  s.board = game.board().flat().map(p => p ? p.color+p.type.toUpperCase() : '')
}
export function startChess(s) {
  s.captured = []
  s.history = []
  s.status = 'White to move'
  record(s, new Chess())
}
let lastFen, moves
function chessMoves(s) {
  if (s.fen !== lastFen) {
    moves = new Chess(s.fen).moves({verbose:true})
      .filter(m => !m.promotion || m.promotion === 'q')
      .map(m => ({...m, start:cell(m.from), end:cell(m.to)}))
    lastFen = s.fen
  }
  return moves
}
function jumps(board, turn, forced) {
  const steps = [], captures = []
  board.forEach((piece,start) => {
    if (!piece || (piece-1)%2 !== turn || (forced>=0 && start !== forced)) return
    for (const dy of piece>2 ? [-1,1] : [turn ? 1 : -1]) for (const dx of [-1,1]) {
      const d = 8*dy+dx, near = start+d
      if (Math.abs(start%8 - near%8) !== 1 || near < 0 || near >= 64) continue
      if (!board[near]) steps.push({start,end:near})
      else if ((board[near]-1)%2 !== turn) {
        const end = near+d
        if (Math.abs(start%8-end%8) === 2 && board[end] === 0) captures.push({start,end,over:near})
      }
    }
  })
  return captures.length || forced>=0 ? captures : steps
}
export function startDraughts(s) {
  s.board = s.board.map((_,i) => ((i%8 + (i>>3))%2 ? i<24 ? 2 : i>=40 ? 1 : 0 : 0))
  Object.assign(s,{captured:[],forced:-1, quiet:0, history:[s.board.join('')+'0'], status:'Move diagonally forward'})
}
function choices(s) {
  return s.id === 'chess' ? chessMoves(s) : jumps(s.board,s.turn,s.forced)
}
export function pieceTargets(s) {
  const all = choices(s)
  return s.selected < 0 ? [...new Set(all.map(m => m.start))] :
    all.filter(m => m.start === s.selected).map(m => m.end)
}
function chessPlay(s,m) {
  const game = new Chess(m.after)
  if (m.captured) {
    s.captured.push((s.turn ? 'w' : 'b') + m.captured.toUpperCase())
    s.points[s.turn] += pieceValue[m.captured]
  }
  if (m.captured || m.piece === 'p') s.history = []
  record(s, game)
  s.status = m.san + (game.inCheck() ? ' · Check' : '')
  if (game.isCheckmate()) s.result = {winner:s.turn,detail:'Checkmate · '+m.san}
  else if (game.isStalemate()) s.result = {winner:-1,detail:'Stalemate'}
  else if (game.isInsufficientMaterial()) s.result = {winner:-1,detail:'Insufficient material'}
  else if (game.isDrawByFiftyMoves()) s.result = {winner:-1,detail:'Fifty-move rule'}
  else if (s.history.filter(p => p === position(s.fen)).length >= 3)
    s.result = {winner:-1,detail:'Threefold repetition'}
  s.turn ^= 1
  s.moves++
}
function draughtsPlay(s,m) {
  const piece = s.board[m.start]
  const crown = piece<=2 && (m.end<8 || m.end>=56)
  s.board[m.start] = 0
  s.board[m.end] = piece + (crown ? 2 : 0)
  s.forced = -1
  if (m.over != null) {
    s.captured.push(s.board[m.over])
    s.board[m.over] = 0
    s.points[s.turn]++
    if (!crown && jumps(s.board,s.turn,m.end).length) {
      s.selected = s.forced = m.end
      s.status = 'Jump again with this piece'
      return
    }
  }
  if (piece <= 2 || m.over != null) { s.quiet=0; s.history=[] }
  else s.quiet++
  s.turn ^= 1
  s.moves++
  const key = s.board.join('')+s.turn
  s.history.push(key)
  const next = choices(s)
  s.status = (crown ? 'Crowned · ' : '')+(next[0]?.over != null ? 'Capture required' : 'Choose a piece')
  if (!next.length) s.result = {winner:1-s.turn, detail:'No legal moves'}
  else if (s.quiet >= 80 || s.history.filter(p => p === key).length >= 3)
    s.result = {winner:-1,detail:s.quiet >= 80 ? 'No progress' : 'Threefold repetition'}
}
export function playPiece(s,i) {
  const all = choices(s)
  const move = all.find(m => m.start === s.selected && m.end === i)
  if (move) {
    s.selected = -1
    if (s.id === 'chess') chessPlay(s,move)
    else draughtsPlay(s,move)
  } else if (s.forced >= 0) return false
  else if (s.selected === i) s.selected = -1
  else if (all.some(m => m.start === i)) s.selected = i
  else return false
  return true
}
function chessScore(m) {
  if (m.san.endsWith('#')) return 10000
  const after = new Chess(m.after)
  const danger = after.isAttacked(m.to,after.turn())
  const risk = danger ? pieceValue[m.promotion || m.piece] - (after.isAttacked(m.to,m.color) ? 1 : 0) : 0
  const center = 7-Math.abs(m.end%8-3.5)-Math.abs((m.end>>3)-3.5)
  return (pieceValue[m.captured] || 0) + (m.promotion ? 8 : 0) - risk +
    (m.san.startsWith('O-O') ? 1 : 0) + (after.inCheck() ? .4 : 0) + center*.04
}
function draughtsScore(s,move,depth) {
  const t = {...s,board:s.board.slice(),history:s.history.slice(),points:[...s.points],captured:[...s.captured]}
  draughtsPlay(t,move)
  if (t.result) return t.result.winner === -1 ? 0 : 100+depth
  const gain = (move.over != null ? (s.board[move.over]>2 ? 1.6 : 1) : 0)
    + (t.board[move.end] !== s.board[move.start] ? .6 : 0)
  if (!depth) return gain
  return gain + (s.turn === t.turn ? 1 : -1)*Math.max(...choices(t).map(m => draughtsScore(t,m,depth-1)))
}
export function pieceComputer(s,random) {
  let best, top = -Infinity
  for (const m of choices(s)) {
    if (s.selected >= 0 && m.start !== s.selected) continue
    const score = (s.id === 'chess' ? chessScore(m) : draughtsScore(s,m,3)) + random()*.16
    if (score > top) { best=m; top=score }
  }
  return s.selected < 0 ? best.start : best.end
}
