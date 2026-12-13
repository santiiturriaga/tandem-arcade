import * as T from 'three'
import {Batch,group,random,tone,TAU,sin,cos,clamp} from '../mystery/world/castKit.js'
import {cryptSites} from './cryptLayout.js'

const sides=[-1,1],ink='#070812',veil='#293043',bone='#b6a993',ash='#655e63'
const flame=tone('#ff5717',3),gold='#b17a46'
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}

// The long mask sits inside an open cowl. Its hollow mouth and sockets
// recede behind the edges of the cheekbones when seen from the side.
function mask(b,rand){
  b.body([[-625,25,31,170],[-570,157,123,141],[-351,246,195,109],[-125,351,287,59],
    [8,406,339,35],[144,385,328,32],[314,395,337],[457,309,237],[559,46,57]],bone,36,
    (p,a,v)=>{
      p[4]=.72+.12*sin(21*a+v*3)+.087*sin(33*a)+.07*rand()
      return p
    })
  b.body([[-537,8,5,253],[-487,86,32,258],[-335,126,46,280],[-170,164,35,327],
    [-84,122,23,356],[-117,12,8,354]],ink,22)
  for(const d of sides){
    b.gem(d*182,104,332,161,108,55,ink,18,10,.32*d)
    b.gem(d*173,94,385,83,20,13,flame,14,6,.32*d)
    b.gem(d*173,95,398,13,31,8,tone('#fff8cb',3))
    b.cord([[d*21,132,382,.33],[d*143,197,366],[d*284,244,297],[d*391,241,171,.13]],52,bone,8)
    b.cord([[d*347,41,214],[d*266,-31,285],[d*178,-102,301],[d*124,-301,243,.15]],56,bone,8)
    b.cord([[d*32,108,362,.4],[d*23,9,393],[d*48,-54,405,.65]],34,ash,7)
    for(let i=0;i<4;i++){
      const x=d*(103+i*41)
      b.cord([[x,61,367],[x,-4,366-i*9],[x*.73,-120-rand()*115,335-i*12,.03]],8+rand()*11,ink)
      const k=d*(16+i*32)
      b.cord([[k,-102-i*9,367],[k*.93,-143-i*7,374],[k*.87,-180-i*12-rand()*40,372,.09]],14,bone)
      b.cord([[k*.81,-482+i*14,281],[k*.78,-451+i*18,303],[k*.71,-412+i*20+rand()*36,308,.08]],10,ash)
    }
    for(let i=0;i<11;i++){
      const x=d*(350+rand()*154),z=rand()*265
      b.cord([[x*.4,454,z*.5],[x,163,z],[x*1.03,-312,z+72],[x*1.27,-654-rand()*671,z+112,.02]],22+rand()*53,i%3?ink:veil,6,10)
    }
  }
  // A broken sun, like the one above the nave.
  for(let i=-10;i<=10;i++){
    const a=i*.19,x=sin(a),y=cos(a),r=800+rand()*175+(i%3?0:226)
    b.cord([[x*483,y*483,-221],[x*711,y*711,-173],[x*r,y*r,-265,.015]],i%3?17:43,gold,5,5)
    b.cord([[x*688,y*688,-188],[688*sin(a+.19),688*cos(a+.19),-188]],12,gold,5,2)
  }
  b.body([[-510,544,409,-233],[7,524,430,-164],[335,478,383,-88],
    [495,380,318,-17],[613,223,220,14],[657,0,0,96]],veil,40)
}

function arm(b,joint,trunk,d){
  const shoulder=joint(trunk,883*d,-48,0)
  b.cord([[-385*d,43,-84],[0,0,0,1.18],[365*d,-307,-59,.74],[760*d,-754,80,.48]],307,veil,12,12)
  for(let i=0;i<7;i++){
    const x=(i*90+89)*d,y=-i*89
    b.cord([[x,y,118],[x+124*d,y-323,114],[x+240*d,y-958+184*sin(i*2),-110,.02]],94,veil)
  }
  const elbow=joint(shoulder,760*d,-754,80)
  b.cord([[0,0,0],[220*d,54,378,1.34],[338*d,303,765,.83],[298*d,436,864,.47]],154,ash,10,10)
  for(let i=-2;i<=2;i++)b.cord([[0,0,40],[d*(256+60*i),-27,436],[d*(328+31*i),369,824,.32]],23,bone)
  const hand=joint(elbow,298*d,436,864)
  b.gem(0,-72,93,173,91,178,ash,14,9)
  const fingers=[]
  for(let i=0;i<5;i++){
    const thumb=i===0,x=d*(i-2.4)*83,h=[147,223,245,218,175][i]
    const knuckle=joint(hand,x,-83,thumb?77:167)
    b.cord([[-x*.53,23,-142],[0,0,0],[0,-.4*h,h*.78,.67]],44,bone,7,6)
    const tip=joint(knuckle,0,-.4*h,h*.78)
    b.gem(0,0,0,38,41,37,ash)
    b.cord([[0,0,0],[0,-h*.68,h*.34,.76],[0,-h*1.12,h*.31,.49],[0,-h*1.47,-21,.015]],35,bone,7,8)
    fingers.push({knuckle,tip})
  }
  return (t,weak,pull)=>{
    const phase=t*1.26+d*1.8
    shoulder.rotation.z=d*(.16*sin(phase)-.19*weak+.48*pull)
    elbow.rotation.x=.09+.23*cos(phase)+.14*weak-.94*pull
    hand.rotation.set(.31+.17*sin(phase),-.39*d,.16*d)
    fingers.forEach(({knuckle,tip},i)=>{
      const curl=.5+.5*sin(2.32*t+d+i*.54)
      knuckle.rotation.set(.38*curl,d*(i===0?-1.1:(i-2.48)*.23),0)
      tip.rotation.x=.72*curl+.34*weak-.3*pull
    })
  }
}

export function makeKeeper(scene){
  const b=new Batch(),base=new T.Group(),frames=[],starts=[],rand=random(1957)
  function joint(parent,...p){
    const j=group(parent,...p)
    frames.push(j.matrixWorld)
    starts.push(b.p.length/3)
    return j
  }
  const trunk=joint(base)
  b.body([[-3823,45,38],[-2963,308,247],[-2113,411,271],[-1383,620,431],[-632,871,419],
    [-331,1156,540],[-69,1098,488],[149,748,376],[308,297,256],[332,0,0]],veil,96,(p,a,v)=>{
    const fold=sin(a*18+v*4)+.5*sin(a*31-v*6)
    p[0]+=73*fold*sin(a);p[2]+=73*fold*cos(a)
    p[4]=.75+.35*fold
    return p
  })
  for(let i=0;i<29;i++){
    const a=i*TAU/29,l=1220+rand()*2050
    b.cord([[891*sin(a),-174,364*cos(a)],[966*sin(a),-670,439*cos(a)],
      [791*sin(a+.34),-l*.72,499*cos(a+.34)],[647*sin(a+.84),-l,450*cos(a+.84),.01]],18+rand()*64,i%5?veil:ash,5,8)
  }
  for(const d of sides)for(let i=0;i<5;i++){
    const y=-339-i*166,w=d*(897-84*i)
    b.cord([[w,y+134,250,.25],[w*.68,y,449],[w*.29,y-144,519],[d*70,y-216,537,.05]],47-i*4,i?ash:gold,7,8)
  }
  const head=joint(trunk,0,151,414)
  mask(b,rand)
  const arms=sides.map(d=>arm(b,joint,trunk,d))
  const uniforms={frames:{value:frames},time:{value:0},weak:{value:0},pull:{value:0}}
  const mesh=b.mesh(scene,new T.ShaderMaterial({
    uniforms,vertexColors:true,side:T.DoubleSide,
    vertexShader:`
      uniform mat4 frames[${frames.length}];
      uniform float time,pull;
      attribute float joint;
      varying vec3 n,v,tint;
      void main(){
        mat4 m=frames[int(joint)];
        vec3 p=(m*vec4(position,1.)).xyz;
        float tail=smoothstep(0.,3000.,-p.y);
        float a=tail*(.73+.35*sin(time+p.y*.002)+pull*3.);
        p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
        p.x+=tail*171.*sin(time+p.y*.004);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        n=normalize(normalMatrix*mat3(m)*normal);
        v=-eye.xyz;
        tint=color;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float weak,pull;
      varying vec3 n,v,tint;
      void main(){
        vec3 normal=normalize(n),eye=normalize(v);
        normal*=dot(eye,normal)<0.?-1.:1.;
        float edge=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
        float under=max(0.,dot(normal,vec3(.43,-.78,.45)));
        float top=max(0.,dot(normal,vec3(-.52,.74,.38)));
        vec3 ether=vec3(.06,.61,.96);
        vec3 lit=tint*(.21+top*.77+under*ether*1.41);
        lit+=ether*(edge*(.21+weak*.44)+under*.017+pull*.23);
        if(tint.r>1.)lit=mix(tint,ether*2.,weak);
        gl_FragColor=vec4(lit*exp(-.004*dot(v,v)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  const ids=new Uint8Array(b.p.length/3)
  starts.forEach((start,i)=>ids.fill(i,start,starts[i+1]))
  mesh.geometry.setAttribute('joint',new T.BufferAttribute(ids,1))
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,-1100,0),4600)
  mesh.name='Keeper of the breach'
  mesh.visible=false
  const {x,z}=cryptSites.rift
  return (s,reduced)=>{
    const c=s.crypt
    mesh.visible=s.stage===20&&c.fight>0&&(c.closed||0)<.94
    if(!mesh.visible)return
    const t=reduced?0:c.fight,weak=(c.seals[0]+c.seals[1]+c.seals[2])/3
    const pull=ease((c.closed||0)/.94),rise=ease(c.fight/4)
    uniforms.time.value=t
    uniforms.weak.value=weak
    uniforms.pull.value=pull
    const p=s.p?.[0]
    mesh.rotation.y=p?Math.atan2(p.x-x,p.z-z):0
    mesh.position.set(x,-1.15+rise*(4.33-.7*weak)+.091*sin(t*1.6)-3.4*pull,z)
    mesh.scale.set(.001*(1-.94*pull),.001*(1-.54*pull),.001*(1-.94*pull))
    trunk.rotation.z=.036*sin(t)
    head.rotation.set(.31+.12*sin(t*1.8)-.68*pull,.19*sin(t*.94),.105*cos(t*1.48)+.19*weak)
    for(const pose of arms)pose(t,weak,pull)
    base.updateMatrixWorld()
  }
}
