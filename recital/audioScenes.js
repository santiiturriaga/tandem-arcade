import {clamp} from '../lib/kit.js'

export function location(s,p){
  if(s.view==='intro')return s.clock<4.12?'taxi':'street'
  if(s.view==='corridor')return 'corridor'
  return p.z< -20?'street':p.z>100?'roof':p.z>60?'boiler':p.z>20?'suites':'lobby'
}

// All sources, including the continuous ones, belong to the main mixer's
// transport. No wall-clock timers survive a pause, skipped shot or rematch.
export function createScenes({ctx,world,direct,menace,play,noise,gain,pan,filter,tone,breath,
  whisper,slam,resin,bass,reed,piano,random}){
  const side=()=>random()<.5?-.79:.79
  const between=(a,b)=>a+random()*(b-a)
  const bed=gain(world,0),motor=gain(bed,0),air=gain(bed,0)
  const draft=filter(air,'bandpass',240,.82)
  let rotors=[],place='',next=0,clock=-1,lastAccent=-1,local

  function start(t){
    const hiss=ctx.createBufferSource()
    hiss.buffer=noise
    hiss.loop=true
    play(hiss,draft,t)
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
    rotors=[]
    place=''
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
  function arrival(t,now){
    // Trigger from the shot clock. On joining mid-shot only pick up the
    // current sync point, never fast-forward through the missed Foley.
    const hit=at=>clock<at&&now>=at&&now-at<.29
    if(hit(.66)||hit(2.18)){
      breath(local,t,380,1410,.61,.068,-.3,.14,1.2,.31)
      breath(local,t+.46,1210,210,.51,.058,.14,.075,1.2,.28)
    }
    if(hit(3.03)){
      breath(local,t,1720,280,.98,.121,.1,.19,1.5,.61)
      tone(local,t+.12,910,620,.72,.015,.32,.13,resin,.54)
    }
    if(hit(3.8))knock(local,t,-.23,.49)
    if(hit(4.16))knock(local,t,-.54,.65)
    if(hit(4.35)){
      slam(local,t,.71,-.36)
      breath(local,t+.048,3810,880,.171,.137,-.41,.003)
      tone(local,t+.023,225,171,.29,.061,-.28)
    }
    if(hit(4.65))passCar(local,t,true)
    clock=now
  }
  function atmosphere(t,zone,power){
    const s=side()
    if(zone==='street')passCar(local,t)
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
  function update(s,zone,t,target,quiet){
    if(!rotors.length)start(t)
    const intro=s.view==='intro',power=s.power!==0
    if(place!==zone||(!intro&&clock>=0)){
      if(local)target(local.gain,0,.064)
      local=gain(bed,1)
      next=t+(intro?8.2:between(.54,2.8))
      place=zone
    }
    if(intro)arrival(t,s.clock)
    else clock=-1
    const sway=.55*Math.sin(.73*t)+.45*Math.sin(1.87*t)
    let pitch=60,level=0,hiss=.02,color=190
    if(zone==='taxi'){
      const speed=clamp((3.8-s.clock)/1.86,0,1)
      pitch=41+speed*37+1.2*sway
      level=.087
      color=142+speed*104
      hiss=.09+speed*.083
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
    target(motor.gain,level,.091)
    target(air.gain,hiss,.19)
    target(draft.frequency,color,.22)
    for(const [rotor,ratio] of rotors)target(rotor.frequency,pitch*ratio,.082)
    if(!quiet&&t>=next&&!intro&&s.view!=='result')atmosphere(t,zone,power)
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

  // Shapes follow the motion in each shot. Leave air after the transient
  // so the next real step is audible as soon as control returns.
  function strike(t,kind,sign){
    const s=sign*.84,k=between(.88,1.12)
    switch(kind){
      case 1:
        knock(world,t,s,1.41)
        scrape(world,t+.095,s,.94)
        slam(world,t+.27,.94,s*.46)
        tone(direct,t+.28,110*k,37,1.21,.144,0,.009,bass,.58)
        for(const [i,key] of [38,39,51,56].entries())piano(world,t+.29+i*.028,key,1.41,.087,s*(i%2?1:-1))
        break
      case 2:{
        const close=pan(direct,s)
        close.pan.setValueAtTime(s,t)
        close.pan.linearRampToValueAtTime(-s,t+.87)
        whisper(close,t,0,1.66)
        whisper(world,t+.23,-s,.78)
        breath(close,t,3290,270,.79,.18,0,.049,1.3,.24)
        tone(close,t+.12,122*k,53,.91,.094,0,.167,resin,.49)
        tone(direct,t+.61,84,39,.74,.138,0,.011,bass,.23)
        break
      }
      case 3:
        arc(direct,t,s,1.25)
        tone(world,t,120,32,.52,.106,0,.011,resin,.15)
        for(const [i,delay] of [.29,.51,.66,.76].entries()){
          const weight=.36+i*.22
          knock(world,t+delay,(i%2?1:-1)*s,weight)
          breath(direct,t+delay,430,91,.38,.32*weight,0,.014)
        }
        slam(direct,t+.84,.82,0)
        tone(world,t+.85,189*k,51,.94,.13,0,.025,resin,.35)
        breath(world,t+.84,1890,110,.96,.168,-s,.034,1,.32)
        break
      case 4:
        breath(world,t,174,1250,.57,.182,s,.41,1.2,.46)
        tone(world,t,72,116,.52,.075,-s,.39,bass,.44)
        knock(direct,t+.96,-s,.63)
        whisper(direct,t+1.04,s,.52)
        break
      default:
        breath(direct,t,430,3800,.48,.185,0,.136,1.3,.23)
        tone(direct,t+.04,157*k,36,1.16,.165,0,.04,bass,.31)
        slam(direct,t+.16,.74,0)
        for(const [i,f] of [327,358,654].entries()){
          const pos=[s,-s,0][i],at=t+.02*i,pitch=f*k
          tone(world,at,pitch*.61,pitch*1.67,.57,.077,pos,.139,resin,.39)
          tone(world,at+.38,pitch*1.25,pitch*.32,.89,.06,pos,.04,resin,.41)
          breath(world,at,670+i*280,3450-i*760,.86,.124,pos,.104,2,.48)
        }
        breath(world,t+.48,413,62,1.17,.24,0,.094,.92,.53)
    }
  }
  return {update,reset,creak,cue,strike}
}
