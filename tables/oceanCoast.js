import * as T from 'three'
import {rng} from '../lib/kit.js'
import {range,pi,tau,mesh,group,ink,material} from './renderKit.js'
import {sculpt} from './piecesKit.js'
import {makeShip} from './pieces.js'

// Strips of fractured coastal rock. Successive headlands fade into sea mist.
function headlands(world,rand){
  const vertices=[],colors=[],indices=[]
  const bank=(angle,distance,span,height,depth)=>{
    const cols=224,rows=13,base=vertices.length/3
    let ridge=0
    for(let j=0;j<=cols;j++){
      const t=j/cols,a=angle+span*(t-.5)
      ridge=ridge*.72+(rand()-.5)*.125
      const envelope=Math.pow(Math.sin(pi*t),.59)
      const rock=.47+.25*Math.sin(t*16+1)+.14*Math.sin(t*38)+.12*Math.sin(t*74)+ridge
      const elevation=height*.84*envelope*Math.max(.095,rock)
      const ledge=Math.sin(t*26)*1.2+Math.sin(t*61)*.62+rand()*.65
      for(let i=0;i<=rows;i++){
        const f=i/rows,y=elevation*f-.23
        const r=distance+ledge+f*f*height*.72+rand()*.55+Math.sin(j*.16+i*.42)*.37
        vertices.push(r*Math.sin(a),y,-r*Math.cos(a))
        const stone=new T.Color(i>rows-2?0x344938:i%4===2?0x485058:0x2b3645)
        stone.multiplyScalar((.72+rand()*.53)*(.75+.39*f))
        stone.lerp(new T.Color(0xacc8d7),depth+.18*(1-f)**3)
        colors.push(...stone.toArray())
        const k=base+j*(rows+1)+i
        if(i&&j)indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1)
      }
    }
  }
  for(const args of [[-.68,73,1.55,10,.63],[.95,88,1.3,12,.72],[-.53,44,.9,6,.37],
    [-.82,25,.85,4.8,.17],[.85,43,.78,5.8,.39],[1.97,58,1.55,8,.51],
    [2.62,29,.92,3.8,.24],[-2.57,71,1.8,11,.57],[-1.4,47,1.08,6,.32]])bank(...args)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  mesh(world,g,material(0xffffff,{vertexColors:true,roughness:1,side:T.DoubleSide,flatShading:false}))

  const m=sculpt(),tower=group(world,-11.5,0,-19)
  for(let i=0;i<28;i++){
    const a=rand()*tau,r=rand()*3.2
    m.ball(0x3d515b,r*Math.sin(a),-.12,r*Math.cos(a),.8+rand()*.72,(3.5-r)*.41,.8,0,0,6)
  }
  m.rod(0x4b5559,[0,.6,0],[0,1.22,0],.48,.39,12)
  m.rod(0xede6cd,[0,1.2,0],[0,2.97,0],.32,.203,16)
  for(const y of [1.53,2.42])m.rod(0xb64c38,[0,y,0],[0,y+.24,0],.413-y*.065,.394-y*.065,16)
  m.rod(0x1c3845,[0,2.95,0],[0,3.06,0],.325,.325,16)
  m.rod(0xffd46c,[0,3.06,0],[0,3.35,0],.185,.185,12)
  for(let i=0;i<8;i++){
    const x=.185*Math.sin(i*pi/4),z=.185*Math.cos(i*pi/4)
    m.rod(0x283442,[x,3.03,z],[x,3.35,z],.017)
  }
  m.rod(0x9d3c27,[0,3.35,0],[0,3.58,0],.286,.024,12)
  m.box(0xdccfb9,.61,1.33,.16,.69,.4,.55)
  m.box(0x8b4030,.61,1.56,.16,.79,.096,.64)
  mesh(tower,m.geometry(),material(0xffffff,{vertexColors:true,roughness:.74}))
  mesh(tower,new T.SphereGeometry(.145,8,6),ink(0xfff8c4),0,3.19,.09)
}

export function coast(world){
  const rand=rng(309)
  headlands(world,rand)
  const gulls=range(11).map(i=>{
    const v=group(world),w=.22+rand()*.19
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([
      0,0,-.06, w*.38,.07,-.07, w*.91,-.02,.045, w*.42,.051,.057, 0,0,.04
    ],3))
    g.setIndex([0,1,3,1,2,3,0,3,4])
    const m=ink(0x243944,{side:T.DoubleSide})
    const left=mesh(v,g,m),right=mesh(v,g,m)
    left.scale.x=-1
    return {v,left,right,x:rand()*9-4.5,y:rand()*1.8+1.48,z:-10-rand()*8}
  })
  const liners=[makeShip(4),makeShip(3)]
  for(const ship of liners)world.add(ship)
  return {update(time){
    for(const [i,{v,left,right,x,y,z}] of gulls.entries()){
      v.position.set(x+Math.sin(time*.16+i*.014)*5,y+.32*Math.sin(time*.8+i),z+3*Math.cos(time*.16+i*.014))
      v.rotation.y=-time*.16-.5*pi
      left.rotation.z=-(right.rotation.z=.13+Math.sin(time*4.46+i*1.83)*.47*Math.max(0,Math.sin(time*.67+i)))
    }
    for(const [i,ship] of liners.entries()){
      const x=i?-7.6+Math.sin(time*.044)*1.55:7.1+Math.cos(time*.039)*1.18,z=i?-4.75:-6.85
      const scale=i?1.05:1.29
      ship.scale.setScalar(scale)
      ship.position.set(x,-.052+.035*Math.sin(time*1.4+i),z)
      ship.rotation.set(.047*Math.sin(time+i),0,.018*Math.cos(time*1.2+i))
      world.userData.hulls[5+i].set(x,z,(i?1.065:1.435)*scale,scale)
    }
  }}
}
