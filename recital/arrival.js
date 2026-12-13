import * as T from 'three'
import {atelier,PI,sides,surface,radial} from '../mystery/world/noirKit.js'
import {skyline,pavement,downpour} from './streetWeather.js'
import {meridian} from './streetHotel.js'
import {yellowCab} from './streetCab.js'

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
  scene.fog=new T.FogExp2(0x233649,.033)
  scene.background=new T.Color(0x0b192c)
  const cab=new T.Group(),batch=new T.Group()
  cab.name='5T93 • Fifth Avenue Cab Co.'
  scene.add(cab)
  const k=atelier(batch,1938)
  const flush=group=>{k.finish();group.add(...batch.children)}
  const faces=Array.from({length:6},(_,i)=>surface(128,128,(c,w,h)=>{
    c.fillStyle='#0a131d';c.fillRect(0,0,w,h)
    if(i===3)return
    const sky=c.createLinearGradient(0,0,0,128)
    sky.addColorStop(0,'#a1c5e0');sky.addColorStop(.39,'#34516c');sky.addColorStop(.62,'#0c1622')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.filter='blur(3px)';c.fillStyle='#ffbe6c'
    for(let y=24;y<72;y+=18)for(let x=9;x<120;x+=17)if(k.rnd()>.5)c.fillRect(x,y,8,14)
    c.fillStyle='#ffe5a6';c.fillRect(0,78,128,3)
  }).image)
  const env=new T.CubeTexture(faces)
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  Object.assign(k.gold,{envMap:env,combine:T.AddOperation,reflectivity:.31})
  const ride=yellowCab(k,cab,flush)
  const clouds=skyline(k)
  pavement(k,cab);avenue(k);meridian(k)
  for(const s of sides){
    k.pool(s*2.7,1.59,-41.45,3.88,0xff9d44,1.43)
    k.pool(s*1.45,3.13,-45.285,4.512,0xffb760,1.22)
  }
  flush(scene)
  const rain=downpour(scene,k,cab)
  const moon=new T.HemisphereLight(0xb4d5ff,0x938095,.927)
  const rim=new T.DirectionalLight(0xafcdfa,.887)
  rim.position.set(1,3,-1.5);scene.add(moon,rim)
  const door=new T.PointLight(0xffcf88,6.76,8,1.78)
  door.position.set(.16,3.478,-43.236);scene.add(door)
  const curb=new T.PointLight(0xffcb75,11,11,1.54)
  curb.position.set(-2.26,3.431,-38.525);scene.add(curb)
  const inside=new T.PointLight(0xffc37b,.466,1.85,1.36)
  inside.position.set(.417,1.513,-.275);cab.add(inside)
  let phase=0,last='intro',resume=0
  function update(t,mode,reduced=false){
    if(mode==='walk'&&last==='intro')resume=max(4.65,phase)
    last=mode
    const time=phase=mode==='intro'?t:resume+t
    const depart=max(0,time-4.65),brake=max(0,3.8-time)
    const x=-.829+brake*brake*.78-2.486*depart*depart
    cab.position.set(x,-.125,-35.128+min(1.76,.088*brake*brake+.146*depart*depart))
    cab.rotation.y=.08*ease(depart/1.4)*(1-ease((depart-2.6)/.86))-.094*ease(brake/2.3)
    cab.visible=x> -39
    inside.intensity=time<4?.48:.038
    if(cab.visible)ride(time,time<4,reduced)
    rain(time,reduced)
    const flash=reduced?0:Math.max(0,1-Math.abs((time+7.1)%13.2-13)*5)
    moon.intensity=.927+flash*.552
    clouds.color.setScalar(.62+.48*flash)
  }
  function film(cam,t,reduced=false){
    if(t<4){
      const turn=ease((t-.674)/2.475),roll=reduced?0:.006*(1-turn)*sin(17.6*t)
      cam.position.set(1.113-.316*turn,1.316+roll,-.173-.169*turn).applyQuaternion(cab.quaternion).add(cab.position)
      cam.rotation.set(-.012+.274*turn,2.034-1.963*turn+cab.rotation.y,roll*.52,'YXZ')
      cam.fov=66-7*turn
    }else{
      const drive=ease((t-4.48)/2.127),sweep=ease((t-6.004)/1.996)
      const x=(1.967-drive*.956)*(1-sweep),y=1.449+.161*sweep,z=-38-.721*(1-sweep)
      cam.position.set(x,y,z)
      cam.rotation.set(-.03*(1-drive)+.094*drive+.056*sweep+.104*sin(PI*sweep),(2.461-.713*drive)*(1-sweep),0,'YXZ')
      cam.fov=57+9*sweep
    }
  }
  update(0,'intro')
  return {update,film}
}
