import {clamp} from '../lib/kit.js'
import {nearest,pairAt,takeStep,jump} from './floor.js'
import {studyTick,useSite,shelf} from './study.js'
import {deskInput} from './returns.js'

export const colors=['#70f4ef','#ffb16b','#c9a4ff','#a6ed82','#ff92b1','#ffe373','#83bdff','#ff8f76']
export const player=i=>'P'+(i+1)
export const pairName=pair=>pair.map(player).join(' + ')

// Keep the simulation in one shared world. Each client draws only its own
// close-up, with the same two role indices for both players and onlookers.
export function perspective(s,i){
  const panel=s.view==='walk'&&s.panels?.[i]
  if(!panel)return s
  return {...s,...panel,...(panel.view==='puzzle'?s.tables[panel.index]:null)}
}
function show(s,i,view,index=-1){
  s.p[i].moving=false
  s.wait[i]=0
  s.panels[i]={view,index,clock:0,owner:i,flash:0,press:false,page:0,focus:index<0?0:index,examYaw:0,examTilt:0}
}
function read(s,i,key,dt,fx,ready,change){
  const panel=s.panels[i]
  panel.clock+=dt
  if(panel.view==='witness'){
    if(panel.clock>.25&&key.bp){
      panel.press=!panel.press;panel.clock=0;s.pressed[panel.index]=true;fx('leaf')
    }
  }else if(panel.view==='book'){
    if(panel.clock<.16)return
    const dir=key.x||key.y
    if(key.bp){s.panels[i]=null;return}
    panel.flash=Math.max(0,panel.flash-dt)
    if(deskInput(s,panel,key,dir!==s.oldX[i]?dir:0,fx))return
    if(dir&&dir!==s.oldX[i]){
      panel.focus=(panel.focus+dir+s.cast.length)%s.cast.length;fx('tick')
    }
    if(key.ap){
      if(ready(s)){
        s.panels.fill(null);s.chosen.fill(0);s.agree.fill(false)
        s.page=2;change(s,'book',i);fx('leaf');return
      }
      panel.page=1-panel.page;fx('leaf')
    }
    return
  }else if(panel.view==='evidence'){
    panel.examYaw=clamp(panel.examYaw+dt*1.38*key.x,-.72,.72)
    panel.examTilt=clamp(panel.examTilt+dt*.97*key.y,-.43,.43)
  }
  if(key.ap&&panel.clock>(panel.view==='secret'?1.65:.28))s.panels[i]=null
}
function startTable(s,i,index,fx,enter){
  const pair=pairAt(s,index)
  if(pair.length<2){s.wait[i]=12;fx('ping',.95,.7);return}
  const table=s.tables[index]={pair,seed:s.seed,tasks:s.tasks,found:s.found,printSize:s.printSize,
    solo:false,score:0,wait:[0,0],oldX:[0,0]}
  enter(table,pair[0],index,fx)
  for(const j of pair)show(s,j,'puzzle',index)
  if(!pair.includes(i))show(s,i,'puzzle',index)
}
function tickTables(s,u,dt,fx,puzzle){
  for(const table of Object.values(s.tables)){
    const {pair,index}=table
    table.clock+=dt;table.flash=Math.max(0,table.flash-dt)
    table.oldX=pair.map(i=>s.oldX[i])
    puzzle(table,pair.map(i=>u[i]),dt,fx)
    if(table.view==='puzzle')continue
    s.score+=table.score
    delete s.tables[index]
    s.panels.forEach((panel,i)=>{
      if(panel?.view!=='puzzle'||panel.index!==index)return
      if(table.view==='evidence')show(s,i,'evidence',index)
      else s.panels[i]=null
    })
  }
}
// Only the reader and the investigator holding the guard's attention see
// the bookcase. The original timer and key checks still run once per step.
function tickStudy(s,u,dt,fx){
  const i=s.panels.findIndex((p,i)=>p?.view==='books'&&p.owner===i)
  if(i<0){studyTick(s,u,dt,fx);return}
  const j=s.study.guard
  const reader=s.panels[i]
  reader.clock+=dt;reader.flash=Math.max(0,reader.flash-dt)
  const v={...s,...reader}
  studyTick(v,u,dt,fx)
  s.score=v.score
  if(v.view==='books'){
    reader.flash=v.flash
    return
  }
  s.panels[i]=s.panels[j]=null
  if(v.view==='secret'){
    show(s,i,'secret');show(s,j,'secret')
  }
}
export function groupWalk(s,u,dt,fx,{enter,puzzle,ready,change}){
  // Capture busy seats before closing panels so a single tap cannot both
  // exit a puzzle and immediately reopen it or jump.
  const busy=s.panels.map(Boolean)
  tickTables(s,u,dt,fx,puzzle)
  tickStudy(s,u,dt,fx)
  for(let i=0;i<s.p.length;i++){
    if(!busy[i])takeStep(s,i,u[i],dt,fx)
    else{
      const panel=s.panels[i]
      if(!panel||panel.view==='books')continue
      if(panel.view==='puzzle'){
        if(u[i].bp&&!s.tables[panel.index].pair.includes(i))s.panels[i]=null
      }else read(s,i,u[i],dt,fx,ready,change)
      if(s.view!=='walk')return
    }
  }
  for(let i=0;i<s.p.length;i++){
    if(busy[i]||s.panels[i]||s.study.guard===i)continue
    const key=u[i]
    if(key.bp){show(s,i,'book');fx('tick');continue}
    if(!key.ap&&!s.wait[i])continue
    const item=nearest(s,i)
    if(!key.ap){
      s.wait[i]=Math.max(0,s.wait[i]-dt)
      if(!item||item.person||item.kind||s.found[item.index]||s.tables[item.index])s.wait[i]=0
      else if(pairAt(s,item.index).length===2)startTable(s,i,item.index,fx,enter)
      continue
    }
    s.wait[i]=0
    if(!item){jump(s.p[i],fx);continue}
    if(item.kind){
      if(item===shelf){
        if(s.study.solved)show(s,i,'secret')
        else if(s.study.time>0&&!s.panels[s.study.guard]){
          const j=s.study.guard
          show(s,i,'books');show(s,j,'books')
          s.panels[j]=s.panels[i]
          fx('leaf')
        }
      }else useSite(s,item,i,fx)
      continue
    }
    const k=item.index
    if(item.person){
      if(!s.talk[k])s.score+=150
      s.talk[k]=true;show(s,i,'witness',k);fx('tick',.73)
    }else if(s.found[k])show(s,i,'evidence',k)
    else if(s.tables[k])show(s,i,'puzzle',k)
    else startTable(s,i,k,fx,enter)
  }
}
