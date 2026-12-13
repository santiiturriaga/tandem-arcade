// Each line is a phrase of chord roots and voicings, in semitones above MIDI C2.
// The melody cells address voices of that bar's chord, with 4 returning to the octave.
const scores={
  kalah:{tempo:98,steps:6,lead:'ney',bass:2,
    chords:[[2,3,7,14],[7,3,7,10],[10,4,7,9],[9,4,7,10],[5,4,7,9],[0,4,7,12]],
    form:'00452130 02455130 01241030',
    cells:['2--1-0','-012--','4-32--','1--2-1','2-410-','0-----']},
  reversi:{tempo:88,steps:6,lead:'keys',bass:2,
    chords:[[2,4,7,14],[7,4,7,11],[4,3,7,10],[9,5,7,10],[11,3,7,10],[9,4,7,9]],
    form:'00112030 44112350 01241300',
    cells:['2--31-','4-21--','-12--3','2--10-','3-2-1-','0-----']},
  chess:{tempo:76,steps:8,lead:'ney',bass:2,
    chords:[[2,4,7,10],[3,4,7,11],[7,3,7,10],[0,3,7,10],[10,4,7,9]],
    form:'00102010 24312010 03012410',
    cells:['0-12--10','21--0---','4-32-1-2','-12-1-0-','2--410--','0-------']},
  fleet:{tempo:61,steps:8,lead:'horn',bass:0,
    chords:[[0,3,7,14],[8,4,7,11],[5,3,7,12],[7,5,7,10],[3,4,7,9]],
    form:'00112233 04120330 21413300',
    cells:['2-------','---1--0-','0---2---','3----2--','1-2-----','--------']},
  words:{tempo:118,steps:6,lead:'reed',bass:5,
    chords:[[5,4,7,9],[2,3,7,10],[7,3,7,10],[0,4,7,10],[9,3,7,10],[10,4,7,11],[2,4,7,10]],
    form:'01234023 55062300 41012300',
    cells:['1-2-34','3--21-','0-12-1','2---01','432-1-','0-----']},
  four:{tempo:112,steps:8,lead:'wire',bass:4,
    chords:[[4,3,7,10],[0,4,7,11],[2,4,7,9],[9,3,7,10],[7,4,7,9]],
    form:'00120312 34120012 10123000',
    cells:['0--2--1-','-2-410--','0-02-12-','4--32-1-','2---0-1-','0-------']},
  cards:{tempo:82,steps:8,lead:'keys',bass:3,
    chords:[[3,4,7,11],[0,3,7,10],[5,3,7,10],[10,4,7,10],[7,3,7,10],[8,4,7,11],[0,4,7,10]],
    form:'01234123 55462300 41235023',
    cells:['-12--3-2','1---0---','--2-34--','3--21--0','-4-32-1-','0-------']},
  draughts:{tempo:78,steps:8,lead:'horn',bass:7,
    chords:[[7,4,7,12],[0,4,7,9],[2,4,7,12],[4,3,7,10],[9,3,7,10]],
    form:'00123020 13104200 32014200',
    cells:['0--12---','4---2-1-','2--01-2-','1---0---','0-2-4---','0-------']}
}
const spectra={
  ney:[1,.15,.21,.04,.06],oud:[1,.57,.24,.32,.08,.1,.04,.07],horn:[1,.48,.29,.14,.08,.035],
  strings:[1,.32,.24,.17,.1,.08,.06,.045,.03],reed:[1,.5,.16,.24,.08,.05,.03],
  wire:[1,.28,.45,.08,.14,.05],keys:[1,.24,.06,.02],bass:[1,.29,.16,.06]
}
export function tableMusic(id){
  const score=scores[id]
  return (ctx,master)=>{
    const {steps,tempo,lead,chords}=score,form=score.form.replaceAll(' ','')
    const tick=30/tempo,bar=tick*steps
    const bus=ctx.createGain(),echo=ctx.createDelay(),wet=ctx.createGain(),tone=ctx.createBiquadFilter()
    bus.gain.value=.65
    bus.connect(master)
    echo.delayTime.value=tick*1.5
    tone.frequency.value=1600
    wet.gain.value=id==='chess'||id==='fleet'?.21:.1
    echo.connect(tone).connect(wet).connect(bus)
    wet.connect(echo)
    const waves={},sources=new Set(),lanes=[-.38,0,.38].map(pan=>{
      const node=ctx.createStereoPanner()
      node.pan.value=pan
      node.connect(bus);node.connect(echo)
      return node
    })
    const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    function envelope(src,node,t,len,level,attack,pluck,lane){
      const amp=ctx.createGain(),g=amp.gain
      g.setValueAtTime(0,t)
      g.linearRampToValueAtTime(level,t+attack)
      if(pluck)g.exponentialRampToValueAtTime(.00001,t+len)
      else{
        g.linearRampToValueAtTime(level*.76,t+len*.72)
        g.linearRampToValueAtTime(0,t+len)
      }
      node.connect(amp).connect(lanes[lane])
      sources.add(src)
      src.onended=()=>sources.delete(src)
      src.start(t);src.stop(t+len+.004)
    }
    function note(kind,midi,t,len,level,lane=1,cents=0){
      const src=ctx.createOscillator(),h=spectra[kind],hz=440*2**((midi-69)/12)
      waves[kind]??=ctx.createPeriodicWave(new Float32Array(h.length+1),new Float32Array([0,...h]))
      src.setPeriodicWave(waves[kind])
      src.frequency.value=hz
      const pluck=['oud','keys','wire','bass'].includes(kind)
      src.detune.setValueAtTime(cents+(pluck?5:kind==='ney'?-24:-5),t)
      src.detune.linearRampToValueAtTime(cents,t+Math.min(.09,len*.2))
      if(kind==='ney'||kind==='reed'){
        for(let i=.22;i<len;i+=.105)src.detune.linearRampToValueAtTime(cents+Math.sin(i*30)*8,t+i)
      }
      envelope(src,src,t,len,level,pluck?.006:len*(kind==='strings'?.42:.15),pluck,lane)
    }
    function brush(t,hz,len,level){
      const src=ctx.createBufferSource(),f=ctx.createBiquadFilter()
      src.buffer=noise;src.loop=true
      f.type='bandpass';f.frequency.value=hz;f.Q.value=.75
      src.connect(f)
      envelope(src,f,t,len,level,len>.7?len*.55:.004,len<=.7,2)
    }
    function drum(t,low,level){
      const src=ctx.createOscillator()
      src.frequency.setValueAtTime(low?145:320,t)
      src.frequency.exponentialRampToValueAtTime(low?58:168,t+.085)
      envelope(src,src,t,low?.56:.25,level,.003,true,1)
      brush(t,low?780:2500,.13,level*.6)
    }
    let next=ctx.currentTime+.045,index=0,paused=false,closed=false,ended=false
    let moves=0,points=0,energy=0,accent=false,cell,chord
    function schedule(t){
      const k=index%steps,b=Math.floor(index/steps),section=Math.floor(b/8)%3
      if(!k){
        chord=chords[form[b%form.length]]
        const phrase=b%8===7?5:(b%4+section+Math.floor(b/24))%5
        cell=score.cells[phrase]
      }
      const [root,third,fifth,top]=chord,base=36+root
      const voice=n=>base+[0,third,fifth,top,12][n]
      const heat=Math.min(1,energy+Math.min(.38,moves*.012))
      const hit=accent
      accent=false;energy*=.89
      const swell=(kind,vol)=>{
        for(let j=0;j<3;j++){
          const pitch=voice(j)+(j===0?0:12)
          note(kind,pitch,t,bar*1.12,vol,j)
          note(kind,pitch,t+.024,bar*1.08,vol*.48,2-j,6)
        }
      }
      const pluck=(kind,n,level)=>note(kind,voice(n)+12,t,1.5,level,k%3)
      const bass=(offset=0)=>note('bass',base+offset,t,Math.min(2.9,bar),.059)
      if(id==='kalah'){
        // Six-beat lilt, an offbeat oud answer and a slow wash of surf.
        if(!k){
          bass()
          drum(t,true,.04)
          if(!(b%2))brush(t,490+heat*320,bar*1.94,.036)
        }
        if(k===1||k===3||k===5){
          const n=(b%2?[1,2,0]:[2,1,3])[k>>1]
          pluck('oud',n,.04)
          note('oud',voice(n)+12,t+.017,1.18,.018,2,-6)
        }
        if(k===3||heat>.45&&k===5)drum(t,false,.024)
        if(k===2||k===4)brush(t,4200,.14,.018)
      }else if(id==='chess'){
        if(!k){swell('strings',.012);drum(t,true,.053)}
        if([0,3,6].includes(k)||heat>.48&&k===5){
          const n=[0,1,2,2,3,1,1,2][(k+b%2)%8]
          pluck('oud',n,.044);note('oud',voice(n)+12,t+.013,1.12,.021,2,-7)
        }
        if(k===4||k===7&&b%2)drum(t,false,.026)
        if(k===7&&b%4===3)note('ney',63,t,tick*.94,.024,0)
      }else if(id==='fleet'){
        if(!k){
          swell('strings',.023)
          note('horn',base-12,t,bar*1.08,.039)
          if(b%2===0)brush(t,460+heat*680,bar*1.7,.042)
        }
        if(k===0||k===5&&heat>.3)drum(t,true,.055)
        if((section||heat>.4)&&k%2===0)note('strings',base+7,t,tick*1.34,.022,0)
      }else if(id==='words'){
        if(!k)bass(b%2?7:0)
        if(k===2||k===4)for(let j=1;j<=3;j++)note('oud',voice(j)+12,t+j*.012,.88,.025,0)
        if(k===4||k===1&&heat>.35)brush(t,3600,.19,.025)
      }else if(id==='four'){
        if(!k||k===3||k===6){drum(t,true,.066);bass(k===3?7:0)}
        if(k===2||k===6)brush(t,1350,.29,.046)
        if(k%2||heat>.48)brush(t,5700,.12,.021)
        if(!k)swell('strings',.012)
        if(section===1||heat>.38)pluck('wire',[0,2,1,2,0,3,1,2][k],.017)
      }else if(id==='reversi'){
        if(!k){
          swell('strings',.015)
          brush(t,620+heat*470,bar*1.95,.033)
          if(b%2===0)bass()
        }
        if(k!==5||heat>.42){
          const n=(b%2?[0,2,3,4,2,1]:[0,1,2,3,2,1])[k]
          note('keys',voice(n),t,2.3,.028+heat*.008,k<3?0:2)
        }
        if(hit)note('keys',voice(2)+12,t+tick*.5,2.6,.03,2)
      }else if(id==='cards'){
        if(!k||k===4)bass(k?7:0)
        if(k===0||k===5)for(let j=1;j<=3;j++)note('keys',voice(j)+12,t+j*.014,2.6,.034,0)
        if(k===2||k===6)brush(t,2800,.42,.036)
        if(k%2&&section)brush(t,5400,.15,.014)
      }else{
        if(!k){swell('strings',.018);note('horn',base,t,bar,.026,0)}
        if(k===0||k===4)drum(t,true,.037)
        if(k===6&&b%2)for(let i=0;i<4;i++)brush(t+i*.075,1700,.19,.013+i*.004)
      }
      if(hit&&id!=='reversi'){note('strings',voice(2)+12,t,tick*3,.024,2);drum(t,true,.032)}
      const digit=cell[k]
      if(digit!=='-'&&(b%8!==6||heat>.35)){
        let span=1
        while(cell[k+span]==='-')span++
        const pitch=voice(+digit)+12
        const time=t+(id==='cards'&&k%2?tick*.23:0)
        const len=lead==='keys'||lead==='wire'?1.7:tick*span*.96
        note(lead,pitch,time,len,.035+heat*.009,1)
        if(lead==='reed')note(lead,pitch,time+.008,len,.012,2,9)
        if(lead==='ney')brush(time,1600,len,.011)
      }
      index++
    }
    function pump(){
      if(paused||closed||ended||ctx.state==='suspended')return
      if(next<ctx.currentTime)next=ctx.currentTime+.025
      while(next<ctx.currentTime+.18){schedule(next);next+=tick}
    }
    const timer=setInterval(pump,65)
    pump()
    return {
      update(s){
        if(closed||ended)return
        if(s.moves!==moves){
          const sum=s.points[0]+s.points[1]
          accent=sum>points
          energy=Math.min(1,energy+(accent?.85:.38))
          moves=s.moves;points=sum
        }
        if(s.result){
          ended=true;clearInterval(timer)
          const t=ctx.currentTime+.13
          for(const [i,n] of [0,7,12].entries())note('horn',48+score.bass+n,t+i*.14,2.4,.028,i)
          bus.gain.setTargetAtTime(0,t+1.45,.38)
        }
      },
      pause(on){
        if(closed||ended||paused===on)return
        paused=on
        bus.gain.setTargetAtTime(on?0:.65,ctx.currentTime,.035)
        if(!on){next=ctx.currentTime+.05;pump()}
      },
      dispose(){
        if(closed)return
        closed=true;clearInterval(timer)
        const t=ctx.currentTime
        bus.gain.cancelScheduledValues(t)
        bus.gain.setTargetAtTime(0,t,.018)
        for(const src of sources)src.stop(t+.12)
        setTimeout(()=>{wet.disconnect();echo.disconnect();bus.disconnect()},160)
      }
    }
  }
}
