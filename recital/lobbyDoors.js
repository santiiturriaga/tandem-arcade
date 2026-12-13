import * as T from 'three'
import {atelier,sides,PI} from '../mystery/world/noirKit.js'
import {lobbyDoors} from './lobbyLayout.js'

// One two-sided pocket-door leaf is shared by every portal. Only the instance
// transforms change, leaving the static architectural batches intact.
export function slidingDoors(house){
  const library=new T.Group(),k=atelier(library,17)
  const {box,rod,ball,matte}=k
  const gold=0xe7b669,brass=0xaa7344,wood=0x583227,teal=0x16363e
  box(0,1.235,0,1.099,2.455,.049,wood)
  for(const s of sides){
    const depth=s*.029
    for(const [y,h] of [[.415,.569],[1.603,1.576]]){
      box(0,y,depth,.901,h,.019,brass)
      box(0,y,s*.041,.852,h-.051,.012,teal)
      for(const t of sides)box(t*.385,y,s*.048,.009,h-.126,.011,gold)
    }
    for(const t of sides)box(t*.513,1.23,depth,.035,2.425,.026,gold)
    for(const t of sides)for(let i=0;i<4;i++)
      rod([t*(.083+i*.073),.915,s*.049],[t*(.317-i*.092),2.282,s*.049],.009,gold,matte,4)
    box(.436,1.094,s*.044,.094,.404,.014,brass)
    for(const y of [.985,1.204])ball(.436,y,s*.063,.029,.024,.035,gold,matte,7)
    box(.436,1.093,s*.077,.023,.237,.023,gold)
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
      open[i]=nearest<.86?1:old+T.MathUtils.clamp(goal-old,-dt*1.73,dt*4.28)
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
