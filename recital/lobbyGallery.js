import {PI,sides} from '../mystery/world/noirKit.js'
import {stairRise as rise,stairFront as front,stairRear as rear,stairRun as run} from './lobbyLayout.js'

const gilt=0xdabc88,bronze=0xa47549,ink=0x211823,plum=0x48202e,stone=0xf7e5c6,runner=0x902439
const half=PI/2
// A repeating sunburst in the bronze balustrade. Its local y rises with the handrail.
function rail(k,a,b,n){
  const {rod,ball,gold,wood}=k
  const p=(t,h)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])+h,a[2]+t*(b[2]-a[2])]
  for(const [h,r,c] of [[.094,.027,bronze],[.18,.012,gilt],[.92,.025,gilt],[1.012,.053,ink],[1.046,.028,gilt]])
    rod(p(0,h),p(1,h),r,c,c===ink?wood:gold,6)
  for(let j=0;j<=n;j++){
    const t=j/n,major=j%3===0||j===n
    rod(p(t,.01),p(t,1),major?.032:.017,major?gilt:bronze,gold,5)
    if(major)for(const h of [.16,.873])ball(...p(t,h),.055,.067,.055,gilt,gold,6)
    if(!j)continue
    for(const d of [-.46,0,.46])rod(p(t-.5/n,.186),p(t+(-.5+d)/n,.916),.012,gilt,gold,4)
    for(const d of [-.45,.45])rod(p(t-.5/n,.75),p(t+(-.5+d)/n,.49),.013,bronze,gold,4)
  }
}

function newel(k,x,y,z,lit){
  const {box,cyl,ball,gold,marble,basic,halo,pool}=k
  box(x,y+.51,z,.18,1.02,.18,plum,marble)
  for(const [b,w,h,c] of [[.105,.273,.21,ink],[.23,.25,.048,gilt],[.3,.221,.11,stone],[.957,.209,.061,bronze],[1.03,.262,.083,gilt],[1.10,.219,.066,ink]])
    box(x,y+b,z,w,h,w,c,c===gilt||c===bronze?gold:marble)
  for(const s of sides)box(x+.069*s,y+.645,z+.091,.015,.59,.017,gilt,gold)
  cyl(x,y+1.17,z,.055,.109,bronze,gold,10,.118)
  ball(x,y+1.337,z,.152,.156,.152,lit?0xffedc8:gilt,lit?basic:gold,14)
  if(lit){
    halo(x,y+1.36,z,1.43,1.43,0xffc072,.48)
    pool(x,y+1.38,z,2.26,0xffc677,2.18)
  }
}

function flight(k,s){
  const {box,rod,plane,gold,marble,velvet,sign}=k
  const count=19,riser=rise/count,step=run/count
  // Flared newels give way to a parallel run at the landing.
  const edge=(i,outer)=>s*(outer?4.46+.064*Math.cos(PI*i/count):2.42-.165*Math.max(0,1-i/12)**2)
  for(let i=0;i<count;i++){
    const x0=edge(i,false),x1=edge(i,true),w=Math.abs(x1-x0),x=(x0+x1)/2
    const y=(i+1)*riser,z=front-(i+.5)*step
    box(x,(y-.026)/2,z,w,y-.026,step,plum,marble)
    box(x,y-.078,z+.094,w-.04,.138,.087,0xc9a878,marble)
    box(x,y-.021,z+.018,w+.046,.047,step+.034,stone,marble)
    box(x,y-.009,z+.159,w+.028,.021,.016,gilt,gold)
    const cloth=w-.52
    box(x,y-.083,z+.051,cloth,.187,step-.022,runner,velvet)
    for(const side of sides){
      const border=x+side*(cloth/2-.072)
      box(border,y+.014,z+.049,.025,.009,step-.014,gilt,gold)
      box(border,y-.077,z+.179,.025,.182,.009,gilt,gold)
    }
    rod([x-.5*cloth-.034,y-.146,z+.196],[x+.5*cloth+.034,y-.146,z+.196],.018,gilt,gold,6)
  }
  for(const outer of [false,true]){
    const point=(i,h=0)=>[edge(i,outer),i*riser+h,front-i*step]
    for(const [i,j,n] of [[0,4,2],[4,10,3],[10,19,5]]){
      rail(k,point(i,.125),point(j,.125),n)
      for(const [h,w,c] of [[.008,.099,stone],[-.121,.035,gilt],[-.191,.021,bronze]]) {
        const a=point(i,h),b=point(j,h)
        rod(a,b,w,c,c===stone?marble:gold,6)
      }
    }
    newel(k,...point(0),true)
    newel(k,...point(count),false)
  }
  const x=s*3.39
  // The rope hangs between brass sockets in the newels, with a little
  // weight in the middle where the engraved card is clipped on.
  const at=t=>[x+1.078*t,.642+.292*t*t,1.331-.061*t*t]
  k.pipe(Array.from({length:11},(_,i)=>at(i/5-1)),.044,0xb21932,velvet,24,9)
  for(const t of sides){
    rod(at(t*.894),at(t),.055,gilt,gold,10)
    k.ball(...at(t),.061,.06,.063,bronze,gold,9)
    rod(at(.16*t),[x+.172*t,.605,1.367],.012,gilt,gold,6)
  }
  box(x,.559,1.37,.53,.132,.023,bronze,gold)
  plane(x,.559,1.383,.516,.118,0xffffff,sign(s>0?'GUEST FLOORS':'SERVICE',4.37,'#dabc88','#391921'))
}

function column(k,x,z,H){
  const {cyl,rod,gold,marble,pool}=k
  for(const [y,r,h,c,t=r] of [[.165,.37,.33,ink],[.354,.36,.042,gilt],[.444,.334,.155,plum,.287],[.549,.29,.054,gilt],[H*.5,.252,H-1.12,stone,.216],[H-.533,.291,.055,gilt],[H-.419,.28,.194,plum,.373],[H-.288,.389,.07,gilt],[H-.155,.434,.255,ink]]){
    cyl(x,y,z,r,h,c,c===gilt?gold:marble,16,t)
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6,dx=Math.cos(a),dz=Math.sin(a)
    rod([x+dx*.247,.55,z+dz*.247],[x+dx*.218,H-.562,z+dz*.218],.017,j%3===0?gilt:0xd3b693,j%3===0?gold:marble,5)
  }
  pool(x,2.73,z,2.21,0xffd8a2,1.74)
}

export function gallery(k,H){
  const {box,plane,at,marble,gold,basic,rod,pool}=k
  const back=-5.64
  for(const s of sides){
    flight(k,s)
    // The longitudinal galleries stop short of the entrance transom.
    const x=s*4.68
    box(s*5.297,rise-.159,0,1.366,.318,19.85,ink,marble)
    for(const [dx,y,w,h,c] of [[0,-.286,.145,.076,gilt],[-.042,-.203,.119,.11,plum],[-.068,-.08,.134,.08,gilt],[-.079,-.035,.154,.05,stone]])
      box(x+s*dx,rise+y,0,w,h,19.91,c,c===gilt?gold:marble)
    for(const [start,end,n] of [[-9.4,back,6],[rear,1.92,9],[1.92,8.98,11]])
      rail(k,[s*4.62,rise,start],[s*4.62,rise,end],n)
    for(const z of [-8,-3.89,1.66,6.47]){
      at(s*4.984,rise,z,0,()=>column(k,0,0,H-rise))
      at(s*5.722,rise+1.895,z+1.89,-s*half,()=>{
        for(const dx of [-.8,0,.8]){
          box(dx,0,0,.59,3.24,.281,plum,marble)
          for(const t of sides)box(dx+t*.27,0,.15,.026,3.07,.052,gilt,gold)
          box(dx,.075,.158,.172,2.307,.047,0xffdfaa,basic)
          for(const j of [-1,0,1])box(dx+j*.104,.075,.177,.019,2.528,.04,gilt,gold)
        }
        pool(0,.13,.59,3.41,0xffcb83,2.36)
      })
    }
  }
  // Brass fascias continue around the returns of the balcony.
  for(const z of [back,rear]){
    box(0,rise-.204,z,9.206,.409,.11,plum,marble)
    for(const [dy,h,c,m] of [[-.36,.055,gilt,gold],[-.196,.127,ink,marble],[-.101,.015,gilt,gold],[-.034,.048,stone,marble]])
      box(0,rise+dy,z+(z===rear?.058:-.058),9.27,h,.063,c,m)
  }
  box(0,rise-.158,(back+rear)/2,9.32,.316,rear-back,0xdfc59d,marble)
  rail(k,[-4.59,rise,back],[4.59,rise,back],15)
  rail(k,[-2.39,rise,rear],[2.39,rise,rear],8)
  for(const s of sides)box(s*1.659,rise+.551,rear+.116,.083,1.121,.101,bronze,gold)
  box(0,rise+1.322,rear+.136,4.543,.968,.187,ink,marble)
  plane(0,rise+1.322,rear+.236,4.469,.895,0xffffff,k.marquee)
  for(const s of sides){
    for(let i=0;i<3;i++)box(s*(2.316-i*.097),rise+1.322,rear+.132,.084,.524+i*.129,.261,gilt,gold)
    for(const z of [-5.2,-4.28]){
      k.cyl(s*1.17,rise-.353,z,.152,.088,gilt,gold,12)
      k.cyl(s*1.17,rise-.41,z,.105,.035,0xffdfa5,basic,12)
      pool(s*1.17,2.33,z,2.06,0xffcd87,1.77)
    }
    for(const j of [0,1,2])rod([s*2.35,2.22+j*.171,rear+.045],[s*(1.574+j*.155),3.033,rear+.045],.026,gilt,gold,5)
  }
  plane(0,rise-.211,rear+.102,1.977,.254,0xffffff,k.sign('PALM   BALLROOM',7.8))
}
