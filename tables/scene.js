import {frameBudget} from '../lib/frameBudget.js'
import {profile} from '../lib/profile.js'
import * as T from 'three'
import {buildPlace} from './places.js'
import {desert} from './desert.js'
import {openSea} from './ocean.js'
import {createHands} from './hands.js'
import {furniture} from './renderKit.js'
import {pieceGame} from './renderPieces.js'
import {words,cards} from './renderFlat.js'
import {fleet} from './renderFleet.js'
import {reversi} from './renderReversi.js'
import {kalah,buildCoast} from './renderKalah.js'
import {four} from './renderFour.js'

const games={kalah,chess:pieceGame,draughts:pieceGame,cards,words,four,fleet,reversi}
const {clamp,lerp,smoothstep}=T.MathUtils
const {PI,sin,cos}=Math
const square=(i,y)=>new T.Vector3((i%8-3.5)*.74,y,((i>>3)-3.5)*.74)
const turn=(from,to)=>Math.atan2(sin(to-from),cos(to-from))

function cameraRig(id,camera){
  const chess=id==='chess',sea=id==='fleet',outside=chess||sea,upright=id==='four'
  const cell=sea?(i,y)=>new T.Vector3((i%10-4.5)*.592,y,(Math.floor(i/10)-4.5)*.592):square
  const origin=upright?new T.Vector3(0,2.86,-1.25):new T.Vector3(0,chess?.71:sea?.05:.1,0)
  const base={reversi:9.43,chess:10.1,words:8.5,cards:9.02,draughts:10.72,four:11.44,fleet:9.46,kalah:9.4}[id]
  const angle={reversi:.724,chess:.319,words:.645,cards:.67,draughts:.57,four:.184,fleet:.505,kalah:.72}[id]
  const approach={reversi:.32,chess:-.37,words:.15,cards:-.37,draughts:.27,four:-.36,fleet:.35,kalah:-.28}[id]
  const heading=chess?-.15:0
  const center=origin.clone()
  let yaw=heading,pitch=angle,radius=base,pan=0,tilt=0,opening=true
  let last,options,interrupted,tracking=false,inspecting=false,above=false

  function frame(pivot=center,az=yaw,elevation=pitch,distance=radius,weight=0){
    const aspect=camera.aspect
    const phone=clamp((.97-aspect)*2,0,1)
    const wide=inspecting?0:(1-weight)*smoothstep(distance/base,.23,.85)
    const mobile=upright?0:(outside?.48*smoothstep(elevation,.085,angle):.22)*phone*wide
    const a=Math.min(1.492,elevation+mobile)
    const dx=sin(az),dz=cos(az),c=cos(a),s=sin(a)
    const half=upright?4.84:id==='kalah'?4.35:id==='words'?2.89:id==='cards'?3.32:3.25
    const f=Math.tan(camera.fov*PI/360)
    const span=upright?1:Math.abs(dx)+Math.abs(dz)
    // Fit the whole playing surface on narrow displays. Avoid pulling the
    // camera past the cabin walls, or out over the edge of a location.
    const fit=above?8.61:base
    const horizontal=half*span/(aspect*f*.936*(fit-(upright?2.26:id==='kalah'?1.9*c:half*c)))
    const vertical=upright||id==='kalah'?1:half*s*span/(f*.82*(fit-half*c*span))
    camera.near=id==='cards'?Math.max(.06,distance-5.77):outside?.019:.06
    camera.zoom=1/lerp(1,Math.max(1,horizontal,vertical),wide)
    camera.position.set(dx*c,s,dz*c).multiplyScalar(distance).add(pivot)
    // Free look rotates the eye in place. Orbit translates it around the
    // subject. Keep the horizon level through either kind of motion.
    camera.rotation.set(clamp(-a+tilt*(1-weight),-1.55,1.55),az+pan*(1-weight),0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  function reset(){
    opening=inspecting=tracking=above=false
    if(options?.animation?.sunk)interrupted=options.animation
    center.copy(origin)
    yaw=heading
    pitch=angle
    radius=base
    tilt=pan=0
    frame()
  }
  function manual(){
    if(opening)reset()
    if(tracking){
      interrupted=options.animation
      tracking=false
    }
  }
  function orbit(dx,dy){
    manual()
    yaw-=dx*.0065
    if(upright)yaw=clamp(yaw,-.89,.89)
    pitch=clamp(pitch+dy*.0054,upright?-.063:outside?.085:.239,upright?.64:1.467)
    frame()
  }
  function overhead(){
    if(!outside)return
    reset()
    above=true
    yaw=0
    pitch=1.467
    center.set(0,0,0)
    radius=8.61
    frame()
  }
  function look(dx,dy){
    manual()
    pan-=dx*.0042
    tilt=clamp(tilt-dy*.0042,pitch-1.54,pitch+1.54)
    frame()
  }
  function zoom(deltaY){
    manual()
    radius=clamp(radius*Math.exp(deltaY*.00098),outside?.48:base*(upright?.58:.37),base*(chess?1.47:sea?1.76:1.29))
    if(inspecting&&radius>=base*.86)reset()
    else frame()
  }
  function broadside(parts){
    // Pick the nearer of the two broadside views so the camera never takes
    // the long route around a north-south ship.
    const side=parts[1]-parts[0]===1?0:PI/2
    return yaw+turn(yaw,side+(cos(yaw-side)<0?PI:0))
  }
  function chessAngle(i){
    // Approach the front quarter of a figure, threading the view between
    // other ranks. A side view also keeps the horse's full silhouette clear.
    const code=last.board[i]
    const facing=code?.[0]==='w'?PI:0
    const knight=code?.[1]==='N',ideal=knight?.64:.69
    let best=yaw,bestScore=Infinity
    for(let n=-12;n<=12;n++){
      const dir=facing+n*PI/12
      let score=Math.abs(Math.abs(turn(facing,dir))-ideal)+.04*Math.abs(turn(yaw,dir))
      last.board.forEach((piece,j)=>{
        if(!piece||j===i)return
        const x=(j%8-i%8)*.74,z=((j>>3)-(i>>3))*.74
        const along=x*sin(dir)+z*cos(dir)
        const gap=knight&&piece[1]==='P'?.232:piece[1]==='R'?.495:.39
        if(along>0&&along<1.7)score+=Math.max(0,gap-Math.abs(x*cos(dir)-z*sin(dir)))*7
      })
      if(score<bestScore){bestScore=score;best=dir}
    }
    return best
  }
  function focus(i){
    if(!last||!Number.isInteger(i)||i<0||i>=last.board.length)return reset()
    manual()
    inspecting=true
    above=false
    tilt=pan=0
    const {cols,rows}=last
    if(chess){
      const role=last.board[i]?.[1]
      center.copy(cell(i,role==='P'?.268:.35))
      yaw=chessAngle(i)
      pitch=.232
      radius=role==='N'?Math.max(1.47,.856/camera.aspect):1.47
    }else if(sea){
      const {own,seat=0}=options
      const parts=last.fleets[own?seat:1-seat].find(p=>p.includes(i)&&(own||last.shots[seat][i]===3))
      center.copy(cell(i,.142))
      pitch=.184
      radius=1.89
      if(parts){
        center.lerpVectors(cell(parts[0],.182),cell(parts.at(-1),.182),.5)
        const preferred=broadside(parts)
        radius=Math.max(2.22,(parts.length*.592+1.24)/camera.aspect)
        // Keep nearby ships out of the foreground whenever one side of
        // the inspected hull has a clear line of sight.
        const blocked=angle=>last.fleets[seat].flat().filter(j=>{
          const {x,z}=cell(j,0).sub(center)
          const along=x*sin(angle)+z*cos(angle)
          return along>.25&&along<radius+.18&&Math.abs(x*cos(angle)-z*sin(angle))<parts.length*.296+.28
        }).length
        const opposite=own&&blocked(preferred)>blocked(preferred+PI)
        yaw=preferred+(opposite?PI:0)+.204
      }
    }else if(upright){
      center.set((i%7-3)*.805,.401+(5.5-(i/7|0))*.805,-1.25)
      radius=4.1
    }else{
      const x=i%cols-(cols-1)/2,z=(i/cols|0)-(rows-1)/2
      const step=(id==='draughts'||id==='reversi')?.74:id==='cards'?1.248:1.295
      center.set(x*step,.12,z*(id==='cards'?1.36:step))
      radius=3.1
      pitch=.935
    }
    frame()
  }
  function wreck(s,a){
    const target=1-a.before.turn
    const ship=s.fleets[target].find(p=>p.includes(a.index))
    if(!ship)return
    const t=a.progress
    // Arrive before impact. Hold on the listing hull, drift past its bow,
    // then blend back into the exact view the player left.
    const weight=smoothstep(t,0,.21)*(1-smoothstep(t,.847,1))
    const sink=smoothstep(t,.35,.85)
    const pivot=cell(ship[0],.169).lerp(cell(ship.at(-1),.169),.5)
    pivot.y-=.127*sink
    pivot.lerp(center,1-weight)
    const az=broadside(ship)+.31-.48*t
    const distance=Math.max(2.45,(ship.length*.592+1.06)/camera.aspect)+.36*t
    frame(pivot,yaw+turn(yaw,az)*weight,lerp(pitch,.183+.085*sink,weight),lerp(radius,distance,weight),weight)
  }
  function update(s,o){
    last=s
    options=o
    o.inspecting=inspecting
    if(opening){
      if(o.reduced||o.time>=1.9||o.animation||o.drag>=0)reset()
      else{
        const offset=(1-o.time/1.9)**2.65
        frame(origin,lerp(heading,approach,offset),lerp(angle,upright?.033:outside?.116:.221,offset),base*(1+.16*offset))
      }
    }
    if(sea&&o.animation?.sunk&&o.animation!==interrupted&&!o.reduced){
      tracking=true
      wreck(s,o.animation)
    }else if(tracking){
      tracking=false
      frame()
    }
    if(!o.animation)interrupted=null
  }
  return {orbit,look,focus,zoom,reset,overhead,update,frame,ready(){if(opening)reset()}}
}

export function createScene(root,id){
  const quality=frameBudget()
  let fast=profile.graphics==='performance'
  const renderer=new T.WebGLRenderer({antialias:!fast&&devicePixelRatio<1.5,alpha:false,powerPreference:'high-performance'})
  const canvas=renderer.domElement
  canvas.style.cssText='width:100%;height:100%;position:absolute;inset:0;display:block;touch-action:none'
  root.append(canvas)
  const world=new T.Scene(),outside=id==='chess'||id==='fleet'
  const camera=new T.PerspectiveCamera(outside?52:id==='four'?42:47,1,.06,outside?222:145)
  const rig=cameraRig(id,camera)
  const caster=new T.Raycaster(),ndc=new T.Vector2()
  const place=id==='chess'?desert(world):id==='fleet'?openSea(world):id==='kalah'?buildCoast(world):buildPlace(world,id)
  if(id!=='fleet'){
    const sun=world.children.find(o=>o.isDirectionalLight)
    sun.castShadow=true
    sun.shadow.mapSize.set(1536,1536)
    Object.assign(sun.shadow.camera,{left:-6,right:6,top:7,bottom:-6,near:1,far:50})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=-.00026
    sun.shadow.normalBias=.012
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate=false
  }
  const hands=id==='fleet'?null:createHands(world,id)
  const table=outside||id==='kalah'?{root:world,world,id}:furniture(world,id==='reversi'?'fleet':id)
  const game=games[id]({...table,hands})
  let width,height,lastDpr,disposed=false
  function resize(){
    const w=root.clientWidth||1,h=root.clientHeight||1
    // Keep UI text at native resolution. Supersampling a Retina display
    // can cost four times as much as drawing the board at its CSS size.
    const pixels=fast?921600:outside?2176000:2560000
    const dpr=Math.min(window.devicePixelRatio||1,fast?1:1.65,Math.sqrt(pixels/(w*h)))*quality.scale
    if(w===width&&h===height&&lastDpr===dpr)return
    width=w;height=h;lastDpr=dpr
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    rig.frame()
  }
  resize()
  function ray(x,y){
    const rect=canvas.getBoundingClientRect()
    ndc.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2)
    caster.setFromCamera(ndc,camera)
    return caster.ray
  }
  function pick(x,y){
    if(disposed)return -1
    rig.ready()
    resize()
    const r=ray(x,y)
    if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return -1
    return game.pick(r,caster)
  }
  let previousKey
  const floor=new T.Plane(new T.Vector3(0,1,0),0)
  const rack=new T.Plane(new T.Vector3(0,0,1),1)
  const groundPoint=pointer=>ray(...pointer).intersectPlane(floor,new T.Vector3())
  function draw(s,options={}){
    if(disposed)return
    quality.sample(options.dt)
    resize()
    const o={hover:-1,drag:-1,legal:[],time:0,...options}
    if(o.reduced){o.animation=null;o.time=0}
    rig.update(s,o)
    if((o.drag>=0||o.hover>=0)&&o.pointer)o.point=groundPoint(o.pointer)
    if(o.fourHeld&&o.pointer)o.fourPoint=ray(...o.pointer).intersectPlane(rack,new T.Vector3())
    hands?.setView(camera,s,o)
    place.update(o.time)
    game.update(s,o)
    hands?.finish()
    const key=[s.seed,s.moves,s.selected,s.last,o.hover,o.own,o.seat,!!o.fourHeld,!!o.release,!!o.animation,o.drag].join('/')
    renderer.shadowMap.needsUpdate=key!==previousKey||!!o.animation||!!o.release||!!o.fourHeld||o.drag>=0
    previousKey=key
    renderer.render(world,camera)
  }
  function destroy(){
    if(disposed)return
    disposed=true
    const resources=new Set()
    world.traverse(obj=>{
      if(obj.isInstancedMesh)resources.add(obj)
      if(obj.geometry)resources.add(obj.geometry)
      if(obj.skeleton)resources.add(obj.skeleton)
      if(obj.shadow)resources.add(obj.shadow)
      if(!obj.material)return
      for(const mat of [obj.material].flat()){
        if(resources.has(mat))continue
        resources.add(mat)
        for(const value of Object.values(mat))if(value?.isTexture)resources.add(value)
        for(const uniform of Object.values(mat.uniforms||{}))if(uniform?.value?.isTexture)resources.add(uniform.value)
      }
    })
    for(const resource of resources)resource.dispose()
    world.clear()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
  function graphics(mode){
    fast=mode==='performance'
    quality.reset()
    resize()
    previousKey=null
  }
  const {orbit,look,zoom,focus,reset,overhead}=rig
  return {canvas,pick,groundPoint,orbit,look,focus,zoom,reset,overhead,draw,graphics,destroy}
}
