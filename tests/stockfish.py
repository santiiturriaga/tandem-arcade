"""Run against the Vite dev server with python tests/stockfish.py [base URL]."""
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4397').rstrip('/') + '/'
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.goto(base + 'stockfish/Copying.txt')
    page.evaluate("""() => {
      const base = document.createElement('base')
      base.href = '../'
      document.head.append(base)
    }""")
    results = page.evaluate("""async () => {
      const commands = [], recommendations = []
      const NativeWorker = Worker
      window.Worker = class extends NativeWorker {
        constructor(...args) {
          super(...args)
          this.addEventListener('message', e => {
            if (e.data.startsWith('bestmove ')) recommendations.push(e.data.split(' ')[1])
          })
        }
        postMessage(command) { commands.push(command); super.postMessage(command) }
      }
      const {createOpponent, MIN_ELO, MAX_ELO} = await import('./tables/stockfish.js')
      const {startChess,playPiece} = await import('./tables/rulesPieces.js')
      const game = {id:'chess',turn:0,points:[0,0],moves:0,selected:-1}
      startChess(game)
      const engine = createOpponent()
      const turns = []
      for (const rating of [MIN_ELO,1800,MAX_ELO]) {
        // Force substitution whenever the casual setting permits it.
        const random = Math.random
        Math.random = () => 0
        const pair = await engine.choose(game.fen, rating)
        Math.random = random
        const square = i => 'abcdefgh'[i%8] + (8-(i>>3))
        const matches = pair.map(square).join('') === recommendations.at(-1)
        if (matches !== (rating >= 1320)) throw Error('Unexpected casual substitution')
        for (const index of pair) if (!playPiece(game,index)) throw Error('Illegal move')
        if (game.moves !== turns.length+1) throw Error('Incomplete move')
        turns.push([rating, pair, game.status])
      }
      const promotion = await engine.choose('8/P7/8/8/8/2n5/2k5/K7 w - - 0 1', MAX_ELO)
      const cancelled = engine.choose(game.fen, 1500)
      engine.destroy()
      return {commands, turns, promotion, cancelled:await cancelled.then(()=>false,()=>true)}
    }""")
    print(results['turns'], 'promotion', results['promotion'])
    assert results['cancelled'] and results['promotion'] == [8, 0]
    assert 'setoption name UCI_LimitStrength value true' in results['commands']
    assert [c.split()[-1] for c in results['commands'] if 'UCI_Elo' in c][:3] == ['1320','1800','3190']
    page.route('**/stockfish-19-lite-single.js', lambda route: route.abort())
    assert page.evaluate("""async () => {
      const {createOpponent} = await import('./tables/stockfish.js')
      return createOpponent().choose('8/P7/8/8/8/2n5/2k5/K7 w - - 0 1', 200).then(()=>false,()=>true)
    }""")
    browser.close()
