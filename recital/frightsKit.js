import * as T from 'three'
import {atelier,noise,oval,path,radial,sides,surface} from '../mystery/world/noirKit.js'

const {PI,cos,sin}=Math
const brass=0xca9961,wood=0x643536,ebony=0x271b21

// One short, impossible stretch of the hotel. The timberwork, doors and
// fluorescent tubes are separate batches so they can move or lose power.
export function passage(scene,camera){
  const stock=new T.Group()
  const {rnd,box,plane,ball,rod,ring,halo,shade,finish,at,phong,unlit,gold,wood:oak}=atelier(stock,1882)
  function batch(parent=scene){
    finish()
    const part=new T.Group()
    part.add(...stock.children)
    parent.add(part)
    return part
  }
  const paper=phong(surface(256,384,(c,w,h)=>{
    c.fillStyle='#78655b';c.fillRect(0,0,w,h)
    for(let j=-1;j<=4;j++)for(let i=-1;i<=2;i++){
      const x=128*i+(j&1)*64,y=96*j
      path(c,[[x-64,y-48],[x,y+48],[x+64,y-48]],null,'#a39374',2)
      for(let a=-1.2;a<1.3;a+=.3){
        const u=x+45*sin(a),v=y+19-55*cos(a)
        path(c,[[x,y+35],[u,v]],null,'#49363b',2)
        oval(c,u,v,3.5,9,'#403335',a)
      }
    }
    for(let i=0;i<100;i++)oval(c,rnd()*w,rnd()*h,rnd()*4,rnd()*110,'#22131917')
    noise(c,w,h,rnd,42,true)
  },true))
  const cloth=phong(surface(256,256,(c,w,h)=>{
    c.fillStyle='#662135';c.fillRect(0,0,w,h)
    for(const x of [18,238]){
      c.fillStyle='#c48c61';c.fillRect(x-7,0,14,h)
      c.fillStyle='#3b232d';c.fillRect(x-5,0,10,h)
    }
    for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      const x=50+52*i,y=(j+.5)*h/6
      path(c,[[x,y-16],[x+10,y],[x,y+16],[x-10,y]],'#361b2c','#a45c44',2)
    }
    noise(c,w,h,rnd,44,true)
  },true),8,0x040205)
  const sky=unlit(surface(256,512,(c,w,h)=>{
    c.fillStyle='#18263b';c.fillRect(0,0,w,h)
    radial(c,132,216,310,[[0,'#ffffea'],[.35,'#aff0f6'],[1,'#283659']])
    for(let i=0;i<900;i++)oval(c,rnd()*w,rnd()*h,rnd()*1.4,rnd()*47,'#0c1a2510',-.035)
    noise(c,w,h,rnd,18)
  }))
  plane(0,0,-4,3.4,13,wood,oak,[-PI/2,0,0],2,11)
  plane(0,.006,-4,1.6,13,0xffffff,cloth,[-PI/2,0,0],1,8)
  plane(0,2.8,-4,3.4,13,0x4c4647,oak,[PI/2,0,0],3,10)
  plane(0,1.4,-10.45,3.4,2.8,0xffffff,sky)
  for(let i=-4;i<=4;i++)box(i*.39,1.4,-10.39,.042,2.8,.08,ebony)
  for(const y of [.26,1.97,2.08,2.6])box(0,y,-10.39,3.4,.045,.08,ebony)
  for(const s of sides){
    plane(s*1.7,1.4,-4,13,2.8,0xffffff,paper,[0,-s*PI/2,0],15,2)
    box(s*1.68,.43,-4,.07,.86,13,wood,oak)
    for(const y of [.11,.83,.91,2.65,2.76]){
      box(s*1.626,y,-4,.09,.073,13,ebony,oak)
      box(s*1.572,y+.017,-4,.022,.012,13,brass,gold)
    }
    for(let i=0;i<19;i++)box(s*1.63,.43,2-i*.68,.08,.72,.051,ebony,oak)
  }
  const bays=[.12,-2.4,-4.92,-7.44,-9.96]
  for(const z of bays){
    box(0,2.72,z,3.4,.19,.24,wood,oak)
    box(0,2.622,z,3.2,.015,.15,brass,gold)
    for(const s of sides){
      box(s*1.57,1.4,z,.21,2.8,.22,wood,oak)
      for(let i=-1;i<=1;i++)box(s*(1.58+.069*i),1.4,z+.113,.012,2.8,.02,brass,gold)
      for(const y of [.2,2.44,2.52])box(s*1.55,y,z,.27,.062,.28,brass,gold)
      box(s*1.425,1.66,z,.09,.59,.1,ebony)
      for(const y of [1.54,1.94])box(s*1.33,y,z,.19,.042,.17,brass,gold)
      shade(s*1.39,z,.75,1.1)
    }
  }
  batch()
  const lamps=bays.map(z=>{
    const bulb=unlit()
    for(const s of sides){
      for(let i=-1;i<=1;i++)box(s*1.305,1.74,z+.047*i,.09,.373,.04,0xffedd0,bulb)
      halo(s*1.28,1.75,z+.12,1.17,1.71,0xffac61,.64)
    }
    const bay=batch()
    const haloMesh=bay.children.find(m=>m.material.transparent)
    const bloomShader=haloMesh.material.onBeforeCompile
    haloMesh.material=haloMesh.material.clone()
    haloMesh.material.onBeforeCompile=bloomShader
    return {bulb,glow:haloMesh.material,z}
  })

  // A reveal of cold light gets narrower as the door comes to rest.
  const door=new T.Group()
  scene.add(door)
  for(const s of sides){
    box(1.19*s,1.4,0,1.07,2.8,.13,0xffffff,paper)
    box(.71*s,1.21,.091,.135,2.42,.17,ebony,oak)
    for(const x of [.665,.743,.79])box(x*s,1.23,.185,.018,2.46,.021,brass,gold)
    for(const y of [.13,.85,2.43])box(1.23*s,y,.089,.91,.085,.121,wood,oak)
  }
  box(0,2.6,0,1.34,.46,.15,wood,oak)
  for(const y of [2.37,2.44,2.49])box(0,y,.15,1.69,.039,.115,brass,gold)
  batch(door)
  const plate=unlit(surface(256,128,(c,w,h)=>{
    c.fillStyle='#261c20';c.fillRect(0,0,w,h)
    c.strokeStyle='#d5ab68';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12)
    c.fillStyle='#ffefcd';c.font='bold 78px Georgia';c.textAlign='center';c.fillText('013',128,89)
    noise(c,w,h,rnd,22)
  }))
  at(.64,0,0,0,()=>{
    box(0,1.18,0,1.27,2.34,.085,wood,oak)
    for(const [y,h] of [[.51,.67],[1.54,1.17]]){
      box(0,y,.047,.95,h,.044,ebony,oak)
      box(0,y,.076,.86,h-.115,.042,wood,oak)
      for(const s of sides){
        box(.501*s,y,.079,.022,h+.043,.021,brass,gold)
        box(0,y+s*(h+.021)/2,.079,1.023,.022,.021,brass,gold)
      }
    }
    ring(0,1.66,.108,.199,.009,brass,gold)
    plane(0,1.66,.112,.325,.162,0xffffff,plate)
    box(.527,1.075,.087,.13,.313,.057,brass,gold)
    ball(.527,1.12,.17,.067,.067,.065,brass,gold,16)
    rod([.528,1.11,.186],[.353,1.11,.186],.024,brass,gold)
  })
  const leaf=batch(door)
  leaf.position.x=-.64

  const dustGeo=new T.BufferGeometry(),points=[]
  for(let i=0;i<1250;i++)points.push(rnd()*3.3-1.65,rnd()*3,-10+rnd()*11.6)
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const dust=new T.Points(dustGeo,new T.PointsMaterial({
    color:0xe3d3bf,size:.006,transparent:true,opacity:.37,depthWrite:false,blending:T.AdditiveBlending
  }))
  scene.add(dust)
  const glass=surface(512,288,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/2,h/2)
    radial(c,0,0,1.44,[[0,'#05040a00'],[.4,'#05040a04'],[.72,'#06030b58'],[1,'#010207f5']])
  })
  const lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    map:glass,transparent:true,depthWrite:false,depthTest:false,fog:false
  }))
  lens.renderOrder=8
  lens.position.z=-.05
  camera.add(lens)
  return {door,leaf,lamps,sky,dust,lens}
}
