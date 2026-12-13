import * as T from 'three'
import {passage} from './frightsKit.js'

const {sin,cos,PI}=Math
const ease=(lo,hi,t)=>T.MathUtils.smoothstep(t,lo,hi)

// The scene owns the camera and the moving set. The visitor is borrowed
// from the walk scene and keeps its original scale and joint hierarchy.
export function createFrights(visitor){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,16/9,.016,22)
  scene.background=new T.Color(0x07080e)
  scene.fog=new T.FogExp2(0x152432,.095)
  const {door,leaf,lamps,sky,dust,lens}=passage(scene,camera)
  const pivot=new T.Group(),focus=new T.Vector3()
  const key=new T.PointLight(0xffebcf,1,3.7,1.6)
  const rim=new T.DirectionalLight(0x86ceff,2)
  const ambient=new T.HemisphereLight(0xe0f3ff,0xa76753,.21)
  scene.add(camera,pivot,ambient,key,rim)
  // Two disembodied reflections share the face's exact geometry and
  // textures. Each has its own jaw pose, without a second skeleton.
  const echoes=[-1,1].map(side=>{
    const head=visitor.focus.parent.clone()
    head.scale.multiplyScalar(.001)
    scene.add(head)
    return {side,head}
  })

  function update(s,reduced=false){
    if(visitor.root.parent!==pivot)pivot.add(visitor.root)
    const t=1.65-s.scare,kind=s.scareKind??0,side=s.scareSide||1
    const variation=((Math.imul(s.seed,17)+s.scareNo*31)>>>0)%73/73
    const phase=variation*PI,motion=reduced?0:1
    const ramp=(a,b)=>ease(a,b,t)
    const end=ramp(1.31,1.65)
    let x=0,y=0,z=.24,yaw=0,roll=0,jaw=0,walk=0,turn=0,tilt=0
    let power=.26,hue=0xffe4c1,back=0x74cfff,spill=.33,lightY=.18,lightX=.31
    let clock=t+phase,eyeZ=1.84,eyeY=1.55,fov=60,glow=.43
    door.visible=kind===1||kind===4
    visitor.root.visible=true
    for(const {head} of echoes)head.visible=kind===2
    switch(kind){
      case 1:{
        // A knock moves the latch. The door crashes against the wall
        // and the shape on the threshold cranes forward, then bends.
        const swing=ramp(.062,.273),lean=ramp(.39,1.24),snap=ramp(.75,.9)
        leaf.rotation.y=-1.72*swing+.115*sin((t-.27)*17)*swing*(1-lean)
        eyeZ=1.63-.35*lean
        eyeY=1.45-.20*lean*motion
        tilt=-.12-.107*lean
        z=eyeZ+.67-1.07*lean-.62*ramp(1.19,1.5)
        x=side*(.21-.2*swing+.12*lean)
        y=.39-.267*lean-.086*ramp(1.21,1.5)
        roll=side*(.03+.36*snap)
        jaw=.03+.56*snap
        power=1.5*(1-swing)+.024+.134*snap
        spill=.045+.43*(1-swing)
        lightY=-.25
        glow=.72
        back=0x87e5ff
        turn=side*.075*swing*motion
        break
      }
      case 2:{
        // The voice passes from ear to ear. The two other mouths pick
        // up its last syllables slightly out of time with one another.
        const pass=ramp(0,.87),pull=ramp(.88,1.47),bite=ramp(.49,.61)
        x=side*(.18-.293*pass+.097*pull)*(reduced?.55:1)
        y=.022*cos(6*t)
        z=.262-.086*bite+.125*pull
        yaw=-side*(.96-1.72*pass+.53*pull)
        roll=side*(.25-.73*pass+.32*pull)
        jaw=.2+.45*sin(10*t)**2+.31*bite
        power=.21
        lightY=-.19
        lightX=-.24
        hue=0xb4f5e1
        back=0xf07842
        glow=.17
        for(const {head,side:d} of echoes){
          const delay=d===side?.22:0,appear=ramp(delay,.54+delay)
          const distance=.61-.222*appear+.063*pull
          const offset=distance+.068-.148*appear+2.65*Math.max(0,d*x)
          head.position.set(d*offset,eyeY+.035+d*.052*sin(t*3),eyeZ-distance)
          head.rotation.set(-.13,-d*.66,d*(.48+.37*appear),'YXZ')
          for(const mesh of head.children)if(mesh.morphTargetInfluences)
            mesh.morphTargetInfluences[0]=.48+.44*sin(9*t+d)
        }
        break
      }
      case 3:{
        // Four footfalls, with the lamps dying behind each step.
        const rush=ramp(.745,.846),recoil=ramp(.85,1.19)
        const steps=ramp(.09,.29)+ramp(.29,.51)+ramp(.51,.66)+ramp(.66,.76)
        z=10.12-2.22*steps-1.071*rush+.167*recoil-.082*ramp(1.21,1.4)
        x=side*.21*cos(steps*PI)*(1-rush)*motion
        y=(.23-.13*sin(steps*PI)**2)*(1-rush)-.024*recoil
        walk=1-rush
        clock=(.5+steps+Math.max(0,t-.76))*PI/5.8
        jaw=ramp(.56,.84)-.3*recoil
        turn=side*motion*(.043*sin(steps*PI)+.17*(rush-recoil))
        power=.08+.61*(1-ramp(0,.21))+.19*rush
        lightY=-.19
        spill=.04
        hue=0x9bcfff
        back=0xecd399
        glow=.43
        roll=side*(.32*recoil-.13)
        fov=55+12*motion*rush
        break
      }
      case 4:{
        // The figure retreats and the door shuts on an empty hall.
        // A second knock, then someone leans down from above the lens.
        const shut=ramp(.12,.54),fall=ramp(.96,1.125),near=ramp(1.17,1.55)
        leaf.rotation.y=-1.24*(1-shut)-.11*ramp(.92,1.03)
        eyeZ=1.29+.32*shut*motion
        visitor.root.visible=t<.53||t>.96
        z=t<.53?2.96+4.29*shut:.296-.106*near
        x=side*(t<.53?.24*shut:.15-.119*near)
        y=t<.53?.25:.49*(1-fall)+.017
        roll=t<.53?-.17:PI+side*(.39-.28*near)
        yaw=-side*.28
        jaw=.13+.25*fall+.47*near
        power=.88-.65*fall
        hue=0xffc094
        glow=.37
        turn=-side*motion*.044*ramp(.85,.99)
        break
      }
      default:{
        const hit=ramp(0,.162),relax=ramp(.18,.51),hook=ramp(.65,.79)
        z=.178+(reduced?.26:1.04)*(1-hit)+.099*relax-.065*hook+.136*end
        x=side*(.217*(1-hit)+.028*hook)*(reduced?.36:1)
        y=-.024*relax+.029*hook
        yaw=side*(.46*(1-hit)-.14*hook)
        roll=side*(.14*hit-.5*hook)
        turn=motion*side*.112*(hit-relax)
        jaw=hit-.22*relax+.2*hook-.53*end
        lightY=.24-.43*ramp(.22,.81)
        power=.26+.44*(1-hit)
        hue=0xffdfbd
        back=0x579db9
        break
      }
    }
    if(reduced){
      // Keep fast approaches outside the lens and slow the overhead entry.
      z=Math.max(z,.34)
      if(kind===4&&t>.96)y=.49*(1-ramp(.96,1.35))+.017
    }
    visitor.root.position.set(0,0,0)
    visitor.root.rotation.set(0,0,0)
    visitor.animate(clock,jaw,walk)
    pivot.position.set(0,0,0)
    pivot.rotation.set(0,yaw,roll,'ZYX')
    visitor.focus.getWorldPosition(focus)
    pivot.position.set(x,eyeY+y,eyeZ-z).sub(focus)
    // Keep distant footfalls on the carpet until the visitor lunges.
    if(kind===3||(kind===4&&t<.53))pivot.position.y*=1-ease(1.42,2.5,z)
    camera.position.set(0,eyeY,eyeZ)
    camera.rotation.set(-tilt,0,turn,'YXZ')
    camera.fov=fov
    camera.updateProjectionMatrix()
    const half=.05*Math.tan(fov*PI/360)
    lens.scale.set(half*camera.aspect,half,1)
    key.position.set(side*lightX,eyeY+lightY,eyeZ+.085)
    key.color.setHex(hue)
    key.intensity=power*(1-.86*end)
    rim.position.set(-side,.51,-.8)
    const outage=kind===3?ramp(.35,.82):0
    rim.intensity=(kind===1?3.1:1.47)*(1-.86*end)*(1-.82*outage)
    key.distance=3.7-2.71*outage
    scene.fog.density=kind===1?.052:.095+.17*outage
    scene.fog.color.setHex(kind===3?0x090e18:0x152432)
    rim.color.setHex(back)
    ambient.intensity=spill*(1-.91*end)
    dust.position.set(.048*t,.11*sin(t*2+phase),.32*t)
    sky.color.setScalar((kind===1?2.1:.69)*(1-.93*end))
    for(const {bulb,glow:halo,z:depth} of lamps){
      const lit=kind===3?1-ramp(.76+.059*depth,.86+.059*depth):1
      const strength=glow*lit*(1-.99*end)*(kind===1&&depth>-1?.38:1)
      bulb.color.setScalar(strength)
      halo.opacity=strength
    }
  }
  return {scene,camera,update}
}
