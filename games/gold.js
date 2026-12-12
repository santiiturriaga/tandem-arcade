import {TAU,rand,rng,clamp,line,circle,rect,label,glow,sky} from '../lib/kit.js'

export const meta={
  id:'gold',title:'Gold Rush',genre:'Action',color:'#ffbb46',
  goal:'Fill five treasure orders before sundown. Each order needs both pictured items.',
  controls:'Move with A and D. Space casts your lasso. Hold Shift to aim slowly or tap it to release a rock.',
  tip:'Deliver the second item within four seconds for $80 extra. Split orders for more cash. The big chest needs both lassos!',
  target:2700
}
const {cos,sin,max,min,hypot,abs,floor}=Math
const Y=213,ink='#472633',cream='#fff3ca',colors=['#5ff5ff','#ff819b']
const price=[85,110,125,95,0,500],size=[32,27,26,27,37,51]
function scramble(s,list) {
  for(let i=list.length-1;i>0;i--){
    const j=floor(rand(s)*(i+1)),v=list[i]
    list[i]=list[j];list[j]=v
  }
  return list
}
function orders(s) {
  const bag=scramble(s,[0,1,2,3])
  return [0,1].map(i=>({want:bag.slice(i*2,i*2+2),done:[-1,-1],flash:0,rush:0}))
}
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,left:50,n:0,links:0,bonus:0,haul:0,waiting:0,items:[],bursts:[],
    riders:[0,1].map(i=>({x:i?948:332,angle:0,dir:i?-1:1,len:0,mode:0,aim:-1,delay:.25,item:-1}))}
  s.orders=orders(s)
  for(let i=0;i<2;i++){
    const bag=scramble(s,[0,0,1,1,2,2,3,3,4])
    for(let j=0;j<9;j++) {
      const x=j<3?105+j*114+rand(s)*22-11:105+j%3*161+rand(s)*38-19
      s.items.push({x:i?1280-x:x,y:329+floor(j/3)*146+rand(s)*40-20,n:bag[j],gone:0})
    }
  }
  s.items.push({x:640,y:510+rand(s)*46,n:5,gone:0})
  return s
}
export function mark(s,p) {
  const dx=sin(p.angle),dy=cos(p.angle)
  let len=min((688-Y)/dy,dx>0?(1242-p.x)/dx:dx<0?(40-p.x)/dx:1200),aim=-1
  for(const [i,b] of s.items.entries()){
    if(b.gone || b.n===5 && s.haul)continue
    const x=b.x-p.x,y=b.y-Y,along=dx*x+dy*y
    const off=abs(x*dy-y*dx),r=size[b.n]+9
    if(along<=0||off>r)continue
    const hit=along-Math.sqrt(r*r-off*off)
    if(hit<len){len=hit;aim=i}
  }
  return {len,aim}
}
function wanted(s,n){
  return s.orders.find(o=>!o.flash&&o.want.includes(n)&&o.done[o.want.indexOf(n)]<0)
}
function buddy(s,p) {
  if(!s.started||s.t-s.started>6.4)return {x:0}
  const m=mark(s,p)
  const item=s.items[m.aim],q=s.riders[0]
  if(s.waiting&&q.mode===3)return {x:p.x>794?-1:0,ap:item?.n===5}
  const good=item&&wanted(s,item.n)
  const taken=q.item>=0&&s.items[q.item].n===item?.n
  return {x:p.x<944?1:0,ap:!!(good&&!taken&&p.delay<=0)}
}
function paid(s,p,i,fx) {
  const b=s.items[p.item]
  let value=price[b.n]
  const o=wanted(s,b.n)
  if(o){
    o.done[o.want.indexOf(b.n)]=i
    if(o.done[0]>=0&&o.done[1]>=0){
      const combo=o.done[0]!==o.done[1]
      value+=combo?240:160
      if(o.rush>0)value+=80
      if(combo)s.links++
      s.n++
      o.flash=1.1
      fx('bell',1.5,.76)
    }else o.rush=4
  }
  s.score+=value
  if(value>0){
    s.bursts.push({x:p.x,y:Y+46,t:s.t,value})
    fx('gem',.9+b.n*.13,.57)
  }
}
function reset(p,delay) {
  p.mode=0;p.len=0;p.item=-1;p.delay=delay
}
function ride(s,p,i,u,dt,fx) {
  p.delay=max(0,p.delay-dt)
  if(!p.mode){
    p.x=clamp(p.x+u.x*248*dt,i?742:151,i?1129:538)
    p.angle+=dt*p.dir*(u.b?.39:1.57)
    if(abs(p.angle)>=1.12){
      p.angle=p.dir*1.12
      p.dir*=-1
    }
    if(u.ap && !p.delay) {
      if(!i)s.started=s.t
      const m=mark(s,p)
      p.limit=m.len;p.aim=m.aim
      p.mode=1
      fx('dash',1.11+i*.24,.38)
    }
    return
  }
  if(p.mode===1) {
    p.len+=dt*1040
    if(p.len>=p.limit){
      p.len=p.limit
      p.item=p.aim
      p.mode=2
      const b=s.items[p.item]
      if(!b)return
      if(b.gone||s.haul&&b.n===5){p.item=-1;return}
      if(b.n===5) {
        p.mode=3
        if(s.waiting){
          s.haul=1.22;s.waiting=0
          fx('bell',.77,.8)
        }else{
          s.waiting=5.8
          fx('hum',1.25,.67)
        }
      }else{
        b.gone=b.n===4?7:4.4
        fx(b.n===4?'hit':'pop',1,.52)
      }
    }
    return
  }
  if(p.mode===2){
    const b=s.items[p.item]
    if(b?.n===4&&(u.bp||u.b)) {p.item=-1;fx('splash',1.25,.38)}
    const v=p.item<0?970:b.n===4?124:b.n===0?330:452
    p.len-=v*dt
    if(p.len<=0){
      if(p.item>=0)paid(s,p,i,fx)
      reset(p,i&&s.solo?.64:.14)
    }
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.left=max(0,50-s.t)
  s.bursts=s.bursts.filter(b=>s.t-b.t<1)
  for(const o of s.orders){
    o.flash=max(0,o.flash-dt)
    if(!o.flash)o.rush=o.done.every(v=>v>=0)?0:max(0,o.rush-dt)
  }
  if(s.orders.every(o=>!o.flash&&o.done.every(v=>v>=0)))s.orders=orders(s)
  for(const b of s.items)b.gone=max(0,b.gone-dt)
  if(s.haul){
    s.haul=max(0,s.haul-dt)
    if(!s.haul){
      s.score+=500;s.bonus++
      s.items[18].gone=14
      s.bursts.push({x:640,y:Y+70,t:s.t,value:500})
      s.riders.forEach(p=>reset(p,.2))
      fx('bell',1.8,.94)
    }
  }else if(s.waiting){
    s.waiting=max(0,s.waiting-dt)
    if(!s.waiting)for(const p of s.riders)if(p.mode===3){p.mode=2;p.item=-1}
  }
  for(let i=0;i<2;i++){
    const p=s.riders[i]
    ride(s,p,i,i&&s.solo?buddy(s,p):inputs[i],dt,fx)
    if(s.n>=5)break
  }
  if(s.n>=5) {
    const bonus=floor(s.left*7)
    s.score+=bonus
    s.end={win:true,title:'Payday!',detail:'Five orders, '+s.links+' partner bonuses and '+s.bonus+' shared chests.'}
  }else if(!s.left)s.end={win:false,title:'Sundown',detail:'You filled '+s.n+' of five treasure orders.'}
}

const paths=new Map()
function shape(c,d,f,b,w=2){
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function at(c,x,y,k=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
function oval(c,x,y,w,h,f,a=0,b,l=2){
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
}
function grad(c,y,h,...cols){
  const g=c.createLinearGradient(0,y,0,h)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
  return g
}
function flash(c,x,y,r){
  at(c,x,y,r)
  shape(c,'M0 -1 Q.08 -.14 .8 0 Q.11 .07 0 1 Q-.06 .13 -.8 0 Q-.13 -.1 0 -1','#fffac3')
  c.restore()
}
function chest(c,t){
  rect(c,-56,-34,112,74,ink,11)
  rect(c,-52,-30,104,65,'#ad5332',9)
  rect(c,-49,-27,98,26,'#ed8842',8)
  rect(c,-48,8,96,24,'#69302b',4)
  rect(c,-57,-3,114,11,'#ffb724',4)
  rect(c,-57,-3,114,4,'#fff29a',3)
  for(const x of [-43,33]){
    rect(c,x,-33,10,68,'#f3aa24',3)
    rect(c,x,-33,5,68,'#ffe57e',2)
    for(let y=-23;y<34;y+=24)circle(c,x+5,y,2,ink)
  }
  rect(c,-15,-11,30,30,ink,7)
  rect(c,-12,-9,24,25,'#ffde53',5)
  circle(c,0,1,5,ink)
  line(c,0,1,0,9,ink,4)
  flash(c,36,-31,7+4*sin(t*4))
}
function treasure(c,x,y,n,k,t,spin=0) {
  at(c,x,y,k,spin)
  if(n===0){
    shape(c,'M-34 9 L-30 -13 L-13 -17 L-8 -28 L12 -33 L30 -19 L35 5 L20 25 L-9 30 L-27 24Z','#d07b15',ink,3.5)
    shape(c,'M-31 7 L-29 -12 L-10 -16 L-6 -26 L12 -30 L27 -18 L12 4 L-2 12Z','#ffdd36')
    shape(c,'M-19 5 L-9 -14 L11 -16 L19 1 L9 19 L-10 20Z','#ffba13')
    shape(c,'M14 8 L29 -15 L32 4 L19 21 L-9 27 L5 18Z','#ffe651')
    shape(c,'M-30 -3 L-26 -11 L-13 -14 L-18 -6Z M-4 -25 L12 -29 L18 -22 L2 -19Z','#fffbc1')
  }else if(n===1||n===2) {
    const g=n===1?['#197c76','#15ce9a','#93ffcc','#45f1b6']:['#ad2048','#ef3d62','#ffbed1','#ff7085']
    shape(c,'M-30 -6 L-16 -24 H14 L30 -6 L0 28Z',g[0],ink,3)
    shape(c,'M-28 -6 L-15 -22 H13 L27 -6 L10 -4 L-3 14 L-15 -4Z',g[1])
    shape(c,'M-12 -5 H11 L0 24Z',g[3])
    shape(c,'M-27 -6 L-15 -22 L-7 -20 L-12 -6Z M-11 -9 L-5 -22 H6 L11 -9Z',g[2])
    shape(c,'M-27 -6 H26 L10 -3 H-11Z','#fffde5')
  }else if(n===3){
    shape(c,'M-19 -21 Q-37 24 0 24 Q37 24 19 -21',null,ink,18)
    shape(c,'M-19 -21 Q-37 24 0 24 Q37 24 19 -21',null,'#65b1ed',12)
    shape(c,'M-16 -22 Q-32 20 0 20 Q32 20 16 -22',null,'#cef4ff',4)
    for(const d of [-1,1]){
      rect(c,18*d-10,-29,20,11,ink,3)
      rect(c,18*d-8,-27,16,7,'#9bddfa',3)
      for(let j=0;j<3;j++)circle(c,d*(23-j*j*2),-9+12*j,2.3,ink)
    }
  }else if(n===4){
    shape(c,'M-37 7 L-28 -21 L-9 -33 L21 -28 L36 -10 L33 21 L9 33 L-23 31Z','#43324b',ink,3)
    shape(c,'M-34 4 L-26 -19 L-8 -31 L19 -26 L32 -9 L7 -14 L-18 8Z','#887486')
    shape(c,'M-13 6 L8 -10 L28 -5 L6 22 L-14 21Z','#5d5168')
    shape(c,'M-24 -16 L-9 -29 L10 -26 L-9 -21Z','#c1a8a1')
  }else chest(c,t)
  if(n<4)flash(c,-15,-17,5+3*sin(t*4+x))
  c.restore()
}
function cactus(c,x,y,k) {
  at(c,x,y,k)
  shape(c,'M0 0 V-81 M0 -31 Q-26 -30 -26 -46 V-59 M0 -52 Q24 -50 24 -66 V-80',null,'#482842',14)
  shape(c,'M-3 -8 V-80 M-28 -56 V-44 M21 -77 V-65',null,'#936044',3)
  c.restore()
}
function west(c,cover) {
  const roll=rng(1987),ground=cover?500:222
  rect(c,0,0,1280,ground,grad(c,0,ground,'#df675e','#ffb252','#ffe69d'))
  const sun=cover?243:147
  glow(c,640,sun,cover?405:145,'#fff57ca5')
  circle(c,640,sun,cover?191:74,'#fff4ac')
  for(let i=0;i<31;i++){
    const x=roll()*1280,y=roll()*ground
    rect(c,x,y,36+roll()*148,3+roll()*11,'#fff0b35b',5)
  }
  for(let j=0;j<2;j++)for(let i=0;i<8;i++) {
    at(c,i*210+roll()*78,ground,(cover?1.8:1)*(.42+roll()*.73))
    const a=j?'#a24943':'#ce6052'
    shape(c,'M-225 1 L-95 -48 L-66 -103 L-60 -115 L-56 -137 H-4 L1 -128 L6 -112 L12 -77 L36 -71 L43 -43 L128 -6 L185 1Z',a)
    shape(c,'M-57 -136 H-5 L1 -125 L-50 -126 L-55 -76 L-74 -63Z',j?'#ed8151':'#fa9259')
    shape(c,'M-10 -112 L6 -104 L6 -77 L35 -69 L43 -44 L4 -57Z','#7b304655')
    c.restore()
  }
  for(const x of [41,156,449,764,1128,1238])cactus(c,x,ground,cover?1.8:.89)
  if(cover){
    rect(c,0,ground,1280,220,'#74323d')
    for(const x of [0,862]){
      rect(c,x,437,418,39,ink,7)
      rect(c,x,442,418,24,'#bf713b',4)
      rect(c,x,443,418,5,'#ffc06c',3)
      for(let j=0;j<6;j++) {
        rect(c,x+56+j*61,473,21,121,ink,4)
        circle(c,x+66+j*61,455,5,ink)
      }
    }
    return
  }
  rect(c,0,ground,1280,720-ground,grad(c,ground,720,'#954031','#70303c','#381e37'))
  for(let j=0;j<6;j++){
    c.beginPath()
    for(let x=-70;x<=1360;x+=59)c.lineTo(x,237+94*j+19*sin(x/156+j)+roll()*20)
    c.strokeStyle=j%2?'#451a3247':'#ffb0691c';c.lineWidth=22+roll()*40;c.stroke()
  }
  for(let i=0;i<320;i++) {
    const x=roll()*1280,y=258+roll()*500
    oval(c,x,y,2+roll()*9,1+roll()*4,i%2?'#ffc47f31':'#1c102549',roll()-.5)
  }
  for(let i=0;i<18;i++) {
    const x=i*75
    at(c,x,227,.76+roll()*.55)
    shape(c,'M-54 -5 L-38 15 L-4 34 L18 16 L33 18 L58 -3Z','#4b2331')
    shape(c,'M-30 11 L-7 28 L10 12Z','#6e352e')
    c.restore()
  }
  for(const x of [502,778]){
    line(c,x,229,x,329,'#482133',4)
    glow(c,x,343,75,'#ffaa428c')
    rect(c,x-17,321,34,46,'#532937',8)
    rect(c,x-12,327,24,33,'#ffad4a',5)
    oval(c,x,346,6,11,'#fff493')
    rect(c,x-19,319,38,7,'#391f2d',3)
    rect(c,x-20,362,40,8,'#391f2d',3)
  }
  for(let j=0;j<2;j++){
    const x=j?1226:11
    rect(c,x,222,43,514,'#47202a',6)
    rect(c,x+4,223,34,510,'#945234',4)
    rect(c,x+6,223,6,510,'#c07645')
    for(let i=0;i<4;i++){
      rect(c,x-2,304+i*117,47,20,'#392636',3)
      circle(c,x+22,315+i*117,4,'#ac8b79')
    }
  }
  rect(c,0,205,1280,35,ink)
  rect(c,0,209,1280,21,'#ad5732')
  rect(c,0,209,1280,5,'#ffbd66')
  for(let i=0;i<28;i++){
    circle(c,i*52,220,3,'#6c3032')
    line(c,i*58,233,i*58+41,234,'#c97341',2)
  }
}
let layer
function landscape(c) {
  if(!layer){
    layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):document.createElement('canvas')
    layer.width=1280;layer.height=720
    west(layer.getContext('2d'),false)
  }
  c.drawImage(layer,0,0)
}
function prospector(c,x,y,i,k,t) {
  at(c,x,y,k)
  if(i)c.scale(-1,1)
  const skin=i?'#c8794f':'#ffbe7c',hair=i?'#54222a':'#a04b29',color=colors[i]
  oval(c,0,-44,33,30,hair,0,ink,3)
  if(i) {
    for(let j=0;j<4;j++)circle(c,-30-3*sin(j),-35+j*8,9-j*.8,hair,ink,2)
    rect(c,-35,-12,13,8,color,3)
  }
  rect(c,-24,-31,48,34,ink,11)
  rect(c,-21,-30,42,29,i?'#d1495c':'#3c87a6',9)
  circle(c,-23,-48,7,skin,ink,2)
  oval(c,3,-51,26,25,skin,0,ink,2)
  for(const d of [-1,1]){
    oval(c,5+d*11,-52,3.4,4.9,ink)
    circle(c,5+d*11,-54,1.2,'#fff7cd')
    oval(c,5+d*16,-44,4,2.5,'#ec7358')
  }
  shape(c,'M-3 -42 Q6 -34 15 -42',null,ink,2.5)
  if(!i)shape(c,'M4 -43 Q-4 -51 -14 -40 Q-18 -34 -23 -38 Q-16 -22 6 -36 Q23 -24 31 -38 Q27 -35 23 -41 Q17 -49 4 -43Z',hair,ink,2)
  else shape(c,'M-23 -42 Q-22 -59 4 -66 L24 -64 L17 -74 L-15 -73Z',hair)
  shape(c,'M-24 -31 Q-4 -22 24 -32 L11 -10 L-19 -22 L-35 -12 L-31 -25Z',color,ink,2)
  at(c,0,-69,1,-.08+.025*sin(t*3))
  shape(c,'M-29 -1 L-24 -25 Q-22 -33 -10 -30 Q-1 -23 8 -28 Q21 -34 24 -24 L30 -1Z','#b66732',ink,3)
  shape(c,'M-23 -23 L-4 -17 L20 -24 L19 -14 H-23Z','#d58c41')
  rect(c,-27,-12,54,10,color,3)
  shape(c,'M-47 -13 Q-23 1 40 -10 Q56 -15 39 -1 Q4 10 -39 0 Q-53 -5 -47 -13Z','#f1aa49',ink,3)
  shape(c,'M0 -21 L3 -15 L10 -15 L5 -10 L7 -3 L0 -6 L-7 -3 L-6 -10 L-10 -15 L-3 -15Z','#ffe879',ink,1)
  c.restore()
  for(const d of [-1,1]){
    circle(c,29*d,2,8,ink);circle(c,29*d,2,4,'#b28d71')
  }
  rect(c,-46,-23,92,23,ink,4)
  rect(c,-42,-20,84,15,'#996142',3)
  rect(c,-41,-17,82,6,color,2)
  circle(c,26,-24,8,skin,ink,2)
  circle(c,0,-12,12,ink)
  circle(c,0,-12,8,color)
  circle(c,0,-12,4,'#704030')
  c.restore()
}
function rope(c,x,y,x2,y2,color,w=4) {
  line(c,x,y,x2,y2,ink,w+3)
  line(c,x,y,x2,y2,'#ffc46c',w)
  c.save();c.setLineDash([4,9]);line(c,x,y,x2,y2,cream,w*.47);c.restore()
  oval(c,x2,y2,17,21,null,atan(x2-x,y2-y),ink,6)
  oval(c,x2,y2,17,21,null,atan(x2-x,y2-y),color,3.2)
}
function atan(x,y){return -Math.atan2(x,y)}
function strings(c,p,i,s) {
  const dx=sin(p.angle),dy=cos(p.angle)
  const a=colors[i]
  if(!p.mode) {
    const m=mark(s,p)
    c.save()
    c.setLineDash([6,11])
    line(c,p.x,Y,p.x+dx*m.len,Y+dy*m.len,a,2.7)
    c.restore()
    const b=s.items[m.aim]
    if(b?.n===5){
      c.beginPath();c.arc(b.x,b.y,61,(i?-.48:.52)*Math.PI,(i?.48:1.48)*Math.PI)
      c.strokeStyle=a;c.lineWidth=4;c.stroke()
    }else if(b)circle(c,b.x,b.y,size[b.n]+9,null,b.n===4?'#ff6d60':a,3.4)
  }
  const d=p.mode?p.len:44
  let x=p.x+dx*d,y=Y+dy*d
  const b=s.items[p.item]
  if(p.mode===3){
    x=640+(i?37:-37)
    y=chestY(s)-17
  }
  rope(c,p.x,Y-12,x,y,a)
  if(p.mode===2&&b) {
    treasure(c,x,y,b.n,1,s.t,.12*sin(5*s.t))
    if(b.n===4)label(c,'RELEASE',x,y-48,14,cream)
  }
  prospector(c,p.x,Y-3,i,1,s.t)
}
function chestY(s) {
  return s.haul?Y+16+(s.items[18].y-Y-16)*s.haul/1.22:s.items[18].y
}
export function rushTag(c,o,x,y){
  if(!o.rush)return
  rect(c,x-78,y,156,29,ink,11)
  label(c,o.flash?'EXPRESS  +$80':'RUSH  '+o.rush.toFixed(1)+'s',x,y+13,15,'#ffe679')
  if(!o.flash)rect(c,x-62,y+23,124*o.rush/4,3,'#ffe679',2)
}
function signs(c,s) {
  for(let i=0;i<2;i++){
    const o=s.orders[i],x=i?859:119
    rect(c,x,13,235,81,ink,13)
    rect(c,x+5,17,225,70,'#ffe9ad',9)
    rect(c,x+12,22,43,58,'#c27b43',7)
    label(c,'#'+(i+1),x+34,52,21,cream)
    o.want.forEach((n,j)=>{
      const u=x+95+j*85,v=52
      const who=o.done[j]
      if(who>=0)circle(c,u,v,29,colors[who],ink,2)
      treasure(c,u,v,n,.68,s.t)
      if(who>=0) {
        circle(c,u+19,v+14,12,'#29755e',cream,2)
        line(c,u+13,v+15,u+18,v+20,cream,3)
        line(c,u+18,v+20,u+25,v+10,cream,3)
      }
    })
    label(c,'+',x+137,52,22,ink)
    rushTag(c,o,x+117,92)
  }
  rect(c,500,82,280,43,ink,20)
  label(c,s.n+' / 5 ORDERS',586,104,18,cream)
  line(c,669,92,669,115,'#b17a57',2)
  label(c,Math.ceil(s.left)+'s',723,104,20,s.left<10?'#ff7890':'#ffd660')
  for(const b of s.bursts){
    const a=s.t-b.t
    c.save();c.globalAlpha=min(1,2-2*a)
    rect(c,b.x-48,b.y-18-a*53,96,36,ink,18)
    label(c,'+$'+b.value,b.x,b.y-a*53,19,'#ffe679')
    c.restore()
  }
}
export function draw(c,s,view) {
  const t=view.cover?(view.time||1):s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  if(view.cover){
    west(c,true)
    rope(c,264,388,555,466,colors[0],11)
    rope(c,1019,388,727,466,colors[1],11)
    prospector(c,264,420,0,3.05,t)
    prospector(c,1019,420,1,3.05,t)
    glow(c,640,468,262,'#ffdc5487')
    treasure(c,640,477,5,2.77,t)
    for(const [x,y,n,k] of [[118,551,2,2.6],[311,576,0,2.75],[443,619,1,2.37],[825,602,0,2.86],[1008,610,3,2.84],[1165,551,1,2.32]])treasure(c,x,y,n,k,t,sin(x)*.25)
    for(let j=0;j<13;j++)flash(c,640+cos(7*j)*205,426+sin(j*7)*152,9+5*sin(j+t))
  }else{
    landscape(c)
    for(const [i,b] of s.items.entries()) {
      if(b.gone>.3)continue
      if(i===18){
        const y=chestY(s)
        glow(c,640,y,129,'#ffbc408e')
        treasure(c,640,y,5,1,t)
        if(!s.haul){
          const msg=s.waiting?'2nd LASSO  •  '+Math.ceil(s.waiting)+'s':'×2   $500'
          const w=s.waiting?164:109
          rect(c,640-w/2,y+69,w,31,ink,15)
          label(c,msg,640,y+85,16,s.waiting?colors[s.riders[0].mode===3?1:0]:cream)
        }
      }else{
        if(b.gone<=0 && wanted(s,b.n))glow(c,b.x,b.y,66,'#ffb9345e')
        treasure(c,b.x,b.y,b.n,max(.01,1-b.gone/.3),t,.08*sin(i*7))
      }
    }
    s.riders.forEach((p,i)=>strings(c,p,i,s))
    signs(c,s)
  }
  c.restore()
}
