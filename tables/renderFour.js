import * as T from 'three'
import {surface} from '../mystery/world/noirKit.js'
import {pi,tau,sides,range,mix,ease,material,ink,group,mesh,box,top,cylinder,ring,badge} from './renderKit.js'

const step=.805,foot=.401,z=-1.25
const pos=i=>new T.Vector3((i%7-3)*step,foot+(5.5-(i/7|0))*step,z)

export function four(k){
  const {root,gold,rim}=k
  const frame=material(0x326893,{metalness:.28,roughness:.31,emissive:0x06182b})
  const edge=material(0x6089a5,{metalness:.26})
  const dark=material(0x0c1325)
  const enamel=[material(0xf03c26,{emissive:0x762000}),material(0x22dcd3,{emissive:0x055367})]
  const stripe=[material(0xff9a44),material(0x91ffff)]
  const shape=new T.Shape()
  const w=step*3.5,h=step*6
  shape.moveTo(-w,0)
  shape.lineTo(-w,h)
  shape.lineTo(w,h)
  shape.lineTo(w,0)
  shape.closePath()
  const slots=range(42).map(pos)
  for(const p of slots){
    const hole=new T.Path()
    hole.absarc(p.x,p.y-foot,.335,0,tau,false)
    shape.holes.push(hole)
  }
  const plate=new T.ExtrudeGeometry(shape,{depth:.063,bevelThickness:.021,bevelSize:.018,bevelSegments:2,curveSegments:22})
  mesh(root,plate,frame,0,foot,z+.121,true)
  mesh(root,plate,frame,0,foot,z-.184,true)
  // A recessed, dark backing keeps empty holes visible against sunset.
  box(root,dark,0,foot+h/2,z-.238,2*w,h,.044)
  const trim=new T.TorusGeometry(.35,.013,6,48)
  const rims=new T.InstancedMesh(trim,edge,42)
  slots.forEach((p,i)=>rims.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,z+.205)))
  root.add(rims)
  for(const a of sides){
    const x=a*(w+.136)
    box(root,rim,x,.146,z,.548,.292,2.45,.092,true)
    box(root,gold,x,.241,z,.513,.044,2.3,.02)
    box(root,dark,x,2.788,z,.287,5.265,.611,.083,true)
    box(root,gold,x,2.78,z+.308,.054,4.95,.013)
    for(const y of [.41,5.213]){
      box(root,gold,x,y,z,.362,.268,.671,.043,true)
      cylinder(root,dark,x,y,z+.34,.081,.033).rotation.x=pi/2
      cylinder(root,gold,x,y,z+.362,.043,.033).rotation.x=pi/2
    }
    top(root,k.shade,x,.006,z,1.35,3.6)
  }
  box(root,rim,0,.25,z,w*2,.3,.55,.033,true)
  box(root,gold,0,.392,z,w*2,.035,.58)
  for(const a of sides)box(root,gold,0,foot+h+.012,z+a*.16,w*2,.044,.115,.02)
  const labels=surface(1792,96,(c)=>{
    c.fillStyle='white'
    c.textAlign='center'
    c.font='bold 67px Georgia'
    for(const i of range(7)){
      c.fillText(i+1,128+i*256,72)
      if(i)badge(c,i*256,48,14)
    }
  })
  mesh(root,new T.PlaneGeometry(w*2,.267),ink(0xffd076,{map:labels,transparent:true}),0,.245,z+.279)
  const illuminated=ink(0xffde84)
  const halos=slots.map(p=>mesh(root,trim,illuminated,p.x,p.y,z+.219))
  const profile=[[0,-.067],[.316,-.067],[.35,-.081],[.368,-.065],[.37,.065],[.35,.081],
    [.292,.081],[.267,.056],[0,.056]]
  const shapeDisc=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48)
  const stamp=new T.TorusGeometry(.26,.011,7,40)
  const pieces=slots.map(()=>{
    const g=group(root),disc=mesh(g,shapeDisc,enamel[0],0,0,0,true)
    disc.rotation.x=pi/2
    const border=mesh(g,stamp,stripe[0],0,0,.061)
    return {g,disc,border}
  })
  const preview=mesh(root,shapeDisc,enamel[0])
  preview.rotation.x=pi/2
  const reserves=[]
  for(const i of range(2)){
    const x=(i?1:-1)*3.788
    top(root,k.shade,x,.008,-.343,1.54,1.35)
    const stack=group(root,x,0,-.343)
    for(const n of range(6)){
      const unit=group(stack,Math.sin(n*8)*.036,.085+n*.158,Math.sin(n*7)*.027)
      mesh(unit,shapeDisc,enamel[i],0,0,0,true)
      ring(unit,stripe[i],0,.061,0,.258,.013)
    }
    reserves.push(stack)
  }

  function update(s,{animation:a,hover,legal}){
    const t=a?.progress??1
    const col=hover%7
    const active=legal.some(i=>i%7===col)
    preview.visible=active&&!a
    preview.material=enamel[s.turn]
    preview.position.set((col-3)*step,foot+h+.453,z)
    for(const [i,p] of slots.entries()){
      const {g,disc,border}=pieces[i],side=s.board[i]-1
      halos[i].visible=s.line.includes(i)&&t>.79||i%7===col&&active||i===s.last&&t>.87
      g.visible=side>=0
      if(!g.visible)continue
      disc.material=enamel[side]
      border.material=stripe[side]
      g.position.copy(p)
      g.rotation.z=0
      if(a&&s.last===i){
        const u=ease(t,0,.326)
        const drop=T.MathUtils.clamp((t-.333)/.46,0,1)
        const bounce=Math.max(0,t-.793)/.207
        const above=foot+h+.462
        const carry=above-1.96*(1-ease(t,0,.245))+.094*Math.sin(pi*u)
        g.position.set(mix((side?1:-1)*3.65,p.x,u),carry-drop*drop*(above-p.y)
          +.198*Math.abs(Math.sin(pi*2*bounce))*(1-bounce),z+(side?-.65:.65)*(1-u))
        g.rotation.z=(side?1:-1)*(.42*(1-u)+drop*drop*3.7)
        if(t<.56)k.hands.pose(side,g.position.x,carry+.228,g.position.z,
          1-ease(t,.278,.382),ease(t,0,.13)*(1-ease(t,.343,.56)))
      }
    }
    reserves.forEach((g,i)=>{
      const left=21-Math.floor((s.moves+1-i)/2)
      g.children.forEach((unit,n)=>unit.visible=n<Math.ceil(6*left/21))
    })
  }
  const plane=new T.Plane(new T.Vector3(0,0,1),-z-.205)
  function pick(ray){
    const p=ray.intersectPlane(plane,new T.Vector3())
    if(!p||Math.abs(p.x)>=w||p.y<.074||p.y>foot+h+.49)return -1
    return Math.floor(p.x/step+3.5)+7*T.MathUtils.clamp(5-Math.floor((p.y-foot)/step),0,5)
  }
  return {update,pick}
}
