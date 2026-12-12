import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {surface,cabinet,laneArt,hud,impacts,rails,posts} from '../games/pinball.js'
import {circle,TAU} from '../lib/kit.js'

export function createScene(T,renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,16/9,5,3100)
  const distance=360/Math.tan(16*Math.PI/180)
  camera.position.set(0,-distance*.37,distance*Math.sqrt(1-.37*.37))
  camera.lookAt(0,0,0);camera.updateMatrixWorld(true)
  const field=document.createElement('canvas');field.width=1920;field.height=1080
  const art=field.getContext('2d')
  art.scale(1.5,1.5);surface(art)
  const decal=new T.CanvasTexture(field)
  decal.colorSpace=T.SRGBColorSpace;decal.anisotropy=4
  scene.background=new T.Color('#170f2b')
  const group=parent=>{const g=new T.Group();parent.add(g);return g}
  const mat=(color,roughness=.31,metalness=.43)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const lit=(color)=>new T.MeshBasicMaterial({color})
  const chrome=mat(0xb4c3e0,.22,.72),dark=mat(0x211737,.24,.38),bright=lit(0xf2fcff)
  const pink=lit('#ff4e9a'),cyan=lit('#71fcff')
  const metal=mat(0x784986),midnight=mat(0x262039)
  const mesh=(g,m,parent,x=0,y=0,z=0)=>{
    const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj
  }
  const light=(x,y,z,col,power)=>{
    const l=new T.PointLight(col,power,780,2)
    l.position.set(x,y,z);scene.add(l);return l
  }
  const environment=document.createElement('canvas');environment.width=512;environment.height=256
  const ctx=environment.getContext('2d')
  ctx.fillStyle='#171022';ctx.fillRect(0,0,512,256)
  for(let i=0;i<12;i++){
    ctx.fillStyle=['#fe79ff','#256de6','#cefaff','#ffc5da'][i%4]
    ctx.fillRect(i*43,28,(i%3+1)*8,128+(i%2)*41)
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,35,512,21)
  const reflections=new T.CanvasTexture(environment)
  reflections.mapping=T.EquirectangularReflectionMapping
  reflections.colorSpace=T.SRGBColorSpace
  scene.environment=reflections
  const shaft=new T.DirectionalLight(0xc8ddff,1.48);shaft.position.set(1,3,6);scene.add(shaft)
  scene.add(new T.HemisphereLight(0xaea4ff,0x2043dd,.72))
  light(-300,20,148,0x00caff,72500);light(300,20,148,0xff2c91,72500)
  const flash=light(0,0,55,0xffca62,0)
  const board=group(scene)
  mesh(new T.PlaneGeometry(2000,1600),mat(0x1a0c29),board,0,0,-30)
  mesh(new T.PlaneGeometry(1280,720),new T.MeshBasicMaterial({map:decal}),board)
  function disk(parent,x,y,z,r,h,surface){
    const obj=mesh(new T.CylinderGeometry(r,r,h,40),surface,parent,x,y,z)
    obj.rotation.x=Math.PI/2;return obj
  }
  function halo(parent,x,y,z,r,w,m){return mesh(new T.TorusGeometry(r,w,7,40),m,parent,x,y,z)}
  const fixture=group(board)
  for(const [x,y,u,v,spring] of rails){
    const a=Math.atan2(y-v,u-x),d=Math.hypot(u-x,v-y)
    const xc=(x+u)/2-640,yc=360-(y+v)/2
    const neon=spring?pink:cyan
    for(const [w,h,z,m] of [[20,24,12,midnight],[19,5,24,chrome],[10,6,27,metal],[4,3,31,neon]]){
      const obj=mesh(new RoundedBoxGeometry(d+12,w,h,2,2),m,fixture,xc,yc,z);obj.rotation.z=a
    }
    if(d>60)for(const t of [.11,.89]){
      disk(fixture,x+(u-x)*t-640,360-y-(v-y)*t,32,4,2,chrome)
    }
  }
  const bumpers=posts.map(([x,y,r,col],i)=>{
    const body=group(board);body.position.set(x-640,360-y,0)
    disk(body,0,0,7,r+8,11,dark)
    disk(body,0,0,16,r-2,15,chrome)
    halo(body,0,0,13,r,4,lit(col))
    halo(body,0,0,22,r,2,metal)
    const cap=group(body)
    disk(cap,0,0,25,r-2,8,lit(col))
    disk(cap,0,0,32,r-6,7,midnight)
    halo(cap,0,0,36,r-9,2,lit(col))
    const badge=new T.Shape()
    for(let j=0;j<10;j++){
      const a=j*TAU/10+Math.PI/2,b=(j%2?.22:.54)*r
      if(j)badge.lineTo(b*Math.cos(a),b*Math.sin(a));else badge.moveTo(b*Math.cos(a),b*Math.sin(a))
    }
    mesh(new T.ShapeGeometry(badge),bright,cap,0,0,36)
    for(let k=0;k<8;k++){
      const a=k*TAU/8
      disk(fixture,x-640+(r+9)*Math.cos(a),360-y+(r+9)*Math.sin(a),6,2.6,3,bright)
    }
    return cap
  })
  const paddles=[0,1].map(i=>{
    const base=group(board);base.position.set(i?162:-162,-230,0)
    const l=i?pink:cyan
    mesh(new RoundedBoxGeometry(164,33,22,4,11),dark,base,69,0,13)
    mesh(new RoundedBoxGeometry(164,29,13,4,8),l,base,69,0,21)
    mesh(new RoundedBoxGeometry(146,14,8,3,4),chrome,base,72,0,27)
    disk(base,0,0,18,23,30,metal)
    halo(base,0,0,33,19,3,l)
    disk(base,0,0,33,11,6,chrome)
    mesh(new T.BoxGeometry(13,2,2),dark,base,0,0,36)
    return base
  })
  // Batch fixed trim by finish.
  for(const m of new Set(fixture.children.map(o=>o.material))){
    const geo=fixture.children.filter(o=>o.material===m).map(o=>{
      o.updateMatrix()
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
      return g.applyMatrix4(o.matrix)
    })
    mesh(mergeGeometries(geo),m,board);geo.forEach(g=>g.dispose())
  }
  fixture.clear()
  const balls=[0,1].map(()=>mesh(new T.SphereGeometry(16,28,18),mat(0xf4fbff,.055,.93),scene))
  const q=new T.Vector3()
  const project=(x,y,z)=>{
    q.set(x-640,360-y,z).project(camera)
    return [640+640*q.x,360-360*q.y]
  }
  return {scene,dispose(){reflections.dispose()},draw(s,view,c){
    const t=s.t
    const wobble=s.shake*Math.sin(t*139)*38
    camera.position.x=wobble
    camera.updateMatrixWorld(true)
    bumpers.forEach((p,i)=>{
      p.position.z=-s.posts[i]*21;p.rotation.z=.38*Math.sin(t*1.8+i)+s.posts[i]*2
    })
    paddles.forEach((p,i)=>p.rotation.z=i?Math.PI+s.flip[i].a:-s.flip[i].a)
    balls.forEach((o,i)=>{
      const b=s.balls[i];o.visible=!!b
      if(b)o.position.set(b.x-640,360-b.y,18)
    })
    const ev=s.fx[s.fx.length-1]
    if(ev){flash.position.set(ev[0]-640,360-ev[1],59);flash.color.set(ev[3]);flash.intensity=Math.max(0,.33-(t-ev[2]))*61000}
    else flash.intensity=0
    renderer.render(scene,camera)
    c.save();c.lineCap='round';c.lineJoin='round'
    cabinet(c,s,t,false)
    for(let i=0;i<2;i++){
      const x=i?874:406,[u,v]=project(x,165,2)
      c.save();c.translate(u-x,v-165);laneArt(c,s,i,t,false);c.restore()
    }
    for(const [x,y,at,col,n] of s.fx){
      const [u,v]=project(x,y,24);impacts(c,u,v,t-at,col,n,false)
    }
    for(const b of s.balls){
      for(let j=0;j<b.trail.length-2;j++){
        const [u,v]=project(...b.trail[j],18),f=j/13
        c.globalAlpha=f*.61;circle(c,u,v,f*11,'#77dcff')
      }
      c.globalAlpha=1
      const [x,y]=project(b.x,b.y,18);circle(c,x,y,16,null,'#d5f7ff',1.2)
      circle(c,x-5,y-6,3.5,'white')
    }
    hud(c,s)
    c.restore()
  }}
}
