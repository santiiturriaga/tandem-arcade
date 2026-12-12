import {TAU,clamp,rng,circle,rect,line,label,glow} from '../lib/kit.js'

export const meta={
  id:'runes',title:'Runesmiths',genre:'Puzzle',color:'#c193ff',
  goal:'Remember both rows and cast the rune pairs from left to right to complete six spells.',
  controls:'Pick a rune with WASD. Tap Space to lock it in. Shift reveals the row once per spell.',
  tip:'Read your partner’s rune. Copy matches it, Opposite crosses the wheel, and Turn moves one step clockwise.',
  target:2650
}

const {sin,cos,max,min,abs,floor}=Math
const team=['#5ff5ff','#ff819b'], ink=['#ffce54','#ff8656','#92caff','#61e5a4']
const wheelX=[230,1050],rows=[261,401],names=['Sun','Flame','Moon','Leaf']
const sizes=[2,3,3,4,4,5],timeLimit=148
const freeze=s=>s.mode==='show'||s.mode==='peek'
const remaining=s=>max(0,timeLimit-s.t)
const step=(s,mode,wait)=>{
  s.mode=mode;s.wait=wait;s.span=wait
}
function page(s){
  const r=rng((s.seed|0)^Math.imul(s.level+1,518237))
  s.level++
  s.pairs=[]
  s.cursor=0
  s.hint=true
  s.locks=[false,false]
  s.choice=[-1,-1]
  const n=sizes[s.level-1]
  let side=floor(r()*2)
  for(let k=0;k<n;k++) {
    const last=s.pairs[k-1]
    const value=[floor(r()*4),floor(r()*4)]
    // Space repeated symbols apart in early lessons. Later pages add
    // relationships that survive the memory reveal.
    if(last)for(let j=0;j<2;j++)if(value[j]===last.value[j])value[j]=(value[j]+1+floor(r()*3))%4
    if(s.level===1)value[1]=value[0]
    let rule=0,linked=-1
    if(s.level===3&&k!==1)rule=1
    if(s.level===4&&k%2===0)rule=2
    if(s.level===5&&k%3!==1)rule=k===2?2:3
    if(s.level===6&&k%3!==1)rule=k===0?1:k===2?3:2
    if(rule) {
      linked=side
      side=1-side
      value[linked]=(value[side]+[0,0,2,1][rule])%4
    }
    s.pairs.push({value,rule,linked})
  }
  step(s,'show',2.2+n*1.09)
}
export function create(seed,solo){
  const s={seed,solo,t:0,score:0,level:0,lives:4,cleared:0,streak:0,peeks:0,
    held:[-1,-1],wrong:[false,false],last:[-9,-9]}
  page(s)
  return s
}
function direction(u){
  if(max(abs(u.x),abs(u.y))<.35)return -1
  if(abs(u.x)>abs(u.y))return u.x>0?1:3
  return u.y>0?2:0
}
function ask(s,fx){
  if(!s.resume){
    s.locks=[false,false];s.choice=[-1,-1]
  }
  s.resume=false
  s.start=s.t
  step(s,'cast',0)
  fx('pop',1.28,.43)
}
function resolve(s,fx){
  const pair=s.pairs[s.cursor]
  s.wrong=s.choice.map((v,j)=>v!==pair.value[j])
  if(s.wrong.some(Boolean)){
    s.lives--;s.streak=0
    step(s,'miss',1.22)
    fx('hit',.79,.59)
  }else{
    s.cleared++;s.streak++
    s.score+=80+min(6,s.streak)*6+(pair.rule?20:0)
    step(s,'match',.71)
    fx('gem',.89+.16*s.cursor,.67)
  }
}

export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  if(remaining(s)<=0&&s.cleared<21){
    s.end={win:false,title:'The library sleeps',detail:'Time ran out after '+s.cleared+' of 21 pairs.'}
    return
  }
  s.wait=max(0,s.wait-dt)
  if(s.mode!=='cast'){
    // Holding a direction across a page change should not cast it.
    for(let i=0;i<(s.solo?1:2);i++)s.held[i]=direction(inputs[i])
    if(s.wait)return
    if(freeze(s))ask(s,fx)
    else if(s.mode==='miss'){
      if(!s.lives) s.end={win:false,title:'Spell broken',detail:'You cast '+s.cleared+' pairs before the last crystal faded.'}
      else step(s,'peek',2.65)
    }else if(s.mode==='match') {
      if(++s.cursor===s.pairs.length){
        s.score+=70+(s.hint?42:0)
        step(s,'complete',1.34)
        fx('bell',.93+s.level*.1,.75)
      }else ask(s,fx)
    }else if(s.mode==='complete'){
      if(s.level===6){
        s.score+=s.lives*65+floor(remaining(s)*2)
        s.end={win:true,title:'Master runesmiths',detail:'You cast all 21 pairs with '+s.peeks+' shared reveals.'}
      }else page(s)
    }
    return
  }
  if(s.hint&&(inputs[0].bp||(!s.solo&&inputs[1].bp))){
    // A voluntary reveal must not undo a partner's confirmed pick.
    s.hint=false;s.peeks++;s.resume=true
    step(s,'peek',2.92);fx('hum',1.5,.5)
    return
  }
  for(let i=0;i<2;i++){
    if(s.solo&&i===1){
      if(s.t-s.start>.45)s.choice[1]=s.pairs[s.cursor].value[1]
      if(s.t-s.start>.8&&!s.locks[1]){s.locks[1]=true;s.last[1]=s.t;fx('tick',1.57,.31)}
      continue
    }
    const u=inputs[i],d=direction(u)
    if(d>=0 && (d!==s.held[i] || s.choice[i]<0) && !s.locks[i]){
      s.choice[i]=d
      s.last[i]=s.t
      fx('pop',1+d*.24,.38)
    }
    s.held[i]=d
    if(u.ap && s.choice[i]>=0) {
      s.locks[i]=!s.locks[i];s.last[i]=s.t
      fx('tick',1.4+i*.24,.54)
    }
  }
  if(s.locks.every(Boolean))resolve(s,fx)
}

function oval(c,x,y,w,h,col,rot=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fill()
}
function poly(c,col,...p){
  c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
}
function grad(c,x,y,w,h,...cols) {
  const g=c.createLinearGradient(x,y,x+w,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
  return g
}
function star(c,x,y,r,col){
  poly(c,col,x,y-r*1.3,x+r*.22,y-r*.21,x+r,y,x+r*.22,y+r*.2,x,y+r*1.3,
    x-r*.22,y+r*.2,x-r,y,x-r*.22,y-r*.21)
}
function arc(c,x,y,r,col,w,n=1,a=-Math.PI*.5){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,a+n*TAU);c.stroke()
}
function glyph(c,x,y,n,r) {
  c.save();c.translate(x,y);c.scale(r/22,r/22)
  const hue=ink[n]
  if(n===0){
    for(let i=0;i<8;i++) {
      c.rotate(TAU/8);poly(c,hue,-3,-14,0,-24,3,-14)
    }
    circle(c,0,0,11,hue)
    circle(c,-2,-2,6,'#fff1ad')
  }else if(n===1){
    c.beginPath();c.moveTo(-3,-24)
    c.bezierCurveTo(1,-8,-14,-10,-11,3)
    c.quadraticCurveTo(-16,1,-16,-6)
    c.bezierCurveTo(-26,27,14,31,18,8)
    c.quadraticCurveTo(20,0,15,-10)
    c.quadraticCurveTo(14,-4,10,-3)
    c.quadraticCurveTo(11,-16,-3,-24)
    c.fillStyle=hue;c.fill()
    c.beginPath();c.moveTo(1,-3);c.bezierCurveTo(0,3,-13,12,-2,19)
    c.bezierCurveTo(4,22,14,14,1,-3);c.fillStyle='#ffec98';c.fill()
  }else if(n===2){
    c.beginPath();c.moveTo(3,-21);c.bezierCurveTo(-30,-19,-24,24,3,21)
    c.quadraticCurveTo(16,20,21,7);c.bezierCurveTo(4,16,-10,-5,3,-21)
    c.fillStyle=hue;c.fill();star(c,11,-8,8,'#eef9ff')
  }else if(n===3){
    c.beginPath();c.moveTo(20,-20)
    c.bezierCurveTo(4,-18,-24,-18,-14,12)
    c.bezierCurveTo(9,25,18,2,20,-20)
    c.fillStyle=hue;c.fill()
    line(c,-17,18,11,-10,'#176454',3)
    line(c,-2,3,8,4,'#176454',2.5);line(c,-5,7,-7,-5,'#176454',2.5)
    line(c,-19,20,-12,13,hue,3)
  }
  c.restore()
}

function shelf(c,x,w,top,rnd) {
  const colors=['#454189','#683f83','#983f76','#32597c','#42736e','#683667','#974d57','#77578f']
  rect(c,x,top,w,621,'#180f29')
  for(let j=0;j<7;j++){
    const y=top+j*89+78
    let u=x+14
    while(u<x+w-23){
      const h=38+rnd()*36,b=min(10+rnd()*17,x+w-u-10)
      c.save();c.translate(u,y);if(rnd()>.82)c.rotate((rnd()-.5)*.29)
      rect(c,0,-h,b-1,h,colors[floor(rnd()*colors.length)],3)
      rect(c,2,-h+1,3,h-2,'#d6aafe32')
      for(const v of [-h+6,-h+11,-9])rect(c,2,v,b-4,2,'#efbf7e99')
      if(rnd()>.42)star(c,b/2,-h/2,min(5,b*.27),'#e4bf84')
      c.restore();u+=b
    }
    rect(c,x,y,w,15,grad(c,0,y,0,15,'#a06265','#573460','#26162e'))
    rect(c,x,y+1,w,2,'#f3b17f99')
    rect(c,x,y-22,w,22,grad(c,0,y-22,0,22,'#1b103400','#1b103485'))
  }
  for(const u of [x,x+w-17]){
    rect(c,u,0,17,622,grad(c,u,0,17,0,'#472039','#946175','#3c2145'))
    rect(c,u+4,0,2,628,'#c18878')
    for(let j=0;j<5;j++){
      const y=j*126+41
      poly(c,'#df9d65',u+8,y-18,u+16,y,u+8,y+18,u+1,y)
      poly(c,'#964863',u+8,y-11,u+13,y,u+8,y+11,u+4,y)
    }
  }
}
function forestGlass(c){
  const rnd=rng(284)
  rect(c,0,0,1280,720,grad(c,0,0,0,720,'#1e143e','#4a2d76','#170f33'))
  for(const d of [-1,1]){
    c.save();c.translate(640,0);c.scale(d,1)
    shelf(c,206,213,-22,rnd);shelf(c,408,237,-2,rnd)
    c.restore()
  }
  rect(c,371,0,538,594,grad(c,0,0,0,594,'#210f47','#484399','#b173dc','#42216a'))
  for(let i=0;i<190;i++){
    const x=374+rnd()*528,y=rnd()*567
    if(i%16===0)star(c,x,y,3+rnd()*5,'#e5cfff')
    else circle(c,x,y,.4+rnd()*1.5,'#efdfffbb')
  }
  glow(c,642,226,286,'#c78bff7a')
  circle(c,640,221,118,'#ffefc2')
  circle(c,683,190,100,'#8b6fce')
  for(let i=0;i<15;i++)star(c,613+rnd()*142,117+rnd()*123,2+rnd()*5,'#faf6d9')
  for(const d of [-1,1]) {
    const x=640+d*265
    rect(c,x-26,-1,52,602,grad(c,x-26,0,52,0,'#41224d','#8e6390','#441d52'))
    for(let j=0;j<3;j++)rect(c,x-17+j*15,0,3,602,'#edb58288')
    for(let j=0;j<5;j++){
      const u=640+d*j*54
      rect(c,u-3,0,6,572,'#321845')
      rect(c,u-2,0,2,572,'#a77da6')
    }
  }
  for(const r of [128,212,239,255]) {
    arc(c,640,246,r,'#28173b',12)
    arc(c,640,246,r,'#d39a73',3)
  }
  for(let j=0;j<16;j++) {
    const a=j*TAU/16
    line(c,640+cos(a)*129,246+sin(a)*129,640+cos(a)*213,246+sin(a)*213,'#33194a',6)
    star(c,640+cos(a)*226,246+sin(a)*226,9,'#ffc886')
  }
  rect(c,0,0,1280,640,grad(c,0,0,0,640,'#140b2840','#2c17434d','#1a0f31a8'))
  for(let i=0;i<2;i++){
    c.save();c.translate(i?1280:0,0);c.scale(i?-1:1,1)
    for(let j=0;j<6;j++){
      const y=66-(j%3)*11
      c.fillStyle=j%2?'#59245f':'#76265c';c.beginPath();c.moveTo(0,-31+j*9)
      c.quadraticCurveTo(158,199-j*20,401,-43-j*9);c.lineTo(0,-42);c.fill()
      c.strokeStyle='#c78d5e';c.lineWidth=2;c.stroke()
    }
    for(let j=0;j<3;j++){
      const x=32+108*j,y=90+28*sin(j*1.66)
      line(c,x,0,x,y,'#d49761',2)
      glow(c,x,y,49,'#ff9f6e7b')
      star(c,x,y,13,'#ffd682')
    }
    c.restore()
  }
  rect(c,0,580,1280,140,grad(c,0,580,0,140,'#713957','#452341','#1c102b'))
  rect(c,0,580,1280,5,'#cc8765')
  for(let j=0;j<9;j++)rect(c,0,601+j*19,1280,3,'#240d274d')
  for(let j=0;j<160;j++)rect(c,rnd()*1280,585+rnd()*135,rnd()*95+7,1.5,'#f7bd9121')
}
let backdrop
function library(c){
  if(!backdrop){
    const bg=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!bg){forestGlass(c);return}
    bg.width=1280;bg.height=720;forestGlass(bg.getContext('2d'));backdrop=bg
  }
  c.drawImage(backdrop,0,0)
}

function candles(c,x,y,t,d){
  for(let i=0;i<3;i++){
    const u=x+i*18*d,h=[52,87,38][i],v=y-h
    rect(c,u-7,v,14,h,grad(c,u-7,v,14,0,'#a1545c','#ffdfa0','#d38766'),3)
    rect(c,u-3,v,5,h*.36,'#fff2be',2)
    oval(c,u,v,8,3,'#ffe6ad')
    line(c,u,v,u,v-8,'#6e3d44',2)
    const a=.19*sin(t*7+i+x)
    glow(c,u,v-14,39,'#ffa75190')
    oval(c,u,v-15,6,12+3*sin(t*9+i),'#ffbc55',a)
    oval(c,u,v-12,3,7,'#fff3c7',a)
  }
}
function book(c,x,y,k,t){
  c.save();c.translate(x,y);c.scale(k,k)
  oval(c,0,30,164,35,'#1e0e2f70')
  for(let d of [-1,1]){
    c.save();c.scale(d,1)
    poly(c,'#321437',-6,-21,103,-35,153,34,6,59)
    poly(c,'#dd9357',-2,-20,105,-39,151,29,3,55)
    poly(c,'#803351',-3,-22,106,-39,144,27,3,50)
    for(let i=0;i<5;i++){
      c.fillStyle=i===4?grad(c,0,0,124,0,'#cc8586','#fffad1','#f4bb8f'):i%2?'#cd8969':'#ffe1a4'
      const u=44-i*3
      c.beginPath();c.moveTo(0,-29-i)
      c.quadraticCurveTo(40,-57-i*3,103,-42-i*2);c.lineTo(136-i*2,17-i*2)
      c.quadraticCurveTo(58,5-i*3,0,u);c.fill()
    }
    for(let j=0;j<4;j++){
      c.beginPath();c.moveTo(12,-26+13*j)
      c.quadraticCurveTo(48,-52+13*j,89+5*j,-41+13*j)
      c.strokeStyle='#ad665c8c';c.lineWidth=2;c.stroke()
    }
    c.restore()
  }
  poly(c,'#bc375e',-4,32,-12,65,-2,57,8,64,4,32)
  glow(c,0,-23,123,'#fff5c968')
  for(let i=0;i<13;i++) {
    const f=(i*.69+t*.48)%1
    star(c,sin(i*7+t*.9)*(40+f*67),3-f*123,2+4*sin(f*Math.PI),'#fffbc8')
  }
  c.restore()
}
function wizard(c,x,y,i,t,k,ready) {
  c.save();c.translate(x,y);c.scale(i?-k:k,k)
  const tint=team[i],light=i?'#c35979':'#316dba',dark=i?'#712c65':'#364586'
  oval(c,0,36,64,15,'#170d2d80')
  c.translate(0,3*sin(t*2.5+i))
  poly(c,'#1d113f',-33,-26,38,-26,51,35,0,45,-54,35)
  poly(c,light,-24,-30,28,-30,45,31,0,38,-48,31)
  poly(c,dark,-26,-16,-9,0,-15,35,-45,31)
  poly(c,'#e7ab70',-4,-6,2,-7,9,38,1,39)
  for(let j=0;j<3;j++)circle(c,3+j,12+j*9,2.6,'#ffeb9a')
  circle(c,0,-41,45,'#170f36');circle(c,0,-43,41,dark)
  oval(c,6,-38,34,28,'#271336')
  for(const u of [-6,20]){
    oval(c,u,-38,5,9,tint)
    oval(c,u+1,-41,2.5,4,'#fff')
  }
  arc(c,7,-27,5,'#ffe7c7',2,.33,.48)
  poly(c,tint,-32,-23,0,-12,36,-26,26,-4,0,3,-24,-4)
  circle(c,0,-7,10,'#e9ac5e')
  circle(c,0,-7,7,'#63468c')
  star(c,0,-7,6,'#fff7b8')
  c.save();c.translate(-3,-64);c.rotate(-.1+.035*sin(t*2+i))
  oval(c,0,0,62,15,'#130c31')
  oval(c,0,-4,61,14,'#75489f')
  poly(c,'#593483',-44,-4,-35,-50,-75,-77,-18,-71,12,-50,43,-6)
  poly(c,dark,-44,-4,-35,-50,-75,-77,-25,-58,-13,-16,24,-5)
  poly(c,light,-68,-75,-18,-71,12,-50,43,-6,24,-6,-3,-48)
  poly(c,tint,-41,-13,-37,-27,31,-24,40,-10)
  rect(c,-4,-27,14,20,'#fbe294',3);rect(c,0,-23,6,12,dark)
  star(c,-15,-44,10,'#ffd36d');star(c,-33,-59,5,'#ffe8a9')
  line(c,-72,-76,-79,-55,'#e0b66e',2);star(c,-79,-52,7,'#ffdc76')
  c.restore()
  const up=ready?16:0
  line(c,24,4,59,-10-up,dark,20)
  circle(c,56,-11-up,10,tint)
  line(c,52,-4-up,82,-58-up,'#4b2441',8)
  line(c,52,-4-up,82,-58-up,'#ffe196',4)
  glow(c,84,-60-up,ready?46:28,tint+'a8')
  star(c,84,-60-up,14,tint);star(c,84,-60-up,8,'#fff')
  c.restore()
}

function seal(c,x,y,n,r,on){
  if(on)glow(c,x,y,r*1.82,ink[n]+'8b')
  circle(c,x,y+3,r+4,'#170e32')
  circle(c,x,y,r+2,on?'#fff1bf':'#d5a274')
  circle(c,x,y,r,grad(c,0,y-r,0,r*2,on?'#7d5286':'#51356c','#201538'))
  arc(c,x,y,r-5,on?ink[n]:'#ac80ac',1.7)
  glyph(c,x,y,n,r*.59)
}
function turnArrow(c,x,y,r,color){
  c.save();c.translate(x,y)
  c.lineCap='round'
  c.beginPath();c.arc(0,0,r,-Math.PI*.9,Math.PI*.15)
  c.lineWidth=r*.31;c.strokeStyle=color;c.stroke()
  c.scale(r,r)
  poly(c,color,.27,.08,.74,.98,1.5,.27)
  c.restore()
}
function wheel(c,s,i,view){
  const x=wheelX[i],y=307,t=s.t,locked=s.locks[i],v=s.choice[i]
  const enable=s.mode==='cast'||s.mode==='match'||s.mode==='miss'
  const bot=s.solo&&i, arrows=view.local&&i
  const id=bot?'AI':view.me===i&&!view.local&&!s.solo?'YOU':'P'+(i+1)
  const tint=team[i]
  glow(c,x,y,209,tint+'39')
  circle(c,x,y,155,'#160f30e5')
  arc(c,x,y,155,'#e6b17b',3)
  arc(c,x,y,149,'#96619b',1.6)
  const pair=s.pairs[s.cursor]
  const turn=pair?.rule===3&&pair.linked===i
  if(turn){
    for(let j=0;j<4;j++){
      const a=j*TAU/4
      c.save();c.translate(x,y);c.rotate(a)
      c.beginPath();c.arc(0,0,116,-1.15,-.5)
      c.lineWidth=4;c.strokeStyle='#ffdd80';c.stroke()
      poly(c,'#ffdd80',94,-55,108,-43,106,-64)
      star(c,116*cos(-1.15+(t*1.5%1)*.65),116*sin(-1.15+(t*1.5%1)*.65),5,'#fffed7')
      c.restore()
    }
  }
  for(let j=0;j<16;j++){
    const a=j*TAU/16+t*.095
    star(c,x+139*cos(a),y+139*sin(a),j%4?2.7:6,tint)
  }
  arc(c,x,y,106,'#9b70cd',2)
  poly(c,tint+'13',x-106,y,x,y-106,x+106,y,x,y+106)
  for(let j=0;j<4;j++){
    const a=(j-1)*TAU/4,dx=cos(a),dy=sin(a)
    line(c,x+dx*58,y+dy*58,x+dx*95,y+dy*95,v===j&&enable?ink[j]:'#9562ab',3)
    const bx=x+dx*106,by=y+dy*106
    if(enable&&v===j)arc(c,bx,by,47,tint,4)
    seal(c,bx,by,j,39,enable&&v===j)
    if(!bot){
      const tx=bx+30,ty=by+26
      circle(c,tx,ty,15,'#1f1737',tint,1.6)
      if(arrows){
        c.save();c.translate(tx,ty);c.rotate(j*TAU/4)
        poly(c,tint,0,-8,8,1,3,1,3,8,-3,8,-3,1,-8,1)
        c.restore()
      }else label(c,'WDSA'[j],tx,ty+1,15,'#fff8e5')
    }
  }
  const pulse=clamp(1-(t-s.last[i])*3,0,1)
  circle(c,x,y,53,'#211230',tint,3)
  if(pulse)arc(c,x,y,54+15*(1-pulse),tint,1+2*pulse)
  if(!enable||v<0){
    label(c,id,x,y-9,20,tint)
    label(c,!enable?'Watch':bot?'Thinking':'Pick one',x,y+16,14,'#efe1ff', 'center',600)
  }else{
    glyph(c,x,y-9,v,22)
    label(c,locked?'LOCKED':names[v],x,y+24,14,tint)
  }
  const msg=bot?'AI partner':freeze(s)?id+'  •  Remember':s.mode==='complete'?'Spell complete':
    s.mode==='miss'?(s.wrong[i]?'Try again':'Correct'):locked?'Ready':(arrows?'Enter':'Space')+' to lock'
  rect(c,x-95,475,190,34,'#1a1035ec',17)
  label(c,msg,x,492,16,tint)
}
function card(c,s,i,k,x,y,w) {
  const pair=s.pairs[k],rule=pair.linked===i,now=k===s.cursor
  const good=k<s.cursor||(now&&s.mode==='match')
  const wrong=now&&s.mode==='miss'&&s.wrong[i]
  const face=good||freeze(s)||(now&&s.mode==='miss')
  const selected=now&&s.mode==='cast'&&s.choice[i]>=0
  const col=good?'#91f9b0':wrong?'#ff7387':now&&!freeze(s)?team[i]:'#94699e'
  const jolt=wrong?sin(s.t*38)*3:0
  c.save();c.translate(x+jolt,y)
  if(now&&!freeze(s))glow(c,0,0,w*.93,col+'73')
  rect(c,-w/2,-46,w,95,'#130d29',12)
  rect(c,-w/2,-47,w,92,col,12)
  rect(c,-w/2+3,-44,w-6,86,grad(c,0,-43,0,86,good?'#246261':wrong?'#863350':'#543c7f','#26153c'),10)
  if(rule&&!good&&!(s.mode==='miss'&&now)){
    const same=pair.rule===1
    if(same) {
      rect(c,-14,-18,28,6,'#ffe49a',3);rect(c,-14,-6,28,6,'#ffe49a',3)
    }else if(pair.rule===3){
      turnArrow(c,0,-5,14,'#ffe49a')
    }else {
      poly(c,'#ffe49a',-22,-8,-10,-19,-10,-12,10,-12,10,-19,22,-8,10,3,10,-4,-10,-4,-10,3)
    }
    label(c,same?'COPY':pair.rule===3?'TURN':'OPPOSITE',0,20,same?14:12,'#fff5c4')
  } else if(face) {
    glyph(c,0,-2,pair.value[i],26)
  } else if(selected){
    c.globalAlpha=s.locks[i]?1:.74
    glyph(c,0,-2,s.choice[i],25)
    c.globalAlpha=1
  }else{
    poly(c,now?'#c394f2':'#78568f',0,-32,23,-1,0,29,-23,-1)
    poly(c,'#311d51',0,-27,18,-1,0,24,-18,-1)
    star(c,0,-1,9,now?'#fff0af':'#aa7dc0')
  }
  if(good)star(c,w/2-10,-36,6,'#afffc2')
  if(now&&s.locks[i]&&s.mode==='cast')circle(c,0,37,4,team[i])
  c.restore()
}
function spell(c,s,view){
  const n=s.pairs.length,pair=s.pairs[s.cursor],show=freeze(s)
  const w=n===5?78:91
  rect(c,409,88,462,448,'#1c0e36ef',24)
  rect(c,413,92,454,440,'#b380af',20)
  rect(c,416,95,448,434,grad(c,0,95,0,434,'#392054','#20133b','#3a1c52'),18)
  const heading=s.mode==='show'?'Memorize the rows':s.mode==='peek'?'Remember the rest':
    s.mode==='match'?'Perfect pair!':s.mode==='complete'?'Spell complete!':s.mode==='miss'?'Check the red card':
      'Cast pair '+(s.cursor+1)+' of '+n
  label(c,heading,640,125,25,'#fff4ce', 'center',900)
  if(show) {
    rect(c,469,149,342,6,'#76518c',3)
    rect(c,469,149,max(1,342*s.wait/s.span),6,'#ffda7b',3)
  }else for(let j=0;j<n;j++)circle(c,640+(j-(n-1)/2)*19,153,4,j<s.cursor?'#a6ffce':j===s.cursor?'#ffe88a':'#64477b')
  for(let i=0;i<2;i++){
    const y=rows[i]
    const title=s.solo&&i?'AI PARTNER':!view.local&&!s.solo&&view.me===i?'YOUR ROW':'P'+(i+1)
    label(c,title,640,y-68,16,team[i])
    for(const d of [-1,1])line(c,640+d*72,y-68,640+d*169,y-68,team[i]+'72',2)
    for(let k=0;k<n;k++)card(c,s,i,k,640+(k-(n-1)/2)*(w+9),y,w)
  }
  // A page ribbon points from the reading wizard to the matching row.
  for(let i=0;i<2;i++){
    const d=i?1:-1,x=640+d*199,y=rows[i]-68
    for(let j=0;j<3;j++){
      const u=x-j*d*9
      const color=(floor(s.t*5)+j)%3===0?'#fff9cb':team[i]
      poly(c,color,u+4*d,y-6,u-3*d,y,u+4*d,y+6,u+d,y)
    }
  }
  let msg='Choose your rune, then lock it in'
  if(s.mode==='show')msg=s.level<3?'Read left to right':s.level===3?'Copy matches the other rune':s.level===4?'Opposite means across the wheel':'Turn means one step clockwise'
  else if(s.mode==='peek')msg='The remaining pairs are visible'
  else if(s.mode==='miss')msg='Correct runes shown above'
  else if(s.mode==='match')msg='The pair is sealed'
  else if(s.mode==='complete')msg='All '+n+' pairs sealed'
  else if(pair?.rule){
    const who=s.solo?(pair.linked?'AI':'You'):'P'+(pair.linked+1)
    msg=who+'  •  '+(pair.rule===1?'Copy the other rune':pair.rule===3?'One step clockwise from partner':'Pick the opposite rune')
  }else if(s.locks.some(Boolean)&&!s.solo)msg='Waiting for '+(s.locks[0]?'P2':'P1')+' to lock in'
  label(c,msg,640,490,18,'#fff0cc')
  if(s.mode==='show'&&s.level>=5){
    for(let j=0;j<4;j++){
      const x=640+(j-1.5)*79
      circle(c,x,554,20,'#201431','#c29598',2)
      glyph(c,x,554,j,13)
      if(j<3){
        line(c,x+27,554,x+47,554,'#ffda91',2)
        poly(c,'#ffda91',x+46,549,x+52,554,x+46,559)
      }
    }
  }
  const hint=s.hint?(view.local?'Shift or /':'Shift')+'  •  Reveal the remaining pairs':'Reveal used for this spell'
  rect(c,445,657,390,43,'#170e2eea',20)
  label(c,hint,640,679,17,s.hint?'#e6d6ff':'#c7a7d4')
}
export function draw(c,s,view){
  const art=view.cover,t=art?(view.time||0):s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  library(c)
  for(let i=0;i<52;i++){
    const x=(i*433)%1260+14*sin(t*.56+i),y=657-(i*199+t*(10+i%12))%632
    star(c,x,y,2+1.35*sin(i*8+t*2),i%2?'#efcaff98':'#ffeaa493')
  }
  candles(c,34,632,t,1);candles(c,1246,632,t,-1)
  if(art){
    glow(c,640,364,330,'#cc6bff84')
    arc(c,640,350,185,'#ffda8d',3)
    arc(c,640,350,211,'#fad4f3b5',2)
    for(let i=0;i<16;i++) {
      const a=TAU*i/16+t*.19
      star(c,640+cos(a)*198,350+sin(a)*198,7,'#fffac1')
    }
    for(let j=0;j<4;j++){
      const a=TAU*(j-1)*.25+t*.13
      seal(c,640+cos(a)*164,350+sin(a)*164,j,60,true)
    }
    glow(c,640,350,120,'#ffc96cba')
    star(c,640,350,67,'#ffed98');star(c,640,350,39,'#fffef1')
    for(let i=0;i<2;i++)wizard(c,i?975:305,538,i,t,2.04,true)
    book(c,640,612,1.81,t)
  }else{
    for(let i=0;i<2;i++){
      wheel(c,s,i,view)
      wizard(c,wheelX[i],630,i,t,.84,s.locks[i])
    }
    book(c,640,610,1.06,t)
    spell(c,s,view)
    rect(c,21,17,302,49,'#170d2df0',16)
    label(c,'SPELL  '+s.level+' / 6',93,42,18,'#fff1c3')
    line(c,161,29,161,53,'#765696',2)
    for(let i=0;i<4;i++){
      const x=189+i*32,on=s.lives>i
      poly(c,on?'#ea7acf':'#72547d',x,28,x+10,41,x,55,x-10,41)
      if(on)poly(c,'#ffddf2',x,28,x,41,x-10,41)
    }
    rect(c,991,17,111,49,'#170d2df0',16)
    label(c,Math.ceil(remaining(s))+'s',1046,42,21,remaining(s)<17?'#ff917d':'#ffefc8')
    if(s.mode==='complete'||s.mode==='match'){
      c.save();c.globalAlpha=s.wait/s.span
      for(let j=0;j<34;j++) {
        const a=j*2.4,r=(1-s.wait/s.span)*151+j%5*17
        star(c,640+cos(a)*r,335+sin(a)*r,4+j%5,j%2?'#9ffafe':'#ffe989')
      }
      c.restore()
    }
  }
  c.restore()
}
