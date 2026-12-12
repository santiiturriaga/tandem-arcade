import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {roof,gold,hud,tether,harbor,shard,relayGear,runnerWake} from '../games/skyline.js'
import {rng,TAU,label,rect,glow} from '../lib/kit.js'
const {sin,cos,abs,min,max}=Math
const tones=['#51f8ff','#ff768b']
export function createScene(T,renderer,initial){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(42,16/9,.5,5300)
  const focal=360/Math.tan(21*Math.PI/180)
  const sky=document.createElement('canvas')
  sky.width=1600;sky.height=900
  const dc=sky.getContext('2d');dc.scale(1.25,1.25);harbor(dc)
  const bg=new T.CanvasTexture(sky);bg.colorSpace=T.SRGBColorSpace;scene.background=bg
  const sunset=document.createElement('canvas')
  sunset.width=sky.width;sunset.height=sky.height
  sunset.getContext('2d').drawImage(sky,0,0)
  let dusk=0
  const sun=new T.DirectionalLight(0xffb276,3.4)
  sun.position.set(4,5,-6);scene.add(sun)
  const key=new T.DirectionalLight(0xc9e4ff,1.8)
  key.position.set(-4,3,6)
  scene.add(key,new T.HemisphereLight(0xffdcff,0xcda1ff,1.12))
  scene.fog=new T.FogExp2(0xe58c9e,.000215)
  const group=(g)=>{const a=new T.Group();g.add(a);return a}
  const batch=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,flatShading:true})
  const unlit=new T.MeshBasicMaterial({vertexColors:true})
  const boxG=new T.BoxGeometry(1,1,1)
  const geo=new T.SphereGeometry(1,14,11)
  const basic=new Map()
  function mat(col,lit=false){
    const k=col+'-'+lit
    if(!basic.has(k))basic.set(k,lit?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.49,metalness:.12}))
    return basic.get(k)
  }
  function shape(parent,geometry,material,x,y,z){
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z);parent.add(m);return m
  }
  function oval(parent,x,y,z,w,h,d,col,lit=false){
    const o=shape(parent,geo,mat(col,lit),x,y,z);o.scale.set(w,h,d);return o
  }
  function building(parent,build){
    const bins=[[],[]]
    const add=(x,y,z,w,h,d,col,lit=0,rot=0)=>{
      const g=boxG.toNonIndexed()
      g.scale(w,h,d);g.rotateZ(rot);g.translate(x,y,z)
      const a=new Float32Array(108),tone=new T.Color(col)
      for(let i=0;i<a.length;i+=3)tone.toArray(a,i)
      g.setAttribute('color',new T.BufferAttribute(a,3))
      bins[lit].push(g)
    }
    build(add)
    for(let j=0;j<2;j++){
      if(!bins[j].length)continue
      shape(parent,mergeGeometries(bins[j]),j?unlit:batch,0,0,0)
      bins[j].forEach(g=>g.dispose())
    }
  }
  const distanceCity=group(scene)
  const random=rng(219)
  building(distanceCity,add=>{
    for(let i=0;i<36;i++){
      const x=i*214-3840,w=90+random()*105,h=340+random()*380,z=-710-random()*930
      add(x,h/2-880,z,w,h,176,0x38244f)
      add(x-24,h-863,z,46,34,56,0x54295c)
      add(x-24,h-815,z,2,82,2,0x28213c)
      for(let yy=28;yy<h-33;yy+=39){
        add(x,yy-878,z+90,w-13,18,6,0x291d46)
        if(random()<.71)add(x+(random()-.5)*w*.7,yy-877,z+94,w*.28,13,2,random()>.4?0xff9969:0xb674ba,1)
      }
    }
  })
  const rooms=[]
  for(let i=0;i<=25;i++){
    const r=roof(initial.seed,i),g=group(scene)
    g.position.set(r.x,360-r.y,0);rooms.push(g)
    const w=r.end-r.x
    const face=[0x272343,0x253354,0x422341][i%3]
    building(g,add=>{
      add(w/2,-238,-114,w,446,272,face)
      add(w/2,-10,-110,w,20,265,0x766080)
      for(let j=0;j<3;j++)add(w/2,-24-11*j,24,w,7,7,j===1?0x161b36:0x55466a)
      add(w/2,-3,25,w,5,2,0xffb474,1)
      for(let n=0;n<4;n++)for(let j=0;j<Math.floor(w/64);j++){
        const x=33+j*64,y=-90-n*70
        add(x,y,24,49,53,6,0x111831)
        const col=random()<.27?random()<.5?0xf19667:0xd46283:0x2e3152
        add(x,y+4,30,40,39,3,col,1)
        add(x,y+5,33,3,42,3,0x141426)
        add(x,y+2,33,41,3,3,0x17152d)
      }
      for(let j=36;j<w-30;j+=75){
        add(j,21,-210,3,43,4,0x2d1c40)
        add(j,44,-210,73,3,4,0x502d46)
        add(j,28,-210,73,2,2,0x502d46)
      }
      for(let j=89;j<w-125;j+=207){
        add(j,24,-150,89,48,64,0x413851)
        add(j,48,-150,94,4,68,0x755068)
        for(let n=0;n<5;n++)add(j,11+6*n,-116,71,3,4,0x231e41)
      }
      if(i<25){
        for(let n=0;n<7;n++)add(w-9-n*18,1.2,2,11,2.4,35,0xffd15b,1)
        add(w-14,45,-88,3,90,3,0x2b2232)
        add(w-44,76,-88,57,25,3,r.long?0xff3049:0xffdb44,1)
        for(let k=0;k<3;k++)add(w-64+16*k,76,-84,5,15,2,0x491c43,1,-.37)
      }else{
        for(const x of [100,420]){
          add(x,86,-122,10,172,10,0x171327)
          for(let j=0;j<6;j++)add(x,20+j*27,-122,11,9,11,0xffbb3c,1)
        }
        for(let j=0;j<14;j++)for(let k=0;k<3;k++)add(111+23*j,162+k*19,-122,23,19,4,(j+k)%2?0xf5f4ff:0x17142c,1)
      }
    })
  }
  boxG.dispose()
  const bodies=tones.map((tone,i)=>{
    const root=group(scene),body=group(root),suit=i?0x4d1630:0x083956
    const face=group(body);face.position.y=24
    oval(face,0,0,0,16,15,14,tone)
    oval(face,5,0,2,13.5,10.7,14,0x101731)
    oval(face,9,2,14,6.7,2.1,2,0xc2ffff,true)
    oval(face,-6,-1,12,5,5,3,suit)
    oval(face,-6,-1,15,3,3,1,tone,true)
    oval(body,0,0,0,12,17,11,suit)
    oval(body,1,10,1,12.5,5,11.8,tone)
    oval(body,-11,0,0,6,11,9,0x242239)
    const scarf=group(body);scarf.position.set(-8,10,-4)
    oval(scarf,-15,0,0,21,3.5,6,tone)
    const limbs=[]
    for(const j of [-1,1])for(const arm of [false,true]){
      const pivot=group(body);pivot.position.set(arm?0:-1,arm?5:-11,j*(arm?11:6))
      const child=group(pivot)
      const l=arm?12:15
      oval(pivot,0,-l/2,0,4.9,l*.68,5,arm?tone:suit)
      child.position.y=-l
      oval(child,0,-l/2,0,4.7,l*.69,4.5,0x17162d)
      oval(child,arm?0:4,-l,0,arm?5.7:9,4,5.5,arm?tone:0xedf1ff)
      if(!arm)oval(child,4,-l-3,0,9.2,1.9,5.7,tone,true)
      limbs.push({arm,pivot,child,j})
    }
    return {root,body,face,scarf,limbs}
  })
  const litOrbs=new T.PointLight(0x73eaff,10000,280)
  scene.add(litOrbs)
  function draw(s,view,c){
    const {t,cam}=s
    // Shift the harbor toward blue hour as the runners cross the city.
    const nextDusk=min(24,max(0,Math.floor(cam/970)))
    if(nextDusk!==dusk){
      dusk=nextDusk
      const f=dusk/24
      dc.save()
      dc.drawImage(sunset,0,0,1280,720)
      dc.globalCompositeOperation='multiply'
      dc.globalAlpha=f*.82;dc.fillStyle='#432e96';dc.fillRect(0,0,1280,720)
      dc.globalCompositeOperation='screen'
      dc.fillStyle='#6071b0';dc.globalAlpha=f*.12;dc.fillRect(0,0,1280,720)
      dc.globalAlpha=f*.87
      const stars=rng(9876)
      for(let j=0;j<150;j++){
        const x=stars()*1280,y=stars()*204,r=stars()**3*1.6+.45
        dc.fillStyle=j%3?'#faedff':'#9ae8ff'
        dc.fillRect(x,y,r,r)
        if(r>1.88){dc.fillRect(x-2,y+.5,6,1);dc.fillRect(x+.5,y-2,1,6)}
      }
      dc.restore();bg.needsUpdate=true
      sun.intensity=3.4-f*2
      scene.fog.color.set(0xe58c9e).lerp(new T.Color(0x5d4084),f)
    }
    camera.position.set(cam+640,0,focal)
    distanceCity.position.x=cam-(cam*.49%2592)
    for(let i=0;i<rooms.length;i++){
      const g=rooms[i]
      g.visible=g.position.x<cam+1770&&g.position.x>cam-1830
    }
    const pts=[]
    for(let i=0;i<2;i++){
      const p=s.p[i],b=bodies[i],f=p.step,phase=sin(f),on=p.on,tilt=p.wind?-.38:-.17
      const y=p.down?min(p.y,623):p.y
      const py=360-y+46+(on?4*abs(cos(f)):0)
      b.root.position.set(p.x,py,i?-22:5)
      b.body.rotation.z=tilt-(p.flip?TAU*(1-p.flip/.39):0)
      b.face.rotation.z=on?.09:-.1
      b.scarf.rotation.z=.16*sin(f*1.8)-.1
      for(const {pivot,child,j,arm} of b.limbs){
        pivot.rotation.z=on?phase*j*(arm?-.92:1.12):p.down?j*.3:j*(arm?-1.8:1.01)
        child.rotation.z=arm?(on?1.03:.41):on?-.75+.62*cos(f)*j:-.94
      }
      pts.push({x:p.x,y:y-2})
    }
    litOrbs.position.copy(bodies[0].root.position);litOrbs.position.z+=55
    renderer.render(scene,camera)
    const [a,b]=s.p
    c.save();c.translate(-cam,0)
    for(let j=max(0,Math.floor(cam/970)-1);j<=min(24,Math.floor(cam/970)+3);j++){
      const r=roof(s.seed,j),n=roof(s.seed,j+1)
      if(n.x+85<cam||r.end>cam+1330)continue
      relayGear(c,s,r,n)
      for(let k=0;k<7;k++){
        const mask=+(a.roof>j||!!(a.roof===j&&a.mask&(1<<k)))+2*+(b.roof>j||!!(b.roof===j&&b.mask&(1<<k)))
        if(mask!==3){const coin=gold(r,n,k);shard(c,coin.x,coin.y,k,t,mask)}
      }
    }
    tether(c,pts[0],pts[1],t,a.wind||b.wind||a.down||b.down)
    s.p.forEach((p,i)=>{
      const xx=p.x, yy=pts[i].y
      runnerWake(c,p,i)
      if(p.wind)glow(c,xx,yy-40,75,tones[i]+'55')
      if(p.down){
        const q=s.p[1-i],x=max(cam+100,min(cam+1180,xx))
        const name=q.down||q.cooldown>p.down?'HOLD ON':s.solo&&!i?'RESCUE!':view.local&&!i?'/ TO RESCUE':'SHIFT TO RESCUE'
        rect(c,x-91,yy-134,182,40,'#151228ef',9)
        label(c,name,x,yy-118,16,tones[i])
        rect(c,x-75,yy-103,150*p.down/1.62,4,tones[i],2)
      }else if(p.flash||s.t<2.3){
        const name=p.flash?p.show:s.solo&&i?'CPU':'P'+(i+1)
        const w=name.length*9+21
        rect(c,xx-w/2,yy-127,w,26,'#151228df',7)
        label(c,name,xx,yy-114,15,tones[i])
      }else if(!p.on&&p.air&&!p.spring){
        for(const sign of [-1,1]){
          c.beginPath();c.moveTo(xx,yy+8);c.lineTo(xx+sign*7,yy+14)
          c.strokeStyle=tones[i];c.lineWidth=3;c.stroke()
        }
      }
    })
    c.restore();hud(c,s,view)
  }
  return {scene,draw}
}
