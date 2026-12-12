import {clamp, mix, TAU, rng, rand, circle, rect, line, glow, label} from '../lib/kit.js'

export const meta = {
  id: 'drift', title: 'Coral Current', genre: 'Adventure', color: '#44ead9',
  goal: 'Free five dolphin calves before the tide turns.',
  controls: 'Swim with WASD. Tap Space for a tail kick. Fill both colors with matching rings, then press Shift together to leap.',
  tip: 'Kick through a gold star for +25 and an instant kick refill. Two synced ring pairs give a jelly shield. Leap together when full.',
  target: 4000
}

const {sin, cos, abs, min, max, hypot} = Math
const SEA = 240, COLORS = ['#5ff5ff','#ff819b'], INK = '#06375b', CREAM = '#fff9d1'
const quotas = [3,3,4,4,5]
const ready = s => s.p.every(p => p.rings >= quotas[s.saved])
const speed = s => 243 + s.saved*29
const home = i => i ? 385 : 262

function gate(s,x){
  const n=s.index++
  // Crossing lanes are introduced once the first calf has escaped.
  if (s.saved && n && rand(s)<.17+s.saved*.07) s.flip=1-s.flip
  // Diving after a leap should matter even when both players land in the same lane.
  const top=!s.saved ? (n===0?342:304+rand(s)*95) : s.saved===1?388+rand(s)*49:334+rand(s)*96
  const low=!s.saved ? (n===0?524:474+rand(s)*109) : max(top+105,495+rand(s)*98)
  const y=s.flip ? [low,top] : [top,low]
  s.gates.push({x,y,got:[false,false],pulse:[0,0],star:n%2===0})
  if(s.t>12 && s.saved && n>0 && rand(s)<.21+.12*s.saved){
    s.jellies.push({x:x-183,y:357+rand(s)*180,phase:rand(s)*TAU})
  }
}

export function create(seed,solo){
  const s={seed,solo,t:0,score:0,life:82,saved:0,scroll:0,index:0,flip:0,
    gates:[], jellies:[], arrivals:0, release:0, perfect:false, penalty:0,
    pairs:0,linked:0,blocked:0,
    p:[0,1].map(i=>({x:home(i),y:i?524:342,vx:0,vy:0,rings:0,kick:0,cool:0,
      phase:0,angle:0,sting:0,lit:0,splash:0,sx:0,jumped:0,chain:0,refill:-1,trail:[]}))}
  gate(s,748);gate(s,1160)
  return s
}

function partner(s,p){
  const g=s.gates.find(g=>!g.got[1]&&g.x>p.x-36)
  let dest=g && p.rings<quotas[s.saved] ? g.y[1] : 383
  const hazard=s.jellies.find(j=>j.x>p.x-32&&j.x<p.x+142)
  if(hazard){
    const crossing=jellyY(hazard,s.t+max(0,hazard.x-p.x)/speed(s))
    if(abs(dest-crossing)<75)dest=clamp(crossing+(dest<crossing?-82:82),286,592)
  }
  return {x:clamp((home(1)-p.x)*.02,-1,1),y:clamp((dest-p.y-p.vy*.084)/62,-1,1),
    bp:ready(s)&&s.p[0].phase>0&&s.p[0].phase<3}
}
function splash(s,p,i,fx){
  p.sx=p.x+s.scroll;p.splash=.74
  fx('splash',p.phase===2?1.27+i*.16:.87+i*.13,.66)
}
function swim(s,p,i,u,dt,fx){
  for(const key of ['kick','cool','lit','sting','splash'])p[key]=max(0,p[key]-dt)
  const den=max(1,hypot(u.x,u.y)),dx=u.x/den,dy=u.y/den
  // A leap has three parts: a powered ascent, a free arc and a shallow dive.
  if(!p.phase && u.bp && !s.release){
    p.phase=1;p.kick=0;p.vy=-855;p.vx=64
    fx('dash',1.22+i*.25,.55)
  }
  if(!p.phase){
    if(u.ap && !p.cool){
      p.cool=.87;p.kick=.19;p.vx=dx*590+(dx||dy?0:536);p.vy=dy*668
      fx('dash',.98+i*.19,.43)
    }
    if(!p.kick){
      p.vx=mix(p.vx,dx ? dx*314 : clamp((home(i)-p.x)*1.18,-144,135),dt*9)
      p.vy=mix(p.vy,dy*370,dt*10)
    }
    p.y+=p.vy*dt
    if(p.y<SEA+35||p.y>600){p.y=clamp(p.y,SEA+35,600);p.vy*= -.24}
  }else if(p.phase===1){
    p.y+=p.vy*dt
    if(p.y<=SEA){
      p.phase=2;p.y=SEA;p.vy=-505;p.jumped=s.t
      splash(s,p,i,fx)
    }
  }else if(p.phase===2){
    p.vy+=1090*dt;p.y+=p.vy*dt
    p.vx=mix(p.vx,85+dx*128,dt*4)
    if(p.y>=SEA){p.phase=3;p.y=SEA;p.vy=551;splash(s,p,i,fx)}
  }else{
    p.vy*=1-dt*4.3;p.y+=p.vy*dt
    if(p.y>=SEA+78||p.vy<140)p.phase=0
  }
  p.x=clamp(p.x+p.vx*dt,91,1024)
  p.angle=mix(p.angle,clamp(Math.atan2(p.vy,max(163,speed(s)+p.vx)),-1.12,1.1),dt*12)
  if(Math.floor(s.t*30)!==Math.floor((s.t-dt)*30)){
    p.trail.push([Math.round(p.x+s.scroll),Math.round(p.y)])
    if(p.trail.length>12)p.trail.shift()
  }
}

const jellyY=(j,t)=>j.y+sin(j.phase+t*2.7)*41
function collect(s,p,i,fx){
  if(p.phase||s.release||ready(s))return
  for(const g of s.gates){
    if(g.got[i]||p.rings>=quotas[s.saved])continue
    if(abs(g.x-p.x)<42&&abs(g.y[i]-p.y)<55){
      g.got[i]=true;g.pulse[i]=.48;p.lit=.42;p.rings++
      p.chain=min(5,p.chain+1)
      s.score+=25+5*p.chain
      if(g.star&&p.kick&&abs(g.y[i]-p.y)<25){
        s.score+=25;p.cool=0;p.refill=s.t
        fx('ping',1.83,.62)
      }
      if(g.got[1-i]){
        s.score+=28
        if(s.t-g.first<=.78&&s.pairs<2){
          s.pairs++;s.linked=.92
          fx('gem',s.pairs===2?2:1.74,.48)
        }
      }else g.first=s.t
      fx('gem',.98+.145*p.rings+i*.088,.73)
      if(ready(s))fx('jump',1.68,.74)
    }
  }
  if(!p.sting)for(const j of s.jellies){
    if(hypot(j.x-p.x,jellyY(j,s.t)-p.y)<42){
      if(s.pairs===2){
        s.jellies.splice(s.jellies.indexOf(j),1)
        s.pairs=0;s.linked=0;s.blocked=.95
        fx('pop',1.56,.72)
        break
      }
      p.sting=1.36;p.kick=0;p.vx=-237;p.chain=0
      s.life-=1.25;s.penalty=.87
      fx('hit',1.4,.49)
      break
    }
  }
}

export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  if(!s.release)s.life=max(0,s.life-dt)
  s.penalty=max(0,s.penalty-dt)
  s.linked=max(0,s.linked-dt);s.blocked=max(0,s.blocked-dt)
  const scroll=dt*speed(s)
  s.scroll+=scroll
  for(const g of s.gates){
    g.x-=scroll
    for(let i=0;i<2;i++)g.pulse[i]=max(0,g.pulse[i]-dt)
  }
  while(s.gates.length&&s.gates[0].x<0){
    const g=s.gates.shift()
    for(let i=0;i<2;i++)if(!g.got[i]&&s.p[i].rings<quotas[s.saved])s.p[i].chain=0
  }
  for(const j of s.jellies)j.x-=scroll
  while(s.jellies.length&&s.jellies[0].x< -70)s.jellies.shift()
  if(!ready(s)&&!s.release&&(!s.gates.length||s.gates.at(-1).x<=1390-398)){
    gate(s,s.gates.length?s.gates.at(-1).x+398:1370)
  }
  for(let i=0;i<2;i++){
    const p=s.p[i]
    swim(s,p,i,i&&s.solo?partner(s,p):inputs[i],dt,fx)
    collect(s,p,i,fx)
  }
  if(s.release){
    s.release=max(0,s.release-dt)
    if(!s.release){
      s.index=0;s.flip=s.saved%2;s.arrivals=0
      for(const p of s.p){p.rings=0;p.chain=0}
      if(s.saved===quotas.length){
        s.score+=Math.ceil(s.life)*10
        s.end={win:true,title:'The pod is home!',detail:'You freed all five calves with '+Math.ceil(s.life)+' seconds to spare.'}
      }else{
        gate(s,1040);gate(s,1438)
      }
    }
  }else if(ready(s)){
    s.arrivals=min(1,s.arrivals+dt*1.45)
    if(s.p.every(p=>p.phase===2)){
      s.saved++;s.perfect=abs(s.p[0].jumped-s.p[1].jumped)<.23
      s.score+=s.perfect?345:245;s.release=1.74;s.arrivals=1
      s.jellies=[];s.gates=[]
      fx('win',1+s.saved*.08,.8)
    }
  }
  if(s.life<=0&&!s.release&&!s.end){
    s.life=0
    s.end={win:false,title:'The tide turned',detail:'You freed '+s.saved+' of 5 calves before the current swept past.'}
  }
}

function gradient(c,from,to,...colors){
  const g=c.createLinearGradient(0,from,0,to)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function oval(c,x,y,w,h,color,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fillStyle=color;c.fill()
}
function paint(c,color,edge,width=1){
  if(color){c.fillStyle=color;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function star(c,x,y,r,color){
  c.beginPath()
  for(let i=0;i<8;i++){
    const a=i*TAU/8,z=i%2?.26*r:r
    c.lineTo(x+cos(a)*z*.82,y+sin(a)*z)
  }
  c.closePath();paint(c,color)
}

function scenery(c){
  const random=rng(36137)
  rect(c,0,0,1280,260,gradient(c,0,225,'#298ddc','#65dfed','#fffbd0'))
  const haze=c.createRadialGradient(884,127,54,884,127,127)
  haze.addColorStop(0,'#fffdbaca');haze.addColorStop(1,'#fffdb900')
  rect(c,693,0,382,230,haze)
  circle(c,884,127,60,'#fffdd5')
  circle(c,884,127,69,null,'#fffed655',1.6)
  for(const [x,y,z] of [[44,104,1],[310,85,.7],[610,159,1.2],[1150,127,1.4],[892,182,.67]]){
    for(let i=0;i<12;i++){
      const xx=(i-6)*17,h=4+random()*23*(1-abs(xx)/130)
      oval(c,x+xx*z,y-h*z,41*z,h*z*1.4,'#ffffe8ad')
    }
    oval(c,x,y+5*z,135*z,7*z,'#fffcef')
  }
  for(let i=0;i<3;i++){
    const x=[67,1195,483][i],y=[92,108,164][i]
    c.save();c.translate(x,y);c.scale(i===1?-1:1,1)
    c.beginPath()
    c.moveTo(-160,133);c.quadraticCurveTo(-118,72,-84,68)
    c.bezierCurveTo(-31,56,-30,-20,16,1)
    c.bezierCurveTo(40,5,35,64,106,67)
    c.quadraticCurveTo(154,77,257,139);c.closePath()
    paint(c,i===2?'#61c1b7':'#3ea4a3')
    c.beginPath();c.moveTo(-105,85);c.lineTo(2,2);c.lineTo(20,18)
    c.lineTo(-3,13);c.lineTo(-20,45);c.lineTo(-25,39);c.lineTo(-63,78)
    paint(c,'#a9e68ca3')
    c.restore()
  }
  for(const side of [0,1]){
    c.save();c.translate(side*1280,208);c.scale(side?-1:1,1)
    oval(c,26,-2,230,21,'#fae799')
    for(let k=0;k<21;k++){
      const x=k*10,w=13+random()*21,y=-22+random()*16
      circle(c,x,y,w,'#267e77')
      circle(c,x+4,y-6,w*.8,'#70ba59')
      circle(c,x+6,y-10,w*.64,'#a2d553')
    }
    for(const [x,y,z] of [[185,-76,.86],[118,-101,1.08],[37,-132,1.4]]){
      c.beginPath();c.moveTo(x-17,-12);c.quadraticCurveTo(x-23,y+18,x,y)
      paint(c,null,'#407168',5*z)
      for(let k=0;k<7;k++){
        const d=k%2?1:-1,dx=d*(26+random()*35)*z,dy=(random()*54-25)*z
        c.beginPath();c.moveTo(x,y)
        c.quadraticCurveTo(x+dx*.42,y+dy-20*z,x+dx,y+dy+9*z)
        c.quadraticCurveTo(x+dx*.45,y+dy-4*z,x,y)
        paint(c,k%3?'#1d8869':'#6bbb52')
      }
    }
    c.restore()
  }
  rect(c,0,208,1280,54,gradient(c,207,254,'#5de4d6','#189eba'))
  for(let i=0;i<137;i++){
    const y=209+random()*24
    rect(c,random()*1280,y,random()*46+8,random()*3,'#d3ffffac')
  }
  rect(c,0,258,1280,462,gradient(c,248,719,'#38e4d2','#0cacc4','#08669e','#072866'))
  for(let k=0;k<38;k++){
    const x=random()*1500,w=6+random()**2*117
    c.beginPath();c.moveTo(x,258);c.lineTo(x+w,258)
    c.lineTo(x+w-170,663);c.lineTo(x-205,663)
    paint(c,gradient(c,253,660,'#eaffec24','#d6fffa00'))
  }
  for(let k=0;k<2;k++){
    for(let j=-1;j<22;j++){
      const x=j*75,h=65+random()*(k?84:141)
      const y=720-h-abs(sin(x*.005))*53
      c.beginPath();c.moveTo(x-80,720)
      c.bezierCurveTo(x-33,y+57,x-71,y-10,x,y)
      c.bezierCurveTo(x+47,y-11,x+26,y+118,x+97,720)
      paint(c,k?'#073d7777':'#0a6b9a77')
      for(let n=0;n<5;n++)oval(c,x+n*4,y-1,6,10+random()*19,'#10649169',random()*1.5-.75)
    }
  }
  for(let n=0;n<350;n++){
    const x=random()*1280,y=269+440*random(),r=.3+random()*1.7
    circle(c,x,y,r,'#b1fff546')
  }
}

function reef(c){
  const random=rng(947)
  c.save();c.translate(0,-535)
  c.lineCap='round'
  for(let i=0;i<22;i++){
    const x=i*63-27,y=695-21*sin(i*.87)-24*random()
    oval(c,x,y+47,114,64,'#092555')
    oval(c,x,y+31,89,47,'#156987')
    oval(c,x+7,y+39,91,48,'#103968')
    for(let j=0;j<9;j++){
      const a=random()*2-1,r=10+random()*45
      oval(c,x+12*sin(a),y-r*.47,r*.19,r*.7,j%2?'#168c93':'#119e9f',a)
    }
    if(i%3===0){
      const branch=(bx,by,r,a,n)=>{
        const xx=bx+r*sin(a),yy=by-r*cos(a)
        line(c,bx,by+2,xx,yy+2,'#982a69',n*2+3)
        line(c,bx,by,xx,yy,n<2?'#ff987b':'#f85c77',n*2+1)
        if(n>0){
          branch(xx,yy,r*.72,a+.27+random()*.61,n-1)
          branch(xx,yy,r*.84,a-.33-random()*.48,n-1)
        }else circle(c,xx,yy,2.4,'#ffd492')
      }
      for(let j=-1;j<=1;j++)branch(x,y+20,22+random()*16,.64*j,3)
    }else if(i%3===1){
      for(let j=0;j<5;j++){
        const xx=x+j*10,h=17+random()*48,w=6+random()*4
        line(c,xx,y+23,xx+6,y+23-h,'#9954c1',w*2)
        line(c,xx-3,y+23,xx+3,y+23-h,'#e68bdf',w*.6)
        oval(c,xx+6,y+23-h,w,5,'#ffd49c')
        oval(c,xx+6,y+23-h,w*.69,3,'#863b8d')
      }
    }else{
      for(let j=0;j<6;j++){
        const xx=x-28+random()*55,yy=y+20-j*8,w=16+random()*19
        oval(c,xx,yy+6,w,8,'#c14d54')
        oval(c,xx,yy,w,7,'#ffad53')
        oval(c,xx,yy-1,w*.82,4,'#ffdd79')
      }
    }
    for(let j=0;j<10;j++){
      const a=random()*2.8-1.4,h=10+random()*36
      oval(c,x+j*6,716-h*.3,4+h*.12,h,j%3?'#083063':'#124b79',a)
    }
  }
  c.restore()
}

// Tile the reef and reuse the landscape. Both layers are independent of play.
const plates={}
function layer(c,key,h,make,x=0,y=0){
  if(!plates[key]){
    const v=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,h):c.canvas?.ownerDocument?.createElement('canvas')
    if(!v){c.save();c.translate(x,y);make(c);c.restore();return}
    v.width=1280;v.height=h;make(v.getContext('2d'));plates[key]=v
  }
  c.drawImage(plates[key],x,y)
}

const surf=(x,t)=>SEA+sin(x*.022+t*3.4)*5+sin(x*.045+t*2)*2.7+sin(x*.011+t*1.7)*5
function seascape(c,t,scroll){
  layer(c,'sky',720,scenery)
  for(let i=0;i<6;i++){
    const x=(t*22+i*198+412)%1410-55,y=119+23*sin(i*3.8+t*.3)
    const w=9+3*sin(i*11),h=3+sin(t*5+i)*4
    c.beginPath();c.moveTo(x-w,y-h);c.quadraticCurveTo(x-2,y-h-2,x,y)
    c.quadraticCurveTo(x+3,y-h-2,x+w,y-h);paint(c,null,'#227b9c',2)
  }
  c.beginPath();c.moveTo(-1,259)
  for(let x=-1;x<1290;x+=7)c.lineTo(x,surf(x,t))
  c.lineTo(1290,259);paint(c,'#42ebdb')
  for(const [off,width,col] of [[10,9,'#45ddcd'],[4,8,'#adfff0'],[0,4,'#fffef1']]){
    c.beginPath()
    for(let x=-1;x<1290;x+=7)c.lineTo(x,surf(x,t)+off)
    paint(c,null,col,width)
  }
  for(let k=0;k<85;k++){
    const x=(k*451+1460-(scroll*.64)%1460)%1460-90,y=surf(x,t)+15+10*sin(k*43+t*3)
    line(c,x,y,x+7+6*sin(k*11),y-.5,'#e8fffcd4',1.8)
    if(k%5===0)star(c,x,y-24,4+3.8*sin(k+t*6),'#fffdeb')
  }
  for(let k=0;k<44;k++){
    const x=(k*59+1440-(scroll*.62)%1440)%1440-40+7*cos(k+t*2.5)
    const y=643-(k*259+t*33)%369
    circle(c,x,y,1.9+1.67*sin(k*34),null,'#b4fff8a6',1)
  }
  for(let i=0;i<3;i++){
    const dx=((1850+i*550-(scroll*.42+i*69*t)%1850)%1850)-260
    for(let k=0;k<7;k++){
      const x=dx+k*27,y=379+i*110+27*cos(k*2.28)+7*sin(k+t*2.7),w=9+3*sin(k*29)
      const col=i===1?'#73d9d875':'#06669361'
      oval(c,x,y,w,w*.48,col)
      c.beginPath();c.moveTo(x+w*.68,y);c.lineTo(x+w*1.53,y-w*.54)
      c.lineTo(x+w*1.53,y+w*.54);paint(c,col)
    }
  }
  const ox=Math.round(scroll*.73)%1280
  layer(c,'reef',185,reef,-ox,535)
  if(ox)layer(c,'reef',185,reef,1280-ox,535)
}

const paths = new Map()
function shape(c,d,fill,edge,w=2.4){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  const path=paths.get(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}
}
function dolphin(c,x,y,a,i,t,z=1,joy=false){
  const [rim,light,skin,deep]=[
    ['#063f6b','#91ffff','#1dd7f5','#0877ca'],
    ['#6a254e','#ffcec1','#ff7899','#d83078'],
    ['#383477','#eeebff','#b4a0ff','#6261d5']
  ][i]
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
  const wiggle=sin(t*9+i*2)
  c.save();c.translate(-40,4);c.rotate(-.14+wiggle*.27)
  shape(c,'M6 -6 Q-12 -2 -16 -9 Q-23 -18 -39 -16 Q-34 -4 -23 0 Q-41 8 -41 18 Q-24 19 -16 11 Q-9 4 6 5Z',skin,rim)
  shape(c,'M-33 14 Q-29 5 -17 3 L-5 2 Q-20 13 -33 14Z',deep)
  c.restore()
  shape(c,'M-22 -15 Q-16 -24 -30 -35 Q-8 -37 5 -21Z',deep,rim)
  shape(c,'M-24 -32 Q-8 -33 0 -22 L-7 -22Z',light)
  shape(c,'M7 9 Q15 29 32 28 L25 9Z',deep,rim)
  const body='M-48 1 C-35 -10 -16 -24 10 -24 C32 -26 42 -16 45 -6 Q63 -9 62 -3 Q61 5 45 9 C20 31 -4 18 -21 12 Q-33 7 -46 10Z'
  shape(c,body,gradient(c,-24,21,light,skin,deep),rim,3)
  shape(c,'M-42 7 Q-11 -1 10 3 Q37 11 60 -2 Q60 3 44 8 C19 28 -3 17 -21 11 Q-34 7 -42 8Z','#fffaf2')
  shape(c,'M-22 -12 Q2 -29 24 -20 Q-1 -20 -22 -12Z','#edffffd6')
  shape(c,'M30 3 Q39 10 59 -2',null,rim,1.8)
  oval(c,14,3,5.7,2.8,'#ff98a6')
  if(joy||(t+i*.62)%4<.11){
    shape(c,'M20 -5 Q25 -12 30 -5',null,INK,2.8)
  }else{
    oval(c,25,-6,6.3,7.4,'#e2ffff')
    oval(c,26,-6,5.3,6.5,'#0b2747')
    circle(c,27.2,-8,2.15,'white');circle(c,24,-3,1.08,'#8ae5ff')
  }
  c.save();c.translate(1,4);c.rotate(wiggle*.13)
  shape(c,'M-8 0 Q-13 11 -25 23 Q-5 27 8 4',gradient(c,0,24,skin,deep),rim,2.2)
  shape(c,'M-19 21 Q-5 21 5 7 Q-3 22 -19 21Z',light)
  c.restore()
  c.restore()
}
function plume(c,x,f,z){
  if(f<0||f>=1)return
  c.save();c.translate(x,SEA);c.scale(z,z)
  c.globalAlpha*=1-f*f
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    const w=38+f*92,h=sin(Math.PI*f**.64)*62
    c.beginPath();c.moveTo(-9,2)
    c.quadraticCurveTo(w*.28,-5,w*.78,-h)
    c.quadraticCurveTo(w*.64,-h*.42,w*.51,-h*.24)
    c.quadraticCurveTo(w*.84,-h*.72,w,-h*.59)
    c.quadraticCurveTo(w*.72,-h*.37,w*.74,4)
    paint(c,'#7ef4f6','#f5ffff',3)
    for(let j=0;j<16;j++){
      const v=.38+.62*abs(sin(441*j+side)),r=(1-f*.54)*(1.3+(j*3)%5)
      const xx=f*(44+abs(sin(j*4))*164),yy=min(6,-f*466*v+f*f*548)
      oval(c,xx,yy,r*.76,r*1.51,j%3?'#fffff0':'#b1ffff',.46*side)
    }
    c.restore()
  }
  oval(c,0,4,53+78*f,8*(1-f),'#fffef5')
  c.restore()
}

function wake(c,p,i,s){
  if(p.trail.length<2)return
  const fast=p.kick||p.phase, color=COLORS[i]
  for(const side of [-1,1]){
    c.beginPath()
    p.trail.forEach(([x,y],k)=>c.lineTo(x-s.scroll,y+side*(4+k*.38)))
    c.lineTo(p.x,p.y)
    paint(c,null,fast?color+'e0':color+'68',fast?6:3)
  }
  for(let k=0;k<p.trail.length;k++){
    const [x,y]=p.trail[k]
    circle(c,x-s.scroll,y+sin(k*19+s.t*5)*12,1+abs(sin(k*33))*2,'#e9fffeae')
  }
}

function hoop(c,x,y,i,t,z=1,f=0){
  c.save();c.translate(x,y);c.scale(z,z)
  const color=COLORS[i],r=45+f*39,w=25+3*cos(t*4+x*.005)+f*43
  if(f)c.globalAlpha*=1-f
  glow(c,0,0,74,color+'79')
  for(const [stroke,width] of [[i?'#792852':'#004779',14],[color,10],['#fffbd3',3.7]]){
    c.beginPath();c.ellipse(0,0,w,r,.08,0,TAU)
    paint(c,null,stroke,width)
  }
  if(f){
    for(let k=0;k<14;k++){
      const a=k*2.4,rr=(43+f*68)
      star(c,cos(a)*rr,sin(a)*rr,9,'#fff698')
    }
  }else{
    for(let j=0;j<3;j++){
      const a=t*1.9+j*TAU/3
      star(c,w*cos(a),r*sin(a),7+2*sin(a*3),'white')
    }
    shape(c,'M-7 -11 L4 0 L-7 11',null,'#002d659e',8)
    shape(c,'M-7 -11 L4 0 L-7 11',null,color,5)
  }
  c.restore()
}

function jelly(c,x,y,t){
  c.save();c.translate(x,y)
  const bounce=sin(t*5)
  glow(c,0,0,67,'#ff6ac68a')
  for(let n=-2;n<=2;n++){
    const a=n*9,b=7*sin(t*5+n)
    c.beginPath();c.moveTo(a,4)
    c.bezierCurveTo(a-b,16,a+b*2,22,a-b,31+cos(n+t*3)*7)
    paint(c,null,'#753283',5.8);paint(c,null,'#ffacd1',3)
  }
  c.scale(1+bounce*.07,1-bounce*.07)
  shape(c,'M-30 4 C-32 -43 32 -43 30 4 Q25 15 16 6 Q8 16 0 6 Q-8 16 -16 6 Q-25 15 -30 4Z',gradient(c,-31,10,'#ffb18d','#ff5789','#bb368d'),'#792963',2.4)
  oval(c,-14,-18,8,3,'#fff2d7',-.56)
  for(const x of [-9,9]){
    line(c,x*1.48,-11,x*.58,-7,'#52234f',3)
    oval(c,x,-5,2.9,4,'#52234f')
  }
  shape(c,'M-4 2 Q0 -2 4 2',null,'#52234f',2.4)
  c.restore()
}

function calf(c,s,t){
  const f=s.release ? 1-s.release/1.74 : 0
  const x=1016+400*(1-s.arrivals)**3+f*f*452,y=411+sin(t*3)*9-sin(f*Math.PI)*98
  c.save();c.translate(x,y)
  if(f===0){
    glow(c,0,0,124,'#fff5b9a3')
    circle(c,0,0,63,'#193d688f','#674454',11)
    circle(c,0,0,63,null,'#ffdb84',6)
    c.save();c.beginPath();c.arc(0,0,59,0,TAU);c.clip()
    for(const d of [-1,1])for(let k=-5;k<=5;k++)line(c,k*23-70,-70*d,k*23+70,70*d,'#fcce8fcc',2.6)
    c.restore()
    for(let k=0;k<8;k++){
      circle(c,63*cos(k*.7854),63*sin(k*.7854),7,k%2?'#fff6be':'#fc806c','#60394f',2)
    }
  }else{
    for(let j=0;j<18;j++){
      const a=j*2.4+t*.1,r=61+139*f
      star(c,cos(a)*r,sin(a)*r,11*(1-f),j%3?'#ffeb81':'#fffef4')
    }
  }
  const d=f===0?-1:1
  c.scale(d,1)
  dolphin(c,1,0,f===0?-.1:-.49*cos(f*3.14),2,t,.83,f>0)
  if(f===0){
    shape(c,'M-3 44 L-3 37 A8 8 0 0 1 13 37 L13 44',null,'#fffbd4',5)
    rect(c,-10,42,30,23,'#764137',5)
    rect(c,-8,42,26,20,'#ffd269',5)
    circle(c,5,51,4,'#794134')
  }
  c.restore()
}

export function shield(c,s){
  const [a,b]=s.p
  c.save()
  for(const [i,p] of s.p.entries()){
    if(p.rings<quotas[s.saved])for(const g of s.gates){
      if(!g.star||g.got[i])continue
      const x=g.x,y=g.y[i]
      glow(c,x,y,26,'#ffd3319e')
      star(c,x,y,15+sin(s.t*5)*2,'#995022')
      star(c,x,y,12+sin(s.t*5)*2,'#ffdf4e')
      star(c,x,y,6,'#fffcea')
    }
    const age=s.t-p.refill
    if(age<.8){
      c.save();c.globalAlpha=min(1,(.8-age)*3)
      const y=p.y-93-age*34
      rect(c,p.x-72,y-13,144,26,INK,13)
      label(c,'KICK READY  +25',p.x,y,15,'#ffe76d')
      c.restore()
    }
  }
  // A brief braid joins the two swimmers when their rings or jumps align.
  const leap=a.phase===2&&b.phase===2
  if(leap||s.linked){
    const span=hypot(b.x-a.x,b.y-a.y)||1
    c.globalAlpha=leap?.86:min(1,s.linked*3)
    for(let k=0;k<2;k++){
      c.beginPath()
      for(let j=6;j<=30;j++){
        const f=j/36,w=sin(f*Math.PI)*sin(f*TAU*1.5-s.t*8+k*Math.PI)*13
        c.lineTo(mix(a.x,b.x,f)+(b.y-a.y)*w/span,mix(a.y,b.y,f)-(b.x-a.x)*w/span)
      }
      paint(c,null,COLORS[k],4)
    }
    for(let j=2;j<5;j++)star(c,mix(a.x,b.x,j/6),mix(a.y,b.y,j/6),5+sin(j+s.t*10)*3,CREAM)
  }
  c.globalAlpha=1
  if(s.pairs===2||s.blocked)for(const p of s.p){
    if(p.phase)continue
    const fade=s.blocked?s.blocked**3:1,r=76+3*sin(s.t*5)+(1-fade)*44
    c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.scale(1,.63)
    c.globalAlpha=fade
    circle(c,0,0,r,'#cdffff18','#d8ffffaa',2)
    c.beginPath();c.arc(0,0,r-6,3.8,4.48);paint(c,null,'#ffffffcb',4)
    for(let j=0;j<3;j++)star(c,r*cos(s.t+j*2.1),r*sin(s.t+j*2.1),7,CREAM)
    c.restore()
  }
  c.restore()
}
export function shieldStatus(c,s){
  if(!s.pairs&&!s.blocked)return
  rect(c,531,23,218,40,'#042946ed',18)
  label(c,s.blocked?'Sting blocked!':s.pairs===2?'Jelly shield ready':'Ring pairs   1 / 2',640,43,18,CREAM)
}
function hud(c,s,local){
  shieldStatus(c,s)
  const panel='#062542e8',gold='#ffe889'
  rect(c,22,16,436,54,panel,17)
  label(c,'CALVES',74,43,16,'#abe9ed')
  label(c,s.saved+' / 5',140,43,23,CREAM)
  line(c,189,28,189,58,'#4792ac',1.4)
  for(let i=0;i<2;i++){
    const p=s.p[i],x=224+129*i
    label(c,s.solo&&i?'CPU':'P'+(i+1),x,43,16,COLORS[i])
    const n=quotas[max(0,s.saved-(s.release?1:0))]
    for(let k=0;k<n;k++){
      circle(c,x+29+k*15,43,5.8,k<p.rings?COLORS[i]:'#12345a',k<p.rings?'#fff9de':COLORS[i],1.5)
    }
  }
  rect(c,900,16,192,54,panel,17)
  label(c,'TIDE',948,43,16,'#abe9ed')
  label(c,Math.ceil(s.life)+'s',1028,43,26,s.life<=15||s.penalty?'#ff8c91':CREAM)
  if(s.penalty){
    label(c,'−1.25s',1028,91-17*(1-s.penalty),21,'#9a1d4f')
  }
  let msg='',color=CREAM
  if(s.release){
    msg=s.perfect?'Perfect leap!  +345':'Calf freed!  +245'
    color=gold
  }else if(ready(s)){
    const airborne=s.p.findIndex(p=>p.phase===2||p.phase===1)
    msg=airborne!==-1&&!s.solo
      ? 'P'+(2-airborne)+'  •  Leap now!'
      : local?'Leap together!    Shift  +  /':s.solo?'Leap with your partner!    Shift':'Leap together!    Shift'
    color=airborne!==-1&&!s.solo?COLORS[1-airborne]:gold
  }else if(s.t<5){
    msg='Swim through your color'
  }else if(s.jellies.length&&s.saved===1&&s.t<21)msg='Dodge the jellies!'
  if(msg){
    c.font='800 23px Outfit, sans-serif'
    const w=c.measureText(msg).width+55
    rect(c,640-w/2,647,w,51,panel,19)
    label(c,msg,640,673,23,color)
  }
}
export function draw(c,s,view){
  const t=view.time??s.t
  c.save();c.lineJoin='round';c.lineCap='round'
  if(view.cover){
    c.save();c.scale(1.10,1.10);c.translate(-56,85)
    rect(c,0,-85,1280,85,gradient(c,-85,0,'#1070c5','#298ddc'))
    seascape(c,t,s.scroll)
    c.restore()
    c.save();c.translate(0,117)
    plume(c,257,.44,2.34);plume(c,603,.37,2.1)
    c.restore()
    layer(c,'reef',185,reef,0,559)
    hoop(c,989,517,1,t,1.71);hoop(c,238,536,0,t,1.64)
    dolphin(c,473,219,-.52,0,t,3.38,true)
    dolphin(c,817,306,-.45,1,t,3.1)
    c.restore();return
  }
  seascape(c,t,s.scroll)
  for(const j of s.jellies)jelly(c,j.x,jellyY(j,t),t+j.phase)
  for(const g of s.gates)for(let i=0;i<2;i++){
    if(g.pulse[i])hoop(c,g.x,g.y[i],i,t,1,1-g.pulse[i]/.48)
    else if(!g.got[i]&&s.p[i].rings<quotas[s.saved])hoop(c,g.x,g.y[i],i,t)
  }
  if(s.arrivals||s.release)calf(c,s,t)
  shield(c,s)
  for(let i=0;i<2;i++){
    const p=s.p[i]
    wake(c,p,i,s)
    if(p.splash)plume(c,p.sx-s.scroll,1-p.splash/.74,1.25)
  }
  for(let i=1;i>=0;i--){
    const p=s.p[i],y=p.y+(p.phase?0:sin(t*4.8+i)*3.8)
    const full=p.rings>=quotas[s.saved]
    if(full||p.lit||p.kick)glow(c,p.x,y,96,full?'#fff7ad97':COLORS[i]+'96')
    c.save()
    if(p.sting&&sin(s.t*33)<0)c.globalAlpha=.49
    dolphin(c,p.x,y,p.angle,i,t,1.13,p.phase===2||p.lit>.14)
    c.restore()
    if(full||p.lit){
      for(let k=0;k<6;k++){
        const a=k*TAU/6+t*3
        star(c,p.x+cos(a)*66,y+sin(a)*40,4+sin(t*7+k)*3,'#ffffcf')
      }
    }
    if(!p.phase){
      const l=p.y<300?49:-50
      rect(c,p.x-21,y+l-12,42,24,'#073657db',10)
      label(c,s.solo&&i?'CPU':'P'+(i+1),p.x,y+l,14,COLORS[i])
      if(p.cool)rect(c,p.x-15,y+l+9,30*(1-p.cool/.87),2.5,COLORS[i],1)
    }
  }
  hud(c,s,view.local)
  c.restore()
}
