import {clamp,mix,circle,rect,line,glow,label,TAU} from '../lib/kit.js'

export const meta = {
  id:'powder',title:'Powder Rush',genre:'Sports',color:'#63c6ff',
  goal:'Outrun the avalanche through 30 downhill sections.',
  controls:'Steer left or right. Space jumps over rocks. Hold Shift in the air to spin.',
  tip:'Carve through both gate centers to build a precision streak. Spin off ramps and steer through both rings for another 2 m.',
  target:5000
}

const finish=30, colors=['#5ff5ff','#ff819b'], edges=['#0077b3','#cc3361']
function roll(seed,i) {
  let a=Math.imul(i+443,0x9e3779b9)^seed
  a=Math.imul(a^a>>>16,0x85ebca6b)
  a=Math.imul(a^a>>>13,0xc2b2ae35)
  return ((a^a>>>16)>>>0)/4294967296
}
export function row(seed,n) {
  const kind=n%4===3 ? 1 : n>4&&n%4===2 ? 2 : 0
  const mid=(roll(seed,n)-.5)*(n<3?.16:.22)
  const split=n===1 ? .44 : n%2===0 ? .725+.085*roll(seed,n+404) : .23+.05*roll(seed,n+777)
  return {n,kind,left:mid-split,right:mid+split}
}
// Place each airborne target slightly outboard of its takeoff and on the way to the next gate.
export const ringOffset=.29
export const ringX=(m,i)=>i?m.right+.21:m.left-.21
function rider(i) {
  return {x:i?.45:-.45,v:0,h:0,vy:0,spin:0,stun:0,land:0,ramp:0,cool:0,flash:0,text:'',streak:0}
}
export function create(seed,solo) {
  return {seed,solo,t:0,score:0,d:0,p:[rider(0),rider(1)],gap:84,duos:0,spins:0,
    row:1,bonus:0,call:'',pair:0,turbo:0,shake:0,rings:0,precision:0}
}
function ping(p,text) { p.flash=.92; p.text=text }
function combo(s,str,gap,points,fx) {
  s.bonus=1.22;s.call=str;s.turbo=.88
  s.gap=Math.min(100,s.gap+gap);s.score+=points
  fx('tune',1.45,.6)
}
function jump(p,ramp,fx) {
  p.vy=ramp?610:422;p.h=1;p.ramp=ramp;p.spin=0
  fx(ramp?'dash':'jump',ramp?1.22:.91,.52)
}
function cpu(p,m,d,air) {
  const error=(air?ringX(air,1):m.right)-p.x
  return {x:clamp(5.4*error-.21*p.v,-1,1),a:false,ap:m.kind===2&&d<.175&&d>.06&&p.h===0,b:true}
}
function skyRings(s,m,fx){
  let hits=0
  for(const [i,p] of s.p.entries()){
    if(p.ramp!==m.n||!p.h||Math.abs(p.x-ringX(m,i))>.195)continue
    hits++;s.rings++;s.score+=35
    p.spark=s.t
    ping(p,'RING  +35')
    fx('ping',1.18+i*.28,.58)
  }
  if(hits===2){
    s.gap+=2;s.bonus=.93;s.call='TWIN RINGS  +2 m'
    fx('gem',1.63,.55)
  }
}
function steer(s,p,u,i,dt,fx) {
  for(const k of ['stun','land','cool','flash']) p[k]=Math.max(0,p[k]-dt)
  if(!p.stun&&!p.h&&!p.cool&&u.ap) jump(p,0,fx)
  const target=p.stun?0:(u.x||0)*1.31
  p.v=mix(p.v,target,(p.h?4.7:9)*dt)
  p.x=clamp(p.x+p.v*dt,-.966,.966)
  if(p.h>0) {
    p.vy-=1050*dt;p.h+=p.vy*dt
    if(u.b)p.spin=Math.min(p.ramp?2:1,p.spin+dt*1.99)
    if(p.h<=0) {
      p.h=0;p.vy=0;p.land=.29;p.cool=.19
      const k=Math.floor(p.spin)
      if(k&&p.ramp) {
        s.score+=k*80;s.gap+=.5;s.spins++
        ping(p,k===2?'720  +160':'360  +80')
        if(s.pair===p.ramp) combo(s,'DUAL SPIN  +130',9,130,fx)
        else s.pair=p.ramp
        fx('gem',1.23+i*.25,.57)
      } else fx('splash',1.36,.24)
      p.ramp=0;p.spin=0
    }
  }
}
function cross(s,m,fx) {
  let hits=0,centers=0
  for(let i=0;i<2;i++) {
    const p=s.p[i]
    // Gates belong to one rider. Both ramps and both rocks occupy the slope.
    const delta=m.kind?Math.min(Math.abs(p.x-m.left),Math.abs(p.x-m.right)):Math.abs(p.x-(i?m.right:m.left))
    if(m.kind===0) {
      if(delta<.235) {
        p.streak++;hits++
        s.score+=70;s.gap+=1
        if(delta<.085){centers++;p.spark=s.t}
        ping(p,delta<.085?'CENTER  +70':'+70')
        fx('gem',1.1+i*.28,.58)
      } else {
        p.streak=0;s.gap-=8
        ping(p,'Miss  −8 m')
        fx('tick',.67,.5)
      }
    } else if(m.kind===1) {
      if(delta<.29) {
        jump(p,m.n,fx)
        s.score+=40
      }
    } else if(delta<.195 && p.h<29) {
      p.stun=.59;p.v=0;s.shake=.3
      p.streak=0;s.gap-=10
      ping(p,'Ouch!  −10 m')
      fx('hit',.88,.71)
    } else {
      s.score+=p.h>29?70:35
      if(p.h>29)ping(p,'Clear!  +70')
    }
  }
  if(!m.kind)s.precision=centers===2?Math.min(3,s.precision+1):0
  if(!m.kind && hits===2) {
    s.duos++
    const points=70+30*s.precision
    combo(s,s.precision?'BULLSEYE ×'+s.precision+'  +'+points:'TWIN GATES  +70',5,points,fx)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end)return
  for(const k of ['bonus','turbo','shake'])s[k]=Math.max(0,s[k]-dt)
  const m=row(s.seed,s.row),d=s.row-s.d
  const air=s.row%4===0&&s.d<s.row-1+ringOffset?row(s.seed,s.row-1):null
  steer(s,s.p[0],inputs[0],0,dt,fx)
  steer(s,s.p[1],s.solo?cpu(s.p[1],m,d,air):inputs[1],1,dt,fx)
  s.d+=dt*(.408+.135*s.d/finish+(s.turbo?.079:0))
  s.gap=clamp(s.gap-dt*(1.59+.55*s.d/finish),0,100)
  if(air&&s.d>=air.n+ringOffset)skyRings(s,air,fx)
  if(s.row<=finish&&s.d>=s.row) {cross(s,m,fx);s.row++}
  s.gap=clamp(s.gap,0,100)
  if(s.gap<=0) s.end={win:false,title:'Snowed in!',detail:'The avalanche caught you after '+(s.row-1)+' of 30 sections.'}
  else if(s.d>finish+.45) {
    s.score+=Math.round(s.gap)*4
    s.end={win:true,title:'Clear of the slide!',detail:s.duos+' twin gates, '+s.rings+'/14 rings and '+s.spins+' tricks with '+Math.round(s.gap)+' m to spare.'}
  }
}

function poly(c,points,fill,edge,w=1) {
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function oval(c,x,y,w,h,col) {
  c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
}
function grad(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x))
  return g
}
function ridge(c,x,y,w,h,seed,cols) {
  const p=[x-w,y+h]
  for(let side=-1;side<=1;side+=2) {
    for(let j=0;j<29;j++) {
      const i=side<0?28-j:j
      const t=i/28
      const dx=w*t*side
      const dy=h*(t*.98+Math.sin(t*6.2)*.052+Math.sin(t*17)*.036+roll(seed,j+side*599)*.054)
      p.push(x+dx,y+dy)
    }
  }
  p.push(x+w,y+h)
  poly(c,p,cols[1])
  const j=(p.length/2>>1)*2
  const base=x-w*.15
  poly(c,[...p.slice(j),base,y+h,x+w*.065,y+h*.64,x-w*.037,y+h*.6,x+w*.051,y+h*.34,x-w*.033,y+h*.3],cols[0])
  for(let i=2;i<p.length-4;i+=2) {
    const px=p[i],py=p[i+1],px1=p[i+2],py1=p[i+3]
    const f=(py-y)/h,z=roll(seed,i-1),dx=px-x
    const endX=px+dx*(1-f)*.46+(z-.45)*w*.4
    const endY=py+(y+h-py)*(.17+z*.8)
    const col=i<j ? z>.72?cols[3]:cols[2] : z>.4?cols[3]:cols[1]
    poly(c,[px,py,px1,py1,mix(px1,endX,.37),mix(py1,endY,.48),mix(px1,endX,.32),mix(py1,endY,.39),endX,endY],col)
    if(z>.65) poly(c,[px,py,mix(px,endX,.36),mix(py,endY,.6),px+.02*w,py+h*.085],cols[0])
  }
  poly(c,[x,y+h*.02,x-4,y+h*.13,base+w*.06,y+h*.38,x-3,y+h*.19,x+w*.02,y+h*.255],cols[3])
}
function fir(c,x,y,h,shade=0) {
  const w=h*.205
  const bark=shade?'#314469':'#17385c',deep=shade?'#467298':'#20547b',mid=shade?'#9cc3ea':'#6aa9dc'
  rect(c,x-h*.025,y-h*.36,h*.05,h*.36,bark)
  for(let i=3;i>=0;i--) {
    const f=(i+1)/4,top=y-h*(1-i*.189),base=top+h*(.25+.13*f),a=w*(.31+.69*f)
    poly(c,[x,top,x+a,base,x+a*.36,base-4*f,x,base+h*.03,x-a*.85,base,x-a*.54,base-h*.08,x-a*.95,base],bark)
    poly(c,[x,top,x+a*.95,base-h*.025,x+a*.26,base-h*.09,x,base-h*.04],deep)
    poly(c,[x,top-h*.032,x+a*.81,base-h*.055,x+a*.28,base-h*.093,x+a*.11,base-h*.066,x-a*.6,base-h*.127,x-a*.88,base-h*.102],mid)
    poly(c,[x,top-h*.032,x+a*.81,base-h*.055,x+a*.43,base-h*.099,x,base-h*.129],i===0?'#fff9f1':'#d2e9fc')
  }
}
function vista(c) {
  rect(c,0,0,1280,401,grad(c,0,235,'#2a62ab','#7897d8','#eab9cc','#ffde98'))
  glow(c,812,161,295,'#ffc697f5')
  for(let i=0;i<27;i++) {
    const x=roll(290,i)*1290,y=35+roll(61,i)*145,w=77+roll(5,i)*265
    poly(c,[x-w,y+9,x-w*.6,y+2,x-w*.31,y+3,x-w*.21,y-2,x+w*.51,y-7,x+w*.18,y+1],i%3?'#ffebdd42':'#fff5ee77')
  }
  circle(c,812,154,59,'#fff6d3')
  glow(c,812,154,137,'#fff1b5bd')
  const pale=['#ffe6de','#a391bb','#cbadd1','#f7cdcd']
  const mid=['#fff1e5','#646aab','#9897cc','#f4b7b8']
  const deep=['#ffe8e9','#394f87','#6889b9','#d7c7dc']
  for(let i=0;i<9;i++)ridge(c,i*163,81+roll(30,i)*69,284,210,i+52,pale)
  ridge(c,1136,41,390,256,529,mid)
  ridge(c,549,101,292,208,34,mid)
  ridge(c,307,26,327,262,73,mid)
  ridge(c,106,96,347,211,98,deep)
  ridge(c,1306,74,380,253,67,deep)
  glow(c,812,172,189,'#ffd7aaa2')
  rect(c,0,174,1280,137,grad(c,174,137,'#fce3f600','#fff4f47a','#f5f6fd'))
  for(let j=0;j<2;j++) {
    const pts=[0,346]
    for(let i=0;i<=130;i++) {
      const x=10*i,y=232+32*j+Math.sin(x*.015+j)*11+Math.cos(x*.01)*15-Math.abs(x-640)*.09
      pts.push(x,y-roll(j,i)*4)
      if(i%3===1)fir(c,x,y,10+roll(j,i)*24,1)
    }
    pts.push(1300,346)
    poly(c,pts,j===0?'#7996c2':'#92bbd9')
  }
  for(let i=0;i<130;i++) {
    const x=i*10+roll(53,i)*8
    fir(c,x,298-Math.abs(x-640)*.06,17+Math.abs(x-640)*roll(22,i)*.092,1)
  }
}
let bg,treeA,treeB
function cache(c,w,h,paint) {
  const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas?.ownerDocument?.createElement('canvas')
  if(!a)return null
  a.width=w;a.height=h
  paint(a.getContext('2d'));return a
}
function lift(c,t) {
  const y=x=>91+x*.185-x*x*.000105
  for(let x=0;x<1280;x+=32) {
    line(c,x,y(x),x+32,y(x+32),'#3c4673',1.6)
    line(c,x,y(x)-4,x+32,y(x+32)-4,'#303864',1.2)
  }
  for(let n=0;n<4;n++) {
    const x=(t*19+n*372+245)%1488-80,h=y(x)
    line(c,x,h,x,h+13,'#233556',2.5)
    rect(c,x-18,h+11,36,26,'#273056',6)
    rect(c,x-15,h+13,30,23,'#e64e62',5)
    rect(c,x-15,h+15,30,13,'#173860',3)
    poly(c,[x-13,h+16,x+2,h+16,x-11,h+26,x-13,h+26],'#7bb5d5')
    rect(c,x-1,h+13,2,16,'#312245')
    rect(c,x-14,h+12,28,2,'#ffe5d8')
    rect(c,x-8,h+37,16,2,'#273056')
  }
}
function center(d,z) {
  return 640+240*z*(Math.sin(d*.73)-Math.sin((d+1.3*(1/z-1))*.73))
}
function point(d,offset,x=0) {
  const z=1/(1+offset/1.3)
  return {x:center(d,z)+x*491*z,y:254+290*z,z}
}
function snow(c,d,t) {
  bg ||= cache(c,1280,360,vista)
  if(bg)c.drawImage(bg,0,0)
  else vista(c)
  lift(c,t)
  rect(c,0,278,1280,443,grad(c,278,442,'#c8e2f8','#f3f7ff','#bad8f7'))
  const lines=[-1.15,-1,-.83,-.65,-.22,.2,.56,.96,1.12]
  for(let i=0;i<lines.length;i++) {
    const a=[],b=[]
    for(let j=0;j<=20;j++) {
      const z=.081+j*.079
      const x=center(d,z)+lines[i]*491*z,y=254+290*z
      a.push(x,y);b.unshift(x+(i%2?4:48)*z,y)
    }
    poly(c,[...a,...b],i===1||i===7?'#87abd86a':i%2?'#ffffffaa':'#d0def346')
  }
  for(let j=0;j<110;j++) {
    const a=roll(84,j)*5-d
    const n=point(d,((a%5)+5)%5-.4,roll(17,j)*3.5-1.75)
    const l=roll(52,j)*21*n.z
    line(c,n.x,n.y,n.x+(n.x-640)*.019*n.z,n.y+l,j%3?'#ffffffc4':'#96bdd969',2*n.z)
  }
  for(let i=95;i>=-4;i--) {
    const k=Math.floor(d*10)+i,off=k*.1-d
    if(off<-.45)continue
    for(const side of [-1,1]) {
      const p=point(d,off,side*(1.14+roll(48*side,k)*.92))
      const h=(135+roll(side*56,k)*201)*p.z
      if(p.x<-h*.25||p.x>1280+h*.25)continue
      poly(c,[p.x,p.y,p.x-h*.74,p.y+h*.1,p.x-h*.18,p.y+h*.04,p.x+h*.06,p.y],'#5d84b748')
      const img=k%2?treeA:treeB
      if(img)c.drawImage(img,p.x-h*.25,p.y-h,h*.5,h)
      else fir(c,p.x,p.y,h,k%2)
    }
  }
  for(const side of [-1,1])for(let j=30;j>=-2;j--){
    const i=Math.floor(d*4)+j,off=i*.25-d
    if(off<-.42)continue
    const p=point(d,off,side*1.06),q=point(d,off+.25,side*1.06)
    if(Math.min(p.x,q.x)>1300||Math.max(p.x,q.x)<-20)continue
    const x=p.x,y=p.y,z=p.z
    poly(c,[x,y-z*42,q.x,q.y-q.z*42,q.x,q.y-5*q.z,x,y-z*5],i%2?'#ff665cb2':'#fff2e6ba')
    line(c,x,y-42*z,q.x,q.y-42*q.z,'#e24f57',2*z)
    line(c,x,y,x,y-52*z,'#404c79',5*z)
  }
}
function gate(c,p,i) {
  c.save();c.translate(p.x,p.y);c.scale(p.z,p.z)
  const hue=colors[i],trim=edges[i]
  poly(c,[-116,0,116,0,127,9,-123,9],trim)
  rect(c,-110,-3,220,5,hue)
  for(const v of [-1,1]) {
    const x=v*113
    poly(c,[x-4,0,x-66,11,x-59,11,x+4,0],'#5667a469')
    rect(c,x-4,-107,8,108,'#253964')
    rect(c,x-2,-107,4,80,'#fff')
    poly(c,[x,-105,x-v*42,-92,x-v*37,-48,x,-61],trim,'#263355',2)
    poly(c,[x,-103,x-v*39,-91,x-v*38,-75,x,-85],hue)
    rect(c,x-5,-109,10,9,trim,3)
    rect(c,x-6,-11,12,11,trim)
  }
  poly(c,[-27,-20,0,-33,27,-20,27,-10,0,-22,-27,-10],trim)
  poly(c,[-23,-21,0,-31,23,-21,23,-17,0,-27,-23,-17],hue)
  c.restore()
}
function ramp(c,p) {
  c.save();c.translate(p.x,p.y);c.scale(p.z,p.z)
  poly(c,[-115,-51,115,-51,147,3,-147,3],'#5a6a98','#293862',4)
  poly(c,[-115,-51,115,-51,143,2,-143,2],'#ffa933')
  for(let i=0;i<2;i++) {
    const y=i*21
    poly(c,[-60,y-29,0,y-47,60,y-29,60,y-19,0,y-36,-60,y-19],'#fff8d2')
  }
  for(const v of [-1,1])line(c,v*107,-49,v*135,2,'#ed6923',9)
  c.restore()
}
function rock(c,p) {
  c.save();c.translate(p.x,p.y);c.scale(p.z,p.z)
  oval(c,-18,2,113,16,'#6c7dbf7a')
  poly(c,[-96,-2,-78,-35,-55,-57,-14,-71,44,-57,76,-39,92,0,57,6,-68,5],'#283554')
  poly(c,[-49,-43,-12,-66,44,-56,76,-39,92,0,57,6,35,-11],'#4f5683')
  poly(c,[-87,-17,-57,-59,-11,-78,53,-58,73,-33,31,-27,1,-39,-22,-28,-53,-35],'#b4c7e3')
  poly(c,[-74,-34,-55,-59,-13,-79,52,-57,70,-37,22,-45,-5,-49,-23,-42,-55,-46],'#fff7ed')
  poly(c,[-18,-33,18,-33,22,-14,0,-6,-22,-15],'#ff7e3b')
  rect(c,-2,-31,4,13,'#fff')
  circle(c,0,-14,2,'#fff')
  c.restore()
}
function finishLine(c,p) {
  c.save();c.translate(p.x,p.y);c.scale(p.z,p.z)
  for(let j=0;j<3;j++)for(let i=0;i<33;i++)rect(c,-495+i*30,-215+30*j,30.5,30.5,(j+i)%2?'#253964':'#fff')
  for(const i of [-1,1]) rect(c,495*i-11,-225,22,225,'#ef4e67',5)
  c.restore()
}
function snowboarder(c,p,i,x,y,z,t) {
  const hue=colors[i],trim=edges[i],ink='#142344',speed=Math.abs(p.v)
  const lean=p.v*.23
  const lift=p.h
  const blink=p.stun&&Math.sin(t*29)>0
  c.save(); c.translate(x,y); c.scale(z,z)
  oval(c,-13,0,64-lift*.13,10,'#2a559458')
  if(!lift||p.land) {
    const scale=1+speed*.6+p.land*4
    for(let j=0;j<27;j++) {
      const f=(j*.038+t*2.39)%1,a=(j%2===0?1:-1)*roll(i,j+56)
      const xx=(a*38-lean*84)*(1+f*scale),yy=f*(72*scale)-Math.sin(f*Math.PI)*22
      circle(c,xx,yy,(1-f)*(3+roll(474,j)*10),j%3?'#ffffffca':'#a5c8ea81')
    }
  }
  c.translate(0,-lift)
  c.rotate(p.stun?Math.sin(t*29)*.33:lean*.55+Math.sin(p.spin*TAU)*.32)
  c.scale(.57+.43*Math.abs(Math.cos(p.spin*Math.PI)),1)
  if(blink)c.globalAlpha=.57
  c.lineCap='round';c.lineJoin='round'
  c.save()
  c.rotate(lean*.45+Math.sin(t*2+i)*.046)
  rect(c,-65,-9,130,19,'#1d284b',10)
  rect(c,-62,-9,124,13,trim,8)
  rect(c,-55,-5,110,6,hue,3)
  for(let k=0;k<3;k++)line(c,-36+k*7,-7,-41+k*7,2,ink,3)
  c.restore()
  const crouch=(lift?7:0)+p.land*12
  const hip=-28+crouch
  for(const side of [-1,1]) {
    const foot=side*27
    line(c,side*8,hip,foot,-18,ink,17)
    line(c,foot,-18,foot+2,-8,ink,16)
    line(c,foot,-9,foot+side*9,-8,'#3a4b72',10)
    line(c,foot,-15,foot,-10,hue,5)
  }
  const by=hip-29
  c.save();c.translate(0,by);c.rotate(lean*.87)
  for(const side of [-1,1]) {
    const ex=side*36,ey=lift?side*15-9:3+side*lean*13,ax=side*50,ay=ey-(lift?16:7)
    line(c,side*12,3,ex,ey,ink,19);line(c,ex,ey,ax,ay,ink,15)
    line(c,side*11,2,ex,ey,trim,14);line(c,ex,ey,ax,ay,hue,10)
    line(c,side*13,0,side*30,ey-3,hue,8)
    circle(c,ax,ay,9,ink)
  }
  rect(c,-24,-11,48,46,ink,15)
  rect(c,-21,-9,42,37,trim,12)
  rect(c,-19,-9,38,27,hue,10)
  rect(c,-16,0,32,26,'#273459',8)
  rect(c,-13,4,26,16,'#4f5881',6)
  rect(c,-7,9,14,4,hue,2)
  const w=Math.sin(t*11+i)*6
  poly(c,[-12,-14,-39,-17+w,-68,-8,-59,-4,-63,0,-35,-8+w,2,-1],i?'#ffa13d':'#ffb02a')
  rect(c,-23,-17,46,13,'#ffbf3b',7)
  circle(c,0,-34,27,ink)
  circle(c,0,-35,24,hue)
  rect(c,-23,-41,49,24,ink,10)
  rect(c,-17,-39,41,16,grad(c,-39,16,'#ffc262','#ee6357','#7a3d78'),8)
  poly(c,[-11,-38,-1,-38,-11,-25,-17,-25],'#fff6d8ab')
  rect(c,-24,-49,49,10,trim,5)
  rect(c,-19,-52,41,8,hue,4)
  line(c,-11,-55,2,-57,'#fff',2)
  circle(c,-18,-52,8,ink);circle(c,-18,-53,6,hue)
  c.restore()
  c.restore()
}
function powder(c,s,t,cover) {
  const danger=clamp(1-s.gap/63,0,1)
  const h=cover?702:737-153*danger
  for(let j=0;j<3;j++) {
    const col=['#90b1dcad','#d0e2f6d9','#fcfdff'][j]
    for(let i=0;i<28;i++) {
      const a=roll(j+1,i),f=(t*.67+a)%1
      circle(c,i*51+Math.cos(t+i)*11,h+j*33+22*Math.sin(i*2.13+t*4)-f*15,33+a*26+danger*31,col)
    }
  }
  for(let j=0;j<71;j++) {
    const a=(roll(16,j)+t*.7)%1, x=roll(87,j)*1280
    circle(c,x,720*a,.8+a*2.6,'#ffffffaf')
  }
}
export function overlay(c,s) {
  const ink='#102950ef'
  rect(c,21,18,290,63,ink,14)
  const hue=s.gap<25?'#ff7967':'#72ecff'
  label(c,'AVALANCHE',37,41,16,'#e6efff','left')
  label(c,Math.ceil(s.gap)+' m back',293,41,17,hue,'right')
  rect(c,37,59,256,8,'#334d72',4)
  if(s.gap>0)rect(c,37,59,256*s.gap/100,8,hue,4)
  rect(c,936,18,164,46,ink,14)
  label(c,'RUN  '+(s.row-1)+' / 30',1018,41,17)
  if(s.bonus>0) {
    rect(c,529,91,222,40,ink,14)
    label(c,s.call,640,111,18,'#ffdf81')
  }
  const m=row(s.seed,s.row)
  const air=s.row%4===0&&s.d<s.row-1+ringOffset&&s.p.some(p=>p.ramp)
  if(!m.kind&&!air&&m.n<=finish){
    // Each pip shows the rider's actual offset from the upcoming gate center.
    for(const [i,p] of s.p.entries()){
      const x=i?877:403,y=677,delta=p.x-(i?m.right:m.left)
      rect(c,x-74,y-13,148,26,ink,13)
      rect(c,x-47,y-3,94,6,colors[i],3)
      rect(c,x-17,y-7,34,14,'#ffe180',6)
      circle(c,x+clamp(delta*200,-64,64),y,8,'white','#11294a',2)
    }
  }
  const prompt=s.row>finish?'FINISH':air?'STEER INTO YOUR RING':m.kind===1?'RAMP  ·  HOLD SPIN':m.kind===2?'JUMP OR DODGE':s.precision?'CENTER STREAK  ×'+s.precision:'AIM FOR BOTH CENTERS'
  rect(c,503,658,274,39,ink,13)
  label(c,prompt,640,678,16,m.kind===1||air?'#ffdd87':'#fff')
  if(s.rings){
    rect(c,936,69,164,34,ink,12)
    label(c,'RINGS   '+s.rings+' / 14',1018,86,16,'#ffdc78')
  }
}
export function ringBurst(c,s,p,i,x,y){
  if(!p.spark||s.t-p.spark>.53)return
  const t=(s.t-p.spark)/.53
  c.save();c.globalAlpha=1-t
  for(let j=0;j<18;j++){
    const a=TAU*j/18,r=62+(1-(1-t)**3)*(65+15*(j%3))
    const dx=Math.cos(a),dy=Math.sin(a)
    line(c,x+r*dx,y+r*dy,x+(r+15)*dx,y+(r+15)*dy,j%2?colors[i]:'#ffbd32',5)
  }
  c.restore()
}
export function draw(c,s,view) {
  const t=view.time??s.t,cover=view.cover,d=cover?5.39:s.d
  treeA ||= cache(c,192,384,q=>fir(q,96,384,378))
  treeB ||= cache(c,192,384,q=>fir(q,96,384,378,1))
  c.save()
  if(!cover&&s.shake)c.translate(Math.sin(t*70)*s.shake*13,Math.cos(t*53)*s.shake*13)
  snow(c,d,t)
  if(d>finish-5) finishLine(c,point(d,finish+.42-d))
  for(let j=Math.min(finish,Math.floor(d)+5);j>=Math.max(1,Math.floor(d));j--) {
    const off=j-d
    if(off<-.45)continue
    const m=cover?{left:-.62,right:.54,kind:j===6?0:j===7?1:2}:row(s.seed,j)
    const fn=m.kind===1?ramp:m.kind===2?rock:gate
    if(!cover&&m.kind===1&&off+ringOffset>0)for(const i of [0,1]){
      const p=point(d,off+ringOffset,ringX(m,i))
      circle(c,p.x,p.y-p.z*188,p.z*85,null,edges[i],p.z*11)
      circle(c,p.x,p.y-p.z*188,p.z*85,null,'#ffcf47',p.z*6)
    }
    if(off<0)c.globalAlpha=clamp(1+off*3,0,1)
    fn(c,point(d,off,m.left),0)
    fn(c,point(d,off,m.right),1)
    c.globalAlpha=1
  }
  if(cover) {
    snowboarder(c,{...rider(0),h:49,v:-.88,spin:.99},0,392,613,2.22,t)
    snowboarder(c,{...rider(1),h:119,v:.49,spin:.94},1,822,613,2.03,t)
  } else {
    const close=Math.abs(s.p[0].x-s.p[1].x)<.21
    for(const i of [1,0]) {
      const p=s.p[i]
      let x=640+p.x*491,y=544
      if(close)y+=i?-42:37
      for(const side of [-1,1]) {
        const x1=x+side*15
        line(c,x1,y,x1+(x1-640)*.43-p.v*89,732,'#80a4d36e',7)
        line(c,x1,y,x1+(x1-640)*.43-p.v*89,732,'#fffefca9',3)
      }
      snowboarder(c,p,i,x,y,1.02,t)
      ringBurst(c,s,p,i,x,y-p.h-72)
      if(p.flash>0||p.h&&p.spin>=1) {
        const str=p.h&&p.spin>=1?(p.spin>=2?'720°':'360°'):p.text
        const yy=y-p.h-150,ww=36+str.length*9
        rect(c,x-ww/2,yy-15,ww,30,'#11284be8',8)
        label(c,str,x,yy,16,colors[i])
      }
    }
  }
  powder(c,s,t,cover)
  c.restore()
  if(!cover)overlay(c,s)
}
