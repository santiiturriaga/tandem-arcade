import * as T from 'three'
import {sides,PI,tau} from '../mystery/world/noirKit.js'
import {ink,iron,brass,half,flat,candles} from './cryptKit.js'

const {sin,cos,abs}=Math
const bone=0xd5c4a6,stain=0x98846a,hollow=0x120f10

// A tapered cranium with inset orbits, a split nasal opening, projecting
// cheekbones and a lower jaw. Its local origin sits beneath the incisors.
export function skull(k,x,y,z,scale=1,yaw=0,lock=false){
  const {at,ball,box,rod,matte,gold}=k
  const ivory=lock?0xd0ad75:bone,material=lock?gold:matte
  at(x,y,z,yaw,()=>{
    const l=(x,y,z,a,b,c,color=ivory,rot)=>ball(x*scale,y*scale,z*scale,a*scale,b*scale,c*scale,color,material,lock?14:8,rot)
    const bar=(a,b,r,color)=>rod(a.map(v=>v*scale),b.map(v=>v*scale),r*scale,color,material,6)
    l(0,.157,-.022,.094,.103,.118)
    l(0,.104,.024,.075,.047,.074)
    l(0,.067,.068,.058,.028,.041)
    l(0,.029,.071,.053,.022,.036,stain)
    l(0,.017,.083,.051,.016,.027)
    for(const s of sides){
      l(s*.04,.13,.079,.04,.04,.021,stain)
      l(s*.04,.127,.083,.036,.032,.023,hollow,[0,0,s*.19])
      l(s*.043,.16,.08,.047,.014,.023,ivory,[0,0,-s*.16])
      l(s*.071,.093,.064,.021,.018,.021)
      l(s*.007,.086,.107,.008,.018,.009,hollow,[0,0,s*.22])
      bar([s*.045,.016,.075],[s*.066,.057,-.001],.011,ivory)
      bar([s*.066,.057,-.001],[s*.072,.092,.004],.012,ivory)
      for(let i=0;i<4;i++){
        const a=(i+.51)*.259
        box(s*.055*sin(a)*scale,.049*scale,(.065+.045*cos(a))*scale,.012*scale,.021*scale,.011*scale,ivory,material,[0,s*a,0])
      }
    }
  })
}

function femur(k,x,y,z,angle,length){
  const {at,rod,ball}=k
  at(x,y,z,angle,()=>{
    rod([-length/2,0,0],[length/2,0,0],.014,0xc8b799,k.matte,6,.019)
    for(const s of sides)for(const t of sides)
      ball(length*.5*s,.007*t,.013*t,.028,.023,.022,bone,k.matte,6)
  },0,(k.rnd()-.5)*.16)
}

export function remains(k,x,z,angle=0,full=false){
  const {at,shade,rnd,rod,pipe}=k
  at(x,0,z,angle,()=>{
    shade(0,0,1.9,1.2,.009)
    skull(k,-.255,.012,-.109,1.13,-.44+rnd()*.93)
    for(let i=0;i<7;i++)femur(k,rnd()*.966-.494,.034+rnd()*.052,rnd()*.473-.18,rnd()*PI,.21+rnd()*.262)
    if(full){
      rod([-.148,.062,-.061],[.39,.043,-.061],.033,bone)
      for(let i=0;i<8;i++){
        const x=-.115+.051*i,w=.102+.046*sin(i*.43)
        pipe([[x-.019,.033,-.06-w],[x,.105,-.066-w*.945],[x-.018,w+.063,-.06],
          [x,.097,-.06+w],[x-.017,.024,-.06+w*.797]],.01,bone,k.matte,10,5)
      }
      for(const s of sides)femur(k,.524,.044,.16*s,.26*s,.399)
    }
  })
}

export function tomb(k,j){
  const {box,rod,ball,rock,ring,gold,at,plane}=k
  const cover=j%4!==1
  box(0,1.49,.026,1.994,2.647,.072,0x17161a,rock)
  for(const s of sides){
    box(s*.967,1.485,.092,.126,2.625,.097,0x898072,rock)
    box(s*.891,1.52,.145,.026,2.329,.037,0xb8a183,rock)
  }
  for(const y of [.21,2.744]){
    box(0,y,.116,2.176,.128,.184,0x90816e,rock)
    box(0,y+.081,.111,2.034,.038,.147,0xafa38b,rock)
  }
  if(cover){
    box(0,1.491,.077,1.723,2.31,.089,0x746e61,rock)
    box(0,1.914,.124,.108,.864,.073,0xb5a48b,rock)
    box(0,2.09,.137,.614,.103,.081,0xb5a48b,rock)
    ring(0,2.09,.153,.233,.021,brass,gold,null,tau,20,5)
    for(const x of [-.71,.71])for(const y of [.46,2.45])ball(x,y,.137,.046,.046,.033,brass,gold,6)
    for(let i=0;i<6;i++)box(0,1.237-i*.092,.125,[.86,.62,.47,.76,.92,.53][i],.024,.016,0x3b3430)
    for(let i=0;i<3;i++)rod([-.784+i*.257,2.62,.137],[-.691+i*.201,2.35,.138],.009,0x463833)
  }else{
    for(let i=0;i<3;i++){
      const y=.604+i*.683
      box(0,y,.141,1.83,.093,.264,0x8e897b,rock)
      for(let q=-2;q<=2;q++)femur(k,.316*q,y+.079,.147,-.24+k.rnd()*.41,.28)
      skull(k,.39*((j+i)%3-1),y+.106,.177,1.07,.5-k.rnd())
    }
  }
  if(j%3===0)at(0,0,.331,0,()=>candles(k,0,.01,0,2))
  if(j%3===1)plane(-.407,2.267,.289,1.27,1.32,0xcacdd2,k.web)
}

export function cameraRelic(k){
  const {box,ball,cyl,ring,rod,gold,wood,basic,halo}=k
  box(0,.151,0,.503,.303,.261,0x252024,wood)
  for(const s of sides){
    box(s*.235,.154,0,.036,.324,.269,brass,gold)
    box(0,.147+s*.143,.13,.486,.026,.024,0xba9159,gold)
    rod([s*.149,.293,0],[s*.114,.403,0],.016,brass,gold)
    for(const y of [.035,.253])ball(s*.208,y,.154,.015,.015,.009,0xffe6aa,gold,7)
  }
  rod([-.114,.403,0],[.114,.403,0],.018,ink,wood)
  cyl(0,.155,.184,.119,.136,ink,gold,24,.096,[half,0,0])
  for(const z of [.169,.193,.219,.249])ring(0,.155,z,.112-(z-.169)*.144,.012,brass,gold)
  ball(0,.155,.255,.091,.091,.037,0x239bb7,basic,14)
  ring(0,.155,.282,.059,.007,0x99ffff,basic)
  ball(-.023,.183,.292,.018,.018,.012,0xe0ffff,basic)
  cyl(.16,.333,0,.035,.065,brass,gold)
  box(-.172,.335,0,.083,.077,.117,iron)
  box(-.172,.341,.063,.064,.042,.012,0xbbeaff,basic)
  halo(0,.166,.318,1.55,1.55,0x54eaff,.96)
}

// One draw per crawler, with legs flexed in the vertex shader. Limbs
// alternate in groups of four. The front legs probe ahead of the body.
export function crawlers(scene,k,lower){
  const {ball,rod}=k
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:48,specular:0x785d4b})
  const clock={value:0}
  m.onBeforeCompile=shader=>{
    shader.uniforms.time=clock
    shader.vertexShader='uniform float time; attribute float leg;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float ph=time*14.+leg*3.141593;
      float foot=smoothstep(.027,.14,abs(position.x));
      transformed.y+=max(0.,cos(ph))*.042*foot;
      transformed.z+=.035*sin(ph)*foot;
    `)
  }
  ball(0,.068,-.059,.064,.063,.094,0x331d18,m,10)
  ball(0,.059,.035,.057,.048,.062,0x100d10,m,9)
  for(const s of sides){
    ball(s*.023,.073,.091,.009,.009,.012,0xeb6417,m,6)
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.044,a=[s*.039,.055,z*.6],b=[s*(.094+.036*sin(j)),.14-.011*j,z*1.47],c=[s*(.153+.047*sin(j)),.054,z*2.39],d=[s*.176,.004,z*2.63]
      rod(a,b,.011,0x2c1916,m,5,.01);rod(b,c,.011,0x251715,m,5,.008);rod(c,d,.008,0x201113,m,5,.003)
    }
  }
  const unit=k.flush('Cellar spider')
  const mesh=unit.children[0],g=mesh.geometry,p=g.attributes.position,feet=[]
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),x=p.getX(i)
    feet.push((Number(x>0)+Number(z>0)+Number(abs(z)>.086))%2)
  }
  g.setAttribute('leg',new T.Float32BufferAttribute(feet,1))
  const paths=lower?[[0,412.83],[-8,408.84],[-5.2,406],[.3,406.34],[6,402],[8,399.5],[.2,398.44],[-5.1,392],[5,388]]:
    [[-.46,358.76],[2.24,364.5],[-2.33,356.37]]
  const spiders=paths.map(([x,z],j)=>{
    const obj=j?unit.clone():unit
    obj.scale.setScalar(.56+j%3*.133);scene.add(obj)
    return {obj,x,z}
  })
  return (t,fast,reduced)=>{
    clock.value=reduced?0:t
    for(const [i,{obj,x,z}] of spiders.entries()){
      const a=clock.value*(.82+i%3*.16)+i*8
      obj.visible=!fast||i%3!==1
      obj.position.set(x+.893*sin(a),.008,z+.36*sin(2*a))
      obj.rotation.y=Math.atan2(.893*cos(a),.72*cos(2*a))
    }
  }
}
