import * as T from 'three'
import {rng,circle,line} from '../lib/kit.js'
import {surface,noise,path,oval} from '../mystery/world/noirKit.js'
import {pi,tau,sides,range,mesh,box,top,material,ink,badge} from './renderKit.js'

const W=8.64,D=3.8
export const wells=range(14).map(i=>{
  const side=i>=12?i-12:Number(i<6),store=i>=12
  return {
    x:store?(side?-3.67:3.67):(i%6-2.5)*1.04,
    z:store?0:side?-.72:.72,
    rx:store?.502:.45,rz:store?1.26:.55,
    side,store
  }
})
const colors=['#ffc854','#54ead5']

function grain(c,w,h,r,base){
  c.fillStyle=base
  c.fillRect(0,0,w,h)
  for(let j=0;j<h*3;j++){
    const row=r()*(h+80)-40,amp=1+r()*4,phase=r()*tau
    c.beginPath()
    for(let x=0;x<=w;x+=8){
      const y=row+8*Math.sin(x*.005+row*.012)+amp*Math.sin(x*.014+phase)
      const dy=(y-h*.65)/63,dx=(x-w*.23)/235
      c.lineTo(x,y+67*dy*Math.exp(-dx*dx-dy*dy)+r())
    }
    c.lineWidth=.6+4*r()**4
    c.strokeStyle=r()<.72?'rgba(38,7,3,'+(.035+r()**6*.23)+')':'rgba(255,189,93,'+(.03+r()**5*.135)+')'
    c.stroke()
  }
}

// Concentric brass wire, shell petals and turquoise marquetry. The map spans
// the entire plank so the grain flows continuously down into each hollow.
function inlay(){
  const r=rng(712)
  return surface(1728,760,(c,w,h)=>{
    grain(c,w,h,r,'#803d23')
    c.translate(w/2,h/2)
    for(const [margin,width,color] of [[11,10,'#33180f'],[14,3,'#f5c17c'],[26,15,'#29140e'],[37,2,'#e7a669']]){
      c.beginPath()
      c.roundRect(-w/2+margin,-h/2+margin,w-margin*2,h-margin*2,50-margin)
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    for(const side of sides){
      for(let i=-38;i<=38;i++){
        const x=i*21,y=side*354
        path(c,[[x-9,y],[x,y-6],[x+9,y],[x,y+6]],i%2?'#e8b15d':'#77d2ba')
      }
      for(let i=-14;i<=14;i++)badge(c,side*838,i*21,7,4,.56,i%2?'#f4b669':'#77d2ba')
      // Directional rail with carved arrowheads leading to the matching store.
      const col=colors[side===1?0:1]
      for(const pos of [-1,1])line(c,-611,side*296+pos*6,610,side*296+pos*6,'#371b14',4)
      line(c,-610,side*296,611,side*296,col,2)
      for(let j=-2;j<=2;j++){
        const x=j*208,y=side*296
        for(const dx of [-13,0,13])path(c,[[x+dx-side*5,y-11],[x+dx+side*6,y],[x+dx-side*5,y+11]],null,col,5)
      }
      for(const z of [-296,296]){
        const x=side*734
        circle(c,x,z,38,'#301c17','#dc9f58',3)
        badge(c,x,z,32,8,.64,'#f9c67d')
        badge(c,x,z,24,8,.64,'#146560',pi/8)
        circle(c,x,z,9,'#ffd27c')
      }
    }
    for(const {x,z,rx,rz,side,store} of wells){
      const cols=store?[[13,8,'#271311'],[12,5,colors[side]],[6,2,'#fed481']]:[[9,6,'#34160e'],[8,2,'#f1bd74']]
      for(const [d,width,col] of cols){
        c.beginPath();c.ellipse(x*200,z*200,rx*200+d,rz*200+d,0,0,tau)
        c.strokeStyle=col;c.lineWidth=width;c.stroke()
      }
    }
    for(let j=-2;j<=2;j++){
      const x=j*208
      badge(c,x,0,47,8,.45,'#361a13')
      badge(c,x,0,41,8,.43,'#dda75d')
      badge(c,x,0,30,8,.5,'#153a37')
      badge(c,x,0,17,8,.53,'#fbe5aa',pi/8)
      for(const dir of sides){
        for(const y of sides){
          oval(c,x+dir*29,y*45,19,6,'#2e1711',dir*y*.74)
          oval(c,x+dir*29,y*45,16,4,'#d7a05b',dir*y*.74)
        }
        if(Math.abs(x+dir*87)<623){
          const dx=x+dir*95
          path(c,[[x+dir*43,0],[dx,12],[dx+dir*9,0],[dx,-12]],'#201916','#d79953',2)
          oval(c,x+dir*81,0,17,5,'#49b7a4')
        }
      }
    }
    noise(c,w,h,r,16)
  })
}

function carve(root){
  const s=new T.Shape()
  const w=W/2,d=D/2,r=.25
  s.moveTo(w-r,d)
  s.lineTo(-w+r,d);s.absarc(-w+r,d-r,r,pi/2,pi)
  s.lineTo(-w,-d+r);s.absarc(-w+r,-d+r,r,pi,1.5*pi)
  s.lineTo(w-r,-d);s.absarc(w-r,-d+r,r,1.5*pi,tau)
  s.lineTo(w,d-r);s.absarc(w-r,d-r,r,0,pi/2)
  const n=64
  for(const {x,z,rx,rz} of wells){
    const h=new T.Path()
    h.absellipse(x,-z,rx,rz,0,tau,true)
    s.holes.push(h)
  }
  const face=new T.ShapeGeometry(s,n/2).rotateX(-pi/2).translate(0,.12,0)
  const {position:p,uv}=face.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/W,.5-p.getZ(i)/D)
  const map=inlay()
  mesh(root,face,material(0xffffff,{map,roughness:.43}),0,0,0,true)

  // Each well has a broad floor, curved wall and a polished rolled lip.
  const vertices=[],indices=[],tints=[],uvs=[]
  for(const {x,z,rx,rz} of wells){
    const profile=[[0,-.162,.35],[.29,-.158,.4],[.53,-.144,.47],[.69,-.118,.52],
      [.79,-.079,.58],[.86,-.012,.65],[.91,.073,.75],[.933,.105,.9],[.958,.121,1.34],[.98,.125,1.56],[1,.12,1]]
    for(const [j,[f,y,shade]] of profile.entries())for(let i=0;i<n;i++){
      const a=tau*i/n,u=x+rx*f*Math.cos(a),v=z+rz*f*Math.sin(a)
      const b=vertices.length/3,adj=i===n-1?b+1-n:b+1
      vertices.push(u,y,v)
      uvs.push(.5+u/W,.5-v/D)
      tints.push(shade,shade,shade)
      if(j)indices.push(b-n,adj-n,b,b,adj-n,adj)
    }
  }
  const cups=new T.BufferGeometry()
  for(const [key,array,size] of [['position',vertices,3],['color',tints,3],['uv',uvs,2]])cups.setAttribute(key,new T.Float32BufferAttribute(array,size))
  cups.setIndex(indices)
  cups.computeVertexNormals()
  mesh(root,cups,material(0xffffff,{map,vertexColors:true,roughness:.38}),0,0,0,true)

  const rim=material(0x451f14),gold=material(0xd39849,{metalness:.42,roughness:.3})
  // Sweep the outside molding along the same rounded contour as the cut face.
  const outline=s.getPoints(14),verts=[],tris=[],shade=[]
  for(const [j,[y,delta,tint]] of [[.12,0,1.6],[.105,.018,1.2],[.07,.03,1],[.015,.03,.87],
    [-.02,.007,.5],[-.06,0,.84],[-.13,0,.92],[-.19,-.017,.59]].entries()){
    for(const [i,v] of outline.entries()){
      const edge=verts.length/3,m=outline.length
      verts.push(v.x*(1+delta/w),y,-v.y*(1+delta/d))
      shade.push(tint,tint,tint)
      if(i&&j)tris.push(edge-m-1,edge-m,edge,edge-m-1,edge,edge-1)
    }
  }
  const molding=new T.BufferGeometry()
  molding.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  molding.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  molding.setIndex(tris);molding.computeVertexNormals()
  mesh(root,molding,material(0x6b311c,{vertexColors:true,side:T.DoubleSide}),0,0,0,true)
  box(root,rim,0,-.259,0,W-.03,.183,D-.03,.089,true)
  box(root,gold,0,-.192,0,W-.116,.035,D-.115,.017)
  const studs=new T.InstancedMesh(new T.BoxGeometry(.047,.047,.011),gold,58)
  const matrix=new T.Matrix4().makeRotationZ(pi/4)
  let index=0
  for(const side of sides){
    box(root,gold,0,-.037,side*(d+.005),W-.47,.018,.014)
    for(let i=-14;i<=14;i++)studs.setMatrixAt(index++,matrix.setPosition(i*.272,-.116,side*(d+.003)))
  }
  root.add(studs)
}

function tabletop(root){
  const r=rng(914)
  const map=surface(1280,800,(c,w,h)=>{
    grain(c,w,h,r,'#ba7845')
    for(let y=0;y<=h;y+=100){
      line(c,0,y,w,y,'#452619',3)
      line(c,0,y+3,w,y+3,'#f9c784',1)
    }
    noise(c,w,h,r,14)
  })
  const dark=material(0x65351f)
  box(root,dark,0,-.565,0,10.24,.42,6.52,.125,true)
  top(root,material(0xffffff,{map,roughness:.76}),0,-.35,0,10.08,6.36)
  for(const x of sides)for(const z of sides)box(root,dark,4.36*x,-1.92,2.61*z,.4,2.53,.4,.04)
  const cloth=surface(1280,768,(c,w,h)=>{
    c.fillStyle='#126e70';c.fillRect(0,0,w,h)
    for(const y of [60,h-60]){
      for(const side of sides){
        for(const [dy,color,lw] of [[54,'#042e38',8],[48,'#efbb74',3],[42,'#e98047',6],[34,'#f2cf88',3],[29,'#123040',5]]){
          line(c,0,y+side*dy,w,y+side*dy,color,lw)
        }
      }
      for(let x=0;x<w;x+=64){
        path(c,[[x-32,y],[x,y-26],[x+32,y],[x,y+26]],'#15363a','#f7bb6c',3)
        badge(c,x,y,21,8,.55,'#db6237')
        badge(c,x,y,14,8,.54,'#fbdfa2',pi/8)
        circle(c,x,y,5,'#267568')
      }
    }
    noise(c,w,h,r,20,true)
  })
  top(root,material(0xffffff,{map:cloth,roughness:.95}),0,-.344,0,9.52,5.49)
}

export function makeBoard(root){
  tabletop(root)
  carve(root)
  const labels=surface(1024,1024,(c,w)=>{
    c.font='800 83px sans-serif'
    c.textBaseline='middle'
    c.textAlign='center'
    for(let i=0;i<49;i++){
      const x=i%8*128+64,y=(i>>3)*128+64
      circle(c,x,y,59,'#241310','#eeb665',5)
      c.fillStyle='#fff2ca'
      c.fillText(i,x,y+3,103)
    }
  })
  const numbers=ink(0xffffff,{map:labels,transparent:true,alphaTest:.3})
  const selected=ink(0xfffce5)
  const lights=colors.map(color=>ink(color))
  const arcs=wells.map(({x,z,rx,rz,side,store},i)=>{
    const marker=mesh(root,new T.RingGeometry(.976,1.024,64),lights[side],x,.132,z)
    marker.rotation.x=-pi/2
    marker.scale.set(rx+.042,rz+.042,1)
    const label=top(root,numbers,x,.135,(side?-1:1)*1.48,store?.463:.364,store?.463:.38)
    const uv=label.geometry.attributes.uv
    let previous=-1
    return (count,live,hover)=>{
      marker.visible=live||hover
      marker.material=hover?selected:lights[side]
      if(previous===count)return
      previous=count
      for(let j=0;j<4;j++)uv.setXY(j,(count%8+(j%2))/8,1-((count>>3)+(j>>1))/8)
      uv.needsUpdate=true
    }
  })
  return (counts,legal,hover)=>{
    for(let i=0;i<14;i++)arcs[i](counts[i],legal.includes(i),hover===i)
  }
}
