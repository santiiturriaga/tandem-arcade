import {TAU,clamp,mix,rand,rng,circle,rect,line,label,glow,sky} from '../lib/kit.js'

export const meta={
  id:'fireflies',title:'Firefly Pact',genre:'Puzzle',color:'#c8aeff',
  goal:'Free the fireflies in four glades before dawn.',
  controls:'Fly with WASD. Stretch your loop around fireflies and tap Space to free them. Shift calms nearby thorns.',
  tip:'Tap Shift together to draw nearby fireflies into your loop. Catch the moon moth with a firefly for three extra seconds.',
  target:2750
}
const {cos,sin,atan2,hypot,min,max,abs,floor}=Math
const tones=['#6df6ff','#ff8998']
const separation=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function drift(m,t){
  const a=m.phase+t*.93
  m.x=m.x0+106*sin(a)
  m.y=m.y0+63*sin(a*2)
}
function shape(s) {
  const [a,b]=s.p
  const d=separation(a,b)
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:d/2+25,h:clamp(d*.31+22,40,133),angle:atan2(b.y-a.y,b.x-a.x)}
}
function inside(loop,f) {
  const x=f.x-loop.x,y=f.y-loop.y,u=cos(loop.angle),v=sin(loop.angle)
  return ((x*u+y*v)/loop.r)**2+((y*u-x*v)/loop.h)**2<=1
}
function glade(s) {
  s.stage++
  s.spawn=s.t
  s.pull=0
  s.next=0
  const slots=[0,1,2,3,4,5,6,7,8,9,10,11]
  s.fire=[]
  s.thorns=[]
  for(let i=0;i<2*s.stage+2;i++) {
    // Two opening fireflies already sit inside the ribbon.
    const slot=slots.splice(s.stage===1 && i<2?5:floor(rand(s)*slots.length),1)[0]
    const x=232+slot%4*272+(rand(s)-.5)*114
    const y=184+floor(slot/4)*186+(rand(s)-.5)*65
    const f={x,y,x0:x,y0:y,phase:rand(s)*TAU}
    if(i<3+s.stage) s.fire.push(f)
    else s.thorns.push({...f,sleep:0})
  }
  // Keep the figure eight within reach of a firefly without rerolling the glade.
  const f=s.fire[(s.stage-1)%s.fire.length]
  s.moth={x0:clamp(f.x0+(f.x0<640?117:-117),191,1089),y0:clamp(f.y0-73,181,533),phase:f.phase}
  drift(s.moth,0)
}
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,stage:0,air:62,total:0,flash:0,error:0,best:0,bursts:[],
    p:[370,910].map((x,i)=>({x,y:372,vx:0,vy:0,dir:i?-1:1,cool:0}))}
  glade(s)
  return s
}
function guide(s) {
  const [a,p]=s.p
  const f=s.fire.reduce((q,f)=>!q||separation(a,f)<separation(a,q)?f:q,null)
  if(!f||!s.started) return {x:0,y:0}
  const m=108/max(40,separation(a,f))
  const x=f.x+(f.x-a.x)*m-p.x, y=f.y+(f.y-a.y)*m-p.y
  const d=max(64,hypot(x,y))
  return {x:x/d,y:y/d,bp:a.cool>2.6||s.thorns.some(k=>!k.sleep && separation(k,p)<174&&inside(shape(s),k))}
}
function fly(s,p,u,i,dt,fx) {
  const k=(s.solo && i?378:316)/max(1,hypot(u.x,u.y))
  p.vx=mix(p.vx,k*u.x,dt*14)
  p.vy=mix(p.vy,k*u.y,dt*14)
  p.x=clamp(p.x+p.vx*dt,69,1211)
  p.y=clamp(p.y+p.vy*dt,108,625)
  p.dir=Math.sign(s.p[1-i].x-p.x)||p.dir
  p.cool=max(0,p.cool-dt)
  if(u.bp&&!p.cool) {
    p.cool=3
    s.bursts.push({x:p.x,y:p.y,t:s.t,kind:i?'rose':'blue'})
    for(const k of s.thorns) if(separation(p,k)<=224) k.sleep=3.6
    fx('hum',1.3+i*.3,.55)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end) return
  s.flash=max(0,s.flash-dt)
  s.error=max(0,s.error-dt)
  s.bursts=s.bursts.filter(a=>s.t-a.t<.93)
  if(!s.next) s.air=max(0,s.air-dt)
  if(s.moth)drift(s.moth,s.t-s.spawn)
  const u=inputs[0]
  if(u.x || u.y || u.ap || u.bp) s.started=true
  for(const f of s.fire) {
    const a=f.phase+(s.t-s.spawn)*(.55+s.stage*.15)
    f.x=f.x0+sin(a)*37
    f.y=f.y0+cos(1.41*a)*31
  }
  for(const k of s.thorns) {
    k.sleep=max(0,k.sleep-dt)
    const a=k.phase+(s.t-s.spawn)*.8
    k.x=k.x0+cos(a)*28
    k.y=k.y0+sin(1.7*a)*32
  }
  fly(s,s.p[0],u,0,dt,fx)
  fly(s,s.p[1],s.solo?guide(s):inputs[1],1,dt,fx)
  s.pull=max(0,s.pull-dt)
  if(!s.next&&s.p.every(p=>p.cool>2.6)&&s.p.some(p=>p.cool===3)){
    s.pull=1.65
    fx('keys',1.42,.67)
  }
  if(s.pull){
    const l=shape(s)
    // Pull in a band just outside the ribbon. Moving the loop can sweep up a second cluster.
    const band={...l,r:l.r+145,h:l.h+145}
    for(const f of s.fire)if(inside(band,f)&&!inside({...l,r:l.r*.8,h:l.h*.8},f)){
      const k=min(1,dt*184/max(1,separation(f,l)))
      const dx=(l.x-f.x)*k,dy=(l.y-f.y)*k
      f.x0+=dx;f.y0+=dy;f.x+=dx;f.y+=dy
    }
  }
  if(!s.next&&!s.flash&&!s.error&&(u.ap||(!s.solo&&inputs[1].ap))) {
    const ring=shape(s)
    const targets=s.fire.filter(f=>inside(ring,f))
    const n=targets.length
    const moon=s.moth&&inside(ring,s.moth)
    if(!n || !moon&&s.thorns.some(k=>!k.sleep&&inside(ring,k))) {
      s.error=.26
      fx('tick',.85,.48)
    } else {
      s.flash=.33
      if(moon){
        s.air+=3
        for(const k of s.thorns)k.sleep=3.6
        s.bursts.push({x:s.moth.x,y:s.moth.y,t:s.t,kind:'moon'})
        s.moth=null
        fx('keys',1.75,.67)
      }
      s.fire=s.fire.filter(f=>!inside(ring,f))
      for(const f of targets) s.bursts.push({x:f.x,y:f.y,t:s.t,kind:'star'})
      const points=100*n+65*(n-1)
      s.bursts.push({x:ring.x,y:ring.y,t:s.t,kind:'points',n,points})
      s.total+=n
      s.best=max(s.best,n)
      s.score+=points
      fx(n===1?'gem':'bell',1+.16*n,.83)
      if(!s.fire.length) s.next=s.t+1.15
    }
  }
  if(s.next && s.t>=s.next) {
    if(s.stage===4) {
      const bonus=floor(s.air*12)
      s.score+=bonus
      s.end={win:true,title:'The forest wakes!',detail:'All 22 fireflies freed, with '+s.best+' in your biggest loop and +'+bonus+' for time.'}
    } else {
      glade(s)
      fx('jump',1.5,.55)
    }
  }
  if(!s.air&&!s.next&&!s.end) s.end={win:false,title:'Daybreak',detail:'Your pact freed '+s.total+' of 22 fireflies.'}
}

const paths=new Map()
function trace(c,d,f,stroke,w=2) {
  let p=paths.get(d)
  if(!p) {p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
}
function place(c,x,y,k=1,h=k,a=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,h)
}
function oval(c,x,y,w,h,f,a=0) {
  c.beginPath()
  c.ellipse(x,y,w,h,a,0,TAU)
  c.fillStyle=f
  c.fill()
}
function shade(c,y,h,...tones) {
  const g=c.createLinearGradient(0,y,0,h)
  tones.forEach((q,i)=>g.addColorStop(i/(tones.length-1),q))
  return g
}
function shine(c,x,y,r,color) {
  c.save()
  c.globalCompositeOperation='lighter'
  glow(c,x,y,r,color)
  c.restore()
}
function spark(c,x,y,r,tint) {
  place(c,x,y,r)
  trace(c,'M0 -1 Q.08 -.12 .75 0 Q.08 .1 0 1 Q-.08 .13 -.75 0 Q-.09 -.1 0 -1',tint)
  c.restore()
}
function fern(c,x,y,k,angle,color) {
  place(c,x,y,k,k,angle)
  trace(c,'M0 0 Q-8 -31 10 -70',null,color,1.8)
  for(let i=0;i<7;i++) for(const d of [-1,1]) {
    const r=12-i*1.2
    oval(c,9*(i/6)**2-3+d*r*.7,-7-i*8,r,3,color,-d*.58)
  }
  c.restore()
}
function mushroom(c,x,y,k,f) {
  place(c,x,y,k)
  shine(c,0,-28,46,f+'88')
  trace(c,'M-5 1 Q2 -19 -4 -32 L6 -34 Q8 -16 4 1Z',shade(c,0,-27,'#153d52','#ebded3'))
  oval(c,0,-29,21,7,'#fbe5dc')
  trace(c,'M-23 -30 C-15 -55 13 -59 23 -30 Q3 -23 -23 -30Z',shade(c,-56,-25,f,'#974eb0'))
  oval(c,-8,-40,4,2.5,'#ffedcc',-.6)
  circle(c,8,-37,2,'#fffed9')
  c.restore()
}
let woods
function forest(c) {
  const R=rng(12551)
  sky(c,'#37245f','#28536e')
  rect(c,0,0,1280,720,shade(c,0,720,'#201443','#474282','#6295a1','#22576d','#092341'))
  shine(c,851,144,355,'#b4dfea99')
  for(let i=0;i<210;i++) circle(c,1280*R(),440*R(),R()*1.65,'#efeeff8f')
  for(let row=0;row<3;row++) {
    const col=['#41447352','#26316172','#13264e95'][row]
    for(let i=0;i<20-row*4;i++) {
      let x=R()*1400-60
      if(abs(x-850)<110)x-=217
      place(c,x,543+row*44,((R()+.65)*(.5+row*.19))*(i%2?-1:1),1,R()*.12-.06)
      trace(c,'M-47 0 Q-22 -25 -16 -142 L-23 -326 L-89 -403 L-21 -350 L-28 -710 L14 -710 L2 -405 L124 -564 L8 -370 L20 -250 L87 -324 L17 -226 Q6 -39 54 0Z',col)
      for(let j=0;j<6;j++)oval(c,R()*188-94,-520+R()*135,58+R()*96,49+R()*57,col)
      c.restore()
    }
    for(let i=0;i<50;i++) {
      const x=R()*1280, y=549+row*47+R()*44
      oval(c,x,y,54+R()*103,54+R()*46,col)
    }
  }
  const lunar=rng(718)
  shine(c,812,126,204,'#a3dfff80')
  shine(c,812,126,89,'#d8f9ffbe')
  circle(c,812,126,49,'#fffce5')
  for(let i=0;i<12;i++) {
    const a=lunar()*TAU,r=lunar()*36
    circle(c,812+cos(a)*r,126+sin(a)*r,3+lunar()*7,'#bec5cf4d')
  }
  for(let i=0;i<63;i++) spark(c,130+lunar()*930,58+lunar()*182,1+lunar()*4,'#dedfff90')
  rect(c,0,293,1280,380,shade(c,293,673,'#85dac000','#369ba957','#081c3a'))
  for(let i=0;i<13;i++) {
    const x=671+R()*412
    place(c,x,92,R()*1.4+.4,1)
    trace(c,'M-22 0 L18 0 L-244 514 L-396 514Z',shade(c,0,514,'#d9fcff1b','#87e8ff00'))
    c.restore()
  }
  for(const d of [-1,1]) {
    place(c,d===1?0:1280,0,d,1)
    trace(c,'M-6 -20 H219 Q110 84 133 194 C197 116 331 160 420 53 Q357 153 247 165 Q125 197 113 303 Q69 502 197 581 L282 632 Q127 600 72 557 L-5 616Z','#102340')
    trace(c,'M0 0 H109 Q27 152 70 277 Q66 192 194 146 C107 183 67 347 90 465 Q118 565 198 619 Q101 597 71 555 L0 668Z','#091631')
    trace(c,'M96 534 C64 465 65 345 84 276 Q40 365 96 534 M118 151 Q124 102 153 64 Q100 99 118 151 M101 315 Q114 212 205 169 Q95 195 101 315','#27515d')
    for(let i=0;i<30;i++) {
      const x=R()*675,y=75-x*.13+R()*54
      oval(c,x,y-53,44+R()*65,35+R()*44,i<12?'#123248':'#07152d')
      if(i%3===0){
        let u=x
        for(let j=0;j<4+R()*11;j++){
          const v=u+sin(j)*3
          line(c,u,y+j*9,v,y+j*9+10,'#102a39',2)
          oval(c,v+(j%2?4:-4),y+j*9+8,4,9,j%2?'#164e52':'#176158',j%2?.68:-.68)
          u=v
        }
      }
    }
    for(let i=0;i<14;i++) {
      const x=R()*80,y=164+R()*340
      oval(c,x,y,19,6,'#284956')
      oval(c,x,y-3,18,4,'#438881')
    }
    c.restore()
  }
  for(let j=0;j<3;j++) for(let i=0;i<=55;i++) {
    const x=i*24,y=648+sin(i*.4)*13-abs((x-640)/640)**3*112+36*j+R()*18
    oval(c,x,y,42,41,['#184859','#0d333f','#07192c'][j])
    oval(c,x,y-30,36,13,['#347562','#17605b','#0b3d43'][j])
    if(R()>.32) fern(c,x,y-24,.35+R()*.62,R()*2-1,['#37826e','#1d6e61','#0f4749'][j])
  }
  for(const d of [0,1]) {
    place(c,d?1280:0,0,d?-1:1,1)
    for(const [x,y,k] of [[96,589,1.45],[149,602,.84],[230,644,.56],[338,674,.72],[276,657,1.24],[67,616,.7]]) {
      mushroom(c,x,y,k,d?'#80b8ff':'#eea1ea')
    }
    for(let i=0;i<29;i++) fern(c,i*21,724,.5+R()*2,R()*2-1,'#06162b')
    c.restore()
  }
  for(let i=0;i<210;i++){
    const x=R()*1280,y=610+R()*132-abs((x-640)/640)**2*106
    circle(c,x,y,R()*2.4,'#69fad579')
  }
}
function paint(c,t) {
  if(!woods) {
    woods=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):document.createElement('canvas')
    woods.width=1280;woods.height=720
    forest(woods.getContext('2d'))
  }
  c.drawImage(woods,0,0)
  for(let i=0;i<67;i++){
    const x=22+(i*167)%1240+sin(i+t*.51)*12, y=138+(i*261)%520+sin(3*i+t*.8)*15
    circle(c,x,y,1.5+sin(i+t*2.1),i%2?'#98f6c580':'#ffe5a478')
  }
}
function spirit(c,p,i,t,k) {
  const skin=i?'#ffdc83':'#fffde9', dark=i?'#e9834a':'#88cbd5', accent=tones[i]
  const rise=sin(t*3+i)*3
  place(c,p.x,p.y+rise,p.dir*k,k,p.vx*.00047)
  shine(c,0,0,68,skin+'76')
  const coat=shade(c,-37,28,skin,skin,dark)
  place(c,-13,17,1,1,.14*sin(5*t+i))
  trace(c,'M8 -4 Q-9 4 -18 -2 Q-33 -11 -46 -1 C-29 2 -29 18 -13 15 Q7 15 8 -4',coat)
  trace(c,'M-42 -1 Q-22 -9 -15 6 Q-9 14 -2 9 Q-12 20 -24 7 Q-30 1 -42 -1',skin)
  c.restore()
  oval(c,0,14,16,18,coat)
  for(const d of [-1,1])oval(c,d*9,28+sin(6*t)*d*2,5,7,skin,-.45*d)
  trace(c,'M-8 15 Q-24 2 -39 11 L-34 16 L-42 21 Q-29 12 -12 21Z',i?'#d7406d':'#299bbd')
  oval(c,0,13,18,7,accent)
  circle(c,9,17,4,'#c37935')
  circle(c,9,16,3,'#ffef98')
  trace(c,'M-24 -12 Q-31 -27 -26 -41 Q-16 -40 -9 -26 Q0 -29 9 -26 Q17 -39 25 -40 Q30 -23 25 -11 C33 10 11 16 -2 15 Q-33 13 -24 -12Z',coat)
  for(const d of [-1,1]){
    place(c,0,0,d,1)
    trace(c,'M15 -24 Q17 -31 23 -34 Q25 -27 22 -19Z',i?'#ed9565':'#eeb4b1')
    oval(c,14+d*3,4,5,2.6,'#fa9c8b')
    if((t+i*1.8)%4<.13)line(c,8+d*3,-5,12+d*3,-5,'#352e44',2.6)
    else {
      oval(c,10+d*3,-5,3.2,5.2,'#252439')
      circle(c,10+d*3,-7,1.2,'#ffffff')
    }
    c.restore()
  }
  trace(c,'M-1 0 Q1 4 4 1 Q7 4 9 0',null,'#493445',1.4)
  place(c,0,-26,1,1,sin(t*4)*.13)
  trace(c,'M0 0 Q-5 -16 -18 -11 Q-14 -1 0 0 M0 0 Q0 -12 14 -14 Q14 -3 0 0',i?'#fc876d':'#61dfa9')
  spark(c,0,0,6,'#fffac4')
  c.restore()
  c.restore()
  if(p.cool) {
    circle(c,p.x,p.y+rise,39,null,'#182a49',4)
    c.beginPath();c.arc(p.x,p.y+rise,39,-TAU/4,-TAU/4+TAU*(1-p.cool/3))
    c.strokeStyle=accent;c.lineWidth=3;c.stroke()
  }
}
function firefly(c,f,t,lit,k) {
  place(c,f.x,f.y,k,k,sin(t*4+f.phase)*.12)
  shine(c,0,4,lit?70:52,lit?'#ffcb189c':'#ffd03184')
  for(const d of [-1,1]){
    const a=sin(t*23+f.phase)*.38
    oval(c,d*13,-5,6,13,'#fbfbd6dc',d*(.75+a))
    oval(c,d*12,5,8,4,'#edffefbb',-d*.5)
    line(c,4*d,-12,9*d,-18,'#ffcc72',1.5)
    circle(c,9*d,-18,2,'#fffca3')
  }
  oval(c,0,4,10,14,shade(c,-3,17,'#ff921b','#ffdb33','#ffffa9'))
  oval(c,0,-7,10,9,'#492e42')
  for(const d of [-1,1]) oval(c,d*4,-7,1.6,2.7,'#fffddc')
  oval(c,0,10,7,6,'#fffeae')
  if(lit) {
    circle(c,0,0,28+sin(t*4+f.phase)*2,null,'#fffab1',1.6)
    spark(c,21,-20,7,'#fffdce')
  }
  c.restore()
}
function moonMoth(c,m,t,lit){
  for(let j=1;j<10;j++){
    const a=m.phase+(t-j*.063)*.93
    spark(c,m.x0+106*sin(a),m.y0+63*sin(a*2),7-j*.6,j%2?'#adfaff':'#c5a9ff')
  }
  place(c,m.x,m.y,1,1,.19*sin(t*3))
  shine(c,0,0,65,lit?'#7af8ffdc':'#6a70ffb5')
  if(lit)circle(c,0,0,34+sin(t*4)*3,null,'#9dfcff',2)
  for(const d of [-1,1]){
    place(c,0,0,d*(.78+.23*cos(t*13)),1)
    trace(c,'M2 2 Q24 -2 19 15 Q13 25 9 25 L8 17 Q-1 15 2 2','#9a85ff','#f2eaff',1.8)
    trace(c,'M1 5 Q1 -19 29 -23 Q33 -4 17 4 Q11 7 1 5','#51c8ed','#d5ffff',2)
    trace(c,'M3 3 Q8 -10 24 -17 Q19 -4 3 3','#5c72ce')
    circle(c,17,-6,4,'#e9ffff')
    line(c,0,-6,7,-17,'#e4f8ff',1.6)
    c.restore()
  }
  oval(c,0,1,4,12,'#efffff')
  spark(c,0,-8,8,'#fff')
  c.restore()
}
function thorn(c,f,t,blocks) {
  const tint=f.sleep?'#9ce7d1':'#ff607e'
  place(c,f.x,f.y)
  if(f.sleep)c.globalAlpha=.46
  shine(c,0,0,51,tint+'65')
  if(blocks)circle(c,0,0,32+sin(t*7)*3,null,tint,2)
  for(let i=0;i<9;i++) {
    place(c,0,0,1,1,i*TAU/9+t*.35)
    trace(c,'M-8 -12 Q0 -18 3 -28 L8 -11Z',tint)
    c.restore()
  }
  circle(c,0,0,18,'#331731',tint,2)
  for(const d of [-1,1])oval(c,7*d,0,4.5,f.sleep?1.3:2.8,tint,f.sleep?0:-.54*d)
  c.restore()
}
function ribbon(c,l,t,blocked,flash) {
  place(c,l.x,l.y,1,1,l.angle)
  const g=c.createLinearGradient(-l.r,0,l.r,0)
  g.addColorStop(0,tones[0]);g.addColorStop(.5,'#fff7cb');g.addColorStop(1,tones[1])
  c.beginPath();c.ellipse(0,0,l.r,l.h,0,0,TAU)
  c.fillStyle=blocked?'#ef42522c':flash?'#ffe5684e':'#7cdcea1f'
  c.fill()
  c.strokeStyle=blocked?'#fe667a':g
  for (const w of [18,9,3]) {
    c.lineWidth=w
    c.globalAlpha=w===18?.12:w===9?.22:1
    c.stroke()
  }
  for(let i=0;i<14;i++) {
    const a=t*.62+i*TAU/14
    spark(c,cos(a)*l.r,sin(a)*l.h,4+2*sin(i*7+t*5),'#fffbe4')
  }
  c.restore()
}
function particles(c,s) {
  for(const e of s.bursts) {
    const a=(s.t-e.t)/.93
    c.save()
    c.globalAlpha=min(1,2-2*a)
    if(e.kind==='points') {
      const v=(e.n>1?'×'+e.n+'   ':'')+'+'+e.points
      label(c,v,e.x,e.y-13-a*62,25,'#152039')
      label(c,v,e.x,e.y-15-a*62,25,'#fff2a2')
    } else if(e.kind==='moon'){
      circle(c,e.x,e.y,32+170*a,null,'#8eeeff',4*(1-a))
      const x=clamp(e.x,146,1134)
      rect(c,x-102,e.y+32-a*22,204,33,'#100e39e1',15)
      label(c,'MOON MOTH   +3s',x,e.y+49-a*22,17,'#a5fffa')
    } else if(e.kind==='star') {
      for(let i=0;i<13;i++) {
        const r=(35+i*5)*(1-(1-a)**4)
        spark(c,e.x+r*cos(i*9),e.y+r*sin(i*9)-72*a,6-4*a,'#fff7a8')
      }
    }else{
      c.globalAlpha=max(0,1-a*2.1)
      circle(c,e.x,e.y,min(224,a*774),null,e.kind==='blue'?tones[0]:tones[1],4)
    }
    c.restore()
  }
}
function hud(c,s,view,blocked,n,moon) {
  rect(c,22,20,338,47,'#091730dc',23)
  label(c,'GLADE  '+s.stage+' / 4',88,44,17,'#d2d4ff')
  line(c,151,32,151,54,'#55637e',1)
  firefly(c,{x:174,y:46,phase:0},s.t,false,.59)
  label(c,s.total+' / 22',226,44,17,'#ffeb9a')
  line(c,266,32,266,54,'#55637e',1)
  label(c,Math.ceil(s.air)+'s',312,44,20,s.air<12?'#ff92a8':'#fcfbff')
  let msg=''
  if(s.next) msg=s.stage===4?'The forest wakes!':'Glade clear!'
  else if(moon&&n)msg=(view.local?'Space or Enter':'Space')+'   •   Free '+n+' with moon moth   +3s'
  else if(moon)msg='Include a firefly to catch the moon moth'
  else if(blocked)msg=view.local?'Calm nearby thorns with Shift or /':'Fly near the thorn and tap Shift'
  else if(s.pull)msg=n?'Fireflies gathered!  '+(view.local?'Space or Enter':'Space')+' to free '+n:'Move closer to draw in fireflies'
  else if(!n&&s.p.every(p=>!p.cool))msg=s.solo?'Tap Shift to draw fireflies closer':view.local?'Tap Shift and / together to draw fireflies closer':'Tap Shift together to draw fireflies closer'
  else if(!s.total || n>1)msg=n?(view.local?'Space or Enter':'Space')+'   •   Free '+n+(n===1?' firefly':' fireflies'):'Stretch the loop around fireflies'
  else if(s.error)msg='Move a firefly inside your loop'
  if(msg) {
    const w=36+msg.length*8.9
    rect(c,640-w/2,650,w,44,'#07142ee8',22)
    label(c,msg,640,672,18,blocked?'#ffabc1':'#fff9d7')
  }
}
export function draw(c,s,view) {
  const cover=view.cover,t=cover?(view.time||1):s.t
  c.save()
  c.lineJoin='round';c.lineCap='round'
  paint(c,t)
  if(cover) {
    const p=[{x:287,y:405,vx:0,dir:1},{x:993,y:332,vx:0,dir:-1}]
    const l=shape({p});l.h=179
    ribbon(c,l,t,false,false)
    for(const [x,y,k] of [[478,343,1.33],[648,388,2.45],[796,280,1.36],[916,540,.92],[220,203,1.03]]) {
      firefly(c,{x,y,phase:x},t,false,k)
    }
    p.forEach((f,i)=>spirit(c,f,i,t,2.71))
  }else{
    const l=shape(s)
    const moon=s.moth&&inside(l,s.moth)
    const blocked=!moon&&s.thorns.some(k=>!k.sleep&&inside(l,k))
    if(s.pull){
      place(c,l.x,l.y,1,1,l.angle)
      for(let j=0;j<40;j++){
        const a=j*TAU/40,k=1-(t*1.32+j*.37)%1
        c.globalAlpha=sin(k*Math.PI)*min(1,s.pull*3)
        const x=cos(a),y=sin(a),r=l.r+k*145,h=l.h+k*145
        line(c,x*r,y*h,x*(r+13),y*(h+13),'#acfff4',2)
        spark(c,x*r,y*h,5,'#fffabe')
      }
      c.restore()
    }
    ribbon(c,l,t,blocked,s.flash)
    if(s.moth)moonMoth(c,s.moth,s.t-s.spawn,moon)
    let n=0
    for(const f of s.fire) {
      const lit=inside(l,f)
      if(lit)n++
      firefly(c,f,t,lit,lit?1.13:1)
    }
    for(const k of s.thorns)thorn(c,k,t,blocked&&!k.sleep&&inside(l,k))
    s.p.forEach((p,i)=>spirit(c,p,i,t,1))
    particles(c,s)
    hud(c,s,view,blocked,n,moon)
  }
  c.restore()
}
