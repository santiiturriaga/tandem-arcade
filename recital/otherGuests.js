import * as T from 'three'
import {Batch,clamp,group,mix,random,TAU} from '../mystery/world/castKit.js'
import {radial,sides,surface} from '../mystery/world/noirKit.js'

const {sin,cos,PI,abs,max,exp,sqrt}=Math
const gold='#b38e5a',silk='#373346',ink='#0b0a13',ash='#a39788'

function pins(parent,draw){
  const b=new Batch()
  for(const s of sides)draw(b,s)
  b.mesh(parent,new T.MeshBasicMaterial({vertexColors:true}))
}

function mourner(rig,mat,rand){
  const body=group(rig),hood=group(body,0,211,65),limbs=[]
  const cloth=new Batch(),veil=new Batch()
  // Independent strips of the train split below the waist. Two travelling
  // waves displace the hem, leaving the collar fixed to the shoulders.
  for(let i=0;i<27;i++){
    const a=(i+.5)*TAU/27,drop=1180+rand()*391-294*cos(a)**4*max(0,cos(a))
    const width=.9+rand()*.26,rip=rand()*.45
    cloth.grid(6,16,(u,v)=>{
      const t=(u-.5)*2,q=v*v,f=a+t*.126*width*(1-.87*v**5)
      const fold=sin(PI*t+.65+v*3)+.42*cos(5*t-v*5)
      const shoulder=exp(-(((v-.091)/.078)**2))
      const r=151+123*shoulder+191*q+fold*(11+28*v)
      const x=r*sin(f)+q*(72*sin(3*a+v*3)+30*sin(8*v+a*3)-71)
      const y=130-v*drop+q*q*(74*t+171*abs(t+rip))+shoulder*42
      const z=(r*.66+40)*cos(f)-q*436+49*(1-v)
      const wave=h=>[x+q*94*sin(6*v+a+h),y+q*38*cos(4*v+2*a+h),z+q*58*cos(6*v+a+h)]
      return [x,y,z,i%4?silk:'#464054',(.72+.31*fold)*(.46+.54*v),0,0,wave(0),wave(PI/2)]
    })
  }
  // Layers of tarnished chain are pinned to the front of the mantle.
  for(const s of sides){
    for(let k=0;k<3;k++){
      const chain=[]
      for(let j=0;j<=19;j++){
        const u=j/19,x=u*(221-9*k),y=-137+165*u-(89+35*k)*sin(PI*u)
        const z=235-89*u**3+9*k
        chain.push([s*x,y,z])
        if(k===2&&j%3===0)cloth.gem(s*x,y-4,z,5,10,5,ash)
      }
      cloth.cord(chain,2.6,k===1?'#78604c':gold,5,22)
    }
  }
  cloth.gem(0,-134,248,25,43,12,gold,10,6)
  cloth.gem(0,-134,258,18,33,8,'#402036',10,5)
  cloth.cord([[0,-164,248],[0,-278,239],[0,-375,207,.2]],3,gold)
  cloth.gem(0,-339,218,11,26,8,ash)
  const train=cloth.mesh(body,mat)
  // The hood opening is cut on a slant over a void behind the veil.
  veil.gem(0,1,31,139,184,126,'#030307',30,18)
  veil.grid(72,23,(u,v)=>{
    const a=(u-.5)*TAU,front=max(0,cos(a)),edge=1.82-1.09*front**2
    const d=max(0,2*v-1),b=edge*Math.min(1,2*v),fall=d*(1-front**2.1)
    const folds=12*sin(19*a+2*d)+5*cos(31*a-d)
    const x=(171+folds+fall*134)*sin(a)*sin(b)
    const y=218*cos(b)-fall*(528+46*sin(13*a))
    const z=(227+folds)*cos(a)*sin(b)+front**2*49-97*fall
    return [x,y,z,v>.955?'#514754':silk,.91+.022*folds]
  },true)
  for(let i=-13;i<=13;i++){
    const x=i*8.7,h=121+rand()*133
    if(abs(abs(x)-37)<12)continue
    veil.cord([[x*.77,155,166],[x,96,199],[x*1.06,1,189],[x*1.19,-h,143,.13]],
      .95+rand()*1.45,i%4?'#393041':'#877560',4,9)
  }
  // Bent rays and a broken filigree arc behind the cowl.
  for(let i=-10;i<=10;i++){
    const a=i*.157,r=310+(i%2?0:77)+rand()*33
    const spoke=(d,w)=>[sin(a)*d,cos(a)*d-45,-98-d*.18,w]
    veil.cord([spoke(102,1.7),spoke(262,.59),spoke(r-49,1.06),spoke(r,.01)],8,i%2?'#736453':gold,6,8)
    if(i<10&&i!==-6&&i!==8)veil.cord([spoke(267),[267*sin(a+.157),267*cos(a+.157)-45,-146]],3,gold,5,2)
  }
  veil.mesh(hood,mat)
  pins(hood,(b,s)=>{
    b.gem(40*s,14,162,11,7.5,4,'#8fdfed',11,7,s*.14)
    b.gem(40*s,14,166,2.8,8,2,'#fbffff')
  })
  for(const s of sides){
    const arm=group(body,s*214,-5,7),elbow=group(arm,0,-456,0),wrist=group(elbow,0,-458,0)
    const sleeve=new Batch(),forearm=new Batch(),hand=new Batch()
    sleeve.body([[-499,69,68],[-384,64,61],[-207,74,77],[-86,93,91],[3,100,95],[62,60,55],[81,1,1]],silk,32,
      (p,a,v)=>{
        const fold=sin(11*a+3*v)
        p[1]-=(1-v)**4*(51+51*sin(9*a)+133*max(0,-cos(a)))
        p[0]+=fold*10*sin(a);p[2]+=fold*10*cos(a);p[4]=.78+.26*fold
        return p
      })
    forearm.body([[-493,26,23],[-436,31,28],[-350,25,24],[-201,36,33],[-115,53,51],[-27,46,45],[41,35,33]],'#5c5153',14)
    for(let j=-1;j<=1;j++)forearm.cord([[j*24,-43,29,.1],[j*27,-129,42],[j*11,-412,24,.3]],4,ash)
    for(const h of [-407,-422,-446])forearm.body([[h,33,31],[h+6,34,32]],gold,14)
    hand.body([[-148,43,15],[-121,59,23],[-76,52,28],[-18,32,24],[9,29,24]],ash,14)
    for(let j=0;j<5;j++){
      const x=s*(j?(j-2.45)*30:-35),y=j?-125:-51,l=[144,239,272,222,179][j],d=j?x*.93:-88*s
      const tip=y-l,dx=x+d*.81
      hand.cord([[x*.34,0,17,.24],[x*.68,y*.62,22],[x,y,8,.66]],5,'#d1bfa3')
      hand.cord([[x,y+21,1,1.4],[x+d*.41,y-l*.29,17],[x+d*.93,y-l*.64,4,.88],
        [dx,tip+31,-41,.71],[dx*.9,tip,-65,.42]],11,ash,7,12)
      hand.gem(x+d*.93,y-l*.64,4,11,14,12,'#756860')
      hand.cord([[dx,tip+34,-38],[dx*.9,tip,-65,.68],[dx*.77,tip-14,-106,.01]],8,ink,6,7)
    }
    sleeve.mesh(arm,mat);forearm.mesh(elbow,mat);hand.mesh(wrist,mat)
    limbs.push({s,arm,elbow,wrist})
  }
  return (t,attack,pace,mask,reduced)=>{
    const drift=reduced?.26:1,h=sin(1.8*t)*drift,wind=2.7*t
    body.position.set(49*h,1590+52*h-179*attack,0)
    body.rotation.set(.09*pace+.27*attack,.08*h,.048*h)
    hood.rotation.set(.09-.17*attack,.17*cos(t),-.13+.21*sin(t*1.63)*drift)
    train.morphTargetInfluences[0]=sin(wind)*drift
    train.morphTargetInfluences[1]=cos(wind)*drift
    for(const {s,arm,elbow,wrist} of limbs){
      const reach=.5+.5*s*sin(2.18*t)*drift
      arm.rotation.set(-.44-.45*reach-.83*attack,0,s*(.57+.17*h))
      elbow.rotation.set(-.54-.26*reach-.19*attack,0,-s*(.41+.28*attack))
      wrist.rotation.set(.39+.22*h-.31*attack,s*.37,s*(.41-.38*reach))
    }
  }
}

// A warped ivory theatre face. Deep eye cups and an upturned mouth are
// sculpted into the same surface as the ridges of the nose and cheeks.
function grin(head,mat,rand){
  const b=new Batch(),fall=(x,w)=>exp(-((x/w)**2))
  b.grid(96,64,(u,v)=>{
    const a=(u-.5)*TAU,h=PI*(v-.5),y=187*sin(h),f=max(0,cos(a))
    const x=sin(a)*cos(h)*(149+22*sin(h)),l=abs(x)
    const eye=fall(l-62,34)*fall(y-32+x*.074,26)
    const brow=fall(l-68,38)*fall(y-67+14*sin(l*.045),10)
    const cheek=fall(l-87,33)*fall(y+13,18)
    const nose=fall(x,17)*fall(y+6,44)
    const nostril=fall(l-15,6)*fall(y+31,5)
    const g=clamp(1-(x/103)**2),lip=y+90-.0058*x*x+.089*x
    const mouth=clamp((22*g+6-abs(lip))*.27)*clamp((105-l)*.22)
    const edge=fall(abs(lip)-22*g-7,6)*clamp((107-l)*.13)
    const stain=fall(l-62+.16*y,17)*fall(y+15,54)*(.48+.41*cos(l*1.2))
    const z=125*cos(a)*cos(h)+f*(51*nose-52*eye+16*brow+19*cheek-11*nostril-39*mouth+9*edge)
    const dark=clamp(f*(3.4*eye+.71*stain+.51*edge+nostril+2.8*mouth))
    return [x,y,z,mix('#e6d7b8','#09070b',dark),(.77+.24*rand())*(.49+.51*f)]
  },true,true)
  for(let i=-8;i<=8;i++){
    const x=i*10.9,g=1-(x/103)**2,y=-90+.0058*x*x-.089*x
    for(const s of sides){
      const y0=y+s*(22*g+3),z=125*sqrt(max(.01,1-(y0/187)**2-(x/(149+.118*y0))**2))
      const length=(9+rand()*14)*g
      b.cord([[x,y0,z+2],[x*.98,y0-s*length*.52,z+6,.74],[x*.97,y0-s*length,z+4,.05]],5,'#c7b283',6,5)
    }
  }
  for(const s of sides){
    b.gem(s*62,32-s*4,75,28,19,18,'#07060b',16,9,-s*.26)
    for(let i=0;i<24;i++){
      const a=rand()*2.31,r=rand()*87,l=147+rand()*264
      const x=146*sin(a)*s,y=179*cos(a)
      b.cord([[x*.73,y*.76,0],[x,y,r*.31],[x*1.2,y*1.14-38,-86],[x*1.37,y-116,-l,.04]],
        2+rand()*7,i%5?'#262029':'#493939',4,9)
    }
  }
  b.mesh(head,mat)
  pins(head,(p,s)=>{
    p.gem(s*61,32-s*4,95,8,9,5,'#e48a38',12,7)
    p.gem(s*61,32-s*4,100,2,7,2,ink)
    p.gem(s*61-3,36-s*4,100,2,2,2,'#ffecd2')
  })
}

function crawler(rig,mat,rand){
  const body=group(rig),head=group(body,0,119,321),shell=new Batch(),legs=[]
  shell.gem(0,14,-74,202,179,447,'#211c26',28,17)
  for(let j=0;j<10;j++){
    const z=282-77*j,w=193-2.83*(j-4)**2
    shell.gem(0,69,z,w,147-2*(j-4)**2,76,'#46383a',18,11)
    shell.cord([[0,162,z],[0,224,z-11,.71],[0,251,z-43,.04]],16,ash,7)
    for(const s of sides)shell.cord([[0,196,z],[s*w*.78,145,z-11],[s*w,51,z-19],[s*w*.63,-57,z+24,.06]],12,'#867469',7,11)
  }
  shell.mesh(body,mat)
  grin(head,mat,rand)
  // Each leg has a fixed length upper and lower section. The knee swings
  // out from the hip-foot line, with the outer pairs reaching fore and aft.
  const up=new T.Vector3(0,1,0),axis=new T.Vector3(),out=new T.Vector3(),knee=new T.Vector3()
  function bone(mesh,start,end){
    mesh.position.copy(start)
    mesh.quaternion.setFromUnitVectors(up,axis.subVectors(end,start).normalize())
  }
  for(const s of sides)for(let j=0;j<4;j++){
    const hip=new T.Vector3(),foot=new T.Vector3()
    const a=new Batch(),b=new Batch(),length=437-j*11,shin=662-j*14
    a.body([[-21,26,26],[13,52,52],[98,47,44],[length*.67,24,23],[length-22,34,32],[length,29,31]],'#695453',11)
    a.gem(0,length,0,45,48,45,'#29202b',12,7)
    a.cord([[0,27,41],[0,99,45],[0,length*.65,22],[0,length,34,.2]],7,ash)
    b.body([[0,35,35],[44,36,37],[136,29,31],[shin*.71,17,16],[shin-44,12,13],[shin,2,2]],'#39303b',12,
      (p,a,v)=>{p[4]=.94+.39*cos(5*a)-.47*v;return p})
    for(const h of [44,62,97])b.body([[h,39,39],[h+7,38,38]],gold,12)
    for(let i=1;i<=4;i++){
      const h=106*i
      b.cord([[0,h,12],[0,h+39,45,.64],[0,h+52,61,.01]],12,'#968471',6,5)
    }
    legs.push({s,j,hip,foot,length,shin,thigh:a.mesh(rig,mat),calf:b.mesh(rig,mat)})
  }
  return (t,attack,pace,mask,reduced)=>{
    const gait=10.1*t,drift=reduced?.2:1,breath=sin(3.3*t)
    const sway=pace*sin(gait)*drift,rise=attack*attack
    body.position.set(31*sway,394+16*breath+19*abs(sway)+195*rise,0)
    body.rotation.set(-.15-.45*rise,.061*sway,-.076*sway)
    body.updateMatrix()
    head.rotation.set(-.23+.14*rise+.067*breath,-.11*sway,.27+.49*sin(2*t)*drift+.68*attack,'YXZ')
    head.scale.setScalar(1.25)
    for(const {s,j,hip,foot,length,shin,thigh,calf} of legs){
      const phase=gait+j*2.73+(s<0?PI:0),lift=max(0,cos(phase))*pace
      hip.set(s*137,7,211-145*j).applyMatrix4(body.matrix)
      foot.set(s*(j===0||j===3?492:692),14+143*lift+(j===0?320*rise:0),
        676-j*449+149*sin(phase)*pace)
      axis.subVectors(foot,hip)
      const dist=axis.length(),along=(dist*dist+length*length-shin*shin)/(2*dist)
      axis.normalize()
      out.set(s*.76,1,.52-j*.34)
      out.addScaledVector(axis,-out.dot(axis)).normalize()
      knee.copy(hip).addScaledVector(axis,along).addScaledVector(out,sqrt(max(0,length*length-along*along)))
      bone(thigh,hip,knee);bone(calf,knee,foot)
    }
  }
}

export function createOtherGuest(kind){
  const root=new T.Group(),rig=group(root),low=kind===2
  rig.scale.setScalar(.001)
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:23,specular:low?0x161316:0x090810})
  const pose=(low?crawler:mourner)(rig,mat,random(1943))
  const shadow=new T.Mesh(new T.PlaneGeometry(low?1.94:1.31,low?1.88:1.14),new T.MeshBasicMaterial({
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#030307ef'],[.44,'#030307aa'],[1,'#03030700']])),
    transparent:true,depthWrite:false,opacity:low?.89:.56
  }))
  shadow.rotation.x=-PI/2
  shadow.position.y=.028
  root.add(shadow)
  function animate(t,attack=0,pace=0,mask=0,reduced=false){
    pose(t,attack,pace,mask,reduced)
  }
  animate(0)
  return {root,animate}
}
