import {clamp} from '../lib/kit.js'

// The cab's D?A?F?E figure comes back with the final E flattened.
// Each row is eight beats. Empty measures let distant footsteps through.
const nocturne=[
  [38,53,57, [62,69,65,63]],
  [34,50,57, [62,60]],
  [31,50,58, [58,65,62]],
  null,
  [39,55,58, [67,65,62,60]],
  [33,52,55, [61,64]],
  [38,53,57, [62]],
  null
]
const chase=[
  [38,53,57],[38,51,58],[34,50,57],[33,52,55],
  [31,50,58],[39,55,58],[33,49,55],[33,52,58]
]
const hz=n=>440*2**((n-69)/12)

export function createScore({gain,filter,tone,breath,piano,resin,bass}){
  let movement=0,beat=0,at=0,bus,strings,throat,lips,marks=0
  function reset(){
    movement=0
    bus=strings=throat=lips=null
  }
  function bow(t,key,len,level){
    const f=hz(key)
    for(const dir of [-1,1]){
      const k=f*(1+.0027*dir)
      tone(strings,t+.047*(dir+1),k*.997,k,len,level,dir*.54,len*.21,resin,len*.7)
    }
  }
  function sing(t,key,len,level){
    // Move the vowel from oo to ah as the two sections drift into tune.
    const f=hz(key)
    throat.frequency.setValueAtTime(385,t)
    throat.frequency.linearRampToValueAtTime(727,t+len*.61)
    lips.frequency.setValueAtTime(925,t)
    lips.frequency.linearRampToValueAtTime(1210,t+len*.78)
    for(const dir of [-1,1]){
      const k=f*(1+.003*dir)
      tone(throat,t,k*.98,k,len,level,dir*.7,len*.31,resin,len*.69)
      tone(lips,t+.04,k*.98,k,len,level*.52,dir*.7,len*.36,resin,len*.73)
    }
    breath(bus,t,820,1470,len,.014,.22,len*.41,2,len*.71)
  }
  function tick(t,b,phase){
    const row=Math.floor(beat/8)%8,i=beat%8
    const fight=movement===20,maze=movement===19
    const chord=(fight?chase:nocturne)[row]
    if(!chord)return
    const [low,mid,high,theme]=chord
    if(!i){
      bow(t,low,b*(fight?8.7:9.1),fight?.042:.029)
      bow(t+.24*b,mid,b*7.8,fight?.022:.016)
      if(maze||fight)sing(t,high,b*7.6,fight?.052:.041)
      if(!fight)piano(bus,t+.11,low+12,b*5,.068,-.34)
    }
    if(!fight){
      const key=theme[[1,3,5,6].indexOf(i)]
      if(key)piano(bus,t,key,b*3.2,maze?.047:.064,.29)
      if(maze&&i===4)bow(t,high+1,b*4,.012)
      return
    }
    // A 3+3+2 accent pattern, filled in as the marks ignite.
    const accent=i===0||i===3||i===6
    if(accent||phase>=2||phase===1&&i===7){
      const pitch=hz(low+(!accent?12:i===3?7:0))
      tone(strings,t,pitch*1.018,pitch,b*1.36,accent?.065:.034,i%2?.23:-.23,.025,bass,b*.44)
      if(accent){
        tone(bus,t,104,43,.39,.079)
        breath(bus,t,330,76,.38,.132,0,.009)
      }
    }
    if(i===2||i===6)bow(t,high+(i===2?1:0),b*2.2,.018)
    if(phase>=1&&i===4)sing(t,mid+12,b*3.78,.033)
    if(phase===3&&i%2===0)piano(bus,t,[62,69,65,64][i/2],b*2,.055,.32)
  }
  function update(s,zone,t,local){
    const mode=zone==='archive'&&s.stage===18?18:
      zone==='crypt'&&(s.stage===19||s.stage===20)?s.stage:0
    const v=s.crypt
    const phase=mode===20?v.seals.filter(n=>n>=1).length:0
    if(mode!==movement){
      if(bus)bus.gain.setTargetAtTime(0,t,.14)
      reset()
      if(!mode)return
      movement=mode
      marks=phase
      beat=0
      at=t+(mode===20?.59:.16)
      bus=gain(local,1)
      strings=filter(bus,'lowpass',mode===20?1440:880)
      throat=filter(bus,'bandpass',385,2.1)
      lips=filter(bus,'bandpass',925,3.2)
    }
    if(!mode)return
    if(mode===20){
      bus.gain.setTargetAtTime(1-clamp(v.closed||0,0,1),t,.1)
      if(v.closed>=1)return
      if(phase>marks){
        const key=[0,62,65,69][phase]
        piano(bus,t,key,2.26,.14,-.15)
        bow(t,key-12,1.92,.034)
      }
      marks=phase
    }
    if(t+.11<at)return
    const b=mode===18?.91:mode===19?.73:.355-.025*phase
    at=Math.max(at,t)
    tick(at,b,phase)
    at+=b
    beat++
  }
  return {update,reset}
}
