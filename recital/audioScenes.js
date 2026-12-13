import {clamp} from '../lib/kit.js'

export function location(s,p){
  if(s.view==='intro')return s.clock>=2.6&&s.clock<4.6?'taxi':'street'
  if(s.view==='possession')return 'possession'
  if(s.view==='corridor')return 'corridor'
  return p.z< -20?'street':p.z>100?'roof':p.z>60?'boiler':p.z>20?'suites':'lobby'
}

// All sources, including the continuous ones, belong to the main mixer's
// transport. No wall-clock timers survive a pause, skipped shot or rematch.
export function createScenes({ctx,world,direct,menace,play,noise,gain,pan,filter,tone,breath,
  whisper,slam,resin,bass,reed,piano,random}){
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
  function arrival(t,hit){
    // Wet tyres grow across the wide shot. The cabin cuts off the spray.
    if(hit(.08)){
      const road=pan(local,-.83)
      road.pan.setValueAtTime(-.83,t)
      road.pan.linearRampToValueAtTime(.22,t+2.6)
      breath(road,t,380,1350,2.89,.096,0,2.21,1,2.64)
      breath(road,t,1470,3570,2.94,.053,0,2.16,.82,2.65)
      birds(local,t+.27,.71)
    }
    // The rubber blade flexes where it reverses against the windscreen.
    for(const [i,at] of [2.66,3.33,3.99].entries())if(hit(at)){
      const s=i%2?.33:-.33
      knock(local,t,s,.21)
      breath(local,t+.025,380,1430,.59,.073,s,.143,1.16,.32)
      breath(local,t+.28,1340,230,.36,.064,-s,.079,1.33,.24)
    }
    if(hit(4.61)){
      breath(local,t,1340,290,1.83,.132,.26,.12,.72,.94)
      breath(local,t+.21,2950,1540,1.27,.049,.15,.23,1,.78)
      tone(local,t+.69,967,643,.88,.012,.27,.186,resin,.63)
    }
    if(hit(6.16))knock(local,t,.21,.34)
    if(hit(6.55)){
      knock(local,t,-.19,.78)
      breath(local,t+.049,2920,830,.123,.143,-.19)
      tone(local,t+.094,219,315,.59,.016,-.31,.12,resin,.42)
    }
    if(hit(7.23))knock(local,t,-.48,.33)
    // Leather gives way, then heel and sole meet the wet kerb in turn.
    for(const [at,s,k] of [[7.3,.24,1],[8.78,-.21,.83]]){
      if(hit(at)){
        breath(local,t,920,3210,.69,.064,s,.103,1.23,.37)
        tone(local,t+.038,172*k,128*k,.47,.021,s,.067,resin,.26)
      }
      for(const [i,delay] of [.47,1.08].entries())if(hit(at+delay)){
        const pan=s*(i?1.9:1)
        knock(local,t,pan,.57*k)
        breath(local,t+.029,3120*k,820,.336,.107,pan,.018,1.16,.092)
        breath(local,t+.071,760*k,310,.24,.107,pan,.021)
      }
    }
    if(hit(10.45))breath(local,t,390,1210,.68,.078,-.38,.48,1,.55)
    if(hit(11.06)){
      slam(local,t,.69,-.24)
      breath(local,t+.057,3810,880,.171,.137,-.28,.003)
      tone(local,t+.082,225,171,.29,.054,-.22)
    }
    if(hit(11.45))passCar(local,t,true)
    if(hit(13.5)){
      // The hotel's parlour melody, heard in the open before check-in.
      tone(local,t,130.8,130.8,2.75,.039,-.21,.31,bass,1.49)
      for(const [i,key] of [52,59,67,69,71].entries())
        piano(local,t+[0,.21,.37,1.34,1.62][i],key,1.56,.071,.22)
      tone(local,t+.44,392,391,1.22,.028,-.12,.19,reed,.73)
      birds(local,t+1.77,-.79)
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
    const intro=s.view==='intro',power=s.power!==0
    const visitor=zone==='possession'?s.possession:null
    const take=intro?'intro':visitor?.phase||''
    const onFoot=shot==='intro'&&!intro&&zone==='street'
    const skipped=onFoot&&clock<11.45
    // Keep a departing taxi audible if control returns during its pass.
    if(place!==zone||shot!==take&&!onFoot||skipped){
      if(local)target(local.gain,0,.064)
      local=gain(bed,1)
      next=t+(visitor||intro?0:between(.54,2.8))
      place=zone
      clock=-1
    }
    if(skipped)passCar(local,t,true)
    if(onFoot)next=t+between(4,7)
    shot=take
    // Discard missed Foley after a seek or a late join.
    const now=visitor?.clock??s.clock
    const hit=at=>clock<at&&now>=at&&now-at<.29
    if(intro)arrival(t,hit)
    if(visitor)possession(t,hit,visitor)
    clock=now
    const sway=.55*Math.sin(.73*t)+.45*Math.sin(1.87*t)
    let pitch=60,level=0,hiss=.02,color=190,position=0
    if(intro&&now<11.45){
      const speed=clamp((6.2-now)/2.35,0,1),approach=clamp(now/2.6,0,1)
      pitch=41+speed*37+1.2*sway
      level=.019+.061*approach-.029*(1-speed)
      position=now<2.6?-.83+1.05*approach:zone==='taxi'?0:.14
      color=142+speed*104
      hiss=.09+speed*.07
    }else if(visitor){
      const {phase,light,flash,progress}=visitor
      const weight=phase==='arrival'?clamp((now-1.15)/1.7,0,1):phase==='release'?clamp(1-now,0,1):1
      pitch=48+progress*19+light*3+2.1*sway
      level=weight*(.072+.014*sway)*(1-.64*flash)
      color=280+540*light+1110*flash
      hiss=.03+weight*(.115-.044*progress)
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
    target(motor.gain,level,.091)
    target(air.gain,hiss,.19)
    target(draft.frequency,color,.22)
    for(const [rotor,ratio] of rotors)target(rotor.frequency,pitch*ratio,.082)
    if(!quiet&&t>=next&&!intro&&!visitor&&s.view!=='result')atmosphere(t,zone,power,!s.dark)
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
