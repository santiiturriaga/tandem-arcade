import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {TAU,rng,line,circle} from '../../lib/kit.js'
import {surface,walnut,leather,labSheet,studio,tarnish,twilight,print,hatching,casePaper} from './inspectKit.js'

const {PI,cos,sin}=Math
const brass=0xffbe59,bronze=0x975322,ebony=0x22171a
function put(root,obj,x=0,y=0,z=0,rz=0){
  root.add(obj);obj.position.set(x,y,z);obj.rotation.z=rz
  return obj
}
function plane(root,w,h,mat,...where){
  return put(root,new T.Mesh(new T.PlaneGeometry(w,h),mat),...where)
}
const paper=(map,color=0xffffff)=>new T.MeshLambertMaterial({map,color})
const disk=(r,d)=>new T.CylinderGeometry(r,r,d,60).rotateX(PI/2)
const ring=(r,t)=>new T.TorusGeometry(r,t,9,80)
function cast(path,depth,bevel){
  return new T.ExtrudeGeometry(path,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:10})
}
function wire(points,t,n=32){
  const spline=new T.CatmullRomCurve3(points.map(([x,y,z=0])=>new T.Vector3(x,y,z)))
  return new T.TubeGeometry(spline,n,t,7)
}
// Group small pieces with the same finish and planar-map their patina.
function chase(){
  const pieces=[]
  function add(g,color,x=0,y=0,z=0,rz=0){
    if(g.index)g=g.toNonIndexed()
    g.rotateZ(rz).translate(x,y,z)
    const p=g.attributes.position,uv=g.attributes.uv,l=p.count
    const shade=new T.Color(color),rgb=new Float32Array(3*l)
    for(let i=0;i<l;i++){
      shade.toArray(rgb,i*3)
      uv.setXY(i,.5+(p.getX(i)+.27*p.getZ(i))/460,.5+(p.getY(i)+.13*p.getZ(i))/460)
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    pieces.push(g)
  }
  function finish(root,mat,...where){
    const geo=mergeGeometries(pieces)
    for(const part of pieces)part.dispose()
    pieces.length=0
    return put(root,new T.Mesh(geo,mat),...where)
  }
  return {add,finish}
}
function materials(){
  const matcap=surface(256,256,studio),map=surface(512,512,tarnish)
  map.wrapS=map.wrapT=T.RepeatWrapping
  const metal=new T.MeshMatcapMaterial({matcap,map,vertexColors:true,bumpMap:map,bumpScale:.07})
  const ink=surface(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [k,a] of [[0,1],[.45,.9],[.69,.54],[1,0]])g.addColorStop(k,'rgba(5,1,6,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const shadow=(root,x,y,z,w,h,a,rz=0)=>plane(root,w,h,new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false,opacity:a}),x,y,z,rz)
  return {metal,shadow}
}
function magnifier(desk,m,form){
  const root=put(desk,new T.Group(),-289,-182,25,.47)
  m.shadow(root,0,-10,-10,233,233,.8)
  m.shadow(root,3,-166,-10,49,211,.8)
  const {add,finish}=chase()
  for(const [r,t,z,color] of [[80,6,0,bronze],[80,3,5,brass],[75,2,5,bronze],[74,1,6,brass],[85,1.5,3,brass]])add(ring(r,t),color,0,0,z)
  const handle=[[0,0],[9,0],[10,5],[8,14],[7,62],[9,92],[6,109],[0,109]]
  add(new T.LatheGeometry(handle.map(p=>new T.Vector2(...p)),28),ebony,0,-217)
  add(new T.CylinderGeometry(6,6,41,18),brass,0,-102)
  for(const [y,r,h,col] of [[88,10,7,bronze],[95,8,3,brass],[108,12,6,brass],[114,10,5,bronze],[118,11,3,brass],[204,11,3,brass],[211,11,7,bronze],[217,10,4,brass]])add(new T.CylinderGeometry(r,r,h,22),col,0,-y)
  finish(root,m.metal)
  // A second sampling of the sheet through the convex glass.
  const lens=new T.CircleGeometry(73,72),p=lens.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    lens.attributes.uv.setXY(i,.5+(x*.49-91)/375,.5+(y*.49-75)/490)
  }
  put(root,new T.Mesh(lens,paper(form,0xd3ecff)),0,0,1)
  const sheen=surface(180,180,c=>{
    const g=c.createRadialGradient(90,90,1,90,90,90)
    g.addColorStop(0,'#285d8305');g.addColorStop(.84,'#d7f3ff18');g.addColorStop(1,'#b2ddfbaf')
    circle(c,90,90,90,g)
    for(let i=0;i<3;i++)line(c,3+i*16,131,99+i*16,-4,'#fffde955',i===1?10:5)
  })
  put(root,new T.Mesh(new T.CircleGeometry(73,72),new T.MeshBasicMaterial({map:sheen,transparent:true,depthWrite:false})),0,0,6)
}
function lamp(desk,m){
  const root=put(desk,new T.Group(),-304,305,12,.22)
  m.shadow(root,6,-17,-5,256,256,.96)
  const {add,finish}=chase()
  for(const [z,r,h,col] of [[4,88,9,bronze],[10,86,4,brass],[14,80,6,ebony],[19,73,9,bronze],[23,68,5,brass],[26,64,5,ebony],[32,43,8,bronze],[43,31,11,brass],[100,14,118,bronze]]){
    add(disk(r,h),col,0,0,z)
    add(ring(r,2),brass,0,0,z+h*.5)
  }
  add(new RoundedBoxGeometry(314,88,51,4,22),0x11825e,0,4,150)
  add(new RoundedBoxGeometry(310,12,35,2,5),brass,0,-35,141)
  for(const s of [-1,1]){
    add(new RoundedBoxGeometry(10,90,50,2,5),bronze,s*139,4,150)
    add(new T.SphereGeometry(11,16,8),brass,s*158,1,146)
  }
  finish(root,m.metal)
  put(root,new T.Mesh(new RoundedBoxGeometry(285,16,23,3,7),new T.MeshBasicMaterial({color:0xfff7c1})),0,-44,133)
  const glow=surface(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,64)
    g.addColorStop(0,'#ffac46cd');g.addColorStop(.4,'#ff931d5c');g.addColorStop(1,'#ffa50000')
    circle(c,64,64,64,g)
  })
  plane(root,487,157,new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),0,-41,180)
}
function writingTable(scene,m){
  const desk=put(scene,new T.Group(),0,0,-320)
  desk.scale.setScalar(1.2)
  plane(desk,1690,1056,paper(surface(1536,960,walnut)),246,0,0,.052)
  const form=surface(375,490,labSheet,2)
  const page=paper(form,0xd3b590)
  for(const [x,y,a] of [[586,-64,-.15],[525,-22,.14],[-358,-169,.33],[-329,-131,.47]]){
    plane(desk,375,490,page,x,y,1+y*.003,a)
  }
  m.shadow(desk,4,-3,2,870,798,.84,-.05)
  const pad=put(desk,new T.Group(),0,0,5,-.055)
  put(pad,new T.Mesh(new RoundedBoxGeometry(612,547,8,2,6),paper(null,0x241311)))
  plane(pad,610,545,paper(surface(610,545,leather,2)),0,0,4.1)
  magnifier(desk,m,form)
  lamp(desk,m)
  const {add,finish}=chase()
  // Ebony fountain pen and its gold nib.
  const pen=put(desk,new T.Group(),78,-298,23,1.69)
  m.shadow(pen,-5,-2,-7,53,367,.82)
  add(new T.CylinderGeometry(10,12,211,22),ebony)
  for(const [y,r,h,col] of [[103,12,8,bronze],[96,12,2,brass],[-27,12,8,brass],[-33,12,2,bronze],[-100,10,7,brass],[-119,8,31,ebony],[-134,9,4,brass]])add(new T.CylinderGeometry(r,r,h,20),col,0,y)
  add(new RoundedBoxGeometry(5,87,4,1,2),brass,0,60,14)
  const nib=new T.Shape()
  nib.moveTo(-8,-136);nib.lineTo(-11,-149);nib.lineTo(0,-177);nib.lineTo(11,-149);nib.lineTo(8,-136)
  add(cast(nib,2,.9),brass);add(disk(2,2),ebony,0,-149,2.5)
  add(new T.BoxGeometry(.8,25,1),ebony,0,-161,3)
  finish(pen,m.metal)
  const twilightMap=surface(512,320,twilight)
  plane(desk,1536,960,new T.MeshBasicMaterial({map:twilightMap,transparent:true,depthWrite:false}),256,0,50)
  const shadows=[0,1,2].map(k=>{
    const map=surface(320,320,c=>{
      c.strokeStyle=c.fillStyle='#050207'
      c.filter='blur(12px)'
      if(k===0){
        c.lineWidth=44
        c.beginPath();c.arc(160,168,86,-PI-.55,.72);c.stroke()
      }else {
        const w=k===1?203:225,h=k===1?218:178
        c.fillRect(160-w/2,160-h/2,w,h)
      }
    })
    return plane(desk,640,640,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.91}),21,-26,12)
  })
  return shadows
}

// A broken band with a torn inner edge. All the ornament belongs to the rim,
// leaving the original device unidentifiable until the photographic clue.
function fragment(parent,m){
  const root=put(parent,new T.Group(),0,-31,0,-.33)
  const {add,finish}=chase(),r=rng(342)
  const a=-.44,b=PI+.84
  const radial=(r,t)=>[r*cos(t),r*sin(t)]
  const band=new T.Shape()
  band.absarc(0,0,236,a,b,false)
  for(let i=1;i<=10;i++)band.lineTo(...radial(236-i*10,b-.18*i/10+(r()-.5)*.12))
  for(let i=0;i<=48;i++)band.lineTo(...radial(135+r()*16,b-.25-i*(b-a-.44)/48))
  for(let i=0;i<10;i++)band.lineTo(...radial(143+i*9,a+.16-i*.016+(r()-.5)*.084))
  band.closePath()
  add(cast(band,23,3),0xbfbdb6,0,0,-13)
  const run=(radius,t,start,end,z,col)=>add(new T.TorusGeometry(radius,t,10,92,end-start),col,0,0,z,start)
  for(const [radius,t,start,end,col] of [[234,4,.025,.037,0xffffff],[226,2,.08,.09,0x5a574f],[218,2,.1,.1,0xffffff],[214,1.5,.11,.11,0x393334],[170,2,.15,.18,0x5d5245],[166,3,.16,.18,0xffffff],[156,2.7,.2,.21,0x827c72]]){
    run(radius,t,a+start,b-end,13,col)
  }
  for(let i=0;i<83;i++){
    const t=a+.12+i*(b-a-.26)/82
    add(new T.SphereGeometry(4.4,8,5),0xfbfaf4,...radial(224,t),14)
  }
  for(let i=0;i<19;i++){
    const t=a+.208+i*(b-a-.46)/18
    const [x,y]=radial(192,t)
    add(new T.BoxGeometry(29,29,3),0x544e43,x,y,13,t+PI/4)
    const facet=new T.OctahedronGeometry(17).scale(1,1,.54)
    add(facet,0xfffcf3,x,y,15,t)
    if(i===18)continue
    const k=t+(b-a-.46)/36
    add(new T.SphereGeometry(3.8,9,5),0xfffffc,...radial(192,k),14)
    for(const [radius,sz] of [[178,3.2],[207,3.2]])add(disk(sz,2),0x514738,...radial(radius,k),13.3)
  }
  const finishMetal=m.metal.clone()
  finish(root,finishMetal)
  return finishMetal
}

function relief(photo,oak){
  const root=put(photo,new T.Group(),oak?5:0,oak?26:29,2,oak?-.4:.24)
  const {add,finish}=chase()
  const body=new T.Shape()
  if(oak){
    body.moveTo(0,170)
    const lobes=[
      [22,170,37,151,25,114],[23,98,35,95,49,110],
      [81,139,108,93,76,71],[43,48,49,31,77,44],
      [128,70,128,7,85,-8],[48,-24,54,-39,74,-34],
      [112,-26,103,-75,58,-82],[34,-86,42,-99,58,-98],
      [86,-98,65,-140,13,-133],[9,-133,5,-132,0,-130]
    ]
    for(const p of lobes)body.bezierCurveTo(...p)
    for(let i=lobes.length-1;i>=0;i--){
      const [a,b,c,d]=lobes[i],prev=lobes[i-1]
      body.bezierCurveTo(-c,d,-a,b,prev?-prev[4]:0,prev?prev[5]:170)
    }
    for(const s of [-1,1])for(const [x,y,k] of [[72,99,45],[95,23,-31],[80,-56,-87],[50,-113,-119]]){
      add(wire([[0,k],[s*x*.48,k+.3*(y-k)],[s*x,y]],2.1,16),0x645f58,0,0,13)
      add(wire([[0,k],[s*x*.48,k+.3*(y-k)],[s*x,y]],1.3,16),0xfffefe,0,3,13)
    }
    add(wire([[-16,-179],[0,-128],[0,65],[0,144]],4.5),0xfffcf4,0,0,14)
  }else{
    // Scythe-shaped primaries, short bill and a deep fork in the tail.
    body.moveTo(167,13)
    body.lineTo(146,23);body.bezierCurveTo(130,48,106,51,76,37)
    body.bezierCurveTo(38,99,-27,150,-119,167)
    body.bezierCurveTo(-96,147,-64,119,-44,83)
    for(const [x,y] of [[-58,84],[-32,54],[-42,55],[-16,29],[-27,31],[-7,9]])body.lineTo(x,y)
    body.bezierCurveTo(-46,-5,-112,25,-159,42)
    body.quadraticCurveTo(-122,8,-79,-14)
    body.quadraticCurveTo(-139,-42,-176,-83)
    body.quadraticCurveTo(-72,-41,-8,-38)
    body.lineTo(-27,-59);body.lineTo(-13,-57);body.lineTo(-45,-83);body.lineTo(-32,-82)
    body.lineTo(-60,-104);body.lineTo(-50,-102)
    body.quadraticCurveTo(-75,-126,-101,-148)
    body.bezierCurveTo(-36,-136,46,-99,78,-33)
    body.bezierCurveTo(140,-18,135,4,146,8)
    body.closePath()
    add(disk(6,3),0x1d1e23,126,22,13)
    add(disk(1.7,1),0xffffff,128,24,15)
    for(let i=0;i<3;i++){
      add(wire([[55-i*15,23],[15-i*10,80-i*14],[-65+i*14,141-i*20]],1.9),0x656467,0,0,13)
      add(wire([[52-i*14,-21],[14-i*13,-79+i*16],[-69+i*16,-132+i*21]],1.9),0x656467,0,0,13)
    }
    add(wire([[-37,-19],[42,-6],[84,8],[105,24]],2.4),0x656467,0,0,13)
  }
  add(cast(body,9,3.7),0xfffdf2)
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:surface(460,460,(c,r)=>hatching(c,r,oak),2)})
  finish(root,mat)
  // A narrow contact shadow seats the raised tracing on the black print.
  put(root,new T.Mesh(new T.ShapeGeometry(body),paper(null,0x07080c)),6,-9,-1)
  return root
}
function printMount(parent){
  put(parent,new T.Mesh(new RoundedBoxGeometry(454,495,3,1,1.4),paper(null,0xd5b98f)),0,0,-1.9)
  plane(parent,454,495,paper(surface(454,495,print,2)))
  const leaf=relief(parent,true),bird=relief(parent,false)
  return {leaf,bird}
}
function dossier(parent,m){
  const paperMap=surface(506,398,null,2)
  const back=new T.Mesh(new RoundedBoxGeometry(508,399,6,2,2),paper(null,0x78372d))
  put(parent,back,-4,-2,-6,-.042)
  put(parent,new T.Mesh(new T.BoxGeometry(501,396,2),paper(null,0xd5b381)),7,1,-2,.032)
  const sheet=plane(parent,506,398,paper(paperMap))
  const {add,finish}=chase()
  add(wire([[-168,171],[-168,200],[-177,207],[-185,199],[-185,132],[-177,123],[-169,129],[-169,190],[-176,195],[-180,189],[-180,145]],1.5,66),0xffdf96,0,0,2,-.07)
  finish(parent,m.metal,-58,-9)
  // An irregular pool of sealing wax, knotted cord, and stamped initials.
  const seal=put(parent,new T.Group(),183,-133,2.5,-.21)
  m.shadow(seal,4,-5,-1,98,97,.8)
  const wax=new T.Shape()
  for(let i=0;i<72;i++){
    const a=TAU*i/72,r=34+sin(3*a)*1.9+cos(7*a)*1.4+sin(a*17)*.55
    if(!i)wax.moveTo(r,0)
    else wax.lineTo(r*cos(a),r*sin(a))
  }
  wax.closePath()
  const dye=new T.MeshPhongMaterial({color:0xb22121,specular:0x875148,shininess:19})
  put(seal,new T.Mesh(cast(wax,5,2),dye))
  put(seal,new T.Mesh(ring(27,3.4),dye),0,0,7)
  const stamp=surface(128,128,c=>{
    circle(c,64,64,64,'#871719')
    circle(c,64,64,55,null,'#c64334',3)
    c.font='italic bold 61px Georgia';c.textAlign='center'
    c.fillStyle='#5e1115';c.fillText('III',63,86)
    c.fillStyle='#c2382e';c.fillText('III',65,83)
  })
  put(seal,new T.Mesh(new T.CircleGeometry(24,48),paper(stamp)),0,0,7.3)
  for(const s of [-1,1]){
    const cord=wire([[0,5,0],[s*27,-22,0],[s*27,-53,-1],[s*40,-76,-2]],2.3)
    put(seal,new T.Mesh(cord,paper(null,0x8c2624)))
  }
  return sheet.material.map
}

export function createInspection(){
  // A world unit projects to one design pixel at the inspection plane.
  // The optical centre sits over the evidence even on an off-centre layout.
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(360/PI*Math.atan(360/1600),16/9,10,3300)
  camera.setViewOffset(1280,720,245,-5,1280,720)
  scene.background=new T.Color(0x130f13)
  const m=materials(),shadows=writingTable(scene,m)
  const light=put(scene,new T.PointLight(0xffc175,109000,1090,2),-264,288,-35)
  put(scene,new T.DirectionalLight(0xfff2d9,2.25),-4,7,9)
  put(scene,new T.DirectionalLight(0xa7ccff,1.38),5,-2,3)
  scene.add(new T.HemisphereLight(0xfff9e1,0xacaac6,.72))
  const evidence=put(scene,new T.Group())
  const exhibits=[0,1,2].map(()=>put(evidence,new T.Group()))
  const rim=fragment(exhibits[0],m),photo=printMount(exhibits[1]),record=dossier(exhibits[2],m)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let lastCase
  const roll=[.04,-.066,.034]
  function update(s,info){
    const k=Math.min(2,s.index),t=reduced?0:s.clock,shade=shadows[k]
    for(let i=0;i<3;i++)exhibits[i].visible=shadows[i].visible=i===k
    if(k===0)rim.color.set(info.metal==='Brass'?0xffbd54:0xe6f3ff).multiplyScalar(1.57)
    if(k===1){photo.leaf.visible=info.emblem==='Oak leaf';photo.bird.visible=!photo.leaf.visible}
    if(k===2&&lastCase!==info.object){casePaper(record,info);lastCase=info.object}
    const f=reduced?0:Math.exp(-5.5*t),yaw=(s.examYaw||0)+.047*sin(t*.68)+.14*f,tilt=(s.examTilt||0)+.025*sin(t*.95)-.17*f
    camera.position.z=1600+f*174
    evidence.rotation.set(tilt,yaw,roll[k]+.01*sin(t*.54),'YXZ')
    evidence.position.y=2.5*sin(t*.69)-f*14
    shade.scale.set(1-.3*Math.abs(yaw),1-.24*Math.abs(tilt),1)
    shade.rotation.z=evidence.rotation.z
    shade.position.x=21+yaw*25
    light.intensity=109000+1300*sin(t*2)
  }
  return {scene,camera,update}
}
