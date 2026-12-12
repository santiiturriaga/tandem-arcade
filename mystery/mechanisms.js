import {TAU,rng,clamp,rect,line,circle,label} from '../lib/kit.js'

const {cos,sin,atan2,hypot,abs,sign,PI}=Math
export const stones=[['red','#ff3852'],['green','#21e197'],['blue','#388aff'],['violet','#bb65ff']]
export function gemEvidence(s){
  const roll=rng(s.seed^0x3b2718d1),i=Math.floor(roll()*4)
  const j=roll()<.5?i:(i+1+Math.floor(roll()*3))%4
  return {color:stones[i][0],expected:stones[j][0],swapped:i!==j}
}

export const lane=1.15,ballRadius=.22,rail=.072
export const polar=(radius,a)=>[radius*cos(a),radius*sin(a)]
const angle=a=>atan2(sin(a),cos(a))

// The walls are circular arcs with round end caps, plus one radial divider
// per track. The divider is behind the entry, leaving an unbroken route.
export function mazePlan(seed){
  const roll=rng(seed^0x68c7ca),start=roll()*TAU,walls=[],gates=[]
  let entry=start
  for(let i=3;i>0;i--){
    const r=lane*i,dir=roll()<.5?-1:1
    const a=entry+dir*(1.62+roll()*.97),gap=Math.asin(.755/r)
    const cut=entry-dir*(1.23/(r+lane*.5))
    gates.push({a,r,gap,dir})
    walls.push({r,a,gap},{p:polar(r,cut),q:polar(r+lane,cut)})
    entry=a
  }
  return {start:polar(lane*3.5,start),walls,gates}
}

// The mounted mirrors turn in 11.25° detents. A detent changes the reflected
// direction by twice that angle. The incident and exit rays bisect the glass.
export function mirrorPlan(seed){
  const roll=rng(seed^0x69037),side=roll()<.5?1:-1
  const drift=()=>(roll()-.5)*.98
  const pts=Array.from({length:6},(_,i)=>[
    (Math.floor(i/2)-1)*4.45+drift(),
    side*([1,-1,-1,1,1,-1][i]*2.27+drift())
  ])
  pts.unshift([-8.84,pts[0][1]])
  pts.push([7.38,pts[5][1]])
  const rays=pts.slice(1).map(([x,y],i)=>atan2(y-pts[i][1],x-pts[i][0]))
  return {pts,rays}
}

export function setupMechanism(s,index){
  if(s.tasks[index]===1){
    const roll=rng(s.seed^0xa9dfd3)
    const {rays}=mirrorPlan(s.seed)
    const turns=Array.from({length:6},(_,i)=>{
      // Keep some silver visible from the fixed camera in the initial layout.
      const choices=[-7,-6,-5,-4,-3,-2,2,3,4,5,6,7].filter(n=>
        abs(cos((rays[i]+rays[i+1]+n*PI/8)*.5))>.52)
      return choices[Math.floor(roll()*choices.length)]
    })
    return {turns,repeat:[0,0],pick:0,result:0,light:0}
  }
  if(s.tasks[index]===7){
    const [x,y]=mazePlan(s.seed).start
    return {ball:{x,y,dx:0,dy:0,tx:0,ty:0},sink:0,knock:0}
  }
  return {}
}
const firstMirror=(v,i,solo)=>v.turns.findIndex((d,j)=>d&&(solo||j%2===i))
function litCount(v){
  const first=v.turns.findIndex(Boolean)
  return first<0?6:first
}
const direction=k=>k.x||k.y||0
function reflect(s,u,dt,fx){
  const v=s.clue
  if(v.result>0){
    v.result+=dt
    if(v.result>=1.85)v.hold=1
    return
  }
  if(litCount(v)===6){
    v.light+=dt
    if(v.light<.52)return
    const key=u.findIndex((k,i)=>direction(k)&&direction(k)!==s.oldX[i])
    if(key>=0){
      v.pick=(v.pick+4+direction(u[key]))%4
      s.flash=0;fx('tick')
    }
    if(u.some(k=>k.ap)){
      if(stones[v.pick][0]===gemEvidence(s).color){v.result=dt;s.flash=0;fx('gem',1.5)}
      else{s.flash=1.25;fx('hit',.7,.45)}
    }
    return
  }
  for(let i=0;i<(s.solo?1:2);i++){
    const j=firstMirror(v,i,s.solo),d=direction(u[i])
    if(j<0||!d){v.repeat[i]=0;continue}
    const held=d===s.oldX[i]
    if(held&&(v.repeat[i]-=dt)>0)continue
    v.repeat[i]=held?.17:.33
    const n=v.turns[j]+d
    v.turns[j]=n>8?n-16:n< -7?n+16:n
    if(n===0){
      // A long relayed key press can never undo a lock or turn the next mirror.
      v.repeat[i]=1e6
      fx('gem',.8+j*.12,.68)
    }else fx('tick',.8+j*.07,.46)
  }
  v.hold=litCount(v)/7
}

// Closest point on the actual arc or segment, expanded by the ball radius.
// Substeps keep fast diagonal rolls from passing through a rail or a cap.
function contact(b,x,y){
  const dx=b.x-x,dy=b.y-y,d=hypot(dx,dy),limit=ballRadius+rail
  if(d>=limit||!d)return 0
  const nx=dx/d,ny=dy/d
  b.x=x+nx*limit;b.y=y+ny*limit
  const approach=Math.max(0,-b.dx*nx-b.dy*ny)
  b.dx+=nx*approach*1.17;b.dy+=ny*approach*1.17
  return approach
}
function collide(b,wall){
  if(wall.r){
    const {r,a,gap}=wall,d=angle(atan2(b.y,b.x)-a)
    const nearest=a+(abs(d)>=gap?d:(d<0?-gap:gap))
    return contact(b,r*cos(nearest),r*sin(nearest))
  }
  const {p,q}=wall,u=q[0]-p[0],v=q[1]-p[1]
  const t=clamp(((b.x-p[0])*u+(b.y-p[1])*v)/(u*u+v*v),0,1)
  return contact(b,p[0]+t*u,p[1]+t*v)
}
function rollBall(s,u,dt,fx){
  const v=s.clue,b=v.ball
  if(v.sink>0){
    v.sink=Math.min(1,v.sink+dt*1.55)
    b.x*=Math.exp(-dt*12);b.y*=Math.exp(-dt*12)
    if(v.sink===1)v.hold=1
    return
  }
  const {walls}=mazePlan(s.seed),x=u[0].x||0,y=u[s.solo?0:1].y||0
  const steps=Math.ceil(dt*120),h=dt/steps,ease=1-Math.exp(-h*16)
  v.knock=Math.max(0,v.knock-dt)
  for(let n=0;n<steps;n++){
    b.tx+=(x-b.tx)*ease;b.ty+=(y-b.ty)*ease
    const friction=Math.exp(-h*(x||y?5.5:9.5))
    b.dx=(b.dx+h*b.tx*16.6)*friction;b.dy=(b.dy+h*b.ty*16.6)*friction
    b.x+=h*b.dx;b.y+=h*b.dy
    let impact=0
    for(const wall of walls)impact=Math.max(impact,collide(b,wall))
    const r=hypot(b.x,b.y)
    if(r>lane*4-ballRadius-rail)impact=Math.max(impact,contact(b,b.x*lane*4/r,b.y*lane*4/r))
    if(impact>1.05&&!v.knock){fx('pop',.62+impact*.084,.22);v.knock=.16}
    v.hold=clamp(1-r/(lane*3.5),0,.92)
    if(r<.43){v.sink=.001;fx('pop',.66,.7);break}
  }
}
export function stepMechanism(s,u,dt,fx){
  if(s.tasks[s.index]===1)reflect(s,u,dt,fx)
  else if(s.tasks[s.index]===7)rollBall(s,u,dt,fx)
}

// Digital keyboard driver for the walkthroughs. Uses public controls only,
// including the one-key-at-a-time constraint of the solo test keyboard.
export function solveMechanism(s){
  const v=s.clue,keys=[null,null]
  const side=(d,i)=>i?(d<0?'ArrowLeft':'ArrowRight'):(d<0?'KeyA':'KeyD')
  if(s.tasks[s.index]===1){
    for(let i=0;i<(s.solo?1:2);i++){
      const j=firstMirror(v,i,s.solo)
      if(j>=0&&!s.oldX[i])keys[i]=side(-v.turns[j],i)
    }
    if(v.light>=.52&&!s.oldX[0]&&!v.result)keys[0]=stones[v.pick][0]===gemEvidence(s).color?'Space':'KeyD'
    return keys
  }
  const {x,y,dx,dy}=v.ball,r=hypot(x,y),a=atan2(y,x)
  const gate=mazePlan(s.seed).gates.find(g=>r>g.r-.28)
  let gx=0,gy=0
  if(gate){
    const d=angle(gate.a-a),near=abs(d)*gate.r<.66
    const target=polar(gate.r+(near?-.56:.56),near?gate.a:a+clamp(d,-.85/r,.85/r))
    gx=target[0];gy=target[1]
  }
  const ex=gx-x-dx*.17,ey=gy-y-dy*.17
  if(abs(ex)>.045&&(!s.solo||abs(ex)>=abs(ey)))keys[0]=side(ex,0)
  if(abs(ey)>.045&&(!s.solo||!keys[0]))keys[s.solo?0:1]=s.solo?(ey<0?'KeyW':'KeyS'):(ey<0?'ArrowUp':'ArrowDown')
  return keys
}

const cream='#fff4dc',gold='#ffd18a',ink='#0a101bf0',players=['#64f1f5','#ffac69']
export const galleryWidth=18.8
export function mirrorAim(v,j,rays){
  return rays[j+1]+v.turns[j]*PI/8
}
const cap=t=>t[0].toUpperCase()+t.slice(1)
function heading(c,str,x,y,size=35,align='left'){
  c.font='400 '+size+'px Georgia, serif';c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=cream;c.fillText(str,x,y)
}
function arrow(c,x,y,a,col){
  c.save();c.translate(x,y);c.rotate(a)
  for(const t of [-1,1])line(c,-5,8*t,4,0,col,3)
  c.restore()
}
function galleryOverlay(c,s,view){
  const v=s.clue,{pts}=mirrorPlan(s.seed),unit=1280/galleryWidth
  const n=litCount(v)
  heading(c,'The sun gallery',36,43)
  label(c,n===6?'Identify the gem’s color': 'Bounce sunlight through all six mirrors to the gem.',640,41,21,cream)
  const current=[firstMirror(v,0,s.solo),s.solo?-1:firstMirror(v,1,false)]
  for(let j=0;j<6;j++){
    const [x,z]=pts[j+1],X=640+x*unit,Y=360+(z*12-17.5)/Math.sqrt(244)*unit
    const active=current.includes(j),lock=!v.turns[j],tint=lock?gold:players[s.solo?0:j%2]
    circle(c,X,Y,active?20:15,ink,tint,active?3:1.4)
    label(c,String(j+1),X,Y,active?22:17,tint)
    if(active){
      for(const d of [-1,1]){
        circle(c,X+d*36,Y,11,ink)
        arrow(c,X+d*36,Y,d===1?0:PI,tint)
      }
    }
  }
  if(n<6){
    const bars=s.solo?[640]:[324,956]
    bars.forEach((x,i)=>{
      const j=current[i],you=!view.local&&!s.solo&&i===view.me
      const role=s.solo?'':(you?'YOU  ·  ':'')+'P'+((s.pair?.[i]??i)+1)+'     '
      const key=view.local&&i?'←  →':'A / D'
      label(c,role+(j<0?'Mirrors locked':key+'    Rotate mirror '+(j+1)),x,658,22,players[i])
    })
    const aim=n===5?'Aim at the gem.':'Aim at the next number.'
    label(c,aim+' Release the key after each mirror locks.',640,695,17,cream,'center',500)
  }else{
    const {color,expected,swapped}=gemEvidence(s)
    rect(c,224,535,832,163,ink,9)
    line(c,269,537,1011,537,gold)
    if(v.result){
      heading(c,swapped?'The stone was swapped.':'The original stone is here.',640,596,33,'center')
      label(c,'Register    '+cap(expected)+'       /       Revealed    '+cap(color),640,652,22,gold)
      return
    }
    label(c,s.flash>0?'Look again at the glowing stone.':'What color did the sunlight reveal?',640,565,21,s.flash>0?'#ff9477':cream)
    for(const [i,[name,tint]] of stones.entries()){
      const x=370+i*180,selected=i===v.pick
      if(selected)rect(c,x-82,591,164,47,cream,5)
      circle(c,x-51,614,10,tint)
      label(c,cap(name),x+12,615,21,selected?ink:cream)
    }
    label(c,'A / D    Choose       '+(view.local?'Space or Enter':'Space')+'    Confirm',640,667,18,gold)
  }
}
function mazeOverlay(c,s,view){
  const v=s.clue,b=v.ball
  heading(c,'The labyrinth',36,43)
  label(c,v.sink?'The lock is open':'Roll the ball into the center hole.',640,40,22,cream)
  for(let i=0;i<2;i++){
    const col=players[i],x=i?1100:180,y=353
    const tilt=i?b.ty:b.tx,key=i?(view.local?'↑  /  ↓':'W  /  S'):'A  /  D'
    const you=!view.local&&view.me===i
    rect(c,x-118,y-103,236,206,ink,8)
    line(c,x-101,y-102,x+101,y-102,col,2)
    label(c,s.solo?key:(you?'YOU  ·  ':'')+'P'+((s.pair?.[i]??i)+1)+'     '+key,x,y-70,20,col)
    heading(c,i?'Tilt up & down':'Tilt left & right',x,y-25,23,'center')
    c.save();c.translate(x,y+40)
    if(i)c.rotate(PI/2)
    line(c,-33,0,33,0,'#73798b',4)
    for(const d of [-1,1])arrow(c,44*d,0,d<0?PI:0,d*tilt>.1?col:'#929395')
    circle(c,tilt*30,0,8,col)
    c.restore()
  }
  label(c,'Release the keys to level the table.',640,692,19,cream)
}
export function drawMechanism(c,s,view={}){
  c.save()
  for(const y of [0,720]){
    const end=y?564:122,g=c.createLinearGradient(0,y,0,end)
    g.addColorStop(0,'#040914fa');g.addColorStop(.42,'#040914ba');g.addColorStop(1,'#04091400')
    rect(c,0,y,1280,end-y,g)
  }
  label(c,view.local?'Shift or /    Leave':'Shift    Leave',1104,41,18,gold,'right')
  if(s.tasks[s.index]===1)galleryOverlay(c,s,view)
  else mazeOverlay(c,s,view)
  c.restore()
}
