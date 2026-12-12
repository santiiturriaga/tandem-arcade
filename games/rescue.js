import {clamp,rand,rng,line,circle,rect,glow,label,TAU} from '../lib/kit.js'

export const meta={
  id:'rescue',title:'Sky Rescue',genre:'Adventure',color:'#ffba4c',
  goal:'Lift eight stranded residents into the helicopter before fuel runs out.',
  controls:'Pilot flies with WASD, Space boosts and Shift brakes. Winch uses directions to lower or swing, Space to reel and Shift to steady.',
  tip:'Reel residents all the way up. A straight lift earns 1s of fuel. Solo has an automatic winch.',
  target:1475
}

const {sin,cos,hypot,min,max,abs}=Math
const ink='#15192e',cyan='#5ff5ff',pink='#ff819b',gold='#ffc642',cream='#fff7df'
export function create(seed,solo){
  const s={seed,solo,t:0,score:0,x:627,y:177,vx:0,vy:0,len:77,rate:0,angle:0,w:0,
    bx:627,by:286,count:0,carrying:-1,remaining:3,clock:52,pick:0,save:0,boost:false,steady:false,
    gust:0,extra:0,smooth:false,roofs:[]}
  for(let i=0;i<5;i++) s.roofs.push({x:132+254*i,y:420+Math.floor(172*rand(s)),side:rand(s)<.5?1:-1,person:i})
  return s
}
export const spot=r=>r.x+r.side*26
function autopilot(s){
  if(s.carrying>=0)return {x:0,y:-1,a:true,b:true}
  let q,best=137
  for(const r of s.roofs)if(r.person>=0 && abs(spot(r)-s.x)<best){
    best=abs(spot(r)-s.x);q=r
  }
  if(!q||abs(s.vx)>194)return {x:0,y:-1,b:true}
  const error=spot(q)-s.bx
  return {x:clamp(error*.026-s.w*.21,-1,1),y:1,b:abs(error)<19}
}
function winch(s,u,dt,ax,ay){
  const lift=u.a||u.ap
  s.steady=!!u.b
  const speed=lift?-272:clamp(u.y,-1,1)*194
  s.rate+=(speed-s.rate)*dt*14
  const l=s.len
  s.len=clamp(l+dt*s.rate,69,468)
  const reel=(s.len-l)/dt
  if(abs(reel)<.001)s.rate=0
  // Pendulum in the accelerating frame of the rotorcraft. The variable cable
  // length contributes the Coriolis term, so rapid reeling increases the swing.
  const a=s.angle
  const dx=clamp(ax,-1150,1150),dy=clamp(ay,-800,800)
  const force=(u.x*883+s.gust-dx)*cos(a)-(1220-dy)*sin(a)
  const drag=u.b?5.1:1.25
  s.w+=dt*((force-2*reel*s.w)/s.len-drag*s.w-(u.b?13*a:0))
  s.w=clamp(s.w,-3.7,3.7)
  s.angle+=dt*s.w
  if(abs(s.angle)>.98){s.angle=clamp(s.angle,-.98,.98);s.w*=-.21}
  // Restrict the cable itself to the first roof the line encounters.
  const dxCable=sin(s.angle),dyCable=cos(s.angle)
  let stop=s.len
  if(dxCable<0)stop=min(stop,(s.x-29)/-dxCable)
  if(dxCable>0)stop=min(stop,(1251-s.x)/dxCable)
  for(const r of s.roofs){
    const hit=(r.y-s.y-48)/dyCable
    if(hit>=stop)continue
    if(abs(dxCable)<.00001){
      if(abs(s.x-r.x)<121)stop=hit
    } else {
      const left=(r.x-121-s.x)/dxCable,right=(r.x+121-s.x)/dxCable
      const entry=max(hit,min(left,right))
      if(entry<=max(left,right))stop=min(stop,entry)
    }
  }
  if(stop<s.len){s.len=max(69,stop);s.rate=min(s.rate,0)}
  s.bx=s.x+s.len*dxCable
  s.by=s.y+32+s.len*dyCable
}
function pickup(s,fx){
  if(s.carrying>=0&&abs(s.angle)>.18)s.smooth=false
  if(s.carrying<0) {
    for(const r of s.roofs){
      if(r.person<0 || abs(s.bx-spot(r))>39 || abs(s.by-r.y+23)>36)continue
      s.carrying=r.person;r.person=-1;s.pick=.48;s.smooth=abs(s.angle)<=.18
      s.score+=35
      fx('pop',1.34,.88)
      break
    }
  }else if(s.len<85){
    s.carrying=-1;s.count++;s.save=.93;s.score+=125
    if(s.smooth){s.extra++;s.clock++;s.score+=25}
    fx('gem',.95+s.count*.068,.85)
    if(s.remaining && s.count%2===0){
      let free=s.roofs.filter(r=>r.person<0 && abs(r.x-s.x)>175)
      if(!free.length)free=s.roofs.filter(r=>r.person<0)
      const r=free[Math.floor(rand(s)*free.length)]
      r.person=8-s.remaining--;r.side=-r.side
    }
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.pick=max(0,s.pick-dt);s.save=max(0,s.save-dt)
  s.clock=max(0,52+s.extra-s.t)
  const p=inputs[0],lim=max(1,hypot(p.x,p.y)),vx=s.vx,vy=s.vy
  s.boost=!!p.a && !p.b
  s.gust=clamp((s.t-10)*.07,0,1)*sin(s.t*1.8)*110
  const thrust=s.boost?448:288
  s.vx+=((p.b?0:thrust*p.x/lim)-s.vx)*dt*(p.b?16:5.5)
  s.vy+=((p.b?0:thrust*.7*p.y/lim)-s.vy)*dt*(p.b?16:6.1)
  s.x=clamp(s.x+dt*s.vx,98,1182)
  s.y=clamp(s.y+dt*s.vy,139,272)
  if(s.x===98||s.x===1182)s.vx=0
  if(s.y===139||s.y===272)s.vy=0
  winch(s,s.solo?autopilot(s):inputs[1],dt,(s.vx-vx)/dt,(s.vy-vy)/dt)
  pickup(s,fx)
  if(s.count===8){
    s.score+=Math.ceil(s.clock)*7
    s.end={win:true,title:'Everyone aboard!',detail:'All eight residents are safe with '+Math.ceil(s.clock)+' seconds of fuel left.'}
  } else if(!s.clock){
    s.end={win:false,title:'Return to base',detail:'You brought '+s.count+' of 8 people to safety before refueling.'}
  }
}
const paths=new Map()
function path(c,d,fill,border,w=2) {
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke(p)}
}
function at(c,x,y,k=1,a=0) {
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(a)
}
function oval(c,x,y,w,h,f,e,l=2) {
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(e){c.strokeStyle=e;c.lineWidth=l;c.stroke()}
}
function grad(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function pilot(c,x,y,hue) {
  at(c,x,y)
  rect(c,-8,-2,17,17,'#252848',6)
  rect(c,-6,0,13,9,hue,5)
  circle(c,0,-7,10,ink)
  circle(c,0,-7,8.5,hue)
  rect(c,-3,-10,12,7,ink,3)
  line(c,0,-9,5,-9,'#acfdff',1)
  circle(c,-7,-5,3,ink);line(c,-7,-4,-2,0,ink,1.4)
  c.restore()
}
function helicopter(c,x,y,k,t,a,boost) {
  at(c,x,y,k,a)
  const glass=grad(c,-35,48,'#3877a2','#19486d','#0c1b3c')
  const red='#ef4434',yellow='#ffb834'
  // Landing rails and the aft stabilizer.
  for(const i of [-1,1]){
    const u=i*28+5
    line(c,u,14,u-8,34,ink,5);line(c,u,14,u-8,34,'#6d7892',1.5)
  }
  path(c,'M-50 34 H43 Q59 34 63 27',null,ink,5)
  path(c,'M-49 33 H45 Q56 33 61 27',null,'#6c7386',1.4)
  path(c,'M-36 -27 L-133 -33 L-147 -64 L-164 -64 L-152 -17 L-146 -4 L-130 -5 L-133 -18 L-38 2Z',yellow,ink,3)
  path(c,'M-47 -15 L-139 -25 L-149 -46 L-158 -46 L-151 -17 L-145 -6 L-132 -6 L-135 -19 L-41 0Z',red)
  path(c,'M-110 -32 L-98 -31 L-90 -12 L-103 -15 Z M-81 -29 L-69 -28 L-63 -7 L-75 -9 Z',ink)
  path(c,'M-128 -28 L-112 -29 L-127 -9 L-151 -9Z',cream,ink,1.6)
  line(c,-155,-64,-146,-64,cream,2)
  glow(c,-155,-65,12,'#ff363799');circle(c,-155,-65,2.5,'#fff4ad')
  circle(c,-146,-34,25,'#baf7ff2b','#fff2cc99',1.2)
  at(c,-146,-34,1,t*40)
  for(let i=0;i<3;i++){
    c.rotate(TAU/3)
    rect(c,-2,-25,4,25,ink,2);rect(c,-2,-25,4,6,cream,1)
  }
  c.restore()
  circle(c,-146,-34,6,ink);circle(c,-146,-34,3,'#8fadc6')
  // Engine nacelles, venting and the main body.
  rect(c,-9,-66,15,31,ink,3)
  rect(c,-5,-64,4,31,'#8592ab',2)
  rect(c,-36,-53,69,26,ink,11)
  rect(c,-33,-50,62,24,red,10)
  rect(c,-59,-46,45,13,ink,5)
  rect(c,-54,-43,28,6,'#747791',2)
  for(let j=0;j<6;j++)line(c,-26+6*j,-47,-29+6*j,-40,ink,2.8)
  if(boost)for(let j=0;j<3;j++)line(c,-63,-45+j*6,-89-j*9,-44+j*6,'#ffdf8999',2)
  path(c,'M-49 -28 Q-29 -47 29 -42 Q59 -41 74 -19 Q99 3 73 15 Q45 26 -10 23 Q-55 20 -59 -9 Q-60 -19 -49 -28Z',grad(c,-42,68,'#fff4b8','#ffb62a','#ef7425'),ink,3)
  path(c,'M-55 -19 Q-35 -38 -20 -37 L-16 20 Q-61 14 -58 -13Z',red)
  path(c,'M-55 -6 Q-21 12 20 10 L83 -1 Q89 10 67 17 Q24 28 -12 22 Q-43 18 -55 -6',cream)
  path(c,'M-48 5 Q-18 18 75 11 Q56 25 -9 22 Q-40 17 -48 5',red)
  rect(c,-31,-33,44,51,ink,8)
  rect(c,-29,-31,40,46,yellow,6)
  rect(c,-27,-29,36,28,ink,5)
  rect(c,-25,-27,32,24,glass,4)
  pilot(c,-9,-12,pink)
  rect(c,-25,-5,33,4,ink,1)
  line(c,2,2,6,2,ink,2)
  path(c,'M18 -34 Q46 -39 63 -21 L81 -4 Q63 4 36 3 L18 -5 Z',glass,ink,3)
  pilot(c,34,-11,cyan)
  path(c,'M20 -5 L36 3 H51 L46 -3Z',ink)
  path(c,'M41 -32 Q57 -16 57 1',null,ink,4)
  path(c,'M45 -31 Q64 -22 74 -7 L64 -6Z M-25 -25 H-13 L-24 -14Z','#aaf3fc93')
  path(c,'M-48 -29 Q-19 -45 25 -40',null,cream,2)
  circle(c,-44,-14,10,cream)
  rect(c,-50,-16,12,4,red,1);rect(c,-46,-20,4,12,red,1)
  for(let j=0;j<5;j++)circle(c,-20+j*8,13,1.1,'#88492c')
  rect(c,42,19,17,7,ink,3);rect(c,46,22,9,4,cream,1)
  glow(c,51,24,17,'#fff2b4c7')
  rect(c,-8,21,16,10,ink,3);circle(c,0,30,5,'#7c8292',ink,2)
  // Foreshortened rotor blades and translucent tips.
  oval(c,-4,-68,166,12,'#e8eeff4b','#fff9de91',1.25)
  oval(c,-4,-68,148,10,null,'#f4ffff8c',2)
  for(let j=0;j<4;j++){
    const r=t*33+j*TAU/4,u=cos(r)*164,v=sin(r)*11
    line(c,-4,-68,u-4,-68+v,ink,3.7)
    line(c,u*.83-4,-68+v*.83,u-4,-68+v,'#ffe280',3.7)
  }
  rect(c,-17,-72,29,9,ink,4);rect(c,-12,-72,18,3,'#899bad',2)
  c.restore()
}
function person(c,x,y,k,type,t,carried) {
  at(c,x,y,k)
  const coat=['#74e7ca','#f88564','#ffd35b','#a6afff'][type%4]
  const skin=['#febd89','#c77b52','#ffd5a0'][type%3]
  for(const d of [-1,1]){
    line(c,d*4,-15,d*5,0,ink,6)
    line(c,d*5,-20,d*15,-29+sin(t*9+d)*6,ink,6)
    circle(c,d*15,-29+sin(t*9+d)*6,3.5,skin)
  }
  rect(c,-9,-25,18,19,ink,6)
  rect(c,-7,-24,14,15,coat,5)
  circle(c,0,-32,11,ink)
  circle(c,0,-31,8,skin)
  path(c,'M-8 -33 Q-5 -44 6 -38 L9 -33 L3 -35 L-2 -32Z',ink)
  for(const d of [-1,1])circle(c,d*3,-30,1.1,ink)
  if(carried)line(c,-6,-17,6,-11,cream,2)
  c.restore()
}
function basket(c,x,y,k,t,who,steady) {
  at(c,x,y,k)
  glow(c,0,0,45,steady?'#67fff280':'#ff94ad59')
  path(c,'M-25 1 L-21 -16 L0 -31 L21 -16 L25 1',null,ink,5)
  path(c,'M-25 1 L-21 -16 L0 -31 L21 -16 L25 1',null,pink,2.5)
  circle(c,0,-31,6,gold,ink,2)
  if(who>=0)person(c,0,10,.86,who,t,true)
  rect(c,-27,-2,54,18,ink,4)
  rect(c,-24,1,48,12,pink,2)
  for(let j=0;j<4;j++)line(c,-20+j*12,11,-14+j*12,3,ink,4)
  rect(c,-28,-6,56,6,cream,2)
  c.restore()
}
function city(c){
  const rnd=rng(53279)
  rect(c,0,0,1280,720,grad(c,0,636,'#2f295f','#bd567c','#ff9067','#ffd373','#ec6754'))
  glow(c,912,265,430,'#ffac66e0')
  circle(c,921,271,101,'#fff1b5')
  for(let i=0;i<65;i++){
    const x=rnd()*1420-40,y=rnd()*315-8,w=rnd()*278+21
    oval(c,x,y,w,1+rnd()*6,i%4?'#ffe4b531':'#a4476339')
  }
  for(let i=0;i<4;i++){
    const shade=['#ca5d63','#99455d','#693858','#383354'][i]
    for(let x=-25;x<1280;){
      const w=rnd()*42+27
      const y=356+57*i-rnd()*141-abs(x-740)*.082
      rect(c,x,y,w,720-y,shade)
      rect(c,x+w*.11,y-13,w*.71,18,shade)
      rect(c,x+w-8,y,8,700,'#442c5828')
      if(rnd()>.63) {
        line(c,x+w/2,y,x+w/2,y-72,shade,3)
        circle(c,x+w/2,y-72,2,'#ff8593')
      }
      for(let v=y+13;v<707;v+=14)for(let u=x+6;u<x+w-9;u+=9)if(rnd()>.61)rect(c,u,v,5,6,rnd()>.77?'#ffe785a8':'#f7b2843b')
      x+=w+4+rnd()*18
    }
  }
  glow(c,923,251,342,'#ffb4688e')
}
let backdrop
function behind(c){
  if(!backdrop&&typeof OffscreenCanvas==='function'){
    backdrop=new OffscreenCanvas(1280,720);city(backdrop.getContext('2d'))
  }
  if(backdrop)c.drawImage(backdrop,0,0)
  else city(c)
}
function fire(c,x,y,k,t) {
  at(c,x,y,k)
  for(let j=0;j<11;j++){
    const p=(t*.34+j*.091)%1
    const xx=sin(j*17+p*4)*16+p*74,yy=-p*202-27
    c.globalAlpha=.44*(1-p)
    circle(c,xx,yy,16+37*p,j%2?'#382446':'#67374b')
  }
  c.globalAlpha=1
  glow(c,0,-9,108,'#ff6b2789')
  for(let j=0;j<8;j++) {
    const x0=sin(j*7)*25,y0=-cos(j*5)*5
    at(c,x0,y0,.71+sin(j+t*7)*.25,.24*sin(t*5+j))
    path(c,'M-14 1 Q-26 -21 -8 -51 L-4 -31 Q10 -53 8 -85 Q29 -59 15 -36 L24 -43 Q26 -12 12 0Z',j%2?'#fd4a21':'#ff6b17')
    path(c,'M-13 -2 Q-17 -14 -4 -34 L-1 -20 Q10 -28 9 -50 Q22 -17 10 -2Z','#ffcc32')
    path(c,'M-6 0 Q-9 -9 1 -22 L4 -12 L8 -18 L8 -1','#fff8b0')
    c.restore()
  }
  for(let j=0;j<12;j++) {
    const p=(t*.66+j*.081)%1
    circle(c,sin(j*14+p*6)*29+p*53,-26-p*101,2*(1-p),j%2?'#ffd961':'#ff8447')
  }
  c.restore()
}
function building(c,r,i,t,k=1,cover=false) {
  at(c,r.x,r.y,k)
  const active=r.person>=0, n=r.side
  rect(c,-104,0,208,400,ink)
  rect(c,-98,8,154,400,i%2?'#363858':'#312d4e')
  rect(c,62,8,39,400,'#24233e')
  for(let j=0;j<6;j++){
    const v=28+j*61
    rect(c,-102,v-6,201,4,'#6c4256')
    for(let u=0;u<5;u++){
      const x=-91+u*39
      rect(c,x,v,29,43,'#1b1c35',1)
      rect(c,x+2,v+3,24,34,(u+j*6+i*3)%5<2?'#ff9256':'#3c5273')
      line(c,x+13,v+3,x+13,v+39,ink,3)
      line(c,x+1,v+13,x+27,v+13,ink,3)
      if(active && (j*4+u*3+i)%8===1)fire(c,x+12,v+36,.53,t+u)
    }
  }
  rect(c,-109,-4,218,14,ink,3)
  rect(c,-108,-5,216,6,'#f9ad67',2)
  if(active){
    fire(c,-67*n,-5,1.02,t+i)
    person(c,26*n,-6,1.17,r.person,t+i,false)
    if(!cover) {
      oval(c,26*n,-4,37,6,null,gold,2)
      at(c,26*n,-72+sin(t*4+i)*3)
      path(c,'M-14 -5 H-6 V-14 H6 V-5 H14 L0 10Z',gold,ink,2.5)
      c.restore()
    }
  }else{
    rect(c,-21,-30,42,24,ink,10)
    line(c,-7,-18,-2,-12,cyan,4);line(c,-2,-12,8,-23,cyan,4)
  }
  c.restore()
}
function cable(c,x,y,u,v,k,steady){
  const cone=grad(c,y,max(80,v-y),'#fffbb247','#fffab00c')
  c.beginPath();c.moveTo(x+44*k,y-4)
  c.lineTo(u+62*k,v+29);c.lineTo(u-62*k,v+29);c.closePath()
  c.fillStyle=cone;c.fill()
  line(c,x,y,u,v-31*k,ink,5*k)
  line(c,x,y,u,v-31*k,steady?cyan:cream,1.6*k)
}
export function hud(c,s,view) {
  rect(c,21,18,330,48,ink,16)
  label(c,s.count+' / 8 SAFE',39,42,18,cream,'left')
  const hue=s.clock<12?'#ff7493':gold
  label(c,'FUEL',171,35,13,hue,'left')
  label(c,Math.ceil(s.clock)+'s',329,35,16,hue,'right')
  rect(c,171,48,158,6,'#36374f',3)
  if(s.clock>0)rect(c,171,48,158*min(1,s.clock/52),6,hue,3)
  for(let i=0;i<2;i++){
    const x=i?968:23
    const key=view.local?'Enter':view.me===1?'Space':'P2'
    const role=i?s.solo?'AUTO WINCH':'P2   WINCH':'P1   PILOT'
    const tag=i?s.carrying>=0?(s.solo?'LIFTING':key+'  REEL'):s.steady?'STEADY':'LOWER':s.boost?'BOOST':abs(s.vx)<20?'HOVER':'FLYING'
    rect(c,x,659,288,43,'#12182fee',14)
    label(c,role,x+17,681,16,i?pink:cyan,'left')
    label(c,tag,x+269,681,15,cream,'right')
  }
  if(s.carrying>=0&&!s.pick){
    rect(c,534,661,212,40,ink,14)
    label(c,s.smooth?'STEADY LIFT':'LIFTING',590,681,14,s.smooth?cyan:cream)
    line(c,655,681,726,681,'#657391',4)
    line(c,677,681,704,681,cyan,5)
    circle(c,690+clamp(s.angle*75,-35,35),681,5,cream,ink,1)
  }else if(s.save || s.pick){
    rect(c,514,661,252,40,ink,14)
    label(c,s.pick?'ABOARD   +35':s.smooth?'STEADY   +150   +1s':'RESCUED   +125',640,681,18,gold)
  }
}
export function draw(c,s,view){
  const t=view.cover?1.12:s.t
  c.save();c.lineJoin='round';c.lineCap='round'
  behind(c)
  if(view.cover){
    building(c,{x:1048,y:529,person:2,side:-1},1,t,1.94,true)
    building(c,{x:138,y:607,person:1,side:1},0,t,1.59,true)
    cable(c,502,297,707,498,2.2,false)
    helicopter(c,502,217,2.35,t,.075,false)
    basket(c,707,498,2.3,t,0,false)
    fire(c,24,724,2.9,t)
    fire(c,1200,708,2.6,t+.3)
  }else {
    for(let i=0;i<5;i++)building(c,s.roofs[i],i,t)
    cable(c,s.x,s.y+30,s.bx,s.by,1,s.steady)
    helicopter(c,s.x,s.y,1,t,s.vx*.00029,s.boost)
    basket(c,s.bx,s.by,1,t,s.carrying,s.steady)
    if(s.carrying>=0) {
      const key=view.local?'ENTER':'SPACE'
      if(s.len>148&&!s.solo&&(view.local||view.me===1)){
        const x=clamp(s.bx,93,1187)
        rect(c,x-73,s.by+22,146,27,ink,12)
        label(c,key+'  TO REEL',x,s.by+36,14,pink)
      }
    }
    hud(c,s,view)
  }
  c.restore()
}
