// World coordinates are on the front face. The approach is also the normal
// of the wall, so a guest inside a suite can't reach through to the hall.
export const secrets=[
  {x:-17.28,y:1.45,z:-5,level:0,approach:{x:-15.48,z:-5},
    name:'Night ledger',verb:'Pull the loose book',
    clue:'Alma’s first shift was in 1925. The guest in 707 signed her in.'},
  {x:0,y:1.22,z:71.3,level:2,approach:{x:0,z:73.08},
    name:'Speaking tube',verb:'Lift the loose grate',
    clue:'A speaking tube runs to 707. In Alma’s hand, “Tap twice if you can hear me.”'},
  {x:6,y:1.64,z:38.22,level:1,approach:{x:6,z:40},
    name:'Cab order',verb:'Slide the directory up',
    clue:'Alma booked your cab from Room 707. The dispatch slip is dated 1925.'}
]

export function facingSecret(p,q,range,arc){
  const x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z)
  if(d>range||x*(q.approach.x-q.x)+z*(q.approach.z-q.z)>=0)return false
  return p.yaw==null||x*Math.sin(p.yaw)-z*Math.cos(p.yaw)>=arc*d
}

export function nearestSecret(s,p){
  if(p.hidden||p.arrival>0)return -1
  // Each floor has a single cache. Don't offer it again while it is opening.
  return secrets.findIndex((q,i)=>(i!==0||!s.entered)&&!s.secrets?.[i]&&facingSecret(p,q,2.3,.44))
}
