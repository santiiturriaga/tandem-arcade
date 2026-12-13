import {Chess} from 'chess.js'

export const MIN_ELO = 200
export const ENGINE_MIN_ELO = 1320
export const MAX_ELO = 3190
export const STOCKFISH_NOTICE = './stockfish/index.html'

const cell = name => (8 - Number(name[1])) * 8 + name.charCodeAt(0) - 97

// Below the engine floor, progressively replace recommendations with legal
// alternatives. This is a casual difficulty curve, not a calibrated rating.
function pick(moves, best, elo) {
  const chance = .85 * (ENGINE_MIN_ELO - elo) / (ENGINE_MIN_ELO - MIN_ELO)
  if (chance <= 0 || moves.length === 1 || Math.random() >= chance) return best
  const others = moves.filter(m => m !== best)
  return others[Math.floor(Math.random() * others.length)]
}

export function createOpponent() {
  let worker, pending, busy = false, closed = false

  function destroy(error = new Error('Stockfish stopped')) {
    closed = true
    worker?.terminate()
    pending?.reject(error)
  }

  function request(commands, accepts, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => destroy(new Error('Stockfish timed out')), timeout)
      function finish(callback, value) {
        clearTimeout(timer)
        pending = null
        callback(value)
      }
      pending = {
        receive(line) { if (accepts(line)) finish(resolve, line) },
        reject(error) { finish(reject, error) }
      }
      for (const command of commands) worker.postMessage(command)
    })
  }

  async function start() {
    worker = new Worker(new URL('./stockfish/stockfish-19-lite-single.js', document.baseURI))
    worker.onerror = worker.onmessageerror = () => destroy(new Error('Stockfish unavailable'))
    worker.onmessage = event => pending?.receive(event.data)
    let limit, range
    await request(['uci'], line => {
      if (line.startsWith('option name UCI_LimitStrength type check')) limit = true
      if (line.startsWith('option name UCI_Elo ')) range = line.match(/min (\d+) max (\d+)/)
      return line === 'uciok'
    }, 20000)
    if (!limit || Number(range?.[1]) !== ENGINE_MIN_ELO || Number(range?.[2]) !== MAX_ELO)
      throw new Error('Unexpected Stockfish rating options')
    await request(['setoption name UCI_LimitStrength value true', 'ucinewgame', 'isready'],
      line => line === 'readyok', 5000)
  }

  async function choose(fen, elo) {
    if (closed || busy) throw new Error('Stockfish stopped or busy')
    if (!Number.isFinite(elo)) throw new Error('Invalid rating')
    const position = new Chess(fen)
    const moves = position.moves({verbose:true}).filter(m => !m.promotion || m.promotion === 'q')
    if (!moves.length) throw new Error('No legal moves')
    busy = true
    try {
      if (!worker) await start()
      const rating = Math.max(MIN_ELO, Math.min(MAX_ELO, Math.round(elo)))
      const target = Math.max(ENGINE_MIN_ELO, rating)
      const strength = (target - ENGINE_MIN_ELO) / (MAX_ELO - ENGINE_MIN_ELO)
      const nodes = Math.round(5000 + 55000 * strength ** 2)
      const line = await request([
        'setoption name UCI_Elo value ' + target,
        'position fen ' + position.fen(),
        'go nodes ' + nodes + ' movetime 600'
      ], line => line.startsWith('bestmove '), 5000)
      // Tandem automatically queens promotions, including any underpromotion.
      const uci = line.split(' ')[1]
      const best = moves.find(m => m.from + m.to === uci.slice(0,4))
      if (!best) throw new Error('Invalid Stockfish move')
      const move = pick(moves, best, rating)
      return [cell(move.from), cell(move.to)]
    } catch (error) {
      destroy(error)
      throw error
    } finally {
      busy = false
    }
  }
  return {choose, destroy}
}
