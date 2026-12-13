import {rng} from '../lib/kit.js'

export const deskCat={x:-.982,z:2.924}
export const arenaCat={x:-3.6,z:393.15}
export const catSigns=['crescent','sun','star']
export function quietCase(seed){
  return {cat:{mark:Math.floor(rng(seed^0x1f6a5c)()*3),awake:false,hiss:0,retreat:0},
    book:null,disturbance:{drawer:0,visits:0,next:12+(seed%9),seenDrawer:false}}
}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function catStep(s,dt,cue){
  const cat=s.cat
  cat.hiss=Math.max(0,cat.hiss-dt)
  // A quiet demonstration of the ward at the threshold, before the maze.
  // It never takes control of the camera, damages a player or delays access.
  if(!cat.awake||s.stage!==18||cat.gone||s.tour)return
  const g=s.ghost
  if(!cat.retreat){
    if(!s.p.some(p=>p.z>354&&p.z<363.5&&!p.arrival))return
    Object.assign(g,{kind:1,mode:'pass',angle:0,x:1.32,z:353.14,moving:true})
  }
  const last=cat.retreat
  cat.retreat+=dt
  if(last<1.48&&cat.retreat>=1.48)repel(s,cue)
  const approach=Math.min(1,cat.retreat/1.52),back=Math.min(1,Math.max(0,(cat.retreat-1.53)/1.28))
  g.x=1.32-.54*approach
  g.z=353.14+3.36*approach-3.42*back*back
  g.angle=-.15+back*1.9
  if(back===1){g.mode='away';g.moving=false;cat.gone=true}
}
export function repel(s,cue){
  if(!s.cat.hiss)cue(s,'hiss')
  s.cat.hiss=2.5
}
export function warded(s,g,crew,cue){
  if(distance(g,deskCat)>3.75&&!crew.some(p=>distance(p,deskCat)<2.9&&distance(g,p)<4.5))return false
  g.mode='pass';g.moving=false;g.timer=1.42;g.exposure=0
  s.danger=0;s.shock=Math.max(14,s.shock)
  repel(s,cue)
  return true
}

// On the last return a familiar object has become useful. Let either player
// revisit the tag. Taking a wrong volume never costs an item or starts a scare.
export function nightAction(s,k,i,{cue,change}){
  if(k===4){
    s.cat.awake=true
    change(s,'tag')
    cue(s,'purr')
  }else if(k===68&&s.cat.awake){
    s.book={pick:1,read:false,wrong:false}
    change(s,'ledger')
    cue(s,'page')
  }
}
export function nightChoice(s,u,{cue,change,tell}){
  if(s.clock<(s.view==='tag'?.66:.34))return
  if(s.view==='tag'){
    if(u.some(k=>k.ap||k.bp)){
      s.cat.leftAt=s.t
      change(s,'walk')
      tell(s,'Paw prints run toward the hotel office.',3.5)
    }
    return
  }
  const b=s.book
  for(let i=0;i<u.length;i++){
    const k=u[i],dir=k.x||k.y
    if(k.bp&&!b.read){change(s,'walk');return}
    if(!b.read&&dir&&dir!==s.old[i]){
      b.pick=(b.pick+3+dir)%3;b.wrong=false;cue(s,'page');return
    }
    if(!k.ap)continue
    if(b.read){
      s.stage=18;s.score+=250
      change(s,'walk')
      cue(s,'purr');tell(s,'The service lift is going down again.',3.5)
    }else if(b.pick===s.cat.mark){
      b.read=true;s.secrets[0]=.001;s.clock=0
      cue(s,'books')
    }else{
      b.wrong=true;cue(s,'tape')
    }
    return
  }
}

// These events never advance the investigation. The pace depends on time
// spent exploring, so a long conversation can't queue a burst of effects.
export function disturb(s,dt,cue){
  if(!s.storm||s.stage>=18||s.tour)return
  const a=s.disturbance
  if(a.drawer>0){
    a.drawer=Math.max(0,a.drawer-dt)
    if(!a.drawer)s.drawerOut=false
  }else if(s.kit&&!a.seenDrawer&&!s.drawerOut&&s.p.some(p=>p.x>7&&p.x<14.5&&p.z>1&&p.z<8&&Math.sin(p.yaw)>.46)){
    a.seenDrawer=true;s.drawerOut=true;a.drawer=3.6
    cue(s,'drawer')
    s.flicker=.24
  }
  a.next-=dt
  if(a.next>0||s.haunt||s.ghost.mode!=='away')return
  const roll=rng(s.seed+(++a.visits)*149)
  a.next=14+roll()*31
  if(s.power){
    s.flicker=.24+roll()*.47
    if(roll()>.48)cue(s,'fuse')
  }
}
