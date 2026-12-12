import {kit} from './shared/rollkit.js'
import {center,width,surface,gap,hud,offset,LENGTH,colors} from '../games/rollmate.js'
import {clamp,TAU,rng} from '../lib/kit.js'
const {sin,cos,abs,min,max,floor,PI}=Math
const ink=0x332246,cream=0xfff1ce,red=0xf94156,gold=0xffb522,white=0xfff9eb
const fur=[0x29d5c9,0xff912e,0xff66ab,0x8cd849,0xa280fc,0xffd524,0x50aaff,0xff5845]
const trim=[0x088ba5,0xdf5622,0xc83871,0x488a43,0x6e46c0,0xda8813,0x2766b5,0xaa252c]
const worlds=[
  {sky:'#27b5f0',haze:'#fff3c8',cloud:0xfff7e6,water:0x28c7d9,earth:0xc8724e,cap:0x92da43,leaf:0x0aac83,fruit:0xff7060,rail:0xff674f,road:[0xffbd7a,0xffce90,0xffd58d],rock:0x54bbb6},
  {sky:'#8376ec',haze:'#ffd5cc',cloud:0xffe7ed,water:0x6197e8,earth:0x7b579f,cap:0xf69edc,leaf:0x8450cd,fruit:0xff8ca7,rail:0x9258f4,road:[0xf9bcc0,0xffd1c6,0xffc8ca],rock:0xa080ce},
  {sky:'#2b235f',haze:'#ff9e91',cloud:0xe4a5b8,water:0x4d4694,earth:0x53336a,cap:0xf26687,leaf:0x327094,fruit:0xffac49,rail:0x2ad4cb,road:[0xa9bce8,0xbfcdf0,0xb5c9f5],rock:0x655499}
]
function gradient(T,p,stage){
  const a=document.createElement('canvas')
  a.width=1280;a.height=720
  const c=a.getContext('2d'),g=c.createLinearGradient(0,0,0,330)
  g.addColorStop(0,p.sky);g.addColorStop(1,p.haze);c.fillStyle=g;c.fillRect(0,0,1280,720)
  const rnd=rng(89)
  if(stage===2)for(let i=0;i<100;i++){
    c.fillStyle='#ffcdaa';c.fillRect(rnd()*1280,rnd()*240,2,2)
  }
  const glow=c.createRadialGradient(981,132,45,981,132,170)
  glow.addColorStop(0,'#fff9bcb0');glow.addColorStop(1,'#fff4ca00')
  c.fillStyle=glow;c.fillRect(800,0,400,340)
  c.fillStyle='#fff7ca';c.beginPath();c.arc(981,132,46,0,TAU);c.fill()
  for(let i=0;i<25;i++){
    const x=rnd()*1400-70,y=123+rnd()*128,r=15+rnd()*41
    c.fillStyle=i%3?'#fff9ee9a':'#fffbee77'
    c.beginPath();c.ellipse(x,y,2.3*r,r*.19,0,0,TAU)
    for(let j=-1;j<=1;j++)c.ellipse(x+j*r,y-r*.2,r*.83,r*(j?.45:.8),0,0,TAU)
    c.fill()
  }
  const texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace
  return texture
}
function road(T,s,p){
  const pos=[],cols=[],tint=new T.Color()
  function quad(a,b,c,d,col){
    tint.set(col)
    for(const v of [a,b,c,a,c,d]){pos.push(...v);cols.push(tint.r,tint.g,tint.b)}
  }
  function point(z,u,h=0){return [center(s,z)+u*width(s,z),surface(s,z)+h,-z]}
  for(let j=-20;j<LENGTH+23;j++){
    if(gap(j+.5))continue
    const lip=j>=0&&j<LENGTH&&j%100>=58&&j%100<68
    const band=(a,b,col,ya=0,yb=0)=>quad(point(j,a,ya),point(j,b,yb),point(j+1,b,yb),point(j+1,a,ya),col)
    for(let k=0;k<8;k++){
      const n=(k+floor(j/2)+28)%2
      const check=j>=LENGTH&&j<LENGTH+4
      band(-.9+.225*k,-.9+.225*(k+1),check?n?ink:cream:lip?n?0x5ef1d5:0x32d7ca:p.road[n])
    }
    if(s.lanes&&j%3)for(let i=1;i<s.lanes.length;i++){
      const x=2*i/s.lanes.length-1
      band(x-.006,x+.006,cream,.025,.025)
    }
    for(const sign of [-1,1]){
      band(.90*sign,.93*sign,0xfaae68)
      band(.93*sign,sign,abs(floor(j/2))%2?p.rail:cream,0,.07)
      band(sign,1.035*sign,p.rail,.07,-.08)
      band(1.035*sign,1.035*sign,0x934864,-.08,-.39)
      band(1.035*sign,sign,0xffb746,-.39,-.62)
      band(sign,.95*sign,0xa44b49,-.62,-1.1)
    }
    if(j%100===84||j%100===67){
      const d=j%100===67?j+1:j
      quad(point(d,-1),point(d,1),point(d,1,-1.1),point(d,-1,-1.1),p.rail)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
  return geo
}
function roller(k,s,t){
  const {group,orb,puff,gleam}=k
  const id=s.roller??(1-s.runner),coat=fur[id],accent=trim[id]
  const recoil=s.land/.22,breath=sin(t*4)*.014
  const squash=1-recoil*.14+breath
  const blink=(t*1.13)%3.5<.105&&t>.2
  const ear=sin(t*12)*.065+s.lean*.09
  group(s.x,s.y+1.29*squash,-s.distance,-.04+s.vy*.009,.22+s.lean*.15,-.1*s.lean+sin(s.spin)*.045,()=>{
    orb(0,0,0,1.32,1.31*squash,1.32,coat)
    // A rotating coat with toasted markings surrounds a self-righting face.
    group(0,0,0,-s.spin,0,0,()=>{
      for(const side of [-1,1]){
        for(let j=0;j<5;j++){
          const a=j*TAU/5
          orb(side*1.108,.57*cos(a),.57*sin(a),.191,.397,.191,accent,a,0,-side*.49)
        }
        orb(side*1.29,0,0,.056,.31,.31,cream)
      }
    })
    for(const side of [-1,1]){
      group(side*.81,1.02*squash,.14,ear,0,-side*.35+ear,()=>{
        orb(0,0,0,.36,.37,.215,accent)
        orb(0,.005,.045,.327,.338,.2,coat)
        orb(0,.005,.165,.235,.225,.103,0xff8c87)
      })
    }
    orb(0,-.1,.775,1.059,.862,.615,cream)
    for(const side of [-1,1]){
      orb(.43*side,.118,1.312,.111,blink?.026:.165,.075,ink,-.08,side*.3)
      if(!blink)gleam(side*.43-.025,.181,1.38,.033,.037,.023,white)
      orb(.659*side,-.124,1.236,.144,.081,.046,0xff8d82,0,side*.43)
      orb(.14*side,-.1,1.365,.202,.16,.073,0xfffcf4)
      for(let j=0;j<2;j++)puff(side*(.24+j*.085),-.09-j*.04,1.438-j*.03,.017,.018,.012,0xaa684d)
      group(side*1.07,-.42+.08*sin(s.spin*2+side),.65,0,side*.5,side*.34,()=>{
        orb(0,0,0,.214,.326,.234,coat)
        orb(0,-.088,.09,.19,.23,.18,cream)
      })
    }
    orb(0,-.03,1.45,.102,.073,.055,ink)
    orb(0,-.25,1.371,.117,s.fly||s.boost?.147:.086,.05,ink)
    orb(0,-.285,1.41,.077,.053,.024,0xff7290)
    if(s.glide||s.fly)for(const side of [-1,1]){
      group(side*.9,.28,-.4,0,0,side*(.28+.24*sin(10*t)),()=>{
        for(let j=0;j<4;j++)orb((.85-j*.17)*side,.34-j*.165,0,.91-j*.085,.15,.24,white,0,0,.32*side)
      })
    }
  })
}
function runner(k,s,t){
  const {group,orb,puff,soft,cyl,donut,box}=k
  const walk=s.travel*1.43,phase=sin(walk),lift=s.on?abs(phase)*.125:s.fly?.18:.12
  const coat=fur[s.runner],accent=trim[s.runner],flap=sin(t*16)*.13
  const step=clamp(s.v/6,0,1)
  const dx=-1.48-s.lean*.24
  group(s.x+dx,s.y+lift,-s.distance+1.35,-.09+min(.16,s.vy*.015),-.81-s.lean*.2,-s.lean*.11,()=>{
    for(const side of [-1,1]){
      group(side*.197,.49,0,s.on?phase*side*step*.98:.78+side*.34,0,.09*side,()=>{
        cyl(0,-.151,0,.135,.33,.135,ink)
        soft(0,-.342,-.04,.34,.26,.49,accent)
        soft(0,-.421,-.04,.35,.11,.49,cream)
      })
    }
    orb(0,.775,0,.41,.48,.34,coat)
    soft(0,.77,.285,.57,.63,.32,accent)
    soft(0,.812,.363,.48,.49,.245,coat)
    soft(0,.741,.467,.331,.19,.117,cream)
    box(0,.746,.531,.09,.135,.021,gold)
    for(const side of [-1,1]){
      const swing=s.glide?1.12:0
      group(side*.34,1.001,-.09,1.39-flap*.43,0,side*(.13+swing),()=>{
        cyl(0,-.275,0,.143,.58,.143,coat)
        cyl(0,-.504,0,.156,.14,.156,accent)
        orb(0,-.681,0,.181,.211,.177,cream)
      })
    }
    donut(0,1.126,0,.412,.412,.53,red,PI/2)
    for(let j=0;j<5;j++)soft(-.27-j*.119,1.148+.063*sin(t*12-j*.8),.2+j*.172,.24,.115,.396,j===3?gold:red,flap,-.55)
    group(0,1.514,-.115,flap*.34,.15,-flap*.25,()=>{
      orb(0,0,0,.526,.486,.513,coat)
      orb(0,-.047,-.114,.51,.408,.482,cream)
      for(const side of [-1,1]){
        group(side*.25,.352,.018,.28+flap+.2*step,0,-side*.22,()=>{
          orb(0,.25,0,.155,.405,.152,coat)
          orb(0,.267,.076,.084,.283,.085,cream)
        })
      }
      cyl(0,.13,0,.537,.13,.525,ink)
      for(const side of [-1,1]){
        orb(side*.256,.17,-.366,.256,.227,.171,gold)
        orb(side*.256,.17,-.411,.212,.18,.168,0x35436b)
        orb(side*.52,.133,.015,.048,.102,.102,gold)
      }
      orb(0,0,.51,.149,.145,.04,cream)
      orb(0,0,.548,.064,.063,.031,gold)
    })
    puff(0,.513,.332,.145,.134,.13,cream)
  },1.08)
}
function island(k,p,s,x,y,z,r,n,t){
  const {puff,cone,cyl,group,box}=k
  const close=z+s.distance>-67
  cone(x,y-r*.985,z,.81*r,r*1.62,r*.81,p.earth,PI)
  puff(x,y-r*.22,z,r,r*.4,r,p.cap)
  for(let j=0;j<5;j++){
    const a=j*TAU/5
    puff(x+sin(a)*r*.71,y-r*.16,z+cos(a)*r*.69,r*.36,r*.32,r*.35,p.leaf)
  }
  if(!close)return
  y+=r*.15
  if(n%5===1){
    const size=r*.29
    group(x,y,z,0,-Math.sign(x)*.38,0,()=>{
      cone(0,1.43,0,1.09,3.33,1.09,cream)
      cone(0,3.18,0,.96,1.28,.96,p.rail)
      box(0,.52,.853,.48,1.15,.17,ink)
      group(0,2.79,1.07,0,0,t*.62+n,()=>{
        for(let i=0;i<4;i++)group(0,0,0,0,0,i*PI/2,()=>{
          box(0,1.2,0,.13,2.43,.14,0x8d4845)
          box(.23,1.64,.02,.48,1.72,.083,cream)
          box(.23,2.2,.082,.48,.25,.035,p.rail)
        })
      })
      puff(0,2.79,1.16,.31,.31,.31,gold)
    },size)
  }else{
    for(let j=-1;j<=1;j++){
      const a=x+j*r*.42,b=z-j*r*.23,h=r*(.63+.19*sin(j*11+n))
      cyl(a,y+h*.32,b,h*.095,h*.95,h*.095,0x954557,0,0,-.15*j)
      if(s.stage===1){
        puff(a,y+h*.74,b,h*.73,h*.44,h*.73,p.leaf)
        for(let l=-1;l<=1;l++)puff(a+l*.31*h,y+.95*h,b+.37*h,h*.082,h*.09,h*.12,cream)
      }else{
        puff(a+h*.1*j,y+h*.89,b,h*.45,h*.68,h*.45,j===0?p.fruit:p.leaf)
        puff(a+h*.1*j-h*.18,y+h*1.21,b+.08,h*.3,h*.31,h*.33,j===0?gold:p.cap)
      }
    }
  }
  if(n%3===0){
    box(x,y-8.2,z+.94*r,r*.48,16,.59,0x79edfa)
    box(x-.11*r,y-8.2,z+.95*r+.21,.18,16,.31,cream)
    for(let i=0;i<4;i++)puff(x+sin(i*4)*r*.26,y-r*.17,z+.94*r,.64,.49,.55,white)
  }
}
function balloon(k,x,y,z,h,col,t){
  const {puff,cyl,cone,box,group}=k
  group(x,y+.54*sin(t+.41*x),z,0,t*.11,0,()=>{
    for(let j=0;j<10;j++){
      const a=TAU*j/10
      puff(.58*sin(a),0,.58*cos(a),.444,1.19,.444,j%2?cream:col)
    }
    cone(0,-.937,0,.695,.82,.695,col,PI)
    cyl(0,-1.31,0,.195,.13,.195,gold)
    for(const a of [-1,1])cyl(a*.19,-1.56,0,.024,.54,.024,ink)
    box(0,-1.91,0,.53,.37,.52,0xb96130)
    box(0,-1.78,0,.55,.082,.55,gold)
  },h)
}
function countryside(k,s,p,t){
  const {puff,box,cyl,group}=k
  const d=s.distance
  box(0,-15.3,-d-50,300,.4,300,p.water)
  for(let j=-4;j<=4;j++){
    const h=15+8*sin(j*7.31)
    puff(j*19,-7,-d-89,h*.87,h,h*.81,p.rock)
    puff(j*19+7,-10,-d-79,h*.43,h*.71,h*.42,p.leaf)
    for(let q=0;q<4;q++)puff(j*21+q*5,5+sin(j*7+q)*3.6,-d-83,9,3+q%2*2,8,p.cloud)
  }
  for(let j=floor((d-8)/13);j<(d+104)/13;j++){
    for(const sign of [-1,1]){
      const n=j*2+(sign>0?1:0),z=13*j+(sign>0?7:0)
      const x=center(s,z)+sign*((s.lanes?width(s,z)+8:14)+2.35*sin(n*5.31)),r=4.6+1.51*cos(n*4.8)
      island(k,p,s,x,-2+sin(n*5)*3,-z,r,n,t)
      island(k,p,s,x+sign*18,-1+cos(n*2.3)*5,-z-11,r*1.52,n+6,t)
      if(n%4===1||n%6===2)balloon(k,x+sign*3,9+cos(n)*2,-z-9,2.48,n%2?red:0x0aa5bb,t)
      for(let q=0;q<4;q++)box(x+q*2,-15,-z-q*2,1.6+q*.5,.03,.37,0x90f4f4)
    }
  }
  for(let i=floor((d-5)/3);i*3<d+63;i++){
    const z=i*3
    if(gap(z))continue
    for(const sign of [-1,1]){
      const x=center(s,z)+sign*(width(s,z)+1.14),y=surface(s,z)
      if(z%100>55&&z%100<69)continue
      const size=.89+.29*cos(i*5+sign)
      puff(x,y-.64,-z,1.54,size,2.32,p.leaf)
      puff(x-.23*sign,y-.59,-z-.69,1.02,size*1.04,1.33,p.cap)
      if(i%4===1){
        cyl(x,y+.92,-z,.136,2.39,.136,0x7d454b)
        puff(x,y+2.19,-z,.87,1.27,.87,p.fruit)
        puff(x-.31,y+2.66,-z+.11,.67,.64,.68,p.fruit)
        puff(x+.42,y+2.22,-z+.22,.56,.59,.62,p.fruit)
        cyl(x,y+3.51,-z,.07,.51,.07,0x77423e,0,0,-.24)
        puff(x+.35,y+3.65,-z,.48,.19,.29,p.cap,0,0,.44)
        puff(x-.44,y+2.7,-z+.72,.11,.2,.052,cream,0,0,-.33)
      }else if(i%3===0){
        group(x-.32*sign,y+size-.25,-z,-.32,-sign*.31,0,()=>{
          for(let j=0;j<5;j++){
            const a=j*TAU/5+t*.25
            puff(.29*sin(a),.29*cos(a),0,.2,.22,.098,white)
          }
          puff(0,0,.08,.177,.177,.13,gold)
        })
      }else{
        for(let n=0;n<4;n++)puff(x+sin(n*4.1)*.76,y+size*.59-.36,-z+cos(n*5.21)*1.2,.142,.171,.142,n%2?cream:p.fruit)
      }
    }
  }
}
function track(k,s,p,t){
  const {box,cyl,soft,puff,group,hoop,star,gleam,stamp}=k
  const d=s.distance
  for(let j=0;j<=4;j++){
    const z=j*100
    if(z<d-4||z>d+96)continue
    const end=j===4,w=width(s,z)-.23
    for(const side of [-1,1]){
      const x=side*w
      cyl(x,2.96,-z,.13,5.95,.13,cream)
      cyl(x,.6,-z,.246,1.2,.246,p.rail)
      puff(x,6,-z,.26,.26,.26,gold)
      for(let i=0;i<7;i++)box(x+side*.31*i,5.3-i*.061,-z+sin(t*3+i)*.094,.34,1.01-i*.12,.08,i%3?p.rail:cream)
    }
    for(let i=-7;i<=7;i++){
      const y=5.48+.011*i*i
      box(i*w/7,y,-z,w/7+.06,.054,.061,cream,0,0,i*.022)
      if(end){
        for(let row=0;row<2;row++)box(i*w/7,y-.48*row,-z,w/7+.01,.5,.19,(i+row)%2?ink:white)
      }else{
        box(i*w/7,y-.25,-z,.446,.446,.07,[p.rail,gold,0x21dbbd][(i+9)%3],0,0,PI/4)
      }
    }
  }
  for(let j=0;j<4;j++){
    const end=j*100+68
    if(end>d+72||end<d-2)continue
    for(let n=0;n<4;n++){
      const z=end-1.4-n*2.3
      const angle=Math.atan(.046*(z-end+10))
      group(center(s,z),surface(s,z)+.062,-z,angle,0,0,()=>{
        for(const b of s.lanes||[{start:0}])for(const side of [-1,1])box(b.start+side*1.28,0,0,3,.058,.53,cream,0,-side*.36)
      })
    }
  }
  for(const o of s.items){
    if(o.used||o.d>d+74||o.d<d-1.5)continue
    const x=center(s,o.d)+offset(s,o),y=surface(s,o.d),z=-o.d,angle=Math.atan(surface(s,o.d+.5)-surface(s,o.d-.5))
    if(o.kind==='star'){
      const h=y+o.h+.155*sin(t*3+o.d)
      stamp(x,y+.046,z,.63,1,.62,0x994532,angle)
      group(x,h,z,-.11,.77*sin(t*2.5+z*.27),.13*sin(t*2+z),()=>{
        star(0,0,0,.51,.51,.53,gold)
        star(0,.024,.067,.405,.405,.48,0xffe442)
        gleam(-.119,.156,.178,.063,.088,.027,white)
      })
    }else if(o.kind==='ring'){
      hoop(x,o.h,z,3.05,3.05,3.05,gold)
      hoop(x,o.h,z+.064,2.87,2.87,1.89,0xffe354)
      for(let i=0;i<10;i++){
        const a=i*TAU/10+t*.52
        gleam(x+3*cos(a),o.h+3*sin(a),z+.19,.104,.104,.104,cream)
      }
      star(x,o.h+3.12,z+.21,.716,.716,.716,0xffde2a,0,t*.49)
    }else if(o.kind==='pad'){
      group(x,y+.075,z,angle,0,0,()=>{
        soft(0,0,0,4.4,.16,4.5,0x18b9a8)
        for(let i=-1;i<=1;i++)for(const side of [-1,1])box(side*.716,.094,i*1.24,1.68,.045,.4,cream,0,-side*.4)
      })
    }else{
      const bar=o.kind==='bar'
      stamp(x,y+.054,z,bar?5.9:1.75,1,1.6,0x9e3732,angle)
      if(bar){
        soft(x,y+.44,z,9,.91,1.11,red)
        for(let j=-4;j<5;j++)box(x+j,y+.47,z+.56,.32,.87,.05,cream,0,0,-.47)
      }else{
        cyl(x,y+1,z,1.03,1.92,1.03,red)
        cyl(x,y+.42,z,1.054,.24,1.054,cream)
        cyl(x,y+1.77,z,1.056,.23,1.056,cream)
        puff(x,y+2,z,1.02,.3,1.02,red)
        for(const side of [-1,1])soft(x,y+1.09,z+1.032,.22,1,.13,cream,0,0,side*.78)
        if(o.kind==='slider')for(const side of [-1,1])soft(x+1.17*side,y+1,z,.42,.51,.73,ink)
      }
    }
  }
}
function motion(k,s,t,track=s){
  const {puff,stamp,gleam,star,box}=k
  const d=s.distance
  const angle=Math.atan(surface(track,d+.5)-surface(track,d-.5))
  if(!gap(d)){
    const y=surface(track,d)+.058
    stamp(s.x,y,-d,1.67,1,1.76,0x723546,angle)
    stamp(s.x+.36,y,-d-.43,1.4,1,1.96,0x9f5735,angle)
    if(!s.pilot)stamp(s.x-1.48,y-1.35*Math.tan(angle),-d+1.35,.87,1,.83,0x6b313e,angle)
  }
  if(s.pop||s.magnet){
    for(let i=0;i<10;i++){
      const a=i*TAU/10+t*3.3,r=s.magnet?2.12:2.2-s.pop*3
      const w=s.magnet?.107:s.pop*.38
      star(s.x+r*cos(a),s.y+1.3+r*.75*sin(a),-d+.3,w,w,w,i%2?white:gold,0,t*4,a)
    }
  }
  if(s.flash&&(s.note.includes('HOOP')||s.note.includes('CLEAR'))){
    for(let i=0;i<34;i++){
      const a=i*TAU/34,r=2+1.91*(1-s.flash)
      box(s.x+r*cos(a),s.y+1.5+r*sin(a)+sin(i*13),-d+cos(i)*1.2,.074,.22,.029,[white,red,gold,0x12ddd4][i%4],a+t*6,t*4,a)
    }
  }
  if(s.v>2)for(let i=0;i<20;i++){
    const a=(t*2.27+i*.143)%1,z=-d+1.1+a*2.5,w=.13*(1-a)
    const x=s.x+((i%2)?1:-1)*(.67+cos(i)*.14+a*.96)
    if(s.on)puff(x,s.y+.07+.44*sin(a*PI),z,w,w,w,white)
    if(s.boost||s.fly)gleam(x+(i%2?1:-1)*(i%2?.61:1.46),s.y+1+sin(i*23)*1.04,z,w*.24,w*.24,w*5,0xfff3ba)
  }
}
export function createScene(T,renderer,initial){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,16/9,.1,162)
  const k=kit(T,scene,!!initial?.lanes)
  const light=new T.DirectionalLight(0xfff5da,2.49)
  light.position.set(-7,11,5)
  const rim=new T.DirectionalLight(0xffebbf,1.82)
  rim.position.set(2,4,-9)
  scene.add(light,rim,new T.HemisphereLight(0xe8faff,0xe0bde7,1.42))
  const lane=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  scene.add(lane)
  let stage=-1
  function draw(s,v,c){
    const t=v.time??s.t,p=worlds[s.stage],d=s.distance
    if(s.stage!==stage){
      stage=s.stage
      lane.geometry.dispose();lane.geometry=road(T,s,p)
      scene.background?.dispose()
      scene.background=gradient(T,p,stage)
      scene.fog=new T.FogExp2(p.haze,.0159)
    }
    k.begin()
    const me=v.me??0,mine=s.lanes?.[floor(me/2)]
    if(mine){
      for(const b of s.lanes){
        roller(k,b,t)
        if(!b.pilot)runner(k,b,t)
        motion(k,b,t,s)
      }
      // Follow the local player with a chevron, including after lane swaps.
      const marker=mine.x-(mine.runner===me?1.48:0)
      for(const side of [-1,1])k.box(marker+side*.26,mine.y+3.65+.1*sin(t*5),-d+.45,.8,.24,.2,fur[me],0,0,.56*side)
    }else{
      roller(k,s,t);runner(k,s,t);motion(k,s,t)
    }
    track(k,s,p,t);countryside(k,s,p,t)
    k.finish()
    const h=surface(s,d),lift=max(0,s.y-h)
    const camY=(surface(s,d-3)+2*h+surface(s,d+3))*.25
    const yaw=clamp((center(s,d+11)-s.x)*.023,-.16,.16)
    const base=camY+lift*.67
    const pull=8.6+clamp(s.v*.036,0,.85)+lift*.21
    camera.position.set(s.x-.79-yaw*pull,base+3.99+lift*.51,-d+pull)
    camera.rotation.order='YXZ'
    camera.rotation.y=-yaw
    camera.rotation.x=-.204-.037*lift+.013*clamp(surface(s,d+10)-h,-2.7,2.7)
    camera.rotation.z=-s.lean*.036
    if(mine){
      const depth=8.7+width(s,d)*1.13
      camera.position.set(s.x,camY+depth*.57,-d+depth)
      camera.rotation.set(-.334,0,0,'YXZ')
    }
    renderer.render(scene,camera)
    if(mine&&!v.cover){
      const point=new T.Vector3(mine.x-(mine.runner===me?1.48:0),mine.y+4.45,-d+.45).project(camera)
      const x=(point.x+1)*640,y=(1-point.y)*360
      c.fillStyle='#1c2146ed';c.beginPath();c.roundRect(x-34,y-13,68,26,13);c.fill()
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=colors[me];c.font='800 16px Outfit, sans-serif';c.fillText('YOU',x,y)
    }
    hud(c,s,v)
  }
  return {scene,draw}
}
