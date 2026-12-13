// Network positions occupy forty-metre bands. Stair flights climb half a
// storey in each band, meeting the return flight on a shared half landing.
export const centerZ=floor=>floor>=5?160+40*(floor-5):240+40*(floor-2)
export const landingSpawn=floor=>({x:0,z:centerZ(floor)+(floor===5?16:7)})
export const stair=(floor,dir)=>({x:dir*1.05,z:centerZ(floor)-9.6})
export const cartTrigger=p=>Math.abs(p.x)<=1.69&&p.z>=161&&p.z<=161.86
export const flight={start:-6,end:-9.4,back:-11.85,rise:1.8,count:10}
const band=z=>Math.round(z/40)
const localZ=z=>z-40*band(z)
export function landingHeight(x,z){
  const t=(localZ(z)-flight.start)/(flight.end-flight.start)
  return (x<0?-1:1)*flight.rise*Math.max(0,Math.min(1,t))
}

// Rebase only after crossing the centre of the level platform. In particular
// walking onto a stair target (e.g. for the optional Space action) stays local.
export function stairCrossing(p,previousX){
  if(p.z<140||p.z>=340||localZ(p.z)>flight.end-.29||(previousX<0)===(p.x<0))return null
  const floor=[5,6,2,3,4][band(p.z)-4],dir=previousX<0?-1:1
  if(floor+dir<2||floor+dir>6)return null
  return {floor,dir,x:p.x,z:centerZ(floor+dir)+localZ(p.z)}
}

// The same corners set the walls, floor tiles, compass and shoulder clearance.
// East takes two extra bends on its way to the return corridor. Only five has
// the long dark approach from the stalled lift.
export function galleryPlan(fifth){
  const z=fifth?10:5.2
  return {west:-16,east:24.1,inner:20.7,left:9.8,right:13.2,top:-4.2,bottom:-.8,
    z,near:z-1.7,far:z+1.7,turn:z+2.9,end:z+6.3,rear:fifth?17.4:8.4}
}
function footprints(fifth){
  const {west,east,inner,left,right,top,bottom,near,far,turn,end,rear}=galleryPlan(fifth)
  const pad=.31,edge=2-pad
  const walls=[
    [west,-edge,-12,top+pad],[edge,east,-12,top+pad],
    [west,-edge,bottom-pad,20],[-2,2,rear-.46,20],
    [edge,inner+pad,bottom-pad,near+pad],[right-pad,inner+pad,bottom-pad,turn+pad],
    [edge,left+pad,far-pad,20],[left,east,end-pad,20],
    [-.32,.32,-9.7,-5.65]
  ]
  return {walls,min:west+pad,max:east-pad}
}
const normal=footprints(false),fifth=footprints(true)
const plans=[normal,fifth,fifth]
const carts=[[],[[.45,2,-.98,.9]],[[-2,2,-1,1.28]]]
// Block the seam only for compass paths. Walking freely across it turns the
// flight, but the compass must not use another floor to reach a local target.
const boxes=plans.map(({walls},i)=>[...walls,...carts[i],[-.001,.001,-12,-9.65]])
const mode=(z,cart)=>band(z)===4?(cart>=0?2:1):0
export function landingWalkable(x,z,cart=-1){
  const y=localZ(z),m=mode(z,cart),{min,max,walls}=plans[m]
  if(z<140||z>=340||x<min||x>max||y< -11.49)return false
  if(y< -9.64&&(band(z)===5&&x>.3||band(z)===6&&x< -.3))return false
  for(const [l,r,a,b] of walls)if(x>l&&x<r&&y>a&&y<b)return false
  for(const [l,r,a,b] of carts[m])if(x>l&&x<r&&y>a&&y<b)return false
  return true
}

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
function clear(solids,p,q){
  const dx=q.x-p.x,dz=q.z-p.z
  for(const [l,r,t,b] of solids){
    if(Math.max(p.x,q.x)<=l||Math.min(p.x,q.x)>=r||Math.max(p.z,q.z)<=t||Math.min(p.z,q.z)>=b)continue
    if(!dx||!dz)return false
    const a=(l-p.x)/dx,e=(r-p.x)/dx,c=(t-p.z)/dz,d=(b-p.z)/dz
    if(Math.max(0,Math.min(a,e),Math.min(c,d))<Math.min(1,Math.max(a,e),Math.max(c,d)))return false
  }
  return true
}
const graphs=[]
function graph(m){
  const points=[]
  const {left,right,inner,near,far,turn,bottom}=galleryPlan(m!==0)
  for(const s of [-1,1]){
    points.push({x:s*.7,z:-5.09},{x:s*1.19,z:-2.52},{x:s*1.19,z:-1.92},
      {x:s*.73,z:-10.24})
    if(m===1)points.push({x:.06,z:s*1.4})
  }
  // Offset the inside corners enough for long strides and quantised yaw.
  for(const [x,z] of [[1.19,near+.88],[left+.91,far-.91],[right-.91,turn+.91],
    [inner+.91,turn+.91],[inner+.91,bottom-.91],[1.19,bottom-.91]])points.push({x,z})
  const costs=points.map(p=>points.map(q=>clear(boxes[m],p,q)?distance(p,q):Infinity))
  for(const [i,row] of costs.entries())for(const path of costs)
    for(let j=0;j<path.length;j++)path[j]=Math.min(path[j],path[i]+row[j])
  return graphs[m]={points,costs}
}
export function landingRoute(p,target,cart=-1){
  const goal=target.approach||target,base=40*band(p.z),m=mode(p.z,cart)
  const a={x:p.x,z:p.z-base},b={x:goal.x,z:goal.z-base}
  // A snapshot can arrive during the stride reserved for the transition.
  // Recover to the open side when routing a position in that narrow strip.
  if(a.z< -9.64&&(base===200&&a.x>=0||base===240&&a.x<0))
    return {x:base===200?-.75:.75,z:p.z}
  // Immediately after a crossing, the player can stand exactly on the seam.
  if(a.z< -9.65&&Math.abs(a.x)<.002)a.x=a.x<0?-.002:.002
  if(clear(boxes[m],a,b))return goal
  const {points,costs}=graphs[m]||graph(m)
  const last=points.map(t=>clear(boxes[m],t,b)?distance(t,b):Infinity)
  let best=Infinity,next=a
  for(const [i,u] of points.entries()){
    const d=distance(a,u)
    if(d<.07||!clear(boxes[m],a,u))continue
    for(let j=0;j<points.length;j++){
      const total=d+costs[i][j]+last[j]
      if(total<best){best=total;next=u}
    }
  }
  return {x:next.x,z:base+next.z}
}
