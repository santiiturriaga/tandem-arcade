import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {atelier,PI,tau,sides,surface,landscape,pictureFrame,noise,folio} from '../mystery/world/noirKit.js'

import {curtain,suiteFinishes} from './suitesKit.js'
import {suiteDoors,wallTelephone,hallMask,roomMask} from './suiteDoors.js'
import {dressSuite,cityBlocks,candle} from './suiteDetails.js'
import {suitePositions} from './suiteLayout.js'

const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const {sin,cos}=Math
const brass=0xc39750,light=0xffdc92,brown=0x622e1c,oak=0x935131,ebony=0x271716,black=0x18151a,ivory=0xffead5
const paint=[0x6c9b8c,0x957b84,0x7b93a6,0xa19268,0x788f75,0x977869]
const drape=[0x7c2234,0x473553,0x164752,0x702527,0x764932,0x283f52]

function panel(k,w,tint,high=3.94,inset=0){
  const {plane,box,paper,wood,gold}=k
  plane(0,high/2,0,w,high,tint,paper,null,w*.84,2.28,Math.ceil(w*3),12)
  const trim=w-Math.abs(inset),shift=inset*.5
  box(shift,.51,.026,trim,1.02,.075,brown,wood)
  const count=Math.max(1,Math.round(trim/.97)),b=trim/count
  for(let j=0;j<count;j++){
    const x=(j+.5)*b-trim/2+shift
    box(x,.54,.07,b-.12,.68,.027,oak,wood)
    box(x,.54,.089,b-.17,.61,.021,brown,wood)
    box(x,.54,.11,b-.245,.545,.027,0x6f3928,wood)
  }
  for(const [y,h,d,col] of [[.084,.168,.143,ebony],[.18,.026,.15,brass],[.93,.055,.146,oak],[1.01,.09,.18,ebony],[1.067,.017,.193,brass],[high-.28,.18,.116,brown],[high-.38,.03,.137,brass],[high-.12,.15,.227,oak],[high-.18,.02,.244,brass],[high-.046,.092,.307,ebony]])
    box(y<1.2?shift:0,y,d*.5,y<1.2?trim:w,h,d,col,col===brass?gold:wood)
}

function cabinet(k){
  const {box,shade,wood,gold,ball,ring}=k
  shade(0,0,3.42,2.65)
  box(0,1.38,0,2.07,2.65,1.13,brown,wood)
  for(const [y,h,w,z,c] of [[.09,.18,2.17,1.2,ebony],[.24,.09,2.12,1.19,oak],[2.7,.13,2.16,1.21,oak],[2.78,.03,2.2,1.25,brass],[2.84,.105,2.23,1.29,ebony],[2.94,.105,1.97,1.1,brown]])
    box(0,y,0,w,h,z,c,c===brass?gold:wood)
  for(const s of sides){
    box(s*.493,1.45,.578,.955,2.3,.068,oak,wood)
    box(s*.493,1.715,.619,.774,1.49,.032,black)
    for(let j=0;j<17;j++)box(s*.493,1.037+.083*j,.649,.78,.074,.052,j%3?brown:0x713922,wood,[-.37,0,0])
    for(const j of sides)box(s*.493+j*.408,1.45,.643,.056,2.148,.083,brown,wood)
    box(s*.493,.66,.63,.76,.466,.037,brown,wood)
    box(s*.095,1.195,.676,.063,.331,.024,brass,gold)
    ring(s*.095,1.17,.718,.046,.011,brass,gold,null,tau,12)
    ball(s*.095,1.211,.718,.034,.033,.052,light,gold,8)
  }
}

function lamp(k,x,y,z){
  const {cyl,gold,basic,halo,ball}=k
  cyl(x,y+.036,z,.189,.069,brass,gold,16,.155)
  cyl(x,y+.26,z,.043,.45,brass,gold)
  ball(x,y+.27,z,.135,.192,.135,0x295859,k.marble)
  cyl(x,y+.684,z,.318,.437,0xffce89,basic,22,.19)
  for(const [a,b] of [[.471,.32],[.898,.197]])cyl(x,y+a,z,b,.026,brass,gold,22)
  ball(x,y+.944,z,.039,.057,.039,brass,gold,7)
  halo(x,y+.64,z,2.11,2.3,0xffaf5d,.39)
}

// A continuous quilt wraps around the foot and both sides of the mattress.
function quilt(k,tint){
  const g=new T.PlaneGeometry(1,1,32,26),p=g.attributes.position
  for(let j=0;j<p.count;j++){
    const u=j%33/32,v=1-Math.floor(j/33)/26
    const a=(u-.5)*3.32,b=v*2.78
    const hang=Math.max(0,Math.abs(a)-1.28,b-2.39)
    const t=sin(a*14+sin(b*5))*.017+sin(b*15+a*4)*.011
    p.setXYZ(j,Math.min(1.28,Math.abs(a))*Math.sign(a)+t,.938-hang+t+.013*cos(a*3),-.72+Math.min(2.41,b)+.02*sin(18*a))
  }
  g.computeVertexNormals();k.add(g,k.matrix(0,0,0,1,1,1),tint,k.textile,6,5)
}

function bed(k,i){
  const {box,shade,wood,gold,ball,textile,rod}=k
  shade(0,.18,4.33,5.51)
  box(0,.362,0,2.439,.517,3.229,brown,wood)
  for(const s of sides)for(const q of sides)k.cyl(1.143*s,.105,1.485*q,.083,.21,ebony,wood,8,.115)
  box(0,.491,0,2.468,.044,3.254,brass,gold)
  box(0,.211,0,2.471,.09,3.256,oak,wood)
  box(0,.697,0,2.49,.375,3.24,ivory,textile)
  box(0,.965,-1.597,2.77,1.81,.16,ebony,wood)
  box(0,1.33,-1.495,2.59,1.16,.102,brass,gold)
  box(0,1.344,-1.412,2.484,1.035,.112,drape[i],textile)
  for(let j=-4;j<=4;j++)for(let n=0;n<3;n++)
    ball(j*.264,1.152+n*.268,-1.338,.028,.028,.021,brass,gold,6)
  for(const s of sides){
    rod([s*1.341,.06,-1.565],[s*1.341,2.03,-1.565],.069,oak,wood)
    ball(s*1.341,2.048,-1.565,.095,.095,.095,brass,gold)
    ball(s*.594,1.067,-1.016,.605,.194,.441,ivory,textile,16,[.235,.06*s,0])
    ball(s*.534,1.064,-.66,.328,.174,.237,drape[i],textile,12,[.391,-.09*s,0])
    shade(s*1.81,-1.07,1.62,1.56)
    box(s*1.81,.42,-1.07,.886,.755,.937,brown,wood)
    box(s*1.81,.807,-1.07,.96,.084,1.018,oak,wood)
    for(const h of [.255,.587]){
      box(s*1.81,h,-.584,.797,.28,.076,oak,wood)
      ball(s*1.81,h,-.514,.048,.048,.048,brass,gold)
    }
    lamp(k,s*1.81,.85,-1.07)
    if(s===(i%2?1:-1))candle(k,s*1.555,.85,-.754)
  }
  quilt(k,i%2?0xe3c5a3:0xdce4d7)
  box(0,.979,.988,2.621,.055,.622,drape[i],textile)
  for(const s of sides){
    box(1.297*s,.792,.988,.05,.414,.621,drape[i],textile)
    for(const a of [0,.053])box(0,1.011,.988+s*(.259-a),2.54,.008,.014,brass,textile)
  }
}

function desk(k,i){
  const {box,cyl,ball,wood,shade,gold}=k
  shade(0,.08,3.77,1.98)
  for(const s of sides){
    box(s*.977,.463,0,.521,.916,.846,brown,wood)
    for(let j=0;j<3;j++){
      box(s*.977,.193+j*.278,.436,.454,.232,.055,oak,wood)
      ball(s*.977,.193+j*.278,.48,.038,.038,.038,brass,gold)
    }
  }
  box(0,.953,0,2.609,.123,1,oak,wood)
  box(0,1.021,0,1.296,.023,.731,0x2d4e40)
  for(let n=0;n<5;n++)box(-.147,1.039+n*.009,.046,.469,.007,.5,ivory,k.textile,[0,.19*cos(n+i),0])
  lamp(k,.961,1.014,.024)
  candle(k,-.541,1.019,-.244)
  for(let n=0;n<=i%3+1;n++)box(-.94,1.067+n*.103,0,.424,.096,.589,n%2?0x435d5c:0x702639,wood,[0,.12*sin(n+i),0])
  cyl(.412,1.116,-.182,.106,.171,black,k.marble)
  for(const s of sides)k.rod([.412,1.156,-.182],[.412+s*.121,1.476,-.207],.012,brass,gold)
}

function windowBay(k,i){
  const {box,plane,wood,gold,shade}=k
  for(const s of sides){
    k.at(4.39*s,0,0,0,()=>panel(k,3.22,paint[i]))
    curtain(k,1.904*s,.334,s,1.334,3.632,.106,drape[i])
    box(s*2.718,1.914,.065,.144,3.153,.18,brown,wood)
    for(const a of [.879,1.82])box(s*a,1.97,.059,.055,2.985,.129,black,wood)
  }
  if(i%3!==1){
    // Draped valances with a scalloped braid, kept above the clue area.
    const count=i%3===2?2:3,w=5.21/count
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*w
      const g=new T.PlaneGeometry(1,1,24,6),p=g.attributes.position
      const point=(u,v)=>[x+w*(u-.5),3.63-v*(.192+.351*sin(u*PI)),.298+.061*cos(u*8*PI+v*2)]
      for(let m=0;m<p.count;m++)p.setXYZ(m,...point((m%25)/24,Math.floor(m/25)/6))
      g.computeVertexNormals()
      k.add(g,k.matrix(0,0,0,1,1,1),drape[i],k.textile,4,2)
      k.pipe(Array.from({length:25},(_,m)=>point(m/24,1)),.014,brass,gold,28)
    }
  }
  box(0,.259,0,5.59,.518,.12,brown,wood)
  box(0,.568,.097,5.67,.119,.354,oak,wood)
  box(0,3.737,0,5.6,.451,.16,brown,wood)
  for(const h of [.62,2.628,3.469])box(0,h,.055,5.61,.081,.121,black,wood)
  for(const h of [3.49,3.635,3.72])box(0,h,.111,6.69,.041,.233,brass,gold)
  plane(0,2,-.034,5.59,2.976,0xffffff,k.rain,null,2,1)
  plane(0,2,.023,5.59,2.976,0xffffff,k.drops,null,2,1)
  shade(0,.233,3.26,1.214)
  // Radiator and its brass valve.
  for(let j=-7;j<=7;j++)box(j*.117,.278,.193,.078,.427,.246,0x514130,k.marble)
  for(const y of [.124,.407])box(0,y,.19,1.92,.079,.114,brass,gold)
}

function clock(k){
  const {cyl,ring,box,gold,wood}=k
  for(const [r,z,d,c] of [[.852,.105,.169,ebony],[.782,.198,.064,brass],[.731,.236,.037,brown]])
    cyl(0,0,z,r,d,c,c===brass?gold:wood,56,r,front)
  for(let j=0;j<24;j++){
    const a=j*tau/24
    box(.831*sin(a),.831*cos(a),.216,.058,j%3?.076:.211,.033,brass,gold,[0,0,-a])
  }
  k.add(new T.CircleGeometry(.69,60),k.matrix(0,0,.261,1,1,1),0xffffff,k.face)
  ring(0,0,.261,.69,.023,light,gold,null,tau,52)
}

// All window and lamp spill must be known before finishing even the first
// batch, since light reaches through the doorways onto the corridor rug.
function roomLights({pool},s){
  pool(0,1.718,-3.26,5.62,0x86bde7,3.13)
  for(const q of sides)pool(q*1.93,1.858,-3.579,3.13,0x659ed7,1.73)
  for(const q of sides)pool(-5.21*s,1.43,.38-q*s*1.81,2.88,0xff9943,5.87)
  pool(3.67*s-.961,1.594,3.276,2.88,0xff9943,5.87)
  pool(-4.342,2.172,-3.508,1.97,0xffd68b,1.68)
  pool(4.293,2.135,-3.54,2.584,0xffbd64,2.076)
  pool(0,3.307,.378,3.712,0xffc888,1.57)
  pool(0,.524,.378,3.563,0xffbf74,1.39)
}

function room(k,i,s,art){
  const {box,plane,at,wood,gold}=k
  plane(0,0,0,12,8,0xffffff,k.parquet,flat,4,2.7,35,24)
  const rug=[[9,5.32,0xffe4ce],[7.44,5.26,0x95cdfa],[9.56,4.39,0xc49bd8],[8.53,5.69,0x8ecfcd],[7.55,4.71,0xffc18f],[9.37,5.013,0xa88bdf]][i]
  plane(0,.009,.39,...rug,k.runner,flat,i%3===1?1:2,1,28,16)
  plane(0,3.935,0,12,8,0x958277,k.textile,front,5,3,22,13)
  at(0,0,-3.99,0,()=>windowBay(k,i))
  for(const q of sides){
    at(q*5.988,0,0,-q*half,()=>panel(k,8,paint[i]))
    at(q*3.46,0,3.914,PI,()=>panel(k,5.08,paint[i],3.94,-q*.195))
    box(q*1.012,1.167,3.853,.21,2.334,.154,brown,wood)
    box(q*.945,1.168,3.764,.027,2.336,.033,brass,gold)
  }
  box(0,.014,3.931,1.829,.028,.17,brass,gold)
  box(0,3.119,3.974,1.854,1.641,.218,brown,wood)
  box(0,2.352,3.789,2.321,.14,.146,oak,wood)
  box(0,2.429,3.767,2.377,.033,.151,brass,gold)
  at(0,2.494,3.819,PI,()=>{
    for(let j=-5;j<=5;j++){
      const a=j*.24
      k.rod([0,0,0],[.761*sin(a),.728*cos(a),0],.012,brass,gold)
    }
    for(const r of [.195,.725])k.ring(0,0,0,r,.02,brass,gold,[0,0,.368],2.406,28)
  })
  dressSuite(k,i,s,drape[i])
  at(4.65*s,0,0,-half*s,()=>cabinet(k))
  at(-4.14*s,0,.38,half*s,()=>bed(k,i))
  at(3.67*s,0,3.3,PI,()=>desk(k,i))
  at(-5.947*s,2.694,.372,half*s,()=>pictureFrame(k,2.39,1.01,art))
  at(-3.65*s,2.047,3.87,PI,()=>pictureFrame(k,2.56,1.495,k.etchings[(i+1)%3]))
  at(3.67*s,2.413,3.876,PI,()=>pictureFrame(k,1.179,1.437,k.etchings[i%3]))
  at(-4.342,2.172,-3.988,0,()=>clock(k))
  at(0,0,.378,0,()=>pendant(k,3.93,true))
}

function pendant(k,h,wide){
  const {cyl,box,ball,gold,basic,halo,pool}=k,r=wide?.689:.461
  cyl(0,h-.055,0,r*1.2,.104,brown,k.wood,28)
  cyl(0,h-.188,0,.037,.287,brass,gold)
  for(let j=0;j<3;j++){
    const y=h-.322-.121*j,R=r*(1-j*.232)
    cyl(0,y,0,R,.119,0xffcf89,basic,24)
    cyl(0,y+.059,0,R+.019,.039,brass,gold,24)
  }
  for(let j=0;j<12;j++){
    const a=tau*j/12
    box(r*sin(a),h-.335,r*cos(a),.022,.185,.026,brass,gold)
  }
  ball(0,h-.635,0,.091,.061,.091,brass,gold)
  halo(0,h-.508,0,3.411,2.313,0xffb859,.375)
  if(!wide){
    pool(0,h-.623,0,3.712,0xffc888,3.21)
    pool(0,.524,0,3.563,0xffbf74,3.672)
  }
}



function plaque(k,i){
  return k.unlit(surface(512,208,(c,w,h)=>{
    c.fillStyle='#1a1919';c.fillRect(0,0,w,h)
    c.strokeStyle='#d5984f';c.lineWidth=3
    for(const a of [6,14])c.strokeRect(a,a,w-2*a,h-2*a)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffdf9c'
    c.font='bold 135px Georgia';c.fillText(i<6?String(701+i):'LIFT',w/2,99)
    for(const a of [58,w-58]){
      c.save();c.translate(a,104);c.rotate(PI/4);c.fillRect(-9,-9,18,18);c.restore()
    }
    noise(c,w,h,k.rnd,11)
  }))
}

function sconce(k,x){
  const {box,cyl,gold,basic,halo,pool,plane}=k
  box(x,2.072,.058,.192,.804,.106,brass,gold)
  box(x,1.901,.227,.069,.074,.341,brass,gold)
  cyl(x,2.261,.336,.113,.479,0xffd898,basic,10,.158)
  for(const [h,r] of [[2.015,.133],[2.467,.171],[2.514,.182]])cyl(x,h,.336,r,.033,brass,gold)
  cyl(x,1.973,.336,.044,.149,brass,gold,10,.129)
  halo(x,2.23,.342,1.866,2.537,0xffa348,.52)
  plane(x,2.34,.024,1.68,2.546,0xffac59,k.glow)
  pool(x,2.18,.417,2.184,0xffb35f,5.73)
}

function entry(k,i){
  const {box,wood,gold,plane,at,pool}=k
  for(const s of sides){
    at(3.46*s,0,0,0,()=>panel(k,5.08,0x638077,3.58,s*.26))
    // Dark felt seals the pocket along its full depth, even at an oblique view.
    box(s*.958,1.177,-.1,.086,2.354,.199,ebony,wood)
    box(s*1.044,1.162,.061,.276,2.324,.155,brown,wood)
    for(let j=-2;j<=2;j++)box(s*1.044+j*.046,1.153,.148,.02,2.222,.027,j?oak:brass,j?wood:gold)
    for(const [h,w,b,c] of [[.134,.31,.268,ebony],[.283,.322,.03,brass],[2.177,.299,.048,brass],[2.252,.343,.103,oak]])
      box(s*1.044,h,.087,w,b,.188,c,c===brass?gold:wood)
    sconce(k,s*1.59)
    if(s===(i%2?1:-1))candle(k,s*2.297,1.076,.123)
    at(4.184*s,2.158,.023,0,()=>pictureFrame(k,1.978,1.164,s>0?k.views[i%2]:k.etchings[i%3]))
  }
  // The raised lintel covers the whole seam between the flanking panels.
  box(0,2.946,-.016,1.857,1.271,.058,0x48302a,wood)
  for(const [h,w,b,c] of [[2.343,2.51,.103,brown],[2.418,2.594,.043,brass],[2.614,2.41,.35,ebony],[2.803,2.564,.041,brass],[2.879,2.681,.104,brown]])
    box(0,h,.094,w,b,.211,c,c===brass?gold:wood)
  box(0,2.611,.218,.986,.437,.081,brass,gold)
  plane(0,2.611,.267,.946,.391,0xffffff,plaque(k,i))
  for(const s of sides)for(let j=-1;j<=1;j++)box(s*.836,2.616+j*.065,.21,.521-.11*Math.abs(j),.02,.026,brass,gold)
  box(0,.014,-.0235,1.829,.028,.171,brass,gold)
  pool(0,2.64,.482,1.94,0xffbf73,2.321)
}

function lift(k){
  const {box,plane,ring,rod,wood,gold,pool,ball,basic}=k
  box(0,1.804,0,4,3.61,.16,ebony,wood)
  for(const s of sides){
    box(s*.584,1.441,.103,1.145,2.887,.146,0x8a573a,gold)
    for(let j=-2;j<=2;j++)box(s*.584+j*.197,1.43,.181,.017,2.739,.015,brass,gold)
    for(const y of [.72,1.43,2.14])for(const d of sides){
      rod([s*.584,y+.546*d,.187],[s*.11,y,.187],.018,light,gold,5)
      rod([s*.584,y+.546*d,.187],[s*1.061,y,.187],.018,light,gold,5)
    }
    box(s*1.281,1.486,.193,.215,2.977,.251,brass,gold)
    sconce(k,1.639*s)
  }
  box(0,2.948,.175,2.881,.132,.213,brass,gold)
  box(0,3.273,.125,2.737,.514,.172,brown,wood)
  plane(0,3.262,.217,1.128,.453,0xffffff,plaque(k,6))
  box(-1.539,1.285,.194,.181,.421,.163,brass,gold)
  for(const s of sides)ball(-1.539,1.284+s*.094,.287,.045,.045,.035,s<0?light:black,s<0?basic:gold)
  ring(0,1.453,.232,.369,.043,brass,gold)
  for(let j=-4;j<=4;j++){
    const a=j*.33
    rod([0,1.148,.214],[.341*sin(a),1.455+.341*cos(a),.214],.016,brass,gold)
  }
  pool(0,1.797,.766,3.311,0xffbf77,3.284)
}

function* corridor(k){
  const {at,plane,box,wood,gold}=k
  plane(0,0,40,36,4,0xd4bb9d,k.parquet,flat,10,1.2,96,12)
  plane(0,.015,40,36,3.017,0xffffff,k.runner,flat,12,1,116,14)
  plane(0,3.579,40,36,4,0xd2b991,k.textile,front,15,2,84,12)
  for(const s of sides){
    for(let i=0;i<3;i++){
      at((i-1)*12,0,40-s*1.875,s===1?0:PI,()=>entry(k,(s===1?0:3)+i))
      yield
    }
    for(const [z,y,c] of [[1.446,3.54,brown],[1.369,3.529,brass],[1.281,3.54,oak]])
      box(0,y,40+z*s,36,.097,.069,c,c===brass?gold:wood)
  }
  for(let j=-3;j<=3;j++){
    const x=j*5.34
    at(x,0,40,0,()=>pendant(k,3.579,false))
    if(j===3)continue
    const a=x+2.67
    box(a,3.481,40,.202,.192,4,brown,wood)
    for(const s of sides){
      box(a+s*.105,3.434,40,.026,.069,3.977,brass,gold)
      for(let n=0;n<4;n++)box(a,3.254+.094*n,40+s*(1.838-.103*n),.25,.127,.238,oak,wood)
    }
  }
  at(17.94,0,40,-half,()=>lift(k))
  at(-17.953,0,40,half,()=>{
    panel(k,4,0x597074,3.58)
    // A round transom with a radial bronze grille anchors the west end.
    const middle=2.626
    k.cyl(0,middle,.135,.844,.157,ebony,wood,48,.844,front)
    k.add(new T.CircleGeometry(.771,48),k.matrix(0,middle,.223,1,1,1),0xc3d7ec,k.skyline)
    k.add(new T.CircleGeometry(.768,48),k.matrix(0,middle,.234,1,1,1),0xffffff,k.rain)
    for(const r of [.812,.745,.253])k.ring(0,middle,.25,r,.025,brass,gold,null,tau,44)
    for(let j=0;j<20;j++){
      const a=tau*j/20
      k.rod([.253*sin(a),middle+.253*cos(a),.254],[.745*sin(a),middle+.745*cos(a),.254],.013,brass,gold)
    }
    for(const side of sides)k.at(side*.944,0,.13,0,()=>candle(k,0,1.097,0))
    k.pool(.005,middle,.635,4.628,0x8bcaff,4.7)
  })
}

function suitcase(k){
  const {box,wood,gold,rod}=k
  box(0,.352,0,1.012,.659,.424,0x8f4121,wood)
  for(const s of sides){
    box(s*.322,.352,0,.067,.678,.436,0x301b13,wood)
    for(const a of sides){
      box(s*.322,.477,.221*a,.099,.131,.029,brass,gold)
      for(const y of [.063,.642])box(s*.47,y,.193*a,.099,.083,.056,brass,gold)
    }
    rod([s*.137,.687,0],[s*.137,.809,0],.023,brass,gold)
    box(s*.211,.685,.067,.108,.041,.113,brass,gold)
  }
  box(0,.352,0,1.031,.678,.026,brass,gold)
  box(0,.804,0,.321,.058,.082,ebony,wood)
  box(.138,.448,.228,.218,.147,.012,0xe9bf7b,k.matte,[0,0,.217])
  for(let j=0;j<4;j++)box(.133,.41+.017*j,.237,.124,.006,.007,brown,k.matte,[0,0,.217])
}

function wingchair(k,cool){
  const {box,cyl,ball,wood,textile,gold}=k
  for(const s of sides){
    for(const q of sides)cyl(.412*s,.197,.398*q,.051,.394,brown,wood,8,.078)
    ball(.483*s,.637,0,.134,.221,.6,cool?0x256065:0x984232,textile,12)
    box(.467*s,.534,0,.192,.417,.976,cool?0x1b494d:0x702c25,textile)
    ball(.485*s,1.077,-.349,.108,.489,.188,cool?0x26565c:0x8d3a2a,textile,10,[-.13,0,0])
    for(let j=0;j<6;j++)ball(.476*s,.767,.383-j*.143,.017,.017,.017,brass,gold,6)
  }
  box(0,.377,0,1.102,.237,.951,cool?0x163035:0x592126,textile)
  ball(0,.557,.077,.512,.159,.558,cool?0x347077:0xb3563d,textile,16)
  ball(0,1.017,-.408,.579,.601,.184,cool?0x275858:0x903022,textile,16,[-.16,0,0])
  for(let j=-1;j<=1;j++)for(let m=0;m<3;m++)ball(j*.218,.902+m*.183,-.251-.022*m,.028,.028,.028,brass,gold,6)
}

function apparition(k){
  const {ball,cyl,rod}=k,ink=k.unlit(),voidColor=0x030407
  const limb=(a,b,r,r2)=>rod(a,b,r,voidColor,ink,10,r2)
  cyl(0,.754,0,.341,1.461,voidColor,ink,15,.161)
  ball(0,1.563,0,.299,.386,.16,voidColor,ink,14)
  limb([0,1.69,0],[.012,2.02,0],.096,.074)
  ball(.06,2.037,.017,.155,.226,.156,voidColor,ink,16,[.23,0,-.37])
  ball(.042,2.089,-.035,.182,.228,.176,voidColor,ink,14,[.22,0,-.37])
  for(const s of sides){
    limb([s*.104,1.801,0],[s*.322,1.712,0],.122,.088)
    limb([s*.322,1.719,0],[s*.381,1.23,0],.085,.062)
    limb([s*.381,1.244,0],[s*.413,.84,.111],.061,.042)
    ball(s*.414,.793,.111,.054,.107,.048,voidColor,ink)
    for(let j=0;j<4;j++)limb([s*(.38+j*.021),.748,.126],[s*(.38+j*.027),.585+.02*j,.169],.012,.007)
    for(let j=0;j<5;j++)limb([.067+s*(.102+j*.018),2.094,-.034],[s*(.186+j*.019),1.415+j*.047,.063],.024,.004)
  }
}

function props(k,root,scene){
  // Build each moving prop once and share its geometry among all six suites.
  function model(draw){
    draw();k.finish()
    const obj=new T.Group()
    obj.add(...root.children.slice())
    return obj
  }
  const luggage=model(()=>suitcase(k)),chairs=[false,true].map(cool=>model(()=>wingchair(k,cool))),woman=model(()=>apparition(k))
  const hands=model(()=>{
    k.box(0,.246,0,.049,.519,.032,0x1e0b09,k.matte)
    k.ball(0,.492,0,.047,.075,.023,0x1e0b09,k.matte,8)
    k.ball(0,0,.01,.064,.064,.043,brass,k.gold)
  })
  const shadow=model(()=>k.shade(0,0,1,1,.015))
  const note=model(()=>k.plane(0,0,0,2.45,1.61,0xffffff,k.message,null,1,1,8,6))
  const palms=model(()=>k.plane(0,0,0,4.418,2.24,0xffffff,k.palms))
  const doors=suiteDoors(k,model,scene),telephone=wallTelephone(k,model,scene)
  const rooms=suitePositions.map(([x,z,s],index)=>{
    const group=new T.Group()
    group.position.set(x,0,z);group.rotation.y=s===1?0:PI
    scene.add(group)
    function place(model,x,y,z){
      const g=model.clone()
      g.position.set(x,y,z);group.add(g)
      return g
    }
    const bag=place(luggage,1.74,0,-2.82),seat=place(chairs[index%2],-2.46,0,-2.61)
    const bagShadow=place(shadow,1.74,0,-2.82),seatShadow=place(shadow,-2.46,0,-2.61)
    seatShadow.scale.set(2.31,1,1.992)
    const figure=place(woman,0,0,-3.23),message=place(note,4.584,2.186,-3.947)
    const prints=place(palms,0,1.964,-3.848)
    for(const obj of [message,prints])obj.children[0].material=obj.children[0].material.clone()
    const drapes=[]
    for(const side of sides){
      const g=new T.PlaneGeometry(2.4,3.19,42,3),p=g.attributes.position
      for(let j=0;j<p.count;j++)p.setZ(j,.078*cos(p.getX(j)*19.1))
      g.computeVertexNormals()
      const fold=new T.Mesh(g,new T.MeshPhongMaterial({color:drape[index],side:T.DoubleSide}))
      fold.position.set(side*2,1.98,-3.42)
      group.add(fold);drapes.push(fold)
    }
    const minute=place(hands,-4.342,2.172,-3.686),hour=place(hands,-4.342,2.172,-3.639)
    hour.scale.y=.676
    seat.rotation.order='YXZ'
    return (t,code,fixed,amount,visible)=>{
      group.visible=visible
      if(!visible)return
      const floating=code===1,upside=code===4,reverse=code===3
      const repair=amount*amount*(3-2*amount),lift=floating?1-repair:0,turn=upside?1-repair:0
      bagShadow.scale.set(2.017-.476*lift,1,1.138-.371*lift)
      seatShadow.visible=turn<.5
      bag.position.y=lift*(1.338+.178*sin(2.22*t))
      bag.rotation.set(lift*.117*sin(t),lift*(.417*sin(.96*t)+.123)-.123,lift*.21*cos(1.357*t))
      seat.position.y=turn*(3.618+.102*cos(1.81*t))
      seat.rotation.set(0,.369,turn*PI)
      const closed=fixed===2?1:code===2?repair:0
      drapes.forEach((d,j)=>{
        d.visible=closed>.001;d.scale.x=Math.max(.01,closed)
        d.position.x=(j?1:-1)*(2.36-1.19*closed)
      })
      figure.visible=code===2&&repair<.93
      figure.rotation.z=.019*sin(t*1.2)
      const settle=(a,b)=>a+Math.atan2(sin(b-a),cos(b-a))*repair
      minute.rotation.z=reverse?settle(3.811*t,-1.958-t*.00175):-1.958-t*.00175
      hour.rotation.z=reverse?settle(1.684+t*.3176,1.684-t*.000146):1.684-t*.000146
      message.visible=code===5
      prints.visible=code===6
      message.children[0].material.opacity=prints.children[0].material.opacity=1-repair
    }
  })
  return {rooms,doors,telephone}
}

// The preview can request the floor immediately. During play the lobby
// advances this same iterator a little at a time between rendered frames.
export function buildSuites(scene){
  const steps=prepareSuites(scene)
  let result
  do result=steps.next()
  while(!result.done)
  return result.value
}

export function* prepareSuites(scene){
  const root=new T.Group(),k=atelier(root,1938)
  scene.add(root)
  yield
  Object.assign(k,yield* suiteFinishes(k))
  yield
  k.views=[]
  for(const blue of [false,true]){
    k.views.push(k.phong(landscape(k.rnd,blue),6))
    yield
  }
  k.etchings=[]
  for(const index of [0,2,4]){
    k.etchings.push(folio(k,index))
    yield
  }
  const effects=props(k,root,scene)
  yield
  function finishArea(mask){
    const first=root.children.length
    k.finish()
    for(let j=first;j<root.children.length;j++)root.children[j].userData.area=mask
  }
  yield* corridor(k)
  for(const [x,z,s] of suitePositions)k.at(x,0,z,s===1?0:PI,()=>roomLights(k,s))
  yield
  finishArea(hallMask)
  yield
  for(const [i,[x,z,s]] of suitePositions.entries()){
    k.at(x,0,z,s===1?0:PI,()=>room(k,i,s,k.views[i%2]))
    yield
    finishArea(1<<i)
    yield
  }
  cityBlocks(k)
  finishArea(roomMask)
  yield
  const showAreas=yield* combineRooms(root)
  const reflections=polish(k,root)
  yield
  const halo=root.children.find(m=>m.geometry.getAttribute('haloSize'))?.material
  const ambient=new T.HemisphereLight(0xffead6,0xa18687,.88)
  const rim=new T.DirectionalLight(0xc8dcff,.446)
  rim.position.set(3,7,-4)
  scene.add(ambient,rim)
  scene.fog=new T.FogExp2(0x35272c,.034)
  scene.background=new T.Color(0x25384c)
  const night=new T.Color(0x081522),day=new T.Color(0x382c30),warm=new T.Color(0xffead6),cold=new T.Color(0x87b7e5)
  const sun=new T.Color(0xffdbaf)
  function update(t,dark=0,flicker=0,performance=false,dawn=0,signs=[],bolt,state,reduced=false){
    const areas=effects.doors(t,state)
    showAreas(areas)
    effects.telephone(t,state,reduced)
    const backup=state?.storm===false?30:state?.backup??30
    const ramp=T.MathUtils.smoothstep(backup,0,12)
    const miss=reduced?0:Math.max(0,sin(t*2.3)+.28*sin(t*5.8)-.86)*(.23+.77*(1-ramp))
    if(state?.power===0)dark=1
    else if(state?.power===1)dark=dark*.63+(1-dark*.63)*(1-ramp)
    const live=(state?.power===0?0:1-dark)*(1-.945*flicker)*(1-miss)
    k.candlelight.opacity=.36+dark*.39+(reduced?0:.039*sin(17*t)+.027*sin(11*t))
    k.flame.color.setScalar(reduced?1:1.03+.082*sin(t*18))
    const beat=t%16.7
    const strike=bolt??(beat>12.42&&beat<13.12?13.12-beat:0)
    const flash=!performance&&strike>0?Math.max(0,sin((.7-strike)*26))*strike*1.18:0
    ambient.intensity=.085+.89*live+dawn*.47+flash*.27
    ambient.color.copy(warm).lerp(cold,dark)
    rim.intensity=.131+.31*live+flash*1.18+dawn*.44
    rim.color.setHex(0xc8dcff).lerp(sun,dawn)
    scene.fog.color.copy(day).lerp(night,dark).lerp(sun,dawn*.26)
    scene.fog.density=.036+.023*dark
    k.basic.color.setScalar(.024+live)
    for(const [m,r] of reflections)m.reflectivity=r*(.096+.904*live+flash*.637)
    k.glow.opacity=live*.49
    if(halo)halo.opacity=live
    k.skyline.color.setRGB(.853,.957,1.028).lerp(sun,dawn).multiplyScalar(.988-.294*dark+flash*2.37+dawn*1.24)
    k.facades.color.copy(k.skyline.color)
    k.rain.map.offset.set(-t*.157%1,t*1.003%1)
    k.rain.opacity=Math.max(0,.679-.354*dark-.48*dawn)
    k.drops.opacity=.794-.39*dawn
    for(let i=0;i<6;i++){
      let amount=0
      for(const p of state?.panels||[])if(p?.n===i)amount=Math.max(amount,p.repair||0)
      effects.rooms[i](t,signs?.[i]||0,state?.observed?.[i],amount,!!(areas&1<<i))
    }
  }
  update(0)
  return {update}
}


// Rejoin the room-sized construction batches without multiplying draw calls.
function* combineRooms(root){
  const byMaterial=new Map()
  for(const mesh of root.children){
    if(!byMaterial.has(mesh.material))byMaterial.set(mesh.material,[])
    byMaterial.get(mesh.material).push(mesh)
  }
  const ranges=[]
  for(const batch of byMaterial.values()){
    const [first,...others]=batch
    let offset=0
    const sections=batch.map(mesh=>{
      const start=offset
      offset+=mesh.geometry.index.count
      return {start,end:offset,area:mesh.userData.area}
    })
    ranges.push({mesh:first,sections})
    if(batch.length===1)continue
    const large=batch.some(m=>m.geometry.index.count>12000)
    first.geometry=mergeGeometries(batch.map(m=>m.geometry))
    root.remove(...others)
    if(large)yield
  }
  // Keep one draw per material. Only adjust its contiguous index range when
  // a door moves or a player changes rooms, including split-screen views.
  let previous=-1
  return mask=>{
    if(previous===mask)return
    previous=mask
    for(const {mesh,sections} of ranges){
      let start=Infinity,end=0
      for(const part of sections)if(part.area&mask){
        start=Math.min(start,part.start)
        end=part.end
      }
      mesh.visible=end>0
      if(mesh.visible)mesh.geometry.setDrawRange(start,end-start)
    }
  }
}

// The broad reflections trace the windows and shaded lamps as the camera
// moves. The map is tiny, and it can be shared with the animated furniture.
function polish(k,root){
  const env=new T.CubeTexture(Array.from({length:6},(_,i)=>surface(96,96,(c,w,h)=>{
    c.fillStyle='#080909';c.fillRect(0,0,w,h)
    if(i===3)return
    c.filter='blur(4px)'
    c.fillStyle='#d7985b'
    c.fillRect(0,12,w,3);c.fillRect(69,39,10,18)
    c.fillStyle='#b8d6ed'
    if(i!==2)for(let j=0;j<3;j++)c.fillRect(12+11*j,27,7,39)
    c.fillStyle='#ffc57d';c.fillRect(37,3,22,7)
  }).image))
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  const reflectors=[[k.gold,.214],[k.wood,.031],[k.marble,.132],[k.parquet,.097]]
  for(const [material,r] of reflectors){
    material.envMap=env;material.combine=T.AddOperation;material.reflectivity=r
  }
  // Soft contact along baseboards and the high corners of each room.
  for(const mesh of root.children){
    if(mesh.material.isMeshBasicMaterial)continue
    const {position:p,color:c,normal:n}=mesh.geometry.attributes
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),dz=Math.abs(p.getZ(j)-40)
      const u=6-Math.abs(x-Math.round(x/12)*12)
      const wall=dz<2?Math.min(18-Math.abs(x),2-dz):Math.min(u,4-Math.abs(dz-6))
      const h=dz<2?3.58:3.93
      let f=1-.31*Math.max(0,1-y*2.4)
      if(y<.024&&n.getY(j)>.82)f=u>4.654&&Math.abs(dz-2)<.92?.77:.29+.71*Math.min(1,Math.max(0,wall)*1.18)
      if(y>h-.71)f*=1-.35*Math.min(1,(y-h+.71)/.71)
      if(n.getY(j)<-.6)f*=.783
      c.setXYZ(j,c.getX(j)*f,c.getY(j)*f,c.getZ(j)*f)
    }
  }
  return reflectors
}
