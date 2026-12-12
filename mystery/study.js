import {clamp,rng} from '../lib/kit.js'
import {gemEvidence} from './mechanisms.js'

// The private wing is a second floor. The lift connects the two coordinate
// systems without dragging a detective away from an unfinished interview.
export const upstairs=z=>z>18
export const lift={x:15.75,z:0,kind:'up',label:'Private wing'}
export const lobby={x:0,z:45.35,kind:'down',label:'Return to venue'}
export const guard={x:-1.75,z:35.25,kind:'guard',label:'Study guard'}
export const shelf={x:0,z:24.65,kind:'shelf',label:'Secret shelf'}
export const books=['Red','Blue','Green','Gold','Violet']
export const bookTitles=['The Last Train','Deep Water','Greenhouse Notes','The Gold Rush','Night Flowers']
export const wingName=(x,z)=>z<34?'Private study':x< -6?'Conservatory':x>6?'Billiard room':'Rotunda'
export const wingReady=s=>s.found[s.tasks.indexOf(1)]&&s.found[s.tasks.indexOf(7)]
export const markers=p=>upstairs(p.z)?p.z<34?[shelf]:[guard,lobby]:[lift]
export const studyState=seed=>({guard:-1,open:0,reveal:0,solved:false,time:0,grace:0,pick:0,target:Math.floor(rng(seed^7315)()*5),caught:0})
export function passage(p,q){
  if(upstairs(p.z)!==upstairs(q.z))return false
  function crosses(edge,a,b,fa,fb,center,radius){
    return (a-edge)*(b-edge)<0&&Math.abs(fa+(fb-fa)*(edge-a)/(b-a)-center)>radius
  }
  if(upstairs(p.z)&&crosses(34,p.z,q.z,p.x,q.x,0,1.6))return false
  for(const x of [-6,6])if(crosses(x,p.x,q.x,p.z,q.z,upstairs(p.z)?40:0,upstairs(p.z)?2.45:4.7))return false
  return true
}
export function clearWing(x,z,s){
  if(z<25.18||z>45.08||Math.abs(x)>15.05)return false
  if(z<34.52){
    if(Math.abs(x)>4.1)return false
    if(z>33.34&&(Math.abs(x)>1.21||s.study.open<.88))return false
  }
  if(z>=34.52&&z<34.95&&Math.abs(x)>1.21)return false
  if(Math.abs(Math.abs(x)-6)<.62&&Math.abs(z-40)>2.09)return false
  if(x>9&&x<13&&z>43.97)return false
  if(Math.hypot(x-guard.x,z-guard.z)<.62)return false
  return true
}
export function findStop(s,p){
  for(const site of markers(p)){
    if(site.kind==='guard'&&s.study.solved)continue
    if(Math.hypot(site.x-p.x,site.z-p.z)<(site.kind==='shelf'?2.68:2.18))return site
  }
}
export function instruction(s,q,i){
  if(q===lift)return 'Take lift to private wing'
  if(q===lobby)return 'Return to main floor'
  if(q===shelf)return s.study.solved?'Review hidden file':'Search the books'
  if(!wingReady(s))return 'Ask about the study'
  return s.solo?'Have partner distract guard':'Hold to distract guard'
}
function reset(s,fx){
  const v=s.study
  v.guard=-1;v.time=0;v.grace=0;v.pick=0;v.caught=3.6
  for(const p of s.p)if(upstairs(p.z)&&p.z<34.8){
    p.x=.46;p.z=36.96;p.moving=false
  }
  s.view='walk';s.clock=0;fx('hit',.72,.55)
}
export function useSite(s,site,i,fx){
  const v=s.study,p=s.p[i]
  if(site===lift||site===lobby){
    if(v.guard===i&&!v.solved)reset(s,fx)
    Object.assign(p,{x:site===lift?[-.48,.48,-1.44,1.44][i%4]:13.09,z:site===lift?(i<4?42.5:43.55):0,height:0,vy:0,moving:false,arrival:.52})
    if(s.solo)Object.assign(s.p[1],{x:p.x+.5,z:p.z+1.05})
    s.wait[i]=0;fx('leaf',.63)
  }else if(site===guard){
    if(!wingReady(s)){v.ask=4;fx('tick');return}
    if(v.guard>=0)return
    v.guard=i;v.time=s.solo?32:24;v.grace=1.15;v.caught=0;v.ask=0;v.pick=0
    fx('hum',.74)
  }else if(site===shelf&&(v.time>0||v.solved)){
    s.owner=i;s.view=v.solved?'secret':'books';s.clock=0;fx('leaf')
  }
}
export function studyTick(s,u,dt,fx){
  const v=s.study
  for(const p of s.p)p.arrival=Math.max(0,(p.arrival||0)-dt)
  v.ask=Math.max(0,(v.ask||0)-dt);v.caught=Math.max(0,v.caught-dt)
  v.open=clamp(v.open+dt*(v.time>0||v.solved?1.55:-2.4),0,1)
  if(v.solved){v.reveal=clamp(v.reveal+dt*.68,0,1);return}
  if(v.guard<0)return
  v.time=Math.max(0,v.time-dt)
  const p=s.p[v.guard],held=u[v.guard].a&&Math.hypot(p.x-guard.x,p.z-guard.z)<2.46
  v.grace=s.solo||held?1.15:Math.max(0,v.grace-dt)
  if(!v.grace||!v.time){reset(s,fx);return}
  if(s.view!=='books'||s.clock<.26)return
  const k=u[s.owner],dir=k.x||k.y
  if(k.bp){s.view='walk';s.clock=0;return}
  if(dir&&dir!==s.oldX[s.owner]){v.pick=(v.pick+dir+5)%5;fx('leaf',1.18)}
  if(k.ap){
    if(v.pick!==v.target){s.flash=1.4;v.time=Math.max(0,v.time-2);fx('hit',.86,.48);return}
    v.solved=true;v.guard=-1;v.time=0;v.reveal=.001;s.score+=500
    s.view='secret';s.clock=0;s.flash=0;fx('hum',.53,.96);fx('gem',.7)
  }
}
export function hiddenFile(s){
  const {color,expected,swapped}=gemEvidence(s)
  return swapped?'The owner insured a '+expected+' stone. The one you tested was '+color+'. Someone swapped the gem before the murder.':
    'The stone is '+color+', just as the owner recorded. The theft report was a lie. Someone wanted you looking for a missing gem.'
}
