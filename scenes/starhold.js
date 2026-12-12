import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeSky,hud,drawLink,colors,laser,debris,glow} from '../games/starhold.js'
import {rng,TAU,circle,rect} from '../lib/kit.js'

let sky
export function createScene(T,renderer,initial){
  const scene=new T.Scene(),random=rng(50122)
  const camera=new T.PerspectiveCamera(36,16/9,1,4500)
  const focal=360/Math.tan(Math.PI*.1)
  camera.position.z=focal
  const backdrop=new T.CanvasTexture(sky??=makeSky())
  backdrop.colorSpace=T.SRGBColorSpace
  scene.background=backdrop
  scene.add(new T.HemisphereLight(0xcde2ff,0x9973e5,1.19))
  const sun=new T.DirectionalLight(0xffefd6,3.3)
  sun.position.set(2.5,5,4);scene.add(sun)
  const rim=new T.DirectionalLight(0xa26cff,4.6)
  rim.position.set(-3,1,-2);scene.add(rim)
  const a=new T.PointLight(0x1bd6ff,22000,260)
  a.position.set(0,0,29);scene.add(a)
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.48,flatShading:true})
  const neon=new T.MeshBasicMaterial({vertexColors:true})
  const white=0xe5f2ff,carbon=0x233153,black=0x0a0f23,silver=0x8299be,blue=0x47efff
  const group=parent=>{const g=new T.Group();parent.add(g);return g}
  // Build each moving craft as a pair of batched meshes, separating the unlit trim.
  function build(parent,fn){
    const grp=group(parent),bins=[[],[]]
    function part(geo,x,y,z,color,lit=0,angle=0,tilt=0){
      let g=geo.index?geo.toNonIndexed():geo
      if(g!==geo)geo.dispose()
      g.deleteAttribute('uv')
      g.rotateX(tilt);g.rotateZ(angle);g.translate(x,y,z)
      const rgb=new Float32Array(g.attributes.position.count*3),tint=new T.Color(color)
      for(let n=0;n<rgb.length;n+=3)tint.toArray(rgb,n)
      g.setAttribute('color',new T.BufferAttribute(rgb,3))
      bins[lit].push(g)
    }
    const box=(x,y,z,w,h,d,tone,lit,angle)=>part(new T.BoxGeometry(w,h,d),x,y,z,tone,lit,angle)
    const disk=(x,y,z,r,h,tone,lit=0,n=20)=>part(new T.CylinderGeometry(r*.91,r,h,n),x,y,z,tone,lit,0,Math.PI/2)
    const ring=(r,d,z,tone,lit=0)=>part(new T.TorusGeometry(r,d,7,44),0,0,z,tone,lit)
    function foil(path,z,height,col,lit=0){
      const shape=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
      part(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:.6,bevelSize:.5,bevelSegments:1}),0,0,z,col,lit)
    }
    fn({part,box,disk,ring,foil})
    bins.forEach((geo,j)=>{
      if(!geo.length)return
      grp.add(new T.Mesh(mergeGeometries(geo),j?neon:metal))
      geo.forEach(x=>x.dispose())
    })
    return grp
  }
  const station=group(scene)
  station.position.z=-96
  station.rotation.x=.38
  station.rotation.y=-.25
  const base=build(station,({box,disk,ring})=>{
    for(const [r,h,z,col] of [[71,9,-12,carbon],[66,8,-3,silver],[59,7,2,black],[42,8,3,carbon],[31,12,9,silver]])disk(0,0,z,r,h,col,0,12)
    ring(70,3,-3,silver);ring(62,1,6,blue,1);ring(45,1.3,6,blue,1)
    for(let i=0;i<12;i++){
      const r=i*TAU/12,x=Math.cos(r),y=Math.sin(r)
      box(53*x,53*y,6,11,19,8,i%2?silver:white,0,r)
      box(53*x,53*y,10,3,15,1,black,0,r)
      box(55*x,55*y,11,1.5,6,1,blue,1,r)
      if(i%3!==0)continue
      box(75*x,75*y,-3,27,9,10,silver,0,r)
      box(90*x,90*y,-3,17,33,8,black,0,r)
      for(const d of [-1,1]){
        box(91*x-9*d*y,91*y+9*d*x,3,13,14,8,silver,0,r)
        box(94*x-9*d*y,94*y+9*d*x,8,4,12,2,white,0,r)
      }
    }
  })
  const core=build(station,({ring,part})=>{
    part(new T.IcosahedronGeometry(21,1),0,0,18,0xc1fcff,1)
    ring(25,2,19,0x3dd7ff,1)
    ring(35,2,13,carbon)
  })
  const halo=build(station,({ring,box})=>{
    ring(114,.72,-14,0x756ed0,1)
    for(let i=0;i<8;i++){
      const r=TAU*i/8
      box(114*Math.cos(r),114*Math.sin(r),-14,5,14,4,i%2?silver:blue,1,r)
    }
  })
  const craftColors=[0x44f4ff,0xff6589,...colors.slice(2,initial?.pilots?.length)]
  const pilots=craftColors.map((tone,i)=>build(scene,({part,box,foil})=>{
    for(const j of [-1,1]){
      const wing=(a,z,h,c,l=0)=>foil(a.map(([x,y])=>[x,y*j]),z,h,c,l)
      wing([[8,3],[-19,27],[-16,12],[-26,7]],-3,3,silver)
      wing([[3,4],[-17,21],[-13,10],[-16,5]],0,2,white)
      wing([[1,6],[-19,25],[-16,16]],2,1,tone,1)
      box(-10,8*j,2,24,5,6,carbon)
      box(-11,8*j,5,17,3,3,white)
      box(-20,8*j,5,4,4,4,tone,1)
      box(13,5*j,0,21,2.7,2,silver)
      box(18,5*j,2,11,1.8,1.4,tone,1)
    }
    foil([[32,0],[-11,9],[-19,0],[-11,-9]],-1,5,white)
    foil([[30,0],[6,3],[1,0],[6,-3]],5,1,tone,1)
    part(new T.SphereGeometry(1,10,6).scale(11,5,4),-1,0,6,0x143c6a)
    box(-15,0,6,6,6,2,tone,1)
  }))
  const hues=[0xff993d,0xfe4463,0xff7332,0xff3f86]
  const enemies=hues.map((tint,k)=>{
    const proto=build(scene,({foil,part,box,disk,ring})=>{
      const coat=[0xdb532e,0xc43367,0x7c4461,0x656584][k]
      const sides=k===3?8:2
      for(let i=0;i<sides;i++){
        const r=i*TAU/sides,j=i?1:-1
        if(k===3){
          box(15*Math.cos(r),15*Math.sin(r),1,17,8,6,coat,0,r)
          box(18*Math.cos(r),18*Math.sin(r),6,5,4,2,tint,1,r)
          box(23*Math.cos(r),23*Math.sin(r),0,8,3,5,carbon,0,r)
          box(26*Math.cos(r),26*Math.sin(r),3,4,2,3,0xffd88e,1,r)
        }else{
          foil([[-13,1],[11,9*j],[17,16*j],[-9,12*j]],0,4,coat)
          foil([[-9,9*j],[16,14*j],[6,8*j]],5,1,tint,1)
          box(-10,8*j,3,6,3,4,black)
        }
      }
      disk(0,0,1,10,7,black,0,8)
      disk(0,0,6,7,4,coat,0,8)
      part(new T.IcosahedronGeometry(4.7,0),3,0,8,0xffe399,1)
      if(k>=2){ring(12,1.35,6,tint,1);ring(16,2,-3,carbon)}
    })
    scene.remove(proto)
    const all=[]
    return {proto,all}
  })
  // Parallax belt flying far beneath the station.
  const rockG=new T.IcosahedronGeometry(1,0)
  const rocks=new T.InstancedMesh(rockG,new T.MeshStandardMaterial({color:0x3d3757,roughness:1,flatShading:true}),84)
  const data=Array.from({length:rocks.count},()=>[random()*2250-1125,random()*300-150,2+random()**4*31,-300-random()*650])
  const dummy=new T.Object3D();scene.add(rocks)
  function draw(s,view,c){
    const t=s.t
    base.rotation.z=t*.15;halo.rotation.z=-t*.19;core.rotation.z=-t*.45
    const energy=s.pulse||(s.link&&!s.fired?s.charge:0)
    core.scale.setScalar(.94+.08*Math.sin(t*4)+energy*.41)
    halo.scale.setScalar(1+energy*.16)
    a.intensity=22000+energy*46000
    station.position.y=Math.sin(t*.8)*3
    for(let i=0;i<data.length;i++){
      const [u,v,r,z]=data[i],x=((u+1125+t*19)%2250)-1125
      dummy.position.set(x,v+x*.39-292,z)
      dummy.scale.set(r*1.5,r,r*.81)
      dummy.rotation.set(t*.15+i,i*6,t*.2)
      dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)
    }
    rocks.instanceMatrix.needsUpdate=true
    const used=[0,0,0,0]
    for(const e of s.enemies){
      const k=e.k,bin=enemies[k],i=used[k]++
      if(!bin.all[i]){const mesh=bin.proto.clone();scene.add(mesh);bin.all.push(mesh)}
      const mesh=bin.all[i]
      mesh.visible=true;mesh.position.set(e.x-640,360-e.y,0)
      mesh.scale.setScalar([1,.75,1.44,3.35][k])
      mesh.rotation.set(.3*Math.cos(e.phase),.2*Math.sin(e.phase),k===3?t*.42:-e.a,'ZXY')
      if(k===3 && e.v<.78)mesh.scale.multiplyScalar(1+.05*Math.sin(e.v*23))
    }
    enemies.forEach((b,j)=>{for(let i=used[j];i<b.all.length;i++)b.all[i].visible=false})
    pilots.forEach((m,i)=>{
      const p=s.pilots[i]
      if(!p){m.visible=false;return}
      m.rotation.set(.3*Math.sin(p.angle)+p.vy*.00095,-.21,-p.angle,'ZXY')
      m.position.set(p.x-640,360-p.y,0)
      m.visible=!p.inv||Math.sin(t*29)>-.45
    })
    renderer.render(scene,camera)
    glow(c,640,356,51,s.hurt?'#ff602fbd':'#36e7ff9e')
    for(const e of s.enemies){
      glow(c,e.x,e.y,e.k===3?70:26,e.flash?'#fff3ddee':'#ff57394b')
      if(e.k>=2){
        const y=e.y-(e.k===2?36:88),w=e.k===2?53:149
        rect(c,e.x-w/2,y,w,5,'#1a102a',3)
        rect(c,e.x-w/2,y,w*e.h/(e.maxHp||(e.k===2?10:94)),5,'#ff7255',3)
      }
    }
    drawLink(c,s)
    s.pilots.forEach((p,i)=>{
      const tone=i>1?colors[i]:i?'#ff719b':'#6af9ff'
      c.save();c.translate(p.x,p.y);c.rotate(p.angle)
      for(const y of [-8,8]){
        glow(c,-24,y,16,tone+'b0')
        const len=12+Math.hypot(p.vx,p.vy)*.067+Math.sin(t*28)*3
        c.beginPath();c.moveTo(-19,y-2.7);c.lineTo(-21-len,y);c.lineTo(-19,y+2.7);c.fillStyle=tone;c.fill()
      }
      c.restore();laser(c,p,i)
    })
    for(const [x,y,at] of s.cells){
      if(t-at>5.5&&Math.cos(t*27)<0)continue
      glow(c,x,y,40,'#62ffafa8');circle(c,x,y,15,'#073835','#80ffcb',2)
      rect(c,x-2,y-8,4,16,'#86ffc2');rect(c,x-8,y-2,16,4,'#86ffc2')
    }
    for(const [x,y,at,k,z] of s.sparks)debris(c,x,y,t-at,k,z)
    if(s.hurt){c.lineWidth=12;c.strokeStyle='#ff5266';c.globalAlpha=s.hurt*1.7;c.strokeRect(0,0,1280,720);c.globalAlpha=1}
    hud(c,s,view)
  }
  return {scene,draw,dispose(){for(const e of enemies)e.proto.children.forEach(x=>x.geometry.dispose())}}
}
