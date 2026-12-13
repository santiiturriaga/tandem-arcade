import * as T from 'three'
import {rng} from '../lib/kit.js'
import {surface} from '../mystery/world/noirKit.js'
import {pi,tau,sides,range,mix,ease,material,ink,group,mesh,box,top,cylinder,ring,badge} from './renderKit.js'

const step=.805,foot=.401,z=-1.25
const pos=i=>new T.Vector3((i%7-3)*step,foot+(5.5-(i/7|0))*step,z)

// The shutter slides out behind the board. Each column drains from the bottom
// and the discs leave the lip with a small kick towards the front of the table.
function outpour(root,slots,shade){
  const random=rng(9851)
  const paths=slots.map((p,i)=>{
    const row=5-Math.floor(i/7)
    const start=.19+.034*Math.abs(i%7-3)+.064*row
    const fall=Math.sqrt((p.y-.37)/16)
    const vz=4.4+random()*1.8
    const vx=p.x*.26+random()*4.8-2.4
    const spin=(random()-.5)*17
    const bounce=.51+random()*.24
    return {start,fall,vx,vz,spin,bounce}
  })
  const chips=24
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),ink(0xffffff),slots.length*chips)
  sparks.frustumCulled=false
  sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(sparks)
  const glow=ink(0xff751d,{map:shade.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),glow,slots.length)
  pools.frustumCulled=false
  pools.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(pools)
  const tmp=new T.Object3D()
  const shards=range(chips).map(j=>{
    const a=j*2.4,r=2+random()*3
    return {dx:r*Math.cos(a),dy:2.4+random()*7.6,dz:Math.abs(r*Math.sin(a))+.6,size:.021+.034*random()}
  })
  const colors=[0xff4814,0xffac1a,0xfff4aa,0xffd455]
  for(let j=0;j<sparks.count;j++)sparks.setColorAt(j,new T.Color(colors[j%4]))
  function begin(){
    sparks.count=pools.count=0
    sparks.visible=pools.visible=false
  }
  function spill(g,i,seconds){
    const {start,fall,vx,vz,spin,bounce}=paths[i],p=slots[i]
    const u=Math.max(0,seconds-start)
    const t=u-fall
    if(t<0){
      g.position.y=p.y-16*u*u
      return
    }
    const kick=Math.min(1,t/.17)
    // Clear the reserve trays before fanning out across the front edge.
    const dx=vx*t*ease(t,.14,.75),dz=vz*t
    // Shorter arcs after each impact. Once over an edge the disc falls away.
    let air=t,period=bounce
    for(let j=0;j<3&&air>period;j++){
      air-=period
      period*=.58
    }
    const drop=Math.max(0,t-(3.67-z)/vz)
    const tilt=spin*t
    const clearance=.37*Math.abs(Math.cos(tilt))+.08*Math.abs(Math.sin(tilt))
    const lift=Math.max(0,12*air*(period-air))*kick
    g.position.set(p.x+dx,clearance+lift-23*drop*drop,z+dz)
    g.rotation.set(tilt,.34*Math.sin(t*6),-vx*t*2.8)
    g.visible=g.position.y>-.9
    if(air>=.46||drop>0||period<bounce*.5)return
    const impact=t-air,x=p.x+vx*impact*ease(impact,.14,.75),depth=z+vz*impact+.24
    tmp.position.set(x,.011,depth)
    tmp.rotation.set(-pi/2,0,0)
    tmp.scale.setScalar(1.94*(1-air/.46)**2)
    tmp.updateMatrix()
    pools.setMatrixAt(pools.count++,tmp.matrix)
    pools.visible=pools.instanceMatrix.needsUpdate=true
    for(const shard of shards){
      const {dx,dy,dz,size}=shard
      const y=.06+air*(dy-15*air)
      if(y<0)continue
      tmp.position.set(x+dx*air,y,depth+dz*air)
      tmp.rotation.set(dz*air,0,Math.atan2(-dx,dy-30*air))
      const r=size*(1-air/.46)
      tmp.scale.set(r,3.3*r,r)
      tmp.updateMatrix()
      sparks.setMatrixAt(sparks.count++,tmp.matrix)
    }
    sparks.visible=sparks.count>0
    sparks.instanceMatrix.needsUpdate=true
  }
  return {begin,spill}
}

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
  const rack=group(root)
  const gate=group(root)
  const pour=outpour(root,slots,k.shade)
  mesh(rack,plate,frame,0,foot,z+.121,true)
  mesh(rack,plate,frame,0,foot,z-.184,true)
  // A recessed, dark backing keeps empty holes visible against sunset.
  box(rack,dark,0,foot+h/2,z-.238,2*w,h,.044)
  const trim=new T.TorusGeometry(.35,.013,6,48)
  const rims=new T.InstancedMesh(trim,edge,42)
  slots.forEach((p,i)=>rims.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,z+.205)))
  rack.add(rims)
  for(const a of sides){
    const x=a*(w+.136)
    box(root,rim,x,.146,z,.548,.292,2.45,.092,true)
    box(root,gold,x,.241,z,.513,.044,2.3,.02)
    box(root,dark,x,2.788,z,.287,5.265,.611,.083,true)
    box(root,gold,x,2.78,z+.308,.054,4.95,.013)
    box(rack,dark,x,4.86,z,.225,.923,.496,.049,true)
    for(const [base,y] of [[root,.41],[rack,5.213]]){
      box(base,gold,x,y,z,.362,.268,.671,.043,true)
      cylinder(base,dark,x,y,z+.34,.081,.033).rotation.x=pi/2
      cylinder(base,gold,x,y,z+.362,.043,.033).rotation.x=pi/2
    }
    top(root,k.shade,x,.006,z,1.35,3.6)
  }
  box(gate,rim,0,.25,z,w*2,.3,.55,.033,true)
  box(gate,gold,0,.392,z,w*2,.035,.58)
  for(const a of sides)box(rack,gold,0,foot+h+.012,z+a*.16,w*2,.044,.115,.02)
  const labels=surface(1792,96,(c)=>{
    c.fillStyle='white'
    c.textAlign='center'
    c.font='bold 67px Georgia'
    for(const i of range(7)){
      c.fillText(i+1,128+i*256,72)
      if(i)badge(c,i*256,48,14)
    }
  })
  mesh(gate,new T.PlaneGeometry(w*2,.267),ink(0xffd076,{map:labels,transparent:true}),0,.245,z+.279)
  const illuminated=ink(0xffde84)
  const halos=slots.map(p=>mesh(rack,trim,illuminated,p.x,p.y,z+.219))
  const profile=[[0,-.056],[.267,-.056],[.292,-.081],[.35,-.081],[.368,-.065],[.37,.065],[.35,.081],
    [.292,.081],[.267,.056],[0,.056]]
  const shapeDisc=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48)
  const stamp=new T.TorusGeometry(.26,.011,7,40)
  const pieces=slots.map(()=>{
    const g=group(root),disc=mesh(g,shapeDisc,enamel[0],0,0,0,true)
    disc.rotation.x=pi/2
    const border=mesh(g,stamp,stripe[0],0,0,.061)
    const reverse=mesh(g,stamp,stripe[0],0,0,-.061)
    return {g,disc,border,reverse}
  })
  const held=group(root)
  const counter=mesh(held,shapeDisc,enamel[0],0,0,0,true)
  counter.rotation.x=pi/2
  const band=mesh(held,stamp,stripe[0],0,0,.061)
  const above=foot+h+.462
  const reserves=sides.map((dir,side)=>{
    const x=dir*3.82
    top(root,k.shade,x,.006,.36,2.87,2.94)
    box(root,rim,x,.073,.36,1.94,.146,1.93,.071,true)
    box(root,gold,x,.143,.36,1.89,.043,1.88,.019)
    box(root,dark,x,.171,.36,1.81,.048,1.80,.021)
    const lip=box(root,enamel[side],x,.109,1.32,1.71,.059,.038,.016)
    const target=new T.Box3(new T.Vector3(x-1.04,-.13,-.69),new T.Vector3(x+1.04,1.45,1.43))
    // Each side has one pair of instanced meshes, including the stamp.
    // The last visible instance is always the next one to be lifted.
    const stacks=[[0,.85],[.45,.036],[-.45,.036]]
    for(const [dx,dz] of stacks)ring(root,gold,x+dir*dx,.203,dz,.392,.012)
    const discs=new T.InstancedMesh(shapeDisc,enamel[side],21)
    const bands=new T.InstancedMesh(stamp,stripe[side],21)
    discs.castShadow=discs.receiveShadow=true
    root.add(discs,bands)
    const centers=range(21).map(n=>{
      const [dx,dz]=stacks[n%3]
      return new T.Vector3(x+dir*dx+.017*Math.sin(n*8),.286+Math.floor(n/3)*.16,dz+.013*Math.cos(n*11))
    })
    function place(p,n){
      discs.setMatrixAt(n,new T.Matrix4().setPosition(p))
      bands.setMatrixAt(n,new T.Matrix4().makeRotationX(-pi/2).setPosition(p.x,p.y+.061,p.z))
    }
    centers.forEach(place)
    const bounds=new T.Box3(),hit=new T.Vector3()
    function aim(ray){
      // Even when piles overlap in screen space, take the top token
      // from the pile under the pointer, nearest to the camera.
      let nearest=Infinity,chosen=-1
      const last=discs.count-1
      for(const [dx,dz] of stacks){
        let n=-1
        for(let j=0;j<=last;j++){
          const p=centers[j]
          if(Math.abs(p.x-x-dir*dx)<.2&&(n<0||p.y>centers[n].y))n=j
        }
        if(n<0)continue
        bounds.min.set(x+dir*dx-.385,.19,dz-.385)
        bounds.max.set(x+dir*dx+.385,centers[n].y+.087,dz+.385)
        if(!ray.intersectBox(bounds,hit))continue
        const d=hit.distanceToSquared(ray.origin)
        if(d<nearest){chosen=n;nearest=d}
      }
      if(chosen<0||chosen===last)return
      const [p]=centers.splice(chosen,1)
      centers.splice(last,0,p)
      for(let n=chosen;n<=last;n++)place(centers[n],n)
      discs.instanceMatrix.needsUpdate=bands.instanceMatrix.needsUpdate=true
    }
    const marker=ring(root,illuminated,0,0,0,.426,.024)
    return {target,discs,bands,centers,lip,marker,aim}
  })
  const scratch=new T.Vector3(),aim=new T.Vector3()
  let grabbed=null,previous=0
  function update(s,{animation:a,hover,legal,fourHeld,fourPoint,release,time=0,reduced}){
    const t=a?.progress??1
    const round=release?.before??s,reset=release?.progress??0
    const col=hover>=0&&hover<42?hover%7:-1
    const active=col>=0&&legal.some(i=>i%7===col)&&!a&&!release
    const carrying=!!fourHeld&&legal.length>0&&!a&&!release
    const side=round.turn
    const opening=ease(reset,0,.12)*(1-ease(reset,.55,.69))
    gate.position.z=-.93*opening
    gate.position.y=-.43*opening
    rack.position.y=.69*opening
    pour.begin()
    held.visible=carrying
    for(const [i,store] of reserves.entries()){
      const left=21-Math.floor((round.moves+1-i)/2)
      const refill=Math.floor((21-left)*ease(reset,.64,.96))
      const current=i===side&&legal.length&&!release&&!a
      const over=current&&hover===42+i
      const count=Math.max(0,left+refill-(carrying&&current?1:0))
      store.discs.count=store.bands.count=count
      store.lip.material=current?illuminated:enamel[i]
      store.marker.visible=!!current&&!carrying&&left>0
      if(!current||!left)continue
      const p=store.centers[left-1]
      store.marker.position.copy(p)
      store.marker.scale.setScalar(over?1.14:1+.035*Math.sin(time*4))
      if(over&&!carrying)k.hands.pose(side,p.x,p.y+.12,p.z,.28,1)
      if(!carrying)continue
      if(grabbed===null){
        grabbed=time
        aim.copy(p)
      }
      const lift=reduced?1:ease(time-grabbed,0,.16)
      counter.material=enamel[side]
      band.material=stripe[side]
      scratch.copy(p)
      scratch.y=Math.max(1.82,p.y+.64)
      if(active)scratch.set((col-3)*step,above,z)
      // Touchscreens send pointerleave immediately after a tap. Keep the
      // selected disc clear of the piles while waiting for the second tap.
      else if(fourPoint&&!over&&(Math.abs(fourPoint.x)<w||fourPoint.y>1.9)){
        scratch.copy(fourPoint).clampScalar(-5.3,above)
        scratch.y=Math.max(.52,scratch.y)
        scratch.z=-.84
      }
      // Ease the large vertical step onto the rack while tracking columns
      // quickly enough that a fast sweep still lines up with the pointer.
      const dt=time-previous
      aim.lerp(scratch,reduced||dt>=.2?1:1-Math.exp(-dt*33))
      previous=time
      held.position.lerpVectors(p,aim,lift)
      held.position.y+=.38*Math.sin(lift*pi)
      held.position.z+=.91*Math.sin(lift*pi)
      held.rotation.x=-pi*.5*(1-lift)
      k.hands.pose(side,held.position.x,held.position.y+.228*lift,held.position.z,1,1)
    }
    if(!carrying)grabbed=null
    for(const [i,p] of slots.entries()){
      const {g,disc,border,reverse}=pieces[i],owner=round.board[i]-1
      halos[i].visible=!release&&(s.line.includes(i)&&t>.79||i%7===col&&active||i===s.last&&t>.87)
      g.visible=owner>=0
      if(!g.visible)continue
      disc.material=enamel[owner]
      reverse.visible=!!release
      border.material=reverse.material=stripe[owner]
      g.position.copy(p)
      g.rotation.set(0,0,0)
      if(release)pour.spill(g,i,reset*2.4)
      else if(a&&s.last===i){
        const origin=reserves[owner].centers[21-Math.floor((s.moves+1-owner)/2)]
        const u=a.placed?1:ease(t,.028,.357)
        const start=a.placed?0:.357,end=a.placed?.76:.79
        const drop=T.MathUtils.clamp((t-start)/(end-start),0,1)
        const bounce=Math.max(0,(t-end)/(1-end))
        const carry=mix(origin.y,above,ease(u,0,.72))+.19*Math.sin(pi*u)
        g.position.set(mix(origin.x,p.x,ease(u,.37,1)),carry-drop*drop*(above-p.y)
          +.198*Math.abs(Math.sin(pi*2*bounce))*(1-bounce),mix(origin.z,z,ease(u,.68,1)))
        g.rotation.set(-pi*.5*(1-u),0,(owner?1:-1)*drop*drop*3.7)
        const retreat=a.placed?.28:.58
        if(t<retreat)k.hands.pose(owner,g.position.x,carry+.228*u,g.position.z,
          1-ease(t,start,start+.089),1-ease(t,start,retreat))
      }
    }
  }
  const plane=new T.Plane(new T.Vector3(0,0,1),-z-.205)
  function pick(ray){
    const i=reserves.findIndex(r=>ray.intersectsBox(r.target))
    if(i>=0){
      if(grabbed===null)reserves[i].aim(ray)
      return 42+i
    }
    const p=ray.intersectPlane(plane,scratch)
    if(!p||Math.abs(p.x)>=w||p.y<.074||p.y>above+.43)return -1
    return Math.floor(p.x/step+3.5)+7*T.MathUtils.clamp(5-Math.floor((p.y-foot)/step),0,5)
  }
  return {update,pick}
}
