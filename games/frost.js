import {TAU,clamp,mix,rand,rng,circle,rect,line,label,glow,sky} from '../lib/kit.js'

export const meta={
  id:'frost',title:'Thin Ice',genre:'Puzzle',color:'#87ddff',
  goal:'Bring ten chicks to the igloo across two ice fields before nightfall.',
  controls:'Hop with WASD. Tap Space and a direction to leap two tiles. Shift refreezes the ice and scares off the orca.',
  tip:'Lead up to two chicks each. Gold fish add 2s. Deliver together to recharge both freezes or freeze an orca to save your partner.',
  target:1850
}
const {cos,sin,floor,min,max,abs}=Math
const home=24,nav=[-7,1,7,-1],navy='#11264d',colors=['#5ff5ff','#ff819b']
const row=i=>floor(i/7)
const taxicab=(a,b)=>abs(row(a)-row(b))+abs(a%7-b%7)
const XY=(i,t)=>i===home?[640,606]:[136+i%7*168+8*sin(t*.85+i*4.9),207+row(i)*133+6*cos(t+i*3.4)]
function field(s) {
  s.stage++
  s.floes=Array(28).fill(0)
  s.chicks=[]
  s.p=[23,25].map((i,j)=>({pos:i,from:i,wait:0,span:.32,face:j?1:-1,bag:[],freeze:0,stun:0}))
  for(const group of [[0,1,7],[4,5,6],[2,3,9,10,11],[14,15,21],[13,19,20,27]]){
    s.chicks.push(group[floor(rand(s)*group.length)])
  }
  const open=Array.from({length:28},(_,i)=>i).filter(i=>!s.chicks.includes(i)&&i!==23&&i!==25&&i!==home)
  for(let j=0;j<11+s.stage;j++) {
    const k=open.splice(floor(rand(s)*open.length),1)[0]
    s.floes[k]=j<s.stage+2?-1:1
  }
  // One detour on either side. Keep the layout and the orca's RNG unchanged.
  s.fish=[]
  for(const side of [-1,1]){
    const tiles=s.floes.flatMap((f,i)=>f===1&&(i%7-3)*side>0?[i]:[])
    if(tiles.length)s.fish.push(tiles[s.seed%tiles.length])
  }
  s.snack=0
  s.sun=0;s.origin=home
  s.save=0;s.paired=0
  s.attack=-1
  s.warn=0
  s.splash=0
  s.next=s.stage===1?5:2.8
  s.exit=0
}
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,left:60,stage:0,n:0,last:-9,who:-1,events:[],active:0}
  field(s)
  return s
}
const solid=(s,i)=>s.sun>0||s.floes[i]===0||s.floes[i]===1
function canHop(s,i,d,n) {
  const j=i+d*n
  return j>=0&&j<28&&taxicab(i,j)===n&&solid(s,j)
}
function buddy(s,p){
  if(!s.active||(s.t>s.active&&!p.bag.length))return {x:0,y:0}
  const queue=[{i:p.pos,first:0,leap:false}],seen=new Set([p.pos])
  const seek=p.bag.length===0&&s.chicks.length>0
  let move
  for(let h=0;h<queue.length;h++){
    const q=queue[h]
    if(seek?s.chicks.includes(q.i):q.i===home){move=q;break}
    for(const d of [1,-7,7,-1])for(const n of [1,2]){
      const k=q.i+d*n
      if(seen.has(k)||!canHop(s,q.i,d,n)||k===s.attack&&s.warn)continue
      seen.add(k)
      queue.push({i:k,first:q.first||d,leap:q.first?q.leap:n===2})
    }
  }
  if(!move)return {x:0,y:0,bp:!s.sun}
  const d=move.first
  return {x:abs(d)===1?d:0,y:abs(d)===7?d/7:0,ap:move.leap}
}
function arrival(s,p,i,fx) {
  const fish=s.fish.indexOf(p.pos)
  if(fish>=0){
    s.fish.splice(fish,1);s.snack=1.5;s.left+=2;s.score+=35
    s.events.push({t:s.t,pos:p.pos,points:35,i})
    fx('gem',1.82,.65)
  }
  const j=s.chicks.indexOf(p.pos)
  if(j>=0&&p.bag.length<2){
    p.bag.push(s.chicks.splice(j,1)[0])
    fx('pop',1.3+p.bag.length*.21,.7)
  }
  if(p.pos===home&&p.bag.length){
    const paired=s.who!==i&&s.t-s.last<2.4
    if(paired){
      s.paired=1.4
      for(const parent of s.p)parent.freeze=0
    }
    const points=150*p.bag.length+(paired?85:0)
    s.score+=points
    s.n+=p.bag.length
    s.who=i;s.last=s.t
    p.bag=[]
    s.events.push({t:s.t,pos:home,points,i})
    fx(paired?'bell':'gem',1.4,.73)
    if(s.n===5||s.n===10)s.exit=s.t+1.05
  }
}
function hop(s,p,u,i,dt,fx){
  p.freeze=max(0,p.freeze-dt);p.stun=max(0,p.stun-dt)
  if(p.stun)return
  if(u.bp&&!p.freeze&&!s.sun) {
    if(s.warn&&s.attack===s.p[1-i].pos){
      s.save=1.35;s.score+=60
      s.events.push({t:s.t,pos:s.attack,points:60,i:1-i})
      fx('gem',1.58,.66)
    }
    s.origin=p.pos
    p.freeze=10
    s.sun=3.3
    s.warn=0;s.attack=-1;s.next=max(s.next,3.7)
    for(let j=0;j<28;j++)if(s.floes[j]>1)s.floes[j]=1
    fx('bell',1.83,.71)
  }
  if(u.ap)p.buffer=.28
  if(p.buffer)p.buffer=max(0,p.buffer-dt)
  if(p.wait){
    p.wait=max(0,p.wait-dt)
    if(!p.wait)arrival(s,p,i,fx)
    return
  }
  const d=abs(u.x)>abs(u.y)?Math.sign(u.x):7*Math.sign(u.y)
  if(!d)return
  if(i===0)s.active=s.t+3.5
  if(abs(d)===1)p.face=d
  const n=p.buffer&&canHop(s,p.pos,d,2)?2:1
  if(!canHop(s,p.pos,d,n))return
  p.buffer=0
  const other=s.p[1-i]
  if(!s.sun&&s.floes[p.pos]===1&&other.pos!==p.pos)s.floes[p.pos]=5.4
  p.from=p.pos;p.pos+=d*n
  p.wait=p.span=(n===2?.43:.292)*(s.solo&&i?1.65:1)
  fx('jump',n===2?1.34:.98+i*.12,.27)
}
function orca(s,dt,fx) {
  s.splash=max(0,s.splash-dt)
  if(s.warn){
    s.warn=max(0,s.warn-dt)
    if(!s.warn){
      s.splash=.87
      for(const [i,p] of s.p.entries())if(p.pos===s.attack){
        // A chick's original floe may have sunk after the pickup.
        for(const tile of p.bag)if(!solid(s,tile))s.floes[tile]=1
        s.chicks.push(...p.bag)
        p.bag=[];p.pos=p.from=home;p.wait=0;p.stun=.65
        s.left=max(0,s.left-3)
        s.events.push({pos:s.attack,t:s.t,points:-3,i})
      }
      if(!s.chicks.includes(s.attack))s.floes[s.attack]=5.4
      s.next=s.stage===1?3.1:2.15
      fx('splash',.77,.71)
    }
  }else if((s.next-=dt)<=0){
    const choices=s.p.filter(p=>p.pos!==home)
    if(!choices.length){s.next=.6;return}
    const q=choices[floor(rand(s)*choices.length)]
    s.attack=q.pos
    s.warn=s.stage===1?1.62:1.28
    fx('hum',.55,.5)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.events=s.events.filter(e=>s.t-e.t<1.02)
  s.paired=max(0,s.paired-dt);s.save=max(0,s.save-dt);s.snack=max(0,s.snack-dt)
  if(s.exit){
    if(s.t>=s.exit){
      if(s.stage===2){
        const bonus=floor(s.left*8)
        s.score+=bonus
        s.end={win:true,title:'Home together!',detail:'All ten chicks are safe with +'+bonus+' for time left.'}
      }else field(s)
    }
    return
  }
  s.left=max(0,s.left-dt)
  s.sun=max(0,s.sun-dt)
  for(let j=0;j<28;j++){
    if(s.floes[j]>1)s.floes[j]=max(1,s.floes[j]-dt)
    if(s.floes[j]===-1&&s.p.some(p=>p.pos===j))s.floes[j]=1
  }
  hop(s,s.p[0],inputs[0],0,dt,fx)
  const bot=s.solo?(s.p[1].wait?{x:0,y:0}:buddy(s,s.p[1])):inputs[1]
  if(s.solo&&s.active&&s.warn&&s.warn<.36&&s.attack===s.p[0].pos)bot.bp=true
  hop(s,s.p[1],bot,1,dt,fx)
  if(!s.exit)orca(s,dt,fx)
  if(!s.left&&!s.exit)s.end={win:false,title:'Nightfall',detail:'You brought '+s.n+' of ten chicks home.'}
}

const paths=new Map()
function drawPath(c,d,f,b,w=2) {
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
function at(c,x,y,k=1,a=0) {c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
function egg(c,x,y,w,h,f,a=0,b,l=2){
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
}
function grad(c,y,h,...cols) {
  const g=c.createLinearGradient(0,y,0,h)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
  return g
}
function star(c,x,y,k) {
  at(c,x,y,k)
  drawPath(c,'M0 -1 Q.13 -.1 .83 0 Q.08 .13 0 1 Q-.11 .12 -.83 0 Q-.1 -.14 0 -1','#fffde2')
  c.restore()
}
function paint(c) {
  const rr=rng(957)
  sky(c,'#173268','#1364a6')
  rect(c,0,0,1280,155,grad(c,0,155,'#3b407a','#df91af','#ffda9e'))
  circle(c,848,90,55,'#fff8c0')
  for(let i=0;i<72;i++)circle(c,rr()*1280,rr()*108,rr()*1.4,'#fffedeab')
  for(let j=0;j<2;j++)for(let i=-1;i<12;i++){
    const x=i*129,y=j===0?148:155
    at(c,x,y,.5+rr()*.76)
    drawPath(c,'M-170 2 L-82 -47 L-77 -62 L-33 -76 L4 -115 L56 -77 L63 -55 L143 0Z',j?'#647ab7':'#997caa')
    drawPath(c,'M-88 -47 L-77 -62 L-33 -76 L4 -115 L56 -77 L63 -55 L23 -77 L33 -63 L4 -77 L-31 -45 L-24 -64 L-52 -54 L-61 -59Z',j?'#e5eaff':'#ffecdf')
    drawPath(c,'M4 -77 L33 -63 L26 -73 L135 0 L66 -1Z','#b9bddd')
    c.restore()
  }
  rect(c,0,143,1280,577,grad(c,143,720,'#4ed5df','#1287bb','#10447e','#112d5b'))
  for(let i=0;i<570;i++){
    const x=1280*rr(), y=145+rr()*568
    egg(c,x,y,4+rr()*27,1+rr()*1.3,i%3?'#a2faff3c':'#2467a859',rr()*.16-.08)
  }
  for(let i=0;i<41;i++) {
    const x=1280*rr(),y=151+rr()*506
    at(c,x,y,.17+rr()*.25)
    drawPath(c,'M-73 0 L-44 -29 L12 -42 L64 -20 L69 13 L32 39 L-41 33Z','#9ae1ef8e')
    c.restore()
  }
}
let backdrop
function ocean(c,t){
  if(!backdrop) {
    backdrop=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!backdrop){paint(c);return}
    backdrop.width=1280;backdrop.height=720
    paint(backdrop.getContext('2d'))
  }
  c.drawImage(backdrop,0,0)
  for(let j=0;j<54;j++) {
    const x=(j*281+t*23)%1310-15,y=151+(j*31)%548+sin(t*2+j)*3
    line(c,x,y,x+8+6*sin(j),y,'#a8f5ff8f',1.7)
  }
}
function floe(c,s,i,x,y) {
  const t=s.t
  const safe=solid(s,i)
  at(c,x,y,i===home?1.18:1,.042*sin(t*.8+i*4))
  if(!safe) {
    egg(c,0,9,62,27,'#04295a5e',0,'#77e1fca1',2)
    if(s.floes[i]>1) {
      c.beginPath();c.ellipse(0,9,45,18,0,0,TAU*(5.4-s.floes[i])/4.4);c.strokeStyle='#d0ffff';c.lineWidth=3;c.stroke()
    }
    c.restore()
    return
  }
  const danger=s.warn&&s.attack===i
  egg(c,0,21,80,43,'#0d497766',0,'#9bf3ff96',3)
  drawPath(c,'M-75 -8 L-60 -25 L65 -17 L74 4 L69 33 L46 50 L-11 56 L-57 45 L-74 23Z','#318bc3','#0d5687',2)
  drawPath(c,'M-68 10 L-49 24 L-52 43 L-66 34Z M-27 31 L-6 36 L-10 54 L-26 50Z M42 30 L66 13 L62 36 L39 49Z','#6ce2f0')
  drawPath(c,'M-75 -8 L-49 -35 L12 -43 L58 -29 L74 3 L56 28 L8 42 L-39 34 L-74 16Z',danger?'#ffc1c3':s.sun?'#acfff1':'#b1e9ff',danger?'#fc415e':'#f4feff',danger?5:2.5)
  drawPath(c,'M-71 -8 L-48 -34 L8 -41 L53 -28 L64 -3 L47 20 L-12 28 L-53 17Z',danger?'#ffdfd4':s.sun?'#cdfff0':'#eafeff')
  for(let j=0;j<4;j++)egg(c,42*sin(i+j*7),20*cos(j*5+i),7,2.8,'#a3e1ff8a')
  if(s.floes[i]===1&&!s.sun) {
    drawPath(c,'M-70 14 L-37 3 L-22 -15 L-12 -8 L-1 -18 L31 1 L22 14 L36 13 L42 31 M-24 -14 L-39 -21 L-44 -34 M29 1 L45 -1 L58 -15',null,'#549fc5',3.7)
    drawPath(c,'M-68 10 L-37 0 L-23 -18 M-1 -22 L31 -3',null,'#ffffff',2)
  }
  if(danger) {
    egg(c,0,0,80,50,null,0,'#ff425c',3+sin(t*17)*1.6)
    circle(c,51,-32,16,'#d52853','#ffeff2',2)
    label(c,'!',51,-32,22,'#fff5dd')
  }
  c.restore()
}
function igloo(c) {
  at(c,640,598)
  egg(c,0,12,72,30,'#6ebce399')
  drawPath(c,'M-60 11 Q-60 -52 -3 -53 Q53 -54 60 9 Q0 34 -60 11',grad(c,-54,22,'#f4feff','#d1edff','#82c7ef'),'#4b93c4')
  drawPath(c,'M-57 -9 Q2 3 57 -9 M-46 -31 Q0 -22 45 -32 M-25 -47 L-23 -28 M17 -52 L16 -28 M-40 -29 L-43 -8 M-8 -25 V-4 M32 -28 L38 -8 M-30 -5 V16 M21 -6 L22 19',null,'#8acde9',2)
  drawPath(c,'M-27 29 V6 A27 27 0 0 1 27 6 V29Z','#f7ffff','#6da5ce',2.5)
  drawPath(c,'M-19 29 V6 A19 19 0 0 1 19 6 V29Z',grad(c,-11,29,'#d36628','#ffc445','#fff4a8'))
  line(c,-41,-40,-41,-83,'#5a3751',4)
  drawPath(c,'M-40 -84 L-7 -72 L-40 -60Z','#ff5c6f','#963d5e')
  star(c,-31,-73,5)
  c.restore()
}
function penguin(c,x,y,k,who,face,t,air=0) {
  const baby=who<0
  const col=baby?'#ffcf59':colors[who]
  at(c,x,y,k)
  c.scale(face,1)
  egg(c,0,6,26,8,'#2775a753')
  c.translate(0,-air+sin(t*4+x)*1.4)
  const fur=baby?'#6d789a':'#172853'
  for(const d of [-1,1]){
    egg(c,d*12,1,12,6,'#ffad2e',d*.15,'#a95634',2)
    egg(c,d*25,-23,8,20,fur,-d*(.45+air*.014),navy,2)
  }
  egg(c,0,-24,24,27,fur,0,navy,2)
  egg(c,1,-19,17,20,'#fff7de')
  circle(c,0,-49,28,fur,navy,2)
  for(const d of [-1,1]){
    egg(c,10*d,-47,15,18,'#fffdf1',.17*d)
    if((t+1.07+x*.001+who*.61)%4<.16)line(c,d*11-4,-49,d*11+4,-49,navy,3)
    else{
      egg(c,11*d+2,-49,4.1,5.7,navy)
      circle(c,11*d+3,-51,1.65,'white')
    }
    egg(c,d*17,-40,5,2.7,'#ffaaa2')
  }
  drawPath(c,'M-6 -43 Q1 -48 10 -43 Q4 -32 -6 -43Z','#ffb227','#cc6929',1.4)
  drawPath(c,'M-21 -35 Q-30 -29 -44 -35 L-43 -25 Q-26 -16 -11 -28Z',col,navy,2)
  egg(c,0,-29,24,6,col,0,navy,1.9)
  if(!baby) {
    drawPath(c,'M-26 -67 Q-22 -89 0 -89 Q22 -89 24 -66Z',col,navy,2)
    for(let j=-1;j<2;j++)line(c,j*11,-83,j*15,-67,'#ffffff88',3.4)
    rect(c,-29,-72,58,12,navy,6)
    rect(c,-27,-70,54,8,col,4)
    circle(c,0,-91,8,'#fffdef',navy,2)
  }else drawPath(c,'M-11 -74 L-18 -86 Q-4 -85 2 -76 L7 -84 Q15 -78 13 -70Z',fur)
  c.restore()
}
function whale(c,x,y,t,k,r) {
  at(c,x,y,k,r)
  egg(c,0,14,88,23,'#04234d82')
  drawPath(c,'M-56 5 Q-85 -11 -94 -25 Q-69 -25 -57 -10 Q-63 -25 -41 -38 Q-44 -17 -54 6','#111f43')
  drawPath(c,'M-20 -7 Q-25 -31 -42 -63 Q-16 -57 4 -20Z',navy)
  drawPath(c,'M-70 5 Q-30 -6 -10 -21 C29 -43 80 -27 85 2 Q87 23 51 23 Q17 31 -35 15Z','#131d40','#112749',2)
  drawPath(c,'M-64 5 Q-27 -2 3 -23 Q32 -37 61 -21 Q29 -27 1 -16Z','#3f638b')
  drawPath(c,'M-49 9 Q-9 13 17 3 Q23 17 82 8 Q78 25 40 24 Q10 32 -49 9','#e7f9fc')
  egg(c,26,-11,14,6,'#f4fcff',-.35)
  circle(c,50,-4,3,'#82c7f4')
  drawPath(c,'M-3 1 Q-14 20 -36 29 Q-9 40 16 13Z','#192750')
  for(let j=0;j<9;j++){
    const a=(t*1.9+j*.13)%1
    circle(c,-50-46*a,8+sin(j*4)*17,1+4*a,'#e6ffffa8')
  }
  c.restore()
}
export function fieldMessage(s){
  if(s.exit)return s.stage===1?'Five safe!   Next ice field…':'Everyone is home!'
  if(s.warn)return 'Orca!   Hop away or freeze'
  if(s.save)return 'Partner saved!   +60'
  if(s.paired)return 'Home together!   Freezes recharged'
  if(s.snack)return 'Golden fish!   +2s'
  if(s.sun)return 'Frozen   •   '+s.sun.toFixed(1)+'s'
  return s.t<7?'Hop to a chick and lead it home':''
}
export function iceEffects(c,s,xy){
  c.save()
  for(const tile of s.fish){
    if(!solid(s,tile))continue
    const [x,y]=xy(tile),phase=s.t*4+tile
    egg(c,x,y,24,8,'#15619d52')
    at(c,x,y-26+4*sin(phase),1,.14*cos(phase))
    if(tile%7>3)c.scale(-1,1)
    glow(c,0,0,43,'#ffdb4688')
    drawPath(c,'M-8 0 L-26 -11 Q-22 0 -26 11 Z','#ff9232',navy,2.5)
    egg(c,3,0,18,11,'#ffba27',0,navy,2.5)
    egg(c,3,4,13,5,'#fff39a')
    circle(c,11,-2,3,navy)
    star(c,-8,-10,6+2*sin(phase));star(c,24,6,4)
    c.restore()
  }
  for(const [i,p] of s.p.entries()){
    if(!p.wait&&!p.bag.length)continue
    const [x,y]=xy(p.pos),[u,v]=xy(p.from)
    if(p.wait){
      const f=1-p.wait/p.span
      c.globalAlpha=sin(f*Math.PI)*.85
      c.beginPath();c.ellipse(x,y,54+9*f,25+5*f,0,0,TAU)
      c.strokeStyle=colors[i];c.lineWidth=4;c.stroke()
      for(let j=0;j<9;j++){
        const k=max(0,f-j*.04)
        circle(c,mix(u,x,k)+sin(j*17)*14,mix(v,y,k)-sin(k*Math.PI)*36,4-j*.35,j%2?'#ffffff':colors[i])
      }
    }else{
      c.globalAlpha=.85
      for(let j=0;j<p.bag.length;j++)circle(c,x+(j-(p.bag.length-1)/2)*14,y-119,5,'#ffde70',navy,1.8)
    }
  }
  if(s.sun>2.35||s.paired){
    const paired=!!s.paired,[x,y]=xy(paired?home:s.origin)
    const f=paired?1-s.paired/1.4:(3.3-s.sun)/.95
    c.globalAlpha=(1-f)**2
    for(let j=0;j<45;j++){
      const a=TAU*j/45,r=44+f*(paired?255:920)*(1+.08*sin(j*24))
      star(c,x+r*cos(a),y+r*.53*sin(a),5+j%6)
    }
  }
  c.restore()
}
function hud(c,s,view) {
  rect(c,21,16,368,47,navy,22)
  label(c,s.n+' / 10 HOME',94,40,19,'#ffe996')
  line(c,164,29,164,51,'#719cbd',1)
  label(c,'FIELD '+s.stage+' / 2',234,40,16,'#e4faff')
  line(c,303,29,303,51,'#719cbd',1)
  label(c,Math.ceil(s.left)+'s',345,40,19,s.left<12?'#ff849d':'white')
  for(const [i,p] of s.p.entries()){
    const x=i?995:26
    rect(c,x,659,260,40,navy,18)
    label(c,i?s.solo?'AI':'P2':'P1',x+26,679,16,colors[i])
    label(c,'FREEZE',x+84,679,15,'#e2f8ff')
    rect(c,x+128,674,111,9,'#3a5680',4)
    rect(c,x+128,674,111*(1-p.freeze/10),9,colors[i],4)
  }
  const msg=fieldMessage(s)
  if(msg){
    const w=34+msg.length*9
    rect(c,640-w/2,661,w,38,s.warn?'#ab234c':navy,18)
    label(c,msg,640,680,17,'#fff8e8')
  }
  for(const e of s.events) {
    const a=s.t-e.t,[x,y]=XY(e.pos,s.t),u=x+(e.i?34:-34),v=y-78-51*a
    c.save();c.globalAlpha=clamp(2-2*a,0,1)
    rect(c,u-35,v-13,70,26,navy,13)
    label(c,e.points>0?'+'+e.points:'−3s',u,v,16,e.points>0?'#fff399':'#ff7889')
    c.restore()
  }
}
export function draw(c,s,view) {
  const t=s.t
  c.save();c.lineJoin='round';c.lineCap='round'
  ocean(c,t)
  if(!s.warn&&!s.splash)whale(c,(248+t*83)%1470-85,397+sin(t*.6)*17,t,1.06,sin(t)*.08)
  for(let j=0;j<28;j++){
    const [x,y]=XY(j,t)
    floe(c,s,j,x,y)
  }
  igloo(c)
  iceEffects(c,s,i=>XY(i,t))
  for(const i of s.chicks){
    const [x,y]=XY(i,t)
    c.save();c.globalCompositeOperation='lighter'
    glow(c,x,y-29,54,'#ffee8c88')
    c.restore()
    penguin(c,x,y+7,.73,-1,i%7<3?1:-1,t)
    star(c,x+25,y-43,6+3*sin(t*4+i))
    star(c,x-21,y-54,5+2*cos(t*3+i))
  }
  if(s.splash&&s.attack>=0) {
    const [x,y]=XY(s.attack,t),p=s.splash/.87
    whale(c,x,y-78*sin(p*Math.PI),t,1,.97*(.5-p))
    for(let i=0;i<19;i++){
      const u=(1-p)*sin(i)*98
      circle(c,x+u,y-abs(cos(4*i))*73*sin(p*Math.PI),p*6,'#efffff')
    }
  }
  for(const [i,p] of s.p.entries()){
    const [u,v]=XY(p.from,t),[x,y]=XY(p.pos,t),phase=1-p.wait/p.span
    const h=mix(u,x,phase)+(s.p[1-i].pos===p.pos?(i?29:-29):0)
    const w=mix(v,y,phase)+14
    for(let j=p.bag.length-1;j>=0;j--) {
      const a=max(0,phase-.14*(j+1)*sin(phase*Math.PI))
      penguin(c,mix(u,x,a)-p.face*(36+j*26),mix(v,y,a)+16,.47,-1,p.face,t,18*sin(a*Math.PI))
    }
    penguin(c,h,w,.99,i,p.face,t,45*sin(phase*Math.PI))
    if(p.stun)star(c,h,w-103,9)
  }
  for(let i=0;i<75;i++){
    const x=(i*413+18*t)%1300-10,y=(i*71+29*t)%730-5
    circle(c,x,y,.8+i%3*.55,'#ffffff98')
  }
  if(!view.cover)hud(c,s,view)
  c.restore()
}
