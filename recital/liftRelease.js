import * as T from 'three'
import {PI,sides,path,noise,surface} from '../mystery/world/noirKit.js'

const brass=0xe3ac5f,pale=0xffdf95,bronze=0x8a4523,ink=0x22151b,wine=0x661825
const front=[PI/2,0,0]
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const mix=(a,b,t)=>a+(b-a)*t

function plate(k,text,sub){
  return k.phong(surface(512,196,(c,w,h)=>{
    c.fillStyle='#32111b';c.fillRect(0,0,w,h)
    c.strokeStyle='#e7aa5c';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)
    c.fillStyle='#ffe4a2';c.textAlign='center';c.font='bold 72px Georgia'
    c.fillText(text,256,90,460)
    c.font='bold 39px Georgia';c.fillText(sub,256,149,452)
    noise(c,w,h,k.rnd,13)
  }),42,0x38302f)
}

function selector(k,lamps){
  const {box,cyl,ring,gold,marble,plane}=k
  const keys=k.phong(surface(128,896,c=>{
    c.fillStyle='#2b1316';c.font='bold 105px Georgia'
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<7;i++)c.fillText(i?i+1:'L',64,70+i*128)
  }),8,0x130707,{alphaTest:.4})
  box(1.215,1.49,.238,.383,1.368,.058,ink,marble)
  for(const s of sides){
    box(1.215+.183*s,1.49,.268,.017,1.37,.039,brass,gold)
    box(1.215,1.49+.678*s,.27,.38,.017,.039,brass,gold)
  }
  plane(1.215,2.066,.271,.321,.123,0xffffff,plate(k,'MERIDIAN','8  P A S S E N G E R S'))
  // A backlit collar keeps seven selected until the mains trip.
  for(let i=0;i<7;i++){
    const x=1.215+(i<3?i-1:i-4.5)*.087,y=i<3?1.822:1.923
    cyl(x,y,.275,.043,.019,bronze,gold,28,.042,front)
    ring(x,y,.285,.037,.0055,brass,gold,null,2*PI,28,7)
    cyl(x,y,.289,.032,.012,i===6?0xffcd68:ink,i===6?lamps:marble,28,.032,front)
    cyl(x,y,.299,.028,.013,0xffe5af,marble,28,.026,front)
    const g=new T.PlaneGeometry(),uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setY(j,(6-i+uv.getY(j))/7)
    k.add(g,k.matrix(x,y,.306,.052,.052,1),0xffffff,keys)
    g.dispose()
  }
  for(const y of [1.751,1.114,.849])box(1.215,y,.274,.353,.013,.017,brass,gold)
  for(let j=0;j<6;j++)box(1.215,.911+j*.029,.279,.286,.016,.027,bronze,gold)
}

function spanner(k){
  const {ring,face,box,gold,rod}=k
  const steel=k.phong(null,54,0xbacbde)
  // Offset jaws and a boxed end. The pivot sits at the centre of the jaws.
  face([[-.013,-.071],[-.024,-.053],[-.044,-.04],[-.054,-.012],[-.048,.022],
    [-.033,.036],[-.033,-.009],[-.011,-.028],[.017,-.028],[.033,-.012],[.033,.039],
    [.048,.026],[.054,-.009],[.047,-.034],[.031,-.049],[.014,-.064]],.015,0xdde2e3,steel,.003)
  face([[-.015,-.05],[-.019,-.072],[-.015,-.141],[-.019,-.301],[-.025,-.323],
    [.025,-.323],[.019,-.301],[.015,-.141],[.019,-.072],[.015,-.05]],.014,0xc7cfd2,steel,.002)
  box(0,-.177,.016,.019,.213,.003,0x455264,steel)
  for(const s of sides)rod([.011*s,-.084,.018],[.011*s,-.28,.018],.002,0xe9edef,steel)
  for(let i=0;i<10;i++)box(0,-.214-i*.009,.019,.034,.004,.004,i%3?bronze:brass,gold)
  ring(0,-.344,.008,.028,.011,0xe0e8e8,steel,null,2*PI,24,8)
}

function glove(k,point=false){
  const {ball,rod,gold}=k
  const leather=k.phong(null,27,0x4d332b)
  const brown=0x633e2c,seam=0xbe8554
  ball(.014,0,-.012,.052,.061,.036,brown,leather,14)
  if(point){
    rod([-.017,.026,-.018],[-.042,.077,-.064],.016,brown,leather,10,.013)
    ball(-.042,.077,-.064,.013,.013,.013,brown,leather)
    rod([-.042,.077,-.064],[-.053,.088,-.106],.013,brown,leather,10,.012)
    ball(-.053,.088,-.106,.012,.012,.012,brown,leather)
  }
  for(let i=point?1:0;i<4;i++){
    const y=.04-i*.025,x=Math.abs(i-1)*.004
    rod([-.039+x,y,-.005],[-.031+x,y,.034],.014,brown,leather,9)
    ball(-.03+x,y,.034,.015,.013,.015,brown,leather)
    rod([-.031+x,y,.034],[.014-x,y+.002,.035],.013,brown,leather,10,.011)
    ball(.014-x,y+.002,.035,.011,.011,.012,brown,leather)
    rod([-.029+x,y+.005,.047],[-.018+x,y+.005,.047],.0012,seam,leather)
  }
  ball(.035,.037,.013,.026,.03,.033,brown,leather,12)
  rod([.033,.042,.038],[-.01,.016,.053],.017,brown,leather,10,.014)
  ball(-.01,.016,.053,.014,.014,.015,brown,leather)
  rod([.038,-.019,-.005],[.086,-.056,.04],.04,brown,leather,12,.044)
  rod([.074,-.047,.028],[.103,-.07,.054],.048,0xf3dcbd,leather,16)
  rod([.099,-.067,.05],[.301,-.231,.264],.058,0x222432,leather,16,.09)
  rod([.299,-.23,.262],[.68,-.542,.665],.091,0x222432,leather,16,.126)
  rod([.1,-.068,.051],[.107,-.074,.058],.059,brass,gold,16)
  for(let n=0;n<3;n++)ball(.08+n*.018,-.088-n*.014,.107+n*.018,.007,.007,.007,brass,gold)
}

export function buildRelease(k,make,lamps){
  const {box,plane,ring,cyl,gold,marble,rod}=k
  const x=1.143,y=1.43
  const button=k.unlit(surface(256,256,(c,w,h)=>{
    c.fillStyle='#ffb844';c.fillRect(0,0,w,h)
    c.fillStyle='#300d16';c.font='bold 64px Georgia';c.textAlign='center'
    c.fillText('OPEN',128,154,214)
    for(const s of sides)for(const v of sides)
      path(c,[[128+s*8,128+v*45],[128+s*56,128+v*45],[128+s*56,128+v*31],[128+s*84,128+v*57],[128+s*56,128+v*83],[128+s*56,128+v*70],[128+s*8,128+v*70]],'#39161a')
  }))
  make(()=>{
    selector(k,lamps)
    box(x,y,.28,.224,.481,.027,bronze,gold)
    box(x,y,.294,.197,.439,.018,ink,marble)
    for(const v of sides){
      box(x+v*.1,y,.326,.012,.46,.083,brass,gold)
      box(x,y+v*.223,.326,.212,.016,.083,brass,gold)
      for(let i=0;i<4;i++)box(x,y+v*(.122+i*.021),.314,.14,.008,.009,wine,gold)
    }
    ring(x,y,.319,.084,.009,pale,gold)
    cyl(x,y,.311,.086,.029,wine,marble,32,.087,front)
    for(const cy of [1.317,1.514]){
      box(1.326,cy,.287,.103,.018,.042,bronze,gold)
      for(const v of sides)box(1.326+.029*v,cy,.324,.014,.021,.076,brass,gold)
    }
    rod([x-.113,y-.236,.364],[x+.113,y-.236,.364],.013,bronze,gold,12)
  })
  const switchCap=make(()=>{
    cyl(0,0,0,.075,.038,0xb52b16,marble,32,.069,front)
    const disc=new T.CircleGeometry(1,48)
    k.add(disc,k.matrix(0,0,.0195,.068,.068,1),0xffffff,button)
    disc.dispose()
  })
  const cover=make(()=>{
    box(0,.236,.008,.222,.46,.016,brass,gold)
    box(0,.236,.017,.202,.439,.009,wine,marble)
    plane(0,.236,.023,.188,.082,0xffffff,plate(k,'EMERGENCY','R E L E A S E'))
    for(const v of sides){
      box(v*.094,.236,.025,.004,.421,.005,pale,gold)
      for(let i=0;i<3;i++)box(0,.236+v*(.056+.011*i),.024,.165-i*.028,.004,.004,brass,gold)
      cyl(0,.236+v*.148,.025,.034,.006,ink,marble,22,.034,front)
      ring(0,.236+v*.148,.028,.034,.005,bronze,gold)
    }
  })
  cover.position.set(x,y-.236,.364)
  const bolts=sides.map(()=>make(()=>{
    cyl(0,0,0,.031,.021,brass,gold,6,.031,front)
    cyl(0,0,.013,.031,.006,pale,gold,6,.026,front)
    cyl(0,0,.016,.012,.002,bronze,gold,6,.012,front)
    box(0,0,.018,.018,.003,.001,ink,gold)
  }))
  const tool=make(()=>spanner(k)),hand=make(()=>glove(k))
  const push=make(()=>glove(k,true))
  push.scale.x=-1
  const brace=hand.clone()
  hand.parent.add(brace)
  brace.scale.x=-1
  return function animate(s,reduced){
    // The shared phase clock resets after each bolt, so late joiners and
    // low frame rates see the same tool pose as the player at the controls.
    const {phase:step='ride',age=2,bolts:count=0,progress=0,open=0,exit=0,helpers=0}=s.lift||{}
    const t=s.clock
    const engaged=step==='pry'||step==='exit'
    const pry=step==='exit'?1:engaged?ease(age/1.22):0
    const swung=step==='button'?ease(age/.54):count===2?1:0
    cover.rotation.x=swung*2.83
    const pressed=step==='exit'?1:engaged?ease((age-.172)/.085):0
    const touch=step==='pry'?ease(age/.172)*(1-ease((age-.28)/.19)):0
    push.visible=touch>0
    push.position.set(x-.053-.16*(1-touch),y-.088-.46*(1-touch),.48+.28*(1-touch)-.022*pressed)
    button.color.setScalar(.97-.56*pressed)
    switchCap.position.set(x,y,.342-.022*pressed)
    for(let i=0;i<bolts.length;i++){
      const bolt=bolts[i],p=i<count?1:i===count?progress:0
      bolt.visible=i>=count
      bolt.position.set(x,y+.148-i*.296,.403+.013*p)
      bolt.rotation.z=p*PI
    }
    const grip=count?1:step==='bolts'?ease(age/.37):0
    const lower=count===2?1:count===1?ease(age/.265):0
    const down=step==='button'?ease(age/.35):count===2?1:0
    const move=step==='exit'?1:engaged?ease((age-.284)/.71):0
    const lever=reduced?0:Math.sin(open*PI*10)
    const tremor=reduced||!helpers?0:.004*Math.sin(t*36)*Math.sin(open*PI)
    const liftOff=.09*Math.sin(PI*grip)+.066*Math.sin(PI*lower)
    const arc=progress*PI*6
    const angle=step==='bolts'?(-.53*Math.cos(arc)-.13)*grip:-.66*(1-down)*grip
    const away=ease((open-.744)/.256)
    tool.position.set(mix(1.326,x,grip)-down*.17*(1-move)-move*(x-.925*open)-.18*away,
      mix(1.62,y+.148-.296*lower,grip)-.57*down*(1-move)+move*.026-.55*away+tremor,
      mix(.323,.405,grip)+liftOff+.013*progress+.154*down-.47*move+.54*away)
    tool.rotation.set(.035*grip-.46*move,-1.04*move,angle-.36*down+move*(1.43+.33*lever),'YXZ')
    hand.visible=grip>0&&away<1
    tool.visible=!s.tour&&away<1
    hand.position.set(0,-.239,.012).applyQuaternion(tool.quaternion).add(tool.position)
    hand.position.z+=.21*(1-grip)
    hand.position.y-=.39*(1-grip)
    hand.rotation.set(0,-.23*move,angle*.48+.31*move)
    // The left glove takes the fixed grab rail as the wrench finds the seam.
    const reach=ease((move-.34)/.66)*(1-away)
    brace.visible=reach>0
    brace.position.set(-.925*open-.066+.14*away,1.234-.58*(1-reach)-tremor,.149+.53*(1-reach))
    brace.rotation.set(-.042,.07,.063-.055*lever)
    return {open,exit:ease(exit),pry}
  }
}
