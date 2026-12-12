// Only move the camera, never either player's authoritative pose. The host
// still decides where interactions happen and when a doorway can be used.
export function guestCamera(walkable,speed,me=1){
  const pos={x:0,z:0}
  let initialized=false,idle=0
  return (s,keys,look,dt)=>{
    const p=s.p[me]
    if(!dt||s.panels?.[me]||s.view!=='walk'||p.hidden||s.scare||p.arrival||p.map||keys.b){
      initialized=false
      return null
    }
    idle=keys.x||keys.y?0:idle+dt
    if(!initialized||idle>.96||Math.hypot(p.x-pos.x,p.z-pos.z)>speed*.88){
      pos.x=p.x;pos.z=p.z;initialized=true
    }
    const moving=!!(keys.x||keys.y)
    const c=Math.cos(look[0]),sn=Math.sin(look[0])
    const amount=speed*Math.min(.05,dt)/Math.max(1,Math.hypot(keys.x,keys.y))
    const dx=(keys.x*c-keys.y*sn)*amount,dz=(keys.y*c+keys.x*sn)*amount
    const step=(x,z)=>{
      if(walkable(x,pos.z,s))pos.x=x
      if(walkable(pos.x,z,s))pos.z=z
    }
    if(moving)step(pos.x+dx,pos.z+dz)
    // Let the host catch up after key-up. Once stopped, converge completely.
    const d=Math.hypot(pos.x-p.x,pos.z-p.z)
    const limit=moving||idle<.24||p.moving&&idle<.68?speed*.71:0
    if(d>limit){
      const a=limit?1-limit/d:1-Math.exp(-dt*14)
      step(pos.x+(p.x-pos.x)*a,pos.z+(p.z-pos.z)*a)
      if(d<.002||!walkable(pos.x,pos.z,s)){pos.x=p.x;pos.z=p.z}
    }
    return pos
  }
}
