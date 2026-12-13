import {lobbyDoors,propertyShelf} from './lobbyLayout.js'
import {suitePositions} from './suiteLayout.js'

// Movement, prompts and rendered door panels use the same state on all peers.
const doors=[
  ...lobbyDoors.map(([x,z])=>({x,z,along:z!==0,width:1.04})),
  ...suitePositions.map(([x,z,side])=>({x,z:z+4*side,along:false,width:.91}))
]
export function fittings(){
  return {drawer:0,drawerOut:false,leaves:doors.map(()=>({open:0,hold:0}))}
}

export function fittingAt(p,s){
  if(p.hidden||p.arrival||!s.leaves)return null
  const dx=propertyShelf.x-p.x,dz=propertyShelf.z-p.z
  if((s.kit||s.tour)&&dx>0&&Math.hypot(dx,dz)<2.55&&Math.sin(p.yaw)>.48){
    return {shelf:true,label:s.drawerOut?'Close the drawer':'Search the drawer'}
  }
  const start=p.z<20?0:6
  if(p.z>=60)return null
  for(let i=start;i<start+6;i++){
    const q=doors[i],x=q.x-p.x,z=q.z-p.z
    if(Math.abs(q.along?z:x)>q.width+.3||Math.abs(q.along?x:z)>1.84)continue
    if(x*Math.sin(p.yaw)-z*Math.cos(p.yaw)<Math.hypot(x,z)*.74)continue
    const leaf=s.leaves[i]
    if(leaf.hold>0||leaf.open>.18)continue
    return {door:i,label:'Open doors'}
  }
  return null
}

export function useFitting(s,item){
  if(item.shelf){
    s.drawerOut=!s.drawerOut
    return 'hatch'
  }
  s.leaves[item.door].hold=4
  return 'doorway'
}

export function tickFittings(s,dt){
  s.drawer+=Math.sign(Number(s.drawerOut)-s.drawer)*Math.min(Math.abs(Number(s.drawerOut)-s.drawer),dt*1.74)
  for(let i=0;i<doors.length;i++){
    const q=doors[i],leaf=s.leaves[i]
    leaf.hold=Math.max(0,leaf.hold-dt)
    // Keep the passage clear for a following partner. Walking up to the
    // threshold also pushes it open, without a forced button press.
    let occupied=false
    for(const p of s.p){
      if(Math.abs(p.z-q.z)>1.55||Math.abs(p.x-q.x)>1.55)continue
      const cross=Math.abs(q.along?p.z-q.z:p.x-q.x)
      const along=Math.abs(q.along?p.x-q.x:p.z-q.z)
      if(cross>q.width+.16)continue
      if(along<.95||leaf.open>.5&&along<1.34){
        leaf.hold=Math.max(leaf.hold,.48)
        if(along<.43)occupied=true
      }
    }
    if(s.ghost.mode!=='away'&&Math.hypot(s.ghost.x-q.x,s.ghost.z-q.z)<1.4)leaf.hold=1.24
    leaf.open=occupied?1:Math.min(1,Math.max(0,leaf.open+dt*(leaf.hold?3.42:-1.27)))
  }
}
