import {rng} from '../lib/kit.js'

// Two sides of a clear central aisle. Each venue can fit 12 distinct points
// without cutting off a conversation camera or the approach to a mechanism.
const columns=[-13.7,-9.25,-3.7,3.7,9.25,13.7]
export function shuffle(arr,pick){
  for(let i=arr.length-1;i>0;i--){
    const k=Math.floor(pick()*(i+1));[arr[k],arr[i]]=[arr[i],arr[k]]
  }
  return arr
}
export function layout(seed,guests,count){
  const random=rng(seed^0xa010cdf)
  const sides=columns.flatMap((x,col)=>[-1,1].map(sign=>{
    const dx=(random()-.5)*.74
    return [x+dx,sign*(2.85+random()*1.58),Math.floor(col/2)]
  }))
  // Reserve at least one lead of each kind in each wing. The rest are free.
  const pool=shuffle(sides,random)
  const takeRoom=(_,i)=>pool.splice(pool.findIndex(p=>p[2]===i),1)[0]
  const a=Array.from({length:3},takeRoom),b=Array.from({length:3},takeRoom)
  const points=(group,length)=>shuffle(group.concat(pool.splice(0,length-3)),random).map(([x,z])=>[x,z])
  const witnesses=points(a,guests),benches=points(b,count)
  const targets=[...witnesses,...benches].map(([x,z],i)=>({x,z,person:i<guests,index:i<guests?i:i-guests}))
  return {witnesses,benches,targets}
}
export const methods=['Lift the shutter','Catch the reflection','Keep watch','Isolate the signal','Crack the code','Restore the message','Measure the print']
export const stations=['Service hatch','Silvered mirror','Private ledger','Shortwave radio','Archive safe','Cipher machine','Footprints']
export function populate(pick,count){
  // Every case gets a mix of mechanical, observation and communication tasks.
  const types=shuffle([0,1,2],pick).slice(0,2).concat(shuffle([3,4,5],pick).slice(0,2))
  if(count===5)types.push(shuffle([0,1,2,3,4,5].filter(k=>!types.includes(k)),pick)[0])
  return shuffle(types,pick)
}
export function puzzleSetup(s,i){
  const rnd=rng(s.seed^(271783*(i+17)))
  const kind=s.tasks[i]
  const side=()=>rnd()>.5?1:-1
  const code=Array.from({length:6},()=>side())
  const a=kind===3?-.73:kind===4?1:0,b=kind===3?.72:kind===4?8:0
  const dials=Array.from({length:3},()=>[Math.floor(rnd()*10),Math.floor(rnd()*10)])
  return {a,b,value:.12,hold:0,n:0,focus:.5,target:.39+rnd()*.19,trust:1,seen:false,
    code,dials,size:41,key:0,strike:0,ready:[false,false],frequency:[.05+rnd()*.76,-.83+rnd()*.78]}
}
export function unlockNew(s,u,dt,fx){
  const v=s.clue,kind=s.tasks[s.index]
  const dir=i=>u[i].x||u[i].y||0
  const edge=i=>dir(i)&&s.oldX[i]!==dir(i)?dir(i):0
  if(kind===6){
    const change=edge(0)||edge(1)
    if(change){
      v.size=36+(v.size-36+11+change)%11
      s.flash=0;fx('tick',.76+.04*(v.size-36))
    }
    if(u.some(k=>k.ap)){
      if(v.size===s.printSize)v.hold=1
      else{s.flash=1.4;fx('hit',.79,.5)}
    }
  }else if(kind===3){
    // Watch the two signal traces. The faster signal tops out at resonance.
    v.a=Math.max(-1,Math.min(1,v.a+dt*dir(0)*.68))
    if(s.solo)v.b+=(v.frequency[1]-v.b)*dt*2
    else v.b=Math.max(-1,Math.min(1,v.b+dt*dir(1)*.68))
    const signal=Math.min(...v.frequency.map((f,i)=>1-Math.abs(f-(i?v.b:v.a))))
    const locked=signal>.847
    if(locked&&!v.seen)fx('tune',1.06,.82)
    v.seen=locked
    v.hold=Math.max(0,Math.min(1,v.hold+dt*(locked?.86:-.32)))
    if(!locked&&Math.floor(s.clock*3)!==Math.floor((s.clock-dt)*3))fx('static',1+signal*.4,.24)
  }else if(kind===4){
    const dial=v.dials[v.n]
    for(let i=0;i<2;i++){
      const prop=i?'b':'a'
      const d=edge(i)
      if(s.solo&&i){v.b=dial[1];v.ready[1]=true;continue}
      if(d){
        v[prop]=(v[prop]+d+10)%10
        v.ready[i]=false;fx('tick',.75+v[prop]*.06,.8)
      }
      if(u[i].ap){
        v.ready[i]=v[prop]===dial[i]
        if(!v.ready[i]){s.flash=.58;fx('hit',.72,.42)}
        else fx('pop',.8+.4*i)
      }
    }
    if(v.ready.every(Boolean)){
      v.n++;v.ready=[false,false];v.hold=v.n/3;v.strike=.28
      fx('gem',.82+.11*v.n)
    }
  }else{
    // Alternate keystrokes. The opposite detective has the damaged half of
    // the message and has to read each character to their partner.
    v.strike=Math.max(0,v.strike-6*dt)
    const i=s.solo?0:v.n%2
    const key=edge(i)
    if(key){
      v.key=key;v.strike=1
      if(key===v.code[v.n]){
        v.n++;s.flash=0;fx('type',.85+v.n*.061,.85)
      }else{
        s.flash=.6;v.n=Math.max(0,v.n-1);fx('hit',.68,.6)
      }
    }
    v.hold=v.n/6
  }
}
