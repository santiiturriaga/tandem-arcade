import * as T from 'three'
import {atelier,sides,PI} from '../mystery/world/noirKit.js'
import {lobbyDoors} from './lobbyLayout.js'

// One two-sided pocket-door leaf is shared by every portal. Only the instance
// transforms change, leaving the static architectural batches intact.
export function slidingDoors(house){
  const library=new T.Group(),k=atelier(library,17)
  const {box,rod,ball,matte}=k
  const gold=0xeac389,brass=0xab774c,walnut=0x683c2e,sapele=0x8a5139,inlay=0x46242b
  // Recessed brass pulls clear the pocket on both faces. The veneer runs
  // out from the meeting stiles like the leaves of a folding fan.
  box(0,1.235,0,1.1,2.455,.049,0x391f21)
  for(const s of sides){
    box(0,1.235,s*.029,1.059,2.404,.015,walnut)
    for(const [y,h] of [[.425,.517],[1.571,1.608]]){
      box(-.042,y,s*.039,.865,h,.011,brass)
      box(-.042,y,s*.046,.832,h-.034,.008,0x341a20)
      box(-.042,y,s*.051,.791,h-.078,.009,inlay)
      for(const t of sides)box(-.042+t*.368,y,s*.058,.009,h-.124,.008,gold)
    }
    for(const t of sides)box(t*.523,1.23,s*.039,.017,2.404,.022,gold)
    for(const y of [.128,.726,2.412])box(0,y,s*.04,1.027,.013,.019,brass)
    box(0,.069,s*.041,1.051,.088,.02,brass)
    for(let j=-3;j<=3;j++){
      const x=-.042+j*.091
      box(x,1.575,s*.057,.088,1.425,.005,j%2?walnut:sapele)
      for(const t of sides)rod([-.042,1.485,s*.063],[x,1.528+t*(.74-.056*Math.abs(j)),s*.063],.007,gold,matte,4)
    }
    for(const t of sides)for(const j of [0,1,2]){
      rod([-.042,.267,s*.062],[-.042+t*(.091+j*.102),.602-j*.037,s*.062],.007,brass,matte,4)
    }
    for(const [z,w,c] of [[.066,.191,gold],[.07,.165,inlay],[.076,.066,gold]])
      box(-.042,1.485,s*z,w,w,.006,c,matte,[0,0,PI/4])
    box(.446,1.136,s*.043,.115,.46,.019,brass)
    box(.446,1.136,s*.057,.086,.415,.013,0x432419)
    for(const y of [.979,1.293])ball(.446,y,s*.071,.04,.04,.026,gold,matte,8)
    box(.446,1.136,s*.086,.031,.329,.022,gold)
  }
  k.finish()
  const mesh=new T.InstancedMesh(library.children[0].geometry,matte,lobbyDoors.length*2)
  mesh.name='Meridian • pocket doors'
  mesh.frustumCulled=false
  house.add(mesh)
  const frame=new T.Matrix4(),depth=new T.Vector3(1,1,.65),open=lobbyDoors.map(()=>0)
  let last=-1
  return (t,state)=>{
    const dt=last<0?.04:Math.min(.1,Math.max(0,t-last))
    last=t
    let moved=false
    lobbyDoors.forEach(([x,z],i)=>{
      const along=z!==0
      function distance(p){
        const dx=Math.abs(x-p.x),dz=Math.abs(z-p.z)
        const offset=along?dz:dx,approach=along?dx:dz
        return Math.hypot(Math.max(0,offset-.94),approach)
      }
      let nearest=Infinity
      for(const p of state?.p||[])nearest=Math.min(nearest,distance(p))
      if(state?.ghost&&state.ghost.mode!=='away')nearest=Math.min(nearest,distance(state.ghost))
      const goal=T.MathUtils.smoothstep(2.6-nearest,0,1.64)
      const old=open[i]
      // Stay ahead even on the frame after a teleport or network correction.
      open[i]=state?.leaves?.[i]?.open??(nearest<.86?1:old+T.MathUtils.clamp(goal-old,-dt*1.73,dt*4.28))
      if(old===open[i]&&mesh.userData.ready)return
      moved=true
      for(const side of sides){
        const shift=side*(.55+open[i]*1.128)
        frame.makeRotationY((along?-PI/2:0)+(side===1?PI:0)).scale(depth)
        frame.setPosition(x+(along?0:shift),0,z+(along?shift:0))
        mesh.setMatrixAt(i*2+(side>0?1:0),frame)
      }
    })
    if(moved)mesh.instanceMatrix.needsUpdate=true
    mesh.userData.ready=true
    // With the pocket doors shut a wing is fully occluded. Include both
    // ends while the doors move, including the second camera in split play.
    if(!state?.p)return 63
    let mask=state.view&&state.view!=='walk'?1<<4:0
    for(const {x,z} of state.p)if(Math.abs(z)<20)
      mask|=1<<(Math.abs(x)<=6?4:(x<0?0:2)+(z<0?0:3))
    if(open[0]>0)mask|=17
    if(open[1]>0)mask|=20
    if(open[2]>0)mask|=24
    if(open[3]>0)mask|=48
    if(open[4]>0)mask|=9
    if(open[5]>0)mask|=36
    return mask||16
  }
}
