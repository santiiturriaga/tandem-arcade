import {TAU,clamp,mix,rng,rect,circle,line,glow,label} from '../lib/kit.js'

export const meta={
  id:'switchyard',title:'Switchyard',genre:'Puzzle',color:'#a3e378',
  goal:'Route each train to its sun or moon station and keep the crossing clear for seven rounds.',
  controls:'Tap Space to switch your track before the fork. Hold Shift to brake.',
  tip:'When paths meet, let one engine go first. Release as soon as the warning clears to earn the express bonus.',
  target:2050
}

const crew=['#5ff5ff','#ff819b'], colors=['#ffbd39','#bb96ff']
export const lanes=[220,500], fork=366, join=888, finish=1143, rounds=7, limit=94
const {sin,cos,abs,floor}=Math
const slope=x=>clamp((x-fork)/(join-fork),0,1)
export const track=(x,i,j)=>{
  const r=slope(x)
  return mix(lanes[i],lanes[j],r*r*(3-2*r))
}
export const angle=(x,i,j)=>Math.atan2((lanes[j]-lanes[i])*6*slope(x)*(1-slope(x)),join-fork)

function dispatch(s) {
  const roll=rng((s.seed|0)^Math.imul(s.round+1,934019))
  const side=(s.seed>>>4)&1
  const pair=s.round===0?[0,1]:s.round===1?[1,0]:s.round===2?[side,side]:s.round===3?[1-side,1-side]:
    s.round===5?[1,0]:[floor(roll()*2),floor(roll()*2)]
  s.round++
  s.born=s.t
  s.speed=105+s.round*11
  s.delay=0
  s.crash=false
  // Allow the slower train enough time to yield one full train length.
  s.expressUntil=s.t+(finish-63+246)/s.speed
  s.express=false
  s.trains=pair.map((dest,i)=>({
    x:63+(s.round>2?floor(roll()*78):0),route:s.round===1?1-i:s.round===2?i:floor(roll()*2),
    dest,done:0,brake:false,lastY:0,switchAt:-2
  }))
}

export function create(seed,solo){
  const s={seed,solo,t:0,score:0,round:0,served:0,lives:3,chain:0}
  dispatch(s)
  return s
}

function conflict(s) {
  const [a,b]=s.trains
  return a.route===b.route || a.route===1
}
function risk(s) {
  const [a,b]=s.trains
  return !s.delay && conflict(s) && !a.done && !b.done && abs(a.x-b.x)<199 &&
    (a.route===b.route || Math.max(a.x,b.x)<810)
}
function touches(a,b) {
  if(abs(a.x-b.x)>173)return false
  // Check the engine, coach and their couplings along their actual curves.
  for(let u=0;u<=128;u+=16){
    const x=a.x-u, y=track(x,0,a.route)
    for(let v=0;v<=128;v+=16){
      const z=b.x-v
      if((x-z)**2+(y-track(z,1,b.route))**2<43*43) return true
    }
  }
  return false
}
function fail(s,fx) {
  s.lives--
  s.chain=0
  fx('hit',.78,.7)
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  if(s.delay){
    s.delay=Math.max(0,s.delay-dt)
    if(!s.delay) {
      if(s.lives<=0) s.end={win:false,title:'Service suspended',detail:'You delivered '+s.served+' of 14 trains before the line closed.'}
      else if(s.round===rounds) {
        const bonus=s.lives*120+floor(Math.max(0,limit-s.t)*6)
        s.score+=bonus
        s.end={win:true,title:'Last train home',detail:s.served+' of 14 trains delivered and a '+bonus+' point timetable bonus.'}
      } else dispatch(s)
    }
    return
  }
  if(s.t>=limit) {
    s.end={win:false,title:'End of service',detail:'You delivered '+s.served+' of 14 trains before the timetable expired.'}
    return
  }
  const [a,b]=s.trains
  for(let i=0;i<2;i++){
    const e=s.trains[i], ai=s.solo&&i===1, u=inputs[i]
    if(e.done)continue
    const y=ai?0:Math.sign(u.y)
    if(e.x<fork){
      const prev=e.route
      if(ai){if(s.t-s.born>.53)e.route=e.dest}
      else if(y&&y!==e.lastY)e.route=y>0?1:0
      else if(u.ap)e.route=1-e.route
      if(e.route!==prev){e.switchAt=s.t;fx('tick',1+i*.35,.75)}
    }
    e.lastY=y
    // Alternate who yields in solo play. Both players brake manually in co-op.
    e.brake=ai?!!(s.round%2)&&conflict(s)&&b.x>208&&abs(a.x-b.x)<210&&!a.done:!!u.b
    if(!e.brake)e.x+=s.speed*dt
  }
  if(!a.done&&!b.done&&touches(a,b)){
    s.crash=true
    fail(s,fx)
    fx('boom',.83,.68)
    s.delay=1.5
    return
  }
  for(const e of s.trains) if(!e.done&&e.x>=finish){
    e.done=e.dest===e.route?1:-1
    e.brake=false
    if(e.done===1){
      s.served++
      s.score+=105+Math.min(6,s.chain++)*8
      fx('bell',1+e.dest*.36,.7)
    } else if(!s.trains.some(other=>other!==e&&other.done<0)) fail(s,fx)
  }
  if(a.done===1&&b.done===1&&s.t<=s.expressUntil){
    s.express=true;s.score+=60
    fx('gem',1.72,.64)
  }
  if(!s.lives || a.done&&b.done)s.delay=1.17
}

function poly(c,col,...xy){
  c.beginPath();c.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  c.closePath();c.fillStyle=col;c.fill()
}
function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
}
function wash(c,y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
  return g
}
function pine(c,x,y,r,rnd) {
  c.save();c.translate(x,y);c.scale(r,r)
  oval(c,8,2,24,10,'#12392e44')
  rect(c,-5,-29,10,30,'#734733',3)
  const hue=rnd()
  const leaf=hue<.36?'#358754':hue<.73?'#247355':'#418e46'
  const light=hue<.36?'#81ba51':hue<.73?'#51a15f':'#96c548'
  for(let i=0;i<3;i++){
    const y=-12-i*18,w=29-i*5
    poly(c,'#1e5744',-w,y,0,y-41,w,y,9,y+5,0,y+2,-13,y+5)
    poly(c,leaf,-w,y-4,0,y-42,w-1,y-4,14,y-6,4,y-1,-8,y-5,-18,y)
    poly(c,light,-w,y-4,0,y-42,-3,y-16,-12,y-12,-14,y-7)
    poly(c,'#173c381e',0,y-42,w-1,y-4,15,y-6,0,y-2)
  }
  c.restore()
}
function birch(c,x,y,r,rnd){
  c.save();c.translate(x,y);c.scale(r,r)
  oval(c,10,1,28,10,'#173e2c52')
  rect(c,-5,-36,10,37,'#875538',3)
  const light=rnd()>.5?'#a6c844':'#d4d856'
  for(let i=0;i<4;i++){
    const x=[-15,17,0,-4][i],y=[-31,-32,-25,-48][i]
    circle(c,x,y,19,'#347649')
    circle(c,x-2,y-4,17,'#6ca73e')
    circle(c,x-5,y-10,11,light)
  }
  c.restore()
}
export const riverX=y=>626+65*sin(y*.009+1.4)
function ribbon(c,color,w,offset=0) {
  c.beginPath()
  for(let y=-16;y<=740;y+=6)c.lineTo(riverX(y)+offset,y)
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function station(c,i) {
  const x=1148,y=lanes[i]
  c.save();c.translate(x,y)
  oval(c,8,-26,117,66,'#25473345')
  rect(c,-108,-98,221,100,'#5a4b40',9)
  rect(c,-108,-108,221,98,'#e9cd94',8)
  for(let j=-100;j<100;j+=19)rect(c,j,-106,1.6,93,'#b79a6f')
  rect(c,-104,-20,213,6,'#fff4ba')
  rect(c,-82,-114,166,84,'#74472b',4)
  rect(c,-78,-106,155,69,'#ffecba')
  for(const x of [-57,-31,29,55]){
    rect(c,x-10,-82,20,34,'#624033',3)
    rect(c,x-7,-79,14,26,'#5a8d91',2)
    poly(c,'#b6dacc',x-7,-79,x+6,-79,x-7,-66)
    rect(c,x-1,-80,2,28,'#fff2cf');rect(c,x-7,-69,14,2,'#fff2cf')
    rect(c,x-11,-50,22,4,'#bc683c',2)
  }
  rect(c,-16,-81,32,51,'#6c4631',3)
  rect(c,-10,-76,20,26,'#25454c',2)
  rect(c,-10,-47,20,14,'#986a43')
  rect(c,48,-149,18,39,'#9b5339',2)
  rect(c,44,-149,26,8,'#673930',2)
  const roof=i?'#615794':'#b8492c', ridge=i?'#aa85db':'#fc8956'
  poly(c,'#683e3a',-99,-86,-74,-125,74,-125,99,-86,94,-79,-94,-79)
  poly(c,roof,-99,-87,-74,-128,74,-128,99,-87)
  for(let j=-72;j<=72;j+=9) line(c,j,-125,j*1.23,-88,ridge,2.7)
  rect(c,-78,-130,156,7,ridge,3.5)
  rect(c,-100,-90,200,6,ridge,3)
  for(const x of [-85,85]){
    rect(c,x-3,-84,6,58,'#71472d')
    rect(c,x-6,-39,12,13,'#ad6c3f')
  }
  badge(c,0,-96,i,31)
  c.restore()
}
function routePath(c,i,j){
  c.beginPath()
  c.moveTo(fork,lanes[i]);c.bezierCurveTo(fork+(join-fork)/3,lanes[i],join-(join-fork)/3,lanes[j],join,lanes[j])
}
function railroad(c,i,j){
  const y=lanes[i],straight=i===j
  c.beginPath()
  if(straight){c.moveTo(-5,y);c.lineTo(1285,y)}
  else routePath(c,i,j)
  for(const [paint,w] of [['#27393888',44],['#635849',38],['#9a8569',33]]){
    c.strokeStyle=paint;c.lineWidth=w;c.stroke()
  }
  for(let x=straight?0:fork+9;x<(straight?1289:join-7);x+=15){
    c.save();c.translate(x,track(x,i,j));c.rotate(angle(x,i,j))
    rect(c,-4,-17,8,36,'#563c2d',1.5)
    rect(c,-4,-18,8,34,'#82593a',1.5)
    rect(c,-3,-18,2,33,'#bd8959')
    c.restore()
  }
  for(const d of [-1,1]){
    c.beginPath()
    for(let x=straight?-5:fork;x<=(straight?1290:join);x+=3){
      const a=angle(x,i,j)
      c.lineTo(x-d*10*sin(a),track(x,i,j)+d*10*cos(a))
    }
    for(const [paint,w] of [['#373634',7],['#98a5a4',4],['#fff7d9',1.5]]){
      c.strokeStyle=paint;c.lineWidth=w;c.stroke()
    }
  }
}

function bridge(c,i,j){
  const a=i===j?riverX(lanes[i])-100:472,b=i===j?a+200:779
  for(let x=a;x<=b;x+=13) {
    c.save();c.translate(x,track(x,i,j));c.rotate(angle(x,i,j))
    rect(c,-9,-29,19,71,'#2f493f8f',2)
    rect(c,-8,-32,16,66,'#673d2c',1)
    rect(c,-7,-32,13,62,'#b67542',1)
    for(const k of [-1,1])rect(c,-7,25*k,13,2,'#edb268')
    c.restore()
  }
}
function scenery(c){
  const rnd=rng(9821)
  rect(c,0,0,1280,720,wash(c,0,720,'#549456','#a5cc5b','#95c658','#538e4c'))
  for(let i=0;i<214;i++) {
    const x=rnd()*1280,y=rnd()*720
    oval(c,x,y,12+rnd()*85,5+rnd()*32,i%2?'#eff77621':'#418a4d1b')
  }
  for(let i=0;i<1450;i++) {
    const x=rnd()*1280,y=rnd()*720
    if(i%9===0) {
      circle(c,x,y,2.6,i%2?'#fffca9':'#fff3c8')
      circle(c,x+4,y+3,1.9,'#ffbe43')
    } else {
      const col=i%2?'#548e394a':'#f7ffae63'
      poly(c,col,x-4,y-5,x,y-1,x+4,y-7,x+2,y,x-1,y)
    }
  }
  ribbon(c,'#4b9759',165);ribbon(c,'#e4c985',150);ribbon(c,'#fff5b2',135)
  ribbon(c,'#45c7c2',127);ribbon(c,'#1ba7b2',96);ribbon(c,'#228faa',58)
  for(let i=0;i<155;i++){
    const y=rnd()*720,x=riverX(y)+(rnd()-.5)*100
    line(c,x,y,x+1,rnd()*9+3+y,'#b6fff274',1.5)
    if(i%3)continue
    const u=riverX(y)+(i%2?1:-1)*(62+rnd()*11)
    oval(c,u,y,7,5,'#716e59');oval(c,u-1,y-2,6,4,'#c1c29c')
  }
  for(let k=0;k<2;k++) {
    for(let j=0;j<3;j++)for(let x=-17;x<1320;x+=20+rnd()*23){
      const y=(k?628:20)+50*j+rnd()*36
      if(abs(x-riverX(y))<82)continue
      ;(rnd()>.29?pine:birch)(c,x,y,.73+rnd()*.73,rnd)
    }
  }
  for(const [a,b] of [[0,305],[881,1270]]){
    for(let x=a;x<b;x+=19+rnd()*23) {
      const y=317+rnd()*89
      ;(rnd()>.4?pine:birch)(c,x,y,.56+rnd()*.65,rnd)
    }
  }
  for(const [a,b,y] of [[25,287,603],[850,1054,600],[70,233,163],[908,1020,164]]){
    for(const v of [y,y+10]){
      rect(c,a,v,b-a,5,'#805137',2)
      rect(c,a,v,b-a,2.4,'#ffda94',1)
    }
    for(let x=a;x<=b+6;x+=30) {
      rect(c,x,y-6,7,28,'#955b3d',2);rect(c,x,y-6,7,6,'#ffdfa1',2)
    }
  }
  for(let i=0;i<2;i++) {
    station(c,i)
    bridge(c,i,i);bridge(c,i,1-i)
  }
  railroad(c,0,0);railroad(c,1,1);railroad(c,0,1);railroad(c,1,0)
  for(const y of lanes) {
    for(const x of [fork,join]){
      circle(c,x,y,14,'#303a36','#b59e69',3)
      circle(c,x,y,6,'#d2d6bf')
    }
  }
  for(let i=0;i<22;i++){
    const x=rnd()*1280
    if(abs(x-riverX(716))>90) pine(c,x,755+rnd()*42,1.3+rnd()*.55,rnd)
  }
}
let cache
function backdrop(c){
  if(!cache) {
    const bg=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!bg){scenery(c);return}
    bg.width=1280;bg.height=720;scenery(bg.getContext('2d'));cache=bg
  }
  c.drawImage(cache,0,0)
}

export function badge(c,x,y,j,r){
  c.save();c.translate(x,y);c.scale(r/22,r/22)
  circle(c,1,2,23,'#423933')
  circle(c,0,0,21,colors[j],'#fff6d7',3)
  if(j){
    circle(c,-1,0,13,'#50357b')
    circle(c,5,-5,11,colors[1])
    poly(c,'#fffbe7',6,-14,7,-9,12,-8,7,-7,6,-1,5,-7,0,-8,5,-9)
  } else {
    for(let i=0;i<8;i++){
      c.rotate(TAU/8);line(c,0,11,0,15,'#903c21',2.6)
    }
    circle(c,0,0,8,'#a64520')
    circle(c,-1,-1,5,'#ffef87')
  }
  c.restore()
}
function wheel(c,x,y,r,t){
  circle(c,x,y,r,'#252b31','#171f2b',2)
  circle(c,x,y,r-2,'#c7472c','#ffe199',1.6)
  for(let i=0;i<4;i++){
    const a=t+i*Math.PI/4,dx=(r-3)*cos(a),dy=(r-3)*sin(a)
    line(c,x-dx,y-dy,x+dx,y+dy,'#752c2b',1.6)
  }
  circle(c,x,y,2.7,'#f9d78b')
}
function engine(c,e,i,t,scale=1) {
  const col=crew[i],dark=i?'#b53c53':'#036580', mid=i?'#ef5c67':'#109dac'
  const mass='#202f38'
  const x=e.x,y=track(x,i,e.route),a=angle(x,i,e.route)
  c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale)
  for(let k=0;k<7;k++){
    const f=(t*1.27+k/7)%1
    const px=-20-f*108+6*sin(t*3+k),py=-48-f*57+6*sin(f*13+t)
    c.globalAlpha=.84*(1-f)
    circle(c,px,py,7+16*f,'#fffbee')
    circle(c,px+5,py+1,5+10*f,'#d9e4df')
  }
  c.globalAlpha=1
  c.restore()
  // Bogies follow the same route independently, letting the coach pivot.
  const u=e.x-105*scale,v=track(u,i,e.route)
  line(c,x-56*scale,y-5*scale,u,v-4*scale,'#323634',8*scale)
  c.save();c.translate(u,v);c.rotate(angle(u,i,e.route));c.scale(scale,scale)
  oval(c,0,3,36,9,'#111c1e55')
  rect(c,-31,-35,62,34,dark,5)
  rect(c,-29,-31,58,22,col,3)
  rect(c,-30,-11,60,5,mid,1)
  for(const dx of [-19,-6,7,20]){
    rect(c,dx-5,-28,10,13,'#152837',2)
    rect(c,dx-4,-27,8,10,'#ffcf75',1)
    rect(c,dx-3,-26,6,4,'#fff1b6',1)
  }
  rect(c,-34,-41,68,11,mass,5)
  rect(c,-29,-40,58,3,'#68838a',1.5)
  rect(c,-30,-6,60,5,'#2c2d2f',2)
  for(const d of [-20,20])wheel(c,d,0,8,x/8)
  c.restore()
  c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale)
  oval(c,-32,7,42,10,'#13262c77')
  rect(c,-68,-47,35,42,dark,4)
  rect(c,-66,-43,31,32,col,3)
  rect(c,-61,-40,18,21,mass,3)
  rect(c,-58,-37,12,15,'#fce7a7',2)
  rect(c,-52,-39,2,17,dark)
  rect(c,-73,-52,45,10,mass,4)
  rect(c,-70,-51,39,3,'#709696',2)
  rect(c,-40,-32,38,26,dark,8)
  rect(c,-39,-32,34,20,wash(c,-32,20,col,mid,dark),6)
  for(const dx of [-36,-13])rect(c,dx,-32,4,24,'#ffcb62',2)
  rect(c,-24,-48,10,17,mass,2)
  rect(c,-28,-51,18,8,'#253642',3)
  rect(c,-27,-49,16,2,'#677c83',1)
  rect(c,-8,-30,8,20,mass,3)
  rect(c,-71,-10,74,7,'#2a3332',2)
  poly(c,'#c34327',-5,-7,2,-7,9,4,-6,4)
  for(const dx of [-54,-32,-12])wheel(c,dx,0,dx===-12?8:11,x/10)
  const spin=x/10
  line(c,-54+cos(spin)*5,sin(spin)*5,-32+cos(spin)*5,sin(spin)*5,'#ffe1a9',3.6)
  circle(c,0,-22,6,'#ffd466','#7f4924',2)
  circle(c,0,-22,3.5,'#fff7d0')
  glow(c,3,-22,17,'#fff1a26e')
  c.restore()
}

function setRoute(c,e,i,t) {
  c.save()
  routePath(c,i,e.route)
  c.lineCap='round'
  c.strokeStyle=crew[i]+'45';c.lineWidth=13;c.stroke()
  c.setLineDash([10,17]);c.lineDashOffset=-t*51
  c.strokeStyle=crew[i];c.lineWidth=5;c.stroke()
  c.restore()
}
export function signal(c,s,e,i,view){
  const x=fork,y=lanes[i],open=e.x<fork,d=i?1:-1
  const correct=e.route===e.dest,ok=correct?'#8aef96':'#ff7754'
  const id=s.solo&&i?'AI':!view.local&&!s.solo&&view.me===i?'YOU':'P'+(i+1)
  const cy=y+d*118
  rect(c,x-5,Math.min(y+d*20,cy),10,98,'#5b4130',3)
  rect(c,x-3,Math.min(y+d*20,cy),3,98,'#b49361')
  rect(c,x-68,cy-26,136,56,'#242d2c',14)
  rect(c,x-65,cy-24,130,48,crew[i],12)
  rect(c,x-61,cy-20,122,40,'#172e35',9)
  label(c,id,x-36,cy,17,crew[i])
  badge(c,x+6,cy,e.route,16)
  if(correct) {
    line(c,x+32,cy,x+38,cy+6,ok,4);line(c,x+38,cy+6,x+49,cy-7,ok,4)
  } else {
    line(c,x+33,cy-7,x+47,cy+7,ok,4);line(c,x+33,cy+7,x+47,cy-7,ok,4)
  }
  if(open&&!correct) {
    glow(c,x+41,cy,30+8*sin(s.t*8),'#ff56395f')
    const key=s.solo&&i?'AI':(view.local&&i?'ENTER':'SPACE')
    rect(c,x+71,cy-12,78,24,'#172e35',8)
    label(c,key,x+110,cy,14,'#fff3be')
  }
  if(open){
    const blink=.5+.5*cos(s.t*7)
    circle(c,x,y,17,crew[i],'#19343b',3)
    const dir=e.route?1:-1
    poly(c,'#223b37',x,y+dir*10,x-10,y-dir*6,x+10,y-dir*6)
    if(!correct)circle(c,x,y,21+blink*3,null,'#ffe363',3)
  }
  if(s.t-e.switchAt<.36) {
    c.save();c.globalAlpha=1-(s.t-e.switchAt)/.36
    circle(c,x,y,20+88*(s.t-e.switchAt),null,crew[i],4)
    c.restore()
  }
}
function journey(c,s,e,i,t,cover) {
  const x=e.x,y=track(x,i,e.route)
  if(e.done && !cover){
    const right=e.done===1, col=right?'#a0f893':'#ff9073'
    rect(c,x-56,y-25,112,50,'#132c31',14)
    label(c,right?'Arrived!':'Wrong stop',x,y,18,col)
    if(right)for(let j=0;j<14;j++) {
      const a=j*2.17+t*.3,r=50+22*sin(t*4.3+j*.62)
      circle(c,x+cos(a)*r*1.4,y+sin(a)*r,3+j%2,colors[j%2])
    }
    return
  }
  engine(c,e,i,t,cover?1.72:1)
  if(cover)return
  const cx=clamp(x+15,55,1161),cy=y-64
  line(c,cx,cy+11,x,y-32,'#223838',4)
  badge(c,cx,cy,e.dest,23)
  if(e.brake) {
    rect(c,cx+22,cy-15,34,30,'#1c333a',8)
    for(const x of [cx+29,cx+41])rect(c,x,cy-8,7,16,'#fff4bf',2)
  }
}
export function dashboard(c,s,view) {
  rect(c,19,17,376,51,'#112f32f5',17)
  label(c,'ROUND',66,43,15,'#addfc1')
  label(c,s.round+' / '+rounds,132,43,22,'#fffbe6')
  line(c,176,29,176,57,'#609985',2)
  for(let i=0;i<3;i++){
    const x=202+i*27, col=i<s.lives?'#ff8a82':'#456460'
    circle(c,x-4,40,6,col);circle(c,x+4,40,6,col)
    poly(c,col,x-9.5,42,x+9.5,42,x,53)
  }
  line(c,281,29,281,57,'#609985',2)
  const t=Math.max(0,Math.ceil(limit-s.t))
  label(c,floor(t/60)+':'+String(t%60).padStart(2,'0'),336,43,23,t<15?'#ff8d78':'#fffbe6')
  if(!s.delay&&s.t<s.expressUntil){
    const left=s.expressUntil-s.t
    rect(c,828,21,181,43,'#112f32f5',14)
    label(c,'EXPRESS  '+left.toFixed(1)+'s',918,41,16,'#ffdf80')
    rect(c,845,55,147*left/(s.expressUntil-s.born),3,'#ffdf80',1.5)
  }
  const bad=s.trains.some(e=>e.x<fork&&e.dest!==e.route)
  let msg='',col='#fff2cc'
  if(s.crash) {
    const [a,b]=s.trains
    const x=(a.x+b.x)*.5-60,y=(track(a.x,0,a.route)+track(b.x,1,b.route))*.5
    const progress=1-s.delay/1.5
    c.save();c.globalAlpha=1-progress
    for(let j=0;j<18;j++){
      const r=(30+j%5*10)*(1+progress),a=j*2.4
      circle(c,x+cos(a)*r,y+sin(a)*r,7+15*(1-progress),j%2?'#ff8f41':'#ffdf75')
    }
    c.restore()
    msg='Collision! Give one train a head start.';col='#ffb391'
  }else if(s.delay) {
    msg=s.express?'Express service!  +60':s.trains.every(e=>e.done===1)?'Both trains home!':'Match the train symbol to its station.'
  }else if(bad) msg='Switch before the fork to match your train’s symbol'
  else if(risk(s)) {
    const mid=s.trains[0].route===s.trains[1].route
    const x=mid?join:627,y=mid?lanes[s.trains[0].route]:360
    glow(c,x,y,55+8*sin(s.t*7),'#ff6130a6')
    circle(c,x,y,19,'#df492a','#fff7c2',3)
    label(c,'!',x,y+1,25,'#fff8df', 'center',900)
    msg=s.solo?(s.round%2?'Your partner will wait. Keep rolling!':'Hold Shift to let your partner go first!'):
      view.local?'Shared track! One player holds Shift or /':'Shared track! One player holds Shift'
    col='#ffd578'
  }else if(s.trains.some((e,i)=>e.brake&&(!s.solo||!i))) {
    msg='Track clear! Release the brake.';col='#b4ffa4'
  }else if(s.round===1)msg='Follow the lit tracks to the matching stations'
  else if(s.chain>2)msg=s.chain+' trains in a row'
  if(msg){
    const w=msg.length*9+48
    rect(c,640-w/2,652,w,44,'#112f32f0',17)
    label(c,msg,640,674,18,col)
  }
}
export function draw(c,s,view){
  const cover=view.cover, t=cover?(view.time||0):s.t
  c.save();c.lineJoin='round';c.lineCap='round'
  if(cover){c.translate(640,360);c.scale(1.16,1.16);c.translate(-640,-360)}
  backdrop(c)
  for(let i=0;i<29;i++) {
    const y=(t*29+i*119)%720,x=riverX(y)+37*sin(i*2.3)
    if(abs(y-220)<34||abs(y-500)<34||abs(y-360)<98)continue
    const g=3+2*sin(t*4+i)
    line(c,x-g,y,x+g,y,'#d2fff7a8',1.8);line(c,x,y-g,x,y+g,'#d2fff7b6',1.6)
  }
  const cars=cover?[{x:764,route:1,dest:1},{x:483,route:0,dest:0}]:s.trains
  if(!cover) {
    cars.forEach((e,i)=>setRoute(c,e,i,t))
    cars.forEach((e,i)=>signal(c,s,e,i,view))
  }
  cars.forEach((e,i)=>journey(c,s,e,i,t,cover))
  for(let i=0;i<24;i++){
    const x=(t*46+i*221)%1346-32,y=(i*183)%730+sin(i+t*2)*19
    c.save();c.translate(x,y);c.rotate(t+i)
    oval(c,0,0,2.4,4.7,i%3?'#e2ec6fb7':'#fffbaebd');c.restore()
  }
  if(!cover)dashboard(c,s,view)
  c.restore()
}
