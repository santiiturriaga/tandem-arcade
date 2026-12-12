/* Starhold — all simulation data lives in the supplied state, including the
   last few impacts. Trails and debris are reconstructed by the renderer. */
export const meta = {
  id:'starhold', title:'Starhold', genre:'Action', color:'#b88aff',
  goal:'Protect the reactor through six waves and destroy the mothership.',
  controls:'WASD to fly. Hold Space for auto-aim. Shift links both ships with a damaging beam.',
  tip:'Link across the reactor for a shockwave. Two pilots hitting an armored ship within half a second break its armor. Green cells repair shields.',
  target:2450
}

const X=640, Y=360, PI=Math.PI, TAU=PI*2, RANGE=264, COOLDOWN=10, LINK=2.6
const count=[10,15,21,25,29,19], duration=[10,11,12,13,14,13]
const hp=[3,2,10,94], radii=[15,12,24,64], damage=[1,1,2,0]
export const colors=['#5ff5ff','#ff819b','#8aff90','#ffd75a','#c299ff','#ff9b60','#83acff','#ff8afb']
const targets=['#ffac48','#ff506c','#ff7427','#ff347c']
const clamp=(v,a,b)=>v<a?a:v>b?b:v
const dist=(a,b)=>Math.sqrt(a*a+b*b)
const rnd=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296)
const coreDist=e=>dist(e.x-X,e.y-Y)

function pilot(i) {
  return {x:X+(i?126:-126),y:Y+56,vx:0,vy:0,angle:i?-.45:PI+.45,
    cool:0,gun:0,shot:0,tx:0,ty:0,stun:0,inv:0,held:false}
}

const waveCount=s=>Math.round(count[s.w]*(1+.4*(s.pilots.length-2)))
const cooldown=s=>COOLDOWN+2.5*(s.pilots.length-2)
const linked=(s,i)=>s.link>0 && (!s.pair || s.pair.includes(i))
export function create(seed,solo,size=2) {
  const s={seed,solo,t:0,score:0,w:0,hull:10,hurt:0,heal:0,
    pilots:[pilot(0),pilot(1)],enemies:[],cells:[],sparks:[],link:0,
    waveTime:0,spawn:0,lane:0,n:0,pause:0,kills:0,
    charge:0,fired:false,pulse:0,novas:0,breaks:0}
  if(!solo && size>2) {
    s.pilots=Array.from({length:size},(_,i)=>{
      const angle=PI+TAU*i/size
      return {...pilot(i),x:X+210*Math.cos(angle),y:Y+184*Math.sin(angle),angle}
    })
  }
  s.lane=rnd(s)*TAU
  return s
}

function burst(s,x,y,type,scale=1) {
  s.sparks.push([x,y,s.t,type,scale])
  if(s.sparks.length>13) s.sparks.shift()
}

function foe(s,k,angle,range) {
  const speed=[77,134,56,0][k]*(.93+s.w*.0684+rnd(s)*.16)
  const x=X+Math.cos(angle)*range,y=Y+Math.sin(angle)*range
  const e={k,x,y,a:angle+PI,v:speed,h:hp[k],phase:rnd(s)*TAU,flash:0}
  if(k===3 && s.pilots.length>2)e.h=e.maxHp=hp[k]+(s.pilots.length-2)*33
  s.enemies.push(e)
  return e
}

function spawn(s) {
  if(s.n%3===0) s.lane+=1.1+rnd(s)*3.9
  // The fourth wave spirals in. The fifth attacks from opposite sides in pairs.
  const formation=s.w===3?s.n*.77:s.w===4?(s.n%2)*PI:0
  const a=s.lane+formation+(s.n%3-1)*.23+(rnd(s)-.5)*.22
  const d=Math.min(660/Math.abs(Math.cos(a)),382/Math.abs(Math.sin(a)))
  const roll=rnd(s)
  const k=s.w>=2&&s.n%[9,8,7,6,5,6][s.w]===1?2:
    s.w>0&&roll<.31?1:0
  foe(s,k,a,d)
  s.n++
  const delay=duration[s.w]/waveCount(s)
  s.spawn+=delay*(s.n%3===0?1.71:.645)
}

function focus(s,p) {
  let best=null, cost=1e9
  for (const e of s.enemies) {
    const d=dist(p.x-e.x,p.y-e.y)
    if (e.h<=0 || d>RANGE+radii[e.k]) continue
    const rank=coreDist(e)+d*.43-(e.k===1?45:0)+(e.k===3?90:0)
    if(rank<cost) {best=e;cost=rank}
  }
  return best
}

function copilot(s,p) {
  let target=null, cost=Infinity
  const q=s.pilots[0]
  for (const e of s.enemies) {
    if(e.h<=0) continue
    const rank=coreDist(e)+.2*dist(p.x-e.x,p.y-e.y)+(dist(q.x-e.x,q.y-e.y)<270?105:0)
    if(rank<cost) {target=e;cost=rank}
  }
  let x=X+160*Math.cos(s.t*.59),y=Y+134*Math.sin(s.t*.59)
  if(target) {
    x=X+(target.x-X)*.54
    y=Y+(target.y-Y)*.54
  }
  if(s.link>0 && !s.fired && coreDist(q)>70){
    const scale=155/coreDist(q)
    x=X+(X-q.x)*scale;y=Y+(Y-q.y)*scale
  }else if(s.cells.length && s.hull<6 && cost>150) {
    x=s.cells[0][0];y=s.cells[0][1]
  }
  const d=Math.max(43,dist(x-p.x,y-p.y))
  return {x:(x-p.x)/d,y:(y-p.y)/d,a:true,bp:s.link<=0 &&
    (s.enemies.length>3 || cost<158 || (target&&target.k===3))}
}

function fly(s,i,input,dt,fx) {
  const p=s.pilots[i]
  for(const key of ['cool','gun','shot','stun','inv']) p[key]=Math.max(0,p[key]-dt)
  const pressed=input.bp||input.b&&!p.held
  p.held=!!input.b
  if(pressed && s.link<=0 && p.cool<=0 && p.stun<=0) {
    if(s.pilots.length>2){
      let far=-1
      for(const [j,q] of s.pilots.entries())if(i!==j){
        const d=dist(p.x-q.x,p.y-q.y)
        if(d>far){far=d;s.pair=[i,j]}
      }
    }
    s.link=LINK;p.cool=cooldown(s);s.charge=0;s.fired=false
    fx('dash',.88);fx('hum',1.45,.62)
  }
  if (p.stun<=0) {
    const speed=(linked(s,i)?385:332)/Math.max(1,dist(input.x,input.y))
    const f=1-Math.exp(-13*dt)
    p.vx+=(input.x*speed-p.vx)*f
    p.vy+=(input.y*speed-p.vy)*f
  }
  p.x=clamp(p.x+p.vx*dt,31,1249)
  p.y=clamp(p.y+p.vy*dt,86,684)
  // Pushing against the frame should not count as movement for rapid fire.
  if((p.x===31&&p.vx<0)||(p.x===1249&&p.vx>0)) p.vx=0
  if((p.y===86&&p.vy<0)||(p.y===684&&p.vy>0)) p.vy=0
  const e=focus(s,p)
  if(input.a && e && p.stun<=0) {
    p.angle=Math.atan2(e.y-p.y,e.x-p.x)
    if (p.gun<=0) {
      p.tx=e.x;p.ty=e.y;p.gun=linked(s,i) ? .14 : s.solo && i ? .35 : dist(p.vx,p.vy)>96 ? .21 : .37;p.shot=.094
      e.h--;e.flash=.07
      if(e.k>=2&&!e.broken){
        if(e.mark!==i&&s.t<e.until){
          e.broken=true;e.h-=e.k===3?8:2
          s.breaks++;s.score+=20
          s.fracture={x:e.x,y:e.y,at:s.t,a:e.mark,b:i}
          fx('gem',1.65,.56)
        }else{
          e.mark=i;e.until=s.t+.5
        }
      }
      fx('laser',i?1.53:1.17,.28)
    }
  } else if(dist(p.vx,p.vy)>30) p.angle=Math.atan2(p.vy,p.vx)
}

function endpoints(s){
  return s.pair ? s.pair.map(i=>s.pilots[i]) : s.pilots
}
function beamDistance(s,e){
  const [p,q]=endpoints(s), dx=q.x-p.x,dy=q.y-p.y
  const f=clamp(((e.x-p.x)*dx+(e.y-p.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1)
  return dist(e.x-p.x-dx*f,e.y-p.y-dy*f)
}
function resonate(s,dt,fx){
  s.pulse=Math.max(0,s.pulse-dt)
  if(!s.link || s.fired) return
  const crossing=endpoints(s).every(p=>coreDist(p)>66) && beamDistance(s,{x:X,y:Y})<41
  s.charge=clamp(s.charge+dt*(crossing?1:-.7),0,.72)
  if(s.charge>=.72){
    s.fired=true;s.pulse=1;s.novas++
    burst(s,X,Y,4,1.9)
    fx('boom',.83,.72);fx('dash',1.28)
  }
}
function enraged(e){return e.h<(e.maxHp||94)*42/94}
function escortSlots(e){
  const slots=enraged(e)?[[-.67,1],[0,.63],[.67,1]]:[[-.47,1],[.47,1]]
  if(e.maxHp>=160)slots.push([1.26,1.1])
  if(e.maxHp>=226)slots.push([-1.26,1.1])
  return slots
}
function advance(s,e,dt,fx) {
  const k=e.k,r=radii[k],d=coreDist(e)
  e.flash=Math.max(0,e.flash-dt)
  if(k===3) {
    const a=Math.atan2(e.y-Y,e.x-X)+dt*.49
    const rad=Math.max(220+22*Math.cos(s.t*1.8),d-152*dt)
    e.x=X+Math.cos(a)*rad;e.y=Y+Math.sin(a)*rad;e.a=a+PI
    e.v-=dt
    if(e.v<=0) {
      e.v=enraged(e)?1.95:2.15
      for(const [angle,scale] of escortSlots(e)) foe(s,1,a+angle,rad*scale).escort=true
      fx('pop',.54,.7)
    }
  } else {
    e.phase+=dt*(k===1?3.8:2.1)
    e.a=Math.atan2(Y-e.y,X-e.x)+(k===2?.23:.42)*Math.sin(e.phase)
    e.x+=Math.cos(e.a)*dt*e.v;e.y+=Math.sin(e.a)*dt*e.v
  }
  if(s.link>0 && beamDistance(s,e)<r+24) {
    e.h-=dt*32;e.flash=.055
  }
  if(s.pulse>0 && e.nova!==s.novas && Math.abs(d-(1-s.pulse)*810)<r+16){
    e.nova=s.novas
    e.h-=k===3?11:4;e.flash=.16
    burst(s,e.x,e.y,4,.8)
  }
  if(e.h<=0) return
  for(let i=0;i<s.pilots.length;i++) {
    const a=s.pilots[i]
    if(linked(s,i) || a.inv>0 || dist(e.x-a.x,e.y-a.y)>r+13) continue
    const dir=Math.atan2(a.y-e.y,a.x-e.x)
    a.stun=.5;a.inv=1.45;a.vx=185*Math.cos(dir);a.vy=185*Math.sin(dir)
    burst(s,a.x,a.y,4,.6)
    e.h-=1
    fx('hit',1.19,.55)
  }
  if(d<50+r*.74 && e.h>0) {
    e.lost=true;e.h=0;s.hurt=.45
    s.hull=Math.max(0,s.hull-damage[k])
    fx('boom',.6,1)
  }
}

function clearWave(s,fx) {
  s.score+=s.hull*7
  if(s.w===5) {
    s.end={win:true,title:'Orbit secured',detail:`Your crew launched ${s.novas} shockwaves and finished with ${s.hull} of 10 shields.`}
  } else {
    s.pause=2.3
    fx('bell',1.17)
  }
}

export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end) return
  s.hurt=Math.max(0,s.hurt-dt);s.heal=Math.max(0,s.heal-dt);s.link=Math.max(0,s.link-dt)
  while(s.sparks.length && s.t-s.sparks[0][2]>.66) s.sparks.shift()
  if(s.pause>0) {
    s.pause=Math.max(0,s.pause-dt)
    if(s.pause===0) {
      s.w++;s.n=0;s.spawn=0;s.waveTime=0
      if(s.w===5) {
        const e=foe(s,3,-.88,543)
        e.v=2.3;fx('hum',.61)
      }
    }
  } else {
    s.waveTime+=dt;s.spawn-=dt
    if(s.n<waveCount(s) && s.spawn<=0) spawn(s)
  }
  fly(s,0,inputs[0],dt,fx)
  for(let i=1;i<s.pilots.length;i++)fly(s,i,s.solo?copilot(s,s.pilots[1]):inputs[i],dt,fx)
  resonate(s,dt,fx)
  for(let i=s.enemies.length-1;i>=0;i--) {
    const e=s.enemies[i]
    if(e.h>0) advance(s,e,dt,fx)
    if(e.h>0) continue
    s.enemies.splice(i,1)
    burst(s,e.x,e.y,e.k,[1,.75,1.36,2.8][e.k])
    if(e.lost) continue
    s.kills++
    if(!e.escort) s.score+=[15,10,40,300][e.k]+(s.link>0?5:0)
    if(!e.escort && s.kills%(8+s.pilots.length-2)===0 && s.cells.length<3) s.cells.push([e.x,e.y,s.t])
    fx('boom',e.k===3?.48:1.45-e.k*.21,e.k===3?1:.45)
  }
  for(let i=s.cells.length-1;i>=0;i--) {
    const cell=s.cells[i]
    cell[0]=clamp(cell[0],34,1246);cell[1]=clamp(cell[1],94,677)
    if(s.pilots.some(p=>dist(p.x-cell[0],p.y-cell[1])<42) ||
      (s.link && beamDistance(s,{x:cell[0],y:cell[1]})<35)) {
      s.score+=20;s.hull=Math.min(s.hull+1,10);s.heal=.53
      burst(s,cell[0],cell[1],5,.8)
      s.cells.splice(i,1);fx('gem',1.34)
    } else if(s.t-cell[2]>7) s.cells.splice(i,1)
  }
  if(!s.hull) s.end={win:false,title:'Reactor breached',detail:`Your crew stopped ${s.kills} ships before the station fell in wave ${s.w+1}.`}
  else if(s.n===waveCount(s)&&!s.enemies.length&&!s.pause) clearWave(s,fx)
}

// Artwork uses a single cached sky plate. The ion clouds, globe and stars
// share the same deterministic noise field, independent of game updates.
let plate
function canvas(w,h) {
  const el=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
  el.width=w;el.height=h
  return el
}
function disk(c,x,y,r,fill) {
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
}
function arc(c,x,y,r,color,w,a=0,b=TAU) {
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function line(c,x,y,u,v,color,w=1) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function poly(c,points,fill,edge,width=1) {
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
  if(edge) {c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function hex(c,r,fill,edge,width=1) {
  c.beginPath()
  for(let i=0;i<6;i++) c.lineTo(r*Math.cos(i*TAU/6),r*Math.sin(i*TAU/6))
  c.closePath();c.fillStyle=fill;c.fill()
  if(edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  disk(c,x,y,r,g)
}
function star(c,x,y,r,hue) {
  glow(c,x,y,r*1.8,hue+'51')
  poly(c,[x-r,y,x-r*.1,y-r*.1,x,y-r*1.55,x+r*.1,y-r*.1,x+r,y,x+r*.1,y+r*.1,x,y+r*1.55,x-r*.1,y+r*.1],hue)
  disk(c,x,y,r*.115,'#fff')
}
function makeSky() {
  const seed={seed:682451059}, random=()=>rnd(seed)
  const grid=Float32Array.from({length:65536},random)
  function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y)
    let a=x-i,b=y-j
    a=a*a*(3-2*a);b=b*b*(3-2*b)
    const l=i&255,r=(i+1)&255,t=(j&255)<<8,q=((j+1)&255)<<8
    return (grid[t+l]*(1-a)+grid[t+r]*a)*(1-b)+(grid[q+l]*(1-a)+grid[q+r]*a)*b
  }
  function mist(x,y) {
    let v=0,f=.51
    for(let i=0;i<6;i++) {
      v+=f*noise(x,y)
      const ox=x
      x=x*1.76+y*1.04+2.7;y=y*1.76-ox*1.04+5.5
      f*=.52
    }
    return v
  }
  const out=canvas(1280,720),c=out.getContext('2d')
  const tile=canvas(640,360),tc=tile.getContext('2d')
  const im=tc.createImageData(640,360),rgba=im.data
  for(let y=0,j=0;y<360;y++) for(let x=0;x<640;x++,j+=4) {
    const u=x/115,v=y/100, warp=mist(u*1.4,v*1.32)
    const cloud=mist(u*2+warp*2,v*2+warp*3)
    const vein=mist(u*2+cloud*2.4,v*2+warp*2)
    const belt=Math.max(0,1-Math.abs(y+x*.46-320+(warp-.5)*180)/166)
    const bloom=Math.max(0,cloud+veil(vein,warp)+belt*.48-.65)
    const pink=Math.pow(.5+.5*Math.sin(1.7*u-v+3*warp),2)
    const fog=bloom*bloom*1.6, thin=vein*vein*40
    rgba[j]=9+thin*.8+fog*(109+105*pink)+belt*13
    rgba[j+1]=9+thin*.53+fog*(44-24*pink)+belt*6
    rgba[j+2]=32+thin*1.8+fog*(212-108*pink)+belt*24
    rgba[j+3]=255
  }
  function veil(a,b){return a*.55-b*.23}
  tc.putImageData(im,0,0)
  c.drawImage(tile,0,0,1280,720)
  glow(c,985,112,380,'#7644ff46')
  glow(c,213,625,430,'#da36eb32')
  glow(c,630,353,420,'#080a23a0')
  for(let i=0;i<3300;i++) {
    const x=1280*random(),y=720*random(),f=random()
    c.globalAlpha=.12+random()*.74
    disk(c,x,y,.27+f*f*.77,random()<.2?'#ffd0ff':'#dfedff')
    if(f>.993)star(c,x,y,3+random()*6,'#ccdeff')
  }
  c.globalAlpha=1
  // A gas giant with turbulent cloud bands and an inclined ring system.
  function planet(x,y,r,small) {
    c.save();c.translate(x,y);c.rotate(small?.32:-.29)
    function rings(front) {
      for(let i=0;i<95;i++) {
        const radius=r*(1.17+i*.011)
        if((i>23&&i<34)||(i>65&&i<69)) continue
        c.beginPath()
        c.ellipse(0,0,radius,radius*.165,0,front?0:PI,front?PI:TAU)
        c.strokeStyle=i<23?'#87b6ff':'#d2c1ff'
        c.globalAlpha=(front?.28:.16)*(.27+random()*.73)
        c.lineWidth=.45+random()*1.25;c.stroke()
      }
      c.globalAlpha=1
    }
    glow(c,0,0,r*1.44,small?'#d353ab94':'#618effab')
    if(!small) rings(false)
    const size=2*r+2,img=canvas(size,size),ic=img.getContext('2d')
    const data=ic.createImageData(size,size),buf=data.data
    for(let iy=0,j=0;iy<size;iy++) for(let ix=0;ix<size;ix++,j+=4) {
      const u=(ix-r-1)/r,v=(iy-r-1)/r,rr=u*u+v*v
      if(rr>1) continue
      const z=Math.sqrt(1-rr),a=Math.atan2(u,z)*2,b=Math.asin(v)*9
      const cloudy=noise(a*2,b*2)*.36+noise(a*5,b*6)*.15+noise(a*15,b*16)*.06
      const stripes=noise(a*.45,b*2.2+cloudy)*.5+noise(a*.8,b*6+cloudy*2)*.38+cloudy*.38
      const light=Math.max(0,u*.82-v*.48-z*.29)
      const sky=Math.pow(1-z,2.4)*(.23+light*.77)
      const fill=light*(.28+stripes*.95)
      buf[j]=14+stripes*9+fill*(small?247:90)+sky*149
      buf[j+1]=13+stripes*6+fill*(small?81:116)+sky*162
      buf[j+2]=43+stripes*17+fill*(small?120:209)+sky*205
      buf[j+3]=255
    }
    ic.putImageData(data,0,0)
    c.drawImage(img,-r-1,-r-1)
    arc(c,0,0,r,'#99dfff99',1.75,-1.64,.61)
    if(!small) rings(true)
    c.restore()
  }
  planet(137,108,148,false)
  planet(1113,588,50,true)
  star(c,265,34,16,'#b9e5ff')
  star(c,1138,546,7,'#ffd5ff')
  for(let i=0;i<102;i++){
    const x=random()*1280,y=random()*720
    if(dist(x-X,y-Y)<365)continue
    c.save();c.translate(x,y);c.rotate(random()*TAU)
    const sz=.4+Math.pow(random(),4)*2.45
    c.scale(sz,sz)
    poly(c,[-5,1,-2,-3,2,-4,5,0,3,3,-3,3],'#171431')
    poly(c,[-5,1,-2,-3,2,-4,0,-1],'#7a6094')
    poly(c,[0,-1,2,-4,5,0,3,1],'#463870')
    c.restore()
  }
  const vignette=c.createRadialGradient(X,Y,270,X,Y,734)
  vignette.addColorStop(0,'#08041600');vignette.addColorStop(1,'#07041970')
  c.fillStyle=vignette;c.fillRect(0,0,1280,720)
  return out
}

function station(c,s,t,scale) {
  c.save();c.translate(X,Y);c.scale(scale,scale)
  const light=s.hurt?'#ff5559':s.heal?'#5dffb3':s.hull<4?'#ff945a':'#70eaff'
  glow(c,0,0,157,light+'33')
  arc(c,0,0,86,'#b9ddff44',1)
  arc(c,0,0,110,'#e2ddff17',1)
  c.save();c.rotate(.06*t)
  for(let i=0;i<4;i++) {
    c.rotate(PI/2)
    arc(c,0,0,86,'#d6e6ffae',2,.08,.36)
    disk(c,86,0,2.8,light)
  }
  c.restore()
  disk(c,0,0,58,'#080e25')
  arc(c,0,0,53,'#45507b',8)
  for(let i=0;i<8;i++) {
    c.save();c.rotate((i+.5)*PI/4)
    poly(c,[28,-12,53,-12,59,-6,59,6,53,12,28,12],'#303855','#070c24',3)
    poly(c,[35,-10,51,-10,56,-5,47,-4,43,8,35,8],'#b7c6ed')
    poly(c,[48,-4,56,-5,56,5,46,9],'#6a7ca8')
    line(c,53,-4,53,4,light,2)
    if(i%2===0) {
      poly(c,[51,-5,72,-5,78,0,72,5,51,5],'#273157','#08112e',2)
      poly(c,[62,-17,71,-16,75,-10,75,11,70,16,62,17],'#6776ad','#151c38',2)
      for(let j=-2;j<=2;j++)line(c,64,j*6,71,j*5,light,2.6)
    }
    c.restore()
  }
  disk(c,0,0,36,'#0a1430')
  arc(c,0,0,36,'#839cca',3)
  arc(c,0,0,29,light+'80',2)
  c.save();c.rotate(t*.45)
  for(let i=0;i<3;i++)arc(c,0,0,32,light,3,i*TAU/3,i*TAU/3+1.32)
  hex(c,23,'#367dbd',light,2.7)
  hex(c,16,light)
  c.restore()
  glow(c,0,0,57,light+'c7')
  star(c,0,0,16+Math.sin(t*3)*2,'#ffffff')
  for(let i=0;i<10;i++) {
    const a=-PI/2+i*TAU/10+.029
    arc(c,0,0,65,i<s.hull?light+'be':'#38405a',3.5,a,a+.57)
  }
  if(s.hurt||s.heal)arc(c,0,0,70+(.55-Math.max(s.hurt,s.heal))*110,light+'a8',3)
  c.restore()
}
function ship(c,p,i,t,z,linked) {
  const hue=colors[i], deep=i>1?hue:i?'#d23365':'#008fcb'
  c.save();c.translate(p.x,p.y);c.scale(z,z)
  if(p.inv>0&&Math.cos(t*45)>0)c.globalAlpha=.55
  if(linked) {
    glow(c,0,0,54,hue+'6f')
    arc(c,0,0,32,hue,2)
  }
  glow(c,0,0,46,hue+'4c')
  c.rotate(p.angle)
  const boost=dist(p.vx,p.vy)>96, plume=(boost?38:12)*(1+Math.sin(t*56+i)*.13)
  for(const side of [-1,1]) {
    c.save();c.scale(1,side)
    glow(c,-23,9,16,hue+'9a')
    poly(c,[-15,4,-18-plume,9,-15,14],hue+'b8')
    poly(c,[-15,6,-18-plume*.77,9,-15,12],'#fff')
    poly(c,[17,3,-17,23,-14,13,-23,11,-17,3,2,0],'#13213f','#080c20',2.5)
    poly(c,[16,3,-16,21,-11,10,-15,6],'#e1eeff')
    poly(c,[7,6,-16,21,-12,13],hue)
    poly(c,[-12,9,-19,10,-15,5,7,2],deep)
    line(c,-17,10,-16,7,hue,3)
    c.restore()
  }
  poly(c,[28,0,-6,-9,-17,-5,-13,0,-17,5,-6,9],'#f3fbff','#081129',2)
  poly(c,[25,0,-6,8,-12,4,2,3],hue)
  poly(c,[13,0,-3,-6,-11,0,-3,6],'#182043')
  poly(c,[9,0,-3,-4,-7,0,-3,4],deep)
  line(c,-4,-2,5,0,hue,2.6)
  if(p.shot>0)star(c,26,0,7,hue)
  c.restore()
}
function invader(c,e,t,z,cover) {
  const {x,y,a,k}=e, color=targets[k], hi=e.flash>0?'#fff':color
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
  glow(c,0,0,[31,26,42,98][k],color+'60')
  if(k===3) {
    for(const side of [-1,1]) {
      c.save();c.scale(1,side)
      poly(c,[-10,13,-63,36,-36,40,-47,73,-3,57,22,30,46,8],'#24153c','#140b27',5)
      poly(c,[25,24,-10,6,-40,24,-52,56,-20,44,6,41],'#852150',color,2)
      poly(c,[-10,28,-28,41,-35,71,15,95,2,67,30,24],'#311844','#130c22',4)
      poly(c,[-34,68,11,90,-9,62,26,24,-4,37],hi)
      poly(c,[-34,68,-5,57,26,24,-4,37],'#974069')
      poly(c,[-26,64,3,78,-9,62,7,42],'#311942')
      poly(c,[-8,45,31,14,57,41,24,35,1,59],'#603266','#1b0b2b',3)
      poly(c,[30,18,56,40,26,30,-7,49],hi)
      poly(c,[-52,27,-68,68,-49,56,-37,39],'#db3364','#2a1331',2)
      line(c,-52,39,-60,58,'#ffb678',3)
      for(let i=0;i<3;i++) line(c,-15-i*6,51+i*4,-12-i*6,57+i*4,'#ffce78',2)
      c.restore()
    }
    poly(c,[46,0,22,-29,-13,-31,-49,0,-13,31,22,29],'#bb315b','#1a092c',4)
    hex(c,30,'#271538',hi,4)
    hex(c,22,'#590f33','#ff9a5d',2)
    glow(c,0,0,39,'#ff4b1dce')
    poly(c,[-18,0,0,-13,18,0,0,13],'#ff982d')
    star(c,0,0,12+Math.sin(t*5)*2,'#ffffbc')
  } else {
    const big=k===2
    c.scale(big?1.44:k===1?.78:1,big?1.44:k===1?.78:1)
    if(k===1)poly(c,[-9,-5,-39,0,-9,5],color+'b8')
    for(const side of [-1,1]) {
      c.save();c.scale(1,side)
      poly(c,[17,10,-12,18,-7,9,-16,3,0,1],hi,'#310e22',2)
      poly(c,[17,10,-8,12,2,5],'#ffdc7b')
      poly(c,[6,7,-9,13,-6,7,-13,3,0,2],'#b82c3b')
      if(big)poly(c,[5,15,18,7,15,0,5,4,-2,15],'#fff2bc','#b53c28',2)
      c.restore()
    }
    hex(c,11,'#361237',hi,2.3)
    poly(c,[10,0,-4,-6,-10,0,-4,6],hi)
    disk(c,1,0,3,'#fffad6')
  }
  c.restore()
  if(!cover && k>=2) {
    const w=k===3?116:44,dy=k===3?97:31
    line(c,x-w/2,y-dy,x+w/2,y-dy,'#100921',7)
    line(c,x-w/2,y-dy,x-w/2+w*e.h/(e.maxHp||hp[k]),y-dy,color,4)
  }
}

function laser(c,p,i) {
  if(!p.shot)return
  const col=colors[i],w=p.shot*11
  line(c,p.x,p.y,p.tx,p.ty,col+'3b',w*14)
  line(c,p.x,p.y,p.tx,p.ty,col,w*5)
  line(c,p.x,p.y,p.tx,p.ty,'#fff',w*2)
  star(c,p.tx,p.ty,14*w,col)
}
export function drawLink(c,s){
  if(s.link)tether(c,...endpoints(s),s.t,...(s.pair||[0,1]))
}
function tether(c,p,q,t,left=0,right=1) {
  const g=c.createLinearGradient(p.x,p.y,q.x,q.y)
  g.addColorStop(0,colors[left]);g.addColorStop(.49,'#c994ff');g.addColorStop(1,colors[right])
  c.save()
  c.globalAlpha=.12;line(c,p.x,p.y,q.x,q.y,g,41)
  c.globalAlpha=.27;line(c,p.x,p.y,q.x,q.y,g,19)
  c.globalAlpha=1;line(c,p.x,p.y,q.x,q.y,g,7)
  line(c,p.x,p.y,q.x,q.y,'#fff',2.6)
  for(let side of [-1,1]) {
    c.beginPath()
    for(let i=0;i<=50;i++) {
      const f=i/50
      const wobble=Math.sin(f*PI)*(9+Math.sin(t*25+f*32)*6)*side
      c.lineTo(p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f+wobble)
    }
    c.strokeStyle=g;c.lineWidth=1.55;c.stroke()
  }
  c.restore()
}
function debris(c,x,y,age,type,z) {
  const f=age/.66, hue=targets[type]|| (type===4?'#a6eaff':'#6cffbf')
  c.save();c.translate(x,y);c.scale(z,z);c.globalAlpha=Math.max(0,1-f)
  glow(c,0,0,72,hue+'99')
  if(f<.5)disk(c,0,0,21*(1-2*f),'#fff3cf')
  arc(c,0,0,6+45*f,hue,4*(1-f))
  for(let i=0;i<17;i++) {
    const a=i*2.4+type,r=(i%4+1)*14*(1-Math.pow(1-f,4))
    const u=Math.cos(a),v=Math.sin(a)
    line(c,u*r,v*r,u*(r+8),v*(r+8),i%3?hue:'#fff7b9',1+i%3)
  }
  c.restore()
}

function text(c,str,x,y,size,color='#fff',align='center') {
  c.fillStyle=color;c.font='800 '+size+'px Outfit, sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillText(str,x,y)
}
function hud(c,s,view={}) {
  const size=s.pilots.length, me=size>2?view.me:-1
  c.save()
  for(const e of s.enemies)if(e.k>=2&&!e.broken){
    const marked=e.until>s.t,r=e.k===3?75:32
    for(let j=0;j<6;j++){
      const a=j*TAU/6+s.t*.68
      arc(c,e.x,e.y,r,marked?colors[e.mark]:'#ffc980ad',marked?4:2,a,a+.76)
    }
    if(marked)arc(c,e.x,e.y,r+5,'#fff3c8',2,-PI/2,-PI/2+(e.until-s.t)*2*TAU)
  }
  if(s.fracture&&s.t-s.fracture.at<.92){
    const {x,y,at,a,b}=s.fracture,f=(s.t-at)/.92
    c.save();c.globalAlpha=1-f*f
    for(let j=0;j<12;j++){
      const angle=j*TAU/12,r=36+89*(1-(1-f)**4)
      const u=x+Math.cos(angle)*r,v=y+Math.sin(angle)*r
      line(c,u,v,u+Math.cos(angle)*14,v+Math.sin(angle)*14,colors[j%2?a:b],4)
    }
    const xx=clamp(x,92,1188),yy=clamp(y-53-f*36,96,662)
    c.fillStyle='#080c25dc';c.fillRect(xx-85,yy-13,170,26)
    text(c,'ARMOR BREAK  +20',xx,yy,15,'#fff0b7')
    c.restore()
  }
  if(s.link && !s.fired){
    arc(c,X,Y,41,'#090c2ba3',10)
    arc(c,X,Y,41,'#d7b5ff',2)
    arc(c,X,Y,41,'#f2ffff',8,-PI/2,-PI/2+TAU*s.charge/.72)
    for(let j=0;j<6;j++){
      const a=j*PI/3+s.t*2
      star(c,X+41*Math.cos(a),Y+41*Math.sin(a),3+s.charge*5,'#fff1bb')
    }
  }
  if(s.pulse){
    const f=1-s.pulse, r=f*810
    c.globalAlpha=Math.min(1,s.pulse*2)
    arc(c,X,Y,r,'#48dfff38',44)
    arc(c,X,Y,r,'#7bfbffab',11)
    arc(c,X,Y,r,'#ffffff',3)
    for(let j=0;j<36;j++){
      const a=TAU*j/36+f*.1
      const u=Math.cos(a),v=Math.sin(a)
      line(c,X+u*r,Y+v*r,X+u*(r-48*f),Y+v*(r-48*f),j%2?'#87f5ff':'#e6b3ff',2)
    }
    c.globalAlpha=1
  }
  // The mothership projects the positions of its next escorts before they emerge.
  for(const e of s.enemies)if(e.k===3 && e.v<.78){
    const a=e.a-PI+e.v*.49
    const radius=220+22*Math.cos((s.t+e.v)*1.8)
    for(const [da,scale] of escortSlots(e)){
      const x=X+Math.cos(a+da)*radius*scale,y=Y+Math.sin(a+da)*radius*scale
      arc(c,x,y,15+e.v*24,'#ff848f',2)
      arc(c,x,y,15,'#ffaaa8',3,0,TAU*(1-e.v/.78))
    }
  }
  const prompt=s.pulse?'SHOCKWAVE':s.link&&!s.fired?'LINK THROUGH THE REACTOR':
    s.t<4?'HOLD TO FIRE   •   MOVE FOR RAPID FIRE':null
  if(prompt){
    const w=prompt.length*9.4+44,x=X-w/2
    poly(c,[x+9,658,x+w,658,x+w-9,695,x,695],'#0a0e2ae6','#88eaff78')
    text(c,prompt,X,677,16,s.pulse?'#a5ffef':'#e8f4ff')
  }
  c.restore()
  const color=s.hull<4?'#ff8676':'#6cf3ff'
  poly(c,[20,17,267,17,255,69,20,69],'#090e27df','#8ca7de48')
  text(c,'REACTOR',35,34,16,'#fff','left')
  text(c,s.hull+' / 10',242,34,16,color,'right')
  for(let i=0;i<10;i++) {
    const x=35+i*21
    poly(c,[x+3,48,x+20,48,x+17,58,x,58],i<s.hull?color:'#42465e')
  }
  poly(c,[858,17,1102,17,1102,69,846,69],'#090e27df','#8ca7de48')
  text(c,'WAVE  '+(s.w+1)+' / 6',872,35,17,'#fff','left')
  text(c,s.w===5?'BOSS':'LINK',1085,35,15,'#eaceff','right')
  for(let i=0;i<size;i++) {
    const step=222/size, x=868+i*step, w=step-(size>2?5:9)
    if(i===me)line(c,x-2,53,x+w+2,53,'#fff',11)
    line(c,x,53,x+w,53,'#35415c',7)
    line(c,x,53,x+w*(1-s.pilots[i].cool/cooldown(s)),53,colors[i],7)
  }
  if(s.pause) {
    const next=['INTERCEPTORS','ARMORED SHIPS','SPIRAL ATTACK','PINCER ATTACK','MOTHERSHIP'][s.w]
    poly(c,[495,188,799,188,785,257,481,257],'#110c2cde','#ac90fc9c')
    text(c,'WAVE '+(s.w+1)+' CLEAR',X,211,22)
    text(c,'NEXT   •   '+next,X,238,15,'#c6b0ff')
  }
  for(let j=0;j<size;j++) {
    const i=me>=0?(j+me+1)%size:j
    const p=s.pilots[i],x=p.x,y=p.y
    if(i===me)arc(c,x,y,35,'#ffffffcc',2)
    if(size>2||s.t<6||p.stun>0) {
      const yy=y<120?y+40:y-41
      const title=i===me?'YOU'+(p.stun?' / JAM':''):p.stun?'JAMMED':s.solo&&i?'CPU':'P'+(i+1)
      const r=title.length*5+8,xx=clamp(x,r+3,1277-r)
      c.fillStyle='#080c25e6';c.fillRect(xx-r,yy-11,r*2,22)
      text(c,title,xx,yy,14,colors[i])
    }
    const n=p.cool<=0?1:1-p.cool/cooldown(s)
    const yArc=.38*PI
    arc(c,x,y,31,'#070b25',5,PI/2-yArc,PI/2+yArc)
    arc(c,x,y,31,colors[i],2.8,PI/2-yArc,PI/2-yArc+2*yArc*n)
  }
}

export function draw(c,s,view) {
  if(!plate)plate=makeSky()
  c.save();c.drawImage(plate,0,0)
  c.lineJoin='round';c.lineCap='round'
  const cover=view.cover,t=cover?1.8:s.t
  for(let i=0;i<14;i++) {
    const x=(i*349+t*(12+i%4*4))%1280,y=(i*133+150)%720
    star(c,x,y,2.4+1.4*Math.sin(i+t*2),'#dce7ff')
  }
  if(cover) {
    const p={...pilot(0),x:286,y:435,angle:-.67,shot:.092,tx:521,ty:250,vx:234}
    const q={...pilot(1),x:820,y:523,angle:-1.07,shot:.09,tx:947,ty:293,vx:208}
    station(c,s,t,1.46)
    for(const [x,y,k,z] of [[947,269,3,1.72],[1039,441,0,1.62],[1180,179,1,1.68],[429,176,0,1.7],[512,244,2,1.66],[171,539,1,1.8],[579,609,0,1.58],[481,646,1,1.44],[1117,135,1,1.4]]) {
      invader(c,{x,y,k,a:Math.atan2(Y-y,X-x)},t,z,true)
    }
    tether(c,p,q,t);laser(c,p,0);laser(c,q,1)
    debris(c,509,481,.21,0,1.5);debris(c,519,245,.2,2,1.34)
    ship(c,p,0,t,2.35,true);ship(c,q,1,t,2.35,true)
  } else {
    station(c,s,t,1)
    for(const [x,y,at] of s.cells) {
      if(t-at>5.5 && Math.cos(t*27)<0)continue
      glow(c,x,y,38,'#5bffaca8')
      disk(c,x,y,15,'#083a36')
      arc(c,x,y,15,'#75ffc0',2)
      line(c,x-7,y,x+7,y,'#9affca',5)
      line(c,x,y-7,x,y+7,'#9affca',5)
    }
    for(const e of s.enemies) invader(c,e,t,1,false)
    drawLink(c,s)
    s.pilots.forEach((p,i)=>laser(c,p,i))
    for(const [x,y,at,k,z] of s.sparks)debris(c,x,y,t-at,k,z)
    s.pilots.forEach((p,i)=>ship(c,p,i,t,1,linked(s,i)))
    if(s.hurt) {
      c.strokeStyle='#ff5266';c.lineWidth=12;c.globalAlpha=s.hurt*1.7
      c.strokeRect(0,0,1280,720);c.globalAlpha=1
    }
    hud(c,s,view)
  }
  c.restore()
}

export { makeSky, hud, tether, laser, debris, glow }
