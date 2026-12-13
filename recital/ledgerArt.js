import * as T from 'three'
import {surface,radial,noise,oval,path,PI} from '../mystery/world/noirKit.js'
import {deskCat} from './nightWatch.js'

// Matching dies on the desk's brass fob and the three night books.
export function emblem(c,index,x,y,r,ink,paper){
  c.save();c.translate(x,y);c.scale(r,r)
  if(index===0){
    oval(c,0,0,.94,.94,ink)
    oval(c,.36,-.24,.8,.8,paper)
  }else if(index===1){
    for(let i=0;i<12;i++){
      path(c,[[-.072,.62],[0,1],[.072,.62]],ink)
      c.rotate(PI/6)
    }
    oval(c,0,0,.51,.51,ink)
  }else{
    const points=[]
    for(let j=0;j<10;j++){
      const a=j*PI/5,l=j%2?.425:1
      points.push([Math.sin(a)*l,-Math.cos(a)*l])
    }
    path(c,points,ink)
  }
  c.restore()
}
export function binding(k,mark,color){
  return k.print(256,512,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    c.strokeStyle='#c39752';c.lineWidth=4
    for(const r of [12,21])c.strokeRect(r,r,w-2*r,h-2*r)
    c.fillStyle=c.strokeStyle
    for(const y of [46,56,155,352,444,454])c.fillRect(14,y,w-28,4)
    c.fillStyle='#fde4a9';c.font='bold 29px Georgia'
    c.fillText('N I G H T',128,105)
    c.font='21px Georgia';c.fillText('REGISTER',128,134)
    c.font='bold 42px Georgia';c.fillText('1925',128,411)
    oval(c,128,250,79,79,'#d9ae62')
    oval(c,128,250,75,75,'#1c1419')
    emblem(c,mark,128,250,61,'#ffe3a5','#1c1419')
  })
}

export function deskToken(scene,mark){
  const group=new T.Group()
  scene.add(group)
  group.position.set(deskCat.x+.094,.789,3.221)
  const stamp=surface(384,384,(c,w,h)=>{
    radial(c,w/2,h/2,192,[[0,'#ffedbc'],[.74,'#d6933a'],[.92,'#ffdb8d'],[1,'#8c491a']])
    oval(c,192,192,161,161,'#30202a')
    oval(c,192,192,153,153,'#dfaf62')
    oval(c,192,192,149,149,'#192329')
    for(let i=0;i<24;i++)oval(c,192+Math.cos(i*PI/12)*135,192+Math.sin(i*PI/12)*135,3,3,'#f5d894')
    emblem(c,mark,192,192,101,'#ffdd83','#192329')
    let seed=1925
    noise(c,w,h,()=>((seed=seed*16807%2147483647)/2147483647),31)
  })
  const gold=new T.MeshPhongMaterial({color:0xd89742,shininess:49,specular:0xfce1a8})
  const fob=new T.Mesh(new T.CylinderGeometry(.094,.094,.013,48),gold)
  fob.rotation.x=PI/2
  const seal=new T.Mesh(new T.CircleGeometry(.093,48),new T.MeshBasicMaterial({map:stamp}))
  seal.position.z=.007
  const ribbon=new T.Mesh(new T.BoxGeometry(.046,.14,.01),new T.MeshPhongMaterial({color:0x7e1524}))
  ribbon.position.set(0,.082,-.011)
  const clip=new T.Mesh(new T.TorusGeometry(.022,.005,6,16),gold)
  clip.position.set(0,.097,.002)
  group.add(fob,seal,clip,ribbon)
  return (s,reduced)=>{
    group.rotation.z=reduced?0:s.view==='tag'?Math.sin(s.clock*6)*.14*Math.exp(-1.6*s.clock):0
    seal.material.color.setScalar(s.view==='tag'?1:s.dark?.46:.88)
  }
}

// Paw prints appear in sequence, turn at the actual doors and fade behind
// the cat. A little glow remains after the first pass.
export function pawTrail(scene){
  const map=surface(128,128,c=>{
    for(let i=0;i<4;i++){
      const a=i-1.5
      oval(c,64+23*a,25+8*a*a,10,16,'#a4ffb8',a*.22)
    }
    oval(c,64,79,29,23,'#a4ffb8')
    oval(c,43,91,16,15,'#a4ffb8')
    oval(c,85,91,16,15,'#a4ffb8')
  })
  const path=[[-1.98,3.69],[-3.3,4.94],[-7.7,5],[-9.69,4.37],[-9.69,1.18],[-12,1.14],[-12,-4.29],[-13.19,-5],[-15.9,-5]]
  const points=[]
  for(let n=1;n<path.length;n++){
    const [x,z]=path[n-1],dx=path[n][0]-x,dz=path[n][1]-z
    const angle=Math.atan2(-dx,-dz)
    const len=Math.ceil(Math.hypot(dx,dz)/.49)
    for(let j=0;j<len;j++){
      const d=points.length%2?.073:-.073
      points.push([x+dx*j/len+Math.cos(angle)*d,z+dz*j/len-Math.sin(angle)*d,angle])
    }
  }
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const tracks=new T.InstancedMesh(new T.PlaneGeometry(.135,.143),mat,points.length)
  const tmp=new T.Object3D(),c=new T.Color()
  points.forEach(([x,z,angle],i)=>{
    tmp.position.set(x,.032,z)
    tmp.rotation.set(-PI/2,angle,0,'YXZ')
    tmp.updateMatrix()
    tracks.setMatrixAt(i,tmp.matrix)
    tracks.setColorAt(i,c)
  })
  scene.add(tracks)
  return (s,reduced)=>{
    tracks.visible=s.stage===21&&s.cat.awake&&s.view==='walk'
    if(!tracks.visible)return
    const t=s.t-s.cat.leftAt
    for(let i=0;i<points.length;i++){
      const u=t-.146*i
      const strength=reduced?.4:u<0?0:.12+.73*Math.exp(-u*.72)
      tracks.setColorAt(i,c.setScalar(strength))
    }
    tracks.instanceColor.needsUpdate=true
  }
}
