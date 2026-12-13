import {PI,sides} from '../mystery/world/noirKit.js'
import {flight} from './liftLayout.js'

const half=PI/2,flat=[-half,0,0]
const gilt=0xe6b472,bronze=0x956039,walnut=0x62311e,ebony=0x281819,ink=0x1f2436
const stone=0xac9279,wine=0x5f1927
const {start,end,back,rise,count}=flight
const run=start-end,step=run/count,h=rise/count,storey=2*rise
const angle=Math.atan2(rise,run),slope=Math.hypot(run,rise)

// Build a full-width intermediate platform once, shared by both flights.
// Facing its end wall, the next flight up is always on the left.
export function halfLanding(k){
  const {box,plane,marble,wood,gold,print,pool,halo,basic,rod}=k
  const z=(end+back)/2,d=end-back
  box(0,-.091,z,4,.182,d,stone,marble)
  plane(0,.009,z,3.47,d-.33,wine,wood,flat,3,1)
  for(const s of sides){
    box(1.663*s,.012,z,.025,.008,d-.47,gilt,gold)
    box(0,.012,z+s*(d-.47)/2,3.35,.008,.025,gilt,gold)
  }
  box(0,1.71,back-.081,4.18,storey,.162,ink,marble)
  for(const y of [.12,.87,3.19,3.34]){
    box(0,y,back+.049,4,.108,.105,walnut,wood)
    box(0,y+.055,back+.099,4,.022,.042,bronze,gold)
  }
  for(const s of sides){
    // The return arrows face the turn, never the opposite flight below it.
    k.at(s*1.992,1.69,z,-s*half,()=>{
      box(0,0,.04,1.51,.576,.081,bronze,gold)
      print(0,0,.09,1.455,.511,s<0?0:384,512,384,122)
    })
    const u=s*1.713
    box(u,1.688,back+.06,.19,.873,.111,bronze,gold)
    box(u,1.688,back+.124,.104,.679,.071,0xffda9d,basic)
    for(const y of [1.35,1.43,1.95,2.03])box(u,y,back+.16,.133,.024,.025,bronze,gold)
    pool(u,1.68,back+.21,2.45,0xffac55,9)
    halo(u,1.68,back+.209,.93,1.37,0xff9733,.33)
  }
  // Inlaid sunburst over the landing rail.
  const blue=0x292d45
  box(0,1.943,back+.025,2.681,1.6,.051,bronze,gold)
  box(0,1.943,back+.06,2.599,1.512,.024,blue,marble)
  for(let j=-9;j<=9;j++){
    const a=j*.158,x=Math.sin(a),y=Math.cos(a)
    const r=Math.min(1.233/Math.abs(x),1.383/y)
    rod([x*.368,1.24+y*.368,back+.087],[x*r,1.24+y*r,back+.087],j%3?.009:.018,gilt,gold,5)
  }
  for(const radius of [.243,.329,.607,.914,1.209])
    k.ring(0,1.24,back+.086,radius,.014,bronze,gold,null,PI,32,4)
  k.cyl(0,1.28,back+.085,.187,.022,bronze,gold,24,.187,[half,0,0])
  rod([-1.87,.948,back+.17],[1.87,.948,back+.17],.044,walnut,wood,9)
  for(const x of [-1.8,-.83,.83,1.8])rod([x,.89,back],[x,.948,back+.17],.019,gilt,gold)
}

function flightRail(k,s,x){
  const {rod,box,ball,cyl,wood,gold}=k
  for(const j of [0,count]){
    const z=start-j*step,y=j*s*h
    box(x,y+.477,z,.105,.954,.105,walnut,wood)
    for(const v of [.101,.821,.926])box(x,y+v,z,.142,.048,.142,bronze,gold)
    ball(x,y+1.013,z,.076,.079,.076,gilt,gold,9)
  }
  for(let j=0;j<count;j++){
    const z=start-(j+.5)*step,y=(j+(s>0?1:0))*s*h
    cyl(x,y+.404,z,.019,.824,bronze,gold,6)
    cyl(x,y+.558,z,.034,.087,gilt,gold,7)
  }
  for(const [y,r,col,mat] of [[.231,.018,bronze,gold],[.881,.027,gilt,gold],[.936,.045,walnut,wood]])
    rod([x,y,start],[x,y+s*rise,end],r,col,mat,9)
}

export function stairwell(k){
  const {at,box,rod,print,marble,wood,gold,basic,pool,halo}=k
  // Each side of the spine has its own pitched stringer. The rail returns
  // into a newel, leaving a clear turn across the intermediate platform.
  box(0,1.71,(start+end)/2,.16,storey,run,ink,marble)
  box(0,1.71,start+.02,.269,storey,.146,walnut,wood)
  box(0,1.678,start+.114,.492,.525,.061,bronze,gold)
  print(0,1.678,start+.149,.448,.466,768,0,256,252)
  box(0,2.812,start+.19,3.64,.586,.222,ebony,wood)
  for(const y of [2.537,3.04])box(0,y,start+.195,3.66,.034,.249,gilt,gold)
  at(0,2.796,start+.069,PI,()=>print(0,0,0,2.413,.416,0,0,512,92))
  for(const s of sides){
    const x=s*1.027
    box(2.065*s,1.71,(start+back)/2,.13,storey,start-back,ink,marble)
    print(s*.948,2.801,start+.316,1.257,.395,s<0?0:256,92,256,86)
    const rot=[s*angle,0,0]
    box(x,s*rise/2-.151,(start+end)/2,1.902,.162,slope,0x72543f,wood,rot)
    for(let j=0;j<count;j++){
      const z=start-(j+.5)*step,y=(j+(s>0?1:0))*s*h
      box(x,y-.102,z,1.9,.204,step,stone,marble)
      box(x,y+.004,z,1.17,.018,step+.001,wine,wood)
      box(x,y-h/2,z+s*step*.5,1.17,h,.016,wine,wood)
      box(x,y-.008,z+s*step*.5,1.89,.031,.035,bronze,gold)
      for(const t of sides)box(x+t*.528,y+.015,z,.023,.006,step,gilt,gold)
    }
    for(const rail of [.173,1.868]){
      const u=rail*s
      box(u,s*rise/2-.053,(start+end)/2,.107,.202,slope,ebony,wood,rot)
      flightRail(k,s,u)
    }
    for(const z of [-6.78,-8.57]){
      const y=(start-z)*s*rise/run+.39
      box(s*1.976,y,z,.058,.154,.317,bronze,gold)
      box(s*1.944,y,z,.025,.087,.257,0xffc580,basic)
      halo(s*1.88,y,z,.71,.37,0xff9d43,.37)
      pool(s*1.756,y,z,1.5,0xff9131,7.6)
    }
    // Wall mouldings follow the true pitch of the stairs.
    for(const y of [1.04,1.14]){
      rod([1.985*s,y,start],[1.985*s,y+s*rise,end],.017,bronze,gold)
      rod([1.985*s,y+s*rise,end],[1.985*s,y+s*rise,back],.017,bronze,gold)
    }
  }
}
