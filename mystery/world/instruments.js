import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {workshop,desk} from './evidence.js'

const pi=Math.PI,half=pi/2,tau=2*pi,{sin,cos}=Math
const sides=[-1,1],wood=-1,metal=1,lit=2
const bronze=0x9d6132,brass=0xe6ac59,gold=0xffdc99,walnut=0x82452b,rose=0x512417
const ink=0x12141b,lacquer=0x133236,steel=0x546377,blue=0x73deff,amber=0xffb951,green=0x7cffc2

export function makeInstrument(k,slot){
  const root=new T.Group()
  root.name=['Wireless receiver','Archive safe','Cipher typewriter'][k-3]
  const w=workshop(root)
  desk(w,k-3)
  const update=[wireless,safe,typewriter][k-3](w)
  w.done()
  update(null,false,0)
  function animate(s){
    update(s.view==='puzzle'&&s.index===slot?s.clue:null,!!s.found?.[slot],s.clock)
  }
  return {root,animate}
}

// Lettering and engraved divisions are printed once, on the parts that carry them.
function print(w,h,draw){
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  const c=page.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  draw(c)
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function lettering(c,face,fill,copy,x,y){
  c.font=face;c.fillStyle=fill;c.fillText(copy,x,y)
}
function stripe(c,x,y,w,h,colors){
  const g=c.createLinearGradient(x,y,x,y+h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  c.fillStyle=g;c.fillRect(x,y,w,h)
}
function bolt({cyl,box},batch,x,y,z,r=.008,c=brass){
  cyl(batch,x,y,z,r,.005,c,metal,half,0,r*.9,8)
  box(batch,x,y,z+.003,r*1.33,r*.24,.001,ink,0,0,0,0,.68+x*19+y*11)
}
function dialFace({mesh},map,x,y,z,r){
  return mesh(new T.CircleGeometry(r,64),new T.MeshBasicMaterial({map}),x,y,z)
}

function wavelength(){
  return print(1200,660,c=>{
    stripe(c,0,0,1200,660,['#080b10','#142528','#06080a'])
    lettering(c,'italic bold 84px Georgia','#ffc970','Aurelia',600,73)
    for(const s of sides){
      c.fillStyle='#bc8043'
      for(let i=0;i<3;i++){
        const length=274-39*i
        c.fillRect(600+s*182,53+i*17,s*length,5)
      }
      const y=s===-1?150:405,tint=s<0?'#81e3ff':'#ffc26b'
      stripe(c,46,y,1108,194,['#54392b','#c58649','#f8c071','#ffda8a','#cf874d','#56301d'])
      const light=c.createLinearGradient(46,0,1154,0)
      for(const [at,col] of [[0,'#4b1c0a99'],[.1,'#ffcc5622'],[.5,'#fff9b866'],[.9,'#ffcc5622'],[1,'#4b1c0a99']])light.addColorStop(at,col)
      c.fillStyle=light;c.fillRect(46,y,1108,194)
      c.fillStyle='#3d2117'
      for(let j=0;j<=100;j++){
        const x=100+j*10,h=j%10===0?44:j%5===0?27:13
        c.fillRect(x-1,y+9,j%5?2:4,h)
        c.fillRect(x-1,y+186,j%5?2:4,-h*.78)
        if(!(j%10))lettering(c,'bold 39px Georgia','#3d2117',(s<0?5+.02*j:9+.05*j).toFixed(1),x,y+87)
      }
      c.fillRect(64,y+120,1072,3)
      lettering(c,'bold 22px Georgia','#703a21',s<0?'B A N D    I      •      M C':'B A N D    I I      •      M C',600,y+143)
      c.fillStyle=tint
      for(const sign of sides){
        c.fillRect(600+sign*558,y+69,sign*12,59)
        c.fillRect(600+sign*541,y+72,sign*5,51)
      }
    }
  })
}
function grille(){
  return print(512,512,c=>{
    stripe(c,0,0,512,512,['#492c20','#ab693c','#784829','#321919'])
    for(let y=0;y<512;y+=7){
      c.fillStyle='#2814107d';c.fillRect(0,y,512,3)
      for(let x=0;x<512;x+=12){
        c.fillStyle='#ffdc8e66';c.fillRect(x+y%2*6,y,3,6)
      }
    }
    const g=c.createRadialGradient(256,256,32,256,256,257)
    for(const [a,col] of [[0,'#170d0d88'],[.54,'#321d1a70'],[.7,'#e7ab5212'],[.9,'#190f12a9'],[1,'#100507']])g.addColorStop(a,col)
    c.fillStyle=g;c.fillRect(0,0,512,512)
  })
}
function wireless(w){
  const {b,box,cyl,ring,bead,wire,shadow,bake,plaque,halo}=w
  const hands=[],lamps=[],weave=grille()
  shadow(0,-.04,1.84,.85,.95)
  // Bookmatched cheeks wrap a raised central tuning panel. The loop aerial
  // stands on two insulated posts behind the curved shoulders.
  box(b,0,.899,-.025,1.348,.078,.516,rose,wood,.023)
  box(b,0,.938,-.025,1.323,.014,.495,brass,metal,.005)
  box(b,0,1.215,-.043,1.297,.557,.462,walnut,wood,.075)
  box(b,0,1.214,.158,1.253,.518,.088,rose,wood,.038)
  box(b,0,1.214,.186,1.221,.492,.043,brass,metal,.02)
  box(b,0,1.214,.197,1.205,.479,.033,walnut,wood,.016)
  box(b,0,1.287,.004,.634,.605,.434,rose,wood,.04)
  box(b,0,1.31,.213,.595,.512,.043,bronze,metal,.02)
  box(b,0,1.316,.233,.574,.477,.03,ink,0,.015)
  box(b,0,1.347,.246,.55,.368,.018,brass,metal,.009)
  plaque(wavelength(),0,1.347,.257,.528,.291)
  for(const y of [1.204,1.326,1.436]){
    box(b,0,y,.26,.516,.005,.005,bronze,metal)
  }
  for(const s of sides){
    const x=s*.456
    for(let j=0;j<4;j++){
      box(b,s*(.317+j*.008),1.212,.218,.005,.465-j*.024,.008,j===1?bronze:brass,metal)
      box(b,s*(.458+j*.008),1.462-j*.016,.198,.269-j*.025,.008,.028,brass,metal)
    }
    for(const t of sides){
      shadow(s*.523,t*.143,.28,.23)
      for(let j=0;j<3;j++){
        box(b,s*.629,1.205+t*(.081+j*.032),-.053,.049,.013,.327,j===0?brass:rose,j===0?metal:wood,.005)
      }
      bolt(w,b,s*.587,1.217+t*.207,.216)
      bolt(w,b,s*.278,1.314+t*.217,.249,.0075)
    }
    for(let j=0;j<13;j++)box(b,s*(.055+j*.044),1.243,-.277,.022,.286,.005,ink,0,.002)
    const h=1.305
    cyl(b,x,h,.213,.139,.017,ink,0,half,0,.139,48)
    dialFace(w,weave,x,h,.225,.123)
    ring(b,x,h,.224,.132,.009,bronze,metal,0,1,1,48)
    ring(b,x,h,.233,.126,.004,gold,metal,0,1,1,48)
    ring(b,x,h,.228,.077,.004,bronze)
    for(let j=-3;j<=3;j++){
      const offset=j*.032,height=Math.sqrt(.125**2-offset**2)
      box(b,x+offset,h,.233,.016,height*2,.02,rose,wood,.005)
      box(b,x+offset,h,.244,.004,height*2-.008,.003,brass,metal)
    }
    for(const t of sides){
      box(b,x+t*.102,h,.244,.077,.009,.011,brass,metal,.003)
      box(b,x+t*.097,h-.016,.242,.055,.006,.011,bronze,metal,.003)
    }
    ring(b,x,h,.251,.045,.005,brass)
    cyl(b,x,h,.246,.04,.016,lacquer,metal,half)
    box(b,x,h,.257,.039,.039,.005,brass,metal,0,0,0,pi/4)
    bead(b,x,h,.262,.012,gold)
    // Coarse and fine tuning controls carry an enamel index on a fluted grip.
    const knob=[],cap=1.063
    cyl(b,x,cap,.222,.091,.019,bronze,metal,half,0,.087,36)
    cyl(b,x,cap,.232,.082,.015,ink,0,half,0,.081,36)
    ring(b,x,cap,.24,.084,.003,gold)
    for(let j=-8;j<=8;j++){
      const a=j*.226
      box(b,x+.072*sin(a),cap+.072*cos(a),.242,.0026,j%4?.007:.014,.004,gold,0,0,0,0,-a)
    }
    cyl(knob,0,0,.017,.06,.054,ink,metal,half,0,.055,32)
    for(let j=0;j<24;j++){
      const a=j*tau/24
      box(knob,.058*sin(a),.058*cos(a),.019,.006,.008,.045,0x5c3528,metal,0,0,0,-a)
    }
    ring(knob,0,0,.046,.049,.005,brass)
    cyl(knob,0,0,.045,.042,.01,rose,wood,half)
    cyl(knob,0,0,.052,.028,.007,bronze,metal,half)
    bead(knob,0,0,.057,.021,brass,metal,1,1,.34)
    const tint=s<0?blue:amber
    box(knob,0,.044,.055,.008,.026,.006,tint,lit)
    const knobMesh=bake(knob,x,cap,.244)
    const needle=[]
    box(needle,0,0,0,.009,.092,.004,ink)
    box(needle,0,0,.003,.004,.091,.003,s<0?0x0077ce:0xac230c,lit)
    for(const t of sides){
      box(needle,0,t*.047,.004,.021,.021,.004,ink,0,0,0,0,pi/4)
      box(needle,0,t*.047,.007,.014,.014,.004,tint,lit,0,0,0,pi/4)
    }
    hands.push({s,knob:knobMesh,needle:bake(needle,0,s<0?1.3835:1.2715,.266)})
    cyl(b,s*.366,1.5,-.126,.033,.055,bronze)
    for(let i=0;i<3;i++)cyl(b,s*.366,1.521+i*.015,-.126,.021,.012,ink)
    bead(b,s*.366,1.572,-.126,.018,brass)
    wire(b,[[s*.366,1.555,-.126],[s*.413,1.562,-.126],[s*.479,1.602,-.126],[s*.469,1.626,-.126],[s*.338,1.653,-.126],[0,1.665,-.126]],.006,brass)
    wire(b,[[s*.366,1.562,-.126],[s*.415,1.595,-.126],[s*.319,1.629,-.126],[0,1.641,-.126]],.004,bronze)
    for(let j=0;j<3;j++)box(b,s*(.181+.027*j),1.135,.255,.012,.064-j*.011,.012,brass,metal,.003,0,0,s*.41)
  }
  for(let j=0;j<3;j++)box(b,0,1.525+j*.012,.23,.373-j*.054,.004,.017,brass,metal)
  box(b,0,1.036,.228,.596,.077,.027,walnut,wood,.013)
  for(let i=0;i<15;i++)box(b,(i-7)*.035,1.033,.244,.017,.054-.004*Math.abs(i-7),.012,rose,wood,.005)
  for(let i=0;i<5;i++){
    const x=(i-2)*.059
    ring(b,x,1.135,.256,.02,.005,bronze)
    bead(b,x,1.135,.258,.016,0x335044,metal,1,1,.75)
    const glass=[]
    bead(glass,0,0,0,.015,green,lit,1,1,.75)
    lamps.push({bulb:bake(glass,x,1.135,.264),bloom:halo(x,1.135,.288,.139,green,.5)})
  }
  return (v,solved,time)=>{
    for(const {s,knob,needle} of hands){
      const value=v?(s<0?v.a:v.b):solved?0:s*.58
      knob.rotation.z=-value*1.8
      needle.position.x=value*.22
    }
    const level=v?.hold??(solved?1:0)
    for(let i=0;i<lamps.length;i++){
      const {bulb,bloom}=lamps[i],pulse=.5+.5*sin(time*5-i)
      const scan=!solved&&level===0&&Math.floor(time*4)%8===i
      bulb.visible=bloom.visible=scan||level*5>i
      bloom.material.opacity=.42+pulse*.34
    }
  }
}


function combination(){
  return print(640,640,c=>{
    const g=c.createRadialGradient(309,344,48,320,320,320)
    for(const [at,tint] of [[0,'#61351f'],[.35,'#9b612e'],[.5,'#d29654'],[.56,'#fce198'],[.89,'#f2bf77'],[1,'#8d4d25']])g.addColorStop(at,tint)
    c.fillStyle=g;c.fillRect(0,0,640,640)
    c.translate(320,320)
    c.strokeStyle='#63331d';c.lineWidth=5
    for(const r of [155,170,274,312]){
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    for(let i=0;i<50;i++){
      const a=i*tau/50
      c.save();c.rotate(a)
      c.fillStyle='#3a221a';c.fillRect(i%5?-2:-5,-306,i%5?4:10,i%5?20:32)
      c.restore()
      if(i%5===0)lettering(c,'bold 94px Georgia','#29171a',i/5,sin(a)*223,-cos(a)*223+1)
    }
  })
}
function archivePlate(){
  return print(900,120,c=>{
    stripe(c,0,0,900,120,['#7a4420','#ffdf98','#e4ac65','#945229'])
    c.fillStyle='#15242a';c.fillRect(8,7,884,106)
    c.strokeStyle='#c79953';c.lineWidth=2;c.strokeRect(17,15,866,90)
    lettering(c,'bold 67px Georgia','#fed992','A R C H I V E S',450,63)
    for(const s of sides){
      c.save();c.translate(450+s*349,60);c.rotate(pi/4)
      c.fillStyle='#c99354';c.fillRect(-14,-14,28,28)
      c.fillStyle='#ffe4a6';c.fillRect(-8,-8,16,16);c.restore()
    }
  })
}
function safe(w){
  const {b,box,cyl,ring,bead,rod,wire,shadow,bake,plaque,halo}=w
  const body=0x233642,edge=0x12222d,door=0x185253,h=1.257
  const dials=[],pins=[],numbers=combination()
  shadow(0,-.028,1.88,.91,.99)
  // A thick cast frame, two knuckle hinges and an inset enamel door.
  box(b,0,.898,-.025,1.285,.079,.574,edge,metal,.018)
  box(b,0,.928,-.025,1.281,.01,.57,bronze,metal,.005)
  box(b,0,1.264,-.039,1.244,.666,.52,body,metal,.042)
  box(b,0,1.59,-.03,1.269,.052,.548,edge,metal,.016)
  box(b,0,1.617,-.03,1.243,.008,.527,brass,metal,.004)
  box(b,0,1.627,-.03,1.231,.015,.52,body,metal,.007)
  box(b,0,h,.209,1.175,.616,.053,bronze,metal,.021)
  box(b,0,h,.224,1.151,.599,.039,ink,metal,.017)
  box(b,0,h,.235,1.115,.563,.046,edge,metal,.02)
  box(b,0,h,.247,1.088,.542,.034,door,0,.015)
  for(const s of sides){
    for(const t of sides){
      shadow(s*.52,t*.19,.265,.212,.86)
      for(let j=0;j<2;j++){
        const inset=.012*j
        box(b,s*(.521-inset),h+t*(.177-inset),.266,.005,.145,.006,brass,metal)
        box(b,s*(.412-inset),h+t*(.249-inset),.266,.221,.005,.006,brass,metal)
      }
      box(b,s*.472,h+t*.21,.268,.069,.009,.006,brass,metal,0,0,0,-s*t*.79)
      box(b,s*.446,h+t*.217,.268,.022,.022,.006,gold,metal,0,0,0,pi/4)
      bolt(w,b,s*.496,h+t*.225,.269,.01)
      bolt(w,b,s*.59,h+t*.276,.227,.014)
      const y=h+t*.179
      box(b,.574,y,.234,.13,.093,.054,body,metal,.01)
      cyl(b,.585,y,.274,.033,.156,steel)
      for(let j=-1;j<=1;j++){
        cyl(b,.585,y+j*.049,.274,.038,.039,j===0?brass:bronze)
        cyl(b,.585,y+j*.049+.012,.274,.039,.006,gold)
      }
      bead(b,.585,y+t*.075,.274,.034,brass,metal,1,.49,1)
      // A narrow seam between body and door, repeated on the flanking plates.
      box(b,s*.618,h+t*.232,-.043,.017,.026,.409,edge,metal,.004)
      box(b,s*.627,h+t*.232,-.044,.004,.004,.364,brass,metal)
      for(let j=0;j<3;j++)box(b,s*(.289+.032*j),h+t*.209,.27,.015,.054-.011*j,.009,brass,metal,.003,0,0,-t*s*.59)
    }
    // Recessed lifting handles on the sides.
    for(const t of sides)cyl(b,s*.63,h+.064,-.038+t*.112,.034,.028,bronze,metal,0,half)
    wire(b,[[s*.635,h+.064,-.15],[s*.662,h+.028,-.15],[s*.68,h-.044,-.118],[s*.68,h-.044,.045],[s*.662,h+.028,.074],[s*.635,h+.064,.074]],.013,brass)
    const x=s*.322,tint=s<0?blue:amber
    cyl(b,x,h,.266,.159,.016,edge,metal,half,0,.159,56)
    cyl(b,x,h,.28,.153,.023,bronze,metal,half,0,.145,56)
    ring(b,x,h,.291,.144,.008,brass,metal,0,1,1,56)
    ring(b,x,h,.295,.133,.006,ink,0,0,1,1,56)
    dialFace(w,numbers,x,h,.298,.132)
    const hand=[]
    cyl(hand,0,0,.004,.059,.013,bronze,metal,half,0,.054,32)
    cyl(hand,0,0,.016,.056,.018,ink,metal,half,0,.047,32)
    for(let j=0;j<20;j++){
      const a=j*tau/20
      box(hand,.05*sin(a),.05*cos(a),.016,.009,.008,.015,bronze,metal,0,0,0,-a)
    }
    ring(hand,0,0,.025,.043,.005,brass)
    cyl(hand,0,0,.027,.033,.006,edge,metal,half)
    box(hand,0,.025,.031,.017,.052,.006,ink,0,.003)
    box(hand,0,.049,.032,.023,.023,.005,ink,0,0,0,0,pi/4)
    box(hand,0,.049,.036,.016,.016,.004,tint,lit,0,0,0,pi/4)
    box(hand,0,.029,.036,.009,.036,.005,tint,lit)
    bead(hand,0,0,.034,.018,brass,metal,1,1,.6)
    bead(hand,0,0,.043,.009,tint,lit,1,1,.65)
    ring(hand,0,.092,0,.027,.005,ink,0)
    ring(hand,0,.092,.003,.027,.003,tint,lit)
    dials.push({s,hand:bake(hand,x,h,.303)})
  }
  // Each completed pair retracts a visible brass bolt to uncover its lamp.
  for(let i=0;i<3;i++){
    const x=(i-1)*.169,y=1.048
    box(b,x,y,.271,.162,.071,.016,bronze,metal,.008)
    box(b,x,y,.278,.15,.056,.018,edge,metal,.008)
    ring(b,x+.043,y,.29,.018,.004,brass)
    const lens=[]
    bead(lens,0,0,0,.015,green,lit,1,1,.85)
    const lamp=bake(lens,x+.043,y,.294),flash=halo(x+.043,y,.324,.143,green,.5)
    const pin=[]
    cyl(pin,0,0,0,.018,.096,brass,metal,0,half)
    for(const t of sides)cyl(pin,t*.044,0,0,.021,.009,bronze,metal,0,half)
    box(b,x-.018,y,.307,.037,.065,.053,body,metal,.008)
    bolt(w,b,x-.018,y,.335,.01)
    pins.push({x,i,bolt:bake(pin,x+.016,y,.307),lamp,flash})
  }
  plaque(archivePlate(),0,1.468,.27,.459,.061)
  // Five tapered spokes above a machined hub. A rim on each side of the
  // hand wheel catches the key light as the mechanism turns.
  cyl(b,0,h,.271,.135,.019,edge,metal,half,0,.13,48)
  ring(b,0,h,.285,.12,.006,bronze,metal,0,1,1,48)
  for(let j=0;j<20;j++){
    const a=tau*j/20
    box(b,.1*sin(a),h+.1*cos(a),.284,.004,.019,.007,brass,metal,0,0,0,-a)
  }
  cyl(b,0,h,.315,.064,.073,steel,metal,half,0,.048,24)
  const wheel=[]
  for(let j=0;j<5;j++){
    const a=j*tau/5,dx=sin(a),dy=cos(a)
    rod(wheel,[dx*.029,dy*.029,-.022],[dx*.138,dy*.138,0],.012,brass)
    box(wheel,dx*.091,dy*.091,-.008,.026,.057,.025,rose,wood,.008,.194,0,-a)
    bead(wheel,dx*.137,dy*.137,0,.02,brass)
    bead(wheel,dx*.137,dy*.137,.016,.008,gold)
  }
  ring(wheel,0,0,0,.138,.014,bronze,metal,0,1,1,56)
  ring(wheel,0,0,.012,.138,.005,gold,metal,0,1,1,56)
  cyl(wheel,0,0,-.007,.054,.042,bronze,metal,half,0,.054,32)
  ring(wheel,0,0,.015,.05,.005,gold)
  cyl(wheel,0,0,.018,.042,.014,edge,metal,half,0,.041,24)
  cyl(wheel,0,0,.032,.025,.018,brass,metal,half,0,.02,6)
  bolt(w,wheel,0,0,.043,.011,steel)
  const spindle=bake(wheel,0,h,.361)
  let last=0
  return (v,solved,time)=>{
    const steps=v?.n??(solved?3:0)
    const dt=time-last
    last=time
    const ease=v&&dt>0&&dt<.18?1-Math.exp(-dt*20):1
    for(const {s,hand} of dials){
      const value=v?(s<0?v.a:v.b):solved?0:s<0?8:3
      hand.rotation.z=-value*tau/10
    }
    spindle.rotation.z+=(-steps*pi*.56-spindle.rotation.z)*ease
    for(const {x,i,bolt,lamp,flash} of pins){
      const open=steps>i
      bolt.position.x+=(x+(open?-.039:.016)-bolt.position.x)*ease
      lamp.visible=flash.visible=open
    }
  }
}


function dispatch(){
  return print(1440,800,c=>{
    stripe(c,0,0,1440,800,['#c39f70','#ffe9bf','#f4d6a0','#fae0ac','#efce92','#b78850','#62442d'])
    const g=c.createLinearGradient(0,0,1440,0)
    for(const [p,t] of [[0,'#65311266'],[.04,'#99633311'],[.18,'#fff1bf11'],[.49,'#d68b3108'],[.5,'#de9b4328'],[.51,'#ffefb766'],[.98,'#f4d29511'],[1,'#83481f52']])g.addColorStop(p,t)
    c.fillStyle=g;c.fillRect(0,0,1440,800)
    c.strokeStyle='#994739';c.lineWidth=4
    c.strokeRect(54,54,1332,694);c.lineWidth=2;c.strokeRect(64,64,1312,674)
    c.fillStyle='#8b382a'
    for(const y of [216,225,333,555])c.fillRect(64,y,1312,3)
    for(const x of [440,1010])c.fillRect(x,224,3,108)
    lettering(c,'bold 34px Georgia','#8f392d','Nº  48012',225,139)
    lettering(c,'bold 62px Georgia','#672b20','C I P H E R   •   P O S T',720,142)
    lettering(c,'bold 30px Georgia','#773626','P R I V A T E',240,275)
    lettering(c,'bold 33px Georgia','#773626','C O D E    G R O U P',720,276)
    lettering(c,'bold 28px Georgia','#773626','S E R I E S   B',1199,276)
    c.save();c.translate(1225,143);c.rotate(-.126)
    c.strokeStyle='#b52722c4';c.lineWidth=7;c.strokeRect(-125,-45,250,90)
    c.lineWidth=2;c.strokeRect(-115,-35,230,70)
    lettering(c,'bold 46px "Courier New"','#ab281ec9','EXPRESS',0,4);c.restore()
    for(let i=0;i<6;i++){
      c.strokeStyle='#71362499';c.lineWidth=3
      c.strokeRect(445+i*95,386,75,100)
    }
    for(const s of sides){
      c.fillStyle='#733a2c'
      for(let i=0;i<3;i++)c.fillRect(720+s*337,416+i*18,s*(176-i*29),5)
    }
    let seed=21
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let j=0;j<26000;j++){
      c.fillStyle=j%2?'#ffedc95b':'#79452225'
      c.fillRect(rand()*1440,rand()*800,rand()*3,rand()*3)
    }
  })
}
function carriage(w){
  const {root,cyl,box,wire,bead,bake,mesh}=w
  const parts=[],slide=new T.Group()
  root.add(slide)
  const y=1.305,z=-.183
  cyl(parts,0,y,z,.074,.978,ink,0,0,half,.074,36)
  cyl(parts,0,y,z,.021,1.19,steel,metal,0,half)
  box(parts,0,y-.055,z-.041,1.114,.116,.184,lacquer,metal,.024)
  box(parts,0,y+.043,z-.068,.931,.081,.041,ink,metal,.012)
  box(parts,0,y+.081,z-.068,.923,.008,.039,bronze,metal,.004)
  // Paper curls away from the platen towards the top edge.
  const width=.666,height=.37,top=1.646
  const sheet=new T.PlaneGeometry(width,height,18,32)
  const pos=sheet.attributes.position
  const curl=(x,t)=>-.105-.142*Math.max(0,1-t)**1.42-.023*sin(t*6.2)+.006*cos(x*11)*(1-t)
  for(let i=0;i<pos.count;i++){
    const t=.5-pos.getY(i)/height
    pos.setZ(i,curl(pos.getX(i),t))
  }
  const paper=new T.MeshBasicMaterial({map:dispatch(),side:T.DoubleSide})
  mesh(sheet,paper,0,top-height*.5,0,slide)
  const step=width*95/1440
  const glyphs=[]
  for(let i=0;i<6;i++){
    const glyph=new T.PlaneGeometry(.021,.021).rotateZ(pi/4).translate((i-2.5)*step,top-height*436/800,0)
    const p=glyph.attributes.position
    for(let j=0;j<p.count;j++)p.setZ(j,curl(p.getX(j),(top-p.getY(j))/height)+.0025)
    glyphs.push(glyph)
  }
  const stamps=mergeGeometries(glyphs)
  mesh(stamps,new T.MeshBasicMaterial({color:0x3a2927}),0,0,0,slide)
  // Brass paper bail, margin stops, graduated ruler and return lever.
  cyl(parts,0,1.366,-.101,.008,1.012,brass,metal,0,half)
  for(let i=-38;i<=38;i++){
    const h=i%5?.008:.017
    box(parts,i*.0115,1.298-h*.5,-.069,.002,h,.004,gold)
  }
  box(parts,0,1.288,-.083,.989,.031,.024,bronze,metal,.005)
  for(const s of sides){
    const end=s*.506
    box(parts,end,y,z,.052,.18,.164,lacquer,metal,.016)
    box(parts,end,y+.049,z+.086,.059,.062,.015,bronze,metal,.006)
    bolt(w,parts,end,y+.05,z+.097)
    cyl(parts,s*.467,y,z,.078,.021,bronze,metal,0,half)
    cyl(parts,s*.481,y,z,.081,.009,brass,metal,0,half)
    cyl(parts,s*.557,y,z,.036,.053,bronze,metal,0,half)
    cyl(parts,s*.598,y,z,.066,.069,ink,metal,0,half,.064,32)
    for(let j=0;j<16;j++){
      const a=j*tau/16
      box(parts,s*.596,y+.065*cos(a),z+.065*sin(a),.06,.007,.007,bronze,metal,0,a)
    }
    cyl(parts,s*.634,y,z,.055,.01,brass,metal,0,half)
    cyl(parts,s*.64,y,z,.039,.009,lacquer,metal,0,half)
    for(const d of [-.018,.018])cyl(parts,s*.267+d,1.366,-.101,.024,.006,brass,metal,0,half)
    cyl(parts,s*.267,1.366,-.101,.022,.032,ink,0,0,half)
    wire(parts,[[s*.497,y+.044,z],[s*.48,y+.068,z+.04],[s*.458,1.366,-.101]],.009,brass)
  }
  wire(parts,[[-.507,1.375,-.186],[-.542,1.429,-.132],[-.546,1.473,-.067],[-.607,1.511,-.023],[-.661,1.515,-.019]],.013,brass)
  box(parts,-.685,1.515,-.019,.109,.028,.076,ink,metal,.013,0,0,.085)
  bead(parts,-.645,1.528,-.019,.008,brass)
  bake(parts,0,0,0,slide)
  return (n,strike)=>{
    slide.position.x=(2.5-n+strike*.72)*step
    slide.position.y=.0025*n
    stamps.setDrawRange(0,n*6)
  }
}
function keyboard(w){
  const {b,cyl,box,rod,bake,mesh,halo}=w
  const rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']
  const labels=[],keys=[],slope=.55
  // The glass key faces share one atlas and one draw. Their stems remain
  // visible between the staggered banks of keys.
  const map=print(1280,384,c=>{
    rows.forEach((row,i)=>{
      for(let j=0;j<row.length;j++){
        const x=j*128,y=i*128
        stripe(c,x,y,128,128,['#8c734b','#fee3ae','#f0cf9a','#c5a36c'])
        lettering(c,'bold 89px Georgia','#291d1d',row[j],x+64,y+68)
      }
    })
  })
  for(let i=0;i<rows.length;i++){
    const y=1.107-i*.046,z=.108+i*.075
    for(let j=0;j<rows[i].length;j++){
      const x=(j-(rows[i].length-1)/2)*.078+(i===1?.011:i===2?-.01:0)
      cyl(b,x,y-.052,z-.028,.01,.127,brass,metal,slope,0,.01,8)
      cyl(b,x,y-.012,z-.006,.033,.027,ink,metal,slope,0,.035,16)
      cyl(b,x,y,z,.034,.01,brass,metal,slope,0,.034,16)
      const key=new T.CircleGeometry(.028,16).rotateX(slope-half)
      const uv=key.attributes.uv
      for(let p=0;p<uv.count;p++)uv.setXY(p,(j+uv.getX(p))/10,(2-i+uv.getY(p))/3)
      key.translate(x,y+.006*cos(slope),z+.006*sin(slope))
      labels.push(key)
    }
  }
  mesh(mergeGeometries(labels),new T.MeshBasicMaterial({map}))
  box(b,0,.961,.317,.559,.05,.073,ink,metal,.019,.25)
  box(b,0,.98,.339,.535,.008,.018,brass,metal,.003,.25)
  for(const s of sides){
    box(b,s*.219,.939,.286,.03,.051,.088,brass,metal,.004,.2)
    const button=[],tint=s<0?blue:amber
    cyl(button,0,-.051,-.023,.016,.114,brass,metal,slope)
    cyl(button,0,-.012,-.006,.052,.032,bronze,metal,slope,0,.053,28)
    cyl(button,0,0,0,.053,.012,brass,metal,slope,0,.052,28)
    cyl(button,0,.007,.004,.046,.007,ink,0,slope,0,.046,28)
    const tip=[s*.02,.014,.009]
    for(const t of sides)rod(button,tip,[-s*.004,.014+.021*t*sin(slope),.009-.021*t*cos(slope)],.005,tint,lit)
    rod(button,tip,[-s*.023,.014,.009],.005,tint,lit)
    const cap=bake(button,s*.365,1.022,.247)
    const flash=halo(0,.028,.037,.215,tint,0,cap)
    keys.push({s,cap,flash})
  }
  return (key,strike)=>{
    for(const {s,cap,flash} of keys){
      const travel=s===key?strike:0
      cap.position.y=1.022-travel*.034
      cap.position.z=.247-travel*.017
      flash.visible=travel>0
      flash.material.opacity=travel*.93
    }
  }
}


function typewriter(w){
  const {b,box,cyl,ring,bead,wire,rod,bake,shadow}=w
  const slide=carriage(w),press=keyboard(w),levers=[],spools=[]
  shadow(0,.006,1.61,.894,.99)
  // Piano lacquer frame, kick plate, sloping cheeks and the carriage bed.
  box(b,0,.891,0,1.105,.068,.721,ink,metal,.03)
  box(b,0,.918,0,1.104,.013,.71,brass,metal,.006)
  box(b,0,1.078,-.17,1.063,.334,.35,lacquer,metal,.044)
  box(b,0,1.223,-.185,1.103,.044,.265,ink,metal,.016)
  box(b,0,1.244,-.185,1.115,.009,.262,bronze,metal,.004)
  box(b,0,.988,.112,.941,.059,.423,ink,0,.018,.465)
  for(const s of sides){
    const x=s*.479
    for(const t of sides){
      shadow(x,t*.27,.29,.235,.83)
      cyl(b,x,.87,t*.273,.062,.033,bronze)
    }
    box(b,x,1.016,.137,.133,.128,.463,lacquer,metal,.034,.433)
    box(b,x,1.077,.162,.111,.008,.429,brass,metal,.004,.433)
    box(b,x,1.082,.165,.1,.009,.419,ink,metal,.004,.433)
    box(b,x,1.105,-.035,.141,.231,.159,lacquer,metal,.026)
    box(b,s*.382,1.152,-.02,.256,.133,.17,lacquer,metal,.023)
    for(let j=0;j<3;j++){
      box(b,x,1.066-j*.017,.226+j*.035,.068-j*.015,.014,.017,brass,metal,.004,.433)
      box(b,s*.533,1.146-j*.036,-.173,.012,.012,.262,brass,metal,.004)
    }
    bolt(w,b,x,1.154,.048)
    // Punched steel ink spool, angled into view with a red and black ribbon.
    const spool=[],tilt=.493
    cyl(b,s*.356,1.231,-.006,.12,.049,ink,metal,tilt,0,.12,40)
    cyl(b,s*.356,1.245,.002,.115,.027,0x92212a,0,tilt,0,.115,40)
    cyl(spool,0,0,0,.121,.014,bronze,metal,0,0,.12,40)
    cyl(spool,0,.009,0,.108,.009,ink,metal,0,0,.108,40)
    ring(spool,0,.015,0,.103,.004,brass,metal,half)
    ring(spool,0,.015,0,.051,.004,bronze,metal,half)
    for(let j=0;j<8;j++){
      const a=j*pi/4,dx=.077*sin(a),dz=.077*cos(a)
      cyl(spool,dx,.015,dz,.019,.004,bronze,metal,0,0,.019,12)
      cyl(spool,dx,.018,dz,.015,.003,0x39151a,0,0,0,.015,12)
    }
    cyl(spool,0,.018,0,.033,.025,brass)
    cyl(spool,0,.034,0,.019,.012,ink,metal,0,0,.017,8)
    bead(spool,0,.042,0,.011,brass)
    const reel=bake(spool,s*.356,1.266,.013)
    reel.rotation.x=tilt
    spools.push(reel)
    for(const t of [0,1])wire(b,[[s*.353,1.215+t*.013,.083],[s*.263,1.222+t*.013,.068],[s*.162,1.249+t*.013,-.004],[s*.064,1.266+t*.013,-.066],[0,1.266+t*.013,-.066]],.008,t?ink:0xb52733,0)
    cyl(b,s*.229,1.237,.037,.014,.076,brass)
    bead(b,s*.229,1.275,.037,.017,gold)
    // A bank of narrow typebars fans out under the ribbon.
    rod(b,[s*.051,1.201,-.005],[s*.051,1.31,-.063],.008,bronze)
    const bar=[]
    rod(bar,[0,0,0],[0,.018,.164],.0075,brass)
    box(bar,0,.021,.163,.023,.016,.036,steel,metal,.003)
    levers.push({s,bar:bake(bar,s*.014,1.174,-.002)})
  }
  for(let j=-13;j<=13;j++){
    const a=j*.089
    rod(b,[.093*sin(a),1.249-.068*cos(a),-.026],[.248*sin(a),1.248-.131*cos(a),.07],.006,j%3?steel:brass)
  }
  const basket=[]
  for(let j=-12;j<=12;j++)basket.push([.247*sin(j*.099),1.246-.131*cos(j*.099),.073])
  wire(b,basket,.011,bronze,metal,30)
  wire(b,basket.map(([x,y,z])=>[x,y+.012,z-.004]),.004,gold,metal,30)
  return (v,solved)=>{
    const n=v?.n??(solved?6:0),strike=v?.strike??0,key=v?.key??0
    slide(n,strike)
    press(key,strike)
    for(const reel of spools)reel.rotation.y=(n-strike*.7)*.38
    for(const {s,bar} of levers)bar.rotation.x=-.09-(s===key?strike*1.86:0)
  }
}
