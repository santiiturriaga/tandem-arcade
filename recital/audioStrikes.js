import {clamp,rng,TAU} from '../lib/kit.js'

// Make two takes once, outside the scare frame. Excite the vocal tract with
// irregular glottal closures and turbulent air. The mouth opens on the attack,
// then narrows as the cry breaks up. No bass oscillator in the voice.
function cry(ctx,take){
  const random=rng(71641+take),rate=Math.min(32000,ctx.sampleRate)
  const buffer=ctx.createBuffer(1,Math.round(.97*rate),rate),a=buffer.getChannelData(0)
  const bands=[[780,310,1],[1450,395,.89],[2780,540,.61],[3780,610,.27]].map(([f,w,amp])=>{
    const r=Math.exp(-Math.PI*w/rate)
    return {f,r,amp:amp*(1-r),p:0,q:0,c:0}
  })
  let pitch=0,phase=0,flutter=0,pressure=1,odd=1,peak=.001,air=0
  for(let i=0;i<a.length;i++){
    const t=i/rate
    if(i%32===0){
      const jaw=clamp(.26+t*14,0,1)-.64*clamp((t-.43)*2,0,1)
      pitch=(take?474:555)*(1-.39*Math.exp(-t*49)-.34*t*t+.04*Math.sin(38*t)+.019*Math.sin(77*t))
      for(const [j,b] of bands.entries()){
        const f=b.f+[315,-166,225,190][j]*jaw+53*Math.sin(22*t+j)
        b.c=2*b.r*Math.cos(TAU*f/rate)
      }
    }
    phase+=pitch*(1+flutter)/rate
    if(phase>=1){
      phase--
      odd=-odd
      flutter=(random()-.5)*(.085+.09*t)+odd*.037
      pressure=.69+.5*random()+odd*(take?.29:.17)
    }
    const open=phase<.6?Math.sin(TAU*phase/.6):0
    air+=.7*(random()*2-1-air)
    const x=pressure*(open+.52*air)+air*(.29+t*.56)
    let v=0
    for(const b of bands){
      const y=b.c*b.p-b.r*b.r*b.q+b.amp*x
      b.q=b.p
      b.p=y
      v+=y
    }
    const fracture=1-.76*Math.exp(-(((t-(take?.27:.42))/.027)**2))
    a[i]=Math.tanh(2.3*v)*Math.min(1,t*110)*(1-t/.97)**.83*fracture
    peak=Math.max(peak,Math.abs(a[i]))
  }
  for(let i=0;i<a.length;i++)a[i]/=peak
  return buffer
}

const contacts=[.145,.215,.11,.255,.165],echoes=[.70,.87,.57,.74,.99]
export function createStrikes({ctx,world,direct,play,gain,pan,filter,tone,breath,random}){
  const voices=[cry(ctx,0),cry(ctx,1)]
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  return function strike(t,kind,sign,elapsed){
    const soft=reduced?.matches,s=sign*(soft?.26:.78),k=.95+.1*random()
    const contact=contacts[kind]??contacts[0],echo=echoes[kind]??echoes[0]
    // Late snapshots may already be past the cut. Never replay the attack.
    if(elapsed>contact+.115)return
    const hit=t+Math.max(0,contact-elapsed),again=hit+echo-contact
    const near=soft?filter(gain(direct,.38),'lowpass',2300):direct
    const far=soft?gain(world,.42):world
    if(kind===0){
      // A dry, torn inhale right at the ear. A dissonant bow attack cuts it off.
      breath(near,hit,6900,930,.17,.46,s*.34,.001,.62,.022)
      breath(near,hit,740,1640,.51,.81,s,.012,1.5,.158)
      breath(near,hit+.014,1920,3290,.36,.46,s,.038,2.7,.174)
      breath(near,hit+.19,3800,1050,.24,.27,s,.009,1.3,.036)
      tone(far,hit,134,104,.32,.18,0,.002)
      for(const f of [692,739,1012,1076]){
        const at=hit+.011*random()
        tone(far,at,f*k,f*k*1.065,.34,.052,-s,.007,null,.135)
        breath(far,at,f*2,f*2.5,.32,.17,-s,.004,9,.14)
      }
      breath(near,again,790,400,.59,.38,-s,.021,1.8,.115)
      breath(near,again+.018,3100,1430,.41,.19,-s,.029,2,.102)
      return
    }
    if(kind===1){
      // The latch hits the jamb twice. Let the space between blows go quiet.
      for(const [at,v,pos] of [[hit,1,s*.32],[again,.84,-s*.66]]){
        breath(far,at,1680,240,.193,.59*v,pos,.001,.53,.013)
        breath(far,at+.009,310,135,.62,.99*v,pos,.002,.65,.064)
        for(const [f,amp] of [[74,.19],[133,.13],[217,.08],[363,.055]]){
          tone(far,at+.004,f*k,f*k*.977,.61,amp*v,pos,.002,null,.04)
        }
        for(const dt of [.037,.062,.126,.171,.186,.25]){
          const a=at+dt+random()*.008,l=v*(1-dt*3)
          breath(near,a,4100,1300,.061,.32*l,s,.001,1.1)
          tone(far,a,1684,1679,.109,.064*l,s,.001)
          tone(far,a,863,860,.086,.079*l,s,.001)
        }
      }
      return
    }
    if(kind===3){
      // A backwards swell collapses into a breaking pane. Shards bounce
      // farther apart in space, closer together in time on each rebound.
      const lead=hit-t
      if(lead>.02){
        breath(far,t,540,6100,lead+.022,.32,-s,lead,.93)
        breath(near,t,1910,2730,lead+.008,.23,s,lead,5)
      }
      breath(near,hit,6500,1400,.29,.44,0,.001,.56,.027)
      breath(far,hit,1150,340,.31,.43,-s,.001,.81,.05)
      tone(far,hit,174,158,.19,.14,0,.001)
      for(let i=0;i<18;i++){
        const pos=s*(random()*2-1),f=(1580+random()*5210)*k
        const drop=.015+i*i*.0026*random(),level=.059/(1+i*.079)
        for(const bounce of [0,1,2]){
          const at=hit+drop+[0,.17,.263][bounce]+random()*.019
          const v=level*.57**bounce
          tone(far,at,f,f*.996,.14+random()*.33,v,pos,.001)
          breath(far,at,f*1.14,f*.65,.079,v*3.8,pos,.001,1.35)
        }
      }
      breath(far,again,6900,3100,.51,.18,-s,.008,1.5,.05)
      return
    }
    if(kind===4){
      // Weight first, a burst of splintering, then metal scraping under load.
      tone(near,hit,95,43,.71,.255,0,.002)
      tone(far,hit,63,54,.92,.156,0,.007)
      breath(far,hit,580,95,.56,.79,0,.002,.58,.056)
      for(const dt of [0,.018,.049,.061,.081,.161,.204,.219,.4]){
        const at=hit+dt,pos=s*(random()-.5),f=370+random()*560
        breath(near,at,3500,470,.096,.4,pos,.001,.74,.007)
        tone(far,at,f,f*.82,.065,.093,pos,.001)
      }
      for(const [dt,len] of [[.065,.155],[.256,.073],[.36,.27]]){
        const at=hit+dt
        for(const f of [1830,1921,2827]){
          const end=f*(1.04+.21*random())
          breath(far,at,f,end,len+.106,.33,-s,.008,16,len)
          tone(far,at,f*k,end*k,len+.049,.029,-s,.006,null,len)
        }
      }
      breath(far,again,320,90,.68,.57,s,.002,.55,.05)
      tone(far,again,77,66,.51,.17,s,.003)
      return
    }
    // Frame impact, then small splinters fan out past the listener.
    breath(near,hit,3210,610,.23,.36,s*.21,.001,.67,.025)
    breath(far,hit,400,89,.62,.41,0,.003,.75,.057)
    tone(near,hit,91,61,.48,.137,0,.003)
    tone(near,hit+.002,212,194,.19,.071,0,.002)
    for(let i=0;i<10;i++){
      const at=hit+.009+i*i*.0043*random(),f=(1350+random()*4890)*k
      const pos=s*(random()*2-1),level=.035/(1+i*.24)
      tone(far,at,f,f*.982,.15+random()*.37,level,pos,.001)
      breath(far,at,5600,2700,.083,level*2.4,pos,.001,2)
    }
    function mouth(bus,at,take,rate,level,from,to){
      const src=ctx.createBufferSource(),move=pan(bus,from)
      src.buffer=voices[take]
      src.playbackRate.value=rate
      move.pan.setValueAtTime(from,at)
      move.pan.linearRampToValueAtTime(to,at+.36)
      play(src,gain(move,level),at)
    }
    mouth(near,hit,0,k*1.16,.166,s*.52,-s)
    mouth(far,hit+.041,1,k*.84,.085,-s,s*.63)
    breath(far,hit,2400,910,.81,.107,-s,.027,2.4,.29)
    mouth(far,again,0,1.24,.069,-s,-.15)
    breath(far,again+.073,1100,380,.57,.13,s,.046,3,.21)
  }
}
