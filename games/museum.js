import {TAU,clamp,rng,circle,rect,line,glow,label} from '../lib/kit.js'

export const meta={
  id:'museum',title:'After Hours',genre:'Adventure',color:'#ffb967',
  goal:'Open both pairs of seals, steal the diamond together and escape through the red carpet.',
  controls:'Move with WASD. Hold Space together on the glowing seals. Hold Shift to cloak through danger.',
  tip:'Stand together on the two mint switches beside the lions to cut lasers for six seconds. The guards can still see you.',
  target:2440
}
const colors=['#5ff5ff','#ff819b']
const {sin,cos,abs,hypot,atan2,min,max,floor}=Math
const vault={x:640,y:355}, exit={x:640,y:620}
const plinths=[{x:359,y:371},{x:921,y:371}]
const switches=plinths.map((b,i)=>({x:b.x+(i?-78:78),y:b.y}))
const occupied=(s,k)=>s.members.some(p=>distance(p,k)<38)
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const duration=70
const atDoor=p=>hypot((p.x-exit.x)*.68,p.y-exit.y)<57
const cover=p=>plinths.some(b=>distance(b,p)<76)

function thief(i){
  return {x:i?703:577,y:600,face:i?-1:1,step:0,cloak:1,spent:false,hidden:false,
    charge:0,using:false,pad:-1,seen:0,threat:0}
}
export function create(seed,solo){
  const roll=rng(seed), seals=[]
  for(let row=0;row<2;row++){
    const x=148+floor(roll()*68),y=(row?520:216)+floor(roll()*44)
    seals.push([{x,y},{x:1280-x,y}])
  }
  return {
    seed,solo,t:0,score:0,lives:4,phase:0,progress:0,caught:0,reveal:0,
    members:[thief(0),thief(1)],seals,clock:roll()*TAU,bias:roll()*2.5,
    bypass:0,pressure:0,used:-1
  }
}

function patrols(s){
  const guards=[]
  for(let i=0;i<2;i++){
    const d=i?-1:1,t=s.t*.76+s.clock+i*1.79
    const x=640-d*(405+35*sin(t*.68)),y=368+115*cos(t)
    const a=(i?Math.PI:0)+sin(t*1.37)*1.87
    guards.push({x,y,a,r:234,w:.485})
  }
  if(s.phase>0) {
    const t=s.t*.95+s.clock
    guards.push({x:640+128*sin(t),y:465+40*sin(t*1.33),a:t*1.28,r:201,w:.51})
  }
  return guards
}
function lasers(s){
  const beams=[]
  const add=(x,y,w,h,offset)=>{
    const f=(s.t+s.bias+offset)%4.8
    beams.push({x,y,w,h,on:!s.bypass&&f<2.65,warning:s.bypass?s.bypass<.8&&f+s.bypass<2.65:f>4.04})
  }
  for(let i=0;i<2;i++){
    const x=plinths[i].x
    add(x,178,0,138,i*2.4)
    add(x,426,0,222,1.85+i*2.4)
    add(i?969:62,370,249,0,.82+i*2.4)
  }
  if(s.phase>0)add(429,510,422,0,1.28)
  return beams
}
function exposure(p,guards,beams) {
  if(beams.some(b=>b.on && p.x>=b.x-9 && p.x<=b.x+b.w+9 && p.y>=b.y-9 && p.y<=b.y+b.h+9))return 2
  if(cover(p))return 0
  for(const g of guards){
    const d=distance(p,g)
    if(d>g.r)continue
    const a=atan2(p.y-g.y,p.x-g.x)-g.a
    if(d<20 || cos(a)>=cos(g.w))return 1
  }
  return 0
}
function move(p,u,dt){
  const k=dt*156/max(1,hypot(u.x,u.y)), ox=p.x,oy=p.y
  p.x=clamp(p.x+u.x*k,72,1208)
  p.y=clamp(p.y+u.y*k,187,637)
  for(const b of plinths){
    const d=distance(p,b)
    if(d<49) {
      p.x=b.x+(p.x-b.x)*49/d
      p.y=b.y+(p.y-b.y)*49/d
    }
  }
  if(abs(u.x)>.2)p.face=Math.sign(u.x)
  p.step+=hypot(p.x-ox,p.y-oy)*.105
}
function secure(s,fx) {
  s.phase++
  s.progress=0
  s.reveal=1.24
  s.score+=s.phase===3?550:330
  fx(s.phase===3?'bell':'gem',.8+.21*s.phase,.87)
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.caught=max(0,s.caught-dt)
  s.reveal=max(0,s.reveal-dt)
  s.bypass=max(0,s.bypass-dt)
  const guards=patrols(s),beams=lasers(s)
  const [a,b]=s.members
  for(let i=0;i<2;i++){
    const p=s.members[i], auto=s.solo&&i===1, u=auto?inputs[0]:inputs[i]
    // The assistant works the opposite wing and mirrors the human's approach.
    if(auto){
      p.x=1280-a.x;p.y=a.y;p.face=-a.face;p.step=a.step
    }else move(p,u,dt)
    p.threat=exposure(p,guards,beams)
    const old=p.hidden
    p.hidden=auto?!!p.threat:!!u.b&&!p.spent
    if(!auto&&p.hidden){
      if(!old)fx('hum',1.7+i*.32,.4)
      p.charge=.58
      p.cloak=max(0,p.cloak-dt/2.32)
      if(!p.cloak)p.spent=true
    }else{
      p.charge=max(0,p.charge-dt)
      if(!p.charge)p.cloak=min(1,p.cloak+dt*.255)
      if(p.cloak>.45)p.spent=false
    }
    const watching=p.threat&&!p.hidden&&!s.caught
    p.seen=clamp(p.seen+dt*(watching?(p.threat===2?12.2:1.31):-1.79),0,1)
    if(p.seen>=1){
      s.lives--;s.caught=3.31
      a.seen=b.seen=0
      fx('hit',.66,.76)
      if(!s.lives){
        s.end={win:false,title:'Caught in the act',detail:'The fourth alarm brought the heist to an end.'}
        return
      }
    }
    p.pad=s.phase<2?s.seals[s.phase].findIndex(k=>distance(k,p)<61):s.phase===2&&distance(p,vault)<77?0:-1
    p.using=!!u.a&&p.pad!==-1
  }
  if(!s.bypass&&s.used!==s.phase){
    s.pressure=switches.every(k=>occupied(s,k))?min(1,s.pressure+dt/.55):0
    if(s.pressure===1){
      s.used=s.phase;s.bypass=6;s.pressure=0
      for(const p of s.members){p.cloak=1;p.spent=false}
      fx('keys',1.75,.66)
    }
  }
  if(s.phase<3 && a.using && b.using && (s.phase===2 || a.pad!==b.pad)){
    const previous=s.progress
    s.progress+=dt/(s.phase===2?3.25:2.95)
    if(s.progress>=1)secure(s,fx)
    else if(floor(previous*6)!==floor(s.progress*6))fx('tick',1.06+s.progress,.38)
  }
  if(s.phase===3&&atDoor(a)&&atDoor(b)){
    const bonus=s.lives*115+floor(max(0,duration-s.t)*10)
    s.score+=400+bonus
    s.end={win:true,title:'A clean getaway',detail:'Both thieves escaped with the diamond in '+Math.ceil(s.t)+' seconds.'}
  }else if(s.t>=duration){
    s.end={win:false,title:'Museum closed',detail:s.phase===3?'The exits locked before you could escape with the diamond.':'The vault locked before you could take the diamond.'}
  }
}

function shape(c,col,...v){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=col;c.fill()
}
function ell(c,x,y,w,h,col){
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
}
function grad(c,x,y,w,h,...cols){
  const g=c.createLinearGradient(x,y,x+w,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
  return g
}
function star(c,x,y,r,col){
  shape(c,col,x,y-r*1.28,x+r*.2,y-r*.18,x+r,y,x+r*.2,y+r*.2,x,y+r*1.28,x-r*.2,y+r*.2,x-r,y,x-r*.2,y-r*.18)
}
function rim(c,x,y,r,col,w,v=1){
  c.beginPath();c.arc(x,y,r,-Math.PI*.5,TAU*v-Math.PI*.5);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function gild(c,x,y,w,h){
  rect(c,x,y,w,h,grad(c,x,y,w*.23,h,'#94562f','#fff4ac','#c78643','#ffdc83','#a86334'),2)
}
function stone(c,x,y,w,h){
  rect(c,x,y,w,h,grad(c,x,y,w,0,'#56556c','#c8c7ce','#fff5dc','#a096a3','#4f4f68'),3)
}

function canvasArt(c,x,y,i){
  c.save();c.translate(x,y)
  rect(c,-54,-51,112,131,'#060b1c88',4)
  gild(c,-55,-56,110,129)
  rect(c,-51,-52,102,121,'#673d32')
  gild(c,-48,-49,96,115)
  c.beginPath();c.rect(-43,-44,86,105);c.clip()
  rect(c,-45,-45,90,109,grad(c,0,-44,0,105,
    ...(i?['#195469','#5dccc1','#ffe6ac']:['#443264','#ed8873','#ffdc8c'])))
  circle(c,-17,-12,17,'#ffedb5')
  shape(c,'#554969',-48,11,-22,-6,-10,3,26,-23,51,12,51,54,-48,54)
  shape(c,'#ffddaa',8,-6,26,-23,39,-8,27,-14,23,-8,21,-11)
  shape(c,'#1d4056',-48,4,-16,14,20,26,51,16,51,64,-48,64)
  shape(c,'#ffbfa3',-8,28,7,28,40,38,-8,49,23,63,-20,63,-31,51,19,39)
  for(const d of [-1,1])for(let j=0;j<4;j++){
    const u=(17+j*8)*d,v=16-j*10
    shape(c,'#192c42',u,v,u-11,37,u-6,33,u-13,46,u+9,46,u+6,35,u+12,38)
  }
  c.restore()
}
function column(c,x){
  stone(c,x-24,10,48,153)
  for(let u=-16;u<=18;u+=8)rect(c,x+u,30,3,118,'#5244523b',1.5)
  for(const y of [10,150]) {
    stone(c,x-30,y,60,13);gild(c,x-29,y+3,58,5)
    stone(c,x-35,y+(y>50?10:-6),70,11)
  }
}
function sculpture(c,b,i){
  const {x,y}=b
  c.save();c.translate(x,y)
  ell(c,9,11,58,35,'#07091777')
  stone(c,-44,-31,88,55)
  gild(c,-47,11,94,9)
  stone(c,-50,-45,100,18)
  gild(c,-50,-34,100,6)
  rect(c,-19,-22,38,25,'#785038',3)
  gild(c,-17,-20,34,21)
  for(let j=0;j<3;j++)rect(c,-11,-16+5*j,22,2,'#b57741')
  c.scale(i?1:-1,1)
  // A pair of gilded winged lions on matching marble plinths.
  const gold=grad(c,-39,-97,78,58,'#a4552b','#ffda78','#fff4c0','#cd7d38','#8f461d')
  ell(c,2,-54,37,20,gold)
  for(let j=0;j<6;j++) {
    const tip=-112+j*10
    shape(c,j%2?'#d38438':'#ffcf71',-11,-63,44-j*2,tip,35-j*2,tip+20,13,-52)
    line(c,-5,-56,41-j*2,tip+3,'#ffec9c',2)
  }
  for(let j=0;j<2;j++) {
    rect(c,-34+j*25,-66,13,24,gold,5)
    ell(c,-30+j*25,-43,14,5,'#ffda91')
  }
  circle(c,-21,-76,24,'#9f5a39')
  for(let j=0;j<11;j++)circle(c,-21+cos(j*TAU/11)*19,-76+sin(j*TAU/11)*19,7,gold)
  circle(c,-23,-77,17,'#ffd781')
  ell(c,-27,-69,12,7,'#fff0b1')
  for(let j=0;j<2;j++)circle(c,-34+14*j,-79,2.5,'#5e352e')
  shape(c,'#914a26',-34,-73,-25,-73,-29,-68)
  c.restore()
}
function gallery(c){
  const roll=rng(3873)
  rect(c,0,0,1280,720,'#141630')
  c.save();c.translate(640,380);c.scale(1,.69);c.rotate(Math.PI/4)
  for(let j=-10;j<10;j++)for(let i=-10;i<10;i++){
    const x=i*89,y=j*89
    const base=(i+j)%2===0
    rect(c,x,y,89,89,base?'#3b425e':'#55516c')
    rect(c,x+1,y+1,87,87,base?'#343951':'#484963')
    for(let k=0;k<2;k++) {
      const u=roll()*34,v=roll()*44
      shape(c,'#e6ded909',x+u,y,x+u+7,y+v,x+54,y+84,x+u+9,y+v)
    }
    circle(c,x,y,3,'#998066')
  }
  c.restore()
  rect(c,0,141,1280,570,grad(c,0,141,0,570,'#15173288','#3e324200','#1013379e'))
  for(let x=0;x<1280;x+=176){
    glow(c,x+72,194,125,'#ffc36736')
    shape(c,grad(c,0,168,0,254,'#f3c3881d','#ffc98600'),x+18,175,x+88,175,x+175,422,x+32,422)
  }
  rect(c,528,332,224,388,grad(c,528,0,224,0,'#521e39','#a32a44','#781d37','#451b39'))
  for(const m of [-1,1]) {
    rect(c,640+m*105,340,4,380,'#d3975b')
    rect(c,640+m*92,340,2,380,'#d3975b')
    for(let j=0;j<18;j++){
      const x=640+m*98,y=350+j*20
      shape(c,'#e0ae72',x,y-6,x+3,y,x,y+6,x-3,y)
    }
  }
  for(const [r,col] of [[176,'#171d39'],[171,'#c08b50'],[167,'#1c2b40'],[152,'#a5764a'],[150,'#293855']]){
    ell(c,640,355,r,r*.82,col)
  }
  for(let i=0;i<32;i++){
    const a=i*TAU/32,w=i%2?14:28
    shape(c,i%2?'#c89756':'#efd78e',640+cos(a)*152,355+sin(a)*125,
      640+cos(a+.08)*119,355+sin(a+.08)*96,640+cos(a)*(108-w),355+sin(a)*(90-w),
      640+cos(a-.08)*119,355+sin(a-.08)*96)
  }
  ell(c,640,355,99,80,'#171c33')
  rect(c,0,0,1280,175,grad(c,0,0,0,175,'#0c162c','#18414b','#172f3e'))
  for(let x=0;x<1280;x+=39)rect(c,x,6,2,162,'#9caa8543')
  for(const y of [8,148,169])gild(c,0,y,1280,6)
  for(const m of [-1,1]){
    for(let i=0;i<2;i++) canvasArt(c,640+m*(327+i*226),78,i)
    for(const x of [182,438])column(c,640+x*m)
    rect(c,m<0?0:1234,0,46,720,grad(c,0,0,0,720,'#321a32','#741f42','#2e172c'))
    for(let j=0;j<4;j++)rect(c,m<0?4+j*11:1238+j*11,0,5,720,'#b43f5544')
    gild(c,m<0?43:1231,0,6,720)
    for(let j=0;j<3;j++){
      const x=640+m*582,y=231+j*169
      rect(c,x-8,y-12,16,49,'#513d37',4)
      gild(c,x-12,y+15,24,9);glow(c,x,y,62,'#ffa96084')
      ell(c,x,y,10,17,'#fff0be')
    }
  }
  gild(c,496,0,288,170)
  rect(c,503,0,274,162,grad(c,0,0,0,162,'#0d1337','#323970','#cf84a0'))
  for(let j=0;j<50;j++)circle(c,506+roll()*263,roll()*136,roll()*1.6,'#ffd5b5')
  glow(c,700,91,73,'#ffd9aa6b');circle(c,700,91,28,'#fff7cf')
  for(let j=0;j<25;j++){
    const x=503+j*11,y=121+roll()*20
    rect(c,x,y,13,163-y,'#172042')
    for(let i=0;i<2;i++)rect(c,x+4,y+5+i*8,4,3,'#ffce7a99')
  }
  for(let j=0;j<7;j++)gild(c,501+j*45,0,5,163)
  for(const y of [76,122])gild(c,501,y,278,5)
  for(const x of [484,796])column(c,x)
  for(let i=0;i<2;i++)sculpture(c,plinths[i],i)
  for(const m of [-1,1]){
    const x=m<0?0:766
    rect(c,x,669,514,51,'#101928')
    gild(c,x,666,514,6)
    for(let i=0;i<7;i++){
      const u=x+i*80
      stone(c,u,666,20,53);gild(c,u-4,658,28,11)
    }
  }
}
let cache
function backdrop(c){
  if(!cache) {
    const bg=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!bg){gallery(c);return}
    bg.width=1280;bg.height=720;gallery(bg.getContext('2d'));cache=bg
  }
  c.drawImage(cache,0,0)
}

function jewel(c,x,y,scale,t){
  c.save();c.translate(x,y+4*sin(t*2.8));c.scale(scale,scale)
  glow(c,0,0,89,'#71ffe8a0')
  shape(c,'#f7fff9',-46,-10,-25,-35,25,-35,46,-10,0,43)
  shape(c,'#0d659d',-42,-10,42,-10,0,39)
  shape(c,'#6ffff4',-42,-10,-24,-32,24,-32,42,-10)
  shape(c,'#ecffff',-42,-10,-17,-10,-24,-32)
  shape(c,'#41d7cd',-17,-10,0,-32,16,-10)
  shape(c,'#b0fff8',0,-32,16,-10,24,-32)
  shape(c,'#51c1fa',24,-32,42,-10,16,-10)
  shape(c,'#0de4e9',-42,-10,-17,-10,0,39)
  shape(c,'#2da1e2',-17,-10,16,-10,0,39)
  shape(c,'#acecff',-17,-10,0,-10,0,39)
  line(c,-42,-10,42,-10,'#f8ffff',2)
  star(c,-28,-28,10+4*sin(t*4),'#fff');star(c,30,7,5+3*cos(t*3),'#fff')
  c.restore()
}
function pedestal(c,s,t,coverArt){
  const {x,y}=vault
  c.save();c.translate(x,y)
  ell(c,0,12,73,35,'#090e28')
  stone(c,-51,-36,102,59)
  ell(c,0,18,51,13,'#b48a5e')
  stone(c,-60,-28,120,14);gild(c,-58,-23,116,8)
  ell(c,0,-31,60,17,'#ecbd6b')
  ell(c,0,-32,54,14,'#9d2d52')
  if(s.phase<2&&!coverArt){
    rect(c,-55,-130,110,99,'#77e5fa25',16)
    rect(c,-49,-121,8,83,'#d0fffd54',4)
    rect(c,37,-115,4,69,'#d0fffd44',2)
    gild(c,-55,-130,110,4)
    for(const d of [-1,1]){
      const ok=s.phase>0&&d<0
      circle(c,d*17,-2,11,'#24324d')
      circle(c,d*17,-2,7,ok?'#68f4b2':'#ff645f')
    }
  }
  if(s.phase<3||coverArt)jewel(c,0,coverArt?-50:-79,coverArt?2.18:.8,t)
  c.restore()
}
function beam(c,b,t){
  const {x,y,w,h,on,warning}=b
  for(const k of [0,1]){
    const u=x+w*k,v=y+h*k
    rect(c,u-8,v-9,16,18,'#10172a',4)
    circle(c,u,v,5,on?'#ff596d':warning?'#ffc061':'#559aa5')
  }
  if(on){
    line(c,x,y,x+w,y+h,'#ff245834',19)
    line(c,x,y,x+w,y+h,'#ff2b5999',8)
    line(c,x,y,x+w,y+h,'#ff4766',5)
    line(c,x,y,x+w,y+h,'#fff2da',1.6)
    const f=(t*1.6+x)%1
    star(c,x+w*f,y+h*f,5,'#ffdfcf')
  }else{
    c.save();c.setLineDash([6,9])
    c.globalAlpha=warning?.72+.28*sin(t*21):.46
    line(c,x,y,x+w,y+h,warning?'#ffb359':'#85cecc',warning?4:2)
    c.restore()
  }
}
function cone(c,g,hot){
  const {x,y,a,r,w}=g
  c.save();c.translate(x,y);c.rotate(a)
  const grd=grad(c,0,0,r,0,...(hot?['#ff606eca','#ff283b59']:['#fff6c9b5','#ffd77846']))
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-w,w);c.closePath()
  c.fillStyle=grd;c.fill()
  c.strokeStyle=hot?'#ff797e':'#ffe59486';c.lineWidth=2;c.stroke()
  c.restore()
}
function guard(c,g,t,coverArt){
  c.save();c.translate(g.x,g.y)
  if(coverArt)c.scale(1.3,1.3)
  ell(c,0,1,23,8,'#11112697')
  const d=cos(g.a)<0?-1:1
  c.scale(d,1)
  for(const k of [-1,1])rect(c,k*7-5,-10+sin(t*7)*k*3,10,13,'#101322',4)
  rect(c,-16,-34,32,27,'#131c38',7)
  rect(c,-13,-32,26,19,'#516589',4)
  rect(c,-13,-16,26,5,'#1f2332')
  rect(c,-3,-16,7,5,'#edbc69')
  star(c,8,-24,4,'#ffdc6a')
  circle(c,0,-41,18,'#15172b')
  ell(c,2,-39,15,14,'#f5bb89')
  for(const x of [-3,9])circle(c,x,-38,2,'#2c2033')
  ell(c,3,-32,8,3,'#523631')
  rect(c,-20,-61,40,18,'#1d2946',8)
  rect(c,-17,-48,35,4,'#e4b966',2)
  rect(c,-10,-45,32,5,'#11192e',2)
  star(c,4,-54,5,'#ffe16f')
  const a=d===-1?Math.PI-g.a:g.a
  c.translate(11,-15);c.rotate(a)
  rect(c,0,-5,16,10,'#17213a',3)
  rect(c,12,-7,6,14,'#f6ce82',2)
  glow(c,18,0,27,'#fff49599')
  c.restore()
}
function burglar(c,p,i,t,art){
  c.save();c.translate(p.x,p.y)
  if(art)c.scale(2.06,2.06)
  const color=colors[i],dark=i?'#7c3453':'#127991'
  ell(c,0,3,23,7,'#090d21bb')
  if(p.hidden){
    glow(c,0,-21,67,color+'67')
    rim(c,0,-22,40,color,2,.72)
    c.globalAlpha=.49
  }
  c.scale(p.face,1)
  for(const k of [-1,1]){
    rect(c,k*7-5,-12+sin(p.step)*k*4,11,15,'#080d23',5)
    rect(c,k*7-4,-5+sin(p.step)*k*4,10,3,dark,1)
  }
  c.translate(0,sin(t*3+i)*1.7)
  shape(c,color,-6,-31,-31,-29,-41,-23+sin(t*7)*3,-34,-21,-36,-14,-18,-23,-8,-22)
  rect(c,-14,-32,29,24,'#11142b',7)
  for(let j=0;j<2;j++)rect(c,-12,-22+j*7,24,3.5,'#59617f',1)
  rect(c,-16,-30,32,8,color,4)
  for(const k of [-1,1]){
    rect(c,16*k-5,-26,10,15,'#0b1025',5)
    rect(c,k*16-5,-19,10,4,dark,2)
  }
  circle(c,0,-44,22,'#080f21')
  ell(c,0,-43,20,19,'#303451')
  ell(c,3,-41,16,14,i?'#f0a779':'#d9926a')
  rect(c,-15,-49,35,15,'#141630',7)
  for(const x of [-4,10]){
    ell(c,x,-42,5,5.5,'#fdf9df')
    ell(c,x+1.5,-42,2.5,4,'#181225')
    circle(c,x+2,-43,1,'#fff')
  }
  line(c,2,-31,6,-32,'#64374a',2)
  c.save();c.translate(-1,-56);c.rotate(.11)
  ell(c,0,-1,22,13,dark)
  ell(c,-1,-4,21,12,color)
  rect(c,-22,1,44,8,dark,4)
  rect(c,-22,0,44,5,color,2)
  for(let j=-2;j<=2;j++)rect(c,j*7-1,-11,2,11,'#2c255431',1)
  ell(c,-7,-11,6,2,'#ffffff75')
  c.restore();c.restore()
}

function seals(c,s){
  const marks=s.phase<2?s.seals[s.phase]:s.phase===2?[vault]:[exit]
  for(const [i,p] of marks.entries()){
    const {x,y}=p,ready=s.members.findIndex(m=>m.pad===i&&m.using)
    const color=s.phase===3?'#62ffc0':ready>=0?colors[ready]:'#ffdf87'
    const r=s.phase<2?51:75
    glow(c,x,y,r*1.72,color+'52')
    rim(c,x,y,r,'#12162e',8)
    rim(c,x,y,r,color,4)
    if(s.phase<2){
      circle(c,x,y,39,'#19263bd4','#be9150',2)
      shape(c,color,x,y-24,x+17,y-2,x,y+20,x-17,y-2)
      shape(c,'#1d2b41',x,y-15,x+10,y-2,x,y+10,x-10,y-2)
      circle(c,x,y-3,4,color)
      if(ready===-1){
        const k=y-64+sin(s.t*5)*4
        shape(c,color,x-12,k-9,x+12,k-9,x,k+2)
      }
    }else if(s.phase===3){
      for(const offset of [-1,1]) {
        const u=x+offset*39,v=y+5+sin(s.t*5)*5
        shape(c,color,u-17,v,u,v+20,u+17,v,u+6,v,u+6,v-23,u-6,v-23,u-6,v)
      }
    }
    if(s.phase<3&&s.progress)rim(c,x,y,r+7,'#fff4c8',5,s.progress)
  }
}
function circuits(c,s){
  const on=s.bypass>0,ready=on||s.used!==s.phase
  if(!ready)return
  for(const [i,k] of switches.entries()){
    const {x,y}=k,d=i?1:-1,lit=on||occupied(s,k)
    const color=lit?'#fff3b5':'#69ffcc'
    glow(c,x,y,lit?78:55,color+'60')
    line(c,x+d*25,y,x+d*54,y,'#152534',8)
    line(c,x+d*25,y,x+d*54,y,color,2)
    circle(c,x,y,31,'#101c2e',color,2)
    rim(c,x,y,26,'#265556',4)
    if(on||s.pressure)rim(c,x,y,26,color,4,on?s.bypass/6:s.pressure)
    for(let j=0;j<4;j++){
      const a=j*TAU/4+s.t*.84
      star(c,x+33*cos(a),y+33*sin(a),3.5,color)
    }
    // Broken laser pictogram, repeated on the two ends of the circuit.
    for(const a of [-1,1]){
      rect(c,x+a*13-3,y-8,6,16,color,2)
      line(c,x+a*11,y,x+a*5,y,color,2)
    }
    line(c,x-5,y+10,x+5,y-10,color,3)
    if(on&&s.bypass>5.3)rim(c,x,y,31+(6-s.bypass)*95,'#a1ffdf9e',3)
  }
  if(on){
    rect(c,776,20,278,46,'#09162bea',13)
    label(c,'LASERS OFF     '+s.bypass.toFixed(1)+'s',915,40,18,'#9affe0')
    rect(c,795,55,240*s.bypass/6,3,'#9affe0',2)
  }
}
function stats(c,s,view){
  rect(c,18,17,425,53,'#090f25ee',15)
  const task=['SEALS   1 / 2','SEALS   2 / 2','DIAMOND','GET OUT'][s.phase]
  label(c,task,93,44,18,'#ffe39a')
  line(c,165,30,165,57,'#514958',2)
  for(let i=0;i<4;i++){
    const x=192+30*i,on=i<s.lives
    rect(c,x-9,34,18,17,on?'#ff8d7f':'#514051',7)
    rect(c,x-12,47,24,6,'#aa5960',3)
    if(on)rect(c,x-4,37,4,8,'#ffedb2',2)
  }
  line(c,311,30,311,57,'#514958',2)
  const time=max(0,Math.ceil(duration-s.t))
  label(c,time+'s',375,44,23,time<16?'#ff857e':'#fff5dc')
  const [a,b]=s.members
  for(const [i,p] of s.members.entries()){
    const x=p.x+(distance(a,b)<60?(i?32:-32):0),y=p.y+22
    const tag=s.solo&&i?'AI':!view.local&&!s.solo&&view.me===i?'YOU':'P'+(i+1)
    rect(c,x-30,y-12,60,28,'#0a1126ee',8)
    label(c,p.using?'READY':tag,x,y-1,12,colors[i])
    rect(c,x-23,y+7,46,4,'#35374f',2)
    if(p.cloak)rect(c,x-23,y+7,46*p.cloak,4,p.spent?'#ff9d69':colors[i],2)
    if(p.seen>0) {
      rim(c,p.x,p.y-32,42,'#421b31',7)
      rim(c,p.x,p.y-32,42,'#ff7975',5,p.seen)
      label(c,'!',p.x,p.y-89,26,'#ffaaa0')
    }
  }
  let msg='',ink='#ffe8bf'
  const key=view.local?'Space + Enter':'Space'
  if(s.caught>2.1) {msg='Alarm!  '+s.lives+(s.lives===1?' chance left':' chances left');ink='#ff9e91'}
  else if(s.members.some(p=>p.spent&&p.threat)) {msg='Cloak recharging  •  Move out of danger';ink='#ffbc85'}
  else if(s.bypass>5)msg='Lasers cut  •  Cloaks refilled  •  Watch the guards!'
  else if(!s.bypass&&s.used!==s.phase&&switches.some(k=>occupied(s,k)))msg=s.pressure?'Hold still to cut the lasers':'Stand on both mint switches to cut the lasers'
  else if(s.phase===3)msg=atDoor(a)||atDoor(b)?'Wait for your partner on the carpet':'Diamond secured! Escape down the carpet.'
  else if(s.members.some(p=>p.seen>.07))msg=view.local?'Hold Shift or / to cloak!':'Hold Shift to cloak!'
  else if(a.using&&b.using&&s.phase<2&&a.pad===b.pad) msg='Take one seal each'
  else if(a.using&&b.using)msg=(s.phase===2?'Lifting the diamond  ':'Opening the seals  ')+floor(s.progress*100)+'%'
  else if(a.using||b.using)msg=(a.using?'P1':'P2')+' ready  •  Waiting for '+(a.using?'P2':'P1')
  else if(s.phase===2)msg='Meet at the diamond and hold '+key
  else if(s.members.some(p=>p.pad>=0))msg='Hold '+key+' together on the seals'
  else if(s.phase===0&&s.t<6)msg='Reach the gold seals  •  Stand on both mint switches to cut lasers'
  else msg=s.phase===0?'Take one gold seal each':'Find the lower pair of seals'
  const w=msg.length*9.5+44
  rect(c,640-w/2,666,w,40,'#080d24ee',15)
  label(c,msg,640,686,17,ink)
}
export function draw(c,s,view){
  const art=view.cover,t=art?(view.time||0):s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  backdrop(c)
  const guards=art?[{x:154,y:246,a:.49,w:.39,r:385},{x:1129,y:246,a:2.65,w:.39,r:385}]:patrols(s)
  const team=art?[{...thief(0),x:431,y:495},{...thief(1),x:849,y:495}]:s.members
  for(const g of guards)cone(c,g,!art&&team.some(p=>p.seen&&distance(g,p)<g.r))
  if(art){
    for(const x of [267,1013])beam(c,{x,y:173,w:0,h:469,on:true},t)
    beam(c,{x:151,y:555,w:977,h:0,on:true},t)
  }else{
    for(const b of lasers(s))beam(c,b,t)
    circuits(c,s)
    seals(c,s)
  }
  pedestal(c,s,t,art)
  for(const g of guards)guard(c,g,t,art)
  for(const [i,p] of team.entries()){
    burglar(c,p,i,t,art)
    if(s.phase===3&&!art&&i===0)jewel(c,p.x,p.y-91,.35,t)
  }
  if(!art&&s.reveal>0){
    const u=1-s.reveal/1.24
    c.save();c.globalAlpha=1-u
    for(let i=0;i<35;i++){
      const r=54+(82+i%4*19)*u,a=i*2.1+t*.5
      star(c,640+cos(a)*r,311+sin(a)*r,4+i%6,'#fff0b7')
    }
    c.restore()
  }
  for(let i=0;i<39;i++) {
    const x=40+(i*457)%1200+15*cos(t*.78+i),y=667-(i*227+t*11)%620
    circle(c,x,y,1.25+cos(i*4+t),'#ffe1a66c')
  }
  const v=c.createRadialGradient(640,371,314,640,371,729)
  v.addColorStop(0,'#10132700');v.addColorStop(1,s.caught>2.92&&!art?'#ff3151ad':'#0c0c298b')
  rect(c,0,0,1280,720,v)
  if(!art)stats(c,s,view)
  c.restore()
}
