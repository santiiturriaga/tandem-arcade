import * as T from 'three'
import {entranceAngle} from './streetLayout.js'
import {createActor} from '../mystery/world/cast.js'

const {PI,sin,cos,min,max,acos,hypot,atan2}=Math
const ease=(t,a,b)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const lerp=(a,b,t)=>a+(b-a)*t

// The cast's single draw per suit uses local matrices for the trunk, pairs
// of arm segments, then hip/knee/shoe chains. Keep the original face rig
// for eye movement, and give the clothing a separate set of stunt poses.
function passenger(index,parent){
  const actor=createActor(index,true),root=actor.root,rig=root.children[0]
  const trunk=rig.children.find(o=>o.isGroup),head=trunk.children[0]
  const shadow=rig.children.find(o=>o.isMesh&&!o.material.userData.woven)
  const cloth=rig.children.find(o=>o.material?.userData.woven).material
  const frames=Array.from({length:11},()=>new T.Matrix4())
  const prepare=cloth.onBeforeCompile
  cloth.onBeforeCompile=shader=>{
    prepare(shader)
    shader.uniforms.frames.value=frames
  }
  const footprints=[-1,1].map(()=>{
    const shoe=new T.Mesh(new T.PlaneGeometry(.272,.38),shadow.material.clone())
    shoe.rotation.x=-PI/2;shoe.renderOrder=1
    parent.add(shoe)
    return shoe
  })
  const shade=new T.Mesh(new T.PlaneGeometry(2.56,.74),shadow.material.clone())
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
  // Work in the stopped cab's coordinates. Each mark is a real foot
  // contact, with depth measured up the runner. Opposite shoes stay planted
  // while the moving knee clears the nose of the next stair.
  const side=woman?-1:1,start=woman?2.656:2.385,startX=woman?-.485:.565
  const marks=[]
  const mark=(time,d,y=.125)=>marks.push({time,d,y})
  mark(16.12,start)
  mark(16.65,start)
  for(let j=1;j<=5;j++)mark(16.65+j*.525,lerp(start,5.107,j/5))
  for(let j=0;j<9;j++)mark(19.8+j*.55,5.562+j*4/9,.133+(j+1)*1.2/9)
  mark(24.75,9.561,1.333)
  mark(25.26,9.865,1.333)
  mark(25.72,9.755,1.333)
  mark(26.48,10.282,1.338)
  for(let j=1;j<=9;j++)mark(26.48+j*.51,10.282+.543*j,1.338)
  const forward=[0,0],height=[0,0],floor=[0,0],push=new T.Vector3()
  return (t,grip)=>{
    const u=(t-(woman?9.49:12.205))/(woman?1.36:1.498)
    const edge=ease(u,-.27,.67),turn=ease(u,-.4,.47),rise=ease(u,.5,1.35)
    const shuffle=woman?0:ease(u,-.99,-.136)
    const clear=woman?ease(t,11.03,12.71):ease(t,13.98,14.91)
    const spin=woman?0:ease(t,14.22,15.39),release=ease(t,15.97,16.82)
    const out=ease(u,.29,1.54)
    const time=t-(woman?0:.19),walk=time>=16.65
    const glance=ease(t,12.3,13.88)*(1-ease(t,15.43,16.75))
    let yaw=-1.57-(PI/2)*turn+sin(PI*clear)*(woman?.79:-.48)
      +(woman?-1.81*glance:PI*spin*(1-release))
    const stance=ease(time,16.65,19.83)
    const arrive=ease(time,19.1,20.2)*(1-ease(time,24.07,24.99))
    const hands=ease(time,24.66,25.22)*(1-ease(time,25.66,26.18))
    let motion=.94*sin(PI*clear)+.32*sin(PI*rise)+.46*sin(PI*spin)+.38*sin(PI*release)
    let phase=clear*PI*(woman?3:1)+spin*2*PI+release*3*PI+(woman?0:PI)
    let step=sin(phase)*motion
    let x=1.012-.423*edge-.164*rise+(startX-.425)*clear
    let d=(woman?.409:-.37+.779*shuffle)+.475*edge+.91*out+(start-1.794)*clear
    let y=lerp(.699-.90*scale,.125,rise)
    let dip=-34*step*step-61*sin(PI*rise)
    if(walk){
      let j=1
      while(j<marks.length-2&&time>=marks[j+1].time)j++
      const a=marks[j-1],b=marks[j],c=marks[j+1]
      const p=min(1,(time-b.time)/(c.time-b.time)),swing=(j+(woman?0:1))%2
      // Travel at an even pace through each step, then gather the feet
      // briefly at the threshold while the push plates take the weight.
      const f=j===1?p*p*(2-p):p
      d=.5*lerp(a.d+b.d,b.d+c.d,f)
      const lift=sin(PI*p),up=c.y>a.y+.034
      floor[swing]=lerp(a.y,c.y,ease(p,0,.74))
      floor[1-swing]=b.y
      height[swing]=floor[swing]+lift*(up?.134:.078)
      height[1-swing]=b.y
      forward[swing]=(lerp(a.d,c.d,ease(p,.028,.962))-d)*1000
      forward[1-swing]=(b.d-d)*1000
      phase=PI*(j+p+(woman?0:1))
      motion=ease(time,16.65,17.07)*(1-.85*ease(time,24.82,25.54)*(1-ease(time,25.96,26.51)))
      step=(forward[1]-forward[0])*.00202
      y=lerp(a.y,b.y,ease(p,0,.81))
      // Limit hip height by the length of both legs, including the
      // trailing toe on a lower tread. Do not stretch the planted shin.
      for(let k=0;k<2;k++){
        const len=Math.sqrt(max(0,825**2-forward[k]**2))
        y=min(y,height[k]+(len-825)*rig.scale.y)
      }
      dip=-4-7*lift*motion
      x=lerp(startX,.565+side*.558,stance)+.023*motion*sin(phase)+side*.172*ease(time,27,30.2)
      yaw=-PI-.18*side*sin(PI*stance)+side*.14*hands-.061*side*ease(time,27,29.5)
    }
    root.position.set(x,y,-d)
    root.rotation.y=yaw
    shadow.visible=!walk&&rise>.51
    shadow.position.y=(.132-y)/rig.scale.y
    shade.visible=rise>.38&&time<19.85
    shade.position.set(x-.808,.133,-d-.278)
    shade.material.opacity=.42*ease(u,.84,1.45)*(1-ease(time,19.19,19.84))
    actor.animate(t,phase,motion>.05,false)
    const lean=.14*(1-rise)+.64*sin(PI*ease(u,-.09,1.33))+.054*motion+.115*arrive+.127*hands
    const roll=.027*sin(phase)*motion
    trunk.rotation.set(lean,.098*step,roll,'YXZ')
    trunk.position.set(900*roll,dip+900*(1-cos(lean)),-900*sin(lean))
    trunk.updateMatrix();frames[0].copy(trunk.matrix)
    head.rotation.x+=-.68*lean-.22*ease(t,11.28,12.52)*(1-ease(t,12.65,13.29))
      -.19*ease(t,16.39,17.23)*(1-ease(t,18.78,19.9))+.134*arrive
    head.rotation.y+=-.28*turn*(1-rise)+(woman?-.55*glance:.36*sin(PI*spin)-.48*sin(PI*release))
      +side*.245*sin(PI*ease(time,17.49,18.86))
    for(let j=0;j<2;j++){
      const s=j*2-1,a=1+j*2,h=5+j*3
      joint(a,0,s*(woman?169:204),1377,-7,-.50*(1-rise)+s*.36*step+.08*rise,0,s*(.098+.078*lean))
      joint(a+1,a,s*15,-299,0,-.26-.69*(1-rise)-.14*max(0,-s*step),0,-s*.051)
      let amount=0
      if(woman&&j===0)amount=ease(t,8.25,8.66)*(1-ease(t,9.39,10.09))
      if(!woman&&j===1)amount=ease(t,14.94,15.48)*(1-ease(t,15.88,16.33))
      if(amount>0||s===side&&hands>0){
        // Blend from the animated wrist to the brass rail. The hand lets
        // go while the moving door still has enough momentum to coast.
        target.set(0,-310,0).applyMatrix4(frames[a+1]).multiply(rig.scale)
          .applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(root.position)
        if(walk){
          push.set(-side*1.27,1.32,.334).applyAxisAngle(T.Object3D.DEFAULT_UP,entranceAngle(t,side))
          push.x+=side*1.566+.565;push.y+=1.325;push.z-=10.407
          target.lerp(push,hands)
        }else target.lerp(grip,amount)
        reach(a,s,target)
      }
      const plant=ease(u,.12+j*.34,.93+j*.4)
      const z=walk?forward[j]:lerp(453,218*s*step+19*s,plant)+189*sin(PI*plant)
      const limit=825+dip+(y-.125)/rig.scale.y
      const drop=walk?825+dip+(y-height[j])/rig.scale.y:
        min(limit,lerp(106,825+dip-63*max(0,s*cos(phase))*motion,plant))
      const flex=acos(min(1,hypot(drop,z)/825)),pitch=-atan2(z,drop)-flex
      joint(h,-1,s*(woman?79:87),900+dip,0,pitch,0,s*.026)
      joint(h+1,h,0,-410,0,2*flex)
      joint(h+2,h+1,0,-415,0,-pitch-2*flex,s*.092,-s*.026)
      const shoe=footprints[j]
      shoe.visible=walk
      if(walk){
        shoe.position.set(x-s*.102,floor[j]+.004,-d-z*.001-.04)
        shoe.material.opacity=.8*max(0,1-(height[j]-floor[j])*9)
      }
    }
  }
}

export function investigators(scene,cab,hinge){
  const pair=new T.Group(),grip=new T.Vector3()
  pair.name='The investigators';scene.add(pair)
  const first=passenger(8,pair),last=passenger(9,pair)
  return (t,cinematic)=>{
    pair.visible=cinematic
    if(!pair.visible)return
    if(t<8.02){
      pair.position.copy(cab.position);pair.quaternion.copy(cab.quaternion)
    }else{
      pair.position.set(-.565,-.125,-35.63)
      pair.rotation.set(0,0,0)
    }
    grip.set(-.776,.837,.108).applyQuaternion(hinge.quaternion).add(hinge.position)
    first(t,grip)
    grip.set(-1.133,1.304,-.028).applyQuaternion(hinge.quaternion).add(hinge.position)
    last(t,grip)
  }
}
