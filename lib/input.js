import {lookControls} from './look.js'
// Six held controls and two latched action edges. Network records use one byte.
const wasd={KeyA:1,KeyD:2,KeyW:4,KeyS:8,Space:16,ShiftLeft:32,ShiftRight:32,Mouse0:16,Mouse2:32}
const arrows={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,Enter:16,Slash:32,NumpadEnter:16}
export function unpack(n=0){
  return {x:((n>>1)&1)-(n&1),y:((n>>3)&1)-((n>>2)&1),a:!!(n&16),b:!!(n&32),ap:!!(n&64),bp:!!(n&128)}
}
export function bindInputs(canvas,touch,isLocal,enabled,walking=null,hotel=false){
  const keys=new Set(),edges=[0,0],previous=[0,0],pointers=new Map()
  const ctl=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:ctl.signal})
  function change(code,down){
    if(!down){keys.delete(code);return}
    if(!enabled()||keys.has(code))return
    keys.add(code)
    const i=isLocal&&arrows[code]?1:0
    edges[i]|=((wasd[code]||arrows[code]||0)&48)<<2
    // Remember a short dial or notebook tap even between two slow frames.
    if(walking&&!walking(i))edges[i]|=(wasd[code]||arrows[code]||0)&15
  }
  const look=walking?lookControls(canvas,isLocal,enabled,walking,change,hotel):null
  on(window,'keydown',e=>{
    if(enabled()&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(wasd[e.code]||arrows[e.code])){
      e.preventDefault()
      if(!e.repeat)change(e.code,true)
    }
  })
  on(window,'keyup',e=>change(e.code,false))
  on(canvas,'contextmenu',e=>e.preventDefault())
  let anchor=null, steering=0
  on(canvas,'pointerdown',e=>{
    if(look||e.pointerType!=='mouse'||!enabled())return
    canvas.setPointerCapture(e.pointerId)
    anchor={x:e.clientX,y:e.clientY}
    change('Mouse'+e.button,true)
  })
  on(canvas,'pointermove',e=>{
    if(!anchor||!enabled())return
    const dx=e.clientX-anchor.x,dy=e.clientY-anchor.y
    const dead=Math.max(9,Math.max(Math.abs(dx),Math.abs(dy))*.42)
    steering=(dx>dead?2:dx< -dead?1:0)|(dy>dead?8:dy< -dead?4:0)
  })
  on(window,'pointerup',e=>{
    if(e.pointerType==='mouse'){
      anchor=null;steering=0
      change('Mouse0',false);change('Mouse2',false)
    }
  })
  const reset=()=>{look?.reset();anchor=null;steering=0;keys.clear();edges.fill(0);previous.fill(0);pointers.clear();touch.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
  on(canvas,'pointercancel',reset)
  function finger(e){
    if(!enabled())return
    const old=pointers.get(e.pointerId)
    const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')
    if(old===btn)return
    if(old){change(old.dataset.key,false);old.classList.remove('held');pointers.delete(e.pointerId)}
    if(btn){pointers.set(e.pointerId,btn);change(btn.dataset.key,true);btn.classList.add('held')}
  }
  on(touch,'pointerdown',e=>{e.preventDefault();touch.setPointerCapture(e.pointerId);finger(e)})
  on(touch,'pointermove',e=>{if(touch.hasPointerCapture(e.pointerId))finger(e)})
  on(touch,'lostpointercapture',e=>{
    const btn=pointers.get(e.pointerId)
    if(btn){change(btn.dataset.key,false);btn.classList.remove('held');pointers.delete(e.pointerId)}
  })
  on(window,'blur',reset)
  return {
    sample(){
      const pair=edges.slice()
      pair[0]|=steering
      for(const code of keys){
        if((code==='ArrowLeft'||code==='ArrowRight')&&walking?.(isLocal?1:0))continue
        pair[isLocal&&arrows[code]?1:0]|=wasd[code]||arrows[code]||0
      }
      for(let i=0;i<2;i++){
        // A released direction can be tapped again before the next frame.
        // Emit the missing release first and carry the press to the next tick.
        const repeat=previous[i]&edges[i]&15
        if(repeat)pair[i]&=48
        else edges[i]=0
        previous[i]=pair[i]
      }
      return pair
    },
    look,reset,dispose(){reset();look?.dispose();ctl.abort()}
  }
}
