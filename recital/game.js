import {upper,lifts,suites,suiteAt,upperClosets,suiteSight,hotelState,roundTargets,onRounds,nightTick,useLift,beginSurvey,survey} from './hotel.js'
import {walkable,waypoint} from './navigation.js'
export {walkable,waypoint}
import {clamp,rng} from '../lib/kit.js'
import {files} from './files.js'
export {draw} from './hud.js'
export const fileCount=files.length
export const walkSpeed=4.05

export const meta={
  id:'recital',title:'The Hotel',genre:'Adventure',color:'#dcb376',firstPerson:true,
  goal:'New York City, 1938. Guests have reported strange activity at Hotel Meridian. Check in, investigate their stories and make it to sunrise.',
  controls:'WASD to walk, drag or Q/E to turn. Space to inspect. Hold Shift for your map and notes.',
  tip:'Take the lobby elevator to the seventh floor. Compare rooms carefully. Turn on sound at a comfortable volume.',
  tags:'hotel new york city manhattan storm horror investigation anomalies ghost co-op piano first person 3D',target:4100
}
export const rooms=['Hotel Office','Palm Ballroom','Switchboard','Dining Room','Lobby','Lost Property',...suites.map(q=>'Room '+(701+q.suite)),'Seventh floor']
export const labels=['Filing cabinet','Grand piano','Telephone desk','Dinner service','Guest register','Luggage rack','Front doors',...Array(6).fill('Wall switch'),'Elevator to floor 7','Elevator to lobby']
export const cx=i=>(i%3-1)*12,cz=i=>i<3?-5:5
export const roomAt=p=>upper(p)?(suiteAt(p)<0?12:6+suiteAt(p)):(p.z>=0?3:0)+(p.x< -6?0:p.x<6?1:2)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const desks=rooms.slice(0,6).map((_,i)=>({x:cx(i),z:cz(i)-2.45,room:i,index:i})).concat({x:0,z:9.6,room:4,index:6})
export const closets=rooms.slice(0,6).map((_,i)=>({x:cx(i)+3.9,z:cz(i)+3.9,room:i,hide:true,index:i}))
// Under the sconce beside each interior doorway. Route to the open floor
// in front of the switch, since the wall itself is outside walkable space.
export const stations=desks.concat(rooms.slice(0,6).map((_,room)=>{
  const side=room%3===0?1:-1,z=cz(room)-2.4
  return {x:cx(room)+side*5.72,z,room,index:7+room,side,approach:{x:cx(room)+side*4.14,z}}
}),lifts,suites)
export const colors=['#9ef4d6','#ffd28d','#96cdff','#ff9a93','#d9afff','#cbef78','#ffabd8','#7be9f9']
export const folder=s=>files[s.file]
export const per=s=>s.solo?1:s.p.length
export const spares=s=>4+Math.ceil((s.p.length-2)/3)-s.damage
const shuffle=(arr,r)=>{for(let j=arr.length-1;j>0;j--){const i=Math.floor(r()*(j+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const person=i=>({x:i?.76:-.76,z:7.05,pitch:0,yaw:0,step:0,moving:false,hidden:false,map:false,hint:'',hintTime:0,hold:0,spot:-1})
export const jobs=s=>onRounds(s)?roundTargets(s).map(n=>15+n):[[4],s.route.slice(0,2).filter(k=>!s.collected.includes(k)),[1],s.circuit||s.route.slice(2),[4],[6]][s.stage]
export const role=i=>i===0?'Power':i===1?'Trace':'Relay'
export const gathered=(p,q)=>!p.hidden&&dist(p,q)<=4
export const objective=s=>[
  'Check in at the lobby desk',
  'Investigate two guest complaints',
  'Meet at the ballroom piano',
  s.solo?'Connect the power, then trace the call':s.circuit?'Hold all switches together':'Power the line and trace the call',
  'File your report in the lobby',
  'Meet at the front doors',
  'Inspect rooms on floor 7',
  'Find the room that changed'
][s.stage]
export function create(seed,solo,size=2){
  const rand=rng(seed),file=Math.floor(rand()*files.length)
  const route=shuffle([0,2,3,5],rand)
  const questions=files[file].questions.map(([q,...options])=>({q,options:shuffle(options,rand)}))
  const code=[2+Math.floor(rand()*3),1+Math.floor(rand()*4)]
  const count=solo?2:clamp(size|0,2,8)
  const p=Array.from({length:count},(_,i)=>person(i))
  if(count>2){
    const notes=rng(seed+127)
    p.forEach((actor,i)=>{
      actor.x=(i%2?1:-1)*(i%4<2?.76:2.28)
      actor.z=i<4?7.05:5.87
      if(i>=2)code.push(1+Math.floor(notes()*4))
    })
  }
  return {...hotelState(seed,count),seed,file,solo,route,questions,code,score:0,t:0,clock:0,stage:0,view:'intro',
    p,collected:[],old:p.map(()=>0),soundEvents:[],eventId:0,
    ...(count>2?{circuit:[route[2],route[3],...[route[0],route[1],4,1,route[2],route[3]].slice(0,count-2).map(n=>7+n)]}:{}),
    dark:false,night:0,danger:0,scare:0,scareNo:0,scareSide:1,
    shock:8+rand()*15,echo:3+rand()*4,beat:0,distress:0,damage:0,miss:0,
    ghost:{x:0,z:-4.7,step:0,moving:false,angle:0,mode:'away',timer:11+rand()*8,target:-1},
    question:0,choices:p.map(()=>0),signed:p.map(()=>false),message:'',messageTime:0,
    pin:0,digit:1,playAt:0,played:0,blink:0,cable:0,copy:0,reading:-1,end:null}
}
function cue(s,kind,n=0,who=-1){
  if(s.soundEvents.length>=24)s.soundEvents.shift()
  s.soundEvents.push({id:++s.eventId,t:s.t,kind,n,who})
}
function tell(s,msg,seconds=3){s.message=msg;s.messageTime=seconds}
function hint(p,msg){p.hint=msg;p.hintTime=2.6}
function change(s,view){
  s.view=view;s.clock=0;s.messageTime=0
  for(const p of s.p){p.moving=false;p.hold=0;p.map=false}
}
export function visible(p,q){
  if(upper(p))return suiteSight(p,q)
  if(upper(q))return false
  if(p.z*q.z<0){
    const x=p.x+(q.x-p.x)*p.z/(p.z-q.z)
    if(Math.abs(x-cx(roomAt({x,z:0})))>1.56)return false
  }
  for(const x of [-6,6])if((p.x-x)*(q.x-x)<0){
    const z=p.z+(q.z-p.z)*(x-p.x)/(q.x-p.x)
    if(Math.abs(Math.abs(z)-5)>1.55)return false
  }
  return true
}
export function nearby(p,s){
  const r=roomAt(p)
  if(upper(p)){
    if(dist(p,lifts[1])<2.38)return lifts[1]
    const n=suiteAt(p)
    if(n<0)return null
    if(dist(p,upperClosets[n])<2.32)return upperClosets[n]
    if(dist(p,suites[n])<2.95)return suites[n]
    return null
  }
  if(r===4&&dist(p,lifts[0])<2.13)return lifts[0]
  if(s?.stage===3&&s.circuit?.includes(7+r)&&dist(p,stations[7+r])<2.08)return stations[7+r]
  if(dist(p,closets[r])<2.6)return closets[r]
  if(r===4&&dist(p,desks[6])<1.98)return desks[6]
  if(dist(p,desks[r])<(r===1?3.25:2.65))return desks[r]
  return null
}
export function assignment(s,site,i){
  if(site.hide)return 'Hide in wardrobe'
  if(site.lift)return upper(s.p[i])?'Ride down to the lobby':s.storm?'Ride up to floor 7':'Check elevator'
  if(site.suite!=null)return jobs(s).includes(site.index)?'Inspect Room '+(701+site.suite):'Review room'
  if(s.circuit&&s.stage===3&&s.circuit.includes(site.index)){
    const owner=s.circuit.indexOf(site.index)
    return i===owner?['Hold to power line','Hold to trace call'][owner]||'Hold relay switch':'P'+(owner+1)+' · '+role(owner)
  }
  if(s.circuit&&s.collected.includes(site.index))return 'Read notes with Shift'
  if(!jobs(s).includes(site.index))return s.collected.includes(site.index)?'Read record':'Inspect'
  if(s.stage===3)return site.index===s.route[2]?(s.solo?'Connect power':'Hold to power line'):'Hold to trace call'
  return ['Sign the register','Hold to examine','Check the piano','','File report','Leave together'][s.stage]
}
function move(p,u,dt){
  if(u.look){p.yaw=u.look[0];p.pitch=u.look[1]}
  const x=p.x,z=p.z,c=Math.cos(p.yaw),sn=Math.sin(p.yaw),speed=dt*(p.map?1.65:walkSpeed)/Math.max(1,Math.hypot(u.x,u.y))
  const nx=x+speed*(u.x*c-u.y*sn),nz=z+speed*(u.y*c+u.x*sn)
  if(walkable(nx,z))p.x=nx
  if(walkable(p.x,nz))p.z=nz
  const d=Math.hypot(p.x-x,p.z-z)
  p.moving=d>.00001;p.step+=d*3.85
}
function read(s,index){
  const old=s.collected.indexOf(index)
  if(old<0){
    s.collected.push(index)
    s.score+=500
    if(s.collected.length===2)s.stage=6
    if(s.collected.length===3){s.stage=7;s.signs[s.changed]=s.replacement}
  }
  s.reading=s.collected.indexOf(index);change(s,'record');cue(s,'tape')
}
const center=id=>({x:cx(id),z:cz(id)})
function startle(s,caught){
  s.scare=1.65;s.scareNo++;s.scareSide=s.scareNo%2?1:-1
  s.distress=caught?1:0
  if(caught){s.damage++;s.score=Math.max(0,s.score-180)}
  s.ghost.mode='away';s.ghost.timer=(caught?19:12)+s.seed%7;s.ghost.moving=false
  s.danger=0;s.shock=27+rng(s.seed+s.scareNo*413)()*35
  for(const p of s.p){p.moving=false;p.hold=0;p.map=false}
}
function haunt(s,dt){
  if(!s.dark||s.stage===5)return
  if(s.panels.slice(0,per(s)).every(Boolean))return
  s.night+=dt
  const g=s.ghost,people=s.p.slice(0,per(s)),rnd=rng(s.seed+1907*s.beat)
  g.timer-=dt;s.shock-=dt;s.echo-=dt
  if(s.echo<=0){
    s.beat++
    cue(s,['whisper','bang','door'][Math.floor(rnd()*3)])
    s.echo=7+rnd()*14
  }
  if(g.mode==='away'){
    s.danger=0;g.moving=false
    if(g.timer<=0){
      // Begin out of sight. Movement and working machinery attract attention.
      const roomsByDistance=[0,1,2,3,4,5].sort((a,b)=>Math.min(...people.map(p=>dist(p,center(b))))-Math.min(...people.map(p=>dist(p,center(a)))))
      const upstairs=people.filter(p=>upper(p))
      const watchSuites=upstairs.length&&(upstairs.length===people.length||onRounds(s))
      const at=watchSuites?{x:upstairs[0].x>0?-15:15,z:40}:center(roomsByDistance[s.circuit?0:Math.floor(rnd()*2)])
      g.x=at.x;g.z=at.z;g.timer=10+rnd()*6;g.mode='search';g.target=-1
      s.beat++;cue(s,'door')
    }
  }
  if(g.mode!=='away'){
    let best=Infinity,id=-1
    for(let i=0;i<people.length;i++){
      const p=people[i],d=dist(g,p)-(p.moving?3:0)-(p.hold>0?5:0)
      if(!p.hidden&&upper(p)===upper(g)&&!s.panels[i]&&d<best){best=d;id=i}
    }
    if(id>=0&&g.mode==='search')g.target=id
    if(id===-1&&g.mode==='search'){
      g.mode='pass';g.timer=3.3+rnd()*2.9;g.target=g.target<0?0:g.target
      s.beat++;s.score+=70
    }
    if(id>=0&&g.mode==='pass'&&!people[g.target]?.hidden){g.mode='search';g.timer=4.8}
    const target=people[g.target]||people[0]
    if(upper(target)!==upper(g)){g.mode='away';g.timer=4;g.moving=false;s.danger=0;return}
    const point=waypoint(g,target)
    const d=dist(point,g),close=Math.min(...people.map(p=>dist(p,g)))
    s.danger=clamp(1-close/13,0,1)
    const pace=1-.025*Math.max(0,people.length-2)
    const step=Math.min(d,(g.mode==='pass'?2:close<5?2.06:2.9)*dt*pace)
    g.moving=d>.9||g.mode!=='pass'&&d>.1
    if(g.moving&&d>.001){
      g.angle=Math.atan2(point.x-g.x,point.z-g.z)
      g.x+=(point.x-g.x)*step/d;g.z+=(point.z-g.z)*step/d;g.step+=step*4.4
    }
    if(id>=0&&s.night>5&&people.some((p,i)=>!p.hidden&&!s.panels[i]&&dist(p,g)<1.14&&visible(p,g)))return startle(s,true)
    if(g.timer<=0){
      g.mode='away';g.timer=9+rnd()*10;g.moving=false
      s.danger=0;cue(s,'door');s.beat++
    }
  }
  if(s.shock<=0&&s.scareNo<2&&people.some((p,i)=>!p.hidden&&!s.panels[i]&&!p.arrival))startle(s,false)
}
function playNotes(s){
  s.playAt=s.clock+.35;s.played=0;s.blink=0
}
function piano(s,u,dt){
  const i=s.solo?0:s.pin,key=u[i]
  s.blink=Math.max(0,s.blink-dt)
  if(s.played<s.code[s.pin]&&s.clock>=s.playAt){
    cue(s,'note',s.pin===0?1:3)
    s.played++;s.playAt=s.clock+.62;s.blink=.24
  }
  if(s.clock<.32)return
  if(s.circuit?key.bp:u.some(k=>k.bp)){playNotes(s);return}
  const d=key.x||key.y
  if(d&&s.old[i]!==d){s.digit=1+(s.digit-1+4+d)%4;cue(s,'tape')}
  if(key.ap&&s.played===s.code[s.pin]&&s.clock>s.playAt-.39){
    if(s.digit!==s.code[s.pin]){
      cue(s,'error');tell(s,'Wrong dial. Count the notes as they play again.',2.5)
      s.miss++;playNotes(s);return
    }
    cue(s,'success');s.pin++
    s.score+=Math.floor(500*s.pin/s.code.length)-Math.floor(500*(s.pin-1)/s.code.length)
    if(s.pin===s.code.length){
      s.stage=3;change(s,'walk')
      tell(s,s.solo?'Connect the power, then trace the caller.':s.circuit?'Split up. Each player must hold Space at their marked station.':'Split up. One person powers the line. The other traces the call.',5)
      if(!s.scareNo)s.shock=Math.min(s.shock,1.5+rng(s.seed+17)()*5)
    }else{s.clock=0;s.digit=1;playNotes(s);s.messageTime=0}
  }
}
function report(s,u){
  if(s.clock<.3)return
  if(u.some(k=>k.bp)){change(s,'walk');return}
  const entry=s.questions[s.question],answer=folder(s).questions[s.question][1]
  for(let i=0;i<per(s);i++){
    const d=u[i].x||u[i].y
    if(d&&d!==s.old[i]){s.choices[i]=(s.choices[i]+d+3)%3;s.signed[i]=false;cue(s,'tape',0,s.circuit?i:-1)}
    if(u[i].ap){s.signed[i]=!s.signed[i];cue(s,'tape',0,s.circuit?i:-1)}
  }
  if(!s.signed[0]||(!s.solo&&!s.signed.every(Boolean)))return
  s.signed.fill(false)
  if(!s.solo&&s.choices.some(n=>n!==s.choices[0])){tell(s,'You picked different answers. Agree on one and sign again.');return}
  if(entry.options[s.choices[0]]!==answer){s.miss++;cue(s,'error');tell(s,'Check your notes. That answer doesn’t fit.');return}
  s.score+=400;s.question++;s.choices.fill(0);s.messageTime=0
  cue(s,'success')
  if(s.question===2){
    s.stage=5;s.ghost.mode='away';s.ghost.moving=false;s.danger=0
    change(s,'walk');cue(s,'dawn')
    tell(s,'Daybreak. The street is clear. Meet at the front doors.',5)
  }
  else s.clock=0
}
function explore(s,u,dt){
  haunt(s,dt)
  if(s.scare)return
  s.cable=Math.max(0,s.cable-dt)
  let writing=false
  for(let i=0;i<per(s);i++){
    const p=s.p[i],key=u[i]
    p.hintTime=Math.max(0,p.hintTime-dt);p.map=key.b
    if(p.arrival>0){p.arrival=Math.max(0,p.arrival-dt);continue}
    if(s.panels[i]){p.map=false;survey(s,i,key,dt,cue,tell);continue}
    if(p.hidden){
      if(key.ap){p.hidden=false;cue(s,'emerge',0,s.circuit?i:-1)}
      continue
    }
    move(p,key,dt)
    const q=nearby(p,s)
    if(!q||q.hide||q.index!==p.spot||!key.a)p.hold=0
    if(!q){if(key.ap)hint(p,'Hold Shift to see the floor plan.');continue}
    const k=q.index
    if(q.lift){
      if(key.ap){
        if(s.storm&&s.stage!==5)useLift(s,i,cue)
        else hint(p,s.stage===5?'Your cab is waiting at the main entrance.':'The clerk has the elevator key. Check both complaints.')
      }
      continue
    }
    if(q.suite!=null){
      const n=q.suite
      if(key.ap){
        if(jobs(s).includes(k))beginSurvey(s,i,n,cue)
        else hint(p,s.observed[n]!=null?'Already checked. Hold Shift to review your notes.':'This room has no open complaints.')
      }
      continue
    }
    if(q.hide){
      if(key.ap){p.hidden=true;p.moving=false;p.hold=0;cue(s,'hide',0,s.circuit?i:-1)}
      continue
    }
    p.spot=k
    if(!key.a&&!key.ap)continue
    if(onRounds(s)){if(key.ap)hint(p,'Take the elevator beside the lobby desk.');continue}
    if(!jobs(s).includes(k)){
      if(key.ap){
        if(s.collected.includes(k)){
          if(s.circuit){hint(p,'Hold Shift to read your notes.');continue}
          read(s,k);return
        }
        hint(p,k===6?'Finish the report before leaving.':'Nothing to log here yet. Hold Shift for your map.')
      }
      continue
    }
    if(s.stage===0){
      s.stage=1;s.score+=200;cue(s,'success');cue(s,'phone')
      tell(s,'Check both marked rooms. Hold Shift to see where they are.',4)
      return
    }
    if(s.stage===1){
      p.hold+=dt
      if(p.hold>=1.28){read(s,k);return}
    }else if(s.stage===2||s.stage===5){
      if(!key.ap)continue
      if(!s.solo&&!s.p.every(person=>gathered(person,q))){
        tell(s,(s.circuit?'Gather everyone at the ':'Meet your partner at the ')+labels[k].toLowerCase()+'.',2.7)
        if(s.circuit)continue
        return
      }
      if(k===1){change(s,'piano');playNotes(s)}
      else{change(s,'result');s.score+=Math.max(150,800-s.miss*75-s.damage*85);cue(s,'success')}
      return
    }else if(s.stage===3){
      if(s.circuit){
        p.hold=Number(k===s.circuit[i]&&key.a)
        if(key.ap&&p.hold)cue(s,'power',0,i)
        continue
      }
      if(k===s.route[2]){
        p.hold=1;s.cable=s.solo?35:.52
        if(key.ap)cue(s,'power')
      }else{
        writing=true
        if(s.cable>0){p.hintTime=0;s.copy=clamp(s.copy+dt/3.6,0,1);p.hold=s.copy}
        else if(!p.hintTime)hint(p,'Waiting for power from '+rooms[s.route[2]]+'.')
        if(s.copy===1){read(s,k);return}
      }
    }else if(s.stage===4&&key.ap){
      if(s.p.slice(0,per(s)).some(upper)){tell(s,'Wait for everyone to come down to the lobby.',3);return}
      change(s,'report');return
    }
  }
  if(s.stage===3&&s.circuit){
    // Resolve every switch after movement, once per tick regardless of
    // player order. Only the operator at the recorder can advance the copy.
    s.cable=Number(s.p.every((p,i)=>i===1||p.hold>0))
    writing=s.p[1].hold>0
    if(writing&&s.cable){
      s.copy=clamp(s.copy+dt/3.6,0,1)
      if(s.copy===1)read(s,s.route[3])
    }
  }
  if(!writing&&s.stage===3)s.copy=Math.max(0,s.copy-.07*dt)
}
export function update(s,input,dt){
  if(s.end)return
  const u=s.solo?[input[0],{}]:input
  s.t+=dt;s.clock+=dt;s.messageTime=Math.max(0,s.messageTime-dt)
  const go=u.some(k=>k.ap)
  nightTick(s,dt,cue)
  if(s.scare>0){
    s.scare=Math.max(0,s.scare-dt)
    if(!s.scare){
      if(spares(s)<=0)s.end={win:false,title:'Missing guests',detail:'The morning clerk found your camera in the hall. Hide in a wardrobe when footsteps get close.'}
      else if(s.distress)tell(s,'Hide in a wardrobe when footsteps get close. '+spares(s)+' chance'+(spares(s)===1?'':'s')+' left.',4)
    }
  }else if(s.view==='intro'){
    if(s.clock>.5&&go){change(s,'walk');cue(s,'tape')}
  }else if(s.view==='storm'){
    if(s.clock>7.4||s.clock>1.2&&go){
      change(s,'walk')
      tell(s,'The clerk left the elevator key. Check the rooms on floor 7.',4.5)
    }
  }else if(s.view==='walk')explore(s,u,dt)
  else if(s.view==='record'){
    if(s.clock>.46&&go){
      change(s,'walk')
      if(!s.storm&&s.stage===6){
        s.storm=true;s.dark=true;s.bolt=.72;s.rumble=.37;s.ghost.timer=23
        change(s,'storm');cue(s,'power')
      }else if(s.stage===7){
        cue(s,'phone');s.ghost.timer=Math.max(s.ghost.timer,8)
        tell(s,'Another call from floor 7. One of the rooms has changed.',5)
      }else if(!s.dark){
        s.dark=true;cue(s,'power');tell(s,'The lights just went out. Hide in a wardrobe if footsteps get close.',5)
      }
    }
  }else if(s.view==='piano')piano(s,u,dt)
  else if(s.view==='report')report(s,u)
  else if(s.view==='result'&&s.clock>.8&&go){
    s.end={win:true,title:'Report filed',detail:folder(s).title+' · Three records saved. '+s.damage+' close call'+(s.damage===1?'':'s')+'.'}
  }
  s.old=u.map(k=>k.x||k.y||0)
}
