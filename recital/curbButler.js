import * as T from 'three'
import {createActor} from '../mystery/world/cast.js'
import {Batch,clamp,lerp} from '../mystery/world/castKit.js'
import {streetRig} from './curbCast.js'

const {sin,cos,PI,sqrt,min,max}=Math
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const wine='#821f35',band='#241e2c',gold='#efbb63',cream='#fff1d6'
const sides=[-1,1]

function livery({head,rig,suit}){
  // Keep the cast's fitted waistcoat, monocle, fob and facial animation.
  // Dye the wool sections, leaving the shirt, brass and shoes untouched.
  const {position:p,color:c,joint,thread}=suit.geometry.attributes
  const velvet=new T.Color(wine),glove=new T.Color(cream),trousers=new T.Color('#20202d')
  for(let i=0;i<p.count;i++){
    const n=joint.getX(i),y=p.getY(i)
    const hand=(n===2||n===4)&&y< -262
    const dye=hand?glove:n>=5&&n%3!==1?trousers:thread.getX(i)===2?velvet:null
    if(dye){
      const light=hand?.94:n>=5?.89:min(1.24,c.getX(i)*2.7)
      c.setXYZ(i,dye.r*light,dye.g*light,dye.b*light)
    }
    // Curl the four gloved fingers around the pull.
    if(n===2&&y< -341&&p.getZ(i)<40){
      const a=(-341-y)/30
      p.setY(i,-341-30*sin(a))
      p.setX(i,p.getX(i)+25*(1-cos(a)))
    }
  }
  const b=new Batch(),ids=[]
  const bind=n=>{while(ids.length<b.p.length/3)ids.push(n)}
  // Black satin facings, gilt shoulder boards and twin ranks of buttons.
  for(const s of sides){
    b.gem(s*151,1436,-12,70,12,56,band,14,6,-.16*s)
    b.gem(s*152,1444,-12,66,9,52,gold,14,6,-.16*s)
    b.gem(s*152,1449,-12,61,8,46,wine,14,6,-.16*s)
    b.gem(s*110,1461,-12,10,6,11,gold)
    const lapel=[[1091,9,5,114,114],[1155,63,23,112,119],[1218,105,42,110,131],
      [1283,141,61,102,136],[1310,153,68,89,133],[1338,109,66,109,125],
      [1348,142,64,91,121],[1391,121,53,91,109],[1420,94,49,84,94],[1456,63,52,67,69]]
    b.grid(7,lapel.length-1,(u,v,i,j)=>{
      const [y,a,d,z,q]=lapel[j]
      return [s*lerp(a,d,u),y,lerp(z,q,u)+sin(u*PI)*9,band,.73+.49*sin(u*PI)]
    })
    b.cord(lapel.map(([y,x,,z])=>[s*x,y,z]),2.1,gold,6,24)
    for(let j=0;j<4;j++)b.gem(s*52,1091-74*j,[101,101,110,121][j],9,9,6,gold,9)
    b.cord([[s*74,1444,-71],[s*133,1415,-98],[s*207,1386,-60]],5,gold)
    b.cord([[s*30,1023,-121],[s*117,1021,-92],[s*163,1021,-12]],14,band)
    b.gem(s*42,1021,-130,9,9,5,gold)
    b.gem(s*36,1401,138,33,26,15,band,12,7,.18*s)
  }
  b.gem(0,1400,146,18,17,15,band)
  b.cord([[0,806,-148],[0,1018,-120],[0,1283,-131],[0,1417,-112]],2.6,band)
  bind(0)
  for(const n of [2,4]){
    b.body([[-242,42,48,-4],[-179,43,52,-4]],band,18)
    for(const y of [-233,-195,-183])b.body([[y,44,53,-4],[y+6,44,53,-4]],gold,18)
    bind(n)
  }
  const trim=b.mesh(rig,suit.material)
  trim.geometry.setAttribute('joint',new T.Uint8BufferAttribute(ids,1))
  trim.geometry.boundingSphere=suit.geometry.boundingSphere
  // Peaked cap with a braided band and the Meridian's stepped M.
  const hat=new Batch()
  hat.body([[49,90,109,-10],[84,94,113,-10],[111,111,128,-8],[155,114,126,-6],
    [165,105,120,-6],[169,0,0,-6]],wine,32)
  hat.body([[48,91,110,-10],[86,96,116,-10]],band,32)
  for(const [y,w,d] of [[51,92,111],[83,97,117],[152,115,128]]){
    hat.body([[y,w,d,-8],[y+5,w,d,-8]],gold,32)
  }
  hat.gem(0,46,80,91,10,78,band,28,7)
  for(const s of sides){
    hat.cord([[s*91,67,15],[s*68,60,77],[s*34,60,105],[0,59,111]],4.5,gold,7,14)
    hat.gem(s*92,66,15,6,9,9,gold)
    hat.cord([[s*13,102,120],[s*13,130,121],[0,113,124]],3,gold,6,5)
  }
  hat.gem(0,117,116,24,25,6,band,16,8)
  hat.mesh(head,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x27202a}))
}

// Foot contacts in metres from the stopped cab. Depth increases toward the
// hotel. Each shoe keeps its own heading until it lifts for the next step.
const marks=[
  [[0,0,1.33,2.52,-.44],[6.86,7.32,.91,2.24,-.75],[7.74,8.17,.25,1.56,-.23],
    [8.49,8.89,.815,2.12,-.99],[9.25,9.62,1.594,2.162,-1.34],[10.03,10.51,1.891,2.584,-1.975]],
  [[0,0,1.56,2.419,-.35],[7.32,7.74,.78,1.822,-.69],[8.17,8.49,.542,1.575,.013],
    [8.89,9.25,1.48,1.74,-.87],[9.63,10.03,1.955,2.128,-1.64],[10.51,10.89,1.96,2.342,-1.59]]
]
function step(t,path,foot){
  let i=0
  while(i<path.length-1&&t>=path[i+1][1])i++
  const a=path[i],b=path[i+1]||a
  const u=a===b?0:clamp((t-b[0])/(b[1]-b[0])),f=ease(u,0,1)
  foot.set(lerp(a[2],b[2],f),.075+.103*sin(PI*u),-lerp(a[3],b[3],f))
  return lerp(a[4],b[4],f)
}

export function hotelButler(scene,hinge,stop,solo){
  const actor=createActor(13,true),body=streetRig(actor)
  const {root,rig,head,trunk,frames,shadow}=body
  root.name='Meridian butler'
  rig.scale.setScalar(.001)
  livery(body)
  scene.add(root)
  shadow.position.y=5
  shadow.material.opacity=.54
  const soles=sides.map(()=>{
    const sole=shadow.clone()
    sole.material=shadow.material.clone()
    sole.scale.set(.32,.54,1)
    rig.add(sole)
    return sole
  })
  const feet=[new T.Vector3(),new T.Vector3()],angles=[0,0]
  const hip=new T.Vector3(),tip=new T.Vector3(),axis=new T.Vector3(),bend=new T.Vector3()
  const q=new T.Quaternion(),down=new T.Vector3(0,-1,0),up=T.Object3D.DEFAULT_UP
  const local=v=>v.sub(root.position).applyAxisAngle(up,-root.rotation.y).multiplyScalar(1000)
  // Solve the two rigid segments toward a planted heel or the moving grip.
  // Bend each knee forward and each elbow out and back.
  function solve(i,a,b){
    axis.subVectors(tip,hip)
    const d=min(a+b-.1,max(35,axis.length()))
    axis.normalize()
    const along=(d*d+a*a-b*b)/(2*d)
    bend.addScaledVector(axis,-bend.dot(axis)).normalize()
      .multiplyScalar(sqrt(max(0,a*a-along*along))).addScaledVector(axis,along)
    q.setFromUnitVectors(down,tip.copy(bend).normalize())
    frames[i].makeRotationFromQuaternion(q).setPosition(hip)
    hip.add(bend)
    q.setFromUnitVectors(down,axis.multiplyScalar(d).sub(bend).normalize())
    frames[i+1].makeRotationFromQuaternion(q).setPosition(hip)
  }
  return (t,cinematic,reduced)=>{
    root.visible=cinematic
    if(!cinematic)return
    const wave=(a,b,c,d)=>ease(t,a,b)-ease(t,c,d)
    const grip=wave(8.13,8.56,9.61,10.06)
    const bow=wave(11.28,11.97,12.13,12.94)+(solo?0:.48*wave(13.98,14.57,14.71,15.27))
    const welcome=wave(10.57,11.37,solo?13.05:14.96,solo?13.74:15.86)
    const gesture=wave(14.99,15.83,17.41,18.24)
    const face=-.54+.55*ease(t,7.68,8.51)-.98*ease(t,8.55,9.44)-.64*ease(t,9.62,10.38)
      -.27*ease(t,10.14,11.26)-.39*ease(t,16.7,18.4)
    root.rotation.y=face
    for(let j=0;j<2;j++)angles[j]=step(t,marks[j],feet[j])
    root.position.lerpVectors(feet[0],feet[1],.5)
    // Shift weight onto the trailing foot ahead of the door sweep.
    const shift=wave(8.32,8.54,9.6,9.95)
    root.position.x=lerp(root.position.x,.395+1.15*ease(t,8.57,9.58),shift)
    root.position.z=lerp(root.position.z,-1.548-.43*ease(t,8.67,9.32),shift)
    root.position.y=0
    const lift=feet[0].y+feet[1].y-.15
    let pelvis=890-103*grip
    for(let j=0;j<2;j++){
      const f=local(feet[j])
      pelvis=min(pelvis,f.y+sqrt(max(0,823**2-(f.x-sides[j]*87)**2-f.z**2)))
    }
    const stride=(feet[1].z-feet[0].z)/530
    const breathing=reduced?0:.013*sin(2.51*t)
    const lean=.026+breathing+.51*lift+(.592-.21*ease(t,9.14,9.52))*grip+bow*(reduced?.16:.32)
    actor.animate(t,0,false,false)
    trunk.rotation.set(lean,.085*stride,0,'YXZ')
    trunk.position.set(0,pelvis-900*cos(lean),-900*sin(lean))
    trunk.updateMatrix();frames[0].copy(trunk.matrix)
    head.rotation.set(.06+.12*grip+.095*bow-.55*lean+breathing,
      1.18*(1-ease(t,5.98,7.98))-.25*grip+.48*wave(9.87,10.79,11.2,12.23)
      +.5*wave(12.19,13.1,13.58,14.72)-.52*ease(t,16.9,18.52),-.028,'YXZ')
    for(let j=0;j<2;j++){
      const s=sides[j],leg=5+j*3,arm=1+j*2
      hip.set(s*87,pelvis,0);tip.copy(feet[j]);bend.set(s*.1,0,1)
      solve(leg,410,415)
      frames[leg+2].makeRotationY(angles[j]-face).setPosition(feet[j])
      const sole=soles[j]
      sole.position.set(0,0,55).applyMatrix4(frames[leg+2])
      sole.position.y=4
      sole.rotation.set(-PI/2,angles[j]-face,0,'YXZ')
      sole.material.opacity=.92*clamp(1-(feet[j].y-75)/109)
      hip.set(s*204,1377,-7).applyMatrix4(frames[0])
      tip.set(s*249,pelvis-151,44+s*155*stride)
      if(j===0){
        tip.lerp(axis.set(-383,1017,502),gesture)
        if(grip>0){
          // The palm sits 17 mm outside the nickel pull. Its fingers
          // curl around the bar as the coach door pivots outwards.
          axis.set(-.95,.855,-.089).applyQuaternion(hinge.quaternion).add(hinge.position)
          axis.y-=.125
          tip.lerp(local(axis),grip)
        }
      }else tip.lerp(axis.set(-28,1258,193).applyMatrix4(frames[0]),welcome)
      bend.set(s*.42,-1,-.87)
      solve(arm,301,331)
    }
    root.position.x+=stop
    root.position.z-=35.63
  }
}
