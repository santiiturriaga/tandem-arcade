import {TAU, clamp, mix, rng, rand, rect, circle, line, glow, label} from '../lib/kit.js'

export const meta={
  id:'dragons', title:'Cloud Riders', genre:'Adventure', color:'#76d9ff',
  goal:'Carry the sun orb through 14 matching gates before the storm catches you.',
  controls:'Fly with WASD. The orb holder taps Space to pass to the dragon whose color matches the next gate. Tap Shift to dash.',
  tip:'The wingmate can catch a star early to widen its ring. Four stars between misses restore a shield. Aim for center for +20.',
  target:3800
}

const {sin,cos,abs,min,max,round,floor,hypot}=Math
const GOAL=14, LEAD=5, PASS=.32
const colors=['#65faff','#ff8ca2'], accents=['#0199ca','#e63671'], ink='#211e53', gold='#ffe597'
const home=[281,430]
const name=(s,i)=>s.solo&&i?'CPU':'P'+(i+1)
const gateY=(g,t)=>g.y+sin(t*1.88+g.phase)*g.wave
const starY=(g,t)=>g.star+sin(g.phase+t*2.6)*11
// At cruising speed the wingmate meets the star just before the carrier reaches the ring.
const starX=g=>g.x+home[1-g.color]-home[g.color]-112
const aperture=g=>g.radius+(g.opened?36:0)
const current=s=>s.gates.find(g=>!g.done)
const nextSpeed=s=>207+min(14,s.sent)*8

function spawn(s,x){
  const k=s.index++
  // Each pair gives both riders a turn. Flip the order for back-to-back rings.
  if(k%2)s.color=1-s.color
  else s.color=k<6?1:floor(rand(s)*2)
  const lane=s.lanes[s.color]
  if(!lane.deck.length)lane.deck=[188,359,537]
  const choices=lane.deck.filter(h=>abs(h-lane.last)>110)
  const anchor=k===0?537:k===1?359:choices[floor(rand(s)*choices.length)]
  lane.deck.splice(lane.deck.indexOf(anchor),1)
  lane.last=anchor
  const y=k===0?454:k===1?349:anchor+rand(s)*24-12
  const star=k===0?235:y>360?160+rand(s)*103:478+rand(s)*108
  const wave=k<4?0:min(anchor===359?29:47,k*4)
  s.gates.push({x,y,star,wave,phase:rand(s)*TAU,color:s.color,done:0,radius:k<6?72:k<10?65:57,
    got:false,opened:false,flash:0,burst:0,delay:0,points:0,center:false,bonus:0})
}

export function create(seed,solo){
  const s={seed,solo,t:0,score:0,scroll:0,sent:0,lead:LEAD,storm:0,stars:0,combo:0,
    index:0,color:1,lanes:home.map(()=>({last:0,deck:[]})),owner:0,pass:0,recover:0,warning:0,gates:[],
    p:home.map((x,i)=>({x,y:i?459:240,vx:0,vy:0,dash:0,cool:0,joy:0,trail:[]}))}
  spawn(s,1120)
  return s
}

function partner(s,p){
  const g=current(s)
  const dest=g?(g.color?gateY(g,s.t+.12):starY(g,s.t+.12)):386
  const d=dest-p.y-p.vy*.083
  return {x:clamp((home[1]-p.x)*.02,-1,1),y:clamp(d*.018,-1,1),
    ap:g?.color===0&&s.owner===1,bp:abs(d)>230&&g?.x-p.x<312}
}

function fly(s,p,i,u,dt,fx){
  for(const k of ['cool','dash','joy'])p[k]=max(0,p[k]-dt)
  const mag=max(1,hypot(u.x,u.y)),dx=u.x/mag,dy=u.y/mag
  if(u.bp&&!p.cool){
    p.cool=1.08;p.dash=.146
    p.vx=dx||dy?dx*795:678;p.vy=dy*833
    fx('dash',1.25+i*.18,.56)
  }
  if(!p.dash){
    p.vx=mix(p.vx,dx?dx*310:clamp((home[i]-p.x)*1.43,-207,206),12*dt)
    p.vy=mix(p.vy,dy*409,12*dt)
  }
  p.x=clamp(p.x+p.vx*dt,164,610)
  p.y=clamp(p.y+p.vy*dt,133,596)
  if((p.y===133&&p.vy<0)||(p.y===596&&p.vy>0))p.vy=0
  if(floor(s.t*30)!==floor((s.t-dt)*30)){
    p.trail.push([round(p.x+s.scroll),round(p.y)])
    if(p.trail.length>15)p.trail.shift()
  }
}

function lightStar(s,g,fx){
  g.flash=.66;g.bonus=45
  if(++s.stars===4){
    s.stars=0
    if(s.lead<LEAD){s.lead++;s.recover=1.35}
    else g.bonus+=90
    fx('gem',2.1,.56)
  }else fx('pop',1.34+.28*s.stars,.61)
  s.score+=g.bonus
}

function cross(s,g,success,fx){
  g.done=success?1:-1
  g.burst=.82
  if(success){
    s.sent++;s.combo++
    s.p[g.color].joy=.54
    g.center=abs(gateY(g,s.t)-s.p[g.color].y)<=24
    g.points=160+20*min(s.combo,6)+(g.center?20:0)
    s.score+=g.points
    fx('gem',1+min(s.combo,6)*.125,.89)
    if(g.got)lightStar(s,g,fx)
    if(s.sent===GOAL){
      s.score+=s.lead*65
      s.end={win:true,title:'Sunrise over the kingdom!',detail:'All 14 gates lit up with '+s.lead+' storm '+(s.lead===1?'shield':'shields')+' left.'}
      fx('win',1,.74)
    }
  }else{
    s.lead--;s.combo=0;s.stars=0;s.warning=.9
    fx('boom',1.65,.76)
    if(!s.lead)s.end={win:false,title:'Lost in the clouds',detail:'You lit '+s.sent+' of 14 gates before the storm swept in.'}
  }
}

export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  const scroll=nextSpeed(s)*dt
  s.scroll+=scroll
  for(const key of ['pass','recover','warning'])s[key]=max(0,s[key]-dt)
  s.storm=mix(s.storm,LEAD-s.lead,dt*3)
  const commands=[inputs[0],s.solo?partner(s,s.p[1]):inputs[1]]
  for(let i=0;i<2;i++)fly(s,s.p[i],i,commands[i],dt,fx)
  if(!s.pass&&commands[s.owner].ap){
    s.owner=1-s.owner;s.pass=PASS
    fx('jump',s.owner?1.15:1.47,.69)
  }
  for(const g of s.gates){
    g.x-=scroll
    g.flash=max(0,g.flash-dt);g.burst=max(0,g.burst-dt)
    const wing=s.p[1-g.color]
    if(!g.got&&(g.done>0||(!g.done&&s.owner===g.color))&&hypot(wing.x+15-starX(g),wing.y-starY(g,s.t))<57){
      g.got=true;wing.joy=.44
      // Early catches ride with the wingmate until the carrier lights the ring.
      if(g.done>0)lightStar(s,g,fx)
      else{g.opened=true;fx('keys',1.62,.58)}
    }
    if(g.done)continue
    const p=s.p[g.color],d=g.x-p.x
    if(s.owner===g.color&&s.pass<=.055&&d<67&&d> -66&&abs(gateY(g,s.t)-p.y)<aperture(g)){
      cross(s,g,true,fx)
    }else{
      // Give a short grace period to a pass already in flight or a last-second turn.
      if(d< -30)g.delay+=dt
      if(d< -78||g.delay>.24||g.x<100)cross(s,g,false,fx)
    }
    if(s.end)return
  }
  while(s.gates.length&&s.gates[0].x< -134)s.gates.shift()
  const last=s.gates.at(-1)
  const spacing=s.index<6?574:s.index<10?548:518
  if(!last||last.x<885)spawn(s,last?last.x+spacing:1400)
}

// The scenery and sprites are painted on small, reusable pixel grids.
const layers=new Map()
function plate(c,key,w,h,paint){
  if(!layers.has(key)){
    const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas.ownerDocument.createElement('canvas')
    tile.width=w;tile.height=h
    const brush=tile.getContext('2d')
    brush.imageSmoothingEnabled=false
    paint(brush)
    layers.set(key,tile)
  }
  return layers.get(key)
}
function ramp(c,y,h,...stops){
  const g=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
  return g
}
function oval(c,x,y,w,h,col){
  c.fillStyle=col
  for(let i=-floor(h);i<=h;i++){
    const l=round(w*Math.sqrt(max(0,1-(i/h)**2)))
    c.fillRect(round(x)-l,round(y)+i,2*l+1,1)
  }
}
function polygon(c,col,...v){
  // Scan conversion keeps the diagonals crisp at every display scale.
  let low=9999,high=-9999
  for(let i=1;i<v.length;i+=2){low=min(low,v[i]);high=max(high,v[i])}
  c.fillStyle=col
  for(let y=round(low);y<=high;y++){
    const hits=[]
    for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
      if((v[i+1]>y)!==(v[j+1]>y))hits.push(round(v[i]+(v[j]-v[i])*(y-v[i+1])/(v[j+1]-v[i+1])))
    }
    hits.sort((a,b)=>a-b)
    for(let k=0;k<hits.length;k+=2)c.fillRect(hits[k],y,hits[k+1]-hits[k]+1,1)
  }
}
function cloud(c,x,y,w,h,r,faint=false){
  const shade=faint?['#9abde7','#b3d5f1','#d3ecfc','#f4fbff','#fffde5']:
    ['#849cd7','#aec2f5','#d8e1ff','#fff3f1','#fffbd8']
  oval(c,x,y,w,h*.31,shade[1])
  const puffs=[]
  for(let i=-5;i<=5;i++){
    const u=i/5,hh=(1-abs(u)*.72)*h*(.55+r()*.51)
    puffs.push([x+u*w*.83,y-hh*.27,w*(.15+r()*.115),hh])
  }
  for(const j of [4,3,2,1])for(const [xx,yy,ww,hh] of puffs){
    oval(c,xx-(4-j)*ww*.11,yy+(4-j)*hh*.28,ww*(.82+j*.045),hh*(.56+j*.08),shade[j])
  }
  for(let i=0;i<29;i++){
    const u=r()*2-1,a=x+u*w,b=y+(.27+r()*.44)*h,q=(1-abs(u))*h
    oval(c,a,b-q*.4,(.019+.07*r())*w,1+q*.15,shade[i%4===0?3:2])
  }
  for(let i=0;i<13;i++)rect(c,round(x-w+r()*w*1.7),round(y+h*(.1+r()*.46)),round(4+r()*w*.34),1,shade[3])
}

function sky(c){
  const r=rng(4819)
  rect(c,0,0,640,360,ramp(c,0,318,'#3060cd','#40a2ec','#6fe3f9','#b8f6f8','#fff2c4','#ffb39c'))
  const sunX=307,sunY=83
  for(let i=0;i<15;i++){
    const a=i*TAU/15+.14,d=.023+r()*.08
    polygon(c,'#fffabe17',sunX,sunY,sunX+710*cos(a),sunY+710*sin(a),sunX+710*cos(a+d),sunY+710*sin(a+d))
  }
  glow(c,sunX,sunY,151,'#fffbd9ce')
  glow(c,sunX,sunY,71,'#ffef8af8')
  circle(c,sunX,sunY,48,null,'#fffacd77',.7)
  circle(c,sunX,sunY,37,null,'#fffacd77',.9)
  oval(c,sunX,sunY,30,30,'#fffde2')
  for(let i=0;i<115;i++){
    const x=floor(r()*690)-42,y=floor(11+r()*196)
    rect(c,x,y,2+floor(55*r()**3),1,i%5?'#d1ffff57':'#ffffe7b8')
  }
  for(const p of [[66,73,89,35],[177,81,54,18],[360,100,52,14],[564,81,89,38],
    [631,30,51,20],[19,154,84,37],[207,177,78,26],[386,166,91,41],[612,189,83,48]])cloud(c,...p,r,true)
  for(let j=0;j<3;j++){
    const x0=[-9,102,-49][j],base=249+23*j
    for(let k=0;k<7;k++){
      const x=x0+114*k,y=base-47-round(r()*59),w=49+floor(r()*70)
      polygon(c,['#b1d6ee','#94c9eb','#7cadd9'][j],x-w,base,x-w*.26,y+25,x,y,x+w*.41,y+41,x+w,base)
      polygon(c,['#dbf6f5','#b7ecf6','#9ed8f3'][j],x,y,x+w*.41,y+41,x+w,base,x+17,base,x+9,y+37,x+2,y+42)
      polygon(c,'#fffee3bb',x-w*.26,y+25,x,y,x+w*.27,y+28,x+8,y+15,x+6,y+20,x+2,y+11,x-4,y+24,x-7,y+20)
    }
  }
  for(let i=0;i<7;i++)cloud(c,i*111,269-round(20*r()),78,36+19*r(),r,true)
  rect(c,0,182,640,178,ramp(c,182,148,'#fff6cd00','#ffe0ce66','#e1ceffbf'))
}

function castle(c){
  const r=rng(1099),wall='#fff4d7',stone='#e7b9b8',shadow='#a48fba',dark='#62558e'
  // Floating basalt, a grass shelf and hanging gardens.
  polygon(c,'#58548f',36,221,105,211,238,211,296,225,234,259,175,320,120,288)
  for(let k=0;k<48;k++){
    const x=44+k*5,y=217+floor(r()*12),h=round((1-abs(x-164)/154)*(54+r()*51)),w=4+round(r()*13)
    polygon(c,['#72639a','#585995','#4c558d'][k%3],x-w,y,x+w,y,x+w*.4,y+h*.77,x-w*.46,y+h,x-w,y+h*.4)
    polygon(c,['#8975a3','#a289ac','#7d73ac'][k%3],x+w*.35,y,x+w,y,x+w*.4,y+h*.77,x-w*.46,y+h)
    rect(c,x+w-4,y+8,3,round(h*.29),'#bb9bac')
  }
  for(let i=0;i<33;i++){
    const x=37+8*i,y=213+round(9*r())
    oval(c,x,y+6,15,8,'#365c83')
    oval(c,x,y+3,15,8,'#368689')
    oval(c,x,y,16,7,'#72c778')
    oval(c,x+3,y-3,13,4,'#b4e977')
    for(let j=0;j<4;j++){
      const xx=x+floor(13*r()),h=round(r()*r()*39)
      rect(c,xx,y+5,1,h,j%2?'#69b882':'#459984')
      if(h>8)rect(c,xx-1,y+2+h,3,3,'#81ce87')
    }
  }
  for(const [x,w,h] of [[97,10,93],[108,3,65],[216,16,124],[237,4,72]]){
    rect(c,x,221,w,h,ramp(c,221,h,'#fbffde','#68edf8','#76d2fc80','#b9ecff00'))
    for(let k=0;k<w;k+=4)rect(c,x+k,222,2,h,ramp(c,222,h,'#fff','#ceffffaa','#d9ffff00'))
  }
  function window(x,y,w,h){
    rect(c,x-1,y+1,w+2,h,'#dfad99')
    rect(c,x,y,w,h,'#554889')
    rect(c,x+1,y-2,w-2,3,'#554889')
    rect(c,x+1,y+1,w-2,h-2,'#43b8df')
    rect(c,x+1,y+2,1,h-3,'#ade5fd')
    rect(c,x-1,y+h,w+2,1,wall)
  }
  function tower(x,base,w,h,pink=false,flag=false){
    const y=base-h,b=round(w*1.42),top=y-b
    const trim=pink?['#733f88','#aa3c80','#db537e','#ff927e']:['#424287','#4a5cb3','#478bde','#62c9ee']
    rect(c,x-w,y,2*w,h,wall)
    rect(c,x-w,y,w,h,stone)
    rect(c,x-w,y,round(w*.36),h,shadow)
    rect(c,x+w-3,y,3,h,'#fffce7')
    for(let i=0;i<h;i+=6)rect(c,x-w+floor(r()*(2*w-5)),y+i,5,2,'#cf9ca46b')
    for(let k=0;k<h-14;k+=27){
      rect(c,x-w-1,y+k,2*w+2,4,shadow)
      rect(c,x-w-2,y+k,2*w+4,2,wall)
      rect(c,x-w-2,y+k,round(w*.8),2,stone)
      const n=w<9?1:w<15?2:3
      for(let j=0;j<n;j++)window(round(x+(j-(n-1)/2)*w*.61)-2,y+k+9,4,10)
    }
    rect(c,x-w-3,y-2,2*w+6,3,dark)
    rect(c,x-w-4,y-4,2*w+8,3,'#ffa358')
    rect(c,x-w-2,y-4,w*2+6,1,'#ffe985')
    for(let j=0;j<b+6;j++){
      const q=j/(b+6),m=round(q*(w+4)*(.67+.33*q)),yy=top+j-9
      rect(c,x-m,yy,2*m+1,1,trim[0])
      rect(c,x-round(m*.55),yy,round(m*1.55)+1,1,trim[1])
      rect(c,x,yy,m+1,1,trim[2])
      rect(c,x+round(m*.62),yy,round(m*.28)+1,1,trim[3])
      if(j%6===5)rect(c,x-m+1,yy,2*m-1,1,'#fef4c74d')
    }
    rect(c,x,top-17,1,10,'#be733c')
    oval(c,x,top-8,2,2,'#ffce55')
    rect(c,x,top-10,2,2,'#fff6a6')
    if(flag){
      rect(c,x,top-30,1,18,'#a15655')
      polygon(c,'#b53368',x,top-29,x-9,top-29,x-22,top-25,x-15,top-22,x-22,top-17,x-8,top-21,x,top-21)
      polygon(c,'#ff5a73',x,top-29,x-9,top-29,x-22,top-25,x-11,top-23,x,top-24)
      rect(c,x-5,top-28,3,5,'#ffe983')
      oval(c,x,top-31,1,2,'#ffdb68')
    }
  }
  function wallRun(x,y,w,h){
    rect(c,x,y,w,h,stone)
    rect(c,x,y+4,w,h-4,wall)
    rect(c,x,y+5,w,4,'#f6d6af')
    for(let k=0;k<w-6;k+=9){
      rect(c,x+k,y-4,6,5,wall)
      rect(c,x+k,y-4,2,5,stone)
      if(k%2===0)window(x+k+1,y+13,4,10)
    }
  }
  tower(107,209,8,108,true)
  tower(222,206,11,110,false,true)
  tower(133,182,13,91,false,true)
  tower(194,179,12,100,true)
  tower(161,190,19,129,false,true)
  wallRun(83,153,168,59)
  tower(80,215,14,84,false,true)
  tower(248,216,13,88,true,true)
  tower(112,203,18,68,true)
  tower(204,211,16,80,false)
  wallRun(94,178,139,38)
  tower(163,218,22,82,true)
  oval(c,163,156,13,13,dark)
  oval(c,163,156,11,11,'#ffd766')
  oval(c,163,156,9,9,'#4b85c6')
  polygon(c,'#9dfbff',163,147,169,156,163,165,157,156)
  polygon(c,'#fff9cd',163,149,166,156,163,161,160,156)
  oval(c,163,192,13,15,dark)
  rect(c,150,192,27,27,dark)
  oval(c,163,192,10,12,'#413766')
  rect(c,153,192,21,27,'#413766')
  for(let k=0;k<7;k++)rect(c,153-k,212+k*2,21+k*2,2,k%2?stone:wall)
  for(const x of [58,130,192,266])tower(x,217,8,41,x<180)
  for(let i=0;i<55;i++){
    const x=29+floor(r()*269),y=206+round(r()*10),sz=4+floor(r()*10)
    if(abs(x-163)<26||abs(x-219)<9||abs(x-101)<8)continue
    rect(c,x-1,y-6,3,11,'#955760')
    oval(c,x-1,y-sz,sz,sz,'#227c81')
    oval(c,x+1,y-sz-3,sz-1,sz-1,'#41ac79')
    oval(c,x+3,y-sz-5,sz*.67,sz*.63,'#9ddd67')
    oval(c,x+5,y-sz-6,sz*.37,sz*.42,'#e8f78c')
  }
}

function landscape(c,s,t){
  c.drawImage(plate(c,'sky',640,360,sky),0,0,1280,720)
  // The last climb catches the first sunlight above the cloud bank.
  if(s.scroll>4080){
    c.save()
    c.globalAlpha=clamp((s.scroll-4080)/2900,0,1)
    c.globalCompositeOperation='soft-light'
    rect(c,0,0,1280,720,ramp(c,0,590,'#a621cf','#ff7737','#fff99688'))
    c.globalCompositeOperation='screen'
    glow(c,614,166,415,'#ffb134dd')
    c.restore()
  }
  const keep=plate(c,'castle',336,352,castle)
  const castles=(phase,period,scale,alt,speed)=>{
    const x0=round(phase-s.scroll*speed%period)
    for(let n=-1;n<=2;n++){
      const x=x0+n*period,y=round(alt+8*sin(.86*t+x*.002))
      if(x+336*scale<=0||x>1280)continue
      c.globalAlpha=scale<1?.45:1
      c.drawImage(keep,x,y,round(336*scale),round(352*scale))
      if(scale>1){
        for(let i=0;i<21;i++){
          const a=i%2?98+i%7:217+i%14,v=(i*19+t*(46+i%4*7))%83
          c.globalAlpha=1-v/83
          rect(c,round(x+a*scale),round(y+(224+v)*scale),2,7+i%6,'#f6ffff')
        }
      }
      c.globalAlpha=1
    }
  }
  castles(215,994,.81,185,.046)
  castles(697,1540,1.97,63,.157)
  const bank=plate(c,'mist',728,144,b=>{
    const r=rng(472)
    rect(b,0,89,728,55,ramp(b,89,55,'#adc3f3','#8c9ada'))
    for(let j=0;j<2;j++)for(let i=-1;i<=8;i++)cloud(b,100*i+37*j,86+42*j-floor(r()*20),86,43+r()*26,r,!!j)
  })
  for(const n of [0,1])c.drawImage(bank,n*1456-round(s.scroll*.37%1456),493,1456,288)
  for(let k=0;k<9;k++){
    const x=(k*61+1840-(s.scroll*.24+19*t)%1840)%1840-118,y=111+21*sin(k*6.55)+23*sin(t*.6+k*.14)
    const flap=sin(t*6+k)*7
    c.beginPath();c.moveTo(x-9,y-flap);c.quadraticCurveTo(x-4,y-4,x,y)
    c.quadraticCurveTo(x+4,y-4,x+9,y-flap);c.strokeStyle='#315499';c.lineWidth=2;c.stroke()
  }
  const storm=plate(c,'storm',153,376,b=>{
    const r=rng(890)
    for(let j=0;j<3;j++){
      rect(b,0,0,92-j*9,376,['#ac8de0','#5e5ca3','#44366f'][j])
      for(let i=-1;i<16;i++){
        const x=81+floor(20*r())-j*13,y=i*28,w=28+floor(r()*14)
        oval(b,x+4,y,w,w,['#ddbbf6','#8264bd','#4b458c'][j])
        oval(b,x,y,w,w,['#9779d2','#6559a8','#383476'][j])
        oval(b,x-10,y+12,w*.91,w*.85,['#6457b0','#45418c','#282561'][j])
      }
    }
  })
  const edge=round(-217+s.storm*35+7*sin(t*2.1))
  c.drawImage(storm,edge,-16+round(9*sin(t*1.6)),306,752)
  if(s.warning>.1||t%3.9<.22){
    const y=90+floor(t/3.9)*137%390
    glow(c,edge+246,y,96,'#edccffdc')
    polygon(c,'#f6eaff',edge+249,y-65,edge+206,y+12,edge+234,y+1,edge+203,y+82,edge+259,y-20,edge+221,y-9)
  }
  for(let k=0;k<38;k++){
    const x=(k*513+1560-s.scroll*(1.1+k%3*.28)%1560)%1560-138
    rect(c,x,92+(k*157)%565,10+32*abs(sin(k*67)),1+k%2,'#ffffff79')
  }
}

// One palette per dragon. Pose keys drive the membrane, tail curl, paws and eyes.
function hatchling(c,i,beat,blink){
  c.translate(34,28)
  const [edge,deep,mid,skin,shine,web,light]=i?
    ['#431d51','#ae285e','#e43c70','#ff6585','#ffada5','#ff945e','#ffe89b']:
    ['#162362','#2152ad','#057fbf','#00d8e8','#7ffbf3','#359af4','#abfff9']
  const cream='#fff7cf',honey='#ffba50'
  const fill=(color,...points)=>polygon(c,color,...points)
  const blob=(x,y,w,h,color)=>oval(c,x,y,w,h,color)
  const dot=(x,y,w,h,color)=>rect(c,x,y,w,h,color)
  const flap=beat/5,fall=round(4*flap)
  // Far wing and horn.
  fill(edge,-4,-2,-4,-13,-15,-21+fall,-8,-21+fall,0,-18+fall,6,-4)
  fill(deep,-3,-4,-3,-13,-11,-20+fall,-4,-19+fall,0,-15+fall,4,-5)
  fill(edge,10,-10,9,-19,14,-16,16,-11)
  fill(honey,11,-12,10,-17,13,-15,14,-11)
  // Tail curls up behind the wings and ends in a heart-shaped spade.
  const curl=round(4*flap)
  for(let n=0;n<=1;n++){
    for(let k=0;k<=23;k++){
      const q=k/23,x=-5-k,y=round(3+6*sin(q*3.74)+q*curl)
      blob(x,y,round(5-3*q)-n,round(5-3*q)-n,n?(k%5===3?mid:skin):edge)
    }
  }
  fill(edge,-28,2+curl,-33,-3+curl,-32,-9+curl,-27,-7+curl,-24,-3+curl)
  fill(web,-28,1+curl,-32,-3+curl,-31,-8+curl,-28,-6+curl,-25,-3+curl)
  dot(-30,-6+curl,2,3,light)
  // Body, paws and belly.
  for(const x of [-9,6]){
    const y=9+(x<0?round(flap):0)
    blob(x,y,4,3,edge);blob(x,y,3,2,mid);dot(x,y+1,2,1,cream)
  }
  blob(-1,2,13,9,edge);blob(-1,2,12,8,deep);blob(-1,0,12,7,mid);blob(1,0,11,6,skin)
  blob(5,4,7,5,'#ffc371');blob(6,3,6,5,cream)
  dot(4,7,4,1,honey)
  for(let k=0;k<4;k++)dot(-13+k*3,3+k%2,2,1,shine)
  blob(-6,7,4,3,edge);blob(-6,7,3,2,skin);dot(-5,7,2,2,cream)
  // The near wing hinges along two spars. It folds under the body on the downstroke.
  const tip=-17-round(7*flap),joint=-12-round(5*flap),end=-4-round(6*flap)
  fill(edge,-1,1,-6,joint,-16,tip+2,-25,tip,-21,tip+6,-24,end+2,-17,end,-18,end+6,-12,end+4,-10,4)
  fill(mid,-2,0,-7,joint+1,-16,tip+3,-23,tip+1,-20,tip+6,-22,end,-16,end-1,-16,end+4,-11,end+3,-9,3)
  fill(web,-6,-1,-8,joint+3,-20,tip+4,-19,tip+7,-21,end,-15,end-2,-16,end+3,-11,end+2,-10,2)
  fill(light,-8,joint+4,-16,tip+5,-19,tip+5,-18,tip+6,-14,end-3)
  fill(shine,-3,-2,-7,joint+1,-16,tip+3,-22,tip+2,-14,tip+5,-8,joint+3)
  fill(deep,-7,joint+2,-15,end-2,-16,end+4,-14,end)
  blob(-7,joint+1,2,2,edge);blob(-7,joint+1,1,1,cream)
  // Rounded muzzle, ear fin, spiral horns and expressive eyes.
  blob(10,-5,11,10,edge);blob(10,-5,10,9,mid);blob(12,-6,8,8,skin)
  blob(9,-8,8,5,skin)
  fill(edge,3,-9,-5,-11,-2,-5,-4,-4,3,-1,6,-5)
  fill(shine,3,-8,-3,-10,0,-5,-2,-5,3,-3,5,-5)
  fill(edge,4,-10,0,-15,-1,-21,4,-18,7,-17,9,-12)
  fill(honey,5,-11,1,-16,0,-19,3,-17,6,-16,8,-12)
  fill(cream,1,-19,3,-17,6,-16,6,-14,3,-15)
  dot(10,-13,5,1,shine);dot(14,-12,3,1,shine)
  blob(18,-2,7,5,edge);blob(18,-2,6,4,cream);blob(18,-4,6,3,skin)
  dot(20,-5,3,1,shine);dot(22,-3,1,1,edge)
  dot(15,-1,2,1,edge);dot(17,0,6,1,edge)
  dot(7,-2,4,2,i?'#ff9984':'#fe9bb0')
  if(blink){
    dot(9,-6,2,2,edge);dot(11,-8,4,2,edge);dot(15,-6,2,2,edge)
  }else{
    blob(13,-7,4,4,cream);blob(14,-7,3,4,edge)
    dot(13,-5,3,2,deep);dot(13,-4,2,1,light);dot(12,-10,3,3,'white');dot(15,-7,1,1,'white')
  }
}

function twinkle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath()
  c.moveTo(x,y-r);c.lineTo(x+r*.22,y-r*.2);c.lineTo(x+r*.82,y)
  c.lineTo(x+r*.22,y+r*.2);c.lineTo(x,y+r);c.lineTo(x-r*.22,y+r*.2)
  c.lineTo(x-r*.82,y);c.lineTo(x-r*.22,y-r*.2);c.fill()
}
function dragon(c,s,i,t){
  const p=s.p[i],beat=round(5*sin(t*8.5+i*2.43)),blink=p.joy>.17||(t+i*1.62+1)%4<.13
  const art=plate(c,'dragon'+i+':'+beat+blink,62,46,b=>hatchling(b,i,beat,blink))
  const y=p.y+beat*.84
  c.save()
  c.translate(round(p.x),round(y));c.rotate(clamp(p.vy*.00075,-.32,.32))
  c.drawImage(art,-102,-84,186,138);c.restore()
  const xx=p.x+24,yy=y+61
  rect(c,xx-23,yy-13,46,26,ink,8)
  label(c,name(s,i),xx,yy,15,colors[i])
  if(p.cool)rect(c,xx-18,yy+10,36*(1-p.cool/1.08),2,colors[i])
  if(s.gates.some(g=>!g.done&&g.got&&g.color!==i))star(c,xx+36,yy,12)
}
function trail(c,p,i,s,t){
  const list=p.trail
  if(!list.length)return
  c.lineCap='round'
  for(let n=0;n<3;n++){
    c.beginPath()
    for(let k=0;k<list.length;k++){
      const [x,y]=list[k]
      c.lineTo(x-s.scroll-48,y+19+sin(k*.49+t*9)*6+(n-1)*8)
    }
    c.strokeStyle=[accents[i]+'98',colors[i]+'d0','#fffedcbf'][n];c.lineWidth=(p.dash?18:8)-n*2;c.stroke()
  }
  for(let k=0;k<list.length;k+=2){
    const [x,y]=list[k]
    twinkle(c,x-s.scroll-45,y+16+sin(55*k+t*4)*22,3+k*.25,k%3?colors[i]:'#fffad0')
  }
}

function jewel(c,x,y,r,col){
  polygon(c,ink,x,y-r*1.36,x+r,y,x,y+r*1.36,x-r,y)
  polygon(c,col,x,y-r*1.08,x+r*.76,y,x,y+r*1.08,x-r*.76,y)
  polygon(c,'#fffbd9',x,y-r*.92,x,y,x-r*.59,y)
  polygon(c,'#fff8',x,y,x+r*.59,y,x,y+r*.84)
}
function star(c,x,y,r){
  c.beginPath()
  for(let k=0;k<10;k++){
    const a=(k/10-.25)*TAU,w=k%2?r*.55:r
    c.lineTo(x+cos(a)*w,y+sin(a)*w)
  }
  c.closePath();c.strokeStyle='#a95636';c.lineWidth=r*.31;c.stroke()
  c.strokeStyle='#fff8ba';c.lineWidth=r*.14;c.stroke()
  c.fillStyle='#ffce31';c.fill()
  twinkle(c,x-1,y-1,r*.52,'#ffffe3')
}
function portal(c,s,g,t){
  const x=g.x,y=gateY(g,t),i=g.color,col=colors[i],u=starX(g),v=starY(g,t)
  if(!g.done&&g===current(s)){
    // A dotted arc ties each star to its own moving gate.
    const wing=s.p[1-i],sx=g.opened?wing.x+41:u,sy=g.opened?wing.y-22:v
    for(let k=0;k<15;k++){
      const q=(k+(t*(g.opened?9:3))%1)/15
      const a=mix(sx,x,q)+sin(q*Math.PI)*68,b=mix(sy,y,q)
      if(g.opened)twinkle(c,a,b,5+sin(t*7+k)*2,'#fff39a')
      else circle(c,a,b,2.9,'#ffeb81','#8e544780',1.4)
    }
  }
  // A missed gate closes its bonus immediately, even if the star is still on screen.
  if(!g.got&&g.done>=0){
    glow(c,u,v,73,'#fff093eb')
    star(c,u,v,24+sin(t*5)*2)
    for(let k=0;k<5;k++){
      const a=t*1.7+k*TAU/5
      twinkle(c,u+32*cos(a),v+33*sin(a),4+sin(k+t*6)*3,'#fffce2')
    }
  }else if(g.flash){
    const f=1-g.flash/.66
    c.globalAlpha=min(1,g.flash*4)
    for(let k=0;k<9;k++){
      const a=k*TAU/9,r=32+f*64
      twinkle(c,u+r*cos(a),v+r*sin(a),10*(1-f),k%2?gold:'#ffffff')
    }
    c.globalAlpha=1
  }
  if(g.done){
    if(!g.burst)return
    const f=1-g.burst/.82
    c.globalAlpha=1-f*f
    for(let k=0;k<26;k++){
      const a=k*2.4,r=48+f*(73+33*sin(k*21))
      twinkle(c,x+cos(a)*r,y+sin(a)*r*1.31,(1-f)*11,g.done<0?'#b17ae5':k%3?col:gold)
    }
    c.globalAlpha=1
    return
  }
  const w=45+3*sin(t*3),h=aperture(g)+14+2*sin(t*4)
  const rider=s.p[i],active=g===current(s)
  const aligned=active&&s.owner===i&&abs(rider.y-y)<=24
  // A short, moving lead-in gives a precise height reference, even against the castle.
  if(active&&x>rider.x+154){
    for(let j=0;j<5;j++){
      const dx=69+j*22+(t*52)%22
      if(x-dx<rider.x+113)break
      const a=x-dx
      rect(c,a-5,y-3,14,6,ink+'8f',3)
      rect(c,a-4,y-2,12,4,aligned?gold:col,2)
    }
  }
  glow(c,x,y,131,accents[i]+'9a')
  if(g.opened){
    glow(c,x,y,163,'#ffe98be0')
    for(let j=0;j<14;j++){
      const a=t*1.3+j*TAU/14
      twinkle(c,x+(w+16)*cos(a),y+(h+22)*sin(a),5+3*cos(t*9+j),'#fffef0')
    }
  }
  for(const [width,tint] of [[20,ink],[16,'#ffad4e'],[12,'#fff6af'],[10,accents[i]],[6,col],[2,'#fff']]){
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
    if(width===20){c.fillStyle=accents[i]+'53';c.fill()}
    c.lineWidth=width;c.strokeStyle=tint;c.stroke()
  }
  for(let k=0;k<8;k++){
    const a=k*TAU/8
    jewel(c,x+w*cos(a),y+h*sin(a),k%2?7:11,k%2?gold:col)
    twinkle(c,x+w*cos(a+t*.74),y+h*sin(a+t*.74),7+sin(t*6+k)*3,'#fff')
  }
  const tag=g.y<215?y+h+30:y-h-30
  rect(c,x-27,tag-14,54,27,ink,10)
  label(c,name(s,i),x,tag,18,col)
  for(const [lineWidth,tint] of [[15,ink],[8,aligned?gold:col]]){
    c.lineWidth=lineWidth;c.strokeStyle=tint
    c.beginPath();c.moveTo(x-9,y-18);c.lineTo(x+10,y);c.lineTo(x-9,y+18);c.stroke()
  }
}
function orb(c,s,t){
  const a=s.p[1-s.owner],b=s.p[s.owner],f=1-s.pass/PASS
  const point=q=>[mix(a.x,b.x,q)+99+36*sin(q*Math.PI),mix(a.y,b.y,q)-7-57*sin(q*Math.PI)+6*sin(t*5)]
  const [x,y]=point(f)
  if(s.pass)for(let j=1;j<=12;j++){
    const [u,v]=point(max(0,f-j*.036))
    circle(c,u,v,16-j,'#ffe67c8c')
  }
  glow(c,x,y,70,'#fff179fa')
  circle(c,x,y,20,'#ffbe30','#904155',3)
  circle(c,x,y,16,'#ffdf54','#fff7bc',3)
  twinkle(c,x,y,16,'#fffcea')
  for(let k=0;k<6;k++){
    const a=t*3.5+k*TAU/6
    twinkle(c,x+cos(a)*29,y+sin(a)*28,5+2*cos(k+t*7),'#fffbd3')
  }
}
function status(c,s,view){
  const panel='#211e53ed'
  rect(c,22,16,358,52,panel,15)
  jewel(c,50,42,12,'#64e4fa')
  label(c,'GATES',105,43,17,'#b5deff')
  label(c,s.sent+' / '+GOAL,181,42,22,'#fff8e6')
  line(c,234,27,234,56,'#a3b3eb7a',1.5)
  for(let j=0;j<4;j++){
    if(j<s.stars)star(c,262+29*j,42,11)
    else circle(c,262+29*j,42,8,'#4c4a85','#867bb1',1)
  }
  rect(c,834,16,259,52,panel,15)
  label(c,'STORM',889,43,17,s.warning?colors[1]:'#d8ccff')
  for(let j=0;j<LEAD;j++)jewel(c,950+29*j,42,12,j<s.lead?gold:'#5c5584')
  // Keep the shared reward readable while the dragons cross and exchange the orb.
  const result=s.gates.findLast(g=>g.done&&(g.burst||g.flash))
  if(result){
    const msg=result.done<0?'−1 SHIELD':(result.center?'CENTER  +':'+')+result.points
    const width=(result.center?160:result.done<0?136:92)+(result.bonus?98:0)
    c.globalAlpha=min(1,max(result.burst,result.flash)*4)
    rect(c,640-width/2,72,width,36,panel,13)
    label(c,msg,result.bonus?591:640,90,20,result.done<0?colors[1]:gold)
    if(result.bonus){
      const x=640+width/2
      line(c,x-98,80,x-98,100,'#a3b3eb7a')
      star(c,x-76,90,11)
      label(c,'+'+result.bonus,x-39,90,19,gold)
    }
    c.globalAlpha=1
  }
  const g=current(s)
  if(!g)return
  const holder=name(s,s.owner),receiver=name(s,g.color),key=view.local&&s.owner?'Enter':'Space'
  const gap=gateY(g,s.t)-s.p[g.color].y
  const course=abs(gap)<=24?'Lined up':abs(gap)<aperture(g)?'On course':gap>0?'Dive to the ring':'Climb to the ring'
  let msg=receiver+'   •   '+course,col=colors[g.color]
  if(s.pass){msg=name(s,1-s.owner)+'   →   '+holder;col=colors[s.owner]}
  else if(s.owner!==g.color)msg=holder+'   •   '+key+' to pass to '+receiver
  else if(s.recover){msg='Shield restored!   +1';col=gold}
  else if(g.opened){msg='Star caught!   •   Wider ring   •   '+course;col=gold}
  else if(s.solo&&g.color===1&&!g.got){
    const dy=starY(g,s.t)-s.p[0].y
    msg='P1   •   '+(abs(dy)<48?'Stay level for the star':dy<0?'Climb for the star':'Dive for the star');col=gold
  }else if(s.sent<2)msg+='     •     '+name(s,1-g.color)+'  catch the star to widen the ring'
  else if(s.combo>=2)msg+='     '+s.combo+' in a row'
  c.font='800 21px Outfit, sans-serif'
  const w=c.measureText(msg).width+52
  rect(c,640-w/2,648,w,48,panel,18)
  label(c,msg,640,672,21,col)
}
export function draw(c,s,view){
  const t=view.time??s.t
  c.save();c.imageSmoothingEnabled=false;c.lineJoin='round';c.lineCap='round'
  landscape(c,s,t)
  const active=current(s)
  for(const g of s.gates){
    c.globalAlpha=g.done||g===active?1:.68
    portal(c,s,g,t)
    c.globalAlpha=1
  }
  for(let i=0;i<2;i++)trail(c,s.p[i],i,s,t)
  dragon(c,s,1-s.owner,t);dragon(c,s,s.owner,t)
  orb(c,s,t);status(c,s,view)
  c.restore()
}
