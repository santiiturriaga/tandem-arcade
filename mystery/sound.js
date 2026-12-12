import {rng} from '../lib/kit.js'

// "After the Guests" — sixteen bars. Bass, inner voices and extensions in MIDI.
// The line under the opening question descends D–C#–C–B, then breaks away.
const changes=[
  [38,53,57,60,64], [37,53,57,61,64], [36,53,57,60,64], [35,53,57,59,62],
  [34,50,53,57,60], [33,48,52,55,60], [40,50,55,58,62], [33,49,55,58,64],
  [38,53,57,60,64], [31,53,57,58,62], [36,52,55,58,62], [41,52,55,57,60],
  [34,50,53,57,60], [31,50,52,55,58], [40,50,55,58,62], [33,49,55,58,64]
]
// Beat, pitch, length in beats. Leave the ends of phrases open for the room.
const theme=[
  [[.42,69,1.1],[1.68,64,.37],[2.14,65,1.9]], [[2.64,61,.4],[3.08,64,1.4]],
  [[.75,60,2]], [],
  [[.15,65,1.4],[1.65,60,.5],[2.21,62,1.8]], [[2.63,57,1.25]],
  [[.6,58,1.4],[2.25,62,1.15]], [[.12,61,2]],
  [[1.35,64,.6],[2.06,65,.56],[2.72,69,1.75]], [[.7,70,1.9],[2.72,69,.5],[3.32,65,.7]],
  [[.06,64,1.3],[1.65,62,.65],[2.55,58,1.5]], [],
  [[.36,62,1.15],[1.7,65,.37],[2.19,69,1.65]], [[1.29,67,1.7]],
  [[.18,65,1],[1.6,62,.46],[2.29,58,1.3]], [[.32,57,2.4]]
]

// A short, dark stereo room. Energy scales with sample rate. The early
// reflections precede a diffuse tail with progressively less high end.
function roomImpulse(ctx,random){
  const rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.ceil(.96*rate),rate)
  for(let side=0;side<2;side++){
    const a=ir.getChannelData(side)
    let sample=0,amp=3.6/Math.sqrt(rate)
    const decay=Math.exp(-7/rate)
    for(let i=Math.floor(.032*rate);i<a.length;i++){
      sample+=(2*random()-1-sample)*(.37-.32*i/a.length)
      a[i]=amp*sample
      amp*=decay
    }
    a[Math.floor(rate*(side?.027:.018))]+=.35
    a[Math.floor(rate*(side?.043:.056))]-=.23
  }
  return ir
}

export function createSoundtrack(context,output){
  const ctx=context,random=rng(4711),sources=new Set()
  function gain(parent,level){
    const node=ctx.createGain()
    node.gain.value=level
    node.connect(parent)
    return node
  }
  const master=gain(output,0),mix=gain(master,1),score=gain(mix,1)
  const room=ctx.createConvolver(),wet=gain(master,.46)
  room.normalize=false
  room.buffer=roomImpulse(ctx,random)
  mix.connect(room).connect(wet)
  const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*2.37),ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=random()*2-1
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]))
  const felt=wave([1,.37,.18,.09,.035,.022,.018])
  const hammer=wave([.16,.42,.17,.45,.13,.24,.06,.075,.034])
  const pluck=wave([.89,.78,.38,.18,.09,.14,.04,.024])
  const bow=wave([1,.52,.28,.31,.19,.08,.09,.04,.013,.03])
  const reed=wave([1,.11,.46,.085,.21,.075,.045,.033])
  let paused=false,disposed=false,bar=0,next=0,view='',page=-1,press=false,accentAt=0
  let chord=changes[0]

  function release(){
    if(!disposed||sources.size)return
    score.disconnect()
    mix.disconnect()
    room.disconnect()
    wet.disconnect()
    master.disconnect()
  }
  function play(src,parent,t,length,offset=0){
    sources.add(src)
    src.onended=()=>{
      sources.delete(src)
      src.disconnect()
      release()
    }
    src.connect(parent)
    src.start(t,offset)
    src.stop(t+length+.01)
  }
  function envelope(bus,t,duration,attack,level,pan,sustain=0){
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=pan
    stereo.connect(bus)
    const node=gain(stereo,0),v=node.gain
    v.setValueAtTime(0,t)
    v.linearRampToValueAtTime(level,t+attack)
    if(sustain)v.linearRampToValueAtTime(level*.78,t+sustain)
    else v.exponentialRampToValueAtTime(level*.12,t+duration*.57)
    v.exponentialRampToValueAtTime(.00001,t+duration)
    v.linearRampToValueAtTime(0,t+duration+.008)
    return node
  }
  function brush(bus,t,hz,end,duration,attack,level,pan,q=.8){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
    src.buffer=noise
    src.loop=true
    filter.type='bandpass'
    filter.Q.value=q
    filter.frequency.setValueAtTime(hz,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+duration)
    filter.connect(envelope(bus,t,duration,attack,level,pan,duration*.58))
    play(src,filter,t,duration,random()*noise.duration)
  }
  function note(bus,voice,t,pitch,duration,level,pan){
    const hz=440*2**((pitch-69)/12),long=voice===bow||voice===reed
    const attack=voice===bow?duration*.25:voice===reed?.13:.011
    const body=envelope(bus,t,duration,attack,level,pan,long?duration*.75:0)
    // Split string courses drift by a few cents. The reed scoops into the
    // note and relaxes in pitch as the air runs out.
    const count=voice===pluck||voice===reed?1:2
    for(let i=0;i<count;i++){
      const src=ctx.createOscillator()
      src.setPeriodicWave(voice)
      src.frequency.value=hz
      const drift=(i?1:-1)*(voice===bow?5:2)
      src.detune.setValueAtTime(voice===reed?-29:long?drift:drift+9,t)
      src.detune.linearRampToValueAtTime(drift,t+attack)
      if(voice===reed){
        for(let j=1;j*.105+attack<duration*.81;j++){
          src.detune.linearRampToValueAtTime(j%2?4:-5,t+attack+j*.105)
        }
      }
      src.detune.linearRampToValueAtTime(voice===reed?-12:drift*1.5,t+duration)
      play(src,body,t,duration)
    }
    if(voice===felt){
      // A short bridge resonance fades before the two strings stop beating.
      const src=ctx.createOscillator()
      src.setPeriodicWave(hammer)
      src.frequency.value=hz*1.006
      play(src,envelope(bus,t,.31,.003,level*.56,pan),t,.31)
    }
    if(!long)brush(bus,t,voice===pluck?570:1550,240,.068,.004,level*.62,pan)
  }

  // Crossfade successive beds. The listener's location changes the balance
  // of nearby texture against the far side of the hall.
  function ambience(s,me,t,len){
    const pos=s.p?.[me],pan=(random()-.5)*1.18
    const near=1+pan*(pos?.x||0)/30
    const at=t+len*(.12+.6*random())
    const air=(hz,end,vol)=>brush(mix,t,hz,end,len*1.55,len*.49,vol*near,pan)
    const rustle=(dt,hz,end,dur,vol,q)=>brush(mix,at+dt,hz,end,dur,dur*.22,vol,-pan,q)
    switch(s.venue){
      case 0: // Rain against the tall windows, occasional patter on the sill.
        air(1600,970,.019)
        for(let i=0;i<6;i++)rustle(random()*.85,2900+random()*1900,680,.055,.015,2)
        break
      case 1: // Ventilation high above a stone gallery. A distant double scuff.
        air(290,175,.046)
        if(random()<.36){rustle(0,325,110,.21,.087);rustle(.5,520,153,.26,.062)}
        break
      case 2: // A curtain shifting, settling timber under the stage.
        air(225,340,.038)
        rustle(0,980,490,1.6,.025)
        if(random()<.43)rustle(.7,335,225,.39,.105,6)
        break
      case 3: // Water folding against tile, small pockets of escaping air.
        air(540,950,.031)
        rustle(0,550,1950,.89,.024)
        for(let i=0;i<5;i++)rustle(random()*.64,330+640*random(),1650,.13,.049,6)
        break
      case 4: // Distant stands behind the glass of the private box.
        air(440,290,.049)
        rustle(0,530,920,2.7,.042,1.7)
        rustle(.32,1150,650,1.9,.018,1.4)
        break
      case 6: // Low wash against the hull and rolling water.
        air(175,85,.064)
        rustle(.2,410,810,2.92,.061)
        rustle(1.62,790,246,2.03,.044)
        break
      case 5: // Wind in the dome slot and the slow turning of the drive.
        air(185,95,.073)
        rustle(0,420,270+random()*400,2.3,.071,5)
        if(random()<.38)rustle(1.5,820,330,.11,.066)
    }
  }

  function measure(s,me,t){
    const n=bar%16,second=bar%32>=16
    const beat=60/[68,63,71,66,74,61,64][s.venue]*(.99+.02*random())
    const len=beat*4
    chord=changes[n]
    ambience(s,me,t,len)
    if(s.view!=='solved'){
      const [bass,lo,mid,hi,top]=chord
      note(score,pluck,t,bass,len*.95,.065,-.06)
      note(score,bow,t+.035,lo,len*1.48,.011,-.37)
      note(score,bow,t+.16,hi,len*1.32,.009,.32)
      if(n%4!==3)note(score,felt,t+.085,mid,3.1,.015,-.21)
      const focus=['puzzle','witness','evidence','proof','wrong'].includes(s.view)
      if(!focus){
        const solo=(n>=8)!==second?reed:felt
        for(const [start,key,hold] of theme[n]){
          const at=t+start*beat+random()*.032
          if(solo===reed)note(score,reed,at,key,hold*beat+.23,.031,.19)
          else note(score,felt,at,key,hold*beat+1.42,.020,.13)
        }
        if(second||s.found?.filter(Boolean).length>=2){
          if(n%2)note(score,felt,t+beat*1.63,top,2.7,.015,-.26)
          else note(score,pluck,t+beat*2.68,bass+12,1.3,.041,.03)
        }
      }
    }
    bar++
    next=t+len
  }

  function change(s,t){
    const [bass,lo,mid,hi,top]=chord
    const levels={intro:1,brief:.73,walk:.84,puzzle:.39,witness:.46,evidence:.55,book:.52,proof:.4,wrong:.25,solved:0}
    score.gain.setTargetAtTime(levels[s.view]??.68,t,.18)
    if(s.view==='book'&&view!=='book')brush(mix,t,1720,630,.34,.044,.047,-.14)
    if(t<accentAt&&s.view!=='solved')return
    accentAt=t+.29
    if(s.view==='witness'&&s.press){
      note(mix,pluck,t+.09,bass+12,1.6,.05,-.12)
      note(mix,bow,t+.16,top,1.92,.016,.27)
    }else if(s.view==='witness'){
      const guest=s.cast?.[s.index]??0
      note(mix,reed,t+.08,[mid,hi,top,lo][guest%4],1.15,.034,.16)
      note(mix,felt,t+.59,guest<4?lo:mid,2.2,.021,-.24)
    }else if(s.view==='evidence'){
      note(mix,felt,t+.15,lo,2.6,.024,-.28)
      note(mix,felt,t+.36,hi,2.7,.023,.05)
      note(mix,bow,t+.37,top,2.2,.019,.27)
    }else if(s.view==='proof'||(s.view==='book'&&s.page===2)){
      note(mix,bow,t,bass+12,3.4,.026,-.12)
    }else if(s.view==='wrong'){
      note(mix,pluck,t+.08,bass,2.8,.081,0)
      note(mix,bow,t+.12,bass+18,1.6,.019,-.14)
    }else if(s.view==='solved'){
      note(mix,pluck,t+.26,36,4,.082,0)
      for(const [i,key] of [52,55,62,69].entries())note(mix,felt,t+.4+i*.15,key,4,.022,i*.15-.22)
    }
  }

  function update(s,me){
    if(disposed||paused)return
    const now=ctx.currentTime
    if(!view)master.gain.setTargetAtTime(1,now,.065)
    if(now+.11>=next)measure(s,me,Math.max(now+.015,next))
    if(s.view!==view||(s.view==='book'&&s.page!==page)||(s.view==='witness'&&s.press&&!press)){
      change(s,now+.012)
      view=s.view
      page=s.page
    }
    press=s.press
  }
  function pause(on){
    if(disposed||paused===on)return
    paused=on
    const t=ctx.currentTime
    master.gain.setTargetAtTime(on?0:1,t,.012)
    if(on){
      for(const src of sources)src.stop(t+.09)
      next=0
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
