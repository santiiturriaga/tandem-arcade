import {clamp,rng} from '../lib/kit.js'
import {venues} from './cases.js'
import {accounts} from './statements.js'
export {draw,loaded} from './scene.js'

export const meta={
  id:'alibi',title:'Murder Mystery',genre:'Adventure',color:'#ffcd83',
  goal:'Investigate a murder together. Compare four statements with three pieces of evidence and name the killer.',
  controls:'Move with WASD or arrows. Press Space to question a witness or use a clue. Shift opens your casebook.',
  tip:'Follow the gold markers. Bring both detectives to a clue to start a paired investigation. Your partner helps automatically in solo.',
  target:2300,tags:'detective murder mystery crime mansion building manor swim club museum theater stadium observatory noir co-op'
}
export const names=['Celia Hart','Omar Reed','Mei Lin','Elias Voss','Anika Shah','Nico Cruz','June Bellamy','Laurent Vale']
export const roles=['Collector','Architect','Journalist','Historian','Attorney','Photographer','Composer','Promoter']
export const witnessX=[180,1040,2160,3020]
export const benchX=[596,1600,2604]
export const stations=['Service hatch','Silvered mirror','Private ledger']
export const methods=['Lift the shutter','Catch the reflection','Keep watch']
const traces=[
  ['guest pin','A scrap of the killer’s pin was tucked under the rug. The edge is','The drawing room mirror caught the departing guest with a pin shaped like'],
  ['gallery pass','A metal corner from a gallery pass lay in the victim’s hand. It is','The reflection in the glass case shows the other person’s pass. Its emblem is'],
  ['mask clasp','A torn mask ribbon caught in the victim’s sleeve has a piece of','The dressing mirror reflects a fluttering mask ribbon. Its clasp is shaped like'],
  ['locker token','A locker token dropped at the scene left a crescent of','The pool photographer caught the guest leaning in. Their token bears'],
  ['VIP badge','An usher found the rim of a VIP badge beside the victim. The metal is','A replay from above the box shows a light on the badge. Its cutout resembles'],
  ['lapel badge','The edge of a lapel badge left traces on the victim’s coat. The metal is','Light from the rotating dome lit up the visitor’s badge. The photo shows']
]
export const objectName=s=>traces[s.venue][0]
export function facts(s){
  const venue=venues[s.venue],file=venue.cases[s.caseNo]
  return {venue,file}
}
export const tag=s=>['Silver','Brass'][s%2]+' · '+['Oak leaf','Swallow'][s>>1]
export function testimony(s,i){
  return i===s.killer?facts(s).file.alibi:accounts[s.venue][(s.cast[i]+(s.seed>>>3))%8]
}
export function evidence(s,i){
  const {file}=facts(s),pin=s.pins[s.killer]
  if(i===0)return traces[s.venue][1]+' '+(pin%2?'brass':'silver')+'. Two guests have that metal on their '+objectName(s)+'.'
  if(i===1)return traces[s.venue][2]+' '+(pin>1?'a swallow.':'an oak leaf.')
  return file.evidence+' '+file.twist
}
function shuffle(arr,pick){
  for(let i=arr.length-1;i>0;i--){const k=Math.floor(pick()*(i+1));[arr[k],arr[i]]=[arr[i],arr[k]]}
  return arr
}
export function create(seed,solo){
  const pick=rng(seed),venue=seed%venues.length
  return {
    seed,solo,t:0,score:0,venue,caseNo:Math.floor(pick()*venues[venue].cases.length),
    cast:shuffle([0,1,2,3,4,5,6,7],pick).slice(0,4),killer:Math.floor(pick()*4),
    pins:shuffle([0,1,2,3],pick),talk:[false,false,false,false],found:[false,false,false],
    p:[{x:1428,y:550,dir:1,step:0},{x:1772,y:555,dir:-1,step:1.5}],
    view:'intro',clock:0,page:0,owner:0,index:-1,cam:1600,attempts:0,agree:[false,false],
    chosen:[0,0],wait:[0,0],clue:null,oldX:[0,0],flash:0
  }
}
export const ready=s=>s.found.every(Boolean)&&s.talk.every(Boolean)
export function nearest(s,i){
  const p=s.p[i]
  for(const [index,x] of witnessX.entries())if(Math.abs(p.x-x)<108)return {index,person:true}
  for(const [index,x] of benchX.entries())if(Math.abs(p.x-x)<142)return {index,person:false}
  return null
}
const both=(s,index)=>s.solo||s.p.every(p=>Math.abs(p.x-benchX[index])<=205)
const change=(s,view,owner=s.owner,index=s.index)=>{
  s.view=view;s.owner=owner;s.index=index;s.clock=0;s.flash=0
}
function play(s){change(s,'walk');s.cam=clamp((s.p[0].x+s.p[1].x)/2,640,2560)}
function enter(s,i,index,fx){
  s.clue={a:0,b:0,value:.12,hold:0,n:0,focus:.5,target:.39+(s.seed%19)/100,trust:1,seen:false}
  change(s,'puzzle',i,index);fx('pop',.74)
}
function walk(s,inputs,dt,fx){
  const count=s.solo?1:2
  for(let i=0;i<2;i++){
    const p=s.p[i],q=s.p[1-i]
    let {x,y}=inputs[i]
    if(i===1&&s.solo){
      // Leave space for the clue and the person being questioned.
      const ahead=q.dir>0?-1:1
      const xTarget=q.x+ahead*104
      const target=benchX.some(x=>Math.abs(x-xTarget)<72)?q.x+ahead*193:xTarget
      x=clamp((target-p.x)*.035,-1,1);y=clamp((q.y+32-p.y)*.04,-1,1)
    }
    const scale=1/Math.max(1,Math.hypot(x,y))
    p.x=clamp(p.x+x*dt*298*scale,75,3125);p.y=clamp(p.y+y*dt*173*scale,493,640)
    p.moving=Math.abs(x)+Math.abs(y)>.12
    if(Math.abs(x)>.05)p.dir=Math.sign(x)
    if(p.moving)p.step+=dt*10
  }
  const [a,b]=s.p
  const d=a.x-b.x
  if(Math.abs(d)>1040){
    const excess=(d-Math.sign(d)*1040)/2
    a.x-=excess;b.x+=excess
  }
  if(Math.abs(d)<50&&Math.abs(a.y-b.y)<35){
    const force=dt*(50-Math.abs(d))*4*Math.sign(d||-1)
    a.x=clamp(a.x+force,74,3126);b.x=clamp(b.x-force,74,3126)
  }
  const focus=clamp((a.x+b.x)/2,640,2560)
  s.cam=clamp(s.cam+(focus-s.cam)*dt*8,Math.max(a.x,b.x)-576,Math.min(a.x,b.x)+576)
  s.cam=clamp(s.cam,640,2560)
  for(let i=0;i<count;i++){
    const u=inputs[i]
    if(u.bp){
      s.page=0;s.chosen=[0,0];s.agree=[false,false]
      change(s,'book',i);fx('tick');return
    }
    if(!u.ap)continue
    const item=nearest(s,i)
    if(!item){s.flash=2;continue}
    const k=item.index
    if(item.person){
      if(!s.talk[k])s.score+=150
      s.talk[k]=true;change(s,'witness',i,k);fx('tick',.73);return
    }
    if(s.found[k]){change(s,'evidence',i,k);return}
    if(!both(s,k)){s.wait[i]=4;fx('pop',.62);continue}
    enter(s,i,k,fx);return
  }
  for(let i=0;i<count;i++)if(s.wait[i]>0){
    s.wait[i]-=dt
    const item=nearest(s,i)
    if(!item||item.person){s.wait[i]=0;continue}
    if(both(s,item.index)){s.wait=[0,0];enter(s,i,item.index,fx);return}
  }
}
function puzzle(s,u,dt,fx){
  const v=s.clue,one=u[0],two=u[1],k=s.index
  if(s.clock<.45)return
  if(u.some(i=>i.bp)){play(s);return}
  const x=one.x||-one.y
  const y=two.x||-two.y
  const wave=.5+.38*Math.sin((s.clock-.5)*1.6+k)
  if(k===0){
    // One player manages the counterweight while the other locks the catch.
    const lift=one.a
    v.a=clamp(v.a+dt*(lift?.47:-.3),0,1)
    v.value=wave
    const window=v.a>=.68
    if(window&&!v.seen){fx('tick');v.seen=true}
    if((s.solo?window&&Math.abs(wave-v.target)<.06:two.ap)&&v.n<3){
      if(window&&Math.abs(wave-v.target)<.18&&(s.clock-v.b)>.35){
        v.n++;v.b=s.clock;v.target=v.target>.5?.25:.75;fx('gem',.7+v.n*.2)
      }else if(!s.solo){s.flash=.42;fx('hit',.62,.42)}
    }
    v.hold=v.n/3
  }else if(k===1){
    // Intersect two reflected beams. Each player steers one independently.
    v.a=clamp(v.a+dt*x*.53,0,1)
    v.b=s.solo?Math.min(1-v.target,v.b+dt*.36):clamp(v.b+dt*y*.53,0,1)
    const ok=Math.abs(v.a-v.target)<.085&&Math.abs(v.b-(1-v.target))<.085
    v.hold=clamp(v.hold+dt*(ok?.84:-.46),0,1)
  }else{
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
  }
  if(v.hold>=1){
    s.found[k]=true;s.score+=400;s.clue=null
    change(s,'evidence');fx('gem',.92)
  }
}
function book(s,u,fx){
  if(s.clock<.16)return
  const count=s.solo?1:2
  for(let i=0;i<count;i++){
    const key=u[i],dir=key.x||key.y
    if(key.bp){play(s);return}
    if(dir&&dir!==s.oldX[i]){
      if(s.page===2){s.chosen[i]=(s.chosen[i]+dir+4)%4;s.agree[i]=false}
      else s.page=1-s.page
      fx('tick',.84)
    }
    if(key.ap){
      if(s.page!==2){
        if(ready(s)){s.page=2;s.clock=0;return}
        s.page=1-s.page;fx('tick',.82);return
      }
      s.agree[i]=!s.agree[i];fx('pop',.9+i*.2)
    }
  }
  if(s.page===2&&s.agree[0]&&(s.solo||s.agree[1])){
    if(!s.solo&&s.chosen[0]!==s.chosen[1]){s.flash=2;s.agree=[false,false];return}
    const win=s.chosen[0]===s.killer
    if(win){
      s.score+=Math.max(300,900-200*s.attempts)
      change(s,'solved');fx('win')
    }else{
      s.attempts++;s.agree=[false,false]
      change(s,'wrong');fx('hit')
    }
  }
}
export function update(s,inputs,dt,fx){
  if(s.end)return
  s.t+=dt;s.clock+=dt;s.flash=Math.max(0,s.flash-dt)
  if(s.t===dt)fx('noir',.89+s.venue*.027,.8)
  if(Math.floor(s.t/3.6)!==Math.floor((s.t-dt)/3.6)){
    const n=Math.floor(s.t/3.6)
    const interval=[0,-5,3,-4,0,7,6,3,-2,-7,0,-5][n%12]
    fx('noir',2**(interval/12),s.view==='puzzle'?.25:.52)
  }
  const u=s.solo?[inputs[0],{}]:inputs
  const go=u.some(k=>k.ap)
  if(s.view==='intro'){
    if(s.clock>3.15||go){change(s,'brief');fx('hum',.82)}
  }else if(s.view==='walk')walk(s,u,dt,fx)
  else if(s.view==='puzzle')puzzle(s,u,dt,fx)
  else if(s.view==='book')book(s,u,fx)
  else if(s.clock>.28&&go){
    if(s.view==='solved')s.end={win:true,title:'Case closed',detail:names[s.cast[s.killer]]+' was responsible. '+facts(s).file.motive}
    else if(s.view==='wrong'){s.page=1;change(s,'book')}
    else{play(s);fx('tick')}
  }
  s.oldX=[u[0].x||u[0].y||0,u[1].x||u[1].y||0]
}
