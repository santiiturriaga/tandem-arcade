import {obstacles} from './serviceLayout.js'
import {extraFloor} from './hotel.js'

const floors=new Map()
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)

// A segment misses a box if their projections are separate on either
// world axis or on the normal to the segment. Shrink the steering margin
// near walls so a player touching a solid can always walk away from it.
function clear(boxes,p,q){
  const dx=q.x-p.x,dz=q.z-p.z
  for(const [x,z,w,d] of boxes){
    const a=p.x-x,b=p.z-z,c=q.x-x,e=q.z-z
    const gap=.3*Math.min(.3,Math.max(Math.abs(a)-w,Math.abs(b)-d),Math.max(Math.abs(c)-w,Math.abs(e)-d))
    const rx=w+gap,rz=d+gap
    if(Math.min(a,c)>=rx||Math.max(a,c)<=-rx||Math.min(b,e)>=rz||Math.max(b,e)<=-rz)continue
    if(Math.abs(a*dz-b*dx)<rx*Math.abs(dz)+rz*Math.abs(dx))return false
  }
  return true
}

// Build a visibility graph once per floor, using the same .24 player
// radius as extraFloor. Both the guide and the visitor use these costs.
function graph(center){
  const boxes=obstacles.filter(([,z])=>Math.abs(z-center)<20).map(([x,z,w,d])=>[x,z,w+.24,d+.24])
  const points=[]
  for(const [cx,cz,w,d] of boxes)for(const x of [cx-w-.23,cx+w+.23])for(const z of [cz-d-.23,cz+d+.23])
    if(extraFloor(x,z))points.push({x,z})
  const costs=points.map(p=>points.map(q=>clear(boxes,p,q)?distance(p,q):Infinity))
  for(const [k,row] of costs.entries())for(const path of costs){
    const via=path[k]
    if(via<Infinity)for(let j=0;j<points.length;j++)path[j]=Math.min(path[j],via+row[j])
  }
  const floor={boxes,points,costs,goals:[]}
  floors.set(center,floor)
  return floor
}

export function serviceRoute(p,target){
  const q=target.approach||target,center=p.z<100?80:120
  const {boxes,points,costs,goals}=floors.get(center)||graph(center)
  if(clear(boxes,p,q))return q
  // Cache by coordinates, since the visitor's target can move every tick.
  let goal=goals.find(g=>g.x===q.x&&g.z===q.z)
  if(!goal){
    const last=points.map(a=>clear(boxes,a,q)?distance(a,q):Infinity)
    const remaining=costs.map(row=>{
      let best=Infinity
      for(let i=0;i<row.length;i++)best=Math.min(best,row[i]+last[i])
      return best
    })
    goal={x:q.x,z:q.z,remaining}
    if(goals.length===6)goals.shift()
    goals.push(goal)
  }
  let best=Infinity,next=p
  for(let i=0;i<points.length;i++){
    const a=points[i],d=distance(p,a),total=d+goal.remaining[i]
    if(d>.1&&total<best&&clear(boxes,p,a)){best=total;next=a}
  }
  return next
}
