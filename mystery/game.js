import {setupMechanism,stepMechanism} from './mechanisms.js'
import {studyState,studyTick,useSite} from './study.js'
import {clamp,rng} from '../lib/kit.js'
import {venues,fileNumber} from './cases.js'
import {layout,populate,shuffle,puzzleSetup,unlockNew} from './layout.js'
import {accounts} from './statements.js'
export {stations,methods} from './layout.js'
import {detective,nearest,paired,takeStep,jump,followUps} from './floor.js'
import {groupWalk} from './group.js'
import {returnsDesk,deskInput,returnsResult} from './returns.js'
export {nearest} from './floor.js'
export {walkable} from './floor.js'
export const walkSpeed=3.9
export {draw} from './scene.js'

export const meta={
  id:'alibi',title:'Murder Mystery',genre:'Adventure',color:'#ffcd83',
  goal:'Measure the footprint, match the badge and prove which guest lied.',
  controls:'WASD to walk. Drag or use Q/E to look. Space interacts or jumps. J always jumps. Shift opens your casebook.',
  tip:'Follow the compass to the private wing. Solve both tables, distract the guard and search the study. Shift asks a follow-up during interviews.',
  target:3800,tags:'ocean liner ship mariner first person 3D detective murder mystery crime mansion building manor swim club museum theater stadium observatory noir co-op'
}
export const names=['Celia Hart','Omar Reed','Mei Lin','Elias Voss','Anika Shah','Santi Cruz','June Bellamy','Laurent Vale','Detective A','Detective B','Lina Rossi','Vincent Park','Safiya Cole','Ravi Mehta','Nina Blake','Henry Moss','Farah Noor','Andre Silva']
export const roles=['Collector','Architect','Journalist','Historian','Attorney','Photographer','Composer','Promoter','Detective','Detective','Violinist','Chef','Editor','Watchmaker','Actor','Botanist','Pilot','Curator']
export const guestIDs=names.map((_,i)=>i).filter(i=>i!==8&&i!==9)
// Select the whole cast on the host. Both browsers then replay just the seed.
export function castSeed(n,venue,index,last){
  const step=venues.length
  let seed=Math.floor((n>>>1)/step)*step+venue
  const count=venues[venue].cases.length
  for(let tried=0;;seed+=step){
    if(Math.floor(rng(seed)()*count)!==index)continue
    const {cast,tasks}=create(seed,false)
    if(!Array.isArray(last?.cast)||!Array.isArray(last?.tasks)){
      if(cast.includes(5)&&cast.includes(10))return seed
    }else if(cast.every(id=>!last.cast.includes(id))&&tasks.some(k=>!last.tasks.includes(k)))return seed
    // Bound the search even if a later content update changes the pool.
    if(++tried>=512)return seed
  }
}
const traces=[
  ['guest pin','The broken pin under the rug is','A mirror shows the guest leaving. Their pin shows'],
  ['gallery pass','The victim held a piece of a gallery pass. It’s','The case glass caught a reflection of the pass. Its logo is'],
  ['mask clasp','A piece of a mask clasp caught on the victim’s sleeve. It’s','In the dressing room mirror, you can see a clasp shaped like'],
  ['locker token','A locker token left a mark by the pool. The metal is','A photo from the pool shows the guest’s token. It has'],
  ['VIP badge','An usher found part of a VIP badge. The metal is','The stadium replay shows a badge with a cutout shaped like'],
  ['lapel badge','The metal on the victim’s coat comes from a badge. It’s','A photo taken under the dome shows a badge shaped like'],
  ['cabin pin','A broken cabin pin lay by the body. It’s','A reflection in the window shows the pin. Its symbol is']
]
export const objectName=s=>traces[s.venue][0]
export const caseLead=s=>facts(s).file
export const exhibit=s=>{
  const file=facts(s).file,lead=caseLead(s)
  const [metal,emblem]=tag(s.pins[s.killer]).split(' · ')
  return {title:file.title,victim:file.victim,number:fileNumber(s),venue:s.venue,object:lead.object,inscription:lead.inscription,metal,emblem}
}
export function facts(s){
  const venue=venues[s.venue],file=venue.cases[s.caseNo]
  return {venue,file}
}
export const tag=s=>['Silver','Brass'][s%2]+' · '+['Oak leaf','Swallow'][s>>1]
export function testimony(s,i){
  const f=caseLead(s),part=s.parts[i]
  if(!part)return f.alibi
  if(part<=3)return f.truths[part-1]
  return f.twomore?.[part-4]??accounts[s.venue][((s.seed>>>5)+part)%8]
}
export function detail(s,i){
  const f=caseLead(s),part=s.parts[i]
  return f.follow[part]??f.twoanswers?.[part-4]??extraNotes[s.venue][part-4]
}
const extraNotes=[
  ['I wrote the time on the back of my invitation. It’s still in the cloakroom.','The hall clock had just chimed. I could hear it even with the doors shut.'],
  ['The museum pass in my pocket has a fresh punch from the attendant.','I remember the school group coming in. Everyone wore a green hat.'],
  ['The stage manager called for quiet twice. I heard it over the speaker.','I handed the usher my ticket after the lights dimmed. The stub is in the bin.'],
  ['My towel was still on the rail. The coach recognised the stitched initials.','The tiles were wet. You can see where my shoes left a print.'],
  ['Ask the steward in the yellow vest. I showed my pass twice.','I still have the photograph from the concourse, with the match clock behind me.'],
  ['Someone dropped a brass lens cap nearby. The dent was already there.','The assistant in the red scarf asked me to turn off my phone light.']
]
export const reasons=s=>s.reasons.map(i=>caseLead(s).why[i])
export function evidence(s,i){
  const {file}=facts(s),pin=s.pins[s.killer]
  if(s.tasks[i]===6)return 'We found a shoe print next to '+file.victim+'. It’s size EU '+s.printSize+'. Compare the size with each guest’s shoes.'
  if(i===0)return traces[s.venue][1]+' '+(pin%2?'brass':'silver')+'. Check which guests wore that metal.'
  if(i===1)return traces[s.venue][2]+' '+(pin>1?'a swallow.':'an oak leaf.')
  if(i===2)return file.evidence
  if(i===3)return file.twist
  return file.record
}
export function create(seed,solo,size=2){
  size=solo?2:clamp(Math.trunc(size),2,8)
  const pick=rng(seed),venue=seed%venues.length
  const caseNo=Math.floor(pick()*venues[venue].cases.length)
  const count=4+Math.floor(pick()*3),clues=5+Math.floor(pick()*2)
  const cast=shuffle([...guestIDs],pick).slice(0,count)
  const parts=shuffle(Array.from({length:count},(_,i)=>i),pick)
  // The physical traces leave two candidates, and the timeline breaks the tie.
  const match=Math.floor(pick()*4)
  const pins=parts.map(part=>part<2?match:match^([1,2,3,1][part-2]))
  // Exactly two guests fit the print. Only one of those fits the badge.
  const shoeRoll=rng(seed^0x572fbfa),rack=shuffle(Array.from({length:11},(_,i)=>36+i),shoeRoll)
  const printSize=rack[0],other=2+Math.floor(shoeRoll()*(count-2))
  const sizes=parts.map(part=>part===other?printSize:rack[part])
  const s={
    seed,solo,t:0,age:0,score:0,venue,caseNo,sizes,printSize,
    study:studyState(seed),cast,killer:parts.indexOf(0),parts,pins,reasons:shuffle([0,1,2],pick),
    ...layout(seed,count,clues),tasks:[...populate(pick,clues-1),6],
    talk:Array(count).fill(false),found:Array(clues).fill(false),pressed:Array(count).fill(false),
    focus:0,press:false,examYaw:0,examTilt:0,proof:Array(size).fill(0),failure:'',
    p:Array.from({length:size},(_,i)=>detective(i)),
    ...(size>2?{panels:Array(size).fill(null),tables:{}}:{}),
    view:'intro',clock:0,page:0,owner:0,index:-1,attempts:0,agree:Array(size).fill(false),
    chosen:Array(size).fill(0),wait:Array(size).fill(0),clue:null,oldX:Array(size).fill(0),flash:0
  }
  s.desk=returnsDesk(s)
  return s
}
export const ready=s=>s.study.solved&&s.found.every(Boolean)&&s.talk.every(Boolean)&&(!s.panels||!followUps(s))
const change=(s,view,owner=s.owner,index=s.index)=>{
  s.view=view;s.owner=owner;s.index=index;s.clock=0;s.flash=0
  if(view==='evidence'){s.examYaw=0;s.examTilt=0}
  if(view==='witness'){s.press=false;s.focus=index}
}
function play(s){change(s,'walk');s.wait.fill(0)}
function enter(s,i,index,fx){
  s.clue={...puzzleSetup(s,index),...setupMechanism(s,index)}
  change(s,'puzzle',i,index);fx('pop',.74)
}
function walk(s,inputs,dt,fx){
  s.age+=dt
  if(s.panels)return groupWalk(s,inputs,dt,fx,{enter,puzzle,ready,change})
  studyTick(s,inputs,dt,fx)
  const count=s.solo?1:2
  for(let i=0;i<2;i++)takeStep(s,i,inputs[i],dt,fx)
  for(let i=0;i<count;i++){
    const u=inputs[i]
    if(u.bp&&s.study.time<=0){
      s.page=0;s.chosen=[0,0];s.agree=[false,false]
      change(s,'book',i);fx('tick');return
    }
    if(!u.ap)continue
    const item=nearest(s,i)
    if(!item){jump(s.p[i],fx);continue}
    if(item.kind){useSite(s,item,i,fx);return}
    if(s.study.time>0)continue
    const k=item.index
    if(item.person){
      if(!s.talk[k])s.score+=150
      s.talk[k]=true;change(s,'witness',i,k);fx('tick',.73);return
    }
    if(s.found[k]){change(s,'evidence',i,k);return}
    if(!paired(s,k)){s.wait[i]=12;fx('ping',.95,.7);continue}
    enter(s,i,k,fx);return
  }
  for(let i=0;i<count;i++)if(s.wait[i]>0){
    s.wait[i]-=dt
    const item=nearest(s,i)
    if(!item||item.person||item.kind||s.study.time>0){s.wait[i]=0;continue}
    if(paired(s,item.index)){s.wait=[0,0];enter(s,i,item.index,fx);return}
  }
}
function puzzle(s,u,dt,fx){
  const v=s.clue,one=u[0],two=u[1],k=s.tasks[s.index]
  if(s.clock<.45)return
  if(u.some(i=>i.bp)){play(s);return}
  const wave=.5+.38*Math.sin((s.clock-.5)*1.6+k)
  if(k===0){
    // One player manages the counterweight while the other locks the catch.
    const lift=one.a
    v.a=clamp(v.a+dt*(lift?.47:-.3),0,1)
    v.value=wave
    const window=v.a>=.68
    if(window&&!v.seen){fx('tick');v.seen=true}
    if((s.solo?window&&Math.abs(wave-v.target)<.06:two.ap)&&v.n<3){
      // A relayed tap may arrive after the needle crossed the band.
      const recentlyAligned=!s.solo&&[.1,.2,.3,.4,.5,.6,.7,.8].some(lag=>
        s.clock-lag>v.b+.35&&Math.abs(.5+.38*Math.sin((s.clock-.5-lag)*1.6)-v.target)<.18)
      if(window&&(Math.abs(wave-v.target)<.18||recentlyAligned)&&(s.clock-v.b)>.35){
        v.n++;v.b=s.clock;v.target=v.target>.5?.25:.75;fx('gem',.7+v.n*.2)
      }else if(!s.solo){s.flash=.42;fx('hit',.62,.42)}
    }
    v.hold=v.n/3
  }else if(k===1||k===7){
    stepMechanism(s,u,dt,fx)
  }else if(k===2){
    // Scout looks out during bright passes. The searcher checks the files in darkness.
    const danger=((s.clock-.45)%3.6)>2.15
    const watch=one.a,search=s.solo?!danger:two.a
    v.value=((s.clock-.45)%3.6)/3.6
    v.a=Number(watch);v.b=Number(search)
    if(danger){
      v.trust=clamp(v.trust+dt*(watch&&!search?.38:-1.02),0,1)
      if(v.trust===0){fx('hit');s.flash=.55;v.hold=0;v.trust=.86}
    }else{
      // In solo the detective has to alternate between searching and watching.
      if(search&&(!s.solo||!watch))v.hold=Math.min(1,v.hold+dt*.215)
    }
    if(danger!==v.seen){v.seen=danger;fx(danger?'hum':'tick',danger?1.5:1)}
  }else unlockNew(s,u,dt,fx)
  if(v.hold>=1){
    s.found[s.index]=true;s.score+=400;s.clue=null
    change(s,'evidence');fx('gem',.92)
  }
}
function book(s,u,fx){
  if(s.clock<.16)return
  const count=s.solo?1:s.p.length
  for(let i=0;i<count;i++){
    const key=u[i],dir=key.x||key.y
    if(key.bp){play(s);return}
    if(s.page!==2&&deskInput(s,s,key,dir!==s.oldX[i]?dir:0,fx)){
      if(key.ap||key.y&&dir!==s.oldX[i])return
      continue
    }
    if(dir&&dir!==s.oldX[i]){
      if(s.page===2){s.chosen[i]=(s.chosen[i]+dir+s.cast.length)%s.cast.length;s.agree[i]=false}
      else s.focus=(s.focus+dir+s.cast.length)%s.cast.length
      fx('tick',.84)
    }
    if(key.ap){
      if(s.page!==2){
        if(ready(s)){s.page=2;s.clock=0;s.agree.fill(false);fx('leaf');return}
        s.page=1-s.page;fx('leaf');return
      }
      s.agree[i]=!s.agree[i];fx('pop',.9+i*.2)
    }
  }
  if(s.page===2&&(s.solo?s.agree[0]:s.agree.every(Boolean))){
    if(!s.solo&&s.chosen.some(n=>n!==s.chosen[0])){s.flash=2;s.agree.fill(false);return}
    s.proof.fill(0);s.agree.fill(false)
    change(s,'proof');fx('leaf')
  }
}
function prove(s,u,fx){
  if(s.clock<.2)return
  for(let i=0;i<(s.solo?1:s.p.length);i++){
    const key=u[i],dir=key.x||key.y
    if(key.bp){s.page=0;s.agree.fill(false);change(s,'book');return}
    if(dir&&dir!==s.oldX[i]){
      s.proof[i]=(s.proof[i]+dir+3)%3
      s.agree[i]=false;fx('tick',1.13,.6)
    }
    if(key.ap){s.agree[i]=!s.agree[i];fx('pop',.86+i*.22)}
  }
  if(s.solo?!s.agree[0]:!s.agree.every(Boolean))return
  s.agree.fill(false)
  if(!s.solo&&s.proof.some(n=>n!==s.proof[0])){s.flash=2;return}
  if(s.chosen[0]===s.killer&&s.reasons[s.proof[0]]===0){
    s.score+=Math.max(300,900-200*s.attempts);change(s,'solved');fx('win')
  }else{
    s.attempts++
    s.failure=s.pins[s.chosen[0]]!==s.pins[s.killer]?'The physical traces don’t match that guest. Compare both the emblem and the metal.':
      s.sizes[s.chosen[0]]!==s.printSize?'The physical traces rule out that pair of shoes. Compare the footprint with the sizes in your notes.':
      'That argument doesn’t disprove this guest’s statement. Check their exact words against the timeline.'
    s.focus=s.chosen[0];change(s,'wrong');fx('hit',.68)
  }
}
export function update(s,inputs,dt,fx){
  if(s.end)return
  s.t+=dt;s.clock+=dt;s.flash=Math.max(0,s.flash-dt)
  const u=s.solo?[inputs[0],{}]:inputs
  const go=u.some(k=>k.ap)
  if(s.view==='evidence'){
    s.examYaw=clamp(s.examYaw+dt*1.38*(u[0].x||u[1].x||0),-.72,.72)
    s.examTilt=clamp(s.examTilt+dt*.97*(u[0].y||u[1].y||0),-.43,.43)
  }
  if(s.view==='intro'){
    if(s.clock>5.55||go){change(s,'brief');fx('hum',.82)}
  }else if(s.view==='walk')walk(s,u,dt,fx)
  else if(s.view==='puzzle')puzzle(s,u,dt,fx)
  else if(s.view==='books')studyTick(s,u,dt,fx)
  else if(s.view==='secret'){
    studyTick(s,u,dt,fx)
    if(s.clock>1.65&&go){play(s);fx('leaf')}
  }
  else if(s.view==='book')book(s,u,fx)
  else if(s.view==='proof')prove(s,u,fx)
  else if(s.view==='witness'&&s.clock>.25&&u.some(k=>k.bp)){
    s.press=!s.press;s.clock=0
    s.pressed[s.index]=true
    fx('leaf',.95,.65)
  }
  else if(s.clock>.28&&go){
    if(s.view==='solved')s.end={win:true,title:'Case closed',detail:[names[s.cast[s.killer]]+' was responsible. '+facts(s).file.motive,returnsResult(s)].filter(Boolean).join(' ')}
    else if(s.view==='wrong'){s.page=1;change(s,'book')}
    else{play(s);fx('tick')}
  }
  for(let i=0;i<s.p.length;i++)s.oldX[i]=u[i].x||u[i].y||0
}
