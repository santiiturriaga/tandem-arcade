import * as T from 'three'
import {atelier,PI,sides} from '../mystery/world/noirKit.js'
import {cart} from './lobbyProps.js'
import {centerZ,flight,galleryPlan} from './liftLayout.js'
import {candleFire} from './landingFire.js'
import {stairwell,halfLanding} from './landingStairs.js'
import {tray,envelope,windowBay} from './landingDetails.js'
import {landingGlimpse} from './landingGlimpse.js'
import {landingArt} from './landingArt.js'

const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const gilt=0xf3bf76,bronze=0x9f6637,walnut=0x6e3c27,ebony=0x291b1c,ink=0x1b2033,stone=0xc1b69a
const smooth=n=>n<=0?0:n>=1?1:n*n*(3-2*n)

// Keep moving assemblies independent while sharing the same grain, patina,
// bloom and shadow materials with the fixed fittings.
export function assembly(k,batch,parent,draw){
  const part=new T.Group()
  draw();k.finish()
  part.add(...batch.children.slice())
  parent.add(part)
  return part
}

function candle(k,x,z,yaw){
  const {at,box,cyl,gold,wood,rod}=k
  at(x,0,z,yaw,()=>{
    box(0,1.49,.044,.146,.41,.05,bronze,gold)
    rod([0,1.36,.055],[0,1.43,.193],.027,gilt,gold)
    cyl(0,1.47,.19,.073,.071,bronze,gold,10,.123)
    cyl(0,1.585,.19,.051,.21,0xffe4b0,wood)
    cyl(0,1.704,.19,.007,.04,0x151213)
    cyl(0,1.692,.19,.037,.006,0xffcd84,k.matte,9)
    k.flame(0,1.714,.19)
  })
}
function wall(k,x,z,yaw,length){
  const {at,box,plane,wood,paper,gold}=k
  at(x,0,z,yaw,()=>{
    plane(0,1.73,0,length,3.46,0xffffff,paper,null,length/.8,4,Math.ceil(length*3),12)
    box(0,.48,.023,length,.96,.05,walnut,wood)
    const count=Math.max(1,Math.round(length/.73)),step=length/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*step-length/2
      box(u,.49,.051,step-.067,.75,.02,ebony,wood)
      box(u,.49,.066,step-.117,.701,.023,0x633625,wood)
    }
    for(const [y,h,d,color,mat] of [[.092,.184,.12,ebony,wood],[.197,.018,.124,bronze,gold],[.94,.097,.123,ebony,wood],[.993,.021,.13,gilt,gold],[3.28,.19,.114,walnut,wood],[3.19,.033,.145,bronze,gold],[3.42,.128,.198,ebony,wood]])
      box(0,y,d/2,length,h,d,color,mat)
  })
}

function door(k,x,z,yaw,i){
  const {at,box,ball,cyl,shade,wood,gold,print}=k
  at(x,0,z,yaw,()=>{
    shade(0,.08,1.98,.92,.026)
    box(0,1.22,.095,1.33,2.44,.07,ebony,wood)
    box(0,1.16,.135,1.091,2.32,.032,0x87482a,wood)
    for(const s of sides){
      box(.626*s,1.21,.136,.096,2.42,.097,walnut,wood)
      box(.562*s,1.18,.161,.023,2.36,.039,gilt,gold)
      for(const [h,y] of [[1.141,1.636],[.772,.561]]){
        box(.245*s,y,.155,.414,h,.021,0x3f2219,wood)
        box(.245*s,y,.171,.362,h-.054,.025,walnut,wood)
      }
    }
    for(const [y,w,h] of [[2.38,1.46,.113],[2.49,1.263,.063],[2.56,1.01,.061]])box(0,y,.149,w,h,.104,bronze,gold)
    box(.422,1.06,.189,.119,.351,.037,bronze,gold)
    cyl(.422,1.113,.246,.043,.093,gilt,gold,8,.043,front)
    ball(.422,1.113,.296,.069,.069,.071,gilt,gold)
    box(0,1.768,.177,.442,.224,.04,gilt,gold)
    if(i<6)print(0,1.768,.2,.416,.199,(i%3)*168,178+80*Math.floor(i/3),168,80)
    else print(0,1.768,.2,.416,.199,768+((i-6)%4)*64,512+32*Math.floor((i-6)/4),64,32)
  })
}
function frame(k,x,z,yaw,variation=0){
  k.at(x,1.938,z,yaw,()=>{
    k.box(0,0,.046,1.04,1.485,.088,ebony,k.wood)
    k.box(0,0,.093,.988,1.43,.027,gilt,k.gold)
    k.box(0,0,.114,.911,1.356,.021,ink)
    k.print(0,0,.128,.856,1.289,512,640*(variation%5),256,384)
  })
}
function portal(k,z){
  const {box,wood,gold,marble}=k
  for(const s of sides){
    box(s*1.915,1.675,z,.255,3.35,.31,ink,marble)
    for(const d of [-1,0,1])box(s*1.78,1.649,z+d*.083,.027,2.76,.027,bronze,gold)
    for(const [y,w,h] of [[.141,.399,.282],[.318,.341,.078],[2.912,.379,.073],[3,.46,.109],[3.099,.62,.092]])box(s*1.9,y,z,w,h,.371,bronze,gold)
  }
  box(0,3.291,z,4,.337,.38,ebony,wood)
  for(const y of [3.103,3.177,3.365])box(0,y,z,4,.031,.401,gilt,gold)
}
function gallery(k,p,fifth){
  const {at,box,plane,rod,marble,wood,gold,carpet,print,halo,pool}=k
  const {rear,top,bottom,near,far,z:entry}=p
  const mid=(rear-6)/2,len=rear+6
  box(0,-.081,mid,4,.162,len,stone,marble)
  plane(0,.009,mid,2.037,len-.014,0xffffff,carpet,flat,1,Math.round(len/2),8,Math.ceil(len*4))
  for(const s of sides){
    for(const u of [1.044,1.161,1.685])box(s*u,.004,mid,u===1.161?.089:.024,.013,len,ink,marble)
    for(let j=-4;j*1.38<rear-.3;j++)box(s*1.42,.004,j*1.38,.394,.013,.394,ink,marble,[0,PI*.25,0])
    wall(k,2*s,(top-6)/2,-s*half,top+6)
    candle(k,2*s,rear-.74,-s*half)
    door(k,2*s,-5.05,-s*half,s<0?2:3)
  }
  box(0,3.517,mid,4.1,.135,len,0x74563d,marble)
  for(const x of [-1.14,1.14])box(x,3.412,mid,.078,.082,len,bronze,gold)
  wall(k,-2,(rear+bottom)/2,half,rear-bottom)
  wall(k,2,(rear+far)/2,-half,rear-far)
  wall(k,2,(bottom+near)/2,-half,near-bottom)
  for(const z of [top,near,far,-5.79])portal(k,z)
  door(k,-2,entry,half,0)
  door(k,-2,.27,half,1)
  frame(k,2,1.405,-half)
  candle(k,-2,3.68,half)
  candle(k,2,2.65,-half)
  if(fifth){
    portal(k,3.91)
    door(k,2,5.63,-half,6)
    door(k,-2,6.93,half,7)
    door(k,2,13.38,-half,8)
    frame(k,-2,14.72,half,2)
    candle(k,-2,12.85,half)
    candle(k,2,7.53,-half)
    candle(k,-2,8.33,half)
    candle(k,2,14.53,-half)
    tray(k,1.595,13.03,-half)
    envelope(k,-1.536,6.87,.21)
  }
  box(0,2.877,near,2.521,.451,.091,bronze,gold)
  print(0,2.876,near+.053,2.48,.405,0,0,512,92)
  at(0,2.876,near-.053,PI,()=>print(0,0,0,2.48,.405,0,420,512,88))
  for(const [x,z] of [[2,entry],[2,-2.5],[-2,-2.5]]){
    box(x,3.083,z,.274,.719,3.4,ink,wood)
    box(x,2.727,z,.38,.053,3.4,gilt,gold)
    box(x,2.665,z,.301,.065,2.96,0xffd79c,k.lamps)
    halo(x,2.643,z,2.17,1.074,0xffa452,.033)
    pool(x,2.49,z,2.67,0xffb666,1.45)
    if(z<0)at(x,2.995,z,x>0?half:-half,()=>{
      box(0,0,.154,1.51,.417,.064,bronze,gold)
      print(0,0,.193,1.463,.364,768,x>0?252:451,256,x>0?109:60)
    })
  }
  for(const z of fifth?[15.14,10,5.92,.4,-4.772]:[entry,.4,-4.772]){
    for(const [r,h,y,col] of [[.385,.083,3.402,bronze],[.085,.267,3.255,gilt],[.34,.065,3.109,bronze],[.315,.104,3.025,stone],[.271,.058,2.951,gilt],[.202,.067,2.889,stone]])
      k.cyl(0,y,z,r,h,col,col===stone?k.lamps:gold,16)
    for(let j=0;j<8;j++){
      const a=j*PI*.25
      rod([.326*Math.sin(a),3.113,z+.326*Math.cos(a)],[.226*Math.sin(a),2.856,z+.226*Math.cos(a)],.013,gilt,gold,5)
    }
  }
  stairwell(k)
}

function wings(k,p){
  const {at,box,plane,carpet,print,marble,gold,wood}=k
  const {west,east,top,bottom,left,right,inner,near,far,turn,end,z}=p
  const x1=(left+right)/2,x2=(inner+east)/2,z2=(turn+end)/2
  // Tile the corridor with straight runners and inset square corner rugs.
  function tile(l,r,a,b,vertical=false){
    const x=(l+r)/2,y=(a+b)/2,w=r-l,d=b-a
    box(x,-.081,y,w,.162,d,stone,marble)
    box(x,3.517,y,w,.135,d,0x74563d,marble)
    at(x,0,y,vertical?0:half,()=>{
      const len=vertical?d+1.37:w
      plane(0,vertical?.011:.01,0,1.912,len,0xffffff,carpet,flat,1,Math.max(1,Math.round(len/1.93)),7,Math.ceil(len*4))
      for(const s of sides){
        box(s*1.041,.004,0,.061,.01,len,ink,marble)
        box(s*1.07,3.412,0,.051,.073,vertical?d:w,bronze,gold)
      }
    })
  }
  tile(west,-2,top,bottom)
  tile(2,east,top,bottom)
  tile(2,right,near,far)
  tile(left,right,far,turn,true)
  tile(left,east,turn,end)
  tile(inner,east,bottom,turn,true)
  for(const [x,y] of [[x1,z],[x1,z2],[x2,z2],[x2,-2.5]]){
    box(x,.012,y,2.16,.008,2.16,ink,marble)
    plane(x,.017,y,2.06,2.06,0xffffff,carpet,flat,1,1,7,7)
    for(const s of sides)for(const t of sides)box(x+s*.973,.018,y+t*.973,.078,.005,.078,gilt,gold,[0,PI*.25,0])
  }
  for(const [l,r,y,yaw] of [[2,east,top,0],[west,-2,top,0],[west,-2,bottom,PI],[2,inner,bottom,PI],
    [2,right,near,0],[2,left,far,PI],[right,inner,turn,0],[left,east,end,PI]])
    wall(k,(l+r)/2,y,yaw,r-l)
  for(const [x,a,b,yaw] of [[west,top,bottom,half],[east,top,end,-half],[inner,bottom,turn,half],
    [left,far,end,half],[right,near,turn,-half]])wall(k,x,(a+b)/2,yaw,b-a)
  for(const [i,[x,y,yaw]] of [[-7,top,0],[-4.6,bottom,PI],[4.8,bottom,PI],[12.45,bottom,PI],
    [17.3,top,0],[4.57,near,0],[8.3,far,PI],[15.16,turn,0],[19.18,end,PI],
    [inner,2.4,half],[left,z2,half]].entries())frame(k,x,y,yaw,i)
  for(const [i,[x,y,yaw]] of [[7.18,near,0],[7.6,top,0],[15.74,end,PI],[inner,6.25,half],
    [-10.14,bottom,PI],[14.31,top,0]].entries())door(k,x,y,yaw,i<2?i+4:i+7)
  tray(k,7.63,near+.39,0)
  envelope(k,14.27,top+.58,-.34)
  envelope(k,14.1,top+.96,-.16)
  for(const [y,yaw,xs] of [[top,0,[-14.85,-8.59,-3.49,3.23,8.83,15.56,20.17]],
    [bottom,PI,[-12.21,-6.12,6.11,11.13,17.53]],[near,0,[3.05,8.64,11.85]],
    [far,PI,[5.88]],[turn,0,[17.75]],[end,PI,[10.26,14.21,21.08]]])
    for(const x of xs)candle(k,x,y,yaw)
  for(const y of [-.13,4.28,turn-.71])candle(k,inner,y,half)
  for(const y of [1.12,turn-.4])candle(k,east,y,-half)
  windowBay(k,west,-2.5,half)
  windowBay(k,east,3.57,-half)
  windowBay(k,east,turn-1.98,-half)
  // Instructions face the traveller as they round each blind bend.
  for(const [x,y,yaw,goRight] of [[right,z,-half,true],[x1,end,PI,false],
    [east,z2,-half,false],[x2,top,0,false]]){
    at(x,1.84,y,yaw,()=>{
      box(0,0,.043,1.54,.478,.08,bronze,gold)
      print(0,0,.09,1.488,.428,768,goRight?252:451,256,goRight?109:60)
    })
  }
  for(const [x,y,yaw] of [[5.33,z,half],[17.91,z2,half],[x2,4.9,0],[x2,turn-.47,0],
    [5.94,-2.5,half],[11.91,-2.5,half],[18.98,-2.5,half],[-6.13,-2.5,half],[-12.87,-2.5,half]]){
    at(x,0,y,yaw,()=>{
      box(0,3.27,0,3.4,.38,.26,ebony,wood)
      box(0,3.07,0,3.4,.035,.29,gilt,gold)
      for(const s of sides){
        const u=s*1.632
        box(u,1.53,0,.134,3.06,.206,walnut,wood)
        for(const dz of [-.081,0,.081])box(u-s*.075,1.66,dz,.023,2.609,.015,bronze,gold)
        for(const v of [.22,2.966])box(u,v,0,.194,.144,.279,bronze,gold)
      }
    })
  }
}
function trolley(k,batch,root){
  const make=fn=>assembly(k,batch,root,fn)
  const rig=make(()=>cart({...k,velvet:k.matte,shade(){}}))
  rig.scale.set(.76,.909,1.22)
  const pivot=new T.Group()
  root.add(pivot);pivot.add(rig)
  rig.position.x=.547
  const casework=make(()=>{
    const {box,gold,wood,pipe}=k
    box(0,0,0,.883,.433,.574,0xbe6e37,wood)
    for(const s of sides){
      box(.278*s,0,0,.061,.449,.588,ebony,wood)
      box(.278*s,.069,.303,.087,.091,.021,gilt,gold)
      for(const t of sides)box(s*.389,t*.171,0,.111,.092,.586,bronze,gold)
    }
    box(0,.063,0,.892,.019,.581,ebony,wood)
    pipe([[-.13,.214,0],[-.112,.299,0],[.111,.299,0],[.13,.214,0]],.022,ebony,wood)
  })
  const shadow=make(()=>k.shade(0,0,2.289,1.476,.027))
  const glow=k.light(0,1.91,.63,0xffba6c,1.78,3.69)
  root.add(glow)
  return (show,t)=>{
    pivot.visible=casework.visible=shadow.visible=show
    glow.intensity=show?.44+1.33*smooth((t+.02)/.3):0
    if(!show)return
    const roll=smooth(t/.593),tip=Math.max(0,Math.min(1,(t-.412)/.568))**1.74
    const recoil=t>.98?Math.abs(Math.sin((t-.98)*17))*Math.exp(-9*(t-.98)):0
    const angle=tip*half-.173*recoil
    pivot.position.set(.746-.598*roll,.026*tip,-.211+.258*roll)
    pivot.rotation.z=angle
    shadow.position.set(1.303-1.307*roll,0,pivot.position.z);shadow.scale.x=1+.96*tip
    const fly=smooth((t-.68)/.772),bounce=Math.abs(Math.sin(PI*fly))
    casework.position.set(1.293-.633*roll+.293*fly,1.445-1.197*fly*fly+.19*bounce,.091+.277*fly)
    casework.rotation.set(.033*fly,.135-.67*fly,.753*bounce)
  }
}

function jammedStair(k){
  const {box,at,rod,wood,gold,print}=k
  at(1.024,flight.rise,-10.53,0,()=>{
    box(0,1.799,0,1.956,3.756,.21,0x222435,k.marble)
    box(0,1.345,.13,1.673,2.69,.131,ebony,wood)
    box(0,1.269,.181,1.434,2.533,.069,0x643b28,wood)
    for(const s of sides){
      box(.733*s,1.287,.229,.049,2.574,.056,bronze,gold)
      for(const y of [.153,1.986])box(.328*s,y,.232,.594,y<1?.199:.846,.046,walnut,wood)
    }
    box(0,1.12,.251,1.324,.133,.167,bronze,gold)
    // The fallen lintel is wedged under the push bar. Cracked timber and
    // shards collect against the newel without covering the last tread.
    for(const [x,y,w,h,a] of [[-.034,.627,1.961,.187,.506],[.281,.717,1.755,.13,-.906],[-.523,.581,1.33,.136,1.214]]){
      at(x,y,.382,-.033,()=>{
        box(0,0,0,w,h,.129,0x986342,wood)
        box(0,.038,.074,w,.018,.032,bronze,gold)
        for(const s of sides)rod([s*w*.376,.021,0],[s*w*.376,.021,.108],.019,ebony,gold)
      },0,a)
    }
    for(let i=0;i<17;i++)box(.717*Math.sin(7.7*i),.045,.379+k.rnd()*.142,.061+k.rnd()*.197,.067+k.rnd()*.079,.098,k.choose([stone,walnut,bronze]),wood,[k.rnd(),k.rnd(),k.rnd()])
    print(0,1.857,.271,.93,.388,512,384,256,117)
  })
}
function serviceDoor(k){
  const {at,box,cyl,ring,rod,wood,gold,print}=k
  at(0,0,8.367,PI,()=>{
    box(0,1.357,.079,2.489,2.714,.116,ebony,wood)
    for(const s of sides){
      const x=.505*s
      box(x,1.188,.149,1.003,2.374,.087,0x3b3541,wood)
      box(x,1.142,.2,.891,2.174,.023,ink,wood)
      box(x,.59,.22,.846,.918,.023,0x35405a,wood)
      box(1.093*s,1.224,.19,.123,2.448,.132,bronze,gold)
      box(.159*s,1.092,.234,.112,.527,.032,bronze,gold)
      rod([.159*s,.937,.291],[.159*s,1.244,.291],.023,gilt,gold)
      for(const y of [.937,1.244])rod([.159*s,y,.209],[.159*s,y,.297],.019,gilt,gold)
      ring(x,1.697,.24,.284,.037,gilt,gold)
      cyl(x,1.697,.233,.269,.034,0x59698c,k.marble,28,.269,front)
      for(let i=-2;i<=2;i++)box(x+i*.097,1.697,.253,.018,.53-.039*i*i,.022,bronze,gold)
    }
    box(0,2.562,.205,2.567,.493,.119,bronze,gold)
    print(0,2.562,.269,2.498,.418,0,420,512,88)
  })
}
function elevator(k,x,z,yaw,status){
  const {box,at,wood,gold,print}=k
  at(x,0,z,yaw,()=>{
    box(0,1.31,.093,1.838,2.627,.103,ebony,wood)
    for(const s of sides){
      box(s*.389,1.156,.161,.764,2.303,.073,bronze,gold)
      for(let i=0;i<6;i++)box(s*(.084+i*.119),1.156,.204,.025,2.196,.021,gilt,gold)
      box(s*.827,1.272,.196,.105,2.544,.076,gilt,gold)
      k.ball(s*.556,2.455,.181,.053,.053,.043,0xffffff,status,9)
    }
    print(0,2.462,.154,.662,.23,768,361,256,90)
    at(1.254,1.347,.163,0,()=>{
      box(0,0,0,.281,.613,.062,ebony,wood)
      box(0,0,.035,.254,.584,.038,bronze,gold)
      box(0,0,.058,.211,.524,.016,gilt,gold)
      for(const d of sides){
        for(const t of sides)k.ball(.086*t,.239*d,.069,.011,.011,.007,ebony,gold,6)
        k.cyl(0,.119*d,.073,.081,.021,ebony,wood,20,.081,front)
        k.cyl(0,.119*d,.092,.066,.029,bronze,gold,20,.066,front)
        k.cyl(0,.119*d,.113,.053,.015,0xf8da9c,k.marble,20,.053,front)
        for(const t of sides)k.rod([0,.14*d,.123],[t*.027,.11*d,.123],.007,ink,k.matte)
      }
    })
  })
}

export function buildLanding(scene){
  const root=new T.Group(),batch=new T.Group(),k=atelier(batch,19385)
  const art=landingArt(k),fire=candleFire(k)
  Object.assign(k,art,fire)
  scene.add(root)
  scene.background=new T.Color(0x080916)
  scene.fog=new T.FogExp2(0x0d0b16,.046)
  const status=k.unlit()
  k.lamps=k.unlit()
  // Mesh geometry is shared by all the floors. Actual adjacent flights and
  // galleries remain in place across the network band change on the turn.
  const models=new T.Group()
  const make=fn=>assembly(k,batch,models,fn)
  const standard=galleryPlan(false),long=galleryPlan(true)
  const core=make(()=>gallery(k,standard,false)),wing=make(()=>wings(k,standard))
  // Bake separate light pools so the shorter floors don't cast light through
  // the extended gallery. Both kits still address the same print atlas.
  const extended=atelier(batch,19389),longFire=candleFire(extended)
  Object.assign(extended,art,longFire,{lamps:k.lamps,print:art.printer(extended)})
  const fifthCore=assembly(extended,batch,models,()=>gallery(extended,long,true))
  const fifthWing=assembly(extended,batch,models,()=>wings(extended,long))
  const rear=make(()=>wall(k,0,8.387,PI,4))
  const lift=make(()=>elevator(k,0,0,0,status))
  const service=make(()=>serviceDoor(k))
  const turn=make(()=>halfLanding(k))
  const jam=make(()=>{
    jammedStair(k)
    k.box(1.025,1.709,-9.973,1.953,.182,1.146,stone,k.marble)
    k.box(2.065,4.395,-8.93,.13,1.79,5.87,ink,k.marble)
    k.box(0,4.395,-7.7,.16,1.79,3.4,ink,k.marble)
    k.box(-.985,3.45,-9.515,2.035,3.57,.22,ink,k.marble)
    k.box(0,3.45,-10.68,.138,3.57,2.68,ink,k.marble)
    k.box(0,5.365,-8.93,4,.13,5.87,ink,k.marble)
  })
  const bottom=make(()=>{
    k.box(-2.065,-.994,-8.25,.13,1.83,4.5,ink,k.marble)
    k.box(0,-.994,-7.7,.16,1.83,3.4,ink,k.marble)
    k.box(-1.027,-1.893,-9.998,1.964,.186,1.198,stone,k.marble)
    k.box(-1.026,-.014,-10.39,1.973,3.6,.21,ink,k.marble)
    k.at(-1.026,-1.8,-10.197,0,()=>{
      k.box(0,1.302,0,1.5,2.61,.18,ebony,k.wood)
      k.box(0,1.231,.097,1.311,2.46,.035,walnut,k.wood)
      for(const s of sides){
        k.box(s*.68,1.253,.133,.032,2.512,.041,bronze,k.gold)
        for(const [y,h] of [[.52,.78],[1.708,1.213]]){
          k.box(s*.304,y,.119,.561,h,.022,ebony,k.wood)
          k.box(s*.304,y,.136,.489,h-.073,.022,walnut,k.wood)
        }
      }
      k.box(0,1.705,.163,.977,.398,.048,bronze,k.gold)
      k.print(0,1.705,.194,.928,.345,0,92,256,86)
      k.box(0,1.029,.168,1.261,.117,.066,bronze,k.gold)
      k.rod([-.553,1.033,.229],[.553,1.033,.229],.034,gilt,k.gold,9)
      k.box(0,.135,.152,1.245,.239,.026,bronze,k.gold)
    })
    k.box(0,0,-10.56,.16,3.6,2.32,ink,k.marble)
  })
  const levels=[]
  for(let f=2;f<=6;f++){
    const group=new T.Group()
    const add=model=>{const part=model.clone();group.add(part);return part}
    root.add(group)
    add(f===5?fifthCore:core)
    const side=add(f===5?fifthWing:wing),back=add(rear),car=add(lift)
    if(f===5)back.position.z=long.rear-standard.rear
    car.position.set(f<5?-2:0,0,f<5?2:8.387+back.position.z)
    car.rotation.y=f<5?half:PI
    if(f<5)add(service)
    if(f===2)add(bottom)
    if(f===6)add(jam)
    else add(turn).position.y=flight.rise
    art.dress(group,f)
    levels.push({f,group,side,back,car})
  }
  const trolleyRoot=new T.Group()
  root.add(trolleyRoot)
  const cartPose=trolley(k,batch,trolleyRoot)
  const glimpse=landingGlimpse(fn=>assembly(k,batch,root,fn),k,long)
  const hemi=new T.HemisphereLight(0xc6d6fb,0xa38b9c,.23)
  const light=new T.DirectionalLight(0xb1c4ff,.15)
  light.position.set(-4,6,2)
  root.add(hemi,light,light.target)
  const sideGlow=k.light(2.3,1.87,5.327,0xffb377,1.8,4.68)
  root.add(sideGlow)
  function update(s,floor,reduced,inCar=null,who=0,yaw=s.p?.[who]?.yaw,pitch=s.p?.[who]?.pitch){
    const parent=inCar||scene
    if(root.parent!==parent)parent.add(root)
    root.position.z=inCar?standard.rear-long.rear:centerZ(floor)
    for(const {f,group,side,back,car} of levels){
      group.position.y=(f-floor)*2*flight.rise
      group.visible=Math.abs(f-floor)<=1
      side.visible=f===floor
      back.visible=car.visible=f!==floor||!inCar
    }
    status.color.set(s.power?0xffcc7a:0xb12815)
    const time=s.t||0,power=s.power||0,bolt=reduced?0:s.bolt||0
    const flicker=reduced?0:.094*Math.sin(9.187*time)*Math.sin(5.903*time)
    const sag=reduced||s.tour?0:Math.max(0,Math.sin(time*.89+.7))**36*(.26+.22*Math.sin(time*24))
    k.lamps.color.setScalar(power?1.17-.43*sag:.021+.092*sag)
    const night=floor===5?.037:.066
    hemi.intensity=night*(1-.24*sag)+.564*power+bolt*.73
    light.intensity=night*.57+.291*power+.21*bolt
    sideGlow.position.z=floor===5?long.z:standard.z
    sideGlow.intensity=(1.29+1.31*power+flicker)*(1-sag)
    longFire.flicker(time,reduced)
    glimpse(s,floor,who,yaw,pitch,reduced,!!inCar)
    fire.flicker(time,reduced)
    art.exposure(power)
    trolleyRoot.position.y=(5-floor)*2*flight.rise
    cartPose(Math.abs(5-floor)<=1,s.tour?-1:s.cart??-1)
  }
  return {update}
}
