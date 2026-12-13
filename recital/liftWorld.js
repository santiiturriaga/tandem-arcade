import * as T from 'three'
import {atelier,PI,sides,path,surface,noise,oval,radial} from '../mystery/world/noirKit.js'
import {manhattan} from './lobbySky.js'
import {assembly,buildLanding} from './landingWorld.js'
export {buildLanding} from './landingWorld.js'

const half=PI/2,front=[half,0,0]
const {sin,exp}=Math
const gilt=0xf6c57c,pale=0xffdb8a,bronze=0x9c673e,walnut=0x773a23,ebony=0x261516,ink=0x132629
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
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
      path(c,motif,'#183432','#422617',6)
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
    for(const [r,fill] of [[106,'#e3a95c'],[90,'#35251c'],[78,'#b4804c'],[73,'#152925']])oval(c,0,0,r,r,fill)
    c.fillStyle='#ffe2a5';c.font='italic bold 106px Georgia';c.textAlign='center';c.fillText('M',-6,34)
    noise(c,w,h,k.rnd,22)
  })
}
function doorLeaf(k,s,inlay){
  const {box,plane,wood,gold,rod,ball}=k
  box(s*.454,1.149,0,.9,2.298,.065,ebony,wood)
  plane(s*.454,1.152,.035,.803,2.163,0xffffff,inlay)
  for(const x of [.025,.051,.853,.882])box(x*s,1.149,.04,.016,2.287,.04,gilt,gold)
  for(const y of [.068,2.248])box(s*.454,y,.048,.851,.032,.053,gilt,gold)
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
  const keys=k.phong(surface(96,672,c=>{
    c.fillStyle='#251c17';c.font='bold 74px Georgia'
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<7;i++)c.fillText(i?i+1:'L',48,50+i*96)
  }),6,0x100a09,{alphaTest:.42})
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
    box(1.217*s,1.537,.222,.324,1.781,.059,ink,marble)
    for(const x of [1.077,1.357])box(s*x,1.537,.257,.022,1.764,.019,gilt,gold)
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
        const x=n*.259
        rod([x,.862,.069],[x,2.505,.069],.012,bronze,gold)
        for(const y of [1.05,2.314]){
          for(const u of sides)for(const v of sides)
            rod([x,y+.172*v,.087],[x+.129*u,y,.087],.009,gilt,gold,5)
          ball(x,y,.091,.026,.036,.023,gilt,gold,8)
        }
      }
    })
    // The illuminated seven stays latched until the power fails.
    if(s===1)for(let i=0;i<7;i++){
      const y=.893+i*.171
      cyl(1.214,y,.279,.069,.054,bronze,gold,16,.069,front)
      cyl(1.214,y,.313,.048,.019,i===6?0xffc171:0xe7c997,i===6?lights:marble,18,.048,front)
      const g=new T.PlaneGeometry(),uv=g.attributes.uv
      for(let j=0;j<4;j++)uv.setY(j,(6-i+uv.getY(j))/7)
      k.add(g,k.matrix(1.214,y,.325,.084,.084,1),0xffffff,keys)
      g.dispose()
    }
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
function stormWindow(k,sky){
  const {plane,box,gold}=k
  k.at(-1.566,0,1.565,half,()=>{
    plane(0,1.704,-.021,2.394,1.91,0xe1f5ff,sky.pane)
    plane(0,1.704,-.012,2.394,1.91,0xffffff,sky.rain,null,1.43,1.06)
    plane(0,1.704,-.006,2.394,1.91,0xffffff,sky.drops)
    for(const s of sides)box(1.037*s,1.677,.019,.044,1.79,.044,ink,gold)
  })
}

export function createLift(landing=buildLanding(new T.Scene())){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,16/9,.026,37)
  scene.background=new T.Color(0x101c29)
  scene.fog=new T.FogExp2(0x122230,.041)
  const car=new T.Group(),batch=new T.Group(),k=atelier(batch,1938)
  scene.add(car);car.position.z=frontZ
  const make=fn=>assembly(k,batch,car,fn)
  const lamps=k.unlit(),red=k.unlit(),dial=k.unlit(dialMap(k)),panel=k.phong(doorMap(k),52,0x6e4e2e)
  const sky=manhattan(k)
  // The lobby projects this panorama over a celestial sphere. The lift
  // sees a narrow crop through a moving window with a fixed compass bearing.
  sky.pane.onBeforeCompile=()=>{}
  sky.pane.map.repeat.set(.444,.466)
  sky.pane.map.offset.x=.196
  make(()=>{cabin(k,lamps,dial,red);stormWindow(k,sky)})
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
    }
  })
  const ambient=new T.HemisphereLight(0xffe7ce,0xc9978d,.61)
  const lamp=k.light(0,2.378,1.192,0xffce85,4.6,3.41)
  const windowLight=k.light(-1.34,1.777,1.319,0x9cd6ff,1.29,3.788)
  const alarm=k.light(1.02,2.192,.86,0xff2716,0,3.735)
  car.add(ambient,lamp,windowLight,alarm)
  const dark=new T.Color(0x502338),warm=new T.Color(0xffe3c9)
  function update(s,reduced=false){
    const t=s.clock,power=Number(t<9&&s.power!==0)
    const after=Math.max(0,t-9),shake=reduced?0:exp(-3.4*after)*sin(40*after)
    const emergency=ease((t-10.25)*4)
    const open=ease((t-12)/2.9)
    const travel=Math.max(0,Math.min(4,(t-.5)/2.05))
    const lift=travel+.025*shake,storm=ease((t-.55)/7.82)
    const strike=reduced?0:Math.max(0,1-Math.abs(t-3.87)*3.3,1-Math.abs(t-7.96)*6,1-Math.abs(t-8.83)*5.86)
    const flicker=reduced?1:1-.74*ease((t-8.26)*8)*(1-ease((t-8.5)*8))
    sky.rain.map.offset.set(-.068*t,.312*t+.064*t*Math.min(8,t))
    sky.rain.opacity=.27+.699*storm
    sky.drops.opacity=.33+.536*storm
    sky.pane.map.offset.y=.091+.043*lift
    sky.pane.color.setScalar(.831+2.825*strike)
    sill.position.y=.333-3.43*(lift%1)
    lamps.color.setScalar(.022+power*flicker)
    dial.color.setScalar(.071+.929*power*flicker+.33*emergency)
    red.color.setScalar(.064+emergency*1.67)
    ambient.color.copy(dark).lerp(warm,power)
    ambient.intensity=(.116+.558*power*flicker+.18*emergency)*(1-open*.72)
    lamp.intensity=power*4.51*flicker
    windowLight.intensity=.537+power*.83+strike*8.576
    alarm.intensity=emergency*4.74
    needle.rotation.z=angle(lift)+shake*.127
    doors[0].position.x=-.925*open;doors[1].position.x=.925*open
    // Hide the entire landing until the gate opens. Once called for walking,
    // the landing reattaches itself to its regular world scene.
    if(t>=11.92)landing.update(s,5,reduced,scene)
    const side=reduced?0:ease((t-1.21)/1.74)*(1-ease((t-4.59)/1.977))
    const zoom=(reduced?.37:1)*ease((t-4.86)/2.47)*(1-ease((t-9.18)/2.43))
    const exit=ease((t-12.44)/3.56)
    const sway=reduced?0:.009*sin(2.6*t)
    camera.position.set(.121*side+.26*zoom+sway,1.592+.407*zoom+.098*shake+.029*side,frontZ+2.47-.987*zoom-3.9*exit)
    camera.lookAt(-1.596*side,1.777+.858*zoom-.089*side-.19*exit-.157*shake,frontZ+.219+side*1.192-6.7*exit)
    camera.rotateZ(.053*shake-.008*side)
    camera.fov=63-20*zoom+3*exit
    camera.updateProjectionMatrix()
  }
  return {scene,camera,update}
}
