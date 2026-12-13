import * as T from 'three'
import {atelier,PI,sides,surface,radial,oval} from '../mystery/world/noirKit.js'
import {skyline,pavement,downpour} from './streetWeather.js'
import {meridian} from './streetHotel.js'
import {yellowCab} from './streetCab.js'
import {arrivalDuration} from './streetLayout.js'
import {traffic} from './curbTraffic.js'

const {sin,cos,max,min}=Math
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}

function avenue(k){
  const {cyl,halo,ball,box,plane,basic,rod,gold,unlit,marble,rnd,choose}=k
  const iron=0x172735
  const shop=unlit(surface(512,256,(c,w,h)=>{
    c.fillStyle='#352731';c.fillRect(0,0,w,h)
    radial(c,253,95,336,[[0,'#ffeaba'],[.7,'#d18143'],[1,'#442f33']])
    for(let j=0;j<12;j++){
      c.fillStyle='#231c2385';c.fillRect(j*44,128+rnd()*101,25,160)
    }
    for(let j=0;j<4;j++){
      const x=42+j*129
      c.fillStyle='#46312b';c.fillRect(x,0,3,66)
      oval(c,x,66,18,8,'#4d2b25')
      oval(c,x,71,15,4,'#fffad9')
      radial(c,x,79,56,[[0,'#ffefb788'],[1,'#ffe1a800']])
    }
    for(const x of [115,185,347,426]){
      oval(c,x,121+(x%3)*7,10,14,'#423035')
      oval(c,x,166+(x%3)*7,21,35,'#443035')
      oval(c,x-1,114+(x%3)*7,19,4,'#362935')
    }
    c.fillStyle='#261c29';c.fillRect(0,178,w,6);c.fillRect(0,221,w,35)
    c.fillStyle='#efb966';c.fillRect(0,185,w,3)
    for(let i=0;i<=6;i++){
      c.fillStyle='#191a20';c.fillRect(i*84,0,7,h)
    }
    c.fillRect(0,41,w,8)
  }))
  const signs=['C A F É    C E N T R A L','G A R M E N T S','P A R K    T H E A T R E','L U N C H E O N','B O O K S   &   M A P S'].map((text,i)=>unlit(surface(768,96,(c,w,h)=>{
    c.fillStyle=i%2?'#14282e':'#3f1319';c.fillRect(0,0,w,h)
    c.fillStyle=i%2?'#d4fbf8':'#ffb570';c.textAlign='center'
    c.font='bold 46px Georgia';c.shadowBlur=13;c.shadowColor=i%2?'#01bdbf':'#ff5521';c.fillText(text,384,64,718)
    for(const y of [7,87])c.fillRect(0,y,w,2)
  })))
  for(let i=-4;i<=4;i++){
    const x=i*7.598,ht=i===0||i===1?6:9+rnd()*6
    box(x,ht*.5,-19.9,7.6,ht,4.019,choose([0x392d31,0x424048,0x252631]),marble)
    box(x,ht,-21.939,7.706,.287,.482,0x514857,marble)
    plane(x,1.606,-21.94,6.676,2.646,0xb9c9d5,shop,[0,PI,0])
    plane(x,3.436,-22.01,7.036,.828,0xffffff,signs[(9+i)%5],[0,PI,0])
    box(x,3.912,-22.116,7.394,.102,.518,0x82735e,marble)
    box(x,.183,-22.089,7.32,.378,.322,iron)
    if(i%2===0){
      for(let j=-12;j<=12;j++){
        const cloth=j%2?0xe4d2a2:i%4?0x63323b:0x245056
        box(x+j*.278,2.875,-22.482,.279,.055,1.064,cloth,undefined,[-.322,0,0])
        box(x+j*.278,2.625,-22.987,.279,.183,.041,cloth)
      }
    }
    for(let j=0;j<3;j++){
      box(x-3.622+j*3.621,1.971,-22.039,.264,4.125,.345,0x3f404b)
      for(let y=5.036;y<ht-.5;y+=2.66){
        const xx=x+(j-1)*2.33
        box(xx,y,-21.903,1.226,1.805,.14,rnd()>.48?0x233850:0xd69855,basic)
        for(const d of [-.87,.19,.87])box(xx,y+d,-22.036,1.319,.09,.165,0x302934)
        box(xx,y,-22.011,.054,1.74,.075,iron)
      }
    }
    if(i%3===0){
      for(const s of sides)rod([x+s,ht,-20],[x+s,ht+2,-20],.101,iron)
      cyl(x,ht+2.56,-20,1.15,2.42,0x30262a,k.wood,14)
      for(let j=0;j<4;j++)cyl(x,ht+1.629+j*.593,-20,1.172,.046,iron)
      cyl(x,ht+4.077,-20,1.301,.747,iron,undefined,14,.04)
    }
  }
  // The elevated crossing breaks up the end of the avenue. A distant
  // station and rails sit in silhouette against the floodlit skyline.
  for(const s of sides){
    const x=s*25
    for(let j=0;j<3;j++){
      box(x,7.5,-52-j*2,9.9,15,2.02,iron)
      for(let i=-3;i<=3;i++)for(let q=0;q<4;q++)
        box(x+i*1.31,7.36+q*2.17,-50.98-j*2,.843,1.451,.024,rnd()<.29?0xc99861:0x283849,basic)
    }
    for(const z of [-48,-38,-23]){
      for(const a of sides){
        box(x+a*1.5,2.63,z,.343,5.53,.44,iron)
        for(const b of sides)rod([x+a*1.5,3.18,z],[x+a*1.5,5.32,z+b*2.2],.183,iron,undefined,5)
      }
      box(x,4.994,z,3.78,.351,.534,iron)
    }
    box(x,5.445,-34,4.14,.444,39.5,iron)
    for(const a of sides){
      for(const y of [5.22,5.899,6.775])box(x+a*2.1,y,-34,.119,.144,39.5,iron)
      for(let j=-15;j<=10;j++){
        const z=-30+j*1.51
        box(x+a*2.09,6.18,z,.098,1.115,.098,iron)
        rod([x+a*2.09,6.74,z],[x+a*2.09,5.913,z+1.497],.062,iron,undefined,4)
      }
      for(let j=-2;j<=2;j++){
        const z=-30+j*4.32
        ball(x+a*1.73,5.05,z,.169,.105,.169,0xffc464,basic)
        halo(x+a*1.73,4.975,z,2.5,2.5,0xff9240,1)
      }
    }
  }
  for(const z of [-37.4,-22.89])for(let i=-3;i<=3;i++){
    const x=i*12+(z< -30?-5.48:-2)
    cyl(x,1.93,z,.095,4.01,iron,gold,12,.053)
    for(const [y,r,h] of [[.137,.24,.31],[.442,.174,.367],[.688,.121,.082],[3.655,.112,.106],[3.76,.189,.158],[3.921,.254,.119]])cyl(x,y,z,r,h,iron,gold,12,r*.765)
    ball(x,4.165,z,.237,.339,.237,0xffeac4,basic,12)
    cyl(x,4.441,z,.207,.103,iron,gold,12,.103)
    cyl(x,4.562,z,.075,.17,iron,gold,8,.03)
    halo(x,4.113,z,3.61,3.81,0xffb75e,.93)
    if(z<-30)k.pool(x,.5,z,5,0xffc861,2)
  }
}

export function buildArrival(scene){
  scene.fog=new T.FogExp2(0xadacaa,.029)
  scene.background=new T.Color(0x7394ac)
  const cab=new T.Group(),batch=new T.Group()
  cab.name='5T93 • Fifth Avenue Cab Co.'
  scene.add(cab)
  const k=atelier(batch,1938)
  const flush=group=>{k.finish();group.add(...batch.children)}
  const faces=Array.from({length:6},(_,i)=>surface(128,128,(c,w,h)=>{
    c.fillStyle='#213442';c.fillRect(0,0,w,h)
    if(i===3)return
    const sky=c.createLinearGradient(0,0,0,128)
    sky.addColorStop(0,'#c9d8e1');sky.addColorStop(.39,'#7897ab');sky.addColorStop(.62,'#1d2c36')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.filter='blur(3px)';c.fillStyle='#ffbe6c'
    for(let y=24;y<72;y+=18)for(let x=9;x<120;x+=17)if(k.rnd()>.5)c.fillRect(x,y,8,14)
    c.fillStyle='#ffe5a6';c.fillRect(0,78,128,3)
  }).image)
  const env=new T.CubeTexture(faces)
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  Object.assign(k.gold,{envMap:env,combine:T.AddOperation,reflectivity:.31})
  const ride=yellowCab(k,cab,flush,scene)
  const flow=traffic(k,scene,flush)
  skyline(k)
  pavement(k,cab);avenue(k);meridian(k)
  for(const s of sides){
    k.pool(s*2.7,1.59,-41.45,3.88,0xff9d44,1.43)
    k.pool(s*1.45,3.13,-45.285,4.512,0xffb760,1.22)
  }
  flush(scene)
  const rain=downpour(scene,k,cab)
  const sky=new T.HemisphereLight(0xd5ebff,0xb79689,1.92)
  const rim=new T.DirectionalLight(0xffdc9d,2.27)
  rim.position.set(7,4,2.4);scene.add(sky,rim)
  const door=new T.PointLight(0xffcf88,6.76,8,1.78)
  door.position.set(.16,3.478,-43.236);scene.add(door)
  const curb=new T.PointLight(0xffcb75,11,11,1.54)
  curb.position.set(-2.26,3.431,-38.525);scene.add(curb)
  const inside=new T.PointLight(0xffc37b,.466,1.85,1.36)
  inside.position.set(.417,1.513,-.275);cab.add(inside)
  let phase=0,last='intro',resume=0
  function update(t,mode,reduced=false){
    if(mode==='walk'&&last==='intro')resume=max(11.45,phase)
    last=mode
    const time=phase=mode==='intro'?t:resume+t
    const leave=max(0,time-11.45),brake=max(0,6.2-time)
    // Cruise at a constant speed until the exterior reverse angle. Match
    // the derivative at the cut so the last four metres read as braking.
    const approach=brake>1.6?5.04*(brake-.8):1.575*brake*brake
    const away=1.968*leave*leave
    const lane=ease((approach-.13)/10.75),merge=ease(away/13.6)
    const x=-.565+approach-away
    cab.position.set(x,-.125,-35.63+3.67*lane+2.8*merge)
    const steer=(p,d,w)=>-Math.atan(6*d*p*(1-p)/w)
    const yaw=steer(min(1,max(0,(approach-.13)/10.75)),3.67,10.75)-steer(min(1,away/13.6),2.8,13.6)
    const rock=reduced?0:.016*sin(min(1,max(0,(time-5.91)/.56))*PI*2)
    cab.rotation.set(0,yaw,rock,'YXZ')
    cab.visible=x> -38
    inside.intensity=time<11.1?.71:.11
    ride(time,mode==='intro',reduced)
    rain(time,reduced);flow(time)
  }
  function film(cam,t,reduced=false){
    const shot=(x,y,z,a,b,c,fov)=>{
      cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov
    }
    const {x,z}=cab.position
    if(t<2.6){
      // Start out in the rain. The cab comes through the elevated tracks
      // and grows into frame as the camera descends to headlamp height.
      const u=t/2.6
      shot(10.5-3.19*u,3.27-2.36*u,-36.12-2.14*u,
        x-1.05,1.89-.89*u,z+.87,38+2*u)
    }else if(t<4.6){
      const turn=ease((t-2.64)/1.94),roll=reduced?0:.006*sin(t*17.6)
      cam.position.set(.49-.225*turn,1.231+roll,-.202-.11*turn).applyQuaternion(cab.quaternion).add(cab.position)
      cam.rotation.set(-.04+.132*turn,1.697-1.00*turn+cab.rotation.y,roll*.53,'YXZ')
      cam.fov=69-4*turn
    }else if(t<7.22){
      const u=(t-4.6)/2.62
      shot(-5.65+3.12*u,.57+.51*u,-38.44-1.82*u,
        x-.16+.64*u,1.07-.21*u,z-.37,36+2*u)
    }else if(t<11.42){
      // Hold the rear doorway in profile for both footfalls and the latch.
      const u=(t-7.22)/4.2
      const dolly=ease((t-7.51)/1.96)
      shot(-1.46+1.53*dolly+.16*u,1.02+.31*u,-39.68-1.84*dolly,
        -.19-.25*dolly,.78+.16*u,-36.85-.53*u,41-4*dolly)
    }else if(t<13.5){
      const u=(t-11.42)/2.08,p=ease(u)
      shot(2.68-1.06*u,1.29+.27*u,-40.78-.19*u,
        -.095-4.37*p,1.03+.27*u,-36.94+.86*u,52+2*u)
    }else{
      // Match directly into the walking camera at the foot of the runner.
      const u=ease((t-13.5)/(arrivalDuration-13.5))
      const bob=reduced?0:sin(PI*u)*.024*sin(17*u)
      cam.position.set(-.84+.24*u,1.61+bob,-38.70-1.75*u)
      cam.rotation.set(.477-.257*u+.082*sin(PI*u),-.102*(1-u),0,'YXZ')
      cam.fov=61+5*u
    }
  }
  update(0,'intro')
  return {update,film}
}
