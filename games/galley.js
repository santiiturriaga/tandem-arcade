import { TAU, clamp, rand, circle, rect, line, label, glow } from '../lib/kit.js'

export const meta = {
  id:'galley', title:'Rush Hour', genre:'Party', color:'#ff9a52',
  goal:'Serve 10 sushi orders before the 75-second lunch rush ends.',
  controls:'Move to a bin and hold Space to prep. Hold Space at a matching plate to add your ingredient. Shift dashes.',
  tip:'Gold tickets speed up prep. On regular tickets, follow your partner within 2s to finish for +40 and fresh dashes. The AI brings rice.',
  target:1750
}
const bins=[166,482,798,1114], tables=[252,640,1028], colors=['#5ff5ff','#ff819b']
const ink='#432339', cream='#fff6dd', names=['RICE','SALMON','CUCUMBER','EGG']
const {sin,cos,max,min,abs,hypot}=Math
function order(s,i,first=false) {
  const topping=first ? 1+(i+s.start)%3 : 1+Math.floor(rand(s)*3)
  const needs=[0,topping]
  if(s.served>=4 && (s.served>=7 || rand(s)<.55)) needs.push(1+(topping+Math.floor(rand(s)*2))%3)
  const life=(first?32+i*4:25)+4*(needs.length-2)
  return {needs,mask:0,life,max:life,guest:first?i:Math.floor(rand(s)*5),pop:0,wait:0,pay:0,gold:0,tipped:false}
}
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,served:0,clock:75,streak:0,chain:0,orders:[],rush:0,tips:0,nextGold:3,
    cats:[0,1].map(i=>({x:i?500:780,y:401,dx:0,dy:0,dir:i?1:-1,dash:0,cd:0,hand:-1,work:0,focus:-1,step:0,hop:0,whoops:0}))}
  s.start=Math.floor(rand(s)*3)
  s.orders=tables.map((_,i)=>order(s,i,true))
  s.orders[s.start].gold=12
  return s
}
function station(p) {
  if(p.y>465) return bins.findIndex(x=>abs(x-p.x)<135)
  if(p.y<347){
    const i=tables.findIndex(x=>abs(x-p.x)<158)
    if(i>=0)return i+4
  }
  return -1
}
function wants(o,food) {
  const k=o.needs.indexOf(food)
  return !o.wait && k>=0 && !(o.mask & (1<<k))
}
function sousChef(s) {
  const p=s.cats[1]
  let x=166,y=502,priority=1e6
  if(p.hand===0){
    x=326;y=392
    for(let i=0;i<3;i++){
      const o=s.orders[i]
      if(!wants(o,0))continue
      const d=o.life+(o.mask?0:32)+abs(tables[i]-p.x)/150-(o.gold?14:0)
      if(d<priority){priority=d;x=tables[i];y=308}
    }
  }
  const d=hypot(x-p.x,y-p.y)
  return {x:d>7?(x-p.x)/d:0,y:d>7?(y-p.y)/d:0,a:d<72,bp:d>440}
}
function act(s,p,id,dt,held,fx) {
  if(p.focus!==id || !held){p.work=0;p.focus=id}
  if(!held || id<0)return
  if(id<4) {
    if(p.hand===id)return
    p.work+=dt/(s.rush ? .155 : .31)
    if(p.work<1)return
    p.hand=id;p.work=0;p.hop=.28
    fx('pop',1+id*.10,.75)
    return
  }
  const o=s.orders[id-4]
  if(o.wait || p.hand<0)return
  if(!wants(o,p.hand)){
    p.work=0;p.whoops=.18
    return
  }
  const chef=s.cats.indexOf(p)
  const quick=o.next===chef && o.until>=s.t
  o.mask |= 1<<o.needs.indexOf(p.hand)
  p.hand=-1;p.hop=.25;o.pop=.25
  if(o.mask!==(1<<o.needs.length)-1){
    o.next=1-chef;o.until=s.t+2
    fx('tick',1.72,.85);return
  }
  s.served++
  s.streak=s.chain>0?min(5,s.streak+1):1;s.chain=6
  o.pay=110+20*(s.streak-1)+(o.needs.length===3?50:0)
  if(o.gold){
    o.tipped=true;o.pay+=60;s.rush=5;s.tips++
    fx('tune',1.4,.84)
  }else if(quick){
    o.paired=true;o.pay+=40
    for(const cat of s.cats)cat.cd=0
    fx('tune',1.78,.65)
  }
  s.score+=o.pay
  o.wait=1.25
  fx('gem',.93+s.streak*.12)
}
function move(s,p,u,dt,fx) {
  for(const k of ['cd','dash','hop','whoops'])p[k]=max(0,p[k]-dt)
  const m=hypot(u.x,u.y), x=u.x/max(1,m),y=u.y/max(1,m)
  if(!p.dash){
    if(abs(x)>.12)p.dir=Math.sign(x)
    if(u.bp && !p.cd && m>.1){
      p.dx=x;p.dy=y;p.dash=.16;p.cd=1.6;fx('dash',1.4,.38)
    }
  }
  const vx=p.dash?p.dx*770:x*318,vy=p.dash?p.dy*770:y*318
  p.x=clamp(p.x+vx*dt,97,1183);p.y=clamp(p.y+vy*dt,306,530)
  p.step+=hypot(vx,vy)*dt*.043
  act(s,p,station(p),dt,u.a||u.ap,fx)
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.clock=max(0,75-s.t)
  s.rush=max(0,s.rush-dt)
  s.chain=max(0,s.chain-dt)
  if(!s.chain)s.streak=0
  for(let i=0;i<3;i++) {
    const o=s.orders[i]
    o.pop=max(0,o.pop-dt)
    o.gold=max(0,o.gold-dt)
    if(o.wait){
      o.wait-=dt
      if(o.wait<=0)s.orders[i]=order(s,i)
    } else if((o.life-=dt)<=0){
      o.wait=.94;s.chain=0;s.streak=0;fx('hit',.89,.52)
    }
  }
  // Pick a fresh ticket after each third delivery. Expiring only costs the tip.
  if(s.served>=s.nextGold && !s.orders.some(o=>o.gold&&!o.wait)){
    const fresh=s.orders.find(o=>!o.wait&&!o.mask&&o.life>=12)
    if(fresh){
      fresh.gold=12;s.nextGold+=3
      fx('ping',1.14,.54)
    }
  }
  move(s,s.cats[0],inputs[0],dt,fx)
  if(s.served<10)move(s,s.cats[1],s.solo?sousChef(s):inputs[1],dt,fx)
  if(s.served===10){
    s.score+=Math.ceil(s.clock)*5
    s.end={win:true,title:'Lunch rush cleared!',detail:'10 guests served, '+s.tips+' gold tip'+(s.tips===1?'':'s')+' and '+Math.ceil(s.clock)+' seconds left.'}
  }else if(!s.clock)s.end={win:false,title:'Closing time',detail:'You served '+s.served+' of 10 guests before closing.'}
}
export function kitchenHints(c,s) {
  const gold='#ffdf66',brown='#512132'
  for(const [i,o] of s.orders.entries()){
    const x=tables[i]+35
    if(o.tipped||(!o.wait&&o.gold)){
      const y=74
      rect(c,x-70,y-14,140,28,brown,14)
      rect(c,x-67,y-11,134,22,gold,11)
      label(c,o.tipped?'TIP  +60':'TIP +60   '+Math.ceil(o.gold)+'s',x,y,15,brown)
      for(const side of [-1,1]){
        const u=x+side*56,r=5+sin(8*s.t)*1.5
        line(c,u-r,y,u+r,y,brown,2);line(c,u,y-r,u,y+r,brown,2)
      }
    }
    if(o.paired||(!o.wait&&!o.gold&&o.until>s.t)){
      const col=o.paired?'#a4ffcb':colors[o.next]
      const who=s.solo&&o.next?'AI':'P'+(1+o.next)
      rect(c,x-74,59,148,28,brown,14)
      label(c,o.paired?'DUO  +40  •  DASH!':who+'  FINISH  +40',x,71,14,col)
      if(!o.paired)rect(c,x-58,81,58*(o.until-s.t),3,col,2)
      else for(let j=0;j<8;j++){
        const u=x+cos(j*TAU/8)*(93+(1.25-o.wait)*35),y=120+sin(j*TAU/8)*51
        circle(c,u,y,4*o.wait,colors[j%2])
      }
    }
    if(o.wait)continue
    // Match carried ingredients to all accepting plates, even across the room.
    for(const [j,p] of s.cats.entries())if(wants(o,p.hand)){
      const u=tables[i]+(j?1:-1)*102,y=205+sin(s.t*6)*3
      circle(c,u,y,11,ink,colors[j],3)
      line(c,u-4,y+2,u,y-3,colors[j],3);line(c,u,y-3,u+4,y+2,colors[j],3)
    }
  }
  if(s.rush){
    rect(c,508,12,264,36,ink,18)
    label(c,'DOUBLE PREP SPEED   '+Math.ceil(s.rush)+'s',640,28,16,gold)
    rect(c,539,40,202*s.rush/5,3,gold,2)
  }
  for(let i=0;i<4;i++){
    const demand=s.orders.filter(o=>wants(o,i))
    if(!demand.length)continue
    const x=bins[i]+107,y=572
    circle(c,x,y,16,ink,demand.some(o=>o.gold)?gold:cream,2)
    label(c,'×'+demand.length,x,y,15,demand.some(o=>o.gold)?gold:cream)
  }
}
function at(c,x,y,k=1,r=0) { c.save();c.translate(x,y);c.scale(k,k);c.rotate(r) }
function oval(c,x,y,w,h,f,edge,l=2) {
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
}
const paths=new Map()
function shape(c,d,f,edge,l=2) {
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke(p)}
}
function grad(c,y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
function food(c,x,y,n,k=1,r=0){
  at(c,x,y,k,r)
  if(n===0){
    oval(c,0,4,24,12,'#578f9a',ink)
    shape(c,'M-24 3 Q-20 -15 -12 -12 Q-6 -22 1 -16 Q9 -21 14 -12 Q23 -12 24 3 Q14 15 -24 3',cream,ink)
    shape(c,'M-23 1 Q0 10 23 1 Q19 19 0 20 Q-20 19 -23 1','#22a7a0',ink)
    shape(c,'M-20 5 Q-2 14 20 5',null,'#acffdb')
    for(let i=0;i<7;i++) line(c,sin(i*5)*13,-5+cos(i*4)*6,sin(i*5)*13+2,-4+cos(i*4)*6,'#edc5a0',2)
  }else if(n===1){
    shape(c,'M-26 5 L-12 -12 Q-7 -19 0 -15 L25 -5 L23 6 L13 17 Q7 21 0 15 L-26 10 Z','#cd4041',ink)
    shape(c,'M-26 5 L-16 -11 Q-10 -19 -2 -15 L25 -6 L12 11 Z','#ff7754','#ffad83')
    shape(c,'M-14 6 Q-11 2 -9 -12 M-3 9 Q2 4 0 -12 M8 10 Q12 7 12 -8',null,'#ffe6bd',3)
  }else if(n===2){
    shape(c,'M-20 -4 Q-26 -15 -6 -17 L19 -8 Q34 7 15 19 L-15 10Z','#23855a',ink)
    line(c,-9,-12,13,-5,'#aada4c',4)
    line(c,-13,3,10,10,'#7cc746',3)
    oval(c,15,5,11,14,'#86ce47',ink)
    oval(c,15,5,8,10,'#e8f69f')
    for(let i=0;i<3;i++)circle(c,15+cos(2*i)*3,5+sin(2*i)*4,1.5,'#70a847')
  }else{
    shape(c,'M-23 -8 L-9 -16 L23 -8 L23 8 L9 17 L-23 10Z','#f6a029',ink)
    shape(c,'M-23 -8 L-9 -16 L23 -8 L9 0Z','#ffed79',ink)
    shape(c,'M-21 -5 L7 2 L7 14 L-21 8Z','#ffd442')
    line(c,-19,2,4,8,'#ee9521',2)
  }
  c.restore()
}
function sushi(c,x,y,k,n=1){
  at(c,x,y,k)
  oval(c,0,9,45,14,'#1c5e73',ink)
  oval(c,0,6,46,13,'#a4e0d1',ink)
  oval(c,0,5,39,9,'#e1f9d9')
  if(n===2){
    for(const u of [-13,13]){
      rect(c,u-12,-12,24,21,'#214656',5)
      oval(c,u,-11,12,8,cream,ink)
      oval(c,u,-11,6,4,'#6db33d')
      circle(c,u+4,-13,2,'#ff885f')
    }
  }else{
    rect(c,-22,-12,44,21,'#fff9dc',10)
    food(c,0,-14,n,.94,-.22)
    if(n===3) rect(c,-4,-27,9,34,'#21354b',2)
  }
  c.restore()
}
function face(c,x,y,k,type,t,chef=-1,mood=0){
  at(c,x,y,k)
  const fur=['#ffa148','#f9e9d3','#9e665b','#f4aeac','#585578'][type]
  const ear=type===1||type===3
  for(const side of [-1,1]) {
    at(c,side*22,-18,1,side*.24)
    if(type===2){
      circle(c,0,-2,12,fur,ink,3);circle(c,0,-2,6,'#f19591')
    }else if(ear){
      oval(c,0,-7,9,22,fur,ink,3);oval(c,0,-7,4,15,'#ff9ca3')
    }else{
      shape(c,'M-14 5 Q-7 -13 4 -22 Q9 -26 10 -17 L12 9Z',fur,ink,3)
      shape(c,'M-6 1 L6 -15 L7 3 Z','#ff8988')
    }
    c.restore()
  }
  oval(c,0,0,34,27,fur,ink,3)
  oval(c,0,11,24,13,cream)
  if(type===0||type===4){
    for(let j=-1;j<=1;j++)line(c,j*9,-23,j*7,-15,type===4?'#373754':'#d56530',4)
  }
  if(chef>=0){
    shape(c,'M-28 -21 Q-39 -39 -22 -39 Q-18 -52 -7 -47 Q1 -57 11 -47 Q20 -48 23 -39 Q37 -36 27 -19Z',cream,ink,3)
    rect(c,-28,-25,56,10,colors[chef],4)
    shape(c,'M-12 -27 L-14 -36 M8 -27 L10 -35',null,'#ebcbab',2)
    circle(c,25,-20,6,colors[chef],ink,2)
  }
  for(const i of [-1,1]) {
    const ex=i*14
    if(mood>0 || sin(t*2.64+type)> .995){
      at(c,ex,1)
      shape(c,'M-5 2 Q0 -6 5 2',null,ink,3);c.restore()
    } else {
      oval(c,ex,-1,3.8,5.4,ink)
      circle(c,ex+1,-3,1.3,'#fff')
    }
    oval(c,i*23,7,6,3.5,'#ff838590')
    if(type===0||type===4) {
      line(c,29*i,6,39*i,4,ink,1.6);line(c,29*i,9,39*i,12,ink,1.6)
    }
  }
  oval(c,0,5,3.3,2.2,ink)
  if(mood<0)shape(c,'M-6 13 Q0 6 6 13',null,ink,2)
  else shape(c,'M-7 9 Q-4 15 0 8 Q4 15 7 9 M0 5 V8',null,ink,2)
  c.restore()
}
function chef(c,x,y,k,i,p,t,cover=false){
  const col=colors[i],fur=i?'#585578':'#ffa148'
  at(c,x,y,k)
  const d=p.dir, b=sin(p.step)*4, lift=abs(b)+sin(t*4+i)*1.3+sin(p.hop*11)*6
  if(!cover){
    oval(c,0,36,47,13,'#79304466')
    oval(c,0,36,44,10,null,col,4)
    if(p.dash)for(let j=-1;j<=1;j++)line(c,-p.dx*40,j*15-p.dy*40,-p.dx*80,j*15-p.dy*80,col,3)
  }
  at(c,-d*16,21,1,sin(6*t+i)*.29)
  c.scale(-d,1)
  shape(c,'M0 7 Q38 3 25 -22',null,ink,14)
  shape(c,'M0 7 Q38 3 25 -22',null,fur,9);c.restore()
  for(const sign of [-1,1])oval(c,sign*12,32+sign*b,9,7,cream,ink,3)
  c.translate(0,-lift)
  rect(c,-24,-11,48,46,ink,17);rect(c,-21,-10,42,42,col,14)
  rect(c,-13,8,26,22,cream,5)
  face(c,0,-17,1,i?4:0,t,i,cover&&i?1:0)
  for(const sign of [-1,1])oval(c,sign*23,15,8,8,cream,ink,2.5)
  if(p.hand>=0){
    at(c,d*46,7)
    oval(c,0,5,29,10,cream,ink,2.5)
    food(c,0,-6,p.hand,.9)
    c.restore()
  }
  if(!cover){
    rect(c,-21,-90,42,19,ink,9)
    label(c,p.name,0,-80,14,col)
    if(p.cd>0)rect(c,-15,-74,30*(1-p.cd/1.6),3,col,1.5)
    if(p.work>0){
      rect(c,-24,44,48,9,ink,4)
      rect(c,-21,46,42*p.work,5,col,2)
    }
  }
  c.restore()
}
function lantern(c,x,y,k) {
  at(c,x,y,k)
  line(c,0,-151,0,-48,ink,5)
  glow(c,0,0,102,'#ffb24a93')
  rect(c,-23,-56,46,112,ink,7)
  rect(c,-36,-48,72,96,'#c73c3f',26)
  rect(c,-28,-48,56,96,'#ff6047',24)
  rect(c,-17,-46,31,90,'#ff9c59',14)
  for(let j=-4;j<=4;j++)line(c,-34+abs(j),j*10,34-abs(j),j*10,'#901c384a',2)
  circle(c,0,0,21,'#ffe398')
  shape(c,'M-13 0 Q-4 -15 8 -2 L14 -8 V8 L8 2 Q-4 15 -13 0',ink)
  circle(c,-6,-1,1.8,cream)
  line(c,0,56,0,76,'#fda72c',4)
  circle(c,0,62,4,'#fdd676')
  c.restore()
}
function backdrop(c,cover){
  rect(c,0,0,1280,720,'#653442')
  at(c,0,0,1)
  if(cover)c.scale(1,2.1)
  rect(c,0,0,1280,219,grad(c,0,192,'#a181bd','#fb9b7f','#ffd57a'))
  circle(c,679,119,63,'#fff4ba')
  shape(c,'M0 139 L175 85 L278 134 L365 96 L501 150 L659 70 L813 154 L1056 103 L1280 130 V225 H0 Z','#ad7396')
  shape(c,'M543 143 L679 52 L824 145 L770 130 L715 109 L695 123 L651 100 L623 118Z','#f5c1b8')
  shape(c,'M0 157 L143 99 L280 173 L529 144 L614 184 L924 105 L1002 162 L1280 94 V240 H0Z','#604465')
  for(let j=0;j<17;j++) {
    const x=j*79,y=153+sin(j*31)*16
    rect(c,x,y,74,65,'#473651')
    for(let i=0;i<6;i++)rect(c,x+7+i*10,y+12,5,13,i%3?'#ffa565':'#d87162')
  }
  for(let j=0;j<5;j++)rect(c,j*316,0,19,212,'#643240')
  for(let j=0;j<10;j++){
    const h=44+sin(j*1.6)*8
    rect(c,j*128,-18,126,h+18,j%2?'#b33647':'#ca454c',12)
    rect(c,j*128,h-9,126,4,'#f3996c')
    circle(c,j*128+64,15,12,'#ffd889')
    circle(c,j*128+64,15,7,'#ca454c')
  }
  c.restore()
  if(cover){
    lantern(c,138,166,1.8);lantern(c,1140,166,1.8)
    wood(c,0,513,1280,210)
    return
  }
  lantern(c,54,105,1);lantern(c,1226,105,1)
  rect(c,0,212,1280,456,'#a8593c')
  for(let j=0;j<7;j++)for(let i=-1;i<8;i++){
    const x=i*181+j%2*90,y=227+j*59
    rect(c,x,y,179,57,(i+j)%3?'#e5a869':'#efb475',4)
    rect(c,x+5,y+4,170,3,'#fff2b952',1.5)
    for(let u=0;u<3;u++)line(c,x+24+u*26,y+14+u*13,x+67+u*25,y+14+u*13,'#bd6a3a2f',2)
  }
  rect(c,0,238,1280,44,grad(c,238,44,'#88344551','#88344500'))
  for(const sign of [-1,1]) {
    at(c,sign<0?1275:5,370)
    c.scale(sign,1)
    rect(c,-6,-137,48,335,'#7a3740',4)
    for(let j=0;j<5;j++){
      at(c,18,70-j*51,1,sin(j*13)*1.2)
      shape(c,'M0 0 Q-9 -19 17 -51 Q22 -22 0 0',j%2?'#41754f':'#63984b')
      c.restore()
    }
    c.restore()
  }
  wood(c,0,541,1280,179)
}
function wood(c,x,y,w,h){
  rect(c,x,y,w,h,'#803842',7)
  rect(c,x,y,w,h-14,'#b96140',8)
  rect(c,x,y,w,h-23,'#ef9953',7)
  rect(c,x+3,y+2,w-6,6,'#ffc67b',3)
  for(let i=0;i<30;i++){
    const u=x+(i*159)%w,v=y+12+(i*29)%(h-42)
    line(c,u,v,u+60,v,'#b2563d45',2)
  }
}
function customer(c,s,i) {
  const o=s.orders[i],x=tables[i]
  face(c,x-112,153+sin(s.t*3+i)*2,1.25,o.guest,s.t,-1,o.wait?o.pay?1:-1:0)
  const w=o.needs.length*61+24
  at(c,x+24,124,1+o.pop*.18)
  rect(c,-w/2-3,-43,w+6,86,ink,18)
  rect(c,-w/2,-40,w,80,cream,16)
  if(o.wait){
    label(c,o.pay?'+'+o.pay:'LEFT',0,0,27,o.pay?'#147862':'#bd303a')
    if(o.pay)for(let j=0;j<7;j++){
      const a=j*TAU/7
      circle(c,cos(a)*(w*.42+20*(1.25-o.wait)),sin(a)*(48+20*(1.25-o.wait)),o.wait*3.7,'#ffe462')
    }
  }else{
    o.needs.forEach((n,k)=>{
      const u=(k-(o.needs.length-1)/2)*61
      const done=o.mask&(1<<k)
      rect(c,u-28,-34,56,54,done?'#b3dfb3':'#f6dfbc',10)
      food(c,u,-8,n,.94)
      if(done){
        circle(c,u+16,8,11,'#158163',cream,2)
        line(c,u+11,8,u+15,12,cream,3);line(c,u+15,12,u+22,3,cream,3)
      }
    })
    rect(c,-w/2+13,26,w-26,7,'#e8c294',3)
    rect(c,-w/2+13,26,(w-26)*o.life/o.max,7,o.life<7?'#e74335':'#39af8e',3)
  }
  c.restore()
}
function plate(c,s,i) {
  const o=s.orders[i],x=tables[i]
  const cooks=s.cats.filter(p=>p.focus===i+4)
  const allowed=cooks.some(p=>wants(o,p.hand))
  if(cooks.length&&!o.wait)oval(c,x,210,99,32,allowed?'#fff8c488':'#a74c3c69',allowed?cream:'#ff8585',4)
  if(o.pay) sushi(c,x,211,.99,o.needs[1])
  else {
    oval(c,x,215,76,22,'#733c48')
    oval(c,x,211,77,22,'#81c1bc',ink,2)
    oval(c,x,208,73,20,cream)
    oval(c,x,208,63,15,null,'#418d9b')
    if(!o.mask)label(c,'SERVE',x,208,15,'#955143')
    for(let j=0;j<o.needs.length;j++)if(o.mask&(1<<j)){
      food(c,x+(j-(o.needs.length-1)/2)*38,206,o.needs[j],.67)
    }
  }
  if(!allowed&&!o.wait&&cooks.some(p=>p.whoops>0)){
    rect(c,x+79,191,66,27,'#9b2638',13)
    label(c,'SKIP',x+112,205,14,cream)
  }
}
function counter(c,s) {
  bins.forEach((x,i)=>{
    const cat=s.cats.findIndex(p=>p.focus===i)
    if(cat>=0)rect(c,x-140,546,280,155,colors[cat],23)
    rect(c,x-134,552,268,138,ink,19)
    rect(c,x-130,557,260,129,'#91514b',16)
    rect(c,x-121,563,242,80,'#5f3542',12)
    for(let k=0;k<3;k++)food(c,x+72*(k-1),603+abs(k-1)*4,i,1.32,.15*(k-1))
    rect(c,x-90,646,180,34,cream,10)
    label(c,names[i],x,663,19,ink)
    for(let j of [-1,1])circle(c,x+j*74,662,3,'#d29461')
  })
}
let room
function scene(c){
  if(!room && typeof OffscreenCanvas!=='undefined'){
    room=new OffscreenCanvas(1280,720)
    const bg=room.getContext('2d');bg.lineJoin='round';bg.lineCap='round'
    backdrop(bg,false)
  }
  if(room)c.drawImage(room,0,0)
  else backdrop(c,false)
}
export function draw(c,s,view) {
  c.save();c.lineCap='round';c.lineJoin='round'
  const t=view.cover?1.3:s.t
  if(view.cover){
    backdrop(c,true)
    chef(c,407,449,3.92,0,{dir:1,step:.5,hand:1,hop:0},t,true)
    chef(c,898,455,3.93,1,{dir:-1,step:.92,hand:0,hop:0},t,true)
    wood(c,0,556,1280,184)
    for(let i=0;i<3;i++)sushi(c,324+i*322,626+cos(i*3)*13,3,[2,1,3][i])
    c.restore();return
  }
  scene(c)
  for(let i=0;i<3;i++)customer(c,s,i)
  wood(c,0,175,1280,85)
  for(let i=0;i<3;i++)plate(c,s,i)
  counter(c,s)
  kitchenHints(c,s)
  const [a,b]=s.cats
  const close=max(0,88-hypot(a.x-b.x,a.y-b.y))*.44
  for(const i of a.y>b.y?[1,0]:[0,1]){
    const p=s.cats[i]
    const x=p.x+(i?1:-1)*(a.x>b.x?-1:1)*close
    chef(c,x,p.y,1,i,{...p,name:i?s.solo?'AI':'P2':'P1'},t)
  }
  rect(c,21,13,296,47,ink,19)
  label(c,s.served+' / 10 SERVED',42,37,19,cream,'left')
  line(c,215,24,215,49,'#955464',2)
  label(c,Math.ceil(s.clock)+'s',265,37,21,s.clock<12?'#ff8483':'#ffe47b')
  if(s.chain>0){
    rect(c,825,13,254,48,ink,19)
    label(c,'STREAK   ×'+s.streak,952,32,18,'#ffe47b')
    rect(c,849,46,205*s.chain/6,5,'#fd9754',2)
  }
  c.restore()
}
