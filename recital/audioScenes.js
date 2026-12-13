import {clamp} from '../lib/kit.js'

import {level} from './hotel.js'
import {rideTimes} from './carRide.js'
import {createScore} from './audioScore.js'

const rooms=['lobby','suites','boiler','roof','suites','suites','suites','suites','suites','archive','crypt','pool','kitchen']
export function location(s,p){
  if(s.view==='intro')return 'street'
  if(s.view==='lift')return 'lift'
  if(s.view==='possession')return 'possession'
  if(s.view==='corridor')return 'corridor'
  return rooms[level(p)]??'street'
}

// All sources, including the continuous ones, belong to the main mixer's
// transport. No wall-clock timers survive a pause, skipped shot or rematch.
export function createScenes({ctx,world,direct,menace,play,noise,gain,pan,filter,tone,breath,
  whisper,slam,resin,bass,reed,piano,random}){
  const score=createScore({gain,pan,filter,tone,breath,piano,resin,reed,bass,random})
  const side=()=>random()<.5?-.79:.79
  const between=(a,b)=>a+random()*(b-a)
  const bed=gain(world,0),engine=pan(bed,0),motor=gain(engine,0),air=gain(bed,0)
  const draft=filter(air,'bandpass',240,.82)
  const lens=gain(direct,0)
  let rotors=[],place='',next=0,clock=-1,lastAccent=-1,local,shot=''

  function start(t){
    const hiss=ctx.createBufferSource()
    hiss.buffer=noise
    hiss.loop=true
    play(hiss,draft,t)
    hiss.connect(filter(lens,'bandpass',2240,.73))
    for(const [ratio,amplitude] of [[1,.66],[2.009,.34],[.501,.23]]){
      const src=ctx.createOscillator()
      src.setPeriodicWave(bass)
      src.frequency.value=60*ratio
      play(src,gain(motor,amplitude),t)
      rotors.push([src,ratio])
    }
  }
  function reset(){
    // The transport stops all sources when paused.
    if(local)local.gain.setTargetAtTime(0,ctx.currentTime,.019)
    score.reset()
    rotors=[]
    place=''
    shot=''
    lens.gain.value=0
    clock=-1
    lastAccent=-1
  }
  function knock(bus,t,s,vol){
    const f=between(135,186)
    tone(bus,t,f,f*.88,.22,.082*vol,s)
    tone(bus,t+.003,f*2.39,f*2.23,.15,.042*vol,s)
    breath(bus,t,1530,440,.118,.196*vol,s,.002)
  }
  function scrape(bus,t,s,vol){
    const length=between(.38,.84),f=between(500,960)
    breath(bus,t,1760,410,length,.11*vol,s,.028,1.4,length*.65)
    for(let i=0;i<7;i++){
      const at=t+(i+random()*.7)*length/8
      tone(bus,at,f*(1-i*.05),f*between(.51,.87),.12,.014*vol,s,.011,resin,.05)
      breath(bus,at,3520,1240,.098,.061*vol,s,.007,2)
    }
  }
  function arc(bus,t,s,vol){
    for(let i=0;i<6;i++){
      const at=t+.011*i*i*between(.72,1)
      breath(bus,at,between(2400,6900),650,between(.026,.094),vol*between(.07,.19),s,.001)
      tone(bus,at,between(108,147),60,.083,.033*vol,s,.002,resin)
    }
  }
  function inhale(bus,t,s,vol){
    const len=between(.56,.88)
    breath(bus,t,545,1320,len,.124*vol,s,len*.66,2,len*.78)
    breath(bus,t+.04,900,2690,len,.07*vol,s,len*.63,3,len*.75)
    breath(bus,t+len+.06,1120,470,.92,.112*vol,s,.074,2.3,.48)
  }
  function murmurs(bus,t,s,vol){
    // Formants share a quiet, unevenly voiced source. Leave spaces where
    // the speaker takes a breath, with no intelligible words to mask clues.
    const voice=gain(pan(bus,s),vol),pitch=between(87,137)
    const throat=filter(voice,'bandpass',512,3),mouth=filter(voice,'bandpass',1520,4)
    const source=gain(throat,1)
    source.connect(mouth)
    let at=t,f=pitch
    for(let i=0;i<5;i++){
      const len=between(.13,.29),end=between(.83,1.22)*pitch
      throat.frequency.setTargetAtTime(between(320,750),at,.047)
      mouth.frequency.setTargetAtTime(between(960,2210),at,.032)
      tone(source,at,f,end,len,.082,0,.044,resin,len*.72)
      breath(source,at,1500,670,len,.063,0,.029,1,len*.63)
      at+=len*(i===2?1.7:.86)
      f=end
    }
  }
  function passCar(bus,t,leaving=false){
    const s=leaving?1:side(),length=leaving?3.6:between(3.4,5.9)
    const car=pan(bus,leaving?-.09:-s)
    car.pan.setValueAtTime(car.pan.value,t)
    car.pan.linearRampToValueAtTime(s*.97,t+length*.76)
    if(leaving){
      tone(car,t,47,109,1.18,.093,0,.17,bass,.94)
      tone(car,t+.94,88,148,2.9,.068,0,.091,bass,1.84)
      breath(car,t+.08,430,1180,3.5,.106,0,.45,.7,1.46)
      breath(car,t+.13,2100,470,2.8,.055,0,.18,1,1.23)
    }else{
      const rpm=between(71,104)
      tone(car,t,rpm,rpm*.71,length,.047,0,length*.32,bass,length*.6)
      breath(car,t,420,192,length,.106,0,length*.42,.74,length*.62)
      breath(car,t+.11,2250,670,length,.053,0,length*.4,1,length*.58)
      if(random()<.3){
        const pitch=between(282,326)
        for(const f of [pitch,pitch*1.212])tone(car,t+.52,f,f*.96,.56,.017,0,.044,reed,.31)
      }
    }
  }
  function birds(bus,t,s){
    const k=between(.85,1.11)
    for(const [dt,f,end,len] of [[0,2080,3160,.116],[.145,3260,2370,.097],[.38,2210,2650,.13]]){
      tone(bus,t+dt,f*k,end*k,len,.006,s,.022,null,len*.53)
      breath(bus,t+dt,f*k,end*k,len,.014,s,.016,6,len*.55)
    }
  }
  // A slow, unresolved answer to the lobby waltz. Bowed pairs overlap
  // changes of harmony, leaving the top line to the felt hammers.
  const changes=[[.12,38,57],[5.33,34,53],[10.52,41,57],[15.74,36,55],[21.03,34,53],[26.23,33,52]]
  const melody=[[.72,62],[2.62,69],[4.34,65],[6.1,64],[8.56,60],[11.35,57],
    [12.89,65],[14.68,64],[16.82,60],[18.75,62],[20.57,64],[21.84,65],
    [23.88,60],[25.19,58],[26.85,57],[28.12,61]]
  function arrival(t,hit,solo){
    for(const [at,low,high] of changes)if(hit(at)){
      const strings=filter(local,'lowpass',790)
      for(const key of [low,high]){
        const f=440*2**((key-69)/12)
        for(const dir of [-1,1]){
          const pitch=f*(1+dir*.0028)
          tone(strings,t+random()*.14,pitch,pitch*.999,7.5,key===low?.018:.011,dir*.5,1.46,resin,5.21)
        }
      }
      piano(local,t+.28,low+12,4.81,.064,-.26)
      piano(local,t+.47,high,3.94,.042,-.18)
    }
    for(const [at,key] of melody)if(hit(at))piano(local,t,key,3.63,.081,.19)
    if(hit(.23)){
      const road=pan(local,-.83)
      road.pan.setValueAtTime(-.83,t)
      road.pan.linearRampToValueAtTime(.17,t+7.51)
      breath(road,t,360,1280,8.03,.067,0,5.33,1,7.24)
      breath(road,t,1470,3240,7.94,.033,0,4.94,.82,6.77)
    }
    if(hit(1.6)||hit(12.2)||hit(23.6))passCar(gain(local,.32),t)
    if(hit(5)){
      breath(local,t,1370,281,3.11,.079,.2,.51,.76,2.24)
      tone(local,t+.88,987,722,1.93,.008,.22,.67,null,1.52)
    }
    if(hit(7.75))knock(local,t,.21,.29)
    if(hit(8.65)){
      knock(local,t,-.19,.63)
      breath(local,t+.049,2920,830,.123,.143,-.19)
      tone(local,t+.094,219,315,.83,.016,-.31,.12,resin,.56)
    }
    if(hit(9.59))knock(local,t,-.48,.33)
    for(const [at,s,k] of [[10.75,.24,1],[13.63,-.21,.83]]){
      if(solo&&at>12)continue
      if(hit(at-1.1)){
        breath(local,t,920,3210,1.04,.064,s,.193,1.23,.61)
        tone(local,t+.038,172*k,128*k,.47,.021,s,.067,resin,.26)
      }
      for(const delay of [0,.48])if(hit(at+delay)){
        knock(local,t,s,.57*k)
        breath(local,t+.029,3120*k,820,.336,.107,s,.018,1.16,.092)
        breath(local,t+.071,760*k,310,.24,.107,s,.021)
      }
    }
    if(hit(15.74))breath(local,t,390,1210,.68,.078,-.38,.48,1,.55)
    if(hit(16.35)){
      slam(local,t,.54,-.24)
      breath(local,t+.057,3810,880,.171,.137,-.28,.003)
      tone(local,t+.082,225,171,.29,.054,-.22)
    }
    if(hit(17.65))passCar(gain(local,.67),t,true)
    for(let i=0;i<18;i++){
      const at=i<6?16.65+i*.525:i<15?19.8+(i-6)*.55:26.06+(i-15)*.55
      for(const dir of solo?[-1]:[-1,1])if(hit(at+(dir>0?.19:0))){
        const stair=at>=19.8&&at<24.3,s=dir*.31+(i%2?.05:-.05)
        knock(local,t,s,(stair?.34:.23)*(dir>0?.8:1))
        breath(local,t+.048,stair?2090:1240,470,.19,stair?.065:.047,s,.008)
      }
    }
    if(hit(25.25)){
      knock(local,t,-.17,.51)
      breath(local,t+.09,1580,470,1.35,.048,.24,.24,1,1.07)
      tone(local,t+.14,184,219,1.31,.012,-.46,.18,resin,.96)
    }
    if(hit(26.57))knock(local,t,-.42,.35)
    if(hit(27.39))slam(local,t,.28,.38)
  }
  function metal(bus,t,s,vol){
    breath(bus,t,3730,670,.34,.24*vol,s,.002)
    for(const [f,a] of [[212,.046],[511,.034],[873,.022],[1520,.016]])
      tone(bus,t,f,f*.996,.98,a*vol,s,.002)
  }
  function doors(t,duration,opening){
    knock(local,t,.08,.37)
    for(const dir of [-1,1]){
      const rail=pan(local,0)
      rail.pan.setValueAtTime(opening?dir*.04:dir*.72,t)
      rail.pan.linearRampToValueAtTime(opening?dir*.72:dir*.04,t+duration)
      breath(rail,t,370,169,duration,.127,0,.17,.88,duration-.17)
      breath(rail,t,1840,551,duration,.051,0,.25,1.4,duration-.25)
      tone(rail,t,174+dir*3,125,duration,.014,0,.14,bass,duration-.22)
    }
  }
  function ride(t,hit,solo){
    const r=rideTimes
    if(hit(r.open))doors(t,r.openEnd-r.open,true)
    if(hit(r.openEnd)){
      knock(local,t,-.61,.33)
      knock(local,t+.038,.61,.28)
    }
    // Heel, then sole. The last two contacts resonate on the hollow cab floor.
    for(let i=0;i<6;i++){
      const at=r.enter+(r.enterEnd-r.enter)*(i+.58)/6
      for(const dir of solo?[0]:[-1,1])if(hit(at+(dir===1?.17:0))){
        const s=dir*.32+(i%2?.09:-.09),k=dir===1?.68:1
        tone(local,t,132+dir*8,72,.214,.034*k,s)
        breath(local,t,1070,284,.18,.114*k,s,.007)
        breath(local,t+.054,1530,613,.21,.069*k,s,.017)
        if(i>=4)tone(local,t+.016,244,218,.43,.013*k,s,.006,bass)
      }
    }
    if(hit(r.close))doors(t,r.shut-r.close,false)
    if(hit(r.shut)){
      slam(local,t,.32,0)
      metal(local,t+.066,.11,.22)
    }
    if(hit(r.start)){
      knock(local,t,-.37,.51)
      tone(local,t+.06,82,261,2.42,.023,.25,.49,bass,1.97)
      breath(local,t+.09,131,676,2.63,.104,-.29,.72,1,1.82)
    }
    // Guide rollers passing joints in the shaft.
    for(const [i,delay] of [2.74,5.67,8.58,11.49,14.4].entries())if(hit(r.start+delay)){
      const s=i%2?-.56:.56
      knock(local,t,s,.29)
      breath(local,t+.022,433,92,.47,.122,s,.038,.84,.19)
    }
    if(hit(r.storm)){
      const len=r.bolt-r.storm
      breath(local,t,172,452,len,.148,-.46,len*.63,.72,len-.39)
      breath(local,t,641,1670,len,.071,.48,len*.81,1,len-.32)
      // The shaft starts singing over the guide rollers. Leave half a
      // second of exposed motor noise before the bolt hits.
      tone(local,t,146,143,len-.53,.018,-.51,3.94,resin,len-1.58)
      tone(local,t+1.31,219,226,len-1.84,.014,.49,3.71,reed,len-2.89)
    }
    if(hit(r.distant)){
      breath(local,t,229,67,4.52,.29,.46,.37,.79,1.63)
      breath(local,t+.42,134,52,3.73,.24,-.34,.51,.72,1.49)
      tone(local,t+.19,67,43,3.41,.032,.07,.46,bass,1.32)
    }
    if(hit(r.bolt)){
      arc(local,t,-.39,.48)
      breath(local,t,5130,821,.15,.139,.34,.003)
    }
    if(hit(r.outage)){
      // A close crack and two softer returns. Drop the drive pitch under
      // the crack and leave the remaining low rumble outside the car.
      breath(local,t,2360,154,.47,.252,.13,.007,.74,.056)
      breath(local,t+.029,467,82,.91,.33,-.19,.016,.73,.17)
      for(const [delay,s] of [[.16,-.57],[.39,.49]])
        breath(local,t+delay,191,49,1.78,.213,s,.068,.82,.42)
      tone(local,t,277,37,.46,.042,-.22,.009,resin,.15)
      tone(local,t,139,28,.62,.061,.14,.013,bass,.19)
      metal(local,t+.081,.37,.32)
      slam(local,t+.23,.26,-.08)
    }
    if(hit(r.emergency)){
      knock(local,t,.36,.37)
      breath(local,t+.04,2500,130,.19,.108,.36)
    }
  }
  function possession(t,hit,scene){
    const {phase,progress}=scene
    if(phase==='arrival'){
      if(hit(0))murmurs(local,t,.11,.74)
      if(hit(1.15)){
        whisper(local,t,-.75,.74)
        tone(local,t,174,76,2.26,.047,.24,.93,resin,1.67)
      }
      if(hit(2.35)){
        const rush=pan(local,-.76)
        rush.pan.setValueAtTime(-.76,t)
        rush.pan.linearRampToValueAtTime(.03,t+.5)
        breath(rush,t,176,2380,.6,.193,0,.45,1.2,.5)
      }
      if(hit(2.85)){
        slam(local,t,.61,.03)
        tone(local,t,124,37,1.34,.118,0,.018,bass,.41)
        for(const s of [-1,1])tone(local,t+.03,231,114+s*8,1.68,.047,s*.7,.13,resin,.78)
      }
      if(hit(3.25))arc(local,t,.12,.63)
      if(hit(3.62)){
        knock(local,t,-.08,.81)
        breath(local,t+.046,3130,840,.17,.115,-.12)
        whisper(local,t+.12,.69,.55)
      }
    }else if(phase==='hold'&&t>=next){
      // The two pitches converge as the players pull the spirit free.
      const s=side(),f=110+progress*37,len=between(1.83,2.74)
      for(const sign of [-1,1])
        tone(local,t,f+sign*6,f+sign*5*(1-progress),len,.037,sign*s,.41,resin,len*.58)
      if(random()<.54)whisper(local,t+.19,s,.69)
      else inhale(local,t,-s,.74)
      next=t+len*.93
    }else if(phase==='release'){
      if(hit(.28)){
        for(const sign of [-1,1]){
          const pull=pan(local,0)
          pull.pan.setValueAtTime(0,t)
          pull.pan.linearRampToValueAtTime(sign*.96,t+.91)
          tone(pull,t,154,sign===1?610:49,1.03,.046,0,.23,resin,.65)
          breath(pull,t,380,3500,1.02,.108,0,.45,1.13,.73)
        }
      }
      if(hit(1.24))inhale(local,t,-.06,1.21)
      if(hit(2.03))tone(local,t,196,196,1.29,.023,.32,.16,reed,.54)
    }
  }
  function drip(bus,t,s,level){
    const f=between(516,991)
    tone(bus,t,f,f*1.69,.134,.024*level,s,.006)
    breath(bus,t,2300,720,.19,.057*level,s,.006)
    tone(bus,t+.143,f,f*1.47,.16,.009*level,-s,.012)
  }
  function atmosphere(t,zone,power,day){
    const s=side()
    if(zone==='street'){
      if(day&&random()<.42)birds(local,t,s)
      else passCar(local,t)
    }
    if(zone==='roof'){
      const wind=pan(local,-s),f=between(210,490),len=between(3.5,6.4)
      wind.pan.setValueAtTime(-s,t)
      wind.pan.linearRampToValueAtTime(s,t+len)
      breath(wind,t,f,f*.57,len,.224,0,len*.32,2,len*.73)
      breath(wind,t+.52,1170,530,len,.092,0,len*.41,1.4,len*.61)
      tone(wind,t+.48,f*1.27,f*.84,len,.012,0,len*.39,null,len*.61)
    }
    if(zone==='boiler'){
      if(power&&random()<.31)arc(local,t,s,.45)
      else if(random()<.55){
        knock(local,t,s,.42)
        breath(local,t+.12,2790,630,2.86,.092,s,.086,1.3,1.44)
        breath(local,t+.23,510,133,4.23,.146,s,.45,.8,1.79)
      }else{
        for(const d of [0,.18,.59]){
          knock(local,t+d,s,.47)
          tone(local,t+d,231,218,1.04,.024,s,.002,resin)
        }
      }
    }
    if(zone==='pool'||zone==='crypt'){
      drip(local,t,s,.77)
      if(random()<.47)drip(local,t+.43,s,.51)
    }
    if(zone==='kitchen'){
      breath(local,t,1620,630,2.2,.052,s,.48,1,1.47)
      knock(local,t+1.55,-s,.24)
    }
    if(zone==='archive'){
      breath(local,t,2200,871,.84,.038,s,.12,1.41,.35)
      knock(local,t+.68,s,.21)
    }
    if(zone==='suites'||zone==='corridor'){
      if(random()<.42)murmurs(local,t,s,.32)
      else{
        const pitch=between(89,124)
        tone(local,t,pitch,pitch*.95,3.21,.022,s,.69,bass,1.6)
        breath(local,t+.09,418,107,3.6,.079,s,.81,2.4,1.65)
      }
    }
    next=t+(zone==='suites'?between(12,24):zone==='street'?between(6,12):between(4,9))
  }
  function update(s,zone,t,target,quiet,me){
    if(!rotors.length)start(t)
    const intro=s.view==='intro',lift=zone==='lift',power=s.power!==0
    const visitor=zone==='possession'?s.possession:null
    const take=intro||lift?s.view:visitor?.phase||''
    if(place!==zone||shot!==take){
      if(local)target(local.gain,0,.064)
      local=gain(bed,1)
      next=t+(visitor||intro||lift?0:between(.54,2.8))
      place=zone
      clock=-1
    }
    shot=take
    const resting=score.update(s,zone,t,local,quiet,s.p[me]?.moving)
    const tension=!resting&&s.dark&&!s.dawn&&!quiet
    target(menace.gain,tension?.51+clamp(s.danger||0,0,1)*.46:0,resting?.041:.19)
    // Discard missed Foley after a seek or a late join.
    const now=visitor?.clock??s.clock
    const hit=at=>clock<at&&now>=at&&now-at<.29
    if(intro)arrival(t,hit,s.solo)
    if(lift)ride(t,hit,s.solo)
    if(visitor)possession(t,hit,visitor)
    clock=now
    const sway=.55*Math.sin(.73*t)+.45*Math.sin(1.87*t)
    let pitch=60,level=0,hiss=.02,color=190,position=0
    if(intro){
      const speed=clamp((7.75-now)/2.75,0,1),approach=clamp(now/7,0,1)
      pitch=39+speed*31+.64*sway
      level=now<17.65?.012+.034*approach-.021*(1-speed):0
      position=-.78+.91*approach
      color=144+speed*104
      hiss=now<27?.068+speed*.042:.015
      target(local.gain,clamp((30.05-now)/1.25,0,1),.091)
    }else if(lift){
      const r=rideTimes,moving=clamp((now-r.start)/2.07,0,1)
      const build=clamp((now-r.storm)/(r.bolt-r.storm),0,1)
      pitch=now<r.outage?45+moving*24+.81*sway:41
      level=now<r.outage?.012+.048*moving:now<r.emergency?0:.007
      color=now<r.outage?156+moving*51+build*176:91
      hiss=now<r.outage?.049+.052*moving+.071*build:now<r.emergency?.008:.034
    }else if(visitor){
      const {phase,light,flash,progress}=visitor
      const weight=phase==='arrival'?clamp((now-1.15)/1.7,0,1):phase==='release'?clamp(1-now,0,1):1
      pitch=48+progress*19+light*3+2.1*sway
      level=weight*(.072+.014*sway)*(1-.64*flash)
      color=280+540*light+1110*flash
      hiss=.03+weight*(.115-.044*progress)
    }else if(zone==='archive'||zone==='crypt'){
      color=132+sway*32
      hiss=.064+.035*sway
    }else if(zone==='kitchen'){
      hiss=s.kitchen?.oven?.025:.084
      color=s.kitchen?.oven?234:958
      level=power?.017:0
    }else if(zone==='pool'){
      color=360+112*sway
      hiss=.09-.06*(s.pool?.drain||0)
      level=s.pool?.pump?.028:0
      pitch=53+.4*sway
    }else if(zone==='boiler'){
      pitch=58.7+.37*sway
      level=power?.059+.009*sway:0
      color=power?172:95
      hiss=power?.181+.038*sway:.063
    }else if(zone==='corridor'){
      pitch=48+3*Math.sin(.49*t)
      level=.051
      hiss=.119
      color=230+sway*130
    }else if(zone==='roof'){
      color=261+128*sway
      hiss=.266+.092*sway
    }else if(zone==='street'){
      hiss=.109
      color=144
    }else if(power)level=.013
    target(bed.gain,quiet?.11:s.view==='dialogue'?.46:s.view==='result'?0:1,quiet?.032:.16)
    target(lens.gain,!quiet&&s.p[me]?.focus&&(visitor||s.view==='walk')?(me%2?.013:.004):0)
    target(engine.pan,position,.07)
    const cut=lift&&now>=rideTimes.outage&&now<rideTimes.emergency
    target(motor.gain,level,cut?.015:.091)
    target(air.gain,hiss,cut?.027:.19)
    target(draft.frequency,color,.22)
    for(const [rotor,ratio] of rotors)target(rotor.frequency,pitch*ratio,.082)
    if(!quiet&&t>=next&&!intro&&!lift&&!visitor&&s.view!=='result')atmosphere(t,zone,power,!s.dark)
    return resting
  }

  function creak(t){
    const s=side(),n=(lastAccent+1+Math.floor(random()*3))%4
    lastAccent=n
    if(n===0){
      const f=between(61,83)
      tone(menace,t,f,f*.88,6.5,.053,-s,1.17,bass,3.34)
      tone(menace,t+.42,f*1.97,f*1.84,5.1,.019,s,1.61,resin,2.76)
      breath(menace,t+.37,562,113,4.91,.126,s,1.19,2.6,3.21)
    }else if(n===1){
      for(const [i,k] of [46,45,58].entries())piano(menace,t+i*.83,k,3.21,.038,-s)
    }else if(n===2){
      scrape(menace,t,s,.34)
      breath(menace,t+.48,240,74,2.82,.14,s,.27,1,.97)
    }else inhale(menace,t,s,.46)
  }
  function cue(kind,t){
    const s=side()
    switch(kind){
      case 'wrench':
        metal(world,t,.51,.27);metal(world,t+.13,.28,.2);break
      case 'ratchet':
        knock(world,t,.28,.27)
        for(const d of [0,.018,.038,.063])breath(world,t+d,4150,1720,.035,.044,.32,.003)
        break
      case 'hatch':
        scrape(world,t,-.17,.43);knock(world,t+.29,.25,.41);break
      case 'release':
        metal(world,t,.32,.46);slam(world,t+.37,.38,.07);break
      case 'strain':
        breath(world,t,395,150,.94,.15,s,.084,1.11,.46)
        tone(world,t+.08,422,311,.65,.012,-s,.14,resin,.35)
        knock(world,t+.45,-s,.33)
        break
      case 'slideStop':
        slam(world,t,.47,-.42);metal(world,t+.058,.52,.41);break
      case 'cart':
        score.hush(t,3.4)
        breath(world,t,460,970,.57,.092,s,.079,1.3,.38)
        for(const delay of [0,.18,.31,.42])knock(world,t+delay,s,.19)
        breath(world,t+.47,2070,520,.48,.048,s,.047,2,.31)
        slam(world,t+.98,.32,s*.57)
        metal(world,t+.98,s*.42,.35)
        metal(world,t+1.14,-s*.31,.17)
        knock(world,t+1.45,-s*.5,.19)
        break
      case 'heel':
        score.hush(t,2.52)
        for(const [delay,k] of [[.06,1],[.49,.61],[.86,.29]]){
          const pos=s*(1-.71*k)
          tone(world,t+delay,174,104,.26,.041*k,pos)
          breath(world,t+delay,1380,366,.18,.086*k,pos,.004)
          breath(world,t+delay+.081,810,196,.33,.059*k,pos,.035,1.4,.14)
        }
        break
      case 'drawer':
        knock(world,t,-.19,.22)
        breath(world,t+.041,728,228,.51,.078,.11,.099,1.6,.41)
        tone(world,t+.117,191,269,.38,.013,.14,.072,resin,.27)
        knock(world,t+.52,.19,.36)
        break
      case 'stitch':
        for(const [d,pos] of [[0,-.15],[.19,.11],[.34,-.09]]){
          breath(world,t+d,3400,1120,.16,.057,pos,.026,2,.086)
          tone(world,t+d+.06,373,207,.064,.014,pos)
        }
        breath(world,t+.48,1130,479,.3,.089,0,.071,1,.14)
        break
      case 'purr':{
        // A short upward trill, then two breaths of fluttering throat noise.
        const chest=gain(world,0)
        for(let i=0;i<49;i++){
          const at=t+.09+i*.042,weight=.71+.29*Math.cos(i*.247)
          chest.gain.setValueAtTime(.23,at)
          chest.gain.linearRampToValueAtTime(weight,at+.009)
          chest.gain.linearRampToValueAtTime(.23,at+.041)
        }
        tone(world,t,265,466,.32,.021,.08,.087,reed,.17)
        tone(world,t+.16,451,298,.33,.018,.08,.047,resin,.19)
        tone(chest,t+.09,86,74,2.14,.049,.1,.24,bass,1.66)
        breath(chest,t+.09,371,218,2.14,.096,.1,.19,1.8,1.69)
        break
      }
      case 'hiss':
        if(place!=='crypt')score.hush(t,1.54)
        breath(world,t,5190,2380,.77,.102,.12,.044,.9,.35)
        breath(world,t,1350,730,.87,.097,-.11,.062,1.6,.51)
        for(const dir of [-1,1])
          tone(world,t+.18,374,154+dir*27,.85,.016,dir*.67,.15,resin,.42)
        break
      case 'emp':
        tone(world,t,158,43,.6,.072,0,.015,bass,.14)
        for(const dir of [-1,1]){
          const wave=pan(world,0)
          wave.pan.setValueAtTime(0,t)
          wave.pan.linearRampToValueAtTime(dir*.94,t+.61)
          breath(wave,t,327,3910,.82,.095,0,.072,.9,.29)
          tone(wave,t,146,585+dir*4,.72,.028,0,.073,resin,.21)
          breath(wave,t+.25,2320,400,1.32,.068,0,.13,1.8,.47)
        }
        break
      case 'books':
        breath(world,t,721,2430,.54,.114,s,.094,1.2,.32)
        for(const [i,delay] of [.68,.79,.94,1.14].entries()){
          const pos=s*(1-i*.21),at=t+delay
          knock(world,at,pos,between(.58,.97))
          breath(world,at,483,140,.29,.22,pos,.004)
          breath(world,at+.021,3200,1170,.31,.088,pos,.016,1,.083)
        }
        break
      case 'cabinet':
        knock(world,t,s,.42)
        tone(world,t+.043,313,433,.51,.023,s,.12,resin,.38)
        breath(world,t,1110,470,.53,.093,s,.09,1,.27)
        slam(world,t+.86,.81,s)
        knock(world,t+1.25,s,.72)
        break
      case 'fuse':
        knock(world,t,.23,.42)
        breath(world,t+.011,4880,1540,.083,.113,.23,.001)
        tone(world,t+.022,119,95,.18,.026,.22,.009,resin,.089)
        arc(world,t+.097,.17,.33)
        break
      case 'water':
        knock(world,t,-.12,.62)
        breath(world,t+.07,1460,188,4.31,.16,.25,.28,1.1,3.18)
        breath(world,t+.24,362,94,4.28,.21,-.3,.9,.92,2.99)
        for(let i=0;i<13;i++)drip(world,t+.27+i*.29+random()*.19,side()*.51,between(.46,1))
        break
      case 'stone':{
        // Plate contact at .531 of the throw, animated at .81 per second.
        const hit=t+.531/.81
        breath(world,t,1740,324,.61,.074,.18,.086,1,.21)
        knock(world,hit,0,1.14)
        metal(world,hit+.008,.09,.68)
        breath(world,hit+.06,421,108,.68,.173,-.11,.06,.91,.42)
        slam(world,t+1.235,.41,.04)
        break
      }
      case 'pulse':
        knock(direct,t,.13,.45)
        breath(world,t,640,3420,.41,.145,0,.041,.91,.128)
        for(const dir of [-1,1]){
          tone(world,t+.013,146,580+dir*21,.51,.047,dir*.48,.028,resin,.098)
          breath(world,t+.073,2300,418,.54,.089,dir*.74,.064)
        }
        break
      case 'breach':
        slam(world,t,.71,0)
        breath(world,t,110,412,1.72,.25,0,.33,.86,1.22)
        for(const dir of [-1,1]){
          tone(world,t,113,dir>0?37:218,2.43,.056,dir*.55,.14,bass,1.43)
          breath(world,t+.27,354,1410,1.34,.116,dir*.81,.91,2,1.07)
        }
        slam(world,t+1.68,.68,.06)
        break
      case 'generator':
        knock(world,t,.18,.71)
        arc(world,t+.12,.34,.69)
        for(const delay of [.23,.48,.69,.86,1,1.12,1.22,1.31]){
          breath(world,t+delay,267,79,.28,.29,-.29,.004)
          tone(world,t+delay,91,62,.24,.061,-.21)
        }
        tone(world,t+1.29,41,59,2.49,.068,-.29,.27,bass,1.27)
        breath(world,t+1.31,186,429,2.43,.181,-.12,.26,.71,1.29)
        metal(world,t+1.53,.47,.36)
        break
      case 'stairs':
        for(const [i,delay] of [0,.24,.48].entries()){
          const pos=i%2?-.18:.18
          knock(world,t+delay,pos,.51)
          breath(world,t+delay+.06,1840,412,.27,.086,pos)
          knock(world,t+delay+.134,-pos,.12)
        }
        break
      case 'static':
        // Short radio dropouts break up the sustained hiss.
        for(const [dt,len,vol] of [[0,.104,.094],[.11,.061,.063],[.19,.24,.079]]){
          breath(direct,t+dt,3800,1970,len,vol,s*.38,.003,.77,len*.64)
          breath(direct,t+dt,1450,490,len,vol,-s*.48,.003,1.16,len*.58)
          tone(direct,t+dt,129,90,len,vol*.25,0,.003,resin,len*.57)
        }
        break
      case 'lamp':
        knock(direct,t,.17,.44)
        breath(direct,t+.036,4350,930,.085,.169,.16,.002)
        tone(direct,t+.042,116,175,.36,.021,.17,.047,bass,.13)
        break
      case 'shutter':
        for(const [dt,k] of [[0,1],[.084,.68]]){
          breath(direct,t+dt,5200*k,1170*k,.097,.212,-.14,.001)
          tone(direct,t+dt,473*k,216*k,.112,.043,-.14,.002,resin)
        }
        breath(direct,t+.136,910,2530,.34,.062,-.17,.061,2,.19)
        knock(direct,t+.393,-.17,.34)
        break
      case 'secret':
        breath(world,t,340,1630,.59,.092,s,.32,1,.39)
        for(const [i,key] of [48,55,59,62].entries())piano(world,t+i*.123,key,1.44,.088,s*(i%2?-.42:.42))
        break
      case 'freed':
        breath(world,t,3390,236,.81,.134,0,.009,.82,.19)
        tone(world,t,103,51,.82,.093,0,.024,bass,.26)
        for(const [i,key] of [48,55,64,67].entries())piano(world,t+.15+i*.19,key,2.24,.119,i%2?.35:-.35)
        break
      case 'stretch':{
        const root=between(82,107)
        for(const sign of [-1,1]){
          tone(world,t,root,sign===1?43:164,3.84,.054,sign*s,.52,bass,2.05)
          breath(world,t+.13,327,sign===1?124:1604,2.94,.129,sign*.7,.67,1.6,1.87)
        }
        break
      }
      case 'breath': inhale(direct,t,s,.96); break
      case 'radio':{
        const speaker=filter(world,'bandpass',1270,.92)
        arc(speaker,t,-.33,.73)
        breath(speaker,t,3160,1200,2.47,.077,-.33,.054,1,1.93)
        tone(speaker,t+.08,640,1460,.47,.018,-.33,.082,null,.26)
        murmurs(speaker,t+.31,-.33,1.29)
        knock(world,t+1.94,-.33,.28)
        break
      }
      case 'doorway':
        knock(world,t,-.24,.51)
        tone(world,t+.06,173,113,.76,.033,.21,.12,resin,.36)
        breath(world,t+.09,2700,221,.68,.11,.28,.11,1,.32)
        slam(world,t+.53,.44,.39)
        break
      case 'switch':
        knock(world,t,.18,.54)
        breath(world,t+.062,4030,879,.092,.19,.2,.001)
        tone(world,t+.063,342,120,.19,.041,.2)
        break
      case 'spark': arc(world,t,s,1); break
      case 'beacon':
        knock(world,t,.33,.56)
        tone(world,t+.071,63,119,1.89,.075,0,.29,bass,1.12)
        breath(world,t+.17,213,1070,2.2,.122,-.32,.55,1.8,1.42)
        break
      case 'murmur': murmurs(world,t,s*.64,.93); break
      case 'knock':
        for(const d of [0,.36,.83])knock(world,t+d,s,between(.66,.96))
        break
      case 'scratch': scrape(world,t,s,.91); break
      case 'key':
        for(const d of [0,.084,.131]){
          const f=between(970,1560)
          breath(world,t+d,5200,1820,.109,.097,.23,.002)
          tone(world,t+d,f,f*.92,.114,.021,.23,.002,resin)
        }
        knock(world,t+.18,.17,.43)
        break
      case 'page':
        breath(direct,t,790,3190,.21,.102,-.18,.043,1.15,.13)
        breath(direct,t+.13,3740,450,.32,.095,.18,.036,1.1,.15)
        break
    }
  }

  return {update,reset,creak,cue}
}
