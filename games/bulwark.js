import {TAU,rand,rng,clamp,mix,line,circle,rect,label,glow} from '../lib/kit.js'

export {pads, path, position, finish, cold, range, hud, magic, star}

export const meta={
  id:'bulwark',title:'Bramble Keep',genre:'Survival',color:'#a1e379',
  goal:'Build defenses on the stumps and keep the castle standing for five waves.',
  controls:'WASD moves. Tap Space near a stump to build or upgrade. Shift roots nearby goblins.',
  tip:'Blue towers slow groups. Root a slowed goblin to shatter the ice for extra damage. Gold towers hit hard.',
  target:3530
}
const PI=Math.PI,col=['#5ff5ff','#ff819b'],gold='#ffce56',ice='#77e9ff'
const pads=[[169,360],[409,365],[429,587],[451,184],[689,279],[693,462],[912,144],[961,332],[945,551]]
const cold=i=>i===1||i===4||i===8
const cost=2, spell=184, recharge=6.2, reach=84
const enemies=[10,14,18,21,23], speeds=[113,161,84,62], loss=[1,1,2,10]
const route=[[-45,223],[245,223],[288,273],[288,455],[339,507],[508,507],[563,457],[563,233],[617,180],[772,180],[830,232],[830,394],[881,447],[1084,447]]
const path=[],lengths=[0]
for(let i=0;i<route.length;i++) {
  const [x,y]=route[i]
  if(!i||i===route.length-1){path.push([x,y]);continue}
  const [a,b]=route[i-1],[u,v]=route[i+1]
  const k=37/Math.hypot(a-x,b-y),q=37/Math.hypot(u-x,v-y)
  for(let j=0;j<=5;j++) {
    const t=j/5
    path.push([x+(a-x)*k*(1-t)**2+(u-x)*q*t*t,y+(b-y)*k*(1-t)**2+(v-y)*q*t*t])
  }
}
for(let j=1;j<path.length;j++)lengths.push(lengths[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
const finish=lengths[lengths.length-1]
function position(q) {
  let lo=0,hi=path.length-1
  while(hi-lo>1){
    const m=(lo+hi)>>1
    if(lengths[m]<q)lo=m
    else hi=m
  }
  const t=(q-lengths[lo])/(lengths[hi]-lengths[lo])
  return [mix(path[lo][0],path[hi][0],t),mix(path[lo][1],path[hi][1],t)]
}
function wizard(i) {
  return {x:i?691:392,y:i?513:419,cash:4,near:i?5:1,face:i?-1:1,step:0,cool:0,
    cast:0,cx:0,cy:0,held:false,casting:false,note:'',hint:0}
}
export function create(seed,solo) {
  return {seed,solo,t:0,score:0,w:0,n:0,start:0,spawn:2.65,hp:12,hurt:0,kills:0,
    p:[wizard(0),wizard(1)],towers:pads.map(()=>({lv:0,wait:0,x:0,y:0,hit:0,build:0})),
    mobs:[],effects:[],income:0,auto:0}
}
function puff(s,x,y,k) {
  if(s.effects.length>=9)s.effects.shift()
  s.effects.push([x,y,s.t,k])
}
function summon(s) {
  const w=s.w,n=s.n++
  const k=w===4&&n===11?3:w>0&&n%6===4?2:rand(s)<.19+.047*w?1:0
  const h=Math.round((5+w*5.2)*[1,.66,2.4,12.8][k])
  s.mobs.push({q:0,h,m:h,k,v:Math.round(speeds[k]*(.89+rand(s)*.18+w*.048)),slow:0,root:0,hit:0})
  s.spawn+=([1.06,.88,.75,.65,.61][w])*(n%4===3?1.61:.8)
}
function build(s,p,i,fx) {
  const a=p.near,t=s.towers[a]
  if(!t || t.lv===3 || p.cash<cost){
    p.note=!t?'Find a stump':t.lv===3?'Max level':'Need 2 crystals';p.hint=.91
    fx('tick',.54,.4)
    return
  }
  t.lv++;p.cash-=cost;t.build=.53;t.wait=0
  p.hint=0
  puff(s,...pads[a],i)
  fx('bell',.83+t.lv*.24,.72)
}
function distance(x,y,xy){return Math.hypot(x-xy[0],y-xy[1])}
function bot(s,dt) {
  const p=s.p[1],plan=[4,5,7,6,8,1,4,5]
  s.auto=Math.max(0,s.auto-dt)
  const next=plan.find((j,i)=>s.towers[j].lv<(i<6?1:2))
  let [x,y]=[720,369]
  const rich=p.cash>=cost&&next!==undefined
  if(rich) [x,y]=pads[next]
  else if(s.mobs.length) [x,y]=position(s.mobs[0].q)
  const d=Math.max(14,Math.hypot(p.x-x,p.y-y))
  let count=0
  for(const e of s.mobs)if(distance(p.x,p.y,position(e.q))<spell)count+=e.k>=2||e.q>finish-162?3:1
  const press=rich&&d<38&&!s.auto
  if(press)s.auto=1.36
  return {x:(x-p.x)/d,y:(y-p.y)/d,ap:press,bp:count>=3}
}
function walk(s,i,u,dt,fx) {
  const p=s.p[i]
  const v=dt*316/Math.max(1,Math.hypot(u.x,u.y))
  p.x=clamp(p.x+u.x*v,49,1227);p.y=clamp(p.y+u.y*v,117,658)
  p.step+=v*Math.hypot(u.x,u.y)*.064
  if(Math.abs(u.x)>.1)p.face=Math.sign(u.x)
  p.cool=Math.max(0,p.cool-dt);p.cast=Math.max(0,p.cast-dt);p.hint=Math.max(0,p.hint-dt)
  p.near=pads.findIndex(xy=>distance(p.x,p.y,xy)<reach)
  if(u.ap||u.a&&!p.held)build(s,p,i,fx)
  if((u.bp||u.b&&!p.casting)&&p.cool<=0) {
    p.cool=recharge;p.cast=.71;p.cx=p.x;p.cy=p.y
    let shattered=0
    for(const e of s.mobs)if(e.h>0&&distance(p.x,p.y,position(e.q))<=spell){
      if(e.slow){
        // Spend the frost once, even when both mages cast on the same tick.
        e.slow=0;e.h-=3;shattered++
        puff(s,...position(e.q),3)
      }
      e.root=1.9;e.hit=.14;e.h-=4
    }
    if(shattered){
      p.note='Shatter ×'+shattered;p.hint=.92
      s.score+=10*shattered
      fx('gem',1.76,.49)
    }
    fx('splash',i?1.19:.84,.82)
  }
  p.held=!!u.a;p.casting=!!u.b
}
function fire(s,dt,fx) {
  const pos=s.mobs.map(e=>position(e.q))
  for(const [i,a] of s.towers.entries()){
    a.wait=Math.max(0,a.wait-dt);a.hit=Math.max(0,a.hit-dt);a.build=Math.max(0,a.build-dt)
    if(!a.lv||a.wait)continue
    const [x,y]=pads[i],frost=cold(i)
    const target=s.mobs.findIndex((e,j)=>e.h>0&&distance(x,y,pos[j])<range(a))
    if(target<0)continue
    a.x=pos[target][0];a.y=pos[target][1];a.hit=.142
    a.wait=(frost?.91:.63)-a.lv*.061
    if(frost) {
      for(let j=0;j<s.mobs.length;j++){
        if(distance(a.x,a.y,pos[j])>79)continue
        const e=s.mobs[j]
        e.h-=a.lv;e.hit=.095;e.slow=1.5+a.lv*.15
      }
    } else {
      const e=s.mobs[target]
      e.h-=a.lv+1;e.hit=.105
    }
    fx(frost?'pop':'tick',frost?1.42:1.22+a.lv*.18,.26)
  }
}
const range=a=>170+17*Math.max(1,a.lv)

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.hurt=Math.max(0,s.hurt-dt);s.income=Math.max(0,s.income-dt)
  while(s.effects.length&&s.t-s.effects[0][2]>.65)s.effects.shift()
  s.spawn-=dt
  if(s.n<enemies[s.w]&&s.spawn<=0)summon(s)
  walk(s,0,inputs[0],dt,fx)
  walk(s,1,s.solo?bot(s,dt):inputs[1],dt,fx)
  for(const e of s.mobs) {
    e.hit=Math.max(0,e.hit-dt);e.root=Math.max(0,e.root-dt);e.slow=Math.max(0,e.slow-dt)
    e.q+=e.v*dt*(e.root?0:e.slow?.58:1)
  }
  s.mobs.sort((a,b)=>b.q-a.q)
  fire(s,dt,fx)
  for(let j=s.mobs.length-1;j>=0;j--){
    const e=s.mobs[j]
    if(e.h<=0) {
      s.kills++;s.score+=[30,25,65,350][e.k]+(e.root?10:0)
      if(s.kills%5===0){
        for(const p of s.p)p.cash++
        s.income=.71;fx('gem',1.37,.65)
      }
      puff(s,...position(e.q),2)
      fx('pop',e.k===3?.49:1.1+e.k*.18,.51)
    }else if(e.q>=finish){
      s.hurt=.4;s.hp=Math.max(0,s.hp-loss[e.k]);fx('boom',.62,.72)
    }else continue
    s.mobs.splice(j,1)
  }
  if(!s.hp) {
    s.end={win:false,title:'Gate overrun',detail:`Your mages stopped ${s.kills} goblins before the keep fell in wave ${s.w+1}.`}
  } else if(s.n===enemies[s.w]) {
    if(s.w===4&&!s.mobs.length) {
      s.score+=s.hp*40+Math.floor(Math.max(0,120-s.t)*8)
      s.end={win:true,title:'Keep defended!',detail:`The gate survived five waves with ${s.hp} of 12 hearts remaining.`}
    } else if(s.w<4 && (!s.mobs.length || s.t-s.start>20)) {
      s.n=0;s.start=s.t;s.w++;s.spawn=2.4
      for(const p of s.p)p.cash++
      s.income=.75;fx('bell',1.31,.74)
    }
  }
}

let grove
function oval(c,x,y,w,h,hue,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=hue;c.fill()
}
function shape(c,hue,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=hue;c.fill()
}
function wash(c,x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
  return g
}
function star(c,x,y,r,hue) {
  shape(c,hue,x-r,y,x-r*.2,y-r*.2,x,y-1.4*r,x+r*.2,y-r*.2,x+r,y,x+r*.2,y+r*.2,x,y+1.4*r,x-r*.2,y+r*.2)
}
function gem(c,x,y,r,hue) {
  shape(c,'#2d2843',x-r-2,y,x,y-r*1.4-2,x+r+2,y,x,y+r*1.4+2)
  shape(c,hue,x-r,y,x,y-r*1.4,x+r,y,x,y+r*1.4)
  shape(c,'#ffffffbb',x-r,y,x,y-r*1.4,x,y)
  shape(c,'#32195263',x,y,x+r,y,x,y+r*1.4)
}
function tree(c,x,y,z,r) {
  c.save();c.translate(x,y);c.scale(z,z)
  oval(c,12,3,46,17,'#193b334c')
  rect(c,-9,-42,18,42,'#704939',5)
  shape(c,'#412d2e',-10,-21,-18,3,5,-2,18,1,7,-17)
  const hue=r(),light=hue<.32?'#bed944':hue<.7?'#7fc84a':'#54b762'
  if(hue<.44) {
    for(let i=0;i<3;i++){
      const h=-15-i*22,w=42-5*i
      shape(c,'#164336',-w,h+2,-w*.5,h+5,0,h+8,w,h,0,h-61)
      shape(c,i===1?'#34834b':'#237052',-w,h-4,w-5,h-7,0,h-62)
      shape(c,light,-w,h-4,0,h-62,-4,h-24,-14,h-17,-18,h-23)
      shape(c,'#1d5140',0,h-25,13,h-12,25,h-16,34,h-9,15,h-32)
    }
  }else{
    circle(c,2,-54,44,'#164f3b')
    for(const [u,v,w] of [[-26,-41,21],[21,-43,24],[25,-68,25],[-18,-73,31],[3,-85,27],[0,-52,26]]){
      circle(c,u,v,w,'#277249')
      circle(c,u-3,v-8,w*.9,'#41944a')
      oval(c,u-9,v-16,w*.62,w*.42,light,-.42)
    }
  }
  c.restore()
}
function fort(c) {
  c.save();c.translate(1122,436)
  oval(c,8,6,138,60,'#17433168')
  const block=(x,y,w,h)=>{
    rect(c,x-3,y-3,w+6,h+8,'#423947',4)
    rect(c,x,y,w,h,wash(c,x,y,w,0,'#e3ba98','#fff1ca','#bb8d83','#896d71'),3)
    for(let j=1;j<h/17;j++){
      rect(c,x,y+j*17,w,2,'#664f5c63')
      for(let k=11+j%2*14;k<w-2;k+=30)rect(c,x+k,y+j*17-16,2,16,'#6c565d57')
    }
  }
  function turret(x,y,w,h) {
    block(x-w,y,w*2,h)
    rect(c,x-w-6,y-8,w*2+12,18,'#72545a',4)
    rect(c,x-w-6,y-9,w*2+12,8,'#ffe2ad',4)
    for(let j=-1;j<=1;j++)rect(c,x+18*j-5,y+23,9,25,'#49354a',4)
    const top=y-w*2.7
    line(c,x,top-31,x,top+18,'#653e37',4)
    shape(c,'#ee3e65',x,top-31,x+44,top-19,x+27,top-11,x+43,top-6,x,top-8)
    shape(c,'#381e44',x-w-14,y,x,top-12,x+w+15,y)
    shape(c,'#2a5476',x-w-9,y-4,x,top-5,x+w+8,y-4)
    shape(c,'#45acc2',x-w-8,y-4,x,top-4,x-6,y-4)
    shape(c,'#276a96',x+10,y-4,x,top-2,x+w+6,y-4)
    for(let j=1;j<4;j++) {
      const t=j/4,d=(w+11)*t,v=mix(top,y,t)
      line(c,x-d,v,x+d,v,'#24465b',3)
      line(c,x-d,v-2,x,v-2,'#82d1d0',2)
    }
    circle(c,x,top-7,6,gold)
  }
  turret(30,-183,40,148)
  turret(94,-93,26,122)
  block(-76,-118,144,139)
  for(let j=-74;j<66;j+=25)block(j,-135,14,20)
  turret(-71,-95,25,113)
  turret(67,-86,23,117)
  rect(c,-36,-79,78,110,'#543645',34);rect(c,-29,-72,64,100,'#261e34',30)
  rect(c,-23,-62,53,94,'#87503d',25)
  for(let j=-13;j<30;j+=11)line(c,j,-50,j,23,'#623435',3)
  rect(c,-21,-35,49,5,'#413241');rect(c,-21,3,49,5,'#413241')
  circle(c,5,-15,6,gold,'#422844',3)
  shape(c,'#c93558',-14,-118,24,-118,24,-88,5,-76,-14,-88)
  star(c,5,-100,10,'#fff5ab')
  c.restore()
}
function meadow(c) {
  const r=rng(19278)
  rect(c,0,0,1280,720,wash(c,0,0,125,740,'#327845','#8ebc4b','#a2cd56','#408f51'))
  for(let j=0;j<304;j++){
    const x=r()*1280,y=r()*720
    oval(c,x,y,26+r()*65,10+r()*27,j%3?'#e1f26520':'#2070381e')
  }
  for(let j=0;j<1900;j++){
    const x=r()*1280,y=r()*720
    shape(c,j%3?'#29693743':'#efffa857',x-6,y-7,x,y-1,x+5,y-8,x+3,y,x-2,y)
    if(j%11===0){
      circle(c,x,y,3,j%2?'#fffabd':'#ffbd85')
      circle(c,x+5,y+5,2,'#fff9b0')
    }
  }
  for(const [width,color] of [[92,'#557449'],[82,'#bb9551'],[76,'#e8c875'],[71,'#e6b56a']]){
    c.beginPath()
    for(const [x,y]of path)c.lineTo(x,y)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  for(let i=0;i<920;i++){
    const q=r()*finish,[x,y]=position(q),[u,v]=position(q+1),d=(r()-.5)*76
    oval(c,x+(v-y)*d,y-(u-x)*d,1+r()*6,1+r()*3,i%3?'#a7693a45':'#ffe78baf')
  }
  for(const [w,hue]of [[69,'#466b42'],[59,'#a09463'],[53,'#a4f5cb'],[44,'#4cbfbb'],[25,'#2c9ca5']]){
    c.beginPath()
    for(let y=-6;y<744;y+=7)c.lineTo(75+Math.sin(y*.017)*18,y)
    c.lineWidth=w;c.strokeStyle=hue;c.stroke()
  }
  for(let i=0;i<95;i++) {
    const y=r()*720,x=75+Math.sin(y*.017)*18+(r()-.5)*34
    line(c,x,y,x+2,y+8,'#dafff377',2)
  }
  for(let x=6;x<123;x+=15){
    rect(c,x,178,16,93,'#663e30',3)
    rect(c,x+1,178,13,87,'#bc733f',3)
    rect(c,x+3,179,3,85,'#e4a052')
  }
  for(const y of [179,266]){
    line(c,1,y,126,y,'#693527',6)
    for(const x of [11,112])circle(c,x,y,9,'#b87540','#734232',4)
  }
  for(const j of [0,1])for(let x=-20;x<1330;x+=36+r()*32) {
    tree(c,x,55+j*55+r()*31,.75+r()*.45,r)
    tree(c,x,707+j*48+r()*61,.74+r()*.64,r)
  }
  for(const [x,y,z] of [[-6,383,1],[181,509,.84],[192,582,1.12],[201,140,.87],[1034,212,1.02],[1195,152,.85],[1261,269,1.24],[1262,393,1.15],[1210,579,1],[1162,610,.81],[1102,618,1.05],[32,618,1.44],[343,164,.78],[575,656,.84]])tree(c,x,y,z,r)
  for(const [x,y] of [[211,431],[144,568],[335,163],[766,591],[522,605],[1012,547],[934,224]]){
    for(let j=0;j<3;j++) {
      const u=x+j*10,v=y+Math.cos(j*3)*4
      rect(c,u-2,v-6,5,11,'#fff0be',2)
      oval(c,u,v-7,8,5,'#d84340')
      circle(c,u-2,v-8,2,'#fff2c2')
    }
  }
  fort(c)
  const vignette=c.createRadialGradient(640,360,355,640,360,760)
  vignette.addColorStop(0,'#1a413200');vignette.addColorStop(1,'#07382fa1')
  rect(c,0,0,1280,720,vignette)
}
function background(c) {
  if(!grove){
    const bg=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(!bg){meadow(c);return}
    bg.width=1280;bg.height=720
    const g=bg.getContext('2d');g.lineCap='round';g.lineJoin='round';meadow(g)
    grove=bg
  }
  c.drawImage(grove,0,0)
}
function tower(c,a,i,t,z) {
  const [x,y]=pads[i],frost=cold(i),hue=frost?ice:gold
  c.save();c.translate(x,y);c.scale(z,z)
  oval(c,4,7,40,18,'#18382969')
  oval(c,0,3,34,23,'#552f2c')
  rect(c,-33,-8,66,18,'#754632',6)
  for(let j=-23;j<=23;j+=10)line(c,j,-2,j,12,'#4e3224',3)
  oval(c,0,-7,34,21,'#f8bf69')
  oval(c,0,-7,30,17,'#a66539')
  oval(c,0,-7,27,14,'#df9f54')
  if(!a.lv){
    oval(c,0,-8,23,14,'#493c39')
    line(c,-9,-8,9,-8,hue,5);line(c,0,-16,0,0,hue,5)
  }else {
    const h=31+a.lv*9
    rect(c,-23,-h,46,h+3,'#42333a',7)
    rect(c,-20,-h+3,40,h-4,wash(c,-20,0,40,0,'#c68456','#fff0b4','#bc8858','#785247'),5)
    for(let j=12;j<h-4;j+=12)rect(c,-20,-j,40,2,'#735144a4')
    rect(c,-26,-h-7,52,14,'#5e3b39',4)
    rect(c,-24,-h-7,48,8,hue,3)
    if(frost){
      for(const sign of [-1,1])shape(c,'#2c6d88',sign*25,-h-3,sign*24,-h-30,sign*9,-h-3)
      glow(c,0,-h-22,39,'#74fcffb2')
      gem(c,0,-h-22+Math.sin(t*4+i)*3,14,hue)
    }else{
      shape(c,'#622d37',-31,-h-7,0,-h-41,31,-h-7)
      shape(c,'#c94c36',-26,-h-9,0,-h-36,23,-h-9)
      shape(c,'#ff9046',-26,-h-9,0,-h-36,0,-h-9)
      circle(c,0,-h-34,6,gold)
      rect(c,-6,-h+8,12,19,'#512e31',6)
      rect(c,-3,-h+11,6,13,'#ffcc59',3)
    }
    rect(c,-20,1,40,13,'#38293b',5)
    for(let j=0;j<3;j++)circle(c,-12+j*12,7,4,a.lv>j?hue:'#76635a')
  }
  c.restore()
}
function mage(c,p,i,t,z) {
  const hue=col[i],edge='#33223a',dark=i?'#ba3459':'#08709a'
  c.save();c.translate(p.x,p.y);c.scale(p.face*z,z)
  oval(c,1,1,29,11,'#1c3d3380')
  for(const m of [-1,1])oval(c,m*9,-5+m*Math.sin(p.step)*4,8,8,edge)
  c.translate(0,-Math.abs(Math.sin(p.step))*3+Math.sin(t*4+i)*1.7)
  shape(c,edge,-13,-39,-25,-7,-4,-3,24,-8,10,-37)
  shape(c,dark,-10,-37,-21,-10,2,-6,20,-11,8,-37)
  shape(c,hue,-3,-34,-4,-9,13,-10,8,-30)
  oval(c,0,-39,22,20,edge)
  oval(c,0,-39,20,17,hue)
  oval(c,3,-36,17,13,'#241f37')
  for(const m of [-1,1])oval(c,4+m*7,-36,2.8,5,'#fff6be')
  shape(c,edge,-25,-50,-15,-63,-19,-79,3,-72,24,-49)
  shape(c,dark,-21,-50,-12,-63,-16,-75,2,-69,20,-50)
  shape(c,hue,-19,-50,-12,-63,-15,-74,-3,-66,4,-50)
  oval(c,0,-51,30,7,edge);oval(c,0,-53,27,5,hue)
  star(c,9,-57,6,gold)
  line(c,20,-4,30,-49,edge,7);line(c,20,-6,30,-48,'#f6bd69',3)
  circle(c,24,-21,6,hue,edge,2)
  glow(c,30,-51,20,hue+'b9');gem(c,30,-52,7,hue)
  c.restore()
}
function goblin(c,e,t,z,cover) {
  const [x,y]=position(e.q)
  const k=e.k,hue=e.hit?'#fff0bc':['#8ece44','#f09745','#ba7bc4','#7665bb'][k]
  const edge='#432437',sz=z*[1,.88,1.22,1.96][k]
  c.save();c.translate(x,y);c.scale(sz,sz)
  oval(c,1,1,22,8,'#52373465')
  const step=e.root?0:Math.sin(e.q*.14)*3
  for(const m of [-1,1])oval(c,m*9,-4+step*m,7,6,edge)
  c.translate(0,-Math.abs(step))
  rect(c,-15,-26,31,20,edge,8);rect(c,-12,-25,25,15,k>1?'#736483':'#bf5436',6)
  for(const m of [-1,1]){
    shape(c,edge,8*m,-38,27*m,-43,21*m,-27,9*m,-23)
    shape(c,hue,11*m,-36,24*m,-39,18*m,-30,8*m,-26)
  }
  oval(c,0,-31,18,15,edge);oval(c,0,-32,16,12,hue)
  for(const m of [-1,1]) {
    shape(c,edge,2*m,-33,12*m,-37,10*m,-29,5*m,-29)
    circle(c,7*m,-32,2.1,'#ffde76')
    shape(c,'#fff6cc',10*m,-23,6*m,-23,9*m,-29)
  }
  if(k>=2){
    shape(c,edge,-18,-33,-16,-48,0,-55,16,-48,18,-33,0,-38)
    shape(c,'#79638f',-15,-37,-13,-46,0,-52,13,-46,15,-37,0,-42)
    for(const m of [-1,1])shape(c,'#fff4c9',11*m,-45,24*m,-55,22*m,-43,14*m,-39)
    gem(c,0,-46,5,k===3?'#ff536e':gold)
  }
  if(e.root){
    for(let j=0;j<3;j++)line(c,-19,-4-j*5,17,-14-j*4,'#35793c',4)
    star(c,14,-18,6,'#b1fe60')
  } else if(e.slow)star(c,-18,-23,8,'#98feff')
  if(!cover) {
    const yy=k>1?-61:-51
    rect(c,-17,yy,34,6,'#462d2b',3)
    rect(c,-16,yy+1,32*e.h/e.m,4,e.slow?ice:'#f66154',2)
  }
  c.restore()
}
function magic(c,p,i,t) {
  const f=1-p.cast/.71,x=p.cx,y=p.cy,r=spell*Math.min(1,f*3),hue=col[i]
  c.save();c.globalAlpha=1-f
  circle(c,x,y,r,hue+'41',hue,4)
  for(let j=0;j<17;j++) {
    const a=j*TAU/17+t*.43,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
    star(c,u,v,9,j%2?hue:'#afff55')
    oval(c,u,v-12,12,5,'#86ff73',a+f)
  }
  c.restore()
}
function hud(c,s,view) {
  rect(c,18,16,333,56,'#182f31ee',17)
  label(c,'WAVE '+(s.w+1)+' / 5',92,44,20,'#fff6d1')
  line(c,164,28,164,60,'#698068',2)
  circle(c,192,40,8,'#ff777a');circle(c,204,40,8,'#ff777a')
  shape(c,'#ff777a',184,42,198,57,212,42)
  label(c,s.hp+' / 12',275,44,22,s.hp<5?'#ffaaa7':'#fff6d1')
  const overlap=Math.abs(s.p[0].x-s.p[1].x)<152&&Math.abs(s.p[0].y-s.p[1].y)<30
  for(let i=0;i<2;i++) {
    const p=s.p[i],x=846+i*132,hue=col[i],tag=s.solo&&i?'CPU':'P'+(i+1)
    rect(c,x,16,121,56,'#182f31ee',16)
    label(c,tag,x+28,39,16,hue)
    gem(c,x+63,39,8,'#cf9bff')
    label(c,p.cash,x+93,39,20,s.income?'#fcffaf':'#fff9d8')
    rect(c,x+12,57,97,6,'#535760',3)
    rect(c,x+12,57,97*(1-p.cool/recharge),6,hue,3)
    const near=p.near>=0,lv=near?s.towers[p.near].lv:0
    const hint=near&&lv<3&&!(s.solo&&i)
    const key=view.local&&i?'Enter':'Space'
    const message=p.hint?p.note:hint?key+(lv?' • Upgrade 2':' • Build 2'):tag
    const w=message.length>3?142:44
    const u=clamp(p.x,w/2+4,1276-w/2),v=overlap&&i?Math.max(s.p[0].y,p.y)+54:p.y+25
    rect(c,u-w/2,v-12,w,25,'#14182bed',9);label(c,message,u,v,14,hue)
    if(p.cool>0)rect(c,u-w*.42,v+10,w*.84*(1-p.cool/recharge),3,hue,1.5)
  }
  if(s.t-s.start<2.32&&!s.p.some(p=>p.y>586&&Math.abs(p.x-640)<239)){
    rect(c,482,655,316,43,'#152a30ef',17)
    label(c,s.w===0?'Build on the glowing stumps':s.w===4?'Final wave  •  Ogre king':'Wave '+(s.w+1)+'  •  +1 crystal',640,677,19,'#fff1a9')
  }
}
export function draw(c,s,view) {
  const cover=view.cover,t=cover?1.8:s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  background(c)
  for(let j=0;j<28;j++){
    const x=(j*103.7+t*8)%1280,y=(j*181.4+12*Math.sin(j+t))%720
    star(c,x,y,2+1.5*Math.sin(t*2+j),'#fffdb4be')
  }
  if(s.hurt)glow(c,1117,417,173,'#ff4b45ae')
  if(!cover)for(const [i,p] of s.p.entries()){
    if(p.cast)magic(c,p,i,t)
    if(p.near>=0&&!(s.solo&&i)) {
      const [x,y]=pads[p.near]
      circle(c,x,y,range(s.towers[p.near]),col[i]+'15',col[i]+'b0',1.6)
      oval(c,x,y,43,27,col[i]+'a6')
    }
  }
  for(let j=0;j<9;j++)tower(c,cover?{lv:[2,2,0,1,3,2,0,3,1][j]}:s.towers[j],j,t,cover?1.24:1)
  if(cover) {
    for(const [q,k] of [[198,0],[298,1],[423,2],[542,0],[682,1],[908,3],[1132,0],[1339,2],[1550,0]])goblin(c,{q,k},t,1.32,true)
    mage(c,{...wizard(0),x:366,y:507},0,t,1.81)
    mage(c,{...wizard(1),x:751,y:428},1,t,1.83)
  } else {
    for(const e of s.mobs)goblin(c,e,t,1,false)
    const [a,b]=s.p
    const spread=Math.max(0,55-Math.abs(a.x-b.x))*.5*Math.max(0,1-Math.abs(a.y-b.y)/69)
    for(const [i,p]of s.p.entries()){
      const dx=(a.x<=b.x?1:-1)*(i?1:-1)*spread
      mage(c,dx?{...p,x:clamp(p.x+dx,32,1248)}:p,i,t,1)
    }
  }
  for(const [i,a]of s.towers.entries()) {
    const target=cover?[null,423,null,null,908,null,null,1550,null][i]:0
    if(cover?!target:!a.hit)continue
    const [x,y]=pads[i],hue=cold(i)?ice:gold
    const [u,v]=cover?position(target):[a.x,a.y]
    c.save();c.globalAlpha=cover?.92:a.hit/.142
    line(c,x,y-(cover?96:61+a.lv*9),u,v-28,hue+'63',9)
    line(c,x,y-(cover?96:61+a.lv*9),u,v-28,hue,4)
    star(c,u,v-28,14,'#ffffdf')
    glow(c,u,v-28,40,hue+'be')
    c.restore()
  }
  if(!cover) {
    for(const [x,y,at,k]of s.effects) {
      const f=(t-at)/.65
      for(let j=0;j<12;j++) {
        const dx=Math.cos(j*2.4)*f*50,dy=Math.sin(j*2.4)*f*31-f*37
        star(c,x+dx,y+dy-25,7*(1-f),j%2?'#fff4c2':k===3?ice:col[k]||gold)
      }
    }
    hud(c,s,view)
  }
  c.restore()
}
