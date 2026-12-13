import * as T from 'three'
import {tau} from './piecesKit.js'
import {rng} from '../lib/kit.js'

const {sin,cos}=Math
export const gold=0xd69b43, bright=0xf2c877, ebony=0x191619, leather=0x432220
const sides=[-1,1]

// The cavalry and foot figures use the same scale and finish. Use rest-space
// coordinates so the weave, coat and patina move with each articulated part.
function finish(){
  const random=rng(771)
  const grain=new T.DataTexture(Uint8Array.from({length:256*256},()=>random()*256),256,256,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.generateMipmaps=true
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.needsUpdate=true
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.73})
  m.grain=grain
  m.onBeforeCompile=shader=>{
    shader.uniforms.tooth={value:grain}
    shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nrest=position;')
    shader.fragmentShader='varying vec3 rest;\nuniform sampler2D tooth;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uv0=vec2(rest.x+.72*rest.z,rest.y-.31*rest.z);
        float nap=texture2D(tooth,uv0*vec2(.008,.003)).r-.5;
        float mottling=texture2D(tooth,uv0*.00042).r-.5;
        float gold=smoothstep(.49,.62,vColor.r)*smoothstep(.08,.17,vColor.g-vColor.b)*(1.-smoothstep(.12,.26,vColor.b));
        diffuseColor.rgb*=1.+.19*nap+.112*mottling;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor+=.09*nap-.37*gold;
      `)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor=.31*gold;
      `)
  }
  return m
}
export const costume=finish()

// Elliptical cross sections normal to the local center line of a limb.
export function sweep(m,c,rows,n=10) {
  const pts=rows.map(([x,y,z])=>new T.Vector3(x,y,z))
  const rings=rows.map((row,i)=>{
    const axis=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
    const b=axis.clone().cross(Math.abs(axis.x)>.95?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).normalize()
    const a=b.clone().cross(axis)
    const [,,,w,h=w]=row
    return Array.from({length:n},(_,j)=>pts[i].clone()
      .addScaledVector(a,w*cos(tau*j/n)).addScaledVector(b,h*sin(tau*j/n)).toArray())
  })
  m.loft(c,rings)
}

// Origin at the throat, facing +Z. Give the cheeks, eye sockets and brows
// their own planes in the facial surface instead of pasting eyes on a sphere.
export function portrait(m,p,queen=false){
  const {form,ball,loft,rod}=m
  const skin=p.skin,lip=p.shadow
  const rings=[
    [5,8,9,11],[8,13,14,7],[12,17,21,1],[17,21,23,-1],
    [23,23,26,-3],[28,24,27,-4,1],[32,25,27,-4,1.2],[35,25,27,-4,-.8],
    [39,25,27,-4,-2],[42,25,28,-4,.5],[46,25,28,-4,.4],
    [54,24,28,-5],[63,19,24,-6],[70,10,15,-7],[72,3,5,-7]
  ].map(([y,w,d,z,relief=0])=>Array.from({length:24},(_,j)=>{
    const a=j*tau/24,x=sin(a)
    const plane=cos(a)>0?Math.min(1,Math.abs(x*4))*Math.max(0,1-(Math.abs(x)-.43)**2*5):0
    return [x*w*(queen?.94:1),y,z+d*cos(a)+relief*plane+2*plane]
  }))
  loft(skin,rings)
  form(skin,[[24,2,2,23],[26,4,3,24],[28,4,4.4,24],[31,3.3,3.5,23],[39,2.9,3,21],[43,4,3,21]],10)
  ball(lip,0,17.8,22.3,7.3,1.9,1.35,-.1,0,8)
  ball(queen?0x8f3327:0x663126,0,19.2,22.7,7.6,.85,1.1)
  for(const s of sides){
    ball(skin,s*4,26,23,2.5,2,2.7,0,0,6)
    ball(lip,s*3.6,25,24.6,1.5,.85,1.4,0,0,5)
    ball(skin,s*24,30,-4,4.2,8.4,5.1,-.1,0,6)
    ball(lip,s*26,31,-3,2.2,4.4,3.1,0,0,6)
    ball(gold,s*26,23,-3,2.1,3.4,2.1,0,0,6)
    m.local([10.4*s,37.4,20.8],[1,1,1],s*.39,()=>{
      ball(ebony,0,0,0,6.9,2.05,1.05,0,s*.095,7)
      ball(0xc4a386,0,-.32,.52,5.3,1.45,.96,0,s*.095,7)
      ball(0x271715,-s*.5,0,1.25,1.96,1.9,.7,0,0,6)
      rod(ebony,[4*s,.1,.35],[10*s,2.1,-1.8],1,.12,5)
      rod(ebony,[s*-6,5.4,.44],[s*2,6.7,1],1,1.55,6)
      rod(ebony,[s*2,6.7,1],[s*10,5.1,-2.4],1.55,.3,6)
    })
  }
}

export function headcloth(m,p,braids=false){
  const {form,ball}=m
  form(ebony,[[45,26,30,-5],[55,27,31,-6],[66,23,28,-6],[73,13,17,-6],[76,3,4,-6]])
  for(let j=-6;j<=6;j++){
    const a=.26*j,x=sin(a),z=-cos(a)
    const y=(braids?-12:13)+3*cos(4*j)
    sweep(m,j%3?ebony:0x2e2220,[[x*19,63,z*25-7,6],[x*27,48,z*30-6,5.3],
      [x*26,27,z*29-6,5.8],[x*(braids?33:27),y,z*29-10,4.5]],6)
    if(braids)ball(gold,x*33,y+2,z*29-10,4.6,3.1,4.6,0,0,6)
  }
  form(p.cloth,[[48,31,34,-6],[55,32,35,-6],[65,29,32,-8],[72,22,25,-10],[77,12,15,-11],[79,1,2,-12]],20)
  form(p.band,[[45,32,35,-6],[49,33,36,-6],[57,33,36,-6],[61,32,35,-7]],20)
  form(gold,[[45,32.5,36,-6],[48,33.5,37,-6]],20)
  form(gold,[[58,33,36,-6.5],[60,32.8,36,-7]],20)
  ball(gold,0,53,30,7,9,3.6)
  ball(p.trim,0,53,33,4.5,6,2)
}
