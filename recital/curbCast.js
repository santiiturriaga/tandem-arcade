import * as T from 'three'
import {createActor} from '../mystery/world/cast.js'

const {PI,sin,cos,min,max,acos,hypot,atan2}=Math
const ease=(t,a,b)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const lerp=(a,b,t)=>a+(b-a)*t

// The cast's single draw per suit uses local matrices for the trunk, pairs
// of arm segments, then hip/knee/shoe chains. Keep the original face rig
// for eye movement, and give the clothing a separate set of stunt poses.
function passenger(index,parent){
  const actor=createActor(index),root=actor.root,rig=root.children[0]
  const trunk=rig.children.find(o=>o.isGroup),head=trunk.children[0]
  const shadow=rig.children.find(o=>o.isMesh&&!o.material.userData.woven)
  const cloth=rig.children.find(o=>o.material?.userData.woven).material
  const frames=Array.from({length:11},()=>new T.Matrix4())
  const prepare=cloth.onBeforeCompile
  cloth.onBeforeCompile=shader=>{
    prepare(shader)
    shader.uniforms.frames.value=frames
  }
  const shade=new T.Mesh(new T.PlaneGeometry(3.28,.71),shadow.material.clone())
  shade.rotation.set(-PI/2,-.25,0,'YXZ')
  shade.renderOrder=1
  parent.add(root,shade)
  const rotation=new T.Euler(),woman=index===8,scale=rig.scale.y*1000
  const joint=(i,p,x,y,z,pitch,yaw=0,roll=0)=>{
    const f=frames[i].makeRotationFromEuler(rotation.set(pitch,yaw,roll,'YXZ')).setPosition(x,y,z)
    if(p>=0)f.premultiply(frames[p])
  }
  const shoulder=new T.Vector3(),target=new T.Vector3(),delta=new T.Vector3(),bend=new T.Vector3()
  const axis=new T.Vector3(),down=new T.Vector3(0,-1,0),q=new T.Quaternion()
  // Elbow in the plane between the hand and a low, outward pole. Clamp
  // the wrist at full reach, allowing the handle to slip free at the latch.
  function reach(i,side,grip){
    shoulder.setFromMatrixPosition(frames[i])
    target.copy(grip).sub(root.position).applyAxisAngle(T.Object3D.DEFAULT_UP,-root.rotation.y).divide(rig.scale)
    delta.subVectors(target,shoulder)
    const d=min(603,max(38,delta.length()))
    delta.normalize()
    bend.set(side*.61,-1,-.34).addScaledVector(delta,-bend.dot(delta)).normalize()
    const a=(d*d+299*299-310*310)/(2*d)
    bend.multiplyScalar(Math.sqrt(max(0,299*299-a*a))).addScaledVector(delta,a)
    q.setFromUnitVectors(down,axis.copy(bend).normalize())
    frames[i].makeRotationFromQuaternion(q).setPosition(shoulder)
    delta.multiplyScalar(d).sub(bend).normalize()
    q.setFromUnitVectors(down,delta)
    frames[i+1].makeRotationFromQuaternion(q).setPosition(shoulder.add(bend))
  }
  return (t,grip)=>{
    const u=t-(woman?7.22:8.76)
    const edge=ease(u,-.27,.67),turn=ease(u,-.40,.47),rise=ease(u,.5,1.35)
    const shuffle=woman?0:ease(u,-1.09,-.08)
    const close=woman?0:ease(t,10.44,11.08)
    const clear=woman?ease(u,1.15,2.35):ease(t,11.06,12.23)
    const follow=woman?ease(t,12.55,14.69):ease(t,12.23,14.86)
    const spin=woman?0:ease(t,9.75,10.56)
    const arrival=ease(u,.29,1.54)
    const distance=1.1*arrival+clear*(woman?1.4:1.55)+follow*1.94
    const motion=sin(PI*clear)+sin(PI*follow)+.42*sin(PI*rise)+.41*sin(PI*spin)
    const phase=distance*6.89+spin*PI*2+(woman?0:PI)
    const step=sin(phase)*min(1,motion*1.55)
    const x=1.012-.464*edge-.196*rise+(woman?-1.37*clear+.94*follow:.56*clear+.215*follow)
    const z=(woman?-.409:.37-.766*shuffle)-.475*edge-.87*arrival-(woman?1.25:1.44)*clear-1.72*follow+.294*close
    const yaw=-1.62-1.26*turn-(woman?.29:-.02)*rise+
      (woman?1.03*ease(u,1.28,2.42)-1.35*ease(t,9.62,10.86)-.27*ease(t,11.69,12.89):
      2.82*spin-3.36*ease(t,11.08,12.16)+.23*follow)
    root.position.set(x,lerp(.717-.90*scale,.126,rise),z)
    root.rotation.y=yaw
    shade.visible=shadow.visible=rise>.38
    shade.position.set(x-1.08,.13,z-.28)
    shade.material.opacity=.48*ease(u,.84,1.45)
    shadow.position.y=(.13-root.position.y)/rig.scale.y
    actor.animate(t,phase,motion>.05,false)
    // Pivot at the hips, keeping the brim under the roof until the
    // shoulders have passed the opening. Then lift the gaze to the marquee.
    const lean=.14*(1-rise)+.59*sin(PI*ease(u,-.09,1.33))+.048*motion
    const dip=-33*step*step-61*sin(PI*rise)
    trunk.rotation.set(lean,.109*step,.026*sin(phase)*motion,'YXZ')
    trunk.position.set(0,dip+900*(1-cos(lean)),-900*sin(lean))
    trunk.updateMatrix();frames[0].copy(trunk.matrix)
    head.rotation.x+=-.53*lean-.18*clear+.056*spin*(1-clear)
    head.rotation.y+=-.3*turn*(1-rise)+(woman?-.59*sin(PI*ease(t,9.85,11.76)):.34*sin(PI*spin))
    for(let j=0;j<2;j++){
      const s=j*2-1,a=1+j*2,h=5+j*3
      const reachOut=woman&&j===0?ease(t,6.16,6.65)*(1-ease(t,7.30,7.98)):0
      joint(a,0,s*(woman?169:204),1377,-7,-.50*(1-rise)+s*.37*step-.86*reachOut,0,s*(.105+.30*reachOut+.09*lean))
      joint(a+1,a,s*15,-299,0,-.22-.69*(1-rise)-.14*max(0,-s*step),0,-s*.051)
      if(woman&&j===0&&t>6.18&&t<7.68){
        const amount=ease(t,6.18,6.53)*(1-ease(t,7.13,7.68))
        target.set(-.196,.78,.41).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(root.position).lerp(grip,amount)
        reach(a,s,target)
      }
      if(!woman&&j===1&&t>10.05&&t<11.34){
        const amount=ease(t,10.05,10.43)*(1-ease(t,11.07,11.34))
        target.set(.238,.813,.21).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(root.position).lerp(grip,amount)
        reach(a,s,target)
      }
      // The leading foot unfolds first, planting while the trailing shoe
      // still clears the running board. Solve both segments from the ankle.
      const plant=ease(u,.12+j*.34,.93+j*.4)
      const forward=lerp(453,218*s*step+19*s,plant)+189*sin(PI*plant)
      const floor=824+dip+(root.position.y-.125)/rig.scale.y
      const drop=min(floor,lerp(106,824+dip-63*max(0,s*cos(phase))*motion,plant))
      const flex=acos(min(1,hypot(drop,forward)/825)),pitch=-atan2(forward,drop)-flex
      joint(h,-1,s*(woman?79:87),900+dip,0,pitch,0,s*.041)
      joint(h+1,h,0,-410,0,2*flex)
      joint(h+2,h+1,0,-415,0,-pitch-2*flex,s*.126,-s*.041)
    }
  }
}

export function investigators(scene,cab,hinge){
  const pair=new T.Group(),grip=new T.Vector3()
  pair.name='The investigators';scene.add(pair)
  const first=passenger(8,pair),last=passenger(9,pair)
  return (t,cinematic)=>{
    pair.visible=cinematic&&t<13.5
    if(!pair.visible)return
    pair.position.copy(cab.position);pair.quaternion.copy(cab.quaternion)
    if(t>=6.2){
      pair.position.set(-.565,-.125,-35.63)
      pair.rotation.set(0,0,0)
    }
    grip.set(-.776,.837,.108).applyQuaternion(hinge.quaternion).add(hinge.position)
    first(t,grip)
    grip.set(-.946,.855,-.063).applyQuaternion(hinge.quaternion).add(hinge.position)
    last(t,grip)
  }
}
