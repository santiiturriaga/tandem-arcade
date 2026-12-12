import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {circle,line,rect,TAU} from '../../lib/kit.js'
import {surface,studio,leather,labSheet,twilight} from './inspectKit.js'

const half=Math.PI/2
const basic=(map,transparent=false)=>new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent})
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,material)
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
function card(parent,w,h,material,...position){
  return mesh(parent,new T.PlaneGeometry(w,h),material,...position)
}
function type(c,text,x,y,font,color='#2a1710'){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=font
  c.fillText(text,x,y)
}

// Both the floor decal and the lifted impression use this same contact mask.
// The toe and heel land at 24 and 488 on the 512-unit sheet.
function tread(c,r){
  const sole=new Path2D('M102 24 C48 24 27 76 27 130 C27 202 80 223 90 284 Q94 302 110 302 L193 291 Q211 289 221 212 C245 88 174 24 102 24 Z M86 335 Q141 318 201 325 C210 422 206 488 137 488 C64 488 63 414 86 335 Z')
  c.save()
  c.fillStyle='#6e411d46';c.shadowColor='#674229a9';c.shadowBlur=9;c.fill(sole)
  c.shadowBlur=0;c.clip(sole)
  c.strokeStyle='#563321';c.lineWidth=13;c.stroke(sole)
  c.fillStyle='#3a231a'
  c.fill(new Path2D('M13 0H240V98Q117 13 13 94Z M53 452 Q135 420 220 459V510H53Z'))
  c.lineJoin='round'
  for(let i=0;i<9;i++){
    const y=57+i*27,x=111+i*3
    c.lineWidth=16;c.strokeStyle=i%3?'#3e241a':'#50301e'
    c.beginPath();c.moveTo(x-52,y+23);c.lineTo(x,y);c.lineTo(x+52,y+23);c.stroke()
    for(const s of [-1,1]){
      c.save();c.translate(x+s*61,y+16);c.scale(s,1)
      c.fill(new Path2D('M0 1L12 -5L61 7V26L8 17L0 14Z'))
      c.restore()
    }
  }
  for(let i=0;i<4;i++){
    const y=330+i*28
    for(const s of [-1,1]){
      c.save();c.translate(140,y);c.scale(s,1)
      c.fill(new Path2D('M4 6L28 0L34 12L83 4V23L32 30L23 20L4 25Z'))
      c.restore()
    }
  }
  // Interrupt the ridges where the boot slipped. Leave the outer mud flecks
  // separate from the ridges so individual grains survive the close view.
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<4300;i++){
    const x=r()*256,y=r()*512
    circle(c,x,y,.2+r()**5*2.8,i%4?'#0006':'#000d')
  }
  c.restore()
  for(let i=0;i<1900;i++){
    const x=r()*256,y=r()*512,inside=c.isPointInPath(sole,x*c.canvas.width/256,y*c.canvas.height/512)
    if(!inside&&r()>.22)continue
    circle(c,x,y,.22+r()**7*2.6,['#1e0d0c9c','#8a5326a8','#eeaf656b'][i%3])
  }
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<680;i++){
    const x=r()*256,y=r()*512,a=2+r()**3*18
    const grit=c.createRadialGradient(x,y,0,x,y,a)
    grit.addColorStop(0,i%2?'#130607b3':'#a46731a3');grit.addColorStop(1,'#64341b00')
    rect(c,x-a,y-a,2*a,2*a,grit)
  }
  c.globalCompositeOperation='source-over'
}

function tent(c,number){
  const gold=c.createLinearGradient(0,0,0,192)
  gold.addColorStop(0,'#ffef95');gold.addColorStop(.12,'#ffd849');gold.addColorStop(1,'#df8214')
  rect(c,0,0,224,192,gold)
  c.strokeStyle='#512a11';c.lineWidth=3;c.strokeRect(9,10,206,173)
  type(c,'E V I D E N C E',112,31,'bold 19px Arial')
  type(c,String(number).padStart(2,'0'),112,111,'900 124px Arial')
  for(let i=0;i<10;i++)rect(c,13+20*i,170,10,9,'#341b0d')
}

export function makePrints(size,number=6){
  const root=new T.Group()
  root.name='Muddy footprints'
  const mud=basic(surface(256,512,tread),true)
  const length=size*.0078*512/464
  const wash=surface(512,512,c=>{
    const g=c.createRadialGradient(256,256,5,256,256,254)
    g.addColorStop(0,'#ffca799c');g.addColorStop(.55,'#f6bd7254');g.addColorStop(1,'#f5ba7500')
    rect(c,0,0,512,512,g)
    c.filter='blur(9px)';rect(c,330,184,123,94,'#1c0805cf',9)
  })
  card(root,1.18,1.18,basic(wash,true),0,.018,0).rotation.x=-half
  for(const side of [-1,1]){
    const mark=card(root,length/2,length,mud,side*.112-.058,.02,-side*.181)
    mark.rotation.set(-half,0,-.22*side-.13)
    mark.scale.x=side
    mark.renderOrder=1
  }
  const stand=new T.Group()
  stand.position.set(.297,.012,-.062);stand.rotation.y=-.18;root.add(stand)
  const face=basic(surface(224,192,c=>tent(c,number),2))
  const edge=new T.MeshBasicMaterial({color:0xd27915})
  for(const s of [-1,1]){
    const wing=mesh(stand,new RoundedBoxGeometry(.27,.232,.009,1,.003),edge,0,.104,s*.053)
    wing.rotation.x=-s*.48
    const decal=card(stand,.266,.228,face,0,.106,s*.058)
    decal.rotation.set(-.48,s===1?0:Math.PI,0,'YXZ')
  }
  const update=()=>{}
  return {root,update,animate:update}
}

function transfer(c,r){
  const g=c.createRadialGradient(147,203,20,150,235,340)
  g.addColorStop(0,'#fff5d9');g.addColorStop(.78,'#e5c89d');g.addColorStop(1,'#ac774c')
  rect(c,0,0,278,486,g)
  for(let x=13;x<273;x+=9)line(c,x,9,x,477,'#22475829',.65)
  for(let y=12;y<468;y+=9)line(c,8,y,270,y,'#22475829',.65)
  for(let i=0;i<9500;i++)rect(c,r()*278,r()*486,r()*2,1,i%2?'#5e301a18':'#f9e9c52b')
  c.strokeStyle='#673f25';c.strokeRect(6,6,266,474)
  line(c,7,453,271,453,'#73451f',1.5)
  type(c,'R I G H T     /     I M P R E S S I O N',124,468,'bold 10px Georgia')
  for(const x of [19,259])for(const y of [21,435]){
    circle(c,x,y,6,null,'#6b4936')
    line(c,x-9,y,x+9,y,'#6b4936');line(c,x,y-9,x,y+9,'#6b4936')
  }
}

function rule(c,r){
  const g=c.createLinearGradient(0,0,60,0)
  for(const [at,col] of [[0,'#99612e'],[.1,'#efca7e'],[.7,'#ffde94'],[1,'#ad6f36']])g.addColorStop(at,col)
  rect(c,0,0,60,486,g)
  for(let i=0;i<850;i++)line(c,r()*60,0,r()*60,486,'#754b2309',.3)
  // The fixed heel is zero. Every full division is one EU size.
  for(let i=0;i<=48;i++){
    const y=453-9*i
    line(c,0,y,i%2?12:24,y,'#3d2718',i%2?.9:1.6)
    if(i)line(c,0,y+4.5,6,y+4.5,'#3d2718',.7)
    if(i%2===0)type(c,String(i),38,y,'bold 13px Arial')
  }
  type(c,'EU',30,466,'bold 15px Georgia')
}

function readout(c,size){
  rect(c,0,0,106,81,'#641f19')
  c.lineWidth=1.4;c.strokeStyle='#f5c66e';c.strokeRect(4,4,98,73)
  type(c,'EU   SIZE',53,18,'bold 14px Georgia','#ffdb88')
  type(c,String(size),53,52,'bold 51px Arial','#fff5d9')
}

export function printInspection(size){
  const root=new T.Scene()
  const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(360/1600),16/9,10,3300)
  camera.setViewOffset(1280,720,265,18,1280,720)
  camera.position.z=1600
  root.background=new T.Color(0x231718)
  const hide=basic(surface(610,545,leather))
  const desk=card(root,1792,1064,hide,290,0,-350)
  desk.rotation.z=-.065
  const sheet=basic(surface(375,490,labSheet))
  for(const [x,y,z,a] of [[-315,-66,-344,.27],[490,3,-342,-.26],[495,28,-337,.15]]){
    card(root,464,606,sheet,x,y,z).rotation.z=a
  }
  card(root,1824,1140,basic(surface(512,320,twilight),true),302,0,-325)
  const shade=card(root,768,835,basic(surface(320,352,c=>{
    c.filter='blur(14px)';rect(c,29,28,262,296,'#0c0605ee',12)
  }),true),19,-20,-302)
  const board=new T.Group()
  board.name='Footwear gauge'
  root.add(board)
  const brass=new T.MeshMatcapMaterial({matcap:surface(256,256,studio),color:0xffbf65})
  const wood=new T.MeshLambertMaterial({color:0x643623})
  const box=(w,h,d,mat,x,y,z,rad=1)=>mesh(board,new RoundedBoxGeometry(w,h,d,1,rad),mat,x,y,z)
  box(454,518,18,wood,0,0,-14,8)
  box(450,514,5,brass,0,0,-5,2)
  box(444,508,7,wood,0,0,-3,3)
  card(board,440,504,hide,0,0,1)
  card(board,278,486,basic(surface(278,486,transfer,2)),-71,0,2)
  box(61,488,8,brass,72,0,6,2)
  card(board,60,486,basic(surface(60,486,rule,3)),72,0,10.1)

  // Sample the mud mask into a shallow relief. Actual deposits catch the
  // raking light as the player tilts the gauge, while the paper stays flat.
  const map=surface(256,512,tread,2),length=9*size
  const pixels=map.image.getContext('2d').getImageData(0,0,512,1024).data
  const g=new T.PlaneGeometry(length*256/464,length*512/464,96,192)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=Math.round((i%97)*511/96),y=Math.round(Math.floor(i/97)*1023/192)
    pos.setZ(i,2.6*pixels[(x+512*y)*4+3]/255)
  }
  g.computeVertexNormals()
  mesh(board,g,new T.MeshPhongMaterial({map,transparent:true,depthWrite:false,shininess:11,specular:0x21150a}),-83,-210+length/2,2.3)
  box(226,7,8,brass,-71,-214,7)
  const toe=length-210
  box(222,5,7,brass,-69,toe+2.5,8)
  box(5,464,8,brass,155,0,7)
  box(115,90,15,brass,152,toe,17,5)
  card(board,106,81,basic(surface(106,81,c=>readout(c,size),3)),152,toe,24.6)
  const pointer=card(board,63,23,basic(surface(63,23,c=>{
    c.fillStyle='#921d12'
    c.fill(new Path2D('M0 11.5L20 5V10H26V13H20V18Z M49 11.5L63 2V21Z'))
  },3),true),72,toe,17)
  pointer.renderOrder=1
  for(const y of [-229,228]){
    mesh(board,new T.CylinderGeometry(8,8,5,24).rotateX(half),brass,155,y,12)
    box(10,1.7,1,wood,155,y,14.6).rotation.z=.64
  }
  const key=new T.DirectionalLight(0xffdfb9,2.4)
  key.position.set(-5,8,6)
  root.add(key,new T.HemisphereLight(0xfff3d7,0xbcc8f9,1.5))
  function update(s,reduced){
    const t=reduced?0:s.clock||0
    const yaw=(s.examYaw||0)*.78+.03*Math.sin(t*.63)
    const tilt=(s.examTilt||0)*.82+.024*Math.sin(t*.77)
    board.rotation.set(tilt,yaw,.04+.008*Math.sin(t*.48),'YXZ')
    shade.scale.set(Math.cos(yaw),Math.cos(tilt),1)
    shade.rotation.z=board.rotation.z
  }
  return {root,camera,update}
}
