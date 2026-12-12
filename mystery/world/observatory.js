import * as T from 'three'
import {workshop,scintillation,canvasMap,seedRandom,pi,tau} from './operaKit.js'

const {sin,cos,pow,abs,sqrt}=Math
const sides=[-1,1]
const blue=0x173551, slategrey=0x293944, dark=0x101c2b, walnut=0x7b4832
const flat=[-pi/2,0,0], front=[pi/2,0,0]

function planisphere(c,w,h,stars) {
  const rand=seedRandom(429)
  c.translate(w/2,h/2)
  c.scale(w/1024,h/1024)
  c.lineCap='round'
  const circle=(r,color,line=1,fill=false)=>{
    c.beginPath()
    c.arc(0,0,r,0,tau)
    if(fill) {
      c.fillStyle=color
      c.fill()
    } else {
      c.lineWidth=line
      c.strokeStyle=color
      c.stroke()
    }
  }
  circle(508,'#172830',1,true)
  circle(502,'#d6a65a',6)
  circle(493,'#91683a',3)
  circle(449,'#d6a65a',3)
  circle(425,'#91683a',2)
  circle(413,'#d6a65a',6)
  circle(405,'#8e7147',2)
  for(let i=0;i<240;i++){
    c.rotate(tau/240)
    c.fillStyle=i%5?'#aa844f':'#ebc881'
    c.fillRect(-1.5,-492,3,i%5?14:34)
  }
  c.textAlign='center'
  c.fillStyle='#edce8d'
  c.font='bold 19px Georgia'
  for(let j=0;j<24;j++){
    c.fillText(stars?(j?j:'24'):(j*15)+'°',0,-429)
    c.rotate(tau/24)
  }
  if(stars){
    for(let i=1;i<=8;i++)circle(48*i,'#58737b',1)
    for(let i=0;i<24;i++){
      c.fillStyle='#657975'
      c.fillRect(0,-404,1.1,404)
      c.rotate(tau/24)
    }
    for(let i=0;i<1200;i++){
      const a=rand()*tau,r=400*sqrt(rand())
      c.fillStyle=rand()<.6?'#c6e3e0':'#ffdf90'
      c.beginPath()
      c.arc(cos(a)*r,sin(a)*r,.45+3*pow(rand(),5),0,tau)
      c.fill()
    }
    for(let i=0;i<16;i++){
      c.save()
      c.rotate(tau*i/16)
      c.translate(0,-(170+rand()*145))
      let x=-38,y=rand()*49-27
      c.strokeStyle='#afdce5'
      c.lineWidth=1.8
      for(let j=0;j<5;j++) {
        const v=rand()*93-49
        c.beginPath()
        c.moveTo(x,y)
        c.lineTo(x+21,v)
        c.stroke()
        c.fillStyle='#fff5c4'
        c.fillRect(x-3,y-3,6,6)
        x+=21
        y=v
      }
      c.restore()
    }
    c.save()
    c.translate(0,61)
    circle(324,'#daa363',3)
    c.restore()
  } else {
    for(let i=0;i<16;i++){
      const length=i%4===0?345:i%2===0?269:166
      for(const d of sides) {
        c.beginPath()
        c.moveTo(0,-length)
        c.lineTo(d*(i%2?19:38),-85)
        c.lineTo(0,0)
        c.closePath()
        c.fillStyle=d===1?'#f9d18e':'#976739'
        c.fill()
      }
      c.rotate(tau/16)
    }
    circle(104,'#ae8049',4)
    circle(70,'#c9945f',2)
    c.font='bold 41px Georgia'
    c.fillStyle='#f5c88b'
    for(const name of ['N','E','S','W']) {
      c.fillText(name,0,-356)
      c.rotate(pi/2)
    }
  }
  circle(22,'#e0a85f',3)
  circle(11,'#e8be81',1,true)
}

// The sky is a hemisphere with a luminous curtain and separate, faceted mountain ranges.
function night(scene,k) {
  const {grid,mat,ball,ink,panel}=k, rand=seedRandom(71345)
  const sky=mat({unlit:true,side:T.DoubleSide,fog:false,map:canvasMap(2048,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [q,color] of [[0,'#070b23'],[.43,'#0e204d'],[.65,'#164370'],[.77,'#4c75a2'],[.84,'#e9ab89'],[1,'#67425e']]) g.addColorStop(q,color)
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    c.globalCompositeOperation='lighter'
    for(let x=0;x<w;x++){
      const a=x*tau/w
      const y=304+38*cos(6*a)+14*cos(12*a+1)+7*sin(25*a)
      const len=112+42*sin(12*a)+rand()*23
      const aurora=c.createLinearGradient(0,y-len,0,y+21)
      aurora.addColorStop(0,'#46109900')
      aurora.addColorStop(.32,'#29208425')
      aurora.addColorStop(.8,'#12f9bb68')
      aurora.addColorStop(1,'#00947f00')
      c.globalAlpha=.5+.34*sin(5*a)+rand()*.15
      c.fillStyle=aurora
      c.fillRect(x,y-len,1,len+22)
    }
    c.globalAlpha=1
    for(let i=0;i<2900;i++){
      const x=w*rand(),y=rand()*397,r=.19+pow(rand(),8)*.43
      c.fillStyle=rand()<.12?'#ffddbb':'#c5eeff'
      c.beginPath()
      c.arc(x,y,r,0,tau)
      c.fill()
      if(i%67===0) {
        c.fillStyle='#cff1ff88'
        c.fillRect(x-.33,y-4,.66,8)
        c.fillRect(x-3,y-.34,6,.68)
      }
    }
  })})
  grid([sky,0xffffff],80,28,(u,v)=>{
    const a=u*tau,b=(v-.2)*1.964
    return [140*cos(a)*cos(b),140*sin(b),140*sin(a)*cos(b)]
  })
  const moon=mat({unlit:true,fog:false,map:canvasMap(384,192,(c,w,h)=>{
    c.fillStyle='#fffcf7'
    c.fillRect(0,0,w,h)
    for(let i=0;i<157;i++){
      c.fillStyle=i%2?'#82785b12':'#70585810'
      c.beginPath()
      c.arc(rand()*w,rand()*h,1+rand()**3*22,0,tau)
      c.fill()
    }
  })})
  ball([moon,0xffefde],-19,24,-97,5.34,5.34,5.34,32)
  const skyGlow=mat({unlit:true,fog:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    map:canvasMap(128,128,c=>{
      const g=c.createRadialGradient(64,64,1,64,64,64)
      g.addColorStop(0,'#fbfafce0')
      g.addColorStop(.31,'#bedaf14a')
      g.addColorStop(1,'#acd1ff00')
      c.fillStyle=g
      c.fillRect(0,0,128,128)
    })})
  panel([skyGlow,0xffffff],-20.49,25.93,-105,37,37)
  const ridge=mat({unlit:true,side:T.DoubleSide,fog:false})
  for(let j=0;j<3;j++) {
    const radius=72-j*18, samples=228
    const profile=[]
    for(let i=0;i<samples;i++) {
      const a=i/samples*tau
      profile.push((.065-j*.037+.041*sin(11*a+j)+.034*cos(7*a+j)+.033*sin(21*a)+rand()*.027)*radius)
    }
    const point=(u,v)=>{
      const i=Math.round(u*samples)%samples,a=u*tau+.012*sin(27*u)*(1-v)
      const r=radius-5*(1-v)
      return [r*cos(a),profile[i]-32*(1-v),r*sin(a)]
    }
    grid([ridge,[0x386086,0x1e4167,0x112442][j]],samples,1,point)
    if(j===0)grid([ridge,0x83aac2],samples,1,(u,v)=>{
      const a=point(u,1)
      const d=1-v
      return [a[0]*.994,a[1]-d*(.72+rand()*2.6),a[2]*.994]
    },(u,v)=>v?[1,1,1]:[.19,.31,.46])
    if(j===2)for(let i=0;i<97;i++) {
      const u=rand(),a=point(u,1)
      panel(ink(i%3?0xffbf65:0xfff0cc),a[0]*.96,a[1]-rand()*.62,a[2]*.96,.09,.091,[0,-tau*u-pi/2,0])
    }
  }
  const stars=[]
  for(let i=0;i<7200;i++){
    const a=rand()*tau,b=rand()*1.5
    stars.push(116*cos(a)*cos(b),116*sin(b),116*sin(a)*cos(b))
  }
  return scintillation(scene,stars,0xd4ecff)
}

export function build(scene) {
  const k=workshop(scene)
  const {mat,ink,brass,timber,box,grid,frame,rod,panel,ring,pipe,cyl,ball,glow,shadow,pool,trim,floor}=k
  const gold=brass(0xffd48d),bronze=brass(0xbe844e), iron=brass(0x566680)
  const wood=timber(walnut), rosewood=timber(0x542c23), lamp=ink(0xffe4a3)
  const rand=seedRandom(8336)
  scene.background=new T.Color(0x091833)
  scene.fog=new T.FogExp2(0x172f4b,.016)
  scene.add(new T.HemisphereLight(0xc3deff,0xb6978c,1.58))
  const key=new T.DirectionalLight(0x8ecaff,2.19)
  key.position.set(-2,5,-3)
  scene.add(key)
  for(const s of sides) {
    const light=new T.PointLight(s===1?0xffc476:0xffac63,s===1?47:38,12,1.95)
    light.position.set(s*2.7,3.88,-4.65)
    scene.add(light)
  }
  const twinkle=night(scene,k)
  floor(0x94624a)
  const medallion=[mat({map:canvasMap(1024,1024,(...a)=>planisphere(...a,false)),alphaTest:.48}),0xffffff]
  const chart=[mat({map:canvasMap(1024,1024,(...a)=>planisphere(...a,true)),alphaTest:.48,unlit:true}),0xf4e6ce]
  panel(medallion,0,.005,0,8.86,8.86,flat)
  for(const s of sides) {
    panel(medallion,s*12,.005,0,4.84,4.84,flat)
    for(const [v,w,m] of [[5.18,.26,dark],[5.04,.021,gold],[5.32,.035,bronze]]){
      box(m,0,.005,s*v,36,.006,w)
      box(m,s*(v+.74),.005,0,w,.006,16)
    }
  }
  // Main refractor. Its declination bearing carries the tube, finder and rack as one assembly.
  function refractor() {
    const enamel=brass(0x306286)
    shadow(0,-6.8,4.67,3.17)
    pool(0,-6.21,8.9,3.81,0xad6936)
    frame(.1,0,-6.99,[0,0,0],()=>{
      for(const [y,r,h,m,t] of [[.08,1.16,.16,dark],[.197,1.09,.077,gold],[.31,1.02,.16,iron,.93],
        [.428,.93,.104,bronze],[.54,.86,.126,enamel],[.64,.91,.081,gold],
        [1.48,.782,1.65,enamel,.489],[2.27,.571,.15,gold],[2.42,.57,.172,iron,.48],
        [2.57,.454,.16,bronze],[2.81,.415,.41,enamel],[2.99,.491,.094,gold]])cyl(m,0,y,0,r,h,36,t)
      for(let i=0;i<16;i++){
        const a=tau*i/16
        rod(bronze,[.77*cos(a),.67,.77*sin(a)],[.49*cos(a),2.26,.49*sin(a)],.033,6)
        cyl(bronze,1.04*cos(a),.266,1.04*sin(a),.055,.093,6)
      }
      box(iron,0,2.81,-.01,.74,.72,.86)
      cyl(bronze,0,3.05,0,.744,.986,40,.744,front)
      for(const s of sides) {
        rod(enamel,[s*.5,2.69,.16],[s*1.09,3.17,.16],.135,12)
        rod(gold,[s*.5,2.69,.17],[s*.74,2.92,.16],.15,12)
      }
      const tilt=.545
      frame(0,3.49,-.17,[0,-.155,tilt-pi/2],()=>{
        // Graduated draw tube and flared dew shield.
        for(const [a,b,r,t,m] of [[-4.01,-3.74,.153,.153,dark],[-3.74,-3.32,.105,.105,gold],[-3.32,-2.98,.19,.223,iron],
          [-3,-2.53,.278,.355,bronze],[-2.56,-1.12,.354,.479,enamel],[-1.13,1.46,.478,.533,enamel],
          [1.46,3.24,.534,.57,bronze],[3.22,3.85,.645,.68,enamel],[3.85,4.03,.704,.72,gold]]) {
          cyl(m,0,(a+b)/2,0,r,b-a,40,t)
        }
        for(const [y,r,h,m] of [[-3.95,.178,.084,bronze],[-3.44,.152,.076,bronze],[-3.28,.237,.08,gold],[-3.02,.319,.115,gold],
          [-2.58,.401,.098,gold],[-2.44,.399,.036,bronze],[-1.21,.507,.066,gold],[-1.06,.524,.102,bronze],
          [-.59,.555,.237,gold],[.64,.57,.222,gold],[1.33,.575,.091,bronze],[1.46,.584,.05,gold],
          [2.95,.603,.074,gold],[3.12,.607,.076,gold],[3.29,.684,.104,gold],[3.76,.727,.109,gold],[3.99,.741,.077,bronze]]) {
          cyl(m,0,y,0,r,h,36)
        }
        cyl(dark,0,4.036,0,.665,.019,40)
        cyl(ink(0x62b7c5),0,4.052,0,.555,.022,40)
        for(let i=0;i<12;i++){
          const a=tau*i/12
          for(const y of [-.59,.64,3.76]) {
            const r=y===3.76?.73:.57
            ball(bronze,r*cos(a),y,r*sin(a),.049,.049,.049,6)
          }
        }
        for(const y of [-2.35,-1.39])box(gold,-.487,y,0,.423,.105,.092)
        cyl(iron,-.697,-1.93,0,.108,1.611,16,.15)
        for(const y of [-2.74,-2.38,-1.41,-1.16])cyl(gold,-.697,y,0,.161,.09,16)
        for(const s of sides) {
          rod(gold,[s*.339,-2.43,.263],[s*.505,3.13,.31],.033,8)
          for(const y of [-1.15,1.34])box(bronze,s*.394,y,.3,.15,.096,.158)
        }
        box(iron,.336,-3.04,0,.174,.428,.298)
        cyl(gold,.35,-3.14,.24,.128,.39,16,.128,front)
        ring(bronze,.35,-3.14,.433,.213,.038,24)
      })
      // Divided setting circle, tangent screw, handles and dark central hub.
      for(const [z,r,h,m] of [[.47,.721,.24,iron],[.602,.679,.067,gold],[.659,.614,.053,dark],[.698,.417,.069,bronze],[.785,.29,.19,enamel],[.908,.161,.086,gold]]) {
        cyl(m,0,3.37,z,r,h,40,r,front)
      }
      for(let i=0;i<60;i++){
        const a=i*tau/60
        box(i%5===0?gold:bronze,.548*sin(a),3.37+.548*cos(a),.69,.023,i%5===0?.136:.062,.024,[0,0,-a])
      }
      for(let i=0;i<8;i++){
        const a=tau*i/8
        ball(gold,.337*cos(a),3.37+.337*sin(a),.744,.046,.046,.029,8)
      }
      ring(gold,.77,2.21,.478,.32,.032,32)
      for(let j=0;j<6;j++)rod(bronze,[.77,2.21,.478],[.77+.314*cos(j*pi/3),2.21+.314*sin(j*pi/3),.478],.022,6)
      rod(gold,[.24,2.21,0],[.77,2.21,.478],.076,10)
      rod(bronze,[1.09,2.21,.478],[1.09,2.21,.712],.044,10)
      pipe(dark,[[-3.05,1.638,-.4],[-2.85,.81,-.25],[-1.86,.469,-.12],[-.7,1.17,0]],.026,23)
    })
  }
  refractor()
  function lampAt(x,y,z) {
    box(iron,x,y,z,.22,.98,.15)
    for(const d of sides){
      cyl(gold,x,y+d*.369,z+.186,.191,.101,12)
      cyl(bronze,x,y+d*.434,z+.186,d===1?.14:.05,.111,10,d===1?.05:.14)
    }
    cyl(lamp,x,y,z+.186,.149,.674,12)
    for(const d of sides)box(bronze,x+d*.093,y,z+.301,.021,.695,.019)
    glow(x,y,z+.341,2.47,2.79,0xbb6225)
    glow(x,y,z+.348,.93,1.43,0xf47426)
    pool(x,z+.53,3.72,4.74,0x8c451d)
  }
  function fluted(x,z,h=6.79) {
    box(slategrey,x,h/2,z,.5,h,.58)
    for(let i=-2;i<=2;i++)box(i%2?gold:bronze,x+i*.09,h*.505,z+.31,.037,h*.82,.059)
    for(const [d,w,m] of [[.21,.68,iron],[.45,.64,gold],[.64,.58,bronze]]) {
      for(const y of [d,h-d]) box(m,x,y,z,w,d===.21?.38:.08,w)
    }
  }
  function paneling(length) {
    box(rosewood,0,.53,-7.9,length,1.07,.25)
    const count=Math.floor(length/.91)
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*length/count
      box(wood,x,.53,-7.76,length/count-.05,.83,.082)
      box(blue,x,.53,-7.704,length/count-.173,.659,.039)
    }
    for(const [y,h,m] of [[.126,.16,bronze],[.961,.094,gold],[1.04,.063,rosewood],[1.085,.044,bronze]])box(m,0,y,-7.746,length,h,.459)
  }
  const domeSurface=mat({side:T.DoubleSide})
  // Elliptical equatorial track, cogged race and ribs flanking the shutter.
  const dome=(a,b,r=1)=>[6*r*cos(a)*cos(b),6.8+5.93*sin(b),7.98*r*sin(a)*cos(b)]
  const roofPoint=(a,f)=>{
    const s=1+f*(1/Math.max(abs(cos(a)),abs(sin(a)))-1)
    return dome(a,0,s)
  }
  grid([domeSurface,dark],96,1,(u,v)=>roofPoint(tau*u,v))
  for(let i=0;i<24;i++){
    const a=i*tau/24
    if(i%12>1&&i%12<10)grid([domeSurface,i%2?0x19304f:0x1c3c5d],5,14,(u,v)=>dome(a+u*tau/24,v*1.439))
    pipe(i%3===0?gold:iron,Array.from({length:17},(_,j)=>dome(a,j*1.441/16,.995)),i%3===0?.084:.063,18)
  }
  for(const b of [0,.345,.856,1.242,1.439]) {
    pipe(b===0?gold:bronze,Array.from({length:81},(_,i)=>dome(tau*i/80,b,.987)),b===0?.123:.057,80)
  }
  cyl(iron,0,12.655,0,.961,.308,36)
  ring(gold,0,12.483,0,.88,.068,48,flat)
  for(let i=0;i<96;i++){
    const a=i*tau/96
    box(i%4?iron:bronze,5.9*cos(a),6.644,7.82*sin(a),.206,.223,.112,[0,-a,0])
  }
  paneling(12)
  for(const [r,thick,m] of [[5.57,.127,iron],[5.37,.06,gold],[5.12,.052,bronze],[4.98,.039,gold]])ring(m,0,1,-7.67,r,thick,72,undefined,pi)
  for(let j=0;j<=96;j++){
    const a=j*pi/96
    box(j%4?bronze:gold,5.242*cos(a),1+5.242*sin(a),-7.67,j%4?.099:.233,j%4?.021:.039,.091,[0,0,a])
  }
  for(const d of sides){
    fluted(d*5.62,-7.42)
    lampAt(d*5.62,2.54,-7.06)
    for(let j=1;j<4;j++){
      const x=d*(j*1.545),h=sqrt(5.37**2-x*x)
      box(iron,x,1+h/2,-7.942,.055,h,.059)
    }
    for(let j=0;j<5;j++){
      const x=d*(j+.5)*1.09,y=1+sqrt(Math.max(0,5.46**2-x*x))
      box(dark,x,(y+6.76)/2,-7.96,.087,6.76-y,.117)
    }
  }
  box(iron,0,6.71,-7.84,12,.19,.33)
  box(bronze,0,6.53,-7.89,12,.049,.15)
  // Steel arches between the dome and the vaulted research galleries.
  for(const s of sides){
    for(const d of sides) {
      box(blue,s*6,3.34,d*6.56,.48,6.74,3.11)
      box(dark,s*6,3.48,d*5.2,.6,6.97,.63)
      for(let i=-2;i<=2;i++)box(i%2?bronze:gold,s*6+i*.104,3.17,d*4.883,.048,5.45,.066)
      for(const y of [.27,.544,4.74,4.95,6.22])box(y===.27?iron:bronze,6*s,y,d*5.207,.69,y===.27?.51:.104,.706)
      for(const side of sides)frame(s*6,0,d*6.48,[0,side*pi/2,0],()=>{
        trim(bronze,0,3.22,.256,1.649,5.7,.053)
        lampAt(0,2.59,.31)
      })
      shadow(6*s,d*5.74,2.32,3.33)
    }
    for(const off of [-.232,0,.232]){
      pipe(off?bronze:iron,Array.from({length:29},(_,i)=>[s*6+off,4.84+1.72*sin(pi*i/28),4.94*cos(pi*i/28)]),off?.074:.133,28)
    }
    for(let j=-5;j<=5;j++) {
      const h=4.84+1.72*sqrt(1-(j*.88/4.94)**2)
      box(j%2===0?bronze:iron,6*s,(h+6.77)/2,j*.88,.326,6.77-h,.066)
    }
    box(dark,s*6,6.761,0,.69,.288,16)
    for(const d of sides)box(gold,s*6+d*.35,6.68,0,.036,.051,15.9)
    const x=s*12
    box(blue,x,6.84,0,12,.229,16.1)
    box(blue,18.04*s,3.37,0,.16,6.74,16)
    for(let i=-2;i<=2;i++) {
      const u=x+i*2.437
      box(dark,u,6.672,0,.183,.391,16)
      box(bronze,u,6.465,0,.077,.063,16)
    }
    for(const z of [-5.9,0,5.9]) {
      box(iron,x,6.64,z,11.86,.463,.214)
      box(bronze,x,6.398,z,11.86,.054,.171)
    }
    for(const d of sides)frame(x,0,0,[0,d<0?0:pi,0],()=>{
      paneling(12)
      if(d===1)box(blue,0,3.77,-7.98,12.02,6.03,.149)
      for(const i of [-1,0,1]){
        const u=i*3.765
        if(d<0){
          for(const q of [0,.115])ring(q?gold:iron,u,3.735,-7.714,1.879-q,q?.032:.095,28,undefined,pi)
          for(const t of [-1,0,1]){
            const h=2.76+sqrt(1.839**2-(.89*t)**2)
            box(iron,u+.89*t,1+h/2,-7.824,.048,h,.047)
          }
          for(const y of [2.29,3.734])box(bronze,u,y,-7.712,3.778,.046,.066)
        }
      }
      box(dark,0,6.176,-7.83,12,1.153,.345)
      for(const y of [5.601,5.749,6.423])box(bronze,0,y,-7.61,12,.054,.184)
      for(let i=-1.5;i<2;i++){
        fluted(i*3.765,-7.44,6.63)
        if(d<0)lampAt(i*3.765,2.52,-7.08)
      }
    })
  }
  frame(0,0,0,[0,pi,0],()=>{
    box(blue,0,3.36,-8,12.04,6.99,.148)
    paneling(12)
    panel(chart,0,3.598,-7.682,5.12,5.12)
    for(const [r,m] of [[2.65,iron],[2.583,gold],[2.519,bronze]])ring(m,0,3.598,-7.64,r,.055,64)
    for(const s of sides){
      fluted(s*5.48,-7.435)
      fluted(s*2.98,-7.435)
      lampAt(s*2.98,2.58,-7)
    }
  })
  const bindings=[0x994f36,0x5c2330,0x20435c,0x286568,0x724d40,0x67405b,0x9a6a32,0x2f5042]
  const bookCover=mat({map:canvasMap(128,256,(c,w,h)=>{
    c.fillStyle='#d0c7b9'
    c.fillRect(0,0,w,h)
    for(const q of [.034,.079,.31,.771,.905,.946]){
      c.fillStyle='#655546'
      c.fillRect(0,q*h,w,6)
      c.fillStyle='#ffe3a5'
      c.fillRect(0,q*h,w,3)
    }
    c.fillStyle='#736555'
    c.fillRect(16,92,96,66)
    c.strokeStyle='#fbe2be'
    c.strokeRect(18,94,92,62)
    for(let i=0;i<5;i++)c.fillRect(27,100+i*11,41+rand()*22,3)
  })})
  function bookcase(x,z,w,rows=6) {
    const h=1.27+rows*.53
    box(dark,x,h/2,z-.095,w,h,.358)
    box(rosewood,x,.53,z+.103,w,1.06,.456)
    for(const s of sides){
      trim(bronze,x+s*w*.241,.58,z+.364,w*.441,.729,.034)
      ball(gold,x+s*.118,.64,z+.399,.042,.042,.042,7)
      box(wood,x+s*(w/2-.069),h/2,z+.095,.14,h,.618)
      box(bronze,x+s*(w/2-.066),h/2,z+.417,.031,h-.26,.05)
    }
    for(let j=0;j<rows;j++){
      const y=1.139+j*.53
      box(wood,x,y,z+.044,w,.079,.662)
      let u=x-w/2+.149
      while(u<x+w/2-.315) {
        const a=.077+rand()*.12,b=.273+rand()*.168
        box([bookCover,bindings[Math.floor(rand()*bindings.length)]],u+a/2,y+.04+b/2,z+.137+rand()*.04,a-.006,b,.303)
        u+=a
        if(rand()<.046)u+=.157
      }
    }
    for(const [y,m] of [[h-.11,wood],[h-.031,gold],[h+.057,rosewood]])box(m,x,y,z,w+.124,.089,.807)
    shadow(x,z+.2,w*1.51,2.14)
  }
  function deskLamp(x,y,z) {
    cyl(rosewood,x,y+.042,z,.24,.084,16,.174)
    cyl(gold,x,y+.086,z,.149,.036,16)
    cyl(bronze,x,y+.38,z,.033,.588,12)
    for(const d of sides) {
      rod(bronze,[x,y+.53,z],[x+d*.269,y+.682,z+.063],.019,6)
      ball(gold,x+d*.269,y+.682,z+.063,.047,.047,.047,8)
    }
    ball(lamp,x,y+.627,z+.137,.24,.106,.139,12)
    ball(brass(0x42a47c),x,y+.72,z+.117,.296,.153,.197,16)
    glow(x,y+.577,z+.221,1.55,1.21,0xdf832f)
    pool(x,z+.135,.92,.96,0xf2af59,y+.013)
    pool(x,z+.39,4.03,3.38,0x73391c)
  }
  function papers(x,y,z) {
    for(let j=0;j<4;j++)box(j%2?0xf4da9d:0xeac7a2,x+.019*j,y+j*.009,z,.59,.009,.433,[0,rand()*.52-.26,0])
    for(let j=0;j<3;j++) {
      const v=x+.56+rand()*.11
      box(timber(bindings[j]),v,y+.049+j*.092,z,.47,.099,.377)
      box(0xffdb9c,v,y+.049+j*.092,z+.014,.428,.066,.375)
    }
    for(let j=0;j<2;j++){
      const v=x-.553-j*.126
      cyl(j?0xf3d997:0xe9cea3,v,y+.059,z,.063,.627,10,.063,front)
      cyl(bronze,v,y+.059,z+.04,.069,.044,10,.069,front)
    }
  }
  function desk(x,z,w=3.16) {
    box(wood,x,.942,z,w,.143,1.093)
    box(gold,x,.921,z+.557,w,.022,.039)
    for(const d of sides){
      const u=x+d*(w/2-.467)
      box(rosewood,u,.433,z,.73,.866,.91)
      for(let j=0;j<3;j++) {
        const y=.193+j*.274
        box(wood,u,y,z+.484,.678,.258,.061)
        trim(bronze,u,y,z+.518,.591,.2,.014,.022)
        box(gold,u,y,z+.566,.191,.044,.058)
      }
    }
    box(rosewood,x,.801,z,w-.12,.164,.961)
    shadow(x,z,w*1.63,2.89)
    papers(x-.13,1.02,z+.081)
    deskLamp(x+w/2-.435,1.016,z-.137)
  }
  // Terrestrial globe with a brass meridian and a turned walnut stand.
  const atlas=mat({map:canvasMap(512,256,(c,w,h)=>{
    c.fillStyle='#286582'
    c.fillRect(0,0,w,h)
    for(const [x,y,a,b] of [[57,74,66,39],[126,136,31,55],[235,128,44,42],[283,65,94,32],[404,180,38,22],[382,94,31,26]]){
      c.fillStyle='#d7b574'
      c.beginPath()
      for(let j=0;j<63;j++){
        const f=j*.1,r=.61+rand()*.55
        c.lineTo(x+a*r*cos(f),y+b*r*sin(f))
      }
      c.fill()
    }
    c.strokeStyle='#f5dcb083'
    for(let i=0;i<24;i++){
      c.beginPath()
      c.moveTo(w*i/24,0)
      c.lineTo(w*i/24,h)
      c.stroke()
      if(i<12){
        c.beginPath()
        c.moveTo(0,h*i/12)
        c.lineTo(w,h*i/12)
        c.stroke()
      }
    }
  }),shininess:27,specular:0x4e4539})
  function globe(x,y,z,r) {
    const v=y+r*1.66
    cyl(rosewood,x,y+.058,z,r*.664,.116,20,r*.58)
    cyl(bronze,x,y+r*.42,z,r*.147,r*.75,12,r*.096)
    ring(gold,x,v,z,r*1.115,.039,36)
    ring(bronze,x,v,z,r*1.17,.035,36,flat)
    ball([atlas,0xffffff],x,v,z,r,r,r,28,[0,.5,-.372])
    rod(gold,[x-.386*r,v-r*1.101,z],[x+.386*r,v+r*1.101,z],.028,8)
    shadow(x,z,r*2.93,r*1.96,y+.016)
  }
  function clock(x,z,y,r) {
    cyl(rosewood,x,y,z,r*1.133,.337,40,r*1.133,front)
    cyl(ink(0xf6dcad),x,y,z+.174,r,.039,40,r,front)
    ring(gold,x,y,z+.209,r,.054,48)
    ring(bronze,x,y,z+.215,r*.702,.017,40)
    for(let i=0;i<60;i++) {
      const a=i*pi/30
      box(dark,x+r*.855*sin(a),y+r*.855*cos(a),z+.217,i%5?.016:.052,i%5?r*.038:r*.141,.033,[0,0,-a])
    }
    for(const [a,b] of [[-.83,.58],[1.308,.82]])rod(dark,[x,y,z+.249],[x+r*b*sin(a),y+r*b*cos(a),z+.249],.034,8,.017)
    ball(bronze,x,y,z+.261,.069)
    glow(x,y,z+.033,4*r,4*r,0x653514)
  }
  const planets=[]
  function orrery(x,z) {
    const center=2.69
    const planetarium=new T.Group()
    planetarium.position.set(18-z,center,x)
    planetarium.rotation.y=-pi/2
    scene.add(planetarium)
    cyl(dark,x,.192,z,.798,.384,32,.73)
    cyl(gold,x,.39,z,.734,.056,32)
    cyl(wood,x,.831,z,.58,.833,24,.238)
    cyl(iron,x,1.476,z,.158,.474,20,.25)
    cyl(bronze,x,1.855,z,.089,.852)
    shadow(x,z,3.27,2.18)
    ball(ink(0xffc066),x,center,z,.467,.467,.467,24)
    glow(x,center,z+.48,3.74,3.74,0xde761a)
    for(let i=0;i<5;i++){
      const r=.801+i*.335,a=.78+i*2.388,b=.13*sin(i*1.476),q=[.117,.136,.193,.105,.285][i]
      frame(x,center,z,[b,0,i*.265],()=>{
        ring(bronze,0,0,0,r,.019,48)
        const orbit=new T.Group()
        orbit.rotation.set(b,0,i*.265,'YXZ')
        const sphere=new T.Mesh(new T.SphereGeometry(q,18,12),new T.MeshPhongMaterial({
          color:[0xe79565,0x69c5cd,0x5388bc,0xcf6844,0xffca83][i],shininess:32
        }))
        if(i===4) {
          const band=new T.Mesh(new T.TorusGeometry(q*1.58,.038,6,28),new T.MeshPhongMaterial({color:0xe6bab0}))
          band.rotation.set(1.29,0,.328)
          sphere.add(band)
        }
        orbit.add(sphere)
        planets.push({sphere,r,a,speed:.24/(1+i*.63)})
        planetarium.add(orbit)
      })
    }
    pool(x,z+.36,6,3.33,0x985122)
  }
  // West archive, map library and plate-reading tables.
  for(const s of sides) {
    frame(s*12,0,0,[0,pi,0],()=>{
      for(const d of sides)bookcase(d*3.76,-7.239,3.11,7)
      if(s===-1) {
        desk(0,-6.908)
        clock(0,-7.67,3.741,1.147)
      } else {
        bookcase(0,-7.239,3.07,7)
        for(const d of sides)lampAt(d*1.878,2.712,-7.023)
      }
      for(const u of [-3.76,3.76]) {
        box(bronze,u,5.208,-6.893,1.76,.096,.234)
        box(lamp,u,5.176,-6.786,1.49,.051,.097)
        glow(u,4.628,-6.659,3.7,3.68,0x885842)
      }
    })
    frame(s*12,0,0,[0,0,0],()=>{
      desk(0,-6.881)
      if(s===-1){
        globe(-3.697,.006,-6.878,.834)
        desk(3.738,-6.937,2.92)
        globe(-1.157,1.016,-6.95,.278)
      } else {
        bookcase(-3.744,-7.241,2.83,2)
        globe(-3.6,2.445,-7.25,.346)
        globe(3.745,.006,-6.885,.866)
      }
      for(const d of sides){
        const x=d*3.33
        cyl(bronze,x,5.976,0,.035,1.313,8)
        ball(lamp,x,5.189,0,.211,.211,.211,16)
        for(let i=0;i<3;i++)ring(gold,x,5.189,0,.446+i*.067,.022,24,[pi/2*i,.733*i,.39*i])
        glow(x,5.189,.131,2.34,2.34,0xaf6330)
        glow(x,5.189,0,1.44,1.44,0xaf6330,[0,pi/2,0])
        pool(x,0,5.58,6.33,0x684328)
      }
    })
    frame(18*s,0,0,[0,-s*pi/2,0],()=>{
      for(const d of sides){
        for(const i of [2.777,6.777])fluted(d*i,.226,6.72)
        lampAt(d*2.777,2.47,.598)
        bookcase(d*4.755,.731,3.128,6)
      }
      if(s>0) {
        panel(chart,0,2.973,.141,5.243,5.243)
        ring(gold,0,2.973,.179,2.604,.059,60)
        orrery(0,.908)
      } else {
        for(const d of sides){
          const x=d*1.081
          box(rosewood,x,1.893,.123,2.149,3.797,.255)
          trim(gold,x,1.894,.285,2.028,3.62,.042)
          for(const y of [.982,2.772]){
            box(wood,x,y,.285,1.749,1.501,.081)
            trim(bronze,x,y,.332,1.698,1.439,.036)
          }
          cyl(bronze,d*.184,1.62,.432,.048,.742,10)
          box(bronze,d*2.203,1.92,.21,.129,3.85,.282)
        }
        box(wood,0,3.879,.192,4.65,.206,.465)
        ring(bronze,0,3.978,.247,2.24,.062,40,undefined,pi)
        clock(0,.191,4.713,.714)
      }
    })
  }
  for(const d of sides) {
    frame(0,0,0,[0,pi,0],()=>{
      bookcase(d*4.226,-7.19,1.684,6)
      if(d>0)deskLamp(d*4.23,4.546,-7.17)
      else globe(d*4.23,4.547,-7.16,.388)
    })
  }
  k.finish()
  function update(time) {
    twinkle(time)
    for(let i=0;i<planets.length;i++){
      const p=planets[i], a=p.a+time*p.speed
      p.sphere.position.set(p.r*cos(a),p.r*sin(a),0)
    }
  }
  update(0)
  return update
}
