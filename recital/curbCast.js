import * as T from 'three'
import {entranceAngle} from './streetLayout.js'
import {createActor} from '../mystery/world/cast.js'

const {PI,sin,cos,min,max,acos,hypot,atan2}=Math
const ease=(t,a,b)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
const lerp=(a,b,t)=>a+(b-a)*t

const coats=['#355c83','#964739','#694186','#5b763b','#973961','#216d74']
const trims=['#96cdff','#ff9a93','#d9afff','#cbef78','#ffabd8','#7be9f9']

// Assign each column a path outside the runner. Pairs fall into single file
// on their own side of the stairs, then narrow in behind the two door openers.
function follow(stops,startX,startD,stop,delay,seat,solo){
  const sign=Math.sign(stop),rank=seat>=6?2:0
  const order=rank+(solo?0:seat%2)
  const lane=sign*(1.47+.71*(order%2))-stop
  const begin=stops[1].time,firstStep=20.88+.74*order-delay
  const distance=hypot(lane-startX,5.107-startD)
  const steps=max(5,Math.round(distance/.55))
  const add=(time,x,d,y=.125)=>stops.push({time,x,d,y})
  // Travel across the sidewalk, rounding the corner before the balustrade.
  for(let j=1;j<=steps;j++){
    const p=j/steps
    add(lerp(begin,firstStep-.43,p),lerp(startX,lane,p*(1.3-.3*p)),lerp(startD,5.107,order===2?p**3.4:p))
  }
  for(let j=0;j<9;j++)add(firstStep+j*.54,lane,5.562+j*4/9,.133+(j+1)*1.2/9)
  const door=sign*[.87,1.06,.34,1.06][order]-stop
  for(let j=0;j<4;j++)add(firstStep+4.86+j*.49,lerp(lane,door,((j+1)/4)**(order===2?.56:1)),9.49+.209*j,1.338)
  for(let j=1;j<=8;j++)add(firstStep+6.33+j*.46,door+sign*.06*max(0,j-3),10.117+.51*j,1.338)
}

// The cast's single draw per suit uses local matrices for the trunk, pairs
// of arm segments, then hip/knee/shoe chains. Keep the original face rig
// for eye movement, and give the clothing a separate set of stunt poses.
export function streetRig(actor){
  const root=actor.root,rig=root.children[0]
  const trunk=rig.children.find(o=>o.isGroup),head=trunk.children[0]
  const shadow=rig.children.find(o=>o.isMesh&&!o.material.userData.woven)
  const suit=rig.children.find(o=>o.material?.userData.woven)
  const frames=Array.from({length:11},()=>new T.Matrix4())
  const prepare=suit.material.onBeforeCompile
  suit.material.onBeforeCompile=shader=>{
    prepare(shader)
    shader.uniforms.frames.value=frames
  }
  return {root,rig,trunk,head,shadow,suit,frames}
}

function passenger(seat,parent,figure,solo,stop,delay){
  const extra=seat>=2,woman=seat%2===0,closing=solo||!woman
  const actor=extra?figure(seat,coats[seat-2],trims[seat-2],false,true):createActor(8+seat,true)
  const {root,rig,trunk,head,shadow,frames}=streetRig(actor)
  root.name='Investigator '+(seat+1)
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
  const rotation=new T.Euler(),scale=rig.scale.y*1000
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
  const side=woman?-1:1,start=closing?2.385:2.656,startX=closing?.565:-.485
  const marks=[]
  const begin=extra?(closing?16.82:seat===6?15.08:15.64):16.65
  const mark=(time,d,y=.125)=>marks.push({time,d,y,x:startX})
  mark(begin-.53,start)
  mark(begin,start)
  if(extra)follow(marks,startX,start,stop,delay,seat,solo)
  else{
    for(let j=1;j<=5;j++)mark(16.65+j*.525,lerp(start,5.107,j/5))
    for(let j=0;j<9;j++)mark(19.8+j*.55,5.562+j*4/9,.133+(j+1)*1.2/9)
    mark(24.75,9.561,1.333)
    mark(25.26,9.865,1.333)
    mark(25.72,9.755,1.333)
    mark(26.48,10.282,1.338)
    for(let j=1;j<=9;j++)mark(26.48+j*.51,10.282+.543*j,1.338)
  }
  if(extra)for(let j=0;j<marks.length-1;j++){
    const a=marks[j],b=marks[j+1]
    a.heading=atan2(b.x-a.x,b.d-a.d)
  }
  const forward=[0,0],height=[0,0],floor=[0,0],push=new T.Vector3()
  return (t,grip)=>{
    const u=(t-(woman?9.49:12.205))/(woman?1.36:1.498)
    const edge=ease(u,-.27,.67),turn=ease(u,-.4,.47),rise=ease(u,.5,1.35)
    const shuffle=woman?0:ease(u,-.99,-.136)
    const clear=woman?ease(t,11.03,12.71):ease(t,13.98,14.91)
    const spin=closing?ease(t,14.22,15.39):0,release=ease(t,15.97,16.82)
    const out=ease(u,.29,1.54)
    const time=t-(woman||extra?0:.19),walk=time>=begin
    const glance=extra?0:ease(t,12.3,13.88)*(1-ease(t,solo?13.9:15.43,solo?14.85:16.75))
    let yaw=-1.57-(PI/2)*turn+sin(PI*clear)*(woman?.79:-.48)
      +(closing?PI*spin*(1-release):-1.81*glance)
    const stance=ease(time,16.65,19.83)
    const arrive=ease(time,19.1,20.2)*(1-ease(time,24.07,24.99))
    const hands=extra?0:ease(time,24.66,25.22)*(1-ease(time,25.66,26.18))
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
      if(extra){
        // Project heel travel onto the current direction of the stride.
        x=.5*lerp(a.x+b.x,b.x+c.x,f)
        const angle=lerp(a.heading,b.heading,ease(p,0,1))
        yaw=-PI-angle
        forward[swing]=forward[swing]*cos(angle)+(lerp(a.x,c.x,ease(p,.028,.962))-x)*1000*sin(angle)
        forward[1-swing]=forward[1-swing]*cos(angle)+(b.x-x)*1000*sin(angle)
      }
      phase=PI*(j+p+(woman?0:1))
      motion=ease(time,begin,begin+.42)*(1-.85*ease(time,24.82,25.54)*(1-ease(time,25.96,26.51)))
      step=(forward[1]-forward[0])*.00202
      y=lerp(a.y,b.y,ease(p,0,.81))
      // Limit hip height by the length of both legs, including the
      // trailing toe on a lower tread. Do not stretch the planted shin.
      for(let k=0;k<2;k++){
        const len=Math.sqrt(max(0,825**2-forward[k]**2))
        y=min(y,height[k]+(len-825)*rig.scale.y)
      }
      dip=-4-7*lift*motion
      if(!extra){
        x=lerp(startX,.565+side*.558,stance)+.023*motion*sin(phase)+side*.172*ease(time,27,30.2)
        yaw=-PI+(solo?.26:-.18*side)*sin(PI*stance)+side*.14*hands-.061*side*ease(time,27,29.5)
      }
    }
    root.position.set(x,y,-d)
    root.rotation.y=yaw
    shadow.visible=!walk&&rise>.51
    shadow.position.y=(.132-y)/rig.scale.y
    shade.visible=rise>.38&&time<19.85
    shade.position.set(x-.808,.133,-d-.278)
    shade.material.opacity=.42*ease(u,.84,1.45)*(1-ease(time,19.19,19.84))
    actor.animate?.(t,phase,motion>.05,false)
    const lean=.14*(1-rise)+.64*sin(PI*ease(u,-.09,1.33))+.054*motion+.115*arrive+.127*hands
    const roll=.027*sin(phase)*motion
    trunk.rotation.set(lean,.098*step,roll,'YXZ')
    trunk.position.set(900*roll,dip+900*(1-cos(lean)),-900*sin(lean))
    trunk.updateMatrix();frames[0].copy(trunk.matrix)
    if(head){
      head.rotation.x+=-.68*lean-.22*ease(t,11.28,12.52)*(1-ease(t,12.65,13.29))
        -.19*ease(t,16.39,17.23)*(1-ease(t,18.78,19.9))+.134*arrive
      head.rotation.y+=-.28*turn*(1-rise)+(woman?-.55*glance:.36*sin(PI*spin)-.48*sin(PI*release))
        +side*.245*sin(PI*ease(time,17.49,18.86))
    }
    for(let j=0;j<2;j++){
      const s=j*2-1,a=1+j*2,h=5+j*3
      joint(a,0,s*(woman?169:204),1377,-7,-.50*(1-rise)+s*.36*step+.08*rise,0,s*(.098+.078*lean))
      joint(a+1,a,s*15,-299,0,-.26-.69*(1-rise)-.14*max(0,-s*step),0,-s*.051)
      let amount=0
      if(extra&&woman&&j===0)amount=ease(t,8.25,8.66)*(1-ease(t,9.39,10.09))
      if(closing&&j===1)amount=ease(t,14.94,15.48)*(1-ease(t,15.88,16.33))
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
        shoe.position.set(x+s*.102*cos(yaw)+z*.001*sin(yaw),floor[j]+.004,-d+z*.001*cos(yaw)-.04)
        shoe.material.opacity=.8*max(0,1-(height[j]-floor[j])*9)
      }
    }
  }
}

export function investigators(scene,cab,hinge,figure,i,count,stop,delay){
  const pair=new T.Group(),grip=new T.Vector3()
  const handle=(x,y,z)=>grip.set(x,y,z).applyQuaternion(hinge.quaternion).add(hinge.position)
  pair.name='The investigators';scene.add(pair)
  const solo=count===2*i+1
  const first=passenger(2*i,pair,figure,solo,stop,delay)
  const last=solo?null:passenger(2*i+1,pair,figure,false,stop,delay)
  return (t,cinematic)=>{
    pair.visible=cinematic
    if(!pair.visible)return
    if(t<8.02){
      pair.position.copy(cab.position);pair.quaternion.copy(cab.quaternion)
    }else{
      pair.position.set(stop,-.125,-35.63)
      pair.rotation.set(0,0,0)
    }
    // The last passenger shuts the door, including a solo traveller.
    first(t,solo&&t>=12?handle(-1.133,1.304,-.028):handle(-.776,.837,.108))
    if(last)last(t,handle(-1.133,1.304,-.028))
  }
}
