const site=(x,z,ax,az)=>({x,z,approach:{x:ax,z:az}})
export const amenities={
  poolStart:{x:0,z:449.55},poolExit:site(0,451.45,0,449.68),
  pump:site(-8.8,430.16,-8.8,431.91),drain:site(6.12,435.2,7.51,435.2),
  poolKey:site(0,432.49,0,430.84),
  kitchenStart:{x:0,z:489.55},kitchenExit:site(0,491.45,0,489.68),
  oven:site(-5.44,470.08,-5.44,471.82),coldStore:site(6.42,469.88,6.42,471.69),
  kitchenKey:site(6.42,469.13,6.42,471.12)
}
export const islandCenters=[[-5.52,-3.46],[5.52,-3.46],[-5.52,3.46],[5.52,3.46]]
// World-space rectangles with clearance for the player included.
const baths=[
  [0,439.5,6.04,7.89],[-8.8,429.26,1.96,1.24],[6.12,435.2,.61,.84],
  ...[-1,1].flatMap(s=>[[s*12.21,440,1.58,7.88],[s*8.88,450.22,2.39,1.08]])
]
const galley=[
  ...islandCenters.map(([x,z])=>[x,480+z,3.48,1.3]),
  [-5.44,469.12,4.4,1.29],[6.42,469.01,3.11,1.16],
  ...[-1,1].flatMap(s=>[[s*12.81,480,1.23,9.14],[s*7.81,490.69,3.04,1.16]])
]
const rects=z=>z<460?baths:galley
export function amenityWalkable(x,z){
  if(Math.abs(x)>13.24||Math.abs(z-(z<460?440:480))>11.06)return false
  for(const [u,v,w,d] of rects(z))if(Math.abs(x-u)<w&&Math.abs(z-v)<d)return false
  return true
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function line(boxes,p,q){
  const dx=q.x-p.x,dz=q.z-p.z
  for(const [x,z,w,d] of boxes){
    if(Math.abs(p.x-x)>=w&&Math.abs(q.x-x)>=w&&(p.x-x)*(q.x-x)>0)continue
    if(Math.abs(p.z-z)>=d&&Math.abs(q.z-z)>=d&&(p.z-z)*(q.z-z)>0)continue
    if(Math.abs((p.x-x)*dz-(p.z-z)*dx)<w*Math.abs(dz)+d*Math.abs(dx))return false
  }
  return true
}

const graphs=new Map()
function graph(boxes){
  const points=[]
  for(const [cx,cz,w,d] of boxes)for(const x of [cx-w-.26,cx+w+.26])for(const z of [cz-d-.26,cz+d+.26])
    if(amenityWalkable(x,z))points.push({x,z})
  const cost=points.map(p=>points.map(q=>line(boxes,p,q)?distance(p,q):Infinity))
  for(const [i,row] of cost.entries())for(const path of cost){
    if(path[i]===Infinity)continue
    for(let j=0;j<points.length;j++)path[j]=Math.min(path[j],path[i]+row[j])
  }
  const result={points,cost}
  graphs.set(boxes,result)
  return result
}

export function amenityRoute(p,target){
  const boxes=rects(p.z),exit=p.z<460?amenities.poolExit:amenities.kitchenExit
  const q=Math.abs(target.z-(p.z<460?440:480))>12?exit.approach:target.approach||target
  if(line(boxes,p,q))return q
  const {points,cost}=graphs.get(boxes)||graph(boxes)
  const end=points.map(a=>line(boxes,a,q)?distance(a,q):Infinity)
  let next=p,best=Infinity
  for(const [i,a] of points.entries()){
    const d=distance(p,a)
    if(d<.08||!line(boxes,p,a))continue
    for(let j=0;j<end.length;j++){
      const total=d+cost[i][j]+end[j]
      if(total<best){best=total;next=a}
    }
  }
  return next
}
