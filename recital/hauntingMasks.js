import * as T from 'three'
import {noise,oval,surface} from '../mystery/world/noirKit.js'
import {Batch,clamp,group,lerp,mix,random,sample} from '../mystery/world/castKit.js'

const {sin,cos,PI,abs,max,exp}=Math
const tau=2*PI,sides=[-1,1]
const fall=(a,b)=>exp(-((a/b)**2))

function material(specular=0x121114,map=null){
  return new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,shininess:27,specular})
}

// A single UV plate for all four porcelain masks. Chips and crazing are
// painted in head space before the jaw opens, so they follow its motion.
function porcelain(){
  const rand=random(233)
  return surface(768,768,(c,w,h)=>{
    c.fillStyle='#f6f4ed'
    c.fillRect(0,0,w,h)
    c.translate(w/2,h/2)
    c.scale(2.8,-2.8)
    for(let j=0;j<3300;j++){
      const r=.15+rand()**4*3.2
      oval(c,rand()*170-85,rand()*260-130,r,r*(.3+rand()),'#331f231b',rand()*PI)
    }
    for(const d of sides)for(let j=0;j<29;j++){
      const x=d*(21+rand()*28),y=4+rand()*9
      const h=13+rand()**2*56
      oval(c,x,y-h/2,.16+rand()*.73,h/2,'#211a21ae',d*.075)
    }
    function crack(x,y,angle,length,width){
      for(let j=0;j<length;j++){
        const r=.5+rand()*4
        angle+=rand()*1.41-.71
        const a=x+r*sin(angle),b=y-r*cos(angle)
        c.strokeStyle='#1c1213ad'
        c.lineWidth=width
        c.beginPath()
        c.moveTo(x,y)
        c.lineTo(a,b)
        c.stroke()
        if(width>.26&&rand()<.25)crack(x,y,angle+1.11,6,width*.54)
        x=a
        y=b
      }
    }
    for(let j=0;j<54;j++)crack(rand()*154-77,rand()*210-85,rand()*tau,13,.15+.47*rand())
    noise(c,w,h,rand,29)
    c.fillStyle='#fff'
    c.fillRect(-138,129,9,9)
  })
}

// Two halves share a toothless mouth seam. As the chin lowers, the black
// stitches pull taut and the edges of the cheeks stretch with it.
function shroud(parent,rand,choir,plate){
  const head=group(parent),skin=new Batch(),locks=new Batch(),glints=new Batch()
  const rows=[[-133,1,1,43],[-129,19,36,30],[-114,38,58,13],[-80,55,73,2],
    [-38,66,84,0],[-20,77,91,-3],[6,78,99,-9],[38,81,98,-8],[69,76,92,-8],
    [100,62,73,-8],[119,40,46,-6],[126,15,21,-5],[128,0,0,-6]]
  const bone=choir?'#937955':'#d8d2bc'
  function shape(a,y){
    const [,w,r,o]=sample(rows,y),x=sin(a)*w,l=abs(x)
    const socket=fall(l-33,19)*fall(y-3,16)
    const f=max(0,cos(a))
    const ridge=fall(x,10)*(24*fall(y+17,22)+5*fall(y-6,36))
    const nose=fall(y+28,6)*(12*fall(l-10,7)-7*fall(l-9,3))
    const hollow=fall(l-45,15)*fall(y+54,22)
    const pleat=fall(l-24+(y+47)*.398,2.5)*fall(y+46,19)
    const cheek=12*fall(l-47,19)*fall(y+21,11)
    const brow=11*fall(l-31,20)*fall(y-24+x*.04,7)
    const z=o+r*cos(a)+f*(ridge+nose+cheek+brow-32*socket-17*hollow-6*pleat)
    const streak=fall(l-33,13)*fall(y+27,28)*(.56+.35*sin(x*1.9)+.08*sin(x*4))
    const shade=clamp(f*(2.33*socket+.54*streak+.73*hollow+.38*pleat+.63*fall(y+30,4)*fall(l-9,5)))
    return {x,y,z,shade}
  }
  function lip(a,lower,open){
    const u=sin(a),width=clamp(1-(u/.695)**2)*max(0,cos(a))
    return -58+u*6+u*u*4+(lower?-1:1)*width*(3+open*(lower?48:9))+sin(a*42)*.57
  }
  function edge(a,lower,d,open){
    const y=lerp(lip(a,lower,0),lower?-133:128,d),p=shape(a,y)
    const shift=lerp(lip(a,lower,open)-lip(a,lower,0),lower?-29*open:0,lower?d:clamp(d*7))
    const rim=fall(y-lip(a,lower,0),4)*clamp(1-(a/.85)**6)
    const z=p.z+4*rim+sin(a*109)*rim*.59
    return [p.x,y+shift,z-(lower?8*open*max(0,cos(a)):0),clamp(.88*rim+p.shade)]
  }
  for(const lower of [false,true]){
    skin.grid(96,lower?25:60,(u,v)=>{
      const a=tau*(u-.5),q=lower?1-v:v
      const p=edge(a,lower,q,0),end=edge(a,lower,q,1)
      const c=mix(bone,'#08060a',1-(1-p[3])**2.4)
      return [p[0],p[1],p[2],c,(.68+rand()*.32)*(.72+.28*cos(a)),.5+p[0]*2.8/768,.5+p[1]*2.8/768,end]
    },true)
  }
  skin.grid(44,8,(u,v)=>{
    const a=(u-.5)*1.63
    function inside(open){
      const top=edge(a,false,0,open),bottom=edge(a,true,0,open)
      return [top[0],lerp(bottom[1],top[1],v),lerp(bottom[2],top[2],v)-21*sin(v*PI)]
    }
    return [...inside(0),'#030205',1,0,0,inside(1)]
  })
  for(let j=-7;j<=7;j++){
    const a=j*.09+.039*rand(),b=a+(choir?.03:(j%2?.148:-.131))+.045*rand()
    const sag=rand()*6
    skin.grid(5,7,(u,v)=>{
      function stitch(open){
        const hi=edge(a,false,.029,open),lo=edge(b,true,.072,open)
        return [lerp(lo[0],hi[0],v)+.75*sin(tau*u),lerp(lo[1],hi[1],v),
          lerp(lo[2],hi[2],v)-1.5+.77*cos(tau*u)+sin(PI*v)**.55*(8+sag*(1-open))]
      }
      return [...stitch(0),choir?'#ebce95':'#45362d',.96,0,0,stitch(1)]
    },true)
  }
  for(const s of sides){
    // Deep sockets, with wet edges and a pin of reflected light.
    skin.gem(s*32,3,54,18,12,12,'#050507',20,9,s*.16)
    glints.gem(s*31,3,66,2.7,2.6,1.3,choir?'#efae59':'#b7bfbe',14,8)
    glints.gem(s*31,3,67.2,1.46,1.86,.66,'#0c1016',12,7)
    glints.gem(s*31-1.55,4.1,67.7,.73,.67,.4,'#fffafe')
    // Thin fissures follow the surface across the brow.
    for(let i=0;i<12;i++){
      let a=s*(.17+.66*rand()),y=12+rand()*53
      const run=[]
      for(let n=0;n<9;n++){
        const p=shape(a,y)
        run.push([p.x,y,p.z+.3,1-.11*n])
        a+=rand()*.079-.043
        y+=2+rand()*5
      }
      skin.cord(run,.28+rand()*.65,'#53443d',3,11)
    }
  }
  // A widow's cowl, falling in weighted folds beyond the shoulders.
  locks.grid(68,24,(u,v)=>{
    const a=(u-.5)*tau,front=max(0,cos(a)),arc=1.73-front**3*.96
    const b=arc*clamp(v*2),drop=max(0,v*2-1)
    const fold=7*sin(25*a+drop*1.4)+4*cos(38*a-drop*2)
    const x=(97+fold+drop*111)*sin(a)*sin(b)
    const y=147*cos(b)-drop*(597+22*sin(18*a))*(1-front**6)
    const z=(124+fold)*cos(a)*sin(b)-14-drop*94
    return [x,y,z,choir?'#42332c':'#1c1b22',.93+.034*fold]
  },true)
  for(const s of sides)for(let j=0;j<65;j++){
    const r=rand(),x=33+rand()*60,l=145+rand()*340
    const trail=[
      [s*18,138,9,.23],[s*x*.66,111,84],[s*x,61,99-22*r],
      [s*(x*.67+34),-19,98-37*r],[s*(x*.69+39),-l*.36,97-42*r],
      [s*(x+54),-l*.7,90-66*r],[s*(73+x),-l,29-r*86,.04]]
    locks.cord(trail,j%5===0?3.5+r*6:.36+r*.68,j%8?'#141219':'#474041',j%5?3:6,14)
  }
  const mesh=skin.mesh(head,material(0x09080a,plate))
  const hair=locks.mesh(head,material())
  glints.mesh(head,new T.MeshBasicMaterial({vertexColors:true}))
  return {head,animate(t,open){
    mesh.morphTargetInfluences[0]=open
    hair.rotation.z=.034*sin(t*3.1)+.068*open
    hair.rotation.x=.036*sin(t*2.4)-.058*open
  }}
}

// A nest of articulated digits enclosing a second, vertical set of jaws.
// The outer joints turn away from the opening as the two rows spread.
function hollow(parent,rand){
  const head=group(parent),throat=new Batch(),paws=[]
  throat.gem(0,-19,-48,99,141,83,'#100e14',30,19)
  function rim(a,spread,depth=0){
    const wave=1+.052*sin(5*a)+.03*sin(11*a)
    return [sin(a)*(32+36*spread-depth*.38)*wave,-22+cos(a)*(98+15*spread-depth*.66)*wave,
      99+13*cos(a)-depth+8*sin(4*a)]
  }
  throat.grid(84,16,(u,v)=>{
    const a=u*tau
    function funnel(open){
      const p=rim(a,open)
      return [p[0]*v,p[1]*v-22*(1-v),p[2]-(1-v)*65]
    }
    return [...funnel(0),v>.94?'#635349':'#040307',v,0,0,funnel(1)]
  },true)
  for(let ring=0;ring<2;ring++)for(let i=0;i<39;i++){
    const a=(i+ring*.5)*tau/39,r=3.4+rand()*2.3
    const depth=ring*15+rand()*4,length=(ring?9:17)+rand()*17
    const tilt=rand()*.17-.1
    throat.grid(7,6,(u,v)=>{
      function tooth(open){
        const p=rim(a,open,depth),radius=r*(1-v)**.71
        const dx=radius*cos(tau*u)+tilt*v*length
        const gap=(length+open*5)*v*(.54+.46*abs(cos(a)))
        return [p[0]-gap*sin(a)+dx*cos(a),p[1]-gap*cos(a)-dx*sin(a),
          p[2]+radius*sin(tau*u)+9*sin(v*PI)+v*(11-18*ring)]
      }
      return [...tooth(0),ring?'#918876':'#e6d8af',.24+v*.75,0,0,tooth(1)]
    },true)
  }
  const mouth=throat.mesh(head,material(0x020102))
  for(const d of sides)for(let j=0;j<3;j++){
    const paw=group(head,d*(71-20*abs(j-1)),(1-j)*86-22,-12),b=new Batch()
    for(let i=-2;i<=2;i++){
      const h=(.87+.21*rand()),x=i*17
      const path=[[x*.34,-14,-22,1.7],[x*.81,1,15,1.3],[x,8,55*h],
        [x*1.24,5,87*h,.88],[x*1.33,-3,120*h,.66],[x*1.21,-18,137*h,.47]]
      b.cord(path,8.9,'#70685c',9,18)
      for(const n of [2,3,4]){
        const [x,y,z]=path[n]
        b.gem(x,y,z,9.3-n*.41,10-n*.6,10,'#96856d',10,7)
        b.cord([[x-5,y+5,z],[x,y+10-n*.5,z-2],[x+6,y+4,z]],.93,'#302524',4,6)
      }
      const [a,y,z]=path[5]
      b.cord([[a,y+7,z-7,.66],[a,y,z],[a*.92,y-14,z+7,.41],[a*.78,y-24,z+8,.012]],5.4,'#d3c09f',8,10)
    }
    b.mesh(paw,material())
    paws.push({paw,d,j})
  }
  return {head,animate(t,open){
    mouth.morphTargetInfluences[0]=open
    for(const {paw,d,j} of paws){
      const wave=sin(5*t+j+d)
      paw.rotation.set((1-j)*(.35-.64*open)+.09*wave,
        d*(-.26+.63*open+.056*sin(t*4+j)),d*(-PI/2+(j-1)*.61+.09*wave),'ZXY')
    }
  }}
}

export function vestments(head,spine){
  const rand=random(8077),plate=porcelain(),veil=shroud(head,rand,false,plate),mouth=hollow(head,rand)
  const chorus=shroud(head,rand,true,plate)
  const singers=sides.map(d=>{
    const mask=chorus.head.clone()
    head.add(mask)
    mask.scale.setScalar(.81)
    return {mask,d}
  })
  const mantle=new Batch(),folds=group(spine)
  mantle.body([[-825,396,244,-108],[-608,313,218,-81],[-258,243,179,-55],
    [42,198,158,-24],[365,191,151,5],[511,267,162,4],[637,273,136,4],
    [699,175,127,37],[748,104,101,62],[806,68,75,81]],'#25242b',64,(p,a,v)=>{
    const fold=sin(23*a+v*2.7)+.65*sin(12*a-2*v)
    p[0]+=fold*19*sin(a)
    p[2]+=fold*19*cos(a)
    p[1]+=(31+31*sin(a*18))*(1-v)**6
    p[4]=.9+fold*.28
    return p
  })
  mantle.mesh(folds,material())
  return (kind,t,open,lean)=>{
    const widow=kind===1||kind===4,many=kind===3
    veil.head.visible=widow
    mouth.head.visible=kind===2
    chorus.head.visible=many
    folds.visible=kind!==0
    folds.rotation.x=-lean*.095
    folds.rotation.z=.023*sin(t*2)
    if(widow)veil.animate(t,open)
    if(kind===2)mouth.animate(t,open)
    if(many)chorus.animate(t,open)
    for(const {mask,d} of singers){
      mask.visible=many
      if(!many)continue
      mask.position.set(d*(143+26*open),-30+d*21*sin(3*t),9+11*open)
      mask.rotation.set(-.12+.14*cos(3*t+d),-d*(.39+.13*open),d*(.18+.26*open))
      mask.children[0].morphTargetInfluences[0]=.29+.63*sin(t*6+d)**2
    }
  }
}
