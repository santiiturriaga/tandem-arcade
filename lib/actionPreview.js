import {clamp,mix} from './kit.js'
import {center,width} from '../games/rollmate.js'

// Keep a render-only pose for the time it takes a steering change to come
// back through the host. Hits, pickups, abilities and race progress stay live.
export function actionPreview(id,me){
  const ship=id==='starhold',roll=id==='rollmate'
  if(!ship&&!roll&&id!=='undertow')return null
  const field=ship?'pilots':roll?'lanes':'divers'
  const index=roll?Math.floor(me/2):me
  let pose=null,idle=0,stage
  return (s,key,dt)=>{
    const actors=s[field],p=actors?actors[index]:roll?s:null
    if(!p||!dt||s.end||s.transition>0||p.stun>0||p.down>0||p.fall>0||p.hit>0||!roll&&p.dash>0){
      pose=null
      return s
    }
    if(stage!==s.stage){stage=s.stage;pose=null}
    const moving=key.x||(!roll&&key.y)
    if(!moving&&!pose)return s
    dt=Math.min(dt,.05)
    idle=moving?0:idle+dt
    pose??={x:p.x,y:p.y,vx:p.vx,vy:p.vy,lean:p.lean,d:p.d,angle:p.angle}
    const q=pose
    let limit
    if(roll){
      // Only steer the local pair. Distance, jumps and the road's motion
      // are shared, including when the pack has an unpaired pilot.
      const mid=center(s,s.distance)+(p.start||0)
      const runner=me===p.runner
      const speed=p.pilot?12:actors?(p.on?(runner?7:6):(runner?3:10)):
        (p.on?(runner?8:6):(runner?3.7:10.5))
      const guide=actors?clamp((mid-q.x)*1.25,-4,4):
        clamp((center(s,s.distance+s.v*.23)-q.x)*1.16,-5,5)
      q.vx=mix(q.vx,key.x*speed+guide,dt*(p.on?(actors?6:5.7):4))
      q.lean=mix(q.lean,clamp(q.vx*.08,-1,1),dt*7)
      const edge=actors?3.1:width(s,s.distance)+5.2
      const turn=actors?(mid-(q.mid??mid))*.74:0
      q.mid=mid
      q.x=clamp(q.x+turn+q.vx*dt,mid-(actors&&!p.pilot?2.45:edge),mid+edge)
      limit=1.25
    }else{
      const n=Math.max(1,Math.hypot(key.x,key.y)),x=key.x/n,y=key.y/n
      const linked=ship&&s.link>0&&(!s.pair||s.pair.includes(me))
      const speed=ship?(linked?385:332):(p.bag?156:191)
      const vents=!ship&&s.divers.length>=5?[214,495,785,1066]:[334,946]
      const ride=!ship&&y<0&&s.n>=actors.length*2&&q.y>205&&vents.some(cx=>Math.abs(q.x-cx)<65)
      const f=ship?1-Math.exp(-13*dt):dt*11
      q.vx=mix(q.vx,x*speed,f)
      q.vy=mix(q.vy,y*speed*(ride?1.85:1),f)
      q.x=clamp(q.x+q.vx*dt,ship?31:55,ship?1249:1225)
      q.y=clamp(q.y+q.vy*dt,ship?86:89,ship?684:626)
      if(ship){
        if(q.x===31||q.x===1249)q.vx=0
        if(q.y===86||q.y===684)q.vy=0
        if(key.a)q.angle=p.angle
        else if(Math.hypot(q.vx,q.vy)>30)q.angle=Math.atan2(q.vy,q.vx)
      }else if(Math.abs(x)>.08)q.d=Math.sign(x)
      // Ease back to the normal bound when leaving a fast current.
      limit=q.limit=Math.max(speed*(ride?1.85:1)*.4,(q.limit||0)-dt*140)
    }
    // Coast on release while the last inputs are still in flight, then
    // ease any remaining error away, even if the host never moved.
    const error=Math.hypot(q.x-p.x,roll?0:q.y-p.y)
    const settle=clamp((idle-.36)/.5,0,1)
    if(settle===1||settle&&error<(roll?.01:.15)){pose=null;return s}
    const blend=Math.max(error>limit?1-limit/error:0,settle?1-Math.exp(-dt*12/(1-settle)):0)
    q.x=mix(q.x,p.x,blend)
    if(!roll)q.y=mix(q.y,p.y,blend)
    const actor={...p,x:q.x,vx:q.vx}
    if(roll)actor.lean=q.lean
    else{
      actor.y=q.y;actor.vy=q.vy
      if(ship)actor.angle=q.angle
      else actor.d=q.d
    }
    if(!actors)return actor
    const copy=actors.slice()
    copy[index]=actor
    return {...s,[field]:copy}
  }
}
