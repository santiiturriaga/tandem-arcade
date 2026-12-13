import {amenityWalkable,amenityRoute} from './amenityLayout.js'
import {cryptWalkable,cryptRoute} from './cryptLayout.js'
import {diningWest,lobbyObstacles} from './lobbyLayout.js'
import {landingWalkable,landingRoute} from './liftLayout.js'
import {upstairsFloor,hallRoute,upper,lifts,level,extraFloor,serviceRoute} from './hotel.js'
import {cx,cz,desks,closets,dist} from './game.js'

// The floor plan and the guide share the same solid rectangles. Build on
// first use so the game module has finished defining its furniture.
let solids,points,cost
function floor(){
  solids=lobbyObstacles.map(([x,z,w,d])=>[x-w-.22,x+w+.22,z-d-.22,z+d+.22])
  solids.push([diningWest,-17.05,-10,.76])
  for(const x of [-6,6])for(const [a,b] of [[-10,-5.83],[-4.17,4.17],[5.83,10]])
    solids.push([x-.8,x+.8,a,b])
  for(const [a,b] of [[-18,-12.83],[-11.17,-6],[6,11.17],[12.83,18]])
    solids.push([a,b,-.8,.8])
  const box=({x,z},w,d)=>solids.push([x-w,x+w,z-d,z+d])
  closets.forEach((p,i)=>{
    box(p,1.18,.86)
    box(desks[i],i===1?1.89:1.74,i===1?1.42:1.08)
  })
}
export function walkable(x,z,state){
  if(z>=420)return amenityWalkable(x,z)
  if(z>=340)return cryptWalkable(x,z,state)
  if(z>=140)return landingWalkable(x,z,state?.cart)
  if(z< -20||z>=60)return extraFloor(x,z)
  if(z>20)return upstairsFloor(x,z)
  if(!solids)floor()
  if(x>17.05||x<diningWest+.82||Math.abs(z)>9.07)return false
  for(const [l,r,t,b] of solids)if(x>l&&x<r&&z>t&&z<b)return false
  return true
}

// Clip a straight walk against each rectangle, allowing a little steering
// room around corners unless an endpoint is already up against the wall.
function clear(p,q){
  const dx=q.x-p.x,dz=q.z-p.z
  // The steering margin never exceeds .13. Most segments only pass a
  // few pieces of furniture, so skip the rest before clipping.
  const left=Math.min(p.x,q.x)-.13,right=Math.max(p.x,q.x)+.13
  const top=Math.min(p.z,q.z)-.13,bottom=Math.max(p.z,q.z)+.13
  for(let i=0;i<solids.length;i++){
    const [l,r,t,b]=solids[i]
    if(r<left||l>right||b<top||t>bottom)continue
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
  for(const x of [-12,12])for(const z of [-1.18,1.18])points.push({x,z})
  for(const x of [-7.18,-4.82,4.82,7.18])for(const z of [-5,5])points.push({x,z})
  points=points.filter(p=>walkable(p.x,p.z))
  // Precompute all corner-to-corner distances once for both cameras and the visitor.
  cost=points.map(p=>points.map(q=>clear(p,q)?dist(p,q):Infinity))
  for(const [k,row] of cost.entries())for(const path of cost){
    const d=path[k]
    if(d<Infinity)for(let j=0;j<points.length;j++)path[j]=Math.min(path[j],d+row[j])
  }
}
// Both HUDs and the visitor share this static graph. Keep only a few
// exact coordinates, since the visitor can chase a moving player.
const goals=[],recent=[]
function connections(q){
  for(const goal of goals)if(goal.x===q.x&&goal.z===q.z)return goal
  const goal=goals.length<4?{indices:[],lengths:[]}:goals.shift()
  goal.x=q.x;goal.z=q.z
  goal.indices.length=goal.lengths.length=0
  for(let j=0;j<points.length;j++){
    const a=points[j]
    if(clear(a,q)){
      goal.indices.push(j)
      goal.lengths.push(dist(a,q))
    }
  }
  goals.push(goal)
  return goal
}
export function waypoint(p,target,state){
  const here=level(p)
  if(here<0)return p.z>-40.81&&Math.abs(p.x)>2?{x:0,z:p.z}:{x:0,z:-44.95}
  if(here>=11)return amenityRoute(p,target)
  if(here>=9)return cryptRoute(p,target,state)||target.approach||target
  if(here>=4)return landingRoute(p,target,state?.tour?-1:state?.cart??p.cart)
  if(level(target)!==here)target=lifts[here].approach
  if(here>1)return serviceRoute(p,target)
  if(upper(p)){
    if(!upper(target))target=lifts[1].approach
    if(target.lift)target=target.approach
    if(target.hide)target={x:target.x-2.1,z:target.z}
    return hallRoute(p,target)
  }
  if(target.stairs||target.index===68)target=target.approach
  if(upper(target)||target.lift)target=lifts[0].approach
  if(!solids)floor()
  const q=target.hide?target.index===1?{x:3.2,z:-7.25}:{x:target.x-1.7,z:target.z-1.3}:
    target.index===6?{x:0,z:8.5}:target.index!=null?{x:target.x,z:target.z+2.05}:target
  if(clear(p,q))return q
  if(!points)routes()
  for(const r of recent)
    if(r.x===p.x&&r.z===p.z&&r.tx===q.x&&r.tz===q.z)return r.next??q
  const {indices,lengths}=connections(q)
  let best=Infinity,next=null
  for(let i=0;i<points.length;i++){
    const a=points[i]
    if(!clear(p,a))continue
    const d=dist(p,a)
    if(d<.1)continue
    for(let j=0;j<indices.length;j++){
      const total=d+cost[i][indices[j]]+lengths[j]
      if(total<best){best=total;next=a}
    }
  }
  if(recent.length===4)recent.shift()
  recent.push({x:p.x,z:p.z,tx:q.x,tz:q.z,next})
  return next??q
}
