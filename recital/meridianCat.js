import * as T from 'three'
import {Batch,group,front,TAU,sin,cos,clamp,lerp} from '../mystery/world/castKit.js'

const coat=0x292934,ink=0x111019,ash=0x414151,silk=0x948788
const sides=[-1,1]
const poses=['sleep','wake','watch','defend']
// Positions in millimetres. The spine runs across the counter, leaving the
// face free to turn toward the player. Each station gives x,y,z and radii.
const spines=[
  [[-238,88,7,1,1],[-224,93,6,55,63],[-185,100,3,88,100],[-123,103,-10,102,122],[-56,99,-29,99,107],[10,93,-43,87,88],[65,92,-38,83,85],[109,89,-25,67,70],[135,88,-14,36,48],[145,89,-4,1,1]],
  [[-234,90,6,1,1],[-216,93,5,57,70],[-180,98,1,88,103],[-124,106,-10,105,118],[-53,108,-25,104,102],[11,117,-36,91,90],[66,139,-30,91,83],[108,150,-17,76,72],[139,161,-8,44,48],[148,170,-2,1,1]],
  [[-226,121,5,1,1],[-209,122,4,65,69],[-173,124,-1,101,97],[-120,129,-12,122,114],[-58,158,-27,103,99],[5,192,-35,93,84],[59,222,-31,106,86],[111,236,-17,101,85],[145,247,-9,66,58],[166,245,0,1,1]],
  [[-232,226,6,1,1],[-220,234,5,55,51],[-181,253,1,91,80],[-119,276,-8,98,89],[-49,300,-22,87,79],[12,309,-27,90,73],[77,290,-23,98,80],[129,265,-16,99,77],[165,239,-7,68,55],[183,233,0,1,1]]
]
const heads=[[127,110,64,.14,-.36,-.21],[141,236,54,-.07,-.14,.055],[142,366,50,-.26,.04,.015],[205,299,53,-.19,.19,-.075]]
const tails=[
  [[-177,91,-42],[-242,64,-8],[-250,43,78],[-208,36,129],[-121,36,157],[-36,34,160],[39,29,150],[89,24,137],[116,24,125]],
  [[-177,95,-42],[-237,77,-2],[-259,43,72],[-217,38,134],[-119,36,160],[-32,34,164],[24,37,160],[53,53,138],[59,70,118]],
  [[-171,145,-38],[-237,102,-7],[-254,56,57],[-225,37,121],[-161,35,157],[-89,34,164],[-32,37,153],[0,53,126],[6,69,109]],
  [[-175,243,-30],[-236,248,-20],[-285,295,-4],[-293,370,14],[-267,425,29],[-227,464,46],[-186,472,64],[-153,459,82],[-147,436,97]]
]

function body(parent,fur,p){
  const b=new Batch(),standing=p===3
  const back=spines[p],head=heads[p]
  b.grid(24,back.length-1,(u,v,i,j)=>{
    const [x,y,z,h,d]=back[j],a=u*TAU
    return [x,y+h*cos(a),z+d*sin(a),coat,.71+.39*cos(a)]
  },true)
  const [,chest,z]=back[7]
  b.body([[chest-58,40,47,z,102],[chest,74,72,z,112],[lerp(chest,head[1],.52),70,69,4,lerp(112,head[0],.5)],[head[1],56,54,head[2],head[0]]],coat)
  for(const s of sides){
    const x=[133,146,123,142][p]+s*(standing?17:8),z=[68,57,8,5][p]+s*[37,43,48,61][p]
    const y=chest
    // Front legs fold under the chin. Hind legs hinge back at the hocks.
    b.body([[12,20,22,z,x],[32,24,25,z,x],[y*.44,22,22,z,x-8],[y*.65,31,25,z-6,x-22],[y*.85,43,37,-17+s*49,106],[y,47,39,-16+s*45,94],[y+50,20,18,-16+s*39,90]],coat,14)
    const h=back[3][1],hx=standing?-164+s*25:-54,hz=s*(standing?56:70)
    b.body([[9,22,20,hz,hx],[31,30,24,hz,hx-6],[h*.39,25,22,hz,hx-(standing?46:58)],[h*.60,52,39,hz,hx+3],[h*.84,74,51,hz,-104],[h,81,53,hz*.81,-128],[h+48,67,41,hz*.76,-138],[h+78,27,24,hz*.69,-135],[h+83,1,1,hz*.65,-135]],coat,16)
    for(const [px,pz] of [[x,z],[hx,hz]]){
      b.gem(px+9,18,pz+4,36,18,28,coat,12,7)
      for(let i=-1;i<=1;i++)b.gem(px+28,13,pz+5+i*15,20-i*i*4,13,11,0x343440,8,5)
    }
  }
  const path=new T.CatmullRomCurve3(tails[p].map(v=>new T.Vector3(...v)))
  // Same angle at every keyframe prevents the tail turning inside out
  // when it lifts from the marble and curls over the raised back.
  const n=new T.Vector3(),m=new T.Vector3(),axis=new T.Vector3(0,0,1)
  const start=b.p.length/3
  b.grid(14,36,(u,v)=>{
    const a=u*TAU,r=(standing?42:36)*(1-.37*v)*Math.min(1,Math.sqrt(20*(1-v)))
    const q=path.getPoint(v),t=path.getTangent(v)
    n.crossVectors(t,axis).normalize()
    m.crossVectors(t,n)
    q.addScaledVector(n,r*cos(a)).addScaledVector(m,r*sin(a))
    return [q.x,Math.max(0,q.y),q.z,coat,.85+.26*v]
  },true)
  const mesh=b.mesh(parent,fur)
  const sway=new Float32Array(b.p.length/3)
  for(let i=start;i<sway.length;i++)sway[i]=((i-start)/(sway.length-start))**4
  mesh.geometry.setAttribute('sway',new T.BufferAttribute(sway,1))
  return mesh
}

function features(head,fur){
  const b=new Batch(),ears=[],eyes=[],lids=new Batch()
  b.body([[-58,18,22,26],[-48,46,49,15],[-33,71,62,7],[-15,87,68,0],[6,85,72,-1],[29,78,67,-3],[52,62,56,-5],[65,38,41,-7],[70,13,16,-7],[71,1,1,-7]],coat,32)
  for(const s of sides){
    const ear=group(head,s*50,37,-9),e=new Batch()
    ears.push(ear)
    const shell=[[-21,39,35,0,0],[4,39,30,0,2*s],[32,28,19,-2,13*s],[66,13,10,-4,22*s],[85,4,4,-6,27*s],[88,1,1,-6,28*s]]
    e.body(shell,coat,16)
    e.grid(10,10,(u,v)=>{
      const w=u*2-1
      const x=s*(3+23*v)+w*(29-28*v),y=4+74*v+5*w*w
      return [x,y,front(shell,x,y)+.85,0x93575c,.39+.56*v+.3*w*w]
    })
    for(let i=0;i<4;i++)e.cord([[-17*s,3+i*5,24],[(1+i*3)*s,14+i*9,27-i*3,.1]],2.4,0x776269,4,2)
    e.mesh(ear,fur)
    // Tapered cheeks, whisker pads and the dark stripe under the nose.
    for(let i=0;i<3;i++)b.cord([[58*s,-7-i*9,16,1],[79*s,-14-i*9,18,.63],[(99-i*5)*s,-17-i*13,9,.015]],17,coat,8,5)
    b.gem(18*s,-28,65,27,20,21,0x46434c,18,10,s*.17)
    b.cord([[0,-27,88,.55],[s*2,-40,85],[s*16,-44,81,.85],[s*29,-40,76,.1]],1.8,ink)
    for(let i=0;i<4;i++){
      const y=-20-i*5
      b.gem((26+i%2*6)*s,y,84-i%2*3,1.6,1.4,1.3,ink)
      b.cord([[s*29,y,82,.63],[s*64,y+8-i*4,90],[s*(98+i*2),y+10-i*6,98,.69],[s*(146-i*5),y+8-i*9,105,.06]],.91,silk,4,9)
    }
    // Eyeliner follows the same slant as the outer corner of the iris.
    lids.cord([[13*s,5,75,.2],[33*s,1,71],[52*s,6,59],[62*s,14,51,.04]],3.5,ink,6,12)
    b.cord([[18*s,23,67,.02],[36*s,31,60],[59*s,30,48,.03]],3,ash)
    const eye=group(head,34*s,6,65)
    eye.rotation.order='YXZ'
    eye.rotation.y=.37*s
    eye.rotation.z=.19*s
    eyes.push(eye)
    const iris=new Batch()
    iris.grid(22,12,(u,v)=>{
      const x=2*u-1,h=Math.pow(Math.max(0,1-x*x),.75),y=2*v-1
      const edge=Math.max(Math.abs(x),Math.abs(y))
      return [x*23,y*h*15,3.3+5*h*(1-y*y),edge>.94?ink:y>.48?0x2cba6c:y>0?0x66ff79:0xb4ff6d,1]
    })
    iris.gem(0,0,8.6,4.1,13.9,1.65,0x041811,12,9)
    iris.gem(-6,4.7,10,3.1,3.1,1,0xffffff)
    iris.gem(9,-5,9,1.4,1.4,.8,0xeaffb8)
    iris.mesh(eye,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
    const glow=new Batch()
    glow.grid(20,5,(u,v)=>[52*v*cos(TAU*u),42*v*sin(TAU*u),12,0x37ff86,.44*(1-v)**3],true)
    glow.mesh(eye,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}))
  }
  b.body([[-30,2,2,89],[-21,12,6,88],[-17,12,6,88],[-15,5,3,87]],0x754d58,12)
  for(const s of sides)b.gem(s*6,-21,93,3.5,1.6,1.2,ink,8,4,s*.38)
  b.mesh(head,fur)
  const chin=group(head,0,-41,60),jaw=new Batch()
  jaw.gem(0,-8,2,29,14,20,ash,16,8)
  jaw.mesh(chin,fur)
  const mouth=group(head,0,-40,63),hiss=new Batch()
  hiss.gem(0,-14,1,27,21,13,0x240d18,20,10)
  hiss.gem(0,-27,10,15,6,6,0xd06a78,16,7)
  for(const s of sides)hiss.body([[-22,.4,.5,16,14*s],[-11,3.5,3.5,16,17*s],[1,5,4,15,18*s]],0xffedd2,10)
  hiss.mesh(mouth,fur)
  return {eyes,ears,chin,mouth,closed:lids.mesh(head,fur)}
}

export function createCat(){
  const root=new T.Group(),rig=group(root),head=group(rig)
  root.name='Meridian • the house cat'
  rig.scale.setScalar(.001)
  const fur=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:22,specular:0x17151f})
  fur.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=diffuseColor.rgb*.18+rim*(vec3(.013,.023,.049)+max(0.,normal.y-.45*normal.x)*vec3(.072,.041,.018));
      #include <opaque_fragment>`)
  }
  const {eyes,ears,chin,mouth,closed}=features(head,fur)
  const coatMaterial=fur.clone(),flick=new T.Vector3()
  coatMaterial.onBeforeCompile=shader=>{
    fur.onBeforeCompile(shader)
    shader.uniforms.flick={value:flick}
    shader.vertexShader='attribute float sway; uniform vec3 flick;\n'+shader.vertexShader.replace(
      '#include <morphtarget_vertex>','#include <morphtarget_vertex>\ntransformed+=flick*sway;')
  }
  const animal=body(rig,coatMaterial,0),geo=animal.geometry
  for(const key of ['position','normal'])geo.morphAttributes[key]=[]
  for(let i=1;i<4;i++){
    const target=body(rig,fur,i)
    for(const key of ['position','normal'])geo.morphAttributes[key].push(target.geometry.attributes[key])
    rig.remove(target)
    target.geometry.dispose()
  }
  animal.updateMorphTargets()
  const shade=new Batch(),rgba=[]
  function contact(x,z,w,d,opacity){
    shade.grid(20,6,(u,v)=>{
      rgba.push(.005,.002,.007,opacity*(1-v*v)**2)
      return [x+v*w*cos(u*TAU),1,z+v*d*sin(u*TAU),ink]
    },true)
  }
  contact(-13,24,313,217,.75)
  for(const s of sides){
    contact(151,32+s*49,89,74,.78)
    contact(-126,5+s*63,136,64,.63)
  }
  const shadow=shade.mesh(rig,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
  shadow.geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
  const tailShade=new Batch(),alpha=[]
  tailShade.grid(18,5,(u,v)=>{
    alpha.push(.005,.002,.007,.69*(1-v*v)**2)
    return [v*216*cos(u*TAU),1,v*56*sin(u*TAU),ink]
  },true)
  const tailShadow=tailShade.mesh(rig,shadow.material)
  tailShadow.geometry.setAttribute('color',new T.Float32BufferAttribute(alpha,4))

  let last
  const weights=[1,0,0,0],h=Array(6)
  function animate(t,pose='sleep',reduced=false){
    const index=Math.max(0,poses.indexOf(pose))
    const dt=t-last
    const step=reduced||last===undefined||dt<0?1:1-Math.exp(-dt*(index===3?12:5))
    last=t
    h.fill(0)
    for(let i=0;i<4;i++){
      weights[i]=lerp(weights[i],i===index?1:0,step)
      if(i)animal.morphTargetInfluences[i-1]=weights[i]
      for(let j=0;j<6;j++)h[j]+=weights[i]*heads[i][j]
    }
    const [sleep,wake,watch,defend]=weights
    const time=reduced?0:t,breath=sin(time*2.48),shift=sin(time*1.51),blink=reduced?0:clamp(1-Math.abs(time%5.3-3.7)*9)
    animal.scale.y=1+breath*(.009+.015*sleep)
    tailShadow.position.set(-73-53*watch,0,145)
    tailShadow.scale.set(1-.32*watch,1,1-defend)
    tailShadow.visible=defend<.95
    flick.set(sin(time*3.2)*(3+watch*21+defend*13),shift*(1+watch*14+defend*8),breath*(4+defend*26))
    head.position.set(h[0],h[1]+breath*2,h[2])
    head.rotation.set(h[3]+shift*.034,h[4]+watch*sin(time*.89)*.31,h[5]+wake*shift*.061,'YXZ')
    const open=(1-sleep)*(1-blink*(1-defend))*(1-.16*wake)
    closed.visible=open<=.11
    for(let i=0;i<2;i++){
      const ear=ears[i],s=sides[i],twitch=reduced?0:Math.max(0,cos(time*1.7+3*i))**45
      ear.rotation.set(-.18*sleep-.55*defend-.24*twitch,s*(.37+.2*shift+.26*twitch),-s*(.09+.21*sleep+defend*.99+.21*twitch))
      eyes[i].visible=!closed.visible
      eyes[i].scale.y=open
    }
    const gape=defend*(.93+.07*sin(time*15))
    chin.position.y=-41-24*gape
    mouth.visible=gape>.08
    mouth.scale.y=gape
  }
  animate(0,'sleep',true)
  last=undefined
  return {root,animate}
}
