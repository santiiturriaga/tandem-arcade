import { TAU, clamp, rand, rng, line, circle, rect, glow, label } from '../lib/kit.js'

export const meta={
  id:'bounce',title:'Bounce Brigade',genre:'Action',color:'#41ebff',
  goal:'Break three neon walls. Lose a battery when the last ball drops.',
  controls:'A/D moves on your half. Tap Space just before a catch to smash through bricks. Shift dashes.',
  tip:'Smash together to bridge the gap between paddles for one catch. Two relay returns power the safety net.',
  target:27500
}
const left=46,right=1234,roof=77,deck=542,radius=15,span=right-left-radius*2
const colors=['#54faff','#ff83ae'],ink='#160e39',lemon='#fff899'
const tiles=['#ff4f97','#ff8b46','#ffda35','#61f187','#21e4fa','#6684ff','#bd68ff']
const drops=['','#83ffad','#ffdb5d','#df9dff']
const layouts=[
  ['0111111111110','1111111111111','1110111110111','0111111111110','0011101011100'],
  ['0010000000100','0001111111000','0011111111100','0110111110110','1111111111111','1011000001101'],
  ['1110001000111','1111011101111','0111111111110','1101111111011','0110111110110','0011011101100']
]
const bx=j=>124+86*(j%13),by=j=>124+40*Math.floor(j/13)
const halfWidth=s=>94+45*clamp(Math.min(10-s.wide,s.wide)*5,0,1)
const factor=s=>1+Math.floor(Math.min(24,s.chain)/6)
const speed=s=>Math.min(630,407+s.wall*59+Math.max(0,s.t-6)*1.3)
const hasSide=(x,i)=>i?x>=640:x<=640
const robot=x=>({x,v:0,charge:0,fire:0,dash:0,cool:0,hop:0,happy:0,hits:0})
function fill(s) {
  const mask=layouts[s.wall].join('')
  s.blocks=Array(mask.length).fill(0)
  const shift=Math.floor(rand(s)*3)
  s.left=0
  for(let j=0;j<mask.length;j++){
    if(mask[j]==='0')continue
    const row=Math.floor(j/13),side=Math.abs(j%13-6)
    const k=(row+Math.floor(side/2)+shift+s.wall*2)%7
    const power=(s.left++%8===4)?1+Math.floor(rand(s)*3):0
    s.blocks[j]=k+1+10*power
  }
  s.total=s.left
}
export function create(seed,solo) {
  const s={seed,solo,t:0,tick:0,score:0,wall:0,lives:5,wide:0,chain:0,clock:0,best:0,
    bridge:0,serve:1.1,pass:0,net:0,saves:0,p:[robot(343),robot(937)],balls:[],loot:[],effects:[],cleared:0}
  fill(s)
  return s
}
function effect(s,x,y,color,text='',size=1){
  if(s.effects.length===13)s.effects.shift()
  s.effects.push([Math.round(x),Math.round(y),s.t,color,text,size])
}
function launch(s,i) {
  if(s.balls.length>=4)return
  const a=(i?-1:1)*(.165+rand(s)*.24)
  s.balls.push({x:s.p[i].x,y:deck-radius,vx:Math.sin(a)*speed(s),vy:-Math.cos(a)*speed(s),i,heat:0,misses:0,trail:[]})
  s.p[i].hop=.23
}
// Fold side-wall reflections into the same prediction for the bot and the landing guides.
function landing(b) {
  const x=b.x+b.vx*(deck-radius-b.y)/b.vy-left-radius
  const folded=(x%(2*span)+2*span)%(2*span)
  return left+radius+Math.min(folded,span*2-folded)
}
function partner(s) {
  const p=s.p[1]
  let dest=935,time=10
  for(const b of s.balls) {
    if(b.vy<=0||b.y>deck-radius)continue
    const t=(deck-radius-b.y)/b.vy,x=landing(b)
    if(x>=640&&t<time){
      time=t;dest=x+Math.sin(s.t*2.8)*36
    }
  }
  if(time===10){
    const capsule=s.loot.find(a=>a.x>=640)
    if(capsule)dest=capsule.x
  }
  const dx=dest-p.x
  // The partner follows up a player's smash with its own charged return.
  return {x:clamp(dx/50,-.48,.48),ap:s.p[0].charge>0||time<.16&&p.hits%3===1&&s.p[0].fire>0}
}
function move(s,u,i,dt,fx) {
  const p=s.p[i]
  for(const k of ['charge','fire','dash','cool','hop','happy'])p[k]=Math.max(0,p[k]-dt)
  if(u.ap&&!p.fire) {
    p.fire=1.28;p.charge=.4
    fx('hum',i?1.75:1.35,.4)
  }
  if(u.bp&&!p.cool){
    let dir=Math.sign(u.x)
    if(!dir){
      const target=s.balls.filter(b=>b.vy>0&&b.y<deck&&hasSide(landing(b),i)).sort((a,b)=>b.y-a.y)[0]
      dir=Math.sign((target?landing(target):i?937:343)-p.x)||(i?-1:1)
    }
    p.v=dir*1280;p.cool=1.54;p.dash=.124
    fx('dash',i?1.4:1,.62)
  }
  if(!p.dash)p.v+=(u.x*710-p.v)*Math.min(1,dt*28)
  const clearance=halfWidth(s)+3
  p.x=clamp(p.x+dt*p.v,(i?640:left)+clearance,(i?right:640)-clearance)
}
function steer(s,b,angle,strong){
  // Break repeated paths through an empty part of the wall.
  const assist=s.left<=7||b.misses>=2
  if(!strong&&!assist)return angle
  let best=assist?Infinity:.48,aim=angle
  for(let j=0;j<s.blocks.length;j++)if(s.blocks[j]){
    const a=Math.atan2(bx(j)-b.x,b.y-by(j))
    const cost=Math.abs(angle-a)+Math.abs(a)*.2
    if(cost<best){best=cost;aim=a}
  }
  return clamp(aim,-1.32,1.32)
}
function bounce(s,b,i,fx){
  const p=s.p[i],strong=p.charge>0,relay=b.i!==i
  p.hop=.25;p.happy=.54;p.hits++
  b.y=deck-radius
  const offset=clamp((b.x-p.x)/halfWidth(s),-1,1)
  let aim=.92*offset+.18*clamp(p.v/710,-1,1)
  if(Math.abs(aim)<.16)aim=(aim?Math.sign(aim):i?-1:1)*.16
  aim=steer(s,b,aim,strong)
  const v=speed(s)*(strong?1.23:1)
  b.vx=Math.sin(aim)*v;b.vy=-Math.cos(aim)*v
  // A capsule can light a falling ball just before a catch.
  b.i=i;b.heat=Math.max(b.heat,strong?3:0)
  if(relay){
    s.chain+=2;s.clock=3.75;s.pass++
    if(s.net<2&&++s.net===2){
      effect(s,640,606,lemon,'NET ONLINE!',1.35)
      fx('keys',1.76,.65)
    }
    s.best=Math.max(s.best,s.chain)
  }
  b.misses++
  effect(s,b.x,deck-12,strong?lemon:colors[i],relay?'RELAY +2':strong?'SMASH!':'',strong?1.5:.78)
  fx(strong?'laser':relay?'bell':'jump',i?1.34:1,.76)
}
function collide(s,b,fx){
  const row=Math.round((b.y-124)/40),col=Math.round((b.x-124)/86)
  for(let y=Math.max(0,row-1);y<=Math.min(s.blocks.length/13-1,row+1);y++)
    for(let x=Math.max(0,col-1);x<=Math.min(12,col+1);x++){
      const j=y*13+x,n=s.blocks[j]
      if(!n)continue
      const cx=bx(j),cy=by(j),dx=b.x-clamp(b.x,cx-40,cx+40),dy=b.y-clamp(b.y,cy-17,cy+17)
      const d=Math.hypot(dx,dy)
      if(d>radius)continue
      const nx=d?dx/d:0,ny=d?dy/d:-Math.sign(b.vy)
      const dot=b.vx*nx+b.vy*ny
      if(dot>=0)continue
      s.blocks[j]=0;s.left--;s.cleared++;b.misses=0
      s.chain++;s.clock=3.75;s.best=Math.max(s.best,s.chain)
      const power=Math.floor(n/10),pts=(power?65:40)*factor(s)
      s.score+=pts
      if(power)s.loot.push({x:cx,y:cy,k:power})
      effect(s,cx,cy,tiles[n%10-1],s.chain%6===0?'×'+factor(s):'',power?1.5:1)
      fx('pop',.97+.11*(s.chain%8),.79)
      if(b.heat>0){b.heat--;continue}
      // Reflect against the rounded contact normal and keep glancing shots in play.
      b.x+=nx*(radius-d);b.y+=ny*(radius-d)
      const vx=b.vx-2*dot*nx,vy=b.vy-2*dot*ny,v=speed(s)
      const a=clamp(Math.atan2(vx,Math.abs(vy)),-1.06,1.06)
      b.vx=v*Math.sin(a);b.vy=(vy<0?-1:1)*v*Math.cos(a)
      return
    }
}
function flight(s,b,dt,fx) {
  if(!(s.tick%3)){
    b.trail.push(Math.round(b.x),Math.round(b.y))
    if(b.trail.length>16)b.trail.splice(0,2)
  }
  const prev=b.y
  b.x+=b.vx*dt;b.y+=b.vy*dt
  if(b.x<left+radius||b.x>right-radius){
    b.x=clamp(b.x,left+radius,right-radius);b.vx*=-1
    fx('tick',1.24,.5)
  }
  if(b.y<roof+radius){b.y=roof+radius;b.vy=Math.abs(b.vy);b.heat=0;fx('tick',1.74,.5)}
  if(b.y<360)collide(s,b,fx)
  if(prev<=deck-radius&&b.y>=deck-radius&&b.vy>0){
    const i=Math.abs(s.p[0].x-b.x)<=Math.abs(s.p[1].x-b.x)?0:1
    if(Math.abs(s.p[i].x-b.x)<=halfWidth(s)+radius*.8)bounce(s,b,i,fx)
    else if(s.bridge&&b.x>s.p[0].x&&b.x<s.p[1].x){
      // A connected pair can cover the middle while chasing capsules on the wings.
      s.bridge=0
      b.y=deck-radius
      const angle=steer(s,b,(640-b.x)*.0015,true)
      b.vx=speed(s)*Math.sin(angle);b.vy=-speed(s)*Math.cos(angle)
      b.heat=Math.max(b.heat,3)
      effect(s,b.x,deck-12,lemon,'BRIDGE SAVE!',1.35)
      fx('laser',1.66,.67)
    }
  }
  // A net is shared across all active balls. Spend it only below the paddles.
  if(s.net===2&&b.vy>0&&b.y>=616){
    s.net=0;s.saves++;b.y=616
    const angle=steer(s,b,(640-b.x)*.0012,true)
    b.vx=speed(s)*Math.sin(angle);b.vy=-speed(s)*Math.cos(angle)
    b.heat=Math.max(1,b.heat)
    effect(s,b.x,609,lemon,'NET SAVE!',1.7)
    fx('laser',1.45,.7)
  }
  return b.y<704
}
function powerups(s,dt,fx){
  for(let j=s.loot.length-1;j>=0;j--){
    const a=s.loot[j]
    a.y+=193*dt
    if(a.y<deck-18)continue
    if(s.p.some(p=>Math.abs(p.x-a.x)<=halfWidth(s)+14)){
      if(a.k===1)s.wide=s.wide>.2?9.8:10
      if(a.k===2){launch(s,0);launch(s,1)}
      if(a.k===3)for(const b of s.balls)b.heat=5
      s.score+=100
      effect(s,a.x,deck-21,drops[a.k],['','WIDE!','MULTIBALL!','PIERCE!'][a.k],1.5)
      fx('gem',1.31,.92)
    }
    s.loot.splice(j,1)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  s.tick++
  while(s.effects.length&&s.t-s.effects[0][2]>.61)s.effects.shift()
  s.wide=Math.max(0,s.wide-dt)
  s.clock=Math.max(0,s.clock-dt)
  if(!s.clock)s.chain=0
  move(s,inputs[0],0,dt,fx)
  move(s,s.solo?partner(s):inputs[1],1,dt,fx)
  s.bridge=Math.max(0,s.bridge-dt)
  if(!s.serve&&s.p.some(p=>p.charge===.4)&&s.p.every(p=>p.charge>0)){
    s.bridge=.85
    fx('keys',1.5,.55)
  }
  if(s.serve>0) {
    s.bridge=0
    s.serve=Math.max(0,s.serve-dt)
    if(!s.serve){launch(s,0);launch(s,1);fx('jump',1.16,.83)}
    return
  }
  for(let j=s.balls.length-1;j>=0;j--){
    const b=s.balls[j]
    if(flight(s,b,dt,fx))continue
    s.balls.splice(j,1)
    s.chain=Math.floor(s.chain*.48)
    effect(s,b.x,688,colors[b.i])
    fx('hit',.65,.58)
  }
  powerups(s,dt,fx)
  if(!s.left) {
    s.score+=350*s.lives
    if(s.wall===2){
      s.end={win:true,title:'Neon knockout!',detail:`All three walls down with ${s.pass} relay returns and a best combo of ${s.best}.`}
      return
    }
    s.lives=Math.min(5,s.lives+1)
    s.wall++;fill(s)
    s.balls=[];s.loot=[];s.serve=1.45
    effect(s,640,446,lemon,'WALL CLEAR!',1.65)
    fx('bell',1.67,1)
  }else if(!s.balls.length) {
    s.lives--;s.loot=[];s.serve=1.3;s.chain=0;s.clock=0
    fx('boom',.86,.66)
    if(!s.lives)s.end={win:false,title:'Batteries empty',detail:`You broke ${s.cleared} bricks and made ${s.pass} relay returns.`}
  }
}

function wash(c,x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function path(c,color,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
function oval(c,x,y,w,h,hue,a=0) {
  c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=hue;c.fill()
}
function star(c,x,y,r,hue){
  path(c,hue,x-r,y,x-.2*r,y-.21*r,x,y-r*1.44,x+.2*r,y-.21*r,x+r,y,x+.2*r,y+.21*r,x,y+r*1.44,x-.2*r,y+.21*r)
}
function wheel(c){
  const x=640,y=508
  for(const d of [-1,1]){
    line(c,x,y,x+d*82,y+151,'#472574',14)
    line(c,x,y,x+d*82,y+151,'#db73d2',3)
  }
  for(const r of [60,122,137])circle(c,x,y,r,null,'#d660c2',r===122?5:3)
  for(let j=0;j<18;j++){
    const a=TAU*j/18,u=x+Math.cos(a)*138,v=y+Math.sin(a)*138
    line(c,x,y,u,v,'#ac51bd',2)
    line(c,x+Math.cos(a+.33)*122,y+Math.sin(a+.33)*122,u,v,'#ee8ec5',2)
    circle(c,u,v,6,'#955fc5','#ef7dd4',2)
    rect(c,u-10,v+4,20,19,'#482683',6)
    rect(c,u-7,v+7,14,7,j%2?'#ef7aac':'#85eafb',4)
    rect(c,u-5,v+17,10,2,'#e576c7')
  }
  for(let j=0;j<84;j++)circle(c,x+Math.cos(j*TAU/84)*130,y+Math.sin(j*TAU/84)*130,2,'#fff7b3')
  circle(c,x,y,36,'#523192','#fe8cd2',5)
  star(c,x,y,23,'#ffe588')
}
function scenery(c){
  const r=rng(92741)
  rect(c,0,0,1280,720,wash(c,0,0,0,661,'#100c39','#271558','#4e2690','#bc418e'))
  glow(c,1029,415,422,'#933ad886')
  glow(c,190,459,482,'#1367d385')
  for(let j=0;j<260;j++){
    const x=1280*r(),y=81+r()*440
    if(j%14===0)star(c,x,y,2+r()*5,'#bfb0ff9c')
    else circle(c,x,y,.6+r()*1.3,'#ead6ff82')
  }
  for(let i=0;i<19;i++){
    const x=r()*1280,y=350+r()*182
    for(let j=0;j<4;j++)oval(c,x+36*j,y-j%2*8,52,10+r()*11,'#ca68e216')
  }
  // The midway is painted in layers so its lights stay behind the ball trails.
  c.save();c.globalAlpha=.4
  for(let x=0;x<1280;){
    const w=22+r()*48,y=434-r()*58
    rect(c,x,y,w,175,'#1b236b')
    rect(c,x+w*.19,y-12,w*.6,14,'#1b236b')
    if(r()<.4)line(c,x+w*.34,y,x+w*.34,y-36,'#1b236b',3)
    for(let yy=y+7;yy<557;yy+=14)
      for(let xx=x+5;xx<x+w-5;xx+=12)
        if(r()<.36)rect(c,xx,yy,5,6,r()<.5?'#4d9dd8':'#ee8ab2')
    x+=w+5
  }
  wheel(c)
  c.restore()
  for(const mirror of [false,true]){
    c.save()
    if(mirror){c.translate(1280,0);c.scale(-1,1)}
    const hue=mirror?'#ff73c6':'#41dafa',rail=mirror?'#c343aa':'#2c90c5'
    glow(c,12,437,251,rail+'75')
    c.globalAlpha=.5
    for(let j=0;j<=600;j+=6){
      const y=462+48*Math.sin((j-113)/65)+16*Math.sin(j/39)
      if(j%24===0)line(c,j,y,j,559,'#131a59',6)
      circle(c,j,y,5,'#181454')
      circle(c,j,y-3,2.8,rail)
      if(j%18===0)circle(c,j,y-4,2,'#c9f7ff')
    }
    for(const [x,y,w] of [[105,353,31],[248,463,40],[456,462,29],[179,433,19],[510,497,37]]){
      rect(c,x-w,y,w*2,570-y,'#161351')
      path(c,'#161351',x-w-5,y+2,x,y-67,x+w+5,y+2)
      line(c,x,y-69,x,y-91,'#161351',4)
      path(c,hue,x,y-92,x+28,y-86,x,y-79)
      line(c,x-w,y,x+w,y,hue,3)
      for(let j=-1;j<=1;j++)rect(c,x+j*w/2-3,y+13,6,17,hue,3)
    }
    c.restore()
  }
  rect(c,0,509,1280,211,wash(c,0,504,0,192,'#37217000','#231350','#201550','#0e0d30'))
  for(let i=-21;i<=21;i++){
    line(c,640+i*33,547,640+i*108,720,'#b46bf524',1.4)
  }
  for(const y of [551,562,578,600,632,672])line(c,0,y,1280,y,'#e0a0ff26',1.5)
  rect(c,0,674,1280,46,'#100f33')
  rect(c,0,678,1280,6,'#342267')
  for(const mirror of [false,true]){
    c.save()
    if(mirror){c.translate(1280,0);c.scale(-1,1)}
    const hue=colors[+mirror]
    rect(c,0,0,46,676,'#090b28')
    rect(c,0,74,35,584,wash(c,0,0,36,0,'#673181','#282050','#433678'))
    rect(c,38,76,6,584,hue)
    rect(c,44,76,2,584,'#f8ffff')
    for(let y=95;y<655;y+=82){
      rect(c,5,y,23,68,'#171139',8)
      for(let j=0;j<5;j++)rect(c,10,y+9+j*11,13,5,hue+'88',3)
    }
    for(const y of [72,332,618]){
      rect(c,0,y,42,46,ink,6)
      rect(c,0,y+3,38,37,'#5e4791',6)
      circle(c,16,y+21,9,'#241342')
      circle(c,16,y+21,6,hue)
      circle(c,15,y+19,3,'#fff')
    }
    line(c,15,670,621,670,hue,4)
    for(let j=0;j<18;j++)rect(c,16+j*34,677,21,8,hue+'8f',2)
    for(let i=0;i<8;i++)path(c,'#a473fa30',14+79*i,699,70+79*i,699,57+79*i,714,79*i,714)
    c.restore()
  }
  rect(c,0,0,1280,75,wash(c,0,0,0,75,'#0b0b25','#211748'))
  line(c,34,75,1246,75,'#6b54b5',4)
  for(let i=0;i<48;i++)circle(c,53+i*25,75,2.2,'#c2a2ff')
  path(c,'#43327b',608,669,640,652,672,669,640,692)
  path(c,'#a994ff',626,669,640,660,654,669,640,680)
  path(c,ink,633,669,640,665,647,669,640,675)
}
function symbol(c,k,x,y,hue){
  if(k===1){
    for(const d of [-1,1])path(c,hue,x+d*3,y-3,x+d*9,y-3,x+d*9,y-7,x+d*16,y,x+d*9,y+7,x+d*9,y+3,x+d*3,y+3)
  }else if(k===2){
    circle(c,x-7,y+3,4.6,hue);circle(c,x+7,y+3,4.6,hue);circle(c,x,y-6,4.6,hue)
  }else if(k===3){
    path(c,hue,x-2,y-11,x+9,y-11,x+2,y-2,x+9,y-2,x-6,y+12,x-2,y+2,x-9,y+2)
  }
}
function tile(c,x,y,k,power) {
  const hue=tiles[k]
  rect(c,x-41,y-18,82,39,ink,11)
  rect(c,x-40,y-17,80,35,hue,10)
  rect(c,x-40,y-12,80,30,'#2e0e634d',9)
  rect(c,x-38,y-16,76,29,hue,8)
  rect(c,x-36,y-15,72,12,'#ffffff3f',6)
  rect(c,x-32,y-14,58,2,'#ffffff9e',1)
  rect(c,x-34,y-10,9,4,'#fff9',2)
  rect(c,x-24,y+10,54,2,'#fff5',1)
  if(power){
    rect(c,x-19,y-13,38,25,'#261641dd',8)
    symbol(c,power,x,y-1,drops[power])
  }else{
    circle(c,x+30,y+6,2.5,'#42156340')
    circle(c,x+30,y+5,1.5,'#fff6')
  }
}
let stage,atlas
function backdrop(c,s) {
  if(!stage) {
    const canvas=(w,h)=>{
      const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas?.ownerDocument?.createElement('canvas')
      if(a){a.width=w;a.height=h}
      return a
    }
    stage=canvas(1280,720)
    if(stage){
      scenery(stage.getContext('2d'))
      atlas=canvas(7*88,4*44)
      const g=atlas.getContext('2d')
      for(let k=0;k<7;k++)for(let n=0;n<4;n++)tile(g,44+88*k,22+44*n,k,n)
    }
  }
  if(stage)c.drawImage(stage,0,0)
  else scenery(c)
  for(let j=0;j<s.blocks.length;j++)if(s.blocks[j]){
    const v=s.blocks[j],k=v%10-1,n=Math.floor(v/10),x=bx(j),y=by(j)
    if(atlas)c.drawImage(atlas,k*88,n*44,88,44,x-44,y-22,88,44)
    else tile(c,x,y,k,n)
    if(n)star(c,x+30,y-10,4+2*Math.sin(s.t*5+j),'#fffddc')
  }
}

function drawBot(c,s,i,view) {
  const p=s.p[i],t=s.t,hue=colors[i],shade=i?'#bd2668':'#1768cf',mid=i?'#ff4684':'#24ceff'
  const h=Math.sin(p.hop/.25*Math.PI),v=p.v/710,w=halfWidth(s),flash=p.charge>0
  const bob=2.5*Math.sin(t*4+i)+h*4
  c.save();c.translate(p.x,deck)
  oval(c,0,123,94,8,'#10072db8')
  glow(c,0,72,119,mid+'5c')
  if(p.dash)for(let j=0;j<8;j++){
    const y=12+j*14,d=Math.sign(v)
    line(c,-d*41,y,-d*(82+22*Math.sin(j*12)+p.dash*689),y,hue+'9f',3+j%3)
  }
  for(const d of [-1,1]){
    const x=d*37
    rect(c,x-22,94,44,32,ink,13)
    rect(c,x-18,98,36,23,'#453160',9)
    line(c,x-11,115,x+11,115,mid,3)
    rect(c,x-13,90,26,14,shade,6)
    line(c,d*42,70,d*72,67,ink,25)
    line(c,d*42,70,d*72,67,shade,17)
    const fore=d*(w-21)
    line(c,d*70,71,fore,14,ink,20)
    line(c,d*70,71,fore,14,'#bcaedc',12)
    for(let j=0;j<4;j++){
      const u=d*70+(fore-d*70)*(.48+j*.1),y=42-j*6
      line(c,u-8,y,u+8,y,ink,3)
    }
    circle(c,d*70,67,17,shade,ink,4)
    circle(c,d*70,65,14,mid)
    circle(c,d*70,65,8,ink)
    circle(c,d*70,65,4,hue)
    rect(c,fore-13,10,26,18,ink,7)
    rect(c,fore-10,10,20,14,hue,5)
  }
  c.save();c.translate(0,66+bob);c.rotate(v*.05);c.scale(1+.05*h,1-.08*h)
  rect(c,-44,14,88,30,ink,15)
  rect(c,-40,18,80,23,shade,10)
  for(const d of [-1,1]){
    if(i){
      path(c,ink,d*47,-17,d*53,-52,d*16,-30)
      path(c,hue,d*43,-20,d*48,-44,d*24,-30)
      path(c,shade,d*42,-26,d*45,-38,d*31,-30)
    }else{
      line(c,d*31,-28,d*42,-44,ink,7)
      circle(c,d*42,-44,8,hue,ink,3)
      circle(c,d*40,-46,3,'white')
    }
  }
  rect(c,-58,-36,116,76,ink,27)
  rect(c,-54,-32,108,68,shade,24)
  rect(c,-54,-32,108,62,mid,24)
  rect(c,-49,-32,98,56,wash(c,0,-32,0,49,'#fefaff',hue,mid),22)
  rect(c,-44,-25,88,50,ink,19)
  rect(c,-40,-22,80,44,wash(c,0,-22,0,41,'#12163e','#241645','#371e54'),16)
  const blink=(t+.57*i)%3.7<.115
  for(const d of [-1,1]){
    const x=d*18+v*3
    if(p.happy||flash) {
      line(c,x-6,-2,x,-10,lemon,5);line(c,x,-10,x+6,-2,lemon,5)
    } else if(blink)line(c,x-6,-3,x+6,-3,hue,4)
    else {
      rect(c,x-5,-14,10,18,hue,5)
      circle(c,x-1,-11,2.7,'#fff')
    }
    oval(c,d*28,7,5,2.6,i?'#ff80ac':'#788cff')
  }
  c.beginPath()
  c.moveTo(-6,6);c.quadraticCurveTo(0,flash?19:14,6,6)
  c.strokeStyle='#fff';c.lineWidth=3;c.stroke()
  rect(c,-17,30,34,7,ink,3)
  for(let j=-1;j<=1;j++)rect(c,j*9-3,31,6,4,j===0?'#fff':hue,2)
  c.restore()
  const y=7*h
  if(flash)glow(c,0,4,w+28,'#ffc9419c')
  const rubber=flash?lemon:hue
  rect(c,-w-2,y-2,2*w+4,21,ink,10)
  rect(c,-w,y,2*w,15,flash?'#ff8b27':shade,8)
  rect(c,-w+1,y,2*w-2,10,rubber,6)
  rect(c,-w+9,y+1,2*w-18,3,'#ffffffd4',2)
  for(const d of [-1,1])for(let j=0;j<3;j++){
    const x=d*(w-19-j*11)
    line(c,x-1,y+7,x+1,y+4,shade,3)
  }
  if(flash)for(let j=0;j<7;j++)star(c,-w+15+(w-15)*j/3,y-8-Math.sin(j+t*29)*6,5,lemon)
  if(!view.cover){
    const tag=s.solo&&i?'CPU':'P'+(i+1)
    rect(c,-85,148,170,28,'#141134',13)
    label(c,tag,0,162,16,hue)
    const local=i&&view.local,keys=local?['Enter','/']:['Space','Shift']
    for(let k=0;k<2;k++){
      const x=k?53:-53,cd=k?p.cool/1.54:p.fire/1.28
      rect(c,x-31,171,62,3,'#483577',1.5)
      rect(c,x-31,171,62*(1-cd),3,hue,1.5)
      if(s.solo&&i)label(c,k?'»':'✦',x,160,17,hue)
      else label(c,keys[k],x,160,14,cd?'#aca0cb':'#f7f3ff')
    }
  }
  c.restore()
}
function ball(c,b,t){
  const hue=b.heat?lemon:colors[b.i],edge=b.heat?'#ff8831':b.i?'#ff459d':'#1695ff'
  const x=b.x,y=b.y,points=b.trail
  for(let j=0;j<points.length;j+=2){
    const p=(j+2)/points.length
    c.globalAlpha=.82*p
    line(c,points[j],points[j+1],points[j+2]??x,points[j+3]??y,edge,p*26)
    line(c,points[j],points[j+1],points[j+2]??x,points[j+3]??y,hue,p*12)
    if(j%6===0)star(c,points[j]+Math.sin(t*22+j)*18,points[j+1],4,'#fff')
  }
  c.globalAlpha=1
  glow(c,x,y,49,edge+'d9')
  circle(c,x,y,radius+2,edge,'#fff',2)
  circle(c,x,y-1,radius-2,hue)
  circle(c,x-2,y-4,8,'#ffffffb5')
  oval(c,x-6,y-7,6,3.4,'white',-.55)
  star(c,x+10,y+7,5,'#fff')
}
function safetyNet(c,s){
  const ready=s.net===2
  const g=wash(c,left,0,right-left,0,colors[0],lemon,colors[1])
  c.save()
  c.globalAlpha=ready?1:.22
  for(let side=0;side<2;side++){
    const x=side?right:left,d=side?-1:1
    path(c,ink,x,609,x+d*33,622,x+d*33,643,x,653)
    path(c,colors[side],x,616,x+d*25,625,x+d*25,636,x,645)
    star(c,x+d*12,631,7,'white')
  }
  if(ready){
    line(c,left,631,right,631,'#fbeb7940',20)
    line(c,left,631,right,631,g,4)
    c.beginPath()
    for(let j=0;j<=66;j++)c.lineTo(left+j*18,631+Math.sin(j*.64-s.t*12)*7)
    c.strokeStyle=g;c.lineWidth=2;c.stroke()
    for(let j=0;j<14;j++)star(c,left+(j*85+s.t*100)%(right-left),631,6,'#fff')
  }
  c.restore()
}
function hud(c,s){
  label(c,'WALL  '+(s.wall+1)+' / 3',43,38,23,'#f2eaff','left')
  line(c,185,22,185,53,'#565083',2)
  for(let j=0;j<5;j++){
    const x=212+j*38,hue=j<s.lives?'#a0f77b':'#544883'
    rect(c,x+26,32,4,11,hue,2)
    rect(c,x,26,27,23,hue,5)
    rect(c,x+3,29,21,17,'#231a40',3)
    if(j<s.lives)for(let a=0;a<3;a++)rect(c,x+5+6*a,31,5,13,hue,1)
  }
  if(s.wide>0){
    symbol(c,1,762,37,drops[1])
    label(c,Math.ceil(s.wide)+'s',799,38,18,drops[1])
  }
  for(let i=0;i<2;i++){
    const x=400+i*14
    path(c,s.net>i?lemon:'#554877',x,23,x+8,23,x+2,50,x-6,50)
  }
  label(c,s.net===2?'NET READY':'RELAY NET',477,37,17,s.net===2?lemon:'#ede2ff')
  if(s.bridge||s.t<6)label(c,s.bridge?'BRIDGE ON':'Smash together',638,38,18,s.bridge?lemon:'#b9e7ff')
  const x=838,hue=factor(s)>1?lemon:'#a897ff'
  label(c,'×'+factor(s),x+22,36,30,hue)
  label(c,s.chain+'  COMBO',x+69,32,19,'#fff','left')
  rect(c,x+69,48,130,5,'#423579',3)
  rect(c,x+69,48,130*s.clock/3.75,5,hue,3)
}
export function draw(c,s,view) {
  c.save()
  c.lineCap='round';c.lineJoin='round'
  backdrop(c,s)
  for(let j=0;j<23;j++){
    const x=(j*197.5+s.t*13)%1160+60,y=341+(j*61)%166+Math.sin(s.t*2+j)*6
    star(c,x,y,2+1.7*Math.sin(s.t*3+j),'#efdeff99')
  }
  if(!view.cover)for(const b of s.balls)if(b.vy>0&&b.y<deck-radius){
    const x=landing(b),i=x>=640?1:0,hue=colors[i],u=(deck-radius-b.y)/b.vy
    const ready=Math.abs(s.p[i].x-x)<halfWidth(s)+12
    oval(c,x,deck-6,23+Math.min(u,.5)*26,6,ready?hue+'8f':'#ffcd698c')
    circle(c,x,deck-10,8,ready?hue:'#ffda56',ink,3)
    for(let j=0;j<3;j++)circle(c,x,deck-24-j*11,3-j*.4,ready?hue:lemon)
  }
  for(const a of s.loot){
    const hue=drops[a.k]
    glow(c,a.x,a.y,39,hue+'89')
    rect(c,a.x-24,a.y-16,48,32,hue,16)
    rect(c,a.x-21,a.y-13,42,26,ink,14)
    symbol(c,a.k,a.x,a.y,hue)
  }
  if(s.bridge){
    const a=s.p[0].x+halfWidth(s),b=s.p[1].x-halfWidth(s)
    line(c,a,deck+6,b,deck+6,'#a454ff99',22)
    line(c,a,deck+5,b,deck+5,wash(c,a,0,b-a,0,colors[0],lemon,colors[1]),9)
    line(c,a,deck+4,b,deck+4,'#fff',2)
    for(let j=0;j<12;j++)star(c,a+(b-a)*((j/12+s.t*.8)%1),deck+5,5+2*Math.sin(s.t*20+j),lemon)
  }
  if(!view.cover)safetyNet(c,s)
  for(let i=0;i<2;i++)drawBot(c,s,i,view)
  if(s.serve>0)for(let i=0;i<2;i++)ball(c,{x:s.p[i].x,y:deck-radius-3-Math.sin(s.serve*8)*3,i,trail:[]},s.t)
  for(const b of s.balls)ball(c,b,s.t)
  for(const [x,y,at,hue,n,scale] of s.effects){
    const f=(s.t-at)/.61
    c.globalAlpha=1-f
    circle(c,x,y,(.25+f)*42*scale,null,hue,3*(1-f))
    for(let j=0;j<12;j++){
      const a=j*2.4+x,d=scale*(18+f*(j%3===0?46:73))
      const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d*.67+f*(f*41-35)
      if(j%3)line(c,u,v,u+Math.cos(a)*6,v+Math.sin(a)*6,hue,5*(1-f))
      else star(c,u,v,7*(1-f),'#fff')
    }
    if(n&&!view.cover){
      const tx=clamp(x,119,1160),ty=Math.max(99,y-f*40-21)
      c.globalAlpha=Math.min(1,(1-f)*3)
      label(c,n,tx,ty+2,22,ink)
      label(c,n,tx,ty,22,'#fff9cf')
    }
    c.globalAlpha=1
  }
  if(!view.cover)hud(c,s)
  c.restore()
}
