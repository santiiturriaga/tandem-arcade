export const meta = {
  id: 'nightshift', title: 'Night Shift', genre: 'Survival', color: '#a99bff',
  goal: 'Fix six gold breakers and get both partners to the car before time runs out.',
  controls: 'Move with WASD. Hold Space near a breaker to repair it. Hold Shift to repel the nearest ghost.',
  tip: 'Focus both lights on one ghost to charge a spark. It repairs a quarter of the next breaker you work on.',
  target: 2200
}

const TAU = Math.PI * 2
const colors = ['#5ff5ff', '#ff819b']
const obstacles = [[448,302,832,482],[196,334,318,440],[962,334,1084,440]]
const limit = 100, reach = 73, beam = 340, fadeTime = 1.12
const dst = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const clamp = (a,l,h) => Math.max(l,Math.min(a,h))
const exit = {x:640,y:602}
const atCar = p => Math.hypot((p.x-exit.x)*0.76,p.y-exit.y) < 78

function random(seed) {
  let n = Math.imul((seed|0)^0x78e23acd,0x9e3779b9)
  return () => ((n = (Math.imul(n,1664525)+1013904223)>>>0) / 4294967296)
}

function staff(x,id) {
  return {x,y:570,ang:id?-0.8:-2.35,step:0,moving:false,battery:1,empty:false,lit:false,
    work:-1,target:-1,rest:0}
}

function shade(i) {
  return {x:640,y:395,mode:0,wait:0,burn:0,target:i%2,dir:i*2.3,lit:0,echo:0}
}

export function create(seed,solo) {
  const rand = random(seed)
  const boxes = []
  for (const side of [1,-1]) {
    const fit = x => side===1 ? x : 1280-x
    for (const [x,y] of [[128+rand()*316,215],[rand()<.52?109:383,365+rand()*54],[127+rand()*289,569]])
      boxes.push({x:Math.round(fit(x)),y:Math.round(y),q:0,flash:0})
  }
  return {seed,solo,t:0,score:0,hp:3,grace:0,power:0,boxes,team:[staff(567,0),staff(713,1)],
    ghosts:[shade(0),shade(1),shade(2)],trail:[],wave:0,pulse:0,spark:false,boost:0}
}

function approach(p,x,y,dt,speed) {
  const n = Math.max(1,Math.hypot(x,y)), d = dt*speed/n
  const ox=p.x, oy=p.y
  p.x=clamp(p.x+x*d,58,1222)
  for(const [l,t,r,b] of obstacles)
    if(p.y>t && p.y<b && p.x>l && p.x<r) p.x=ox<=l?l:r
  p.y=clamp(p.y+y*d,190,632)
  for(const [l,t,r,b] of obstacles)
    if(p.x>l && p.x<r && p.y>t && p.y<b) p.y=oy<=t?t:b
  const moved=Math.hypot(ox-p.x,oy-p.y)
  p.moving=moved>.01
  p.step+=moved*.12
}

// Follow the same turns as the lead player, even around the swimming pool.
function partner(s) {
  const [a,b] = s.team, path=s.trail
  if(!path.length || dst(a,path[path.length-1])>12) path.push({x:a.x,y:a.y})
  if(path.length>28) path.shift()
  while(path.length && dst(b,path[0])<9) path.shift()
  const arriving=s.power===6 && atCar(a) && dst(b,exit)<173
  // A player can start a repair at the outer edge of its radius. In that
  // case following 35 px behind leaves the partner out of reach.
  const repair=a.work!==-1?s.boxes[a.work]:null
  const target=arriving?exit:path[0]||repair||a
  const stop=arriving?atCar(b):repair?dst(repair,b)<reach-3:dst(a,b)<35
  // Keep the light on as it pushes the ghost past the initial trigger range.
  const danger=s.ghosts.some((g,i)=>g.mode===2 && dst(g,b)<((b.lit&&i===b.target)||(a.lit&&i===a.target)?beam:185))
  const d=Math.max(1,dst(b,target))
  return {x:stop?0:(target.x-b.x)/d,y:stop?0:(target.y-b.y)/d,a:a.work!==-1,b:danger}
}

function spawn(s,g,id) {
  const r=random(s.seed+Math.imul(32771,++s.wave))
  const sites=[[640,388],[98,239],[1182,239],[640,218],[107,570],[1173,570],[488,386],[792,386]]
  const k=Math.floor(r()*sites.length)
  let best=-1e5
  for(let i=0;i<sites.length;i++){
    const [x,y]=sites[(k+i)%sites.length], pos={x,y}
    const proximity=Math.min(...s.team.map(p=>dst(p,pos)))
    const apart=s.ghosts.every(h=>h===g || (h.mode!==1&&h.mode!==2) || dst(h,pos)>169)
    const value = (apart?100:0)-Math.abs(proximity-300)+r()*90
    if(value>best) {g.x=x; g.y=y; best=value}
  }
  if(s.wave===1){g.x=640; g.y=385}
  g.mode=1; g.wait=1.5; g.target=(id+s.wave)%2; g.burn=0; g.lit=0
}

function dissolve(g) {
  // Keep the afterimage independent of the respawn clock.
  g.echo=g.lit?fadeTime:0
  g.mode=3; g.wait=.52; g.burn=0; g.lit=0
}

function handleLight(s,p,input,dt,fx) {
  let nearest=beam+1, target=-1
  for(const [i,g] of s.ghosts.entries()) {
    const d=dst(g,p)
    if(g.mode===2 && d<nearest) {nearest=d; target=i}
  }
  p.target=target
  const aim=target<0?null:s.ghosts[target]
  const was=p.lit
  p.lit=!!input.b && !p.empty && !!aim
  p.work=-1
  if(p.lit){
    if(!was && p.rest<.44) fx('hum',1.7,.36)
    p.rest=.65
    p.battery=Math.max(0,p.battery-.37*dt)
    if(p.battery<=0) {p.empty=true; fx('dash',.56,.47)}
    aim.lit++
  } else {
    p.rest=Math.max(0,p.rest-dt)
    if(!p.rest) p.battery=Math.min(1,p.battery+dt*.235)
    if(p.empty && p.battery>=.5) {p.empty=false; fx('keys',1.48,.45)}
    if(input.a){
      p.work=s.boxes.findIndex(b=>b.q<1 && dst(p,b)<reach)
      if(p.work>=0) s.boxes[p.work].crew++
    }
  }
  let ang=p.ang
  if(p.lit) ang=Math.atan2(aim.y-p.y,aim.x-p.x)
  else if(p.work>=0) {
    const b=s.boxes[p.work]
    ang=Math.atan2(b.y-p.y,b.x-p.x)
  }
  else if(p.moving) ang=Math.atan2(input.y,input.x)
  else if(aim) ang=Math.atan2(aim.y-p.y,aim.x-p.x)
  const delta=ang-p.ang
  p.ang+=Math.atan2(Math.sin(delta),Math.cos(delta))*(p.lit?1:dt*10)
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end) return
  s.grace=Math.max(0,s.grace-dt)
  s.boost=Math.max(0,s.boost-dt)
  if((s.t+2.53)%14<dt) fx('boom',.42,.43)
  for(const b of s.boxes) {b.crew=0; b.flash=Math.max(0,b.flash-dt)}
  for(const g of s.ghosts) g.lit=0
  for(const [i,p] of s.team.entries()) {
    const bot=i===1 && s.solo, input=bot?partner(s):inputs[i]
    approach(p,input.x,input.y,dt,bot?246:203)
    handleLight(s,p,input,dt,fx)
  }
  for(const b of s.boxes) if(b.crew && b.q<1) {
    const last=b.q
    if(s.spark){
      s.spark=false;s.boost=1.2
      b.q=Math.min(1,b.q+.25)
      fx('keys',1.37,.66)
    }
    b.q=Math.min(1,b.q+dt*(b.crew===1?1:s.solo?1.58:1.84)/5.25)
    if(b.q===1){
      s.power++; s.score+=160; b.flash=1
      fx('gem',.88+s.power*.15,.8)
      if(s.power===6) fx('ping',1.18,.9)
    } else if(Math.floor(b.q*7)>Math.floor(last*7)) fx('tick',1.1+b.q,.35)
  }
  for(const [id,g] of s.ghosts.entries()) {
    if(g.mode===0 && (s.t<[4.5,11,17][id] || s.power<[0,2,4][id])) continue
    g.echo=Math.max(0,g.echo-dt)
    g.wait=Math.max(0,g.wait-dt)
    if(g.mode!==2) {
      if(!g.wait) {
        if(g.mode===0 || g.mode===4) {spawn(s,g,id); fx('hum',.48+id*.09,.7)}
        else if(g.mode===1) {g.mode=2; fx('leaf',.45+id*.11,.57)}
        else {g.mode=4; g.wait=2.9-s.power*.205}
      }
      continue
    }
    const [a,b]=s.team
    const d0=dst(a,g)-(a.work>=0?90:0), d1=dst(b,g)-(b.work>=0?90:0)
    if(d1<d0-55) g.target=1
    if(d0<d1-55) g.target=0
    const p=s.team[g.target]
    const direct=Math.atan2(p.y-g.y,p.x-g.x)
    const weave=Math.sin(s.t*2.8+id*2.1)*.34
    let angle=direct+weave, speed=54+8*s.power+Math.min(32,s.t*.53)
    if(g.lit){
      g.burn+=dt*g.lit
      const from=s.team.find(q=>q.lit && q.target===id)
      angle=Math.atan2(g.y-from.y,g.x-from.x)
      speed=dst(g,from)<beam-10?78:0
      if(g.burn>=1.12){
        if(g.lit===2&&s.power<6&&!s.spark){
          s.spark=true
          fx('keys',1.86,.64)
        }
        dissolve(g); fx('splash',.67,.65); continue
      }
    } else g.burn=Math.max(0,g.burn-dt*.35)
    g.dir=direct
    g.x=clamp(g.x+Math.cos(angle)*dt*speed,53,1227)
    g.y=clamp(g.y+Math.sin(angle)*dt*speed,179,639)
    if(!g.lit && !s.grace && s.team.some(q=>dst(g,q)<30)) {
      s.hp--; s.grace=2.7; dissolve(g); fx('hit',.66,.9)
      if(!s.hp) {
        s.end={win:false,title:'Room for two',detail:'The ghosts caught you with '+s.power+' of 6 breakers online.'}
        return
      }
    }
  }
  // The heartbeat follows the closest unlit threat, even with three haunts.
  s.pulse=Math.max(0,s.pulse-dt)
  if(!s.pulse&&!s.grace){
    let closest=240
    for(const g of s.ghosts)if(g.mode===2&&!g.lit)
      closest=Math.min(closest,dst(s.team[0],g),dst(s.team[1],g))
    if(closest<240){
      s.pulse=.32+closest*.0023
      fx('kick',.68,.47-closest*.0013)
    }
  }
  if(s.power===6 && s.team.every(atCar)) {
    s.score+=450+Math.floor(Math.max(0,limit-s.t)*10)+s.hp*100
    s.end={win:true,title:'Checked out',detail:'You escaped together in '+Math.ceil(s.t)+' seconds with '+s.hp+' of 3 hearts.'}
  } else if(s.t>=limit) {
    s.end={win:false,title:'Midnight',detail:s.power===6?'The car was ready, but you both needed to reach it.':'Time ran out with '+s.power+' of 6 breakers online.'}
  }
}

// The static courtyard is painted once. The actors, rain, caustics and light
// sources are redrawn on top, so the simulation never has to store scenery.
function box(c,x,y,w,h,paint,r=0) {
  c.fillStyle=paint
  if(!r) {c.fillRect(x,y,w,h); return}
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fill()
}
function oval(c,x,y,rx,ry,paint) {
  c.fillStyle=paint; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); c.fill()
}
function poly(c,paint,...p) {
  c.beginPath(); c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
  c.closePath(); c.fillStyle=paint; c.fill()
}
function stroke(c,paint,w,...p) {
  c.strokeStyle=paint; c.lineWidth=w; c.beginPath(); c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
  c.stroke()
}
function arc(c,x,y,r,paint,width,q=1,start=-Math.PI/2) {
  c.lineWidth=width; c.beginPath(); c.strokeStyle=paint; c.arc(x,y,r,start,start+TAU*q); c.stroke()
}
function grad(c,y,h,...stops) {
  const g=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
  return g
}
function glow(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00')
  box(c,x-r,y-r,r*2,r*2,g)
}
function txt(c,text,x,y,size,col='#fff',weight=800) {
  c.font=weight+' '+size+'px Outfit, sans-serif'; c.textAlign='center'
  c.textBaseline='middle'; c.fillStyle=col; c.fillText(text,x,y)
}
function star(c,x,y,r,col) {
  poly(c,col,x,y-r*1.26,x+r*.18,y-r*.21,x+r,y,x+r*.18,y+r*.2,
    x,y+r*1.26,x-r*.18,y+r*.2,x-r,y,x-r*.18,y-r*.21)
}
function planter(c,x,y,rnd) {
  oval(c,x+10,y+35,81,48,'#04081d67')
  box(c,x-54,y-32,108,75,'#080f21',18)
  box(c,x-54,y-40,108,73,grad(c,y-40,73,'#788499','#394762','#1d284b'),17)
  box(c,x-49,y-35,98,64,'#0a1528',14)
  for(let i=0;i<135;i++) {
    const a=rnd()*TAU,r=rnd()**.45,bx=x+Math.cos(a)*41*r,by=y+Math.sin(a)*24*r-9
    const h=9+rnd()*15,w=Math.cos(a)*h
    poly(c,['#14455b','#237074','#132e45','#296363','#2d9587','#21405d'][i%6],
      bx-6,by,bx+w,by-h,bx+5,by+5)
    if(i%14===0) oval(c,bx,by-9,3,2,'#f48989')
  }
  box(c,x-4,y-54,8,50,'#0b1e2d',3)
  oval(c,x,y-57,15,17,'#0e1524')
  box(c,x-9,y-64,18,16,'#ffcda0',5)
  glow(c,x,y-57,79,'#ffa96163')
  oval(c,x,y-58,6,7,'#fff5ce')
}

function motel(c,rnd) {
  box(c,0,0,1280,188,grad(c,0,130,'#11122f','#533b70','#ed788f'))
  for(let layer=0;layer<2;layer++){
    for(let x=-15;x<1300;x+=7+rnd()*16) {
      const y=35+layer*26+rnd()*32-26*Math.abs(Math.cos(x/198))
      for(let j=0;j<4;j++) {
        const w=10+j*3
        poly(c,layer?'#11132c':'#272044',x,y+10*j,x+w,y+26+12*j,x-w,y+26+12*j)
      }
    }
  }
  for(let x=-40;x<1350;x+=285){
    box(c,x,20,6,76,'#15172b')
    box(c,x-20,25,44,4,'#15172b')
    c.lineWidth=1.8; c.strokeStyle='#1a172e'; c.beginPath(); c.moveTo(x,25)
    c.quadraticCurveTo(x+142,88,x+285,25); c.stroke()
  }
  box(c,0,62,1280,125,grad(c,68,104,'#090f29','#2e2341','#261934'))
  for(let i=0;i<8;i++){
    const x=i*160, orange=[0,3,6].includes(i), lit=orange || i===1 || i===5
    const tone=orange?'#ffac70':'#52dbf5'
    box(c,x+15,103,47,75,'#5d4666')
    box(c,x+18,105,41,72,grad(c,104,74,'#101027','#273050'))
    box(c,x+25,115,27,20,'#17192c')
    txt(c,'0'+(i+1),x+38,125,12,'#ceabc2')
    box(c,x+32,150,16,18,'#191d39')
    for(let j=0;j<3;j++) box(c,x+33,152+5*j,14,1,'#58455e')
    box(c,x+23,142,5,3,'#f3b575')
    box(c,x+11,176,54,5,'#9e6980')
    box(c,x+72,106,73,54,'#0a1024',2)
    box(c,x+76,110,65,45,lit?grad(c,110,46,tone,orange?'#d84556':'#217da8'):'#242b4e')
    for(let j=0;j<10;j++) box(c,x+76,111+j*4.5,65,1.5,'#0d153067')
    poly(c,'#100e25aa',x+76,110,x+94,110,x+89,132,x+94,155,x+76,155)
    poly(c,'#100e25aa',x+141,110,x+123,110,x+128,132,x+123,155,x+141,155)
    box(c,x+106,110,4,45,'#0e1530')
    box(c,x+69,159,80,3,'#85658a')
    if(lit) glow(c,x+109,132,71,tone+'3c')
    box(c,x-4,86,9,96,'#111329')
    box(c,x-3,94,3,82,'#69506c')
    glow(c,x+9,111,34,'#ff905476')
    box(c,x+6,107,5,9,'#ffdc94',1)
  }
  box(c,0,65,1280,31,grad(c,65,35,'#323456','#161831','#0c1026'))
  for(let x=0;x<1280;x+=12) stroke(c,'#55527277',2,x,67,x-5,88)
  box(c,0,88,1280,13,'#0d1028')
  box(c,0,91,1280,4,'#d94871')
  box(c,0,92,1280,1.5,'#ffb8a4')
  box(c,0,100,1280,20,grad(c,100,21,'#ee57843d','#ee578400'))
  box(c,0,174,1280,14,grad(c,174,14,'#322b49','#5c425a','#241b3c'))
  box(c,0,188,1280,15,grad(c,188,15,'#080c2480','#080c2400'))
  for(let i=0;i<8;i++){
    const x=160*i+10
    for(let j=0;j<11;j++)box(c,x-7+rnd()*6,189+j*5,5+rnd()*12,1+rnd()*2,'#ffbc853d')
  }

  // Streamline marquee with a neon crescent.
  for(const m of [-1,1]) {
    c.save(); c.translate(640,94); c.scale(m,1)
    poly(c,'#13172e',0,-27,136,-27,116,22,0,28)
    for(let i=0;i<3;i++) {
      box(c,41,-18+i*13,84-i*6,5,'#e75681',2)
      box(c,41,-17+i*13,84-i*6,2,'#ffbea3',1)
    }
    c.restore()
  }
  glow(c,640,84,140,'#ff40746b')
  oval(c,640,89,48,48,'#111731')
  arc(c,640,89,44,'#e24277',6)
  arc(c,640,89,44,'#ffc4b2',2)
  oval(c,634,88,28,28,'#ffce87')
  oval(c,646,79,25,25,'#111731')
  star(c,651,81,11,'#83f4fc'); star(c,640,69,4,'#fff3bb'); star(c,665,95,5,'#fff3bb')
}

// The motel windows catch lightning before the thunder reaches the courtyard.
function storm(c,t,power){
  const flash=Math.max(0,1-(t+3.1)%14*2.75)
  if(flash){
    c.save(); c.globalAlpha=flash
    box(c,0,0,1280,720,grad(c,0,570,'#cbebff5b','#91b6ff31','#8eaaff07'))
    glow(c,940,28,325,'#e3ecff55')
    c.restore()
  }
  // Someone is moving behind the blinds of one of the dark rooms.
  const cycle=Math.floor((t+2)/8.7), age=(t+2)%8.7
  const x=[428,748,1228][cycle%3]
  const k=clamp(Math.min((age-2)*1.5,(8.2-age)*2.6),0,1)
  if(k){
    c.save(); c.globalAlpha=k
    glow(c,x,133,70,'#eb549447')
    box(c,x-32,110,65,45,grad(c,110,45,'#f69495','#773763'))
    const shift=clamp((age-3)*4.6,-3,11)
    const u=x-14+shift
    oval(c,u,127,7,11,'#181429')
    poly(c,'#181429',u-15,155,u-12,139,u-4,133,u+4,134,u+14,141,u+17,155)
    stroke(c,'#181429',4,u+7,146,u+15,148,u+23,129)
    for(let f=0;f<4;f++)stroke(c,'#181429',1.5,u+22,132,u+18+f*3,122+Math.abs(f-1)*2)
    for(const m of [-1,1])oval(c,u+m*3.3,126,1.1,1.8,'#ffdfac')
    for(let j=0;j<10;j++)box(c,x-32,111+j*4.5,65,1.6,'#120f286e')
    box(c,x-2,110,4,45,'#11122b')
    for(const m of [-1,1])poly(c,'#21182b99',x+m*33,110,x+m*17,110,x+m*23,138,x+m*18,155,x+m*33,155)
    c.restore()
  }
  for(const m of [-1,1]) for(let i=0;i<3;i++){
    const x=m===1?693:515+i*6, y=76+i*13
    if(power>=i*2+(m===1?2:1)){
      box(c,x,y,72-i*6,6,'#48e6b6',2)
      box(c,x,y+2,72-i*6,2,'#d2fff1',1)
      glow(c,x+35,y,47,'#43faaa58')
    }
  }
}

function basin(c,rnd) {
  box(c,452,320,391,171,'#03071c79',27)
  box(c,452,307,376,171,'#080e24',25)
  box(c,452,305,376,168,grad(c,305,168,'#937591','#ae9ca9','#5a657c'),26)
  for(let x=477;x<820;x+=33) {
    box(c,x,305,2,13,'#3e3458');box(c,x,460,2,13,'#343254')
  }
  for(let y=337;y<458;y+=26){
    box(c,452,y,15,2,'#3b3855'); box(c,813,y,15,2,'#3c3856')
  }
  box(c,464,316,352,146,'#22314c',18)
  box(c,465,320,350,141,grad(c,320,141,'#10304e','#126179','#125570','#12314f'),17)
  c.save(); c.beginPath(); c.roundRect(466,320,348,141,16); c.clip()
  for(let x=480;x<814;x+=23) box(c,x,321,1,141,'#55b9ce0e')
  for(let y=335;y<461;y+=20) box(c,466,y,348,1,'#55b9ce12')
  for(let j=0;j<22;j++){
    const y=321+j*6
    box(c,582+rnd()*58,y,36+rnd()*38,2,'#fd658d2b')
    box(c,616+rnd()*44,y+3,15+rnd()*20,1,'#ffdfa849')
  }
  for(let i=0;i<160;i++) {
    box(c,460+rnd()*351,321+rnd()*140,3+rnd()*26,1+rnd()*1.5,i%2?'#66fffb24':'#1019332a')
  }
  for(let i=0;i<4;i++) glow(c,504+i*89,457,62,'#56e9ff59')
  c.restore()
  for(const x of [498,521]){
    stroke(c,'#2b4760',6,x+2,310,x+2,341)
    stroke(c,'#afcfdf',4,x,311,x,340)
  }
  for(const y of [316,327,338]) box(c,499,y,23,3,'#b5c4d8')
  arc(c,773,418,15,'#0a233984',11)
  arc(c,771,414,15,'#ed735e',10)
  for(let j=0;j<4;j++) arc(c,771,414,15,'#ffdaca',10,.085,j*TAU/4+.28)
}
function ripples(c,t){
  c.save();c.beginPath();c.roundRect(465,320,350,141,17);c.clip()
  for(let j=0;j<28;j++){
    const x=641+Math.sin(j*47+t*3)*9+Math.sin(j*1.2+t*1.3)*3,y=323+j*4.9
    const w=(1-j/36)*(19+Math.cos(t*2+j)*14)
    box(c,x-w,y,w*2,1.8,j%3?'#ffb16e66':'#ff4d8959')
    box(c,x-w-13,y+1,7,1,'#ffe0b56b')
  }
  for(let j=0;j<9;j++){
    const q=(t*1.18+j*.35)%1, x=469+(j*191+Math.floor(t*1.18+j*.35)*79)%343
    const y=323+(j*47+Math.floor(t*1.18+j*.35)*97)%137
    c.globalAlpha=1-q
    c.beginPath();c.ellipse(x,y,2+q*22,1+q*7,0,0,TAU)
    c.strokeStyle='#a6f6fa83';c.lineWidth=1.4;c.stroke()
  }
  c.restore()
}

function yard(c) {
  const rnd=random(44453)
  box(c,0,0,1280,720,grad(c,160,570,'#171530','#272745','#18233f','#0e142c'))
  for(let j=0;j<28;j++) {
    const x=rnd()*1280,y=190+rnd()*505
    glow(c,x,y,110+rnd()*165,j%3===0?'#572e5935':'#16648228')
  }
  for(let y=188;y<720;y+=52) {
    box(c,0,y,1280,1,'#04091d43')
    for(let x=(y%104)*2;x<1280;x+=106) box(c,x,y,1,52,'#060c2349')
  }
  for(let i=0;i<2400;i++) {
    const x=rnd()*1280,y=175+rnd()*540
    box(c,x,y,1+rnd()*23,1+rnd()*2,i%2?'#a7c4ee0c':'#090c241f')
  }
  for(let i=0;i<8;i++) {
    const x=i*160+107, tint=[0,3,6].includes(i)?'#ff916d':'#4cdcff'
    if(i===2 || i===4 || i===7) continue
    glow(c,x,192,117,tint+'2a')
    for(let j=0;j<49;j++) {
      box(c,x-48+rnd()*62,189+j*2.6,rnd()*43,1+2*rnd(),tint+(j<20?'16':'09'))
    }
  }
  for(let i=0;i<18;i++) {
    const x=rnd()*1250,y=239+rnd()*418
    oval(c,x,y,18+rnd()*58,5+rnd()*10,'#0d152947')
    box(c,x-13,y+3,40,1,'#839dda23')
  }
  for(let x=65;x<1240;x+=151) {
    box(c,x,551,3,112,'#b7a09932')
    box(c,x,551,34,3,'#b7a09932')
    box(c,x-31,551,31,3,'#b7a09932')
  }
  for(let i=0;i<70;i++) {
    const x=rnd()*1280
    box(c,x,208+rnd()*439,1+rnd()*4,2,'#f9ad6d39')
  }
  motel(c,rnd)
  glow(c,640,410,264,'#0085b830')
  basin(c,rnd)
  planter(c,257,387,rnd); planter(c,1023,387,rnd)
  for(const m of [-1,1]) {
    c.save(); c.translate(m===1?0:1280,0); c.scale(m,1)
    box(c,0,190,37,489,'#0b1025')
    box(c,31,190,7,489,'#4c4665')
    for(let y=193;y<656;y+=39) box(c,32,y,5,22,'#b08082')
    for(let y=215;y<700;y+=6) {
      const x=rnd()*30-14
      poly(c,['#16314a','#105061','#263851'][Math.floor(rnd()*3)],x-18,y+16,x+rnd()*24,y-22,x+10,y+20)
    }
    c.restore()
  }
  box(c,0,663,1280,57,grad(c,663,57,'#36304b','#14172e','#0c0e24'))
  box(c,0,662,1280,3,'#61637b')
  for(let x=0;x<1280;x+=64) box(c,x,663,3,16,'#10182b')
  for(let i=0;i<270;i++){
    const x=rnd()*1300,y=677+rnd()*60
    const rise=Math.abs(x-640)/640*46
    poly(c,i%3?'#0b1529':'#0c2436',x-15,y+34,x+rnd()*30,y-rise*rnd(),x+12,y+34)
  }
}

let backdrop
function scenery(c) {
  if(!backdrop){
    const surface = typeof OffscreenCanvas!=='undefined' ? new OffscreenCanvas(1280,720)
      : c.canvas?.ownerDocument?.createElement('canvas')
    if(!surface) {yard(c); return}
    surface.width=1280; surface.height=720
    yard(surface.getContext('2d')); backdrop=surface
  }
  c.drawImage(backdrop,0,0)
}

function car(c,on,t) {
  c.save(); c.translate(640,615)
  if(on){
    glow(c,0,-2,154,'#55ffa365')
    c.strokeStyle='#8effca'; c.lineWidth=3; c.setLineDash([11,9])
    c.lineDashOffset=-19*t; c.beginPath(); c.ellipse(0,-13,103,78,0,0,TAU); c.stroke()
    c.setLineDash([])
  }
  oval(c,4,13,82,49,'#080c21aa')
  box(c,-64,-15,128,56,'#060b1a',12)
  box(c,-64,-23,128,50,grad(c,-23,50,'#d86069','#86304f','#4c2444'),10)
  box(c,-67,28,134,7,'#6d657e',3)
  poly(c,'#d35e74',-63,-19,-44,-48,44,-48,63,-19)
  poly(c,'#231d39',-57,-18,-42,-41,42,-41,57,-18)
  poly(c,'#426083',-53,-20,-40,-38,40,-38,53,-20)
  poly(c,'#aca4c259',-48,-20,-32,-38,-14,-38,-29,-20)
  poly(c,'#aca4c234',-25,-20,-9,-38,-3,-38,-19,-20)
  box(c,-45,-49,90,8,'#f58887',4)
  for(const m of [-1,1]) {
    box(c,m*64-7,-20,14,8,'#a84c66',4)
    box(c,m*44-14,1,28,14,'#20162e',5)
    box(c,m*44-11,4,22,8,on?'#fff6a1':'#ea5468',3)
    glow(c,m*44,8,on?47:26,on?'#faffafaf':'#ff48635c')
    if(on) poly(c,grad(c,39,73,'#ffe29d80','#ffffc100'),m*45-13,38,m*45+13,38,m*45+52,111,m*45-52,111)
  }
  box(c,-20,1,40,16,'#24243a',3)
  box(c,-16,4,32,10,'#bea38c',2)
  for(let x=-11;x<14;x+=5) box(c,x,6,2,6,'#605069')
  c.restore()
}

function bolt(c,x,y,col,scale=1) {
  c.save(); c.translate(x,y); c.scale(scale,scale)
  poly(c,col,0,-14,10,-14,3,-3,11,-3,-4,15,-1,3,-9,3)
  c.restore()
}

function breaker(c,b,t,nearby) {
  const {x,y,q}=b, done=q===1, color=done?'#75ffcb':'#ffd074'
  const pulse=Math.sin(t*3+1.1*x)
  if(nearby&&!done){
    c.save()
    c.setLineDash([6,9]);c.lineDashOffset=-t*13
    arc(c,x,y,reach,b.crew?'#ffe1817a':'#ffd07454',2)
    c.restore()
  }
  glow(c,x,y-12,done?58:85+pulse*8,color+(done?'38':'4c'))
  for(let j=0;j<9;j++){
    const u=x+Math.sin(2*t+j*1.2)*8, w=23-j*1.7
    box(c,u-w*.5,y+16+j*4,w,j%3?1.2:2,color+(j<4?'47':'26'))
  }
  oval(c,x,y+6,30,10,'#03091f99')
  box(c,x-18,y-16,36,23,'#0b1027',4)
  box(c,x-24,y-47,48,49,'#060f24',8)
  box(c,x-21,y-45,42,43,done?'#157972':'#b77944',6)
  box(c,x-19,y-43,38,38,'#191c32',5)
  box(c,x-13,y-50,26,5,color,2)
  if(done) stroke(c,color,4,x-9,y-23,x-3,y-16,x+10,y-31)
  else bolt(c,x,y-24,color)
  for(const d of [-1,1]) oval(c,x+14*d,y-9,1.7,1.7,'#bcc1cd')
  if(!done) {
    const h=y-63+pulse*3
    stroke(c,'#110e2c',7,x-8,h-5,x,h+1,x+8,h-5)
    stroke(c,color,4,x-8,h-5,x,h+1,x+8,h-5)
  }
  if(q>0 && !done){
    arc(c,x,y-23,34,'#0a1329',8)
    arc(c,x,y-23,34,'#fff5ae',5,q)
    if(b.crew>0) {
      for(let i=0;i<4;i++) {
        const a=i*2.1+Math.floor(t*6)*1.3,r=38+(t*132+i*7)%20
        star(c,x+r*Math.cos(a),y-23+r*Math.sin(a),2+i,'#fff8b0')
      }
    }
  }
  if(b.flash>0) {
    c.save(); c.globalAlpha=b.flash
    arc(c,x,y-20,32+(1-b.flash)*64,color,3)
    for(let i=0;i<12;i++) {
      const a=i*TAU/12,r=22+(1-b.flash)*(i%3*16+41)
      star(c,x+Math.cos(a)*r,y-20+Math.sin(a)*r,6*b.flash,'#e7ffc7')
    }
    c.restore()
  }
}

function lamp(c,p,i,t,cover) {
  const col=colors[i], focus=p.lit, a=p.ang+(focus?0:Math.sin(t*2+i)*.14)
  const len=cover?410:(focus?beam+15:p.empty?49:p.work>=0?83:195)
  c.save(); c.translate(p.x,p.y-(cover?47:22)); c.rotate(a)
  c.globalCompositeOperation='lighter'
  glow(c,0,0,cover?197:87,col+'25')
  for(let j=0;j<2;j++) {
    const g=c.createLinearGradient(8,0,len,0)
    const tint=j===1?(i?'#ffcbaa':'#a8f7ff'):col
    g.addColorStop(0,tint+(focus?'ad':'58'))
    g.addColorStop(.7,tint+(focus?'38':'19'))
    g.addColorStop(1,tint+'00')
    const w=(j===1?.16:.32)*len*(cover?1.45:1)
    poly(c,g,11,-4,len,-w,len,w,11,4)
  }
  glow(c,len*.75,0,len*.29,col+(focus?'29':'11'))
  if(focus)for(let n=0;n<12;n++){
    const q=(t*1.9+n*.083)%1
    const x=q*len,y=Math.sin(n*79+t)*q*33
    stroke(c,'#f4ffefa9',1.3,x,y,x+7,y)
  }
  c.restore()
}

function focus(c,g,t){
  const twin=g.lit===2,x=g.x,y=g.y-39
  const r=70-g.burn*14,col=twin?'#ffe497':'#b3e5ff'
  for(let j=0;j<6;j++){
    const a=TAU*j/6+t*(twin?2:.7)
    arc(c,x,y,r,col,2,.085,a)
    star(c,x+r*Math.cos(a),y+r*Math.sin(a),twin?6:3,j%2?col:'#fff')
  }
  if(twin){
    glow(c,x,y,93,'#ffcb5e5c')
    bolt(c,x,y-r-17,col,.86)
  }
}
function service(c,s,p,i,t){
  if(p.work<0)return
  const b=s.boxes[p.work]
  if(b.q===1)return
  const color=colors[i],x=p.x,y=p.y-20
  stroke(c,'#13152bbc',5,x,y,b.x,b.y-22)
  stroke(c,color+'a8',2,x,y,b.x,b.y-22)
  const q=(t*2.6+i*.48)%1
  star(c,x+(b.x-x)*q,y+(b.y-22-y)*q,4,'#fff9c8')
  if(s.boost){
    for(let j=0;j<9;j++){
      const a=j*2.4+t*2,r=26+(1.2-s.boost)*27
      star(c,b.x+Math.cos(a)*r,b.y-22+Math.sin(a)*r,5*s.boost,'#ffef97')
    }
  }
}

function worker(c,p,i,t,cover) {
  const col=colors[i], edge=i?'#92355c':'#147b95', shade=i?'#511f42':'#104363'
  const stride=p.moving?Math.sin(p.step)*4:0, angle=p.ang
  const dx=Math.cos(angle),dy=Math.sin(angle)
  c.save(); c.translate(p.x,p.y)
  if(cover) c.scale(2.46,2.46)
  oval(c,0,2,23,7,'#040a1ec2')
  for(const m of [-1,1]){
    box(c,7*m-5,-10+stride*m,11,13,'#070d21',4)
    box(c,7*m-4,-6+stride*m,9,3,edge,1.5)
  }
  c.translate(0,-Math.abs(stride)*.48+Math.sin(t*3+i))
  box(c,-15,-29,30,23,'#060e22',8)
  box(c,-13,-28,26,20,grad(c,-28,20,col,edge),6)
  box(c,-13,-14,26,3,'#fff2bb')
  box(c,-2,-23,3,15,shade)
  box(c,-15,-24,5,10,edge,2)
  box(c,10,-24,5,10,edge,2)
  oval(c,0,-34,20,19,'#080c21')
  oval(c,0,-35,18,17,grad(c,-51,32,col,col,edge))
  arc(c,0,-35,15,'#ffffff82',2,.23,3.63)
  const mx=dx*4
  oval(c,mx,-33,15,12,shade)
  oval(c,mx,-32,12.5,9.6,'#ffbf91')
  poly(c,'#412333',mx-13,-34,mx-10,-41,mx+6,-43,mx+12,-39,mx+10,-35,mx+3,-38,mx-1,-35,mx-2,-38,mx-11,-34)
  for(const m of [-1,1]) {
    oval(c,mx+dx*2.5+m*5,-32+dy*1.5,2,3.1,'#20152c')
    oval(c,mx+dx*2.5+m*5+.35,-33+dy*1.5,.8,.8,'#fff')
  }
  oval(c,mx+dx*2,-26.5,1.7,1.1,'#a34a56')
  box(c,-5,-52,10,6,'#16314c',2)
  box(c,-3,-51,6,4,'#fff9be',1)
  const ax=dx*19,ay=-20+dy*9
  stroke(c,'#060d25',11,dx*10,-19,ax,ay)
  stroke(c,col,7,dx*10,-19,ax,ay)
  c.translate(ax,ay); c.rotate(angle)
  box(c,-5,-4,13,8,'#152237',2)
  box(c,3,-6,7,12,'#080f26',2)
  box(c,8,-5,3,10,p.empty?'#ff8158':'#fff8af',1)
  glow(c,11,0,p.empty?9:17,p.empty?'#ff684f82':'#fff5aead')
  if(p.lit) star(c,11,0,10,'#fff6df')
  c.restore()
}

function phantom(c,g,t,id,cover) {
  const phase=t*3+id*2.3, waving=Math.sin(phase)
  const arrive=g.mode===1, vanish=g.mode===3||g.echo>0
  let scale=cover?2.35:1
  c.save(); c.translate(g.x,g.y)
  if(arrive) {
    const q=1-g.wait/1.5
    glow(c,0,-21,104,'#74399586')
    for(let j=0;j<12;j++){
      const a=j*TAU/12+t,r=62-35*q
      stroke(c,'#ffaed4a6',1.7,r*Math.cos(a),r*Math.sin(a)-20,(r+8)*Math.cos(a),(r+8)*Math.sin(a)-20)
    }
    arc(c,0,-20,32+q*27,'#ff9389a6',2)
    arc(c,0,-20,34,'#ffe9b5',3,q)
    scale*=.24+q*.76; c.globalAlpha=.32+q*.68
  } else if(vanish) {
    const q=g.echo?g.echo/fadeTime:g.wait/.52, age=1-q
    c.globalAlpha=Math.min(1,q*1.5)
    const r=24+age*89
    for(let k=0;k<19;k++){
      const a=k*2.4+age, x=r*Math.cos(a),y=r*.56*Math.sin(a)-36-age*34
      star(c,x,y,2+k%5,'#e3ffff')
      stroke(c,'#99deff72',1.5,x,y+4,x+1,y+11+k%12)
    }
    if(g.echo){
      c.translate(0,-age*34)
      glow(c,0,-32,126,'#6fe9ff9e')
      scale=1+age*.37
      c.beginPath()
      // Shreds of the ghost drift apart when the light breaks its hold.
      for(let y=-115;y<40;y+=11)c.rect(-102,y,204,11-8*age*age)
      c.clip()
    }else scale*=q
  } else if(!cover){
    const glowCol=g.lit?'#8cfff9':'#c392ff'
    for(let j=0;j<11;j++){
      const x=Math.sin(t*3+j)*8, w=25-j*1.6
      box(c,x-w,10+j*3,w*2,1.7,glowCol+(j<5?'46':'23'))
    }
    if(!g.lit){
      const a=g.dir
      arc(c,0,0,30,'#ff638085',2,.21,a-.66)
      const x=Math.cos(a)*33,y=Math.sin(a)*33
      glow(c,x,y,15,'#ff50877a')
    }
  }
  c.scale(scale,scale); c.translate(0,4*waving)
  glow(c,0,-33,92,g.lit?'#a8fdff7d':'#bd79ff74')
  oval(c,0,8,31,7,'#130c3077')
  for(let k=0;k<10;k++){
    const d=(t*.47+k*.29)%1
    const x=(30+d*27)*Math.sin(k*6.86+phase*.4)
    star(c,x,10-111*d,Math.sin(d*Math.PI)*(k%3+1),'#efe6ff')
  }
  // Torn sleeves and long, crooked fingers.
  for(const m of [-1,1]){
    c.save(); c.scale(m,1)
    const h=11*Math.sin(phase*.81+m)
    poly(c,'#8486de',10,-45,29,-42,45,-25+h,57,-47+h,62,-43+h,
      48,-11+h,40,-13+h,37,-5+h,34,-18+h,14,-21)
    poly(c,'#dbd0ff',14,-44,25,-44,44,-26+h,57,-47+h,61,-45+h,47,-19+h,40,-22+h,34,-30+h)
    for(let j=0;j<3;j++) {
      const u=55+j*4,v=-49+h-j*2
      stroke(c,'#e1d9ff',2.5,58,-43+h,u,v,u+6,v-4,u+9,v-.5)
    }
    c.restore()
  }
  c.beginPath(); c.moveTo(-25,-46)
  c.quadraticCurveTo(-31,-13,-45+waving*7,4)
  for(let j=0;j<6;j++) {
    const x=-45+j*15, w=Math.sin(phase+j)*6
    c.quadraticCurveTo(x+12,-16+w,x+15+w,7+Math.sin(j*5+phase)*10)
  }
  c.quadraticCurveTo(24,-18,27,-50); c.closePath()
  c.fillStyle=grad(c,-52,71,'#f5eaff','#b8a6fa','#837ed5','#7572c600');c.fill()
  poly(c,'#6559acaa',-21,-39,-2,-25,21,-40,15,-23,8,1,3,-22,-4,-1,-8,-22,-21,-6)
  const body=grad(c,-85,71,g.lit?'#edfeff':'#e1daff','#bfa9f9','#7466c4')
  oval(c,0,-54,31,32,body)
  oval(c,0,-54,24,25,'#13102c')
  poly(c,'#22193d',-22,-64,0,-79,23,-65,22,-41,2,-31,-19,-46)
  for(const m of [-1,1]){
    c.save(); c.scale(m,1)
    poly(c,body,6,-80,23,-79,28,-68,34,-43,38+waving*m*4,-26,29,-37,28,-23,18,-42,20,-56,8,-72,4,-66,0,-61)
    glow(c,10,-52,18,'#ff4c7ccc')
    poly(c,'#f35b85',3,-53,18,-59,14,-48,8,-47)
    oval(c,10,-52,4.5,3,'#fff6bf')
    c.restore()
  }
  oval(c,0,-40,4.5,7+Math.sin(phase)*1.6,'#070618')
  arc(c,0,-53,30,'#f9f8ff',2.4,.42,3.38)
  if(g.burn>0 && !cover) {
    arc(c,0,-51,35,'#312558',5)
    arc(c,0,-51,35,'#d2fffe',4,g.burn/1.12)
  }
  c.restore()
}

function rain(c,t) {
  for(let k=0;k<3;k++) {
    c.beginPath()
    for(let j=0;j<56;j++){
      const i=j*3+k, speed=335+135*k
      const x=((i*403.53-t*speed*.31)%1320+1320)%1320-20
      const y=(i*i*37.4+t*speed)%770-28
      c.moveTo(x,y); c.lineTo(x-2-k*1.7,y+7+k*5)
    }
    c.strokeStyle=['#b0bfff1e','#a6dfff2b','#e1faff40'][k]; c.lineWidth=.7+.4*k; c.stroke()
  }
  c.beginPath()
  for(let i=0;i<31;i++) {
    const n=t*1.87+i*7.6, f=n%1
    const x=(i*433+Math.floor(n)*131)%1280, y=224+(i*147+Math.floor(n)*72)%424
    c.moveTo(x+f*8,y); c.ellipse(x,y,f*8,f*2.4,0,0,TAU)
  }
  c.lineWidth=1; c.strokeStyle='#a4d6ff39'; c.stroke()
}

function playerName(s,i,view){
  return s.solo&&i?'AI':!view.local&&!s.solo&&view.me===i?'YOU':'P'+(1+i)
}
function readout(c,s,i,view){
  const p=s.team[i],x=i?967:23,y=665,col=colors[i], b=s.boxes[p.work]
  const local=view.local&&i, partner=!view.local&&i!==(view.me||0)
  const repair=s.boxes.some(b=>b.q<1&&dst(p,b)<reach)
  const target=s.ghosts[p.target]
  let status='Light ready',accent=col
  if(s.power===6&&atCar(p))status='At the car'
  else if(p.lit)status='Repelling'
  else if(b&&b.q===1)status='Repaired'
  else if(b)status=(b.crew===2?'Together ':'Repair ')+Math.floor(b.q*100)+'%'
  else if(p.empty)status='Recharging'
  else if(target?.mode===2&&!target.lit)status=partner?'In danger':local?'Hold /':'Hold Shift'
  else if(repair)status=partner?'In range':local?'Hold Enter':'Hold Space'
  else if(p.battery<1)status='Charging'
  if(b)accent='#ffe698'
  else if(p.empty)accent='#ff996f'
  box(c,x,y,290,43,'#060e23ef',13)
  txt(c,playerName(s,i,view),x+31,y+22,15,col,900)
  box(c,x+58,y+13,79,17,'#292d49',4)
  box(c,x+137,y+18,3,7,'#858099',1)
  for(let j=0;j<10;j++){
    const amount=clamp(p.battery*10-j,0,1)
    if(amount)box(c,x+61+j*7.4,y+16,5.9*amount,11,p.empty?'#ff9066':col,1)
  }
  txt(c,status,x+215,y+22,16,accent)
}

function hud(c,s,view) {
  const left=Math.max(0,Math.ceil(limit-s.t))
  box(c,22,18,240,52,'#080c22ea',16)
  bolt(c,50,44,'#ffdb88',1.05)
  txt(c,s.power+' / 6',98,45,24,'#ffedcb',900)
  box(c,141,29,2,30,'#ffffff22')
  for(let i=0;i<3;i++) {
    const x=170+30*i, color=i<s.hp?'#ff7694':'#4d415a'
    oval(c,x-4.5,41,6.4,6.4,color); oval(c,x+4.5,41,6.4,6.4,color)
    poly(c,color,x-10.6,43,x+10.6,43,x,55)
    if(i<s.hp) oval(c,x-5,39,2.2,1.6,'#ffc6c5')
  }
  box(c,968,18,137,52,'#080c22ea',16)
  const tc=left<=20?'#ff8877':'#f8eee0'
  arc(c,997,44,12,tc,2.5); stroke(c,tc,2.5,997,37,997,44,1002,47)
  txt(c,Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),1053,45,25,tc)
  for(let i=0;i<2;i++) {
    const p=s.team[i], col=colors[i]
    const a=s.team[0],b=s.team[1]
    const side=a.x<=b.x?(i?1:-1):(i?-1:1)
    const drift=Math.abs(a.y-b.y)<70?Math.max(0,54-Math.abs(a.x-b.x))*.5:0
    const x=p.x+side*drift, y=p.y-73
    const who=playerName(s,i,view)
    box(c,x-23,y-12,46,27,'#080c22ee',8)
    txt(c,who,x,y-2,13,col,900)
    box(c,x-17,y+7,34,4,'#373654',2)
    if(p.battery>.03) box(c,x-17,y+7,34*p.battery,4,p.empty?'#ffac72':col,1.8)
    readout(c,s,i,view)
  }
  const controls=view.local?s.team:[s.team[view.me||0]]
  const near=controls.some(p=>!p.lit&&s.boxes.some(b=>b.q<1 && dst(p,b)<reach))
  const danger=controls.filter(p=>p.target>=0&&s.ghosts[p.target].mode===2&&!s.ghosts[p.target].lit)
  const working=s.team.some(p=>p.work!==-1)
  const repelling=s.team.some(p=>p.lit)
  let prompt=''
  if(s.power===6) prompt=s.team.every(atCar)?'Both aboard!':s.team.some(atCar)?'One aboard  ·  Bring your partner to the car':'Get to the car together!'
  else if(danger.length&&danger.every(p=>p.empty))prompt='Dodge until the light recharges'
  else if(danger.length)prompt=view.local?'Hold Shift or / to repel the ghost':'Hold Shift to repel the ghost'
  else if(s.spark)prompt='Spark ready  ·  +25% on your next repair'
  else if(s.boost)prompt='Spark discharged  ·  Repair boosted'
  else if(s.ghosts.some(g=>g.lit===2))prompt='Twin beams  ·  Charging a repair spark'
  else if(repelling&&s.team[0].target===s.team[1].target)prompt='Focus both lights here for a repair spark'
  else if(s.boxes.some(b=>b.crew===2&&b.q<1))prompt='Two on the same breaker  ·  Faster repair'
  else if(repelling&&!controls.some(p=>p.lit))prompt='Your partner is holding the ghost back'
  else if(working&&repelling)prompt='Keep the ghost off your partner'
  else if(repelling)prompt='Keep the light on the ghost'
  else if(s.ghosts.some(g=>g.mode===1)&&s.wave===1)prompt='Something is stirring in the pool…'
  else if(s.ghosts.some(g=>g.echo>.32))prompt='Ghost repelled'
  else if(near&&!working)prompt=view.local?'Hold Space or Enter to repair':'Hold Space to repair'
  else if(s.t<5.5 && !working) prompt='Follow the gold bolts to repair the power'
  if(prompt) {
    c.font='600 17px Outfit, sans-serif'
    const w=c.measureText(prompt).width+48
    box(c,640-w/2,667,w,38,'#060e23ef',18)
    txt(c,prompt,640,686,17,s.power===6?'#93ffcf':'#fff1d6',600)
  }
}

export function draw(c,s,view) {
  const cover=view.cover, t=cover?(view.time||0):s.t
  const team=cover?[{...staff(334,0),y:541,ang:-.56,lit:true},{...staff(946,1),y:541,ang:Math.PI+.56,lit:true}]:s.team
  const ghosts=cover?[{...shade(0),x:640,y:410,mode:2}]:s.ghosts
  c.save(); c.lineCap='round'; c.lineJoin='round'
  scenery(c)
  storm(c,t,s.power)
  ripples(c,t)
  for(let i=0;i<19;i++) {
    const x=481+(i*127)%276+Math.sin(t*.8+i)*17
    const y=333+(i*71)%117+Math.cos(t*1.3+i)
    box(c,x,y,16+Math.sin(i+t*3)*12,1.4,'#a2fefd45')
  }
  for(const x of [257,1023]) glow(c,x,330,85+Math.sin(x+t*3)*6,'#ffbe6e24')
  glow(c,640,95,103+Math.sin(t*3)*12,'#ff739724')
  if(!cover){
    car(c,s.power===6,t)
    for(const b of s.boxes) breaker(c,b,t,s.team.some(p=>dst(p,b)<reach))
    for(let i=0;i<2;i++)service(c,s,team[i],i,t)
  }
  for(let i=0;i<2;i++) lamp(c,team[i],i,t,cover)
  for(const [i,g] of ghosts.entries()) if(g.echo>0||g.mode>0&&g.mode<4) {
    phantom(c,g,t,i,cover)
    if(g.lit&&g.mode===2&&!cover)focus(c,g,t)
  }
  if(s.spark&&!cover)for(const p of team){
    const x=p.x+29,y=p.y-45+Math.sin(t*5)*5
    glow(c,x,y,33,'#ffdb5baf')
    bolt(c,x,y,'#ffffaf',.7)
  }
  for(const i of team[0].y>team[1].y?[1,0]:[0,1]) {
    c.save()
    if(!cover && s.grace>0 && Math.cos(t*19)>0) c.globalAlpha=.56
    worker(c,team[i],i,t,cover)
    c.restore()
  }
  rain(c,t)
  const v=c.createRadialGradient(640,370,314,640,370,750)
  v.addColorStop(0,'#03061700');v.addColorStop(1,s.grace>2.4 && !cover?'#e3215799':'#040619ad')
  box(c,0,0,1280,720,v)
  if(!cover) hud(c,s,view)
  c.restore()
}
