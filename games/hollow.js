import {TAU,clamp,mix,dist,rng,circle,rect,line,label,glow,sky} from '../lib/kit.js'

export const meta = {
  id:'hollow', title:'Crystal Hollow', genre:'Adventure', color:'#43efbb',
  goal:'Mine every gold crystal in three caverns before your shared air runs out.',
  controls:'Swim with WASD. Hold Space near gold to mine. Shift dashes and stuns jellyfish.',
  tip:'Twin crystals need both beams. Mine from opposite sides for speed and +35. Link green beacons within 5s to stun jellyfish.',
  target:3000
}

const colors = ['#5ff5ff','#ff819b']
const {sin,cos,abs,floor} = Math
const range = (p,q) => dist(p.x,p.y,q.x,q.y)
export const roomSeed = s => ((s.seed|0) ^ (s.room * 202681)) >>> 0
export const relief = (edge,x) => {
  const i = clamp(floor(x / 40),0,31)
  return mix(edge[i],edge[i+1],x/40-i)
}
function nextRoom(s) {
  s.room++
  s.entered = s.t
  s.exit = 0
  const roll = rng(roomSeed(s))
  s.rock = [[],[]]
  // A wide, continuous swim lane joins the scattered pockets in each wall.
  for (const [j,edge] of s.rock.entries()) {
    const a=roll()*TAU, b=roll()*TAU
    for (let i=0;i<=32;i++) {
      const h = 129+43*sin(i*.51+a)+25*sin(i*1.23+b)+roll()*32+Math.max(0,4-Math.min(i,32-i))*22
      edge.push(Math.round(j ? 720-h : h))
    }
  }
  s.ore = []
  const slots = [0,2,4,6,3,5,7]
  while (slots.length > 3+s.room) {
    const i = floor(roll()*slots.length)
    if (slots[i]>=6 && !(slots.includes(6)&&slots.includes(7))) continue
    slots.splice(i,1)
  }
  slots.unshift(1)
  const big = 1 + floor(roll()*(slots.length-1))
  const pearl = floor(roll()*slots.length)
  slots.forEach((slot,i)=>{
    const x = 162 + 313*floor(slot/2) + Math.round(roll()*90-45)
    const k = slot % 2 ? 1 : -1
    const twin = i === big || (s.room === 3 && i === big%6+1)
    const y = Math.round(relief(s.rock[slot%2],x))-k*(twin ? 67 : 54)
    s.ore.push({x,y,k,twin,pearl:i===pearl,p:0})
  })
  s.left = s.ore.length
  s.loot = null
  s.team = [0,1].map(i=>({
    x:s.ore[0].x-44+100*i, y:Math.max(325,s.ore[0].y-143)+20*i, vx:0, vy:0, dx:1, dy:0, dir:1,
    boost:0, cool:0, hurt:0, target:-1, beam:-1
  }))
  s.jellies = Array.from({length:s.room},(_,i)=>{
    const a = 1080-i*325, b = 325+roll()*60
    return {x:a,y:b,a,b,phase:roll()*TAU,stun:0}
  })
  s.events = []
  // Offset the beacons each dive without advancing the chamber generator.
  s.beacons=[370,910].map((x,i)=>({x:x+floor(roll()*101)-50,y:360+(i?1:-1)*(s.room%2?1:-1)*44,occupied:false}))
  s.lit=-1;s.link=0;s.surge=0
}
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,room:0,air:50,total:0,treasures:0,links:0}
  nextRoom(s)
  return s
}

function burst(s,x,y,kind,value=0) {
  s.events.push({x,y,kind,value,t:s.t})
}
function steer(s,p,u,dt,fx,i) {
  p.cool = Math.max(0,p.cool-dt)
  p.hurt = Math.max(0,p.hurt-dt)
  p.boost = Math.max(0,p.boost-dt)
  const d = Math.hypot(u.x,u.y)
  if (d>.12 && !p.boost) {
    p.dx = u.x/d
    p.dy = u.y/d
    if (abs(p.dx)>.2) p.dir = Math.sign(p.dx)
  }
  if (u.bp && !p.cool && p.hurt<1.7) {
    p.boost = .19
    p.cool = 1.9
    burst(s,p.x,p.y,i?'rose':'ice')
    fx('dash',1+i*.3,.5)
  }
  if (p.boost) {
    p.vx=p.dx*790
    p.vy=p.dy*790
  } else if (p.hurt<1.7) {
    const v=286/Math.max(d,1)
    p.vx=mix(p.vx,u.x*v,dt*14)
    p.vy=mix(p.vy,u.y*v,dt*14)
  }
  p.x=clamp(p.x+p.vx*dt,65,1215)
  p.y=clamp(p.y+p.vy*dt,relief(s.rock[0],p.x)+27,relief(s.rock[1],p.x)-27)
  const active = p.beam
  p.target = -1
  let best=180
  for (let j=0;j<s.ore.length;j++) {
    const o = s.ore[j]
    if (o.p===1) continue
    const d=range(p,o)-(active===j?24:0)
    if (d<best) {
      best=d
      p.target=j
    }
  }
  p.beam = u.a && p.hurt<1.7 && !p.boost ? p.target : -1
  if (p.beam>=0) {
    const dx=s.ore[p.beam].x-p.x
    if(abs(dx)>4) p.dir=Math.sign(dx)
  }
}
function companion(s) {
  const [leader,p] = s.team
  const o=s.ore[leader.target]
  let dx=leader.x+(leader.x>1060?-81:81)-p.x, dy=leader.y-24-p.y
  if (o && leader.beam>=0) {
    dx=o.x+(leader.x>o.x?-66:66)-p.x
    dy=o.y-o.k*60-p.y
  }
  if (abs(dx)>210) dy=360-p.y
  const r=Math.hypot(dx,dy)
  return {x:dx/Math.max(50,r),y:dy/Math.max(50,r),a:leader.beam>=0,bp:r>300}
}
function relay(s,dt,fx){
  s.surge=Math.max(0,s.surge-dt)
  if(s.lit===2 || s.exit)return
  s.link=Math.max(0,s.link-dt)
  if(!s.link)s.lit=-1
  for(const [i,b] of s.beacons.entries()){
    const occupied=s.team.some(p=>range(p,b)<57)
    const entered=occupied&&!b.occupied
    b.occupied=occupied
    if(s.lit===i||!entered)continue
    if(s.lit===-1){
      s.lit=i;s.link=5
      burst(s,b.x,b.y,'signal')
      fx('ping',1.35,.62)
    }else{
      s.lit=2;s.link=0;s.surge=5;s.score+=90;s.links++
      for(const j of s.jellies)j.stun=5
      for(const p of s.team)p.cool=0
      burst(s,b.x,b.y,'signal',90)
      fx('tune',1.55,.82)
      return
    }
  }
}
function flanking(s,i){
  const x=s.ore[i].x,[a,b]=s.team
  return a.beam===i&&b.beam===i&&Math.min(a.x,b.x)<x-24&&Math.max(a.x,b.x)>x+24
}
export function update(s,inputs,dt,fx) {
  s.t += dt
  if (s.end) return
  s.events = s.events.filter(e=>s.t-e.t<1.05)
  if (!s.exit) s.air=Math.max(0,s.air-dt)
  steer(s,s.team[0],inputs[0],dt,fx,0)
  steer(s,s.team[1],s.solo ? companion(s) : inputs[1],dt,fx,1)
  relay(s,dt,fx)
  for (const [i,j] of s.jellies.entries()) {
    const phase = j.phase+(s.t-s.entered)*(.64+s.room*.07)
    j.x = j.a+138*sin(phase)
    j.y = clamp(j.b+132*sin(phase*1.5+i),relief(s.rock[0],j.x)+42,relief(s.rock[1],j.x)-52)
    j.stun=Math.max(0,j.stun-dt)
    if (j.stun || s.exit) continue
    if (s.team.some(p=>p.boost && range(j,p)<120)) {
      j.stun=3.3
      burst(s,j.x,j.y,'stun')
      fx('pop',1.55,.6)
      continue
    }
    for (const p of s.team) {
      if (!p.hurt && range(j,p)<44) {
        p.hurt=1.9
        p.vx=p.x<j.x?-320:320
        p.vy=p.y<j.y?-160:160
        p.beam=-1
        s.air=Math.max(0,s.air-3)
        burst(s,p.x,p.y,'ouch',-3)
        fx('hit',.8,.55)
      }
    }
  }
  for (let i=0;i<s.ore.length;i++) {
    const o=s.ore[i]
    if(o.p===1) continue
    const beams = +(s.team[0].beam===i) + +(s.team[1].beam===i)
    if (!beams || (o.twin && beams<2)) continue
    const flank=flanking(s,i)
    const progress=dt*(o.twin ? .76 : beams===2 ? 1.55 : .6)*(flank?1.5:1)
    if(flank)o.split=(o.split||0)+progress
    o.p += progress
    if (o.p>=1) {
      o.p=1
      s.left--
      s.total++
      const bonus=o.split>=.5
      const points=(o.twin?225:beams===2?130:100)+(bonus?35:0)
      s.score+=points
      s.air=Math.min(60,s.air+1.5)
      burst(s,o.x,o.y,bonus?'split':'ore',points)
      fx('gem',o.twin?1.55:1+.07*(s.total%5),.8)
      if (o.pearl) s.loot={x:o.x,y:o.y,vy:-o.k*440,t:s.t}
      if (!s.left) s.exit=s.t+1.65
    }
  }
  if (s.loot) {
    const l=s.loot
    l.y+=l.vy*dt
    l.vy*=1-3.5*dt
    if (s.t-l.t>.2 && s.team.some(p=>range(p,l)<76)) {
      s.loot=null
      s.air=Math.min(60,s.air+5)
      s.score+=175
      s.treasures++
      burst(s,l.x,l.y,'pearl',175)
      fx('ping',1.6,.68)
    }
  }
  if (!s.air) s.end={win:false,title:'Out of air',detail:'You mined '+s.total+' of 18 crystals on this dive.'}
  else if(s.exit && s.t>=s.exit) {
    if(s.room===3) {
      const bonus=floor(s.air*8)
      s.score+=bonus
      s.end={win:true,title:'Hollow cleared!',detail:'All 18 crystals, '+s.treasures+'/3 pearls and +'+bonus+' for air saved.'}
    } else {
      nextRoom(s)
      fx('splash',.75,.6)
    }
  }
}

// Scenery is painted only when a new chamber is entered.
function shape(c,fill,...v) {
  c.beginPath()
  c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2) c.lineTo(v[i],v[i+1])
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function fade(c,x,y,u,v,a,b) {
  const g=c.createLinearGradient(x,y,u,v)
  g.addColorStop(0,a)
  g.addColorStop(1,b)
  return g
}
function oval(c,x,y,w,h,fill,tilt=0) {
  c.beginPath()
  c.ellipse(x,y,w,h,tilt,0,TAU)
  c.fillStyle=fill
  c.fill()
}
function ring(c,x,y,r,a,b,color,w) {
  c.beginPath()
  c.arc(x,y,r,a,b)
  c.lineWidth=w
  c.strokeStyle=color
  c.stroke()
}
const jade=['#075764','#0b9996','#43e1b4','#aaffdf','#18827d']
const cobalt=['#092d50','#195581','#1b9fac','#5adecf','#0d647c']
const violet=['#281f58','#473890','#8978e9','#d6c4ff','#6446a1']
const amber=['#ac460f','#f9871b','#ffd245','#fffad4','#fcac1f']
function point(c,x,y,w,h,lean,p) {
  c.save()
  c.translate(x,y)
  c.rotate(lean)
  shape(c,p[0],-w,0,-w,-h*.73,0,-h,w,-h*.69,w,0)
  shape(c,p[1],-w,0,-w,-h*.73,-w*.28,-h*.6,-w*.25,0)
  shape(c,p[2],-w*.28,-h*.6,w,-h*.69,w*.38,0,-w*.25,0)
  shape(c,p[3],-w,-h*.73,0,-h,-w*.28,-h*.6)
  shape(c,p[4],-w*.28,-h*.6,0,-h,w,-h*.69)
  shape(c,p[3],-w*.28,-h*.6,w,-h*.69,-w*.15,-h*.55)
  shape(c,p[4],-w*.27,-h*.6,w*.39,0,-w*.24,0)
  c.restore()
}
function fan(c,x,y,scale,rnd,p) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  for (let k=0;k<6;k++) {
    const h=28+rnd()*47
    point(c,0,5,4+h*.09,h,(k-2.5)*.38+rnd()*.16,p)
  }
  c.restore()
}

function vine(c,x,y,n,rnd) {
  let u=x, v=y
  for (let i=0;i<n;i++) {
    const a=u+sin(i*.74+x)*3, b=v+10
    line(c,u,v,a,b,'#064347',2)
    const side=i%2?1:-1
    oval(c,a+side*4,b,4,8,i%3?'#075256':'#067366',side*.75)
    if (rnd()<.25) {
      glow(c,a,b,13,'#67ffbc8c')
      circle(c,a,b,2.1,'#afffe2')
    }
    u=a
    v=b
  }
  circle(c,u,v,2,'#b2ffd8')
}
function cliff(c,s,j,rnd) {
  const edge=s.rock[j], z=j?720:0, k=j?1:-1
  const shore=x=>relief(edge,x)
  const spine=edge.flatMap((y,i)=>[i*40,y])
  // The two stone shelves grow into the water from opposite sides.
  shape(c,fade(c,0,z,0,z-205*k,'#051329','#164359'),0,z,...spine,1280,z)
  for (let i=0;i<32;i++) {
    const x=i*40, h=edge[i], b=edge[i+1], u=x+16+rnd()*10
    const m=mix(h,b,.5)+k*(24+rnd()*50)
    shape(c,rnd()>.5?'#0b223d':'#10364c',x,h,x+40,b,u,m,x-15,m+20*k)
    shape(c,rnd()>.5?'#0c2b42':'#144359',u,m,x+40,b,x+64,m+27*k,x+30,m+74*k)
    shape(c,'#071d35',x,h,x-15,m+20*k,u,m,x+15,h+22*k)
    shape(c,j?'#1d6369':'#1c525e',x,h,x+40,b,u,mix(h,b,.5)+k*(8+rnd()*13))
    line(c,x,h,x+40,b,'#38d5ac85',3)
  }
  for (let i=0;i<56;i++) {
    const x=rnd()*1280, y=shore(x)
    if (s.ore.some(o=>o.k===k && abs(o.x-x)<76)) continue
    if (rnd()<.28) {
      const p=rnd()<.6?cobalt:s.room===3?violet:jade
      const sc = .24+rnd()*.75
      c.save()
      c.translate(x,y+4*k)
      c.scale(1,k)
      glow(c,0,-17,68*sc,'#13ffce47')
      fan(c,0,0,sc,rnd,p)
      c.restore()
    } else if (!j && rnd()<.54) {
      vine(c,x,y-7,2+floor(rnd()*9),rnd)
    } else {
      const radius=5+rnd()*12
      oval(c,x,y+k*4,radius,radius*.65,j?'#13515b':'#0c3d4d')
      oval(c,x,y-2*k,radius*.72,radius*.24,j?'#32a882':'#12877a')
    }
  }
  for(let i=0;i<380;i++) {
    const x=rnd()*1280, y=shore(x)+k*(rnd()*75-3)
    circle(c,x,y,1+rnd()*2,rnd()<.89?'#35b5a837':'#60fdccbf')
  }
  const trace=[]
  for(let x=0;x<=1280;x+=32) trace.push(x,shore(x)+k*(44+rnd()*75))
  shape(c,'#061126',0,z,...trace,1280,z)
}
function backdrop(c,s) {
  const rnd=rng(roomSeed(s)+25)
  const water=['#078e94','#0c9981','#266da0'][s.room-1]
  const sun=['#65ffda','#7fffc3','#66d6ff'][s.room-1]
  sky(c,water,'#041731')
  glow(c,664,70,641,sun+'b0')
  for(let layer=0; layer<3; layer++) {
    const color=['#0964765c','#06466585','#092d4ea6'][layer]
    for(let i=0;i<14;i++) {
      const x=rnd()*1440-80,w=20+rnd()*82
      const y=195+layer*122+rnd()*123
      shape(c,color,x-w,730,x-w*.67,y+159,x-w*.31,y+80,x,y,x+w*.34,y+38,x+w*.55,y+164,x+w,730)
      shape(c,'#22e7bc0e',x,y,x+w*.34,y+38,x+w*.45,670,x+w*.12,y+120)
    }
    if(layer!==1) for(let i=0;i<10;i++) {
      const x=rnd()*1530-110,w=42+rnd()*100,h=110+rnd()*189
      shape(c,color,x-w,0,x+w,0,x+w*.4,h*.52,x,h,x-w*.45,h*.69)
    }
  }
  // Columns, arch, and light shafts in the water above the mining site.
  for(const x of [100,377,939,1210]) {
    const y=rnd()*148+198,w=44+rnd()*46
    shape(c,'#072e4959',x-w*2,0,x+w*2,0,x+w*.5,y-43,x+w*.25,y+114,x+w*1.5,720,
          x-w,720,x-w*.41,y+96,x-w,y)
    shape(c,'#1cb8b21e',x+w*.5,y-43,x+w*.25,y+114,x+w*1.5,720,x,y+110)
  }
  for(let i=0;i<18;i++) {
    const x=280+rnd()*860,w=5+rnd()*117
    shape(c,fade(c,x,70,x-310,690,'#adffe51d','#6ce6fb00'),x,0,x+w,0,x+w-287,695,x-414,695)
  }
  for(let i=0;i<24;i++) {
    c.save()
    c.globalAlpha=.2+rnd()*.25
    fan(c,rnd()*1310,585+rnd()*128,1+rnd()*2.25,rnd,cobalt)
    c.restore()
  }
  for(let i=0;i<415;i++) {
    const x=rnd()*1280,y=rnd()*720
    circle(c,x,y,.35+rnd()*1.2,rnd()>.5?'#61e2c777':'#b0ffff47')
  }
  for(const x of [0,1280]) {
    const d=x===0?1:-1
    shape(c,'#092c40',x,0,x+200*d,0,x+64*d,204,x+27*d,349,x+49*d,475,x+179*d,720,x,720)
    shape(c,'#06152a',x,0,x+117*d,0,x+82*d,137,x+12*d,330,x+34*d,488,x+78*d,720,x,720)
  }
  cliff(c,s,0,rnd)
  cliff(c,s,1,rnd)
  for(const x of [3,1277]) {
    const d=x<100?1:-1
    fan(c,x,654,2.85,rnd,cobalt)
    fan(c,x+38*d,731,2.14,rnd,jade)
    fan(c,x+163*d,740,1.32,rnd,cobalt)
    for(let i=0;i<4;i++) vine(c,x+d*(15+rnd()*60),107,8+floor(rnd()*17),rnd)
    shape(c,'#030f1f',x-4*d,441,x+35*d,597,x+73*d,630,x+126*d,708,x+212*d,720,x-4*d,720)
    fan(c,x+17*d,710,1.3,rnd,jade)
  }
  for(const o of s.ore) {
    c.save()
    c.translate(o.x,o.y)
    c.scale(1,o.k)
    const y = o.twin ? 70 : 54
    fan(c,0,y+12,1.22,rnd,cobalt)
    shape(c,'#09172e',-87,y+12,-43,y-19,23,y-33,71,y,49,y+29,-24,y+35)
    shape(c,'#0e3c4a',-87,y+12,-43,y-19,39,y-30,71,y,11,y-8,-42,y+2)
    c.restore()
  }
}
let scene, sceneKey
function background(c,s,cover) {
  const key=roomSeed(s)+'/'+s.room+'/'+cover
  if (key!==sceneKey) {
    const panel = typeof OffscreenCanvas==='function' ? new OffscreenCanvas(1280,720) : c.canvas?.ownerDocument?.createElement('canvas')
    if(!panel) return backdrop(c,s)
    panel.width=1280
    panel.height=720
    backdrop(panel.getContext('2d'),s)
    scene=panel
    sceneKey=key
  }
  c.drawImage(scene,0,0)
}
function currents(c,t) {
  for(let i=0;i<31;i++) {
    const x=42+(i*391)%1190+12*sin(1.7*i+t), y=600-((i*117+t*(16+i%15))%439)
    const r=1+i%5
    circle(c,x,y,r,'#aefff316','#b6fff758',.9)
    if(r>3) circle(c,x-r*.3,y-r*.4,1,'#d5fff779')
  }
  for (let i=0;i<11;i++) {
    const x=1400-((t*31+(i%4)*28+(i>5?1000:425))%1550), y=290+68*sin(i*8)+12*sin(t*2+i)
    oval(c,x,y,7,3,'#092c477a')
    shape(c,'#092c477a',x+5,y,x+11,y-4,x+11,y+4)
  }
}
function star(c,x,y,r,color='#fffee5') {
  shape(c,color,x,y-r*1.4,x+r*.19,y-r*.22,x+r,y,x+r*.2,y+r*.2,x,y+r*1.4,x-r*.2,y+r*.2,x-r,y,x-r*.2,y-r*.22)
}
function deposit(c,s,o,i,t,cover) {
  if(o.p===1) return
  const active = s.team.filter(p=>p.beam===i)
  const pulse=sin(t*4+i)
  c.save()
  c.translate(o.x,o.y)
  c.scale(1,o.k)
  if(cover) c.scale(1.5,1.5)
  glow(c,0,4,128+6*pulse,'#ffbd2273')
  if (active.length) c.translate(1.4*sin(64*t),1.3*cos(t*58))
  point(c,-20,48,13,59,-.57,amber)
  point(c,14,45,15,57,.79,amber)
  if(o.twin) {
    point(c,8,51,25,112,.21,amber)
    point(c,-9,54,24,104,-.27,amber)
  } else point(c,0,47,24,94,.07,amber)
  point(c,1,54,11,42,.29,amber)
  point(c,-15,53,10,32,-.38,amber)
  star(c,o.twin?28:8,o.twin?-57:-46,8+4*pulse)
  star(c,-32,16,4-2*pulse)
  c.restore()
  if(cover) return
  const y=o.y-o.k*(o.twin?82:63)
  if (o.twin) {
    rect(c,o.x-41,y-13,82,26,'#211c26e8',13)
    for(const [j,p] of s.team.entries()) {
      const x=o.x+(j?25:-25)
      circle(c,x,y,7,p.beam===i?colors[j]:'#253345',colors[j],2)
      if(p.beam===i) circle(c,x,y,3,'white')
    }
    label(c,'×2',o.x,y,15,'#fff8d5')
  }
  if(active.length || o.p) {
    const r=o.twin?60:48
    ring(c,o.x,o.y,r,-Math.PI/2,Math.PI*1.5,'#16253798',7)
    if(o.p) ring(c,o.x,o.y,r,-Math.PI/2,-Math.PI/2+o.p*TAU,'#ffef9e',5)
  }
}
function medusa(c,j,t,scale) {
  c.save()
  c.translate(j.x,j.y)
  const pulse=sin(t*3+j.phase)
  const stunned=j.stun>0
  c.scale(scale*(1+pulse*.07),scale*(1-pulse*.08))
  const a=stunned?'#45c7cf':'#ff62be', b=stunned?'#245778':'#941f72'
  glow(c,0,-4,82,a+'63')
  for (let i=-2;i<=2;i++) {
    c.beginPath()
    const u=i*8, d=sin(t*4+i)*8
    c.moveTo(u,-5)
    c.bezierCurveTo(u-17+d,17,u+17+d,21,u+d,39-6*abs(i))
    c.strokeStyle=i%2?a:stunned?'#bfe2ff':'#ffb7df'
    c.lineWidth=i%2?3:4
    c.stroke()
    circle(c,u+d,39-6*abs(i),2.7,'#ffeaff')
  }
  c.beginPath()
  c.moveTo(-27,2)
  c.bezierCurveTo(-28,-42,28,-38,27,2)
  c.quadraticCurveTo(21,11,13,4)
  c.quadraticCurveTo(0,14,-13,4)
  c.quadraticCurveTo(-21,11,-27,2)
  c.fillStyle=fade(c,0,-28,0,8,a,b)
  c.fill()
  c.lineWidth=2.4
  c.strokeStyle=stunned?'#b4faf8':'#ffb8d5'
  c.stroke()
  oval(c,-8,-21,7,2.7,'#fff5ffbe',-.5)
  for(const k of [-1,1]) {
    if(stunned) line(c,k*11,-5,k*5,-5,'#bdf2ff',2)
    else {
      oval(c,k*8,-5,4,5,'#3f164a')
      oval(c,k*8+1,-6,2,3,'#fff5cb')
      line(c,k*3,-9,k*13,-13,'#541247',2.8)
    }
  }
  if(stunned) for(let i=0;i<3;i++) star(c,cos(t*5+i*2.09)*22,-38+sin(t*5+i*2.09)*5,4)
  c.restore()
}
function ray(c,x,y,o,color,t) {
  const dx=o.x-x,dy=o.y-y
  c.save()
  c.translate(x,y)
  c.rotate(Math.atan2(dy,dx))
  const len=Math.hypot(dx,dy)
  line(c,0,0,len,0,color+'32',19)
  line(c,0,0,len,0,color+'b3',8)
  line(c,0,0,len,0,'#f5fffa',3)
  for(let i=0;i<7;i++) {
    const off=(t*2.7+i/7)%1
    oval(c,off*len,5*sin(off*23+t*28),5,1.9,color)
  }
  for(let i=0;i<11;i++) {
    const phase=(t*4+i*1.13)%1, a=i*7.2
    line(c,len+cos(a)*phase*39,sin(a)*phase*39,len+cos(a)*phase*50,sin(a)*phase*50,'#fff6c8',2.3)
  }
  c.globalCompositeOperation='lighter'
  glow(c,len,0,48,'#fffac6ec')
  c.restore()
}
function diver(c,p,i,t,o,scale,cover) {
  const color=colors[i], shadow=i?'#be365e':'#1784b0'
  const y=p.y+2.2*sin(t*3+i)
  const a=o?Math.atan2((o.y-y)*.8,abs(o.x-p.x)):p.vy*.0009
  const tilt=clamp(a,-1.15,1.15)
  const n=p.dir, kick=sin(t*11+i)
  if(o) {
    const nozzleX=p.x+n*scale*(39*cos(tilt)-13*sin(tilt))
    const nozzleY=y+scale*(39*sin(tilt)+13*cos(tilt))
    ray(c,nozzleX,nozzleY,o,color,t)
  }
  c.save()
  c.translate(p.x,y)
  c.scale(scale*n,scale)
  c.rotate(tilt)
  if(p.hurt>0&&floor(p.hurt*9)%2) c.globalAlpha=.48
  if(p.boost) {
    shape(c,color+'7c',-25,-14,-25,19,-139,0)
    shape(c,'#ddffffcd',-36,-7,-36,10,-102,0)
  }
  glow(c,0,0,68,color+'43')
  if(!o) {
    const torch=fade(c,20,0,155,0,'#d3fff834','#e7ffe800')
    shape(c,torch,21,-9,149,-52,149,35,21,-3)
  }
  for(let k=0;k<5;k++) {
    const f=(t*1.31+i*.3+k*.18)%1
    circle(c,-32-f*(26+k*6),-6-f*f*43+sin(k*5)*7,1.2+f*2.4,'#a5ffee43','#dcffff82',.85)
  }
  // Rubber flippers, breathing tank, suit and brass diving helmet.
  for(let k=0;k<2;k++) {
    c.save()
    c.translate(-18,14+k*6)
    c.rotate((k?-.28:.27)+(k?kick:-kick)*.25)
    rect(c,-22,-3,23,10,'#05162a',5)
    shape(c,k?shadow:color,-13,-4,-33,-7,-27,5,-12,6)
    c.restore()
  }
  oval(c,-10,12,22,14,'#041529')
  oval(c,-10,12,18,11,shadow)
  rect(c,-37,-11,21,32,'#07162b',7)
  rect(c,-34,-8,16,25,'#648398',5)
  rect(c,-32,-7,5,19,color,3)
  rect(c,-36,5,18,4,'#23314a',2)
  circle(c,1,-3,26,'#061828')
  circle(c,1,-3,23.5,shadow)
  circle(c,1,-5,22,color)
  circle(c,4,-4,20,'#e8bb78')
  circle(c,5,-4,18,'#0f253c')
  oval(c,7,-5,16,15,fade(c,0,-19,0,13,'#13526a','#071329'))
  for(const k of [-1,1]) oval(c,11+k*5,-4,2.3,4.6,'#edfffd')
  oval(c,0,-14,6,2,'#cefaffbd',-.55)
  circle(c,-18,-3,7,'#071829')
  circle(c,-18,-3,5,shadow)
  circle(c,-18,-3,2.5,'#fff0be')
  rect(c,13,-23,12,8,'#273047',3)
  rect(c,21,-22,4,6,'#fff9d9',2)
  glow(c,24,-19,15,'#e5ffcdac')
  rect(c,6,10,30,12,'#09172b',6)
  rect(c,14,9,24,9,'#819aab',3)
  rect(c,17,10,15,3,color,2)
  rect(c,32,8,7,11,'#294563',2)
  rect(c,37,8,3,11,o?'white':color,1)
  circle(c,5,17,7,'#071729')
  circle(c,5,17,5,color)
  c.restore()
  if(cover) return
  const h=y-39
  shape(c,'#041926',p.x-10,h-7,p.x+10,h-7,p.x,h+4)
  shape(c,color,p.x-8,h-6,p.x+8,h-6,p.x,h+2)
  if(p.cool) {
    ring(c,p.x,y,35,Math.PI*.27,Math.PI*.73,'#06192e',5)
    ring(c,p.x,y,35,Math.PI*.27,Math.PI*(.27+.46*(1-p.cool/1.9)),color,3.4)
  }
}
export function beaconLight(c,s){
  const glowColor='#72ffd1'
  if(s.lit===2){
    const t=5-s.surge
    if(t<.85){
      c.save();c.globalAlpha=.72*(1-t/.85)
      for(const b of s.beacons)circle(c,b.x,b.y,40+t*900,null,glowColor,5)
      c.restore()
    }
    return
  }
  for(const [i,b] of s.beacons.entries()){
    const on=i===s.lit, r=30+3*sin(s.t*4)
    circle(c,b.x,b.y,r,null,on?'#fff':glowColor,2)
    if(!on&&s.link){
      ring(c,b.x,b.y,42,-Math.PI/2,-Math.PI/2+TAU*s.link/5,'#fff3a3',4)
    }
    for(let j=0;j<3;j++){
      const a=s.t*1.6+j*TAU/3
      circle(c,b.x+r*cos(a),b.y+r*sin(a),3.5,'#fff')
    }
  }
  if(s.link){
    const a=s.beacons[s.lit],b=s.beacons[1-s.lit]
    for(let i=0;i<20;i++){
      const u=.09+.82*((s.t*.59+i/20)%1)
      circle(c,mix(a.x,b.x,u),mix(a.y,b.y,u)+sin(u*14+s.t*4)*7,1.5+i%4*.55,'#96ffdfb0')
    }
  }
}
export function effects(c,s) {
  beaconLight(c,s)
  for(const [i,o] of s.ore.entries()){
    if(o.p===1||(!o.twin&&!s.team.some(p=>p.beam===i)))continue
    const active=flanking(s,i),ready=o.split>=.5
    for(const d of [-1,1]){
      const a=d<0?Math.PI:0,r=48+sin(6*s.t)*3
      const player=s.team.findIndex(p=>p.beam===i&&(p.x-o.x)*d>24)
      const col=ready?'#fff382':player>=0?colors[player]:'#e8fffb9e'
      ring(c,o.x,o.y,r,a-.58,a+.58,col,active?5:2)
      for(const sign of [-1,1])line(c,o.x+d*(r+6),o.y,o.x+d*(r+14),o.y+sign*8,col,3)
      if(active)star(c,o.x+d*r,o.y+sin(s.t*8)*19,6,col)
    }
  }
  for(const e of s.events) {
    const f=(s.t-e.t)/1.05
    const ink=({ore:'#ffdf72',split:'#fff7a4',pearl:'#affff1',ice:colors[0],rose:colors[1],ouch:'#ff95a9',stun:'#c5ffd4',signal:'#76ffcb'})[e.kind]
    c.save()
    c.globalAlpha=Math.max(0,1-f*2.6)
    circle(c,e.x,e.y,12+f*226,null,ink,3)
    if(e.value>0 || e.kind==='stun') {
      c.globalAlpha=1-f
      for (let i=0;i<19;i++) {
        const r=(36+i*4)*(1-(1-f)**4)
        const u=e.x+cos(i*8)*r,v=e.y+sin(i*8)*r+f*f*61
        if(i%3) shape(c,ink,u,v-6,u+3,v,u,v+5,u-3,v)
        else star(c,u,v,5)
      }
    }
    if(e.value) {
      const text=e.value<0?'−3s':e.kind==='pearl'?'+175  •  +5s':e.kind==='split'?'FLANK  +'+e.value:'+'+e.value
      c.globalAlpha=clamp(3-3*f,0,1)
      const y=e.y-(e.kind==='signal'?98:41)-56*f
      label(c,text,e.x,y+2,23,'#081829')
      label(c,text,e.x,y,23,ink)
    }
    c.restore()
  }
}
export function gauges(c,s,view) {
  const color=s.air<12?'#ff869d':'#72ffd1'
  rect(c,20,18,426,47,'#051727ed',23)
  label(c,'O₂',49,42,20,color)
  rect(c,70,37,100,10,'#233c4c',5)
  rect(c,70,37,100*(s.air/60),10,color,5)
  label(c,Math.ceil(s.air)+'s',197,42,19,'white')
  line(c,226,32,226,53,'#346172',1)
  shape(c,'#ffd967',254,29,263,41,254,54,245,41)
  shape(c,'#fff8df',254,29,254,41,245,41)
  shape(c,'#f29523',254,41,263,41,254,54)
  label(c,(s.ore.length-s.left)+'/'+s.ore.length,290,42,19,'#ffe19c')
  line(c,319,32,319,53,'#346172',1)
  label(c,'CAVE '+s.room+' / 3',381,42,16,'#bfeee7')
  if(!s.exit&&(s.link||s.surge)){
    rect(c,474,20,332,43,'#051727ed',21)
    label(c,s.link?'Touch the other beacon   '+Math.ceil(s.link)+'s':'Jellyfish stunned   '+Math.ceil(s.surge)+'s',640,40,18,'#92ffda')
    rect(c,504,55,272*(s.link||s.surge)/5,3,'#72ffd1',2)
  }
  let message=''
  if(s.exit) message=s.room===3?'All crystals recovered!':'Cave clear!    Diving deeper…'
  else if(s.ore.some((o,i)=>o.p<1&&flanking(s,i)))message='Opposite sides   •   1.5× mining speed'
  else if(s.ore.some((o,i)=>o.twin && o.p<1 && s.team.filter(p=>p.beam===i).length===1)) {
    message='Twin crystal  •  Mine from both sides'
  } else if(!s.total && s.t<10 && !s.team.some(p=>p.beam!==-1)) {
    message=view.local?'Swim near gold  •  Hold Space or Enter':'Swim near gold  •  Hold Space to mine'
  } else if(s.loot) message='Grab the pearl for +5s of air'
  else if(!s.links&&s.lit<0&&s.total===1&&s.t<15)message='Touch both green beacons to stun jellyfish'
  if(message) {
    const w=message.length*9+34
    rect(c,640-w/2,653,w,42,'#061526ee',21)
    label(c,message,640,674,17,'#edfff9')
  }
}
export function draw(c,state,view) {
  const cover=view.cover
  const t=cover?(view.time||0):state.t
  let s=state
  if(cover) {
    const y=relief(s.rock[1],640)-86
    s={...s,ore:[{x:640,y,k:1,twin:true,p:0}],
       team:[{x:428,y:y-122,dir:1,beam:0},{x:852,y:y-172,dir:-1,beam:0}],
       jellies:[{x:190,y:310,phase:4},{x:1092,y:393,phase:1}]}
  }
  c.save()
  c.lineJoin='round'
  c.lineCap='round'
  background(c,s,cover)
  currents(c,t)
  if(!cover&&s.lit!==2)for(const b of s.beacons){
    glow(c,b.x,b.y,64,'#25ffb8aa')
    circle(c,b.x,b.y,20,'#075f6e','#67ffd6',4)
    star(c,b.x,b.y,12)
  }
  s.ore.forEach((o,i)=>deposit(c,s,o,i,t,cover))
  if(!cover && s.loot) {
    const {x,y}=s.loot
    glow(c,x,y,60,'#aaffedb8')
    circle(c,x,y,16,'#7fe7ff','#b5fff4',3)
    circle(c,x,y-4,13,'#e4e9ff')
    circle(c,x-4,y-7,6,'#fff')
    star(c,x+10,y-12,7+sin(t*6)*3)
  }
  s.jellies.forEach(j=>medusa(c,j,t,cover?1.42:1))
  s.team.forEach((p,i)=>{
    const o=s.ore[p.beam]
    diver(c,p,i,t,o&&o.p!==1?o:null,cover?2.42:1,cover)
  })
  if(!cover) {
    effects(c,s)
    gauges(c,s,view)
    if(s.exit || (s.room>1 && t-s.entered<.3)) {
      const amount = s.exit ? clamp(1-(s.exit-t)/.32,0,1) : clamp(1-(t-s.entered)/.3,0,1)
      rect(c,0,0,1280,720,'rgba(3,26,42,'+amount+')')
    }
  }
  c.restore()
}
