import {buildAnnex,makeEntrance} from '../mystery/world/annex.js'
import {createMechanisms,makeMazeStation} from '../mystery/world/mechanisms.js'
import {upstairs,guard} from '../mystery/study.js'
import {makeInstrument} from '../mystery/world/instruments.js'
import * as T from 'three'
import {venues} from '../mystery/cases.js'
import {createActor} from '../mystery/world/cast.js'
import {teammate} from '../mystery/teammate.js'
import {perspective} from '../mystery/group.js'
import {makeStation} from '../mystery/world/evidence.js'
import {makeCompass} from '../mystery/world/compass.js'
import {atmosphere} from '../mystery/world/atmosphere.js'
import {createInspection} from '../mystery/world/inspect.js'
import {makePrints,printInspection} from '../mystery/world/prints.js'
import {exhibit} from '../mystery/game.js'
import {createSoundtrack} from '../mystery/sound.js'
import {music} from '../lib/audio.js'
import {stationFront,distance,canSee,nextLead} from '../mystery/floor.js'
import {paintOverlay,paintView} from '../mystery/scene.js'
import {rng,clamp} from '../lib/kit.js'

const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const {sin,cos,atan2}=Math
const rooms=import.meta.glob('../mystery/world/{manor,museum,theatre,pool,stadium,observatory,liner}.js')
export function loadVenue(initial){
  return rooms['../mystery/world/'+venues[initial.venue].id+'.js']()
}
const worldUp=new T.Vector3(0,1,0)
function air(scene,seed){
  const random=rng(seed+575),xyz=new Float32Array(3*520)
  for(let i=0;i<xyz.length;i+=3){
    xyz[i]=random()*36-18;xyz[i+1]=random()*5+.2;xyz[i+2]=random()*16-8
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  const motes=new T.Points(g,new T.PointsMaterial({color:0xffcf87,size:.012,depthWrite:false,transparent:true,opacity:.34,blending:T.AdditiveBlending}))
  scene.add(motes)
  return t=>{motes.position.set(sin(t*.17)*.35,sin(t*.21)*.19,.3*cos(t*.13))}
}
function place(cam,x,y,z,tx,ty,tz,fov){
  cam.up.copy(worldUp);cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
  cam.fov=fov
}
// Three establishing shots, then a clean match to the player's own eyeline.
function film(cam,s,reduced){
  const t=s.clock
  if(reduced){place(cam,0,2,5.4,0,2.4,-5,65);return}
  if(t<1.75){
    const f=ease(t/1.75)
    place(cam,-11.6+4.9*f,3.75-.48*f,1.65-f*1.28,1,1.65,-1.45,57+f*4)
  }else if(t<3.15){
    const f=ease((t-1.75)/1.4),[x,z]=s.benches[1],dir=stationFront(s,1)
    place(cam,x+dir*(1.58-f*.68),.99+f*.23,z+dir*2.14,x,1.21,z,43)
  }else{
    const f=ease((t-3.15)/2.3)
    place(cam,-.28+.32*f,1.24+.15*f,3.56-.22*f,0,1.465,1.92,40+f*3)
  }
}
function lockCamera(cam,s,positions,reduced){
  const {witnesses,benches}=s
  const k=s.index,step=reduced?1:ease(s.clock/1.1)
  if(s.view==='witness'||s.view==='solved'){
    const i=s.view==='solved'?s.killer:k
    const [x,z]=witnesses[i],dir=positions[i],sn=sin(dir),co=cos(dir)
    // Keep the lens on the same side of the subject as the player.
    const press=s.view==='witness'&&s.press
    const d=press?.95-step*.085:1.29-step*.17,side=press?-.27+.08*step:.14-.09*step
    place(cam,x+d*sn+co*side,1.59+step*.022,z+d*co-sn*side,x,press?1.54:1.48,z,press?43:46)
    return
  }
  if(s.view==='puzzle'||s.view==='evidence'){
    const [x,z]=benches[k],sign=stationFront(s,k)
    const offset=s.view==='evidence'?.18*step:0
    place(cam,x+sign*offset,1.54+.05*offset,z+sign*(1.68-offset*.6),x,1.14,z,48)
    return
  }
  if(s.view==='wrong'){
    place(cam,-3.45,3.3,4.3,1,1.3,-2.5,56)
    return
  }
  place(cam,0,2.38,5.1,0,2.1,-6,70)
}

export function createScene(_three,renderer,initial,room){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,16/9,.045,360)
  scene.background=new T.Color('#162138')
  scene.fog=new T.FogExp2('#20253a',.013)
  const animateRoom=room.build(scene)
  const annex=new T.Scene(),entrance=makeEntrance()
  const kit=createMechanisms()
  entrance.position.set(15.77,0,0);entrance.rotation.y=-Math.PI/2
  scene.add(entrance)
  const animateLight=atmosphere(scene,initial.venue)
  const info=exhibit(initial)
  let inspect,prints,watch,wing
  const volumes=scene.children.filter(o=>o.name==='Light in the air')
  let soundtrack=null
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const drift=air(scene,initial.seed)
  const foreground=new T.Scene(),handCamera=new T.PerspectiveCamera(57,16/9,.01,5)
  const compass=makeCompass(),lamp=new T.DirectionalLight(0xffdeb0,2.17)
  lamp.position.set(-2,4,3)
  foreground.add(new T.HemisphereLight(0xfff9ed,0x725c68,1.48),lamp,compass.root)
  const scanner=new T.Vector3(),eye=new T.Vector3(),axis=new T.Vector3()
  const {witnesses,benches,targets}=initial,guests=initial.cast.length
  const people=[...initial.cast,8,9].map(id=>{
    const body=createActor(id)
    scene.add(body.root)
    return body
  })
  for(let i=2;i<initial.p.length;i++){
    const actor=teammate(i)
    scene.add(actor.root)
    people.push(actor)
  }
  const rigs=[]
  function addStation(i){
    const [x,z]=benches[i]
    const k=initial.tasks[i],rig=k===7?makeMazeStation(i):k===6?makePrints(initial.printSize,i+1):k<3?makeStation(k,i):makeInstrument(k,i)
    rig.root.position.set(x,0,z)
    rig.root.rotation.y=stationFront(initial,i)===1?0:Math.PI
    const floor=upstairs(z)?annex:scene
    floor.add(rig.root)
    rigs.push(rig)
  }
  for(let i=0;i<benches.length;i++)if(!upstairs(benches[i][1]))addStation(i)
  function* prepareWing(){
    const rooms=yield* buildAnnex(annex,initial)
    watch=createActor([1,7,11,15,17,3,5,13].find(id=>!initial.cast.includes(id)))
    watch.root.position.set(guard.x,0,guard.z)
    annex.add(watch.root)
    for(let i=0;i<benches.length;i++)if(upstairs(benches[i][1])){
      yield
      addStation(i)
    }
    return rooms
  }
  // The lift can be reached early or via a remote session. Always finish the
  // same iterator before rendering upstairs, even if idle time was scarce.
  const preparation=prepareWing()
  let pending,disposed=false,warmError
  function warm(){
    if(disposed)return
    try{
      if(!wing)wing=preparation.next().value
      else if(!inspect)inspect=createInspection()
      else if(!prints)prints=printInspection(initial.printSize)
      else return
      schedule()
    }catch(error){
      // Keep failures inside the renderer's normal 2D fallback on demand.
      if(!wing)warmError=error
    }
  }
  function schedule(){
    pending=window.requestIdleCallback?window.requestIdleCallback(warm,{timeout:180}):setTimeout(warm,60)
  }
  schedule()
  const facing=witnesses.map(([x,z])=>atan2(-x*.26,-z))
  const key=new T.PointLight(0xffe4ba,0,4.4,1.6)
  scene.add(key)
  const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
  function onScreen(root,radius){
    bounds.center.copy(root.position)
    bounds.center.y+=.95
    bounds.radius=radius
    return frustum.intersectsSphere(bounds)
  }
  let last=0,lastView='',frame=0
  function draw(s,view,c){
    s=perspective(s,view.me)
    const tick=Math.max(0,Math.min(.1,s.t-last))
    last=s.t
    if(s.view==='puzzle'&&(s.tasks[s.index]===1||s.tasks[s.index]===7)){
      kit.update(s,reduced)
      renderer.render(kit.scene,kit.camera)
      paintOverlay(c,s,view,reduced)
      return
    }
    const study=s.study,inStudy=s.view==='books'||s.view==='secret'
    const split=view.local&&s.view==='walk',explore=s.view==='walk'||s.view==='book'
    const upper=explore&&upstairs(s.p[view.me].z),otherUpper=split&&upstairs(s.p[1-view.me].z)
    if(inStudy||upper||otherUpper){
      if(warmError)throw warmError
      while(!wing)wing=preparation.next().value
      wing.update(s)
    }
    if(inStudy){
      const x=(study.pick-2)*.42,t=ease(study.reveal)
      camera.aspect=16/9
      if(s.view==='books')place(camera,x*.12,1.48,26.84,0,1.36,24.64,48)
      else place(camera,x*.12*(1-t),1.5+.16*t,27.05-t*1.37,-.45*t,1.36+.27*t,24.26,48)
      camera.updateProjectionMatrix()
      watch.root.visible=false
      for(let i=0;i<s.p.length;i++)people[guests+i].root.visible=false
      renderer.render(annex,camera)
      paintOverlay(c,s,view,reduced)
      return
    }
    if((s.view==='evidence'||s.view==='puzzle')&&s.tasks[s.index]===6){
      prints??=printInspection(initial.printSize)
      prints.update(s,reduced)
      renderer.render(prints.root,prints.camera)
      paintOverlay(c,s,view,reduced)
      return
    }
    if(s.view==='evidence'){
      inspect??=createInspection()
      const panel=s.index===3?{...info,object:'Verified timeline',inscription:'Check the original statement against the record.'}:
        s.index===4?{...info,object:'Supporting evidence',inscription:'Compare with the interview notes.'}:info
      inspect.update(s,panel)
      renderer.render(inspect.scene,inspect.camera)
      paintOverlay(c,s,view,reduced)
      return
    }
    const converse=s.view==='witness'||s.view==='solved',interview=s.view==='solved'?s.killer:s.index
    const frames=split?2:1
    frame++
    const main=!upper||(split&&!otherUpper)
    if(main){
      if(typeof animateRoom==='function')animateRoom(s.t,tick)
      if(!reduced)drift(s.t)
      animateLight(reduced?0:s.t,tick,camera)
    }
    for(let i=main?0:guests;i<people.length;i++){
      const body=people[i],person=i<guests
      const talking=person&&converse&&interview===i
      if(person){
        if(converse&&!talking)continue
        const [x,z]=witnesses[i],p=s.p.reduce((a,b)=>distance(a,targets[i])<distance(b,targets[i])?a:b)
        body.root.position.set(x,0,z)
        let aim=atan2(-x*.26,-z)
        if(distance(p,targets[i])<4)aim=atan2(p.x-x,p.z-z)
        if(talking){
          // Avoid shooting through furniture or a wall when approached from behind.
          aim=atan2(-x*.18,-z)
        }
        const d=aim-facing[i]
        facing[i]+=atan2(sin(d),cos(d))*(talking||!lastView?1:1-Math.exp(-7*tick))
        body.root.rotation.y=facing[i]
      }else{
        const p=s.p[i-guests]
        const level=explore&&upstairs(p.z)?annex:scene
        if(body.root.parent!==level)level.add(body.root)
        if(s.view==='intro'&&s.clock>=3.15){
          const actor=i-guests
          body.root.position.set(actor?.36:-.36,0,actor?1.83:2.01)
          body.root.rotation.y=actor?-.27:.24
        }else{
          body.root.position.set(p.x,p.height,p.z);body.root.rotation.y=Math.PI-p.yaw
        }
      }
    }
    const canvas=renderer.domElement,w=canvas.width,h=canvas.height
    renderer.setScissorTest(split)
    for(let i=0;i<frames;i++){
      const who=split?i:view.me,p=s.p[who]
      const ow=1280/frames
      camera.aspect=ow/720
      if(explore){
        const [yaw,pitch]=who===view.me&&view.eye?view.eye:[p.yaw,p.pitch]
        const bob=reduced||!p.moving?0:sin(p.step*2)*.018
        const eye=who===view.me&&s.view==='walk'&&view.position||p
        camera.position.set(eye.x,1.62+bob+p.height,eye.z)
        camera.rotation.set(pitch,-yaw,0,'YXZ')
        camera.fov=split?78:67
      }else if(s.view==='intro')film(camera,s,reduced)
      else lockCamera(camera,s,facing,reduced)
      const floor=explore&&upstairs(p.z)?annex:scene
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      // Cull whole articulated bodies before computing their poses. Split
      // cameras test visibility separately but share animation for this frame.
      for(let d=0;d<s.p.length;d++){
        const q=s.p[d],body=people[guests+d]
        if(body.root.parent!==floor)continue
        body.root.visible=(explore?d!==who&&distance(q,p)>.59:s.view==='intro'&&d<2)&&onScreen(body.root,1.6)
        if(body.root.visible&&body.frame!==frame){
          body.animate(s.t,q.step,q.moving&&explore,false)
          body.frame=frame
        }
      }
      if(floor===annex){
        watch.root.visible=onScreen(watch.root,1.6)
        if(watch.root.visible&&watch.frame!==frame){
          watch.root.rotation.y=study.time>0?-.65:.36
          watch.animate(s.t,0,false,study.time>0)
          watch.frame=frame
        }
      }else for(let g=0;g<guests;g++){
        const body=people[g],talking=converse&&g===interview
        body.root.visible=(!converse||talking)&&(!explore||distance(targets[g],p)>.35)&&onScreen(body.root,1.6)
        if(body.root.visible&&body.frame!==frame){
          body.animate(s.t+g*.34,0,false,talking&&s.clock<6,talking&&s.press&&s.view==='witness')
          body.frame=frame
        }
      }
      for(const rig of rigs)if(rig.root.parent===floor){
        rig.root.visible=onScreen(rig.root,2.2)
        if(rig.root.visible&&rig.frame!==frame){
          rig.animate(s)
          rig.frame=frame
        }
      }
      const width=Math.floor((i+1)*w/frames)-Math.floor(i*w/frames)
      renderer.setViewport(Math.floor(i*w/frames),0,width,h)
      if(split)renderer.setScissor(Math.floor(i*w/frames),0,width,h)
      key.intensity=converse?1.25:s.view==='puzzle'?1.3:s.view==='intro'?2:1.14
      key.position.copy(camera.position)
      key.position.y+=.39;key.position.x+=.18
      renderer.render(floor,camera)
      if(s.view==='walk'){
        const guide=nextLead(s,who)
        if(guide){
          const yaw=view.me===who&&view.eye?view.eye[0]:p.yaw
          const bearing=atan2(guide.x-p.x,p.z-guide.z)-yaw
          compass.pose(who,bearing,p.step,Number(p.moving&&!reduced),reduced?0:s.t)
          if(split)handCamera.setViewOffset(1280,720,605,0,640,720)
          else handCamera.clearViewOffset()
          renderer.autoClear=false
          try{
            renderer.clearDepth()
            renderer.render(foreground,handCamera)
          }finally{renderer.autoClear=true}
        }
        // Map nearby hotspots to the actual perspective of this player's viewport.
        camera.getWorldDirection(axis)
        const project=(x,y,z)=>{
          scanner.set(x,y,z)
          eye.copy(scanner).sub(camera.position)
          if(eye.dot(axis)<.08||!canSee(p,{x,z}))return null
          scanner.project(camera)
          if(Math.abs(scanner.x)>.96||Math.abs(scanner.y)>.945)return null
          return [(scanner.x+1)*ow*.5,(1-scanner.y)*360]
        }
        c.save();c.beginPath();c.rect(i*ow,0,ow,720);c.clip();c.translate(i*ow,0)
        paintView(c,s,view,who,ow,project)
        c.restore()
      }
    }
    if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)}
    paintOverlay(c,s,view,reduced)
    lastView=s.view
  }
  return {
    scene,draw,foreground,annex,mechanisms:kit.scene,
    get inspection(){return inspect?.scene},
    get footwear(){return prints?.root},
    performance(on){for(const volume of volumes)volume.visible=!on},
    sound(s,i){soundtrack??=music(createSoundtrack);soundtrack?.update(perspective(s,i),i)},
    pause(on){soundtrack?.pause(on)},
    dispose(){
      disposed=true
      if(window.requestIdleCallback)window.cancelIdleCallback(pending)
      else clearTimeout(pending)
      soundtrack?.dispose();inspect?.dispose?.()
    }
  }
}
