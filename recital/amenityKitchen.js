import * as T from 'three'
import {PI,tau,sides,surface,noise,path,radial,oval} from '../mystery/world/noirKit.js'
import {handwheel} from './amenityFittings.js'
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
      const y=x===0?4.021:4.199
      if(x===0||Math.abs(z)>6)k.spill(x,z,4.8,6.26,0xffb55c)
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
    k.label(0,1.674,.123,2.964,.434,'MERIDIAN   â€¢   CUISINE')
  })
}

function stockpot(k,x,y,z,r,covered){
  const {box,ball,cyl,metal,gold}=k
  cyl(x,y+r*.607,z,r,r*1.224,copper,metal,28,r*1.047)
  for(const h of [.105,1.108,1.25])cyl(x,y+r*h,z,r*1.071,.016,satin,gold,28)
  cyl(x,y+1.262*r,z,r*.971,.016,covered?iron:0x66352a,metal,28)
  for(const s of sides){
    const X=x+s*r
    k.pipe([[X,y+r*.829,z-.081],[X+s*.111,y+r*.968,z-.081],[X+s*.121,y+r*.968,z+.081],[X,y+r*.829,z+.081]],.022,brass,gold,11,6)
    for(const t of sides)box(X,y+r*.829,z+t*.081,.061,.069,.044,iron,metal)
  }
  if(covered){
    ball(x,y+r*1.297,z,r*1.052,.054,r*1.052,steel,metal,18)
    cyl(x,y+r*1.297+.071,z,.047,.064,ink,metal,8)
  }
}
function pantryLabels(k){
  const names=['OLIVE','VINAIGRE','CITRON']
  const paper=k.phong(surface(512,384,(c,w,h)=>{
    c.textAlign='center'
    names.forEach((name,i)=>{
      const y=i*128
      c.fillStyle=['#f3db9d','#efcea0','#f5e4b1'][i];c.fillRect(0,y,w,128)
      c.fillStyle=c.strokeStyle=['#315740','#842a21','#8a4a11'][i]
      c.lineWidth=4;c.strokeRect(3,y+7,w-6,114)
      for(const x of [128,384]){
        c.font='bold 32px Georgia';c.fillText(name,x,y+79,168)
        c.font='17px Georgia';c.fillText('•  MERIDIAN  •',x,y+39)
        c.fillRect(x-47,y+95,94,3)
      }
    })
    noise(c,w,h,k.rnd,25,true)
  }),8)
  const labels=names.map((_,i)=>{
    const g=new T.CylinderGeometry(.085,.085,.137,12,1,true)
    const a=g.attributes.uv
    for(let j=0;j<a.count;j++)a.setXY(j,a.getX(j)+.25,(a.getY(j)+2-i)/3)
    return g
  })
  paper.map.wrapS=T.RepeatWrapping
  return (x,y,z,i)=>k.add(labels[i],k.matrix(x,y,z,1,1,1),0xffffff,paper)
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
    for(let i=0;i<10;i++){
      const u=x+((i%5)-2)*.188,v=y+.231+.077*rnd(),d=z+(i<5?.111:-.111)
      ball(u,v,d,.109,.102,.108,fruit,k.matte,9)
      k.rod([u,v+.089,d],[u+.016,v+.129,d],.009,wood,grain,4)
      if(i%3===0)ball(u-.032,v+.104,d,.048,.009,.023,0x577631,k.matte,6,[0,.31,.28])
    }
  }else if(kind===1){
    const n=4+Math.floor(4*rnd())
    for(let i=0;i<n;i++)cyl(x,y+.019+i*.046,z,.181,.042,i%2?cream:0xd0c3ad,marble,12,.246)
  }else if(kind===2){
    for(let j=-1;j<=1;j++){
      const u=x+.192*j
      cyl(u,y+.153,z,.082,.306,[green,0x4d2a1c,0x786132][j+1],metal,12)
      cyl(u,y+.335,z,.081,.067,green,metal,8,.033)
      cyl(u,y+.401,z,.034,.115,ink,metal,8)
      k.bottleLabel(u,y+.166,z,j+1)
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
  // Keep the central sightline open from the entrance to both work stations.
  const rack=index%2===0?-.883:.883
  for(const sign of sides){
    rod([rack+sign*1.804,1.015,-.073],[rack+sign*1.804,5.285,-.073],.031,iron,metal)
    rod([rack-1.817,3.227,sign*.153],[rack+1.817,3.227,sign*.153],.029,brass,gold)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.015
      box(x,.72,sign*.898,.988,.331,.111,green,metal)
      box(x,.717,sign*.958,.739,.206,.013,0x44615a,metal)
      for(const t of sides)box(x+t*.163,.756,sign*.997,.044,.043,.085,brass,gold)
      rod([x-.184,.756,sign*1.034],[x+.184,.756,sign*1.034],.022,brass,gold,8)
    }
  }
  box(rack,3.231,0,3.71,.074,.347,ink,metal)
  for(let j=-2;j<=2;j++){
    const x=rack+j*.696,r=.191+(j+2+index)%3*.044
    rod([x,3.231,0],[x,3.019,0],.014,brass,gold,6)
    k.ring(x,3.025,0,.058,.012,brass,gold,null,tau,12,5)
    at(x,2.453-.041*(j%2),0,j*.264+(index%2?.55:-.1),()=>{
      box(0,.364,0,.064,.435,.044,ink,metal)
      box(0,r,0,.084,.127,.061,brass,gold)
      cyl(0,0,0,r,.132,copper,metal,24,r*.907,front)
      cyl(0,0,.068,r*.817,.018,satin,gold,24,r*.817,front)
      cyl(0,0,-.068,r*.931,.012,iron,metal,24,r*.931,front)
      k.ring(0,0,-.072,r*.963,.013,brass,gold,null,tau,24,5)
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
      at(1.187*s+.548*t,y+.055,.027,0,()=>provisions(k,0,0,0,i===0?0:i===3?1:i===2&&s===t?3:2))
  }
}

function range(k,root){
  const {box,rod,cyl,at,gold,metal,label,halo,pool}=k
  const heat=k.unlit(),flame=k.unlit()
  const ember=k.unlit(surface(256,96,(c,w,h)=>{
    c.fillStyle='#231717';c.fillRect(0,0,w,h)
    for(let i=0;i<38;i++)radial(c,k.rnd()*w,72-k.rnd()*27,12+k.rnd()*36,[[0,'#ffde7f'],[.46,'#f65516bf'],[1,'#cb220000']])
    noise(c,w,h,k.rnd,22)
  }))
  at(-5.44,0,-10.721,0,()=>{
    box(0,.192,0,8.088,.322,1.563,ink,metal)
    box(0,.674,0,8.048,.813,1.47,green,metal)
    box(0,1.092,0,8.261,.116,1.636,steel,metal)
    box(0,1.398,-.689,8.04,.591,.186,green,metal)
    for(let i=-2;i<=2;i++)at(i*1.569,0,0,0,()=>{
      box(0,.574,.775,1.448,.637,.112,ink,metal)
      box(0,.61,.842,1.294,.478,.054,steel,metal)
      k.plane(0,.586,.887,1.194,.362,0xffffff,ember)
      for(let j=-4;j<=4;j++)box(j*.126,.586,.908,.026,.365,.03,ink,metal)
      for(const x of [-.518,.518])box(x,.82,.914,.069,.106,.099,brass,gold)
      rod([-.58,.838,.961],[.58,.838,.961],.029,brass,gold,12)
      for(const x of [-.518,-.183,.183,.518]){
        cyl(x,1.009,.81,.092,.089,brass,gold,20,.092,front)
        cyl(x,1.009,.875,.071,.084,red,metal,16,.056,front)
        box(x,1.026,.922,.012,.043,.008,cream,k.matte)
      }
      cyl(0,1.163,0,.491,.058,ink,metal,32)
      if(i===0){
        cyl(0,1.205,0,.358,.048,iron,metal,32)
        for(let j=-3;j<=3;j++)box(0,1.232,j*.078,.654-j*j*.026,.016,.033,ink,metal)
        return
      }
      k.ring(0,1.195,0,.286,.019,0xffffff,flame,flat,tau,32,5)
      for(let j=0;j<18;j++){
        const a=j*tau/18
        cyl(.299*sin(a),1.235,.299*cos(a),.029,.102,0xffffff,flame,6,.006)
      }
      for(let j=0;j<6;j++)at(0,0,0,j*PI/3,()=>box(0,1.225,.387,.042,.088,.206,iron,metal))
      stockpot(k,0,1.273,0,.329,i%2!==0)
    })
    box(0,2.877,0,8.63,.218,1.912,copper,metal)
    box(0,2.744,0,8.654,.069,1.946,brass,gold)
    // Folded sheet copper hood, tapered smoothly up to the flue.
    const hood=new T.BoxGeometry(8.54,.716,1.876),v=hood.attributes.position
    for(let i=0;i<v.count;i++)if(v.getY(i)>0)v.setXYZ(i,v.getX(i)*.714,v.getY(i),v.getZ(i)*.41-.437)
    hood.computeVertexNormals()
    k.add(hood,k.matrix(0,3.336,0,1,1,1),copper,metal)
    for(let i=-4;i<=4;i++)rod([i,2.984,.938],[i*.714,3.691,-.042],.019,satin,gold,7)
    box(0,4.418,-.392,3.612,1.817,.874,iron,metal)
    for(let i=-7;i<=7;i++)box(i*.221,4.423,.093,.044,1.591,.046,steel,metal)
    label(0,3.059,.971,3.287,.429,'MAIN   RANGE')
    k.cast(0,2.042,.083,1.244,1.264,.309,.069,ink)
    k.cast(0,2.042,.232,1.147,1.167,.058,.029,brass,gold)
    k.cast(0,2.042,.263,1.084,1.105,.043,.021,green)
    label(0,2.396,.318,.917,.208,'GAS')
    for(const s of sides){
      for(const t of sides)cyl(.483*s,2.042+t*.491,.293,.023,.031,brass,gold,6,.023,front)
      k.pipe([[s*.527,1.901,.122],[s*.75,1.901,.122],[s*.824,1.819,.122],[s*.824,1.166,.122]],.047,copper,metal,16,9)
      cyl(.824*s,1.631,.122,.068,.117,brass,gold,10)
    }
    cyl(0,1.894,.321,.162,.099,brass,gold,24,.162,front)
    cyl(0,1.894,.382,.109,.087,ink,metal,22,.109,front)
    for(const s of sides)box(s*.393,1.898,.288,.028,.377,.019,0xffffff,heat)
    for(const x of [-3.12,0,3.12]){
      box(x,2.677,.796,1.813,.097,.129,glow,k.basic)
      halo(x,2.563,.749,2.638,.886,0xffc17c,.389)
      pool(x,2.162,1.081,3.092,0xffbf68,x===0?.491:1.46)
    }
  })
  const wheel=k.part(()=>handwheel(k,.269))
  wheel.position.set(-5.44,1.894,-10.721+.472)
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
    const pulse=1+.112*sin(t*11.3)
    heat.color.setHex(off?0x385952:0xff6724)
    flame.color.setHex(off?0x191618:0x70c6ff).multiplyScalar(off?1:pulse)
    ember.color.setScalar(off?.024:pulse)
    wheel.rotation.z=off?-1.895:0
    steam.visible=!off
    if(off)return
    smoke.setDrawRange(0,fast?18:39)
    for(let i=0;i<smoke.drawRange.count;i++){
      const u=(i*.037+t*.697)%1
      p.setXYZ(i,-5.44+(i%2?1:-1)*3.138+.129*cos(i*3.14+u*4),1.683+u*.996,-10.72+.156*sin(i*1.16+u*3))
    }
    p.needsUpdate=true
  }
}
function coldRoom(k){
  const {box,rod,at,cyl,metal,gold,label,pool}=k
  const chill=k.unlit()
  const hoarfrost=k.unlit(surface(384,256,(c,w,h)=>{
    c.fillStyle='#203847';c.fillRect(0,0,w,h)
    radial(c,w/2,0,266,[[0,'#bcdce4'],[.33,'#6096ae'],[1,'#30476200']])
    for(let i=0;i<810;i++){
      const x=k.rnd()*w,y=k.rnd()**3*h,r=k.rnd()*19
      for(let j=0;j<6;j++){
        const a=j*PI/3+.023*x
        path(c,[[x,y],[x+r*cos(a),y+r*sin(a)]],null,'#afe9ff38',.5+k.rnd())
      }
    }
    noise(c,w,h,k.rnd,32)
  }))
  at(6.42,0,-10.879,0,()=>{
    box(0,1.54,-.692,5.53,3.08,.337,green,metal)
    k.plane(0,1.593,-.496,2.246,2.743,0xffffff,hoarfrost)
    for(const s of sides){
      for(let i=0;i<6;i++){
        const x=(.713+i*.053)*s
        const h=.128+k.rnd()*.378
        cyl(x,2.329-h*.5,.192+k.rnd()*.1,.004,h,0xb1e0ef,k.marble,7,.044)
      }
      for(let i=0;i<3;i++){
        const x=s*(.639+.139*i),h=.103+.124*k.rnd()
        k.cast(x,1.079+h*.5,.156,.174,h,.216,.029,0x81bacb,k.marble,[0,i*.219*s,0])
      }
    }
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
    k.cast(0,1.387,0,2.238,2.68,.132,.064,ink)
    k.cast(0,1.386,.066,2.104,2.566,.109,.052,steel)
    k.cast(0,1.386,.14,1.931,2.386,.09,.044,0x627e75)
    for(const y of [.392,.468,.544])box(0,y,.193,1.465,.024,.021,brass,gold)
    for(const s of sides)for(let i=0;i<7;i++)cyl(s*.813,.462+i*.316,.193,.018,.019,steel,metal,7,.018,front)
    for(let i=0;i<6;i++)at(0,1.325,.196,0,()=>{
      box(0,.163,0,.029,.347,.024,steel,metal)
      for(const s of sides)box(s*.047,.231,0,.021,.144,.018,steel,metal,[0,0,-s*.754])
    },0,i*PI/3)
    for(const t of sides){
      for(const y of [.42,2.389])box(t*.958,y,.162,.262,.124,.138,brass,gold)
      box(t*.872,1.383,.192,.028,2.267,.04,brass,gold)
    }
    label(0,1.887,.221,1.401,.409,'ICE   BOX')
    rod([-.618,.859,.341],[-.618,1.537,.341],.041,brass,gold)
    for(const y of [.91,1.487])box(-.618,y,.279,.188,.111,.151,ink,metal)
  })
  door.name='Cold store â€¢ sliding insulated door'
  return s=>{
    const u=s.kitchen?.open||0
    door.position.set(6.42+2.311*u*u*(3-2*u),0,-9.803)
    chill.color.setScalar(.782+.763*u)
    hoarfrost.color.setScalar(.122+.602*u)
  }
}

export function galley(k,root){
  room(k)
  k.bottleLabel=pantryLabels(k)
  for(const [i,[x,z]] of islandCenters.entries())k.at(x,0,z,0,()=>island(k,i))
  for(const s of sides){
    for(const z of [-6,0,6])k.at(s*13.034,0,z,-s*half,()=>pantry(k))
    k.at(s*7.81,0,10.845,PI,()=>pantry(k))
  }
  const heat=range(k,root),ice=coldRoom(k)
  return (s,t,fast)=>{heat(s,t,fast);ice(s)}
}
