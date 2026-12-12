import * as T from 'three'
import {workshop,scintillation,canvasMap,seedRandom,pi,tau} from './operaKit.js'

const {sin,cos,abs,pow}=Math
const sides=[-1,1]

function playbill(c,w,h) {
  c.fillStyle='#15243b'
  c.fillRect(0,0,w,h)
  c.strokeStyle='#d19555'
  for(const n of [12,19,29]) c.strokeRect(n,n,w-2*n,h-2*n)
  c.textAlign='center'
  c.fillStyle='#eabc80'
  c.font='bold 24px Georgia'
  c.fillText('O R P H E U M',w/2,72)
  c.beginPath()
  c.arc(180,235,117,0,tau)
  c.fillStyle='#ffd9a2'
  c.fill()
  c.save()
  c.clip()
  for(let i=0;i<14;i++) {
    c.fillStyle=i%2?'#6e3447':'#46283b'
    c.fillRect(25+i*23,225+sin(i*2)*38,24,160)
  }
  c.restore()
  c.fillStyle='#bf293d'
  c.beginPath()
  c.moveTo(50,400)
  c.bezierCurveTo(200,360,160,210,226,152)
  c.bezierCurveTo(176,304,290,302,304,400)
  c.fill()
  c.fillStyle='#fcd99b'
  c.font='44px Georgia'
  c.fillText('NOCTURNE',w/2,457)
  c.font='17px Georgia'
  c.fillText('T H E   M I D N I G H T   R E V U E',w/2,499)
}

export function build(scene) {
  const dark=0x211523, walnut=0x602b20
  const {mat,metal,cloth,ink,brass,timber,frame,box,panel,ball,cyl,rod,ring,pipe,grid,shadow,pool,glow,floor,trim,finish}=
    workshop(scene)
  const gold=brass(0xffc670), bronze=brass(0xb3713c)
  const rand=seedRandom(715)
  const red=[cloth,0xbc1832], claret=[cloth,0x711027], black=0x181622, ebony=0x211825
  const lamp=ink(0xffedb2), amber=ink(0xff9a41), mahogany=timber(walnut)
  const poster=[mat({map:canvasMap(360,550,playbill),unlit:true}),0xffe1c2]
  const marquee=[mat({unlit:true,map:canvasMap(1024,160,(c,w,h)=>{
    c.fillStyle='#26152a'
    c.fillRect(0,0,w,h)
    c.font='100px Georgia'
    c.textAlign='center'
    c.fillStyle='#ffdb91'
    c.fillText('O R P H E U M',w/2,116)
  })}),0xffffff]
  scene.background=new T.Color(0x151229)
  scene.fog=new T.FogExp2(0x382134,.018)
  scene.add(new T.HemisphereLight(0xffdbcf,0xa28abb,1.48))
  const key=new T.DirectionalLight(0xffe2bc,1.45)
  key.position.set(-3,7,4)
  scene.add(key)
  for(const s of sides) {
    const l=new T.PointLight(s>0?0xffb96d:0xff7973,40,12,1.85)
    l.position.set(s*3.3,3.45,-4.25)
    scene.add(l)
  }
  // Stage boards and a woven aisle carpet.
  floor(0xa5603a)
  const carpet=[mat({map:canvasMap(256,256,(c,w,h)=>{
    c.fillStyle='#76162e'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#b44438'
    c.lineWidth=3
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      c.beginPath()
      c.moveTo(i*64,j*64-31)
      c.lineTo(i*64+32,j*64)
      c.lineTo(i*64,j*64+31)
      c.lineTo(i*64-32,j*64)
      c.closePath()
      c.stroke()
      c.fillStyle='#c3774d'
      c.fillRect(i*64-3,j*64-3,6,6)
    }
  },17,1.7)}),0xffffff]
  panel(carpet,0,.004,3.62,36,3.6,[-pi/2,0,0])
  for(const d of [1.56,1.64,1.76]) for(const s of sides)
    box(d===1.64?bronze:gold,0,.006,3.62+s*d,36,.005,d===1.64?.095:.018)
  for(const s of sides) for(let j=0;j<3;j++)
    box(j===1?gold:ebony,s*(5.56+j*.075),.004,0,.044,.006,16)
  // The curtain has a pinched waist, varying folds, two selvedges and a cord.
  function drape(x,z,s,width,low,high,m,folds,pull) {
    const path=(u,v)=>{
      const waist=pow(abs(v-.36)/.64,.78)
      const pleat=tau*(folds*u+.12*sin(v*4+3*u))
      return [x+s*(width*u+pull*(1-waist)*(1-u)),low+(high-low)*v+.048*sin(pleat)*(1-v),
        z+.115*cos(pleat)+.03*sin(2*pleat)+.11*sin(u*pi)]
    }
    grid(m,folds*7,14,path,(u,v)=>{
      const a=.74+.32*cos(tau*(folds*u+.12*sin(v*4+3*u)))+.16*sin(v*pi)
      return [a,a,a]
    })
    for(const u of [.012,.975]) pipe(gold,Array.from({length:10},(_,i)=>path(u,i/9)),.022,12)
    if(pull) {
      const a=x+s*(pull+.02),y=low+(high-low)*.36
      for(const dy of [0,.078]) pipe(gold,[[a,y+dy+.17,z],[a+s*.3,y+dy,z+.29],[a+s*(width-pull)*.77,y+dy-.055,z+.27],[a+s*(width-pull),y+dy+.08,z]],.038,12)
      const b=a-s*.26
      pipe(gold,[[a,y,z+.13],[b,y-.35,z+.31],[b,y-.7,z+.31]],.022,9)
      ball(gold,b,y-.71,z+.31,.078)
      cyl(gold,b,y-.88,z+.31,.085,.27,12,.046)
    }
  }
  function swag(x,y,z,w,depth) {
    const pt=(u,v)=>[x+w*(u-.5),y-depth*(1-v)*pow(sin(pi*u),.78)-v*.08,
      z+.15*sin(pi*u)+.085*cos(v*6*pi+.9*sin(pi*u))+.013*cos(u*tau*15)]
    grid(red,34,12,pt,(u,v)=>{
      const a=.77+.25*cos(v*6*pi+.9*sin(pi*u))
      return [a,a,a]
    })
    for(const v of [.01,.09])pipe(gold,Array.from({length:23},(_,i)=>pt(i/22,v)),.026,22)
  }
  function sunburst(x,y,z,size) {
    for(let i=-5;i<=5;i++){
      const a=i*.255, l=size*(1-abs(i)*.076)
      box(i%2===0?gold:bronze,x+sin(a)*l*.55,y+cos(a)*l*.55,z,size*.085,l,size*.095,[0,0,-a])
    }
    ball(gold,x,y,z+.045,size*.23,size*.23,size*.12,12)
    ball(bronze,x,y,z+.103,size*.12,size*.12,size*.07,10)
  }
  function wallLamp(x,y,z) {
    box(bronze,x,y,z,.28,1.12,.12)
    for(const d of [-1,0,1]){
      const h=d?.55:.83
      cyl(lamp,x+d*.126,y,z+.116,.059,h,8)
      for(const s of sides) cyl(gold,x+d*.126,y+s*h/2,z+.116,.079,.082,8)
    }
    glow(x,y,z+.19,1.64,2.38,0x9b5220)
  }
  function pillar(x,z,w,h) {
    box(ebony,x,h/2,z,w,h,.49)
    for(let i=-2;i<=2;i++){
      const len=h-.96-.24*abs(i)
      box(i%2?bronze:gold,x+i*w*.167,h/2,z+.26,w*.095,len,.088)
    }
    for(const d of [0,.18,.31]) for(const y of [d+.09,h-d-.09])
      box(d===.18?gold:bronze,x,y,z,w+.14-d*.24,.145,.6-.18*d)
  }
  // The stage reaches back behind the building line to a moon and cut-out flats.
  box(black,0,4.2,-11.7,12.3,9,.24)
  box(black,0,8.4,-9,12.3,.21,6.2)
  for(const s of sides) box(claret,s*5.89,4,-9,.22,8,6.2)
  const backdrop=[mat({unlit:true,map:canvasMap(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,v] of [[0,'#161233'],[.45,'#364480'],[.76,'#ac5668'],[1,'#ffac69']]) g.addColorStop(t,v)
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    for(let i=0;i<325;i++){
      c.fillStyle=rand()<.6?'#fff4ce88':'#ffeac3'
      c.fillRect(w*rand(),h*rand(),1.35,1.4)
    }
  })}),0xffffff]
  panel(backdrop,0,4.28,-11.52,12,8.5)
  glow(.85,4.18,-11.44,5.3,5.3,0xe48a4b)
  cyl(ink(0xffe6b6),.85,4.18,-11.28,1.12,.095,64,1.12,[pi/2,0,0])
  for(let j=0;j<3;j++){
    let x=-5.9
    while(x<5.9){
      const w=.37+rand()*.72, y=.9+rand()*1.6+.45*j+.27*abs(x)-.88*j
      const z=-10.96+j*.55
      box(ink([0x59405c,0x332440,0x1b1831][j]),x+w/2,y/2,z,w-.02,y,.24)
      if(rand()<.35) {
        box(ink(0x21192e),x+w*.5,y+.11,z,w*.5,.22,.16)
        rod(bronze,[x+w*.5,y,z],[x+w*.5,y+.64,z],.024,6,.009)
      }
      for(let u=x+.13;u<x+w-.08;u+=.19)
        for(let v=.78;v<y-.15;v+=.3) if(rand()<.44) panel(ink(rand()<.5?0xffbf78:0xb56e57),u,v,z+.123,.074,.135)
      x+=w
    }
  }
  for(let i=0;i<3;i++) {
    const y=.095+i*.19,z=-5.99-i*.245
    box(i===2?mahogany:dark,0,y,(z-11.58)/2,10.52-.23*i,.19,z+11.58)
    box(gold,0,y+.047,z+.01,10.52-.23*i,.025,.055)
    box(bronze,0,y-.049,z+.01,10.52-.23*i,.02,.055)
  }
  shadow(0,-6.05,12.5,2.3)
  for(let i=-15;i<=15;i++) {
    const x=.297*i
    ball(bronze,x,.62,-6.63,.112,.112,.106,8)
    ball(lamp,x,.686,-6.568,.072,.061,.069,8)
    glow(x,.68,-6.48,.61,.47,0xbd612d)
    if(i%3===0)pool(x,-5.98,1.47,1.98,0x88411e)
  }
  // Antique chrome microphone with a suspended capsule and horizontal grille.
  const chrome=brass(0xcbd4d6)
  cyl(black,0,.6,-7.24,.35,.08,28,.28)
  cyl(chrome,0,.66,-7.24,.16,.08,20,.075)
  cyl(chrome,0,1.375,-7.24,.033,1.44,12)
  for(const y of [1.03,1.67,2.04]) cyl(gold,0,y,-7.24,.061,.085,12)
  pipe(chrome,[[-.18,2.27,-7.24],[-.16,2.07,-7.24],[0,2.015,-7.24],[.16,2.07,-7.24],[.18,2.27,-7.24]],.024)
  ball(chrome,0,2.29,-7.24,.146,.216,.121,20)
  for(let j=-3;j<=3;j++)box(black,0,2.3+.034*j,-7.125-.005*j*j,.221-abs(j)*.015,.018,.02)
  box(chrome,0,2.3,-7.096,.029,.264,.018)
  pipe(black,[[0,2.13,-7.31],[.088,1.5,-7.32],[.085,.65,-7.3],[.83,.59,-7.17],[1.87,.59,-7.78],[3.67,.59,-7.6]],.014,24)
  pool(0,-7.58,5.3,3.9,0xe2944e,.582)
  shadow(0,-7.25,1.6,.93,.586)
  for(const s of sides) {
    drape(s*2.45,-7.85,s,2.37,.55,6.6,claret,9,1.1)
    drape(s*1.66,-7.15,s,2.56,.56,6.56,red,10,1.2)
    drape(s*3.54,-6.87,s,1.12,.54,6.58,red,5,.22)
    pillar(4.83*s,-6.33,.58,6.44)
    pillar(5.4*s,-6.62,.45,6.9)
    wallLamp(5.4*s,2.67,-6.2)
    for(let i=0;i<24;i++){
      const y=.73+i*.223
      ball(lamp,s*4.453,y,-6.19,.043,.043,.043,6)
      if(i%2===0)glow(s*4.45,y,-6.105,.37,.49,0x97451c)
    }
    glow(s*3.86,1.38,-6.49,2.28,4.7,0x922416)
  }
  for(const i of [-1,0,1])swag(i*2.98,6.59,-6.6,3.25,i?1.48:1.11)
  for(const i of [-1,1])sunburst(i*1.52,5.91,-6.18,.64)
  box(dark,0,7.62,-6.55,11.92,2.7,.58)
  for(let i=0;i<5;i++)box(i%2?bronze:gold,0,6.28+i*.108,-6.16,10.46+i*.22,.069,.42-i*.06)
  for(let i=-13;i<=13;i++) {
    if(abs(i)>4) sunburst(i*.398,6.83,-6.15,.32)
  }
  sunburst(0,7.33,-6.06,1.07)
  trim(gold,0,6.79,-5.97,3.64,.63,.046,.087)
  panel(marquee,0,6.79,-5.96,3.56,.55)

  // Raked stalls and overhanging dress circle. The centre aisle splits row A into two banks of eight.
  box(black,0,4.5,12.15,12.1,9,.25)
  for(const s of sides)box(black,s*5.94,4.4,10,.2,8.8,4.45)
  box(black,0,8.71,10,12.1,.21,4.55)
  function chair(x,y,z) {
    box(mahogany,x,y+.35,z+.02,.49,.12,.49)
    box(black,x,y+.165,z,.24,.33,.24)
    box(claret,x,y+.73,z+.21,.51,.76,.13,[.13,0,0])
    ball(red,x,y+1.052,z+.237,.254,.154,.074,8)
    ball(red,x,y+.457,z-.048,.239,.11,.249,8)
    for(const d of sides) {
      box(mahogany,x+d*.26,y+.43,z-.07,.057,.4,.16)
      box(bronze,x+d*.26,y+.639,z,.067,.067,.476)
    }
  }
  for(const level of [0,1])for(let j=0;j<(level?4:6);j++){
    const z=6.37+j*.93+level*.91,y=.298*j+level*3.39
    box(claret,0,y-.152,z,11.95,.307,1.02)
    for(const s of sides){
      for(let i=0;i<8;i++) chair(s*(.845+i*.609),y,z)
      box(amber,s*.468,y-.047,z-.509,.16,.033,.012)
    }
    box(gold,0,y-.012,z-.51,.92,.015,.052)
  }
  for(const s of sides)shadow(2.95*s,6.43,6.9,2.28)
  function balcony(w,y,z) {
    box(claret,0,y,z,w,.96,.47)
    for(const [d,m,h] of [[-.62,bronze,.12],[-.5,gold,.069],[-.37,bronze,.048],[.35,gold,.038],[.46,mahogany,.082],[.53,gold,.068]]) {
      box(m,0,y+d,z+.06,w+.022,h,.56)
    }
    const count=Math.round(w/1.18)
    for(let j=0;j<count;j++) {
      const x=(j+.5-count/2)*w/count
      trim(bronze,x,y,z+.255,w/count-.109,.62,.025,.04)
      sunburst(x,y-.202,z+.298,.46)
      ball(lamp,x,y-.564,z+.32,.046,.046,.046,6)
      glow(x,y-.57,z+.372,.77,.58,0x974018)
    }
  }
  frame(0,0,0,[0,pi,0],()=>{
    balcony(11.93,3.26,-6.46)
    for(let j=-2;j<=2;j++){
      drape(j*2.3-1.15,-11.78,1,2.37,.29,8.67,claret,6,0)
      wallLamp(j*2.3,5.61,-11.43)
    }
    for(const s of sides) pillar(s*5.58,-6.68,.55,7.54)
  })
  // Dividing arches leave a full-height passage between house and wings.
  for(const s of sides) {
    box(dark,s*6,7.86,0,.65,2.32,16)
    for(const d of sides) {
      box(mahogany,s*6,3.62,d*6.54,.51,7.24,3.05)
      box(black,s*6,3.53,d*5.26,.62,7.08,.61)
      for(const t of [-1,0,1])box(t?gold:bronze,s*6+t*.18,3.48,d*4.927,.087,6.44,.067)
      for(const y of [.2,.49,5.54,5.71,6.61])box(gold,s*6,y,d*5.26,.69,.089,.74)
      for(const sign of sides) frame(s*6,0,d*6.55,[0,sign*pi/2,0],()=>{
        box(claret,0,3.31,.268,1.81,6.48,.05)
        trim(bronze,0,3.34,.31,1.68,6,.071,.079)
        wallLamp(0,2.66,.36)
      })
    }
    for(let j=0;j<3;j++){
      const curve=[]
      for(let i=0;i<=24;i++)curve.push([6*s+(j-1)*.212,5.34+1.45*sin(pi*i/24),4.98*cos(pi*i/24)])
      pipe(j===1?bronze:gold,curve,.07,26)
    }
    shadow(6*s,-5.63,1.6,3.9)
    shadow(6*s,5.63,1.6,3.9)
  }
  function trunk(x,y,z,w,h) {
    box(timber(0x74352c),x,y+h/2,z,w,h,.76)
    for(const d of sides) {
      box(bronze,x+d*(w/2-.075),y+h/2,z,.09,h+.033,.79)
      box(black,x,y+h/2+d*(h/2-.068),z,w+.037,.088,.8)
      box(gold,x+d*w*.316,y+h*.69,z+.4,.12,.17,.035)
    }
    box(black,x,y+h*.7,z+.39,w,.026,.034)
    box(bronze,x,y+h*.42,z+.419,.26,.058,.057)
    if(!y)shadow(x,z,w*1.9,1.9)
  }
  function dressingTable(x,z) {
    box(mahogany,x,.433,z,3.84,.866,.93)
    box(bronze,x,.92,z,4.06,.096,.97)
    for(let k=-2;k<=2;k++) {
      trim(bronze,x+k*.73,.426,z+.468,.667,.686,.025)
      ball(gold,x+k*.73,.55,z+.527,.046,.046,.055,8)
    }
    const mirror=[mat({envMap:metal.envMap,reflectivity:.77,shininess:65}),0xbeb7c7]
    for(const sign of sides) {
      const u=x+.942*sign
      box(black,u,2.08,z-.28,1.67,2.26,.19)
      box(mirror,u,2.079,z-.179,1.336,1.931,.046)
      trim(gold,u,2.078,z-.14,1.37,1.96,.038)
      for(const side of sides) for(let i=0;i<7;i++){
        const v=1.174+i*.302
        ball(lamp,u+side*.754,v,z-.134,.068,.068,.07,8)
        glow(u+side*.754,v,z-.04,.48,.48,0xc97335)
      }
      for(let i=0;i<6;i++){
        const v=u+(rand()-.5)*1.14,h=.1+.22*rand()
        cyl(i%2?0x90404a:0x846780,v,.973+h/2,z+.056,.08,h,10,.055)
        cyl(gold,v,.996+h,z+.056,.052,.058,8)
      }
      for(let i=0;i<3;i++)box(timber(i%2?0xa06747:0xcc4032),u+.42,1+i*.064,z+.258,.45,.069,.264,[0,i*.08,0])
    }
    shadow(x,z,6.3,2.3)
    glow(x,1.92,z+.08,5.86,4.3,0x763921)
    pool(x,z+.55,5.87,3.65,0xa05827)
  }
  function piano(x,z) {
    box(black,x,.778,z,3.7,.21,1.28)
    box(ebony,x,.984,z-.18,3.71,.43,.91)
    box(bronze,x,1.214,z-.18,3.71,.037,.91)
    box(black,x,1.637,z-.432,3.73,.12,1.36,[-.664,0,0])
    rod(bronze,[x+1.26,1.23,z+.12],[x+1.33,1.94,z-.05],.033)
    for(const d of sides){
      cyl(black,x+d*1.62,.35,z+.35,.077,.7,12,.126)
      cyl(gold,x+d*1.62,.075,z+.35,.116,.094,12)
      box(ebony,x+d*1.722,.992,z+.36,.24,.231,.555)
    }
    for(let i=0;i<52;i++){
      const u=x+(i-25.5)*.061
      box(0xffeac6,u,.941,z+.446,.058,.085,.37)
      if(![2,6].includes(i%7))box(black,u+.03,1.011,z+.361,.034,.073,.2)
    }
    shadow(x,z,5.36,2.2)
    pool(x,z+.77,4.31,3.13,0x7a4028)
  }
  for(const s of sides) {
    const x=12*s
    box(dark,x,4.3,-8.11,12,8.9,.28)
    box(dark,x,4.3,8.11,12,8.9,.28)
    box(dark,18.1*s,4.3,0,.23,8.9,16.2)
    for(const d of sides) {
      frame(x,0,0,[0,d<0?0:pi,0],()=>{
        for(const i of [-1,0,1]){
          drape(3.73*i-1.88,-7.79,1,3.76,.14,6.78,d>0?claret:(s>0?[cloth,0x1d4e51]:red),8,0)
          swag(3.73*i,5.92,-7.4,3.85,1.05)
          if(d>0) {
            box(black,i*3.73,2.11,-7.46,1.83,2.84,.16)
            panel(poster,i*3.73,2.11,-7.358,1.67,2.62)
            trim(gold,i*3.73,2.11,-7.308,1.83,2.84)
          }
        }
        for(const i of [-1.5,-.5,.5,1.5]) {
          pillar(i*3.73,-7.43,.412,6.69)
          wallLamp(i*3.73,2.52,-7.04)
          pool(i*3.73,-7.2,2.94,5.36,0xad481c)
        }
        box(mahogany,0,6.78,-7.43,11.97,.428,.65)
        for(const y of [6.57,6.9,7.05])box(gold,0,y,-7.12,11.97,.045,.19)
        if(d>0) {
          balcony(11.4,4.26,-6.56)
          for(const i of [-1,0,1])for(const p of [-1,0,1])
            chair(i*3.73+p*.67,4.39,-7.1)
          trunk(-3.04,0,-6.89,1.66,.67)
          trunk(-3.15,.67,-6.88,1.27,.52)
        }
      })
    }
    frame(18*s,0,0,[0,-s*pi/2,0],()=>{
      for(const d of sides){
        box(mahogany,d*1.02,1.87,.17,1.99,3.74,.22)
        trim(gold,d*1.02,1.88,.301,1.83,3.52,.045)
        for(const y of [1.02,2.75])trim(bronze,d*1.02,y,.32,1.54,1.44,.062)
        cyl(gold,d*.18,1.57,.44,.038,.64,10)
        drape(d*3.29,.38,d,3.69,.05,6.71,red,10,.22)
        wallLamp(d*3.49,2.54,.69)
        pillar(d*2.36,.24,.49,5.84)
        trunk(d*4.79,0,1.04,1.95,.74)
        trunk(d*4.55,.74,1,1.42,.6)
      }
      sunburst(0,3.97,.5,1.35)
      box(bronze,0,5.92,.3,16,.23,.37)
      pool(0,1.32,7,5.24,0x6f3520)
    })
    if(s===1)dressingTable(12,-6.96)
    else piano(-12,-6.78)
    for(const i of [8,15.78]) {
      trunk(i*s,0,-6.84,1.73,.67)
      trunk(i*s-.12,.67,-6.84,1.35,.56)
      if(i===8)trunk(i*s+.13,1.23,-6.84,1.14,.45)
    }
  }
  // Coffers, cut-glass pendants and the light bridge.
  box(ebony,0,8.78,0,36.5,.29,16.4)
  for(const x of [-12,0,12]){
    for(let j=0;j<3;j++){
      const w=10.9-j*.55,d=14.3-j*.55
      for(const s of sides){
        box(j%2?gold:mahogany,x+s*w/2,8.48,0,.196,.266,d)
        box(j%2?gold:mahogany,x,8.48,s*d/2,w,.266,.196)
      }
    }
    if(x!==0){
      cyl(bronze,x,7.65,0,.049,1.95)
      for(let j=0;j<3;j++) {
        const r=1.3-.36*j,y=6.91-.31*j
        ring(gold,x,y,0,r,.059,40,[pi/2,0,0])
        for(let i=0;i<18;i++){
          const a=i*tau/18,u=x+r*cos(a),z=r*sin(a)
          cyl(i%3?lamp:amber,u,y-.146,z,.066,.286,5,.041)
          if(!j&&i%3===0)rod(bronze,[u,y,z],[x,8.07,0],.019,6)
        }
      }
      glow(x,6.55,.3,5.72,3.87,0x88421c)
      pool(x,0,10,9,0x7c4229)
    }
  }
  rod(black,[-5.9,6.7,-2.22],[5.9,6.7,-2.22],.096)
  const beam=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 vColor, vNormal, vView;
      varying float intensity;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position,1.);
        vView = -mv.xyz;
        vNormal = normalMatrix * normal;
        vColor = color;
        intensity = 1. - uv.y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader:`
      varying vec3 vColor, vNormal, vView;
      varying float intensity;
      void main() {
        float edge = abs(dot(normalize(vNormal), normalize(vView)));
        gl_FragColor = vec4(vColor, .28 * edge * edge * intensity);
        #include <colorspace_fragment>
      }`
  })
  for(const s of sides) {
    for(let i=0;i<3;i++){
      const x=s*(2.73+i*.84)
      rod(black,[x,6.64,-2.22],[x-.29*s,6.02,-2.64],.221,12,.264)
      rod(lamp,[x-.29*s,6.02,-2.64],[x-.31*s,5.985,-2.661],.216,12)
      glow(x-.29*s,6.005,-2.58,1.34,1.34,0xa96231)
      if(i!==1)grid([beam,i?0xffba80:0x8dafff],28,12,(u,v)=>{
        const r=.14+v*1.18
        return [x-.29*s-s*(i?1.24:2.56)*v+r*cos(tau*u),6.02-5.54*v,-2.648-4.779*v+r*sin(tau*u)]
      })
    }
  }
  const dust=[]
  for(let j=0;j<880;j++) {
    const s=j%2?1:-1, i=rand()>.47?2:0, t=rand(), r=.18+t*1.07
    dust.push(s*(2.44+i*.84-(i?1.24:2.56)*t)+r*(rand()-.5),6-5.39*t,-2.64-4.72*t+r*(rand()-.5))
  }
  finish()
  return scintillation(scene,dust,0xffe7ba,true)
}
