const point=(x,z)=>({x,z})
const site=(x,z,ax,az)=>({x,z,approach:point(ax,az)})
export const cryptSites={
  basementStart:point(0,365),shelf:site(0,354.5,0,355.7),passage:point(0,348.6),
  start:point(0,414),stone:site(-8.98,410,-8,410),plate:point(0,405.62),
  projector:site(8,397.19,8,398.35),gate:site(0,396,0,397.32),
  arena:point(0,394),emp:site(3.52,393.15,3.35,394.08),rift:site(0,389.6,0,392.7),
  runes:[point(-6.6,390),point(0,385.58),point(6.6,390)]
}
export const cryptHeight=(x,z)=>z>340&&z<354?Math.max(-2.52,Math.min(0,(z-353.5)*.56)):0
export const basementCases=[[-4.74,358.45,1.14,.58],[4.34,362.48,.83,1.47],[-3.58,364.39,.87,.69],[4.8,356.67,1.21,.5]]

// Each row lists links to the east, then links to the north. The only
// crossing between the two galleries is the arch over the pressure plate.
const links=[
  ['011111','1101001'],['101011','0100100'],['111011','0001000'],
  ['101110','1110011'],['010111','0001000']
]
export const cryptWalls=[]
const maze=[],library=[],centers=[]
function wall(x,z,side,open=false){
  const lock=x!==0?null:z===404?'thrown':z===396?'gate':null
  cryptWalls.push({x,z,side,open,lock})
  const section=(offset,half,key=null)=>maze.push(side?[x,z+offset,.58,half,key]:[x+offset,z,half,.58,key])
  if(!open)section(0,2.28)
  else{
    section(-1.52,.735)
    section(1.52,.735)
    if(lock)section(0,1.2,lock)
  }
}
for(let j=0;j<5;j++)for(let i=0;i<7;i++){
  const x=4*i-12,z=414-4*j
  centers.push(point(x,z))
  if(!i)wall(x-2,z,true)
  if(!j)wall(x,z+2,false)
  wall(x+2,z,true,links[j][0][i]==='1')
  wall(x,z-2,false,links[j][1][i]==='1')
}
const pedestals=[[cryptSites.emp.x,cryptSites.emp.z,.47,.47],[-8.98,410,.59,.59],[8,397.19,.61,.61],
  [-7.811,390,.554,.92],[7.811,390,.554,.92],[0,384.49,.94,.52]]
maze.push(...pedestals)
// Back of the nave is masked by cryptWalls. Block the shoulders of
// the nave so walking around a buttress cannot bypass the portcullis.
maze.push([0,383.51,15,.99],[-12.14,389.6,2.57,6.4],[12.14,389.6,2.57,6.4])
for(const [x,z,w,d] of basementCases)library.push([x,z,w+.27,d+.27])
library.push([-4.8,351.35,3.83,3.52],[4.8,351.35,3.83,3.52],[0,354.43,1.62,.46,'shelf'])
const {abs,min,max,hypot}=Math
const closed=(key,s)=>key&&!(s?.crypt?.[key]>=.92)
const inPit=(x,z)=>((x/3.42)**2+((z-389.6)/2.58)**2)<1
export function cryptWalkable(x,z,s){
  const lower=z>380
  if(lower){
    if(abs(x)>13.44||z<384.5||z>415.44||inPit(x,z))return false
  }else if(abs(x)>6.39||z<347.84||z>366.55)return false
  const boxes=lower?maze:library
  for(let i=0;i<boxes.length;i++){
    const b=boxes[i]
    if(abs(x-b[0])<b[2]&&abs(z-b[1])<b[3]&&(!b[4]||closed(b[4],s)))return false
  }
  return true
}

// Exact segment tests against the same inflated walls and elliptical
// rim used for walking. No Three.js dependency in simulation or routing.
export function cryptClear(a,b,s){
  if((a.z>380)!==(b.z>380))return false
  const dx=b.x-a.x,dz=b.z-a.z
  if(min(a.z,b.z)<392.19&&max(a.z,b.z)>387.01){
    const x=a.x/3.42,z=(a.z-389.6)/2.58,u=dx/3.42,v=dz/2.58
    const t=max(0,min(1,-(x*u+z*v)/(u*u+v*v||1)))
    if(inPit(a.x+dx*t,a.z+dz*t))return false
  }
  const walls=a.z>380?maze:library
  for(let i=0;i<walls.length;i++){
    const box=walls[i],x=a.x-box[0],z=a.z-box[1],w=box[2],h=box[3]
    if(min(x,x+dx)>=w||max(x,x+dx)<=-w||min(z,z+dz)>=h||max(z,z+dz)<=-h)continue
    if(abs(x*dz-z*dx)<w*abs(dz)+h*abs(dx)&&(!box[4]||closed(box[4],s)))return false
  }
  return true
}

const maps=new Map()
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function routing(lower,s){
  const cells=[]
  const add=(x,z)=>{if(cryptWalkable(x,z,s))cells.push(point(x,z))}
  if(lower){
    cells.push(...centers)
    for(const w of cryptWalls)if(w.open)add(w.x,w.z)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      add(4.04*Math.cos(a),389.6+3.22*Math.sin(a))
    }
    for(const x of [-7,0,7])for(const z of [385.45,390,394.42])add(x,z)
    for(const [x,z,w,d] of pedestals){
      for(const a of [-1,1])for(const b of [-1,1])add(x+a*(w+.15),z+b*(d+.15))
    }
  }else{
    for(const [x,z,w,h] of library){
      for(const a of [-1,1])for(const b of [-1,1])add(x+(w+.17)*a,z+(h+.17)*b)
    }
    for(const z of [348.6,353.3,355.22,361,365])add(0,z)
  }
  const cost=cells.map(a=>cells.map(b=>cryptClear(a,b,s)?dist(a,b):Infinity))
  for(const [k,row] of cost.entries())for(const costs of cost){
    const d=costs[k]
    if(d<Infinity)for(let j=0;j<cells.length;j++)costs[j]=min(costs[j],d+row[j])
  }
  return {cells,cost,goals:[]}
}
export function cryptRoute(p,target,s){
  const q=target.approach||target,lower=p.z>380
  if(cryptClear(p,q,s))return q
  if((q.z>380)!==lower)return null
  const id=lower?2+Number(closed('thrown',s))+2*Number(closed('gate',s)):Number(closed('shelf',s))
  if(!maps.has(id))maps.set(id,routing(lower,s))
  const {cells,cost,goals}=maps.get(id)
  let goal=goals.find(g=>g.x===q.x&&g.z===q.z)
  if(!goal){
    const last=cells.map(a=>cryptClear(a,q,s)?dist(a,q):Infinity)
    const remaining=cost.map(row=>{
      let best=Infinity
      for(let i=0;i<last.length;i++)best=min(best,row[i]+last[i])
      return best
    })
    goal={x:q.x,z:q.z,remaining}
    if(goals.length===8)goals.shift()
    goals.push(goal)
  }
  let best=Infinity,next=null
  for(let i=0;i<cells.length;i++){
    if(goal.remaining[i]>=best)continue
    const a=cells[i],d=dist(p,a),total=d+goal.remaining[i]
    if(d>.075&&total<best&&cryptClear(p,a,s)){best=total;next=a}
  }
  return next
}
