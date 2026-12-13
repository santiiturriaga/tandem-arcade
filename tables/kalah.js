// Viewed from the south, both players sow counterclockwise. Stores are
// addressed after the twelve pits in the animation, never as playable cells.
const rows=[[6,7,8,9,10,11],[0,1,2,3,4,5]]
const circuit=[6,7,8,9,10,11,12,5,4,3,2,1,0,13]
const paths=[circuit.filter(i=>i!==13),circuit.filter(i=>i!==12)]

export function startKalah(s){
  s.board.fill(4)
  s.points=[0,0]
  s.sow=[]
  s.capture=0
  s.status='Choose a gold pit · Sow toward the right store'
}

export function kalahTargets(s){
  return s.result?[]:rows[s.turn].filter(i=>s.board[i]>0)
}

export function playKalah(s,i){
  const {board,points,turn}=s
  if(s.result||!rows[turn].includes(i)||!board[i])return false
  const path=paths[turn],start=path.indexOf(i),count=board[i]
  const store=12+turn
  board[i]=0
  s.sow=[]
  s.capture=0
  s.last=i
  s.moves++
  for(let j=1;j<=count;j++){
    const dest=path[(start+j)%path.length]
    s.sow.push(dest)
    if(dest===store)points[turn]++
    else board[dest]++
  }
  const end=s.sow.at(-1),opposite=turn?end+6:end-6
  if(rows[turn].includes(end)&&board[end]===1&&board[opposite]){
    s.capture=1+board[opposite]
    points[turn]+=s.capture
    board[end]=board[opposite]=0
  }
  if(rows.some(row=>row.every(j=>!board[j]))){
    for(const [side,row] of rows.entries())for(const j of row){
      points[side]+=board[j]
      board[j]=0
    }
    const [a,b]=points
    s.status='Gold '+a+' · Turquoise '+b
    s.result={winner:a===b?-1:Number(b>a),detail:s.status}
  }else{
    if(end!==store)s.turn^=1
    const note=end===store?'Extra turn · ':s.capture?'Captured '+s.capture+' · ':''
    s.status=note+(s.turn?'Turquoise pits · Sow left':'Gold pits · Sow right')
  }
  return true
}

export function kalahComputer(s){
  const side=s.turn
  // A store landing can leave the same player in control at the next ply.
  function search(state,depth,alpha,beta){
    const lead=state.points[side]-state.points[1-side]
    if(state.result)return lead+Math.sign(lead)*100
    const maximize=state.turn===side
    if(!depth)return lead+(maximize?.45:-.45)
    let score=maximize?-Infinity:Infinity,choice=-1
    for(const i of kalahTargets(state)){
      const next={...state,board:state.board.slice(),points:state.points.slice()}
      playKalah(next,i)
      const value=search(next,depth-1,alpha,beta)
      if(maximize?value>score:value<score){score=value;choice=i}
      if(maximize)alpha=Math.max(alpha,score)
      else beta=Math.min(beta,score)
      if(beta<=alpha)break
    }
    return state===s?choice:score
  }
  return s.result?-1:search(s,4,-Infinity,Infinity)
}
