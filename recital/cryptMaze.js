import * as T from 'three'
import {PI,sides,tau} from '../mystery/world/noirKit.js'
import {cryptSites as sites,cryptWalls} from './cryptLayout.js'
import {ease,flat,half,ink,iron,brass,arch,candles} from './cryptKit.js'
import {skull,tomb,remains,cameraRelic} from './cryptRelics.js'

const {sin,cos,abs}=Math
function portal(k,lock,i){
  const {box,at,face,plane,rock,wall}=k
  const r=1.104,h=1.907,outer=1.402
  // Cut an actual arched opening through the wall. The voussoirs overlap
  // the curved spandrel slightly so there is no seam into the next vault.
  const outline=[[-1.413,4.028],[-1.413,h]]
  for(let j=0;j<=18;j++)outline.push([-outer*cos(j*PI/18),h+outer*sin(j*PI/18)])
  outline.push([1.413,h],[1.413,4.028])
  at(0,0,-.204,0,()=>face(outline,.408,0x6e675f,wall))
  for(const s of sides)for(let j=0;j<8;j++)
    box(s*1.681,.254+j*.5,0,.64,.494,.433,0x857d70,rock)
  arch(k,r,h,.339,.581)
  if(i%3!==0){
    const s=i%2?1:-1
    plane(s*.658,2.262,.32,.884,1.205,0xc5c0b7,k.web,[0,s<0?0:PI,0])
  }
  if(lock){
    for(const s of sides)candles(k,s*1.399,.034,.511,3)
    k.lightAt(0,1.41,.82,3.6,lock==='gate'?0xff6123:0xe9c879,1.5)
  }else if(i%4===0)candles(k,1.419,.036,.475,2)
}

function walls(k){
  const {at,plane,box,wall,rock,paving,shade,rnd}=k
  for(const [i,{x,z,side,open,lock}] of cryptWalls.entries()){
    at(x,0,z,side?half:0,()=>{
      if(open)portal(k,lock,i)
      else{
        box(0,1.974,0,3.989,4.126,.396,0x4b4239,rock)
        for(const s of sides){
          if((side&&abs(x)===14&&x*s>0)||(!side&&(z===416&&s>0||z===396&&s<0)))continue
          at(0,0,.217*s,s<0?PI:0,()=>{
            plane(0,2,0,4.012,4.047,0xa59d89,wall,null,1,1,10,10)
            box(0,.103,.031,4,.205,.106,0x615e57,rock)
            box(0,3.175,.054,4,.139,.152,0x928776,rock)
            if((i+s)%4===0||(z===410&&x===2))tomb(k,i+(s<0?1:0))
            else if(rnd()<.21)candles(k,-1.084,.013,.274,2)
            if(rnd()<.27)plane(-1.343,2.513,.18,1.353,1.247,0xbbbfc4,k.web)
            for(let r=0;r<3;r++){
              const b=.054+rnd()*.174
              box((rnd()-.5)*3.3,b*.24,.136+rnd()*.182,b,.61*b,.88*b,0x726d60,rock,[0,rnd()*PI,.33])
            }
          })
        }
      }
      shade(0,0,5.42,1.47,.007)
    })
  }
  for(let x=-14;x<=14;x+=4)for(let z=396;z<=416;z+=4){
    for(let j=0;j<7;j++)box(x,.286+j*.569,z,.601,.563,.611,0x887a6f,rock)
    for(const y of [.251,3.076,3.34])box(x,y,z,.738,y===.251?.5:.167,.737,0x706b5d,rock)
    shade(x,z,1.93,1.94,.011)
  }
  plane(0,0,406,28,20,0x827b72,paving,flat,8.75,6.25,84,60)
  plane(0,3.833,406,28,20,0x625d55,wall,[half,0,0],7,5,28,20)
  for(const [x,z,a,full] of [
    [-1.44,410.18,half,true],[-5.86,412.64,.056],[-8.42,414.95,.48,true],
    [-11.26,411.16,.18],[-9.38,406.71,1.38,true],[-4.55,404.82,-.45],
    [1.26,406.34,1.641,true],[6.68,404.89,1.221],[11.52,408.81,.57,true],
    [-2.42,400.92,.17],[4.92,403.05,.28,true],[9.264,398.57,1.614],[.74,399.16,.35,true]
  ])remains(k,x,z,a,full)
  for(const [x,z] of [[0,411.73],[-8,409.69],[.22,406.2],[8,399.83],[.38,398.09],[10.43,409.55],[-11.44,401.5]])
    k.lightAt(x,2.47,z,4.58,0x5685ae,.89)
}

function gate(k){
  const {box,rod,ball,ring,rock,gold,at,halo,basic}=k
  // A separate rising portcullis, weighted with three bronze scutcheons.
  for(let i=-5;i<=5;i++){
    const x=i*.2,h=1.918+Math.sqrt(1.198-x*x)
    box(x,h/2,0,.099,h,.133,iron,gold)
    for(const y of [.375,1.157,1.924])ball(x,y,.115,.033,.033,.021,brass,gold,6)
  }
  for(const y of [.172,.383,1.101,1.978,2.151]){
    box(0,y,0,2.249,.126,.182,0x514139,gold)
    box(0,y+.021,.101,2.227,.045,.033,brass,gold)
  }
  for(let i=-1;i<=1;i++)at(i*.656,1.529+(i?0:.185),.133,0,()=>{
    box(0,0,0,.586,.692,.134,0x342821,rock)
    ring(0,0,.086,.29,.033,brass,gold,null,tau,24,6)
    for(let n=0;n<12;n++)ball(.251*sin(n*PI/6),.251*cos(n*PI/6),.087,.024,.024,.024,brass,gold,5)
    skull(k,0,-.174,.111,1.454,0,true)
    ball(0,-.087,.301,.045,.045,.008,0x0b090a)
    box(0,-.136,.302,.046,.105,.014,0x0e0c0d)
    for(const s of sides){
      ball(s*.058,.011,.262,.013,.012,.013,0xff8541,basic,6)
      halo(s*.058,.014,.288,.236,.225,0xff391b,.57)
    }
  })
  for(const s of sides)rod([s*1.06,.556,.036],[0,1.012,.036],.055,brass,gold)
  k.lightAt(0,1.894,397.24,3.25,0xff9955,2.1)
  return k.flush('Three skulls',0,0,396)
}

function pressure(k){
  const {box,rod,ring,gold,cyl,ball,rock}=k
  for(let j=-4;j<=4;j++){
    const h=1.94+Math.sqrt(1.24-(j*.228)**2)
    box(j*.228,h/2,0,.087,h,.114,0x59575a,gold)
  }
  for(const y of [.11,.359,1.689,1.92]){
    box(0,y,0,2.293,.11,.127,iron,gold)
    for(const s of sides)for(let i=1;i<=4;i++)ball(.228*i*s,y,.068,.025,.027,.015,brass,gold,6)
  }
  for(const s of sides)rod([s*1.092,1.69,.08],[0,.367,.08],.035,brass,gold)
  const bars=k.flush('Counterweight grille',0,0,404)
  cyl(0,.071,0,.589,.122,0x9b743f,gold,24,.571)
  cyl(0,.134,0,.458,.027,0x525256,rock,24)
  for(const r of [.411,.336,.268])ring(0,.15,0,r,.013,brass,gold,flat,tau,24,5)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(.487*sin(a),.142,.487*cos(a),.064,.027,.057,0xffc456,k.basic,[0,a,0])
  }
  k.lightAt(0,1,405.8,3.1,0xffaf58,2.86)
  const plate=k.flush('Balance plate',0,0,sites.plate.z)
  k.add(new T.DodecahedronGeometry(1,0),k.matrix(0,0,0,.22,.151,.183,[.14,.78,.22]),0xb5ada0,rock)
  k.lightAt(-8.671,1.51,410.28,2,0xffce83,2.28)
  const weight=k.flush('Loose stone',sites.stone.x,1.034,410)
  return s=>{
    const v=s.crypt,p=v.thrown||0,start=v.throwFrom||{x:0,z:406.86}
    const u=Math.min(1,p/.531)
    bars.position.y=ease((p-.48)/.52)*3.18
    plate.position.y=-ease((p-.514)/.191)*.114
    weight.visible=!v.stone||p>0
    if(!p)weight.position.set(sites.stone.x,1.034,410)
    else weight.position.set(start.x*(1-u),plate.position.y+1.245-.962*u+sin(u*PI)*.58,start.z*(1-u)+sites.plate.z*u)
    weight.rotation.set(u*2.707,u*5.095,.3*u)
  }
}

// Preserve one draw per material. Separate triangles beyond each of the
// two blind turns in the index buffers, so a group at the far end can
// skip unseen stonework even with two cameras sharing the scene.
function galleries(root){
  const ranges=[]
  for(const {geometry:g} of root.children){
    const p=g.attributes.position,idx=g.index.array
    if(idx.length<1800)continue
    const front=[],middle=[],rear=[]
    for(let i=0;i<idx.length;i+=3){
      const a=p.getZ(idx[i]),b=p.getZ(idx[i+1]),c=p.getZ(idx[i+2])
      const list=Math.max(a,b,c)<401.5?front:Math.min(a,b,c)>406.5?rear:middle
      list.push(idx[i],idx[i+1],idx[i+2])
    }
    idx.set(front);idx.set(middle,front.length);idx.set(rear,front.length+middle.length)
    ranges.push({g,front:front.length,rear:rear.length})
  }
  return players=>{
    const hideFront=players?.length&&players.every(p=>p.z>410)
    const hideRear=players?.length&&players.every(p=>p.z<397.5)
    for(const {g,front,rear} of ranges){
      const start=hideFront?front:0
      g.setDrawRange(start,g.index.count-start-(hideRear?rear:0))
    }
  }
}

export function ossuary(k){
  const shut=gate(k),rise=pressure(k)
  cameraRelic(k)
  k.lightAt(8,1.512,398.08,2.34,0x93faff,2.4)
  const camera=k.flush('Spirit projector',8,1.132,397.19)
  // Cold recesses between the pools of candlelight leave room for the
  // moving torch, while the relics and switches keep their full glow.
  walls({...k,lightAt:(x,y,z,r,color,power)=>k.lightAt(x,y,z,r*.74,color,power*.45)})
  for(const [site,H,col] of [[sites.stone,.903,0xffa65b],[sites.projector,1.132,0x59eedf]]){
    const {x,z}=site
    k.at(x,0,z,0,()=>{
      for(const [y,h,r] of [[.116,.232,.424],[.254,.072,.367],[H*.544,H-.361,.289],[H-.151,.083,.354],[H-.064,.128,.404]])
        k.cyl(0,y,0,r,h,0x9e9381,k.rock,8)
      for(const y of [.262,H-.12])k.ring(0,y,0,.353,.028,brass,k.gold,flat,tau,8,6)
      k.halo(0,H+.145,0,1.549,1.865,col,.369)
      k.shade(0,0,1.84,1.82,.012)
      k.lightAt(.33,H+.536,.47,2.99,col,2.39)
    })
  }
  k.ring(0,.015,405.62,.605,.042,iron,k.gold,flat,tau,24,6)
  const trim=galleries(k.flush('Burial galleries'))
  return s=>{
    trim(s.p)
    shut.position.y=3.3*ease(s.crypt.gate)
    rise(s)
    camera.visible=!s.projector
  }
}
