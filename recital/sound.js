import {clamp,rng,TAU} from '../lib/kit.js'
import {createScenes,location} from './audioScenes.js'
import {createStrikes} from './audioStrikes.js'
import {approachHeight} from './streetLayout.js'

const keys=[60,62,64,67,69]
const roots=[62,67]
const hz=midi=>440*2**((midi-69)/12)

// "A Letter Offshore", a parlour waltz. Bass, two inner voices and the
// clarinet line [beat, pitch, length]. The reply changes key on the repeat.
const waltz=[
  [36,52,59, [[.06,67,1.45],[1.67,69,.38],[2,71,1.12]]],
  [35,50,55, [[.12,74,1.8],[2.28,71,.55]]],
  [33,52,60, [[.05,72,2.5]]],
  [31,52,58, [[1.66,67,.31],[2.04,69,.9]]],
  [29,52,57, [[0,64,1.46],[1.62,62,.34],[2.06,60,.77]]],
  [32,50,56, [[0,62,1.85],[2.21,65,.82]]],
  [31,52,55, [[.08,64,2.5]]],
  [31,50,59, [[1.93,62,.72]]],
  [36,52,57, [[.04,67,1.42],[1.68,69,.27],[2.02,71,1.15]]],
  [34,52,55, [[.24,76,1.36],[1.7,74,.38],[2.12,72,.86]]],
  [33,53,60, [[.05,69,2.29]]],
  [32,53,60, [[.42,68,1.44],[2,65,.8]]],
  [31,52,60, [[.07,67,1.74],[2.03,64,.84]]],
  [33,49,55, [[.02,61,1.31],[1.57,64,.39],[2.05,67,.84]]],
  [38,53,60, [[.08,65,1.57],[1.78,62,.98]]],
  [31,53,59, [[.17,59,1.78]]]
]

// Render the upright once. Each string mode has its own stiffness correction
// and damping. Energy in the outer strings outlasts the initial bridge attack.
function upright(ctx,midi,random){
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*3.65),rate)
  const a=buffer.getChannelData(0),f=hz(midi)
  const spectrum=[1,.54,.38,.19,.11,.13,.052,.009,.028,.039,.025,.021,.015,.011,.005]
  for(let j=0;j<spectrum.length;j++){
    const n=j+1,partial=f*n*Math.sqrt(1+.00029*(n*n-1))
    if(partial>rate*.45)break
    for(const detune of [0,-.00125,.00104]){
      const phase=random()*.29-.14
      const angle=TAU*partial*(1+detune)/rate
      const decay=(detune?.94:2.77)+.19*j+.04*j*j
      const pole=Math.exp(-decay/rate)
      const c=Math.cos(angle)*pole,s=Math.sin(angle)*pole
      const level=spectrum[j]*(detune?.24:.52)
      let x=Math.cos(phase)*level,y=Math.sin(phase)*level
      const end=Math.min(a.length,Math.ceil(rate*7/decay))
      for(let i=0;i<end;i++){
        a[i]+=y
        const next=x*c-y*s
        y=x*s+y*c
        x=next
      }
    }
  }
  let wood=0,felt=0
  for(let i=0;i<a.length;i++){
    const t=i/rate
    a[i]*=Math.min(1,t/.004)*Math.min(1,(a.length-i)/(.18*rate))*.56
    if(t<.085){
      felt+=.37*(2*random()-1-felt)
      wood+=.046*(felt-wood)
      a[i]+=(wood*.84+felt*.25)*Math.min(1,t/.001)*Math.exp(-t*62)
    }
  }
  return buffer
}

function hall(ctx,random){
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(2,Math.ceil(2*rate),rate)
  for(let side=0;side<2;side++){
    const a=buffer.getChannelData(side)
    let wall=0,amp=4.4/Math.sqrt(rate)
    const damping=Math.exp(-3.71/rate)
    for(let i=Math.round(rate*.039);i<a.length;i++){
      wall+=(random()*2-1-wall)*(.47-.41*i/a.length)
      a[i]=amp*wall
      amp*=damping
    }
    for(const [delay,level] of [[.016,.32],[.024,-.26],[.043,.21],[.071,-.13],[.092,.09]]){
      a[Math.round(rate*(delay+random()*.007))]+=level
    }
  }
  return buffer
}

// A continuous sheet of rain plus the much shorter, individually resonant
// impacts on the panes. Each side runs at a slightly different speed.
function rain(ctx,random){
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.round(rate*5.41),rate)
  const a=buffer.getChannelData(0)
  let air=0,roof=0
  for(let i=0;i<a.length;i++){
    air+=.42*(random()*2-1-air)
    roof+=.041*(air-roof)
    a[i]=air*.25+roof*.77
  }
  for(let k=0;k<1750;k++){
    const start=Math.floor(random()*a.length),ring=TAU*(650+4100*random())/rate
    const length=Math.floor(rate*(.007+.048*random())),level=.018+.28*random()**6
    let splash=0
    for(let i=0;i<length;i++){
      splash+=.65*(random()*2-1-splash)
      a[(start+i)%a.length]+=level*(1-i/length)**4*(splash+.46*Math.sin(ring*i))
    }
  }
  return buffer
}

export function createSound(ctx,master){
  const sources=new Set(),recordVoices=new Set()
  let random=rng(1927)
  // The two pitches played by the combination lock stay at native speed.
  const pianoSamples=roots.map(key=>upright(ctx,key,random))
  const rainSample=rain(ctx,random)
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2.37),ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=random()*2-1
  const wave=parts=>ctx.createPeriodicWave(new Float32Array(parts.length+1),new Float32Array([0,...parts]))
  const reed=wave([1,.13,.48,.085,.19,.06,.052,.016,.023])
  const bass=wave([.79,1,.4,.22,.09,.06,.04])
  const resin=wave([1,.54,.38,.48,.29,.17,.26,.11,.16,.07,.04,.05])
  function gain(parent,value){
    const node=ctx.createGain()
    node.gain.value=value
    node.connect(parent)
    return node
  }
  function pan(parent,value){
    const node=ctx.createStereoPanner()
    node.pan.value=value
    node.connect(parent)
    return node
  }
  function filter(parent,type,freq,q=.6){
    const node=ctx.createBiquadFilter()
    node.type=type
    node.frequency.value=freq
    node.Q.value=q
    node.connect(parent)
    return node
  }
  const output=gain(master,0),safety=ctx.createWaveShaper()
  // Preserve ordinary transients. Round only unusually loud coincident hits
  // before the cabinet's volume control and compressor.
  safety.curve=Float32Array.from({length:4097},(_,i)=>{
    const x=i/2048-1,a=Math.abs(x)
    return a<.42?x:Math.sign(x)*(.42+.23*Math.tanh((a-.42)/.23))
  })
  safety.connect(output)
  const direct=gain(safety,1),room=ctx.createConvolver(),wet=gain(safety,.47)
  room.normalize=false
  room.buffer=hall(ctx,random)
  room.connect(wet)
  const stage=gain(direct,1),world=gain(stage,1)
  stage.connect(room)
  const stormMix=gain(world,1),weather=filter(stormMix,'lowpass',5900)
  const rainL=gain(pan(weather,-.82),0),rainR=gain(pan(weather,.82),0)
  const recordPan=pan(world,0),recordGain=gain(recordPan,0)
  const horn=filter(recordGain,'lowpass',3150)
  const record=filter(horn,'highpass',148)
  const bootPan=pan(world,0),boots=filter(bootPan,'lowpass',5000)
  const menace=gain(world,0),keysBus=gain(world,1)
  let paused=false,disposed=false,started=false,skip=false,lastTime=-1,lastEvent=-1
  let nextBar=0,bar=0,weatherAt=0,heartbeatAt=0,creakAt=0,updateAt=0,clueUntil=0
  let wasDark=false,scare=0,view='',previousSteps=[],place='',corridorStep=0
  const strike=createStrikes({ctx,world:stage,direct,play,gain,pan,filter,tone,breath,random:()=>random()})
  const scenes=createScenes({ctx,world,direct,menace,play,noise,gain,pan,filter,tone,breath,whisper,slam,
    resin,bass,reed,piano,random:()=>random()})

  function release(){
    if(!disposed||sources.size)return
    for(const node of [world,stage,room,wet,direct,safety,output])node.disconnect()
  }
  function play(src,parent,t,length,offset=0,onRecord=false){
    sources.add(src)
    if(onRecord)recordVoices.add(src)
    src.onended=()=>{
      sources.delete(src)
      recordVoices.delete(src)
      src.disconnect()
      release()
    }
    src.connect(parent)
    src.start(t,offset)
    if(length)src.stop(t+length+.012)
  }
  function envelope(bus,t,duration,attack,level,side,hold=0){
    const env=gain(side?pan(bus,side):bus,0),v=env.gain
    v.setValueAtTime(0,t)
    v.linearRampToValueAtTime(level,t+attack)
    if(hold>attack)v.linearRampToValueAtTime(level*.83,t+hold)
    v.exponentialRampToValueAtTime(.00001,t+duration)
    v.linearRampToValueAtTime(0,t+duration+.008)
    return env
  }
  function breath(bus,t,start,end,duration,level,side=0,attack=.005,q=.8,hold=0){
    const src=ctx.createBufferSource()
    src.buffer=noise
    src.loop=true
    const band=filter(envelope(bus,t,duration,attack,level,side,hold),'bandpass',start,q)
    band.frequency.setValueAtTime(start,t)
    band.frequency.exponentialRampToValueAtTime(end,t+duration)
    play(src,band,t,duration,random()*noise.duration,bus===record)
  }
  function tone(bus,t,start,end,duration,level,side=0,attack=.004,voice=null,hold=0){
    const src=ctx.createOscillator()
    if(voice)src.setPeriodicWave(voice)
    src.frequency.setValueAtTime(start,t)
    src.frequency.exponentialRampToValueAtTime(end,t+duration)
    if(voice===reed||voice===resin){
      const d=src.detune
      d.setValueAtTime(voice===reed?-21:-5,t)
      d.linearRampToValueAtTime(0,t+attack)
      for(let n=1;n*.103+attack<duration;n++){
        d.linearRampToValueAtTime((n%2?1:-1)*(5+random()*6),t+attack+n*.103)
      }
    }
    play(src,envelope(bus,t,duration,attack,level,side,hold),t,duration,0,bus===record)
  }
  function piano(bus,t,key,duration,level,side=0){
    let index=0
    for(let i=1;i<roots.length;i++)if(Math.abs(roots[i]-key)<Math.abs(roots[index]-key))index=i
    const src=ctx.createBufferSource()
    src.buffer=pianoSamples[index]
    src.playbackRate.value=2**((key-roots[index])/12)
    play(src,envelope(bus,t,duration,.001,level,side,duration*.84),t,duration,0,bus===record)
  }
  function measure(t){
    const [low,third,sixth,phrase]=waltz[bar%16]
    const beat=(.74+random()*.018)*(bar%4===3?1.063:1)
    const root=hz(low)
    tone(record,t,root*1.009,root*.999,beat*2.8,.087,0,.012,bass,.22)
    piano(record,t+.026,third,beat*2.7,.063)
    for(let n=1;n<=2;n++){
      const at=t+beat*n+(n===1?-.03:.018)
      piano(record,at,sixth,beat*.95,n===1?.082:.061)
      piano(record,at+.024,third,beat*.86,.047)
      breath(record,at,3500,1250,.32,.018,0,.026)
    }
    for(const [when,key,length] of phrase){
      const at=t+beat*when+.02*random(),dur=beat*length+.21,f=hz(key)
      if(bar%32>=16&&bar%4!==3)piano(record,at,key,dur+.51,.114)
      else tone(record,at,f*1.002,f*.998,dur,.053,0,.066,reed,dur*.77)
    }
    // A little shellac surface noise and the tick of one scratch per turn.
    breath(record,t,2350,1920,beat*3.56,.012,0,.18,.75,beat*3.14)
    for(let j=0;j<3;j++)breath(record,t+.21+j*.77,4800,1160,.028,.026)
    bar++
    nextBar=t+beat*3
  }
  function runDown(t){
    for(const src of recordVoices){
      if(!src.detune)continue
      src.detune.cancelScheduledValues(t)
      src.detune.setValueAtTime(0,t)
      src.detune.linearRampToValueAtTime(-164,t+.34)
      src.detune.linearRampToValueAtTime(-1750,t+1.47)
    }
    // The melody carries on a semitone apart after the motor dies.
    for(const [i,key] of [67,69,71,70].entries()){
      const at=t+i*.66,f=hz(key)
      tone(world,at,f,f*.89,3.1,.021,-.39,.38,reed,1.44)
      tone(world,at+.081,f*.954,f*.87,3.6,.017,.48,.52,resin,1.59)
    }
    tone(world,t+.61,95,35,5,.054,0,.7,bass,2.9)
  }
  function startRain(t){
    for(const [i,bus] of [rainL,rainR].entries()){
      const src=ctx.createBufferSource()
      src.buffer=rainSample
      src.loop=true
      src.playbackRate.value=i?.957:1.028
      play(src,bus,t,0,i*2.057)
    }
    started=true
  }
  function storm(t){
    const side=random()*1.6-.8,dur=3+2*random()
    breath(weather,t,178,116,dur*1.55,.113,side,dur*.51,.72,dur)
    breath(weather,t+.63,473,208,dur,.052,-side,dur*.3,1,dur*.72)
    for(let i=0;i<8;i++){
      const at=t+random()*dur
      breath(weather,at,3000+random()*3600,850,.11,.046,side,.002,1.8)
      breath(weather,at+.014,860+random()*700,450,.113,.041,side,.004,4)
    }
    if(random()<.34){
      for(let i=0;i<4;i++)breath(weather,t+i*.38,93+random()*46,47,3.74,.24,side,.2+i*.14,.85,.91)
    }
    weatherAt=t+dur
  }
  function bearing(p,x,z){
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    const cos=Math.cos(p.yaw),sin=Math.sin(p.yaw)
    return {d,side:(cos*dx+sin*dz)/Math.max(.68,d),behind:sin*dx-cos*dz<0}
  }
  function footstep(t,index,heavy,level,side,zone){
    const odd=index%2!==0,k=.954+random()*.091
    if(!heavy){
      const soft=zone==='suites'||zone==='corridor',wet=zone==='street'||zone==='roof'
      const heel=zone==='boiler'?189:zone==='stairs'?163:soft?108:134
      breath(world,t,(soft?460:920)*k,248,.21,level*(soft?.106:.17),side,.009)
      tone(world,t+.006,heel*k,78,.18,level*.044,side)
      breath(world,t+.039+random()*.024,1410*k,540,.21,level*(soft?.051:.086),side,.018)
      if(wet)breath(world,t+.015,3170*k,1120,.31,level*(.062+random()*.065),side,.025,1.2,.078)
      if(zone==='stairs')breath(world,t+.054,2190*k,780,.12,level*.128,side,.004)
      if(zone==='boiler')tone(world,t+.004,598*k,572*k,.32,level*.019,side)
      return
    }
    // One hard heel and a second, much slower contact. Only the left shoe
    // drags. The hollow floor mode still carries through a closed wardrobe.
    const knock=(dt,f,a,len)=>tone(boots,t+dt,f*k,f*k*.76,len,a*level)
    knock(0,121,.158,.38)
    knock(.003,267,.091,.19)
    knock(.004,497,.046,.132)
    breath(boots,t,2400,440,.132,.35*level,0,.002)
    const toe=odd?.116:.076
    knock(toe,94,.107,.32)
    breath(boots,t+toe,880,225,.27,.31*level)
    if(odd){
      breath(boots,t+.16,1140,381,.48,.19*level,0,.068,1.3,.29)
      tone(boots,t+.208,338*k,244*k,.44,.025*level,0,.091,resin,.27)
    }
  }
  function pulse(t,intensity){
    const level=.079*intensity
    tone(direct,t,87,46,.25,level)
    tone(direct,t+.138,71,44,.23,level*.82)
    breath(direct,t,155,79,.3,level*1.63,0,.014)
    heartbeatAt=t+.92-.48*intensity
  }
  function whisper(bus,t,side,scale){
    // Unvoiced consonants and two moving vocal formants.
    for(const [delay,length,from,to] of [[0,.36,470,890],[.31,.65,810,360]]){
      const at=t+delay
      breath(bus,at,from,to,length,.29*scale,side,.067,4,length*.72)
      breath(bus,at,2290,1430,length,.13*scale,side,.072,5,length*.66)
    }
    breath(bus,t+.18,5320,3140,.53,.063*scale,side,.098,1.5,.37)
    breath(bus,t+.67,3210,750,.62,.076*scale,side,.039)
  }
  function slam(bus,t,level,side){
    breath(bus,t,2840,240,.24,.35*level,side)
    breath(bus,t+.01,360,96,.51,.47*level,side,.008)
    for(const [f,a] of [[76,.16],[154,.103],[273,.067],[443,.036]]){
      tone(bus,t,f,f*.9,.67,a*level,side)
    }
    breath(bus,t+.099,1470,550,.23,.19*level,side)
  }
  function cue(event,me,t){
    const {who,n,kind}=event
    const local=who===me||who===-1
    if(!local)return
    switch(kind){
      case 'thunder':{
        // A short pressure crack followed by slower low reflections off the buildings.
        const side=random()*1.6-.8
        breath(weather,t,1600,180,.78,.29,side,.015,.76,.12)
        for(const [delay,pitch] of [[0,129],[.36,84],[.88,63],[1.67,53]])
          breath(weather,t+delay,pitch*2,pitch*.7,3.2,.19,side*(1-delay),.095+delay*.16,.86,.66)
        tone(world,t+.08,77,37,1.86,.051,side,.14,bass,.35)
        break
      }
      case 'phone':
        for(const gap of [0,.43,1.63,2.06]){
          tone(world,t+gap,432,417,.32,.043,-.53,.018,reed,.26)
          tone(world,t+gap,467,461,.32,.036,-.53,.019,reed,.25)
          breath(world,t+gap,3700,1200,.27,.049,-.54,.032,2,.2)
        }
        break
      case 'lift':
        slam(world,t,.36,.08)
        tone(world,t+.04,115,58,.87,.087,0,.11,bass,.43)
        breath(world,t+.11,240,883,.74,.12,.35,.16,1.05,.38)
        slam(world,t+.77,.38,-.28)
        break
      case 'camera':
        for(const delay of [0,.136])breath(direct,t+delay,2950,652,.11,.21,0,.003)
        tone(direct,t+.05,294,165,.12,.04,-.22)
        break
      case 'dawn':
        for(const [i,n] of [0,2,4,3].entries())piano(keysBus,t+.43*i,keys[n],1.77,.104)
        break
      case 'note':
        if(local&&keys[n]!==undefined){
          clueUntil=t+1.94
          recordGain.gain.setTargetAtTime(0,t,.023)
          // The lock strikes every .62 s. Damp before the next hammer lands.
          piano(keysBus,t+.008,keys[n],.55,.276,(n-2)*.076)
        }
        break
      case 'hide':
      case 'emerge':
        if(local){
          breath(direct,t,1360,360,.51,.166,-.43,.074,1,.27)
          tone(direct,t+.016,279,188,.35,.026,.47,.056,resin,.23)
          slam(direct,t+(kind==='hide'?.24:.042),.27,.38)
        }
        break
      case 'door':
        tone(world,t,315,174,.71,.029,.38,.11,resin,.48)
        slam(world,t+.41,.47,.32)
        break
      case 'tape':
        breath(world,t,3900,780,.055,.21,-.19)
        breath(world,t+.064,1500,640,.09,.17,-.19)
        tone(world,t+.046,264,168,.13,.067,-.19)
        breath(world,t+.102,2380,1530,1.9,.043,-.19,.13,1.2,1.49)
        break
      case 'success':
        // A mechanical latch so there are no extra pitches to count.
        for(const dt of [0,.081,.194]){
          breath(world,t+dt,2200,510,.088,.196,.17)
          tone(world,t+dt,313-dt*710,133,.133,.056,.17)
        }
        slam(world,t+.31,.28,.21)
        break
      case 'error':
        breath(world,t,486,158,.47,.133,0,.021,.8,.28)
        tone(world,t,106,79,.42,.063,0,.021,bass,.237)
        break
      case 'power':
        breath(world,t,3800,160,.24,.24,.42)
        tone(world,t+.051,119,44,1.22,.084,0,.011,bass,.35)
        break
      case 'bang': slam(world,t,.93,random()<.5?-.75:.75); break
      case 'whisper': whisper(direct,t,random()<.5?-.9:.9,1); break
      case 'foot':
        footstep(t,++corridorStep,false,1,corridorStep%2?.19:-.19,'corridor')
        break
      default: scenes.cue(kind,t)
    }
  }
  function update(s,me){
    if(disposed||paused)return
    const now=ctx.currentTime,t=now+.008,p=s.p[me],g=s.ghost
    if(!p)return
    const dark=!!s.dark,hidden=!!p.hidden,danger=clamp(s.danger||0,0,1)
    const zone=location(s,p),playing=s.view==='walk'||s.view==='corridor'
    const below=zone==='archive'||zone==='crypt'
    const musicOn=zone==='lobby'&&!dark&&s.power!==0&&s.view!=='result'&&s.stage!==21
    const remaining=s.scare||0
    if(lastTime<0||s.t<lastTime-.5||view==='result'&&s.view!=='result'){
      if(started){
        pause(true)
        pause(false)
        skip=false
      }
      random=rng(s.seed^0x273819)
      lastEvent=-1
      nextBar=bar=clueUntil=corridorStep=scare=0
      place=view=''
      wasDark=false
      previousSteps=[]
    }
    if(!started){
      startRain(t)
      output.gain.setTargetAtTime(1,now,.044)
    }
    lastTime=s.t
    for(const event of s.soundEvents||[]){
      if(event.id<=lastEvent||event.t>s.t+.016)continue
      lastEvent=event.id
      if(!skip&&s.t-event.t<.51){
        // The ride has its own timed relays, brakes and storm.
        if(zone==='lift'&&['lift','thunder','power'].includes(event.kind))continue
        cue(event,me,t)
      }
    }
    if(!skip&&remaining>scare+.15&&remaining>1.06)strike(now+.003,s.scareKind??0,s.scareSide||1,1.65-remaining)
    if(dark&&!wasDark&&!skip&&place==='lobby')runDown(t)
    if(!dark&&wasDark)nextBar=bar=0
    if(musicOn&&now+.105>=nextBar)measure(Math.max(t,nextBar))
    if(!below&&!remaining&&zone!=='lift'&&t>=weatherAt&&(s.storm||dark))storm(t)
    const ghost=g&&location(s,g)===zone?bearing(p,g.x,g.z):null
    if(playing&&!remaining){
      for(const [i,actor] of [...s.p,g].entries()){
        if(!actor||zone==='corridor')continue
        const step=Math.floor(actor.step/Math.PI)
        if(zone==='suites'&&Math.round(actor.z/40)!==Math.round(p.z/40))continue
        if(actor.moving&&step!==previousSteps[i]&&previousSteps[i]!==undefined&&!skip&&location(s,actor)===zone){
          if(actor===g){
            const weight=1/(1+.14*ghost.d+.011*ghost.d**2)
            footstep(t,step,true,weight*(hidden?.85:1),0)
          }else if(!actor.hidden){
            const other=i===me?null:bearing(p,actor.x,actor.z)
            if(!other||!s.circuit||other.d<9){
              const floor=zone==='street'&&approachHeight(actor.z)>0?'stairs':zone
              footstep(t,step,false,other?(s.circuit?.33:.67)/(1+.39*other.d):.85,other?other.side*.74:(step%2?.16:-.16),floor)
            }
          }
        }
        previousSteps[i]=step
      }
      if(t>=heartbeatAt&&danger>.17)pulse(t,danger)
      if(!below&&dark&&t>=creakAt&&!s.dawn){
        scenes.creak(t)
        creakAt=t+6+random()*13
      }
    }
    // Keep the stereo path live as the listener turns mid-stride. Update
    // automation at a fixed ceiling even on high-refresh displays.
    if(t>=updateAt||s.view!==view||wasDark!==dark||!!remaining!==!!scare||place!==zone){
      const target=(param,value,lag=.056)=>param.setTargetAtTime(value,t,lag)
      // Duck already-playing thunder and machinery as well as continuous rain.
      if(!view||!!remaining!==!!scare)target(world.gain,remaining?.09:1,remaining?.014:.17)
      const outside=zone==='street'||zone==='roof',lift=zone==='lift'
      const localZ=p.z-40*Math.round(p.z/40)
      const window=clamp(Math.max(Math.abs(p.x)-13,Math.abs(localZ)-5)/5,0,1)
      const wind=.95+.14*Math.sin(now*.78)+.1*Math.sin(now*1.42)
      const shelter=below?0:zone==='pool'||zone==='kitchen'?.012:zone==='boiler'?.006:zone==='corridor'?.023:lift?.019:outside?.178:.063+.078*window
      const intensity=s.storm?1.22:dark?1:.48
      const rainVol=shelter*wind*intensity*(1-.78*(s.dawn||0))*(hidden?.48:1)*(remaining?.14:zone==='possession'?.32:1)
      const lean=outside||lift?0:.32*window*(Math.abs(p.x)>13?Math.sign(p.x)*Math.cos(p.yaw):Math.sign(localZ)*Math.sin(p.yaw))
      target(rainL.gain,rainVol*(1-lean),.18)
      target(rainR.gain,rainVol*(1+lean),.18)
      target(weather.frequency,below?123:hidden?740:zone==='boiler'?380:lift?710:outside?9800:2800+window*4100)
      const source=bearing(p,0,2.55)
      const focus=s.view==='piano'||s.view==='report'||s.view==='tag'||s.view==='ledger'||clueUntil>t
      const volume=(s.view==='dialogue'?.26:s.view==='record'?.43:.81)/(1+.071*source.d)
      target(recordGain.gain,!musicOn||focus||remaining?0:volume*(hidden?.32:1),focus||remaining?.028:dark?.47:.23)
      target(recordPan.pan,source.side*.62)
      target(horn.frequency,hidden?630:3400/(1+.052*source.d))
      target(wet.gain,hidden?.21:below||zone==='pool'?.79:outside||lift?.14:zone==='corridor'?.72:zone==='boiler'?.58:.46)
      const resting=scenes.update(s,zone,t,target,focus||remaining||hidden,me)
      // Leave a little rain for orientation, but clear the close details
      // out of the storm, including thunder already rolling through a rest.
      const exposed=resting&&dark&&s.view==='walk'&&!hidden&&s.stage!==2
      target(stormMix.gain,focus?.29:exposed?.24:1,focus||exposed?.096:.63)
      if(ghost){
        target(bootPan.pan,ghost.side*.93,.025)
        target(boots.frequency,(hidden?920:6500)/(1+.1*ghost.d)*(ghost.behind?.71:1),.031)
      }
      updateAt=t+.033
    }
    view=s.view
    place=zone
    wasDark=dark
    scare=remaining
    skip=false
  }
  function pause(on){
    if(disposed||on===paused)return
    paused=on
    if(on){
      const t=ctx.currentTime
      output.gain.setTargetAtTime(0,t,.011)
      for(const src of sources)src.stop(t+.075)
      started=false
      scenes.reset()
      skip=true
      nextBar=weatherAt=heartbeatAt=creakAt=updateAt=clueUntil=0
      previousSteps=[]
    }
  }
  function dispose(){
    if(disposed)return
    pause(true)
    disposed=true
    release()
  }
  return {update,pause,dispose}
}
