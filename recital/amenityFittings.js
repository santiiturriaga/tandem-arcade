import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,tau,sides,surface,noise,oval,radial} from '../mystery/world/noirKit.js'

const front=[PI/2,0,0],brass=0xdaa05a,ink=0x102326

// Keep the small curved castings in the static batches, just like the plinths.
export function fittings(k,baths){
  const castings=new Map()
  k.cast=(x,y,z,w,h,d,r,color,mat=k.metal,rot)=>{
    const key=[w,h,d,r].join()
    if(!castings.has(key))castings.set(key,new RoundedBoxGeometry(w,h,d,1,r))
    k.add(castings.get(key),k.matrix(x,y,z,1,1,1,rot),color,mat)
  }
  // Small pools of direct light on the deck and tiled aisles. Fade them
  // with the circuit independently of the flashlight on the diffuse tiles.
  const spill=k.unlit(surface(128,128,c=>radial(c,64,64,64,[
    [0,'#ffffffff'],[.43,'#ffffff97'],[.83,'#ffffff11'],[1,'#ffffff00']
  ])),{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  k.spill=(x,z,w,d,color)=>k.plane(x,.006,z,w,d,color,spill,[-PI/2,0,0])
  k.metal=k.phong(surface(256,256,(c,w,h)=>{
    c.fillStyle='#eeeae0';c.fillRect(0,0,w,h)
    for(let i=0;i<160;i++){
      c.fillStyle=i%3?'#432e1c17':'#fffae92a'
      c.fillRect(k.rnd()*w,k.rnd()*h,k.rnd()*w,1)
    }
    noise(c,w,h,k.rnd,24)
  },true),45,0x433831)
  const env=new T.CubeTexture(Array.from({length:6},(_,i)=>surface(96,96,(c,w,h)=>{
    c.fillStyle='#08111a';c.fillRect(0,0,w,h)
    if(i===3)return
    if(i===2){
      radial(c,48,48,44,[[0,'#fff9ce'],[.32,'#f7b467'],[1,'#421d0800']])
      return
    }
    c.filter='blur(2px)'
    c.fillStyle=baths?'#99dffa':'#95c2d0'
    for(const x of [5,18,31])c.fillRect(x,20,8,baths?41:17)
    c.fillStyle='#ffc47b';c.fillRect(1,12,w,4);c.fillRect(71,28,9,22)
    c.fillStyle=baths?'#4c8d93':'#a9744d';c.fillRect(0,72,w,6)
  }).image))
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  const polished=[[k.metal,.16],[k.gold,.29],[k.tiles,baths?.054:.028]]
  for(const [m] of polished)Object.assign(m,{envMap:env,combine:T.AddOperation})
  return (strength,power)=>{
    spill.opacity=power?(strength>.9?.17:.108):0
    for(const [m,r] of polished)m.reflectivity=r*strength
  }
}

// The pressure scale and engraved brass lip stay fixed as the needle turns.
export function manometer(k){
  const face=k.phong(surface(320,320,(c,w,h)=>{
    c.translate(160,160)
    oval(c,0,0,160,160,'#f7e4b4')
    radial(c,0,0,160,[[0,'#fff8d861'],[.76,'#fff2db00'],[1,'#573120aa']])
    c.textAlign='center';c.textBaseline='middle'
    for(let j=0;j<=40;j++){
      const a=(j/40-.5)*1.5*PI
      c.save();c.rotate(a)
      c.fillStyle=j>32?'#b53d24':'#172c30'
      c.fillRect(-1.8,-143,3.6,j%5?11:23)
      c.restore()
      if(j%5===0){
        c.fillStyle='#172c30';c.font='bold 24px Georgia'
        c.fillText(j/5,101*Math.sin(a),-101*Math.cos(a))
      }
    }
    c.font='bold 17px Georgia';c.fillStyle='#52331e'
    c.fillText('MERIDIAN',0,-49);c.fillText('BAR',0,56)
    c.font='italic 17px Georgia';c.fillText('Nº  381',0,98)
    noise(c,w,h,k.rnd,17)
  }),9,0x080706)
  const circle=new T.CircleGeometry(.178,40)
  return (x,y,z)=>{
    for(const [d,r,h,col,m] of [[0,.231,.091,ink,k.metal],[.05,.219,.043,brass,k.gold],[.075,.194,.017,ink,k.metal]])
      k.cyl(x,y,z+d,r,h,col,m,36,r,front)
    k.ring(x,y,z+.084,.193,.016,brass,k.gold,null,tau,40,8)
    k.add(circle,k.matrix(x,y,z+.085,1,1,1),0xc2bcac,face)
    k.cyl(x,y,z+.102,.019,.026,brass,k.gold,16,.019,front)
  }
}

export function handwheel(k,r){
  const {ring,cyl,rod,gold,metal}=k,paint=0xc13925
  ring(0,0,0,r,.035,paint,metal,null,tau,40,9)
  for(let j=0;j<5;j++){
    const a=j*tau/5,x=Math.sin(a),y=Math.cos(a)
    rod([0,0,-.037],[r*x,r*y,0],.031,paint,metal,9,.018)
    cyl(r*x,r*y,.026,.013,.024,brass,gold,8,.013,front)
  }
  cyl(0,0,-.05,.075,.147,brass,gold,24,.075,front)
  cyl(0,0,.043,.053,.049,ink,metal,6,.053,front)
  cyl(0,0,.073,.023,.022,brass,gold,14,.023,front)
}
