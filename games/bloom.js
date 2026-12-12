import {TAU,clamp,mix,rand,rng,circle,rect,line,label,glow,sky} from '../lib/kit.js'

export const meta={
  id:'bloom',title:'Bloom Buddies',genre:'Party',color:'#a3eb75',
  goal:'Grow 22 flowers before the greenhouse closes in 60 seconds.',
  controls:'Move with WASD. Hold Space near soil to plant or water. Tap Shift to catch nearby beetles.',
  tip:'Grow flowers side by side for a bouquet bonus. In solo, plant seeds and your buddy will water them.',
  target:3000
}
const {cos,sin,hypot,abs,max,min,floor}=Math
const ink='#263d35', colors=['#5ff5ff','#ff819b']
const gap=(u,v)=>hypot(u.x-v.x,u.y-v.y)
const count=22
// A bed is empty, sprouting, thirsty, forming a bud, or flowering.
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,n:0,team:0,left:60,wave:6,next:1,bugs:[],beds:[],bursts:[],
    frogs:[0,1].map(i=>({x:i?863:331,y:i?463:399,dir:-1,step:0,walk:0,work:-1,focus:i?6:0,tongue:0,cd:0,u:0,v:0}))}
  for(let i=0;i<8;i++) {
    const ready=i===1||i===6
    s.beds.push({x:240+266*(i%4),y:i<4?326:537,stage:ready?2:0,crop:floor(rand(s)*5),wait:0,prog:0,by:-1,duet:false,paired:false})
  }
  return s
}
function partner(s) {
  const p=s.frogs[1]
  let q=null,best=1e5
  for(const b of s.beds)if(b.stage===2) {
    const d=gap(b,p)+(s.frogs[0].work===s.beds.indexOf(b)?240:0)
    if(d<best){best=d;q=b}
  }
  const nearby=s.bugs.some(b=>gap(p,b)<219)
  if(!q && s.bugs.length)q=s.bugs[0]
  if(!q)return {x:0,y:0,bp:nearby}
  const dx=q.x-p.x,dy=q.y-p.y
  const d=hypot(dx,dy)
  return {x:d>87?dx/d:0,y:d>87?dy/d:0,a:q.stage===2&&d<110,bp:nearby}
}
function act(s,p,u,i,dt,fx) {
  const d=hypot(u.x,u.y),k=314/max(1,d)
  p.x=clamp(p.x+u.x*k*dt,107,1173)
  p.y=clamp(p.y+u.y*k*dt,229,629)
  if(abs(u.x)>.1)p.dir=Math.sign(u.x)
  p.walk=mix(p.walk,min(1,d),dt*17)
  p.step+=min(1,d)*dt*11
  p.cd=max(0,p.cd-dt)
  p.tongue=max(0,p.tongue-dt)
  if(u.bp && !p.cd) {
    let target=-1,r=244
    s.bugs.forEach((b,j)=>{const h=gap(p,b);if(h<r){r=h;target=j}})
    if(target>=0){
      const b=s.bugs.splice(target,1)[0]
      p.u=b.x;p.v=b.y
      p.dir=b.x>p.x?1:-1
      p.cd=.72
      s.score+=55
      s.bursts.push({x:b.x,y:b.y,t:s.t,points:55})
      fx('pop',1.37,.64)
    }else{
      p.cd=.28
      p.u=p.x+p.dir*87;p.v=p.y-26
      fx('tick',1.45,.34)
    }
    p.tongue=.24
  }
  p.focus=-1
  p.work=-1
  let nearest=122
  for(const [j,b] of s.beds.entries()) {
    const r=gap(p,b)
    if((!b.stage||b.stage===2)&&r<nearest){nearest=r;p.focus=j}
  }
  if(p.focus<0||!u.a)return
  const b=s.beds[p.focus]
  if((s.solo&&i&&!b.stage)||s.bugs.some(k=>k.to===p.focus&&k.eat))return
  p.work=p.focus
  p.dir=b.x>p.x?1:-1
  b.prog+=dt/(b.stage===0?.45:.84)
  if(b.prog<1)return
  b.prog=0
  if(b.stage===0){
    b.stage=1
    b.wait=2.35
    b.by=i
    fx('pop',.87+i*.14,.68)
  }else{
    b.stage=3
    b.wait=1.15
    b.duet=b.by>=0&&b.by!==i
    fx('splash',1.27,.57)
  }
}
function grow(s,b,dt,fx) {
  if(!b.wait)return
  b.wait=max(0,b.wait-dt)
  if(b.wait)return
  if(b.stage===1) {
    b.stage=2
    fx('tick',1.6,.24)
  }else if(b.stage===3) {
    b.stage=4
    b.wait=3.9
    const mate=s.beds.find(q=>q!==b&&q.stage===4&&!q.paired&&gap(q,b)<=266)
    if(mate)b.paired=mate.paired=true
    const points=(b.duet?135:100)+(mate?45:0)
    s.score+=points
    s.n++
    if(b.duet)s.team++
    s.bursts.push({x:b.x,y:b.y-69,t:s.t,points,bouquet:!!mate,fromX:mate?.x,fromY:mate?.y})
    fx('gem',1+b.crop*.11,.66)
  }else {
    b.stage=0;b.by=-1;b.duet=false;b.paired=false;b.crop=(b.crop+1+floor(rand(s)*4))%5
  }
}
function pests(s,dt,fx) {
  s.wave-=dt
  if(s.wave<=0) {
    const choices=s.beds.map((b,i)=>i).filter(i=>s.beds[i].stage!==4&&!s.bugs.some(b=>b.to===i))
    const active=choices.filter(i=>s.beds[i].stage>0)
    const group=active.length?active:choices
    if(group.length){
      const to=group[floor(rand(s)*group.length)]
      s.bugs.push({x:rand(s)<.5?57:1223,y:240+rand(s)*367,to,eat:0,id:s.next++})
      fx('hum',1.8,.3)
    }
    s.wave=5-2.2*s.t/60+rand(s)*.9
  }
  for(let j=s.bugs.length-1;j>=0;j--) {
    const beetle=s.bugs[j],b=s.beds[beetle.to]
    const x=b.x+34-beetle.x,y=b.y-31-beetle.y
    const d=hypot(x,y)
    if(d>4){
      const v=(126+s.t*.69)*dt/d
      beetle.x+=x*v;beetle.y+=y*v
    }else{
      beetle.eat+=dt
      if(beetle.eat>=3.2){
        if(b.stage>0&&b.stage<4){
          b.stage=0;b.by=-1;b.wait=0;b.prog=0;b.duet=false
          fx('hit',.95,.52)
          s.bursts.push({x:b.x,y:b.y-35,t:s.t,points:0})
        }
        s.bugs.splice(j,1)
      }
    }
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.left=max(0,60-s.t)
  s.bursts=s.bursts.filter(e=>s.t-e.t<1)
  for(const [i,b] of s.beds.entries()){
    if(b.stage===4||!s.bugs.some(k=>k.to===i&&k.eat))grow(s,b,dt,fx)
    if(s.n>=count)break
  }
  if(s.n>=count){
    s.score+=floor(s.left*5)
    s.end={win:true,title:'In full bloom!',detail:'You grew 22 flowers, including '+s.team+' planted and watered together.'}
    return
  }
  pests(s,dt,fx)
  act(s,s.frogs[0],inputs[0],0,dt,fx)
  act(s,s.frogs[1],s.solo?partner(s):inputs[1],1,dt,fx)
  if(!s.left)s.end={win:false,title:'Sunset',detail:'You grew '+s.n+' of 22 flowers before closing time.'}
}

const petals=[['#ff668d','#ffc3c1'],['#ffab23','#ffe964'],['#8a6feb','#d6aaff'],['#fff0c9','#fffef7'],['#ee5738','#ff9565']]
const paths=new Map()
function art(c,d,f,b,w=2){
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function place(c,x,y,k=1,r=0) {c.save();c.translate(x,y);c.rotate(r);c.scale(k,k)}
function oval(c,x,y,w,h,f,r=0,b,l=2) {
  c.beginPath();c.ellipse(x,y,w,h,r,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
}
function grad(c,y,h,...v){
  const g=c.createLinearGradient(0,y,0,h)
  v.forEach((f,i)=>g.addColorStop(i/(v.length-1),f))
  return g
}
function leaf(c,x,y,r,k) {
  place(c,x,y,k,r)
  art(c,'M0 0 Q-9 -30 39 -33 Q39 6 0 0','#298454','#226949',2.4)
  art(c,'M0 0 Q-9 -30 39 -33 Q18 -7 0 0','#8dce5e')
  art(c,'M0 0 L28 -24',null,'#b1e36f',2.1)
  c.restore()
}
function blossom(c,x,y,n,k,t,face=true) {
  place(c,x,y,k,.13*sin(t*2.9+n))
  const [a,b]=petals[n]
  for(let i=0;i<9;i++) {
    place(c,0,0,1,i*TAU/9)
    oval(c,0,-25,13,20,a,0,'#94415c',1.7)
    oval(c,0,-29,10,14,b)
    oval(c,2,-34,3,6,'#fff8dd8e')
    c.restore()
  }
  circle(c,0,0,22,'#f4a22f','#a14e32',2)
  circle(c,0,-3,19,'#ffdf55')
  if(face){
    for(const d of [-1,1]){
      oval(c,9*d,-3,2.6,4,'#653035')
      oval(c,13*d,5,3.6,2,'#ff8e62')
    }
    art(c,'M-4 4 Q0 11 4 4',null,'#653035',2)
  }
  c.restore()
}
function pot(c,x,y,k) {
  place(c,x,y,k)
  oval(c,0,31,95,23,'#344f4833')
  art(c,'M-87 0 L-75 29 Q-68 53 0 53 Q68 53 75 29 L87 0Z',grad(c,0,52,'#934331','#e57945'),'#753f38',3)
  art(c,'M-77 13 Q-5 48 77 13 L75 22 Q0 60 -75 23Z','#ffa662')
  for(const u of [-39,0,39])oval(c,u,34-u*u*.004,5,7,'#ffbd71',.74)
  oval(c,0,6,94,30,'#cc603f',0,'#703e31',3)
  oval(c,0,0,94,29,'#ffac66',0,'#79382b',2.7)
  oval(c,0,0,81,21,'#683622')
  oval(c,0,3,79,18,'#8c4b2c')
  for(let i=0;i<18;i++)oval(c,cos(i*7)*63,sin(i*11)*9+4,3+i%3,1.8,i%2?'#5f3426':'#b4733d')
  c.restore()
}
function vine(c,x,y,k,seed) {
  place(c,x,y,k)
  line(c,-23,12,0,-103,'#a57040',2.5)
  line(c,23,12,0,-103,'#a57040',2.5)
  art(c,'M-38 0 L-25 32 Q0 40 25 32 L38 0Z','#b85c3b','#6a4336')
  rect(c,-41,-5,82,14,'#ed9550',6)
  for(let i=0;i<10;i++){
    const a=TAU*i/10
    oval(c,cos(a)*26,-5+sin(a)*12,24,12,i%2?'#328463':'#75bf5f',a*.7)
  }
  for(let i=0;i<4;i++)blossom(c,31*sin(i*8),-9+13*cos(i*6.7),floor((i+seed)%5),.34,i,false)
  for(const d of [-1,1])for(let i=0;i<6;i++){
    const u=d*(33+sin(i)*5)
    line(c,u,10+i*9,u,20+i*9,'#237353',2)
    oval(c,u,13+i*9,5,10,i%2?'#2c8a59':'#60b84d',i%2?.62:-.62)
  }
  c.restore()
}
let scene
function greenhouse(c) {
  const r=rng(1041)
  sky(c,'#78d9ea','#fff7ae')
  for(let i=0;i<17;i++)oval(c,r()*1280,68+r()*70,48+r()*85,19+r()*24,'#fffbdb')
  for(let i=0;i<70;i++)circle(c,r()*1280,205+r()*34,28+r()*57,i%2?'#a6d97a':'#86c867')
  for(let x=-100;x<1400;x+=184){
    line(c,x,198,x,48,'#487f72',11)
    line(c,x,198,x,48,'#afdec1',6)
    line(c,x,48,x-65,-2,'#477d71',11)
    line(c,x,48,x-65,-2,'#baf0d8',6)
  }
  for(const y of [48,132,182]){
    rect(c,0,y,1280,11,'#4b826c')
    rect(c,0,y,1280,5,'#a9ddbd')
  }
  rect(c,0,194,1280,526,grad(c,194,720,'#dfcd9a','#fae4bd','#e4b987'))
  for(let j=0;j<6;j++){
    const y=199+j*91
    for(let i=-1;i<11;i++){
      const x=i*126+j%2*63
      rect(c,x,y,124,88,(i+j)%2?'#f9dbab':'#f7e7bd',9)
      rect(c,x+7,y+3,109,4,'#fff7d874',2)
      for(let n=0;n<5;n++)oval(c,x+8+r()*97,y+6+r()*75,1+r()*5,1.8,'#c89a6054')
    }
  }
  for(let i=0;i<9;i++){
    const x=i*176
    place(c,x,46)
    art(c,'M-55 0 H42 L-81 667 H-242Z',grad(c,0,630,'#fffbe655','#fffce117'))
    c.restore()
  }
  rect(c,0,178,1280,28,'#8e5134')
  rect(c,0,175,1280,19,'#d98c46')
  rect(c,0,174,1280,5,'#ffca79')
  for(let i=0;i<20;i++) {
    const x=i*71
    if(x>385&&x<932)continue
    for(let j=0;j<4;j++)leaf(c,x,175,(r()-.7)*2,.5+r()*.5)
  }
  for(const x of [97,298,970,1198])vine(c,x,89,.93,x)
  for(const x of [0,1280]){
    place(c,x,0)
    if(x)c.scale(-1,1)
    rect(c,0,176,66,540,'#9f6a42',10)
    rect(c,3,177,51,543,'#74432c',5)
    for(let i=0;i<30;i++){
      const y=189+18*i
      leaf(c,17,y,r()*1.76-1,.65+r()*.77)
      if(i%4===0)blossom(c,21+13*r(),y,i%5,.48,i,false)
    }
    c.restore()
  }
  for(let i=0;i<37;i++)leaf(c,i*37,736,r()*1.5-1,.64+r()*.89)
}
function background(c) {
  if(!scene){
    scene=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):document.createElement('canvas')
    scene.width=1280;scene.height=720
    greenhouse(scene.getContext('2d'))
  }
  c.drawImage(scene,0,0)
}
function drop(c,x,y,k) {
  place(c,x,y,k)
  art(c,'M0 -16 C-4 -10 -12 -3 -12 4 A12 12 0 0 0 12 4 Q12 -2 0 -16Z','#39c9ff','#1b678f',2)
  oval(c,-4,2,2.4,5,'#dfffff',.39)
  c.restore()
}
function garden(c,b,t,hover) {
  const {x,y,stage}=b
  if(hover>=0)oval(c,x,y+17,102,50,colors[hover]+'66',0,ink,2)
  pot(c,x,y,1)
  if(stage>0) {
    const h=stage===1?14+17*(1-b.wait/2.35):stage===2?31:stage===3?31+46*(1-b.wait/1.15):77
    const u=x+sin(t*2.5+x)*5
    line(c,x,y+2,u,y-h,'#216940',9)
    line(c,x-1,y+2,u-1,y-h,'#65b248',5)
    const k=min(1,h/43)
    leaf(c,x+1,y-h*.28,.16,k*1.13)
    c.save();c.translate(x,y);c.scale(-1,1)
    leaf(c,0,-h*.37,-.03,k)
    c.restore()
    if(stage===3)oval(c,u,y-h,15,20,petals[b.crop][0],.1,ink,1.8)
    if(stage===4)blossom(c,u,y-h,b.crop,1+max(0,b.wait-3.5)*.49,t)
  }
  if(!stage||stage===2){
    const v=y-(stage?64:7)+sin(t*3+x)*3
    circle(c,x,v,20,'#fff8d9',ink,2)
    if(stage)drop(c,x,v,.78)
    else {
      oval(c,x-2,v+4,6.5,10,'#be7732',.58,'#7b422c',1.7)
      leaf(c,x-1,v-2,.09,.34)
    }
  }
  if(b.prog){
    rect(c,x-48,y+41,96,13,ink,7)
    rect(c,x-44,y+44,88*b.prog,7,'#a0ff9a',4)
  }
}
function frog(c,p,i,k,t) {
  const rise=abs(sin(p.step))*p.walk*9+sin(t*3+i)*1.4
  const skin=i?'#8ee376':'#86dfac', color=colors[i]
  place(c,p.x,p.y,k)
  oval(c,0,31,40,11,'#744e364f')
  c.translate(0,-rise)
  c.scale(p.dir,1)
  for(const d of [-1,1]){
    oval(c,23*d,25+d*sin(p.step)*p.walk*7,15,8,skin,-d*.13,ink,2.5)
  }
  oval(c,0,10,25,22,skin,0,ink,3)
  oval(c,0,15,18,16,'#ffffcc')
  art(c,'M-22 7 Q0 19 22 7 L22 23 Q0 40 -22 22Z',i?'#d85a87':'#199ba3',ink,2)
  for(const d of [-1,1]){
    line(c,15*d,5,11*d,17,color,6)
    circle(c,11*d,17,2.6,'#fff5a2')
  }
  oval(c,0,-13,37,26,skin,0,ink,3)
  oval(c,0,-4,31,16,'#f6ffcf')
  for(const d of [-1,1]){
    circle(c,20*d,-31,16,skin,ink,2.8)
    circle(c,20*d,-31,12,'#fffce0')
    if((t+i*1.4)%3.6<.14)line(c,20*d-6,-31,20*d+6,-31,ink,3)
    else{
      oval(c,20*d+1,-31,6,8,ink)
      circle(c,20*d-1,-34,2.6,'white')
    }
    oval(c,d*25,-10,7,4,'#ff9a87')
  }
  art(c,'M-12 -8 Q0 3 12 -8',null,ink,2.7)
  for(const u of [-4,4])circle(c,u,-14,1.5,'#33774e')
  // Straw hats carry each player's ribbon and a tiny matching blossom.
  place(c,-4,-46,1,-.09)
  art(c,'M-23 0 Q-24 -23 0 -23 Q24 -23 23 0Z','#ffe18a',ink,2.4)
  rect(c,-23,-11,46,9,color,3)
  oval(c,0,0,37,6,'#e6aa4d',0,ink,2.4)
  oval(c,0,-2,35,3,'#ffdf85')
  blossom(c,-23,-9,i?0:3,.25,0,false)
  c.restore()
  oval(c,-24,11,9,7,skin,.38,ink,2)
  place(c,29,9,1,p.work>=0?.3+sin(t*9)*.17:-.2)
  circle(c,-7,8,11,null,ink,3)
  art(c,'M4 2 L26 -10 L29 -5 L12 14Z',color,ink,2)
  rect(c,-6,-3,22,22,ink,5)
  rect(c,-4,-1,18,17,color,3)
  rect(c,-1,1,4,9,'#fffacd95',2)
  line(c,24,-12,31,-4,ink,4)
  c.restore()
  oval(c,20,14,8,6,skin,-.42,ink,2)
  c.restore()
}
function bug(c,b,t,k=1) {
  place(c,b.x,b.y+sin(t*12+b.id)*3,k)
  oval(c,0,29,21,5,'#572e2b30')
  for(const d of [-1,1]){
    oval(c,20*d,-5,8,16,'#ebffffd6',d*(.7+.33*sin(43*t)),ink,1.8)
    line(c,8*d,-10,16*d,-23,ink,2.7)
    circle(c,16*d,-23,3,ink)
  }
  oval(c,0,3,19,19,'#e83956',0,ink,2.5)
  circle(c,-9,11,3.7,ink);circle(c,8,15,3.2,ink)
  oval(c,0,-5,17,13,'#45283c')
  for(const d of [-1,1])oval(c,7*d,-6,4,2.7,'#fff1ad',-d*.46)
  if(b.eat) {
    rect(c,-27,-43,54,10,ink,4)
    rect(c,-24,-40,48*(1-b.eat/3.2),4,'#ff6175',3)
  }
  c.restore()
}
function action(c,s,p,i) {
  if(p.work>=0){
    const b=s.beds[p.work]
    const x=p.x+51*p.dir
    for(let j=0;j<6;j++){
      const u=(s.t*2.8+j/6)%1
      const y=mix(p.y,b.y-4,u)-sin(u*Math.PI)*30
      circle(c,mix(x,b.x,u)+sin(j*4)*7,y,3.6,b.stage?'#49c9ff':'#edba58','#ffffdc',1.3)
    }
  }
  if(p.tongue) {
    const z=sin(p.tongue/.24*Math.PI)
    const x=mix(p.x,p.u,z),y=mix(p.y-8,p.v,z)
    line(c,p.x,p.y-8,x,y,'#8c2d54',8)
    line(c,p.x,p.y-8,x,y,'#ff829f',5)
    circle(c,x,y,6,'#ff829f')
  }
  rect(c,p.x-19,p.y+38,38,20,ink,10)
  label(c,s.solo&&i?'AI':'P'+(i+1),p.x,p.y+48,13,colors[i])
}
function hud(c,s,view) {
  rect(c,21,15,258,50,ink,24)
  blossom(c,50,40,1,.38,s.t,false)
  label(c,s.n+' / 22',114,41,21,'#ffffdb')
  line(c,171,26,171,54,'#87a579',1)
  label(c,Math.ceil(s.left)+'s',223,41,21,s.left<12?'#ff9477':'#c2ffb8')
  let msg=''
  if(s.bugs.length) msg=view.local?'Shift or /   •   Catch nearby beetles':'Shift   •   Catch nearby beetles'
  else if(s.t<7)msg=view.local?'Hold Space or Enter to plant and water':'Hold Space by a seed or water drop'
  if(msg) {
    const w=msg.length*9+36
    rect(c,640-w/2,122,w,40,ink,20)
    label(c,msg,640,142,17,'#fff3cd')
  }
  for(const e of s.bursts) {
    const a=s.t-e.t
    c.save()
    c.globalAlpha=clamp(2-2*a,0,1)
    if(e.points)for(let i=0;i<11;i++){
      const r=22+64*(1-(1-a)**3)
      oval(c,e.x+cos(i*4)*r,e.y+sin(i*4)*r+a*a*50,3.5,7,i%2?'#fff0b5':'#ffad79',i+a*8)
    }
    if(e.bouquet)for(let j=0;j<7;j++){
      const f=clamp(a*1.8-j*.076,0,1)
      const x=mix(e.fromX,e.x,f),y=mix(e.fromY-69,e.y,f)-54*sin(f*Math.PI)
      oval(c,x,y,3,7,j%2?'#fff1a7':'#ff9890',j+6*f)
    }
    const msg=e.points?(e.bouquet?'BOUQUET  ':e.points===135?'TEAM  ':'')+'+'+e.points:'Nibbled!'
    const w=msg.length*11+22
    rect(c,e.x-w/2,e.y-64-43*a,w,29,ink,14)
    label(c,msg,e.x,e.y-49-43*a,17,e.points?'#ffef94':'#ffac9a')
    c.restore()
  }
}
export function draw(c,s,view) {
  const t=view.cover?(view.time||2):s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  background(c)
  if(view.cover){
    pot(c,640,536,2.35)
    for(const [x,y,n,k] of [[533,371,0,1.62],[749,387,2,1.76],[645,248,1,2.47]]){
      line(c,640,534,x,y,'#28754d',19)
      leaf(c,x-22,y+106,.47,1.86)
      blossom(c,x,y,n,k,t)
    }
    for(const i of [0,1]) {
      frog(c,{x:i?1003:277,y:477,dir:i?-1:1,walk:0,step:0,work:1},i,3.48,t)
      for(let j=0;j<5;j++)drop(c,(i?793:487)+(i?-1:1)*15*j,486+8*j,.51+j*.04)
    }
    bug(c,{x:879,y:202,id:1},t,1.55)
    for(let i=0;i<15;i++)blossom(c,93*i,701+sin(i*4)*16,i%5,1.4,t,false)
  }else{
    s.beds.forEach((b,i)=>garden(c,b,t,s.frogs.findIndex(p=>p.focus===i)))
    const [a,b]=s.frogs
    const d=max(0,92-gap(a,b))*.47
    for(const i of a.y>b.y?[1,0]:[0,1]){
      const p={...s.frogs[i],x:s.frogs[i].x+(a.x<b.x?1:-1)*(i?d:-d)}
      frog(c,p,i,1,t)
      action(c,s,p,i)
    }
    for(const b of s.bugs)bug(c,b,t)
    hud(c,s,view)
  }
  c.restore()
}
