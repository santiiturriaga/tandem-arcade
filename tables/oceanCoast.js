import * as T from 'three'
import {rng} from '../lib/kit.js'
import {range,pi,tau,mesh,group,ink,material} from './renderKit.js'
import {sculpt} from './piecesKit.js'
import {makeShip} from './pieces.js'
import {particles} from './oceanSpray.js'

// A winding, eroded shelf in the foreground, with successively softer
// ridgelines behind it. Keep the shipping channel open under the sun.
function headlands(world,rand,wind){
  const vertices=[],colors=[],indices=[],strand=new Path2D(),breakers=[]
  const haze=new T.Color(0xacc7d7)
  const add=(x,y,z,tint)=>{
    vertices.push(x,y,z)
    colors.push(tint.r,tint.g,tint.b)
  }
  const bank=(angle,distance,span,height,depth)=>{
    const near=distance<37,cols=near?187:149,rows=near?13:8,base=vertices.length/3
    const a0=rand()*tau,a1=rand()*tau,a2=rand()*tau
    let ridge=0
    for(let j=0;j<=cols;j++){
      const t=j/cols,a=angle+span*(t-.5)
      ridge=.78*ridge+(rand()-.5)*(near?.107:.097)
      const envelope=Math.sin(pi*t)**(near?.38:.7)
      const rock=.61+.23*Math.sin(t*11+a0)+.13*Math.sin(t*25+a1)+.053*Math.sin(t*69+a2)+ridge
      const elevation=height*envelope*Math.max(.14,rock)
      const ledge=Math.sin(t*13+a2)*1.4+Math.sin(t*49+a0)*.68+ridge*3
      const pillar=rand()*.23
      for(let i=0;i<=rows;i++){
        const f=i/rows,y=elevation*f-.13
        const r=distance+ledge+height*(near?.21*f+.71*f**6:1.06*f*f)+pillar+rand()*.27+.32*Math.sin(j*.183+f*2.4)
        const x=r*Math.sin(a),z=-r*Math.cos(a)
        if(i===0&&near){
          if(!j)strand.moveTo(x,z)
          else strand.lineTo(x,z)
        }
        const grass=near&&f>.8+ridge*.58
        const stone=new T.Color(grass?0x71734a:near?0x5d5a54:0x364851)
        const band=.8+.18*Math.sin(y*14+x*.9+z*.57)
        stone.multiplyScalar((.67+rand()*.45+pillar)*(.54+.67*f)*(grass?1:band))
        stone.lerp(haze,depth+(1-f)**2*(near?.025:.105))
        add(x,y,z,stone)
        const k=base+j*(rows+1)+i
        if(i&&j)indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1)
      }
    }
  }
  for(const args of [[-.78,79,1.93,11,.64],[1.21,88,1.51,13,.7],[-.54,50,1.24,6.8,.33],
    [-.93,28,1.17,4.94,.081],[.91,44,.92,6.9,.36],[1.04,24,.84,3.4,.075],[1.97,58,1.55,8,.51],
    [2.57,31,1.15,4.2,.14],[-2.57,71,1.8,11,.57],[-1.4,47,1.08,6,.32]])bank(...args)

  // Each stack has its own joint angles, erosion profile and waterline.
  function crag(x,z,w,d,h){
    const n=8,angles=range(n).map(i=>tau*(i+rand()*.44)/n)
    const radii=range(n).map(()=>.73+rand()*.42)
    const lean=(rand()-.5)*.64
    const stone=new T.Color(rand()<.58?0x4f4940:0x45494b)
    const levels=[[-.16,1.15],[.11,.98],[.48,.82],[.87,.71],[1,.51],[1.03,.013]]
    for(const [j,[v,scale]] of levels.entries()){
      const start=vertices.length/3
      for(let i=0;i<n;i++){
        const a=angles[i],r=scale*radii[i]*(.91+rand()*.23)
        const dx=w*(r*Math.sin(a)+v*lean*1.35),dz=d*r*Math.cos(a)
        const y=j?h*(v+.15*dx/w+rand()*.064):-.27
        const tone=stone.clone().multiplyScalar((.62+rand()*.63)*(.47+.8*v))
        if(j===4&&h>1&&rand()>.27)tone.lerp(new T.Color(0x7c774c),.62)
        tone.lerp(haze,.013+Math.min(.12,Math.max(0,Math.hypot(x,z)-18)*.004))
        if(j===1){
          if(i)strand.lineTo(x+dx,z+dz)
          else strand.moveTo(x+dx,z+dz)
          if(i===n-1)strand.closePath()
        }
        add(x+dx,y,z+dz,tone)
        const k=start+i,l=start+(i+1)%n
        if(j)indices.push(k-n,l-n,k,k,l-n,l)
      }
    }
  }
  function reef(x,z,w,d,h,count){
    crag(x,z,w*.47,d*.52,h*.92)
    for(let j=0;j<count;j++){
      const a=j*2.4,r=rand()**.61
      const dx=Math.sin(a)*w*r,dz=Math.cos(a)*d*r
      const s=(.12+.43*rand())*(1.1-.47*r)
      crag(x+dx,z+dz,w*s,d*s,h*(1.17-r)*(.45+.68*rand()))
      if(r>.62&&dz>0&&j%2)breakers.push([x+dx,z+dz+d*s,rand()*4,rand()*.55+.31])
    }
  }
  reef(-11.5,-19,3.77,2.61,1.26,48)
  reef(-6.8,-20.4,1.7,1.19,.63,13)
  reef(-14.6,-13.8,3.4,2.7,1.28,38)
  reef(13.9,-15.7,3.22,2,1.49,43)
  reef(10.8,-18.1,1.3,1.41,.7,11)
  reef(-1.7,24,5.2,2.8,2.8,31)
  reef(21.8,8.2,3.94,2.3,1.9,29)
  reef(-18.4,4.1,3.25,2.44,1.63,22)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  mesh(world,g,new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:{wind:{value:wind}},
    vertexShader:`
      varying vec3 rock,face,tone;
      void main(){
        rock=position; face=normal; tone=color;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 rock,face,tone;
      uniform sampler2D wind;
      void main(){
        vec2 q=vec2(rock.x+.51*rock.z,rock.y-.14*rock.x+.12*rock.z);
        vec3 coarse=texture2D(wind,q*vec2(.28,.43)).rgb-.5;
        vec3 grain=texture2D(wind,q*vec2(.91,1.85)+.16*coarse.rb,-.6).rgb-.5;
        vec3 n=normalize((gl_FrontFacing?face:-face)+.63*coarse+.41*grain);
        float light=max(.0,dot(n,normalize(vec3(.69,.63,-.57))));
        float vein=texture2D(wind,q*vec2(.24,.53)+grain.rg*.2).b-.5;
        float detail=1.-smoothstep(24.,62.,length(cameraPosition-rock));
        vec3 c=tone*(.43+light*.69+.33*n.y+detail*(.48*vein+.74*grain.b+.43*coarse.b));
        c+=vec3(.105,.085,.048)*smoothstep(.23,.69,coarse.b+grain.b*.45+n.y*.24);
        float distanceToEye=length(cameraPosition-rock);
        float mist=.23*smoothstep(25.,81.,distanceToEye)+.065*exp(-max(.0,rock.y)*2.);
        c=mix(max(c,vec3(.014,.022,.027)),vec3(.46,.61,.72),mist);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))

  // Bake the distance bands just once. Texture-space +Y is world +Z.
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='black'
  ctx.fillRect(0,0,512,512)
  ctx.translate(256,256)
  ctx.scale(6.4,6.4)
  ctx.lineJoin=ctx.lineCap='round'
  for(let i=12;i>=1;i--){
    ctx.strokeStyle='rgb('+Math.round(255*(1-i/13)**1.8)+' 0 0)'
    ctx.lineWidth=i*.44
    ctx.stroke(strand)
  }
  const coastMap=new T.CanvasTexture(canvas)
  coastMap.flipY=false
  return {coastMap,breakers}
}

function lighthouse(world){
  const m=sculpt(),tower=group(world,-11.5,.17,-19)
  m.rod(0x4b5559,[0,.6,0],[0,1.22,0],.48,.39,12)
  m.rod(0xede6cd,[0,1.2,0],[0,2.97,0],.32,.203,16)
  for(const y of [1.53,2.42])m.rod(0xb64c38,[0,y,0],[0,y+.24,0],.413-y*.065,.394-y*.065,16)
  for(const y of [1.48,1.94,2.34,2.72])m.box(0x213743,0,y,.393-y*.065,.065,.127,.032)
  m.rod(0x1c3845,[0,2.95,0],[0,3.06,0],.325,.325,16)
  m.rod(0xffd46c,[0,3.06,0],[0,3.35,0],.185,.185,12)
  for(let i=0;i<8;i++){
    const x=.185*Math.sin(i*pi/4),z=.185*Math.cos(i*pi/4)
    m.rod(0x283442,[x,3.03,z],[x,3.35,z],.017)
  }
  m.rod(0x9d3c27,[0,3.35,0],[0,3.58,0],.286,.024,12)
  m.box(0xdccfb9,.61,1.33,.16,.69,.4,.55)
  m.box(0x8b4030,.61,1.56,.16,.79,.096,.64)
  m.box(0x6d4331,.863,1.659,.14,.091,.25,.105)
  for(const x of [.44,.76])m.box(0x173744,x,1.36,.44,.102,.174,.03)
  mesh(tower,m.geometry(),material(0xffffff,{vertexColors:true,roughness:.74}))
  mesh(tower,new T.SphereGeometry(.145,8,6),ink(0xfff8c4),0,3.19,.09)
}

export function coast(world,wind){
  const rand=rng(309)
  const {coastMap,breakers}=headlands(world,rand,wind)
  const surf=particles(world,breakers.length*71)
  lighthouse(world)
  const gulls=range(10).map(()=>{
    const v=group(world),w=.22+rand()*.19
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([
      0,0,-.075, w*.37,.068,-.066, w*.94,-.013,.093, w*.45,.052,.024, 0,0,.042,
      0,.017,-.132,.032,.019,-.009,0,.02,.135
    ],3))
    g.setIndex([0,1,3,1,2,3,0,3,4,5,6,7])
    const m=ink(0x36424a,{side:T.DoubleSide})
    const left=mesh(v,g,m),right=mesh(v,g,m)
    left.scale.x=-1
    return {v,left,right,x:rand()*12-6,y:rand()*2.12+1.56,z:-11-rand()*8}
  })
  const liners=[makeShip(4),makeShip(3)]
  for(const ship of liners)world.add(ship)
  return {coastMap,update(time){
    for(const [x,z,phase,height] of breakers){
      const u=(time*.42+phase)%1
      if(u>.63)continue
      for(let j=0;j<71;j++){
        const f=(u-.087*Math.sin(j*4.8))/(.39+.15*Math.cos(j*17.2))
        if(f<0||f>1)continue
        const h=4*f*(1-f)*height*(.76+.39*Math.cos(j*3.57+phase))
        surf.dot(x+Math.sin(j*4.17)*(.28+f*.53)-.28*f,h,z+.35*f+.18*Math.sin(j*8),
          j%4===0?.113+f*.14:.017+f*.035,.79,.93,.98,(1-f)*(j%4===0?.28:.77))
      }
    }
    surf.end()
    for(const [i,{v,left,right,x,y,z}] of gulls.entries()){
      v.position.set(x+Math.sin(time*.16+i*.014)*5,y+.32*Math.sin(time*.8+i),z+3*Math.cos(time*.16+i*.014))
      v.rotation.y=-time*.16-.88+i*.063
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
