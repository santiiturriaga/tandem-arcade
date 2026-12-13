import * as T from 'three'
import {atelier,PI,sides,path,surface,noise,oval,radial} from '../mystery/world/noirKit.js'
import {buildLiftCity} from './liftCity.js'
import {buildLiftFoyer} from './liftFoyer.js'
import {liftStorm} from './liftStorm.js'
import {rideCamera,rideMotion,ease} from './rideMotion.js'
import {buildRelease} from './liftRelease.js'
import {rideTimes} from './carRide.js'
import {assembly,buildLanding} from './landingWorld.js'
export {buildLanding} from './landingWorld.js'

const half=PI/2,front=[half,0,0]
const {sin}=Math
const gilt=0xf6c57c,pale=0xffdb8a,bronze=0x9c673e,walnut=0x773a23,ebony=0x261516,ink=0x401923
const angle=n=>1.277-n*2.554/6
const frontZ=8.43

function dialMap(k){
  return surface(1024,544,(c,w,h)=>{
    c.fillStyle='#201817';c.fillRect(0,0,w,h)
    radial(c,512,487,480,[[0,'#28190c'],[.54,'#573219'],[.56,'#e69447'],[.93,'#ffe5a0'],[.99,'#df9740'],[1,'#492b16']])
    c.translate(512,487)
    for(let j=0;j<=60;j++){
      c.save();c.rotate(-angle(j/10))
      c.fillStyle='#412518'
      c.fillRect(-2,-316,j%10===0?6:2.5,j%10===0?33:15)
      if(j%10===0){
        c.textAlign='center';c.textBaseline='middle'
        c.font='bold 106px Georgia';c.fillText(j===0?'L':j/10+1,0,-382)
      }
      c.restore()
    }
    for(const s of sides){
      for(let i=0;i<3;i++)path(c,[[s*252,-16-i*14],[s*(131+i*13),-16-i*14],[s*(78+i*13),-66-i*14]],null,'#dca55f',5)
    }
    c.fillStyle='#fad694';c.textAlign='center';c.font='bold 29px Georgia';c.fillText('M E R I D I A N',0,-162)
    c.font='italic 23px Georgia';c.fillText('New York',0,-124)
    noise(c,w,h,k.rnd,16)
  })
}
function doorMap(k){
  return surface(512,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h*.45)
    for(const [t,col] of [[0,'#6c351c'],[.15,'#a16433'],[.37,'#f7c073'],[.61,'#ac6732'],[.86,'#d99b52'],[1,'#593117']])
      g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<980;i++){
      c.fillStyle=i%3?'#371e0b10':'#ffde971c';c.fillRect(k.rnd()*w,k.rnd()*h,.45+k.rnd()*1.65,44+k.rnd()*460)
    }
    c.translate(256,512)
    for(const s of sides)for(const v of sides){
      c.save();c.scale(s,v)
      const motif=[[0,0],[118,123],[118,356],[86,356],[86,390],[55,390],[55,428],[0,480]]
      path(c,motif,'#451b25','#422617',6)
      for(let j=0;j<5;j++){
        const x=14+j*22
        path(c,[[0,0],[x,142+j*39],[x,331-j*13]],null,g,6)
      }
      for(let j=0;j<4;j++){
        const u=133+j*28,y=307-j*46
        path(c,[[u,y],[u,u*.7],[0,0]],null,'#412315',4)
        path(c,[[u+5,y],[u+5,u*.7],[0,0]],null,'#fbd389',3)
      }
      c.restore()
    }
    for(const [r,fill] of [[106,'#e3a95c'],[90,'#35251c'],[78,'#b4804c'],[73,'#2c101b']])oval(c,0,0,r,r,fill)
    c.fillStyle='#ffe2a5';c.font='italic bold 106px Georgia';c.textAlign='center';c.fillText('M',-6,34)
    noise(c,w,h,k.rnd,22)
  })
}
function doorLeaf(k,s,inlay){
  const {box,plane,wood,gold,rod,ball}=k
  box(s*.454,1.149,0,.9,2.298,.065,ebony,wood)
  // The boarding shot looks at the street side of the same two leaves.
  plane(s*.454,1.152,.035,.803,2.163,0xffffff,inlay)
  plane(s*.454,1.152,-.035,.803,2.163,0xffffff,inlay,[0,PI,0])
  for(const x of [.025,.05,.853,.881])box(x*s,1.149,-.04,.016,2.284,.017,gilt,gold)
  for(const y of [.067,2.248])box(s*.454,y,-.04,.85,.025,.018,gilt,gold)
  if(s<0)box(0,1.148,-.036,.024,2.296,.012,ebony,wood)
  for(const x of [.025,.051,.853,.882])box(x*s,1.149,.04,.016,2.287,.04,gilt,gold)
  for(const y of [.068,2.248])box(s*.454,y,.048,.851,.032,.053,gilt,gold)
  for(const v of sides){
    const y=1.232+v*.162
    rod([.066*s,y,.037],[.066*s,y,.138],.018,bronze,gold,12)
    ball(.066*s,y,.138,.023,.024,.022,gilt,gold)
    rod([.066*s,y,.138],[.066*s,y-.04*v,.138],.019,gilt,gold,14)
  }
  rod([.066*s,1.1,.138],[.066*s,1.364,.138],.016,bronze,gold,16)
  for(const t of sides){
    const x=s*(.452+t*.235)
    for(const v of sides){
      const y=1.148+v*.764
      rod([x,y,.042],[x,1.148+v*.238,.042],.009,pale,gold)
      ball(x,y,.056,.019,.016,.014,pale,gold,8)
    }
  }
}
function cabin(k,lights,face,emergency){
  const {at,box,cyl,ball,rod,plane,ring,wood,gold,marble}=k
  box(0,-.053,1.5,3.17,.106,3.1,0x67503e,marble)
  box(0,3.145,1.5,3.17,.126,3.1,ebony,wood)
  box(0,2.718,.104,3.23,.821,.197,walnut,wood)
  for(const h of [.021,.045])box(0,h,.168,3.31,.016,.189,bronze,gold)
  for(const s of sides){
    box(1.267*s,1.16,.125,.726,2.321,.172,walnut,wood)
    for(const x of [.913,.978,1.012,1.419,1.475])box(x*s,1.53,.215,.031,3.06,.062,gilt,gold)
    for(let i=0;i<4;i++){
      const y=2.308+i*.031
      box(0,y,.219,3.096-.131*i,.026,.071,i%2?bronze:gilt,gold)
    }
    if(s<0)box(1.217*s,1.537,.222,.324,1.781,.059,ink,marble)
    if(s<0)for(const x of [1.077,1.357])box(s*x,1.537,.257,.022,1.764,.019,gilt,gold)
    for(const y of [2.271,2.399]){
      cyl(1.214*s,y,.279,.066,.069,bronze,gold,14,.066,front)
      ball(1.214*s,y,.328,.044,.044,.029,0xff442b,emergency,10)
    }
    at(s*1.533,0,1.566,-s*half,()=>{
      for(const [y,h] of [[.424,.85],[2.819,.559]])box(0,y,0,3.077,h,.115,walnut,wood)
      for(const x of [-1.328,1.328])box(x,1.651,.001,.447,1.88,.12,ebony,wood)
      if(s===1)box(0,1.678,0,2.31,1.773,.089,ink,marble)
      for(const y of [.094,.762,.842,2.533,2.615,3.012])box(0,y,.077,3.052,.028,.048,gilt,gold)
      for(const x of [-1.12,1.12])box(x,1.703,.075,.043,1.739,.057,gilt,gold)
      for(const x of [-1.18,0,1.18])rod([x,.91,.069],[x,.97,.181],.027,bronze,gold)
      rod([-1.322,.97,.181],[1.322,.97,.181],.038,gilt,gold,16)
      for(let n=-4;n<=4;n++){
        if(s===-1&&Math.abs(n)<4)continue
        const x=n*.259
        rod([x,.862,.069],[x,2.505,.069],.012,bronze,gold)
        for(const y of [1.05,2.314]){
          for(const u of sides)for(const v of sides)
            rod([x,y+.172*v,.087],[x+.129*u,y,.087],.009,gilt,gold,5)
          ball(x,y,.091,.026,.036,.023,gilt,gold,8)
        }
      }
    })
    if(s===-1){
      for(const y of [1.192,1.308,1.424,1.54,1.656,1.772])box(-1.214,y,.273,.192,.042,.051,bronze,gold)
    }
    for(let j=0;j<7;j++){
      const x=.783+j*.058,h=.59-j*.063
      box(s*x,2.456+h*.5,.248,.039,h,.063,j%2?bronze:gilt,gold)
    }
  }
  for(const [y,w] of [[3.072,3.11],[3.015,1.895],[2.992,1.756]])box(0,y,1.317,w,.039,1.647,bronze,gold)
  box(0,2.961,1.317,1.637,.043,1.537,0xffdc99,lights)
  for(let i=-4;i<=4;i++)box(i*.174,2.919,1.317,.021,.064,1.52,bronze,gold)
  box(0,2.704,.241,1.524,.723,.057,ebony,wood)
  for(const s of sides){
    box(.746*s,2.702,.281,.036,.701,.032,gilt,gold)
    box(0,2.702+.337*s,.284,1.518,.031,.036,gilt,gold)
  }
  plane(0,2.702,.28,1.408,.639,0xffffff,face)
  ring(0,2.447,.298,.581,.012,pale,gold,null,PI,52)
  for(const [r,z,col] of [[.082,.345,bronze],[.066,.364,gilt],[.037,.381,ebony]])cyl(0,2.447,z,r,.03,col,gold,24,r,front)
}
function windowFrame(k){
  const {box,gold}=k
  k.at(-1.566,0,1.565,half,()=>{
    for(const s of sides){
      box(1.037*s,1.677,.019,.044,1.79,.044,ink,gold)
      box(0,1.69+s*.78,.041,2.14,.014,.03,bronze,gold)
      for(const v of sides)for(let i=0;i<3;i++){
        const b=.16+.054*i
        k.rod([s*(1.02-b),1.69+v*.78,.037],[s*1.02,1.69+v*(.78-b),.037],.008,gilt,gold)
      }
    }
  })
}

export function createLift(landing=buildLanding(new T.Scene())){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,16/9,.026,230)
  scene.background=new T.Color(0x101c29)
  scene.fog=new T.FogExp2(0x122230,.041)
  const car=new T.Group(),batch=new T.Group(),k=atelier(batch,1938)
  scene.add(car);car.position.z=frontZ
  const make=fn=>assembly(k,batch,car,fn)
  const lamps=k.unlit(),red=k.unlit(),dial=k.unlit(dialMap(k)),panel=k.phong(doorMap(k),52,0x6e4e2e)
  const city=buildLiftCity(car),weather=liftStorm(car)
  const foyer=buildLiftFoyer(car)
  const release=buildRelease(k,make,lamps)
  make(()=>{cabin(k,lamps,dial,red);windowFrame(k)})
  const needle=make(()=>{
    k.face([[-.019,-.072],[-.014,.355],[-.036,.346],[0,.475],[.036,.346],[.014,.355],[.019,-.072]],.013,0x4c130e,k.gold,.003)
    k.box(0,.184,.016,.007,.393,.007,0xffdc89,k.gold)
  })
  needle.position.set(0,2.447,.307)
  needle.scale.y=.736
  const doors=sides.map(s=>make(()=>doorLeaf(k,s,panel)))
  // Near shaft members pass the window much faster than the storm skyline.
  const sill=make(()=>{
    for(let i=-1;i<=1;i++){
      k.box(-1.551,3.43*i,1.542,.055,.177,2.38,ink)
      k.box(-1.546,3.43*i+.092,1.542,.053,.022,2.38,bronze,k.gold)
      for(let n=-4;n<=4;n++)k.cyl(-1.514,3.43*i,1.542+n*.24,.017,.017,bronze,k.gold,7,.017,[0,0,half])
    }
  })
  const ambient=new T.HemisphereLight(0xffe7ce,0xc9978d,.61)
  const lamp=k.light(0,2.378,1.192,0xffce85,4.6,3.41)
  const windowLight=k.light(-1.34,1.777,1.319,0x9cd6ff,1.29,3.788)
  const alarm=k.light(1.04,2.147,.917,0xff351e,0,3.735)
  const service=k.light(.882,1.51,.91,0xffe7db,0,1.64)
  car.add(ambient,lamp,windowLight,alarm,service)
  const dark=new T.Color(0x927b99),warm=new T.Color(0xffe7da)
  const day=new T.Color(0xffe7bc),rain=new T.Color(0x96cfff)
  function update(s,reduced=false){
    const t=s.clock,power=Number(t<rideTimes.outage&&s.power!==0)
    const {opened,lift,storm,shake,emergency,strike,flash}=rideMotion(t,reduced)
    const {open,exit,pry}=release(s,reduced)
    const through=Math.max(opened,open)
    const outside=t<rideTimes.start
    foyer.visible=outside
    // The lift passes the steel spandrel at each storey, then the view
    // clears as the window reaches the top. Rain keeps falling at rest.
    city.update(reduced?0:t,storm,lift,strike,t-rideTimes.outage)
    weather(city.target,t,storm,strike,flash,power,reduced)
    sill.position.y=.333-3.43*(lift%1)
    const warning=t-rideTimes.outage+1.94
    const flicker=reduced?1:1-.49*ease(warning/.17)*(1-ease((warning-.2)/.35))
    lamps.color.setScalar(.017+power*flicker)
    dial.color.setScalar(.018+.982*power*flicker+.24*emergency)
    red.color.setScalar(.034+emergency*1.67)
    ambient.color.copy(dark).lerp(warm,power)
    ambient.intensity=(.066+(.83-.61*storm)*power*flicker+.214*emergency)*(1-open*.93)
    lamp.intensity=power*(3.86-1.51*storm)*flicker
    windowLight.color.copy(day).lerp(rain,storm)
    windowLight.intensity=.27+power*(3.89-3.34*storm)+strike*7.1
    alarm.intensity=emergency*1.85
    service.position.x=.882-pry*.648
    service.intensity=emergency*(1.14+.03*sin(t*1.91))*(1-pry*.26)*(1-exit)
    needle.rotation.z=angle(lift)+shake*.073
    doors[0].position.x=-.925*through;doors[1].position.x=.925*through
    if(pry>0||open>0)landing.update(s,5,reduced,scene)
    const cameraClock=s.tour?Math.min(t,rideTimes.outage+.45):t
    rideCamera(camera,frontZ,cameraClock,reduced,shake,pry,exit)
  }
  return {scene,camera,update}
}
