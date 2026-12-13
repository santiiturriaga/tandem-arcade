import {clamp} from '../lib/kit.js'

// The cab's D A F E figure comes back with the final E flattened.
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

// A different omission on each pass through the hotel. The empty beats
// matter here. The players should be able to hear which shoe is dragging.
const fragments=[
  [[62,69,65],[57,53,52],[50,57],[65,64]],
  [[62,69],[53,51],[69,65],[50,51]],
  [[65,63],[57],[62],[53,51]]
]
export function createScore({gain,pan,filter,tone,breath,piano,resin,reed,bass,random}){
  let movement=0,beat=0,at=0,bus,strings,throat,lips,marks=0,parent
  let until=0,phrase=0,rest=0,pressure=0
  function reset(){
    movement=0
    bus=strings=throat=lips=parent=null
    until=phrase=rest=pressure=0
  }
  function hush(t,seconds){
    if(bus)bus.gain.setTargetAtTime(0,t,.036)
    until=Math.max(until,t+seconds)
    bus=null
    movement=0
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
  function strain(t,key,len){
    // A split unison creeps out to a minor second. The high bow noise
    // arrives late, just as the two pitches start beating against each other.
    const f=hz(key)
    tone(bus,t,f*.994,f*.979,len,.018,-.45,len*.65,resin,len*.86)
    tone(bus,t+.09,f*1.004,f*1.046,len,.014,.46,len*.72,reed,len*.83)
    breath(bus,t+.13,520,2210,len,.037,.26,len*.76,2.4,len*.87)
  }
  function passage(s,t,b,moving){
    const dark=movement==='outage',late=movement==='descent'
    const part=dark?0:late?2:1
    const i=beat%8,row=phrase%4,notes=fragments[part][row]
    const low=[38,34,31,33][row]
    if(!i){
      bow(t,low,b*6.2,.021)
      if(late)sing(t+.12,low+19,b*5.6,.028)
      else bow(t+.45*b,low+19,b*5,.009)
    }
    if(dark&&moving&&i<7){
      // One resonant stroke per long beat, distinct from the close double
      // heartbeat of a pursuit. The last beat is deliberately dropped.
      const f=hz(low)
      tone(bus,t,f*1.12,f*.96,.74,i%3?.033:.049,0,.033,bass,.16)
      breath(bus,t,169,68,.61,.075,0,.026,.9,.18)
    }
    const key=notes[[1,3,4].indexOf(i)]
    if(key){
      if(dark||late)piano(bus,t,key,2.8,.052,row%2?-.32:.28)
      else tone(strings,t,hz(key)*.985,hz(key),b*2.33,.022,-.37,.38,reed,b*1.47)
    }
    if(i===4&&t>=pressure&&(late||row===1||s.flicker>0)){
      strain(t,notes[0]-5,b*3.2)
      pressure=t+7
    }
    if(i===7){
      phrase++
      rest=t+b*(2+random()*5.5)
    }
  }
  function gale(t,len){
    const side=random()<.5?-.86:.86,wind=pan(bus,side)
    wind.pan.setValueAtTime(side,t)
    wind.pan.linearRampToValueAtTime(-side,t+len*.76)
    breath(wind,t,185,681,len,.148,0,len*.42,.86,len*.63)
    breath(wind,t+len*.21,1390,297,len*.89,.087,0,len*.26,1.6,len*.55)
    breath(wind,t+len*.39,3190,920,len*.54,.035,0,len*.14,2,len*.25)
  }
  function reprieve(t){
    // Drop the ostinato. Resolve the cab tune with a major third while
    // the breach is suspended. The last E hangs over an open fifth.
    bow(t,38,5.86,.023)
    bow(t+.29,57,5.37,.014)
    sing(t+.32,54,4.95,.029)
    for(const [i,key] of [62,69,66,64].entries())
      piano(bus,t+[.08,.94,1.69,3.03][i],key,3.17,.09,i%2?.28:-.26)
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
      if(fight&&row%2===0)gale(t,b*(10+random()*4))
    }
    if(!fight){
      const key=theme[[1,3,5,6].indexOf(i)]
      if(key)piano(bus,t,key,b*3.2,maze?.047:.064,.29)
      if(maze&&i===4)strain(t,high,b*3.8)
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
  function update(s,zone,t,local,quiet,moving){
    const v=s.crypt
    const combat=zone==='crypt'&&s.stage===20
    const mode=quiet||s.view!=='walk' ? 0 :
      combat ? (v.emp>0?'relief':20) :
      zone==='archive'&&s.stage===18 ? 18 :
      zone==='crypt'&&s.stage===19 ? 19 :
      s.stage===21||s.stage===18 ? 'descent' :
      !s.dark||s.dawn||s.stage===2 ? 0 : !s.power ? 'outage' :
      s.stage===9||s.stage===16||s.stage===17 ? 'descent' : 'search'
    const phase=combat?v.seals.filter(n=>n>=1).length:0
    const countdown=s.power&&s.kit&&s.stage<18&&s.stage!==9&&s.shock>0?s.shock:Infinity
    const danger=s.stage<18&&s.stage!==9?s.danger||0:0
    if(s.scare||s.aftershock||countdown<.89||danger>.8)hush(t,s.scare?1.58:.48)
    if(t<until)return true
    if(mode!==movement||local!==parent){
      if(bus)bus.gain.setTargetAtTime(0,t,.14)
      parent=local
      movement=mode
      bus=null
      if(!mode)return true
      marks=phase
      beat=0
      rest=0
      at=t+(mode===20?.59:.16)
      bus=gain(local,1)
      strings=filter(bus,'lowpass',mode===20?1440:880)
      throat=filter(bus,'bandpass',385,2.1)
      lips=filter(bus,'bandpass',925,3.2)
      if(mode==='relief')reprieve(t+.11)
    }
    if(!mode)return true
    if(combat){
      bus.gain.setTargetAtTime(1-clamp(v.closed||0,0,1),t,.1)
      if(v.closed>=1||mode==='relief')return true
      if(phase>marks){
        const key=[0,62,65,69][phase]
        piano(bus,t,key,2.26,.14,-.15)
        bow(t,key-12,1.92,.034)
      }
      marks=phase
    }
    const passageMode=typeof mode==='string'
    if(passageMode&&pressure<=t&&(countdown<4.7||danger>.36)){
      strain(t,danger>.36?57:62,Math.min(3.45,countdown-.5))
      pressure=t+7
    }
    if(t<rest)return true
    if(t+.11<at)return false
    const b=mode===18?.91:mode===19?.73:mode===20?.355-.025*phase:
      mode==='outage'?1.32+random()*.21:mode==='descent'?.98:1.18
    at=Math.max(at,t)
    if(passageMode)passage(s,at,b,moving)
    else tick(at,b,phase)
    at+=b
    beat++
    return false
  }
  return {update,reset,hush}
}
