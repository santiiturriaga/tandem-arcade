import * as T from 'three'
import {PI,tau,sides,surface,noise,path,radial,oval} from '../mystery/world/noirKit.js'
import {islandCenters} from './amenityLayout.js'

const {sin,cos}=Math
const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const copper=0xb85d31,satin=0xe39251,brass=0xf1be7c,cream=0xffecd2,ink=0x162526,green=0x2e514c
const steel=0xb7b7a8,iron=0x4a514b,red=0xa43728,wood=0x884c2f,glow=0xffedbf

function room(k){
  const {box,plane,at,rod,cyl,marble,gold,tiles,metal,basic,halo,pool}=k
  const floor=k.phong(surface(512,512,(c,w,h)=>{
    c.fillStyle='#392d2b';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=64*i,y=64*j
      c.fillStyle=k.choose(['#b89477','#bd9e7b','#caab8a','#b9a086'])
      c.fillRect(x+1,y+1,62,62)
      for(const s of sides)for(const t of sides)
        path(c,[[x+32+s*32,y+32+t*32],[x+32+s*32,y+32+t*14],[x+32+s*14,y+32+t*32]],'#1c3433')
      c.strokeStyle='#ddcba65c';c.strokeRect(x+4,y+4,56,56)
    }
    noise(c,w,h,k.rnd,21)
  },true),42,0x42352c)
  plane(0,0,0,28,24,0xffffff,floor,flat,6.36,5.45,60,52)
  plane(0,5.458,0,28,24,0x9b967a,marble,front,10,8,42,36)
  for(const s of sides)for(const [x,z,a,w] of [[s*13.81,0,-s*half,23.72],[0,s*11.71,s===1?PI:0,27.75]]){
    at(x,0,z,a,()=>{
      plane(0,2.742,0,w,5.562,0xf0ead7,tiles,null,w/3.62,2.81,Math.round(w*2.5),16)
      for(const [y,h,c] of [[.091,.182,ink],[1.123,.104,green],[1.236,.037,green],[3.421,.051,green],[3.556,.14,green],[5.207,.422,ink]])
        box(0,y,.039,w,h,.082,c,marble)
      for(const y of [3.88,4.16,4.358])rod([-w/2,y,.225],[w/2,y,.225],y===3.88?.092:.054,y===3.88?copper:steel,metal,9)
      for(let i=-5;i<=5;i++)box(i*2.3,4.068,.225,.075,.766,.31,iron,metal)
    })
  }
  for(const x of [-10.88,-5.44,0,5.44,10.88]){
    box(x,5.271,0,.233,.333,23.61,green,metal)
    for(const z of [-8.54,-3.45,3.45,8.54]){
      const y=x===0?3.687:3.999
      rod([x,5.24,z],[x,y,z],.024,ink,metal)
      cyl(x,y+.192,z,.112,.34,0x986237,gold,10,.078)
      cyl(x,y,z,.476,.298,green,metal,20,.099)
      cyl(x,y-.163,z,.482,.033,brass,gold,20)
      cyl(x,y-.194,z,.439,.043,glow,basic,20)
      k.ball(x,y-.213,z,.192,.152,.192,glow,basic,10)
      halo(x,y-.286,z,2.51,2.09,0xffba66,.413)
      pool(x,y-.894,z,4.595,0xffd6a1,2.871)
    }
  }
  for(const z of [-6,0,6]){
    box(0,5.148,z,27.76,.426,.244,iron,metal)
    for(const y of [4.936,5.258])box(0,y,z,27.76,.073,.414,steel,metal)
  }
  const dial=k.phong(surface(256,256,(c,w,h)=>{
    oval(c,128,128,128,128,'#f8e2b8')
    c.translate(128,128);c.fillStyle='#14262b';c.font='bold 25px Georgia';c.textAlign='center'
    for(let j=1;j<=12;j++){
      const a=j*PI/6
      c.fillText(j,94*sin(a),8-94*cos(a))
    }
    path(c,[[-39,-46],[0,0],[19,-91]],null,'#302c21',7)
    noise(c,w,h,k.rnd,8)
  }))
  at(0,0,-11.56,0,()=>{
    cyl(0,2.809,.186,.64,.261,ink,metal,40,.64,front)
    k.add(new T.CircleGeometry(.584,40),k.matrix(0,2.809,.327,1,1,1),0xffffff,dial)
    k.label(0,1.674,.123,2.964,.434,'MERIDIAN   •   CUISINE')
  })
}

function stockpot(k,x,y,z,r,covered){
  const {box,ball,cyl,metal,gold}=k
  cyl(x,y+r*.607,z,r,r*1.224,copper,metal,16,r*1.047)
  for(const h of [.105,1.108,1.25])cyl(x,y+r*h,z,r*1.071,.016,satin,gold,16)
  cyl(x,y+1.237*r,z,r*.971,.015,covered?iron:0x66352a,metal,16)
  for(const s of sides)box(x+s*r*1.132,y+r*.878,z,r*.618,.042,.062,ink,metal)
  if(covered){
    ball(x,y+r*1.297,z,r*1.052,.054,r*1.052,steel,metal,10)
    cyl(x,y+r*1.297+.071,z,.047,.064,ink,metal,8)
  }
}
function provisions(k,x,y,z,kind){
  const {box,ball,cyl,wood:grain,marble,metal,choose,rnd}=k
  if(kind===0){
    box(x,y+.032,z,1.143,.064,.621,wood,grain)
    for(const s of sides){
      box(x+.54*s,y+.16,z,.057,.258,.613,wood,grain)
      for(const h of [.106,.226])box(x,y+h,z+.296*s,1.127,.09,.028,0x9f6847,grain)
    }
    const fruit=choose([red,0x71913b,0xe0ac3d,0xb64a2b])
    for(let i=0;i<10;i++)ball(x+((i%5)-2)*.188,y+.231+.077*rnd(),z+(i<5?.111:-.111),.113,.109,.115,fruit,k.matte,7)
  }else if(kind===1){
    const n=4+Math.floor(4*rnd())
    for(let i=0;i<n;i++)cyl(x,y+.019+i*.046,z,.181,.042,i%2?cream:0xd0c3ad,marble,12,.246)
  }else if(kind===2){
    for(let j=-1;j<=1;j++){
      const u=x+.192*j
      cyl(u,y+.153,z,.082,.306,green,metal,8)
      cyl(u,y+.335,z,.081,.067,green,metal,8,.033)
      cyl(u,y+.401,z,.034,.115,ink,metal,8)
      cyl(u,y+.166,z,.085,.143,cream,k.matte,8)
      cyl(u,y+.475,z,.037,.046,copper,k.gold,8)
    }
  }else{
    box(x,y+.039,z,1.162,.082,.666,wood,grain)
    for(let i=-1;i<=1;i++){
      ball(x+i*.31,y+.176,z,.145,.145,.264,0xc9904a,grain,10)
      for(const t of sides)box(x+i*.31,y+.296,z+.075*t,.142,.021,.021,cream,grain,[0,.47,0])
    }
  }
}
function island(k,index){
  const {at,box,rod,cyl,metal,gold,marble,shade}=k
  shade(0,0,9.71,3.357,.021)
  for(const x of [-2.97,0,2.97])for(const s of sides){
    cyl(x,.517,.806*s,.073,1.015,steel,metal,8)
    cyl(x,.058,.806*s,.11,.116,ink,metal,8)
  }
  box(0,.246,0,6.176,.09,1.755,iron,metal)
  box(0,.924,0,6.321,.153,1.896,green,metal)
  box(0,1.007,0,6.432,.084,1.969,0xe0d8c1,marble)
  for(const sign of sides){
    rod([sign*2.75,1.015,-.073],[sign*2.75,5.285,-.073],.034,iron,metal)
    rod([-2.768,2.925,sign*.153],[2.768,2.925,sign*.153],.031,steel,metal)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.015
      box(x,.72,sign*.898,.988,.331,.111,green,metal)
      box(x,.717,sign*.958,.739,.206,.013,0x44615a,metal)
      box(x,.766,sign*.997,.348,.045,.084,brass,gold)
    }
  }
  box(0,2.935,0,5.67,.074,.347,ink,metal)
  for(let j=0;j<7;j++){
    const x=(j-3)*.779,r=.19+(j+index)%3*.044
    rod([x,2.93,0],[x,2.625,0],.014,brass,gold,5)
    rod([x,2.743,0],[x,2.249,0],.027,ink,metal)
    k.ring(x,2.748,0,.067,.012,brass,gold,null,tau,10,4)
    at(x,2.214,0,(j-3)*.264+(index%2?.55:-.1),()=>{
      cyl(0,0,0,r,.135,copper,metal,16,r*.946,front)
      cyl(0,0,.069,r*.798,.018,satin,gold,16,r*.798,front)
      cyl(0,0,-.071,r*.872,.021,iron,metal,16,r*.872,front)
    })
  }
  for(let j=0;j<5;j++){
    const x=1.235*(j-2)
    at(x,1.051,.31*cos(j*1.73),k.rnd()*.32-.16,()=>{
      if((index+j)%5===4)stockpot(k,0,0,0,.264,true)
      else provisions(k,0,0,0,(j+index)%4)
    })
    if(j%2===index%2)provisions(k,x,.296,0,1)
  }
}
function pantry(k){
  const {at,box,wood:grain,gold}=k
  for(const x of [-2.406,0,2.406])box(x,1.54,0,.121,3.08,.896,wood,grain)
  for(let i=0;i<5;i++){
    const y=.284+i*.679
    box(0,y,0,4.857,.108,.939,wood,grain)
    box(0,y+.035,.466,4.879,.045,.036,brass,gold)
    if(i===4)continue
    for(const t of sides)for(const s of sides)
      at(1.187*s+.528*t,y+.055,.027,0,()=>provisions(k,0,0,0,i===0?0:i===3?1:2))
  }
}

function range(k,root){
  const {box,rod,cyl,at,gold,metal,label,halo,pool}=k
  const heat=k.unlit()
  at(-5.44,0,-10.721,0,()=>{
    box(0,.192,0,8.088,.322,1.563,ink,metal)
    box(0,.674,0,8.048,.813,1.47,green,metal)
    box(0,1.092,0,8.261,.116,1.636,steel,metal)
    box(0,1.398,-.689,8.04,.591,.186,green,metal)
    for(let i=-2;i<=2;i++)at(i*1.569,0,0,0,()=>{
      box(0,.574,.775,1.448,.637,.112,ink,metal)
      box(0,.61,.842,1.294,.478,.054,steel,metal)
      box(0,.586,.877,1.195,.362,.034,0xffffff,heat)
      for(let j=-4;j<=4;j++)box(j*.126,.576,.908,.068,.352,.031,iron,metal)
      rod([-.58,.868,.961],[.58,.868,.961],.032,brass,gold)
      for(const x of [-.518,-.183,.183,.518])cyl(x,1.013,.798,.078,.155,red,metal,9,.072,front)
      cyl(0,1.162,0,.492,.059,ink,metal,16)
      cyl(0,1.209,0,.382,.065,0xffffff,heat,16)
      stockpot(k,0,1.241,0,.329,i%2!==0)
    })
    box(0,2.877,0,8.63,.218,1.912,copper,metal)
    box(0,2.744,0,8.654,.069,1.946,brass,gold)
    for(let i=0;i<8;i++)box(0,2.989+i*.088,-i*.068,8.54-i*.278,.099,1.866-i*.161,copper,metal)
    box(0,4.418,-.392,3.612,1.817,.874,iron,metal)
    for(let i=-7;i<=7;i++)box(i*.221,4.423,.093,.044,1.591,.046,steel,metal)
    label(0,3.059,.971,3.287,.429,'MAIN   RANGE')
    box(0,2.009,.083,1.244,1.296,.31,ink,metal)
    label(0,2.365,.276,1.079,.289,'GAS')
    k.ring(0,1.894,.41,.274,.039,red,metal,null,tau,20)
    for(let j=0;j<5;j++)rod([0,1.894,.412],[.261*sin(j*tau/5),1.894+.261*cos(j*tau/5),.412],.017,brass,gold)
    cyl(0,1.894,.336,.074,.413,brass,gold,10,.074,front)
    for(const x of [-3.12,0,3.12]){
      box(x,2.677,.796,1.813,.097,.129,glow,k.basic)
      halo(x,2.563,.749,2.638,.886,0xffc17c,.389)
      pool(x,2.162,1.081,3.092,0xffbf68,2.87)
    }
  })
  const smoke=new T.BufferGeometry(),p=new T.Float32BufferAttribute(new Float32Array(39*3),3)
  smoke.setAttribute('position',p)
  const material=new T.PointsMaterial({
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#fffef9e2'],[.41,'#d0dddb72'],[1,'#e4e8ed00']])),
    size:.827,opacity:.151,transparent:true,depthWrite:false
  })
  const steam=new T.Points(smoke,material)
  steam.frustumCulled=false
  root.add(steam)
  return (s,t,fast)=>{
    const off=s.kitchen?.oven
    heat.color.setHex(off?0x332727:0xff6132)
    if(!off)heat.color.multiplyScalar(1+.112*sin(t*11.3))
    steam.visible=!off
    if(off)return
    smoke.setDrawRange(0,fast?18:39)
    for(let i=0;i<smoke.drawRange.count;i++){
      const u=(i*.037+t*.697)%1
      p.setXYZ(i,-5.44+(i%3-1)*3.138+.129*cos(i*3.14+u*4),1.656+u*.996,-10.72+.156*sin(i*1.16+u*3))
    }
    p.needsUpdate=true
  }
}
function coldRoom(k){
  const {box,rod,at,cyl,metal,gold,label,pool}=k
  const chill=k.unlit()
  at(6.42,0,-10.879,0,()=>{
    box(0,1.54,-.692,5.53,3.08,.337,green,metal)
    box(0,1.593,-.496,2.246,2.743,.065,0x3f919b,chill)
    for(const s of sides){
      box(s*1.892,1.489,.131,1.562,2.978,1.385,green,metal)
      box(s*1.92,1.451,.833,1.343,2.508,.138,steel,metal)
      for(let j=0;j<14;j++)box(s*1.92,.428+.112*j,.918,1.122,.049,.074,iron,metal,[.234,0,0])
      box(s*1.158,1.454,.819,.138,2.871,.147,brass,gold)
      for(const y of [.262,2.69])box(s*1.887,y,.971,1.372,.081,.08,cream,metal)
      for(let j=0;j<4;j++){
        const x=s*(.496+j*.138),h=.248+.249*sin(j*4.56)**2
        cyl(x,2.654-h*.5,.242,.017,h,0xc1f2fa,k.glass,6,.091)
      }
    }
    for(const y of [.108,.427,1.036,2.349,2.752])box(0,y,.121,2.237,.103,1.327,0x9bbac2,metal)
    for(let i=-2;i<=2;i++){
      box(i*.394,.704,.417,.366,.426,.436,0x99daf1,k.marble,[0,i*.061,0])
      box(i*.394,.728,.438,.388,.454,.472,0xc4faff,k.glass,[0,i*.061,0])
    }
    box(0,3.007,.185,5.68,.352,1.677,ink,metal)
    label(0,3.057,1.048,3.08,.421,'COLD   STORE')
    box(0,2.738,.956,2.341,.053,.104,0xd8f8ff,chill)
    pool(0,2.046,1.458,3.89,0x8dd8fa,2.9)
  })
  const door=k.part(()=>{
    box(0,1.387,0,2.238,2.68,.132,ink,metal)
    box(0,1.386,.066,2.104,2.566,.109,steel,metal)
    box(0,1.386,.14,1.931,2.386,.09,0x627e75,metal)
    for(const t of sides){
      for(const y of [.42,2.389])box(t*.958,y,.162,.262,.124,.138,brass,gold)
      box(t*.872,1.383,.192,.028,2.267,.04,brass,gold)
    }
    label(0,1.887,.221,1.401,.409,'ICE   BOX')
    rod([-.618,.859,.341],[-.618,1.537,.341],.041,brass,gold)
    for(const y of [.91,1.487])box(-.618,y,.279,.188,.111,.151,ink,metal)
  })
  door.name='Cold store • sliding insulated door'
  return s=>{
    const u=s.kitchen?.open||0
    door.position.set(6.42+2.311*u*u*(3-2*u),0,-9.803)
    chill.color.setScalar(.782+.763*u)
  }
}

export function galley(k,root){
  room(k)
  for(const [i,[x,z]] of islandCenters.entries())k.at(x,0,z,0,()=>island(k,i))
  for(const s of sides){
    for(const z of [-6,0,6])k.at(s*13.034,0,z,-s*half,()=>pantry(k))
    k.at(s*7.81,0,10.845,PI,()=>pantry(k))
  }
  const heat=range(k,root),ice=coldRoom(k)
  return (s,t,fast)=>{heat(s,t,fast);ice(s)}
}
