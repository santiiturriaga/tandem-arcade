import {prepareSuites} from '../recital/suites.js'
import {upper,suites,suiteAt,upperClosets} from '../recital/hotel.js'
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
  const hall=buildHouse(scene),visitor=createVisitor(),mask=new T.Scene(),annex=new T.Scene()
  // Build rooms and upload their textures between frames while the party
  // is downstairs. An early elevator ride can finish the same iterator.
  const construction=prepareSuites(annex)
  let upperHall,pending,disposed=false,buildError
  const textures=new Set()
  function advance(){
    const step=construction.next()
    if(step.done){
      upperHall=step.value
      annex.traverse(obj=>{
        const m=obj.material
        if(m?.map)textures.add(m.map)
        if(m?.envMap)textures.add(m.envMap)
      })
    }
  }
  function schedule(){
    pending=window.requestIdleCallback?window.requestIdleCallback(prepare,{timeout:125}):setTimeout(prepare,46)
  }
  function prepare(){
    if(disposed)return
    try{
      if(!upperHall)advance()
      else if(textures.size){
        const texture=textures.values().next().value
        textures.delete(texture)
        renderer.initTexture(texture)
      }else return
      schedule()
    }catch(e){if(!upperHall)buildError=e}
  }
  schedule()
  const flash=new T.HemisphereLight(0xd6eaff,0x88aee8,0)
  const windowLight=flash.clone()
  scene.add(flash);annex.add(windowLight)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const panels=switches(scene,initial.circuit)
  const techs=initial.solo||initial.circuit?[]:[createActor(8),createActor(9)]
  let swatch
  for(const body of techs)scene.add(body.root)
  scene.add(visitor.root)
  const torch=new T.SpotLight(0xffecd0,0,18,.54,.78,1.28)
  const fill=new T.PointLight(0xa3cada,0,5,1.5)
  const key=new T.DirectionalLight(0xffdbb3,.81),edge=new T.DirectionalLight(0x8bbecf,.89)
  key.position.set(-.55,.6,1);edge.position.set(1,1,-1)
  scene.add(torch,torch.target,fill)
  mask.background=new T.Color(0x07090c)
  mask.add(new T.HemisphereLight(0xfff9fa,0x724461,.25),key,edge)
  const dir=new T.Vector3(),point=new T.Vector3(),focus=new T.Vector3()
  let fast=false,sound
  function draw(s,view,c){
    const split=view.local&&s.view==='walk'&&!s.scare,frames=split?2:1
    const W=renderer.domElement.width,H=renderer.domElement.height
    const dark=s.dark?smooth(s.night*1.45)*(s.storm?.85:.34):0
    const flicker=reduced||!dark?0:Math.max(.55*(1-smooth(s.night*1.6)),.35*Math.pow(Math.max(0,sin(s.t*1.9)),18)*Math.max(0,cos(s.t*.48)))
    const bolt=reduced?0:s.bolt
    flash.intensity=windowLight.intensity=1.24*smooth(bolt/.69)*(1-s.dawn)
    const upstairs=p=>upper(p)&&s.view==='walk'
    const needUpper=upstairs(s.p[view.me])||split&&upstairs(s.p[1])
    if(needUpper){
      if(buildError)throw buildError
      while(!upperHall)advance()
      textures.clear()
      upperHall.update(s.t,dark*.83,flicker,fast,s.dawn,s.signs,bolt)
    }
    if(!needUpper||split)hall.update(s.t,dark,flicker,fast,s.dawn,bolt)
    if(s.circuit&&!swatch){
      swatch=new T.DataTexture(new Uint8Array([204,204,204,255]),1,1)
      swatch.needsUpdate=true
      for(let i=0;i<s.p.length;i++)if(i!==view.me){
        techs[i]=technician(i,swatch)
        scene.add(techs[i].root)
      }
    }
    for(const panel of panels)panel(s)
    for(const [i,body] of techs.entries()){
      if(!body)continue
      const p=s.p[i]
      const space=upstairs(p)?annex:scene
      if(body.root.parent!==space)space.add(body.root)
      body.root.position.set(p.x,0,p.z)
      body.root.rotation.y=Math.PI-p.yaw
      if(!s.scare&&s.view==='walk'&&!p.hidden&&(split||view.me!==i))body.animate(s.t,p.step,p.moving,false)
    }
    if(s.scare){
      // A single scene cuts across both local views. Do not use network
      // arrival times for the camera, the face animation or the soundtrack.
      if(visitor.root.parent!==mask)mask.add(visitor.root)
      const dt=1.65-s.scare,roll=s.scareSide
      const cutNo=(s.seed+s.scareNo)%3
      const rush=smooth((dt-[.06,.17,.025][cutNo])*[5,6,8][cutNo])
      visitor.root.visible=true
      visitor.root.position.set(0,0,0);visitor.root.rotation.y=0
      visitor.animate(dt+.43+cutNo*1.17,rush,0)
      visitor.focus.getWorldPosition(focus)
      const shake=reduced?0:.012*Math.sin(37*dt)*Math.exp(-dt*2)
      const d=.222+(reduced?.19:cutNo===2?.29:1.36)*(1-rush)+.034*sin(dt*13)+.08*smooth((dt-1)*5)
      cam.aspect=16/9
      const hook=reduced?0:cutNo===1?.76*(1-rush):cutNo===2?.09*Math.sin(5*dt):0
      cut(cam,focus.x+shake+roll*hook,focus.y+shake*.5,focus.z+d,focus.x,focus.y,focus.z,62)
      cam.rotateZ(roll*((reduced?0:.08*sin(17*dt))+.07)+(cutNo===2?Math.PI:0))
      key.color.setHex([0xffdbb3,0xc9edff,0xffc9a9][cutNo])
      key.intensity=.96-.45*smooth((dt-.57)*2)
      cam.updateProjectionMatrix()
      renderer.render(mask,cam)
      overlay(c,s,view);return
    }
    const g=s.ghost,place=upper(g)?annex:scene
    if(visitor.root.parent!==place)place.add(visitor.root)
    visitor.root.position.set(g.x,0,g.z);visitor.root.rotation.y=g.angle
    if(g.mode!=='away')visitor.animate(s.t,s.danger**3*.64,g.moving?1:0)
    renderer.setScissorTest(split)
    for(let i=0;i<frames;i++){
      const who=split?i:view.me,p=s.p[who],w=1280/frames
      const [yaw,pitch]=who===view.me&&view.eye?view.eye:[p.yaw,p.pitch]
      cam.aspect=w/720
      const floor=upstairs(p)?annex:scene
      if(torch.parent!==floor)floor.add(torch,torch.target,fill)
      const panel=s.panels[who]
      if(s.view==='intro'){
        const t=reduced?.54:smooth(s.clock/9)
        cut(cam,-4.02+.62*t,1.67,8.06-.44*t,.51,2.34,2,59)
      }else if(s.view==='storm'){
        const r=reduced?.5:smooth(s.clock/7)
        cut(cam,-2.29+r*.23,1.85,-5.34,-.43,2.62,-10,56)
      }else if(s.view==='result'){
        cut(cam,3.2,1.64,3.8,0,1.52,9.55,62)
      }else if(panel){
        const q=suites[panel.n]
        const dolly=reduced?0:.11*(1-smooth(panel.time*3))
        cut(cam,q.x,1.5,q.z+q.side*(.85+dolly),q.x,1.48,q.z-q.side*2.9,split?97:63)
      }else if(s.view==='piano'){
        cut(cam,-.57,1.91,-5.28,.9,.92,-7.27,48)
      }else if(p.hidden&&upper(p)){
        const q=upperClosets[suiteAt(p)]
        cam.position.set(q.x-.93,1.41,q.z)
        cam.rotation.set(-.035,Math.PI/2+.34*sin(yaw),0,'YXZ');cam.fov=64
      }else if(p.hidden){
        const q=closets[roomAt(p)]
        cam.position.set(q.x,1.43,q.z-.74)
        cam.rotation.set(-.055,.42+.28*Math.sin(yaw),0,'YXZ');cam.fov=67
      }else{
        const move=p.moving&&!reduced
        const eye=who===view.me&&s.view==='walk'&&view.position||p
        cam.position.set(eye.x,1.61+(move?.018*sin(2*p.step):0),eye.z)
        cam.rotation.set(pitch,-yaw,move?.003*sin(p.step):0,'YXZ')
        cam.fov=split?74:66
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.getWorldDirection(dir)
      torch.position.copy(cam.position);torch.position.y-=.18
      torch.target.position.copy(cam.position).addScaledVector(dir,5)
      torch.intensity=dark*(p.hidden?.3:panel?4:s.view==='storm'?0:13.8)*(1-.44*flicker)*(1-s.dawn)
      fill.position.copy(cam.position);fill.intensity=dark*(p.hidden?.45:1.3)
      visitor.root.visible=!panel&&s.view==='walk'&&g.mode!=='away'&&visible(cam.position,g)
      for(const [j,body] of techs.entries())if(body)
        body.root.visible=!panel&&who!==j&&!s.p[j].hidden&&s.view==='walk'&&dist(p,s.p[j])>.46&&(!s.circuit||visible(cam.position,s.p[j]))
      const start=Math.floor(i*W/frames),width=Math.floor((i+1)*W/frames)-start
      renderer.setViewport(start,0,width,H)
      if(split)renderer.setScissor(start,0,width,H)
      renderer.render(floor,cam)
      if(s.view==='walk'){
        const project=(x,y,z)=>{
          point.set(x,y,z)
          if(!visible(cam.position,point))return null
          point.project(cam)
          return Math.abs(point.x)>.98||Math.abs(point.y)>.97||Math.abs(point.z)>1?null:[w*(point.x+1)/2,(1-point.y)*360]
        }
        c.save();c.beginPath();c.rect(i*w,0,w,720);c.clip();c.translate(i*w,0)
        drawWalk(c,s,view,who,w,project)
        c.restore()
      }
    }
    if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)}
    overlay(c,s,view)
  }
  return {scene,annex,foreground:mask,draw,
    sound(s,me){sound??=music(createSound);sound?.update(s,me)},
    performance(on){fast=on},
    pause(on){sound?.pause(on)},
    dispose(){
      disposed=true
      if(window.requestIdleCallback)window.cancelIdleCallback(pending)
      else clearTimeout(pending)
      textures.clear();sound?.dispose()
    }
  }
}
