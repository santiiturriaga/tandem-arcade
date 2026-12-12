import {circle,rect,line,glow,label,clamp,TAU} from '../lib/kit.js'

export const meta={
  id:'kiln',title:'Magma Run',genre:'Adventure',color:'#ff855c',
  goal:'Get both carts through 18 forks before the convoy breaks down.',
  controls:'Use up or down to route your color’s switch. Space jumps your cart. Shift shields your partner.',
  tip:'Jump at the striped patch. Cover all seven gem positions between both carts to recharge your shields faster.',
  target:5100
}
const L=1410,F=18,H=435,K=530
const fullRow=0b1111111
const inks=['#5ff5ff','#ff819b'],dark=['#087ea1','#ad3459']
function roll(seed,i){
  let n=Math.imul(i+512,0x9e3779b1)^seed
  n=Math.imul(n^n>>>16,0x7feb352d)
  n=Math.imul(n^n>>>15,0x846ca68b)
  return ((n^n>>>16)>>>0)/4294967296
}
const start=n=>945+L*n
const safe=(seed,n)=>roll(seed,n)>.5?1:-1
function branch(seed,n,r){
  return safe(seed,n)!==r?2:n<1?0:n%3===0?2:1
}
function height(d,r){
  const f=clamp(Math.min(d,1040-d)/334,0,1)
  return H+r*124*f*f*(3-2*f)
}
function cart(){return {air:0,vy:0,cd:0,shield:0,land:0,got:0,last:-1,flash:0,text:'',hurt:0}}
export function create(seed,solo){
  return {seed,solo,t:0,score:0,x:0,p:[cart(),cart()],hp:7,n:0,route:1,locked:0,
    gems:0,sweep:0,swept:false,turns:0,streak:0,save:0,spark:0,notice:'',quake:0}
}
function cue(p,str){p.text=str;p.flash=.77}
function news(s,str){s.notice=str;s.spark=1}
function arc(k){return Math.sin(k/6*Math.PI)}
function gem(k,type){return type?40+97*arc(k):31+9*arc(k)}
function boost(s,i,fx){
  const p=s.p[i],q=s.p[1-i]
  if(p.cd||q.shield)return
  p.cd=9.5;q.shield=2.25
  fx('hum',1.5,.66)
}
function jump(p,fx){
  if(p.air||p.land>.065)return
  p.air=1;p.vy=645;fx('jump',1.2,.51)
}
function check(s,p,n,d,type,fx){
  if(d<300||d>789)return
  if(p.last!==n){p.last=n;p.got=0}
  if(s.locked===safe(s.seed,n)) {
    for(let k=0;k<7;k++){
      if(p.got&(1<<k)||Math.abs(d-(K-166+k*55))>25)continue
      if(Math.abs(p.air+38-gem(k,type))<45){
        p.got|=1<<k;s.gems++;s.score+=10
        s.sweep|=1<<k
        fx('gem',1.02+k*.105,.31)
        if(s.gems%65===0&&s.hp<7){s.hp++;news(s,'GEM REPAIR  +1')}
      }
    }
  }
  if(!type||d<K||p.got&128)return
  p.got|=128
  if(p.air>(type===1?42:66)){
    s.score+=50;cue(p,'+50');fx('pop',1.32,.45)
  } else if(p.shield){
    p.shield=0;s.save++;s.score+=35
    cue(p,'SAVED!');fx('bell',1.62,.6)
  } else {
    p.hurt=.62;s.quake=.32;s.hp=Math.max(0,s.hp-1)
    cue(p,'−1');fx('hit',.88,.74)
  }
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  s.spark=Math.max(0,s.spark-dt);s.quake=Math.max(0,s.quake-dt)
  const v=382+Math.min(125,s.x*.005)
  s.x+=dt*v
  if(s.n<F){
    const active=s.n%2,m=inputs[active],needed=safe(s.seed,s.n)
    const steer=s.solo&&active?(s.x>start(s.n)-460?needed:0):m.y
    if(Math.abs(steer)>.35&&Math.sign(steer)!==s.route){
      s.route=Math.sign(steer);fx('tick',s.route===1?.87:1.31,.5)
    }
    if(s.x>=start(s.n)){
      s.locked=s.route;s.sweep=0;s.swept=false
      if(s.route===needed){
        s.turns++;s.streak++;s.score+=100
        news(s,s.streak>1?'GOOD RAIL  ×'+s.streak:'GOOD RAIL  +100')
        fx('bell',1.1,.58)
      } else {
        s.streak=0;news(s,'BROKEN RAIL  ·  JUMP!')
        fx('tick',.61,.8)
      }
      s.n++
      s.route=s.n%2?1:-1
    }
  }
  const n=s.n-1,type=n>=0?branch(s.seed,n,s.locked):0
  const d=s.x-start(n)
  for(let i=0;i<2;i++){
    const p=s.p[i],u=inputs[i],off=d-i*164
    for(const k of ['shield','cd','land','hurt','flash'])p[k]=Math.max(0,p[k]-dt)
    if(i&&s.solo){
      if(type&&off>K-v*.34&&off<K-v*.21)jump(p,fx)
      if(type&&d>K-v*.095&&d<K&&!s.p[0].air)boost(s,1,fx)
    }else{
      if(u.ap)jump(p,fx)
      if(u.bp)boost(s,i,fx)
    }
    if(p.air){
      p.vy-=1860*dt;p.air+=p.vy*dt
      if(p.air<=0){p.air=p.vy=0;p.land=.18;fx('tick',1.1,.43)}
    }
    if(n>=0)check(s,p,n,off,type,fx)
  }
  if(!s.swept&&s.sweep===fullRow&&s.p.every(p=>p.last===n&&(p.got&fullRow))){
    s.swept=true
    const charging=s.p.some(p=>p.cd>0)
    for(const p of s.p)p.cd=Math.max(0,p.cd-2)
    s.score+=40;fx('hum',1.63,.53)
    news(s,charging?'GEM SWEEP  +40  ·  FASTER RECHARGE':'GEM SWEEP  +40')
  }
  if(!s.hp)s.end={win:false,title:'Off the rails!',detail:s.turns+' good switches and '+s.gems+' gems saved from the mine.'}
  else if(s.x-164>start(F-1)+1190){
    s.score+=s.hp*75
    s.end={win:true,title:'Out of the furnace!',detail:s.turns+' good switches, '+s.save+' partner saves and '+s.gems+' gems.'}
  }
}
function poly(c,a,col,edge,w=1){
  c.beginPath();c.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
  c.closePath();c.fillStyle=col;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function gradient(c,y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
function crystal(c,x,y,r,a,hue,mid){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
  poly(c,[-.29,0,-.26,-.76,0,-1.08,.22,-.79,.28,0],hue)
  poly(c,[0,-1.08,.22,-.79,.28,0,-.02,-.12,.04,-.69],mid)
  poly(c,[-.26,-.76,0,-1.08,.04,-.69], '#ffeecfc9')
  c.restore()
}
function gear(c,x,y,r,ang,col){
  c.save();c.translate(x,y);c.rotate(ang);c.scale(r,r)
  for(let j=0;j<16;j++) {
    c.rotate(TAU/16);rect(c,-.091,-1.06,.182,.25,col)
    if(!(j%2))rect(c,-.045,-.83,.09,.82,col)
  }
  circle(c,0,0,.82,null,col,.21);circle(c,0,0,.22,col)
  c.restore()
}
function cave(c){
  rect(c,0,0,1600,720,gradient(c,0,696,'#14102b','#402147','#942e4c','#ff5f29','#ffd644'))
  for(let i=0;i<5;i++){
    const x=i*366+34,y=109+roll(35,i)*255
    glow(c,x,y+125,298,'#ff772eb8')
    const w=i===2?127:44
    rect(c,x,y,w,660-y,gradient(c,y,430,'#ff4520','#ff9a2f','#ffd654'))
    for(let k=0;k<16;k++){
      const xx=x+roll(153,k)*w
      rect(c,xx,y,roll(17,k)*w*.12,636-y,k%2?'#ffff8e71':'#fa411652')
    }
    rect(c,x-38,y-20,w+74,25,'#733045',6)
    for(let k=0;k<10;k++)circle(c,x+roll(90,k)*w,633,18+roll(123,k)*47,'#ffc74491')
  }
  for(let i=0;i<31;i++){
    const x=i*54,h=72+roll(166,i)**2*209
    poly(c,[x-40,-2,x+63,-2,x+49,h*.72,x+22,h,x+10,h*.57,x-35,h*.4],'#271533')
    poly(c,[x+22,h,x+31,h*.46,x+53,h*.34,x+46,h*.79],'#572041')
  }
  for(let i=0;i<22;i++){
    const x=i*78,h=roll(230,i)*211+39
    poly(c,[x-90,685,x-56,685-h*.65,x-12,685-h,x+17,683-h,x+54,674-h*.37,x+86,685],'#743047')
  }
  for(let i=0;i<10;i++){
    const x=i*191-67,y=389+67*Math.sin(i*.5),z=389+67*Math.sin((i+1)*.5)
    for(let j=0;j<2;j++){
      line(c,x+j*44,y,x+j*44,670,'#4e263f',8)
      line(c,x+j*44,y+41,x+44-j*44,619,'#4e263f',6)
    }
    line(c,x,y,x+191,z,'#3b2038',16)
    line(c,x,y-22,x+191,z-22,'#43253e',4)
    for(let j=0;j<6;j++)rect(c,x+j*32,y-22+j*(z-y)/6,4,19,'#43253e')
  }
  for(let i=0;i<5;i++){
    const x=254+i*367,y=250+roll(78,i)*236
    poly(c,[x-89,672,x-64,670-y,x-26,638-y,x+68,660-y,x+86,675],'#321b36')
    poly(c,[x+36,659-y,x+68,660-y,x+86,675,x+33,664,x+49,520],'#5c2542')
    glow(c,x,656-y,133,'#b34dfe93')
    for(let k=0;k<5;k++)crystal(c,x,667-y,44+roll(32*i,k)*71,(k-2)*.31,'#cc87fa','#7b46bf')
  }
  rect(c,0,626,1600,94,gradient(c,626,94,'#fff2a1','#ffa11b','#f33116','#d61828'))
  for(let j=0;j<118;j++){
    const x=roll(32,j)*1610,y=630+roll(4,j)*92
    poly(c,[x,y,x+54,y-4,x+21,y+3,x-77,y+8],j%2?'#ffec6b81':'#ef302073')
  }
}
let plate
function chamber(c,x,t){
  if(!plate){
    const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1600,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(a){a.width=1600;a.height=720;cave(a.getContext('2d'));plate=a}
  }
  const dx=Math.round((x*.19)%1600)
  if(plate){c.drawImage(plate,-dx,0);if(dx>320)c.drawImage(plate,1600-dx,0)}
  else cave(c)
  for(let j=0;j<4;j++){
    const xx=j*490-(x*.32)%490
    const y=100+Math.sin(Math.floor(x*.32/490)+j)*53
    line(c,xx,-10,xx,y,'#21132e',15)
    gear(c,xx,y,72,t*.51,'#21132e')
    gear(c,xx+102,y-15,40,-t*.94,'#21132e')
    circle(c,xx,y,8,'#ffb256');glow(c,xx,y,37,'#ff672da8')
  }
  for(let i=0;i<86;i++) {
    const f=(t*(.08+.17*roll(504,i))+roll(176,i))%1
    const xx=(((roll(160,i)*1745-x*.14)%1510)+1510)%1510+Math.sin(f*16)*17
    const yy=717-580*f
    line(c,xx,yy,xx+3,yy-3-roll(45,i)*7,i%4?'#ffac47bb':'#fff61fbf',1+roll(74,i)*3)
  }
}
function jewel(c,x,y,r,col='#6dffe5'){
  poly(c,[x,y-r,x+r*.78,y-r*.2,x+r*.55,y+r*.43,x,y+r,x-r*.55,y+r*.43,x-r*.78,y-r*.2],col,'#18213b',2)
  poly(c,[x-r*.66,y-r*.21,x,y-r*.84,x+r*.61,y-r*.21,x,y+r*.13],'#fffde2')
  poly(c,[x+r*.65,y-r*.14,x,y+r*.11,x,y+r*.81],'#058eaa')
}
function track(c,x,r,type,focus,paint){
  c.save();c.translate(x,0)
  const start=r?0:1040,stop=r?1040:L
  const y=d=>height(d,r)
  if(!r||r===1){
    for(let a=start+78;a<stop;a+=248){
      if(type===2&&Math.abs(a-K)<149)continue
      const h=y(a)
      line(c,a,h+9,a,706,'#21142e',21)
      line(c,a+5,h+20,a+5,706,'#783543',4)
      line(c,a-73,h+23,a,h+122,'#2e1733',13)
      line(c,a+68,h+23,a,h+122,'#2e1733',13)
      rect(c,a-16,h+67,32,19,'#49213e',4)
    }
  }
  if(!focus)c.globalAlpha=.83
  const sets=type===2?[[start,K-77],[K+77,stop]]:[[start,stop]]
  for(const [a,b] of sets){
    for(let k=a;k<=b;k+=29){
      const h=y(k)
      c.save();c.translate(k,h+11)
      c.rotate(Math.atan2(y(k+1)-y(k-1),2))
      rect(c,-9,-12,18,36,'#21132c',2)
      rect(c,-8,-10,16,31,'#81404a',2)
      rect(c,-6,-8,12,6,'#ed8859')
      rect(c,-6,10,12,6,'#432037')
      c.restore()
    }
    for(const [offset,width,color] of [[1,14,'#21142c'],[0,8,'#767391'],[-3,3,focus?paint:'#ffc08a'],[23,8,'#291730'],[21,3,'#90677b']]){
      c.beginPath();c.moveTo(a,y(a)+offset)
      for(let j=a+10;j<b;j+=10)c.lineTo(j,y(j)+offset)
      c.lineTo(b,y(b)+offset);c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
  }
  const h=y(K)
  if(type===1){
    poly(c,[K-42,h,K-29,h-30,K-5,h-57,K+25,h-46,K+43,h],'#402a41','#21112d',5)
    poly(c,[K-29,h-30,K-5,h-57,K+25,h-46,K+12,h-28],'#b05852')
    poly(c,[K-18,h-28,K+13,h-36,K-7,h-19,K+25,h-4,K-11,h-17],'#ff7b2a')
    line(c,K-33,h-46,K-25,h-32,'#ffcf5f',4)
  }else if(type===2){
    glow(c,K,h+29,114,'#ff7412bd')
    for(let j=0;j<7;j++){
      const xx=K-65+j*21
      poly(c,[xx,h+47,xx+8,h+4-roll(8,j)*27,xx+20,h+47],'#ff5518')
      poly(c,[xx+2,h+44,xx+10,h+10,xx+18,h+44],'#ffda46')
    }
  }
  if(type){
    const xx=K-205
    for(let j=0;j<7;j++){
      const a=xx+j*12
      poly(c,[a,y(a)-6,a+13,y(a)-6,a+21,y(a)+8,a+8,y(a)+8],j%2?'#2f1637':'#ffd863')
    }
  }
  c.restore()
}
function fork(c,x,n,s,cover=false){
  const good=safe(s.seed,n)
  const owner=n%2
  const choice=n===s.n?s.route:n===s.n-1?s.locked:0
  const col=inks[owner]
  for(const r of [-1,1]){
    const type=branch(s.seed,n,r)
    track(c,x,r,type,r===choice,col)
    if(r===good) {
      for(let k=0;k<7;k++) {
        const d=K-166+k*55
        const mask=s.p.map(p=>p.last===n&&(p.got&(1<<k)))
        if(mask[0]&&mask[1])continue
        const g=mask[0]?inks[1]:mask[1]?inks[0]:'#69ffcc'
        jewel(c,x+d,height(d,r)-gem(k,type)+Math.sin(s.t*4+k)*3,14,g)
      }
    }
    const xx=x+236,yy=height(236,r)-51
    rect(c,xx-3,yy,7,55,'#2b1934')
    rect(c,xx-25,yy-25,50,50,r===good?'#77ffce':'#ff704a',9)
    rect(c,xx-21,yy-21,42,42,'#221732',6)
    if(r===good)jewel(c,xx,yy,17)
    else {
      line(c,xx-10,yy-10,xx+10,yy+10,'#fa7655',6)
      line(c,xx+10,yy-10,xx-10,yy+10,'#fa7655',6)
    }
  }
  track(c,x,0,0,true,'#ffe097')
  if(!cover){
    rect(c,x-6,H-122,12,121,'#23152d')
    circle(c,x,H-119,39,'#19152c',col,5)
    const d=choice||1
    line(c,x,H-119-d*19,x,H-119+d*18,col,7)
    line(c,x,H-119+d*18,x-16,H-119+d*3,col,7)
    line(c,x,H-119+d*18,x+16,H-119+d*3,col,7)
    rect(c,x-30,H-196,60,30,col,10)
    label(c,owner&&s.solo?'CPU':'P'+(owner+1),x,H-181,17,'#151431')
  }
}
function miner(c,x,y,i,p,t,angle,scale=1) {
  const col=inks[i],shadow=dark[i],ink='#181125'
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  if(p.shield){
    glow(c,0,-45,100,col+'55')
    circle(c,0,-48,84,col+'18',col,3)
    for(let j=0;j<7;j++)circle(c,84*Math.sin(t*4+j*.86),-48+84*Math.cos(t*4+j*.86),3,'#fff')
  }
  if(p.hurt&&Math.sin(t*33)>0)c.globalAlpha=.55
  if(p.land||!p.air){
    for(let j=0;j<9;j++){
      const f=(t*3+j*.73)%1
      const a=-41-f*62,b=-4-23*Math.sin(f*Math.PI)*roll(66,j)
      line(c,a,b,a+9,b+1,'#ffde74',2.2*(1-f))
    }
  }
  for(const side of [-1,1]){
    const a=side*33
    circle(c,a,-12,14,ink)
    circle(c,a,-12,10,'#7c667c')
    circle(c,a,-12,6,'#3a2940')
    circle(c,a+3*Math.sin(t*28),-12+3*Math.cos(t*28),3,'#ffb657')
  }
  c.save();c.translate(0,2*Math.sin(t*19+i))
  for(const v of [-1,1]){
    circle(c,v*25,-91,13,ink)
    circle(c,v*25,-91,8,shadow)
  }
  rect(c,-28,-105,58,53,ink,21)
  rect(c,-25,-101,52,46,i?'#d46b44':'#8c8191',19)
  for(const v of [-1,1]){
    const a=v*12+4
    circle(c,a,-79,13,'#ffdbac')
    circle(c,a+1,-78,7,i?'#b14e42':'#44354a')
    circle(c,a+1,-78,5,ink)
    circle(c,a+3,-80,2,'#fff')
  }
  circle(c,6,-68,10,'#ffe4ba')
  circle(c,7,-70,4,ink)
  for(const [r,fill] of [[27,ink],[24,col]]){
    c.beginPath();c.arc(1,-100,r,Math.PI,TAU);c.closePath();c.fillStyle=fill;c.fill()
  }
  rect(c,-32,-103,66,14,ink,7)
  rect(c,-30,-101,62,9,shadow,5)
  rect(c,-7,-123,9,21,shadow,3)
  circle(c,14,-109,13,ink)
  circle(c,14,-109,10,'#feb855')
  circle(c,14,-109,7,'#fff6b9')
  glow(c,16,-109,34,'#ffe786a4')
  poly(c,[24,-112,164,-134,169,-80,25,-105],'#ffeca32b')
  c.restore()
  poly(c,[-57,-64,57,-64,46,-21,-42,-21],shadow,ink,5)
  poly(c,[-48,-56,47,-56,38,-30,-35,-30],col)
  poly(c,[-46,-48,43,-48,38,-30,-35,-30],shadow)
  for(const v of [-1,1]){
    line(c,v*41,-60,v*34,-22,ink,7)
    circle(c,v*35,-35,3,'#ffda80')
  }
  rect(c,-62,-66,124,11,ink,4)
  rect(c,-59,-64,118,5,'#ffa248',3)
  jewel(c,1,-42,14,col)
  for(const v of [-1,1])circle(c,v*24,-64,7,'#f5b974',ink,2)
  c.restore()
}
function overlay(c,s){
  const ink='#17132ce8'
  rect(c,21,19,241,65,ink,15)
  label(c,'CARTS',38,41,16,'#ffdb97','left')
  label(c,s.hp+' / 7',244,41,17,'#fff','right')
  for(let i=0;i<7;i++)rect(c,38+i*30,59,26,10,s.hp>i?'#ff9d55':'#573451',2)
  rect(c,914,20,186,51,ink,13)
  label(c,'FORKS   '+s.n+' / 18',1007,46,17,'#ffde99')
  if(s.n<F && start(s.n)-s.x<1050){
    const i=s.n%2,d=safe(s.seed,s.n),who=i&&s.solo?'CPU':'P'+(i+1)
    const go=d<0?'UP':'DOWN'
    const status=s.route===d?'READY':'SWITCH'
    rect(c,437,86,406,48,ink,14)
    label(c,who+'  ·  '+go,523,110,21,inks[i])
    jewel(c,636,110,13)
    label(c,status,745,110,19,s.route===d?'#7dffb4':'#ffd370')
  } else if(s.spark>0&&!s.swept){
    rect(c,478,86,324,45,ink,13)
    label(c,s.notice,640,109,18,'#fff0a9')
  }
  if(s.swept&&s.spark){
    rect(c,450,655,380,44,ink,13)
    label(c,s.notice,640,677,17,'#8ffff1')
  }else if(s.sweep&&!s.swept){
    rect(c,531,658,218,37,ink,12)
    for(let k=0;k<7;k++){
      const x=556+k*28
      if(s.sweep&(1<<k))jewel(c,x,676,11)
      else poly(c,[x,667,x+7,676,x,685,x-7,676],'#3b334e','#81769a',1.5)
    }
  }
  for(let i=0;i<2;i++){
    const x=i?1015:22,p=s.p[i],who=i&&s.solo?'CPU':'P'+(i+1)
    rect(c,x,652,243,48,ink,11)
    label(c,who,x+36,677,17,inks[i])
    label(c,p.shield?'Protected  '+p.shield.toFixed(1)+'s':p.cd?'Shield  '+p.cd.toFixed(1)+'s':'Shield ready',x+150,677,17,p.shield?inks[i]:'#fff')
  }
}
export function draw(c,s,view) {
  const t=view.time??s.t
  if(view.cover){
    chamber(c,1640,t)
    c.save();c.translate(-204,-133);c.scale(1.34,1.34)
    track(c,0,1,2,true,inks[0])
    track(c,0,-1,0,false,inks[1])
    for(let i=0;i<8;i++)jewel(c,727+i*51,394-Math.sin(i*.41)*97,19)
    miner(c,337,506,1,{air:23},t,-.13,1.64)
    miner(c,595,397,0,{air:64},t,-.19,1.78)
    c.restore()
    return
  }
  c.save()
  if(s.quake)c.translate(s.quake*14*Math.sin(83*t),s.quake*11*Math.cos(71*t))
  chamber(c,s.x,t)
  const x=361-s.x
  if(s.x<1480)for(let k=0;k<4;k++)
    track(c,x+945-L-k*(L-1040),0,0,true,'#ffcc87')
  for(let n=Math.max(0,s.n-2);n<=Math.min(s.n,F-1);n++){
    const xx=x+start(n)
    if(xx+L>-80&&xx<1360)fork(c,xx,n,s)
  }
  if(s.n===F){
    const xx=x+start(F-1)+1190
    rect(c,xx-54,H-211,108,211,'#190e26',52)
    rect(c,xx-47,H-203,94,203,'#ffc257',46)
    rect(c,xx-42,H-195,84,195,'#fff3b9',42)
    glow(c,xx,H-123,143,'#ffeb78c4')
    rect(c,xx,H,1200,15,'#30162f')
  }
  for(const i of [1,0]){
    const p=s.p[i],xx=361-164*i
    const d=s.x-start(s.n-1)-164*i,r=s.n?s.locked:0
    const y=height(d,r)-p.air
    const angle=p.air?-.001*p.vy*.28:Math.atan2(height(d+11,r)-height(d-11,r),22)
    miner(c,xx,y,i,p,t,angle)
    if(p.flash>0){
      const yy=Math.max(112,y-156)
      rect(c,xx-46,yy-16,92,32,'#22152cf2',9)
      label(c,p.text,xx,yy,17,p.hurt?'#ffa783':inks[i])
    }
  }
  c.restore()
  overlay(c,s)
}
