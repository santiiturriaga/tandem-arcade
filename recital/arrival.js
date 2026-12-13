import * as T from 'three'
import {atelier,PI,sides,surface,radial,oval} from '../mystery/world/noirKit.js'
import {skyline,pavement,downpour} from './streetWeather.js'
import {meridian} from './streetHotel.js'
import {yellowCab} from './streetCab.js'
import {arrivalDuration} from './streetLayout.js'
import {traffic} from './curbTraffic.js'
import {pedestrians,streetWardrobe} from './curbWalkers.js'

const {sin,max,min}=Math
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
      // Keep the middle mullion under the fascia, clear of the lettering.
      const top=j===1?2.97:4.034
      box(x-3.622+j*3.621,top/2,-22.039,j===1?.132:.264,top,.345,0x3f404b)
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
  // The shopfront footway has a dry inner edge under the awnings and
  // enough space for two streams of people between the windows and lamps.
  box(0,-.058,-23.346,96,.14,2.883,0x494855,marble)
  box(0,-.059,-24.80,96,.147,.149,0x8a8d90,marble)
  for(let j=-27;j<=27;j++)box(j*1.48,.013,-23.35,.014,.004,2.84,0x242831)
  for(const z of [-37.4,-24.55])for(let i=-3;i<=3;i++){
    const x=z< -30?i*12-5.48:(i*15.196-3.8)*.874
    cyl(x,1.93,z,.095,4.01,iron,gold,12,.053)
    for(const [y,r,h] of [[.137,.24,.31],[.442,.174,.367],[.688,.121,.082],[3.655,.112,.106],[3.76,.189,.158],[3.921,.254,.119]])cyl(x,y,z,r,h,iron,gold,12,r*.765)
    ball(x,4.165,z,.237,.339,.237,0xffeac4,basic,12)
    cyl(x,4.441,z,.207,.103,iron,gold,12,.103)
    cyl(x,4.562,z,.075,.17,iron,gold,8,.03)
    halo(x,4.113,z,3.61,3.81,0xffb75e,.93)
    if(z<-30)k.pool(x,.5,z,5,0xffc861,2)
  }
}

export function buildArrival(scene,count=2){
  scene.fog=new T.FogExp2(0xb4a495,.021)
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
  const figure=streetWardrobe(),walkers=pedestrians(scene,figure)
  const ride=yellowCab(k,cab,flush,scene,count,figure,roll)
  const flow=traffic(k,scene,flush)
  const enter=meridian(k,scene,flush,count)
  skyline(k)
  pavement(k,cab);avenue(k)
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
  function roll(cab,time,reduced,stop){
    const leave=max(0,time-17.65),brake=max(0,7.75-time)
    // The quadratic comes to rest at the kerb. Match the tangent to
    // the cruising speed so the wheels never jump a frame under braking.
    const approach=brake>2.75?3.38*(brake-1.375):3.38*brake*brake/5.5
    const away=leave>2.6?7.8*(leave-1.3):1.5*leave*leave
    const lane=ease(approach/14.5),merge=ease(away/16)
    const x=stop+approach-away
    cab.position.set(x,-.125,-35.63+3.67*lane+2.8*merge)
    const steer=(p,d,w)=>-Math.atan(6*d*p*(1-p)/w)
    const yaw=steer(min(1,approach/14.5),3.67,14.5)-steer(min(1,away/16),2.8,16)
    const rock=reduced?0:.009*sin(min(1,max(0,(time-7.38)/.64))*PI*2)
    cab.rotation.set(0,yaw,rock,'YXZ')
    cab.visible=x> -38
  }
  function update(time,mode,reduced=false){
    inside.intensity=.67-.56*ease((time-15.81)/.54)
    ride(time,mode==='intro',reduced)
    enter(time);rain(time,reduced);flow(time);walkers(time)
  }
  function film(cam,t,reduced=false){
    const shot=(x,y,z,a,b,c,fov)=>{
      cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov
    }
    if(t<8.15){
      // Establish from across the avenue. The camera is on a high jib,
      // panning past the lit blade sign to settle on the entrance.
      const u=1-(1-t/8.15)**2
      shot(-7.8,16.2-2.5*u,-25.8,9.45-9.45*u,2.99-1.14*u,-35.26-2.49*u,43-4.25*u)
    }else if(t<15.23){
      const u=ease((t-8.15)/7.08)
      shot(-1.34+.77*u,1.16+.23*u,-40.8-1.25*u,-.04-.36*u,.89-.036*u,-36.92-.41*u,37.8+.6*u)
    }else{
      // A single dolly from the bonnet along the centre of the runner.
      // Only the lens rises on the stair flight. Keeping it below the
      // canopy leaves the entire brass doorway in view as it opens.
      const u=ease((t-17.7)/(arrivalDuration-17.7))
      const turn=ease((t-16.01)/4.79),climb=ease((t-19.02)/6.33)
      const stride=ease((t-16.41)/4.13),through=ease((t-25.8)/4.4)
      const pace=max(0,t-16.86)
      shot(-3.9*(1-turn),2.51-.57*turn+1.15*climb,-36.19-8.48*u,
        -.28*(1-turn),.936+.405*stride+.908*climb+.18*through,
        -37.99-.915*pace+.86*ease((t-24.5)/1.84),39+6*stride+4*ease((t-23.1)/3)-7*through)
    }
  }
  update(0,'intro')
  return {update,film}
}
