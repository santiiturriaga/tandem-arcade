import * as T from 'three'
import {surface,noise,oval,radial,PI,tau,sides} from '../mystery/world/noirKit.js'
import {workshop,stations,bronze,coal,iron,red,front} from './serviceKit.js'
export {prepareRoof} from './roof.js'

const {sin,cos}=Math
function wheel(k,x,y,z,r){
  const {ring,rod,cyl,gold}=k
  ring(x,y,z,r,.024,red,gold,null,tau,26)
  for(let j=0;j<5;j++){
    const a=j*tau/5
    rod([x,y,z-.028],[x+r*sin(a),y+r*cos(a),z],.017,red,gold)
  }
  cyl(x,y,z-.112,.043,.29,bronze,gold,8,.043,front)
}

function boiler(k,s,fire){
  const {at,box,cyl,ring,rod,gauge,metal,gold,shade,halo,pool,stamp,pipe}=k
  at(2.86*s,0,-4.17,0,()=>{
    shade(0,-1.7,6.295,6.48)
    box(0,.208,-1.97,3.57,.403,4.267,iron,metal)
    box(0,.803,-1.83,3.037,1.31,3.845,coal,metal)
    const drum=(z,r,d,col,m=metal,n=48)=>cyl(0,1.992,z,r,d,col,m,n,r,front)
    drum(-1.989,1.56,3.922,0x3f4d4f)
    for(const z of [-3.71,-2.21,-.768,-.06])drum(z,1.604,.14,coal)
    drum(.041,1.492,.097,0x243338)
    for(const [r,t,c] of [[1.56,.048,bronze],[1.326,.026,iron],[1.212,.054,coal],[1.127,.018,bronze]])ring(0,1.992,.112,r,t,c,metal,null,tau,56)
    for(let i=0;i<36;i++){
      const a=i*tau/36
      cyl(1.425*sin(a),1.992+1.425*cos(a),.131,.052,.081,bronze,metal,6,.052,front)
    }
    gauge(0,2.667,.144,.303,'PSI')
    stamp(s<0?'F I R E   •   1':'F I R E   •   2',0,2.089,.126,1.21,.184)
    for(const t of sides){
      const x=t*.81
      pipe([[x,1.87,.126],[x,1.96,.264],[x,2.732,.264],[x,2.8,.127]],.046,bronze,gold,12,7)
      for(const y of [2.067,2.605])cyl(x,y,.261,.089,.086,iron,metal)
      wheel(k,x,2.28,.486,.186)
      box(t*.842,1.211,.19,.276,.173,.211,bronze,metal)
      cyl(t*.864,1.22,.27,.07,.305,coal,metal)
    }
    box(0,1.198,.157,1.59,1.019,.122,coal,metal)
    box(0,1.192,.244,1.382,.827,.083,0x70452a,metal)
    box(0,1.201,.303,1.242,.67,.063,0x130f0f)
    box(0,1.198,.344,1.159,.57,.03,0xff5712,fire)
    for(let j=-5;j<=5;j++)box(j*.105,1.201,.372,.061,.611,.044,coal,metal)
    for(let j=-1;j<=1;j++)box(0,1.195+j*.286,.396,1.235,.041,.03,coal,metal)
    halo(0,1.18,.46,4.313,2.944,0xff4810,.521)
    pool(0,1.285,.81,3.52,0xff3907,10)
    for(const x of [-.841,.841]){
      cyl(x,3.894,-1.57,.275,1.45,iron,metal,16)
      for(const y of [3.675,4.34])cyl(x,y,-1.57,.35,.135,bronze,metal,16)
    }
  })
}

function plumbing(k){
  const {box,cyl,at,metal,gold,rod,pipe,shade,gauge,stamp}=k
  for(const s of sides){
    // Main runs, elbow joints, flanges and pipe hangers.
    for(let i=0;i<5;i++){
      const x=s*(1.31+i*.726),r=[.172,.101,.244,.079,.128][i],y=4.01+sin(i)*.23
      cyl(x,y,0,r,18,i%2?bronze:iron,metal,12,r,front)
      for(let j=-7;j<9;j+=3){
        cyl(x,y,j,r+.061,.106,coal,metal,12,r+.061,front)
        if(i===2)rod([x,y,j],[x,4.91,j],.027,iron,metal)
      }
    }
    for(const z of [-7.8,-2.06,3.37,7.9]){
      box(0,4.697,z,28,.482,.341,coal,metal)
      box(0,4.456,z,28,.042,.531,iron,metal)
      box(s*13.893,2.3,z,.368,4.6,.476,coal,metal)
    }
    for(let i=0;i<3;i++){
      const y=1.1+i*.966
      cyl(s*13.629,y,0,.186,18,i===0?bronze:iron,metal,14,.186,front)
      for(let j=-8;j<9;j+=3)cyl(s*13.629,y,j,.226,.14,coal,metal,12,.226,front)
    }
    // Return lines run in the brick recesses beside the lift.
    at(s<0?-8.3:6.43,0,8.78,PI,()=>{
      for(let j=0;j<3;j++){
        const x=s*(2.54-j*.287),y=3.413-j*.274
        pipe([[-s*6.89,y,0],[-s*.83,y,0],[x-s*.448,y,0],[x,y-.462,0],[x,1.49,0],[x,.16,0]],.096,j===1?bronze:iron,metal,24,8)
        for(const h of [.33,1.18,2.148])cyl(x,h,0,.139,.114,coal,metal)
      }
      wheel(k,s*2.535,1.58,.211,.242)
      gauge(s*1.963,1.612,.162,.149,'PSI')
      for(const x of [-.864,-3.642])box(s*x,3.117,.102,.126,1.059,.066,iron,metal)
    })
    box(0,.151,s*8.933,27.8,.301,.152,iron,metal)
    at(s*4.65,0,3.37,0,()=>{
      shade(0,0,1.89,1.68)
      for(const y of [.16,4.254])box(0,y,0,.707,.299,.707,iron,metal)
      box(0,2.25,0,.242,4.5,.49,0x434443,metal)
      for(const a of sides){
        box(0,2.335,a*.229,.48,4.268,.075,iron,metal)
        for(let i=0;i<5;i++)box(0,.432+i*.176,a*.274,.473,.073,.018,0xe6a146,metal)
        rod([0,3.05,0],[2.139*a,4.56,0],.098,iron,metal,5)
      }
      cyl(.322*s,1.982,0,.081,4.01,bronze,gold)
      wheel(k,.322*s,1.765,.221,.167)
    })
    at(s*10.82,0,-5.25,0,()=>{
      for(const z of [-1.445,1.445]){
        shade(0,z,4.775,4.774)
        cyl(0,1.977,z,1.372,3.66,0x495653,metal,24)
        k.ball(0,3.71,z,1.371,.44,1.371,iron,metal,24)
        for(const y of [.32,.533,1.751,3.3,3.677])cyl(0,y,z,1.41,.113,coal,metal,24)
      }
      stamp('S T E A M',0,2.405,2.832,1.331,.293)
      gauge(0,1.517,2.779,.22,'PSI')
      for(const a of sides)pipe([[.592*a,3.949,1.446],[.592*a,4.384,1.446],[.592*a,4.53,.725],[.592*a,4.53,-1.232],[.592*a,3.949,-1.446]],.123,bronze,metal,16,9)
    })
    at(s*11.72,0,4.86,-s*PI/2,()=>{
      shade(0,0,5.991,5.47)
      box(0,.24,0,3.053,.454,2.899,iron,metal)
      cyl(0,1.352,-.304,.903,1.991,0x435d5b,metal,24,.903,front)
      for(let j=0;j<11;j++)cyl(0,1.352,.61-.175*j,.961,.056,coal,metal,24,.961,front)
      cyl(0,1.352,.84,.571,.477,bronze,metal,24,.571,front)
      wheel(k,0,1.352,1.25,.426)
      stamp('F E E D   P U M P',0,.288,1.454,1.481,.226)
      for(const a of sides)pipe([[a*.52,1.36,.11],[a*1.149,1.36,.11],[a*1.211,1.767,.114],[a*1.211,4.779,.114]],.134,bronze,metal,13,9)
    })
  }
}

function leaks(k){
  const origins=[[-1.91,.203,-3.61],[3.924,.31,-3.29],[-10.3,.16,-1.83],[11.137,.212,3.52],[-4.986,1.591,3.61]]
  const {group,rnd}=k
  const steam=surface(128,128,(c,w,h)=>{
    for(let j=0;j<80;j++){
      const a=rnd()*tau,r=rnd()*39
      radial(c,64+r*sin(a),64+r*cos(a),11+rnd()*14,[[0,'#a7bfcc55'],[1,'#a6cbd000']])
    }
  })
  const mat=new T.MeshBasicMaterial({map:steam,opacity:.42,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const puffs=new T.InstancedMesh(new T.PlaneGeometry(),mat,origins.length*11)
  puffs.frustumCulled=false
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
      mvPosition.xy+=position.xy*instanceMatrix[0].x;
      gl_Position=projectionMatrix*mvPosition;`)
  }
  group.add(puffs)
  const streaks=new T.InstancedMesh(new T.CylinderGeometry(.007,.007,.14,4),new T.MeshBasicMaterial({color:0xaadfff,transparent:true,opacity:.55}),18)
  group.add(streaks)
  const m=new T.Matrix4(),col=new T.Color()
  return (t,fast,reduced)=>{
    const n=fast?5:11
    puffs.count=n*origins.length
    let j=0
    for(const [x,y,z] of origins)for(let i=0;i<n;i++){
      const a=(t*(reduced?.09:.39)+i/n+x+16)%1,r=.56+a*2.181
      puffs.setMatrixAt(j,m.makeScale(r,r,r).setPosition(x+a*.736+a*.32*sin(i*3+t),y+a*2.585,z+a*.367))
      puffs.setColorAt(j++,col.setScalar(.289*sin(PI*a)*(1-a)))
    }
    for(let i=0;i<18;i++){
      const a=(t*(reduced?.47:1.146)+i*.3264)%1
      streaks.setMatrixAt(i,m.makeTranslation(i<9?-1.304:3.49,3.88*(1-a*a),i<9?1.17:2.23))
    }
    puffs.instanceMatrix.needsUpdate=puffs.instanceColor.needsUpdate=streaks.instanceMatrix.needsUpdate=true
  }
}

export function* prepareBasement(scene){
  const k=yield* workshop(scene,false)
  const {plane,box,cyl,rod,metal,basic,halo,pool}=k
  const bricks=k.phong(surface(512,512,(c,w,h)=>{
    c.fillStyle='#534d44';c.fillRect(0,0,w,h)
    for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
      const x=(i+.5*(j%2))*85.34,y=j*32
      c.fillStyle=k.choose(['#824a36','#985c42','#785140','#8f533f','#684539'])
      c.fillRect(x+1,y+1,83,30);c.fillStyle='#dfbc8e7a';c.fillRect(x+1,y+1,83,2)
      c.fillStyle='#260f0c8e';c.fillRect(x+1,y+29,83,2)
    }
    for(let i=0;i<380;i++)oval(c,k.rnd()*w,k.rnd()*h,k.rnd()*32,k.rnd()*122,'#100d0e10')
    noise(c,w,h,k.rnd,40)
  },true),14,0x242120)
  for(const s of sides){
    plane(0,2.5,s*9,28,5,0xffffff,bricks,[0,s<0?0:PI,0],9,1.6,64,22)
    plane(s*14,2.5,0,18,5,0xffffff,bricks,[0,-s*PI*.5,0],6,1.6,42,22)
    for(const z of [-1.02,1.02]){
      box(s*14,2.298,z,.564,.22,.16,bronze,metal)
      box(s*1.673,.018,z*4.51,.057,.024,8.402,0xe3b55a,metal)
    }
    for(const x of [1.95,8.86]){
      box(s*x,.017,0,.35,.03,18,coal)
      for(let j=-60;j<=60;j++)box(s*x,.034,j*.148,.317,.013,.046,iron,metal)
    }
  }
  plane(0,4.93,0,28,18,0x434a4d,metal,[PI/2,0,0],6,4)
  const fire=k.unlit(),mains=k.unlit()
  for(const z of [-7.4,-1,5.86]){
    rod([0,4.889,z],[0,3.692,z],.027,coal)
    cyl(0,3.656,z,.469,.296,0x305056,metal,20,.12)
    cyl(0,3.501,z,.416,.025,0xffdfa4,mains,20)
    k.ball(0,3.433,z,.128,.134,.128,0xffdda1,mains)
    pool(0,3.35,z,4.51,0xffcd81,2.53)
  }
  // A sliver of pavement shows above the furnace room.
  box(0,3.061,-8.911,5.574,1.54,.061,0x91b5c8,basic)
  for(let i=-12;i<=12;i++)box(i*.233,3.05,-8.838,.042,1.62,.12,coal)
  for(const y of [2.296,3.051,3.796])box(0,y,-8.85,5.64,.074,.124,coal)
  halo(0,3.091,-8.62,6.58,4.512,0x91caff,.69)
  pool(0,3.068,-7.79,5.84,0x59bfff,6)
  yield
  plumbing(k)
  yield
  for(const s of sides){boiler(k,s,fire);yield}
  const steam=leaks(k)
  const toggle=yield* stations(k,false)
  yield
  const day=new T.Color(0xffe2b5),night=new T.Color(0x90bdd5)
  const ambient=new T.HemisphereLight(0x95c8db,0xcda28f,.477)
  const side=new T.DirectionalLight(0xc8e1fe,.386)
  side.position.set(-3,5,-6)
  scene.add(side,ambient)
  const boilerLight=k.light(0,1.495,-2.27,0xff5219,11,8.56)
  const work=k.light(.31,3.226,1.07,0xffc57b,0,13.87)
  scene.fog=new T.FogExp2(0x142630,.068)
  scene.background=new T.Color(0x11151d)
  function update(s,fast,reduced){
    const t=s.t,p=s.power?1:0,f=reduced?0:.083*sin(t*9)+.043*sin(t*19)
    const flash=reduced?0:(s.bolt||0)**2
    boilerLight.intensity=15+f*23
    fire.color.setScalar(1+f*2.6)
    ambient.color.copy(night).lerp(day,p*.91)
    ambient.intensity=.16+1.18*p+.76*flash
    side.intensity=.15+.634*p+2.07*flash
    work.intensity=34*p
    mains.color.setScalar(.06+p)
    scene.fog.density=.059-.022*p
    scene.fog.color.setHex(p?0x48322b:0x132430)
    k.wet(reduced?0:t,p);steam(t,fast,reduced);toggle(s)
  }
  update({t:0})
  return {update}
}
