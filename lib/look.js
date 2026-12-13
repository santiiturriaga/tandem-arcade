// Camera samples are absolute angles, independent of the display refresh rate.
// An optional third field carries the jump button alongside yaw and pitch.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const clamp=x=>Math.max(-1.28,Math.min(1.28,x))
export function validLook(value){
  return Array.isArray(value)&&(value.length===2||value.length===3&&(value[2]===true||['slot1','slot2','slot3','slot4','prev','next'].includes(value[2])))&&Number.isFinite(value[0])&&
    Math.abs(value[0])<=3.142&&Number.isFinite(value[1])&&Math.abs(value[1])<=1.28
}
export function lookControls(canvas,local,enabled,walking,act,hotel=false){
  const buttons=new Set(),controller=new AbortController()
  const listen=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal})
  const locked=()=>document.pointerLockElement===canvas
  const eyes=[[0,0],[0,0]]
  const jumpKeys=hotel?(local?['KeyF','Period']:['KeyF']):local?['KeyJ','KeyK']:['KeyJ'],pressed=[false,false]
  let drag=null
  const slots=[null,null]
  const move=(i,dx,dy)=>{
    const e=eyes[i]
    e[0]=wrap(e[0]+dx);e[1]=clamp(e[1]-dy)
  }
  const codes=['KeyQ','KeyE','KeyT','KeyG','PageUp','PageDown','ArrowLeft','ArrowRight','KeyL',...jumpKeys]
  if(hotel){
    let lastWheel=-Infinity
    canvas.addEventListener('wheel',e=>{
      if(!enabled()||e.ctrlKey||e.metaKey||!e.deltaY)return
      const i=local&&e.clientX>canvas.getBoundingClientRect().left+canvas.clientWidth/2?1:0
      if(!walking(i))return
      e.preventDefault()
      const now=performance.now()
      if(now-lastWheel<155)return
      lastWheel=now;slots[i]=e.deltaY>0?'next':'prev'
    },{passive:false,signal:controller.signal})
  }
  listen(window,'keydown',e=>{
    if(hotel&&enabled()&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^(Digit|Numpad)[1-4]$/.test(e.code)){
      const seat=local&&e.code.startsWith('Numpad')?1:0
      if(walking(seat)){slots[seat]='slot'+e.code.at(-1);e.preventDefault()}
      return
    }
    if(!enabled()||e.ctrlKey||e.metaKey||e.altKey||!codes.includes(e.code))return
    if(e.code==='KeyL'&&locked()&&!e.repeat){unlock();return}
    if(!walking(local&&(e.code.startsWith('Arrow')||e.code.startsWith('Page')||e.code===jumpKeys[1])?1:0))return
    e.preventDefault()
    const i=jumpKeys.indexOf(e.code)
    if(i>=0){
      if(e.repeat)return
      pressed[i]=true
    }
    buttons.add(e.code)
    if(e.code==='KeyL'&&!e.repeat&&walking())toggleLock()
  })
  listen(window,'keyup',e=>buttons.delete(e.code))
  function unlock(){
    if(locked())document.exitPointerLock?.()
  }
  function toggleLock(){
    if(locked())return unlock()
    try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{/* drag and keys work without capture */}
  }
  listen(canvas,'pointerdown',e=>{
    if(!enabled())return
    if(e.button===2){act('Mouse2',true);return}
    if(!walking()||locked()){act('Mouse0',true);return}
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0,touch:e.pointerType!=='mouse',i:Number(local&&e.pointerType!=='mouse'&&e.clientX>innerWidth/2)}
    canvas.setPointerCapture(e.pointerId)
  })
  listen(document,'mousemove',e=>{
    if(locked()&&walking()&&enabled())move(0,e.movementX*.00235,e.movementY*.00235)
  })
  listen(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||locked()||!walking(drag.i)||!enabled())return
    const x=e.clientX,y=e.clientY,dx=x-drag.x,dy=y-drag.y
    drag.x=x;drag.y=y;drag.d+=Math.abs(dx)+Math.abs(dy)
    const k=drag.touch?.006:.0045
    move(drag.i,dx*k,dy*k)
  })
  listen(window,'pointerup',e=>{
    if(enabled()&&walking()&&drag&&e.pointerId===drag.id&&drag.d<5&&!drag.touch)toggleLock()
    if(drag?.id===e.pointerId)drag=null
    act('Mouse0',false);act('Mouse2',false)
  })
  function reset(){buttons.clear();pressed.fill(false);slots.fill(null);drag=null;unlock()}
  listen(window,'blur',reset)
  const key=k=>Number(buttons.has(k))
  return {
    frame(dt){
      if(drag&&!walking(drag.i))drag=null
      const v=dt*2.22
      if(walking(0))move(0,(key('KeyE')-key('KeyQ'))*v,(key('KeyG')-key('KeyT'))*v*.7)
      if(walking(local?1:0))move(local?1:0,(key('ArrowRight')-key('ArrowLeft'))*v,(key('PageDown')-key('PageUp'))*v*.7)
    },
    sample(i,consume=true){
      const e=eyes[i]
      const sample=[Math.round(e[0]*10000)/10000,Math.round(e[1]*10000)/10000]
      // Preserve taps shorter than one physics tick, including on fast displays.
      if(slots[i])sample.push(slots[i])
      else if(pressed[i]||buttons.has(jumpKeys[i]))sample.push(true)
      if(consume){pressed[i]=false;slots[i]=null}
      return sample
    },
    locked,reset,dispose(){controller.abort();reset()}
  }
}
