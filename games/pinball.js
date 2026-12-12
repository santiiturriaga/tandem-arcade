import {TAU,rand,rng,clamp,line,circle,rect,label,glow} from '../lib/kit.js'

export const meta={
  id:'pinball',title:'Double Tilt',genre:'Action',color:'#ff60e1',
  goal:'Reach 50,000 points in 75 seconds on the neon pinball table.',
  controls:'Space flips your paddle. Tap Shift to nudge the ball away from the drain.',
  tip:'Hit both gold lanes for multiball. Light all four bumpers to save one ball from the drain.',
  target:50000
}

const PI=Math.PI, G=1070, R=13.5, ARM=139, BASE=590, OPEN=.446, UP=-.485, TIME=75
const cyan='#59f5ff',pink='#ff819b',gold='#ffe45d',purple='#c579ff',hues=[cyan,pink]
const posts=[[482,243,39,cyan],[798,243,39,pink],[640,339,44,'#fc60ee'],[640,151,27,gold]]
const lanes=[406,874]
const rails=[
  [445,85,835,85], [445,85,355,108],[355,108,290,177],[290,177,263,254],
  [263,254,263,426],[263,426,307,484],[307,484,478,BASE],
  [380,376,485,481,1],[340,229,340,318],[537,126,537,152]
]
for(const [x,y,u,v,type] of rails.slice(1)) rails.push([1280-x,y,1280-u,v,type])
const pivot=i=>i?802:478, side=i=>i?-1:1
const speed=b=>Math.hypot(b.vx,b.vy)
function flipper(){return {a:OPEN,v:0,down:false,cool:0,held:false,bot:0}}
export function create(seed,solo) {
  return {seed,solo,t:0,score:0,balls:[],flip:[flipper(),flipper()],posts:[0,0,0,0],
    lane:[false,false],lights:[0,0],fx:[],shake:0,wait:.76,streak:0,chain:0,best:0,
    drains:0,lit:0,jack:0,shots:0,live:0,launch:0,banner:0,news:''}
}
function launch(s,fx) {
  const d=rand(s)<.5?1:-1
  s.balls.push({x:640-d*193,y:127,vx:d*(327+rand(s)*106),vy:36+rand(s)*68,
    trail:[],lane:0,lock:0,flipped:0,stuck:0,age:0})
  s.launch++;fx('dash',.97,.7)
}
function burst(s,x,y,color,n=0) {
  s.fx.push([x,y,s.t,color,n])
  if(s.fx.length>13)s.fx.shift()
}
function show(s,text){s.news=text;s.banner=1.04}
function points(s,n,x,y,color,fx) {
  s.streak=s.live>0&&s.chain>0?s.streak+1:1;s.chain=2.24
  s.best=Math.max(s.best,s.streak)
  const value=n*Math.min(4,1+Math.floor((s.streak-1)/2))
  s.score+=value;burst(s,x,y,color,value)
  fx('gem',.84+.134*Math.min(s.streak,8),.59)
}

function controls(s,i,u,dt,fx) {
  const p=s.flip[i],bot=s.solo&&i===1
  p.cool=Math.max(0,p.cool-dt);p.bot=Math.max(0,p.bot-dt)
  let press=u?.a || u?.ap,nudge=u?.bp||u?.b&&!p.held
  p.held=!!u?.b
  if(bot) {
    if(!p.bot&&p.a>OPEN-.07&&s.balls.some(b=>b.vy>-25&&b.x>644&&b.x<822&&b.y>540+(800-b.x)*.35&&b.y<650)) p.bot=.108
    press=p.bot>0
    nudge=false
  }
  if(press&&!p.down) {p.bot=Math.max(p.bot,.081);fx('tick',i?1.65:1.24,.56)}
  p.down=!!press||p.bot>0
  if(nudge && !p.cool && s.balls.length) {
    p.cool=3.15;s.shake=.17
    for(const b of s.balls) {
      const dir=Math.abs(b.x-640)<55?(b.x<640?-1:1):side(i)
      b.vx+=dir*238;b.vy=Math.min(b.vy-222,b.y>590?-356:360)
      burst(s,b.x,b.y,hues[i])
    }
    fx('hum',1.74,.61)
  }
}

// Resolve a disk against a capsule. On a flipper, the contact point moves
// tangentially about its pivot. Bounce in that moving reference frame.
function capsule(s,b,x,y,u,endY,r,e,k,fx,i=-1) {
  const dx=u-x,dy=endY-y
  const f=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1)
  const px=x+dx*f,py=y+dy*f,ox=b.x-px,oy=b.y-py
  const d2=ox*ox+oy*oy
  if(d2>=(r+R)**2)return
  const d=Math.sqrt(d2)||.0001,nx=ox/d,ny=oy/d
  b.x=px+nx*(r+R+.02);b.y=py+ny*(r+R+.02)
  const ang=i<0?0:s.flip[i].v*side(i)
  const v=(b.vx+ang*(py-y))*nx+(b.vy-ang*(px-x))*ny
  if(v>=0)return
  let impulse=-v*(1+e)
  if(k&&v<-35)impulse+=200
  b.vx+=nx*impulse;b.vy+=ny*impulse
  // A rail sound must not suppress the next flipper shot or its multiplier.
  if(i>=0 && s.flip[i].v<0 && v<-90 && !b.flipped) {
    b.flipped=.105
    s.shots++;if(!s.solo||i===0)s.live=s.solo?8:4;b.lock=.105
    burst(s,px,py,hues[i]);fx('laser',i?1.31:1.04,.57)
  } else if(b.lock>0)return
  else if(k && v<-35) {
    b.lock=.13
    points(s,35,px,py,purple,fx)
  } else if(v<-196) {
    b.lock=.064;fx('tick',.67+Math.min(1.34,-v*.0013),.33)
  }
}
function bumper(s,b,index,fx) {
  const [x,y,r,col]=posts[index],dx=b.x-x,dy=b.y-y
  const gap=r+R
  if(dx*dx+dy*dy>=gap*gap)return
  const d=Math.hypot(dx,dy)||.001,nx=dx/d,ny=dy/d
  b.x=x+nx*(gap+.02);b.y=y+ny*(gap+.02)
  const v=b.vx*nx+b.vy*ny
  if(v>=0)return
  const impulse=Math.max(426,-v*.91+105)-v
  b.vx+=nx*impulse;b.vy+=ny*impulse
  if(s.posts[index]>.16)return
  s.posts[index]=.26
  const before=s.lit
  s.lit|=1<<index
  if(before!==15&&s.lit===15){
    show(s,'SAVE READY')
    fx('hum',1.54,.65)
  }
  points(s,index===3?145:90,x+nx*r,y+ny*r,col,fx)
}
function physics(s,b,dt,fx) {
  b.vy+=G*dt
  b.x+=b.vx*dt;b.y+=b.vy*dt
  b.age+=dt;b.lock=Math.max(0,b.lock-dt);b.lane=Math.max(0,b.lane-dt)
  b.flipped=Math.max(0,(b.flipped||0)-dt)
  for(const [x,y,u,v,k] of rails) capsule(s,b,x,y,u,v,k?10:8,k?.95:.77,k,fx)
  for(let i=0;i<4;i++)bumper(s,b,i,fx)
  for(let i=0;i<2;i++) {
    const a=s.flip[i].a,x=pivot(i)
    capsule(s,b,x,BASE,x+Math.cos(a)*side(i)*ARM,BASE+Math.sin(a)*ARM,12,.64,0,fx,i)
    if(!b.lane && Math.abs(b.x-lanes[i])<28 && Math.abs(b.y-165)<24) {
      b.lane=.7;s.lane[i]=true;s.lights[i]=.5
      points(s,170,b.x,165,gold,fx)
      if(s.lane[0]&&s.lane[1]) {
        s.score+=750;s.jack++;s.lane=[false,false]
        if(s.balls.length<2) {launch(s,fx);show(s,'MULTIBALL  +750')}
        else show(s,'JACKPOT  +750')
        fx('bell',1.64)
      }
    }
  }
  const v=speed(b)
  if(v>1170){b.vx*=1170/v;b.vy*=1170/v}
  b.stuck=v<49?b.stuck+dt:0
  if(b.stuck>1.75) {
    b.vx=b.x<640?222:-222;b.vy=-463;b.stuck=0
    fx('pop',1.37,.55)
  }
}
function bumpBalls(a,b) {
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<.0001||d>=R*2)return
  const nx=dx/d,ny=dy/d,overlap=(2*R-d)*.5
  a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap
  const f=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
  if(f<=0)return
  a.vx-=nx*f;a.vy-=ny*f;b.vx+=nx*f;b.vy+=ny*f
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  for(const key of ['chain','shake','banner','wait','live'])s[key]=Math.max(0,s[key]-dt)
  if(!s.chain)s.streak=0
  for(let j=0;j<4;j++)s.posts[j]=Math.max(0,s.posts[j]-dt)
  for(let j=0;j<2;j++)s.lights[j]=Math.max(0,s.lights[j]-dt)
  while(s.fx.length && s.t-s.fx[0][2]>.59)s.fx.shift()
  if(!s.balls.length&&!s.wait)launch(s,fx)
  for(let i=0;i<2;i++)controls(s,i,inputs[i],dt,fx)
  const h=dt/3
  for(let step=0;step<3;step++){
    for(const p of s.flip) {
      const target=p.down?UP:OPEN
      p.v=clamp((target-p.a)/h,-12.7,8.8)
      p.a+=p.v*h
    }
    if(s.balls.length===2)bumpBalls(...s.balls)
    for(let i=s.balls.length-1;i>=0;i--){
      const b=s.balls[i]
      physics(s,b,h,fx)
      if(s.lit===15&&b.y>681&&b.vy>0){
        // Route the saved ball to the launcher. A straight bounce can hit
        // the underside of a raised paddle and immediately drain again.
        s.lit=0
        burst(s,b.x,681,gold);show(s,'BALL SAVED')
        s.balls.splice(i,1)
        launch(s,fx)
        continue
      }
      if(b.y>716 || b.x<212 || b.x>1068) {
        s.balls.splice(i,1)
        if(!s.balls.length) {
          s.drains++;s.live=0;s.streak=0;s.chain=0;s.wait=1.12
          fx('hit',.68,.62);show(s,'NEW BALL')
        }
      }
    }
  }
  for(const b of s.balls) {
    b.trail.push([Math.round(b.x),Math.round(b.y)])
    if(b.trail.length>13)b.trail.shift()
  }
  if(s.t>=TIME)s.end={win:s.score>=meta.target,title:s.score>=meta.target?'High voltage!':'Time up',
    detail:`Best streak of ${s.best} with ${s.jack} jackpots and ${s.shots} flipper shots.`}
}




// A neon cabinet with a printed skyline and plinths underneath live bulbs.
let plate
function poly(c,col,...points) {
  c.beginPath();c.moveTo(points[0],points[1])
  for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
  c.closePath();c.fillStyle=col;c.fill()
}
function grad(c,y,h,...stops) {
  const g=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
  return g
}
function arc(c,x,y,r,col,w,a=0,b=TAU) {
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function star(c,x,y,r,col,n=4,inner=.26) {
  c.beginPath()
  for(let i=0;i<n*2;i++){
    const a=PI*i/n-PI/2,l=i%2?r*inner:r
    c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))
  }
  c.closePath();c.fillStyle=col;c.fill()
}
function light(c,x,y,r,col) {
  glow(c,x,y,r*4.8,col+'7a')
  circle(c,x,y,r+2,'#0c0523')
  circle(c,x,y,r,col)
  circle(c,x-r*.2,y-r*.2,r*.54,'#fff5ed')
}
function bolt(c,x,y,r,col){
  c.save();c.translate(x,y);c.scale(r/32,r/32)
  poly(c,col,-3,-34,18,-34,4,-6,20,-6,-14,34,-5,4,-19,4)
  c.restore()
}
function chevron(c,x,y,a,col,w=19) {
  c.save();c.translate(x,y);c.rotate(a)
  poly(c,col,-w,7,0,-5,w,7,w,1,0,-12,-w,1)
  c.restore()
}
function surface(c) {
  const random=rng(1905)
  rect(c,0,0,1280,720,grad(c,0,720,'#120b2a','#401252','#180922','#0c071e'))
  for(const x of [0,1280]) {
    glow(c,x,299,392,'#ac24dd58')
    for(let j=0;j<12;j++)line(c,x,115+j*56,x===0?335:945,-98+j*56,j%3?'#450e605a':'#6c2e8c7c',7)
  }
  for(let i=0;i<480;i++){
    const x=random()*1280,y=random()*720
    circle(c,x,y,random()*1.6,i%3?'#e688e970':'#b4faff98')
    if(i%13===0)star(c,x,y,4+random()*5,'#eee3ff8c')
  }
  c.lineJoin='round';c.lineCap='round'
  function frame(w,col){
    c.beginPath();c.moveTo(484,620);c.lineTo(288,503);c.lineTo(232,438)
    c.lineTo(232,253);c.quadraticCurveTo(245,86,426,59);c.lineTo(854,59)
    c.quadraticCurveTo(1035,86,1048,253);c.lineTo(1048,438);c.lineTo(992,503)
    c.lineTo(796,620);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  frame(52,'#070519');frame(40,'#5b2776');frame(32,'#251137');frame(19,'#8224bd');frame(8,'#ff40d9');frame(3,'#fff1fa')
  c.save()
  c.beginPath();c.moveTo(478,622);c.lineTo(285,502);c.lineTo(244,431)
  c.lineTo(241,240);c.quadraticCurveTo(268,96,441,68);c.lineTo(839,68)
  c.quadraticCurveTo(1012,96,1039,240);c.lineTo(1036,431);c.lineTo(995,502)
  c.lineTo(802,622);c.lineTo(724,719);c.lineTo(556,719);c.closePath();c.clip()
  rect(c,215,40,860,690,grad(c,68,650,'#100a30','#241152','#3b135d','#100929','#241349'))
  glow(c,640,267,290,'#802ee98c')
  for(let i=0;i<210;i++)circle(c,240+random()*810,70+random()*387,random()*1.45,'#f9d5ff96')
  const sun=grad(c,170,208,'#ff9763','#ff3fb2','#a81fc6')
  c.save();c.beginPath();c.arc(640,291,119,0,TAU);c.clip()
  rect(c,510,170,260,98,sun)
  for(let i=0;i<9;i++)rect(c,510,268+i*17,260,15-i*1.35,sun)
  c.restore()
  for(let layer=0;layer<2;layer++)for(let x=245;x<1040;){
    const w=16+random()*37,h=27+random()*105+Math.min(111,Math.abs(x-640)*.36)
    const y=442-h+layer*50
    const fill=layer?'#100c29':'#39135e'
    rect(c,x,y,w,445-y,fill)
    rect(c,x,y,w,2,layer?'#7469cb':'#fd54ce9e')
    if(random()<.32) {
      line(c,x+6,y,x+6,y-19,fill,3)
      circle(c,x+6,y-19,2,pink)
    }
    for(let j=y+9;j<441;j+=9)for(let k=x+4;k<x+w-2;k+=7)if(random()<.3)
      rect(c,k,j,3,4,random()<.53?'#bc5afa91':'#51c4eb83')
    x+=w+random()*4
  }
  rect(c,245,441,800,282,grad(c,441,273,'#472475','#201243','#080725'))
  for(let i=-11;i<=11;i++)line(c,640+i*24,441,640+i*146,720,'#a33bee76',1.8)
  for(let j=0;j<16;j++){
    const y=441+Math.pow(j,2)*1.31
    line(c,252,y,1030,y,j?'#a33bee70':'#ff61d5',j?1.8:3)
  }
  for(let i=0;i<2;i++) {
    c.save();if(i){c.translate(1280,0);c.scale(-1,1)}
    const col=hues[i]
    for(let j=0;j<3;j++){
      const w=6+j*5
      c.beginPath();c.moveTo(326-w,407)
      c.lineTo(326-w,244);c.quadraticCurveTo(342-w,123-w,466,118-w)
      c.strokeStyle=col+(j?'50':'b1');c.lineWidth=1.8;c.stroke()
    }
    for(let j=0;j<3;j++)chevron(c,301,278+j*35,0,col+'a0',13)
    poly(c,'#140928',354,363,509,498,449,503,373,440)
    poly(c,'#551878',366,377,487,490,447,495,380,435)
    for(let j=0;j<4;j++)line(c,395+j*14,425+j*15,388+j*15,432+j*15,col,4)
    for(let k=0;k<3;k++)chevron(c,551+k*23,400+k*23,-.72,col+'98',12)
    c.restore()
  }
  c.restore()
  for(const [x,y,u,v,k] of rails){
    const col=k?purple:(x+u<=1280?cyan:pink)
    line(c,x,y+7,u,v+7,'#080517',k?30:25)
    line(c,x,y,u,v,'#150820',k?28:24)
    line(c,x,y,u,v,k?'#763fbe':'#514275',k?23:17)
    line(c,x,y,u,v,col,k?16:11)
    line(c,x,y,u,v,'#fffaff',k?5:3.1)
    const n=Math.floor(Math.hypot(u-x,v-y)/27)
    for(let j=1;j<n;j++){
      const f=j/n
      circle(c,x+(u-x)*f,y+(v-y)*f,2.5,'#fff')
    }
    if(k)for(const [qx,qy] of [[x,y],[u,v]]) {
      circle(c,qx,qy,12,'#201240',col,2)
      circle(c,qx,qy,5,'#efdcff')
    }
  }
  for(const [x,y,r,col] of posts){
    glow(c,x,y,r*2.1,col+'89')
    circle(c,x,y+8,r+9,'#07051adf')
    arc(c,x,y,r+8,col+'75',3)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      const u=x+Math.cos(a)*(r+12),v=y+Math.sin(a)*(r+12)
      circle(c,u,v,3.1,col)
    }
  }
  for(let i=0;i<2;i++){
    const x=i?1165:115,col=hues[i]
    glow(c,x,334,175,col+'38')
    for(let k=0;k<3;k++){
      const y=296+k*75
      poly(c,'#150b2c',x-70,y-25,x,y-46,x+70,y-25,x+70,y+34,x,y+50,x-70,y+34)
      chevron(c,x,y-26,0,col+'86',55)
    }
    for(let j=0;j<6;j++) {
      const x1=i?1012-j*38:268+j*38,y=523+j*24
      light(c,x1,y,5,j%2?col:gold)
    }
    for(let j=0;j<4;j++) {
      const u=x+(j%2?1:-1)*(43+j*4),v=115+j*32
      star(c,u,v,5+j*1.5,col)
    }
  }
}
function bottom(c){
  if(!plate){
    const bg=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!bg){surface(c);return}
    bg.width=1280;bg.height=720;surface(bg.getContext('2d'));plate=bg
  }
  c.drawImage(plate,0,0)
}
function bumperArt(c,index,f,t) {
  const [x,y,r,col]=posts[index],size=r+f*4
  c.save();c.translate(x,y)
  if(f)glow(c,0,0,102,col+'cc')
  circle(c,0,0,size+3,'#1c0d36','#06051a',3)
  circle(c,0,0,size,col)
  circle(c,0,0,size-6,'#200e3e')
  arc(c,0,0,size-8,'#d1b6ff',2,.65,2.3)
  arc(c,0,0,size-8,'#ffffff',2,3.8,5.2)
  const g=c.createRadialGradient(-9,-10,2,0,0,size*.87)
  g.addColorStop(0,'#fff');g.addColorStop(.5,col);g.addColorStop(1,'#601d89')
  circle(c,0,0,size-11,g)
  if(index===2)bolt(c,0,0,22,'#fff4fc')
  else star(c,0,0,size*.45,'#fff6ee',5,.46)
  for(let j=0;j<3;j++){
    const a=t*1.5+j*TAU/3
    arc(c,0,0,size+6,col,3,a,a+.63)
  }
  if(f)arc(c,0,0,size+9+(1-f)*25,col,1+f*2)
  c.restore()
}
function paddle(c,i,a) {
  const x=pivot(i),dx=Math.cos(a)*side(i)*ARM,dy=Math.sin(a)*ARM,col=hues[i]
  line(c,x,BASE+9,x+dx,BASE+dy+9,'#060416bd',34)
  line(c,x,BASE,x+dx,BASE+dy,'#130b22',34)
  line(c,x,BASE,x+dx,BASE+dy,col,28)
  line(c,x,BASE+3,x+dx,BASE+dy+3,i?'#ea3288':'#087ec4',14)
  line(c,x,BASE-4,x+dx,BASE+dy-4,'#fff5ff',5)
  circle(c,x,BASE,20,'#150938',col,4)
  circle(c,x,BASE,11,'#956ac6')
  circle(c,x-2,BASE-3,7,'#e3deff')
  line(c,x-3,BASE-6,x+3,BASE+2,'#4e3271',2.7)
  glow(c,x+dx,BASE+dy,32,col+'70')
}
function chrome(c,x,y,r){
  glow(c,x,y,r*2.6,'#c6ffffac')
  circle(c,x,y+3,r+2,'#171029')
  const g=c.createRadialGradient(x-r*.4,y-r*.6,1,x,y,r)
  g.addColorStop(0,'#fff');g.addColorStop(.37,'#edffff');g.addColorStop(.62,'#93eaff')
  g.addColorStop(.73,'#423472');g.addColorStop(.95,'#a18cf2');g.addColorStop(1,'#fff')
  circle(c,x,y,r,g,'#ffffff',1.5)
  star(c,x-r*.35,y-r*.51,r*.88,'#fff')
}
function laneArt(c,s,i,t,cover) {
  const x=lanes[i],on=cover||s.lane[i]||s.lights[i]>0
  glow(c,x,166,61,on?'#ffc925b3':'#ffbf3e35')
  circle(c,x,165,25,'#250d3a',on?gold:'#c89870',3)
  star(c,x,165,19,on?gold:'#936354',5,.47)
  if(on)star(c,x,165,12,'#fffcdd',5,.48)
  for(let j=0;j<3;j++)chevron(c,x,201+j*15,0,on||Math.floor(t*5+j)%3===0?gold:'#7d5675',9)
}
function cabinet(c,s,t,cover){
  for(let i=0;i<2;i++) {
    const x=i?1165:115,col=hues[i],p=s.flip[i]
    const fill=cover?1:1-p.cool/3.15
    const bright=p.down||cover
    for(const m of [-1,1])for(let j=0;j<11;j++){
      const y=265+j*22
      const lit=cover||j>=10-s.streak||Math.floor(t*8+j)%11===0
      if(lit)light(c,x+m*78,y,3.7,col)
      else circle(c,x+m*78,y,4,'#643f7f')
    }
    glow(c,x,333,116,bright?col+'92':col+'5d')
    circle(c,x,333,63,'#0a061d','#69459a',4)
    arc(c,x,333,55,col+'36',7)
    if(fill>0)arc(c,x,333,55,col,7,-PI/2,-PI/2+TAU*fill)
    bolt(c,x,333,33,fill>=1?col:'#5d467e')
    if(!cover) {
      label(c,s.solo&&i?'CPU':'P'+(i+1),x,219,35,col)
      label(c,s.solo&&i?'AUTO':fill===1?'NUDGE':p.cool.toFixed(1)+' s',x,423,17,col)
      if(!s.solo||i===0)label(c,fill===1?'READY':'CHARGING',x,444,13,'#cdc7f3')
      const kx=i?901:379,ky=610
      for(let j=0;j<3;j++)chevron(c,kx,ky+j*15,0,bright?col:col+'72',13)
    }
  }
}
function impacts(c,x,y,age,col,n,cover) {
  const f=age/.6
  c.save();c.globalAlpha=Math.max(0,1-f)
  glow(c,x,y,53,col+'7d')
  for(let j=0;j<14;j++){
    const a=j*2.4,d=(j%3*22+46)*(1-(1-f)**4)
    const dx=Math.cos(a),dy=Math.sin(a)
    if(j%3)line(c,x+dx*d,y+dy*d,x+dx*(d+11),y+dy*(d+11),col,3)
    else star(c,x+dx*d,y+dy*d,6,'#fff')
  }
  if(n&&!cover){
    const yy=y-33-f*42
    rect(c,x-29,yy-11,58,23,'#120727db',8)
    label(c,'+'+n,x,yy,16,col)
  }
  c.restore()
}
function hud(c,s) {
  const left=Math.max(0,Math.ceil(TIME-s.t))
  rect(c,26,20,216,54,'#100a28ec',17)
  label(c,'TIME',74,47,17,'#e2c4fe')
  label(c,Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),165,47,29,left>10?'#fff':pink)
  rect(c,870,20,224,54,'#100a28ed',17)
  label(c,'JACKPOTS',945,47,17,gold)
  label(c,s.jack,1043,47,27)
  const multi=Math.min(4,1+Math.floor(Math.max(0,s.streak-1)/2))
  if(s.banner>0 || s.streak>=2) {
    const msg=s.banner?s.news:s.streak+' HITS   ×'+multi
    rect(c,527,438,226,44,'#120a2bf2',13)
    label(c,msg,640,459,s.banner?21:25,s.banner?gold:multi>1?cyan:'#fff')
    if(!s.banner&&s.chain)rect(c,546,476,188*s.chain/2.24,3,pink,1.5)
  }
  // A lit miniature of the four bumpers shows which ones still need a hit.
  rect(c,47,501,136,137,'#100a28c9',22)
  for(let j=0;j<4;j++){
    const [x,y,,hue]=posts[j],lit=s.lit&(1<<j)
    const px=115+(x-640)*.225,py=552+(y-243)*.31
    if(lit)glow(c,px,py,24,hue+'94')
    circle(c,px,py,10,lit?hue:'#211735',hue,2)
  }
  label(c,s.lit===15?'SAVE READY':'BALL SAVE',115,618,16,s.lit===15?gold:'#dbceff')
  if(s.lit===15){
    glow(c,640,691,87,'#ffcd4573')
    line(c,487,695,793,695,gold,4)
    line(c,487,693,793,693,'#fff',2)
  }else if(s.t<5)label(c,'Light both stars for multiball',640,682,19,'#ffe8a9')
}
export function draw(c,s,view) {
  const cover=view.cover,t=cover?1.92:s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  if(!cover&&s.shake){
    rect(c,0,0,1280,720,'#100821')
    c.translate(s.shake*19*Math.sin(t*158),s.shake*13*Math.cos(t*170))
  }
  bottom(c);cabinet(c,s,t,cover)
  for(let i=0;i<2;i++)laneArt(c,s,i,t,cover)
  for(let i=0;i<4;i++)bumperArt(c,i,cover?(i===2?.8:.3):s.posts[i]/.26,t)
  for(let i=0;i<2;i++)paddle(c,i,cover?(i?.34:-.47):s.flip[i].a)
  if(cover) {
    for(const [x,y,dx,dy,color] of [[724,304,1,-.44,cyan],[513,387,-.56,-1,pink]]) {
      for(let j=15;j>=0;j--) {
        const f=1-j/16
        c.globalAlpha=f*.81
        circle(c,x-dx*j*9,y-dy*j*9,4+f*21,color)
      }
      c.globalAlpha=1;impacts(c,x,y,.26,color,0,true)
      chrome(c,x,y,26)
    }
  } else {
    for(const [x,y,at,col,n] of s.fx)impacts(c,x,y,s.t-at,col,n,false)
    hud(c,s)
    for(const b of s.balls){
      for(let j=0;j<b.trail.length;j++) {
        const [x,y]=b.trail[j],f=(j+1)/b.trail.length
        c.globalAlpha=f*.79;circle(c,x,y,f*11,s.balls.length>1?gold:'#7dccff')
      }
      c.globalAlpha=1
      chrome(c,b.x,b.y,R)
    }

  }
  c.restore()
}

export { surface, cabinet, laneArt, hud, impacts, rails, posts }
