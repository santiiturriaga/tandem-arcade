import * as T from 'three'
import {PI,tau,atelier,sides,surface,path,oval,radial,noise} from '../mystery/world/noirKit.js'
import {ease,previousView,stride} from './corridor.js'
import {liner,sitter,clockFace} from './corridorArt.js'

const {sin,cos}=Math,brass=0xd8a061,rim=0xffdf9e,walnut=0x4b2923,ink=0x191522
const half=2.29,high=3.44,bay=4.5
function runner(k){
  return k.phong(surface(640,576,(c,w,h)=>{
    c.fillStyle='#782134';c.fillRect(0,0,w,h)
    for(const d of sides){
      c.save();c.translate(d<0?0:w,0);c.scale(-d,1)
      for(const [x,t,v] of [[0,58,'#281622'],[6,3,'#da8e57'],[14,29,'#283636'],[14,2,'#ebaf6c'],[44,3,'#dfa363'],[55,5,'#d39056'],[67,2,'#eeac68']]){
        c.fillStyle=v;c.fillRect(x,0,t,h)
      }
      for(let y=-24;y<=h+24;y+=48)path(c,[[19,y-20],[39,y],[19,y+20],[19,y+2],[31,y+2]],null,'#d48c56',3)
      c.restore()
    }
    for(let i=-1;i<=7;i++)for(let j=0;j<5;j++){
      const x=128+96*j,y=96*i+(j%2?48:0)
      path(c,[[x,y-80],[x+67,y],[x,y+80],[x-67,y],[x,y-80]],null,'#ae5944',2)
      path(c,[[x,y-41],[x+28,y],[x,y+41],[x-28,y]],'#502131','#d18b4e',2)
      path(c,[[x,y-23],[x+18,y],[x,y+23],[x-18,y]],'#aa503a')
      oval(c,x,y,6,11,'#d9995d')
    }
    noise(c,w,h,k.rnd,53,true)
  },true),4,0x120909)
}
function damask(k){
  return k.phong(surface(384,384,(c,w,h)=>{
    c.fillStyle='#365052';c.fillRect(0,0,w,h)
    for(let i=-1;i<6;i++)for(let j=-1;j<5;j++){
      const x=96*j+48*(i%2),y=i*96
      for(let a=-4;a<=4;a++){
        const b=a*.197
        path(c,[[x,y+42],[x+52*sin(b),y-40*cos(b)],[x+57*sin(b),y-55*cos(b)]],null,'#b98e5369',1.7)
        oval(c,x+56*sin(b),y-49*cos(b),1.8,6,'#c78f5368',b)
      }
      path(c,[[x-48,y-45],[x,y+46],[x+48,y-45]],null,'#b5824b90',2)
    }
    noise(c,w,h,k.rnd,18,true)
  },true),9,0x160e09)
}
function sign(k,text,back,color,size){
  return k.unlit(surface(512,146,(c,w,h)=>{
    c.fillStyle=back;c.fillRect(0,0,w,h)
    c.fillStyle=color;c.strokeStyle=color;c.lineWidth=2
    for(const x of [7,12])c.strokeRect(x,x,w-x*2,h-x*2)
    c.font='bold '+size+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='12px'
    c.fillText(text,w*.51,h*.54)
    noise(c,w,h,k.rnd,13)
  }))
}
function panel(k,x,y,z,w,h){
  const {box,gold,wood}=k
  box(x,y,z,w,h,.064,0x321c1a,wood)
  for(const d of sides){
    box(x+d*(w-.042)/2,y,z+.044,.035,h,.05,walnut,wood)
    box(x,y+d*(h-.042)/2,z+.044,w,.035,.05,walnut,wood)
    box(x+d*(w-.112)/2,y,z+.033,.008,h-.11,.012,brass,gold)
    box(x,y+d*(h-.112)/2,z+.033,w-.11,.008,.012,brass,gold)
  }
}
function sconce(k,x,y){
  const {box,cyl,rod,halo,pool,gold,basic}=k
  box(x,y,.082,.18,.56,.057,ink)
  box(x,y,.12,.146,.5,.03,brass,gold)
  for(const d of sides){
    box(x,y+d*.23,.16,.14,.05,.2,brass,gold)
    cyl(x,y+d*.255,.222,.125,.053,brass,gold,12,.144)
    cyl(x,y+d*.301,.222,.084,.04,brass,gold)
    cyl(x,y+d*.333,.222,.05,.035,brass,gold)
  }
  for(let i=-2;i<=2;i++){
    const a=i*.65
    rod([x+.123*sin(a),y-.24,.222+.123*cos(a)],[x+.123*sin(a),y+.24,.222+.123*cos(a)],.007,brass,gold)
  }
  cyl(x,y,.222,.112,.46,0xffe5a9,basic,16)
  halo(x,y,.37,1.7,2,0xffac46,.52)
  halo(x,y,.358,.62,.91,0xffedbe,.64)
  pool(x,y,.3,2.3,0xffa350,5.2)
}
function shell(k,paper,rug){
  const {box,plane,at,ring,cyl,halo,wood,gold,marble,basic,pool}=k
  const number=sign(k,'707','#281616','#dfb67a',88)
  plane(0,-.012,-13,4.66,31,0x68534e,marble,[-PI/2,0,0],2,13,16,148)
  plane(0,.002,-13,2.55,31,0xfff4e9,rug,[-PI/2,0,0],1,13,16,148)
  plane(0,high,-13,4.6,31,0x9f8061,k.matte,[PI/2,0,0],1,1,18,144)
  for(const d of sides){
    at(d*half,0,-13,-d*PI/2,()=>{
      plane(0,1.72,0,31,high,0xffffff,paper,null,11,1.5,144,22)
      for(const [y,h,w,col] of [[.06,.12,.116,0x291811],[.15,.048,.13,brass],[.965,.118,.092,walnut],[1.04,.041,.16,brass],[1.08,.046,.19,walnut],[3.16,.036,.09,brass],[3.23,.12,.15,walnut],[3.32,.072,.26,brass],[3.4,.096,.39,0x462e27]])
        box(0,y,w/2+.01,31,h,w,col,col===brass?gold:wood)
      for(let i=0;i<41;i++)panel(k,-15+i*.75,.53,.033,.74,.82)
    })
    for(const x of [1.37,1.42,2.02])box(x*d,-.006,-13,.02,.009,31,brass,gold)
    for(const x of [1.2,1.24,1.74]){
      box(x*d,3.426,-13,.035,.027,31,brass,gold)
      if(x!==1.24)box(x*d,3.384,-13,.093,.065,31,walnut,wood)
    }
  }
  for(let i=0;i<7;i++){
    const z=1.5-i*bay
    box(0,3.255,z,4.55,.27,.32,walnut,wood)
    box(0,3.106,z,4.45,.036,.34,brass,gold)
    box(0,3.075,z,4.45,.027,.24,ink)
    for(const d of sides){
      at(d*(half-.004),0,z,-d*PI/2,()=>{
        box(0,1.61,.111,.41,3.22,.22,walnut,wood)
        for(let j=-2;j<=2;j++)box(j*.068,1.65,.23,.023,2.87,.033,brass,gold)
        for(const [y,h,w] of [[.19,.37,.51],[.406,.079,.49],[2.89,.09,.51],[3,.14,.61],[3.13,.087,.75]]){
          box(0,y,.145,w,h,.29,h>.1?walnut:brass,h>.1?wood:gold)
        }
      })
      at(d*half,0,z-2.22,-d*PI/2,()=>{
        box(0,1.29,.124,1.31,2.58,.13,0x2d1615,wood)
        panel(k,0,1.78,.191,1.09,1.38);panel(k,0,.535,.191,1.09,.91)
        for(const e of sides){
          box(e*.663,1.324,.212,.124,2.65,.16,walnut,wood)
          box(e*.695,1.324,.299,.014,2.65,.028,brass,gold)
          sconce(k,e*1.27,2.05)
        }
        for(let n=0;n<3;n++)box(0,2.56+.081*n,.186,1.51+n*.092,.079,.28+n*.028,n===1?brass:walnut,n===1?gold:wood)
        box(0,1.82,.239,.42,.141,.033,brass,gold)
        plane(0,1.82,.258,.383,.112,0xffffff,number)
        box(.44,1.016,.27,.095,.219,.055,brass,gold)
        k.ball(.44,1.054,.36,.052,.052,.052,rim,gold)
      })
    }
    const zz=z-2.25
    ring(0,3.397,zz,.69,.023,brass,gold,[PI/2,0,0],tau,48)
    for(const [y,r,h,col] of [[3.392,.48,.096,walnut],[3.322,.395,.058,brass],[3.255,.351,.097,0xffda97],[3.192,.361,.041,brass],[3.157,.28,.045,0xfff1b7],[3.124,.29,.025,brass],[3.09,.173,.05,0xffeac4]]){
      cyl(0,y,zz,r,h,col,col===brass?gold:col===walnut?wood:basic,32)
    }
    halo(0,3.06,zz,2.22,1.25,0xffb760,.43)
    pool(0,3.14,zz,3.35,0xffc172,5.4)
    pool(0,.08,zz,3.32,0xffc37c,2)
  }
}
function endWall(k,paper){
  const {box,plane,gold,wood,halo,at}=k
  const exit=sign(k,'EXIT','#971d17','#fff4ce',93)
  for(const d of sides){
    plane(d*1.51,1.72,0,1.66,high,0xf3c29b,paper,null,1,2,8,16)
    for(let i=0;i<2;i++)panel(k,d*(1.2+i*.71),.39,.053,.697,.76)
    for(const [y,h] of [[.12,.1],[.78,.08],[.844,.027],[2.68,.042],[3.19,.08]])box(d*1.54,y,.085,1.6,h,.154,h>.05?walnut:brass,h>.05?wood:gold)
    box(d*.736,1.3,.04,.166,2.6,.26,walnut,wood)
    for(const x of [.67,.718,.797])box(d*x,1.3,.182,.014,2.6,.032,brass,gold)
    at(d*1.449,1.588,0,0,()=>{
      box(0,0,.054,1.08,1.409,.1,0x170f0d,wood)
      for(const [a,t,z,col] of [[.178,.058,.121,brass],[.117,.038,.144,0x855227],[.069,.016,.155,rim],[.029,.029,.133,ink],[0,.013,.146,rim]]){
        for(const q of sides){
          box(q*(.875+a)/2,0,z,t,1.202+a+t,.046,col,gold)
          box(0,q*(1.202+a)/2,z,.875+a,t,.046,col,gold)
        }
      }
      box(0,.788,.168,.62,.038,.302,0x4e2d19,gold)
      box(0,.751,.314,.657,.056,.083,brass,gold)
      box(0,.713,.292,.572,.021,.03,0xffe4ae,k.basic)
      halo(0,.698,.27,.97,.5,0xfca052,.18)
      k.pool(0,.7,.5,1.9,0xffc591,3.4)
    })
  }
  plane(0,3.045,0,1.49,.91,0xf6c99b,paper)
  for(let j=0;j<4;j++)box(0,2.515+.062*j,.095,1.659+.091*j,.065,.284+j*.024,j%2?brass:walnut,j%2?gold:wood)
  box(0,2.811,.139,.851,.27,.188,brass,gold)
  plane(0,2.811,.237,.813,.239,0xffffff,exit)
  halo(0,2.811,.254,2.52,.89,0xf22114,.57)
  k.pool(0,2.77,.44,1.65,0xf73416,4)
}
function leaf(k){
  const {box,plane,ring,cyl,gold,wood}=k
  k.at(.653,0,0,0,()=>{
    box(0,1.263,0,1.306,2.525,.102,0x49291f,wood)
    panel(k,0,.501,.065,1.152,.85)
    panel(k,0,1.696,.065,1.152,1.414)
    for(const q of sides)for(let i=0;i<5;i++)box(q*(.075+i*.072),.497,.116,.016,.646-.069*i,.018,brass,gold)
    for(let i=-3;i<=3;i++)box(i*.102,1.653,.106,.02,1.18-Math.abs(i)*.122,.022,brass,gold)
    box(.506,1.042,.157,.092,.324,.037,brass,gold)
    k.ball(.498,1.079,.234,.068,.066,.066,rim,gold,18)
    box(0,2.216,.141,.437,.155,.042,brass,gold)
    plane(0,2.216,.165,.411,.127,0xffffff,sign(k,'707','#270f0c','#ffcc85',96))
    cyl(0,1.588,.144,.441,.061,ink,wood,64,.441,[PI/2,0,0])
    for(const [r,t,col] of [[.438,.013,rim],[.414,.023,brass],[.393,.012,ink],[.379,.007,rim]])ring(0,1.588,.176,r,t,col,gold,null,tau,64,8)
  })
}
function shadow(k){
  const {ball,rod,basic}=k,col=0x090a0e
  ball(0,1.43,0,.205,.421,.15,col,basic)
  rod([0,.047,0],[0,1.4,0],.37,col,basic,15,.133)
  ball(.03,1.96,0,.119,.172,.12,col,basic,16,[0,.15,-.31])
  rod([0,1.6,0],[.03,1.94,0],.08,col,basic)
  for(const q of sides){
    rod([q*.135,1.72,0],[q*.264,1.037,.058],.068,col,basic,9,.038)
    rod([q*.264,1.037,.058],[q*.279,.76,.136],.039,col,basic,9,.022)
    ball(.04+q*.044,1.973-q*.013,.114,.013,.006,.006,0xffefcf,basic)
  }
  k.shade(0,0,1.3,1.07)
}
export function* prepareCorridor(scene){
  scene.background=new T.Color(0x04070a)
  scene.fog=new T.FogExp2(0x1b2935,.036)
  const batch=new T.Group(),k=atelier(batch,707)
  const flush=parent=>{
    k.finish()
    parent.add(...batch.children)
  }
  const wall=new T.Group(),door=new T.Group(),apparition=new T.Group()
  scene.add(wall,apparition);wall.add(door)
  door.position.set(-.653,0,.052)
  yield
  const rug=runner(k),paper=damask(k)
  yield
  shell(k,paper,rug);flush(scene)
  // The hallway's practicals and lamp glows fade together as the wall
  // gets away. Keep the end wall's artwork and EXIT sign legible.
  const glow=scene.children.find(x=>x.material?.blending===T.AdditiveBlending).material
  yield
  endWall(k,paper);flush(wall)
  leaf(k);flush(door)
  shadow(k);flush(apparition)
  yield
  const works=[]
  for(const [i,draw] of [liner,clockFace,sitter].entries()){
    const faces=[]
    const geo=i===1?new T.CircleGeometry(.379,64):new T.PlaneGeometry(.875,1.202)
    for(const changed of [false,true]){
      let seed=101+i
      const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const mat=new T.MeshBasicMaterial({map:draw(rnd,changed),color:0xf3dcb9})
      const face=new T.Mesh(geo,mat)
      face.position.set(i===1?.653:(i-1)*1.449,1.588,i===1?.181:.128)
      ;(i===1?door:wall).add(face)
      faces.push(face)
    }
    works.push(faces)
    yield
  }
  const voidMat=new T.MeshBasicMaterial({color:0x010205})
  const beyond=new T.Mesh(new T.PlaneGeometry(4.7,3.8),voidMat)
  beyond.position.set(0,1.74,-1.44);wall.add(beyond)
  const sky=new T.HemisphereLight(0xc5d7ef,0x77514a,.67)
  const key=new T.PointLight(0xffc980,5.6,5.6,1.5)
  const pool=new T.PointLight(0xffddad,4.1,6,1.65)
  const rimLight=new T.PointLight(0x729de3,8,9,1.5)
  wall.add(key);key.position.set(0,2.34,1.42)
  scene.add(sky,pool,rimLight)
  const specks=[]
  for(let i=0;i<660;i++)specks.push((k.rnd()-.5)*4.2,k.rnd()*3.2,-k.rnd()*27)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(specks,3))
  const dust=new T.Points(geo,new T.PointsMaterial({
    size:.019,map:surface(32,32,c=>radial(c,16,16,16,[[0,'#ffe0b9'],[1,'#ffdb8200']])),
    transparent:true,depthWrite:false,opacity:.5,blending:T.AdditiveBlending
  }))
  scene.add(dust)
  return {update(s,cam,view,reduced,fast){
    const l=s.loop,d=l.d,t=s.t,escaping=l.phase==='escape'
    const retreat=ease((d-3.7)/6.3),pulse=sin(PI*retreat),settle=ease((d-19)/5)
    wall.position.z=-11.5-15.36*retreat
    const turn=escaping||l.phase==='turn'
    const open=turn?ease((l.time-.59)/.81):0
    const move=turn?ease((l.time-.68)/1.47):0
    door.rotation.y=open*1.49
    voidMat.color.setHex(escaping?0xffedbb:0x010205)
    const photo=previousView(l,view),bits=photo?l.before:l.now
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const face=works[i][j]
      face.visible=(bits>>i&1)===j
      face.material.color.setHex(photo?0xe3d5bd:0xf8e4cc)
    }
    const drift=reduced?0:(1-settle)
    cam.position.set(drift*(.043*sin(d*2.21)+.086*sin(t*.85)),1.602+drift*.024*sin(d*4.42),-d-move*(reduced?1.1:2.64))
    cam.rotation.set(-.025*(1-settle),0,drift*(.005*sin(d*2.21)+.032*pulse*(l.pass%2?-1:1)),'YXZ')
    cam.aspect=16/9;cam.fov=64+drift*pulse*11-12*settle
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    const chill=ease((d-4)/3)*(1-ease((d-12.4)/3.5))
    const flick=reduced?0:pulse*(.5+.42*sin(17*t))
    const dark=Math.min(1,chill*(l.pass?.92:.58)+.16*flick)
    sky.intensity=.53-.38*dark
    k.basic.color.setRGB(1-.95*dark,1-.82*dark,1-.48*dark)
    glow.opacity=1-.94*dark
    pool.position.set(0,2.55,-d-.2)
    pool.intensity=(3.3-3.1*dark)*(1-.68*settle)
    key.intensity=2.1+open*4
    rimLight.position.set(0,2.02,-d-7.1)
    rimLight.intensity=(1-settle)*(5+23*dark)
    scene.fog.density=.025+.032*dark
    dust.visible=!fast&&!photo
    dust.position.set(.15*sin(t*.32),.11*cos(t*.21),.17*cos(t*.64))
    // Cross the carpet while the fixtures are out, disappearing through
    // the opposite door. Its shadow moves with it, even in reduced motion.
    const side=l.pass%2?1:-1
    const cross=2.8-1.96*ease((d-6.4)/1.4)-1.33*ease((d-7.8)/4)-2.42*ease((d-11.8)/1.4)
    apparition.visible=!escaping&&((l.pass>0&&d>6.4&&d<13.2)||(turn&&l.wrong))
    apparition.position.set(l.wrong?.06:side*cross,0,wall.position.z+(l.wrong?-.36:4.1))
    apparition.rotation.z=l.wrong?-.073:reduced?0:.097*sin(t*.8)
  }}
}
