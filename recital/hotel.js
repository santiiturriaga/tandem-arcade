import {position} from './routes.js'
import {suitePositions,suiteObstacles} from './suiteLayout.js'
import {rng,clamp} from '../lib/kit.js'
import {obstacles} from './serviceLayout.js'

export const anomalies=['Nothing unusual','Floating suitcase','Shadow at the window','Clock running backwards','Upside-down chair','Writing on the wall','Handprints on the glass']
export const suites=suitePositions.map(([x,z,side],n)=>({
  x,z:z+side*.8,side,room:n+6,suite:n,index:15+n
}))
export const upperClosets=suitePositions.map(([x,z],n)=>({x:x+4.65,z,hide:true,room:n+6,index:n+6}))
export const lifts=[{x:5.76,z:2.35,index:13,room:4,lift:true,approach:{x:4.18,z:2.35}},
  {x:17.78,z:40,index:14,room:12,lift:true,approach:{x:16.56,z:40}},
  ...[80,120].map((z,i)=>({x:0,z:z+8.8,lift:true,index:21+i,room:13+i,approach:{x:0,z:z+7.3}}))]
export const upper=p=>p.z>20&&p.z<60
export const level=p=>p.z< -20?-1:Math.floor((p.z+20)/40)
export const levelNames=['Lobby','Seventh floor','Generator room','Rooftop','Fifth floor','Sixth floor','Second floor','Third floor','Fourth floor','Basement','The crypt','Swimming pool','Kitchens']
export const levelKey=['L','7','4','R','5','6','2','3','4','B','C','3','2']
export const outside={x:0,z:-45.56,index:23,room:15,approach:{x:0,z:-44.9}}
export const service=[80,120].flatMap((z,i)=>[-7,7].map((x,j)=>({x,z:z-4,index:24+i*2+j,room:13+i,approach:{x,z:z-2.4}})))
export const threshold={x:-17.62,z:40,index:28,room:12,approach:{x:-16.24,z:40}}
export const lockers=[80,120].map((z,i)=>({x:9,z:z+6,hide:true,room:13+i,approach:{x:9,z:z+4.26}}))
export const required=s=>({6:1,7:1,8:2,9:3,11:5,12:2,13:2,14:1,16:11,17:12,18:9,19:10,20:10})[s.stage]??0
export function extraFloor(x,z){
  if(z< -20)return z>=-45.54&&z<=-37.6&&Math.abs(x)<=(z< -40.8?2.49:6)
  const center=z<100?80:120
  if(Math.abs(x)>13.19||Math.abs(z-center)>8.13)return false
  return !obstacles.some(([cx,cz,w,d])=>Math.abs(cx-x)<w+.24&&Math.abs(cz-z)<d+.24)
}
export {serviceRoute} from './serviceRoute.js'
export function suiteAt(p){
  if(p.z>=38&&p.z<=42)return -1
  return (p.z<38?0:3)+(p.x< -6?0:p.x<6?1:2)
}
export function upstairsFloor(x,z){
  if(z<30.68||z>49.32||Math.abs(x)>17.29)return false
  if(Math.abs(z-40)<1.62)return true
  const a=Math.abs(x-12*Math.round(x/12))
  if(Math.abs(Math.abs(z-40)-2)<.47&&a>.66)return false
  if(a>5.55)return false
  for(const [cx,cz,w,d] of suiteObstacles)if(Math.abs(x-cx)<w+.24&&Math.abs(z-cz)<d+.24)return false
  return true
}
export function suiteSight(p,q){
  if(!upper(q))return false
  const a=suiteAt(p),b=suiteAt(q)
  if(a===b)return true
  for(const z of [38,42])if((p.z-z)*(q.z-z)<0){
    const x=p.x+(q.x-p.x)*(z-p.z)/(q.z-p.z)
    if(Math.abs(x-12*Math.round(x/12))>.90)return false
  }
  return !(a>=0&&b>=0&&a%3!==b%3)
}
export function hallRoute(p,q){
  const a=suiteAt(p),b=suiteAt(q)
  if(a===b)return q
  if(a>=0){
    const r=suites[a]
    if(Math.abs(r.x-p.x)>.61)return {x:r.x,z:p.z}
    return {x:r.x,z:40}
  }
  if(b>=0&&Math.abs(p.x-suites[b].x)<=.61)return suites[b]
  if(Math.abs(p.z-40)>1.25)return {x:p.x,z:40}
  if(b>=0&&Math.abs(p.x-suites[b].x)>.61)return {x:suites[b].x,z:40}
  return b<0?q:suites[b]
}
export function hotelState(seed,size){
  const pick=rng(seed^0x7a117d98)
  const shuffle=a=>{
    for(let i=a.length-1;i>0;i--){const j=Math.floor(pick()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  // A handful of genuine faults, with a different route and combinations.
  const check=shuffle([0,1,2,3,4,5]).slice(0,Math.min(6,2+Math.ceil(size/2)))
  const signs=Array(6).fill(0),kinds=shuffle([1,2,3,4,5,6])
  for(const n of check)signs[n]=kinds.pop()
  return {check,signs,observed:Array(6).fill(null),fixed:[],panels:Array(size).fill(null),
    storm:false,stormTime:0,bolt:0,nextBolt:4+pick()*8,rumble:0,dawn:0,
    minutes:17*60+17,incident:0,stormSeed:seed^0x3809aa,
    power:1,breakers:[false,false,false,false],breakerPick:0,
    wiring:shuffle([true,false,true,pick()>.5]),schematic:false,
    frequencies:Array.from({length:size},()=>1+Math.floor(pick()*7)),
    tuning:Array(size).fill(0),beacon:0,trust:-1,verdict:-1,seal:false,
    backup:0,keys:[false,false,false],projector:false,pool:{pump:false,drain:0},kitchen:{oven:false,open:0},
    crypt:{emp:0,charge:0,operator:-1,charging:-1,patchedBy:-1,shelf:0,stone:false,thrown:0,gate:0,seals:[0,0,0],closed:0,foes:[],elapsed:0,nextEcho:6.4,fight:0,spawn:0,wave:.95,ended:0},
    entered:false,kit:false,checked:false,slip:false,cart:-1,starter:0,returning:false,haunt:null,seenHaunts:[],flicker:0,heard:[false,false],street:0,scareKind:-1,
    scares:shuffle([0,1,2,3,4])}
}
export const roundTargets=s=>s.check.filter(n=>!s.fixed.includes(n))
export const onRounds=s=>s.stage===6
export const timeName=s=>{
  const m=Math.floor(s.minutes)
  return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')+(m%1440>=720?' PM':' AM')
}
// No real-time deadline. The next act is earned by doing the work.
export function nightTick(s,dt,cue){
  const chapter=s.stage<0?1037:s.stage===0?1043:s.stage===10?1055:s.stage===11?1088:
    s.stage===12?1124:s.stage===8?1166:s.stage===13?1184:s.stage===14?1198:s.stage===15?1204:s.stage===1?1210+s.heard.filter(Boolean).length*27:
    s.stage===6?1400+s.fixed.length*9:s.stage===2||s.stage===3?1516:
    s.stage===7?1580:s.stage===16?1610:s.stage===17?1648:s.stage===9?1680:s.stage===21?1699:s.stage===18?1710:s.stage===19?1740:s.stage===20?1770:1808
  s.minutes=Math.max(s.minutes,chapter,Math.min(chapter+8,s.minutes+dt*.16))
  if(s.stage===5)s.dawn=Math.min(1,s.dawn+dt*.22)
  if(!s.storm)return
  if(s.power)s.backup+=dt
  s.stormTime+=dt
  s.nextBolt-=dt
  s.bolt=Math.max(0,s.bolt-dt)
  if(s.nextBolt<0&&s.dawn<.6&&s.view!=='piano'&&!s.scare){
    const pick=rng(s.stormSeed+(++s.incident)*257)
    s.bolt=.7;s.rumble=.25+pick()*.77;s.nextBolt=8+pick()*16
  }
  if(s.rumble>0&&(s.rumble-=dt)<=0)cue(s,'thunder')
}
export function useLift(s,i,cue){
  const p=s.p[i],dest=required(s)
  const floor=dest===11?7:dest===12?6:level(p)===dest?(dest===0?1:0):dest
  const xy=[[4.04,2.35],[16.1,40],[0,86.15],[0,126.15]][floor]
  if(floor===6||floor===7)position(p,-.35,floor*40+2,Math.PI,.88)
  else if(floor===9)position(p,0,365,0,.88)
  else position(p,xy[0],xy[1],floor===1?-Math.PI/2:floor===0?Math.PI/2:0,.88)
  cue(s,'lift',0,i)
}
export const fixes=['','Fasten the luggage straps','Close the curtains','Set the hands forward','Set the chair upright','Wipe the wall clean','Clean the glass']
export function beginSurvey(s,i,n,cue){
  const entries=[1,2,3,4,5,6].filter(k=>k!==s.signs[n])
  const rand=rng(s.seed+791*n+137*s.stage)
  const options=[s.signs[n]]
  while(options.length<4)options.push(entries.splice(Math.floor(rand()*entries.length),1)[0])
  for(let j=3;j>0;j--){const k=Math.floor(rand()*(j+1));[options[k],options[j]]=[options[j],options[k]]}
  s.panels[i]={view:'survey',n,options,pick:0,time:0,error:0,repair:0,identified:false}
  s.p[i].moving=false;s.p[i].hold=0
  cue(s,'camera',0,i)
}
export function survey(s,i,key,dt,cue,tell){
  const v=s.panels[i],n=v.n
  v.time+=dt;v.error=Math.max(0,v.error-dt)
  if(v.time<.21)return
  if(key.bp){s.panels[i]=null;return}
  const dir=key.x||key.y
  const lamp=!s.solo&&!s.p[i].tool
  if(lamp){
    v.beam=clamp((v.beam||0)+dt*(key.a?2.5:-.98),0,1)
    s.p[i].focus=key.a
    return
  }
  const light=s.solo||s.panels.some((a,j)=>a?.n===n&&!s.p[j].tool&&a.beam>=.85)
  if(!v.identified){
    if(dir&&dir!==s.old[i]){v.pick=(v.pick+dir+4)%4;v.error=0;cue(s,'tape',0,i)}
    if(!key.ap)return
    if(!light){v.wait=1;cue(s,'tape',0,i);return}
    s.p[i].flash=1;cue(s,'shutter')
    if(v.options[v.pick]!==s.signs[n]){s.miss++;v.error=1.8;cue(s,'error',0,i);return}
    v.identified=true;v.error=0;cue(s,'switch',0,i)
    return
  }
  const steady=s.solo?key.a:s.panels.some((a,j)=>a?.n===n&&!s.p[j].tool&&s.p[j].focus)
  v.repair=Math.min(1,Math.max(0,v.repair+dt*(steady?.82:-.34)))
  if(v.repair<1)return
  s.panels.forEach((a,j)=>{if(a?.view==='survey'&&a.n===n)s.panels[j]=null})
  cue(s,'success');s.score+=280
  s.observed[n]=s.signs[n];s.signs[n]=0;s.fixed.push(n)
  if(!roundTargets(s).length){
    s.stage=s.trust===0?2:3
    tell(s,s.trust===0?'Irene is waiting at the piano. Take the elevator down.':'Crane has the line open. Take the elevator down.',5)
  }else tell(s,'Room '+(701+n)+' is quiet. '+roundTargets(s).length+' left.',2.5)
}
