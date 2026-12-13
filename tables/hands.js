import * as T from 'three'
import { surface, handGeometry } from './handsKit.js'

// Skin, nail, coat, lining. Each opponent has a separate wardrobe.
const looks = {
  chess: [[0xa35b39,0xd98c74,0xe1c898,0x16656d],[0x71402c,0xb87160,0x194454,0x213d71]],
  draughts: [[0xd69877,0xf1b69d,0x182c47,0xe7eef4],[0x874b35,0xca8570,0x393338,0xe4ebed]],
  fleet: [[0xb57650,0xde9c87,0x102541,0xf3ecda],[0xe7ab85,0xfab6a5,0xe4e5d6,0x142d4f]],
  words: [[0xe0a382,0xf4b9a2,0x45382a,0xe4d3b5],[0xba7956,0xa04037,0x722b36,0xdbc097]],
  four: [[0xb66843,0xe09a83,0xad4520,0x302b2b],[0xe1a181,0xf4b9a5,0x32494d,0x292e34]],
  cards: [[0xe2a582,0xf5b9a7,0x263447,0xdbedf6],[0x9b6043,0xd49882,0x612237,0xe8d2ab]]
}

function addSurface(group,geometry,roughness,metalness=0) {
  const material = new T.MeshStandardMaterial({ vertexColors:true, roughness, metalness })
  const mesh = new T.Mesh(geometry,material)
  mesh.castShadow = mesh.receiveShadow = true
  group.add(mesh)
  return mesh
}

// A tiny woven swatch, mipmapped so that the angled cuffs do not shimmer.
function weave(id) {
  const n=64, data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=4*(x+y*n)
    const rib=Math.sin((x+y)*Math.PI*.5)
    const warp=id==='words' ? .5*Math.cos((x-y)*Math.PI/8) : 0
    const value=222+15*rib+16*warp+10*Math.sin(i*21.987)
    data.set([value,value,value,255],i)
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return map
}

function sleeve(group, id, colors) {
  const cloth = surface(), metal = surface()
  const [, , coat, lining] = colors
  const gold = 0xf2bc57
  const egypt = id==='chess'
  const section = (mesh,color,rows,wrinkle=0) => {
    let ring
    for(const [z,r,light=1] of rows) {
      ring = mesh.ring(56,(a,i) => {
        const fold = wrinkle*(Math.sin(a*7+z*3)+.55*Math.cos(a*9-z*5))
        const x = .39-Math.cos(a)*(r+fold)
        const y = .77+(z-1.6)*.065+Math.sin(a)*(.84*r+fold)
        const tone = (i%4 || !wrinkle ? 1 : 1.14)*light
        return mesh.point(new T.Vector3(x,y,z),color,tone)
      },ring)
    }
  }
  const band = (z,w,r,color=gold) => section(metal,color,[
    [z+w,r-.01,.67],[z+w-.005,r],[z+.005,r],[z,r-.01,.75]
  ])
  section(cloth,lining,[[2.45,.452],[1.85,.438],[1.71,.432],[1.68,.422],[1.679,.357,.62],[1.72,.338,.5]])
  const hem = egypt ? 2.31 : 1.86
  section(cloth,coat,[
    [11,.84],[7,.79],[5,.718],[4,.662],[3.74,.679],[3.55,.63],[3.43,.659],
    [3.31,.624],[3.18,.605],[3.09,.617],[2.95,.584],[2.76,.571],[2.58,.55],
    [hem+.103,.531],[hem+.03,.527],[hem,.513],[hem,.435,.6],[hem+.03,.409,.44]
  ],.012)
  if(egypt) {
    for(const z of [1.684,1.79,2.19,2.26]) band(z,.044,.459)
    band(1.84,.32,.45,0x146073)
    for(let i=0;i<12;i++) band(1.846+.026*i,.011,.457,i%3 ? 0x3fb6b2 : gold)
  } else if(id==='fleet') {
    for(let i=0;i<3;i++) band(1.985+i*.134,.075,.554+i*.005)
  } else {
    band(1.709,.02,.438,id==='four'?0x9f8974:gold)
    for(let i=0;i<3;i++) {
      const z = 2.05+.158*i, radius = .531+.008*i
      let row
      for(const [h,w] of [[.031,.001],[.027,.039],[.035,.052],[.03,.064],[-.024,.06]]) {
        row=metal.ring(18,a=>metal.point(new T.Vector3(.39-.52*radius-.5*h-.85*w*Math.cos(a),
          .77+.065*(z-1.6)+.72*radius+.86*h-.53*w*Math.cos(a),z-w*Math.sin(a)),
          id==='draughts'?0xbe9759:gold),row)
      }
    }
  }
  addSurface(group,cloth.geometry(),.86).material.map=weave(id)
  addSurface(group,metal.geometry(),.28,.58)
}

function arm(scene,id,side) {
  const group = new T.Group()
  group.name = side ? 'Opponent hand' : 'Player hand'
  group.visible = false
  const colors = (looks[id] || looks.words)[side]
  const [skin,nail] = colors
  const radius = ({cards:.154,chess:.209,four:.302,words:.261})[id] || .283
  const open = handGeometry(skin,nail,radius,0,id==='cards')
  const closed = handGeometry(skin,nail,radius,1,id==='cards')
  for(const key of ['position','normal']) open.morphAttributes[key]=[closed.attributes[key]]
  const hand = addSurface(group,open,.59)
  sleeve(group,id,colors)
  scene.add(group)
  return {group,hand}
}

// y is the contact height on the piece. Set alpha to one while carrying it.
// Only the rigid arm transform and one morph weight change per frame.
export function createHands(scene,id) {
  const arms = [arm(scene,id,0),arm(scene,id,1)]
  return {
    pose(side,x,y,z,grip=0,alpha=1) {
      const {group, hand} = arms[side]
      group.visible = alpha>.001
      if(!group.visible) return
      const dir = side ? -1 : 1
      const retreat = (1-alpha)**2
      // The thumb slips under the short edge as the index presses from above.
      if(id==='cards') z+=dir*.426
      group.position.set(T.MathUtils.lerp(x,dir*2.9,retreat),
        y+.35*Math.sin(Math.PI*retreat),T.MathUtils.lerp(z,dir*(side?14:6),retreat))
      const yaw = Math.atan2(2.4-dir*x,Math.max(2,5.5-dir*z))
      group.rotation.y=(side?Math.PI:0)+T.MathUtils.clamp(yaw,-.37,1.05)
      hand.morphTargetInfluences[0]=T.MathUtils.clamp(grip,0,1)
    }
  }
}
