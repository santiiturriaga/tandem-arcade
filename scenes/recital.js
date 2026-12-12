import * as T from 'three'
import {clamp} from '../lib/kit.js'
import {music} from '../lib/audio.js'
import {createActor} from '../mystery/world/cast.js'
import {buildHouse} from '../recital/house.js'
import {createVisitor} from '../recital/visitor.js'
import {createSound} from '../recital/sound.js'
import {drawWalk,overlay} from '../recital/hud.js'
import {dist,closets,roomAt,visible} from '../recital/game.js'

const {sin,cos}=Math
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function cut(cam,x,y,z,tx,ty,tz,fov){
  cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.fov=fov
}
export function createScene(_T,renderer,initial){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,16/9,.036,62)
  const hall=buildHouse(scene),visitor=createVisitor(),mask=new T.Scene()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const techs=initial.solo?[]:[createActor(8),createActor(9)]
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
    const dark=s.dark?smooth(s.night*1.8):0
    const flicker=reduced||!dark?0:Math.max(.73*(1-smooth(s.night*1.6)),.47*Math.pow(Math.max(0,sin(s.t*1.9)),18)*Math.max(0,cos(s.t*.48)))
    hall.update(s.t,dark,flicker,fast)
    for(const [i,body] of techs.entries()){
      const p=s.p[i]
      body.root.position.set(p.x,0,p.z)
      body.root.rotation.y=Math.PI-p.yaw
      body.animate(s.t,p.step,p.moving,false)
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
    if(visitor.root.parent!==scene)scene.add(visitor.root)
    const g=s.ghost
    visitor.root.position.set(g.x,0,g.z);visitor.root.rotation.y=g.angle
    if(g.mode!=='away')visitor.animate(s.t,s.danger**3*.64,g.moving?1:0)
    renderer.setScissorTest(split)
    for(let i=0;i<frames;i++){
      const who=split?i:view.me,p=s.p[who],w=1280/frames
      const [yaw,pitch]=who===view.me&&view.eye?view.eye:[p.yaw,p.pitch]
      cam.aspect=w/720
      if(s.view==='intro'){
        const t=reduced?.54:smooth(s.clock/9)
        cut(cam,-3.43+.72*t,1.97-.35*t,-2.38,1.98,1.65,-7.68,56)
      }else if(s.view==='piano'){
        cut(cam,-.57,1.91,-5.28,.9,.92,-7.27,48)
      }else if(p.hidden){
        const q=closets[roomAt(p)]
        cam.position.set(q.x,1.43,q.z-.74)
        cam.rotation.set(-.055,.42+.28*Math.sin(yaw),0,'YXZ');cam.fov=67
      }else{
        const move=p.moving&&!reduced
        cam.position.set(p.x,1.61+(move?.018*sin(2*p.step):0),p.z)
        cam.rotation.set(pitch,-yaw,move?.003*sin(p.step):0,'YXZ')
        cam.fov=split?74:66
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.getWorldDirection(dir)
      torch.position.copy(cam.position);torch.position.y-=.18
      torch.target.position.copy(cam.position).addScaledVector(dir,5)
      torch.intensity=dark*(p.hidden?.3:13.8)*(1-.44*flicker)
      fill.position.copy(cam.position);fill.intensity=dark*(p.hidden?.45:1.3)
      visitor.root.visible=s.view==='walk'&&g.mode!=='away'&&visible(cam.position,g)
      for(const [j,body] of techs.entries())
        body.root.visible=who!==j&&!s.p[j].hidden&&s.view==='walk'&&dist(p,s.p[j])>.46
      const start=Math.floor(i*W/frames),width=Math.floor((i+1)*W/frames)-start
      renderer.setViewport(start,0,width,H)
      if(split)renderer.setScissor(start,0,width,H)
      renderer.render(scene,cam)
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
  return {scene,foreground:mask,draw,
    sound(s,me){sound??=music(createSound);sound?.update(s,me)},
    performance(on){fast=on},
    pause(on){sound?.pause(on)},
    dispose(){sound?.dispose()}
  }
}
