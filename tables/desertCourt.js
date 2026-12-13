import * as T from 'three'
import {sculpt,tau} from './piecesKit.js'
import {costume,sweep,portrait,headcloth,gold,bright,ebony,leather} from './desertFigure.js'

const sand={cloth:0xf6e6c6,skin:0xb36a43,shadow:0x71321e,band:0x00817c,trim:0x064457}
const nile={cloth:0x1e243d,skin:0x905033,shadow:0x4c211e,band:0xb92636,trim:0x61182a}
const sides=[-1,1], {sin,cos}=Math
const designs=new Map()

function legs(m,p,pawn){
  for(const s of sides){
    const x=43*s,z=34*s
    m.form(p.skin,[
      [14,11,13,z,x],[30,10,12,z-1,x],[55,11,14,z-3,x],
      [85,16,21,z-4,x-s*2],[102,18,22,z-4,x-s*3],[119,17,19,z+1,x-s*4],
      [135,16,18,z+7,x-s*6],[146,17,20,z+9,x-s*6],[155,18,20,z+8,x-s*6],
      [176,20,22,z*.55+6,x-s*9],[191,20,22,z*.35,x-s*12]
    ].slice(0,pawn?11:4),12)
    m.local([x,0,z],[1,1,1],.16*s,()=>{
      m.form(leather,[[0,14,38,21],[4,15,38,21],[6,14,37,21]],12)
      m.form(p.skin,[[5,13,35,20],[11,13,35,20],[15,12,29,15],[22,11,19,5],[29,10,12,0]],10)
      m.form(leather,[[21,12,18,4],[26,12,15,2]],10)
      for(const k of sides)m.rod(leather,[k*14,8,28],[0,18,38],3.2,2.5,6)
      m.form(gold,[[31,11,13,-1],[35,11,13,-1]],10)
    })
  }
}

// Knife pleats fan out and twist around the hips. Woven bands follow the
// actual folded hem, with a second, overlapping panel at the front.
function linen(m,p,pawn,queen){
  const hem=pawn?162:36
  function row(y,w,d){
    const f=(294-y)/(294-hem)
    return Array.from({length:48},(_,i)=>{
      const a=tau*i/48+.14*f,pleat=(i%2?1:-1)*(1.1+f*2.7)
      return [(w+pleat)*sin(a),y+f*(4*sin(a*3)+5*cos(a)+3*sin(a*5)),
        (d+pleat)*cos(a)+f*13*sin(a)]
    })
  }
  const w=queen?81:pawn?81:94,d=pawn?68:94
  const rows=[row(hem,w,d),row(hem+5,w,d),row(hem+12,w-1,d),row(hem+15,w-1,d),
    row(hem+(260-hem)*.52,queen?67:71,pawn?57:71),row(247,60,48),row(271,55,42),row(296,47,40)]
  for(const [i,c] of [gold,p.band,p.trim].entries())m.loft(c,rows.slice(i,i+2),false)
  m.loft(p.cloth,rows.slice(3),false)
  m.form(p.trim,[[276,56,46],[284,54,46],[298,50,43]],18)
  m.form(gold,[[277,57,47],[281,56,47]],18)
  m.form(gold,[[294,52,45],[298,51,44]],18)
  for(let j=-4;j<=4;j++){
    const low=hem+(pawn?5:14)+Math.abs(j)*2
    const points=[[j*6,low,d+6+j],[j*5,hem+(264-hem)*.55,(d+50)*.5+6+j*.7],[j*3.45,280,47]]
    m.path(Math.abs(j)===4?gold:j%2?p.band:p.trim,points,3.25,5)
  }
  m.ball(gold,0,287,46,17,13,4)
  m.ball(p.band,0,287,50,10,9,3)
}

function collar(m,p){
  const row=(w,d,y,drop)=>Array.from({length:20},(_,i)=>{
    const a=tau*i/20
    return [w*sin(a),y-drop*cos(a)**2,d*cos(a)]
  })
  const rings=[row(69,53,401,35),row(71,54,405,34),row(69,52,409,30),row(66,51,411,29),
    row(57,47,415,26),row(54,46,416,25),row(47,44,419,24),row(43,41,420,22),
    row(36,36,422,18),row(30,31,424,14),row(19,23,427,7)]
  const bands=[gold,p.trim,bright,p.band,gold,p.trim,bright,p.band,gold,p.trim]
  bands.forEach((c,i)=>m.loft(c,rings.slice(i,i+2),false))
  m.ball(gold,0,371,54,10,13,4)
  m.ball(p.band,0,371,57,6,8,3)
}

function torso(m,p,queen,pawn){
  m.form(queen?p.cloth:p.skin,[
    [285,48,38],[305,46,37],[317,47,38],[337,52,39],[351,57,40,1],
    [365,62,43,2],[378,65,45,1],[392,68,41,0],[403,67,35,0],
    [412,55,29],[420,30,22],[425,19,19]
  ],20)
  m.form(p.skin,[[401,24,23],[425,18,19],[439,16,18,2],[455,18,18,6]])
  // The cut mantle is a continuous fluted surface. Twist it off one shoulder
  // on the guards so their silhouette and gait are readable from behind.
  const back=pawn?208:65
  const ring=(y,w,z,f)=>Array.from({length:40},(_,i)=>{
    const j=i<20?i:39-i,u=(j-9.5)/9.5
    return [u*w+(pawn?15*f:0),y+(3*sin(u*7)+u*9)*f,
      z+(i<20?-3:3)+(6+f*3)*sin(j*2.13)+u*u*11]
  })
  const rows=[ring(back,74,pawn?-82:-117,1),ring(back+6,74,pawn?-82:-117,1),
    ring(back+15,73,pawn?-81:-114,1),ring(277,60,-67,.5),ring(352,62,-56,.25),
    ring(398,70,-44,0),ring(411,55,-28,0)]
  m.loft(gold,rows.slice(0,2),false)
  m.loft(p.trim,rows.slice(1,3),false)
  m.loft(pawn?p.band:p.cloth,rows.slice(2),false)
  for(const j of [0,19])m.path(gold,rows.map(r=>r[j]),2.7,5)
  if(pawn){
    // Leather baldric, tucked beneath the collar and fastened at the hip.
    const strap=[[-49,389,29],[-34,368,40],[-12,349,43],[9,332,42],[28,313,34],[41,298,27]]
    sweep(m,leather,strap.map(pt=>[...pt,9,3]),8)
    m.ball(gold,9,332,44,9,8,3,0,0,7)
    m.ball(p.band,9,332,46,5,5,2,0,0,6)
  }
  collar(m,p)
}

// Arched hide panel bent around the guard's left side. The winged sun is
// raised above the colored face and follows its curvature.
function shield(m,p){
  const outline=[[-78,-118],[78,-118],[81,-109],[81,53],[75,85],[60,112],[35,131],[0,138],
    [-35,131],[-60,112],[-75,85],[-81,53],[-81,-109]]
  const pt=(x,y,d)=>[x,y,d-x*x*.0032]
  const edge=(k,d)=>outline.map(([x,y])=>pt(x*k,y*k,d))
  m.loft(leather,[edge(.99,-7),edge(1,-3),edge(1,2)],false)
  m.loft(gold,[edge(1,2),edge(.98,5),edge(.92,5),edge(.90,3)],false)
  m.loft(p.trim,[edge(.9,3),edge(.84,3)],false)
  m.loft(gold,[edge(.84,3),edge(.815,3)],false)
  m.loft(p.cloth,[edge(.815,3),edge(.62,3),edge(.36,3),edge(.01,3)],false)
  m.loft(leather,[edge(.01,-7),edge(.55,-7),edge(.99,-7)],false)
  for(const s of sides){
    for(let j=0;j<6;j++){
      const x=s*(60-j*7),y=38-j*4
      m.rod(j%2?p.trim:p.band,pt(s*17,y,6),pt(x,y+17,6),3.6,2.1,5)
    }
    for(let j=0;j<6;j++)m.ball(bright,...pt(s*74,-99+j*32,5),2.7,2.7,2.7,0,0,4)
  }
  m.rod(leather,[-12,-1,-9],[-12,52,-9],5)
  m.rod(leather,[-12,10,-10],[-12,22,-23],4)
  m.rod(leather,[-12,49,-10],[-12,40,-23],4)
  m.rod(gold,[-12,22,-23],[-12,40,-23],4)
  m.ball(gold,0,32,5,23,23,6)
  m.ball(p.band,0,32,9,16,16,5)
  m.rod(gold,[0,12,6],[0,-74,6],4,2.2,6)
  m.rod(gold,[-21,-3,5],[21,-3,5],3.5,3.5,6)
  for(let j=0;j<3;j++)m.path(j===1?gold:p.band,[-59,-30,0,30,59].map(x=>pt(x,-62-j*9-Math.abs(x)*-.41,5)),3,5)
}

function arms(m,p,role){
  const king=role==='K',priest=role==='B',pawn=role==='P'
  for(const s of sides){
    const held=pawn&&s===1,staff=priest&&s===1
    const elbow=[s*(king?79:87),312,held?22:king?32:1]
    const hand=held?[78,321,119]:staff?[131,367,80]:king?[-s*38,371,69+s*12]:[s*88,228,39]
    const lerp=t=>elbow.map((v,i)=>v+(hand[i]-v)*t)
    const x=s*67
    sweep(m,p.skin,[[x*.78,397,1,14],[x,396,0,22,25],[x+s*6,383,1,24,25],
      [x+s*10,366,elbow[2]*.27,20,22],[x+s*13,350,elbow[2]*.56,19,22],
      [s*84,331,elbow[2]*.76,16,17],[...elbow,13,14]],10)
    m.rod(gold,[s*77,368,elbow[2]*.25],[s*79,356,elbow[2]*.45],23,22,10)
    m.rod(p.trim,[s*78,365,elbow[2]*.31],[s*79,360,elbow[2]*.39],23.4,23,10)
    m.ball(p.skin,...elbow,13,14,14,0,0,6)
    sweep(m,p.skin,[[...elbow,13],[...lerp(.19),17],[...lerp(.38),16],[...lerp(.77),10],[...hand,9]],10)
    m.rod(gold,lerp(.66),lerp(.91),14,11,9)
    m.rod(p.band,lerp(.72),lerp(.8),14,13,9)
    m.ball(p.skin,...hand,11,14,13,0,0,7)
    const [u,v,w]=hand
    for(let j=0;j<4;j++)m.ball(p.skin,u-s*3,v-8,w+j*5-6,8,8,3.4,.2,0,5)
    m.ball(p.skin,u-s*8,v+1,w+7,5,10,6,.7,0,6)
  }
  if(pawn)m.local([97,289,136],[1,1,1],.235,()=>shield(m,p))
}

function ankh(m,x,y,z,r){
  m.rod(gold,[x,y-r*2.45,z],[x,y,z],r*.24,r*.21)
  m.rod(gold,[x-r*1.33,y-r*.19,z],[x+r*1.33,y-r*.19,z],r*.2)
  m.path(gold,Array.from({length:17},(_,i)=>[x+r*.8*sin(i*tau/16),y+r*(1+cos(i*tau/16)),z]),r*.21,7)
}

function crown(m,p,role){
  if(role==='P'){
    portrait(m,p)
    headcloth(m,p)
    // Wind catches the ends of the tied linen band.
    for(const s of sides)sweep(m,p.band,[[s*3,54,-36,6,4],[s*9,41,-45,7,3],
      [s*10,20,-49,7,3],[s*11+5,-3,-54,7,3],[s*12+5,-11+s*6,-55,6,2]],7)
  }else if(role==='Q'){
    portrait(m,p,true)
    headcloth(m,p,true)
    m.form(p.band,[[59,34,38,-7],[94,38,42,-12],[131,51,49,-19]],18)
    m.form(gold,[[82,39,42,-11],[88,40,43,-12]],18)
    m.form(gold,[[126,51,50,-19],[134,52,51,-19]],18)
    m.ball(gold,0,92,31,5,34,4)
    m.ball(gold,0,139,-19,24,24,6)
    m.ball(p.trim,0,139,-14,19,19,5)
  }else if(role==='K'){
    for(let j=0;j<14;j++){
      const row=u=>[u*7-10,70-u*2+8*sin(u*.53),41+2*cos(u*.4),-15]
      m.form(p.trim,[row(j),row(j+.73)],20)
      m.form(gold,[row(j+.73),row(j+1)],20)
    }
    m.local([0,0,18],[1,1,1],0,()=>portrait(m,p))
    m.form(gold,[[45,42,39,7],[53,45,42,6],[63,41,39,5]])
    m.form(p.band,[[51,46,43,6],[58,45,42,6]])
    m.form(p.cloth,[[76,46,40,-14],[89,39,33,-14],[96,28,25,-14]])
    m.form(gold,[[87,42,36,-14],[91,41,35,-14]])
    m.rod(gold,[0,8,35],[0,-24,47],6,9)
    ankh(m,0,144,-14,24)
  }else{
    // The jackal headdress, long ears and ceremonial ankh identify the bishop.
    m.form(p.cloth,[[-27,47,38,-11],[17,45,48,-6],[43,42,46,-5],[67,34,36,-6],[77,21,25,-9]])
    sweep(m,p.trim,[[0,37,10,34,28],[0,29,40,29,21],[0,20,69,21,16],[0,18,85,17,12]],16)
    m.ball(ebony,0,23,84,17,10,12)
    for(const s of sides){
      m.form(p.cloth,[[54,18,19,-6,26*s],[86,19,14,-12,32*s],[139,3,5,-17,43*s]],10)
      m.rod(p.band,[30*s,75,6],[43*s,128,-9],10,1)
      m.ball(p.trim,24*s,46,34,13,6,6,0,s*.28)
      m.ball(bright,23*s,46,38,10,3.5,5,0,s*.28)
      m.ball(ebony,21*s,46,42,2,3,2)
    }
    m.rod(gold,[131,-429,74],[131,33,74],5)
    ankh(m,131,55,74,22)
  }
}

function build(code){
  const m=sculpt(),p=code[0]==='w'?sand:nile,role=code[1]
  const pawn=role==='P',queen=role==='Q'
  legs(m,p,pawn)
  linen(m,p,pawn,queen)
  torso(m,p,queen,pawn)
  arms(m,p,role)
  m.local([0,432,7],[1,1,1],0,()=>crown(m,p,role))

  // Static rest-space creases, contact darkening and a small set of shared
  // deformation fields keep each animated person to one draw call.
  const g=m.geometry(),{position,color}=g.attributes
  const smooth=T.MathUtils.smoothstep
  const targets=Array.from({length:5},()=>new Float32Array(position.count*3))
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),k=3*i
    const leg=(1-smooth(y,24,pawn?166:91))*(Math.abs(x)<67&&z>-61?1:.21)
    const chest=smooth(y,247,358),head=role==='B'&&x>90?0:smooth(y,424,448)
    const mantle=smooth(-z,48,80)*(1-smooth(y,170,391))
    const occlusion=.67+.33*smooth(y,3,91)-.17*(1-smooth(Math.abs(y-367),0,29))-.11*head*(1-smooth(y,470,493))
    color.setXYZ(i,color.getX(i)*occlusion,color.getY(i)*occlusion,color.getZ(i)*occlusion)
    targets[0][k+2]=leg*Math.sign(x)*83
    targets[0][k]=chest*4
    // A supporting foot stays planted. The opposite foot carries the
    // forward swing, with the shoulders rising slightly at mid-stride.
    targets[1][k+1]=(x>0?42*leg:0)+chest*5
    targets[2][k+1]=(x<0?42*leg:0)+chest*5
    targets[1][k+2]=targets[2][k+2]=chest*7
    targets[3][k+1]=chest*3.5
    targets[3][k+2]=chest*3-mantle*(8+3*sin(x*.064))
    targets[4][k]=head*z*.18
    targets[4][k+2]=-head*x*.18
    if(pawn){
      const guard=smooth(z,55,98)*smooth(x,-12,18)*(1-smooth(y,427,440))
      const arm=smooth(-x,68,81)*(1-smooth(y,223,378))
      targets[0][k+2]+=arm*44-guard*13
      targets[0][k+1]+=guard*10
      targets[3][k+2]+=arm*9+guard*4
      targets[4][k]+=guard*(z-114)*.14
      targets[4][k+2]-=guard*(x-83)*.14
    }
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=targets.map(a=>new T.BufferAttribute(a,3))
  return g
}

export function makeCourt(code){
  if(!designs.has(code))designs.set(code,build(code))
  const root=new T.Group(),mesh=new T.Mesh(designs.get(code),costume)
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  root.name=code
  const scale={K:1.18,Q:1.16,B:1.103,P:1}[code[1]]
  root.userData.footprintScale=scale
  mesh.scale.setScalar(.001*scale)
  root.userData.pose=(time,walk=0,rear=0)=>{
    const phase=time*13,r=sin(phase),weights=mesh.morphTargetInfluences
    weights[0]=r*walk
    weights[1]=Math.max(0,cos(phase))*walk
    weights[2]=Math.max(0,-cos(phase))*walk
    weights[3]=sin(time*2.16)
    weights[4]=.7*sin(time*.94)+.29*sin(time*1.46)
    mesh.rotation.y=.036*sin(time*1.23)+.08*walk*r
    mesh.rotation.x=-.052*rear
  }
  return root
}
