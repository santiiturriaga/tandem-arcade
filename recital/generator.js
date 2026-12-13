import * as T from 'three'
import {atelier,PI,tau,sides,surface,noise} from '../mystery/world/noirKit.js'
import {assembly} from './landingWorld.js'

const {sin,cos}=Math,front=[PI/2,0,0]
const steel=0x567073,enamel=0x285e59,dark=0x131c22,brass=0xd39951,rim=0xffdb8a,copper=0xca622f,red=0xb83121

function plaque(k,title,back){
  return k.unlit(surface(512,96,(c,w,h)=>{
    c.fillStyle=back;c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='#ffe7ac';c.lineWidth=3;c.strokeRect(5,5,w-10,h-10)
    c.font='bold 58px Georgia';c.textAlign='center';c.fillText(title,w/2,68,w-45)
    noise(c,w,h,k.rnd,15)
  }))
}
function rack(k){
  const {box,rod,wood,gold,shade}=k
  shade(0,0,2.362,1.521,.021)
  box(0,1.362,-.461,1.36,.982,.086,enamel,wood)
  box(0,1.124,-.12,1.43,.099,.794,steel)
  box(0,1.144,.274,1.45,.052,.028,brass,gold)
  for(const s of sides){
    box(.593*s,.936,-.414,.079,.761,.137,steel)
    rod([.593*s,.664,-.413],[.593*s,1.082,.208],.04,brass,gold)
    for(const t of sides)box(.611*s,1.382+t*.387,-.413,.064,.062,.022,rim,gold)
  }
}
function equipment(k,glow){
  const {box,cyl,pipe,ring,plane,gold,wood,halo}=k
  // A leather-bound survey case. The enamel badge echoes the inventory camera.
  box(0,1.431,0,1.054,.488,.421,0x6b3120,wood)
  box(0,1.619,0,1.063,.134,.427,0x874527,wood)
  box(0,1.552,0,1.086,.021,.446,brass,gold)
  for(const s of sides){
    box(.365*s,1.433,0,.083,.536,.441,dark,wood)
    box(.365*s,1.541,.229,.12,.102,.027,brass,gold)
    box(.365*s,1.541,.248,.084,.043,.012,rim,gold)
    for(const t of sides)box(.476*s,1.436+.213*t,0,.121,.082,.457,brass,gold)
    box(.544*s,1.404,0,.025,.466,.289,0x81e5ea,glow)
  }
  box(0,1.385,.225,.461,.116,.031,brass,gold)
  plane(0,1.385,.244,.439,.092,0xffffff,plaque(k,'FIELD  KIT','#123137'))
  pipe([[-.177,1.686,0],[-.138,1.793,0],[.135,1.793,0],[.177,1.686,0]],.026,dark,wood,16,8)
  box(0,1.574,.229,.227,.122,.029,dark)
  box(0,1.647,.229,.088,.029,.032,brass,gold)
  ring(0,1.575,.257,.052,.009,rim,gold,null,tau,20)
  cyl(0,1.575,.255,.043,.009,0x8fffff,glow,16,.043,front)
  for(const s of sides)halo(.528*s,1.445,.205,.62,.807,0x6ae6ff,.323)
}
function engine(k,status){
  const {box,rod,cyl,ring,plane,pipe,gold,shade,at}=k
  shade(0,-.441,3.582,2.926,.021)
  box(0,.174,-.428,2.326,.304,1.277,dark)
  box(0,.356,-.427,2.216,.081,1.175,brass,gold)
  box(0,1.159,-.509,1.966,1.635,.789,enamel)
  for(const s of sides){
    box(s*.966,1.186,-.309,.161,1.667,.733,steel)
    box(s*.963,1.965,-.319,.242,.125,.812,dark)
    for(let j=0;j<6;j++)box(s*.959,.576+j*.132,.073,.159,.042,.057,dark)
    for(const y of [.472,1.778])cyl(s*.962,y,.11,.055,.098,brass,gold,6,.055,front)
    pipe([[s*.881,.771,-.421],[s*1.26,.81,-.411],[s*1.269,1.748,-.565],[s*1.157,2.052,-.911]],.061,copper,gold,15,8)
    for(const y of [1.07,1.254,1.438])cyl(s*1.271,y,-.461-(y-1.07)*.18,.082,.059,brass,gold,10)
    rod([s*.685,1.886,-.227],[s*.685,2.454,-.209],.058,brass,gold)
  }
  for(const [r,z,d,col] of [[.876,-.305,.372,dark],[.836,-.127,.061,brass],[.781,-.117,.065,steel],[.707,-.081,.046,dark]])
    cyl(0,1.308,z,r,d,col,col===brass?gold:k.matte,36,r,front)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    at(.741*sin(a),1.308+.741*cos(a),-.045,0,()=>{
      box(0,0,0,.109,.193,.118,copper,gold)
      for(const x of [-.035,0,.035])box(x,0,.065,.011,.184,.014,brass,gold)
      if(i%2===0)cyl(0,.117,-.04,.032,.058,rim,gold,6,.032,front)
    },0,-a)
  }
  box(0,2.393,-.268,1.706,.492,.237,dark)
  box(0,2.392,-.137,1.617,.43,.054,brass,gold)
  plane(0,2.451,-.104,1.534,.251,0xffffff,plaque(k,'GENERATOR  No. 2','#0b3030'))
  plane(0,2.242,-.101,.807,.125,0xffffff,plaque(k,'HAND  START','#761e11'))
  for(const s of sides){
    cyl(s*.633,2.245,-.087,.067,.052,dark,k.matte,12,.067,front)
    cyl(s*.633,2.245,-.054,.048,.032,0xffffff,status,12,.048,front)
  }
}
function flywheel(k){
  const {cyl,ring,rod,gold}=k
  ring(0,0,0,.583,.055,steel,k.matte,null,tau,42,8)
  ring(0,0,.044,.597,.014,rim,gold,null,tau,42,5)
  for(let i=0;i<7;i++){
    const a=i*tau/7
    rod([.091*sin(a),.091*cos(a),0],[.563*sin(a-.259),.563*cos(a-.259),0],.053,i===0?red:brass,gold,7,.029)
    cyl(.587*sin(a),.587*cos(a),.056,.031,.032,i===0?red:brass,gold,6,.031,front)
  }
  cyl(0,0,0,.152,.186,steel,k.matte,18,.152,front)
  cyl(0,0,.093,.119,.044,brass,gold,16,.119,front)
}
function handle(k){
  const {rod,cyl,gold,wood}=k
  rod([0,0,.116],[.278,-.271,.131],.072,red,k.matte,8,.044)
  cyl(0,0,.147,.078,.087,rim,gold,6,.078,front)
  cyl(.278,-.271,.185,.051,.173,brass,gold,12,.051,front)
  cyl(.278,-.271,.252,.067,.127,0xa9542a,wood,12,.058,front)
  cyl(.278,-.271,.321,.062,.033,rim,gold,12,.062,front)
}

export function buildGenerator(scene){
  const batch=new T.Group(),k=atelier(batch,19382),status=k.unlit(),glow=k.unlit()
  function part(x,y,z,make,yaw=0){
    const g=assembly(k,batch,scene,()=>make(k))
    g.position.set(x,y,z);g.rotation.y=yaw
    return g
  }
  part(-3.51,0,88.42,rack,PI)
  const kit=part(-3.51,0,88.42,()=>equipment(k,glow),PI)
  part(2.86,0,76.979,()=>engine(k,status))
  const wheel=part(2.86,1.308,76.979,flywheel)
  const crank=part(2.86,1.308,76.979,handle)
  const beacon=k.light(-3.51,1.671,87.841,0x7fdfff,1.27,2.894)
  const engineLight=k.light(2.721,1.921,77.911,0xffb767,1.24,3.693)
  scene.add(beacon,engineLight)
  let spin=0,last
  return (s,reduced)=>{
    const t=s.t||0,start=s.starter||0,live=s.power===1
    const pulse=reduced?0:.19*sin(t*3.5)
    kit.visible=!s.kit
    beacon.intensity=s.kit?0:1.18+pulse
    glow.color.setScalar(1.41+pulse)
    status.color.setHex(live?0x75ffbf:0xff661e)
    engineLight.color.setHex(live?0x94ffdf:0xffba77)
    engineLight.intensity=live?1.53:1.29+pulse+start*.681
    // The freewheel takes over when the engine catches. The hand crank
    // disengages so its projecting grip never swings at running speed.
    const dt=Math.max(0,Math.min(.1,t-(last??t)))
    last=t
    if(live)spin=(spin+dt*(reduced?1.22:9.864))%tau
    else spin=0
    crank.rotation.z=-tau*2*start
    wheel.rotation.z=crank.rotation.z-spin
  }
}
