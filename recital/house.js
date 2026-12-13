import * as T from 'three'
import {atelier,PI,tau,sides,surface,pictureFrame,noise,radial,path} from '../mystery/world/noirKit.js'
import {finishes,curtain} from './houseKit.js'
import {gallery} from './lobbyGallery.js'
import {propertyRoom,propertyDesk,claimDrawer} from './lobbyProperty.js'
import {diningTables,diningWest} from './lobbyLayout.js'
import {slidingDoors} from './lobbyDoors.js'
import {supper,candle,diningArch} from './lobbyDining.js'
import {cityBlocks} from './lobbySky.js'
import {cart,keys,clockFace,counter,switchboard,banquet} from './lobbyProps.js'

const {sin,cos}=Math
const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const brass=0xe2be89,pale=0xffdc99,bronze=0x965d32,walnut=0x76422b,oak=0x995733,rose=0x48231d,ebony=0x291915
const black=0x11171b,ivory=0xffe9be,blue=0x2d2c3c,ruby=0x721c36
const names=['HOTEL OFFICE','PALM BALLROOM','SWITCHBOARD','DINING ROOM','LOBBY','LOST PROPERTY']
const paints=[0xb69377,0xb69789,0x64637b,0x7d4358,0x7f4e66,0xb49173]

function chandelier(k,grand,H,drop=0){
  const {cyl,ring,rod,ball,gold,basic,halo,pool,box}=k
  const y=H-(grand?1.74:1.05)-drop
  cyl(0,H-.12,0,.45,.19,bronze,gold,36,.61)
  cyl(0,(H+y)/2,0,.066,H-y,brass,gold)
  for(const [dy,r] of [[.63,.1],[.49,.16],[.33,.13],[.18,.27]])cyl(0,y+dy,0,r,.132,brass,gold,12,r*.74)
  const levels=grand?4:3
  for(let j=0;j<levels;j++){
    const r=(grand?1.21:.753)-j*(grand?.258:.211),ht=y-j*(grand?.322:.232),n=(grand?48:28)-j*6
    const len=grand?.392:.27
    cyl(0,ht-len*.48,0,r-.043,len*.876,0xffdf9e,basic,n)
    for(const [dy,b] of [[-len*.882,.021],[.022,.038],[.11,.015]])ring(0,ht+dy,0,r,b,brass,gold,flat,tau,n)
    for(let i=0;i<n;i++){
      const a=tau*i/n,x=r*cos(a),z=r*sin(a),d=len*(i%2?.86:1.16)
      box(x,ht-d*.45,z,.069,d,.094,i%3?0xffe4b3:0xfff6db,basic,[0,-a,0])
      if(i%2===0){
        rod([x,ht+.117,z],[x,ht-d,z],.012,bronze,gold,5)
        ball(x,ht-d*1.087,z,.039,.084,.039,pale,gold,5)
      }
      if(j===0&&i%4===0){
        rod([x,ht+.11,z],[0,H-.282,0],.016,brass,gold,5)
        ball(x,ht+.121,z,.049,.052,.049,brass,gold,6)
        if(grand){
          rod([x,ht+.073,z],[x*1.233,ht+.17,z*1.233],.029,brass,gold)
          cyl(x*1.226,ht+.206,z*1.226,.087,.104,bronze,gold,10,.128)
          ball(x*1.226,ht+.342,z*1.226,.124,.126,.124,0xffedbe,basic)
          halo(x*1.226,ht+.342,z*1.226,1.68,1.68,0xffc673,.38)
        }
      }
    }
  }
  const foot=y-(grand?1.285:.701)
  ball(0,foot,0,.237,.127,.237,0xffefc1,basic,16)
  cyl(0,foot-.131,0,.049,.222,brass,gold,10,.121)
  halo(0,y-.446,0,grand?7:4.6,4.42,0xffbc62,.5)
  pool(0,y-.343,0,5.49,0xffbe76,3.36)
  pool(0,1.38,0,4.54,0xffc380,1.71)
}

function ceiling(k,H,grand,atrium=false,width=12){
  const {box,plane,ring,rod,gold,marble,basic}=k
  plane(0,H,0,width,10,0x796556,marble,front,4,3,21,19)
  for(const s of sides)for(let n=0;n<3;n++){
    const d=.49+n*.266
    for(const [y,b,w,c,m] of [[H-.33+n*.081,.19,.27,0x382333,marble],[H-.431+n*.081,.024,.277,brass,gold],[H-.218+n*.081,.051,.26,0xffc577,basic]]){
      box(s*(width/2-d),y,0,w,b,10-2*d+w,c,m)
      box(0,y,s*(5-d),width-2*d-w,b,w,c,m)
    }
  }
  for(const r of [.92,1.12,1.29,2.37,2.49,2.56])ring(0,H-.063,0,r,.032,brass,gold,flat,tau,64)
  for(let i=0;i<48;i++){
    const a=i*PI/24
    for(const s of sides)rod([sin(a)*1.3,H-.063,cos(a)*1.3],[sin(a+s*.056)*2.35,H-.063,cos(a+s*.056)*2.35],.014,bronze,gold,4)
  }
  for(const s of sides)for(const t of sides){
    for(const d of [-.18,0,.18])rod([s*(1.76+d),H-.063,t*(1.76-d)],[s*(3.77+d),H-.063,t*(3.747-d)],.032,brass,gold,4)
  }
  if(!atrium)chandelier(k,grand,H)
}

function pier(k,x,H){
  const {box,gold,marble}=k
  box(x,H/2,.216,.455,H,.403,0x352434,marble)
  for(let j=-3;j<=3;j++)box(x+j*.058,H*.49,.422,.03,H-.963,.052,j%2?0x887049:bronze,gold)
  for(const [y,h,w,c] of [[.227,.45,.603,black],[.457,.063,.555,brass],[.552,.132,.505,blue],[H-.793,.057,.522,brass],[H-.712,.112,.561,black],[H-.625,.058,.619,brass],[H-.455,.28,.711,blue]]){
    box(x,y,.239,w,h,w-.08,c,c===brass?gold:marble)
  }
}
function elevator(k){
  const {box,plane,rod,ring,ball,gold,marble,sign,basic,pool,halo}=k
  box(0,1.514,.205,2.063,3.028,.112,black,marble)
  plane(0,1.161,.269,1.612,2.282,0xffffff,k.lift)
  box(0,1.161,.272,.012,2.282,.009,black)
  for(const s of sides){
    for(let i=0;i<3;i++)box(s*(.818+.067*i),1.167,.283,.057,2.334,.087+i*.048,i===1?bronze:brass,gold)
    for(let j=0;j<4;j++)rod([s*.457,2.667+j*.065,.312],[s*(.934-j*.094),2.667+j*.065,.312],.012,brass,gold,4)
  }
  for(const [y,w,h] of [[.032,1.98,.055],[2.329,2.017,.062],[2.568,2.036,.042],[3.016,2.103,.061]])
    box(0,y,.268,w,h,.227,brass,gold)
  plane(0,2.453,.328,1.68,.179,0xffffff,sign('ELEVATOR   •   7TH FLOOR',9))
  plane(0,2.78,.299,.767,.383,0xffffff,k.dial)
  ring(0,2.592,.327,.373,.019,brass,gold,null,PI,28)
  // A shallow alcove projects from the wall as far as the pilasters.
  // Its soffit sits under the gallery, clear of the neighboring portal.
  for(const [y,w,h,d,c] of [[3.063,2.654,.063,.867,ebony],[3.016,2.576,.027,.796,brass],[2.989,2.51,.031,.737,blue]])
    box(-.051,y,.068+d/2,w,h,d,c,c===brass?gold:marble)
  for(const side of sides){
    const x=side<0?-1.193:1.114,w=side<0?.327:.187
    box(x,1.495,.197,w,2.99,.256,0x39202b,marble)
    box(x,1.493,.326,w-.024,2.833,.047,0x251d2c,marble)
    for(const t of sides){
      box(x+t*(w/2-.021),1.493,.362,.024,2.884,.039,bronze,gold)
      box(x+t*(w/2-.021),1.493,.389,.009,2.689,.012,brass,gold)
    }
    for(const [y,h,c] of [[.148,.288,black],[.304,.031,brass],[.389,.126,blue],[2.658,.04,brass],[2.793,.23,black],[2.925,.032,brass]])
      box(x,y,.302,w+.029,h,.397,c,c===brass?gold:marble)
    for(const y of [.586,2.414]){
      box(x,y,.372,.12,.264,.076,bronze,gold)
      box(x,y,.418,.082,.194,.025,0xffd599,basic)
      box(x,y,.433,.013,.203,.011,brass,gold)
      halo(x,y,.451,.757,1.328,0xffb75a,.292)
    }
    k.cyl(.671*side,2.961,.681,.101,.047,bronze,gold,14)
    k.cyl(.671*side,2.936,.681,.076,.011,0xffe1ac,basic,14)
    pool(.658*side,.804,.716,1.742,0xffbc79,.816)
  }
  const x=-1.193
  box(x,1.373,.363,.23,.604,.069,bronze,gold)
  box(x,1.373,.405,.195,.56,.018,black,marble)
  for(const s of sides){
    const y=1.371+s*.117
    ring(x,y,.431,.068,.013,brass,gold,null,tau,20)
    k.cyl(x,y,.446,.051,.024,s>0?0xffd293:0x8e5435,s>0?basic:gold,18,.045,front)
    for(const t of sides){
      rod([x,y+s*.019,.461],[x+t*.023,y-s*.014,.461],.006,ebony,k.lacquer,5)
      ball(x+.071*t,1.372+s*.245,.419,.008,.008,.006,brass,gold,6)
    }
  }
  plane(x,1.745,.358,.207,.093,0xffffff,sign('CALL',2.24,'#d6b684','#24141c'))
  halo(x,1.487,.489,.554,.554,0xffbc5e,.42)
  pool(0,2.39,.819,3.16,0xffc293,1.29)
  box(0,.009,1.086,2.46,.014,1.567,0x4d1629,k.velvet)
  for(const t of sides){
    box(t*1.146,.018,1.086,.012,.006,1.434,brass,gold)
    box(0,.018,1.086+t*.716,2.304,.006,.012,brass,gold)
  }
}

function glass(k,x,y,z,w,h){
  const {plane,rain,drops}=k
  plane(x,y,z,w,h,0xffffff,k.glass)
  plane(x,y,z+.008,w,h,0xc3e3ff,rain,null,w*.407,h*.447)
  plane(x,y,z+.014,w,h,0xffffff,drops,null,w*.395,h*.46)
}

function windowBay(k,width,H,grand){
  const {box,rod,marble,gold,pool}=k
  const h=H-1.34,y=.62+h/2,n=Math.max(2,Math.round(width/1.68))
  for(const s of sides)box(s*(width/2+.042),y,.165,.09,h+.147,.21,black,marble)
  glass(k,0,y,.281,width,h)
  for(let i=0;i<=n;i++){
    const x=width*(i/n-.5)
    box(x,y,.336,.083,h,.092,black,marble)
    box(x,y,.389,.019,h,.019,brass,gold)
    if(i<n){
      const d=width/n
      for(const s of sides)for(let j=0;j<3;j++)rod([x+d*.5,.624+h-.886,.327],[x+d*(.5+s*(.154+j*.173)),.624+h-.028,.327],.013,brass,gold,5)
    }
  }
  for(const yy of [.615,1.288,h-.298,h+.614])box(0,yy,.331,width+.144,.073,.116,bronze,gold)
  for(const s of sides){
    const w=grand?.987:.673
    curtain(k,s*(width*.5-w+.09),.513,s,w,H-.556,.131,ruby)
  }
  box(0,.549,.283,width+.338,.117,.582,0xb79a72,marble)
  const lamps=width>5?3:1
  for(let i=0;i<lamps;i++)pool(width*(i-.5*(lamps-1))/lamps,y,1.095,5.236,0x77bcff,3.221)
}

function wall(k,length,id,neighbor,style,H){
  const {at,box,plane,wood,gold,paper,marble}=k
  const open=neighbor>=0,exit=style==='exit',grand=id===4||id===1
  const aperture=exit?3.2:2.2,span=(length-aperture)/2
  if(!open&&!exit&&id===5&&style==='east'){
    box(0,H/2,0,length,H,.131,rose,wood)
    plane(0,H/2,.077,length,H,paints[id],paper,null,10,5,20,12)
    for(const dx of [-4.28,3.419])sconce(k,dx)
  }else if(!open&&!exit){
    // A real opening in the exterior shell reveals the buildings behind the glass.
    for(const s of sides)box(s*(length/2-.43),H/2,0,.871,H,.125,blue,marble)
    box(0,.302,0,length,.604,.128,blue,marble)
    box(0,H-.35,0,length,.736,.128,blue,marble)
    windowBay(k,length-1.73,H,grand||id===3)
  }
  if(exit){
    for(const s of sides){
      box(s*2.008,H/2,0,.833,H,.14,blue,marble)
      box(s*5.648,H/2,0,.707,H,.14,blue,marble)
      box(s*3.857,.303,0,2.91,.616,.14,blue,marble)
      box(s*3.857,H-.355,0,2.91,.742,.14,blue,marble)
    }
  }
  for(const x of open?[-length/2+span/2,length/2-span/2]:[]){
    // Each room owns just its half of a shared partition.
    box(x,H/2,.032,span,H,.063,ebony,wood)
    plane(x,(H+1.103)/2,.072,span,H-1.103,paints[id],paper,null,span*.676,(H-1.103)*.57,Math.ceil(span*3),14)
    // Mouldings follow the room divisions. Keep them behind paintings
    // and below the lip of the gallery in the two-storey hall.
    const top=grand?3.071:H-.811
    const left=x-span/2+.182,right=x+span/2-.182
    for(const d of [0,.069]){
      const m=d?gold:wood,c=d?0xb89060:walnut,w=d?.012:.034
      for(const px of [left+d,right-d])box(px,(1.357+top)/2,.086,w,top-1.357-d*2,.025,c,m)
      for(const y of [1.357+d,top-d])box(x,y,.086,right-left-d*2,w,.025,c,m)
    }
    box(x,.651,.087,span,1.247,.068,rose,wood)
    const n=Math.round(span/.971),d=span/n
    for(let j=0;j<n;j++){
      const px=x-span/2+(j+.5)*d
      box(px,.662,.13,d-.093,.851,.055,walnut,wood)
      box(px,.662,.163,d-.167,.755,.037,bronze,gold)
      box(px,.662,.185,d-.192,.734,.025,grand?0x4a2029:0x613025,grand?marble:wood)
    }
    for(const [y,h,w,c] of [[.069,.138,.224,black],[.151,.041,.204,bronze],[1.125,.106,.209,walnut],[1.21,.072,.244,ebony],[1.259,.027,.218,brass]])
      box(x,y,w*.5,span,h,w,c,c===brass?gold:wood)
  }
  if(open||exit){
    const h=exit?3.11:2.46
    box(0,(H+h)/2,.032,aperture,H-h,.063,rose,wood)
    plane(0,(H+h)/2,.078,aperture,H-h,paints[id],paper,null,aperture*.676,(H-h)*.57,9,7)
  }
  for(const [dy,h,w,c] of [[.773,.028,.169,brass],[.661,.148,.223,rose],[.558,.052,.281,brass],[.486,.102,.418,0x2d1d27],[.311,.154,.659,ebony]])
    box(0,H-dy,w*.5,length,h,w,c,c===brass?gold:wood)
  for(const s of sides)pier(k,s*(length*.5-.463),H)
  if(!open&&!exit)return
  if(open)passage(k,names[neighbor])
  else doorway(k,'L E X I N G T O N   A V E N U E    •    E X I T')
  for(const s of sides){
    const short=length===10
    if(id===4&&style==='east'&&s<0){
      at(-2.65,0,0,0,()=>elevator(k))
      continue
    }
    if(exit){
      at(s*.822,1.756,0,0,()=>clockFace(k,s<0))
      k.pool(s*.822,5.433,.31,2.34,0xffcb83,1.78)
      at(s*3.857,0,0,0,()=>windowBay(k,2.883,H,false))
      continue
    }
    // Leave the switch plates at local z=-2.4 and the wardrobe unobstructed.
    if(id===4&&style==='west'&&s<0){
      at(-3.72,0,.492,.013,()=>cart(k))
      continue
    }
    sconce(k,s*(short?2.414:2.505))
    if(grand){
      if(!(id===4&&style==='east'))at(s*3.714,2.171,.105,0,()=>pictureFrame(k,.922,1.374,k.murals[(id+(s>0?1:0))%3],brass))
      continue
    }
    if((style==='east'&&s===1)||(style==='south'&&s===-1))continue
    const px=s*(short?3.636:4.019),pw=short?1.014:1.61
    at(px,2.766,.078,0,()=>pictureFrame(k,pw,1.873,k.murals[(id+(s>0?1:0)+(short?1:0))%3],brass))
    if(!short&&id!==3)at(px,0,.057,0,()=>bench(k,2.226))
  }
}
function wardrobe(k){
  const {box,ball,cyl,wood,gold,shade,rod,ring}=k
  shade(0,.02,3.4,2.35)
  k.contact(0,0,2.38,1.63)
  for(const s of sides)for(const t of sides)cyl(.8*s,.105,.45*t,.08,.21,ebony,wood,8,.115)
  box(0,1.34,0,1.84,2.35,1.06,rose,wood)
  for(const [h,w,d,a,c] of [[.2,1.95,1.19,.13,ebony],[.3,1.91,1.15,.065,oak],[2.52,1.93,1.19,.13,walnut],[2.58,1.98,1.21,.055,brass],[2.65,2.02,1.22,.1,ebony],[2.71,1.9,1.13,.045,oak]])
    box(0,h,0,w,a,d,c,c===brass?gold:wood)
  for(const s of sides){
    const x=s*.437
    box(x,1.394,.542,.846,2.101,.07,walnut,wood)
    box(x,1.67,.583,.68,1.33,.021,black)
    for(let i=0;i<17;i++)box(x,1.059+.074*i,.601,.68,.06,.048,i%2?rose:0x6b3925,wood,[-.43,0,0])
    for(const y of [.459,.89,.996,2.34])box(x,y,.604,.73,.04,.045,oak,wood)
    for(const t of sides)box(x+t*.353,1.407,.604,.037,1.906,.042,oak,wood)
    box(x,.673,.581,.638,.347,.034,rose,wood)
    box(s*.097,1.158,.616,.072,.298,.029,bronze,gold)
    ring(s*.097,1.158,.65,.035,.01,pale,gold,null,tau,14)
    ball(s*.097,1.167,.649,.034,.034,.049,brass,gold)
    for(const y of [.62,1.34,2.23])box(s*.843,y,.602,.05,.134,.031,bronze,gold)
    for(const t of sides)rod([s*.437,.538,.614],[s*.437+t*.21,.673,.614],.008,brass,gold)
  }
}

function passage(k,label){
  const {box,plane,sign,gold,marble,pool}=k
  for(const s of sides){
    const x=s*1.234
    box(x,1.23,.12,.267,2.46,.235,blue,marble)
    for(const j of [-1,0,1])box(x+.082*j,1.26,.244,.031,2.155,.042,j?bronze:brass,gold)
    for(const [y,w,h,c] of [[.093,.30,.186,black],[.199,.289,.032,brass],[2.363,.302,.109,brass],[2.43,.325,.059,black]])
      box(x,y,.153,w,h,.303,c,c===brass?gold:marble)
  }
  for(const [y,w,h,c] of [[2.487,2.804,.083,brass],[2.688,2.73,.336,black],[2.882,2.839,.052,brass],[2.956,2.942,.092,blue],[3.021,2.982,.029,brass]])
    box(0,y,.157,w,h,.288,c,c===brass?gold:marble)
  plane(0,2.692,.308,1.934,.274,0xffffff,sign(label,7))
  for(const s of sides)for(let j=0;j<3;j++)box(s*(1.065+.085*j),2.684,.306,.033,.221-.055*j,.024,brass,gold)
  box(0,.014,.125,2.18,.026,.249,bronze,gold)
  pool(0,2.668,.42,2.16,0xffcb89,2.43)
}
function doorway(k,label){
  const {box,plane,wood,gold,rod,sign,ring,cyl,pool}=k
  // The original wide transom belongs to the street entrance only.
  for(const s of sides){
    const x=s*1.802
    box(x,1.593,.135,.404,3.185,.25,rose,wood)
    box(x,1.58,.265,.287,3.1,.042,walnut,wood)
    for(let i=-2;i<=2;i++)box(x+.05*i,1.639,.303,.025,2.623,.037,i%2?oak:bronze,i%2?wood:gold)
    for(const [y,w,h,c] of [[.15,.468,.30,ebony],[.32,.44,.065,brass],[2.961,.444,.058,brass],[3.052,.449,.126,walnut],[3.173,.487,.103,bronze]])
      box(x,y,.175,w,h,.334,c,c===brass?gold:wood)
    box(s*1.606,1.582,.235,.027,3.164,.069,brass,gold)
  }
  for(const [h,w,d,c] of [[3.177,4.16,.11,rose],[3.247,4.28,.045,brass],[3.473,4.02,.401,ebony],[3.706,4.19,.085,walnut],[3.783,4.33,.068,brass],[3.848,4.42,.09,ebony]])
    box(0,h,.16,w,d,.307,c,c===brass?gold:wood)
  plane(0,3.469,.324,2.514,.361,0xffffff,sign(label,7))
  for(const s of sides)for(let j=-1;j<=1;j++){
    const x=s*(1.528+.151*j)
    box(x,3.47,.334,.105,.105,.025,j?bronze:brass,gold,[0,0,PI*.25])
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const w=1.419-i*.289
    box(s*(.294+w/2),4.093-i*.052,.107,w,.015,.017,brass,gold)
  }
  ring(0,4.069,.126,.196,.015,brass,gold,null,tau,24)
  for(let j=-3;j<=3;j++){
    const a=j*.318
    rod([0,3.941,.123],[.168*sin(a),4.068+.164*cos(a),.123],.008,brass,gold,4)
  }
  pool(0,3.31,.51,2.85,0xffbd6b,2.55)
  for(const s of sides){
    const x=.799*s
    box(x,.589,.063,1.584,1.178,.132,rose,wood)
    box(x,2.989,.063,1.584,.265,.132,rose,wood)
    for(const t of sides)box(x+t*.711,2.017,.063,.166,1.685,.132,rose,wood)
    for(const y of [.28,1.121,2.91])box(x,y,.166,1.416,.086,.135,oak,wood)
    for(const z of sides)box(x+.68*z,1.558,.175,.078,2.712,.125,walnut,wood)
    box(x,.687,.167,1.202,.629,.11,walnut,wood)
    glass(k,x,2.017,.188,1.248,1.681)
    for(let n=-2;n<=2;n++){
      const m=n*.253
      box(x+m,2.017,.211,.021,1.68,.034,brass,gold)
      for(const t of sides)rod([x+m,1.851,.217],[x+t*.577,2.8,.217],.012,brass,gold)
    }
    box(s*.225,1.161,.236,.145,.574,.064,bronze,gold)
    for(const y of [1.01,1.3])cyl(s*.225,y,.314,.046,.152,brass,gold,12,.031,front)
    cyl(s*.225,1.155,.38,.028,.313,pale,gold)
  }
  box(0,.016,0,3.24,.032,.45,bronze,gold)
}

function sconce(k,x){
  const {at,box,cyl,gold,basic,halo,pool}=k
  at(x,2.377,.169,0,()=>{
    box(0,0,0,.159,.637,.077,bronze,gold)
    box(0,-.156,.159,.062,.051,.366,brass,gold)
    cyl(0,-.134,.286,.043,.141,brass,gold,10,.174)
    cyl(0,.127,.286,.111,.415,0xffdc99,basic,10,.171)
    for(const y of [-.07,.306,.347])cyl(0,y,.286,y<0?.139:.174,.025,brass,gold)
    halo(0,.123,.291,1.659,2.157,0xffa641,.6)
    pool(0,.139,.397,2.398,0xffbe83,3.524)
  })
}

function bench(k,w){
  const {box,ball,wood,velvet,shade,gold}=k
  shade(0,.354,w*1.5,1.245)
  k.contact(0,.243,w*1.26,1.247)
  box(0,.301,.312,w,.147,.541,rose,wood)
  box(0,.453,.326,w-.175,.178,.518,ruby,velvet)
  box(0,.684,.21,w-.158,.59,.153,0x6c2032,velvet,[-.147,0,0])
  for(const s of sides) {
    box(s*(w/2-.064),.331,.322,.104,.652,.508,walnut,wood)
    box(s*(w/2-.064),.69,.334,.123,.08,.573,oak,wood)
  }
  for(let i=-3;i<=3;i++)ball(i*.228,.79,.293,.017,.017,.017,brass,gold,6)
}

function desk(k,w=2.36,h=.88,d=1.035){
  const {box,wood,gold,shade,rod}=k
  shade(0,.067,w*1.641,d*2.15,.023)
  k.contact(0,-.32,w*1.24,d*1.87)
  for(const s of sides)k.contact(s*(w/2-.334),0,.823,d*1.217)
  for(const s of sides){
    const x=s*(w/2-.334)
    box(x,h*.492,0,.529,h*.876,d-.138,rose,wood)
    box(x,.079,0,.575,.105,d-.089,ebony,wood)
    for(let i=0;i<3;i++){
      const y=.131+(h-.266)*(i+.5)/3
      box(x,y,d/2-.043,.437,(h-.29)/3,.092,walnut,wood)
      box(x,y,d/2+.008,.359,(h-.447)/3,.029,oak,wood)
      rod([x-.056,y,d/2+.066],[x+.056,y,d/2+.066],.014,brass,gold)
      for(const t of sides)rod([x+t*.05,y,d/2+.025],[x+t*.05,y,d/2+.066],.012,brass,gold)
    }
  }
  box(0,h-.236,-d*.35,w-.34,.336,.077,rose,wood)
  box(0,h-.119,0,w-.083,.104,d-.075,ebony,wood)
  box(0,h-.069,0,w+.013,.021,d+.013,brass,gold)
  box(0,h-.029,0,w,.058,d,walnut,wood)
}

function lamp(k,x,y,z){
  const {at,cyl,rod,ring,ball,basic,gold,halo,pool}=k
  k.enamel=k.phong(null,72,0xe8cca5,{emissive:0x88552c})
  at(x,y,z,0,()=>{
    k.shade(0,0,.526,.421,.005)
    for(const [base,r,h,t,c] of [
      [.004,.147,.019,.148,ebony],[.023,.146,.009,.141,brass],[.032,.14,.027,.105,bronze],
      [.059,.105,.012,.105,brass],[.071,.091,.024,.067,black],[.095,.065,.014,.053,brass],
      [.109,.041,.069,.022,bronze],[.178,.019,.191,.019,brass],[.36,.034,.051,.059,bronze]
    ])cyl(0,base+h/2,0,r,h,c,c===black||c===ebony?k.lacquer:gold,20,t)
    for(const h of [.131,.173,.185,.291,.304,.355])ring(0,h,0,.026,.006,brass,gold,flat,tau,18)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      rod([.022*sin(a),.186,.022*cos(a)],[.022*sin(a),.293,.022*cos(a)],.004,bronze,gold,4)
    }
    // Stepped opaline shade, on a turned brass spindle.
    const profile=[[.183,.349],[.183,.371],[.172,.384],[.16,.453],[.145,.483],[.116,.499],[.114,.523],[.079,.541],[.03,.552]]
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
    k.add(g,k.matrix(0,0,0,1,1,1),0xffd18e,k.enamel)
    for(const [i,d] of [[0,.009],[1,.004],[5,.006],[7,.007]]){
      const [r,h]=profile[i];ring(0,h,0,r,d,brass,gold,flat,tau,32)
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4
      k.pipe(profile.map(([r,h])=>[r*cos(a),h,r*sin(a)]),.004,bronze,gold,12,4)
    }
    cyl(0,.35,0,.178,.008,0xffe5a2,basic,32)
    cyl(0,.556,0,.049,.019,bronze,gold,14,.026)
    ball(0,.579,0,.022,.026,.022,brass,gold,10)
    for(let j=0;j<15;j++)ball(.099,.347-j*.011,.072,.005,.007,.005,brass,gold,5)
    ball(.099,.178,.072,.012,.019,.012,bronze,gold,8)
    halo(0,.369,0,1.123,.878,0xffbb67,.33)
    pool(0,.317,0,1.257,0xffd395,1.48)
    k.plane(0,.005,.012,.907,.772,0xffb366,k.wax,flat)
  })
}

function register(k){
  counter(k)
  const {at,box,plane,wood,rod,sign,gold,cyl,ring}=k
  box(0,.919,.028,1.504,.017,.815,0x4b1b28)
  for(const t of sides) {
    box(t*.733,.931,.028,.006,.005,.786,brass,gold)
    box(0,.931,.028+t*.386,1.471,.005,.006,brass,gold)
  }
  lamp(k,-1.017,.911,-.074)
  vigil(k,-1.421,.911,.257)
  k.shade(.916,-.162,.776,.449,.915)
  box(1.004,.951,-.067,.374,.081,.288,ebony,wood)
  for(const s of sides){
    cyl(.916+s*.102,1.009,-.195,.068,.024,brass,gold)
    cyl(.916+s*.102,1.07,-.195,.056,.105,black,gold,8,.041)
    cyl(.916+s*.102,1.138,-.195,.044,.039,brass,gold,8)
    rod([.916+s*.102,1.15,-.195],[.916+s*.191,1.371,-.254],.007,black)
  }
  const ledger=k.phong(surface(512,640,(c,w,h)=>{
    c.fillStyle='#c7b595';c.fillRect(0,0,w,h)
    c.fillStyle='#4d372b';c.font='italic 36px Georgia';c.textAlign='center';c.fillText('Guest Register',256,64)
    c.fillRect(42,81,w-84,1)
    for(let j=0;j<16;j++){
      const y=127+j*30
      c.fillStyle='#53422c';c.fillRect(38,y,w-76,1)
      if(j>12)continue
      for(let m=0;m<2;m++){
        const xx=51+260*m,n=13+Math.floor(k.rnd()*15)
        const p=[]
        for(let i=0;i<n;i++)p.push([xx+i*(m?5:8)+k.rnd()*8,y-3-k.rnd()*17])
        path(c,p,null,'#241811',2.4)
      }
    }
    c.fillRect(273,82,1,h-111);noise(c,w,h,k.rnd,17)
  }))
  k.shade(.01,.143,1.39,.778,.933)
  at(0,.992,.153,-.11,()=>{
    for(const s of sides)at(s*.213,0,0,0,()=>{
      box(0,0,0,.439,.051,.547,rose,wood)
      box(0,.049,0,.415,.062,.524,ivory)
      plane(0,.081,0,.414,.522,0xffffff,ledger,flat)
    },0,-s*.089)
    for(let i=-3;i<=3;i++)ring(0,.074,.064*i,.028,.006,brass,gold,null,tau,12)
    rod([.223,.088,.206],[.419,.069,-.091],.011,bronze,gold)
  },.122)
  box(0,1.022,-.391,.134,.216,.057,bronze,gold)
  box(0,1.167,-.391,.842,.191,.064,bronze,gold)
  plane(0,1.167,-.356,.804,.162,0xffffff,sign('R E G I S T E R',5))
}

function vigil(k,x,y,z){
  k.cyl(x,y+.02,z,.095,.041,bronze,k.gold,12,.063)
  k.cyl(x,y+.116,z,.026,.175,brass,k.gold,10,.018)
  candle(k,x,y+.418,z)
  k.plane(x,y+.003,z,1.59,1.24,0xff9437,k.wax,flat)
}

function filing(k){
  const {box,wood,plane,sign,gold,shade,rod}=k
  shade(0,.086,3.712,2.086,.023)
  k.contact(0,-.236,2.86,1.875)
  box(0,.924,-.039,2.256,1.674,.807,rose,wood)
  for(const y of [.11,1.773]){
    box(0,y,-.015,2.358,.123,.923,walnut,wood)
    box(0,y+.077,-.015,2.392,.036,.938,bronze,gold)
  }
  for(let i=0;i<5;i++) for(let j=0;j<6;j++){
    const x=.431*(i-2),y=.339+.248*j,pull=i===3&&j===3?.283:0
    box(x,y,.383+pull/2,.401,.222,.107+pull,j%2?oak:walnut,wood)
    if(pull)for(let n=0;n<8;n++)box(x,y+.134,.424+n*.037,.337,.152+k.rnd()*.036,.021,n%2?ivory:0xc1a573)
    box(x,y+.021,.448+pull,.208,.104,.031,bronze,gold)
    box(x,y+.027,.469+pull,.157,.061,.014,0xdbc294)
    for(let n=-1;n<=1;n++)box(x,y+.027+.01*n,.478+pull,.075+.03*k.rnd(),.004,.003,ebony)
    rod([x-.074,y-.047,.492+pull],[x+.074,y-.047,.492+pull],.012,brass,gold)
    for(const s of sides)rod([x+s*.072,y-.046,.443+pull],[x+s*.072,y-.046,.492+pull],.009,brass,gold)
  }
  for(const s of sides)for(let j=0;j<4;j++)
    box(s*.757,1.877+j*.049,0,.424,.047,.32,j%2?0x973936:blue,wood,[0,k.rnd()*.35,0])
  vigil(k,-.509,1.799,.31)
  box(0,1.986,0,.908,.245,.102,ebony,wood)
  plane(0,1.986,.054,.863,.202,0xffffff,sign('F I L E S',4.3))
}

function piano(k){
  const {box,cyl,rod,ball,plane,shade,at,face,gold,wood,score,sign,velvet}=k
  const lacquer=k.lacquer,ink=0x151418
  const contour=[[-1.015,.373],[-1.015,-1.361],[-.996,-1.526],[-.916,-1.678],[-.791,-1.767],[-.594,-1.813],[-.315,-1.792],[-.125,-1.725],[.029,-1.562],[.145,-1.327],[.316,-1.026],[.55,-.83],[.792,-.72],[.921,-.606],[1.015,-.448],[1.015,.373]]
  function shell(y,h,c,m,outline=contour) {
    at(0,y,0,0,()=>face(outline,h,c,m,.009),half)
  }
  shade(0,-.328,3.942,3.803,.022)
  k.contact(-.127,-.701,2.962,3.079)
  for(const [x,z] of [[-.884,.443],[.884,.443],[-.55,-1.513]]){
    shade(x,z,.519,.396,.023)
    cyl(x,.439,z,.062,.674,ink,lacquer,8,.111)
    cyl(x,.781,z,.115,.134,ink,lacquer,8,.155)
    for(const [y,r,h] of [[.125,.071,.086],[.212,.071,.029],[.726,.116,.026]])cyl(x,y,z,r,h,brass,gold,8)
    ball(x,.065,z,.062,.064,.048,bronze,gold,10)
  }
  shell(.936,.167,ink,lacquer)
  shell(.966,.024,brass,gold)
  shell(1.005,.033,0xa96424,wood)
  for(let j=0;j<contour.length-1;j++){
    const [x,z]=contour[j],[u,v]=contour[j+1]
    const a=-Math.atan2(v-z,u-x),w=Math.hypot(u-x,v-z)+.025
    box((x+u)/2,1.026,(z+v)/2,w,.271,.062,ink,lacquer,[0,a,0])
    box((x+u)/2,1.165,(z+v)/2,w,.011,.053,brass,gold,[0,a,0])
  }
  for(let i=0;i<56;i++){
    const x=(i-27.5)*.031
    const z=x<-.2?-1.58:Math.min(-.46,-1.39+1.38*x)
    rod([x,1.051,.171],[x-.095,1.051,z],.004,0xffd699,gold,4)
  }
  for(const x of [-.744,-.29,.239,.722])rod([x,1.075,.192],[x-.113,1.075,x<0?-1.52:-.534],.025,brass,gold)
  // Rotate the entire lid around the long bass hinge, including the leather edge.
  at(-1.012,1.166,0,0,()=>{
    at(1.012,0,0,0,()=>{
      shell(.015,.055,ink,lacquer)
      for(let i=0;i<contour.length-1;i++){
        const [x,z]=contour[i],[u,v]=contour[i+1]
        rod([x,-.044,z],[u,-.044,v],.012,bronze,gold)
      }
      for(let i=0;i<3;i++)box(-.99,-.037,-.15-i*.5,.057,.051,.152,brass,gold)
    })
  },0,.629)
  rod([.853,1.13,-.163],[.446,2.18,-.185],.023,ebony,wood)
  box(0,.825,.467,2.09,.121,.567,ink,lacquer)
  box(0,.843,.759,2.092,.017,.021,brass,gold)
  for(const s of sides)box(s*.973,.935,.508,.136,.181,.473,ink,lacquer)
  box(0,1.032,.304,1.945,.301,.161,ink,lacquer)
  plane(0,1.041,.386,.406,.075,0xffffff,sign('M E R I D I A N',5.4,'#131418'))
  for(let j=0;j<52;j++){
    const x=(j-25.5)*.0346
    box(x,.915,.554,.0329,.068,.337,0xccbc9c)
    if(j!==51&&![1,4].includes(j%7))box(x+.0173,.969,.479,.022,.054,.211,black,lacquer)
  }
  for(const s of sides){
    rod([s*.137,.779,.326],[s*.125,.132,.429],.036,ink,lacquer)
    rod([s*.124,.171,.43],[s*.188,.811,-.071],.012,brass,gold)
  }
  box(0,.135,.439,.357,.112,.111,ink,lacquer)
  for(let i=-1;i<=1;i++)box(.071*i,.094,.532,.042,.031,.171,brass,gold,[-.086,0,0])
  at(0,1.393,.192,0,()=>{
    box(0,0,0,.873,.451,.047,ink,lacquer)
    for(const s of sides)plane(s*.164,.009,.046,.318,.402,0xffffff,score,[0,-s*.093,0])
    box(0,-.227,.027,.884,.042,.146,ebony,wood)
  },-.233)
  shade(0,1.103,1.884,.968,.023)
  k.contact(0,1.137,1.4,.648)
  for(const s of sides)for(const t of sides)box(s*.415,.263,1.155+t*.158,.058,.481,.06,ink,lacquer)
  box(0,.502,1.155,1.033,.104,.448,ink,lacquer)
  box(0,.584,1.155,1.042,.086,.452,0x57202b,velvet)
  for(const t of sides)for(let j=-2;j<=2;j++)ball(j*.186,.628,1.155+.097*t,.016,.009,.016,brass,gold,6)
}

function room(k,id){
  const {box,at,plane,parquet,wood,rug,pool,gold,tile}=k
  const grand=id===1||id===4,H=grand?8.52:id===3?6.78:4.88
  const width=id===3?-6-diningWest:12,mid=6-width/2
  if(grand||id===3){
    // The diamond-set marble field is cut on the bias without extending into adjacent rooms.
    const g=new T.PlaneGeometry(1,1,Math.round(width*4.333),44),uv=g.attributes.uv
    for(let j=0;j<uv.count;j++){
      const x=uv.getX(j)*width,z=uv.getY(j)*10
      uv.setXY(j,(x+z)*.239,(z-x)*.239)
    }
    k.add(g,k.matrix(mid,0,0,width,10,1,flat),0xffffff,tile)
  }else plane(0,0,0,12,10,0xffffff,parquet,flat,3.75,3.125,53,45)
  for(const s of sides)for(const [d,w,c] of [[.412,.104,rose],[.513,.029,brass],[.616,.037,ebony]]){
    box(mid+s*(width/2-d),.001,0,w,.002,10-2*d,c,c===brass?gold:wood)
    box(mid,.001,s*(5-d),width-2*d+w,.002,w,c,c===brass?gold:wood)
  }
  if(grand)k.add(new T.CircleGeometry(id===4?1.962:2.358,72),k.matrix(0,.008,.193,1,1,1,flat),0xffffff,k.seal)
  else if(id!==3)plane(0,.009,-.436,4.735,5.954,0xffffff,rug,flat,1,1,29,35)
  if(id===3){
    for(const s of sides)at(mid+s*width/4,0,0,0,()=>ceiling(k,H,true,false,width/2))
    at(-6,0,0,half,()=>diningArch(k,H))
    for(const z of [-5,5])at(-width/2,0,z,z<0?0:PI,()=>wall(k,width-12,id,-1,'bay',H))
  }else ceiling(k,H,grand,grand)
  if(id===5)propertyRoom(k)
  if(id===4){
    at(0,0,-5,0,()=>gallery(k,H))
    at(0,0,-5.76,0,()=>chandelier(k,true,H,.78))
    at(0,0,1.96,0,()=>chandelier(k,false,H))
    at(0,0,-4.49,0,()=>keys(k))
    pool(0,2.17,-1.18,5.37,0xffdaa6,1.08)
  }
  if(id===1)at(0,0,-1.934,0,()=>chandelier(k,false,H,.47))
  if(id===3)for(const [x,z] of diningTables)at(x+12,0,z-5,0,()=>supper(k,x< -18))
  if(id!==4)at(0,0,-5,0,()=>wall(k,12,id,id<3?-1:id-3,'north',H))
  if(id!==1)at(0,0,5,PI,()=>wall(k,12,id,id<3?id+3:-1,id===4?'exit':'south',H))
  at(6-width,0,0,half,()=>wall(k,10,id,id%3?id-1:-1,'west',H))
  at(6,0,0,-half,()=>wall(k,10,id,id%3<2?id+1:-1,'east',H))
  at(3.9,0,id===1?-3.66:3.9,id===1?0:PI,()=>wardrobe(k))
  at(0,0,-2.45,0,()=>{
    const setup=[filing,piano,()=>{desk(k,2.533);switchboard(k)},banquet,register,()=>{desk(k,2.849);propertyDesk(k)}]
    setup[id](k)
    if(id===2)vigil(k,.93,2.207,-.123)
    if(id===5)vigil(k,1.257,.889,.271)
    pool(0,1.832,.97,3.13,0xffd099,1.368)
  })
}

// The L-shaped courtyard is visible through two otherwise independent
// wings. Outward-facing planes keep the opposite facade in view even when
// its interior has been culled behind closed doors.
function courtyard(k){
  const {plane,at,marble}=k
  function facade(width,H){
    const bays=Math.round(width/1.63),step=width/bays
    plane(0,5.812,0,width,12.32,0x827670,marble,null,4,5)
    for(const y of [.231,H-.172,H+.113,9.54])plane(0,y,.009,width,.137,0x423642,marble)
    for(let i=0;i<bays;i++){
      const x=(i+.5)*step-width/2
      for(const [y,h] of [[H*.5,H-1.32],[(H+9.53)*.5,9.15-H]]){
        plane(x,y,.018,step-.21,h,0x211e29,k.matte)
        plane(x,y,.024,step-.38,h-.199,i%3===1?0xa26c45:0x334057,k.matte)
        plane(x,y,.034,.056,h,0x171923,k.matte)
        for(const t of sides)plane(x,y+t*h*.287,.035,step-.254,.051,0x171923,k.matte)
        plane(x,y-h/2,.043,step-.085,.135,0x9c8d7c,marble)
      }
    }
  }
  at(-18.088,0,-5,-half,()=>facade(10,4.88))
  at((diningWest-18)/2,0,-.088,PI,()=>facade(-18-diningWest,6.78))
}

export function buildHouse(scene){
  const house=new T.Group()
  house.name='Hotel Meridian • Manhattan'
  const k=atelier(house,1938)
  Object.assign(k,finishes(k))
  const softRect=k.unlit(surface(256,256,(c,w,h)=>{
    c.filter='blur(15px)';c.fillStyle='#120806d6';c.fillRect(27,31,202,194)
  }),{transparent:true,opacity:.696,depthWrite:false})
  k.contact=(x,z,w,d)=>k.plane(x,.015,z,w,d,0xffffff,softRect,flat)
  k.flame=k.unlit(null,{fog:false})
  k.wax=k.unlit(surface(64,64,c=>radial(c,32,32,32,[[0,'#ffffffce'],[.24,'#ffb95579'],[1,'#ff903200']])),{
    transparent:true,blending:T.AdditiveBlending,depthWrite:false
  })
  k.lacquer=k.phong(null,85,0x696e74)
  const wings=[]
  for(const ids of [[1,4],[0],[2],[3],[5]]){
    const start=house.children.length
    for(const i of ids)k.at((i%3-1)*12,0,i<3?-5:5,0,()=>room(k,i))
    k.finish()
    wings[ids[0]===1?4:ids[0]]=house.children.slice(start)
  }
  const start=house.children.length
  claimDrawer(k)
  k.finish()
  const drawer=house.children.slice(start)
  wings[5].push(...drawer)
  courtyard(k)
  const streets=cityBlocks(k,house)
  k.finish()
  const glints=polish(k,house)
  trimBatches(house)
  const doors=slidingDoors(house)
  const dust=motes(k,house)
  scene.add(house)
  const hemi=new T.HemisphereLight(0xffe4cb,0xc6a294,1.5)
  const key=new T.DirectionalLight(0xffdfb9,.77)
  key.position.set(-4,6,3)
  scene.add(hemi,key)
  scene.fog=new T.FogExp2(0x553935,.033)
  scene.background=new T.Color(0x1a2734)
  const halos=new Set(house.children.filter(m=>m.geometry?.getAttribute('haloSize')).map(m=>m.material))
  const warm=new T.Color(0xfff0e4),cold=new T.Color(0x86bbe6)
  const day=new T.Color(0x342732),night=new T.Color(0x07111a)
  function update(t,dark=0,flicker=0,performance=false,dawn=0,bolt=0,daylight=0,s){
    const visible=doors(t,s)
    for(const mesh of drawer)mesh.position.x=-.565*T.MathUtils.smoothstep(s?.drawer??0,0,1)
    for(let id=0;id<wings.length;id++)if(wings[id])for(const mesh of wings[id])mesh.visible=!!(visible&1<<id)
    const ramp=s?.dark?T.MathUtils.smoothstep(s.backup??12,0,12):1
    const outage=s?.power===0?1:s?.power===1?1-ramp*(1-dark*.96):dark
    dark=outage*(1-dawn)
    daylight*=1-dark
    const live=(1-dark)*(1-flicker*.968)*(s?.tour||s?.dark?1:.82)
    hemi.intensity=.027+.764*live+.22*daylight
    key.intensity=.038+.412*live+.34*daylight
    hemi.color.copy(warm).lerp(cold,dark)
    key.color.copy(warm).lerp(cold,dark)
    scene.fog.color.copy(day).lerp(night,dark)
    scene.fog.density=.019+.041*dark
    k.enamel.emissiveIntensity=live
    k.wax.opacity=.24+.48*dark+.038*sin(15*t)+.023*cos(21*t)
    k.flame.color.setScalar(1.15+.096*sin(18*t))
    k.basic.color.setRGB(.001+live,.002+live*.977,.003+live*.928)
    for(const m of halos)m.opacity=.69*live
    k.flash.value=Math.max(0,sin((.7-bolt)*26))*bolt*1.18
    k.pane.color.setScalar(1-.284*dark+.996*k.flash.value+.6*dawn+.64*daylight)
    k.marquee.color.setScalar(.006+.994*live)
    k.dial.color.copy(k.marquee.color)
    k.morning.value=Math.max(daylight,dawn)
    streets(k.morning.value,k.flash.value,dark,t)
    k.drops.opacity=.66-.42*k.morning.value
    k.rain.map.offset.set(-t*.186%1,t*.724%1)
    k.rain.opacity=(.69-.227*dark)*(1-k.morning.value)
    dust.visible=!performance
    dust.position.set(.104*sin(t*.19),.16*sin(t*.317),.183*cos(t*.18))
    dust.material.opacity=.045+.314*live
    for(const [m,r] of glints)m.reflectivity=r*(.016+.984*live)
  }
  update(0)
  return {update,lamp(out){if(out)k.enamel.emissiveIntensity=0}}
}

// A blurred cubemap supplies broad amber lamp and moonlit window reflections
// on the lacquer and brass. All six faces are drawn once at construction.
function polish(k,house){
  const faces=Array.from({length:6},(_,i)=>surface(128,128,(c,w,h)=>{
    c.fillStyle='#070608';c.fillRect(0,0,w,h)
    if(i===3)return
    if(i===2){
      radial(c,64,64,59,[[0,'#ffddb9'],[.18,'#d49c62'],[.32,'#6a3a1a'],[1,'#170e0800']])
      return
    }
    c.filter='blur(5px)'
    c.fillStyle=i===5?'#accee8':'#a9c9e3'
    for(const x of [18,35])c.fillRect(x,28,12,49)
    c.fillStyle='#ffd892';c.fillRect(92,34,11,19)
    c.fillStyle='#b67532';c.fillRect(4,19,119,3)
    c.filter='none'
    radial(c,98,51,39,[[0,'#ffbd65db'],[1,'#ef921000']])
  }).image)
  const env=new T.CubeTexture(faces)
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  const glints=[[k.gold,.193],[k.lacquer,.215],[k.parquet,.068],[k.tile,.112],[k.lift,.173],[k.wood,.016],[k.enamel,.24]]
  for(const [m,r] of glints){
    m.envMap=env;m.combine=T.AddOperation;m.reflectivity=r
  }
  // Wall contact, gentle falloff in the corners and softer light under ledges.
  for(const mesh of house.children){
    if(mesh.material.isMeshBasicMaterial)continue
    const {position:p,color:c,normal:n}=mesh.geometry.attributes
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=p.getZ(j),y=p.getY(j)
      const dx=x< -6&&z>0?Math.min(-6-x,x-diningWest):6-Math.abs(x-Math.round(x/12)*12)
      const dz=Math.abs(x)<6?10-Math.abs(z):5-Math.abs(Math.abs(z)-5)
      const edge=Math.min(dx,dz),corner=Math.max(dx,dz)
      const lower=Math.max(0,1-y*2.85)
      const floor=n.getY(j)>.8&&y<.034
      let a=1
      if(floor){
        const door=(dx>4.42&&Math.abs(z)<1&&Math.abs(x)>6)||(Math.abs(Math.abs(z)-5)<1.14&&Math.abs(Math.abs(x)-6)<1)
        a=door?.774:.36+.64*Math.min(1,edge*.835)
      }else{
        a*=1-.39*lower
        if(n.getY(j)<-.5)a*=.69
        if(y>4.5)a*=1-.13*Math.min(1,(y-4.5))
        if(y<1.23&&edge<.321)a*=.79
      }
      a*=.52+.48*Math.min(1,corner*.35)
      if(edge<.8&&y>1.24&&y<1.637)a*=.74+.26*(y-1.24)/.397
      c.setXYZ(j,c.getX(j)*a,c.getY(j)*a,c.getZ(j)*a)
    }
  }
  return glints
}

// Each material's indices follow the order in which rooms were built.
// Trim off-screen blocks from either end without splitting draw calls,
// reordering triangles or uploading new geometry for each camera.
function trimBatches(house){
  const projection=new T.Matrix4(),frustum=new T.Frustum(),v=new T.Vector3()
  const block=3*384
  for(const mesh of house.children){
    const g=mesh.geometry
    if(mesh.material.transparent||!g.index||g.index.count<3*4500)continue
    const indices=g.index.array,position=g.attributes.position,boxes=[]
    for(let i=0;i<indices.length;i+=block){
      const box=new T.Box3(),end=Math.min(i+block,indices.length)
      for(let j=i;j<end;j++)box.expandByPoint(v.fromBufferAttribute(position,indices[j]))
      boxes.push(box.expandByScalar(.001))
    }
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
      frustum.setFromProjectionMatrix(projection)
      let start=0,end=boxes.length
      while(start<end&&!frustum.intersectsBox(boxes[start]))start++
      while(end>start&&!frustum.intersectsBox(boxes[end-1]))end--
      const first=Math.min(indices.length,start*block)
      g.setDrawRange(first,Math.min(indices.length,end*block)-first)
    }
  }
}

function motes(k,house){
  const xyz=[]
  for(let i=0;i<914;i++){
    const z=19*k.rnd()-9.5
    xyz.push((z>0?43:35)*k.rnd()-(z>0?25.5:17.5),.24+k.rnd()*4.02,z)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const map=surface(32,32,c=>radial(c,16,16,16,[[0,'#ffffffff'],[.37,'#fffde097'],[1,'#ffdb9200']]))
  const dust=new T.Points(geo,new T.PointsMaterial({
    map,size:.026,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending
  }))
  dust.name='Dust in the lamplight'
  house.add(dust)
  return dust
}
