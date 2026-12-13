import english from 'an-array-of-english-words/index.json' with { type: 'json' }

// Seed four common words so even a tricky deal offers some easy openings.
const rows = ('sand mint rain coat cave moon star song tale wind fire rock ' +
  'rose leaf sail fish glow wave road gold barn hand park ball ring tree ' +
  'gate land nest seed milk pear cake plum lime cart deer dusk wolf play ' +
  'blue book turn card warm tent hill lake shop kind pine snow race').split(' ')
const familiar = new Set((rows.join(' ')+' '+
  'and ant any ape arm art ash ate bad bag ban bar bat bay bed bee bet big bin bit bow box boy bun bus buy '+
  'can cap car cat cod cop cow cry cup cut dad day den dew did dig dim dog dot dry ear eat egg end eye far '+
  'fan fat fin fit fly fog for fox fun gas get god got gum gun guy had ham has hat her hey hid him his hit '+
  'hot how ice ink jam jar jet joy key kid kit lap law lay led leg let lid lie lit log lot low man map mat '+
  'may men met mix mom mud mug net new nod nor not now nut oak oat odd off oil old one out own pad pan pat '+
  'paw pay pen pet pie pig pin pit pop pot put ran rat red rid rip rod row run sad sat saw say sea see set '+
  'she shy sit sky son sun ten the tie tin tip toe ton top toy try two use van war was way wet who why win '+
  'won yes yet you bird boat book cool cold dark date door draw down east easy fast fine fish food foot '+
  'free game good heat help home hope jump last late life like line long look love made many meal meet '+
  'name near need open over part play pool rest ride road room safe salt same show side slow soft stop '+
  'take time town true walk want well west what when wild will word work year your apple beach bread '+
  'chain chair cloud coast dream field flame flower grass green heart house light night ocean place '+
  'plant river round smile sound south stand start stone storm table train water world').toUpperCase().split(' '))

const neighbors = Array.from({length:16}, (_, i) =>
  Array.from({length:16}, (_, j) => j).filter(j => i !== j &&
    Math.abs(i%4 - j%4) <= 1 && Math.abs((i>>2) - (j>>2)) <= 1))

export function wordTargets(s) {
  if (!s.path.length) return neighbors.map((_, i) => i)
  return neighbors[s.path.at(-1)].filter(i => !s.path.includes(i))
}

// Binary search the sorted list in place. No dictionary or trie in snapshots.
function lookup(prefix) {
  let lo = 0, hi = english.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (english[mid] < prefix) lo = mid+1
    else hi = mid
  }
  return english[lo] || ''
}

let savedBoard, savedPaths
function solutions(board) {
  const key = board.join('')
  if (key === savedBoard) return savedPaths
  const paths = new Map()
  function walk(i, path, prefix) {
    const word = prefix + board[i].toLowerCase()
    const entry = lookup(word)
    if (!entry.startsWith(word)) return
    const next = [...path, i]
    if (word.length >= 3 && word === entry) paths.set(word.toUpperCase(), next)
    for (const j of neighbors[i]) if (!next.includes(j)) walk(j, next, word)
  }
  for (let i=0; i<16; i++) walk(i, [], '')
  savedBoard = key
  savedPaths = [...paths].filter(([word])=>familiar.has(word)).sort(([a], [b]) => b.length-a.length)
  return savedPaths
}

export function dealWords(s, random) {
  Object.assign(s, {path:[], found:[], status:'Trace a word of 3+ letters'})
  do {
    const pool = [...rows]
    s.board = []
    for (let row=0; row<4; row++) {
      const letters = [...pool.splice(Math.floor(random()*pool.length),1)[0].toUpperCase()]
      s.board.push(...(random()<.5 ? letters.reverse() : letters))
    }
  } while (solutions(s.board).length < 14)
}

export function wordHint(s) {
  if (s.id !== 'words' || s.result) return []
  const choices = solutions(s.board).filter(([word]) => !s.found.includes(word))
  const pick = choices.find(([,path]) => s.path.every((i,n) => path[n] === i)) || choices[0]
  return pick ? pick[1].slice(0,2) : []
}

export function wordComputer(s) {
  // Aim for medium-length finds. The same plan survives a serialized click.
  const choices = solutions(s.board).filter(([word]) => !s.found.includes(word))
  const plan = choices[(s.seed + s.moves*13 >>> 0) % Math.min(8,choices.length)]?.[1]
  if (!plan || !s.path.every((i,n) => plan[n] === i)) return s.path.length ? -2 : -1
  return plan[s.path.length] ?? -1
}

export function playWord(s,i) {
  const spell = () => s.path.map(j => s.board[j]).join('')
  if (i === -1) {
    const word = spell()
    if (word && word.length < 3) s.status = 'Use at least 3 letters'
    else if (s.found.includes(word)) s.status = word+' already played'
    else if (word && lookup(word.toLowerCase()) !== word.toLowerCase()) s.status = word+' is not in the list'
    else {
      if (word) s.found.push(word)
      s.points[s.turn] += word.length
      s.status = word ? word+' +'+word.length : 'Passed'
      s.turn ^= 1
      s.moves++
      s.path = []
      s.selected = -1
      if (s.moves === 10) s.result = {winner:s.points[1] === s.points[0] ? -1 : Number(s.points[1]>s.points[0]), detail:'Five turns each'}
    }
  } else {
    if (i === -2) s.path = []
    else if (s.path.at(-1) === i) s.path.pop()
    else if (wordTargets(s).includes(i)) s.path.push(i)
    else return false
    s.selected = s.path.at(-1) ?? -1
    s.status = spell() || 'Trace a word of 3+ letters'
  }
  return true
}
