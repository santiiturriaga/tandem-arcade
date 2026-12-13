import {previewLift} from './rideMotion.js'

// These are camera locations only. This entry never starts a night, a
// multiplayer session, the sound engine, story updates or progress tracking.
const stops=[
  ['lobby','Grand Lobby','Ground floor',-.12,8.85,.013,.091],
  ['avenue','Lexington Avenue','At the curb',0,0,0,0,'intro'],
  ['reception','Reception','Ground floor',-.25,4.65,.04,-.125],
  ['dining','Dining Room','West wing',-9.1,5,-1.57,.04],
  ['property','Lost Property','East wing',7.7,4.9,1.56,-.025],
  ['piano','Palm Ballroom','Ground floor',-1.9,-3.4,.43,.035],
  ['lift','Passenger Lift','Inside the car',0,0,0,0,'lift'],
  ['stairs','Grand Stair','Fifth floor',0,157.2,0,.048],
  ['baths','The Baths','Third floor',.22,449.33,-.095,.043]
].map(([id,name,area,x,z,yaw,pitch,view='walk'])=>({id,name,area,x,z,yaw,pitch,view,src:'./tour/'+id+'.webp'+(id==='lift'?'?v=storm':'')}))
const $=s=>document.querySelector(s),canvas=$('canvas'),folio=$('#folio'),live=$('#live')
const enter=$('#enter'),lamp=$('#torch'),lights=$('#lights'),use=$('#use'),hint=$('#hint')
const touch=matchMedia('(pointer:coarse)').matches
const keys=new Set(),press=code=>Number(keys.has(code)),pad=n=>String(n).padStart(2,'0')
const list=stops.map((stop,i)=>{
  const b=document.createElement('button'),image=new Image()
  image.src=stop.src
  image.alt=stop.name
  b.title=stop.name
  b.append(image)
  b.onclick=()=>select(i)
  $('nav').append(b)
  return b
})
let index=0,room,renderer,api,state,person,frame,last,drag,entry
function select(n,link=true){
  if(!live.hidden)leave()
  index=(n+stops.length)%stops.length
  const q=stops[index]
  if(link)history.replaceState(null,'','#'+q.id)
  $('#photo').src=$('#original').href=q.src
  $('#photo').alt=q.name+' in The Hotel'
  $('h1').textContent=q.name
  $('#floor').textContent=q.area
  $('#count').textContent=pad(index+1)+' / '+pad(stops.length)
  $('#notice').textContent=''
  enter.textContent=q.view==='intro'?'Watch arrival':q.view==='lift'?'Ride the lift':'Walk here'
  list.forEach((button,j)=>j===index?button.setAttribute('aria-current','true'):button.removeAttribute('aria-current'))
  list[index].scrollIntoView({block:'nearest',inline:'center'})
}
function route(){select(Math.max(0,stops.findIndex(q=>q.id===location.hash.slice(1))),false)}
window.addEventListener('hashchange',route)
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
route()

function light(){
  state.dark=!state.power
  lights.textContent=state.dark?'Lights on':'Dim lights'
  lights.setAttribute('aria-pressed',String(state.dark))
  lamp.setAttribute('aria-pressed',String(person.lamp))
}
function reset(){
  const {x,z,yaw,pitch,view}=entry
  state=api.create(1938,true)
  Object.assign(state,{tour:true,view,stage:0,entered:true,checked:true,t:10.5,clock:0,check:[]})
  state.signs.fill(0)
  person=state.p[0]
  Object.assign(person,{x,z,yaw,pitch,arrival:0})
  if(view==='walk'&&!api.walkable(x,z,state))throw Error('Unreachable camera')
  keys.clear()
  drag=null
  use.hidden=true
  lamp.hidden=lights.hidden=$('#pad').hidden=view!=='walk'
  $('#reset').textContent=view==='walk'?'Reset view':'Replay'
  hint.textContent=view==='intro'?'Arrival film  ·  Back to photos at any time':view==='lift'?'Watch the skyline  ·  Drag to look around  ·  R to replay':touch?'Drag to look around  ·  Use the arrows to walk':'WASD to walk   ·   Drag or use arrows to look   ·   F for flashlight   ·   Esc for photos'
  hint.style.opacity=1
  light()
  canvas.focus({preventScroll:true})
}
function size(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.6,Math.sqrt(1920*1080/(w*h)))
  renderer.setSize(Math.max(1,Math.round(w*d)),Math.max(1,Math.round(h*d)),false)
}
function draw(){
  room.draw(state,{time:state.t,me:0,local:false,eye:[person.yaw,person.pitch]},null)
}
function turn(x,y){
  person.yaw+=x
  person.pitch=Math.max(-1.32,Math.min(1.32,person.pitch+y))
}
function run(now){
  if(live.hidden)return
  if(state.view==='intro'&&state.clock>=27.9)return
  const dt=Math.min(.06,Math.max(0,(now-last)/1000))
  last=now
  state.t+=dt
  if(state.t>16)hint.style.opacity=0
  if(state.view==='intro'){
    state.clock=Math.min(27.9,state.clock+dt)
    if(state.clock>=27.9){hint.textContent='End of arrival  ·  Choose Replay or Photos';hint.style.opacity=1}
  }else{
    turn(dt*1.63*(press('ArrowRight')+press('KeyE')-press('ArrowLeft')-press('KeyQ')),dt*(press('ArrowUp')-press('ArrowDown')))
    if(state.view==='lift')previewLift(state,dt)
    if(state.view==='walk'){
      api.move(person,{x:press('KeyD')-press('KeyA'),y:press('KeyS')-press('KeyW')},dt,state)
      api.tickFittings(state,dt)
      const item=api.fittingAt(person,state)
      if(item){
        const label=(touch?'':'Space  ·  ')+item.label
        if(use.textContent!==label)use.textContent=label
      }
      use.hidden=!item
    }
  }
  draw()
  frame=requestAnimationFrame(run)
}
enter.onclick=async()=>{
  if(enter.disabled)return
  enter.disabled=true
  $('#notice').textContent='Opening the hotel…'
  try{
    if(!api){
      const [T,game,fittings,scene]=await Promise.all([import('three'),import('./game.js'),import('./fittings.js'),import('../scenes/recital.js')])
      api={T,...game,...fittings,...scene}
    }
    entry=stops[index]
    reset()
    renderer??=new api.T.WebGLRenderer({canvas,antialias:true})
    room??=api.createScene(api.T,renderer,state)
    size()
    draw()
    folio.hidden=true
    live.hidden=false
    canvas.focus({preventScroll:true})
    last=performance.now()
    frame=requestAnimationFrame(run)
  }catch(error){
    console.error(error)
    $('#notice').textContent='The 3D tour needs WebGL 2. You can still browse the photos.'
  }finally{enter.disabled=false}
}
function leave(){
  cancelAnimationFrame(frame)
  live.hidden=true
  folio.hidden=false
  $('#notice').textContent=''
  keys.clear()
  drag=null
  enter.focus({preventScroll:true})
}
$('#leave').onclick=leave
$('#reset').onclick=()=>{
  cancelAnimationFrame(frame)
  reset()
  last=performance.now()
  frame=requestAnimationFrame(run)
}
lights.onclick=()=>{state.power=1-state.power;light()}
lamp.onclick=()=>{person.lamp=!person.lamp;light()}
use.onclick=()=>{
  const item=api.fittingAt(person,state)
  if(item)api.useFitting(state,item)
  canvas.focus({preventScroll:true})
}
window.addEventListener('resize',()=>{if(!live.hidden){size();draw()}})
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(live.hidden){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();select(index+(e.code==='ArrowRight'?1:-1))}
    return
  }
  if(e.code==='Escape')return leave()
  if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  if(!/^(Key[WASDQEFR]|Arrow(Left|Right|Up|Down)|Space)$/.test(e.code))return
  e.preventDefault()
  if(!e.repeat&&e.code==='Space'&&!use.hidden)use.click()
  if(!e.repeat&&e.code==='KeyF'&&!lamp.hidden)lamp.click()
  if(!e.repeat&&e.code==='KeyR')reset()
  keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();drag=null})
canvas.onpointerdown=e=>{
  if(drag||state.view==='intro')return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const scale=e.pointerType==='touch'?.006:.004
  turn((e.clientX-drag.x)*scale,(drag.y-e.clientY)*scale)
  drag.x=e.clientX;drag.y=e.clientY
}
canvas.onlostpointercapture=()=>{drag=null}
for(const b of document.querySelectorAll('[data-code]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.code)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.code)
}
if(import.meta.env.DEV)window.tourState=()=>state
