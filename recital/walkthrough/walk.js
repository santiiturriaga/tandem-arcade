import * as T from 'three'
import {previewLift} from '../rideMotion.js'
import {rideTimes} from '../carRide.js'
import {createScene} from '../../scenes/recital.js'
import {frameBudget} from '../../lib/frameBudget.js'
import {stops,arrive,stroll,doorAt,openDoor} from './stops.js'
import './walk.css'

const el=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),dialog=document.querySelector('dialog')
const veil=el('veil'),fps=el('stats'),touch=matchMedia('(pointer:coarse)').matches
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const budget=frameBudget(),keys=new Set(),held=code=>Number(keys.has(code))
const pad=n=>String(n).padStart(2,'0')
let renderer,room,state,index=0,last=0,drag,frame,statsStart=0,frames=0,showStats=false

function resize(){
  const w=innerWidth,h=innerHeight
  // Use the same adaptive frame budget as the main first-person game.
  const scale=Math.min(devicePixelRatio,1280/w,Math.sqrt(1280*720/(w*h)))*budget.scale
  renderer.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),false)
  room.performance(budget.scale<.85)
}
function focus(){
  canvas.focus({preventScroll:true})
}
function clearInput(){
  keys.clear()
  drag=null
}
function light(){
  el('lights').textContent=state.dark?'Lights on':'Dim lights'
  el('lights').setAttribute('aria-pressed',String(state.dark))
  el('torch').setAttribute('aria-pressed',String(state.p[0].lamp))
}
function render(){
  const p=state.p[0]
  room.draw(state,{time:state.t,me:0,local:false,eye:[p.yaw,p.pitch]},null)
}
function switchTo(n){
  cancelAnimationFrame(frame)
  clearInput()
  index=(n+stops.length)%stops.length
  const stop=stops[index],walk=stop.view==='walk'
  state=arrive(stop)
  if(!renderer){
    renderer=new T.WebGLRenderer({canvas,antialias:devicePixelRatio<1.5,powerPreference:'high-performance'})
    room=createScene(T,renderer,state)
  }
  document.body.classList.toggle('walk',walk)
  document.body.dataset.stop=stop.id
  document.querySelector('h1').textContent=stop.name
  el('number').textContent=pad(index+1)+' / '+pad(stops.length)
  el('progress').style.setProperty('--fraction',(index+1)/stops.length)
  el('area').textContent=stop.area
  el('tip').textContent=touch&&index===0?'Drag to look around. Use the arrows to walk.':stop.tip
  el('pad').hidden=el('lights').hidden=el('torch').hidden=!walk
  el('storm').hidden=stop.view!=='lift'
  el('reset').textContent=walk?'Reset':'Replay'
  el('door').hidden=true
  light()
  focus()
  resize()
  render()
  veil.classList.add('ready')
  if(!reduced)canvas.animate([{opacity:.52},{opacity:1}],{duration:215,easing:'ease-out'})
  statsStart=last=performance.now()
  frames=0
  frame=requestAnimationFrame(loop)
}
function turn(dx,dy){
  const p=state.p[0]
  p.yaw+=dx
  p.pitch=Math.max(-1.31,Math.min(1.31,p.pitch+dy))
}
function loop(now){
  if(dialog.open||document.hidden)return
  const elapsed=(now-last)/1000,dt=Math.min(.055,Math.max(0,elapsed))
  last=now
  if(budget.sample(elapsed))resize()
  state.t+=dt
  if(state.view==='intro'){
    state.clock=Math.min(27.8,state.clock+dt)
    if(state.clock>=27.8){
      el('tip').textContent='End of the arrival. Replay it or return to the lobby.'
      render()
      if(showStats)fps.textContent='Paused'
      return
    }
  }else{
    if(state.view==='lift'){
      const wasDark=state.dark
      previewLift(state,dt)
      if(!wasDark&&state.dark)el('tip').textContent='End of the ride. Replay it or move on to the next scene.'
    }
    turn(dt*1.55*(held('KeyE')+held('ArrowRight')-held('KeyQ')-held('ArrowLeft')),dt*(held('ArrowUp')-held('ArrowDown')))
    stroll(state,held('KeyD')-held('KeyA'),held('KeyS')-held('KeyW'),dt)
    const door=!!doorAt(state)
    if(el('door').hidden===door)el('door').hidden=!door
  }
  render()
  if(showStats){
    frames++
    if(now-statsStart>=750){
      fps.textContent=Math.round(frames*1000/(now-statsStart))+' FPS'
      statsStart=now
      frames=0
    }
  }
  frame=requestAnimationFrame(loop)
}
function resume(){
  cancelAnimationFrame(frame)
  if(!state||dialog.open||document.hidden)return
  last=statsStart=performance.now()
  frames=0
  focus()
  frame=requestAnimationFrame(loop)
}
function fail(error){
  console.error(error)
  cancelAnimationFrame(frame)
  veil.classList.remove('ready')
  veil.querySelector('strong').textContent='Couldn’t open the 3D tour'
  veil.querySelector('p').textContent='Enable WebGL 2 and hardware acceleration, then reload this page.'
}
function change(n){
  try{switchTo(n)}catch(error){fail(error)}
}
el('next').onclick=()=>change(index+1)
el('previous').onclick=()=>change(index-1)
el('reset').onclick=()=>change(index)
el('storm').onclick=()=>{
  state.clock=rideTimes.distant-.8
  previewLift(state,0)
  state.p[0].yaw=state.p[0].pitch=0
  el('tip').textContent=stops[index].tip
  clearInput()
  focus()
}
el('lights').onclick=()=>{state.power=1-state.power;state.dark=!state.power;light();focus()}
el('torch').onclick=()=>{state.p[0].lamp=!state.p[0].lamp;light();focus()}
el('door').onclick=()=>{openDoor(state);focus()}
fps.onclick=()=>{
  showStats=!showStats
  fps.setAttribute('aria-pressed',String(showStats))
  statsStart=performance.now()
  frames=0
  fps.textContent=showStats?'… FPS':'FPS'
  focus()
}
el('info').onclick=()=>{clearInput();cancelAnimationFrame(frame);dialog.showModal()}
el('close').onclick=()=>dialog.close()
dialog.onclose=resume
el('save').href=new URL('index.html',location.href).href
el('save').hidden=location.protocol==='file:'||import.meta.env.DEV
canvas.onwebglcontextlost=()=>fail(new Error('Lost WebGL context'))
window.onresize=()=>{if(room){resize();render()}}
window.onblur=clearInput
document.onvisibilitychange=()=>{clearInput();resume()}
window.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!state||dialog.open)return
  const code=e.code
  if(code==='Enter'&&e.target.tagName==='BUTTON')return
  const command={Space:'next',KeyN:'next',KeyP:'previous',KeyR:'reset',KeyT:'storm',KeyF:'torch',KeyL:'lights',KeyG:'stats',Slash:'info',Enter:'door'}[code]
  if(command){
    e.preventDefault()
    if(!e.repeat&&!el(command).hidden)el(command).click()
  }else if(code==='KeyH'||code==='Escape'){
    if(!e.repeat)document.body.classList.toggle('clean',code==='KeyH'&&!document.body.classList.contains('clean'))
    focus()
  }else if(/^(Key[WASDQE]|Arrow(Up|Down|Left|Right))$/.test(code)){
    e.preventDefault()
    keys.add(code)
  }
}
window.onkeyup=e=>keys.delete(e.code)
canvas.onpointerdown=e=>{
  if(drag||state.view==='intro')return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const gain=e.pointerType==='touch'?.006:.004
  turn((e.clientX-drag.x)*gain,(drag.y-e.clientY)*gain)
  drag.x=e.clientX;drag.y=e.clientY
}
canvas.onlostpointercapture=()=>{drag=null}
for(const b of document.querySelectorAll('[data-code]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.code)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.code)
}
el('door').textContent=touch?'Open doors':'Enter  ·  Open doors'
const first=Math.max(0,stops.findIndex(q=>q.id===location.hash.slice(1)))
requestAnimationFrame(()=>requestAnimationFrame(()=>change(first)))
