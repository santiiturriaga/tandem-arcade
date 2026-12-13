import * as T from 'three'
import {Batch,group,random,tone} from '../mystery/world/castKit.js'

const {sin,cos,PI,max}=Math
const sides=[-1,1],tau=2*PI
const ash='#9d9287',ivory='#dbceb3',jet='#130f17',felt='#242532',linen='#564c49'
const gold='#b28b59',teal='#4a777c',cold=tone('#9fffff',3.2),fire=tone('#ff9459',3.4)

// All joints of a guard share one indexed draw. Run each little rig in
// millimetres, then copy its palette to the corresponding actor slot.
export const maxBones=24
export function sculpt(kind){
  const b=new Batch(),joints=[],start=[],base=new T.Group(),rand=random(8531+kind)
  function joint(parent,x=0,y=0,z=0){
    const bone=group(parent??base,x,y,z)
    joints.push(bone)
    start.push(b.p.length/3)
    return bone
  }
  const animate=[sentinel,skitter,watcher][kind]({b,joint,rand})
  const mesh=b.mesh(base,new T.MeshBasicMaterial())
  const ids=new Uint8Array(b.p.length/3)
  for(let i=0;i<start.length;i++)ids.fill(i,start[i],start[i+1])
  mesh.geometry.setAttribute('boneId',new T.BufferAttribute(ids,1))
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1250,0),2150)
  base.remove(mesh)
  mesh.material.dispose()
  return {geometry:mesh.geometry,pose(frames,t,hit){
    animate(t,hit)
    base.updateMatrixWorld()
    for(let i=0;i<joints.length;i++)frames[i].copy(joints[i].matrixWorld)
  }}
}

function drape(b,rows,col,rand,n=48){
  const tears=Array.from({length:n},()=>rand()**2*168)
  b.body(rows,col,n,(p,a,v)=>{
    const ridges=sin(13*a+1.8*v)+.55*sin(23*a+v)
    const ripple=(1.22-v)*22*ridges
    p[0]+=sin(a)*ripple
    p[2]+=cos(a)*ripple
    p[1]+=(1-v)**6*tears[Math.round(a*n/tau)%n]
    p[4]=.7+.32*ridges
    return p
  })
}

function hand(b,d,scale=1){
  b.gem(0,-48*scale,0,51*scale,72*scale,26*scale,ash)
  for(let j=0;j<5;j++){
    const x=d*(j-2)*21,h=(j===0?95:175-13*Math.abs(2-j))*scale
    const k=x*scale
    const path=[[k*.57,-13*scale,13],[k,-h*.49,16],[k*1.32,-h*.78,24],[k*1.57,-h,18],[k*1.61,-h-24,0,.22]]
    b.cord(path,9.8*scale,ivory,5,10)
    b.gem(...path[2],11,12,11,ash,6,4)
  }
}

// Long shoulders and a cracked ivory shell. The unfinished half of a
// gilded aureole stays still as the head rocks beneath it.
function sentinel({b,joint,rand}){
  const trunk=joint(null,0,1140,0)
  drape(b,[[-1145,328,230,-79],[-856,274,203,-35],[-345,213,172],[47,169,142],
    [456,204,157],[741,300,177],[883,366,144],[965,271,131],[1008,112,97]],felt,rand)
  for(const d of sides){
    b.cord([[d*259,872,68],[d*116,639,155],[d*54,354,159],[d*43,51,156],
      [d*82,-381,169],[d*140,-834,147,.15]],23,teal,7,18)
    for(let j=0;j<8;j++){
      const y=803-51*j
      b.cord([[d*232,y+64,63],[d*151,y-1,143],[d*73,y-33,163],[0,y-116,164,.19]],7,gold,5,8)
    }
    for(let i=0;i<15;i++){
      const a=d*(.13+.134*i)
      const edge=345+rand()*94
      b.cord([[291*sin(a),1216+291*cos(a),-37],[311*sin(a),1216+311*cos(a),-39],
        [edge*sin(a),1216+edge*cos(a),-44,.08]],i%3?4:9,i%3?gold:cold,5,4)
    }
    for(let i=0;i<2;i++){
      const arc=[]
      for(let j=0;j<18;j++){
        const a=d*(.12+j*.115),r=291+26*i
        arc.push([r*sin(a),1216+r*cos(a),-43])
      }
      b.cord(arc,i?4:10,gold,6,23)
    }
  }
  b.body([[868,101,91],[1008,91,85,52],[1240,48,55,93]],linen)
  // Uneven lengths of funeral gauze and heavy pendants hang free of
  // the rigid solar crown. They outline the head against a dark wall.
  for(const d of sides)for(let j=0;j<6;j++){
    const a=1.18+.156*j,x=d*302*sin(a),y=1216+302*cos(a)
    const end=y-364-rand()*591
    b.cord([[x,y,-39],[x*1.28,y-286,-152],[x*1.46,end,-101]],j%2?4:7,j%2?gold:teal,4,7)
    b.gem(x*1.46,end,-101,13,51,12,j%2?cold:gold,4,3)
  }
  const head=joint(trunk,0,1233,111)
  b.body([[-201,0,0,73],[-183,54,95,23],[-133,92,125,6],[-71,118,140],
    [-7,130,151],[78,131,153],[142,115,132],[192,64,78],[208,0,0]],ivory,32,(p,a,v)=>{
    p[4]=.41+.41*v+.14*sin(a*7)
    p[2]+=max(0,cos(a))**24*19*sin(v*PI)
    return p
  })
  b.gem(0,5,162,42,108,19,jet,14,8)
  b.gem(0,14,179,10,69,9,cold,8,6)
  for(const d of sides){
    b.cord([[d*7,176,101],[d*28,123,147],[d*48,72,155],
      [d*43,12,167],[d*28,-91,158],[d*4,-161,129,.18]],6,gold,5,13)
    b.cord([[d*37,40,161],[d*68,48,138],[d*74,17,134],
      [d*103,8,99],[d*119,-33,62,.09]],4,jet,4,8)
    b.cord([[d*81,-31,121],[d*68,-71,126],[d*74,-114,105],
      [d*54,-171,83,.15]],3,jet,4,7)
  }
  for(const d of sides)for(let j=0;j<6;j++){
    const x=d*(115+j*9)
    b.cord([[0,179,-51],[x,90,-45],[x,-44,14],[x+d*27,-227,-39],
      [x+d*86,-384-rand()*130,-85,.06]],10+rand()*12,jet,6,12)
  }
  const arms=sides.map(d=>{
    const shoulder=joint(trunk,d*301,829,0)
    drape(b,[[-668,83,85],[-535,76,71],[-205,94,91],[0,112,107],[78,69,86],[119,0,0]],felt,rand,18)
    const arm=joint(shoulder,0,-579,0)
    b.body([[-617,34,33],[-503,44,45],[-152,66,67],[-32,71,68],[33,50,55]],ash,14)
    for(let j=0;j<7;j++)b.body([[-254+j*31,68,69],[-229+j*31,69,69]],j%3?linen:gold,14)
    const palm=joint(arm,0,-597,0)
    hand(b,d,1.4)
    return {shoulder,arm,palm,d}
  })
  return (t,hit)=>{
    trunk.rotation.set(.076-.28*hit,.057*sin(t*1.3),.034*sin(2*t))
    trunk.position.y=1140+18*sin(2.3*t)
    head.rotation.set(.13+.11*sin(t*1.7)-hit*.42,.24*sin(t*1.2),.24-.33*sin(.91*t))
    for(const {d,shoulder,arm,palm} of arms){
      const reach=.5+.5*sin(1.97*t+d)
      shoulder.rotation.set(-.07-.98*reach-.38*hit,.12*d,d*(.19+.247*reach))
      arm.rotation.set(-.37-.38*reach,.17*d,-d*.07)
      palm.rotation.set(.33-.54*reach,.36*d,.19*sin(t*3+d))
    }
  }
}

// Three pairs of articulated legs. The tip of each leg sweeps backwards along the stone
// during its support phase, then folds up and over for the return stroke.
function skitter({b,joint,rand}){
  const torso=joint(null,0,428,0)
  b.gem(0,21,-114,286,205,497,jet,22,11)
  for(let j=0;j<10;j++){
    const z=-461+j*76,r=1-.008*(j-5)**2
    for(const d of sides)b.cord([[0,214*r,z],[d*151*r,185*r,z+29],[d*270*r,76,z+37],
      [d*266*r,-49,z+59],[d*156*r,-152,z+88,.13]],22,j%2?linen:ash,7,10)
    b.gem(0,215*r,z,24,19,37,j%3?gold:fire)
  }
  // The recurved tail carries a cluster of ember sacs behind the
  // ribbed abdomen. Its weight counters the lunge of the forelegs.
  const tail=joint(torso,0,59,-410)
  for(let j=0;j<8;j++){
    const a=j*.355,r=119-6*j
    const z=-261*sin(a),y=267*(1-cos(a))
    b.gem(0,y,z,r,r,r, j%2?jet:'#513a3d',10,6)
    for(const d of sides)b.gem(d*r*.91,y,z,19,23,24,fire)
  }
  for(const d of sides){
    b.cord([[d*36,446,-188],[d*83,543,-92],[d*49,547,79],[d*7,449,184,.018]],31,ivory,6,10)
  }
  b.gem(0,498,-55,53,63,101,fire,12,7)
  const skull=joint(torso,0,42,312)
  b.gem(0,13,78,189,148,202,linen,20,11)
  b.gem(0,-44,201,135,113,134,jet,18,9)
  for(const d of sides){
    for(let i=0;i<4;i++){
      const x=d*(33+i*37),y=47+sin(i)*23,z=294-i*19
      b.gem(x,y,z,33,33,32,jet)
      b.gem(x,y,z+25,17-i,14,16,fire,10,5)
      b.cord([[x,102,z-68],[x*1.07,81,z+21],[x*1.29,58,z+37,.24]],12,ash)
    }
    b.cord([[d*125,-43,148],[d*211,-39,289],[d*205,-83,408,.72],
      [d*127,-138,506,.43],[d*48,-103,493,.012]],44,ivory,7,12)
    b.cord([[d*138,77,139],[d*203,143,243],[d*267,174,188],
      [d*329,209,41,.06]],16,jet)
    for(let j=0;j<7;j++){
      const x=d*(26+17*j)
      b.cord([[x,-16,264],[x*1.4,-64,328],[x*1.3,-139,348],
        [x*(.7+rand()*.73),-178-rand()*97,275,.018]],11,ash,6,9)
    }
  }
  const legs=[]
  for(let j=0;j<3;j++)for(const d of sides){
    const leg=joint(torso,d*197,9,223-j*270)
    b.cord([[0,0,0,1.4],[d*106,124,0],[d*386,255,0,.79],[d*493,246,0]],53,linen,8,9)
    b.cord([[d*59,99,39],[d*204,202,34],[d*461,281,18,.05]],12,ivory)
    b.gem(d*493,246,0,65,64,66,ash)
    const shin=joint(leg,d*493,246,0)
    b.cord([[0,0,0,1.17],[d*118,-85,0],[d*230,-361,0,.74],[d*267,-627,0,.47]],49,'#5b5554',8,10)
    for(let n=0;n<4;n++){
      const h=26*n
      b.cord([[d*(128+h*.42),-112-h,34],[d*(166+h*.42),-113-h,0],[d*(128+h*.42),-112-h,-34]],6,ash,4,5)
    }
    for(let i=-1;i<=1;i++)b.cord([[d*260,-576,0],[d*269,-633,36*i],
      [d*247,-670,84*i],[d*145,-680,96*i,.03]],17,ivory,5,7)
    legs.push({leg,shin,j,d})
  }
  return (t,hit)=>{
    torso.position.y=425+12*sin(12*t)+153*hit
    torso.rotation.set(-.43*hit,.05*sin(6*t),.044*sin(6*t))
    tail.rotation.set(-.19+.13*cos(4*t)-.48*hit,0,.21*sin(3.8*t))
    skull.rotation.set(.123*sin(t*4.1)-.54*hit,.17*sin(t*3.7),.084*cos(7*t))
    for(const {leg,shin,j,d} of legs){
      const phase=t*6.4+(d<0?PI:0)+j*PI
      const lift=max(0,sin(phase))
      leg.rotation.set(0,d*((j-1)*.64+.28*cos(phase)),d*(.126*lift+.28*hit),'YZX')
      shin.rotation.z=d*(.22*lift+.27*hit)
    }
  }
}

// Scalloped moth wings are pleated between the leading ribs. The
// eyespots, faded bands and veins share the surface's vertex colours.
function moth(b,joint,trunk,d){
  const wing=joint(trunk,142*d,294,-99)
  const spot=tone('#ff7f34',2.42),rim='#d8935f'
  const point=(a,r)=>{
    const len=789+294*Math.sin(a*2.71)+82*cos(a*6.28)-319*Math.exp(-((a-.53)**2)/.004)
    const t=1.27-2.46*a
    const scallop=39*(.55-.45*cos(a*56.55))*r**5
    const x=r*(len-scallop)*cos(t),y=r*(len-scallop)*sin(t)
    return [d*x,y,-r*(191+95*sin(a*4.7)+27*cos(a*56.55))+49*sin(PI*r)]
  }
  b.grid(54,26,(u,v)=>{
    const [x,y,z]=point(u,v)
    const dist=Math.hypot((x*d-519)*1.13,(y-523)*.88)
    const eye=dist<39?spot:dist<87?jet:dist<107?rim:dist<142?'#542b35':null
    const pigment=eye||(v>.94?jet:v>.86?rim:v>.82?jet:v>.71?'#913e34':v>.675?jet:'#572139')
    return [x,y,z,pigment,.65+.23*cos(56.55*u)+.14*cos(v*43.+9*u)]
  })
  for(let j=0;j<=9;j++){
    const path=[]
    for(let i=0;i<=5;i++)path.push([...point(j/9,i/5),1-i*.147])
    b.cord(path,j===0?21:11,j%3?jet:gold,4,8)
  }
  for(let j=0;j<3;j++){
    const [x,y,z]=point(.72+j*.097,.95)
    b.cord([[x,y,z],[x+d*27,y-129,z],[x-d*104,y-401+j*81,z+61,.01]],21,j===1?gold:jet,4,9)
  }
  return wing
}

function watcher({b,joint,rand}){
  const trunk=joint(null,0,1260,0)
  drape(b,[[-618,117,124,-71],[-318,192,167],[-132,162,161],[190,238,193],
    [397,277,177],[491,212,162],[528,94,130]],'#402934',rand,48)
  const trails=[]
  for(let i=0;i<12;i++){
    const a=i*tau/12,trail=joint(trunk,141*sin(a),-73,138*cos(a))
    const length=711+rand()*431
    b.grid(6,9,(u,v)=>{
      const x=(u-.5)*169*(.96-.78*v)
      const r=63+v*v*154+sin(4*v+i)*69+12*sin(PI*u*4)
      return [sin(a)*r+cos(a)*x,-v*(length+41*sin(14*u)),cos(a)*r-sin(a)*x,
        i%3?'#38242e':'#784439',.37+.56*sin(u*PI)]
    })
    trails.push(trail)
  }
  const wings=sides.map(d=>moth(b,joint,trunk,d))
  const hood=joint(trunk,0,543,38)
  // A continuous hollow cowl, inner lining and a narrow gilt lip.
  b.grid(48,17,(u,v)=>{
    const a=tau*u,r=sin(v*PI*.704+.136)
    const edge=7*sin(11*a+v*2)+4*sin(22*a)
    const x=(222*r+edge)*sin(a)*(1.05-.22*cos(a)),h=275*r+edge
    return [x,cos(a)*h-81*(1-v)+71*max(0,cos(a))**10,-234+v*462+max(0,cos(a))**3*91,
      v>.95?gold:'#292337',.85+.014*edge]
  },true)
  b.gem(0,0,91,186,227,123,'#040308',24,13)
  b.gem(0,18,217,98,63,32,fire,20,9)
  b.gem(0,18,245,19,54,12,jet,10,6)
  b.gem(-21,39,259,10,9,7,ivory)
  for(const d of sides){
    b.cord([[d*44,180,104],[d*93,337,125],[d*214,469,93],[d*268,576,-18,.11]],13,gold,5,12)
    b.cord([[d*17,-63,203],[d*39,-119,214],[d*33,-176,201,.15]],6,fire)
    for(let i=0;i<5;i++){
      const x=d*(113+i*16)
      b.cord([[x,136,209],[x*1.22,17,226],[x*1.26,-168,214],[x*1.48,-378-i*29,114,.06]],9+i*2,i%3?jet:linen,5,9)
    }
    b.cord([[d*38,12,213],[d*41,-27,208],[d*31,-76,191,.01]],3,gold)
  }
  const arms=sides.map(d=>{
    const upper=joint(trunk,d*211,356,11)
    drape(b,[[-419,142,123],[-277,111,117],[-57,97,109],[32,112,104],[105,0,0]],'#412636',rand,20)
    const elbow=joint(upper,0,-313,0)
    b.body([[-371,34,31],[-293,45,39],[-97,65,58],[12,74,69]],linen,16)
    for(let i=0;i<5;i++)b.body([[-313+i*27,61,57],[-296+i*27,61,57]],gold,12)
    const wrist=joint(elbow,0,-358,0)
    hand(b,d,1.23)
    return {upper,elbow,wrist,d}
  })
  return (t,hit)=>{
    trunk.position.y=1292+103*sin(2.11*t)+98*hit
    trunk.rotation.set(.11-.43*hit,.16*sin(t*.92),.082*sin(t*1.77))
    hood.rotation.set(.179*sin(t*2),-.175*sin(t*.92),.24*cos(1.2*t))
    wings.forEach((wing,i)=>wing.rotation.set(-.16+.09*sin(3*t),sides[i]*(.44+.59*sin(4*t)+.46*hit),sides[i]*.11*cos(4*t)))
    trails.forEach((bone,i)=>bone.rotation.set(.14*sin(3*t+i)+.16,0,.12*cos(2*t+i)))
    for(const {upper,elbow,wrist,d} of arms){
      upper.rotation.set(-.33-.17*sin(t*2+d),0,d*(.68+.33*sin(t*2)))
      elbow.rotation.set(-1.47-.36*cos(2*t+d),-.31*d,-.14*d)
      wrist.rotation.set(-.77+.14*cos(2*t),d*.14,.19*sin(t+d))
    }
  }
}
