import {makeCavalry} from './cavalry.js'
import {makeCourt} from './desertCourt.js'
import {costume,gold} from './desertFigure.js'
import * as T from 'three'
import { sculpt, tau } from './piecesKit.js'

const cache = new Map()
const sides = [-1,1]
const ivory = {stone:0xe9cfad, jewel:0x00837a, deep:0x07465c}
const ebony = {stone:0x26263b, jewel:0xa51f32, deep:0x651832}

function rook(key) {
  if (!cache.has(key)) {
    const m = sculpt()
    const p=key[0]==='w'?ivory:ebony
    m.local([0,-113,0],[1000,1000,1000],0,()=>tower(m,p))
    cache.set(key,m.geometry())
  }
  const piece = new T.Group()
  const mesh = new T.Mesh(cache.get(key),costume)
  mesh.scale.setScalar(.001)
  mesh.castShadow = mesh.receiveShadow = true
  piece.name = key
  piece.add(mesh)
  return piece
}

function tower({box,local,ball,form,loft},p) {
  const sq = (y,r) => [[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
  loft(p.deep,[sq(.113,.178),sq(.154,.178),sq(.475,.144)])
  loft(p.stone,[sq(.113,.192),sq(.137,.192),sq(.154,.181)])
  for(let i=0;i<6;i++){
    const y=.154+i*.05,r=.181-.0053*i
    const tint=new T.Color(p.stone).multiplyScalar(.93+.072*Math.cos(i*4.2))
    loft(tint,[sq(y,r-.002),sq(y+.002,r),sq(y+.047,r-.005),sq(y+.05,r-.007)])
  }
  loft(gold,[sq(.157,.184),sq(.179,.182)])
  loft(p.jewel,[sq(.451,.157),sq(.474,.16),sq(.492,.167),sq(.51,.179)])
  loft(gold,[sq(.504,.179),sq(.532,.2)])
  box(p.stone,0,.551,0,.399,.04,.399)
  box(p.deep,0,.572,0,.29,.01,.29)
  for(let i=0;i<4;i++)local([0,0,0],[1,1,1],i*tau/4,()=>{
    box(p.deep,0,.264,.173,.086,.178,.018,0,-.09)
    box(gold,0,.352,.168,.11,.018,.025)
    ball(gold,0,.405,.158,.041,.041,.015)
    ball(p.jewel,0,.405,.17,.029,.029,.008)
    for(const s of sides)for(let j=0;j<3;j++){
      box(gold,s*(.084-.006*j),.423-j*.016,.157,.087-.012*j,.009,.009,0,0,.18*s)
    }
    for (const x of [-.16,0]){
      box(p.stone,x,.614,.16,.079,.09,.079)
      box(gold,x,.658,.16,.083,.012,.083)
    }
    for (const s of sides) box(gold,s*.105,.315,.166,.012,.252,.015,0,-.106)
  })
  form(gold,[[.578,.094],[.593,.084]])
  form(p.jewel,[[.593,.064],[.605,.049]])
}

export function makeChess(code) {
  if(code[1]==='N')return makeCavalry(code)
  return code[1]==='R'?rook(code):makeCourt(code)
}

export {makeShip} from './fleetVessels.js'
