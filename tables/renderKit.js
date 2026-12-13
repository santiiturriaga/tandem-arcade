import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {surface,radial,noise,path} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'

export const pi=Math.PI, sides=[-1,1], tau=2*pi
export const range=n=>Array.from({length:n},(_,i)=>i)
export const mix=T.MathUtils.lerp, ease=(t,a=0,b=1)=>T.MathUtils.smoothstep(t,a,b)
export const material=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.48,fog:false,...opts})
export const ink=(color,opts={})=>new T.MeshBasicMaterial({color,fog:false,...opts})
export function group(root,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  root.add(g)
  return g
}
export function mesh(root,g,m,x=0,y=0,z=0,cast=false) {
  const obj=new T.Mesh(g,m)
  obj.position.set(x,y,z)
  obj.castShadow=cast
  obj.receiveShadow=!m.isMeshBasicMaterial
  root.add(obj)
  return obj
}
export function box(root,m,x,y,z,w,h,d,r=0,cast=false) {
  return mesh(root,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,cast)
}
export function top(root,m,x,y,z,w,d=w) {
  const obj=mesh(root,new T.PlaneGeometry(w,d),m,x,y,z)
  obj.rotation.x=-pi/2
  return obj
}
export function cylinder(root,m,x,y,z,r,h,cast=false){
  return mesh(root,new T.CylinderGeometry(r,r,h,48),m,x,y,z,cast)
}
export function ring(root,m,x,y,z,r,w=.015){
  const obj=mesh(root,new T.TorusGeometry(r,w,8,48),m,x,y,z)
  obj.rotation.x=-pi/2
  return obj
}
export function badge(c,x,y,r,n=4,inner=.34,color='#ffde89',angle=0) {
  path(c,range(n*2).map(i=>{
    const a=i*pi/n+angle, d=i%2 ? r*inner : r
    return [x+d*Math.sin(a),y-d*Math.cos(a)]
  }),color)
}

// Flow each fiber around the same knots before adding the smaller grain.
function timber(){
  const rand=rng(787)
  return surface(1536,1024,(c,w,h)=>{
    c.fillStyle='#ffefdc'
    c.fillRect(0,0,w,h)
    const knots=range(7).map(()=>[rand()*w,rand()*h,rand()*38+16])
    for(let i=0;i<4200;i++){
      const y=rand()*(h+60)-30,phase=rand()*6
      c.beginPath()
      for(let x=0;x<=w;x+=8) {
        let v=y+Math.sin(x*.013+y*.03)*3+Math.cos(x*.005+y*.008)*8
        for(const [kx,ky,r] of knots){
          const d=(y-ky)/r
          if(Math.abs(d)<3) v+=Math.tanh(6*d)*r*Math.exp(-d*d-((x-kx)/(4*r))**2)
        }
        c.lineTo(x,v+Math.cos(phase+x*.03)*2+rand())
      }
      c.strokeStyle='rgba(71,19,7,'+(.023+rand()**4*.21)+')'
      c.lineWidth=.5+rand()**7*5
      c.stroke()
    }
    noise(c,w,h,rand,16)
  })
}

const styles={
  chess:[0x934a2c,0x064b59,0x32bbb6],
  draughts:[0x9b5035,0x162b45,0xa73533],
  four:[0x9a493a,0x1d1a2b,0xe68740],
  words:[0xb5603e,0x124641,0x67c1a1],
  cards:[0x814634,0x115051,0x84cfc2],
  fleet:[0xbb7442,0x103450,0x69d6e5]
}
export function furniture(root,id) {
  const [stain,tint,accent]=styles[id]
  const grain=timber()
  const wood=material(stain,{map:grain,roughness:.4})
  const rim=material(0x361920,{map:grain})
  const gold=material(0xf2b85c,{metalness:.3,roughness:.28})
  const enamel=material(tint,{roughness:.36})
  const shade=ink(0x1b0705,{transparent:true,opacity:.67,depthWrite:false,
    map:surface(128,128,c=>radial(c,64,64,64,[[0,'#fff'],[.48,'#ffffffcc'],[.8,'#ffffff38'],[1,'#ffffff00']]))})
  const table=id==='four' ? 0 : -.16
  const base=id==='four'?group(root):root
  if(id==='four')base.scale.set(1.13,1,1.08)
  box(base,rim,0,table-.36,0,9.04,.32,6.53,.11)
  box(base,gold,0,table-.278,0,9.34,.05,6.73,.022)
  box(base,wood,0,table-.136,0,9.4,.27,6.8,.105)
  for(const a of sides){
    box(base,gold,4.52*a,table,0,.017,.007,6.48)
    box(base,gold,0,table,3.228*a,9.04,.007,.017)
    for(const b of sides) {
      cylinder(base,gold,4.48*a,table,3.18*b,.087,.02)
      cylinder(base,enamel,4.48*a,table+.012,3.18*b,.054,.017)
      if(id!=='fleet')box(base,rim,3.88*a,table-1.62,2.69*b,.43,2.65,.43,.048)
    }
  }
  if(id==='fleet')box(root,rim,0,-.72,0,8.82,.165,6.34,.05)
  const frame=(w,d)=>{
    box(root,rim,0,-.11,0,w+.72,.11,d+.72,.054,true)
    box(root,gold,0,-.066,0,w+.64,.054,d+.64,.025)
    box(root,enamel,0,-.03,0,w+.58,.061,d+.58,.026)
    for(const a of sides) {
      box(root,gold,0,0,a*(d/2+.017),w+.066,.012,.033)
      box(root,gold,a*(w/2+.017),0,0,.033,.012,d+.066)
      for(const b of sides) {
        const x=a*(w/2+.16),z=b*(d/2+.16)
        box(root,gold,x,.006,z,.142,.014,.142).rotation.y=pi/4
        box(root,material(accent),x,.016,z,.08,.013,.08).rotation.y=pi/4
      }
    }
  }
  function coords(step){
    const map=surface(1536,1536,(c,w)=>{
      const u=w/(8*step+.58)
      c.translate(w/2,w/2)
      c.font='bold '+u*.19+'px Georgia'
      c.fillStyle='#ffde93'
      c.textAlign='center'
      c.textBaseline='middle'
      for(let i=0;i<8;i++)for(const a of sides){
        const p=(i-3.5)*step*u, q=a*(4*step+.154)*u
        c.fillText('ABCDEFGH'[i],p,q)
        c.fillText(id==='fleet'?i+1:8-i,q,p)
      }
    })
    top(root,ink(0xffffff,{transparent:true,map,depthWrite:false}),0,.011,0,8*step+.58)
  }
  return {root,id,rim,wood,enamel,grain,gold,shade,frame,coords}
}

export function cellGrid(cols,rows,w,d=w,y=0) {
  const cells=range(cols*rows).map(i=>new T.Vector3((i%cols-(cols-1)/2)*w,y,((i/cols|0)-(rows-1)/2)*d))
  function pick(ray) {
    const p=ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3())
    if(!p)return -1
    const c=Math.floor(p.x/w+cols/2), r=Math.floor(p.z/d+rows/2)
    return c>=0&&c<cols&&r>=0&&r<rows?r*cols+c:-1
  }
  return {cells,pick}
}

// Use painted corner marks for hover, a separate pool of dots for destinations.
export function highlights(root,cells,w,d=w){
  const marker=surface(192,192,(c,n)=>{
    c.lineJoin='round'
    c.lineCap='round'
    c.translate(n/2,n/2)
    for(let i=0;i<4;i++){
      c.rotate(pi/2)
      for(const [col,width] of [['#211629b8',18],['#fff',10]]) {
        c.strokeStyle=col
        c.lineWidth=width
        c.beginPath()
        c.moveTo(83,38)
        c.lineTo(83,83)
        c.lineTo(38,83)
        c.stroke()
      }
    }
  })
  const marks=range(cells.length).map(()=>{
    const m=top(root,ink(0xffffff,{map:marker,transparent:true,depthWrite:false}),0,0,0,w,d)
    m.renderOrder=4
    return m
  })
  return (i,color,height=.018)=>{
    const obj=marks[i]
    if(!obj)return
    obj.visible=!!color
    obj.material.color.set(color||0xffffff)
    obj.position.copy(cells[i])
    obj.position.y=height
  }
}
