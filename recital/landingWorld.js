import * as T from 'three'
import {atelier,PI,sides} from '../mystery/world/noirKit.js'
import {cart} from './lobbyProps.js'
import {centerZ} from './liftLayout.js'
import {landingArt} from './landingArt.js'

const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const gilt=0xf3bf76,bronze=0x9f6637,walnut=0x6e3c27,ebony=0x291b1c,ink=0x13292b,stone=0xc1b69a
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
  const {at,box,cyl,ball,halo,gold,wood,basic,pool,rod}=k
  at(x,0,z,yaw,()=>{
    box(0,1.49,.044,.146,.41,.05,bronze,gold)
    rod([0,1.36,.055],[0,1.43,.193],.027,gilt,gold)
    cyl(0,1.47,.19,.073,.071,bronze,gold,10,.123)
    cyl(0,1.585,.19,.051,.21,0xffe4b0,wood)
    cyl(0,1.704,.19,.007,.04,0x151213)
    ball(0,1.758,.19,.027,.084,.026,0xffbf54,basic,8,[0,0,.11])
    ball(0,1.741,.207,.018,.048,.018,0xfffeed,basic,7)
    halo(0,1.77,.212,1.24,1.56,0xff8c2f,.69)
    halo(0,1.76,.214,.49,.74,0xffde8c,.84)
    pool(0,1.73,.26,1.85,0xff8a30,5.5)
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
    print(0,1.768,.2,.416,.199,(i%3)*168,178+80*Math.floor(i/3),168,80)
  })
}
function frame(k,x,z,yaw){
  k.at(x,1.938,z,yaw,()=>{
    k.box(0,0,.046,1.04,1.485,.088,ebony,k.wood)
    k.box(0,0,.093,.988,1.43,.027,gilt,k.gold)
    k.box(0,0,.114,.911,1.356,.021,ink)
    k.print(0,0,.128,.856,1.289,512,0,256,384)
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
function stairs(k){
  const {at,box,cyl,ball,rod,marble,wood,gold,basic,print,halo,pool}=k
  portal(k,-5.79)
  box(0,1.84,-10.56,4.22,7.43,.2,0x384b4d,marble)
  box(0,5.501,-8.28,4.22,.12,4.71,0x5b4c3f,wood)
  box(0,4.44,-6.07,4.2,2.06,.136,ink)
  box(0,2.862,-5.78,1.73,.413,.1,bronze,gold)
  print(0,2.86,-5.718,1.69,.359,0,338,512,82)
  at(0,2.86,-5.844,PI,()=>print(0,0,0,1.69,.359,0,0,512,92))
  for(const s of sides){
    const x=s*1.018
    box(s*2.051,1.84,-8.25,.131,7.4,4.54,0x586969,marble)
    for(let j=0;j<10;j++){
      const z=-6-(j+.5)*.34,y=(s===1?j+1:-j)*.17
      box(x,y-.105,z,1.935,.21,.34,stone,marble)
      box(x,y-.004,z,1.168,.031,.341,ink,wood)
      box(x,y-.019,z+s*.166,1.93,.039,.038,bronze,gold)
      for(const t of sides)box(x+t*.53,y+.015,z,.023,.012,.341,gilt,gold)
    }
    box(x,1.7*s-.105,-9.938,1.962,.21,1.08,stone,marble)
    box(x,1.7*s-1.025,-10.421,1.948,1.694,.12,ink,wood)
    for(const rail of [.069,1.872]){
      const u=s*rail
      for(let j=0;j<=10;j++){
        const z=-6-j*.34,y=s*j*.17
        cyl(u,y+.409,z,.024,.971,bronze,gold,7)
        if(j%2===0)cyl(u,y+.68,z,.047,.059,gilt,gold,8)
        if(j===0||j===10){
          cyl(u,y+.416,z,.067,.996,walnut,wood,8)
          ball(u,y+.963,z,.093,.093,.093,gilt,gold,8)
        }
      }
      for(const h of [.237,.895])rod([u,h,-6],[u,h+s*1.7,-9.4],h<.3?.022:.048,gilt,gold,9)
    }
    // Both destinations are legible well before the stair divides.
    const y=s*1.7+1.56
    box(x,y,-10.39,1.43,.61,.09,bronze,gold)
    print(x,y,-10.331,1.35,.528,s<0?0:256,92,256,86)
    box(x,2.54,-5.81,1.255,.432,.089,ink,wood)
    print(x,2.54,-5.759,1.2,.39,s<0?0:256,92,256,86)
    at(x,2.54,-5.861,PI,()=>print(0,0,0,1.2,.39,0,420,512,88))
    for(const t of sides){
      const u=x+t*.745
      box(u,y,-10.32,.058,.831,.041,0xffd38d,basic)
      halo(u,y,-10.289,.57,1.232,0xffb751,.34)
      pool(u,y,-10.24,2.29,0xffc876,4.1)
    }
    for(const z of [-6.51,-8.63]){
      const h=(-z-6)*s*.5+.34
      box(s*1.962,h,z,.064,.121,.283,0xffc989,basic)
      halo(s*1.913,h,z,.85,.41,0xffc671,.36)
      pool(s*1.79,h,z,1.37,0xff981a,5)
    }
    at(1.971*s,1.89,-6.38,-s*half,()=>print(0,0,0,.52,.52,768,0,256,252))
  }
  // Riser between the two flights, following the climbing handrail.
  for(let i=0;i<10;i++)box(0,-.085,-6.17-i*.34,.119,.34*(i+1),.34,ink,marble)
  box(0,-.085,-9.942,.118,3.4,1.093,ink,marble)
}
function gallery(k){
  const {at,box,plane,rod,marble,wood,gold,carpet,print,halo,basic,pool}=k
  box(0,-.081,1.2,4,.162,14.4,stone,marble)
  box(3.51,-.081,1.31,3.02,.162,10.29,stone,marble)
  plane(0,.009,1.2,2.037,14.386,0xffffff,carpet,flat,1,7,8,56)
  plane(3.566,.009,1.31,1.665,10.274,0xffffff,carpet,flat,1,6,6,42)
  for(const s of sides){
    for(const u of [1.044,1.161,1.685])box(s*u,.004,1.2,u===1.161?.089:.024,.013,14.4,ink,marble)
    for(let j=-4;j<8;j++)box(s*1.42,.004,j*1.38,.394,.013,.394,ink,marble,[0,PI*.25,0])
  }
  box(0,3.517,1.2,4.1,.135,14.4,0x937658,marble)
  box(3.51,3.517,1.31,3.02,.135,10.29,0x775839,marble)
  for(const x of [-1.14,1.14,2.77,4.43])box(x,3.412,x>2?1.31:1.2,.078,.082,x>2?10.29:14.4,bronze,gold)
  wall(k,-2,1.2,half,14.4)
  wall(k,2,7.43,-half,1.94)
  wall(k,2,-4.918,-half,2.164)
  wall(k,2,1.45,-half,5.126)
  wall(k,2.11,1.45,half,5.126)
  for(const z of [-1.11,4.01])box(2.055,1.72,z,.207,3.44,.16,ink,marble)
  wall(k,5,1.31,-half,10.29)
  wall(k,3.5,-3.835,0,3)
  wall(k,3.5,6.455,PI,3)
  for(const z of [-3.79,3.93,6.49])portal(k,z)
  for(const [i,[x,z]] of [[-2,5.22],[-2,.35],[-2,-4.827],[2,-4.85],[5,-.077],[5,3.56]].entries())
    door(k,x,z,x<0?half:-half,i)
  frame(k,-2,-2.02,half);frame(k,2,1.697,-half);frame(k,2.11,1.23,half)
  for(const [x,z] of [[-2,6.84],[-2,3.301],[-2,-.956],[-2,-3.102],[2,-4.064],[2,3.116],[2,.312],[2,6.866],[5,5.358],[5,1.758],[5,-2.55]])
    candle(k,x,z,x===-2?half:-half)
  box(0,2.877,3.93,2.521,.451,.091,bronze,gold)
  print(0,2.876,3.983,2.48,.405,0,0,512,92)
  at(0,2.876,3.877,PI,()=>print(0,0,0,2.48,.405,0,420,512,88))
  for(const [x,z,a] of [[3.53,-3.77,0],[3.53,6.383,PI]]){
    at(x,1.917,z,a,()=>{
      box(0,0,0,1.082,1.082,.081,bronze,gold)
      print(0,0,.049,1.023,1.023,768,0,256,252)
    })
  }
  at(5,2.289,5.277,-half,()=>print(0,0,.054,1.177,.421,768,252,256,109))
  at(2,1.603,3.6,-half,()=>print(0,0,.07,.512,.512,768,0,256,252))
  for(const z of [5.31,-2.47]){
    // Stepped header over each opening with a line of luminous opal glass.
    box(2,3.083,z,.274,.719,z>0?2.43:2.69,ink,wood)
    box(2,2.727,z,.38,.053,2.64,gilt,gold)
    box(2,2.665,z,.301,.065,2.127,0xffd79c,basic)
    halo(2,2.643,z,2.17,1.074,0xffa452,.133)
    pool(2,2.49,z,2.67,0xffb666,3.3)
  }
  for(const [x,z] of [[0,5.323],[0,.4],[0,-4.772],[3.544,1.355]]){
    for(const [r,h,y,col] of [[.385,.083,3.402,bronze],[.085,.267,3.255,gilt],[.34,.065,3.109,bronze],[.315,.104,3.025,stone],[.271,.058,2.951,gilt],[.202,.067,2.889,stone]])
      k.cyl(x,y,z,r,h,col,col===stone?k.lamps:gold,16)
    for(let j=0;j<8;j++){
      const a=j*PI*.25
      rod([x+.326*Math.sin(a),3.113,z+.326*Math.cos(a)],[x+.226*Math.sin(a),2.856,z+.226*Math.cos(a)],.013,gilt,gold,5)
    }
  }
  stairs(k)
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
    glow.intensity=show?1.71:0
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
  at(1.024,1.704,-10.17,0,()=>{
    box(0,1.799,0,1.956,3.756,.21,0x26353b,k.marble)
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
      box(x,1.188,.149,1.003,2.374,.087,0x295052,wood)
      box(x,1.142,.2,.891,2.174,.023,ink,wood)
      box(x,.59,.22,.846,.918,.023,0x375459,wood)
      box(1.093*s,1.224,.19,.123,2.448,.132,bronze,gold)
      box(.159*s,1.092,.234,.112,.527,.032,bronze,gold)
      rod([.159*s,.937,.291],[.159*s,1.244,.291],.023,gilt,gold)
      for(const y of [.937,1.244])rod([.159*s,y,.209],[.159*s,y,.297],.019,gilt,gold)
      ring(x,1.697,.24,.284,.037,gilt,gold)
      cyl(x,1.697,.233,.269,.034,0x50818e,k.marble,28,.269,front)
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
  })
}

export function buildLanding(scene){
  const root=new T.Group(),batch=new T.Group(),k=atelier(batch,19385)
  const art=landingArt(k)
  Object.assign(k,art)
  scene.add(root)
  scene.background=new T.Color(0x0f1c27)
  scene.fog=new T.FogExp2(0x132230,.054)
  const status=k.unlit()
  k.lamps=k.unlit()
  const rear=assembly(k,batch,root,()=>wall(k,0,8.387,PI,4))
  const lift=assembly(k,batch,root,()=>elevator(k,0,0,0,status))
  const service=assembly(k,batch,root,()=>serviceDoor(k))
  const jam=assembly(k,batch,root,()=>jammedStair(k))
  const cartPose=trolley(k,batch,root)
  assembly(k,batch,root,()=>gallery(k))
  const hemi=new T.HemisphereLight(0xc9e6ff,0x9992a4,.41)
  const light=new T.DirectionalLight(0xaccdff,.29)
  light.position.set(-4,6,2)
  root.add(hemi,light)
  // Direction must stay fixed as the same room moves between world bands.
  root.add(light.target)
  const landingGlow=k.light(.09,2.693,-6.374,0xffc17d,3.78,6.27)
  const sideGlow=k.light(3.51,2.788,5.327,0xffc37c,3.2,4.68)
  root.add(landingGlow,sideGlow)
  let current
  function update(s,floor,reduced,inCar=null){
    const parent=inCar||scene
    if(root.parent!==parent)parent.add(root)
    root.position.z=inCar?0:centerZ(floor)
    rear.visible=!inCar
    jam.visible=floor===6
    service.visible=floor<5
    lift.visible=!inCar
    lift.position.set(floor<5?-2:0,0,floor<5?2:8.387)
    lift.rotation.y=floor<5?half:PI
    status.color.set(s.power?0x9affb5:0xd02519)
    k.lamps.color.setScalar(s.power?1.82:.093)
    if(floor!==current){art.set(floor);current=floor}
    const time=s.t||0,power=s.power||0,bolt=reduced?0:s.bolt||0
    const flicker=reduced?0:.119*Math.sin(9.187*time)*Math.sin(5.903*time)
    hemi.intensity=.418+.397*power+bolt*1.71
    light.intensity=.268+.277*power+.31*bolt
    landingGlow.intensity=4.17+1.71*power+flicker
    sideGlow.intensity=3.28+1.43*power+flicker
    cartPose(floor===5,s.cart??-1)
  }
  return {update}
}
