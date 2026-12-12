export const meta = {
  id: 'skyline', title: 'Skyline Relay', genre: 'Action', color: '#ff9977',
  goal: 'Get both runners to the helipad before you lose five hearts.',
  controls: 'Auto-run. Left/right adjusts pace. Tap Space to jump, then again to double jump. Shift boosts or rescues your partner.',
  tip: 'Two synced jumps earn a net. Both runners through a hoop restore a heart. Grab six shards each in one gap to recharge boosts faster.',
  target: 5800
}

const TAU = Math.PI * 2, FINISH = 25
const inks = ['#5ff5ff', '#ff819b']
const clamp = (v,a,b) => Math.max(a,Math.min(b,v))
const mix = (a,b,t) => a+(b-a)*t
function noise(seed,i) {
  let n = Math.imul(i + 4419, 0x9e3779b1) ^ seed
  n = Math.imul(n ^ n >>> 16, 0x7feb352d)
  n = Math.imul(n ^ n >>> 15, 0x846ca68b)
  return ((n ^ n >>> 16) >>> 0) / 4294967296
}
function start(seed,i) {
  return i === 0 ? -430 : 970*i + Math.floor((noise(seed,i)-.5)*205)
}
function roof(seed,i) {
  const x = start(seed,i), next = start(seed,i+1)
  const long = i>3 && (i%5===4 || (i>12 && i%5===2))
  const gap = (long ? 338 : i<4 ? 130 : 166) + Math.floor(noise(seed,i+100)* (i<4 ? 36 : 68))
  const y = i===0 ? 515 : i===FINISH ? 485 : 447+Math.floor(noise(seed,i+200)*109)
  return {x, y, end:i===FINISH ? x+1900 : next-gap, long, gap, i}
}
function runner(d) {
  return {x: d ? 55 : 165, y:515, v:0, on:true, roof:0, air:1, grace:0,
    queue:0, last:-5, sync:-1, cooldown:0, wind:0, wing:0, land:0, jump:0, down:0,
    flip:0, step:0, mask:0, cleared:0, show:'', flash:0, done:false}
}
export function create(seed,solo) {
  return {seed,solo,t:0,score:0,p:[runner(0),runner(1)],hp:5,cam:-263,
    saved:0,syncs:0,hurt:0,fallGuard:0,charge:0,netRoof:-1,
    hoops:{},rings:0,shards:{},sweeps:0,notice:'',noticeUntil:0}
}
function message(p,str,t=.8) { p.show=str; p.flash=t }
function announce(s,str) { s.notice=str; s.noticeUntil=s.t+1.45 }
function takeoff(s,p,q,air,fx) {
  p.v=air ? -650 : -742
  p.air=air ? 0 : 1
  p.on=false
  p.queue=p.grace=0
  p.jump=.31
  if(air) p.flip=.39
  else {
    const edge=roof(s.seed,p.roof).end
    p.last=p.roof<FINISH && p.x>=edge-126 ? s.t : -5
    if(p.last===s.t && q.roof===p.roof && s.t-q.last<.38 && p.sync!==p.roof && q.sync!==p.roof) {
      q.sync=p.sync=p.roof
      q.wind=p.wind=.68
      s.syncs++
      s.score+=80
      const unlocked=s.charge===1
      s.charge=Math.min(s.charge+1,2)
      if(unlocked) announce(s,'SAFETY NET READY   +80')
      else announce(s,'SYNC JUMP   +80')
      fx('ping',1.2,.53)
    }
  }
  fx('jump',air ? 1.48 : p===s.p[0] ? 1.05 : .88,.52)
}
function recover(s,p,q,help,fx) {
  const dest=Math.min(FINISH,Math.max(p.roof+1,q.roof))
  const r=roof(s.seed,dest)
  p.x=clamp(q.x-65,r.x+43,r.end-265)
  p.y=r.y-48
  p.on=false
  p.air=1
  p.roof=p.cleared=dest
  p.grace=p.down=p.queue=0
  p.mask=0
  p.v=-245
  p.jump=.31
  if(help) {
    p.wind=.7
    s.saved++
    s.score+=40
    message(p,'SAVED +40',1.05)
    fx('bell',1.5,.82)
  } else {
    if(s.fallGuard<=0) {
      s.hp--
      s.hurt=.62
      s.fallGuard=1.1
      fx('hit',.85,.68)
    }
    message(p,'BACK IN!',.7)
  }
}
function boost(s,p,q,fx) {
  if(p.cooldown>0 || p.down || q.done) return
  p.cooldown=6
  if(q.down) recover(s,q,p,true,fx)
  else {
    q.wind=1.1
    q.wing=2.85
    q.air=1
    if(!q.on && q.v>0) q.v=-320
    message(q,'BOOST!',.72)
    fx('dash',1.25,.65)
  }
}
function bot(s,p,q) {
  const r=roof(s.seed,p.roof)
  const next=roof(s.seed,Math.min(FINISH,p.roof+1))
  const ahead=r.end-p.x
  const jump=p.roof<FINISH && (p.on ? ahead<42 :
    p.air && p.v>35 && p.x<next.x-28 && (r.long || p.y>next.y-97 || next.x-p.x>115))
  return {x:clamp((q.x-p.x-64)/190,-.38,.65),ap:jump,bp:q.down>0 && q.down<1.2}
}
function gold(a,b,k) {
  const f=k/6
  return {x:mix(a.end-56,b.x+65,f), y:mix(a.y,b.y,f)-39-Math.sin(f*Math.PI)*(a.long ? 198 : 123)}
}
function hoop(a,b){
  return {x:(a.end+b.x)/2,y:(a.y+b.y)/2-181}
}
function enterHoop(s,p,r,n,fx){
  const h=hoop(r,n),i=r.i,bit=p===s.p[0]?1:2
  if((s.hoops[i]&bit) || Math.hypot(p.x-h.x,p.y-38-h.y)>61)return
  s.hoops[i]=(s.hoops[i]||0)|bit
  if(s.hoops[i]===3){
    s.rings++;s.score+=120
    announce(s,s.hp<5?'TEAM HOOP   +1 HEART':'TEAM HOOP   +120')
    s.hp=Math.min(5,s.hp+1)
    fx('tune',1.6,.8)
  }else fx('ping',.93,.5)
}
function move(s,p,q,u,dt,fx) {
  for(const key of ['queue','jump','wind','cooldown','wing','land','flash','grace','flip'])
    p[key]=Math.max(0,p[key]-dt)
  if(p.done) return
  const r=roof(s.seed,p.roof)
  const n=roof(s.seed,Math.min(FINISH,p.roof+1))
  if(p.spring){
    const f=clamp((s.t-p.spring.at)/.68,0,1)
    p.x=mix(p.spring.x,Math.max(n.x+75,p.spring.x+132),f)
    p.y=mix(p.spring.y,n.y,f)-Math.sin(Math.PI*f)*160
    if(f===1){
      p.spring=null; p.on=true; p.land=.22
      p.roof=p.cleared=n.i; p.mask=0; p.v=0; p.air=1
    }
    return
  }
  if(p.down>0) {
    p.down-=dt
    if(p.down<=0) recover(s,p,q,false,fx)
    return
  }
  if(u.ap) p.queue=.13
  if(p.queue && (p.on || p.grace || p.air)) takeoff(s,p,q,!p.on&&!p.grace,fx)
  const sep=q.x-p.x
  const speed=clamp(350+4*p.roof + (u.x||0)*96 + (p.wind ? 102 : 0)
    + clamp((sep-155)*1.85,0,176)-clamp((-sep-165)*1.9,0,235),185,645)
  const d=Math.min(1,.37+s.t*.45)*speed*dt
  p.x=Math.min(p.x+d,start(s.seed,FINISH)+340)
  p.step+=d*.053
  if(p.on && p.wing && r.i<FINISH && p.x>r.end-39) {
    takeoff(s,p,q,false,fx)
    p.v=r.long ? -885 : -775
    p.wind=.92
    p.wing=0
  }
  if(p.on && p.x>r.end+5) { p.on=false; p.v=0; p.grace=.115 }
  if(!p.on) {
    const oldY=p.y
    p.v+=1910*dt
    p.y+=p.v*dt
    const dest=(p.x>n.x-13 && r.i<FINISH) ? n : r
    if(p.v>=0 && oldY<=dest.y+20 && p.y>=dest.y && p.x<=dest.end+5 && p.x>=dest.x-13) {
      p.on=true
      p.y=dest.y
      p.land=.22
      p.flip=0
      p.air=1
      p.v=0
      p.grace=0
      if(dest.i>p.roof) {
        p.roof=dest.i
        p.mask=0
        p.cleared=dest.i
        p.wing=0
        s.score+=75
        fx('pop',1.04,.37)
      }
    } else if(p.y>Math.max(n.y,r.y)+63 || p.y>601) {
      if(r.i<FINISH && (s.charge===2 || s.netRoof===r.i)){
        if(s.netRoof!==r.i){s.netRoof=r.i; s.charge=0}
        p.spring={at:s.t,x:p.x,y:p.y}
        p.v=p.queue=p.grace=p.wing=0; p.wind=.68
        message(p,'CAUGHT!',.65)
        fx('jump',1.69,.8)
        return
      }
      p.down=1.62
      p.v=0
      p.wind=p.wing=p.flip=0
      p.flash=0
      fx('hit',1.15,.46)
    }
  }
  if(r.i<FINISH && p.x>=r.end-100 && p.roof===r.i) {
    if(r.long && !p.down) enterHoop(s,p,r,n,fx)
    for(let k=0;k<7;k++) {
      if(p.mask & (1<<k)) continue
      const g=gold(r,n,k)
      if(Math.abs(p.x-g.x)<34 && Math.abs(p.y-33-g.y)<48) {
        p.mask|=1<<k
        s.score+=10
        fx('gem',.96+k*.117,.28)
        // Keep the first runner's tally after they land and reset their mask.
        const pair=s.shards[r.i]??=[0,0]
        const i=p===s.p[0]?0:1
        if(++pair[i]===6&&pair[1-i]>=6){
          s.sweeps++;s.score+=45
          for(const runner of s.p)runner.cooldown=Math.max(0,runner.cooldown-2.5)
          announce(s,'SHARD DUO   +45   •   BOOSTS −2.5s')
          fx('tune',1.82,.62)
        }
      }
    }
  }
  if(p.roof===FINISH && p.x>=start(s.seed,FINISH)+267 && p.on) {
    p.done=true
    p.x=start(s.seed,FINISH)+275
    fx('bell',1.4,.58)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end) return
  const [a,b]=s.p
  const u=s.solo ? [inputs[0],bot(s,b,a)] : inputs
  s.hurt=Math.max(0,s.hurt-dt)
  s.fallGuard=Math.max(0,s.fallGuard-dt)
  for(let i=0;i<2;i++) {
    const p=s.p[i],q=s.p[1-i]
    if(u[i].bp || (u[i].b && q.down)) boost(s,p,q,fx)
  }
  move(s,a,b,u[0],dt,fx)
  move(s,b,a,u[1],dt,fx)
  const mid=(a.x+b.x)*.5
  s.cam=mix(s.cam,clamp(mid-318,Math.max(a.x,b.x)-769,Math.min(a.x,b.x)-113),dt*6.4)
  if(s.hp<=0) s.end={win:false,title:'Out of lifelines',detail:'You crossed '+Math.min(a.cleared,b.cleared)+' of '+FINISH+' gaps with '+s.syncs+' synced jumps.'}
  else if(a.done && b.done) {
    s.score+=150*s.hp
    s.end={win:true,title:'Skyline cleared!',detail:s.syncs+' synced jumps, '+s.sweeps+' shard duos, '+s.rings+' team hoops and '+s.saved+' rescues.'}
  }
}


// The harbor is a painted backdrop. Nearer apartment blocks scroll separately.
function box(c,x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h) }
function dot(c,x,y,r,col) { c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill() }
function path(c,xy) {
  c.beginPath(); c.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1])
}
function poly(c,xy,col) { path(c,xy); c.closePath(); c.fillStyle=col; c.fill() }
function stroke(c,xy,col,w=1) { path(c,xy); c.strokeStyle=col; c.lineWidth=w; c.stroke() }
function grad(c,y,h,...cols) {
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a))
  return g
}
function flare(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00')
  box(c,x-r,y-r,r*2,r*2,g)
}
function pill(c,x,y,w,h,r,col) {
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=col; c.fill()
}
function label(c,s,x,y,size,color='#fff',align='center') {
  c.fillStyle=color; c.textAlign=align; c.textBaseline='middle'
  c.font='800 '+size+'px Outfit, sans-serif'; c.fillText(s,x,y)
}
function clouds(c,x,y,w,h,seed,colors) {
  // Ragged, wind-stretched cloud banks, lit along their lower edges.
  for(let j=0;j<3;j++) {
    const pts=[]
    for(let i=0;i<=86;i++) {
      const f=i/86
      const scallop=.32*Math.abs(Math.sin(f*18+seed))+.22*Math.abs(Math.sin(f*43))+.11*noise(seed,i)
      pts.push(x+f*w,y-h*Math.sin(f*Math.PI)*(.3+scallop+j*.10)-j*2.2)
    }
    for(let i=26;i>=0;i--) {
      const f=i/26
      pts.push(x+w*f,y+(Math.sin(f*9)*.08+noise(seed,i)*.07)*h-j*3.8)
    }
    poly(c,pts,colors[j])
  }
  for(let i=0;i<14;i++) {
    const u=noise(seed,i+6),v=noise(seed+50,i)
    const xx=x+w*u,yy=y+5+v*h*.18
    poly(c,[xx,yy,xx+w*.19,yy-3,xx+w*.12,yy,xx+w*.05,yy+2],colors[i%3])
  }
}
function tower(c,x,y,w,bottom,n,col,shade,light,windows) {
  const edge=x+w*.73
  const h=bottom-y,rad=n%6===0
  box(c,x+w*.12,y-7,w*.65,8,col)
  box(c,x,y,w,h,col)
  box(c,edge,y,w*.27,h,shade)
  box(c,x,y,w,1.5,light)
  box(c,x+w-2,y,2,h,light)
  if(rad) {
    box(c,x+w*.35,y-18,w*.26,14,col)
    box(c,x+w*.46-1,y-53,2,41,col)
    box(c,x+w*.46-2,y-37,4,20,col)
    dot(c,x+w*.46,y-53,1.8,'#ffd792')
  }
  for(let i=0;i<Math.floor(h/8)-1;i++) {
    if(n%4===1 && i%3===0) box(c,x,y+i*8,w,2,shade)
    for(let j=0;j<Math.floor(w/7)-1;j++) {
      const v=noise(n,i*73+j)
      if(v<.42) continue
      box(c,x+4+j*7,y+5+i*8,3.8,3.2,v>.88 ? windows : light)
    }
  }
}
function bridge(c) {
  const base='#9d4975', edge='#f58470'
  for(let x=12;x<1290;x+=8) {
    const u=((x-493+578)%578)/578
    const y=252+127*Math.sin(u*Math.PI)**.76
    if(x%16===12) box(c,x,y,1.15,397-y,'#b85b72')
    const y2=252+127*Math.sin(((x+8-493+578)%578)/578*Math.PI)**.76
    stroke(c,[x,y,x+8,y2],base,2.5)
  }
  for(const x of [493,1071]) {
    for(const k of [-1,1]) {
      const a=x+k*14
      poly(c,[a-7,449,a-3,237,a+4,237,a+9,449],base)
      box(c,a+3,237,2,211,edge)
      dot(c,a,234,2,'#ffe596')
    }
    for(let i=0;i<4;i++) {
      const y=252+i*40
      box(c,x-16,y,32,6,base)
      stroke(c,[x-11,y,x+11,y+38,x-11,y+38,x+11,y],base,2)
    }
  }
  box(c,0,397,1280,8,base)
  box(c,0,397,1280,1.5,edge)
  for(let x=0;x<1280;x+=23) box(c,x,394,6,1.8,'#ffdf8f')
}
function harbor(c) {
  box(c,0,0,1280,720,grad(c,0,475,'#372258','#843769','#dd567a','#ff8c71','#ffd973'))
  const sx=836,sy=285
  flare(c,sx,sy,475,'#ff9c4dc9')
  for(let i=0;i<130;i++) {
    const x=1280*noise(3,i),y=134*noise(4,i)
    box(c,x,y,1.6,1.6,i%4===1 ? '#ffd7cf99' : '#fff3f336')
  }
  for(let i=0;i<10;i++) {
    const x=noise(7,i)*1220,y=55+noise(8,i)*287
    poly(c,[x-140,y,x+230,y-15,x+50,y-3,x-190,y+6],'#ffaca72b')
  }
  const high=['#ff9687','#ea6686','#a34475']
  clouds(c,-85,120,454,79,2,high)
  clouds(c,918,84,451,76,23,high)
  clouds(c,280,136,258,19,78,['#fe9798','#dc5a82','#b24e7b'])
  clouds(c,1042,188,409,49,5,['#ffa970','#f17c7e','#cf567b'])
  clouds(c,-112,247,748,66,6,['#ffb06f','#ff8471','#e56374'])
  clouds(c,390,256,309,23,98,['#ffc670','#ff9d65','#f48670'])
  flare(c,sx,sy,226,'#ffed87ee')
  dot(c,sx,sy,115,grad(c,sy-115,224,'#fffdeb','#fff9b0','#ffd66c'))
  for(const [x,y,w,h] of [[890,225,198,5],[651,258,170,4],[880,289,205,4],[609,318,247,6],[756,333,270,3],[655,353,372,6],[763,363,231,7]]) {
    poly(c,[x,y,x+w*.7,y-h,x+w,y,x+w*.32,y+h*.62],'#ffb46bcd')
  }
  for(let k=0;k<2;k++) {
    const pts=[-20,455]
    for(let i=0;i<=135;i++) {
      const x=i*10
      const y=350+k*23+12*Math.sin(x*.021+k)+10*Math.sin(x*.009)+noise(12+k,i)*6-Math.max(0,Math.abs(804-x)-219)*.13
      pts.push(x,y)
    }
    pts.push(1320,453)
    poly(c,pts,k===0 ? '#e57576' : '#ce6574')
  }
  for(let i=0,x=-5;x<1280;i++) {
    const w=11+noise(15,i)*23
    const h=28+noise(16,i)**2*97+(Math.abs(x-815)*.07)
    tower(c,x,435-h,w,444,i,'#be5b77','#d66677','#f07d76','#ffcd76')
    x+=w-1
  }
  box(c,0,429,1280,300,grad(c,429,219,'#fa8b77','#af5986','#493d73'))
  for(let i=0;i<420;i++) {
    const x=noise(20,i)*1280, y=noise(21,i)*250+429
    box(c,x,y,3+noise(111,i)*67,1+noise(22,i)*2,Math.abs(x-813)<94 ? '#ffd97e' : '#753d7a56')
  }
  bridge(c)
  flare(c,sx,sy+52,245,'#ffbc6342')
  for(let i=0,x=-30;x<1360;i++) {
    const w=26+noise(59,i)*44, h=25+noise(43,i)**2*155
    if(x<413||x>1122) tower(c,x,482-h,w,550,i+79,'#673d70','#a94f78','#b15d81','#ffbf80')
    x+=w+3
  }
  tower(c,144,183,54,528,12,'#66396c','#b85375','#ba5880','#ffc482')
  tower(c,153,153,35,240,6,'#66396c','#b85375','#ba5880','#ffac73')
  tower(c,1221,224,66,528,12,'#693968','#b35476','#bc5f80','#ffc381')
}
function blocks(c) {
  for(let i=0,x=0;x<1790;i++) {
    const w=54+noise(36,i)*86,y=472+noise(117,i)*126
    tower(c,x,y,w,720,i+12,'#493262','#6a3c6c','#87547d','#f89c82')
    box(c,x+8,y-17,w*.39,17,'#493262')
    if(i%3===0) {
      box(c,x+20,y-59,3,49,'#493262')
      stroke(c,[x+5,y-49,x+45,y-49],'#493262',2)
    }
    x+=w+14
  }
}
let backdrop,near
function cache(c,w,render) {
  const t=typeof OffscreenCanvas!=='undefined' ? new OffscreenCanvas(w,720) : c.canvas?.ownerDocument?.createElement('canvas')
  if(!t) return null
  t.width=w; t.height=720; render(t.getContext('2d'))
  return t
}
function city(c,cam,time) {
  backdrop ||= cache(c,1280,harbor)
  near ||= cache(c,1920,blocks)
  if(backdrop) c.drawImage(backdrop,0,0)
  else harbor(c)
  const x=Math.round(((cam*.24)%1920+1920)%1920)
  if(near) {
    c.drawImage(near,-x,0)
    if(x>640) c.drawImage(near,1920-x,0)
  } else blocks(c)
  for(let i=0;i<7;i++) {
    const bx=1460-((time*29+787+i*39+noise(9,i)*15+cam*.032)%1620)
    const by=161+Math.abs(i-3)*13+Math.sin(time*2+i)*4
    const f=3+Math.sin(i*2+time*5)*3
    stroke(c,[bx-8,by-f,bx-4,by-f*.86,bx,by,bx+4,by-f*.88,bx+10,by-f],'#672f57',1.8)
  }
}
function chevron(c,x,y,size,col) {
  poly(c,[x-size,y-size,x-size*.32,y-size,x+size*.66,y,x-size*.32,y+size,x-size,y+size,x,y],col)
}
function roofArt(c,r,time,seed,cover) {
  const x=r.x,y=r.y,e=r.end,w=e-x,a='#1e1b3c',b='#342653',dark='#12132d'
  const z=noise(seed+1200,r.i)
  c.save()
  c.translate(x,y)
  if(r.i===FINISH) {
    for(const xx of [107,450]) {
      box(c,xx,-169,6,170,a)
      for(let k=0;k<3;k++) for(let j=0;j<5;j++) {
        box(c,xx+5+j*12,-169+k*12,12.5,12.5,(j+k)%2 ? a : '#fff2b0')
      }
      flare(c,xx+2,-174,38,'#fff782d1')
      dot(c,xx+2,-174,5,'#fffedb')
    }
    pill(c,176,-119,201,49,8,a)
    label(c,'HELIPAD',277,-94,26,'#fffaa0')
  } else {
    // Clipped railings, tanks and vents on the far side of the roof.
    const rail=w*.65
    stroke(c,[60,-16,60,-48,rail,-48,rail,-18],b,4)
    stroke(c,[60,-35,rail,-35],b,2)
    for(let xx=60;xx<rail;xx+=49) box(c,xx,-48,3,35,b)
    const v=w*.32
    if(z>.52 || r.i===0) {
      stroke(c,[v-12,-13,v-12,-94,v+44,-14,v+44,-94,v-12,-14],b,5)
      box(c,v-19,-141,70,69,b)
      box(c,v+33,-141,18,69,'#764465')
      for(let j=0;j<4;j++) box(c,v-19,-140+j*21,70,3,a)
      poly(c,[v-25,-140,v+16,-162,v+57,-140],a)
      stroke(c,[v+17,-162,v+57,-140],'#fb9675',2)
      box(c,v-27,-141,86,5,a)
    } else {
      box(c,v,-81,7,66,b)
      box(c,v+22,-112,3,96,b)
      for(let j=0;j<4;j++) box(c,v-2+j*4,-106+j*8,48-j*8,2,b)
    }
    for(let i=0;i<2;i++) {
      const xx=(i===0 ? w*.4 : w*.4+65),h=i===0 ? 66 : 50
      box(c,xx,-h,62,h-8,b)
      box(c,xx+49,-h,13,h-8,'#754162')
      box(c,xx-3,-h,68,3,'#b56170')
      for(let j=0;j<6;j++) box(c,xx+6,-h+7+j*3.7,37,2,a)
    }
    box(c,w-39,-59,3,45,b)
    poly(c,[w-37,-59,w-2,-53+Math.sin(time*6)*4,w-37,-43],r.long ? '#ff4866' : '#ffe570')
  }
  box(c,0,11,w,350,dark)
  box(c,w-39,14,39,350,b)
  box(c,w-9,10,9,350,'#6d365d')
  for(let i=0;i<3;i++) {
    const yy=54+i*82
    box(c,0,yy-9,w-39,4,'#292042')
    for(let j=0,xx=23;xx<w-95;j++,xx+=76) {
      const v=noise(r.i*85+i*746,j+seed)
      box(c,xx,yy,58,52,'#35244d')
      box(c,xx+2,yy,54,45,v>.67 ? '#af5a6f' : '#514165')
      box(c,xx+2,yy+4,54,34,v>.67 ? '#ed946e' : '#2d294c')
      box(c,xx+2,yy+9,55,3,dark)
      box(c,xx+26,yy,5,45,dark)
      box(c,xx+2,yy+39,55,6,a)
      poly(c,[xx+2,yy,xx+36,yy,xx+2,yy+34],'#120e2e55')
    }
  }
  for(let i=0;i<2;i++) {
    const xx=w-65-i*13
    box(c,xx,23,9,330,'#291f43')
    box(c,xx,23,2,330,'#98556b')
    for(let j=0;j<4;j++) box(c,xx-2,77+j*70,12,6,'#11112c')
  }
  box(c,0,12,w,23,a)
  box(c,0,18,w,4,'#553051')
  box(c,0,13,w,3,'#ffc077')
  poly(c,[0,13,17,-17,w+17,-17,w,13],'#514063')
  poly(c,[12,-13,17,-20,w+17,-20,w+13,-13],'#211939')
  box(c,17,-21,w,2,'#e28671')
  for(let xx=30;xx<w-43;xx+=64) stroke(c,[xx,11,xx+13,-12],'#372747',2)
  for(let xx=29;xx<w-125;xx+=100) box(c,xx,3,65,2,'#927283')
  if(r.i<FINISH) {
    poly(c,[w-126,12,w-110,-13,w+13,-13,w,12],r.long ? '#ff884a' : '#ffc052')
    for(let i=0;i<7;i++) {
      const xx=w-123+i*17
      poly(c,[xx,11,xx+14,-12,xx+22,-12,xx+8,11],a)
    }
    box(c,w-125,13,125,5,'#fff78c')
    for(let i=0;i<(r.long?3:2);i++) chevron(c,w-117+i*20,34,10,'#ffe886')
    if(r.long&&!cover) {
      pill(c,w-139,51,114,25,5,'#271738')
      label(c,'DOUBLE',w-82,64,15,'#ffd57b')
    }
  } else box(c,135,-11,301,20,'#ffe55e')
  box(c,0,13,39,5,'#ffdf79')
  c.restore()
}
function ring(c,x,y,r,col,lw) {
  c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.arc(x,y,r,0,TAU); c.stroke()
}
function spark(c,x,y,r,col) {
  poly(c,[x,y-r,x+r*.22,y-r*.25,x+r*.68,y,x+r*.22,y+r*.25,x,y+r,x-r*.22,y+r*.25,x-r*.68,y,x-r*.22,y-r*.25],col)
}
function shard(c,x,y,k,t,mask) {
  const z=1.2*Math.sin(k*1.3+t*3)
  y+=z
  const col=mask===0 ? '#ffe263' : inks[mask===1 ? 1 : 0]
  dot(c,x,y,14,'#fff4a121')
  dot(c,x,y,11,'#ffb44c32')
  poly(c,[x,y-12,x+9,y,x,y+12,x-9,y],'#904054')
  poly(c,[x,y-10.5,x+7.5,y,x,y+10.5,x-7.5,y],col)
  poly(c,[x,y-10.5,x+7.5,y,x-7.5,y],'#fffbcf')
  poly(c,[x,y-4,x+3,y,x,y+4,x-3,y],'#ffc05a')
  if(z>.75) spark(c,x-6,y-8,5,'#fffef7')
}
function avatar(c,p,i,x,y,t,cover=false) {
  const ink=inks[i],dark='#12152f',shadow=i?'#ba3469':'#167fbd',pale=i?'#ffd8bf':'#e3ffff'
  const phase=p.step,run=p.on&&!p.done,hang=p.down>0
  const bob=run ? -Math.abs(Math.sin(phase))*5 : 0
  const wind=p.wind>0 || p.wing>0
  const pose=(p.v>0 ? 1 : -1)
  c.save()
  c.translate(x,y)
  c.lineCap='round'
  c.lineJoin='round'
  if(p.flip>0) {
    c.translate(0,-35); c.rotate((1-p.flip/.39)*TAU); c.translate(0,35)
  }
  if(p.land>0 || p.jump>0) {
    const ground=p.land>0
    const f=ground ? p.land/.22 : p.jump/.31
    for(let j=0;j<7;j++) {
      dot(c,-(1-f)*(42+noise(8,j)*87)+j*3,(1-f)*((ground?-39:44)*noise(44,j)),f*3,ink)
    }
    if(!ground) {
      c.save()
      c.scale(1,.33)
      ring(c,-21*(1-f),5,12+(1-f)*31,ink,3*f)
      c.restore()
    }
  }
  if(wind) {
    for(let k=0;k<6;k++) {
      const len=40+((t*315+31*k)%121)
      stroke(c,[-len,-13-k*9,-25,-13-k*9],ink+'77',k%3===0?3:1.1)
    }
    flare(c,0,-39,65,ink+'70')
  }
  const by=bob+(p.land>0 ? 4*p.land/.22 : 0)
  const drive=run ? Math.sin(phase) : p.done ? 0 : i===0 ? 1 : -.9
  const lean=hang ? -5 : p.done ? 0 : 8
  const hip=-29+by,shoulder=-48+by
  function leg(side) {
    const u=side*drive
    const kx=hang ? side*6 : p.done ? side*6 : u*14+5
    const ky=hip+(hang ? 15 : p.done ? 14 : 10-Math.max(0,u)*10)
    const ax=hang ? side*9 : p.done ? side*10 : u*20-10
    const ay=p.done || hang ? 0 : run ? -Math.max(0,-Math.cos(phase)*side)*19-1 : u<0 ? -30 : -14
    stroke(c,[-2,hip,kx,ky,ax,ay-3],dark,11)
    stroke(c,[kx,ky,ax,ay-3],side===1 ? '#464066' : '#32284b',6)
    stroke(c,[ax-2,ay-3,ax+7,ay-2],side===1 ? ink : shadow,7)
    stroke(c,[ax-4,ay,ax+9,ay+1],pale,2)
  }
  function arm(side) {
    const u=-side*drive
    const ex=lean+u*13-2,ey=shoulder+10
    const ax=p.done ? 17*side : hang ? side*19 : ex+u*13
    const ay=p.done || hang ? -75 : ey-(u>0 ? 15 : 3)
    stroke(c,[lean,shoulder,ex,ey,ax,ay],dark,9)
    stroke(c,[lean,shoulder,ex,ey],side===1 ? shadow : '#443158',6)
    dot(c,ax,ay,4.6,side===1 ? ink : shadow)
  }
  arm(-1); leg(-1); leg(1)
  stroke(c,[-2,hip-1,lean,shoulder],dark,21)
  stroke(c,[0,hip-4,lean+2,shoulder],shadow,14)
  stroke(c,[3,hip-6,lean+4,shoulder],ink,10)
  stroke(c,[-6,hip-10,lean-5,shoulder-1],dark,6)
  stroke(c,[-9,hip,5,hip+3],dark,4)
  arm(1)
  const knot=lean-5,sc=shoulder-3
  const ribbon=(cover ? 100 : wind ? 83 : 56)
  const y1=sc+Math.sin(t*8+i*3)*6,y2=sc+Math.cos(t*10+i*2)*8
  poly(c,[knot,sc-3,-19,sc-5,-39,y1-4,-ribbon,y2-8,-ribbon+9,y2-1,
    -ribbon+3,y2+1,-39,y1+4,-21,sc+4,knot,sc+6],shadow)
  poly(c,[knot,sc-4,-19,sc-5,-39,y1-4,-ribbon,y2-8,-ribbon+11,y2-3,-39,y1,-17,sc,knot,sc+3],ink)
  stroke(c,[lean-8,shoulder-3,lean+8,shoulder-1],ink,7)
  const hx=lean+2,hy=shoulder-15
  dot(c,hx,hy,15,dark)
  dot(c,hx,hy-1,12.8,ink)
  poly(c,[hx-12,hy-2,hx-16,hy-13,hx-5,hy-10],shadow)
  pill(c,hx-6,hy-6,22,15,7,dark)
  pill(c,hx+6,hy-4,4,8,2,pale)
  dot(c,hx-9.5,hy+2,4.7,shadow)
  dot(c,hx-9.5,hy+2,2.3,pale)
  stroke(c,[hx-6,hy-10,hx,hy-12,hx+5,hy-11],pale,2)
  c.restore()
}
function tether(c,a,b,t,active) {
  const x=(a.x+b.x)*.5, y=(a.y+b.y)*.5-23
  c.beginPath(); c.moveTo(a.x,a.y-38); c.quadraticCurveTo(x,y+13,b.x,b.y-38)
  c.strokeStyle='#2a163c99'; c.lineWidth=active?5:3; c.stroke()
  c.strokeStyle=active?'#fff8b7':'#fff8d8ad'; c.lineWidth=active?2.8:1.4; c.stroke()
  if(active) {
    const u=(t*2)%1
    spark(c,mix(a.x,b.x,u),mix(a.y,b.y,u)-38+56*u*(1-u),7,'#fffbe8')
  }
}
function poster(c,time) {
  city(c,0,time)
  c.save()
  c.translate(0,-82); c.scale(1.35,1.35)
  roofArt(c,{x:-287,end:335,i:0,y:461},time,8,true)
  roofArt(c,{x:707,end:1385,i:1,y:417},time,8,true)
  c.restore()
  for(let k=0;k<6;k++) {
    const f=k/6
    const x=773+f*249, y=319+f*f*117
    c.save(); c.translate(x,y); c.scale(1.42,1.42); shard(c,0,0,k,time,0); c.restore()
  }
  c.save()
  c.scale(2.04,2.04)
  const a={...runner(0), x:327, y:171, on:false, v:217,wind:.2}
  const b={...runner(1), x:215,y:219,on:false,v:-423,wind:.2}
  tether(c,a,b,time,true)
  avatar(c,b,1,b.x,b.y,time,true)
  avatar(c,a,0,a.x,a.y,time,true)
  c.restore()
}
function heart(c,x,y,fill) {
  c.save(); c.translate(x,y)
  c.beginPath(); c.moveTo(0,9)
  c.bezierCurveTo(-20,-4,-6,-15,0,-6); c.bezierCurveTo(6,-15,20,-4,0,9)
  c.fillStyle=fill;c.fill();c.restore()
}
// Both renderers use the same world coordinates as the collision checks.
export function relayGear(c,s,r,n){
  const t=s.t
  c.save()
  c.lineCap='round'
  if(r.long){
    const {x,y}=hoop(r,n),mask=s.hoops[r.i]||0
    const radius=56+Math.sin(t*4)*2
    flare(c,x,y,92,mask===3?'#fffda983':'#ffa8834a')
    for(let j=0;j<2;j++){
      const a=j*Math.PI+Math.PI/2
      const hit=mask&(1<<j)
      c.beginPath();c.arc(x,y,radius,a+.08,a+Math.PI-.08)
      c.strokeStyle='#391c40c7';c.lineWidth=10;c.stroke()
      c.strokeStyle=hit?'#fff19b':inks[j];c.lineWidth=hit?7:4;c.stroke()
    }
    for(let j=0;j<8;j++){
      const a=TAU*j/8+t
      dot(c,x+Math.cos(a)*radius,y+Math.sin(a)*radius,2.3,'#fffaec')
    }
    if(mask!==3){
      dot(c,x,y,16,'#371f40da')
      heart(c,x,y,mask===1?inks[1]:mask===2?inks[0]:'#ff6b85')
    }
  }
  if(s.charge===2 || s.netRoof===r.i){
    const spring=s.p.find(p=>p.roof===r.i&&p.spring)?.spring
    const bob=spring?21*Math.sin((s.t-spring.at)*15):3*Math.sin(t*4)
    const y=Math.min(600,Math.max(n.y,r.y)+60)
    const row=(f,dy)=>[mix(r.end,n.x,f),y+Math.sin(f*Math.PI)*(10+bob)+dy]
    for(let j=0;j<14;j++){
      const f=j/14,v=(j+1)/14
      stroke(c,[...row(f,0),...row(v,14),...row(v,0),...row(f,14)],'#fff5adac',1.6)
      stroke(c,[...row(f,0),...row(v,0)],'#fef5a6',3)
    }
  }
  c.restore()
}
export function runnerWake(c,p,i){
  if(p.wind){
    for(let j=0;j<6;j++){
      const y=p.y-32-j*5
      const len=38+Math.sin(p.step*1.3+j)*21+j*6
      stroke(c,[p.x-12,y,p.x-len,y+(p.v*.014)],inks[i]+(j%2?'98':'53'),2+j%3)
    }
  }
  if(p.land){
    const f=1-p.land/.22
    c.save(); c.globalAlpha=1-f
    for(let j=0;j<9;j++){
      const x=p.x-60*f+Math.cos(j*4)*43*f,y=p.y-Math.sin(f*Math.PI)*(6+j*2)
      stroke(c,[x,y,x+4,y-3],j%2?'#ffeaa7':inks[i],2.4)
    }
    c.restore()
  }
}
function hud(c,s,view) {
  const [a,b]=s.p,n=Math.min(a.cleared,b.cleared)
  const panel='#141331dd'
  pill(c,22,20,270,53,16,panel)
  label(c,'GAPS  '+n+' / '+FINISH,40,43,17,'#ffedb2','left')
  for(let j=0;j<5;j++) heart(c,165+j*25,43,j<s.hp ? '#ff7d94' : '#64405f')
  pill(c,40,60,233,4,2,'#484568')
  if(n) pill(c,40,60,233*n/FINISH,4,2,'#ffd875')
  pill(c,309,20,158,53,16,panel)
  label(c,s.charge===2?'NET READY':'SYNC FOR NET',388,39,15,s.charge===2?'#fff4ac':'#fff')
  for(let j=0;j<2;j++)pill(c,325+j*65,55,61,6,3,j<s.charge?'#ffdd7c':'#635879')
  const pair=s.shards[n]||[0,0]
  pill(c,482,20,151,53,16,panel)
  label(c,'SHARD DUO',557,36,14,'#ffedb2')
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
    const x=498+68*i+10*j,y=56,lit=j<pair[i]
    poly(c,[x,y-7,x+4.5,y,x,y+7,x-4.5,y],lit?'#ffe566':inks[i])
    if(!lit)poly(c,[x,y-4,x+2.5,y,x,y+4,x-2.5,y],'#352e54')
    else spark(c,x+1,y-2,3,'#fffdea')
  }
  const r=roof(s.seed,n),approaching=r.long && r.end-Math.max(a.x,b.x)<480
  const tip=s.t<s.noticeUntil?s.notice:s.t<1.85?(view.local?'SPACE  /  ENTER   •   JUMP ON GOLD':'SPACE   •   JUMP ON GOLD'):
    approaching?'DOUBLE JUMP   •   AIM FOR THE HOOP':null
  if(tip){
    const w=tip.length*10+38
    pill(c,640-w/2,653,w,36,14,panel)
    label(c,tip,640,671,16,'#fff3ba')
  }
  for(let i=0;i<2;i++) {
    const p=s.p[i],q=s.p[1-i],x=i?1052:22,ai=s.solo&&i===1
    const name=ai ? 'AI' : view.local ? 'P'+(i+1) : i===view.me ? 'YOU' : 'PAL'
    const key=ai ? '' : view.local&&i===1 ? '/  ' : 'Shift  '
    const fill=inks[i]
    const str=p.down?'HANG ON' : p.cooldown ? 'Boost  '+p.cooldown.toFixed(1)+'s' : key+(q.down?'SAVE!':'Boost')
    pill(c,x,643,206,55,15,panel)
    pill(c,x+9,652,52,36,10,fill)
    label(c,name,x+35,671,16,'#19142f')
    label(c,str,x+132,666,17,q.down&&!p.cooldown?'#ffe582':'#fffbf6')
    pill(c,x+75,681,115,4,2,'#625074')
    const fraction=p.down ? p.down/1.62 : 1-p.cooldown/6
    if(fraction>0) pill(c,x+75,681,115*fraction,4,2,p.down?'#ff646c':fill)
  }
}
export function draw(c,s,view) {
  const t=view.time ?? s.t
  if(view.cover) { poster(c,t); return }
  city(c,s.cam,t)
  const [a,b]=s.p
  const first=Math.max(0,Math.floor((s.cam-100)/970)-1)
  const last=Math.min(FINISH,first+4)
  c.save()
  c.translate(-s.cam,0)
  for(let j=first;j<=last;j++) {
    const r=roof(s.seed,j)
    if(r.end<s.cam-28||r.x>s.cam+1280) continue
    roofArt(c,r,t,s.seed,false)
  }
  for(let j=first;j<=Math.min(last,FINISH-1);j++) {
    const r=roof(s.seed,j),n=roof(s.seed,j+1)
    if(n.x+86<s.cam||r.end>s.cam+1365) continue
    relayGear(c,s,r,n)
    for(let k=0;k<7;k++) {
      const mask=+(a.roof>j || !!(a.roof===j && a.mask&(1<<k)))+
        2*+(b.roof>j || !!(b.roof===j && b.mask&(1<<k)))
      if(mask<3) {
        const g=gold(r,n,k)
        shard(c,g.x,g.y,k,t,mask)
      }
    }
  }
  const close=Math.abs(a.x-b.x)<67&&Math.abs(a.y-b.y)<85
  const pad=close?(67-Math.abs(a.x-b.x))*.4:0
  const order=a.x>=b.x?1:-1
  const loc=s.p.map((p,i)=>({
    x:p.x+(i?-1:1)*order*pad,
    y:p.down ? Math.min(p.y,618)+Math.sin(t*7)*5 : p.y+(i?-10:5)
  }))
  for(let i=0;i<2;i++) {
    const p=s.p[i],pnt=loc[i]
    if(p.on) {
      c.save();c.translate(pnt.x,pnt.y); c.scale(1,.21)
      dot(c,0,0,27,'#12072ba3'); c.restore()
    }
  }
  tether(c,loc[0],loc[1],t,a.wind||b.wind||a.down||b.down)
  for(const i of [1,0]) {
    const p=s.p[i],q=s.p[1-i],{x,y}=loc[i]
    runnerWake(c,p,i)
    avatar(c,p,i,x,y,t)
    if(p.down) {
      const xx=clamp(x,s.cam+112,s.cam+1168),yy=Math.min(y-108,498)
      const help=q.down||q.cooldown>p.down?'HOLD ON':s.solo&&i===0?'RESCUE!':view.local&&i===0?'/  TO SAVE':'SHIFT TO SAVE'
      pill(c,xx-88,yy-20,176,45,12,'#21152bf5')
      label(c,help,xx,yy-2,17,'#fff6e1')
      pill(c,xx-75,yy+13,150*p.down/1.62,5,2,inks[i])
    } else if(p.flash) {
      const yy=y-106-18*(1-p.flash)
      pill(c,x-64,yy-15,128,30,10,'#191634df')
      label(c,p.show,x,yy,17,inks[i])
    } else if(!p.on && p.air && !p.done) {
      poly(c,[x-7,y+13,x,y+7,x+7,y+13,x,y+11],inks[i])
    }
  }
  c.restore()
  if(s.hurt>0) {
    c.save(); c.globalAlpha=s.hurt
    box(c,0,531,1280,189,grad(c,531,189,'#ff486a00','#ff315685')); c.restore()
  }
  hud(c,s,view)
}

export {roof, gold, hud, tether, harbor, blocks, shard}
