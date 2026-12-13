// The network uses the existing forty-metre bands in hotel.js. All public
// positions are world coordinates. Only the geometry uses local metres.
export const centerZ=floor=>floor>=5?160+40*(floor-5):240+40*(floor-2)
export const landingSpawn=floor=>({x:0,z:centerZ(floor)+7})
export const stair=(floor,dir)=>({x:dir*1.05,z:centerZ(floor)-9.6})
export const cartTrigger=p=>p.z>=161&&p.z<163.5
const localZ=z=>z-40*Math.round(z/40)
export const landingHeight=(x,z)=>Math.sign(x)*Math.min(1.7,Math.max(0,(-localZ(z)-6)*.5))

// The clearance of each rectangle already includes the player's shoulder.
// The east gallery rejoins the main corridor beyond the luggage trolley.
const walls=[
  [1.69,6,6.17,10],[1.69,6,-11,-3.55],[1.69,2.38,-1.38,4.28],
  [-.32,.32,-11,-5.65]
]
const boxes=[walls,[...walls,[.73,1.83,-.98,.9]],[...walls,[-2,2.38,-1,1]]]
const mode=(z,cart)=>Math.round(z/40)===4?(cart>=0?2:1):0
export function landingWalkable(x,z,cart=-1){
  const y=localZ(z)
  if(z<140||z>=340||x< -1.69||x>4.66||y< -10.09||y>7.94)return false
  if(z>180&&z<220&&x>0&&y< -9.64)return false
  for(const [l,r,a,b] of boxes[mode(z,cart)])if(x>l&&x<r&&y>a&&y<b)return false
  return true
}

// Segment/rectangle clipping keeps the guide clear of the central stair rail
// and the divider on either side of the gallery. Cache the three small graphs.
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
  for(const s of [-1,1]){
    points.push({x:s*.68,z:-5.04})
    for(const x of [1.22,2.91])for(const z of s===1?[4.84,5.71]:[-1.89,-3.1])points.push({x,z})
    if(m===1)points.push({x:.31,z:s*1.4})
  }
  const costs=points.map(p=>points.map(q=>clear(boxes[m],p,q)?distance(p,q):Infinity))
  for(const [i,row] of costs.entries())for(const path of costs)
    for(let j=0;j<path.length;j++)path[j]=Math.min(path[j],path[i]+row[j])
  return graphs[m]={points,costs}
}
export function landingRoute(p,target,cart=-1){
  const goal=target.approach||target,base=40*Math.round(p.z/40),m=mode(p.z,cart)
  const a={x:p.x,z:p.z-base},b={x:goal.x,z:goal.z-base}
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
