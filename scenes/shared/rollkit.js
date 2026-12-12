import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// A single instanced batch per silhouette. Parent transforms let a whole
// character or a windmill blade move without creating individual scene nodes.
export function kit(T,scene,pack=false){
  const star=new T.Shape()
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=j%2?.57:1
    star[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  star.closePath()
  const starGeo=new T.ExtrudeGeometry(star,{depth:.25,bevelSize:.085,bevelThickness:.088,bevelSegments:2})
  starGeo.translate(0,0,-.125)
  const soft=new T.MeshPhongMaterial({shininess:25,specular:0x302535})
  const matte=new T.MeshLambertMaterial()
  const flat=new T.MeshBasicMaterial()
  const stamp=document.createElement('canvas')
  stamp.width=stamp.height=64
  const ctx=stamp.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'#ffffffcc');fade.addColorStop(.57,'#ffffff85');fade.addColorStop(1,'#ffffff00')
  ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
  const shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.66,map:new T.CanvasTexture(stamp)})
  const batches=[]
  const stack=Array.from({length:16},()=>new T.Matrix4())
  const matrix=new T.Matrix4(),quaternion=new T.Quaternion(),euler=new T.Euler(),pos=new T.Vector3(),scale=new T.Vector3(),color=new T.Color()
  let depth=0
  function transform(x,y,z,w,h,d,rx,ry,rz){
    quaternion.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    matrix.compose(pos.set(x,y,z),quaternion,scale.set(w,h,d))
    if(depth)matrix.premultiply(stack[depth])
  }
  function group(x,y,z,rx,ry,rz,fn,size=1){
    transform(x,y,z,size,size,size,rx,ry,rz)
    stack[++depth].copy(matrix)
    fn()
    depth--
  }
  function batch(geometry,n,material=soft){
    const obj=new T.InstancedMesh(geometry,material,n)
    obj.frustumCulled=false;obj.count=0
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.setColorAt(0,color);obj.instanceColor.setUsage(T.DynamicDrawUsage)
    batches.push(obj);scene.add(obj)
    return (x,y,z,w,h,d,col,rx=0,ry=0,rz=0)=>{
      if(obj.count>=n)return
      transform(x,y,z,w,h,d,rx,ry,rz)
      obj.setMatrixAt(obj.count,matrix)
      obj.setColorAt(obj.count++,color.set(col))
    }
  }
  const kit={
    group,orb:batch(pack?new T.SphereGeometry(1,24,16):new T.SphereGeometry(1,42,30),pack?320:160),
    puff:batch(new T.SphereGeometry(1,12,8),1700,matte),
    box:batch(new T.BoxGeometry(),950),
    soft:batch(new RoundedBoxGeometry(1,1,1,2,.19),180),
    hoop:batch(new T.TorusGeometry(1,.075,10,42),60),
    donut:batch(new T.TorusGeometry(1,.23,9,24),120),
    cyl:batch(new T.CylinderGeometry(1,1,1,14),550),
    cone:batch(new T.CylinderGeometry(.22,1,1,12),220),
    gleam:batch(new T.SphereGeometry(1,10,6),220,flat),
    star:batch(starGeo,pack?200:90),
    stamp:batch(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),240,shadow),
    begin(){for(const mesh of batches)mesh.count=0},
    finish(){
      for(const mesh of batches){
        mesh.visible=mesh.count>0
        if(!mesh.visible)continue
        for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
          attr.clearUpdateRanges()
          attr.addUpdateRange(0,mesh.count*attr.itemSize)
          attr.needsUpdate=true
        }
      }
    }
  }
  return kit
}
