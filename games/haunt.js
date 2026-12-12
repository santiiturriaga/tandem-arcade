import {TAU,clamp,mix,rand,rng,circle,rect,line,label,glow} from '../lib/kit.js'

export const meta={
  id:'haunt',title:'Static',genre:'Survival',color:'#f58e67',
  goal:'Follow the radio pings and tune both channels at five towers before the forest takes you.',
  controls:'Move with WASD. At a tower, hold Space to sweep and release in green. Tap Shift to lure the shadow away.',
  tip:'Faster pings mean a stronger signal. Lock the same tone within one second of each other to freeze the shadow.',
  target:2490
}
const {sin,cos,abs,min,max,hypot,floor,ceil}=Math
const colors=['#5ff5ff','#ff819b'], duration=99, cooldown=8.2, lureTime=3.18, stations=5
const d=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const near=(p,s)=>d(p,s.tower)<=114
// Guide the hiker who still needs the relay, even if their linked partner
// has moved away to distract the shadow.
function guide(s){
  const [a,b]=s.p
  if(a.lock===2)return b
  if(b.lock===2)return a
  return d(a,s.tower)>d(b,s.tower)?a:b
}
const strength=s=>clamp(1-d(guide(s),s.tower)/1160,0,1)
const safeBand=s=>.136-s.done*.012
const tuned=(p,s)=>abs(p.dial-p.goal)<=safeBand(s)
const camera=s=>(s.p[0].x+s.p[1].x)*.5-640

function hiker(i){
  return {x:i?53:-53,y:i?546:484,dir:1,step:0,cool:0,lock:0,dial:0,tuning:false,
    band:false,miss:0,note:0,wave:0,goal:0}
}
function transmit(s){
  const dir=s.done&&rand(s)<.405?-1:1
  s.tower={x:s.tower.x+dir*(s.done?774+floor(rand(s)*279):716),y:434+floor(rand(s)*119)}
  for(const p of s.p){
    p.lock=0;p.dial=0;p.wave=0;p.tuning=false;p.miss=0;p.band=false
    p.tones=[-9,-9]
    p.goal=.28+.52*rand(s)
  }
  s.ping=.3
}
export function create(seed,solo){
  const s={seed,solo,t:0,score:0,done:0,hp:3,p:[hiker(0),hiker(1)],tower:{x:0,y:0},
    shadow:{x:-610,y:440,state:'wait',timer:7.5,roar:1,target:0,beat:0},pulse:0,pause:0,
    alarm:0,lures:[],losses:0,perfect:0,freeze:0,syncs:0}
  transmit(s)
  return s
}

function approach(p,q,speed,dt) {
  const r=d(p,q)
  if(r<=.01)return
  const k=min(1,speed*dt/r)
  p.x+=k*(q.x-p.x);p.y+=k*(q.y-p.y)
}
function companion(s){
  const [a,b]=s.p
  const u=clamp(s.tower.x-a.x,-78,78)
  const target={x:a.x+u,y:clamp(a.y+(a.y>495?-52:52),413,593)}
  if(d(a,s.tower)<210){
    target.x=s.tower.x+(a.x>s.tower.x?-43:43)
    target.y=s.tower.y+21
  }
  const dist=max(33,d(b,target))
  const range=min(d(a,s.shadow),d(b,s.shadow))
  // Save the second lure for a close call, including when the lead is tuning.
  const danger=s.shadow.state==='stalk'&&!s.lures.length&&range<(a.cool>1.1?153:88)
  return {x:(target.x-b.x)/dist,y:(target.y-b.y)/dist,
    a:near(b,s)&&!b.tuning||b.tuning&&!tuned(b,s),bp:danger}
}
function tune(s,p,u,i,dt,fx){
  if(p.lock===2||s.pause||!near(p,s)){
    p.tuning=false;p.dial=0;p.wave=0;p.band=false
    return
  }
  if(u.a){
    if(!p.tuning){p.tuning=true;p.wave=0;p.note=.09;p.miss=0}
    p.wave+=dt*(.51+.056*s.done)
    p.dial=1-abs(1-p.wave%2)
    p.note-=dt
    if(p.note<=0){
      fx('tick',.38+p.dial*.68+i*.13,.38)
      p.note=.125
    }
    const zone=tuned(p,s)
    if(!p.band&&zone)fx('keys',1.68+i*.35,.43)
    p.band=zone
  }else if(p.tuning){
    if(tuned(p,s)){
      const tone=p.lock++
      p.tones[tone]=s.t
      if(s.t-s.p[1-i].tones[tone]<=1){
        s.freeze=1.85;s.syncs++
        s.score+=25
        fx('keys',1.28,.72)
      }
      p.goal=p.goal>.54?.25+.23*rand(s):.59+.19*rand(s)
      s.score+=88
      fx('gem',.72+p.lock*.18+i*.28,.7)
    }else{
      s.losses++;p.miss=.78
      fx('dash',.44,.4)
    }
    p.tuning=false;p.band=false;p.dial=0;p.wave=0
  }
}
function steer(s,p,i,u,dt,fx){
  const other=s.p[1-i]
  const n=(s.solo&&i?272:220)*dt/max(1,hypot(u.x,u.y))
  const ox=p.x,oy=p.y
  p.x=clamp(p.x+u.x*n,other.x-853,other.x+853)
  p.y=clamp(p.y+u.y*n,389,612)
  if(abs(u.x)>.05)p.dir=Math.sign(u.x)
  p.step+=hypot(ox-p.x,oy-p.y)*.092
  p.cool=max(0,p.cool-dt);p.miss=max(0,p.miss-dt)
  if(u.bp&&!p.cool){
    p.cool=cooldown
    const dir=s.shadow.x<p.x?-1:1
    s.lures.push({x:p.x+dir*264,y:p.y>491?399:591,t:s.t,i,ox:p.x,oy:p.y})
    fx('splash',.64,.59)
  }
  tune(s,p,u,i,dt,fx)
}
function haunt(s,dt,fx){
  const g=s.shadow
  if(s.freeze)return
  g.timer=max(0,g.timer-dt)
  if(g.state==='wait'){
    if(g.timer<1.18&&g.timer+dt>=1.18)fx('leaf',.53,.75)
    if(!g.timer){
      const sign=s.done?rand(s)<.5?-1:1:(s.tower.x>s.p[0].x?-1:1)
      g.x=camera(s)+640+sign*(s.done?421:538)
      g.y=409+rand(s)*183
      g.state='rise';g.timer=1.87;g.beat=0;g.roar=.26
      fx('boom',.37,.7)
    }
    return
  }
  if(g.state==='rise'){
    if(!g.timer){g.state='stalk';fx('dash',.32,.63)}
    return
  }
  const lure=s.lures[s.lures.length-1]
  const [a,b]=s.p
  if(d(a,g)<d(b,g)-60)g.target=0
  if(d(b,g)<d(a,g)-60)g.target=1
  const target=s.p[g.target], range=d(target,g)
  if(lure)approach(g,lure,240,dt)
  else{
    if(range<336){
      g.beat-=dt
      if(g.beat<=0){
        g.beat=.31+.0013*range
        fx('kick',.8,.48-range*.001)
      }
    }
    const pace=149+14*s.done+28*cos(s.t*2.9)
    approach(g,target,range>575?350:pace,dt)
    if(s.p.some(p=>d(p,g)<41)){
      s.hp--;s.alarm=1.15
      g.state='wait';g.timer=2.7;fx('hit',.49,.86)
      if(!s.hp)s.end={win:false,title:'Dead air',detail:'The signal fell silent after '+s.done+' of 5 towers.'}
    }
  }
  g.roar-=dt
  if(g.roar<=0){
    g.roar=.41+min(1,range/430)*.95
    fx('hum',lure?.7:.53+clamp(range/680,0,.75),.3+max(0,1-range/430)*.55)
  }
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.lures=s.lures.filter(l=>s.t-l.t<lureTime)
  s.alarm=max(0,s.alarm-dt)
  s.freeze=max(0,s.freeze-dt)
  s.pulse=max(0,s.pulse-dt)
  if(s.pause){
    s.pause=max(0,s.pause-dt)
    if(!s.pause)transmit(s)
  }
  for(let i=0;i<2;i++)steer(s,s.p[i],i,s.solo&&i?companion(s):inputs[i],dt,fx)
  if(!s.pause&&s.p.every(p=>p.lock===2)){
    s.done++;s.pause=1.29
    if(!s.losses)s.perfect++
    s.score+=45+(s.losses?0:40)
    s.losses=0
    fx('ping',1.2,.86)
    if(s.done===stations){
      s.score+=s.hp*100+floor(max(0,duration-s.t)*6)
      s.end={win:true,title:'Signal found',detail:'All five towers heard. '+s.perfect+' tuned on the first try and '+s.syncs+' synchronized tones.'}
      return
    }
  }
  if(!s.pause&&!near(guide(s),s)&&!s.p.some(p=>p.tuning)){
    s.ping-=dt
    if(s.ping<=0){
      const k=strength(s)
      s.ping=1.14-.88*k;s.pulse=.39
      fx('tick',.4+.92*k,.85)
    }
  }
  haunt(s,dt,fx)
  if(!s.end&&s.t>=duration)s.end={win:false,title:'No reception',detail:'The batteries died with '+s.done+' of 5 towers online.'}
}

function oval(c,x,y,w,h,col,a=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
}
function poly(c,col,...p){
  c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1])
  for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1])
  c.fill()
}
function grad(c,y,h,...cols){
  const f=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>f.addColorStop(i/(cols.length-1),v))
  return f
}
function flare(c,x,y,r,col){
  poly(c,col,x,y-r,x+r*.11,y-r*.1,x+r*1.71,y,x+r*.11,y+r*.1,
    x,y+r,x-r*.11,y+r*.1,x-r*1.71,y,x-r*.11,y-r*.1)
}
function fir(c,x,y,h,w,col,r){
  poly(c,col,x-w*.12,y,x,y-h,x+w*.12,y)
  for(let k=0;k<14;k++){
    const a=k/14, z=y-h+a*h*.84,b=w*(a*.64+.17+r()*.21)
    poly(c,col,x,z,x+b,z+h*.18,x+b*.52,z+h*.14,x+b*.78,z+h*.197,
      x,z+h*.14,x-b*.9,z+h*.201,x-b*.69,z+h*.15,x-b,z+h*.174)
  }
}
function trunk(c,x,y,h,w,r,col) {
  const drift=(r()-.5)*98,top=x+drift
  poly(c,col,x-w*2,y,x-w*.54,y-39,top-w*.27,y-h,top+w*.36,y-h,
    x+w*.63,y-52,x+w*1.88,y+4,x,y-6)
  line(c,x-w*.37,y-14,top-w*.16,y-h,'#c66b5333',w*.16)
  for(let j=0;j<14;j++){
    const k=.27+r()*.71,bx=x+drift*k,by=y-h*k,d=j%2?1:-1
    const ex=bx+d*(28+r()*85),ey=by-r()*64-5
    poly(c,col,bx,by-5,bx+d*38,by-9,ex,ey,bx+d*37,by+2,bx,by+8)
    const length=15+r()*31
    line(c,ex,ey,ex+d*length,ey-9, col,1.8)
    line(c,ex,ey,ex+d*11,ey-r()*42,col,2.2)
    if(r()>.68) {
      for(let m=0;m<6;m++) line(c,ex+m*3,ey-5,ex+m*4-2,ey+3+r()*18,col,1.6)
    }
  }
}

const width=1536, trunks=[81,211,572,823,1058,1162,1394]
function sky(c){
  const r=rng(571888)
  rect(c,0,0,1280,720,grad(c,0,475,'#08121e','#2f2634','#af5d4d','#ffbd72','#536361'))
  for(let i=0;i<236;i++)circle(c,r()*1280,r()*266,.2+r()*1.2,'#ffd3ba75')
  glow(c,630,223,333,'#f052378a')
  glow(c,630,223,182,'#ffc080a8')
  circle(c,630,223,109,grad(c,115,165,'#fff2b6','#ffc575','#fd835d'))
  circle(c,643,199,101,grad(c,92,174,'#241a2b','#552737','#af3e3b93'))
  for(let i=0;i<125;i++){
    const x=r()*1460-104,y=r()*262
    oval(c,x,y,26+r()*145,1+r()*9,i%2?'#2b1d3022':'#37253b2c',-.07)
  }
  for(let j=0;j<3;j++){
    const col=['#9a534b','#714046','#473240'][j]
    for(let x=-20;x<1310;x+=5+r()*10){
      const y=220+j*37+36*sin(x*.008+j*2.1)+66*sin(x*.0023)
      const h=r()*54+27
      rect(c,x-11,y+h*.64,24,205,col)
      poly(c,col,x-12,y+h,x,y,x+12,y+h)
    }
  }
  rect(c,0,301,1280,139,grad(c,301,139,'#ff9c6b00','#e9714f99','#e9603755'))
}
function far(c){
  const r=rng(144)
  for(let j=0;j<2;j++)for(let x=0;x<width;x+=17+r()*24) {
    const h=56+r()*103+j*33
    fir(c,x,396+j*8,h,h*(.12+r()*.16),j?'#2a2934':'#533341',r)
  }
  rect(c,0,231,width,189,grad(c,231,189,'#d96e4f00','#e98155a4'))
  for(const x of [290,1170]){
    const y=387
    for(const d of [-1,1])line(c,x+d*52,y,x+d*26,238,'#211e28',7)
    for(let j=0;j<3;j++){
      const b=y-j*49,w=50-j*8
      line(c,x-w,b,x+w-8,b-49,'#211e28',3);line(c,x+w,b,x-w+8,b-49,'#211e28',3)
    }
    rect(c,x-43,191,86,49,'#231e2b')
    rect(c,x-55,231,110,8,'#251e26')
    poly(c,'#211c28',x-50,191,x+11,163,x+50,191)
    rect(c,x+20,136,3,49,'#211c28')
    for(let k=0;k<5;k++)rect(c,x-35+k*15,200,12,14,k===2?'#ff9258':'#934b48')
    glow(c,x,204,37,'#f775383f')
  }
  rect(c,0,305,width,107,grad(c,305,107,'#d9654900','#e47a5666'))
}
function wood(c){
  const r=rng(663201)
  for(let x=44;x<width;x+=19+r()*53) {
    // Gaps in the canopy let the eclipse and the lookout towers read in silhouette.
    const h=88+(38+r()*226)*(.52+.48*cos(x*.0128))
    fir(c,x,392,h,h*.2,'#19222c',r)
  }
  rect(c,0,196,width,203,grad(c,196,203,'#733e4200','#b75e4b68','#ee926188'))
  for(const x of trunks)
    trunk(c,x,391,392+r()*140,11+r()*21,r,'#101b25')
  for(let x=0;x<width;x+=6){
    const h=5+r()*33
    poly(c,'#0c1d25',x-6,403,x-5+r()*19,382-h,x+8,398)
  }
  for(let j=0;j<4;j++){
    const x=j*384+51,y=224+(j%2)*21
    poly(c,'#141823',x-11,390,x-5,y,x+3,y,x+8,392)
    for(let i=0;i<2;i++){
      const h=y+i*24+9
      rect(c,x-30,h,59,5,'#141823')
      c.beginPath();c.moveTo(x,h)
      c.quadraticCurveTo(x+188,h+66,x+384,h+(j%2?-21:21))
      c.strokeStyle='#171925';c.lineWidth=1.9;c.stroke()
    }
  }
  rect(c,0,320,width,80,grad(c,320,80,'#c0594400','#b07b6191'))
}
function earth(c){
  const r=rng(53417)
  rect(c,0,389,width,331,grad(c,389,279,'#40383b','#293a3d','#1b3037','#10222e','#061622'))
  for(let i=0;i<124;i++){
    const x=r()*width,y=392+r()*225
    oval(c,x,y,15+r()*81,2+r()*15,i%2?'#0716263b':'#b2927514')
    rect(c,x-18,y+2,18+r()*34,1.6,'#e57d5234')
  }
  for(let i=0;i<2355;i++){
    const x=r()*width,y=386+r()*263
    rect(c,x,y,1+r()*9,.8+r()*2.3,i%2?'#070e1e31':'#c7a98121')
  }
  for(let j=0;j<2;j++)for(let x=0;x<width;x+=3+r()*4){
    const y=(j?640:391)+sin(x*.014)*8
    const h=j?14+r()*49:7+r()*23
    const col=j?'#091720':'#213634'
    poly(c,col,x-5,y,x+5,y-h,x,y-5,x+13,y-h*.53,x+7,y+7)
    if(r()<.21)oval(c,x,y,5+r()*16,r()*7+4,col)
  }
  for(let x=45;x<width;x+=108+r()*198) {
    const y=384+r()*9
    oval(c,x,y,30,10,'#0f1c25')
    poly(c,'#14222b',x-23,y,x-14,y-13,x+13,y-19,x+26,y)
    poly(c,'#765453',x-14,y-13,x+13,y-19,x-3,y-12)
  }
}
const cache=[]
function layer(c,n,fn,offset){
  if(!cache[n]){
    const el=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(el){el.width=width;el.height=720;fn(el.getContext('2d'));cache[n]=el}
  }
  const start=-((offset%width)+width)%width
  for(let x=start;x<1280;x+=width){
    if(cache[n])c.drawImage(cache[n],x,0)
    else {c.save();c.translate(x,0);fn(c);c.restore()}
  }
}

function dusk(c,t,cam){
  // A flock crosses behind the near trees. Wings beat out of phase.
  for(let j=0;j<7;j++){
    const x=1460-((t*55+670+j*37+cam*.09)%1700+1700)%1700
    const y=166+17*sin(t*.67+j)+j*4
    const flap=sin(t*9+j*2.3)*7
    for(const m of [-1,1])
      poly(c,'#1b1927',x,y+2,x+m*5,y-5+flap*.48,x+m*11,y+flap,x+m*5,y-2+flap*.48)
  }
}
function mist(c,t,cam){
  const shade=grad(c,389,217,'#050d1a87','#050d1a3c','#050d1a00')
  for(const pos of trunks){
    const x=((pos-cam*.48+128)%width+width)%width-128
    const end=x+(x-630)*.53
    poly(c,shade,x-19,389,x+19,389,end+62,608,end-58,608)
  }
  c.save()
  c.scale(1,.17)
  for(let j=0;j<11;j++){
    const x=((j*317-cam*.63+t*(7+j%4)+165)%1630+1630)%1630-165
    const y=374+36*sin(j*7.85+t*.28)
    glow(c,x,y/.17,157+31*sin(j),'#ffb9882d')
  }
  c.restore()
}
function torch(c,p,i,t,art){
  c.save()
  c.translate(p.x,p.y)
  c.scale(p.dir*(art?1.85:1),art?1.85:1)
  c.translate(24,-49+sin(t*3+i)-abs(sin(p.step))*2.8)
  const reach=p.tuning?104:187+7*sin(t*3+i)
  c.rotate(.2+sin(t*1.6+i)*.041)
  const cone=c.createLinearGradient(0,0,reach,0)
  cone.addColorStop(0,'#fff6c55e');cone.addColorStop(.57,'#ffda8523');cone.addColorStop(1,'#f9c88a00')
  poly(c,cone,0,-3,reach,-29,reach,40,0,3)
  c.scale(1,.22)
  glow(c,reach*.73,91,reach*.56,'#fddf8d2c')
  c.restore()
}
function mast(c,x,y,t,active,art){
  c.save();c.translate(x,y)
  if(art)c.scale(1.29,1.29)
  oval(c,6,8,72,16,'#030a16aa')
  const col=active?'#7dfbd3':'#ff9963'
  if(!art){
    glow(c,0,-30,139,col+'33')
    c.strokeStyle=col+'ce';c.lineWidth=2.5;c.setLineDash([7,10])
    c.lineDashOffset=-t*13;c.beginPath();c.ellipse(0,0,114,114,0,0,TAU);c.stroke();c.setLineDash([])
  }
  for(const m of [-1,1]){
    line(c,0,-185,m*87,3,'#1119239e',2)
    line(c,m*39,-4,m*6,-223,'#101920',8)
    line(c,m*39-2,-5,m*6-2,-221,'#7b6351',2)
    for(let j=0;j<5;j++) {
      const y=-8-j*43,w=37-j*6.5
      line(c,m*w,y,-m*(w-6),y-43,'#222128',4)
      line(c,m*w,y-1,-m*(w-6),y-44,'#a0715b',1.4)
    }
  }
  for(let i=0;i<4;i++){
    const w=24-i*4
    rect(c,-w,-216-i*13,w*2,4,'#141720')
  }
  rect(c,-3,-269,6,59,'#231c21')
  circle(c,0,-269,6,col)
  glow(c,0,-268,42+sin(t*6)*14,col+'a0')
  flare(c,0,-269,12,'#fff1cd')
  for(let i=0;i<3;i++){
    const f=(t*.73+i/3)%1
    c.save();c.globalAlpha=(1-f)*.71
    for(const j of [0,Math.PI]){
      c.beginPath();c.arc(0,-269,17+f*65,j-.71,j+.71)
      c.strokeStyle=col;c.lineWidth=2.8;c.stroke()
    }
    c.restore()
  }
  rect(c,-33,-67,66,70,'#101a21',6)
  rect(c,-28,-63,56,61,'#615d4f',4)
  rect(c,-23,-56,46,21,'#172720',2)
  for(let j=0;j<11;j++){
    const h=4+abs(sin(t*4+j*36))*10
    rect(c,-20+3.8*j,-45-h*.5,2.5,h,col)
  }
  for(let j=0;j<2;j++){
    circle(c,-12+24*j,-18,8,'#222526')
    circle(c,-12+24*j,-18,5,'#8a806a')
    rect(c,-13+24*j,-24,2,6,col)
  }
  glow(c,0,-39,86,col+'40')
  c.restore()
}
function wanderer(c,p,i,t,art) {
  c.save();c.translate(p.x,p.y);c.scale(p.dir*(art?1.85:1),art?1.85:1)
  const col=colors[i],cloth=i?'#b73f39':'#258f9b',trim=i?'#74333c':'#17445c'
  const stride=sin(p.step)*9
  oval(c,2,4,29,7,'#07101bc0')
  for(const m of [-1,1]){
    const x=m*stride
    line(c,m*4,-25,x,-4,'#0c131f',10)
    rect(c,x-5,-7-m*stride*.25,15,9,'#090e15',3)
  }
  c.translate(0,-abs(stride)*.32+sin(t*3+i)*1.2)
  rect(c,-22,-55,23,34,'#0a151d',5)
  rect(c,-21,-50,15,22,'#514637',3)
  rect(c,-21,-41,14,5,trim)
  rect(c,-17,-60,31,44,'#0e131c',8)
  rect(c,-14,-57,27,36,grad(c,-54,35,col,cloth,trim),7)
  rect(c,-14,-29,27,4,'#e7d9a4')
  rect(c,-8,-54,4,26,'#182330')
  line(c,-18,-49,-22,-86,'#0b1520',2)
  circle(c,-22,-86,2.5,'#e14e36')
  line(c,0,-46,13,-32,trim,11)
  line(c,13,-32,21,-41,col,7)
  rect(c,17,-53,13,18,'#101c25',2)
  rect(c,19,-51,9,6,p.tuning?'#aeffad':'#ffcd78',1)
  line(c,21,-49,23,-65,'#131a22',2)
  glow(c,23,-49,p.tuning?34:16,'#e9ff99a1')
  oval(c,1,-61,17,19,'#0b111a')
  oval(c,1,-62,15,17,cloth)
  oval(c,6,-60,11,13,'#171a22')
  poly(c,'#d08f69',1,-66,14,-66,18,-58,15,-56,13,-51,6,-51,2,-57)
  rect(c,8,-63,6,3,'#201b2a',1)
  rect(c,-15,-73,35,7,col,3)
  oval(c,-2,-72,14,10,col)
  rect(c,-17,-72,35,3,trim,1)
  rect(c,-8,-65,9,14,'#18212c',4)
  rect(c,-6,-63,6,9,'#b2996c',2)
  rect(c,-11,-51,24,6,col,3)
  c.restore()
}
function creature(c,g,t,art) {
  if(g.state==='wait')return
  const amount=g.state==='rise'?clamp(1-g.timer/1.87,.03,1):1
  c.save();c.translate(g.x,g.y)
  const k=art?1.37:1
  c.scale(k,k*(.22+.78*amount));c.globalAlpha*=.28+.72*amount
  const black='#070c14', pulse=sin(t*2.7), sway=cos(t*2.2)
  glow(c,0,-181,201,'#e553344a')
  glow(c,0,-141,137,'#080815bc')
  oval(c,0,0,69,15,'#09101ecf')
  for(let j=0;j<20;j++){
    const q=(t*.51+j*.137)%1,x=sin(j*39)*92+sin(t*1.57+j)*13
    const y=-q*(120+j%7*27)
    poly(c,'#090f19a9',x-4,y,x+sin(t+j)*10,y-27,x+5,y-11)
  }
  for(const j of [-1,1]){
    c.save();c.scale(j,1)
    const knee=39+j*8*pulse,toe=32+j*19*sway
    poly(c,black,5,-151,30,-159,knee+5,-79,toe+1,-13,toe+16,2,toe-8,-3,knee-6,-74,5,-124)
    poly(c,'#4b26315c',20,-141,knee,-83,toe-4,-19,knee-3,-73)
    c.restore()
  }
  c.translate(sway*5,pulse*4)
  poly(c,black,-22,-230,-58,-203,-28,-183,-17,-157,-28,-134,-53,-82,-21,-109,
    -18,-89,0,-120,22,-96,31,-121,47,-89,26,-153,21,-179,55,-211,16,-229)
  for(let k=0;k<9;k++){
    const x=-22+k*5.5
    poly(c,'#070d14d9',x-13,-169,x+10,-135,x+18*sin(k+t*2),-82+21*sin(k*32+t))
  }
  for(const j of [-1,1]){
    c.save();c.scale(j,1)
    const elbow=80+j*15*sway,hand=101+j*17*pulse,fy=-73+j*31*sway
    poly(c,black,13,-229,57,-209,elbow+7,-158,hand+4,fy,hand-5,fy+7,
      elbow-8,-146,41,-188,23,-186)
    poly(c,'#6c35354c',22,-227,54,-209,elbow+6,-157,50,-203)
    for(let f=0;f<5;f++){
      const d=(f-2)*6,a=hand+d,b=fy+16+6*sin(f+t*3)
      line(c,hand,fy-5,a,b,black,4.3);line(c,a,b,a-4,b+12+(f%3)*3,black,2.4)
    }
    for(let z=0;z<4;z++){
      const a=22+z*6
      poly(c,black,a,-209,a+13,-251+sin(t+z)*5,a+7,-207,a+18,-198)
    }
    c.restore()
  }
  rect(c,-13,-256,26,54,black,6)
  c.translate(0,-252);c.rotate(.11*sin(t*1.89))
  oval(c,0,-8,25,37,'#050a12')
  for(const j of [-1,1]){
    c.save();c.scale(j,1)
    poly(c,black,15,-14,30,-32,56,-44,65,-79,61,-43,43,-29,26,-20,13,4)
    poly(c,black,39,-35,39,-68,30,-84,43,-72,46,-39)
    poly(c,black,55,-41,84,-51,93,-72,88,-49,61,-35)
    poly(c,black,21,-25,20,-68,28,-86,24,-63,26,-26)
    for(let f=0;f<5;f++) {
      const x=17+f*4
      poly(c,black,x,-24,x+8*sin(t+f),29+15*cos(f+t),x-6,-17)
    }
    glow(c,11,-10,26,'#ff2209cc')
    flare(c,10,-10,14,'#fa583759')
    oval(c,10,-10,3.5,6.2,'#fff9d4',.12)
    c.restore()
  }
  poly(c,'#4e1d27',-8,5,0,9,9,4,2,26)
  for(let i=0;i<5;i++)poly(c,'#d29975',-6+i*3,7,-4+i*3,8,-3+i*2,13+i%2*5)
  c.restore()
}

function resonance(c,s){
  const {x,y,state}=s.shadow
  if(state==='wait')return
  const f=1-s.freeze/1.85
  c.save();c.globalAlpha=min(1,s.freeze*3)
  glow(c,x,y-155,217,'#4fdfff43')
  for(let j=0;j<9;j++){
    const q=(f+j/9)%1
    c.beginPath()
    c.ellipse(x,y-q*296,83+31*sin(q*Math.PI),11,sin(j*83)*.18,0,TAU)
    c.lineWidth=1.8;c.strokeStyle=j%2?'#b3fbe890':'#6cb3ffac';c.stroke()
    const a=j*17+s.t*4
    circle(c,x+cos(a)*(83+31*sin(q*Math.PI)),y-q*296+11*sin(a),3,'#e5fff5')
  }
  c.restore()
}
function interference(c,s){
  // A brief, broken image of the antlers remains on the receiver after a hit.
  const q=clamp((s.alarm-.62)/.53,0,1)
  if(!q)return
  const r=rng(floor(s.t*19))
  c.save();c.beginPath()
  for(let y=0;y<367;y+=16)c.rect(0,y,1280,8+r()*8)
  c.clip()
  c.translate(640+(r()-.5)*28,180)
  c.scale(3.6+q,3.6+q)
  // Fade the apparition without affecting the foreground controls.
  c.globalAlpha=q
  creature(c,{x:0,y:262,state:'stalk'},s.t,false)
  c.restore()
}

function tracer(c,l,t){
  const f=clamp((t-l.t)*2.5,0,1)
  const x=mix(l.ox,l.x,f),y=mix(l.oy-47,l.y,f)-sin(f*Math.PI)*154
  const col=colors[l.i]
  glow(c,x,y,101+sin(t*15)*16,col+'77')
  for(let j=0;j<3;j++){
    const k=((t-l.t)*1.64+j/3)%1
    c.save();c.globalAlpha=1-k
    circle(c,x,y,k*71,null,col,2);c.restore()
  }
  if(f===1){
    c.beginPath();c.arc(x,y,26,-TAU/4,TAU*(1-(t-l.t)/lureTime)-TAU/4)
    c.lineWidth=3;c.strokeStyle='#fff6dd';c.stroke()
  }
  flare(c,x,y,21,col);flare(c,x,y,12,'#fff')
}
const playerName=(s,i,view)=>s.solo&&i?'AI':!view.local&&!s.solo&&view.me===i?'YOU':'P'+(i+1)
function dial(c,p,s,i,x,y){
  const ok=p.band, col=ok?'#a7ffbf':colors[i]
  const angle=q=>-TAU*.43+q*TAU*.36
  const arc=(a,b,color,width)=>{
    c.beginPath();c.arc(x,y,47,angle(a),angle(b))
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  arc(0,1,'#09141bf7',11)
  arc(0,1,col+'75',3)
  arc(p.goal-safeBand(s),p.goal+safeBand(s),ok?'#adffc4':'#46ce84',8)
  const a=angle(p.dial)
  circle(c,x+47*cos(a),y+47*sin(a),5.7,'#fff8da','#0a1c26',2)
}
function instrument(c,s,i,view){
  const x=i?814:26,y=618,p=s.p[i],color=colors[i]
  const partner=!view.local&&i!==(view.me||0), close=near(p,s), locked=p.lock===2
  const id=playerName(s,i,view)
  let hint=''
  if(locked)hint='LINKED'
  else if(p.tuning)hint=p.band&&!partner?'RELEASE':'SWEEP'
  else if(p.miss>0)hint='RETRY'
  else if(close)hint=partner?'IN RANGE':view.local&&i?'HOLD ENTER':'HOLD SPACE'
  else hint='SEARCH'
  rect(c,x,y,440,89,'#070f17f2',10)
  rect(c,x+2,y+2,436,85,'#212e34',9)
  rect(c,x+6,y+6,428,77,'#0b181eee',6)
  label(c,id,x+39,y+25,17,color)
  const hc=p.band||locked?'#96ffc4':p.miss?'#ff775d':'#fffad3'
  label(c,hint,x+156,y+25,17,hc)
  for(let j=0;j<2;j++)circle(c,x+237+19*j,y+25,5.8,p.lock>j?'#a5ffbf':'#233438','#6bb997',1.5)
  const timer=p.cool?ceil(p.cool)+'s':partner?'READY':view.local&&i?'/':'SHIFT'
  label(c,'LURE  '+timer,x+351,y+25,15,p.cool?'#f99672':color)
  const u=x+24,v=y+45,w=392
  rect(c,u-4,v-4,w+8,34,'#040e13',4)
  if(!locked&&close){
    const lo=p.goal-safeBand(s),hi=p.goal+safeBand(s)
    rect(c,u+w*lo,v,w*(hi-lo),26,p.band?'#9affb6':'#38a779',3)
    for(const edge of [lo,hi])rect(c,u+w*edge-1,v,2,26,'#c3ffbb')
    for(let j=0;j<=32;j++){
      const h=j%4===0?11:5
      rect(c,u+j*w/32,v+26-h,1.5,h,'#9ee5c2aa')
    }
    if(p.tuning){
      const n=u+p.dial*w
      rect(c,n-2,v-3,5,32,p.band?'#063b31':'#ffecb7',2)
      poly(c,'#fff6c7',n-7,v-4,n+7,v-4,n,v+4)
    }
  }else{
    const percent=locked?1:clamp(1-d(p,s.tower)/1155,.04,1)
    for(let j=0;j<49;j++){
      const h=3+abs(sin(j*.38+s.t*3)*cos(j*3+s.t*12))*19
      rect(c,u+8*j,v+13-h/2,5,h,j<percent*49?(locked?'#99f7be':color):'#30484b',1.5)
    }
  }
}
function hud(c,s,view){
  const g=s.shadow
  rect(c,22,20,303,48,'#091219ef',8)
  label(c,'RELAYS   '+s.done+' / 5',103,45,18,'#fee2ba')
  line(c,182,30,182,58,'#574641',2)
  for(let j=0;j<3;j++){
    const x=213+j*35,on=j<s.hp
    rect(c,x-9,33,18,25,on?'#ef8059':'#534543',3)
    rect(c,x-4,29,8,4,on?'#f5ce94':'#534543')
    if(on)poly(c,'#5f2323',x,36,x+6,36,x,44,x+5,44,x-4,55,x-2,47,x-6,47)
  }
  rect(c,979,20,121,48,'#091219ef',8)
  label(c,ceil(max(0,duration-s.t))+'s',1039,44,21,s.t>duration-17?'#ff8965':'#f8dcb3')
  const x=s.tower.x-camera(s)
  rect(c,479,618,322,89,'#081017ed',11)
  const [a,b]=s.p
  const both=s.p.every(p=>near(p,s)||p.lock===2)
  const release=s.p.map((p,i)=>p.band&&(!s.solo||!i))
  const lead=a.lock>b.lock?a:b
  const left=a.lock!==b.lock?max(0,1-s.t+lead.tones[min(a.lock,b.lock)]):0
  const middle=s.pause?'TRANSMITTED':left?'SYNC NOW':both?'ON FREQUENCY':'RELAY  0'+(s.done+1)
  label(c,middle,640,644,17,s.pause?'#79ffbf':'#ffeac7')
  if(left){
    rect(c,544,658,192,3,'#365059',2)
    rect(c,544,658,192*left,3,'#a0ffdd',2)
  }
  if(s.pause||both){
    const now=release[0]&&release[1]?'Both release!':release[0]?'P1 release!':'P2 release!'
    const linked=a.lock===2||b.lock===2
    let cue='Lock two tones each'
    if(linked){
      const i=a.lock===2?1:0
      cue=playerName(s,i,view)+'  ·  '+(s.p[i].lock?'One tone left':'Two tones left')
    }
    if(release.some(Boolean))cue=view.local?now:release[view.me||0]?'Release now!':'Partner in tune'
    if(s.pause)cue='Signal sent'
    label(c,cue,640,679,18,s.pause||release.some(Boolean)?'#99ffb5':'#fff6e1')
  }else{
    const lag=guide(s)
    const h=s.tower.x-lag.x,v=s.tower.y-lag.y
    const lr=ceil(hypot(h,v)*.1)
    label(c,lr+' m',647,679,24,'#fefced')
    c.save();c.translate(540,679);c.rotate(Math.atan2(v,h))
    poly(c,'#ffbc7d',-15,-12,18,0,-15,12,-8,0)
    c.restore()
    for(let j=0;j<5;j++)rect(c,709+j*11,690-j*4-5,8,5+j*4,j<strength(s)*5?'#ffc47c':'#594238',1)
  }
  if(!s.pause&&(x<15||x>1265)) {
    const k=x<15?-1:1,u=k===1?1242:38,y=clamp(s.tower.y-52,242,518)
    glow(c,u,y,40+s.pulse*32,'#ff9d518f')
    poly(c,'#ffd7a2',u-8*k,y-16,u+13*k,y,u-8*k,y+16)
  }
  let msg=''
  const lure=s.lures.at(-1)
  if(s.alarm>.17)msg='Signal lost! Stay away from the shadow.'
  else if(s.freeze)msg='Synchronized  +25   ·   Shadow frozen  '+s.freeze.toFixed(1)+'s'
  else if(g.state==='rise'&&!s.lures.length)msg='Something is listening…'
  else if(g.state==='stalk'&&lure){
    const last=lureTime-(s.t-lure.t)<.83
    msg=last?'Lure fading…':'Shadow distracted  ·  '+ceil(lureTime-s.t+lure.t)+'s'
  }else if(g.state==='stalk'&&s.p.some(p=>d(p,g)<292)) {
    if(s.p.every(p=>p.cool))msg='Keep moving!'
    else if(view.local)msg=!a.cool&&!b.cool?'Tap Shift or / to throw a lure':!a.cool?'P1  ·  Tap Shift to lure':'P2  ·  Tap / to lure'
    else msg=s.p[view.me||0].cool?'Dodge while your lure recharges':'Tap Shift to throw a lure'
  }else if(abs(a.x-b.x)>813)msg='Stay close to your partner'
  else if(both&&!s.pause&&s.p.some(p=>p.tuning))msg='Lock tones within 1s of each other to freeze the shadow'
  else if(!s.done&&s.p.some(p=>near(p,s)))msg='Hold to sweep. Release when the needle reaches green.'
  else if(s.t<5.2)msg='Move toward the faster pings'
  if(msg){
    c.font='800 17px Outfit, sans-serif'
    const w=c.measureText(msg).width+42
    const gx=g.x-camera(s),offset=g.state==='stalk'&&g.y<474&&abs(gx-640)<w/2+80
    const cx=offset?(gx>640?320:960):640
    rect(c,cx-w/2,88,w,40,'#08121bdb',7)
    label(c,msg,cx,108,17,'#ffe6cc')
  }
  for(const i of [0,1])instrument(c,s,i,view)
}
export function draw(c,s,view){
  const art=view.cover,t=art?(view.time||0):s.t,cam=art?0:camera(s)
  c.save();c.lineCap='round';c.lineJoin='round'
  layer(c,0,sky,0);layer(c,1,far,cam*.18+155);dusk(c,t,cam);layer(c,2,wood,cam*.48)
  layer(c,3,earth,cam)
  mist(c,t,cam)
  const tower=art?{x:1036,y:526}:s.tower
  const g=art?{x:635,y:562,state:'stalk'}:s.shadow
  const party=art?[{...hiker(0),x:374,y:570},{...hiker(1),x:883,y:601,dir:-1}]:s.p
  c.save();c.translate(-cam,0)
  if(tower.x-cam>-130&&tower.x-cam<1410)mast(c,tower.x,tower.y,t,s.pause&&!art,art)
  for(let i=0;i<2;i++)torch(c,party[i],i,t,art)
  creature(c,g,t,art)
  if(!art&&s.freeze)resonance(c,s)
  if(!art&&s.lures.length)tracer(c,s.lures.at(-1),t)
  for(const i of party[0].y>party[1].y?[1,0]:[0,1])wanderer(c,party[i],i,t,art)
  if(!art)for(let i=0;i<2;i++){
    const p=party[i]
    const side=party[0].x<=party[1].x?(i?1:-1):(i?-1:1)
    const dx=abs(party[0].x-party[1].x),dy=abs(party[0].y-party[1].y)
    const x=p.x+side*(dy<98?max(0,57-dx)*.5:0),y=p.y-113
    const ready=p.band&&!(s.solo&&i),linked=p.lock===2
    if(p.tuning||s.freeze||s.lures.some(l=>l.i===i)){
      for(let j=0;j<3;j++){
        const q=(t*1.4+j/3)%1
        c.save();c.globalAlpha=(1-q)*.9
        c.beginPath();c.ellipse(p.x,p.y,20+q*66,6+q*13,0,0,TAU)
        c.lineWidth=2;c.strokeStyle=s.freeze?'#87ffd6':colors[i];c.stroke();c.restore()
      }
    }
    if(p.tuning&&!(dx<83&&dy<72&&party[1-i].tuning))dial(c,p,s,i,p.x,p.y-43)
    rect(c,x-25,y-13,50,26,ready?'#9affb6':'#090e19ea',6)
    label(c,playerName(s,i,view),x,y+1,14,ready?'#073122':linked?'#a5ffbc':colors[i])
    if(linked)line(c,x-15,y+10,x+15,y+10,'#a5ffbc',2)
  }
  c.restore()
  const danger=art||g.state==='wait'?0:clamp(1-min(...party.map(p=>d(p,g)))/395,0,1)
  for(let i=0;i<80;i++){
    const x=(i*593+t*(16+i%15))%1340-36,y=622-(i*201+t*(11+i%27))%598
    const r=1.32+sin(t*3+i)
    circle(c,x,y,r,i%2?'#ffd3978c':'#e3463279')
  }
  if(!art){
    interference(c,s)
    const r=rng(floor(t*16))
    const noise=max(danger,s.alarm)
    for(let j=0;j<noise*84;j++) {
      const y=r()*605
      rect(c,r()*1100,y,r()*347,1+r()*4,j%2?'#0b142451':'#ffebe526')
    }
    for(let y=2;y<620;y+=5)rect(c,0,y,1280,1,'#060b1715')
  }
  const vignette=c.createRadialGradient(640,353,236,640,353,738)
  vignette.addColorStop(0,'#050b1100');vignette.addColorStop(.66,'#02071452')
  vignette.addColorStop(1,!art&&s.alarm>.78?'#ff402798':'#010510dc')
  rect(c,0,0,1280,720,vignette)
  if(!art)hud(c,s,view)
  c.restore()
}
