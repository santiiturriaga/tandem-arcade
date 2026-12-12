import {lift,lobby,guard,shelf,upstairs,wingReady,findStop,clearWing,passage} from './study.js'
import {clamp} from '../lib/kit.js'

// Metres on a shared floor plan. Three uses Y for height and -Z for north.
export const stationFront=(s,i)=>s.benches[i][1]<0||upstairs(s.benches[i][1])?1:-1
export const distance=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z)
export const zone=x=>x< -6?0:x>6?2:1
const partitions=[-6,6].flatMap(x=>[-6.4,6.4].map(z=>[x,z,.35,1.6]))

const radius=.29
export function walkable(x,z,s){
  if(upstairs(z)){if(!clearWing(x,z,s))return false}
  else if(Math.abs(x)>15.9||Math.abs(z)>5.55)return false
  for(const [cx,cz,w,h] of partitions){
    if(Math.abs(x-cx)<w+radius&&Math.abs(z-cz)<h+radius)return false
  }
  for(const [cx,cz] of s.benches)if(Math.abs(x-cx)<.8+radius&&Math.abs(z-cz)<.43+radius)return false
  for(const [cx,cz] of s.witnesses)if((cx-x)**2+(cz-z)**2<.58**2)return false
  return true
}
export function move(s,p,dx,dz,dt){
  const scale=3.9*dt/Math.max(1,Math.hypot(dx,dz))
  const x=p.x,z=p.z
  if(walkable(x+dx*scale,z,s))p.x+=dx*scale
  if(walkable(p.x,z+dz*scale,s))p.z+=dz*scale
  const d=Math.hypot(p.x-x,p.z-z)
  p.moving=d>.0001&&!p.height&&!p.vy
  if(p.moving)p.step+=d*3.84
}
export const canSee=passage
export function nearest(s,i){
  const p=s.p[i]
  let best=null,cost=Infinity
  for(const item of s.targets){
    const d=distance(p,item)
    if(d>(item.person?2.42:2.65)||!canSee(p,item))continue
    const dot=((item.x-p.x)*Math.sin(p.yaw)-(item.z-p.z)*Math.cos(p.yaw))/Math.max(.01,d)
    // A close interaction also works while backing up, for keyboard-only play.
    if(dot<.24&&d>1.55)continue
    const score=d-.83*dot
    if(score<cost){best=item;cost=score}
  }
  return best||findStop(s,p)||null
}
export function paired(s,index){
  if(s.panels)return pairAt(s,index).length===2
  return s.solo||s.p.every(p=>distance(p,s.targets[index+s.cast.length])<3.22)
}
export function pairAt(s,index){
  const q=s.targets[index+s.cast.length]
  return s.p.map((p,i)=>({i,d:distance(p,q)}))
    .filter(({i,d})=>d<3.22&&!s.panels[i]&&i!==s.study.guard&&canSee(s.p[i],q))
    .sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,2).map(({i})=>i)
}
export const followUps=s=>Math.max(0,Math.min(s.p.length-2,s.cast.length)-s.pressed.filter(Boolean).length)
export const waitingForHelp=(s,i)=>s.wait.findIndex((t,j)=>i!==j&&t>0)
export function nextLead(s,i){
  const partner=waitingForHelp(s,i),p=s.p[i],up=upstairs(p.z),v=s.study
  const travel=up?lobby:lift
  if(v.time>0)return !up?lift:!s.solo&&i===v.guard?guard:shelf
  if(!s.solo&&s.wait[partner]>0){
    const item=nearest(s,partner)
    if(item&&!item.person&&!item.kind)return upstairs(item.z)===up?item:travel
  }
  let best=null,d=Infinity,remote=false
  for(const q of s.targets){
    if(q.person?s.talk[q.index]&&(!s.panels||s.pressed[q.index]||!followUps(s)):s.found[q.index]||s.tables?.[q.index])continue
    if(upstairs(q.z)!==up){remote=true;continue}
    const r=distance(p,q)
    if(r<d){best=q;d=r}
  }
  if(best)return best
  if(!v.solved&&up&&wingReady(s))return guard
  if(!v.solved||remote)return travel
  return null
}
export function detective(i){
  return {x:[-.65,.65,-1.95,1.95][i%4],z:i<4?4.32:3.18,yaw:0,pitch:0,step:0,moving:false,height:0,vy:0,jumpHeld:false}
}
export function jump(p,fx){
  if(p.height||p.vy)return
  p.vy=4.4
  p.moving=false
  fx('foot',1.18,.25)
}
// Integrate constant acceleration exactly. The arc peaks at 60.5 cm in 275 ms.
const gravity=16
function fall(p,dt,fx){
  if(!p.height&&!p.vy)return
  p.height+=(p.vy-gravity*dt/2)*dt
  p.vy-=gravity*dt
  if(p.height<=1e-9&&p.vy<0){
    p.height=0
    p.vy=0
    fx('foot',.74,.64)
  }
}
export function takeStep(s,i,u,dt,fx){
  const p=s.p[i]
  if(i&&s.solo){
    const q=s.p[0]
    // Follow one step behind and to the side, keeping the target visible.
    let x=q.x-1.14*Math.sin(q.yaw)+.68*Math.cos(q.yaw)
    let z=q.z+1.14*Math.cos(q.yaw)+.68*Math.sin(q.yaw)
    if(!walkable(x,z,s)){x=q.x;z=q.z}
    if(distance(p,q)>4.6&&walkable(x,z,s)){
      p.x=x;p.z=z
    }
    const d=Math.hypot(x-p.x,z-p.z)
    if(d<.24||(x===q.x&&distance(p,q)<.98)){
      p.moving=false
      p.yaw=Math.atan2(q.x-p.x,p.z-q.z)
      return
    }
    const dir=Math.atan2(x-p.x,p.z-z)
    p.yaw=dir
    move(s,p,Math.sin(dir),-Math.cos(dir),dt)
    return
  }
  if(u.look){
    p.yaw=u.look[0];p.pitch=clamp(u.look[1],-1.28,1.28)
  }
  const held=u.look?.[2]===true
  if(held&&!p.jumpHeld)jump(p,fx)
  p.jumpHeld=held
  const c=Math.cos(p.yaw),sn=Math.sin(p.yaw)
  const step=Math.floor(p.step/Math.PI)
  move(s,p,u.x*c-u.y*sn,u.y*c+u.x*sn,dt)
  fall(p,dt,fx)
  if(Math.floor(p.step/Math.PI)!==step)fx('foot',.82+.07*((step+i)%4),.28)
}
