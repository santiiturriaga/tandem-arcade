import * as T from 'three'

export const PI = Math.PI, tau = PI*2
export const V = (...xyz)=>new T.Vector3(...xyz)
export const sides = [-1,1]
export const polar = (r,a)=>[r*Math.cos(a),r*Math.sin(a)]

export function surface(w,h,draw,repeat=false) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  if(repeat) tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}

export function noise(c,w,h,rnd,strength=14,cloth=false) {
  const data=c.getImageData(0,0,w,h), p=data.data
  for(let i=0;i<p.length;i+=4) {
    const dr=(rnd()-.5)*strength+(cloth?((i>>2&1)*4+((i/4/w|0)&1)*6-5):0)
    p[i]+=dr;p[i+1]+=dr;p[i+2]+=dr
  }
  c.putImageData(data,0,0)
}

export function radial(c,x,y,r,stops) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  for(const [t,col] of stops)g.addColorStop(t,col)
  c.fillStyle=g
  c.fillRect(x-r,y-r,r*2,r*2)
}

export function path(c,points,fill,stroke,width=1) {
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}

export function oval(c,x,y,rx,ry,fill,angle=0) {
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=fill;c.fill()
}

// A small static mesh writer. Unit primitives share topology and get expanded
// once by material so every piece of a balustrade can have a different patina.
export function atelier(scene,seed=1864) {
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const choose=xs=>xs[(rnd()*xs.length)|0]
  const batches=new Map(), shapes=new Map(), pools=[]
  const phong=(map,shine=14,specular=0x251e17,opts={})=>new T.MeshPhongMaterial({
    map:map||null,vertexColors:true,shininess:shine,specular,...opts
  })
  const unlit=(map,opts={})=>new T.MeshBasicMaterial({map:map||null,vertexColors:true,...opts})
  const basic=unlit(), matte=phong(null,12,0x141313), gold=phong(null,38,0xa4804f)
  const glass=phong(null,75,0x6d9cad,{transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
  function pattern(mode) {
    return surface(512,512,(c,w,h)=>{
      c.fillStyle=mode==='wood'?'#ebddca':'#e9e6e2';c.fillRect(0,0,w,h)
      if(mode==='wood'){
        for(let i=0;i<1500;i++){
          const y=rnd()*h,s=rnd()*.7,b=rnd()*40,a=(rnd()-.5)*13
          c.beginPath()
          for(let x=0;x<=w;x+=6)c.lineTo(x,y+a*Math.sin(x*.011+b)+s*2*Math.cos(x*.039+b)+rnd()*.9)
          c.strokeStyle='rgba(56,22,4,'+(.025+rnd()**4*.18)+')'
          c.lineWidth=.3+rnd()**4*4;c.stroke()
        }
      }else{
        for(let i=0;i<26;i++){
          let x=rnd()*w*1.7-170,y=-5,dx=rnd()-.2
          for(let j=0;j<110;j++){
            const a=x,b=y
            dx=dx*.91+(rnd()-.4)*.48
            x+=dx*8+(rnd()-.5)*6;y+=1+rnd()*9
            path(c,[[a,b],[x,y]],null,'#7b726123',rnd()*3.4)
            path(c,[[a,b],[x+2,y]],null,'#fffdf875',rnd()*2)
            if(rnd()<.08)path(c,[[x,y],[x-3,y+7],[x-17,y+15],[x-20,y+26]],null,'#726e681f',rnd()*2)
          }
        }
      }
      noise(c,w,h,rnd,mode==='wood'?20:11)
    },true)
  }
  const wood=phong(pattern('wood'),28,0x35251a)
  const marble=phong(pattern('stone'),42,0x363431)
  const shadow=unlit(surface(128,128,c=>radial(c,64,64,64,[[0,'#000000ff'],[.46,'#000000a0'],[.78,'#00000042'],[1,'#00000000']])),
    {transparent:true,opacity:.8,depthWrite:false})
  const bloom=unlit(surface(128,128,c=>radial(c,64,64,64,[[0,'#fffffffd'],[.09,'#ffffffa0'],[.27,'#ffffff4a'],[.52,'#ffffff17'],[1,'#ffffff00']])),
    {transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})
  // Keep each halo facing the camera, even on lamps glimpsed down a side hall.
  bloom.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 haloSize;\n'+s.vertexShader.replace('#include <project_vertex>',
      'vec4 mvPosition=modelViewMatrix*vec4(position,1.);mvPosition.xy+=(uv-.5)*haloSize;gl_Position=projectionMatrix*mvPosition;')
  }
  let frame=new T.Matrix4()
  const transform=new T.Matrix4(),rotation=new T.Quaternion(),euler=new T.Euler()
  const up=V(0,1,0),offset=V(),scale=V(),pos=V(),norm=V(),normalMatrix=new T.Matrix3()
  const col=new T.Color()
  function at(x,y,z,ry,body,rx=0,rz=0){
    const prev=frame
    frame=prev.clone().multiply(new T.Matrix4().makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    body()
    frame=prev
  }
  function matrix(x,y,z,w,h,d,rot) {
    if(rot?.isQuaternion)rotation.copy(rot)
    else if(rot)rotation.setFromEuler(euler.set(rot[0],rot[1],rot[2],'YXZ'))
    else rotation.identity()
    return transform.compose(offset.set(x,y,z),rotation,scale.set(w,h,d)).premultiply(frame)
  }
  function batch(mat) {
    if(!batches.has(mat))batches.set(mat,{p:[],n:[],c:[],uv:[],idx:[],sz:[]})
    return batches.get(mat)
  }
  function cached(key,create) {
    if(!shapes.has(key))shapes.set(key,create())
    return shapes.get(key)
  }
  function add(geo,matrix,color,mat=matte,repeatX=1,repeatY=1) {
    const o=batch(mat),{position:P,normal:N,uv:U}=geo.attributes,base=o.p.length/3
    normalMatrix.getNormalMatrix(matrix)
    col.set(color)
    for(let i=0;i<P.count;i++) {
      pos.fromBufferAttribute(P,i).applyMatrix4(matrix)
      norm.fromBufferAttribute(N,i).applyNormalMatrix(normalMatrix)
      o.p.push(pos.x,pos.y,pos.z);o.n.push(norm.x,norm.y,norm.z)
      o.uv.push(U.getX(i)*repeatX,U.getY(i)*repeatY)
      o.c.push(col.r,col.g,col.b)
    }
    if(geo.index){
      const arr=geo.index.array
      for(let i=0;i<arr.length;i++)o.idx.push(base+arr[i])
    }else for(let i=0;i<P.count;i++)o.idx.push(base+i)
  }
  const cube=new T.BoxGeometry(),square=new T.PlaneGeometry()
  function box(x,y,z,w,h,d,color,mat,rot) {
    add(cube,matrix(x,y,z,w,h,d,rot),color,mat)
  }
  function plane(x,y,z,w,h,color,mat,rot,rx=1,ry=1,nx=1,ny=1) {
    const geo=nx===1&&ny===1?square:cached('p'+nx+'_'+ny,()=>new T.PlaneGeometry(1,1,nx,ny))
    add(geo,matrix(x,y,z,w,h,1,rot),color,mat,rx,ry)
  }
  function ball(x,y,z,w,h,d,color,mat,n=10,rot) {
    const geo=cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n/2|0)))
    add(geo,matrix(x,y,z,w,h,d,rot),color,mat)
  }
  function cyl(x,y,z,r,h,color,mat,n=12,rt=r,rot) {
    const k=Math.round(rt/r*1e4)/1e4
    const geo=cached('c'+n+'_'+k,()=>new T.CylinderGeometry(k,1,1,n))
    add(geo,matrix(x,y,z,r,h,r,rot),color,mat)
  }
  function rod(a,b,r,color,mat,n=7,r2=r) {
    const v=V(...a),end=V(...b),delta=end.clone().sub(v),len=delta.length()
    if(len<1e-6)return
    const q=new T.Quaternion().setFromUnitVectors(up,delta.multiplyScalar(1/len))
    v.lerp(end,.5)
    cyl(v.x,v.y,v.z,r,len,color,mat,n,r2,q)
  }
  function ring(x,y,z,r,t,color,mat,rot,arc=tau,seg=36,sides=5) {
    const geo=cached('r'+[t/r,arc,seg,sides].join('_'),()=>new T.TorusGeometry(1,t/r,sides,seg,arc))
    add(geo,matrix(x,y,z,r,r,r,rot),color,mat)
  }
  function pipe(points,r,color,mat,steps=12,n=5,closed=false) {
    const line=new T.CatmullRomCurve3(points.map(p=>V(...p)),closed)
    const mesh=new T.TubeGeometry(line,steps,r,n,closed)
    add(mesh,frame,color,mat)
  }
  function face(points,depth,color,mat,bevel=0) {
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)))
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel})
    add(g,frame,color,mat)
  }
  function halo(x,y,z,w,h,color,strength=.65) {
    const o=batch(bloom),base=o.p.length/3
    pos.set(x,y,z).applyMatrix4(frame);col.set(color).multiplyScalar(strength)
    for(let i=0;i<4;i++){
      o.p.push(pos.x,pos.y,pos.z);o.n.push(0,0,1);o.uv.push(i%2,i>>1);o.sz.push(w,h)
      o.c.push(col.r,col.g,col.b)
    }
    o.idx.push(base,base+1,base+2,base+2,base+1,base+3)
  }
  function shade(x,z,w,d,y=.013) {
    plane(x,y,z,w,d,0xffffff,shadow,[-PI/2,0,0])
  }
  function light(x,y,z,color,power,reach) {
    const l=new T.PointLight(color,power,reach,1.65)
    l.position.set(x,y,z).applyMatrix4(frame);scene.add(l);return l
  }
  function pool(x,y,z,r,color,strength=1) {
    pos.set(x,y,z).applyMatrix4(frame)
    col.set(color).multiplyScalar(strength)
    pools.push([pos.x,pos.y,pos.z,1/(r*r),col.r,col.g,col.b])
  }
  function finish() {
    for(const [mat,o] of batches) {
      const g=new T.BufferGeometry()
      if(!mat.isMeshBasicMaterial){
        // Bake lamp spill, bounced window light and edge occlusion on static details.
        for(let i=0;i<o.p.length;i+=3){
          const x=o.p[i],y=o.p[i+1],z=o.p[i+2]
          const edge=Math.min(8-Math.abs(z),18-Math.abs(x))
          let red=1-.38*Math.max(0,1-Math.abs(y)*3)*Math.max(0,Math.min(1,1.3-edge))
          let green=red,blue=red
          for(let k=0;k<pools.length;k++){
            const a=pools[k],dx=x-a[0],dy=y-a[1],dz=z-a[2]
            const d=(dx*dx+dy*dy+dz*dz)*a[3]
            if(d>=1)continue
            const b=(1-d)**3/(.6+3*d)
            red+=a[4]*b;green+=a[5]*b;blue+=a[6]*b
          }
          o.c[i]*=red;o.c[i+1]*=green;o.c[i+2]*=blue
        }
      }
      for(const [key,arr,size] of [['position',o.p,3],['normal',o.n,3],['color',o.c,3],['uv',o.uv,2],['haloSize',o.sz,2]]){
        if(arr.length)g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
      }
      g.setIndex(o.idx)
      const mesh=new T.Mesh(g,mat)
      mesh.name='Architectural details'
      if(mat===bloom){mesh.renderOrder=4;mesh.frustumCulled=false}
      else if(mat===shadow)mesh.renderOrder=1
      scene.add(mesh)
    }
    batches.clear()
    shapes.clear()
  }
  return {rnd,choose,phong,unlit,basic,matte,gold,glass,wood,marble,at,add,matrix,box,plane,ball,cyl,rod,ring,pipe,face,halo,shade,light,pool,finish}
}

// Hand-painted landscape studies shared by the picture collection.
export function landscape(rnd,blue=false) {
  return surface(768,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    ;(blue?['#233c61','#8caab0','#e6c694','#637e86','#1b3042']:['#514b54','#ab8070','#ffd791','#b87844','#382426'])
      .forEach((s,i)=>g.addColorStop(i/4,s))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    radial(c,456,192,150,[[0,'#fff3bdd0'],[1,'#fba44200']])
    oval(c,456,192,24,24,'#ffe5b4')
    for(let i=0;i<220;i++)oval(c,rnd()*768,rnd()*180,rnd()*125,1+rnd()*7,'#ebe1c319',-.05)
    const palette=blue?['#677887','#445767','#222e3d','#112229']:['#aa7056','#714749','#482e31','#241c21']
    for(let j=0;j<4;j++){
      const line=[[0,315+j*3]]
      let dy=0
      for(let i=0;i<=w;i+=3){
        dy=.91*dy+rnd()*12-6
        const t=Math.abs(i-450)/400
        const y=248+j*19-t*(105-j*11)+dy+30*Math.sin(i*.017+j*2)+9*Math.sin(i*.047+j)
        line.push([i,y])
      }
      line.push([w,321+j*3])
      path(c,line,palette[j])
    }
    for(let i=0;i<1200;i++){
      const x=rnd()*w,y=340+rnd()*180
      oval(c,x,y,1+rnd()*25,1+rnd(),Math.abs(x-456)<rnd()*170?'#ffe3a569':rnd()<.5?'#08182848':'#98abb834')
    }
    for(const s of sides) {
      c.save();c.translate(s<0?0:768,0);c.scale(s<0?1:-1,1)
      path(c,[[0,315],[80,339],[210,390],[320,414],[190,442],[290,512],[0,512]],'#19272a')
      for(let i=0;i<18;i++){
        const x=rnd()*180,y=350+x/3,H=(215-x)*(.3+rnd()*.75)
        for(let j=0;j<26;j++){
          const Y=y-H+j/26*H,u=H*(.01+j/220)
          path(c,[[x,Y-u*1.6],[x-u*(1+rnd()),Y+4],[x,Y],[x+u*(1+rnd()),Y+12]],chooseDark())
        }
      }
      c.restore()
    }
    function chooseDark(){return rnd()<.3?'#1e3030':'#142626'}
    path(c,[[392,363],[446,363],[437,371],[402,371]],'#231b21')
    path(c,[[419,359],[419,292],[388,360]],'#e9d0a4')
    path(c,[[421,359],[421,308],[441,358]],'#a84c2c')
    noise(c,w,h,rnd,28,true)
  })
}

export function pictureFrame(k,w,h,art,frame=0xd69b4f) {
  const {box,plane,wood,gold}=k
  box(0,0,.038,w+.28,h+.28,.092,0x271910,wood)
  for(const [a,t,z,col] of [[.24,.055,.105,frame],[.16,.062,.124,0x805436],[.108,.028,.129,0xffd697],[.065,.042,.116,0x332115],[.016,.024,.128,frame]]){
    for(const s of sides) {
      box(s*(w+a)/2,0,z,t,h+a+t,.05,col,gold)
      box(0,s*(h+a)/2,z,w+a,t,.05,col,gold)
    }
  }
  plane(0,0,.109,w,h,0xffffff,art)
}

// A set of small engraved prints for the music room and the museum's study cases.
export function folio(k,index) {
  return k.phong(surface(384,256,(c,w,h)=>{
    const {rnd}=k
    const ink=['#38261d','#183636','#37282e','#304357','#354338','#52382b'][index%6]
    const paper=['#d9b47e','#b7c4aa','#d7bca1','#d8c894','#dcc996','#d7b98b'][index%6]
    c.fillStyle=paper;c.fillRect(0,0,w,h)
    radial(c,w*.5,h*.5,231,[[0,'#ffe7bb3a'],[.66,'#b38a3b21'],[1,'#3a1c136e']])
    c.strokeStyle=ink
    for(const n of [8,11,17])c.strokeRect(n,n,w-2*n,h-2*n)
    c.translate(w*.5,h*.5)
    if(index===0||index===1){
      for(const s of sides){
        c.save();c.scale(s,1)
        for(let i=0;i<3;i++){
          const y=i*27
          c.beginPath();c.moveTo(0,0)
          c.bezierCurveTo(26,-36+i*12,140,-159+y*2,129,-39+y)
          c.bezierCurveTo(119,29+y,37,38+y,0,0)
          c.fillStyle=i===0?ink:i===1?paper:ink;c.fill();c.stroke()
          for(let j=0;j<12;j++){
            const u=j/12
            oval(c,33+u*86,-16-u*28+y,12,1.4,i===1?ink:paper,-.71)
          }
        }
        oval(c,98,-38,19,16,paper);oval(c,97,-38,13,12,ink)
        oval(c,96,-39,5,5,paper)
        path(c,[[0,-30],[8,-53],[32,-76]],null,ink,2)
        c.restore()
      }
      oval(c,0,0,8,48,ink)
    }else if(index<4){
      c.save();c.rotate(index===2?-.28:.27)
      for(let i=0;i<6;i++){
        c.beginPath();c.ellipse(0,0,84+i*12,9+i*7,0,0,tau);c.stroke()
      }
      oval(c,0,0,78,78,ink)
      for(let i=-12;i<=12;i++){
        const x=Math.sqrt(78*78-i*i*36)
        path(c,[[-x,6*i],[x,6*i]],null,paper,1+rnd()*4)
      }
      if(index===3)for(let i=0;i<4;i++){
        c.strokeStyle=paper;c.lineWidth=2
        c.beginPath();c.ellipse(0,0,109+i*6,14+i*3,0,0,PI);c.stroke()
      }
      c.restore()
    }else{
      for(let i=-2;i<=2;i++){
        const x=i*39
        path(c,[[0,81],[x*.72,9],[x*1.17,-67]],null,ink,2.4)
        for(let j=0;j<8;j++){
          const y=48-j*15,xx=x*(.31+j*.107)
          oval(c,xx+(j%2?1:-1)*17,y,22,6,ink,j%2?-.76:.76)
        }
        for(let j=0;j<9;j++){
          const [dx,dy]=polar(11,j*tau/9)
          oval(c,x*1.18+dx,-68+dy,9,6,index===4?'#854533':'#285064',j*.69)
        }
        oval(c,x*1.18,-68,8,8,paper)
      }
    }
    c.font='italic 13px Georgia';c.fillStyle=ink;c.textAlign='center'
    c.fillText(['Papilio • fig. I','Saturnia • fig. II','Jupiter • fig. III','Saturnus • fig. IV','Rosa • fig. V','Centaurea • fig. VI'][index],0,103)
    noise(c,w,h,rnd,27,true)
  }),8,0x19120d)
}
