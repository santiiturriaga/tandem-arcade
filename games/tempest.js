import {TAU,clamp,rand,line,circle,rect,label,glow} from '../lib/kit.js'

export const meta={
  id:'tempest',title:'Tempest',genre:'Survival',color:'#a89eff',
  goal:'Keep the ship afloat for 55 seconds through the kraken’s storm.',
  controls:'Both steer with WASD. Tap Space when your side lights up to repel an arm. Hold Shift to repair with a gold coin.',
  tip:'Cyan guards above, pink below. Repel both arms together to sweep away debris. In solo your mate guards pink.',
  target:3150
}
const col=['#5ff5ff','#ff819b'], ink='#100f2d', gold='#ffdb67', white='#d9fff9'
const {abs,hypot,max,min,sin,cos}=Math
function sailor() {
  return {arm:0,span:0,cd:0,pulse:0,smash:0,fix:false,last:-2,flash:0}
}
export function create(seed,solo){
  return {seed,solo,t:0,score:0,x:357,y:461,vx:0,vy:0,hull:6,coins:2,loot:0,heal:0,plank:0,hit:0,
    guard:[sailor(),sailor()],flotsam:[],next:.6,attack:4,side:0,repelled:0,bonus:0}
}
function damage(s,fx){
  if(s.hit>.15)return
  s.hit=.84;s.hull--;fx('hit',.64,.78)
}
function drift(s,dt,fx){
  s.next-=dt
  if(s.next<=0){
    const safe=Math.floor(rand(s)*3)
    const lane=(safe+1+Math.floor(rand(s)*2))%3
    for(let i=0;i<3;i++){
      if(i!==safe && i!==lane && (s.t<20 || rand(s)<.41))continue
      s.flotsam.push({x:1350,y:340+i*131+rand(s)*24-12,coin:i===safe})
    }
    s.next=2.34-.71*s.t/55+rand(s)*.24
  }
  for(const f of s.flotsam){
    f.x-=dt*(225+83*s.t/55)
    if(hypot((f.x-s.x)/1.68,f.y-s.y)<(f.coin?58:52)){
      f.x=-200
      if(f.coin){s.coins=min(5,s.coins+1);s.loot++;s.score+=65;fx('gem',1.52,.62)}
      else if(s.bonus)fx('splash',1.54,.59)
      else damage(s,fx)
    }
  }
  s.flotsam=s.flotsam.filter(f=>f.x>-98)
}
function seaMonster(s,dt,fx) {
  s.attack-=dt
  if(s.attack<=0){
    const pair=s.t>16 && rand(s)<.43
    for(let i=0;i<2;i++)if(pair || s.side===i){
      const p=s.guard[i]
      p.span=p.arm=2.48-1.06*s.t/55
    }
    fx('hum',.54,.67)
    s.attack=4.55-2.07*s.t/55+rand(s)*.31
    s.side=1-s.side
  }
  for(const p of s.guard){
    for(const k of ['cd','pulse','smash','flash'])p[k]=max(0,p[k]-dt)
    if(p.arm && (p.arm=max(0,p.arm-dt))===0){
      p.smash=.55
      damage(s,fx)
    }
  }
}
function crew(s,p,q,u,fx) {
  p.fix=!!u.b && s.coins>0 && s.hull<6
  if(!u.ap || p.cd)return
  p.pulse=.55;p.cd=1.33
  fx('splash',1.19,.72)
  if(!p.arm)return
  p.arm=0;p.last=s.t;p.flash=.95;s.score+=90;s.repelled++
  if(s.t-q.last<.72) {s.bonus=2.25;s.score+=60;fx('bell',1.32,.8)}
  else fx('gem',.85,.58)
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  for(const k of ['plank','hit','bonus'])s[k]=max(0,s[k]-dt)
  seaMonster(s,dt,fx)
  const [a,b]=s.guard
  let n=0,x=0,y=0
  const helper={x:0,y:0,ap:b.arm>0 && b.span-b.arm>.71, b:false}
  for(let i=0;i<2;i++){
    const u=i && s.solo?helper:inputs[i]
    const p=s.guard[i]
    crew(s,p,s.guard[1-i],u,fx)
    if(!p.fix && (u.x||u.y)) {
      const len=max(1,hypot(u.x,u.y))
      x+=u.x/len;y+=u.y/len;n++
    }
  }
  if(a.fix||b.fix) {
    s.heal+=dt*(a.fix&&b.fix?1.5:1)
    if(s.heal>=.88){
      s.coins--;s.hull=min(6,s.hull+1);s.heal=0;s.plank=.8
      fx('pop',.71,.8);fx('bell',1.66,.5)
    }
  }else s.heal=max(0,s.heal-dt*2)
  s.vx+=(x*253/max(1,n)-s.vx)*dt*8
  s.vy+=(y*235/max(1,n)-s.vy)*dt*8
  s.x=clamp(s.x+s.vx*dt,175,913)
  s.y=clamp(s.y+s.vy*dt,305,625)
  drift(s,dt,fx)
  if(s.hull<=0)s.end={win:false,title:'Lost at sea',detail:'You weathered '+Math.floor(s.t)+' seconds and drove back '+s.repelled+' arms.'}
  else if(s.t>=55){
    s.score+=s.hull*75
    s.end={win:true,title:'Clear skies!',detail:s.repelled+' arms repelled and '+s.loot+' coins rescued from the storm.'}
  }
}


const paths=new Map()
function paint(c,d,f,e,l=2){
  let path=paths.get(d)
  if(!path){path=new Path2D(d);paths.set(d,path)}
  if(f){c.fillStyle=f;c.fill(path)}
  if(e){c.lineWidth=l;c.strokeStyle=e;c.stroke(path)}
}
function at(c,x,y,k=1,r=0){
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(r)
}
function oval(c,x,y,w,h,f,e,l=2) {
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
  if(f){c.fillStyle=f;c.fill()}
  if(e){c.lineWidth=l;c.strokeStyle=e;c.stroke()}
}
function grad(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function arm(c,x,y,k,flip,r,t) {
  at(c,x,y,k,r+.056*sin(t*5))
  if(flip)c.scale(-1,1)
  paint(c,'M-29 7 C-41 -52 4 -85 22 -112 C42 -145 12 -157 -6 -143 Q-14 -135 -4 -123 Q-27 -129 -19 -154 C0 -188 69 -171 65 -120 C63 -67 22 -59 31 5Z',grad(c,-171,180,'#c744a3','#743a9a','#2c235d'),ink,3)
  paint(c,'M-27 3 C-34 -58 19 -83 30 -119 C40 -149 13 -157 0 -146 Q19 -156 22 -132 Q23 -112 -4 -89 Q-40 -60 -27 3','#f37ca3')
  paint(c,'M-19 -154 C0 -188 69 -171 65 -120 Q63 -94 44 -77 C85 -137 29 -185 -19 -154','#fb8ab6')
  paint(c,'M29 0 Q21 -36 47 -82 C18 -61 -2 -45 9 -3Z','#442469')
  for(let j=0;j<9;j++){
    const u=j/8,a=-16+sin((u-.23)*3.46)*24+u*23
    const x0=-17+57*u*u+sin(u*6.1)*-8
    const y0=-10-j*16.5
    const dx=j>6?22+(j-7)*5:j>3?a:x0
    oval(c,dx,y0,10-j*.65,7-j*.5,'#f57292','#581f59',1.6)
    oval(c,dx,y0,5-j*.36,3.5-j*.23,'#882d67')
  }
  for(let i=0;i<5;i++)circle(c,7+i*11,-38-i*15,2.5,'#dc59aa')
  c.restore()
}
function monster(c,x,y,k,t) {
  at(c,x,y,k)
  for(const d of [-1,1]){
    arm(c,d*102,-3,1,d>0,d*.27,t+.6*d)
    arm(c,d*166,23,.61,d>0,d*.76,t+2)
  }
  paint(c,'M-97 12 Q-70 -7 -76 -56 C-97 -186 93 -179 76 -56 Q69 -7 96 12Z',grad(c,-155,164,'#d653a7','#703283','#22133f'),ink,4)
  paint(c,'M-76 -63 C-88 -176 80 -178 78 -73 C63 -147 -58 -144 -76 -63','#df6bba')
  for(let j=0;j<10;j++)circle(c,sin(j*12.89)*48,-78-cos(j*6.1)*24,1.3+j%4,'#e171b367')
  for(const d of [-1,1]){
    at(c,0,0);c.scale(d,1)
    paint(c,'M3 -36 Q22 -48 66 -65 Q61 -14 16 -22Z','#260f36')
    glow(c,36,-41,58,'#ff692f88')
    paint(c,'M8 -36 Q40 -49 57 -51 Q49 -19 16 -27Z','#ffb644')
    paint(c,'M13 -33 Q33 -42 52 -46 Q30 -20 13 -33','#fff692')
    oval(c,31,-37,4,10,ink)
    paint(c,'M4 -41 Q39 -67 63 -64',null,'#431253',5)
    c.restore()
  }
  paint(c,'M-27 10 Q-26 -38 0 -28 Q26 -36 32 10',ink)
  paint(c,'M-22 2 Q-21 -26 0 -19 Q16 -24 24 0 L9 -12 L4 1 L-5 -9 L-12 -1 L-15 -9Z','#ee926b')
  c.restore()
}
function storm(c,t,cover) {
  const horizon=cover?407:232
  rect(c,0,0,1280,horizon+12,grad(c,0,horizon,'#100f34','#3c407e','#b375ac'))
  glow(c,cover?567:420,103,329,'#ffc5e25e')
  circle(c,cover?567:420,cover?168:118,cover?123:75,'#fff3db')
  const n=((t+1.7)%6.1)
  for(let i=0;i<28;i++){
    const u=(i*351+1350-(t*13)%1350)%1350
    oval(c,u,29+cos(i*9)*24,72+sin(i)*57,35+i%4*10,i%3?'#211b4d':'#302a64')
    oval(c,u,103+sin(i*9)*40,54+cos(i)*44,10,'#3f356787')
  }
  if(cover || n<.45){
    c.globalAlpha=cover?.86:.68*(1-n/.45)
    at(c,cover?767:671,0,cover?1.63:1)
    const fork='M0 0 L-42 64 L-18 60 L-61 103 L-50 101 L-98 168 L-53 130 L-76 191 L-104 218 M-42 64 L-66 73 L-113 119 M-61 103 L-118 89 L-144 114'
    paint(c,fork,null,'#9991fc',8);paint(c,fork,null,'#fffaff',3);c.restore()
    c.globalAlpha=1
  }
  if(cover)monster(c,964,393,1.89,t)
  else monster(c,972+sin(t*.51)*41,233+sin(t*1.8)*7,.97,t)
  rect(c,0,horizon,1280,720-horizon,grad(c,horizon,720-horizon,'#378ba7','#125483','#132c66','#0a1237'))
  for(let i=0;i<99;i++) {
    const v=i/99,x=((i*281.5-t*71)%1530+1530)%1530-160
    const y=horizon+v*(723-horizon)+sin(i+t*2)*5
    const pale=abs(x-407)<120 && i<43
    line(c,x,y,x+32+i%8*13,y,pale?'#ffccde59':'#6bdde932',1+v*2)
  }
  for(let j=0;j<3;j++){
    const y=j===0?horizon:640+j*30
    for(let i=-1;i<12;i++){
      const x=i*123-(t*(j?63:39))%123
      at(c,x,y+sin(i*7+t*2)*4,j===0?1:1.27)
      paint(c,'M-30 17 Q8 20 47 -1 Q82 -19 112 5 Q88 -1 83 6 Q117 8 144 19 L-30 28Z',j?'#12214b':'#246c94')
      paint(c,'M14 10 Q76 -26 112 5 Q86 0 80 9 Q66 -10 14 10',j?'#225689':'#79cae1')
      c.restore()
    }
  }
}
function ship(c,x,y,k,t,slope,hit) {
  at(c,x,y+sin(t*4)*3,k,slope+.04*sin(t*3.8))
  oval(c,-8,0,118,25,'#0c1a46ac')
  paint(c,'M98 -12 L82 10 Q43 32 -61 18 L-210 1 L-129 -1 L-236 -23 L-86 -12Z','#89f7ff6e')
  paint(c,'M-101 -45 Q-42 -29 54 -34 L102 -56 L85 -15 Q76 10 48 13 L-62 13 Q-82 10 -90 -12Z','#4b2338',ink,4)
  paint(c,'M-93 -30 Q-17 -7 91 -36 L82 -15 Q-4 2 -84 -14Z','#b95a35')
  paint(c,'M-100 -45 Q-43 -27 54 -34 L102 -56 L99 -46 Q26 -7 -100 -35Z','#ffb948',ink)
  for(let j=-2;j<3;j++) {
    const u=j*29
    circle(c,u,-14-abs(j)*2,7,'#ffbb42',ink,2)
    circle(c,u,-14-abs(j)*2,4,ink)
  }
  line(c,78,-39,135,-75,'#f9ae4f',4)
  line(c,-18,-31,-18,-174,ink,7)
  line(c,-18,-163,120,-67,ink,1.8)
  line(c,-18,-153,-98,-44,ink,1.8)
  line(c,-89,-135,48,-135,ink,6)
  paint(c,'M-77 -133 L36 -133 Q68 -96 38 -57 Q-3 -45 -82 -63 Q-55 -96 -77 -133',grad(c,-134,80,'#ffe79c','#fff3d5','#cf7844'),ink,3)
  paint(c,'M-76 -132 L-62 -132 Q-36 -90 -66 -60 L-81 -63 Q-57 -96 -76 -132 M23 -132 L36 -132 Q67 -96 38 -58 L24 -56 Q51 -94 23 -132','#bb3b4b')
  paint(c,'M44 -125 Q90 -100 110 -77 L50 -53 Q76 -93 44 -125','#ffd889',ink,2)
  line(c,-35,-83,10,-112,ink,5);line(c,-35,-112,10,-83,ink,5)
  circle(c,-13,-103,17,ink)
  rect(c,-24,-96,22,14,ink,4)
  for(const d of [-1,1])circle(c,-13+d*7,-103,4.7,'#ffe5a4')
  for(let j=-1;j<=1;j++)rect(c,-15+j*5,-87,2.5,5,'#ffda97',1)
  at(c,-18,-171,1,.04*sin(t*9))
  paint(c,'M0 0 Q-26 -10 -61 -3 L-46 6 L-73 15 Q-17 12 0 23Z','#ec354f',ink)
  circle(c,-25,8,5,gold);c.restore()
  for(let i=0;i<2;i++){
    const a=i?51:-68
    rect(c,a-8,-48,16,14,col[i],6)
    circle(c,a,-53,9,ink,col[i],3)
    circle(c,a+4,-53,2,white)
  }
  if(hit)glow(c,0,-11,117,'#ff562796')
  for(let j=0;j<35;j++){
    const age=(t*1.4+j*.323)%1
    const x=j%3?95-age*83:-76-age*116
    circle(c,x,12+sin(j)*7-sin(age*3.14)*(12+j%7*3),(1-age)*(j%5+2),j%3?'#dcfffc':'#63d0ed')
  }
  c.restore()
}
function driftArt(c,f,t){
  const {x,y}=f
  at(c,x,y+4*sin(t*4+x*.001))
  oval(c,0,3,51,14,'#0a1c494d','#85e8ff97',1)
  if(f.coin) {
    glow(c,0,-12,64,'#ffc22f77')
    at(c,0,-10,1)
    c.scale(.79+.17*sin(t*5+x*.004),1)
    circle(c,0,0,25,'#ee8734','#fff7be',3)
    circle(c,0,0,20,'#ffde66','#af5322',2)
    paint(c,'M0 -15 L5 -4 L15 0 L5 5 L0 16 L-5 5 L-15 0 L-5 -5Z','#ef8130')
    line(c,12,-20,12,-31,white,3);line(c,6,-25,18,-25,white,3)
    c.restore()
  }else{
    paint(c,'M-57 2 L-40 -26 L-26 -21 L-4 -64 L21 -33 L31 -38 L57 5 Q2 21 -57 2Z','#120f34','#8291c0')
    paint(c,'M-57 2 L-40 -26 L-26 -21 L-4 -64 L2 -41 L-12 -22 L-27 0 L-41 -2Z','#535080')
    paint(c,'M-4 -64 L21 -33 L27 -20 L5 -32 L-14 -19 Z','#252456')
    paint(c,'M-57 2 Q-13 18 57 5 Q14 27 -57 2','#9aecfc')
    paint(c,'M0 -36 L12 -15 H-12 Z','#ff657c')
    line(c,0,-28,0,-23,ink,2.5);circle(c,0,-19,1.4,ink)
  }
  c.restore()
}
function attackArt(c,s,i,view) {
  const p=s.guard[i],d=i?1:-1
  const remote=!view.local&&!s.solo&&i!==(view.me||0)
  const key=i&&s.solo?'AI':remote?'MATE':p.cd>0?p.cd.toFixed(1)+'s':i&&view.local?'ENTER':'SPACE'
  if(p.arm || p.smash) {
    const lunge=p.smash?1:(1-p.arm/p.span)*.57
    const x=s.x+243-142*lunge,y=clamp(s.y+d*92,194,634)
    const blink=.61+.35*sin(s.t*11)
    glow(c,x,y-51,131,col[i]+'88')
    arm(c,x,y,1.02,true,-.38-lunge*.71,s.t)
    oval(c,x,y,70,13,null,col[i],3)
    if(p.arm) {
      const u=y-90
      rect(c,x-91,u-22,182,48,ink,16)
      rect(c,x-87,u-18,174,29,col[i],11)
      label(c,'P'+(i+1)+'   '+key,x,u-3,18,ink)
      rect(c,x-74,u+15,148*p.arm/p.span,5,p.arm<.6?'#ff4555':gold,3)
      c.globalAlpha=blink
      line(c,x-91,u-8,x-104,u-12,col[i],4);line(c,x+91,u-8,x+104,u-12,col[i],4)
      c.globalAlpha=1
    }
  }
  if(p.pulse){
    const v=1-p.pulse/.55
    c.globalAlpha=1-v
    for(let j=0;j<3;j++){
      const x=s.x+60+v*209,y=s.y-27+d*(v*89+j*21)
      oval(c,x,y,19+v*67,13+v*28,null,col[i],5-j)
    }
    c.globalAlpha=1
  }
  if(p.flash){
    const x=s.x+181,y=s.y-50+d*60-p.flash*22
    rect(c,x-36,y-14,72,28,ink,12);label(c,'+90',x,y,17,col[i])
  }
}
export function hud(c,s,view) {
  if(s.bonus){
    c.save()
    c.globalAlpha=min(1,s.bonus*3)
    for(let j=0;j<3;j++){
      const r=(s.t*1.45+j/3)%1
      oval(c,s.x,s.y,116+45*r,39+23*r,null,j===1?gold:col[j/2],3*(1-r))
    }
    c.restore()
  }
  rect(c,18,16,348,53,'#0f1031ee',16)
  label(c,'HULL',38,43,16,white,'left')
  for(let j=0;j<6;j++) rect(c,97+j*19,33,15,20,j<s.hull?s.hull>2?'#67f1bf':'#ff546d':'#3e385c',4)
  circle(c,237,42,10,'#f8ad31',gold,3);label(c,s.coins,260,43,19,white)
  line(c,281,29,281,56,'#514875',2)
  label(c,Math.ceil(55-s.t)+'s',321,43,20,white)
  for(let i=0;i<2;i++){
    const x=i?997:22,p=s.guard[i]
    const name=i&&s.solo?'AI':'P'+(i+1)
    const text=p.cd?p.cd.toFixed(1)+'s':p.arm?'REPEL!':p.fix?'REPAIR':'READY'
    rect(c,x,657,261,46,'#0e0e32df',16)
    label(c,name+'   '+(i?'LOWER':'UPPER'),x+17,677,16,col[i],'left')
    label(c,text,x+240,677,16,p.arm?gold:white,'right')
    rect(c,x+17,691,223*(1-p.cd/1.33),4,col[i],2)
  }
  const repairing=s.heal>0
  if(repairing||s.plank||s.bonus) {
    rect(c,498,655,284,49,ink,20)
    label(c,repairing?'PATCHING HULL':s.plank?'HULL +1':'DEBRIS SHIELD   +60',640,677,18,gold)
    if(repairing)rect(c,524,692,s.heal/.88*232,5,white,3)
    else if(s.bonus&&!s.plank)rect(c,524,692,s.bonus/2.25*232,4,gold,2)
  }
}
export function draw(c,s,view){
  const t=view.cover?1.01:s.t
  c.save();c.lineJoin='round';c.lineCap='round'
  storm(c,t,view.cover)
  if(view.cover) {
    arm(c,783,596,1.79,true,-.14,t)
    arm(c,1146,658,1.91,true,-.46,t)
    ship(c,376,539,2.34,t,-.092,false)
    arm(c,121,689,1.52,false,.21,t)
    for(let i=0;i<20;i++)circle(c,730+i*22,634+sin(i)*42,3+i%6,'#c5faff9a')
  } else {
    for(const f of s.flotsam)driftArt(c,f,t)
    ship(c,s.x,s.y,1,t,s.vy*.00048,s.hit)
    for(let i=0;i<2;i++)attackArt(c,s,i,view)
  }
  for(let i=0;i<142;i++) {
    const x=(i*347-t*311%1400+1400)%1400-60,y=(i*51+t*(592+i%4*56))%760-40
    line(c,x,y,x-8,y+19,'#9ec9f03f',1.4)
  }
  if(!view.cover)hud(c,s,view)
  c.restore()
}
