import * as T from 'three'
import {passage} from './frightsKit.js'

const {sin,cos,PI,exp}=Math
const contacts=[.145,.215,.11,.255,.165],accents=[.70,.87,.57,.74,.99]
const colors=[
  [0xffd4ac,0x71badc],[0xafd2de,0xf69965],[0xffce9a,0x98c7af],
  [0xf5c67e,0x829bc2],[0xb0cbe8,0xb83f2d]
]

// The walk and possession scenes borrow the same rig. Anchor a particular
// point on the skull, so the jaw and shoulders can move through the cut.
export function createFrights(visitor){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,16/9,.012,22)
  scene.background=new T.Color(0x080b0f)
  scene.fog=new T.FogExp2(0x10202a,.11)
  const {door,leaf,lamps,sky,dust}=passage(scene)
  const pivot=new T.Group(),focus=new T.Vector3()
  const key=new T.PointLight(0xffebcf,1,3.7,1.6)
  const rim=new T.DirectionalLight(0x86ceff,2)
  const ambient=new T.HemisphereLight(0xe0f3ff,0x866253,.21)
  scene.add(camera,pivot,ambient,key,rim)

  function update(s,reduced=false){
    if(visitor.root.parent!==pivot)pivot.add(visitor.root)
    const t=1.65-s.scare,kind=s.scareKind??0,side=s.scareSide||1
    const phase=((Math.imul(s.seed,17)+s.scareNo*31)>>>0)%73/73*PI
    const ramp=(a,b)=>T.MathUtils.smoothstep(t,a,b)
    const hit=contacts[kind],again=accents[kind]
    const snap=ramp(0,hit),recoil=ramp(hit,hit+.26),catchUp=ramp(again-.135,again)
    const pulse=catchUp-ramp(again,again+.37),release=ramp(1.23,1.65)
    const motion=reduced?0:1
    const residual=sin((t-hit)*30)*exp(-13*Math.max(t-hit,0))*snap*motion
    let x=0,y=0,z,yaw=0,roll=0,pitch=0,open=0
    let lightX=.224,lightY=.185,power=.29
    door.visible=kind===1||kind===4
    switch(kind){
      case 1:{
        // The veil is already in the doorway. The chin drops first and
        // the thread takes the strain as the body tips towards the lens.
        leaf.rotation.y=-1.54-.34*snap+.09*residual
        x=side*(.124*(1-snap)-.047*recoil+.068*catchUp)
        y=.021+.067*(1-snap)-.04*pulse
        z=.218+.54*(1-snap)+.123*recoil-.111*catchUp+.095*release
        yaw=-side*(.43*(1-snap)-.12*recoil+.19*catchUp)
        roll=side*(.32-.31*snap-.59*catchUp+.24*release)
        open=.09+.85*snap-.49*recoil+.5*catchUp-.2*release
        lightY=-.16+.27*catchUp
        lightX=-.19
        power=.24
        break
      }
      case 2:{
        // Six hands uncurl around a vertical jaw. The next contraction
        // closes the fingers in a wave, then drives the teeth forward.
        x=side*(-.126*(1-snap)+.025*sin(6*t))
        y=-.009+.026*cos(5*t)
        z=.234+.194*(1-snap)+.13*recoil-.157*catchUp+.12*release
        yaw=side*(.41*(1-snap)+.16*sin(5*t))
        roll=-side*(.68-.35*snap-.64*catchUp+.19*release)
        open=.18+.78*snap-.65*recoil+.62*catchUp+.06*sin(14*t)
        lightY=.21
        power=.36
        break
      }
      case 3:{
        // A single bowed silhouette unfolds into three intertwined masks.
        z=.291+.66*(1-snap)+.168*recoil-.201*catchUp+.164*release
        x=side*(.065*sin(5*t)*(1-catchUp)-.031*catchUp)
        y=-.076*(1-snap)+.039*recoil
        pitch=.46*(1-snap)-.11*pulse
        yaw=side*(.21-.38*snap+.32*catchUp)
        roll=-side*(.082+.226*pulse)
        open=.09+.86*snap-.48*recoil+.49*catchUp-.46*release
        lightX=-.12
        lightY=.24-.39*catchUp
        power=.38
        break
      }
      case 4:{
        // Hair and crown enter from the lintel. Keep the actor upside
        // down throughout, with a second, much smaller turn of the neck.
        leaf.rotation.y=-.33-.16*pulse
        z=.225+.295*(1-snap)+.128*recoil-.138*catchUp+.065*release
        x=side*(.107*(1-snap)-.034*recoil+.039*catchUp)
        y=.157*(1-snap)-.045*recoil+.045*catchUp
        yaw=side*(.43-.53*snap+.27*catchUp)
        roll=PI+side*(.34-.32*snap-.38*catchUp)
        open=.04+.49*snap+.42*catchUp-.21*release
        lightY=.175
        lightX=.128
        power=.235
        break
      }
      default:{
        z=.188+.221*(1-snap)+.093*recoil-.093*catchUp+.122*release
        x=side*(.092*(1-snap)+.036*recoil-.063*catchUp)
        y=-.023*recoil+.024*catchUp
        yaw=side*(.45*(1-snap)-.22*recoil+.34*catchUp)
        roll=side*(.14*snap-.54*catchUp+.08*release)
        open=.37+.61*snap-.28*recoil+.28*catchUp-.52*release
        lightY=.224-.34*catchUp
        break
      }
    }
    if(reduced){
      z=.368+.15*(z-.28)
      x*=.33
      y*=.32
      yaw*=.42
      pitch*=.3
      const base=kind===4?PI:0
      roll=base+(roll-base)*.39
      leaf.rotation.y=kind===1?-1.42:-.48
    }
    visitor.root.visible=true
    visitor.root.position.set(0,0,0)
    visitor.root.rotation.set(0,0,0)
    visitor.animate(phase+t*(reduced?.54:1),open,0,kind,reduced)
    pivot.position.set(0,0,0)
    pivot.rotation.set(pitch,yaw,roll,'ZYX')
    visitor.focus.getWorldPosition(focus)
    pivot.position.set(x,1.56+y,1.54-z).sub(focus)
    camera.position.set(0,1.56,1.54+.015*residual)
    camera.rotation.set(.029*residual,0,side*(.064*residual+.026*pulse*motion),'YXZ')
    key.position.set(side*lightX,1.56+lightY,1.60)
    key.color.setHex(colors[kind][0])
    key.intensity=power*(1+.84*(1-snap)+.25*pulse-.22*release)
    rim.position.set(-side,.56,-.69)
    rim.color.setHex(colors[kind][1])
    rim.intensity=2.92-.91*catchUp
    ambient.intensity=.29-.09*catchUp
    dust.position.set(.048*t,.11*sin(t*2+phase),.32*t)
    sky.color.setScalar(.68-.31*catchUp)
    for(const {bulb,glow,z:depth} of lamps){
      const fade=reduced?.20:.23-.18*ramp(.42+.046*depth,.84+.046*depth)
      bulb.color.setScalar(fade)
      glow.opacity=fade
    }
  }
  // Submit the programs during idle preparation, with the fright lights.
  // compile() submits without polling after the renderer has been disposed.
  // Supplying the target scene also leaves the visitor in its current room.
  function warm(renderer){
    renderer.compile?.(scene,camera)
    if(visitor.root.parent!==pivot)renderer.compile?.(visitor.root,camera,scene)
  }
  return {scene,camera,update,warm}
}
