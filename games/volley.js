export const meta={
  id:'volley',title:'Sunset Volley',genre:'Sports',color:'#ff905d',
  goal:'Land the ball on the crabs’ sand. First team to seven wins.',
  controls:'Move with A/D. Dig automatically. Space jumps to spike. Hold Shift to set.',
  tip:'Set, then jump on gold. Spike into the marked sand for +65. Steer left for a short spike or release to aim deep.',
  target:950
}

const PI=Math.PI, TAU=2*PI, SAND=598, FLOOR=577, G=980, NET=418
const colors=['#5ff5ff','#ff819b','#ff613c','#ff8b30']
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
const rand=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)

function actor(x){return {x,y:SAND,vx:0,vy:0,hit:0,jump:false,step:0,sand:0}}
export function create(seed,solo) {
  return {seed,solo,t:0,score:0,points:[0,0],p:[actor(180),actor(456),actor(817),actor(1100)],
    ball:{x:1100,y:461,vx:0,vy:0,rot:0},wait:1.5,serve:3,landing:0,rally:0,best:0,
    side:0,set:-1,catcher:0,ready:0,aim:0,last:-1,burst:0,bx:0,by:0,shot:0,combo:false,perfect:false,aces:0,
    short:!!(seed&1),bullseye:false,targets:0}
}

// Predict the descending intercept at head height, including when a jump
// starts early and the ball is still rising.
function intercept(b,y=492) {
  const time=(-b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*G*(y-b.y))))/G
  return b.x+b.vx*Math.max(0,time)
}

// Time the jump against the descending ball at the highest reachable contact.
export function jumpWindow(s){
  if(s.set<0||s.wait)return false
  const b=s.ball,until=(-b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*G*(322-b.y))))/G
  return until>.39&&until<.75
}
function send(s,x,apex,side,spike=false) {
  const b=s.ball
  let flight=Math.sqrt(Math.max(0,2*(b.y-apex)/G))+Math.sqrt(2*(FLOOR-apex)/G)
  if(spike) {
    flight=.49+Math.abs(b.x-x)/1850
    if(s.perfect)flight*=.79
    // Angle a cross-court spike up just enough to clear the tape.
    const f=(640-b.x)/(x-b.x)
    if(f>0 && f<1) {
      const drop=b.y+(FLOOR-b.y)*f-NET+36
      flight=Math.max(flight,Math.sqrt(Math.max(0,2*drop/(G*f*(1-f)))))
    }
  }
  b.vx=(x-b.x)/flight
  b.vy=(FLOOR-b.y)/flight-G*flight*.5
  s.landing=intercept(b);s.side=side
  const near=side?2:0, far=near+1
  s.catcher=Math.abs(s.p[near].x-s.landing)<Math.abs(s.p[far].x-s.landing)?near:far
  if(!side && s.solo && s.set<0 && s.landing<340)s.catcher=0
  if(s.set>=0)s.catcher=s.set
  const spread=side?(spike?154:25+Math.min(82,11*s.rally)):6
  s.aim=s.landing+(rand(s)*2-1)*spread
  s.ready=s.t+(side?(spike?.28:.23)+rand(s)*.18:.05)
  s.shot=spike?1:0
}

// The toss follows the server during the countdown, even after a long rally.
function toss(s) {
  const p=s.p[s.serve],crab=s.serve>1
  const x=p.x+(crab?-20:15)
  const y=Math.min(p.y-154,Math.abs(x-640)<110 ? NET-40 : 444)
  return {x,y}
}
function start(s,fx) {
  const b=s.ball, crab=s.serve>1
  if(s.points[0]+s.points[1])s.short=!s.short
  s.bullseye=false
  Object.assign(b,toss(s))
  s.rally=0;s.last=s.serve;s.set=-1;s.combo=false;s.perfect=false
  send(s,crab?(s.points[0]+s.points[1]?82+rand(s)*450:176):877+rand(s)*260,131,crab?0:1)
  s.p[s.serve].hit=.28
  fx('pop',1.04)
}

function move(s,i,dt,input,fx) {
  const p=s.p[i],crab=i>=2,bot=crab||s.solo&&i===1
  let x=input?.x||0,jump=input?.ap||input?.a&&!p.jump
  p.jump=!!input?.a
  p.hit=Math.max(0,p.hit-dt);p.sand=Math.max(0,p.sand-dt)
  if(bot) {
    const active=!s.wait && s.catcher===i && s.t>=s.ready
    const target=active?s.aim:[180,456,817,1096][i]
    x=clamp((target-p.x)/19,-1,1)
    jump=active&&!crab&&s.set===i&&jumpWindow(s)&&Math.abs(s.aim-p.x)<70
  }
  const speed=crab?172+Math.min(54,s.points[0]*10):394
  p.vx+=(speed*x-p.vx)*(1-Math.exp(-20*dt))
  p.x=clamp(p.x+p.vx*dt,crab?698:43,crab?1236:582)
  p.step+=Math.abs(p.vx)*dt*.051
  if(jump && p.y===SAND) {
    p.vy=-570;p.sand=.26
    fx('jump',i?1.28:1,.5)
  }
  p.vy+=G*dt;p.y+=p.vy*dt
  if(p.y>=SAND) {
    if(p.vy>180)p.sand=.32
    p.y=SAND;p.vy=0
  }
}

function volley(s,i,input,fx) {
  const b=s.ball,p=s.p[i],crab=i>=2,other=1-i
  s.burst=.37;s.bx=b.x;s.by=b.y;s.last=i;s.rally++;p.hit=.27
  s.best=Math.max(s.best,s.rally)
  const assist=s.set===i
  s.set=-1;s.combo=false;s.perfect=false
  if(crab) {
    const x=rand(s)<.32?28+rand(s)*30:120+rand(s)*395
    send(s,x,117+rand(s)*60,0)
    fx('pop',.91)
  } else if((input?.b || s.solo && i===1) && !assist) {
    s.set=other
    const a=s.p[other]
    send(s,clamp(a.x+a.vx*.14,88,545),119,0)
    fx('bell',1.38,.68)
  } else {
    const spike=p.y<SAND-46
    s.combo=spike&&assist
    s.perfect=s.combo&&p.y<=SAND-141&&Math.abs(b.x-p.x)<=42
    if(s.perfect)s.aces++
    const x=spike?(input?.x<-.2?922:1246):828+rand(s)*410
    send(s,x,131+rand(s)*20,1,spike)
    s.score+=s.perfect?90:s.combo?55:spike?24:assist?20:8
    fx(spike?'dash':'pop',spike?1.23:1.11)
    if(s.combo)fx('gem',s.perfect?1.94:1.55)
  }
}

function point(s,fx) {
  const side=s.ball.x<640?1:0
  if(!side&&s.shot&&Math.abs(s.ball.x-(s.short?922:1246))<58){
    s.bullseye=true;s.targets++;s.score+=65
    fx('gem',1.78,.78)
  }
  s.points[side]++;s.wait=1.66;s.shot=0;s.set=-1
  s.bx=s.ball.x;s.by=FLOOR;s.burst=.37;s.ball.y=FLOOR
  s.serve=side?3:0
  if(!side) {s.score+=100;fx('bell',1.25)}
  else fx('hit',.81)
  if(s.points[side]>=7) {
    s.end={win:!side,title:side?'Crabs take the cup':'Beach champions!',
      detail:`Final score ${s.points[0]}–${s.points[1]}   •   Best rally ${s.best}   •   ${s.aces} perfect spikes   •   ${s.targets} targets`}
  }
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.burst=Math.max(0,s.burst-dt)
  for(let i=0;i<4;i++)move(s,i,dt,(s.solo&&i===1)?null:inputs[i],fx)
  const b=s.ball
  if(s.wait>0) {
    s.wait=Math.max(0,s.wait-dt)
    if(!s.wait)start(s,fx)
    return
  }
  b.x+=dt*b.vx;b.y+=b.vy*dt+.5*G*dt*dt;b.vy+=G*dt;b.rot+=dt*b.vx*.012
  if(Math.abs(b.x-640)<26&&b.y>NET-20 && (b.x-640)*b.vx<0) {
    const sign=b.x<640?-1:1
    b.x=640+sign*27;b.vx=sign*123;b.vy=-178
    s.side=sign===1?1:0;s.set=-1;s.landing=intercept(b)
    s.aim=s.landing;s.catcher=s.side?2:1;s.shot=0;fx('tick',.71)
  }
  if(b.vy>0) {
    let best=-1,gap=999
    for(let i=s.side*2;i<s.side*2+2;i++) {
      const p=s.p[i],dx=Math.abs(b.x-p.x)
      if(s.set>=0 && i!==s.set)continue
      if(i<2){
        if(p.y-b.y>116||p.y-b.y<32||dx>56)continue
      }else{
        // A perfect spike can slip past the claws. The crab must meet it head-on.
        if(p.y-b.y>107||p.y-b.y<(s.perfect?82:62)||dx>(s.perfect?24:s.shot?36:44))continue
      }
      if(dx<gap) {gap=dx;best=i}
    }
    if(best>=0)volley(s,best,s.solo&&best===1?null:inputs[best],fx)
  }
  if(b.y>=FLOOR && b.vy>0)point(s,fx)
}


// The static sky, reefs and palms are painted once. Moving foam, birds,
// sunlight and sand kicks are tied to the game clock.
let coast
function oval(c,x,y,w,h,col,rot=0){
  c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=col;c.fill()
}
function line(c,col,w,x,y,u,v) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function box(c,x,y,w,h,col,r=0) {
  c.fillStyle=col
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
}
function shape(c,col,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=col;c.fill()
}
function grad(c,y,h,...cols) {
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
  return g
}
function glow(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  oval(c,x,y,r,r,g)
}
function star(c,x,y,r,col) {
  shape(c,col,x-r,y,x-r*.16,y-r*.17,x,y-r*1.32,x+r*.16,y-r*.17,x+r,y,x+r*.16,y+r*.17,x,y+r*1.32,x-r*.16,y+r*.17)
}
function txt(c,str,x,y,size,col='#fff') {
  c.textBaseline='middle';c.textAlign='center';c.font='800 '+size+'px Outfit, sans-serif'
  c.fillStyle=col;c.fillText(str,x,y)
}
function palm(c,x,y,z,flipped=false) {
  c.save();c.translate(x,y);c.scale(flipped?-z:z,z)
  c.beginPath();c.moveTo(-22,346);c.quadraticCurveTo(-54,141,0,0)
  c.quadraticCurveTo(-27,181,18,346);c.fillStyle='#492c51';c.fill()
  for(let i=0;i<10;i++) {
    c.save();c.rotate(i*.65-.7)
    const r=150+Math.cos(i*1.35)*42
    shape(c,'#442851',-4,0,r*.3,-33,r*.74,-27,r,8,r*.55,-8,9,13)
    for(let j=1;j<11;j++){
      const u=j/11,rx=u*r,ry=-Math.sin(PI*u)*20
      shape(c,j%3?'#402749':'#573059',rx-11,ry-2,rx+7,ry-5,rx+24,ry+10+Math.sin(PI*u)*20)
    }
    c.restore()
  }
  for(let j=0;j<3;j++)oval(c,j*13-8,14+j%2*6,10,12,'#2e244a')
  c.restore()
}
function paint(c) {
  const random={seed:0x7012},r=()=>rand(random)
  box(c,0,0,1280,440,grad(c,0,411,'#6351a7','#ce639d','#ff847c','#ffb578','#ffe98a'))
  for(let i=0;i<47;i++) {
    const x=r()*1280,y=58+r()*246,w=25+r()*135
    const fill=grad(c,y-25,44,'#e685a6ab','#ffbb98c4','#ffd68e91')
    oval(c,x,y,w,5+r()*6,fill)
    for(let k=-2;k<3;k++)oval(c,x+w*.29*k,y-5,w*.35,r()*19+4,fill)
    line(c,'#ffdbac8e',2,x-w*.5,y+11,x+w*.87,y+11)
  }
  glow(c,811,322,324,'#ffdb58c9')
  oval(c,811,317,106,106,grad(c,214,185,'#ffffd9','#fffac1','#ffe58e'))
  for(let i=0;i<6;i++) box(c,690,334+i*13,241,1+i*.68,'#ffb473')
  for(let layer=0;layer<3;layer++){
    const col=['#cd647d','#a8507e','#663d72'][layer]
    for(const side of [-1,1]){
      c.save();c.translate(side===1?0:1280,0);c.scale(side,1)
      const edge=(side===1?722:390)-layer*115
      c.beginPath();c.moveTo(0,411)
      for(let x=0;x<edge;x+=6) {
        const h=Math.pow(1-x/edge,.43)*(112-layer*26+29*Math.cos(x*.044+layer)+26*Math.sin(x*.014)+r()*12)
        c.lineTo(x,406-h)
      }
      c.lineTo(edge,411);c.fillStyle=col;c.fill()
      c.restore()
    }
  }
  box(c,0,401,1280,151,grad(c,402,144,'#794e9e','#738ccc','#4ab8c1','#78e4cc'))
  for(let i=0;i<475;i++){
    const x=r()*1280,y=r()*128+409
    line(c,i%4?'#b5fffc59':'#5149875e',r()*2+.6,x,y,x+r()*51,y)
  }
  for(let i=0;i<104;i++) {
    const y=r()*131
    oval(c,811+(r()-.5)*(202+y*.74),401+y,r()*41+5,1.1+r()*2.2,i%3?'#ffb98192':'#fff6b4cc')
  }
  // Outrigger and its reflection.
  for(const [x,y,z] of [[1008,433,1],[456,415,.65]]) {
    c.save();c.translate(x,y);c.scale(z,z)
    shape(c,'#65355b',-39,-8,36,-8,23,1,-22,1)
    line(c,'#603456',3,0,-6,0,-70)
    shape(c,'#fff5c1',-3,-69,-35,-13,-3,-13)
    shape(c,'#ff7477',4,-60,28,-13,4,-13)
    for(let i=0;i<6;i++)oval(c,2*Math.sin(i*1.3),4+i*4,24-i*3,1.25,'#522b6269')
    c.restore()
  }
  box(c,0,531,1280,189,grad(c,532,196,'#ffda8c','#ffd386','#ffaf66','#e68168'))
  for(let i=0;i<2300;i++){
    const x=r()*1280,y=540+r()*180
    oval(c,x,y,r()*3+.4,r()*1.25+.2,i%3?'#e16d514d':'#fff7b68c')
  }
  for(let j=0;j<2;j++){
    line(c,'#b8524896',4,0,560+j*79,1280,560+j*79)
    line(c,'#fff9c4',4,0,557+j*79,1280,557+j*79)
  }
  for(const x of [50,1230])line(c,'#fff4b2',5,x,556,x+(x<640?-43:43),637)
  palm(c,33,172,1.1)
  palm(c,1245,182,1.04,true)
  palm(c,1172,344,.57,true)
  for(let side of [-1,1]) {
    c.save();c.translate(side===1?0:1280,0);c.scale(side,1)
    for(let j=0;j<12;j++){
      const x=j*14-30
      shape(c,j%2?'#164463':'#2e5267',x-44,720,x-135+r()*180,647+r()*39,x+8,720)
    }
    c.restore()
  }
}
function background(c,t) {
  if(!coast){
    const surface=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(surface) {surface.width=1280;surface.height=720;paint(surface.getContext('2d'));coast=surface}
  }
  if(coast)c.drawImage(coast,0,0)
  else paint(c)
  for(let j=0;j<2;j++) {
    c.beginPath()
    for(let x=-5;x<=1290;x+=10)c.lineTo(x,526+j*6+Math.sin(x*.037+t*2)*3.9+Math.sin(x*.06+t)*2)
    c.strokeStyle=j?'#fff9dd':'#baf6d9';c.lineWidth=j?5:13;c.stroke()
  }
  for(let j=0;j<25;j++) {
    const f=Math.sin(t*3+j*2.6)
    star(c,699+j*173%214,406+j*87%105,2.5+2*f,'#fff9da')
  }
  for(let i=0;i<5;i++){
    const x=273+(t*17+i*79)%714,y=156+i*32%126,h=4+Math.sin(t*3+i)*4
    c.beginPath();c.moveTo(x-14,y-h);c.quadraticCurveTo(x-4,y-h,x,y+2)
    c.quadraticCurveTo(x+4,y-h,x+14,y-h);c.strokeStyle='#743967';c.lineWidth=2.7;c.stroke()
  }
}
function net(c,t) {
  oval(c,652,SAND,43,8,'#a354446b')
  box(c,636,NET,36,178,'#51334a38')
  for(let i=0;i<14;i++)line(c,'#703c63',1.6,640,NET+i*13,672,NET+i*13-16)
  for(let i=0;i<4;i++)line(c,'#703c63',1.6,640+i*10,NET-i*5,640+i*10,SAND-i*5)
  line(c,'#ffedb9',9,640,NET,673,NET-16)
  line(c,'#603957',9,673,NET-25,673,578)
  box(c,629,NET-5,22,190,'#512f58',9)
  box(c,632,NET,16,179,'#3382ac',6)
  box(c,634,NET+6,5,160,'#6ee8e2',4)
  for(let i=0;i<3;i++)box(c,630,NET+12+72*i,20,10,'#fff4c6',3)
  line(c,'#562e56',4,640,NET-5,640,NET-56)
  shape(c,'#ff4e59',641,NET-56,687,NET-48+5*Math.sin(t*5),641,NET-32)
}
function bird(c,p,i,t,z=1,cover=false) {
  const hue=colors[i],deep=i?'#c83868':'#1671a1',edge='#4a2945'
  const stride=Math.sin(p.step)*Math.min(10,Math.abs(p.vx)*.04)
  c.save();c.translate(p.x,p.y);c.scale(z,z);c.rotate(p.vx*.00017)
  for(const side of [-1,1]) {
    oval(c,14*side,-8+side*stride,13,8,edge)
    oval(c,14*side,-9+side*stride,10,6,'#ff9a26')
  }
  c.translate(0,-Math.abs(stride)*.4+Math.sin(t*6+i)*1.4)
  shape(c,deep,-25,-67,-62,-74,-51,-62,-63,-56,-25,-56)
  oval(c,0,-42,38,36,edge)
  oval(c,0,-42,34,32,hue)
  oval(c,4,-40,28,26,'#fff5ce')
  oval(c,0,-35,34,23,hue)
  oval(c,0,-67,42,39,edge)
  oval(c,0,-68,38.5,35.5,grad(c,-103,66,'#ffffe7','#fff4bc','#ffc763'))
  oval(c,0,-63,37,26,'#fff8db')
  for(let j=0;j<3;j++)oval(c,-14+j*9,-98-j%2*5,6,11,'#ffb72c',-.54+j*.44)
  box(c,-42,-88,83,15,edge,7);box(c,-41,-87,81,12,hue,6)
  line(c,'#fffceb',2,-34,-84,35,-84)
  for(const x of [-9,25]){
    oval(c,x,-65,5.7,7.7,'#41223a');oval(c,x+1,-68,2.2,2.2,'white')
    oval(c,x-5,-54,6,3,'#ff9d8d')
  }
  oval(c,11,-54,10,6,edge);oval(c,11,-55,9,4,'#ff941d')
  const lifted=p.hit>0||p.y<SAND-28
  for(const m of [-1,1]){
    const a=lifted?m*.64:m*1.02, yy=lifted?-68:-36
    oval(c,m*36,yy,12,21,edge,a)
    oval(c,m*36,yy,9,18,'#fff6d0',a)
  }
  star(c,2,-26,7,'#fff')
  c.restore()
}
function crab(c,p,i,t,z=1) {
  const col=colors[i],edge='#662441',step=Math.sin(p.step)*4
  c.save();c.translate(p.x,p.y);c.scale(z,z)
  const h=p.hit>0?21:0
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    for(let j=0;j<3;j++) {
      const x=19+j*12,y=-4-j*3+step*sign
      line(c,edge,9,19,-24,x,y);line(c,col,5,19,-24,x,y-1)
    }
    line(c,edge,12,28,-34,54,-54-h);line(c,col,7,28,-34,54,-54-h)
    oval(c,56,-58-h,18,19,edge);oval(c,56,-58-h,15,16,col)
    shape(c,edge,50,-77-h,58,-59-h,66,-76-h)
    c.restore()
  }
  oval(c,0,-37,46,33,edge)
  oval(c,0,-38,42,29,grad(c,-66,54,'#ffba58',col,'#e33446'))
  oval(c,0,-24,29,11,'#ffb168')
  for(const m of [-1,1]) {
    oval(c,m*17,-70,15,20,edge)
    oval(c,m*17,-71,12,16,'#fffbdc')
    oval(c,m*17-4,-70,6,10,'#381d42')
    oval(c,m*17-4,-74,2.5,3,'#fff')
    oval(c,m*27,-43,7,4,'#f24357')
  }
  c.beginPath();c.arc(0,-43,10,.2,PI-.2);c.strokeStyle=edge;c.lineWidth=3;c.stroke()
  c.restore()
}
function ball(c,b,z,fire) {
  c.save();c.translate(b.x,b.y)
  if(fire) {
    c.save();c.rotate(Math.atan2(b.vy,b.vx));c.scale(z,z)
    glow(c,-16,0,69,'#ffec50aa')
    for(let i=0;i<6;i++) {
      const y=7*i-19
      shape(c,i%2?'#fff29ccc':'#ff854ba6',0,y-5,-63-(i*31)%51,y*.56,0,y+5)
    }
    c.restore()
  }
  c.rotate(b.rot);c.scale(z,z)
  oval(c,0,0,24,24,'#422552')
  oval(c,0,0,21,21,'#fffbed')
  for(const fill of ['#fa4351','#ffb916','#28b5d6']) {
    c.rotate(TAU/3)
    c.beginPath();c.moveTo(0,0)
    c.quadraticCurveTo(-11,-8,-4,-20);c.quadraticCurveTo(6,-23,16,-13)
    c.quadraticCurveTo(3,-14,0,0);c.fillStyle=fill;c.fill()
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-11,-8,-4,-20)
    c.strokeStyle='#592648';c.lineWidth=1;c.stroke()
  }
  oval(c,-9,-10,7,3,'#ffffff9e',-.67);c.restore()
}
export function spikeMessage(s){
  if(s.set>=0){
    const who=s.set===1&&s.solo?'CPU':'P'+(s.set+1)
    if(s.p[s.set].y<SAND)return who+'  ·  Going up!'
    return who+(jumpWindow(s)?'  ·  Jump now!':'  ·  Get in the ring')
  }
  if(s.perfect)return 'Perfect team spike!   +90'
  if(s.combo)return 'Team spike!   +55'
  return ''
}
export function volleyEffects(c,s){
  if(!s.wait||s.bullseye){
    const x=s.short?922:1246,y=605,u=Math.min(x,1197),f=s.bullseye?1-s.wait/1.66:0
    oval(c,x,y,59,12,'#954335b3')
    oval(c,x,y,56,10,'#ffdd56')
    oval(c,x,y,37,7,'#df5136')
    oval(c,x,y,18,4,'#fffcc3')
    box(c,u-74,622,148,28,'#402446ed',14)
    txt(c,s.bullseye?'ON TARGET  +65':s.short?'SHORT  +65':'DEEP  +65',u,636,15,'#ffed8e')
    for(let j=0;j<9;j++){
      const k=(s.t*.9+j*.381)%1
      star(c,x+Math.sin(j*5)*(45+f*85),y-(s.bullseye?135:36)*k,Math.sin(PI*k)*(s.bullseye?10:5),'#fffdae')
    }
  }
  if(s.wait)return
  const b=s.ball
  c.save()
  if(!s.side){
    const x=clamp(s.landing,44,590),gold=jumpWindow(s)
    const col=gold?'#ffe462':s.set>=0?colors[s.set]:'#fff6cd'
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      const f=(s.t*1.65+j/3)%1
      c.globalAlpha=Math.sin(f*PI)
      const y=588-f*(gold?92:49)
      star(c,x+sign*(54+f*8),y,gold?9:5,col)
    }
  }
  // Trace the last fraction of the parabola without keeping a history buffer.
  const duration=Math.min(.17,s.burst?.37-s.burst:.17)
  for(let j=1;j<=15;j++){
    const f=j/15,age=f*duration
    const x=b.x-b.vx*age,y=b.y-b.vy*age+G*age*age*.5
    if(Math.hypot(x-b.x,y-b.y)<24)continue
    c.globalAlpha=(1-f)*(s.combo?.88:.56)
    if(s.combo){
      for(let k=0;k<2;k++)oval(c,x,y+Math.sin(f*TAU+s.t*17+k*PI)*13,14-f*10,9-f*6,colors[k])
      if(s.perfect&&j%2)star(c,x,y,10*(1-f),'#fff399')
    }else oval(c,x,y,6-f*4,6-f*4,s.set>=0?colors[s.set]:'#fff9df')
  }
  c.restore()
}
function hud(c,s) {
  box(c,23,20,270,55,'#402446ef',18)
  txt(c,'YOU',62,47,17,'#92f8ff');txt(c,s.points[0],110,47,31)
  txt(c,'–',148,47,20,'#f7c99f');txt(c,s.points[1],184,47,31)
  txt(c,'CRABS',242,47,16,'#ffad8e')
  box(c,951,20,154,54,'#402446ef',18)
  txt(c,'FIRST TO 7',1028,47,20,'#ffefa5')
  for(let i=0;i<2;i++) {
    const p=s.p[i],close=Math.abs(p.x-s.p[1-i].x)<57
    const x=clamp(p.x+(close?(i?25:-25):0),29,603)
    box(c,x-23,p.y-148,46,25,'#381c43eb',10)
    txt(c,i&&s.solo?'CPU':'P'+(i+1),x,p.y-135,15,colors[i])
  }
  let message=''
  if(s.wait)message=!s.points[0]&&!s.points[1]?'Watch the landing ring':s.serve===0?'Your point!':'Crab point!'
  else if(s.set>=0||s.combo)message=spikeMessage(s)
  else if(s.shot)message='Spike!'
  else if(s.rally>2)message=s.rally+' hit rally'
  else if(s.t<8)message='Stand in the ring to dig'
  if(message){
    const w=message.length*10+50
    box(c,640-w/2,659,w,41,'#402446ed',17)
    txt(c,message,640,679,20,s.combo?'#ffef80':'#fff9e2')
  }
}
export function draw(c,s,view) {
  c.save();c.lineCap='round';c.lineJoin='round'
  const cover=view.cover,t=cover?1.23:s.t
  background(c,t);net(c,t)
  if(cover) {
    oval(c,218,598,89,13,'#8e3a4369');oval(c,478,598,59,10,'#8e3a4357')
    bird(c,{...actor(214),vx:98},0,t,1.82)
    bird(c,{...actor(472),y:408,vx:206},1,t,1.97)
    crab(c,{...actor(871),hit:1},2,t,1.99)
    crab(c,actor(1122),3,t,1.51)
    ball(c,{x:632,y:208,rot:1.15,vx:700,vy:-267},2.35,true)
    for(let j=0;j<7;j++)star(c,496+j*53%193,145+j*71%147,6+j%3*3,'#fffbc6')
  } else {
    const b=s.ball
    if(!s.wait && !s.side) {
      const x=clamp(s.landing,40,593),r=49+Math.sin(t*8)*4
      const col=jumpWindow(s)?'#ffe462':s.set>=0?colors[s.set]:'#fffad2'
      oval(c,x,601,r+8,14,'#8a315990');oval(c,x,601,r,10,col)
      oval(c,x,601,r-6,6,'#a14e53')
      for(const sign of [-1,1])shape(c,col,x+sign*r,589,x+sign*(r+11),576,x+sign*(r-11),576)
    }
    for(const [i,p] of s.p.entries()){
      oval(c,p.x,600,46-(598-p.y)*.086,8,'#933b465c')
      if(p.sand>0)for(let j=0;j<9;j++){
        const d=1-p.sand/.32
        oval(c,p.x+Math.cos(j*2.4)*(25+43*d),SAND-Math.sin(d*PI)*(7+j*3),4*(1-d),3*(1-d),'#fff2b2')
      }
      if(i<2)bird(c,p,i,t)
      else crab(c,p,i,t)
    }
    volleyEffects(c,s)
    if(s.burst>0) {
      const f=1-s.burst/.37
      for(let j=0;j<11;j++){
        const a=TAU*j/11,r=23+f*(44+j%4*8)
        star(c,s.bx+Math.cos(a)*r,s.by+Math.sin(a)*r,(1-f)*9,'#fffac6')
      }
    }
    if(!s.wait || s.wait<.64 || !s.points[0]&&!s.points[1]) {
      const orb=s.wait?{...toss(s),rot:t}:b
      if(s.wait)orb.y-=13*Math.sin(t*7)
      oval(c,orb.x,603,19,5,'#8037546b')
      ball(c,orb,1,s.shot)
    }
    hud(c,s)
  }
  c.restore()
}
