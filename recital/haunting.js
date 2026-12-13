import * as T from 'three'
import {atelier,sides} from '../mystery/world/noirKit.js'
import {hauntSpots} from './hauntSpots.js'

const {sin,cos,PI,max,min,abs}=Math
const ebony=0x301a1b,oak=0x854128,brass=0xd4a252,gilt=0xffd894
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const covers=[0x703127,0x184749,0x9d4230,0x223042,0x703440,0x324d47,0x805026]
const hits=[.68,.79,.94,1.14]

// Work in the fixture's local frame. All of the covers, leaves and foil
// stamping on any one falling ledger form a single rigid body.
function fixture(kind,stock,k){
  const {box,at,ball,rod,matte,wood,gold}=k
  const root=new T.Group()
  function joint(name,x=0,y=0,z=0){
    k.finish()
    const g=new T.Group()
    g.position.set(x,y,z)
    g.name=name
    g.add(...stock.children)
    root.add(g)
    return g
  }
  const books=kind==='books'
  const half=books?.49:.425
  box(0,.036,.023,half*2,.626,.048,ebony,wood)
  for(const d of sides){
    box(d*(half-.022),.035,.137,.046,.641,.262,oak,wood)
    box(d*(half-.022),.035,.271,.013,.613,.011,brass,gold)
    for(const j of [-1,1])box(0,.035+d*(.31+j*.019),.143,half*2+.087+j*.034,.039,.305+j*.024,j===d?ebony:oak,wood)
    box(0,.035+d*.302,.305,half*2+.076,.01,.009,brass,gold)
  }
  if(books){
    box(0,.093,.149,half*2,.035,.233,oak,wood)
    for(const d of sides){
      rod([d*.403,-.244,.232],[d*.403,-.454,.026],.016,brass,gold)
      box(d*.403,-.366,.016,.067,.184,.031,ebony,wood)
    }
    function ledger(i,h){
      const col=covers[i%7],w=.056
      box(0,0,-.008,w-.008,h-.013,.174,0xe5c997)
      for(const d of sides){
        box(d*.026,0,0,.006,h,.194,col)
        box(0,d*h*.358,.098,w,.008,.004,brass)
        box(0,d*h*.31,.098,w,.003,.004,gilt)
      }
      box(0,0,.09,w,h,.016,col)
      box(0,h*.129,.1,.044,.052,.004,ebony)
      for(let j=-1;j<=1;j++)box(0,h*.129+j*.01,.103,.032-abs(j)*.01,.003,.002,gilt)
      box(0,-h*.128,.101,.014,.014,.002,brass,matte,[0,0,PI/4])
    }
    for(let row=0;row<2;row++)for(let i=0;i<15;i++){
      if(!row&&[4,6,8,10].includes(i))continue
      const h=(row?.178:.315)-k.rnd()*.044
      at((i-7)*.059,(row?.111:-.254)+h/2,.16+.012*k.rnd(),0,()=>ledger(i+row*3,h))
    }
    joint('case')
    for(let i=0;i<4;i++){
      ledger(i*2+4,.316)
      joint('volume'+i)
    }
  }else{
    // The only thing in the cabinet is a pair of hands clinging to the lip.
    box(0,.033,.051,.763,.581,.01,0x05060a)
    box(0,-.078,.134,.77,.03,.183,ebony,wood)
    for(const d of sides){
      const x=d*.175
      ball(x,-.014,.151,.076,.079,.058,0x84705c)
      rod([x,.009,.15],[d*.23,.258,.073],.047,0x393030)
      for(let i=0;i<4;i++){
        const u=x+(i-1.5)*.031,h=-.16+.019*abs(i-1.2)
        k.pipe([[u,-.011,.179],[u,-.038,.233],[u+.005*d,-.087,.251],[u+.009*d,h,.236]],.013,0xb69978)
        ball(u+.009*d,h,.236,.012,.018,.012,0x73503d)
      }
    }
    joint('case')
    for(const d of sides){
      const x=-d*.186
      box(x,.035,0,.371,.567,.037,oak,wood)
      box(x,.035,.019,.315,.51,.018,ebony,wood)
      box(x,.035,.032,.287,.488,.015,0x19404a,wood)
      for(const q of sides){
        box(x+q*.134,.035,.047,.007,.471,.009,brass,gold)
        box(x,.035+q*.233,.047,.27,.007,.009,brass,gold)
        for(let i=0;i<3;i++)box(x+q*i*.031,.035,.05,.01,.35-i*.083,.011,brass,gold)
        box(0,.035+q*.171,.019,.024,.093,.024,brass,gold)
      }
      box(x,.035,.052,.11,.11,.016,ebony,wood,[0,0,PI/4])
      box(x,.035,.064,.086,.086,.013,brass,gold,[0,0,PI/4])
      ball(-d*.327,.036,.072,.023,.023,.029,gilt,gold)
      joint('leaf'+d,d*.374,0,.258)
    }
  }
  return root
}

function slide(book,i,t,height){
  const hit=hits[i],drop=hit-.54,dt=max(0,t-drop),bounce=max(0,t-hit)
  const a=ease(t,drop-.14,drop),f=min(1,dt/.54)
  const d=i%2?1:-1
  const push=.17*a+(.57+.219*i)*f+.097*min(1,bounce*5)
  const roll=d*(PI/2*(1-(1-f)**1.3)+.13*sin(24*bounce)*Math.exp(-14*bounce))
  const pitch=.09*a+(.93+i*.373)*PI*f-.09*f
  const x=(2*i-3)*.059+d*(.12+.052*i)*f
  book.rotation.set(pitch,-d*(.12+.14*i)*f,roll,'YZX')
  // Project the three rotating half extents onto gravity, so even the long
  // corners clear the floor when the book tumbles onto its cover.
  const floor=.019-height+.028*abs(sin(roll))+abs(cos(roll))*(.158*abs(cos(pitch))+.098*abs(sin(pitch)))
  const y=-.096-(height-.143)*f*f+.028*sin(PI*f)
  book.position.set(x,max(floor,y)+.07*abs(sin(16*bounce))*Math.exp(-10*bounce),.164+push)
}

function slam(leaf,d,t){
  const u=max(0,t-(d===1?.033:0))
  const crank=ease(u,0,.08)*.22+ease(u,.09,.51)*1.38
  const angle=crank*(1-ease(u,.636,.827))+.102*abs(sin(33*max(0,u-.827)))*Math.exp(-15*max(0,u-.827))
  leaf.rotation.y=d*(angle+.108*(ease(u,1.09,1.19)-ease(u,1.19,1.25)))
}

export function makeHaunting(scene,levelIndex){
  const templates={},events=[],stock=new T.Group(),k=atelier(stock,707)
  for(const [index,spot] of hauntSpots.entries()){
    if(spot.level!==levelIndex)continue
    const {x,y,z,yaw,kind}=spot
    const root=(templates[kind]??=fixture(kind,stock,k)).clone()
    root.position.set(x,y,z)
    root.rotation.y=yaw
    if(levelIndex===1)root.scale.x=.886
    scene.add(root)
    const parts=root.children.slice(1)
    const animate=kind==='books'?t=>parts.forEach((b,i)=>slide(b,i,t,root.position.y)):
      t=>parts.forEach((b,i)=>slam(b,sides[i],t))
    animate(0)
    events.push({index,animate,time:0})
  }
  return function update(s){
    const active=s.haunt?.index??-1
    for(const event of events){
      const time=event.index===active?min(2,s.haunt.time):s.seenHaunts?.includes(event.index)?2:0
      if(time===event.time)continue
      event.animate(time)
      event.time=time
    }
  }
}
