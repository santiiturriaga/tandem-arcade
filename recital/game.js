import {freshLift,updateLift,skipTime} from './carRide.js'
import {fittings,fittingAt,useFitting,tickFittings} from './fittings.js'
import {accessPoints,position,steps,stairsNear,stairLabel,floorAt,floors,takeStairs} from './routes.js'
import {cartTrigger,centerZ,stairCrossing,landingSpawn} from './liftLayout.js'
import {deskCat,quietCase,nightAction,nightChoice,catStep,warded,disturb} from './nightWatch.js'
import {hauntSpots} from './hauntSpots.js'
import {more,chapterTick,chapterAction,selectTool,acquired,fight,cryptGoals,poolGoals,kitchenGoals,looking} from './chapters.js'
import {arrivalDuration} from './streetLayout.js'
import {secrets,nearestSecret} from './secrets.js'
import {upper,level,levelNames,required,lockers,service,threshold,outside,lifts,suites,suiteAt,upperClosets,suiteSight,hotelState,roundTargets,onRounds,nightTick,useLift,beginSurvey,survey} from './hotel.js'
import {walkable,waypoint} from './navigation.js'
export {walkable,waypoint}
import {clamp,rng} from '../lib/kit.js'
import {files,conversation,outcome,cast} from './files.js'
import {startCorridor,stepCorridor} from './corridor.js'
export {draw} from './hud.js'
export const fileCount=files.length
export const walkSpeed=2.46

export const meta={
  id:'recital',title:'The Hotel',genre:'Adventure',color:'#dcb376',firstPerson:true,
  goal:'New York City, 1938. Guests have reported strange activity at Hotel Meridian. Find the missing room and put the disturbances to rest before dawn.',
  controls:'WASD walks. Drag or use Q/E to turn. Space interacts. Hold it to skip the arrival. Hold Shift for your compass and notes. Scroll or use 1–4 to equip. F toggles the flashlight.',
  tip:'Start at reception. The first player carries the light and the second handles repairs and photographs. In solo you get both kits.',
  tags:'hotel new york city manhattan storm horror investigation anomalies ghost co-op piano taxi basement lobby rooftop detective 707 first person 3D',target:4400
}
export const rooms=['Hotel Office','Palm Ballroom','Switchboard','Dining Room','Lobby','Lost Property',...suites.map(q=>'Room '+(701+q.suite)),'Seventh floor','Generator room','Rooftop','Lexington Avenue',...levelNames.slice(4)]
export const labels=['Filing cabinet','Grand piano','Telephone desk','Dinner service','Guest register','Luggage rack','Front doors',...Array(6).fill('Wall switch'),'Elevator to floor 7','Elevator to lobby',...suites.map(q=>'Room '+(701+q.suite)),'Basement lift','Roof lift','Hotel entrance','Wiring chart','Breaker panel','Radio','Beacon','Room 707',...accessPoints.map(q=>q.stairs?stairLabel(q):q.label||'Starter'),...more.map(q=>q.label)]
export const cx=i=>(i%3-1)*12,cz=i=>i<3?-5:5
export const roomAt=p=>level(p)===-1?15:level(p)>=4?level(p)+12:level(p)>=2?level(p)+11:upper(p)?(suiteAt(p)<0?12:6+suiteAt(p)):(p.z>=0?3:0)+(p.x< -6?0:p.x<6?1:2)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const desks=rooms.slice(0,6).map((_,i)=>({x:cx(i),z:cz(i)-2.45,room:i,index:i})).concat({x:0,z:9.6,room:4,index:6})
export const closets=rooms.slice(0,6).map((_,i)=>({x:cx(i)+3.9,z:i===1?-8.66:cz(i)+3.9,room:i,hide:true,index:i}))
// Under the sconce beside each interior doorway. Route to the open floor
// in front of the switch, since the wall itself is outside walkable space.
export const stations=desks.concat(rooms.slice(0,6).map((_,room)=>{
  const side=room%3===0?1:-1,z=cz(room)-2.4
  return {x:cx(room)+side*5.72,z,room,index:7+room,side,approach:{x:cx(room)+side*4.14,z}}
}),lifts.slice(0,2),suites,lifts.slice(2),[outside],service,[threshold],accessPoints,more)
export const colors=['#9ef4d6','#ffd28d','#96cdff','#ff9a93','#d9afff','#cbef78','#ffabd8','#7be9f9']
export const folder=s=>files[s.file]
export const per=s=>s.solo?1:s.p.length

const shuffle=(arr,r)=>{for(let j=arr.length-1;j>0;j--){const i=Math.floor(r()*(j+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const person=i=>({x:(i%2?1:-1)*(.6+.34*Math.floor(i/2)),z:-40.45,
  slot:0,inventory:0,pulse:0,stagger:0,offset:0,gaze:0,watch:-1,tool:i%2,lamp:false,focus:false,flash:0,toolHeld:false,secret:-1,notice:0,
  pitch:0,yaw:0,step:0,moving:false,hidden:false,map:false,hint:'',hintTime:0,hold:0,spot:-1})
export function jobs(s){
  switch(s.stage){
    case -1:return [23]
    case 0:case 15:return [4]
    case 21:return [s.cat.awake?68:4]
    case 10:return [13]
    case 11:return [43]
    case 12:return [32]
    case 13:return [33]
    case 14:return [28]
    case 16:return poolGoals(s)
    case 17:return kitchenGoals(s)
    case 18:case 19:case 20:return cryptGoals(s)
    case 1:return s.route.slice(0,2).filter((_,i)=>!s.heard[i])
    case 8:return s.schematic?[25]:[24,25]
    case 6:return roundTargets(s).map(n=>15+n)
    case 2:return [1]
    case 3:return s.circuit||s.route.slice(2)
    case 7:return [28]
    case 9:return [26,27]
    default:return []
  }
}
export const role=i=>i===0?'Power':i===1?'Trace':'Relay'
export const gathered=(p,q)=>!p.hidden&&dist(p,q)<=4
export function objective(s){
  return ({
    '-1':'Arrive at Hotel Meridian',0:'Check in with Alma',1:'Speak to Irene and Victor',
    10:'Take the elevator to seven',11:'Find the stairs to the seventh floor',
    12:'Find the engineer’s case in the service room on four',13:'Hold Space at the generator starter',
    14:'Answer the ringing phone at the far end of seven',15:'Bring the message back to Alma at reception',
    16:'Search the baths for the second key',17:'Search the kitchen for the third key',
    21:s.cat.awake?'Find the night ledger in the hotel office':'Check the front desk. Where is Alma?',
    18:'Find the shelf from the night ledger',19:'Follow the passage and unlock the skull gate',
    20:'Restore the three seals around the well',
    8:'Reconnect the generator',6:'Fix the disturbances',2:'Open the piano lock',
    3:s.solo?'Connect power, then trace the call':'Trace the call together',
    7:'Find the door to Room 707',9:'Reconnect the rooftop signal'
  })[s.stage]||'Meet at the front desk'
}
export const goalName=(s,k)=>s.stage===1&&s.route.slice(0,2).includes(k)?cast[s.route.indexOf(k)+1].name:labels[k]
export function targetList(s,i){
  const p=s.p[i],floor=level(p)
  if(floor===-1)return [23]
  if(s.stage===-1)return [4]
  if(floor===9||floor===10)return cryptGoals(s,i)
  if(floor===11||floor===12)return required(s)===floor?jobs(s):[floor===11?50:54]
  if(floor===2&&required(s)!==2)return [21]
  if(floor>=4&&floor<=8){
    const n=floors[floor]
    if(s.stage===11)return [steps(n,1).index]
    if(s.stage===12||s.stage===8||s.stage===13)return n===4?[46]:[steps(n,n>4?-1:1).index]
    if(s.stage===16&&n===3||s.stage===17&&n===2)return [42+n]
    if(n<5)return [45+n]
    return [steps(n,-1).index]
  }
  if(floor!==required(s))return [lifts[floor].index]
  if(s.stage===6&&!s.solo){
    const targets=jobs(s)
    if(!targets.length)return []
    const grouped=s.panels.find((a,j)=>a?.view==='survey'&&s.p[j].tool!==p.tool&&!s.panels.some((b,h)=>b?.n===a.n&&s.p[h].tool===p.tool))
    if(grouped)return [15+grouped.n]
    return [targets[(i>>1)%targets.length]]
  }
  if(s.stage===3&&s.circuit)return [s.circuit[i]]
  if(s.stage===3)return [s.route[s.solo?(s.cable>0?3:2):2+i]]
  if(s.stage===8){
    if(s.solo)return [s.schematic?25:24]
    return [p.tool?25:24]
  }
  if(s.stage===9)return s.solo?[26,27]:[26+i%2]
  if(s.stage===1&&s.heard.every(a=>!a)&&!s.solo)return [s.route[i%2]]
  return jobs(s)
}
export function currentTask(s,i){
  const p=s.p[i],f=level(p)
  if(f===-1)return 'Hotel Meridian'
  if(f>=4&&f<=8){
    const q=stations[targetList(s,i)[0]]
    if(f===4&&s.cart>=0&&s.stage===11&&(p.z>161||p.x>1.98))return 'Follow the east gallery around the cart.'
    if(q.stairs)return f===5&&s.stage===11?'Try the stair door marked 7':stairLabel(q)
    return q.lift?'Take the lift to '+levelNames[required(s)]:q.label
  }
  if(f===2&&required(s)!==2)return 'Leave the service room and use the lift outside'
  if(s.stage===20&&f===10&&s.crypt.seals.every(n=>n===1)){
    if(s.crypt.emp>0)return !s.solo&&s.crypt.operator===i?'The field is up. A partner must finish the patch.':'The field is up. Patch the breach.'
    return s.solo?'Charge the EMP, then move to the breach.':i%2?'Charge the EMP while a partner waits at the breach.':'Stand by the breach. A partner can charge the EMP.'
  }
  if(f===11||f===12||f===10||f===9)return stations[targetList(s,i)[0]]?.label||objective(s)
  if(f!==required(s))return 'Take the lift to '+levelNames[required(s)].toLowerCase()
  if(s.stage===8)return s.solo?(s.schematic?'Match the breakers to the photograph':'Photograph the wiring chart'):s.p[i].tool?'Engineering kit · Set the breakers':'Lamp · Illuminate the chart'
  if(s.stage===3){
    const job=s.solo?Number(s.cable>0):i
    const destination=targetList(s,i)[0]
    return role(job)+' at '+rooms[stations[destination].room]
  }
  return objective(s)
}
export function create(seed,solo,size=2){
  const rand=rng(seed),file=Math.floor(rand()*files.length)
  const route=shuffle([0,2,3,5],rand)

  const code=[2+Math.floor(rand()*3),1+Math.floor(rand()*4)]
  const count=solo?1:clamp(size|0,2,8)
  const p=Array.from({length:count},(_,i)=>person(i))
  if(count>2){
    const notes=rng(seed+127)
    p.forEach((actor,i)=>{
      if(i>=2)code.push(1+Math.floor(notes()*4))
    })
  }
  return {...quietCase(seed,count),...hotelState(seed,count),...fittings(),lift:freshLift(),skip:0,seed,file,solo,route,code,score:0,t:0,clock:0,stage:-1,view:'intro',
    darkDelay:0,stinger:0,aftershock:0,watchDelay:0,cartFright:false,
    secrets:secrets.map(()=>0),brief:5,shutter:0,lamps:Array(6).fill(0),p,old:p.map(()=>0),soundEvents:[],eventId:0,
    ...(count>2?{circuit:[route[2],route[3],...[route[0],route[1],4,1,route[2],route[3]].slice(0,count-2).map(n=>7+n)]}:{}),
    dark:false,night:0,danger:0,scare:0,scareNo:0,scareSide:1,
    shock:13+rand()*19,echo:3+rand()*4,beat:0,distress:0,miss:0,
    ghost:{x:0,z:-4.7,step:0,moving:false,angle:0,mode:'away',timer:11+rand()*8,target:-1,kind:0,visits:0},
    line:0,choices:p.map(()=>0),signed:p.map(()=>false),message:'',messageTime:0,
    pin:0,digit:1,playAt:0,played:0,blink:0,cable:0,copy:0,reading:-1,end:null}
}
function cue(s,kind,n=0,who=-1){
  if(s.soundEvents.length>=24)s.soundEvents.shift()
  s.soundEvents.push({id:++s.eventId,t:s.t,kind,n,who})
}
function tell(s,msg,seconds=3){s.message=msg;s.messageTime=seconds}
function hint(p,msg){p.hint=msg;p.hintTime=2.6}
function change(s,view){
  s.view=view;s.clock=0;s.messageTime=0;s.panels.fill(null)
  s.brief=5;for(const p of s.p){p.moving=false;p.hold=0;p.map=false;p.focus=false}
}
export function visible(p,q){
  if(level(p)!==level(q))return false
  if(level(p)!==0&&!upper(p))return true
  if(upper(p))return suiteSight(p,q)
  if(upper(q))return false
  if(p.z*q.z<0){
    const x=p.x+(q.x-p.x)*p.z/(p.z-q.z)
    if(Math.abs(x)>5.85&&Math.abs(x-cx(roomAt({x,z:0})))>1.1)return false
  }
  for(const x of [-6,6])if((p.x-x)*(q.x-x)<0){
    const z=p.z+(q.z-p.z)*(x-p.x)/(q.x-p.x)
    if(Math.abs(Math.abs(z)-5)>1.55)return false
  }
  return true
}
export function nearby(p,s={kit:true,power:1,stage:0}){
  const r=roomAt(p),f=level(p)
  if(f===-1)return dist(p,outside)<1.79?outside:null
  if(f>=9){
    if(!s.p)return null
    const choices=targetList(s,Math.max(0,s.p.indexOf(p)))
    const list=choices.map(k=>stations[k])
    if(s.stage===20&&s.crypt.seals.every(n=>n===1))list.push(stations[67],stations[69])
    if(f===11||f===12)list.push(stations[f===11?50:54])
    if(f===10&&s.stage===19&&!s.crypt.thrown&&!s.crypt.stone)list.push(stations[61])
    return list.find(q=>dist(p,q.approach||q)<(q.index===67?1.95:1.46)&&dist(p,q)<(q.index===67?5.2:3))||null
  }
  if(f>=4){
    const n=floorAt(p),stair=stairsNear(p,n)
    if(stair)return stair
    if(n<=4){
      const door=stations[42+n],car=stations[45+n]
      if(dist(p,door)<1.87)return door
      if(dist(p,car)<1.76&&s.power)return car
    }
    return null
  }
  if(f>=2){
    if(f===2){
      if(s.stage===12&&!s.kit&&dist(p,stations[32])<2.65)return stations[32]
      if(s.stage===13&&dist(p,stations[33])<2.54)return stations[33]
    }
    const locker=lockers[f-2]
    if(s.kit&&s.power&&dist(p,locker)<2.48)return locker
    if(dist(p,lifts[f])<2.37)return lifts[f]
    return service.find(q=>dist(p,q)<2.85)||null
  }
  if(upper(p)){
    if(dist(p,threshold)<2.55)return threshold
    if(dist(p,lifts[1])<2.38)return lifts[1]
    const n=suiteAt(p)
    if(n<0)return null
    if(s.kit&&dist(p,upperClosets[n])<2.32)return upperClosets[n]
    if(dist(p,suites[n])<2.95)return suites[n]
    return null
  }
  if(s.stage===21&&s.cat.awake&&dist(p,stations[68])<2.45)return stations[68]
  if(r===4&&s.stage===18&&dist(p,stations[29])<1.48)return stations[29]
  if(r===4&&dist(p,lifts[0])<2.13)return lifts[0]
  if(s?.stage===3&&s.circuit?.includes(7+r)&&dist(p,stations[7+r])<2.08)return stations[7+r]
  if(s?.kit&&dist(p,closets[r])<2.6)return closets[r]
  if(r===4&&dist(p,desks[6])<1.98)return desks[6]
  if(dist(p,desks[r])<(r===1?3.25:2.65))return desks[r]
  return null
}
export function assignment(s,site,i){
  if(site.stairs)return site.index===43?'Try the door to seven':stairLabel(site)
  if(site.hide)return 'Hide'
  if(site.lift){
    if(s.stage===0)return 'Check the lift'
    if(s.stage===10)return 'Take the lift to seven'
    if(s.stage===18&&level(s.p[i])===0)return 'Ride to the archives'
    if(level(s.p[i])===2)return 'Return to the fourth floor'
    if(!s.power)return 'Lift out of service'
    const here=level(s.p[i]),dest=required(s)
    return 'Ride to '+levelNames[here===dest?(dest===0?1:0):dest]
  }
  const k=site.index
  if(k===4&&s.stage===21)return s.cat.awake?'Look at the brass tag':'Wake the cat'
  if(k===4&&s.stage===15)return 'Tell Alma about the call'
  if(k===28&&s.stage===14)return 'Answer the phone'
  if(k===33)return 'Hold to start the generator'
  if(site.label)return site.label
  if(site===outside)return 'Enter Hotel Meridian'
  if(k===4&&s.stage<=0)return s.stage<0?'Wait for your party':'Sign the register'
  if(site.suite!=null)return jobs(s).includes(k)?'Inspect Room '+(701+site.suite):s.fixed.includes(site.suite)?'Room secured':'Check room'
  if(!jobs(s).includes(k)&&!(s.stage===8&&k===24))return 'Inspect'
  switch(s.stage){
    case 1:return 'Talk to '+goalName(s,k)
    case 2:return 'Check the piano'
    case 3:{
      const owner=s.circuit?.indexOf(k)
      if(s.circuit&&owner!==i)return 'P'+(owner+1)+' · '+role(owner)
      return k===s.route[2]?(s.solo?'Connect power':'Hold for power'):k===s.route[3]?'Hold to trace call':'Hold relay switch'
    }
    case 7:return 'Open Room 707'
    case 8:return k===24?(s.solo?'Photograph wiring chart':'Illuminate wiring chart'):'Set breakers'
    case 9:return 'Tune the signal'
  }
  return 'Inspect'
}
export function move(p,u,dt,s){
  if(u.look){p.yaw=u.look[0]+p.offset;p.pitch=u.look[1]}
  const x=p.x,z=p.z,c=Math.cos(p.yaw),sn=Math.sin(p.yaw),speed=dt*(p.map?1.32:walkSpeed)/Math.max(1,Math.hypot(u.x,u.y))
  const street=z< -20
  const nx=street?x:x+speed*(u.x*c-u.y*sn),nz=street?z+speed*Math.min(0,u.y):z+speed*(u.y*c+u.x*sn)
  if(walkable(nx,z,s))p.x=nx
  if(walkable(p.x,nz,s))p.z=nz
  const next=stairCrossing(p,x)
  if(next){
    // Both models meet at the exact same half landing. The camera keeps its
    // direction and the player keeps walking through the coordinate change.
    const low=Math.min(next.floor,next.floor+next.dir)
    const blocked=!s.tour&&(s.stage===11&&low<5||!s.power&&low<4)
    if(blocked){
      p.x=x
      if(!p.hintTime)hint(p,s.stage===11?'Check the door on six before going down.':'The generator is on four.')
    }else{
      p.z=next.z
      if(!s.tour)cue(s,'stairs')
    }
  }
  const d=Math.hypot(p.x-x,Math.abs(p.z-z)>2?0:p.z-z)
  p.moving=d>.00001;p.step+=d*2.21
}
function speak(s,reading){
  change(s,'dialogue');s.reading=reading;s.line=0;cue(s,'murmur')
}
function voting(s){
  change(s,'choice');s.choices.fill(0);s.signed.fill(false)
  cue(s,'page')
}
function finishTalk(s){
  const who=s.reading
  change(s,'walk')
  if(who===-1){
    s.checked=true;s.stage=10;s.score+=200;acquired(s)
    cue(s,'key')
  }else if(who===3){
    s.slip=true;s.stage=15;s.score+=200;cue(s,'static')
    tell(s,'Alma needs to hear this. Return to the front desk.',4)
  }else if(who===-2){
    s.stage=1;cue(s,'page')
  }else if(who===2){
    s.seal=true;s.keys[0]=true;s.stage=16;s.score+=350;acquired(s)
    tell(s,'First skull key. Take the lift to the pool on three.',5)
  }else{
    if(!s.heard[who]){s.heard[who]=true;s.score+=250}
    if(s.heard.every(Boolean))voting(s)
    else{cue(s,'phone');tell(s,'Find '+cast[2-who].name+' for the other side of the story.',4)}
  }
}
function startle(s,caught){
  s.scareKind=s.scares[s.scareNo%s.scares.length]
  s.scare=1.65;s.scareNo++;s.scareSide=s.scareNo%2?1:-1
  s.distress=caught?1:0
  s.ghost.mode='away';s.ghost.timer=27+(s.seed+s.scareNo*3)%12;s.ghost.moving=false
  s.danger=0;s.shock=34+rng(s.seed+s.scareNo*413)()*44
  for(const p of s.p){p.moving=false;p.map=false}
}
function haunt(s,dt){
  if(!s.storm||s.stage===9||s.stage>=18||s.stage===5)return
  s.night+=dt
  const g=s.ghost,people=s.p.slice(0,per(s))
  const eligible=people.filter((p,i)=>!p.hidden&&!s.panels[i]&&!p.arrival)
  if(s.haunt&&(s.haunt.time+=dt)>6)s.haunt=null
  if(!s.kit||!s.power)return
  for(const p of eligible){
    const index=hauntSpots.findIndex((q,i)=>!s.seenHaunts.includes(i)&&level(p)===q.level&&dist(p,q)<5.8&&
      dist(p,q)>.36&&visible(p,q)&&looking(p,q,.957)&&Math.abs(p.pitch)<.59)
    p.gaze=index<0?0:index===p.watch?p.gaze+dt:0;p.watch=index
    if(!s.haunt&&p.gaze>1.1+(s.seed%12)*.06&&index>=0){
      s.haunt={index,time:0};s.seenHaunts.push(index);s.flicker=.72;cue(s,hauntSpots[index].kind)
      s.shock=Math.max(12,s.shock);p.gaze=0
    }
  }
  if(!eligible.length&&g.mode==='away')return
  g.timer-=dt;s.shock-=dt;s.echo-=dt
  if(s.echo<=0){
    const rand=rng(s.seed+1907*++s.beat)
    cue(s,['whisper','bang','scratch','foot','knock','breath'][Math.floor(rand()*6)])
    if(rand()>.66){s.flicker=.88;cue(s,'fuse')}
    s.echo=13+rand()*16
  }
  if(g.mode==='away'){
    s.danger=0;g.moving=false
    if(g.timer<=0&&eligible.length){
      const roll=rng(s.seed+51*s.beat+187*s.scareNo)
      const focus=eligible[Math.floor(roll()*eligible.length)],f=level(focus)
      if(f!==0&&f!==1&&f!==2){g.timer=6;return}
      const at=f===1?{x:focus.x>0?-15:15,z:40}:f===2?{x:focus.x>0?-9:9,z:80}:
        {x:focus.x>0?-12:12,z:focus.z>0?-5:5}
      const kind=(s.seed%3+g.visits++)%3
      Object.assign(g,at,{timer:16+roll()*7,mode:'search',target:people.indexOf(focus),exposure:0,kind})
      g.angle=Math.atan2(focus.x-at.x,focus.z-at.z)
      cue(s,'door')
    }
  }
  if(g.mode!=='away'){
    const possible=eligible.filter(p=>level(p)===level(g))
    if(!possible.length){
      if(g.mode!=='pass'){g.mode='pass';g.timer=2.8;cue(s,'foot')}
      if(g.timer<=0){g.mode='away';g.timer=10}
      g.moving=false;s.danger=0;return
    }
    const target=possible.reduce((a,b)=>dist(g,a)<dist(g,b)?a:b)
    g.target=people.indexOf(target)
    const near=dist(g,target),point=waypoint(g,target,s)
    const exposure=possible.some(p=>p.lamp&&dist(p,g)<9&&looking(p,g,.916)&&visible(p,g))
    if(g.mode!=='pass'&&warded(s,g,people,cue))return
    if(near<1.28&&visible(g,target)&&g.mode!=='pass')return startle(s,true)
    g.exposure=clamp((g.exposure||0)+dt*(exposure?1.3:-.67),0,1)
    if(g.exposure>=1&&g.mode!=='pass'){g.mode='pass';g.timer=1.08;s.flicker=.45;cue(s,'breath')}
    const d=dist(point,g),watch=looking(target,g,.89)&&visible(target,g)
    s.danger=g.mode==='pass'?0:clamp(1-near/12,0,1)
    // Cross the unlit gaps, stop in doorways, and move when nobody is watching.
    const tempo=Math.sin(s.t*3.1+g.step*.35)
    const pace=g.kind===2?(watch?.57:1.25)+Math.max(0,tempo)*1.68:
      g.kind===1?1.21+.54*Math.sin(s.t*.9):watch?.16:1.96
    g.moving=d>.12&&g.mode!=='pass'&&!exposure
    if(g.moving){
      const n=Math.min(d,dt*pace)
      const angle=Math.atan2(point.x-g.x,point.z-g.z)
      g.angle+=Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle))*Math.min(1,dt*7)
      g.x+=(point.x-g.x)*n/d;g.z+=(point.z-g.z)*n/d;g.step+=n*3.1
    }
    if(g.mode==='pass'&&s.cat.hiss&&g.timer>0){
      g.angle+=dt*2.9
      const dx=g.x-deskCat.x,dz=g.z-deskCat.z,d=Math.hypot(dx,dz)||1
      const x=g.x+dx/d*dt*2.7,z=g.z+dz/d*dt*2.7
      if(walkable(x,z,s)){g.x=x;g.z=z}
    }
    if(g.timer<=0){g.mode='away';g.timer=22+(s.seed+s.beat)%15;g.moving=false;s.danger=0;s.beat++}
  }
  if(s.shock<=0&&eligible.length&&!s.haunt&&!s.cat.hiss&&!s.transitionGrace){
    const roll=rng(s.seed+s.scareNo*177+s.beat)
    if(roll()>.33||s.falseAlarm){
      s.falseAlarm=false;startle(s,false)
    }else{
      s.falseAlarm=true;s.shock=7+roll()*13;s.flicker=.5;cue(s,'fuse')
    }
  }
}
function openHall(s){
  s.stage=7;change(s,'possession');s.score+=500
  s.possession={phase:'arrival',clock:0,aim:s.seed%2?2:0,flash:0,light:0,progress:0}
  s.ghost.mode='away';s.danger=0;s.ghost.timer=25
  cue(s,'knock')
}
function possession(s,u,dt){
  const v=s.possession
  v.clock+=dt;v.flash=Math.max(0,v.flash-4*dt)
  if(v.phase==='arrival'){
    if(v.clock>=4.5){v.phase='hold';v.clock=0;cue(s,'static')}
    return
  }
  if(v.phase==='release'){
    v.progress=Math.min(1,v.clock/2.8)
    if(v.clock>2.8){
      change(s,'walk');tell(s,'Find the new door at the far end of the seventh floor.',5)
    }
    return
  }
  let lit=s.solo,shot=false
  for(let i=0;i<per(s);i++){
    const k=u[i],d=k.x||k.y
    if(!s.p[i].tool){
      if(d&&d!==s.old[i]){v.aim=clamp(v.aim+d,0,2);cue(s,'lamp',0,i)}
      if(k.a)lit=true
    }
    if((s.p[i].tool||s.solo)&&k.ap)shot=true
  }
  v.light=clamp(v.light+dt*(lit&&v.aim===1?1.42:-.98),0,1)
  if(shot&&v.light>=.8){
    v.phase='release';v.clock=0;v.flash=1;cue(s,'shutter');cue(s,'freed')
  }else if(shot){cue(s,'tape');v.early=1}
  v.early=Math.max(0,(v.early||0)-dt)
}
function playNotes(s,armed=s.solo){
  s.armed=armed
  s.playAt=s.clock+.35;s.played=0;s.blink=0
}
function piano(s,u,dt){
  const i=s.solo?0:s.pin,key=u[i]
  s.blink=Math.max(0,s.blink-dt)
  if(!s.armed){
    if(s.clock>.25&&u.some((k,j)=>s.p[j].tool!==s.p[i].tool&&k.ap)){
      playNotes(s,true);cue(s,s.p[i].tool?'lamp':'shutter')
    }
    return
  }
  if(s.played<s.code[s.pin]&&s.clock>=s.playAt){
    cue(s,'note',s.pin===0?1:3)
    s.played++;s.playAt=s.clock+.62;s.blink=.24
  }
  if(s.clock<.32)return
  if(key.bp){playNotes(s,true);return}
  const d=key.x||key.y
  if(d&&s.old[i]!==d){s.digit=1+(s.digit-1+4+d)%4;cue(s,'tape')}
  if(key.ap&&s.played===s.code[s.pin]&&s.clock>s.playAt-.39){
    if(s.digit!==s.code[s.pin]){
      cue(s,'error');tell(s,'Wrong dial. Count the notes as they play again.',2.5)
      s.miss++;playNotes(s,true);return
    }
    cue(s,'success');s.pin++
    if(s.pin===s.code.length){
      openHall(s)
    }else{s.clock=0;s.digit=1;playNotes(s);s.messageTime=0}
  }
}
function decide(s,u){
  if(s.clock<.32)return
  const n=per(s)
  for(let i=0;i<n;i++){
    const k=u[i],d=k.x||k.y
    if(d&&d!==s.old[i]){s.choices[i]=1-s.choices[i];s.signed[i]=false;cue(s,'tape',0,i)}
    if(k.ap){s.signed[i]=!s.signed[i];cue(s,'switch',0,i)}
  }
  if(!s.signed.slice(0,n).every(Boolean))return
  const votes=s.choices.slice(0,n).filter(Boolean).length
  const decision=votes*2===n?s.choices[0]:Number(votes*2>n)
  if(s.trust<0){
    s.trust=decision;s.stage=6;change(s,'walk')
    cue(s,'key');tell(s,'Take the lift to seven. Check the rooms listed in your notes.',4)
  }else{
    s.verdict=decision;s.stage=21
    s.score+=Math.max(400,1000-s.miss*50)
    change(s,'walk');cue(s,'phone')
    tell(s,'Alma: “Come back to reception. I left someone there to help you.”',5)
  }
}
function tune(s,u,dt){
  if(s.clock<.25)return
  let matched=true
  for(let i=0;i<per(s);i++){
    const dir=u[i].x||u[i].y
    if(dir&&s.old[i]!==dir){
      s.tuning[i]=(s.tuning[i]+9+dir)%9
      cue(s,s.tuning[i]===s.frequencies[i]?'switch':'tape',0,i)
    }
    if(s.tuning[i]!==s.frequencies[i])matched=false
  }
  s.beacon=clamp(s.beacon+dt*(matched?.65:-.3),0,1)
  if(s.beacon===1){s.score+=600;cue(s,'beacon');voting(s)}
}
function breaker(s,i,k,dt){
  const panel=s.panels[i]
  panel.time+=dt
  if(panel.time<.22)return
  if(k.bp||panel.view==='chart'&&k.ap){s.panels[i]=null;return}
  if(panel.view!=='breaker')return
  const dir=k.x||k.y
  if(dir&&dir!==s.old[i]){s.breakerPick=(s.breakerPick+dir+4)%4;cue(s,'tape',0,i)}
  if(k.ap){
    if(s.solo?!s.schematic:!s.panels.some(v=>v?.view==='chart')){
      hint(s.p[i],s.solo?'Read the wiring chart first.':'Ask a partner to keep the chart open.');cue(s,'error',0,i);return
    }
    const j=s.breakerPick
    s.breakers[j]=!s.breakers[j]
    s.p[i].hintTime=0;cue(s,'switch')
    if(s.breakers.every((x,n)=>x===s.wiring[n])){
      s.score+=350;s.stage=13;change(s,'walk');cue(s,'spark')
      tell(s,'The circuit is ready. Hold the starter at the engine.',4)
    }
  }
}
function explore(s,u,dt){
  // Give a door press priority over ambient effects on the same tick.
  // A crossing partner may still be loading the next room on a slower device.
  s.transitionGrace=u.some(k=>k.ap)||s.p.some(p=>p.arrival>0)?
    1.2:Math.max(0,(s.transitionGrace||0)-dt)
  catStep(s,dt,cue)
  haunt(s,dt)
  if(s.scare)return
  const crew=s.p.slice(0,per(s))
  const api={hint,tell,cue,change}
  tickFittings(s,dt)
  disturb(s,dt,cue)
  chapterTick(s,dt,cue)
  if(s.stage===20){fight(s,u,dt,crew,api);if(s.view!=='walk')return}
  if(s.cart>=0)s.cart+=dt
  s.cable=Math.max(0,s.cable-dt)
  let writing=false
  for(let i=0;i<crew.length;i++){
    const p=s.p[i],key=u[i]
    p.hintTime=Math.max(0,p.hintTime-dt)
    p.map=key.b
    const press=key.look?.[2]
    if(press&&p.toolHeld!==press&&s.entered&&!p.hidden&&!s.panels[i])selectTool(s,p,press,cue,i)
    p.toolHeld=press||false
    p.focus=false
    if(p.arrival>0){p.arrival=Math.max(0,p.arrival-dt);continue}
    if(s.panels[i]){
      p.map=false
      if(s.panels[i].view==='survey')survey(s,i,key,dt,cue,tell)
      else breaker(s,i,key,dt)
      continue
    }
    if(p.hidden){
      if(key.ap){p.hidden=false;cue(s,'emerge',0,i)}
      continue
    }
    move(p,key,dt,s)
    if(s.stage===11&&s.cart<0&&cartTrigger(p)){
      s.cart=0;s.flicker=.36;cue(s,'cart')
    }
    if(s.cart>=0&&s.cart<1&&level(p)===4&&p.z<161.37&&p.z>160.85&&Math.abs(p.x)<2)p.z=161.37
    if(s.stage===11&&s.cart>.62&&!s.cartFright&&level(p)===4&&p.z<165&&Math.cos(p.yaw)<-.46){
      s.cartFright=true
      cue(s,'heel');s.flicker=.19
    }
    const q=nearby(p,s)
    const item=key.ap&&!q?fittingAt(p,s):null
    if(item){
      cue(s,useFitting(s,item),0,i)
      if(item.shelf)s.disturbance.drawer=0
      if(item.shelf&&s.drawerOut)hint(p,'Claim drawer · Gloves, spectacles and a luggage tag.')
      continue
    }
    const find=s.entered&&s.kit?nearestSecret(s,p):-1
    if(key.ap&&find!==-1&&!q){
      s.secrets[find]=.001;cue(s,'secret')
      for(const a of crew){a.secret=find;a.notice=6}
      continue
    }
    if(!q&&p.slot&&s.stage!==20){
      p.focus=key.a
      if(key.ap){
        if(p.slot===3){p.pulse=1;cue(s,'pulse',0,i)}
        else if(p.slot===2&&(p.tool||s.solo)){p.flash=1;cue(s,'shutter',0,i)}
        else cue(s,'lamp',0,i)
      }
    }
    if(!q||q.hide||q.index!==p.spot||!key.a)p.hold=0
    if(!q)continue
    const k=q.index
    if(q.stairs){
      if(!key.ap)continue
      if(k===43){
        if(s.stage===11){
          s.stage=12;s.flicker=.8;cue(s,'knock')
          tell(s,'Jammed. The service room on four has a backup generator.',6)
        }else hint(p,'Blocked from the other side.')
        continue
      }
      if(s.stage===11&&k===40){hint(p,'Try the stairs to seven first.');continue}
      if(k===29&&s.stage===18)position(p,0,365)
      else if(k===30)takeStairs(s,p,q)
      else if(s.stage===11||s.stage===12||s.stage===8||s.stage===13){
        if(q.floor+q.dir<4||q.floor+q.dir>6){hint(p,'Stay between four and six.');continue}
        takeStairs(s,p,q)
      }else if(q.dir===-1&&q.floor>=5&&q.floor<=6)takeStairs(s,p,q)
      else if(q.floor>=2&&q.floor<=4&&q.floor+q.dir>=2&&q.floor+q.dir<=4)takeStairs(s,p,q)
      else{hint(p,'Use the elevator.');continue}
      cue(s,'stairs',0,i);continue
    }
    if(k===32){
      if(key.ap){
        if(!s.solo&&!p.tool){hint(p,'Your partner needs to collect the engineer’s case.');continue}
        s.kit=true;s.stage=8;acquired(s);cue(s,'key');tell(s,'Case found. Check the chart and the breakers.',3)
      }
      continue
    }
    if(k===33){
      if(key.a){
        if(!s.solo&&!p.tool){hint(p,'The engineer needs to hold the starter.');continue}
        if(!s.starter)cue(s,'fuse')
        s.starter=Math.min(1,s.starter+dt*.82)
        if(s.starter===1){
          s.power=1;s.backup=0;s.stage=14;s.score+=250;s.danger=0
          s.ghost.timer=39;s.shock=36+rng(s.seed+4)()*36
          cue(s,'generator');tell(s,'Backup power. Return to the lift outside on four.',5)
        }
      }
      continue
    }
    if(q.lift){
      if(!key.ap)continue
      if(s.stage===10){
        if(!crew.every(a=>gathered(a,q))){hint(p,'Wait for the others by the lift.');continue}
        change(s,'lift');cue(s,'lift');return
      }
      if(k===21){position(p,0,centerZ(4)+5.3);cue(s,'doorway',0,i);continue}
      if(!s.checked||!s.power){hint(p,s.checked?'The lift is out.':'Check in at the front desk first.');continue}
      if(level(p)===required(s)&&![0,1].includes(level(p))){hint(p,'Finish here first.');continue}
      useLift(s,i,cue)
      if(s.stage===14&&level(p)===1)cue(s,'phone')
      continue
    }
    if(s.stage===21&&!q.hide&&(k===4||k===68)){
      if(key.ap){nightAction(s,k,i,api);return}
      continue
    }
    if(k>=44){chapterAction(s,p,key,i,k,crew,api);continue}
    if(q.suite!=null){
      if(key.ap){
        if(jobs(s).includes(k))beginSurvey(s,i,q.suite,cue)
        else hint(p,s.fixed.includes(q.suite)?'This room is quiet now.':'Nobody called from this room.')
      }
      continue
    }
    if(q.hide){
      if(key.ap){p.hidden=true;p.moving=false;p.hold=0;cue(s,'hide',0,i)}
      continue
    }
    p.spot=k
    if(!key.a&&!key.ap)continue
    if(s.stage===8&&(k===24||k===25)){
      if(key.ap){
        if(!s.solo&&p.tool!==Number(k===25)){
          hint(p,p.tool?'Set the breakers on the right.':'Light the wiring chart on the left.');continue
        }
        if(k===25&&s.panels.some(v=>v?.view==='breaker')){hint(p,'Panel in use. Check the chart.');continue}
        if(k===24)s.schematic=true
        p.moving=false;p.hintTime=0;s.panels[i]={view:k===24?'chart':'breaker',time:0}
        cue(s,k===24?'shutter':'lamp',0,i);if(k===24)p.flash=1
      }
      continue
    }
    if((s.stage===0||s.stage===10)&&k!==4)continue
    if(!jobs(s).includes(k)){
      if(s.stage===21)continue
      if(key.ap)hint(p,k===6?'The storm has closed the street.':s.stage===-1?'Wait for everyone to come inside.':'Hold Shift for your notes and map.')
      continue
    }
    if(!key.ap&&s.stage!==3)continue
    if(s.stage===0){speak(s,-1);return}
    if(s.stage===14){
      if(!crew.every(a=>gathered(a,q))){hint(p,'Gather at the ringing phone.');continue}
      speak(s,3);return
    }
    if(s.stage===15){speak(s,-2);return}
    if(s.stage===1){speak(s,s.route.indexOf(k));return}
    if(s.stage===2||s.stage===7){
      if(!crew.every(a=>gathered(a,q))){
        tell(s,'Meet your party at '+(s.stage===2?'the ballroom piano.':'the door to 707.'),3)
        continue
      }
      if(s.stage===2){change(s,'piano');playNotes(s)}
      else{
        Object.assign(s.ghost,{mode:'away',moving:false,target:-1})
        s.danger=0
        change(s,'corridor');startCorridor(s);cue(s,'stretch')
      }
      return
    }
    if(s.stage===3){
      if(!s.solo&&!s.circuit&&p.tool!==Number(k===s.route[3])){
        if(key.ap)hint(p,p.tool?'Photograph the trace at '+rooms[s.route[3]]+'.':'Use your lamp at '+rooms[s.route[2]]+'.')
        continue
      }
      p.focus=true
      if(s.circuit){
        p.hold=Number(k===s.circuit[i]&&key.a)
        if(key.ap&&p.hold)cue(s,'power',0,i)
        continue
      }
      if(k===s.route[2]){
        p.hold=1;s.cable=s.solo?45:.55
        if(key.ap)cue(s,'power')
      }else{
        writing=true
        if(s.cable>0){p.hintTime=0;s.copy=clamp(s.copy+dt/3.25,0,1);p.hold=s.copy}
        else if(!p.hintTime)hint(p,'Waiting for power from '+rooms[s.route[2]]+'.')
        if(s.copy===1){openHall(s);return}
      }
    }
    if(s.stage===9){
      const near=(a,b)=>dist(a,b)<3.4&&!a.hidden
      if(!s.solo&&(!service.slice(2).every(x=>crew.some(a=>near(a,x)))||!crew.every(a=>service.slice(2).some(x=>near(a,x))))){
        tell(s,'Everyone to the roof. Stand at both the radio and the beacon.',3)
        continue
      }
      change(s,'transmit');cue(s,'radio');return
    }
  }
  if(s.stage===3&&s.circuit){
    s.cable=Number(s.p.every((p,i)=>i===1||p.hold>0))
    writing=s.p[1].hold>0
    if(writing&&s.cable){
      s.copy=clamp(s.copy+dt/3.25,0,1)
      if(s.copy===1){openHall(s);return}
    }
  }
  if(!writing&&s.stage===3)s.copy=Math.max(0,s.copy-.07*dt)
}
export function update(s,input,dt){
  if(s.end)return
  const u=s.solo?[input[0]]:input
  s.brief=Math.max(0,s.brief-dt)
  s.flicker=Math.max(0,s.flicker-dt);s.aftershock=Math.max(0,s.aftershock-dt)
  for(const p of s.p){
    p.inventory=Math.max(0,p.inventory-dt);p.pulse=Math.max(0,p.pulse-dt*2.8);p.stagger=Math.max(0,p.stagger-dt)
    p.flash=Math.max(0,p.flash-dt*4.6);p.notice=Math.max(0,p.notice-dt)}
  for(let j=0;j<s.secrets.length;j++)if(s.secrets[j]>0&&s.secrets[j]<1)s.secrets[j]=Math.min(1,s.secrets[j]+dt*.78)
  s.t+=dt;s.clock+=dt;s.messageTime=Math.max(0,s.messageTime-dt)
  const go=u.some(k=>k.ap)
  nightTick(s,dt,cue)
  if(s.scare>0){
    s.scare=Math.max(0,s.scare-dt)
    if(!s.scare)s.aftershock=.57
  }else if(s.view==='intro'){
    s.skip=s.clock>.45&&u.some(key=>key.a)?Math.min(1,s.skip+dt/skipTime):0
    if(s.clock>=arrivalDuration||s.skip>=1){
      s.stage=0;s.entered=true;change(s,'walk')
      s.p.slice(0,per(s)).forEach((p,i)=>{
        position(p,(i%2?1:-1)*(.52+.29*Math.floor(i/2)),7.12+.47*Math.floor(i/2),0,.82)
        p.inventory=4
      })
      cue(s,'doorway')
    }
  }else if(s.view==='lift'){
    if(updateLift(s,u,dt,cue)){
      s.stage=11;change(s,'walk')
      const door=landingSpawn(5)
      s.p.slice(0,per(s)).forEach((p,i)=>{
        position(p,(i%2?1:-1)*(.3+.25*Math.floor(i/2)),door.z-.26+.29*Math.floor(i/2),0,.12)
        p.slot=0;p.lamp=false;p.inventory=4
      })
    }
  }else if(s.view==='walk'){
    if(s.stage===0&&s.clock>=2.53&&s.clock-dt<2.53)cue(s,'fuse')
    explore(s,u,dt)
  }else if(s.view==='tag'||s.view==='ledger'){
    nightChoice(s,u,{cue,tell,change})
  }else if(s.view==='dialogue'){
    if(go&&s.clock>.32){
      s.line++;s.clock=0
      if(s.line>=conversation(s).lines.length)finishTalk(s)
      else cue(s,'page')
    }

  }else if(s.view==='choice')decide(s,u)
  else if(s.view==='piano')piano(s,u,dt)
  else if(s.view==='possession')possession(s,u,dt)
  else if(s.view==='corridor'){
    if(stepCorridor(s,u,dt,cue)){s.score+=900;speak(s,2)}
  }else if(s.view==='transmit')tune(s,u,dt)
  else if(s.view==='result'&&s.clock>1&&go){
    const fate=outcome(s)
    const secretCount=s.secrets.filter(Boolean).length
    s.end={win:true,title:fate.headline,detail:folder(s).title+' · All '+s.fixed.length+' rooms restored. The breach is sealed. '+fate.after+(secretCount===3?' Alma takes the key. “I kept that cab waiting for thirteen years.”':'')}
  }
  for(let i=0;i<u.length;i++)s.old[i]=u[i].x||u[i].y||0
}
