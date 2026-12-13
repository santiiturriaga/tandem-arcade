const squares=Array.from({length:64},(_,i)=>i)
const directions=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]
const rays=squares.map(i=>directions.map(([dx,dy])=>{
  const line=[]
  for(let x=i%8+dx,y=(i>>3)+dy;x>=0&&x<8&&y>=0&&y<8;x+=dx,y+=dy)line.push(y*8+x)
  return line
}))

export function startReversi(s){
  s.board.fill(0)
  s.board[27]=s.board[36]=2
  s.board[28]=s.board[35]=1
  s.points=[2,2]
  s.status='Black starts · Place a disc on a dot'
}

function captures(board,i,disc){
  const flips=[]
  for(const line of rays[i]){
    let n=0
    while(board[line[n]]===3-disc)n++
    if(n&&board[line[n]]===disc)flips.push(...line.slice(0,n))
  }
  return flips
}

function legal(board,disc){
  return squares.filter(i=>!board[i]&&captures(board,i,disc).length)
}

export function reversiTargets(s){
  return s.result?[]:legal(s.board,s.turn+1)
}

export function playReversi(s,i){
  if(s.result||!Number.isInteger(i)||s.board[i]!==0)return false
  const disc=s.turn+1,flips=captures(s.board,i,disc)
  if(!flips.length)return false
  s.board[i]=disc
  for(const j of flips)s.board[j]=disc
  s.last=i
  s.moves++
  s.points=[1,2].map(p=>s.board.filter(v=>v===p).length)
  s.turn^=1
  s.status='Flipped '+flips.length+' · '+(s.turn?'White':'Black')+' to play'
  if(!reversiTargets(s).length){
    s.status=(s.turn?'White':'Black')+' passes · Play again'
    s.turn^=1
    if(!reversiTargets(s).length){
      const [a,b]=s.points
      s.status='Black '+a+' · White '+b
      s.result={winner:a===b?-1:Number(b>a),detail:s.status}
    }
  }
  return true
}

const corners=[0,7,56,63]
export function reversiComputer(s){
  let best=-1,score=-Infinity
  for(const i of reversiTargets(s)){
    const next={...s,board:s.board.slice()}
    playReversi(next,i)
    const replies=reversiTargets(next)
    const lead=next.points[s.turn]-next.points[1-s.turn]
    const edge=i%8===0||i%8===7||i<8||i>=56
    const nearCorner=corners.some(j=>!s.board[j]&&Math.abs(j%8-i%8)<=1&&Math.abs((j>>3)-(i>>3))<=1)
    const mobility=replies.length+replies.filter(j=>corners.includes(j)).length*40
    const value=next.result?Math.sign(lead)*1000+lead:
      (corners.includes(i)?100:nearCorner?-22:edge?5:0)+
      (next.turn===s.turn?25+mobility:-mobility)+lead*(s.moves>48?1:.08)
    if(value>score){best=i;score=value}
  }
  return best
}
