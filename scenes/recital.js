import {makeGear} from '../recital/gear.js'
import {makeSecrets} from '../recital/secretWorld.js'
import {makeFinder} from '../recital/viewfinder.js'
import {createPossession} from '../recital/possession.js'
import {previousView} from '../recital/corridor.js'
import {buildArrival} from '../recital/arrival.js'
import {approachHeight} from '../recital/streetLayout.js'
import {prepareBasement,prepareRoof} from '../recital/service.js'
import {prepareCorridor} from '../recital/corridorWorld.js'
import {createFrights} from '../recital/frights.js'
import {cast,files} from '../recital/files.js'
import {prepareSuites} from '../recital/suites.js'
import {level,lockers,suites,suiteAt,upperClosets} from '../recital/hotel.js'
import * as T from 'three'
import {clamp} from '../lib/kit.js'
import {music} from '../lib/audio.js'
import {createActor} from '../mystery/world/cast.js'
import {bodyRig,group,tone} from '../mystery/world/castKit.js'
import {buildHouse} from '../recital/house.js'
import {createVisitor} from '../recital/visitor.js'
import {createSound} from '../recital/sound.js'
import {drawWalk,overlay} from '../recital/hud.js'
import {dist,closets,roomAt,visible,colors,stations} from '../recital/game.js'

const {sin,cos}=Math
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function cut(cam,x,y,z,tx,ty,tz,fov){
  cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.fov=fov
}
// A single rigid-joint mesh per technician, including the cap and face.
// All seven remote players share a tiny cloth swatch and one shader.
function technician(i,swatch){
  const root=new T.Group(),rig=group(root),trunk=group(rig)
  rig.scale.set(.001,.00098+.000012*(i%5),.001)
  const dye=colors[i],cloth=tone(dye,.34),ink='#252432',trim='#ffdb91'
  const skin=['#e2a16f','#995433','#f4bc92','#b86a44'][i%4]
  const {batch:b,joint,finish}=bodyRig(rig,trunk,swatch,{cloth,skin})
  b.body([[815,156,116],[883,176,120],[1040,142,104],[1250,181,129],[1370,209,108],[1430,120,86],[1460,55,54]],cloth,14)
  b.body([[1010,150,114],[1052,152,116]],ink,14)
  b.body([[1300,197,133],[1325,202,133]],dye,14)
  b.gem(0,1440,0,70,116,65,skin)
  b.gem(0,1590,0,114,158,122,skin,14,10)
  b.gem(0,1616,-47,124,144,104,ink,12,8)
  b.gem(0,1708,0,141,91,155,cloth,14,6)
  b.gem(0,1671,111,137,15,98,dye,12,4)
  b.gem(0,1710,151,28,24,6,trim)
  b.gem(0,1588,122,16,28,14,skin)
  b.gem(0,1532,113,28,4,6,'#6b3530')
  const limbs=[]
  for(const side of [-1,1]){
    b.gem(43*side,1618,110,12,8,7,ink)
    b.gem(43*side,1641,108,27,5,7,ink)
    b.gem(110*side,1592,0,16,35,21,skin)
  }
  for(const side of [-1,1]){
    const arm=joint(trunk,side*205,1360,0)
    b.body([[-560,39,40,50],[-320,53,55,0],[-180,57,60],[0,64,77],[50,36,45],[58,4,5]],cloth,10)
    b.body([[-558,43,47,50],[-514,45,49,43]],dye,10)
    b.gem(0,-600,58,41,81,45,skin)
    const hip=joint(null,side*86,892,0)
    b.body([[-432,59,65],[-322,68,75],[-94,82,88],[33,73,80]],ink,10)
    const knee=joint(hip,0,-410,0)
    b.body([[-432,50,57],[-171,65,72],[22,60,68]],ink,10)
    b.gem(0,-426,49,66,56,130,'#15151e',10,5)
    limbs.push({arm,hip,knee,side})
  }
  const pose=finish()
  return {root,animate(t,phase,moving){
    const swing=moving?sin(phase):0
    trunk.position.y=3*sin(t*2+i)-22*swing*swing
    trunk.rotation.y=.085*swing+.03*sin(t+i)
    for(const {arm,hip,knee,side} of limbs){
      arm.rotation.set(side*.34*swing-.1,0,side*.08)
      knee.rotation.x=moving?.48*Math.max(0,side*cos(phase)):.03
      hip.rotation.x=-side*.37*swing-.5*knee.rotation.x
    }
    pose()
  }}
}
function switches(scene,circuit){
  if(!circuit)return []
  const box=new T.BoxGeometry(),brass=new T.MeshStandardMaterial({color:0xbd9051}),base=new T.MeshStandardMaterial({color:0x26212b})
  return circuit.slice(2).map((k,n)=>{
    const q=stations[k],root=group(scene,q.x,1.61,q.z)
    root.rotation.y=-q.side*Math.PI/2
    function part(w,h,d,y,z,material){
      const m=new T.Mesh(box,material)
      m.scale.set(w,h,d);m.position.set(0,y,z);root.add(m)
      return m
    }
    part(.4,.6,.17,0,-.12,brass)
    part(.35,.55,.1,0,-.025,base)
    const lamp=new T.MeshBasicMaterial({color:colors[n+2]})
    part(.23,.065,.05,.17,.035,lamp)
    const lever=part(.18,.086,.23,-.07,.126,brass)
    return s=>{
      root.visible=s.view==='walk'&&s.stage===3
      const on=s.p[n+2].hold>0
      lever.rotation.x=on?.63:-.63
      lamp.color.set(on?'#ffffff':colors[n+2])
    }
  })
}
export function createScene(_T,renderer,initial){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,16/9,.036,62)

  const street=new T.Scene(),annex=new T.Scene(),cellar=new T.Scene(),roof=new T.Scene(),loop=new T.Scene()
  const spaces=[scene,annex,cellar,roof,street,loop]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const place=f=>f===-1?street:spaces[f]
  const arrival=buildArrival(street)
  const hall=buildHouse(scene)
  const secret=[makeSecrets(scene,0)],finder=makeFinder()
  const motion=initial.p.map(()=>({stride:0,focus:0}))
  let possession,gear,borrowed=-1,lastTime=0
  const techs=[],guests=[],swatch=new T.DataTexture(new Uint8Array([204,204,204,255]),1,1)
  swatch.needsUpdate=true
  const panels=switches(scene,initial.circuit)
  const mapRegion=(n)=>n<0?4:initial.route[n]
  const actorLocation=j=>{
    if(j===3)return [0,0,33.7]
    if(!j)return [.08,0,1.56]
    const q=stations[mapRegion(j-1)]
    return [q.x+2.07,0,q.z+.52]
  }
  // Group construction is spread across idle frames. Arriving early advances
  // just the iterator needed for the next camera shot.
  function* people(){
    for(let j=0;j<4;j++){
      const actor=createActor(j<3?cast[j].actor:files[initial.file].actor)
      guests[j]=actor
      actor.root.position.set(...actorLocation(j))
      ;(j===3?annex:scene).add(actor.root)
      actor.root.visible=false
      yield
    }
    return true
  }
  const visitor=createVisitor(),frights=createFrights(visitor)
  function* presets(){
    yield* people()
    return true
  }
  const constructors=[presets(),prepareBasement(cellar),prepareSuites(annex),prepareCorridor(loop),prepareRoof(roof)]
  const ready=[],textures=new Set(),maps=[null,cellar,annex,loop,roof]
  let pending,disposed=false,warmError
  function advance(j){
    const next=constructors[j].next()
    if(!next.done)return
    ready[j]=next.value
    if(j===1||j===2)secret[3-j]=makeSecrets(maps[j],3-j)
    maps[j]?.traverse(o=>{
      if(o.material?.map)textures.add(o.material.map)
      if(o.material?.envMap)textures.add(o.material.envMap)
    })
  }
  function load(j){
    if(warmError)throw warmError
    while(!ready[j])advance(j)
    return ready[j]
  }
  function schedule(){
    pending=window.requestIdleCallback?window.requestIdleCallback(prepare,{timeout:165}):setTimeout(prepare,56)
  }
  function prepare(){
    if(disposed)return
    try{
      const i=constructors.findIndex((_,n)=>!ready[n])
      if(textures.size){
        const t=textures.values().next().value
        textures.delete(t);renderer.initTexture(t)
      }else if(i>=0)advance(i)
      else return
      schedule()
    }catch(e){warmError=e}
  }
  schedule()
  const flash=new T.HemisphereLight(0xd6eaff,0x88aee8,0),blue=flash.clone()
  scene.add(flash);annex.add(blue)
  const torch=new T.SpotLight(0xffecd0,0,18,.54,.78,1.28)
  const fill=new T.PointLight(0xa3cada,0,5,1.5)
  const lamp=new T.PointLight(0xffdd92,1,3.35,1.67)
  lamp.position.set(-1.017,1.27,2.77)
  scene.add(lamp)
  const portrait=new T.PointLight(0xffddba,0,4,1.55)
  const door=door707()
  annex.add(door)
  const dir=new T.Vector3(),point=new T.Vector3()
  let fast=false,sound
  function draw(s,view,c){
    const walk=s.view==='walk',split=view.local&&walk&&!s.scare,frames=split?2:1
    const W=renderer.domElement.width,H=renderer.domElement.height
    const dt=clamp(view.time-lastTime,0,.1)||0
    lastTime=view.time
    if(s.view==='possession'){
      load(0)
      possession??=createPossession()
      borrowed=s.trust+1
      possession.update(s,reduced,guests[borrowed],visitor)
      renderer.render(possession.scene,possession.camera)
      overlay(c,s,view,reduced)
      return
    }
    if(borrowed>=0){
      const {root}=guests[borrowed]
      scene.add(root)
      root.position.set(...actorLocation(borrowed))
      root.rotation.set(0,-.58,0)
      borrowed=-1
    }
    if(s.scare){
      frights.update(s,reduced)
      renderer.render(frights.scene,frights.camera)
      return
    }
    if(s.view==='intro'){
      cam.aspect=16/9
      arrival.update(s.clock,'intro',reduced);arrival.film(cam,s.clock,reduced)
      cam.updateProjectionMatrix();renderer.render(street,cam)
      overlay(c,s,view,reduced);return
    }
    if(s.view==='corridor'){
      load(3).update(s,cam,view,reduced,fast)
      renderer.render(loop,cam)
      if(previousView(s.loop,view))finder(c,1280,s.t,reduced)
      overlay(c,s,view,reduced)
      return
    }
    const talk=s.view==='dialogue',speaker=s.reading===2?3:s.reading+1
    const area=i=>walk?level(s.p[i]):talk&&speaker===3?1:s.stage===9||s.view==='result'?3:0
    const here=area(view.me),needed=n=>here===n||split&&area(1)===n
    const dark=s.dark?smooth(s.night*1.45)*(s.power?.54:.88):0
    const flicker=reduced||!dark?0:.24*Math.pow(Math.max(0,sin(s.t*1.9)),18)*Math.max(0,cos(s.t*.48))
    const bolt=reduced?0:s.bolt
    flash.intensity=blue.intensity=1.04*smooth(bolt/.69)*(1-s.dawn)
    if(needed(-1))arrival.update(s.street,'walk',reduced)
    if(needed(0)){
      const daylight=s.storm?Math.max(0,1-s.stormTime*.52)*.24:.82-.29*s.heard.filter(Boolean).length
      hall.update(s.t,dark,flicker,fast,s.dawn,bolt,daylight)
      const t=(s.t+1.48)%7.6
      const faulty=!reduced&&!s.storm&&(t<.21||t>.55&&t<.65||t>1.24&&t<1.67)
      lamp.intensity=s.power?(faulty?.05:1.93):.04
      hall.lamp?.(faulty)
      for(const panel of panels)panel(s)
    }
    if(needed(1))load(2).update(s.t,dark*.89,flicker,fast,s.dawn,s.signs,bolt,s)
    if(needed(2))load(1).update(s,fast,reduced)
    if(needed(3))load(4).update(s,fast,reduced)
    if(needed(0)||talk)load(0)
    door.visible=s.stage>=7&&s.power===1&&!s.seal
    const n=s.solo?1:s.p.length
    if(!s.solo)for(let i=0;i<n;i++){
      if(!split&&view.me===i)continue
      const p=s.p[i],f=level(p)
      if(!needed(f)){if(techs[i])techs[i].root.visible=false;continue}
      const body=techs[i]??=s.circuit?technician(i,swatch):createActor(i+8)
      const space=place(f)
      if(body.root.parent!==space)space.add(body.root)
      body.root.position.set(p.x,f===-1?approachHeight(p.z):0,p.z)
      body.root.rotation.y=Math.PI-p.yaw
      if(walk&&!p.hidden)body.animate(s.t,p.step,p.moving,false)
    }
    for(const [i,a] of guests.entries()){
      const speaking=talk&&i===speaker
      a.root.visible=speaking||walk&&i<3&&needed(0)
      if(!a.root.visible)continue
      if(i===0)a.root.rotation.y=.02
      else if(i===3)a.root.rotation.y=-.03
      else a.root.rotation.y=-.58
      a.animate(s.t+i*.265,0,false,speaking&&s.clock<4,speaking&&s.line>0)
    }
    const g=s.ghost
    visitor.root.visible=false
    if(walk&&g.mode!=='away'){
      const where=place(level(g))
      if(visitor.root.parent!==where)where.add(visitor.root)
      visitor.root.position.set(g.x,0,g.z);visitor.root.rotation.set(0,g.angle,0)
      visitor.animate(s.t,s.danger**3*.64,g.moving?1:0)
    }
    renderer.setScissorTest(split)
    for(let i=0;i<frames;i++){
      const who=split?i:view.me,p=s.p[who],w=1280/frames
      const [yaw,pitch]=who===view.me&&view.eye?view.eye:[p.yaw,p.pitch]
      const f=area(who),floor=place(f),panel=s.panels[who]
      const lens=motion[who],camera=p.tool===1||s.solo&&!!panel&&panel.view!=='breaker'
      const aim=walk&&!panel&&!p.hidden&&p.focus
      lens.focus+=(Number(!!aim)-lens.focus)*(reduced?1:1-Math.exp(-dt*15))
      lens.stride+=(Number(walk&&!panel&&!p.hidden&&p.moving&&!reduced)-lens.stride)*(1-Math.exp(-dt*13))
      secret[f]?.(s,split?{me:who}:view)
      if(torch.parent!==floor)floor.add(torch,torch.target,fill,portrait)
      cam.aspect=w/720
      if(talk){
        const [x,,z]=actorLocation(speaker),a=guests[speaker].root.rotation.y
        const d=(speaker===0?2.24:1.56)-.098*smooth(s.clock*.28)
        cut(cam,x+d*sin(a)+.11,1.57,z+d*cos(a),x,1.387,z,speaker===0?31:42)
      }else if(s.view==='storm'){
        const r=reduced?.5:smooth(s.clock/7)
        cut(cam,-2.29+r*.23,1.85,-5.34,-.43,2.62,-10,56)
      }else if(s.view==='choice'&&s.trust===-1){
        cut(cam,-3.64,1.67,7.78,.51,2.34,2,59)
      }else if(s.view==='result'||s.view==='choice'||s.view==='transmit'){
        const t=reduced?0:smooth(s.clock/6)
        cut(cam,-.48+t,1.61+t*.33,126.4-t*1.8,0,2.98,114,65)
      }else if(panel?.view==='survey'){
        const q=suites[panel.n]
        const dolly=reduced?0:.11*(1-smooth(panel.time*3))
        cut(cam,q.x,1.5,q.z+q.side*(.85+dolly),q.x,1.48,q.z-q.side*2.9,split?97:63)
      }else if(panel){
        const x=panel.view==='chart'?-7:7
        cut(cam,x,1.60,77.98,x,1.43,76,split?71:53)
      }else if(s.view==='piano'){
        cut(cam,-.57,1.91,-5.28,.9,.92,-7.27,48)
      }else if(p.hidden&&f===1){
        const q=upperClosets[suiteAt(p)]
        cam.position.set(q.x-.93,1.43,q.z)
        cam.rotation.set(-.035,Math.PI/2+.34*sin(yaw),0,'YXZ');cam.fov=64
      }else if(p.hidden){
        const q=f===0?closets[roomAt(p)]:lockers[f-2]
        cam.position.set(q.x,1.43,q.z-.76)
        cam.rotation.set(-.055,.42+.28*sin(yaw),0,'YXZ');cam.fov=67
      }else{
        const eye=who===view.me&&view.position||p
        const sway=lens.stride*(1-lens.focus*.72),side=.029*sway*sin(p.step)
        const bob=.034*sin(2*p.step)*sway+(reduced?0:.004*sin(s.t*1.67))
        cam.position.set(eye.x+side*cos(yaw),1.61+bob+(f===-1?approachHeight(eye.z):0),eye.z+side*sin(yaw))
        cam.rotation.set(pitch+(f===-1?.22:0)+.003*sway*cos(2*p.step),-yaw,.006*sway*sin(p.step),'YXZ')
        cam.fov=(split?74:66)-(camera?14:5)*lens.focus
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.getWorldDirection(dir)
      torch.position.copy(cam.position);torch.position.y-=.18
      torch.target.position.copy(cam.position).addScaledVector(dir,5)
      const matched=panel?.view==='survey'?s.panels.find((a,j)=>a?.n===panel.n&&!s.p[j].tool&&a.beam>0)?.beam||0:0
      const uv=matched||(!camera?lens.focus:0),strobe=reduced?0:p.flash
      torch.angle=.51-uv*.18;torch.color.set(uv>.08?0xb5a2ff:0xffe4b4)
      const beam=panel?4.2+(panel.view==='survey'?matched*11:0):p.lamp?11.8:0
      torch.intensity=walk&&!p.hidden?(beam+uv*13+strobe*41)*(1-.29*flicker):0
      fill.position.copy(cam.position);fill.intensity=dark*(p.hidden?.45:1.3)
      portrait.position.copy(cam.position);portrait.position.y+=.35;portrait.position.x-=.34
      portrait.intensity=talk?(speaker===3?2.02:1.24):0
      visitor.root.visible=!panel&&walk&&g.mode!=='away'&&visible(cam.position,g)
      for(const [j,body] of techs.entries())if(body)
        body.root.visible=!panel&&who!==j&&!s.p[j].hidden&&walk&&dist(p,s.p[j])>.46&&visible(cam.position,s.p[j])
      const start=Math.floor(i*W/frames),width=Math.floor((i+1)*W/frames)-start
      renderer.setViewport(start,0,width,H)
      if(split)renderer.setScissor(start,0,width,H)
      renderer.render(floor,cam)
      if(walk){
        if(s.entered&&!panel&&!p.hidden&&!p.map&&p.arrival<=0){
          gear??=makeGear()
          gear.pose(p.tool,p,s.t,cam.aspect,!!p.focus,lens.focus,strobe,reduced)
          const clear=renderer.autoClear
          try{
            renderer.autoClear=false
            renderer.clearDepth()
            renderer.render(gear.scene,gear.camera)
          }finally{renderer.autoClear=clear}
        }
        const project=(x,y,z)=>{
          point.set(x,y,z)
          if(!visible(cam.position,point))return null
          point.project(cam)
          return Math.abs(point.x)>.98||Math.abs(point.y)>.97||Math.abs(point.z)>1?null:[w*(point.x+1)/2,(1-point.y)*360]
        }
        c.save();c.beginPath();c.rect(i*w,0,w,720);c.clip();c.translate(i*w,0)
        if(camera&&(lens.focus>.33||panel)&&!p.map)finder(c,w,s.t,reduced,strobe)
        if(strobe>.01){c.fillStyle='rgba(247,252,255,'+(.29*strobe*strobe)+')';c.fillRect(0,0,w,720)}
        drawWalk(c,s,view,who,w,project)
        c.restore()
      }
    }
    if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)}
    overlay(c,s,view,reduced)
  }
  return {scene,foreground:frights.scene,inspection:street,annex,get other(){return [cellar,roof,loop,gear?.scene,possession?.scene]},draw,
    sound(s,me){sound??=music(createSound);sound?.update(s,me)},
    performance(on){fast=on},
    pause(on){sound?.pause(on)},
    dispose(){
      disposed=true
      if(window.requestIdleCallback)window.cancelIdleCallback(pending)
      else clearTimeout(pending)
      textures.clear();swatch.dispose();sound?.dispose()
    }
  }
}
function door707(){
  const root=new T.Group()
  root.position.set(-17.46,0,40);root.rotation.y=Math.PI/2
  const brass=new T.MeshPhongMaterial({color:0xc99854,specular:0xebbf87,shininess:31})
  const dark=new T.MeshPhongMaterial({color:0x39191a})
  function box(x,y,z,w,h,d,m){
    const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);root.add(a)
  }
  box(0,1.59,0,2.06,3.18,.18,dark)
  for(const side of [-1,1]){
    box(side*1.01,1.59,.126,.115,3.18,.14,brass)
    box(side*.86,1.59,.114,.025,2.99,.05,brass)
  }
  for(const y of [.14,1.35,3.04,3.18])box(0,y,.113,1.89,.052,.06,brass)
  const handle=new T.Mesh(new T.SphereGeometry(.082,14,9),brass)
  handle.position.set(.73,1.15,.18);root.add(handle)
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=166
  const c=canvas.getContext('2d')
  c.fillStyle='#161e1f';c.fillRect(0,0,384,166);c.strokeStyle='#cda76d';c.lineWidth=7;c.strokeRect(9,9,366,148)
  c.fillStyle='#ffdeb1';c.font='bold 111px Georgia';c.textAlign='center';c.fillText('707',192,120)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(.72,.31),new T.MeshBasicMaterial({map}))
  plaque.position.set(0,2.14,.14);root.add(plaque)
  return root
}
