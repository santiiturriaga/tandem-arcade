import * as T from 'three'
import {PI,tau,sides,surface} from '../mystery/world/noirKit.js'
import {suitePositions} from './suiteLayout.js'

const brass=0xc39750,ivory=0xffdb92,oak=0x955438,ebony=0x281819,black=0x13141b
const front=[PI/2,0,0]
export const roomMask=(1<<suitePositions.length)-1,hallMask=roomMask+1

// Both faces slide into the space between the two finished walls. The pull
// is recessed so the leaves can pass completely behind the casing.
function pocketLeaf(k){
  const {box,wood,gold,at,rod}=k
  box(0,1.17,0,.938,2.354,.072,0x49211c,wood)
  for(const s of sides)at(0,0,0,s<0?PI:0,()=>{
    for(const [y,h] of [[.47,.633],[1.529,1.31]]){
      box(0,y,.041,.727,h,.017,oak,wood)
      box(0,y,.052,.676,h-.05,.012,brass,gold)
      box(0,y,.061,.649,h-.077,.012,ebony,wood)
      box(0,y,.069,.579,h-.149,.008,0x763923,wood)
    }
    for(const side of sides){
      rod([0,1.08,.077],[side*.204,1.53,.077],.009,brass,gold)
      rod([0,1.98,.077],[side*.204,1.53,.077],.009,brass,gold)
    }
    box(0,1.53,.078,.091,.091,.009,ivory,gold,[0,0,PI/4])
    const x=-.404*s
    box(x,1.054,.044,.083,.319,.025,brass,gold)
    box(x,1.054,.06,.052,.235,.011,black,wood)
    box(x+.012*s,1.054,.07,.013,.184,.013,ivory,gold)
    box(0,.076,.04,.842,.068,.012,brass,gold)
  })
}

export function suiteDoors(k,model,scene){
  const leaf=model(()=>pocketLeaf(k))
  const entries=suitePositions.map(([x,z,s])=>{
    const pair=new T.Group()
    pair.position.set(x,0,z+s*4.018)
    pair.name='Suite pocket doors'
    for(const side of sides){
      const door=leaf.clone()
      door.rotation.y=side<0?PI:0
      pair.add(door)
    }
    scene.add(pair)
    return {pair,travel:0,hold:0}
  })
  let previous=0
  return (t,state)=>{
    const dt=Math.max(0,Math.min(.5,t-previous))
    previous=t
    const upstairs=state?.p?.some(p=>Math.abs(p.z-40)<=10)
    let visible=upstairs?0:roomMask|hallMask
    if(state?.view==='dialogue'&&state.reading===2)visible|=1<<1
    if(state?.p?.some(p=>Math.abs(p.z-40)<2.1))visible|=hallMask
    for(let i=0;i<entries.length;i++){
      const item=entries[i]
      const {pair}=item
      let reach=Infinity
      function approach(p){
        const dx=Math.max(0,Math.abs(p.x-pair.position.x)-.66)
        reach=Math.min(reach,Math.hypot(dx,p.z-pair.position.z))
      }
      for(const p of state?.p||[])approach(p)
      if(state?.ghost&&state.ghost.mode!=='away')approach(state.ghost)
      // The center line of the hall is outside the sensor zone. Hold open
      // for a following player, then ease shut. Reserve clearance even on
      // the first frame after a teleport or a slow network snapshot.
      if(reach<1.57)item.hold=t+.43
      const opening=reach<1.57||item.hold>t
      item.travel=T.MathUtils.clamp(Math.max((1.25-reach)/.68,item.travel+dt*(opening?3.15:-1.91)),0,1)
      if(state?.leaves)item.travel=state.leaves[6+i].open
      // A closed door occludes the moving props from the corridor.
      if(item.travel>0)visible|=hallMask|1<<i
      else if(state?.p?.some(p=>Math.abs(p.x-pair.position.x)<6&&Math.abs(p.z-suitePositions[i][1])<4.1))visible|=1<<i
      const slide=.469+.924*item.travel**2*(3-2*item.travel)
      pair.children[0].position.x=-slide
      pair.children[1].position.x=slide
    }
    return visible
  }
}

// A Bakelite handset, ivory number wheel and braided cord on a walnut
// exchange box. The annunciator is the only moving part on the phone.
export function wallTelephone(k,model,scene){
  const {box,cyl,ring,ball,pipe,wood,gold,matte}=k
  const status=k.unlit()
  const dial=k.unlit(surface(256,256,c=>{
    c.fillStyle='#eedcaa';c.fillRect(0,0,256,256)
    c.font='bold 27px Georgia';c.textBaseline='middle';c.textAlign='center'
    for(let j=0;j<10;j++){
      const a=1.13-j*.51,x=128+92*Math.cos(a),y=128+92*Math.sin(a)
      c.fillStyle='#221913';c.beginPath();c.arc(x,y,20,0,tau);c.fill()
      c.fillStyle='#ffde99';c.fillText(String((j+1)%10),x,y+1)
    }
    c.fillStyle='#231915';c.font='bold 15px Georgia';c.fillText('MERIDIAN',128,118)
    c.font='italic 22px Georgia';c.fillText('Desk',128,141)
  }))
  const phone=model(()=>{
    box(0,1.32,0,.526,.727,.119,ebony,wood)
    box(0,1.32,.058,.481,.685,.047,oak,wood)
    box(0,1.32,.088,.436,.646,.035,0x542119,wood)
    for(const y of [.99,1.651])box(0,y,.074,.516,.042,.086,brass,gold)
    for(const side of sides)for(const y of [1.055,1.589])ball(side*.188,y,.109,.012,.012,.006,ivory,gold,7)
    cyl(.049,1.248,.124,.155,.061,black,matte,32,.15,front)
    ring(.049,1.248,.157,.141,.014,brass,gold,null,tau,32)
    k.add(new T.CircleGeometry(.133,40),k.matrix(.049,1.248,.161,1,1,1),0xffffff,dial)
    ring(.049,1.248,.164,.054,.006,brass,gold,null,tau,24)
    box(.149,1.176,.173,.079,.016,.014,brass,gold,[0,0,-.38])
    // Brass cradle forks, curved receiver and its two flared caps.
    for(const s of sides){
      const y=1.339+s*.178
      box(-.171,1.339+s*.117,.16,.111,.024,.133,brass,gold)
      cyl(-.146,y,.192,.074,.124,black,matte,18,.05,front)
      cyl(-.146,y,.14,.077,.022,brass,gold,18,.077,front)
      ball(-.159,y,.24,.055,.049,.03,black,matte,10)
    }
    pipe([[-.157,1.155,.236],[-.193,1.219,.246],[-.202,1.339,.249],[-.193,1.459,.246],[-.157,1.523,.236]],.035,black,matte,16,10)
    pipe([[-.164,1.129,.227],[-.226,.98,.191],[-.192,.742,.09],[-.089,.692,.084],[.009,.771,.098],[.046,1.008,.086]],.011,black,matte,28,7)
    box(.057,1.503,.12,.186,.102,.036,ebony,wood)
    for(let j=-3;j<=3;j++)box(.057+.024*j,1.503,.142,.009,.087,.011,brass,gold)
    ring(.057,1.594,.117,.031,.008,brass,gold,null,tau,14)
    ball(.057,1.594,.118,.029,.029,.018,0xff782c,status,12)
  })
  phone.name='West hall telephone'
  phone.position.set(-17.714,0,40);phone.rotation.y=PI/2
  scene.add(phone)
  return (t,state,reduced)=>{
    phone.visible=state?.stage!==7
    status.color.setScalar(state?.stage===14?reduced?1:.61+.39*Math.sin(t*7):.034)
  }
}
