// The car is shared, even in split screen. Each station accepts the same
// action control used for the rest of the hotel, including touch and mouse.
// Shared seconds on the simulation clock. Lighting, motion, audio and both
// tour pages follow the same ride without depending on a render frame rate.
export const rideTimes=Object.freeze({
  open:.65,openEnd:2.1,enter:2.04,enterEnd:5.5,close:7.55,shut:9.15,start:9.4,
  storm:16.2,distant:19.8,bolt:25.58,outage:25.75,emergency:26.6,tool:28
})
export const outageTime=rideTimes.outage
export const skipTime=1.25
export function freshLift(){
  return {phase:'ride',age:0,bolts:0,progress:0,open:0,exit:0,pressure:0,working:false,helpers:0}
}

export function updateLift(s,u,dt,cue){
  const v=s.lift
  v.age+=dt
  const step=phase=>{v.phase=phase;v.age=0;v.working=false}
  const held=u.filter(k=>k.a).length
  const tap=u.some(k=>k.ap)
  if(v.phase==='ride'){
    if(s.clock>=rideTimes.storm&&!s.storm){s.storm=true;cue(s,'thunder')}
    if(s.clock>=outageTime&&s.power){s.power=0;s.dark=true;cue(s,'power')}
    if(s.clock>=rideTimes.tool)step('tool')
  }else if(v.phase==='tool'){
    if(tap&&v.age>.2){cue(s,'wrench');step('bolts')}
  }else if(v.phase==='bolts'){
    v.working=!!held&&v.age>.4
    if(!v.working)return false
    const prev=v.progress
    v.progress=Math.min(1,v.progress+dt/.98)
    if(Math.floor(prev*3)!==Math.floor(v.progress*3))cue(s,'ratchet')
    if(v.progress>=1){
      v.progress=0;v.bolts++;v.age=0
      if(v.bolts===2){step('button');cue(s,'hatch')}
    }
  }else if(v.phase==='button'){
    if(v.age>.6&&tap){step('pry');cue(s,'release')}
  }else if(v.phase==='pry'){
    v.helpers=held
    if(v.age<1.05)return false
    const previous=v.pressure
    // One pair of hands is enough. A partner can take over or help pull.
    v.pressure=Math.min(1,v.pressure+(held?dt*(held>1?.417:.284):0))
    if(Math.floor(previous*4)!==Math.floor(v.pressure*4)||!previous&&held)cue(s,'strain')
    const progress=v.pressure
    v.open=progress-.049*Math.sin(8*Math.PI*progress)*Math.sin(Math.PI*progress)
    if(progress===1){v.open=1;cue(s,'slideStop');step('exit')}
  }else{
    v.exit=Math.min(1,Math.max(0,(v.age-.3)/3.5))
    return v.exit===1
  }
  return false
}
