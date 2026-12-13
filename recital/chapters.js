import {secrets} from './secrets.js'
import {arenaCat,repel} from './nightWatch.js'
import {rng} from '../lib/kit.js'
import {amenities as a} from './amenityLayout.js'
import {cryptSites as c,cryptWalkable,cryptClear,cryptRoute} from './cryptLayout.js'
import {centerZ} from './liftLayout.js'
import {position} from './routes.js'


const portal=(floor,x,z,label,approach)=>({x,z:centerZ(floor)+z,label,approach:{x:approach?.x??x,z:centerZ(floor)+(approach?.z??z)}})
const entry=(q,label)=>({...q,label})
export const more=[
  ...[2,3,4].map((n,i)=>portal(n,0,7.84,['Enter the kitchen','Enter the pool','Enter the generator room'][i],{z:6.55})),
  ...[2,3,4].map(n=>({...portal(n,-1.6,2,'Ride the lift',{x:-.38}),lift:true})),
  entry(a.poolExit,'Leave the pool'),entry(a.pump,'Start the pump'),entry(a.drain,'Find the release in the grate'),
  entry(a.poolKey,'Take the pool key'),entry(a.kitchenExit,'Leave the kitchen'),entry(a.oven,'Shut off the range'),
  entry(a.coldStore,'Open the icebox'),entry(a.kitchenKey,'Take the ice key'),
  entry(c.shelf,'Examine the archive shelf'),entry(c.passage,'Descend into the crypt'),
  entry(c.stone,'Pick up a stone'),entry(c.plate,'Throw the stone onto the plate'),
  entry(c.projector,'Take the spirit projector'),entry(c.gate,'Fit the three skull keys'),
  ...c.runes.map((r,i)=>entry(r,['Seal the west mark','Seal the north mark','Seal the east mark'][i])),
  entry(c.rift,'Patch the breach'),
  {...entry(secrets[0],'Read the night ledgers'),room:0},
  entry(c.emp,'Charge the EMP')
].map((q,j)=>({...q,index:j+44,room:q.room??12+Math.round(q.z/40)}))

export const cryptGoals=(s,i=0)=>{
  const v=s.crypt
  if(s.stage===18)return [v.shelf?59:58]
  if(s.stage===19)return [!v.stone?60:!v.thrown?61:!s.projector?62:63]
  const unlit=v.seals.flatMap((n,j)=>n<1?[64+j]:[])
  if(unlit.length)return unlit
  if(v.emp>0)return !s.solo&&v.operator===i?[]:[67]
  return [s.solo||s.p[i].tool?69:67]
}
export const poolGoals=s=>s.pool.drain?[53]:s.pool.pump?[52]:[51]
export const kitchenGoals=s=>s.kitchen.open?[57]:s.kitchen.oven?[56]:[55]
export function selectTool(s,p,command,cue,i){
  const slots=[0]
  if(s.checked&&(s.solo||!p.tool))slots.push(1)
  if(s.kit)slots.push(2)
  if(s.projector)slots.push(3)
  const next=command===true?(p.slot===1?0:1):command==='prev'||command==='next'?
    slots[(slots.indexOf(p.slot)+(command==='next'?1:-1)+slots.length)%slots.length]:
    Number(command.slice(-1))-1
  if(!slots.includes(next)){
    if(command===true&&s.checked&&p.tool&&!s.solo){
      p.hint='Your partner has the light.';p.hintTime=2
    }
    return
  }
  p.inventory=3.25
  p.slot=next;p.lamp=next===1
  cue(s,next===1?'lamp':'tape',0,i)
}
export function acquired(s){
  for(const p of s.p)p.inventory=4
}
const length=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z)
export function looking(p,q,angle=.87){
  return ((q.x-p.x)*Math.sin(p.yaw)-(q.z-p.z)*Math.cos(p.yaw))>=angle*length(p,q)
}

export function chapterAction(s,p,u,i,k,crew,{hint,tell,cue,change}){
  const engineer=s.solo||p.tool,light=s.solo||!p.tool
  const reset=()=>{p.hold=0;p.spot=-1}
  function point(msg){hint(p,msg);reset()}
  const take=n=>{
    s.keys[n]=true;s.score+=350;acquired(s);cue(s,'key')
    s.stage=n===1?17:9
    tell(s,n===1?'Second key. Take the lift to the kitchen on two.':'Three keys. Go to the roof and call Alma.',5)
    reset()
  }
  const v=s.crypt
  if(k>=64&&s.stage===20)return
  if(!u.ap)return
  if(k>=44&&k<=46){
    if(k===46)position(p,-1.6,86.03,-2.47)
    else{
      const at=k===45?a.poolStart:a.kitchenStart
      position(p,at.x,at.z)
    }
    cue(s,'doorway',0,i)
  }else if(k===50||k===54){
    const floor=k===50?3:2
    position(p,0,centerZ(floor)+5.41)
    cue(s,'doorway',0,i)
  }else if(k===51){
    if(!engineer)return point('Your partner can repair the pump.')
    p.slot=2;p.lamp=false;p.inventory=3
    s.pool.pump=true;cue(s,'generator')
    tell(s,'Water’s moving. Something is rattling under the grate.',4)
  }else if(k===52){
    if(!s.pool.pump)return point('Start the pump on the other side first.')
    if(!light)return point('The lamp operator needs to check the drain.')
    p.slot=1;p.lamp=true;p.inventory=3
    s.pool.drain=.001;cue(s,'water')
    tell(s,'There’s something gold at the far end.',3)
  }else if(k===53){
    if(s.pool.drain<.86)return point('Let the water settle.')
    take(1)
  }else if(k===55){
    if(!light)return point('Use the inspection lamp to find the cutoff.')
    p.slot=1;p.lamp=true;p.inventory=3
    s.kitchen.oven=true;cue(s,'fuse')
    tell(s,'The steam is clearing. Something’s ticking in the cold.',4)
  }else if(k===56){
    if(!s.kitchen.oven)return point('Shut off the range first.')
    if(!engineer)return point('Your partner has the right tool.')
    s.kitchen.open=.001;cue(s,'cabinet')
    p.slot=2;p.lamp=false;p.inventory=3
  }else if(k===57){
    if(s.kitchen.open<.85)return point('Wait for the latch.')
    take(2)
  }else if(k===58){
    v.shelf=.001;cue(s,'books')
    tell(s,'There are stairs behind the shelves.',3.5)
  }else if(k===59){
    if(v.shelf<.92)return point('Wait for the shelves.')
    if(crew.some(q=>length(q,c.passage)>3.4))return point('Wait here for the others.')
    s.stage=19;s.ghost.mode='away';s.ghost.moving=false
    crew.forEach((q,j)=>position(q,c.start.x+((j%3)-1)*.44,c.start.z+Math.floor(j/3)*.31))
    cue(s,'stairs');tell(s,'The stones here are loose. Watch your step.',4)
  }else if(k===60){
    v.stone=true;acquired(s);cue(s,'key')
    tell(s,'The stone fits in your palm.',3)
  }else if(k===61){
    if(!v.stone)return point('Find a loose stone to weigh this plate down.')
    v.thrown=.001;v.throwFrom={x:p.x,z:p.z}
    cue(s,'stone')
  }else if(k===62){
    s.projector=true;acquired(s);cue(s,'camera')
    for(const q of crew){q.slot=3;q.lamp=false}
    tell(s,'Spirit projector. Aim at a ghost and tap Space to drive it back.',6)
  }else if(k===63){
    if(!s.keys.every(Boolean))return point('The sockets need three skull keys.')
    if(!s.projector)return point('Find the light on the stone pedestal first.')
    if(crew.some(q=>length(q,c.gate)>4.7))return point('Gather at the skull gate.')
    v.gate=.001;s.stage=20;s.score+=300
    cue(s,'breach');tell(s,'Three marks around the well. Hold Space to seal. Tap to push the guards back.',6)
  }
}

export function chapterTick(s,dt,cue){
  const v=s.crypt
  const advance=(o,key,rate)=>{
    if(o[key]>0&&o[key]<1)o[key]=Math.min(1,o[key]+rate*dt)
  }
  advance(v,'shelf',.46);advance(v,'thrown',.81);advance(v,'gate',.57)
  advance(s.pool,'drain',.23);advance(s.kitchen,'open',.87)
  if(s.stage===19){
    v.elapsed+=dt
    if(!v.stone&&!v.warned&&s.p.some(p=>length(p,c.plate)<1.24)){
      // A hollow clunk telegraphs the route, with no forced camera cut.
      v.warned=true;s.flicker=.34;cue(s,'stone')
      for(const p of s.p)if(length(p,c.plate)<1.24){
        p.hint='The gate falls shut when you move. Find a weight.';p.hintTime=3.8
      }
    }
    if(v.elapsed>v.nextEcho){
      const roll=rng(s.seed+Math.floor(v.elapsed))
      v.nextEcho=v.elapsed+7+roll()*10
      cue(s,roll()>.5?'scratch':'whisper')
    }
  }
}

// The breach is non-lethal. Guards interrupt work, but never erase a seal
// or move an investigator. Every foe has a clear counter and a quiet interval.
export function fight(s,u,dt,crew,{cue,change,tell}){
  const v=s.crypt
  if(v.gate<.92)return
  v.fight+=dt
  const live=v.foes
  const wasActive=v.emp>0
  v.emp=Math.max(0,v.emp-dt)
  if(wasActive&&!v.emp&&v.closed<1){
    v.operator=-1;v.charge=0
    tell(s,'The field dropped. The patch is holding. Charge again.',3)
  }
  const cleared=v.seals.filter(x=>x>=1).length
  if(v.closed<1&&!v.emp&&v.fight>=v.wave&&live.length<Math.min(5,crew.length+1)){
    const j=v.spawn++,a=(s.seed%8)*.7+2.39*j
    live.push({x:c.rift.x+Math.cos(a)*3.85,z:c.rift.z+Math.sin(a)*2.94,yaw:a,kind:j%3,life:.015,hit:0,phase:j*2.631,target:j%crew.length})
    v.wave=v.fight+Math.max(2.6,5.1-.32*crew.length-.26*cleared)
    cue(s,'whisper')
  }
  // Work at the two stations is deliberately independent of seat number.
  // Only one person can hold the winding lever or fit a patch at a time.
  v.charging=-1;v.patchedBy=-1
  const controls=c.emp.approach
  for(const [i,p] of crew.entries()){
    if(p.map||p.arrival)continue
    if(cleared===3&&v.closed<1&&u[i].a&&p.stagger<=0){
      if(!v.emp&&length(p,controls)<1.46){
        if(v.charging===-1)v.charging=i
        continue
      }
      if(length(p,c.rift.approach)<1.95&&v.emp>0&&(s.solo||v.operator!==i)){
        if(v.patchedBy<0)v.patchedBy=i
        continue
      }
    }
    if(u[i].ap&&p.slot===3&&p.pulse<=0&&!v.emp){
      p.pulse=1;cue(s,'pulse',0,i)
      let best=Infinity,chosen
      for(const g of live){
        const d=length(p,g)
        if(!g.fading&&d<best&&d<13&&(d<2.15||looking(p,g,.77))){chosen=g;best=d}
      }
      if(chosen){chosen.fading=true;chosen.hit=1;v.wave=Math.max(v.wave,v.fight+2.6);cue(s,'freed')}
    }
    if(!u[i].a||p.stagger>0||p.pulse>.48)continue
    for(const [j,spot] of c.runes.entries()){
      if(length(p,spot)>1.95||v.seals[j]===1)continue
      v.seals[j]=Math.min(1,v.seals[j]+dt*.55)
      if(v.seals[j]===1){
        cue(s,'success');s.score+=150
        tell(s,v.seals.every(n=>n===1)?(s.solo?'The EMP is ready. Charge it, then patch the breach.':'One at the EMP. One at the torn edge of the well.'):'The mark is holding.',3)
      }
    }
  }
  if(v.charging>=0){
    v.charge=Math.min(1,v.charge+dt/1.24)
    if(v.charge>=1){
      v.operator=v.charging;v.charging=-1
      v.emp=s.solo?6.6:4.75
      v.wave=Math.max(v.wave,v.fight+v.emp+.46)
      cue(s,'emp')
      for(const g of live)g.hit=1
    }
  }else if(!v.emp)v.charge=Math.max(0,v.charge-dt*.26)
  if(v.patchedBy>=0&&v.closed<1){
    const prev=v.closed
    v.closed=Math.min(1,v.closed+dt/3.4)
    if(Math.floor(prev*4)!==Math.floor(v.closed*4))cue(s,'stitch')
    if(v.closed===1){cue(s,'dawn');v.ended=1.9}
  }
  for(const g of live){
    g.hit=Math.max(0,g.hit-dt*2)
    if(g.fading||v.closed===1){g.life-=dt*1.48;continue}
    if(v.emp>0){g.hit=Math.max(.46,g.hit);continue}
    if(s.cat.awake&&length(g,arenaCat)<2.15){
      g.fading=true;g.hit=1;repel(s,cue);continue
    }
    g.life=Math.min(1,g.life+dt*.81)
    const p=crew[g.target]
    const dist=length(p,g)
    const beam=crew.some(a=>a.lamp&&looking(a,g,.87)&&length(a,g)<10)
    g.yaw=Math.atan2(p.x-g.x,p.z-g.z)
    if(beam){
      g.hit=.4;g.life-=dt*1.57
      if(g.life<.33)g.fading=true
    }else if(dist<1.13&&g.life>.82){
      g.fading=true;p.stagger=.86;g.hit=1;cue(s,'scratch',0,g.target)
      v.wave=Math.max(v.wave,v.fight+2.5)
    }else if(g.life>.48){
      const goal=g.kind===0||cryptClear(g,p,s)?p:cryptRoute(g,p,s)||p
      // A sentinel passes through stone. Crawlers scuttle in short bursts
      // and moths pause at the edge of a player's gaze before diving.
      const beat=Math.cos(3.35*v.fight+(g.phase||0))
      const rate=dt*(g.kind===0?.99:g.kind===1?.44+2.73*Math.max(0,beat):
        looking(p,g,.72)&&dist>3.2?.32:1.52)
      const angle=Math.atan2(goal.x-g.x,goal.z-g.z)
      if(g.kind!==0&&!cryptClear(g,p,s))g.yaw=angle
      const x=g.x+Math.sin(angle)*rate,z=g.z+Math.cos(angle)*rate
      if(g.kind===0||cryptWalkable(x,z,s)){
        g.x=x;g.z=z;g.stalled=0
      }else if((g.stalled=(g.stalled||0)+dt)>1.5)g.fading=true
    }
  }
  v.foes=live.filter(g=>g.life>0)
  if(v.ended>0&&(v.ended-=dt)<=0){
    s.stage=5;s.score+=650;change(s,'result')
  }
}
