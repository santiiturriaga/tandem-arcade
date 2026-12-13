import * as T from 'three'
import {atelier,surface,PI,tau,noise,sides} from '../mystery/world/noirKit.js'
import {fittings} from './amenityFittings.js'
import {baths} from './amenityPool.js'
import {galley} from './amenityKitchen.js'

const ink=0x152f37,brass=0xe7b478
function tiles(k,pool){
  return k.phong(surface(512,512,(c,w,h)=>{
    c.fillStyle=pool?'#617b76':'#7d827b';c.fillRect(0,0,w,h)
    const width=pool?32:64,height=32
    for(let j=-1;j<16;j++)for(let i=-1;i<17;i++){
      const x=i*width+(pool?0:(j&1)*32),y=j*height
      c.fillStyle=k.choose(pool?['#f6e9cd','#f7edcf','#e8e1cd','#e4e1cb']:['#f1e6cb','#f9ecca','#f5eacd','#fff1d8'])
      c.fillRect(x+1,y+1,width-1,height-1)
      c.fillStyle='#fff5d978';c.fillRect(x+1,y+1,width-2,1.5)
      c.fillStyle='#77706445';c.fillRect(x+1,y+height-2,width-2,2)
    }
    noise(c,w,h,k.rnd,12)
  },true),38,0x413d38)
}
function labels(k){
  const cache=new Map()
  return (x,y,z,w,h,text)=>{
    if(!cache.has(text)){
      const width=Math.round(96*w/h)
      cache.set(text,k.phong(surface(width,96,(c,W,H)=>{
        c.fillStyle='#102b30';c.fillRect(0,0,W,H)
        c.fillStyle=c.strokeStyle='#ffdc9b'
        c.lineWidth=2
        for(const i of [4,8])c.strokeRect(i,i,W-2*i,H-2*i)
        c.textAlign='center';c.textBaseline='middle';c.font='bold 45px Georgia'
        c.fillText(text,W/2,H*.525,W-36)
        noise(c,W,H,k.rnd,9)
      }),16))
    }
    k.box(x,y,z,w+.043,h+.041,.053,brass,k.gold)
    k.plane(x,y,z+.031,w,h,0xffffff,cache.get(text))
  }
}
function returnDoor(k){
  const {at,box,glass,gold,rod,label,wood,pool}=k
  at(0,0,11.54,PI,()=>{
    box(0,1.31,0,2.94,2.62,.144,ink,wood)
    for(const s of sides){
      const x=s*.605
      box(x,1.235,.099,1.183,2.47,.09,0x634332,wood)
      for(const [y,h] of [[.517,.714],[1.684,1.304]]){
        box(x,y,.157,.933,h,.049,brass,gold)
        box(x,y,.184,.871,h-.067,.036,ink,k.marble)
        if(y>1){
          k.plane(x,y,.208,.87,h-.066,0xb1dce4,glass)
          for(let j=-3;j<=3;j++)rod([x,1.125,.217],[x+j*.124,2.225,.217],.009,brass,gold,4)
        }
      }
      box(s*1.314,1.243,.143,.067,2.49,.138,brass,gold)
      rod([s*.123,.884,.283],[s*.123,1.265,.283],.03,brass,gold)
      for(const h of [.884,1.265])rod([s*.123,h,.117],[s*.123,h,.282],.026,brass,gold)
    }
    box(0,2.995,.154,1.164,.065,.22,brass,gold)
    box(0,2.951,.216,.973,.042,.134,0xffda8e,k.basic)
    k.halo(0,2.943,.291,2.34,.55,0xffbd61,.47)
    label(0,2.729,.109,2.67,.382,'RETURN   TO   LANDING')
    pool(0,2.511,.68,3.62,0xffcc86,2.47)
  })
}

function skeletonKey(k,pool){
  const {box,rod,ring,ball,halo,gold}=k
  const light=k.unlit(),bright=0xffd477
  const key=k.part(()=>{
    // Openwork bow, cheekbones, black eye sockets and a serrated bit.
    ring(0,.133,0,.157,.021,bright,light,null,tau,24,6)
    ball(0,.151,0,.112,.103,.072,0xffeaaf,light,15)
    box(0,.068,0,.131,.093,.088,bright,light)
    for(const s of sides){
      for(const t of sides){
        ball(t*.045,.162,s*.064,.033,.038,.022,ink,k.matte,10)
        rod([t*.054,.072,s*.049],[t*.054,.042,s*.049],.006,ink,k.matte,4)
      }
      ball(0,.111,s*.068,.013,.021,.009,ink,k.matte,6)
    }
    rod([0,.007,0],[0,-.302,0],.024,bright,light,10)
    for(const y of [-.038,-.078,-.263])k.cyl(0,y,0,.041,.019,0xc68d49,gold,10)
    for(const h of [-.203,-.258])box(.056,h,0,.099,.037,.039,bright,light)
    halo(0,.078,0,1.16,1.33,0xffae39,.89)
    halo(0,.078,0,.65,.74,0xffdf7c,.86)
  })
  key.name='Meridian • skull key'
  key.position.set(pool?0:6.42,0,pool?-7.51:-10.87)
  return (s,t)=>{
    const visible=pool?(s.pool?.drain||0)>=.86:(s.kitchen?.open||0)>=.85
    key.visible=visible&&!s.keys?.[pool?1:2]
    if(!key.visible)return
    key.position.y=(pool?.385:1.476)+.052*Math.sin(t*2.33)
    key.rotation.y=(pool?PI:0)+.51*Math.sin(t*1.6)
    light.color.setScalar(1.28+.17*Math.sin(t*3.94))
  }
}

export function buildAmenity(scene,level){
  const pool=level===11,root=new T.Group(),batch=new T.Group(),k=atelier(batch,1938+level)
  root.position.z=pool?440:480
  root.name=pool?'The Meridian baths':'The Meridian kitchens'
  scene.add(root)
  const flush=()=>{
    k.finish()
    if(batch.children.length)root.add(...batch.children.slice())
  }
  k.part=fn=>{
    flush()
    const part=new T.Group()
    fn();k.finish()
    part.add(...batch.children.slice())
    root.add(part)
    return part
  }
  k.tiles=tiles(k,pool)
  k.label=labels(k)
  const polish=fittings(k,pool)
  const room=pool?baths(k,root):galley(k,root)
  returnDoor(k)
  const showKey=skeletonKey(k,pool)
  flush()
  const hemi=new T.HemisphereLight(0xffffff,pool?0x749d9b:0xae8d77)
  const light=new T.DirectionalLight(pool?0xffedd3:0xffd09e)
  light.position.set(4,8,3)
  // Two short reaches keep the operating stations legible in the blackout.
  const warm=new T.PointLight(0xffbc6d,0,4.6,1.6),cool=new T.PointLight(0x8bdcff,0,4.2,1.62)
  warm.position.set(...(pool?[-8.8,2.13,-9.38]:[-5.44,2.49,-9.68]))
  cool.position.set(...(pool?[7.15,1.92,-4.8]:[6.42,2.55,-9.29]))
  root.add(warm,cool)
  scene.add(hemi,light)
  scene.background=new T.Color(ink)
  scene.fog=new T.FogExp2(ink,.018)
  const halos=new Set()
  root.traverse(o=>{if(o.geometry?.attributes.haloSize)halos.add(o.material)})
  return {update(s,fast,reduced){
    const time=reduced?0:s.t||0
    const lit=s.power&&!s.dark,preview=s.tour&&lit
    const exposure=preview?1:lit?.28:s.power?.091:.026
    const ambient=preview?1:lit?.27:s.power?.081:.026
    hemi.color.setHex(preview?(pool?0xe5f6ff:0xffefd4):0x94bcd8)
    hemi.intensity=ambient*(pool?1.18:1.37)
    light.intensity=ambient*(pool?.92:.77)+(reduced?0:s.bolt||0)
    scene.fog.color.setHex(preview?(pool?0x244859:0x39302a):pool?0x081622:0x11121c)
    k.basic.color.setScalar(preview?1:s.power?.32:.012)
    for(const m of halos)m.opacity=preview?1:s.power?.71:.08
    warm.intensity=preview?.36:pool?(s.power?1.16:.21):s.kitchen?.oven?.28:1.49
    cool.intensity=preview?.43:pool?(s.pool?.pump?1.23:.31):s.kitchen?.oven?1.34:.45
    polish(preview?1:s.power?.32:.095,s.power)
    showKey(s,time)
    room(s,time,fast,exposure)
  }}
}
