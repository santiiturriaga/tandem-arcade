import {cx,cz,desks,closets,dist} from './game.js'

// The floor plan and the guide share the same solid rectangles. Build on
// first use so the game module has finished defining its furniture.
let solids,points,cost
function floor(){
  solids=[]
  for(const x of [-6,6])for(const [a,b] of [[-10,-6.29],[-3.71,3.71],[6.29,10]])
    solids.push([x-.8,x+.8,a,b])
  for(const [a,b] of [[-18,-13.29],[-10.71,-1.29],[1.29,10.71],[13.29,18]])
    solids.push([a,b,-.8,.8])
  const box=({x,z},w,d)=>solids.push([x-w,x+w,z-d,z+d])
  closets.forEach((p,i)=>{
    box(p,1.18,.86)
    box(desks[i],i===1?1.89:1.74,i===1?1.42:1.08)
  })
}
export function walkable(x,z){
  if(!solids)floor()
  if(Math.abs(x)>17.05||Math.abs(z)>9.07)return false
  for(const [l,r,t,b] of solids)if(x>l&&x<r&&z>t&&z<b)return false
  return true
}

// Clip a straight walk against each rectangle, allowing a little steering
// room around corners unless an endpoint is already up against the wall.
function clear(p,q){
  const dx=q.x-p.x,dz=q.z-p.z
  for(let i=0;i<solids.length;i++){
    const [l,r,t,b]=solids[i]
    const space=.4*Math.min(.325,Math.max(l-p.x,p.x-r,t-p.z,p.z-b),Math.max(l-q.x,q.x-r,t-q.z,q.z-b))
    if(dx===0&&(p.x<=l-space||p.x>=r+space)||dz===0&&(p.z<=t-space||p.z>=b+space))continue
    const x0=dx?(l-space-p.x)/dx:-Infinity,x1=dx?(r+space-p.x)/dx:Infinity
    const z0=dz?(t-space-p.z)/dz:-Infinity,z1=dz?(b+space-p.z)/dz:Infinity
    if(Math.max(0,Math.min(x0,x1),Math.min(z0,z1))<Math.min(1,Math.max(x0,x1),Math.max(z0,z1)))return false
  }
  return true
}
function routes(){
  points=closets.map((_,i)=>({x:cx(i),z:cz(i)}))
  for(const [l,r,t,b] of solids)for(const x of [l-.32,r+.32])for(const z of [t-.32,b+.32])
    if(walkable(x,z))points.push({x,z})
  // Small gaps behind the piano and beside the west and center wardrobes
  // are walkable but too narrow to fit the usual corner clearance.
  for(const x of [-2.21,2.21])points.push({x,z:-8.97})
  for(const i of [0,1,3,4])points.push({x:cx(i)+5.14,z:cz(i)+2.7})
  // Precompute all corner-to-corner distances once for both cameras and the visitor.
  cost=points.map(p=>points.map(q=>clear(p,q)?dist(p,q):Infinity))
  for(const [k,row] of cost.entries())for(const path of cost){
    const d=path[k]
    if(d<Infinity)for(let j=0;j<points.length;j++)path[j]=Math.min(path[j],d+row[j])
  }
}
export function waypoint(p,target){
  if(!solids)floor()
  const q=target.hide?{x:target.x-1.7,z:target.z-1.3}:
    target.index===6?{x:0,z:8.5}:target.index!=null?{x:target.x,z:target.z+2.05}:target
  if(clear(p,q))return q
  if(!points)routes()
  const end=points.map(a=>clear(a,q)?dist(a,q):Infinity)
  let best=Infinity,next=q
  for(let i=0;i<points.length;i++){
    const a=points[i],d=dist(p,a)
    if(d<.1||!clear(p,a))continue
    for(let j=0;j<end.length;j++){
      const total=d+cost[i][j]+end[j]
      if(total<best){best=total;next=a}
    }
  }
  return next
}
