import {rng,rand,clamp,rect,label} from '../lib/kit.js'

export const meta={
  id:'wreck',title:'Wrecking Crew',genre:'Action',color:'#ffb539',target:5600,
  goal:'Smash the bullseyes at three sites before time runs out. Each blue glass block broken costs 5 seconds.',
  controls:'A/D moves the crane. W/S raises or lowers the ball. Space powers a swing toward the center. Hold Shift to brake.',
  tip:'Take turns hitting bullseyes within two seconds for a team bonus. Keep every glass block intact at a site for four extra seconds.'
}
const {abs,sin,cos,min,max,hypot,round,floor,ceil}=Math
const hook=80,base=320,W=32,H=29,R=17
const colX=j=>208+j*W
const rowY=i=>base-(i+.5)*H
const dir=i=>i?-1:1
const palettes=[
  ['#5ff5ff','#2699c1','#205172','#dafffc'],
  ['#ff819b','#b13f67','#6c3158','#ffe6df']
]
const ink='#181935',white='#fff3c5',gold='#ffbc28',rust='#a84222'

function setup(s){
  const heights=[[4,5,6,4,4,6,5,4],[5,6,4,6,6,4,6,5],[6,4,6,5,5,6,4,6]][s.site-1]
  s.balls=[0,1].map(i=>({x:i?492:148,v:0,l:145,a:0,w:0,power:0,cool:0,hits:0,lock:0}))
  s.left=0
  s.startGlass=s.glass
  s.last=-10
  s.columns=heights.map((height,j)=>{
    const n=min(j,7-j),glass=n===2||n===3||n===1&&s.site>1
    const marked=n===0?3:n===2?height-1-floor(rand(s)*3):n===1&&s.site>1?1+floor(rand(s)*3)
      :n===3&&s.site===3?1+floor(rand(s)*4):-1
    if(marked>=0)s.left++
    return Array.from({length:height},(_,r)=>[
      r===marked?1:glass&&r===0?2:0,rowY(r),0,floor(rand(s)*4)
    ])
  })
}
export function create(seed,solo){
  const s={seed,solo,t:0,score:0,site:1,clock:85,fx:[],links:0,glass:0,rest:0,active:false,shake:0}
  setup(s)
  return s
}
function assist(s,p){
  if(!s.active||s.t<.55)return {x:0,y:0}
  for(let j=7;j>=4;j--){
    const target=s.columns[j].find(b=>b[0]===1)
    if(!target)continue
    const dx=colX(j)+49-p.x
    const dy=clamp(target[1]-hook+3,58,base-hook-R)-p.l
    // If there is masonry in the way, clear the approach before aiming again.
    const aim=abs(dx)<8&&abs(dy)<5||s.t%2.1<.35
    return {x:clamp(dx/25,-1,1),y:clamp(dy/12,-1,1),a:aim&&!p.cool,b:!aim&&!p.power}
  }
  return {x:0,y:0,b:true}
}
function destroy(s,p,i,j,r,fx){
  const [kind,y]=s.columns[j].splice(r,1)[0]
  let value=20
  if(kind===1){
    s.left--
    const combo=s.who!==i&&s.t-s.last<=2
    if(combo)s.links++
    value=combo?310:200
    s.last=s.t;s.who=i
    fx('gem',combo?1.65:1.16,.65)
  }else if(kind===2){
    s.glass++;value=-5
    s.clock=max(0,s.clock-5)
    fx('splash',2.5,.78)
  }
  s.score+=max(0,value)
  s.fx.push([s.t,colX(j),y,kind,i,value])
  s.shake=kind?2.7:1.6
  fx('boom',kind===1?1.15:1.5,.46)
  if(kind===2||!p.power||++p.hits===2){
    p.w=-dir(i)*min(205,abs(p.w*p.l)*.61+47)/p.l
    p.power=0
  }else p.w*=.89
  p.lock=.052
}
function move(s,p,i,u,dt,fx){
  const sign=dir(i)
  p.cool=max(0,p.cool-dt)
  p.power=max(0,p.power-dt)
  p.lock=max(0,p.lock-dt)
  const oldX=p.x,oldL=p.l
  p.x=clamp(p.x+u.x*109*dt,i?350:96,i?544:290)
  const v=(p.x-oldX)/dt
  p.l=clamp(p.l+u.y*105*dt,58,base-hook-R)
  // Moving the pivot transfers momentum. A shortening rope speeds up the swing.
  p.w=(p.w-(v-p.v)*cos(p.a)/p.l)*(oldL/p.l)**2
  p.v=v
  p.w-=sin(p.a)*1020*dt/p.l
  p.w*=1-.73*dt
  if(u.b){
    p.power=0
    p.w+=(-p.a*130-p.w*21)*dt
  }else if((u.ap||u.a)&&!p.cool){
    p.power=.62;p.hits=0;p.cool=1.14
    p.w=sign*385/p.l
    fx('dash',i?1.04:.88,.6)
  }
  p.w=clamp(p.w,-460/p.l,460/p.l)
  const edge=Math.asin(min(.91,(p.x-42)/p.l,(598-p.x)/p.l))
  p.a+=p.w*dt
  if(abs(p.a)>edge){p.a=clamp(p.a,-edge,edge);p.w*=-.5}
  if(p.lock)return
  const x=p.x+sin(p.a)*p.l,y=hook+cos(p.a)*p.l
  const vx=v+cos(p.a)*p.w*p.l,vy=(p.l-oldL)/dt-sin(p.a)*p.w*p.l
  const glancing=y<base-H-5&&vy<170
  let best=R,hit
  for(let j=0;j<8;j++){
    const a=colX(j)-x,dx=a-clamp(a,-W/2,W/2)
    if(abs(dx)>=R)continue
    const col=s.columns[j]
    for(let r=0;r<col.length;r++){
      if(p.power&&col[r][0]===2&&glancing)continue
      const b=col[r][1]-y,dy=b-clamp(b,-H/2,H/2),d=hypot(dx,dy)
      if(d>=best)continue
      best=d;hit={j,r,dx,dy}
    }
  }
  if(!hit)return
  const {j,r,dx,dy}=hit
  const glass=s.columns[j][r][0]===2
  // A glancing hit from the row above is safe. Direct swings and heavy drops break glass.
  if(!u.b&&!(glass&&glancing)&&(p.power||best>0&&(vx*dx+vy*dy)/best>136)){
    destroy(s,p,i,j,r,fx)
  }else if(best>0){
    const q=(R-best)/best
    const ax=x-p.x-dx*q,ay=y-hook-dy*q
    p.a=clamp(Math.atan2(ax,ay),-edge,edge)
    p.l=clamp(hypot(ax,ay),58,base-hook-R)
    if((cos(p.a)*dx-sin(p.a)*dy)*p.w>0)p.w*=-.19
  }
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  while(s.fx.length&&s.t-s.fx[0][0]>1)s.fx.shift()
  s.shake=max(0,s.shake-13*dt)
  for(const col of s.columns)for(let r=0;r<col.length;r++){
    const b=col[r],floorY=r?col[r-1][1]-H:rowY(0)
    b[2]+=820*dt
    b[1]+=b[2]*dt
    if(b[1]>=floorY){b[1]=floorY;b[2]=0}
  }
  if(s.rest){
    s.rest=max(0,s.rest-dt)
    if(s.rest)return
    if(s.site===3){
      s.score+=floor(s.clock*12)
      s.end={win:true,title:'All sites cleared!',detail:'You hit all 18 targets and saved '+(16-s.glass)+' of 16 glass blocks.'}
    }else{ s.site++;setup(s) }
    return
  }
  s.clock=max(0,s.clock-dt)
  if(inputs[0].x||inputs[0].y||inputs[0].a||inputs[0].ap)s.active=true
  for(let i=0;i<2;i++)move(s,s.balls[i],i,s.solo&&i?assist(s,s.balls[i]):inputs[i],dt,fx)
  if(!s.left){
    if(s.glass===s.startGlass){
      s.clock+=4;s.score+=100
    }
    s.score+=150
    s.rest=1.1
    fx('win',1+s.site*.08,.48)
  }else if(!s.clock)s.end={win:false,title:'Shift over',detail:'You cleared '+(s.site-1)+' of 3 sites and had '+s.left+' more to hit on this one.'}
}

// All world art is painted to a low-resolution buffer on a common pixel grid.
const box=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))}
function bar(c,x,y,u,v,f,w=1){
  const dx=u-x,dy=v-y,n=max(1,abs(dx),abs(dy))
  for(let a=0;a<=n;a++)box(c,x+dx*a/n,y+dy*a/n,w,w,f)
}
function disk(c,x,y,r,f){
  c.fillStyle=f
  for(let j=-r;j<=r;j++){
    const w=round(Math.sqrt(r*r-j*j))
    c.fillRect(round(x)-w,round(y)+j,2*w+1,1)
  }
}
function grad(c,y,h,colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
}
function haze(c,roll,x,y,w,h){
  const clumps=[]
  for(let j=0;j<21;j++){
    const k=j/20
    clumps.push([x+w*k,y-h*(.14+.6*sin(k*Math.PI))*(.6+.4*roll()),round(h*(.2+roll()*.45))])
  }
  for(let j=0;j<3;j++){
    const f=['#ffdb99','#ffb389','#e98989'][j]
    for(const [u,v,r] of clumps)disk(c,u,v+j*(r/3)+3*j,max(2,r-j),f)
  }
  for(let j=0;j<13;j++)box(c,x+roll()*w-20,y+h*roll(),9+53*roll(),roll()*2+1,'#ffd393')
}
function skyline(c,roll,k){
  const wall=['#ef9075','#bc646e','#77466a'][k]
  const side=['#f5a477','#d47a70','#9d5265'][k]
  const shade=['#d97c76','#a4566c','#603b62'][k]
  for(let x=-30;x<640;){
    const w=round((12+roll()*24)*(1+k*.38))
    const y=round(160+roll()*74+39*k-abs(x-320)*.167)
    const deep=round(w*.28)
    box(c,x,y,w,321-y,wall)
    box(c,x,y,deep,321-y,shade)
    box(c,x,y,w,2,side)
    if(roll()<.66){
      box(c,x+3,y-5,w-8,6,wall)
      box(c,x+3,y-5,w-8,1,side)
      box(c,x+3,y-5,6,6,shade)
      if(roll()<.55){
        const a=x+w*.52
        box(c,a,y-14,3,10,wall)
        box(c,a+1,y-26,1,19,wall)
        box(c,a,y-27,2,2,'#ffdf92')
      }
    }
    for(let i=x+deep+3;i<x+w-3;i+=5)for(let j=y+5;j<310;j+=7){
      if(roll()<.2)continue
      box(c,i,j,3,4,roll()<.15?'#ffb279':shade)
      if(roll()<.35)box(c,i,j,3,1,side)
    }
    x+=w+floor(roll()*9)-3
  }
}
function refinery(c,x,y){
  const plum='#56345a',light='#a05569'
  for(let i=0;i<2;i++){
    box(c,x-10+17*i,y,3,61,plum)
    bar(c,x-8+i*16,y+17,x+8-i*16,y+39,plum,2)
  }
  box(c,x-14,y-20,28,34,plum)
  box(c,x+4,y-20,7,34,light)
  for(let i=0;i<9;i++)box(c,x-2*i,y-29+i,4*i+2,2,plum)
  for(let i=0;i<3;i++)box(c,x-16,y-19+i*16,32,2,'#432f50')
  for(let j=-2;j<=2;j++)box(c,x+j*4,y-17,1,29,'#623957')
}
function city(c){
  const roll=rng(63251)
  box(c,0,0,640,360,grad(c,0,255,['#5856a4','#b173a0','#ff9882','#ffca7b','#ffe493']))
  const hal=c.createRadialGradient(320,148,42,320,148,213)
  hal.addColorStop(0,'#ffde7c');hal.addColorStop(1,'#ffba7200')
  box(c,0,0,640,295,hal)
  for(let i=0;i<105;i++)box(c,roll()*640,22+roll()*139,1+roll()*44,1+roll()*2,'#ffeaa630')
  disk(c,320,156,69,'#ffd8836e')
  disk(c,320,156,64,grad(c,96,131,['#fffde2','#fff0a5','#ffe173']))
  for(let i=0;i<6;i++)box(c,245,142+i*10,151,1+i*.36,'#ffd37c')
  haze(c,roll,10,121,175,23)
  haze(c,roll,172,135,78,11)
  haze(c,roll,400,116,114,16)
  haze(c,roll,502,134,150,24)
  for(let j=0;j<21;j++)box(c,roll()*635,100+roll()*58,12+roll()*50,1+roll()*1.6,'#ffefb19c')
  skyline(c,roll,0)
  for(const x of [133,467]){
    const f='#c46c78',u=x===133?1:-1
    box(c,x,141,5,112,f)
    box(c,x-32*u-(u===1?0:104),144,104,5,f)
    box(c,x+1,128,2,18,f)
    bar(c,x+1,128,x+70*u,144,f)
    bar(c,x+1,128,x-29*u,144,f)
    box(c,x+53*u,149,1,28,f)
    box(c,x+53*u-1,174,3,4,f)
    box(c,x-26*u-4,148,13,6,f)
  }
  skyline(c,roll,1)
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(640,0);c.scale(-1,1)}
    for(const x of [74,94]){
      const y=x===74?120:154
      box(c,x,y,12,148,'#834360')
      box(c,x+8,y,4,148,'#ad5461')
      for(let j=0;j<4;j++)box(c,x-1,y+j*19,14,6,'#ee846c')
      box(c,x-2,y,16,4,'#67395c')
      for(let j=0;j<25;j++)disk(c,x+7-j*2,y-6-j*.9,round(3+j*.33+roll()*3),'#d2768590')
    }
    c.restore()
  }
  skyline(c,roll,2)
  refinery(c,133,226);refinery(c,525,212)
  for(const x of [0,478]){
    for(let i=0;i<4;i++){
      box(c,x+i*52,237,5,83,'#432f53')
      box(c,x+i*52+4,237,1,83,'#b66065')
      for(let j=0;j<2&&i<3;j++){
        bar(c,x+3+i*52,245+j*34,x+51+i*52,275+j*34,'#533256',2)
        bar(c,x+51+i*52,245+j*34,x+3+i*52,275+j*34,'#533256',2)
      }
    }
    for(let j=0;j<3;j++){
      box(c,x,243+j*34,161,6,'#392e50')
      box(c,x,242+j*34,161,1,'#ab5465')
    }
  }
  for(let i=0;i<118;i++){
    const x=round(roll()*640),h=round(4+roll()*19)
    box(c,x,320-h,17,h,'#3c2c4e')
    box(c,x,320-h,17,2,'#65405a')
  }
  // Mesh perimeter fence with bent, exposed tie wires.
  for(let x=-32;x<650;x+=7){
    bar(c,x,283,x+33,316,'#402e4e')
    bar(c,x,316,x+33,283,'#402e4e')
  }
  for(let x=4;x<640;x+=53){
    box(c,x,276,4,44,'#322846')
    box(c,x,276,1,44,'#e28069')
    bar(c,x+1,276,x+6,268,'#412e4b',2)
  }
  for(const y of [270,274,282,310])box(c,0,y,640,y<280?1:3,'#352947')
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(640,0);c.scale(-1,1)}
    gantry(c,i)
    c.restore()
  }
  yard(c,roll)
}
function stripe(c,x,y,w,h,light=gold,dark=ink){
  box(c,x,y,w,h,dark)
  for(let j=0;j<h;j++)for(let i=-h;i<w+h;i+=h*2){
    const l=max(0,i+h-j),r=min(w,i+2*h-j)
    if(l<r)box(c,x+l,y+j,r-l,1,light)
  }
}
function plate(c,x,y,w,h){
  box(c,x,y,w,h,ink)
  box(c,x+1,y+1,w-2,h-2,rust)
  box(c,x+1,y+1,w-3,h-4,gold)
  box(c,x+1,y+1,w-3,1,white)
  for(const a of [x+3,x+w-6])for(const b of [y+3,y+h-6]){
    box(c,a,b,2,2,rust);box(c,a,b,1,1,white)
  }
}
function gantry(c,i){
  const pal=palettes[i]
  // The paired cranes lean inward from wide lattice towers.
  for(let j=0;j<8;j++){
    const y=85+j*30
    for(const d of [0,1]){
      const u=d?61:29,v=d?29:61
      bar(c,u,y,v,y+29,ink,5)
      bar(c,u+1,y+1,v+1,y+30,d?'#a7492b':'#e17b20',3)
      bar(c,u+1,y+1,v+1,y+30,d?'#e47d1d':'#ffd048')
    }
    box(c,28,y,40,5,ink);box(c,28,y+1,40,2,gold)
    box(c,42,y-2,10,7,'#331f39')
    box(c,43,y-1,8,4,'#e57515')
  }
  for(const x of [24,61]){
    box(c,x,78,9,243,ink)
    box(c,x+1,80,6,240,'#c4561f')
    box(c,x+2,80,3,240,gold)
    box(c,x+1,80,1,240,white)
    for(let y=141;y<320;y+=60)plate(c,x-1,y,11,13)
  }
  for(let x=10;x<=19;x+=9)box(c,x,89,2,222,ink)
  for(let y=90;y<313;y+=7)box(c,10,y,11,1,ink)
  for(const x of [27,65]){
    bar(c,49,13,x,56,ink,6)
    bar(c,51,14,x+2,56,gold,3)
  }
  for(const x of [154,253,301]){
    bar(c,50,16,x,54,ink,2)
    bar(c,50,16,x,54,'#654358')
  }
  for(let x=2;x<300;x+=18){
    bar(c,x,69,x+9,56,ink,4)
    bar(c,x+9,56,x+18,69,ink,4)
    bar(c,x+1,69,x+10,56,'#ffdf57',2)
    bar(c,x+10,56,x+19,69,'#ec751c',2)
  }
  for(const y of [53,69]){
    box(c,0,y,312,6,ink)
    box(c,0,y+1,311,3,'#ff9420')
    box(c,0,y+1,311,1,'#fff492')
    for(let x=5;x<311;x+=18)box(c,x,y+2,2,2,rust)
  }
  plate(c,44,11,13,11)
  plate(c,301,52,12,24)
  stripe(c,303,56,7,15,pal[0])
  plate(c,0,73,29,35)
  for(let j=0;j<4;j++)box(c,3,79+j*5,22,3,'#61283b')
  plate(c,25,66,50,28)
  for(let x=31;x<61;x+=6)box(c,x,73,3,13,'#8b3628')
  box(c,6,109,96,7,ink);stripe(c,6,110,96,4)
  plate(c,17,295,62,26)
  stripe(c,21,301,54,8)
  // Cab window and operator in a hard hat.
  box(c,60,74,43,37,ink)
  box(c,64,77,36,28,pal[1])
  box(c,66,79,32,24,'#293353')
  for(let j=0;j<4;j++)bar(c,68+j,96,77+j,79,'#4d6380')
  box(c,71,91,5,11,'#161d35')
  box(c,77,95,12,9,pal[0])
  box(c,78,96,3,8,white)
  box(c,76,86,14,10,ink)
  box(c,80,87,9,8,i?'#c66940':'#ffa55f')
  box(c,84,87,7,5,i?'#f5a565':'#ffdb91')
  box(c,87,88,2,3,ink)
  box(c,77,82,13,5,ink)
  box(c,79,80,8,3,ink)
  box(c,78,83,11,4,gold)
  box(c,80,81,7,4,gold)
  box(c,81,81,2,4,white)
  box(c,76,86,17,2,'#ffdb4a')
  box(c,85,98,8,3,'#ffb86a')
  bar(c,92,96,90,103,ink,2)
  box(c,91,94,4,3,'#fd5344')
  box(c,59,72,46,4,ink);box(c,60,72,43,2,pal[0])
  box(c,60,104,43,5,pal[1]);box(c,61,104,40,2,pal[0])
  box(c,58,111,50,7,ink);stripe(c,60,112,46,4)
  box(c,68,118,26,3,rust)
}
function yard(c,roll){
  box(c,0,320,640,40,ink)
  box(c,0,320,640,5,'#a6675b')
  box(c,0,320,640,2,'#ffc06d')
  for(let x=0;x<640;x+=40){
    box(c,x,320,2,9,ink)
    box(c,x+3,326,37,18,'#443147')
    box(c,x+3,327,37,3,'#815257')
    for(let j=0;j<3;j++)box(c,x+8+9*j,333,7,3,'#302640')
  }
  for(let i=0;i<370;i++){
    const x=roll()*640,y=335+roll()*22
    box(c,x,y,round(3+roll()*7),round(2+roll()*4),i%3?'#261e39':'#15182d')
    box(c,x,y,3+roll()*3,1,i%3?'#54334b':'#8f4850')
  }
  for(const x of [75,112,495,532]){
    box(c,x,302,4,22,ink);box(c,x+21,302,4,22,ink)
    box(c,x-4,299,33,15,ink)
    stripe(c,x-3,300,31,5,'#ffe89e','#ed6b26')
    stripe(c,x-3,307,31,5,'#ffe89e','#ed6b26')
  }
  for(const x of [10,151,175,465,489,630]){
    box(c,x-8,319,17,5,ink)
    for(let j=0;j<16;j++){
      const w=floor(j*.33)+1
      box(c,x-w-1,304+j,2*w+3,1,ink)
      box(c,x-w,304+j,2*w+1,1,j>5&&j<10?white:'#ff651e')
      box(c,x-w,304+j,1,1,'#ffbd60')
    }
    box(c,x-8,320,15,2,'#ff902b')
  }
}
function block(c,n){
  box(c,0,0,W,H,ink)
  if(n===5){
    box(c,1,1,30,27,'#286ab1')
    box(c,2,2,28,25,'#83fcff')
    box(c,3,3,26,23,grad(c,3,23,['#3adeff','#118ec8','#1666b5']))
    for(let j=0;j<22;j++){
      const w=min(25-j,5)
      box(c,25-j-w,4+j,w,1,'#9ff9ffb8')
      box(c,28-j,4+j,1,1,'#adffffd9')
    }
    for(let j=0;j<2;j++){
      const f=j?'#1476ab':'#edffff'
      for(let l=0;l<15-j*4;l++){
        const w=min(7-j*2,4+l,14-j*4-l)
        box(c,16-w,8+2*j+l,w*2+1,1,f)
      }
    }
    bar(c,13,14,15,16,white,2);bar(c,15,16,18,12,white,2)
  }else if(n===4){
    box(c,1,1,30,27,'#741d32')
    box(c,1,1,29,25,'#fa4727')
    stripe(c,1,1,30,5)
    stripe(c,1,23,30,5)
    disk(c,16,14,13,ink)
    disk(c,16,14,12,'#ffbd20')
    disk(c,16,14,10,'#ff382b')
    disk(c,16,14,8,'#fff8cd')
    disk(c,16,14,5,'#ff2928')
    disk(c,16,14,2,white)
    for(const x of [2,28])for(const y of [8,18])box(c,x,y,2,2,white)
  }else{
    const roll=rng(56+n)
    box(c,1,1,30,27,'#5c2c3c')
    for(let i=0;i<4;i++){
      const y=i*7+1,offset=i%2===0?0:-7
      for(let j=offset;j<30;j+=15){
        const x=max(1,1+j),w=min(31,j+15)-x
        box(c,x,y,w,6,['#b84429','#c55432','#d85e31','#ad392c'][floor(roll()*4)])
        box(c,x,y,w,1,'#ff9951')
        box(c,x,y+5,w,1,'#873334')
        box(c,x,y+1,1,3,'#ec703e')
        box(c,x+1+roll()*(w-4),y+2+roll()*2,2,1,'#7831408c')
      }
    }
    if(n===2||n===3){
      box(c,6,4,20,19,'#54263b');box(c,7,5,18,16,'#23203c')
      box(c,8,6,16,14,'#563254')
      for(const x of [8,17])for(const y of [6,14]){
        box(c,x,y,7,6,n===2?'#823c43':'#2d2444')
        if(roll()<.44)box(c,x,y+1,7,5,n===2?'#ffc057':'#9b5452')
        box(c,x,y,7,1,'#231d38')
      }
      box(c,4,21,24,3,'#462438');box(c,4,21,24,1,'#ef9458')
      if(n===3)bar(c,5,18,24,8,'#91462f',3)
    }else if(n===1){
      bar(c,19,0,14,9,'#482239',2)
      bar(c,14,9,18,13,'#482239',2)
      bar(c,18,13,11,21,'#482239',2)
      bar(c,17,15,25,18,'#70283a')
    }
  }
}
function sphere(c,i){
  const p=palettes[i]
  disk(c,20,20,19,ink)
  disk(c,20,20,17,'#323559')
  disk(c,18,17,15,'#4e547d')
  disk(c,16,15,12,'#697197')
  disk(c,17,17,11,'#474c72')
  for(let x=-16;x<=16;x++){
    const h=round(4-5*x*x/265)
    box(c,20+x,16+h,1,10,ink)
    box(c,20+x,18+h,1,5,p[1])
    box(c,20+x,18+h,1,3,p[0])
    box(c,20+x,18+h,1,1,p[3])
  }
  for(const x of [9,20,31]){
    const y=x===20?24:22
    disk(c,x,y,2,ink);box(c,x-1,y-1,2,2,'#cfdaf2')
  }
  bar(c,7,14,12,8,'#b1cae8',2)
  box(c,12,8,6,2,'#efffff');box(c,9,11,4,3,'#ecf8ff')
  bar(c,26,33,31,29,p[1],2)
  box(c,14,35,10,1,'#616692')
}
function sheet(w,h,paint){
  const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
  a.width=w;a.height=h
  paint(a.getContext('2d'))
  return a
}
let assets
function build(){
  return {city:sheet(640,360,city),world:sheet(640,360,()=>{}),
    blocks:Array.from({length:6},(_,i)=>sheet(W,H,c=>block(c,i))),
    balls:[0,1].map(i=>sheet(41,41,c=>sphere(c,i)))}
}
function scenery(c,t){
  for(let i=0;i<2;i++){
    const x=i?589:50,p=palettes[i]
    box(c,x-3,7,7,4,ink)
    box(c,x-2,5,5,5,t%1.25<.8?'#ff533c':'#ffedad')
    box(c,x-1,5,2,3,'#ffba83')
    const u=i?563:76
    box(c,u,117,2,20,ink)
    for(let j=0;j<22;j++){
      const y=123+round(sin(7*t-j*.34)*1.6)
      box(c,u+j*dir(i),y,1,10,ink)
      box(c,u+j*dir(i),y+1,1,7,j%11<3?p[3]:p[0])
    }
  }
  for(let j=0;j<7;j++){
    const x=round((t*10+176+j*19)%658)-9,y=105+round(sin(j*3+t*.4)*12)
    const wing=round(2*sin(7*t+j))
    bar(c,x-3,y+wing,x,y+1,'#824760');bar(c,x,y+1,x+3,y+wing,'#824760')
  }
  for(let j=0;j<46;j++){
    const x=round((t*(4+j%7)+j*137)%640)
    box(c,x,100+(j*67+3*sin(t+j))%200,j%3?1:2,1,'#ffe2a398')
  }
}
function crane(c,p,i,t){
  const q=palettes[i],u=round(p.x),x=round(u+p.l*sin(p.a)),y=round(hook+p.l*cos(p.a))
  const vx=p.w*p.l,sign=dir(i)
  if(abs(vx)>132||p.power){
    for(let j=8;j>0;j--){
      const a=p.a-p.w*j*.013
      const sx=u+p.l*sin(a),sy=hook+p.l*cos(a)
      c.globalAlpha=(9-j)*.046
      disk(c,sx,sy,16-j,q[0])
      c.globalAlpha=.8
      if(j%2===0)box(c,sx-sign*4,sy-15+j%5,4,1,q[3])
    }
    c.globalAlpha=1
  }
  bar(c,u-2,hook,x-2,y,ink,5)
  for(let h=0;h<p.l-11;h+=5){
    const sx=round(u+sin(p.a)*h),sy=round(hook+cos(p.a)*h)
    box(c,sx-3,sy-2,7,5,ink)
    box(c,sx-2,sy-1,5,3,'#707791')
    box(c,sx-1,sy,3,2,ink)
    box(c,sx-2,sy-1,2,2,'#d8d5c9')
  }
  for(const j of [-8,8]){
    disk(c,u+j,70,5,ink);disk(c,u+j,70,3,'#7582a3');disk(c,u+j,70,1,ink)
  }
  box(c,u-15,71,31,11,ink)
  box(c,u-14,73,29,7,q[1]);box(c,u-14,73,29,2,q[0])
  stripe(c,u-9,76,19,4,q[0])
  disk(c,u,82,7,ink);disk(c,u,82,5,q[0]);disk(c,u,82,3,q[2])
  box(c,u-14,64,29,4,ink)
  box(c,u-13,65,round(27*(1-p.cool/1.14)),2,p.cool?q[1]:q[3])
  const a=round(u+(p.l-19)*sin(p.a)),b=round(hook+(p.l-19)*cos(p.a))
  disk(c,a,b,6,ink);disk(c,a,b,4,q[1]);disk(c,a,b,2,ink)
  if(p.power)disk(c,x,y,20,q[0])
  c.drawImage(assets.balls[i],x-20,y-20)
  if(!p.cool){
    const v=round(sin(t*6))
    for(let j=-4;j<=4;j++)box(c,x+(25-abs(j)+v)*sign,y+j,3,1,q[0])
  }
}
function spray(c,evt,t){
  const [start,x,y,kind,i]=evt,dt=t-start
  if(dt>.76)return
  const roll=rng(41+x+round(y))
  const colors=kind===2?['#a8fffe','#cffaff','#31d7ff','#4296ec']:['#fe9242','#da5734','#a23f31','#74314a']
  const fade=max(0,1-dt*1.35)
  c.globalAlpha=fade
  for(let n=0;n<9;n++){
    const a=n*2.399,r=dt*(65+roll()*35)
    const px=x+r*cos(a),py=y+r*sin(a)-23*dt
    disk(c,px,py,round((6+roll()*10)*fade),kind===2?'#bcfdf98f':'#ffdfab8c')
  }
  for(let n=0;n<27;n++){
    const a=roll()*6.283,v=50+roll()*160,dx=cos(a)*v*dt,dy=(sin(a)*v-43)*dt+246*dt*dt
    const u=x+dx,q=y+dy,w=round(1+roll()*5*fade)
    if(q>326)continue
    if(n%3===0){
      bar(c,u,q,u-dx*.18,q-dy*.18,n%2?white:palettes[i][0])
      box(c,u,q,2,2,'#ffffdc')
    }else{
      box(c,u,q,w+1,w+1,ink)
      box(c,u,q,w,w,colors[n%4]);box(c,u,q,w,1,kind===2?white:'#ffae6b')
    }
  }
  if(dt<.16){
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,r=round((34+18*(j%2))*(1-dt/.16))
      bar(c,x,y,x+cos(a)*r,y+sin(a)*r,j%2?white:'#ffb52c',2)
    }
    disk(c,x,y,round(18*(1-dt/.16)),'#fffff0')
  }
  c.globalAlpha=1
}
function hud(c,s){
  const panel=(x,w)=>{rect(c,x,15,w,56,ink,7);rect(c,x+5,20,w-10,3,'#4b465e')}
  panel(150,274)
  label(c,'SITE '+s.site+' / 3',214,45,22,white)
  rect(c,274,29,3,29,'#4e4262')
  label(c,ceil(s.clock)+'s',347,44,29,s.clock<=15?'#ff819b':gold)
  panel(817,288)
  c.drawImage(assets.blocks[4],829,26,39,36)
  label(c,s.left+' left',908,45,21,white)
  rect(c,954,29,3,29,'#4e4262')
  c.drawImage(assets.blocks[5],971,26,39,36)
  label(c,'−5s',1053,45,22,'#88faff')
  for(const [start,x,y,kind,i,value] of s.fx){
    if(!kind)continue
    const dt=s.t-start,w=value===310?146:92
    const v=y*2-65-dt*78
    c.globalAlpha=clamp((1-dt)*4,0,1)
    rect(c,x*2-w/2,v-19,w,37,ink,7)
    label(c,value<0?'−5 SEC':value===310?'DUO +310':'+200',x*2,v,21,value<0?'#ff8895':palettes[i][0])
    c.globalAlpha=1
  }
  if(s.rest){
    rect(c,460,307,360,80,ink,10)
    const clean=s.glass===s.startGlass
    label(c,'SITE '+s.site+' CLEARED!',640,clean?334:348,32,gold)
    if(clean)label(c,'GLASS INTACT   +100   +4s',640,368,18,'#88faff')
  }
}
export function draw(c,s,view){
  if(!assets)assets=build()
  const a=assets.world.getContext('2d')
  a.drawImage(assets.city,0,0)
  scenery(a,s.t)
  for(let j=0;j<8;j++)for(const [kind,y,,skin] of s.columns[j]){
    const px=colX(j)-16,py=round(y-H/2)
    a.drawImage(assets.blocks[kind?kind+3:skin],px,py)
    if(kind===1&&s.t%1.15<.55){
      for(const x of [px+1,px+26])for(const q of [py+1,py+24])box(a,x,q,5,4,'#fff695')
    }
    if(kind===2){
      const x=px+6+floor(s.t*2+j)%3*10
      const q=py+6+round(2*sin(s.t*4+j))
      box(a,x-2,q,5,1,'#ffffff');box(a,x,q-2,1,5,'#ffffff')
    }
  }
  for(let i=0;i<2;i++)crane(a,s.balls[i],i,s.t)
  for(const evt of s.fx)spray(a,evt,s.t)
  c.save()
  c.imageSmoothingEnabled=false
  const k=s.shake
  c.drawImage(assets.world,-2*k+2*k*sin(s.t*108),-2*k+2*k*cos(s.t*89),1280+4*k,720+4*k)
  if(!view.cover)hud(c,s)
  c.restore()
}
