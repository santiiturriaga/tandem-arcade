import {TAU,clamp,rand,rng,circle,rect,line,label,glow,sky} from '../lib/kit.js'

export const meta = {
  id:'orchard', title:'Pear Pressure', genre:'Puzzle', color:'#ffb752',
  goal:'Merge matching fruit into a giant watermelon before the basket overflows.',
  controls:'Move with A and D. Tap Space to drop. Shift shakes the basket. W swaps with the shared shelf.',
  tip:'Save fruit for your partner on the shelf. Each drop unlocks another swap. A sparkle marks a match.',
  target:12000
}
const {sin,cos,abs,min,max,hypot,floor,round}=Math
const R=[19,24,30,36,45,56,70,87,108]
const pay=[0,10,22,45,85,160,310,600,1300]
const L=359,H=921,B=649,lip=232
const colors=['#5ff5ff','#ff819b'], ink='#572d38'
const nextFruit=s=>floor(rand(s)*4)
const fruit=(x,y,n,w,age=0)=>({x,y,n,w,a:age,v:0,u:0,r:0})
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,shelf:-1,stored:false,swap:-1,fruit:[],hands:[],drops:0,best:0,warning:0,events:[],chain:0,count:0,refresh:0,shake:0,lock:0,team:0}
  // A fresh bed of fruit offers a useful first move on either side.
  let x=L+7,last=-1
  while(x<H-70) {
    let n=floor(rand(s)*5)
    if(n===last)n=(n+1)%5
    if(x+2*R[n]>H)break
    s.fruit.push(fruit(x+R[n],B-R[n],n,-1,2))
    s.best=max(s.best,n)
    last=n
    x+=2*R[n]+4
  }
  for(let i=0;i<(solo?1:2);i++){
    const options=s.fruit.filter(f=>f.n<4&&((f.x<640)===(i===0)))
    const pick=options[floor(options.length/2)]
    s.hands.push({x:pick?.x??(i?795:485),n:pick?.n??1,next:nextFruit(s),cool:0,bump:0,queue:0})
  }
  return s
}
function drive(s,p,i,u,dt,fx) {
  p.cool=max(0,p.cool-dt)
  p.bump=max(0,p.bump-dt)
  p.queue=max(0,p.queue-dt)
  // One shared slot. A held direction cannot take the fruit back after a drop.
  if(u.y<0&&!p.up&&!s.stored&&!p.queue&&!p.cool){
    const old=s.shelf
    s.shelf=p.n
    p.n=old<0?p.next:old
    if(old<0)p.next=nextFruit(s)
    s.stored=true;s.swap=s.t;s.sender=i
    fx('keys',old<0?1.25:1.67,.63)
  }
  p.up=u.y<0
  p.x=clamp(p.x+u.x*352*dt,L+R[p.n],H-R[p.n])
  if(u.bp&&!p.bump) {
    p.bump=4.5
    s.shake=.29
    for(let j=0;j<s.fruit.length;j++){
      const f=s.fruit[j]
      f.u+=sin(9*j+s.t*4)*172+u.x*68
      f.v=min(f.v,-200-85*cos(5*j+s.t))
    }
    fx('jump',.78+i*.17,.63)
  }
  if(u.ap)p.queue=.45
  if(p.queue&&!p.cool&&!s.lock) {
    const f=fruit(p.x,164,p.n,i)
    f.v=48
    s.fruit.push(f)
    s.drops++
    s.stored=false
    s.lock=.095
    p.n=p.next
    p.next=nextFruit(s)
    p.cool=.52
    p.queue=0
    fx('pop',1.33+i*.14,.39)
  }
}
function join(s,a,b,i,j,fx) {
  const n=a.n+1
  const together=a.w>=0&&b.w>=0&&a.w!==b.w
  const f=fruit((a.x+b.x)/2,(a.y+b.y)/2,n,a.a<b.a?a.w:b.w)
  f.u=(a.u+b.u)*.32
  f.v=clamp((a.v+b.v)*.35-86,-180,94)
  f.r=(a.r+b.r)*.4
  s.fruit[i]=f
  s.fruit.splice(j,1)
  s.best=max(s.best,n)
  s.count=s.chain?min(5,s.count+1):1
  s.chain=1.05
  if(s.count===3&&s.hands.some(p=>p.bump)){
    for(const p of s.hands)p.bump=0
    s.refresh=s.t+1.05
    fx('hum',1.55,.42)
  }
  if(together)s.team++
  const points=round(pay[n]*(1+.1*(s.count-1)+(together?.4:0)))
  s.score+=points
  s.events.push({x:f.x,y:f.y,n,t:s.t,points,together})
  fx(n>=5?'bell':'gem',.85+n*.12+s.count*.055,.61)
  if(n===8)s.finish=s.t+1.35
}
function walls(f,r) {
  if(f.x<L+r||f.x>H-r){
    f.x=clamp(f.x,L+r,H-r)
    f.u*=-.18
  }
  if(f.y>B-r){
    f.y=B-r
    f.v=f.v>48?-f.v*.16:0
    f.u*=.96
  }
}
function physics(s,dt,fx) {
  const list=s.fruit
  for(const f of list){
    f.a=min(2,f.a+dt)
    f.v+=1460*dt
    f.u*=.996
    f.x+=f.u*dt
    f.y+=f.v*dt
    f.r=clamp((f.r+f.u*dt/R[f.n]*.54)*.995,-1.14,1.14)
    walls(f,R[f.n])
  }
  // Position and velocity impulses are weighted by the area of each fruit.
  for(let pass=0;pass<5;pass++) {
    for(let i=0;i<list.length;i++){
      const a=list[i],ra=R[a.n]
      for(let j=i+1;j<list.length;j++){
        const b=list[j],rb=R[b.n],span=ra+rb
        const x=b.x-a.x,y=b.y-a.y
        if(abs(x)>span || abs(y)>span || x*x+y*y>span*span)continue
        if(a.n===b.n&&a.n<8&&!s.finish){
          join(s,a,b,i,j,fx)
          break
        }
        const d=hypot(x,y)
        const nx=d?x/d:0,ny=d?y/d:-1
        const c=rb*rb/(ra*ra+rb*rb)
        const push=(span-d)*.83
        a.x-=nx*push*c
        a.y-=ny*push*c
        b.x+=nx*push*(1-c)
        b.y+=ny*push*(1-c)
        const rel=(b.u-a.u)*nx+(b.v-a.v)*ny
        if(rel>=0)continue
        const impulse=-rel*(rel< -87?1.19:1)
        const slip=clamp((b.u-a.u)*ny-(b.v-a.v)*nx,-impulse*.21,impulse*.21)*.3
        const du=nx*impulse-ny*slip,dv=ny*impulse+nx*slip
        a.u-=du*c;a.v-=dv*c
        b.u+=du*(1-c);b.v+=dv*(1-c)
      }
    }
    for(const f of list) walls(f,R[f.n])
  }
  for(const f of list) {
    for(const key of ['x','y','u','v','r','a'])f[key]=round(f[key]*10000)/10000||0
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.chain=max(0,s.chain-dt)
  s.lock=max(0,s.lock-dt)
  s.shake=max(0,s.shake-dt)
  s.events=s.events.filter(e=>s.t-e.t<.88)
  if(!s.finish)s.hands.forEach((p,i)=>drive(s,p,i,inputs[i],dt,fx))
  physics(s,dt,fx)
  if(s.finish){
    if(s.t>=s.finish)s.end={win:true,title:'Watermelon!',detail:'You grew a giant watermelon in '+s.drops+' drops'+(s.solo?'.':' with '+s.team+' team merges.')}
    return
  }
  const high=s.fruit.some(f=>f.a>.93&&f.y-R[f.n]<lip)
  s.warning=clamp(s.warning+dt*(high?1:-3),0,2.5)
  if(s.warning>=2.5)s.end={win:false,title:'Basket full',detail:'You reached fruit '+(s.best+1)+' of 9 in '+s.drops+' drops.'}
}

const palette=[
 ['#c5a2ff','#9275e7','#5a429a'],['#ff9d91','#fa4657','#b32750'],
 ['#fff98d','#ffdc43','#e4951a'],['#d4fa7a','#89d54b','#4b9524'],
 ['#ffda78','#ff942e','#db6120'],['#ffc9ae','#ff8c94','#e24c70'],
 ['#eeff94','#b2d559','#5c9c3d'],['#e8b1fa','#ba6acf','#7c418e'],['#a4ed64','#4fc461','#199558']
]
const paths=new Map(), sprites=[]
function path(c,d,f,b,w=2) {
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function at(c,x,y,r=0,k=1) {c.save();c.translate(x,y);c.rotate(r);c.scale(k,k)}
function oval(c,x,y,w,h,f,a=0) {
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU)
  c.fillStyle=f;c.fill()
}
function gradient(c,y,h,...cols) {
  const g=c.createLinearGradient(0,y,0,h)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
  return g
}
function twinkle(c,x,y,r,col) {
  at(c,x,y,0,r)
  path(c,'M0 -1 Q.08 -.13 .8 0 Q.1 .13 0 1 Q-.1 .13 -.8 0 Q-.08 -.13 0 -1',col)
  c.restore()
}
function canvas(w,h) {
  const el=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
  el.width=w;el.height=h
  return el
}
// Painted at a larger resolution so every fruit stays crisp on its sign and in covers.
function sprite(n) {
  const size=n===8?800:352
  const el=canvas(size,size),c=el.getContext('2d')
  at(c,size/2,size/2,0,size/281)
  c.lineCap='round';c.lineJoin='round'
  const [light,mid,dark]=palette[n]
  const g=c.createRadialGradient(-27,-30,4,0,0,100)
  g.addColorStop(0,light);g.addColorStop(.76,mid);g.addColorStop(1,dark)
  const border='#723b48'
  circle(c,0,0,97,g,border,5)
  if(n===8){
    c.save()
    c.beginPath();c.arc(0,0,94,0,TAU);c.clip()
    for(const i of [-2,-1,0,1,2]){
      at(c,0,-8,i*.54)
      path(c,'M-10 -117 L8 -117 L5 -80 L12 -61 L6 -47 L9 -37 L0 -14 L-10 -40 L-5 -56 L-10 -69 Z','#198c49')
      c.restore()
      at(c,0,10,Math.PI+i*.54)
      path(c,'M-11 -112 L7 -112 L5 -72 L10 -54 L4 -43 L0 -32 L-7 -56 L-5 -67 L-11 -78Z','#187744')
      c.restore()
    }
    c.restore()
  }else if(n===0) {
    path(c,'M-36 -67 L-18 -74 L-8 -90 L4 -75 L23 -75 L14 -59 L24 -44 L1 -48 L-14 -40 L-17 -58Z','#7057af')
    oval(c,-6,-64,10,8,'#4f4286')
  }else{
    if(n===4||n===6) {
      for(let j=0;j<36;j++){
        const x=sin(j*8)*77,y=cos(j*12)*72
        if(hypot(x,y)<87)circle(c,x,y,2.7,dark+'72')
      }
    }
    if(n===5)path(c,'M15 -94 Q-15 -75 -9 -44 M5 62 Q15 75 18 92',null,'#e5657194',5)
    if(n===3||n===2){
      for(let i=0;i<5;i++){
        at(c,0,0,i*TAU/5)
        path(c,'M-15 -86 Q2 -93 17 -86',null,n===3?'#d6ef79':'#fff689',5)
        c.restore()
      }
    }
    path(c,'M-2 -82 Q-8 -103 11 -119',null,'#724330',9)
    path(c,'M0 -92 Q18 -128 63 -114 Q48 -79 0 -92Z','#66ba46','#417b3b',4)
    path(c,'M6 -94 Q22 -104 49 -109',null,'#b5dc68',3)
  }
  oval(c,-49,-54,24,11,'#fffbdcb2',-.69)
  oval(c,-69,-30,6,8,'#fffde6ae',.54)
  for(const d of [-1,1]) {
    oval(c,d*53,22,15,8,n===1?'#ffbccf':'#ff7079a8')
    if(n===4||n===8||(n===3&&d===-1)){
      at(c,32*d,0)
      path(c,'M-10 3 Q-2 -14 10 3',null,ink,7)
      c.restore()
    }else{
      oval(c,32*d,-2,9,n===7?9:13,ink)
      circle(c,32*d-2,-7,3.7,'#fff8df')
      if(n===7)line(c,32*d-9,-19,32*d+3,-24,ink,3)
    }
  }
  if(n===0||n===7)oval(c,0,18,6,8,ink)
  else if(n===4||n===8||n===1){
    path(c,'M-19 14 Q-1 19 19 14 Q15 42 -1 42 Q-15 40 -19 14',ink)
    path(c,'M-10 33 Q0 24 11 32 Q-1 46 -10 33','#ff8b8d')
  }else if(n===3||n===5)path(c,'M-18 14 Q-12 31 0 15 Q11 31 18 14',null,ink,5)
  else path(c,'M-15 14 Q0 33 15 14',null,ink,5)
  c.restore()
  sprites[n]=el
  return el
}
function drawFruit(c,x,y,n,r,rot=0) {
  const w=r*1.405
  at(c,x,y,rot)
  c.drawImage(sprites[n]||sprite(n),-w,-w,w*2,w*2)
  c.restore()
}
function cloud(c,x,y,k) {
  at(c,x,y,0,k)
  for(const [u,v,r] of [[-49,-18,32],[-7,-35,46],[41,-22,36],[75,-11,25]])circle(c,u,v,r,'#fffce3')
  rect(c,-98,-22,212,36,'#fffce3',18)
  rect(c,-128,25,104,8,'#fffbeaac',4)
  c.restore()
}
function tree(c,x,y,k) {
  at(c,x,y,0,k)
  path(c,'M-24 0 L-10 -77 L-68 -167 L-2 -112 L29 -220 L22 -124 L72 -165 L13 -81 L24 0','#905134')
  for(let i=0;i<13;i++) {
    const u=cos(2.5*i)*96,v=-196+sin(i*2.5)*74
    circle(c,u,v,71,i<7?'#397a53':'#5f9f46')
    circle(c,u,v-12,61,i<7?'#78b04b':'#91c54f')
  }
  for(let i=0;i<31;i++) {
    const u=sin(5*i)*115, v=-195+cos(12*i)*96
    oval(c,u,v,14,7,'#c4dd60',i)
    if(i%3)continue
    circle(c,u,v+17,13,'#d94f3d')
    circle(c,u-2,v+13,10,'#ff8060')
    circle(c,u-5,v+11,3,'#fff5b6')
  }
  c.restore()
}
let farm
function landscape(c) {
  const pick=rng(124)
  sky(c,'#59c9e0','#fff0be')
  glow(c,1074,89,206,'#fff6adbe')
  circle(c,1067,107,71,'#ffe478')
  circle(c,1067,107,59,'#fff49e')
  cloud(c,138,163,1.1);cloud(c,414,64,.5);cloud(c,976,168,.69);cloud(c,1200,110,.63)
  for(let i=0;i<5;i++) {
    oval(c,i*344,562+sin(8*i)*64,360,251,'#79ba87')
    oval(c,i*329,608+sin(i*7)*35,336,238,'#abcf68')
  }
  for(let i=0;i<42;i++){
    const x=pick()*1280, y=457+pick()*76
    tree(c,x,y,.14+pick()*.2)
  }
  rect(c,0,483,1280,250,gradient(c,480,716,'#d2de6a','#8aba50'))
  for(let i=0;i<28;i++) {
    const x=i*49
    rect(c,x,480,28,123,'#e1ab72',13)
    rect(c,x,480,24,115,'#fff4cc',12)
  }
  for(const y of [510,555]){
    rect(c,0,y,1280,19,'#d7976d')
    rect(c,0,y,1280,15,'#ffe9bf')
  }
  tree(c,-50,565,1.26)
  tree(c,1325,594,1.41)
  for(let i=0;i<186;i++) {
    const x=pick()*1280,y=565+pick()*167
    oval(c,x,y,27,6,'#739e4682',-.12)
    if(i%3)continue
    for(let j=0;j<5;j++)circle(c,x+cos(j*TAU/5)*6,y-8+sin(j*TAU/5)*6,4,i%2?'#fff4da':'#ffb4a6')
    circle(c,x,y-8,4,'#ffb22f')
  }
  // Pennants hang from the fruit stand roof.
  for(let i=0;i<25;i++) {
    const y=20*sin(i*TAU/12)**2
    at(c,16+i*53,y)
    path(c,'M-19 0 L0 33 L19 0Z',['#fff4d1','#f97c65','#ffcd50','#4dbea8'][i%4])
    c.restore()
  }
}
function wood(c,x,y,w,h) {
  rect(c,x,y,w,h,'#733d35',13)
  rect(c,x+4,y+3,w-8,h-10,'#ba623f',9)
  rect(c,x+5,y+4,w-10,h-17,'#eb9852',8)
  rect(c,x+10,y+5,w-20,5,'#ffce74',2)
  for(let i=0;i<floor(w/30);i++) {
    const u=x+9+(i*71)%(w-48),v=y+12+(i*17)%(h-28)
    line(c,u,v,u+23,v+1,'#af5c3738',3)
  }
}
function backdrop(c) {
  if(!farm) {
    farm=canvas(1280,720)
    landscape(farm.getContext('2d'))
  }
  c.drawImage(farm,0,0)
}
function sign(c,x,p,i,t) {
  const color=p?colors[i]:'#c8ef71'
  wood(c,x-17,391,34,237)
  wood(c,x-95,234,190,270)
  rect(c,x-83,247,166,235,'#fff1c6',12)
  rect(c,x-74,256,148,40,ink,20)
  label(c,p?'P'+(i+1)+'  •  NEXT':'GOAL',x,276,18,color)
  oval(c,x,410,41,8,'#c782563e')
  drawFruit(c,x,356+sin(t*3.2+i)*4,p?p.next:8,47,sin(t*1.7+i)*.11)
  if(p){
    rect(c,x-66,428,132,39,ink,18)
    if(p.bump)rect(c,x-53,460,106*(1-p.bump/4.5),3,color,1)
    else rect(c,x-61,433,122,29,color,14)
    label(c,p.bump?'SHAKE  '+Math.ceil(p.bump)+'s':'SHAKE',x,448,15,p.bump?'#fffbe8':ink)
  }else label(c,'Watermelon',x,446,19,ink)
  for(const d of [-1,1])circle(c,x+d*81,246,3,ink)
}
function trail(c,s,p,i) {
  const color=colors[i]
  const r=R[p.n]
  let y=B-r,match=false
  for(const f of s.fruit){
    const gap=f.x-p.x, span=r+R[f.n]
    if(abs(gap)>=span)continue
    const hit=f.y-Math.sqrt(span*span-gap*gap)
    if(hit<y){y=hit;match=f.n===p.n}
  }
  const other=s.hands[1-i]
  const near=other?clamp((106-abs(p.x-other.x))/42,0,1):0
  const up=148+(i?41:-33)*near
  if(y>up+35) {
    c.save()
    c.setLineDash([5,10])
    line(c,p.x,up,p.x,y,'#824c48a3',5)
    line(c,p.x,up,p.x,y,color,3)
    c.restore()
    circle(c,p.x,y,r,color+'78',ink,2)
    circle(c,p.x,y,r-2,null,color,3)
    if(match){
      glow(c,p.x,y,r,'#ffea85eb')
      twinkle(c,p.x,y,11+2*sin(s.t*6),ink)
      twinkle(c,p.x,y,8+2*sin(s.t*6),'#fffaab')
    }
  }
  circle(c,p.x,up,r+6,ink)
  circle(c,p.x,up,r+4,color)
  drawFruit(c,p.x,up,p.n,r*(1-.24*p.cool),sin(s.t*3+i)*.1)
  const offset=near>.26?(i?56:-56):0
  const tag=clamp(p.x+offset,324,955)
  const top=near>.26?up-14:up-r-36
  rect(c,tag-23,top,46,28,ink,12)
  label(c,'P'+(i+1),tag,top+14,16,color)
  if(p.cool)rect(c,tag-18,top+23,36*(1-p.cool/.52),3,color,1)
}
function burst(c,s) {
  for(const e of s.events) {
    const a=(s.t-e.t)/.88
    c.save()
    c.globalAlpha=clamp(1.4-1.45*a,0,1)
    if(a<.42)circle(c,e.x,e.y,R[e.n]*(1+a),null,'#fffbe7',5-10*a)
    for(let i=0;i<13;i++){
      const r=R[e.n]+(1-(1-a)**3)*(22+i*4)
      twinkle(c,e.x+cos(7*i)*r,e.y+sin(7*i)*r+32*a*a,6*(1-a),i%2?'#fffde3':'#ffb51b')
    }
    const y=e.y-R[e.n]-a*57
    const str=(e.together?'TEAM ':'')+'+'+e.points
    const w=str.length*12+12
    rect(c,e.x-w/2,y-15,w,29,ink,14)
    label(c,str,e.x,y,17,e.together?'#83f7ff':'#fff09a')
    c.restore()
  }
}
function coverArt(c,t) {
  oval(c,640,645,547,53,'#44864476')
  drawFruit(c,144,506,4,118,-.28)
  drawFruit(c,304,371,5,145,-.19)
  drawFruit(c,1000,363,7,143,.3)
  drawFruit(c,642,364,8,274,sin(t)*.05)
  drawFruit(c,358,559,3,104,-.19)
  drawFruit(c,898,555,1,101,.1)
  drawFruit(c,1093,531,6,112,.34)
  drawFruit(c,216,209,0,61,-.31)
  drawFruit(c,1117,211,2,57,.26)
  for(let i=0;i<34;i++) {
    const a=i*2.4
    twinkle(c,640+cos(a)*(290+i*9),360+sin(a)*(253+i*4),9+4*sin(t*5+i),'#fffbe2')
  }
}
export function draw(c,s,view) {
  c.save()
  c.lineCap='round';c.lineJoin='round'
  backdrop(c)
  if(view.cover) {
    coverArt(c,view.time||1)
    c.restore()
    return
  }
  const t=s.t
  sign(c,179,s.hands[0],0,t)
  sign(c,1101,s.hands[1],1,t)
  const age=t-s.swap
  wood(c,87,529,184,80)
  rect(c,96,538,166,61,ink,13)
  circle(c,131,568,24,'#fff1c6')
  if(s.shelf>=0)drawFruit(c,131,568,s.shelf,21,sin(t*3)*.12)
  else label(c,'+',131,567,25,ink)
  label(c,'SHELF',207,556,16,'#fff1c6')
  label(c,s.stored?'Drop first':view.local?'W / ↑ swap':'W swap',207,580,15,s.stored?'#ffbf8e':'#b5ffb0')
  if(age<.55){
    const u=age/.55,x=s.hands[s.sender].x
    for(let j=0;j<11;j++){
      const f=clamp(u-j*.024,0,1)
      twinkle(c,x+(131-x)*f,148+420*f-129*sin(f*Math.PI),(12-j)*(1-u),j%2?'#fff6bb':colors[s.sender])
    }
  }
  c.translate(sin(t*91)*s.shake*18,0)
  oval(c,640,684,358,26,'#4a732b61')
  rect(c,L,lip,H-L,B-lip+8,gradient(c,lip,B,'#fffbe4ee','#ffe5ad'))
  for(let i=0;i<6;i++){
    const y=lip+70*i
    rect(c,L,y,H-L,3,'#e2b66e59')
    for(let j=0;j<5;j++)rect(c,L+((i%2)*56+j*112),y+29,65,4,'#f6c99354',2)
  }
  for(const x of [L-32,H]){
    wood(c,x,lip-6,32,B-lip+26)
    wood(c,x-10,lip-18,52,42)
    for(let j=0;j<6;j++){
      const y=lip+46+68*j
      rect(c,x-3,y,39,16,'#844035',6)
      rect(c,x-2,y+2,37,9,'#d99354',4)
    }
  }
  c.save()
  c.setLineDash([10,8])
  line(c,L,lip,H,lip,s.warning?'#ea3049':'#b85d47ad',s.warning?5:3)
  c.restore()
  for(const f of s.fruit) {
    const r=R[f.n]
    oval(c,f.x,f.y+6,r,r,'#a0674030')
    drawFruit(c,f.x,f.y,f.n,r,f.r)
  }
  wood(c,314,647,652,65)
  for(let i=0;i<9;i++){
    const x=368+i*68
    if(i===s.best)circle(c,x,675,25,'#fff1ac',ink,2)
    drawFruit(c,x,675,i,15+i*.68)
    if(i<8){
      line(c,x+32,670,x+38,675,ink,3)
      line(c,x+32,680,x+38,675,ink,3)
    }
  }
  if(!s.finish)s.hands.forEach((p,i)=>trail(c,s,p,i))
  burst(c,s)
  let text=''
  if(s.warning)text='Overflow in '+(2.5-s.warning).toFixed(1)+'s'
  else if(s.finish)text='Watermelon!'
  else if(!s.drops)text='Match two of a kind'
  else if(s.t<s.refresh)text='Shakes recharged!'
  else if(s.chain && s.count>=2)text='Chain  ×'+s.count
  if(text) {
    const w=text.length*11+42
    rect(c,640-w/2,249,w,38,s.warning?'#bb2443':ink,19)
    label(c,text,640,268,19,'#fff3cd')
  }
  c.restore()
}
