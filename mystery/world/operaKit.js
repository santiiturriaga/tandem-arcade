import * as T from 'three'

export const pi = Math.PI, tau = 2 * pi
const { sin, cos } = Math
const up = new T.Vector3(0,1,0)
const vec = xyz => new T.Vector3(...xyz)
export function seedRandom(seed) {
  return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
}

export function canvasMap(w,h,paint,rx=1,ry=1) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(rx,ry)
  tex.anisotropy=4
  return tex
}

// Fine textile noise, saw marks and seams are generated once per room.
function grain(wood=false) {
  const rand=seedRandom(946)
  return canvasMap(512,512,(ctx,w,h)=>{
    ctx.fillStyle='#dedad7'
    ctx.fillRect(0,0,w,h)
    if(wood) {
      for(let i=0;i<750;i++) {
        const y=rand()*h, a=rand()*4, b=rand()*tau
        ctx.lineWidth=.2+rand()*1.3
        ctx.strokeStyle=rand()>.6?'#ffffff4d':'#4d221212'
        ctx.beginPath()
        for(let x=0;x<=w;x+=8) ctx.lineTo(x,y+a*sin(b+tau*x/w)+.65*sin(x/18))
        ctx.stroke()
      }
    }
    const image=ctx.getImageData(0,0,w,h)
    for(let i=0;i<image.data.length;i+=4) {
      const n=(rand()-.5)*(wood?19:61)
      for(let j=0;j<3;j++) image.data[i+j]+=n
    }
    ctx.putImageData(image,0,0)
  })
}

function planks() {
  const rand=seedRandom(28)
  const grainCanvas=grain(true).image
  return canvasMap(1024,1024,(ctx,w,h)=>{
    for(let j=0;j<32;j++) {
      const offset=Math.floor(rand()*510)
      for(let i=-1;i<2;i++) {
        const x=i*512+offset, y=j*32
        ctx.drawImage(grainCanvas,0,rand()*420,512,84,x,y,512,32)
        ctx.fillStyle='rgba(69,28,8,'+(rand()*.32+.04)+')'
        ctx.fillRect(x,y,512,32)
        ctx.fillStyle='#170e09bd'
        ctx.fillRect(x,y,512,1.3)
        ctx.fillRect(x,y,1.9,32)
        ctx.fillStyle='#fff5dd85'
        ctx.fillRect(x,y+1.3,512,.8)
        for(const u of [6,505]) for(const v of [7,25]){
          ctx.beginPath()
          ctx.arc(x+u,y+v,.96,0,tau)
          ctx.fillStyle='#170e0988'
          ctx.fill()
        }
      }
    }
  },4.5,2)
}

// The environment strip supplies broad, broken highlights on polished metal.
function metalReflection() {
  const tex=canvasMap(512,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,color] of [[0,'#1c2132'],[.28,'#757185'],[.48,'#fff2c6'],[.54,'#44362d'],[.72,'#8f7f6b'],[1,'#190d1d']]) g.addColorStop(t,color)
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++){
      c.fillStyle=i%2?'#fffbdfcb':'#0b0b17d8'
      c.fillRect(24+63*i,10,13+11*sin(i*4),88)
    }
  })
  tex.mapping=T.EquirectangularReflectionMapping
  return tex
}

// Build static geometry directly into one indexed mesh per material.
// Coordinates can be expressed in a local frame, e.g. on a curved balcony.
export function workshop(scene) {
  const batches=new Map(), primitives=new Map()
  const world=new T.Matrix4(), local=new T.Matrix4(), xf=new T.Matrix4()
  const normal=new T.Matrix3(), p=new T.Vector3(), n=new T.Vector3(), col=new T.Color()
  const orient=r=>r?.isQuaternion?r:new T.Quaternion().setFromEuler(new T.Euler(...(r||[0,0,0]),'YXZ'))
  function frame(x,y,z,rotation,fn) {
    const saved=world.clone()
    world.multiply(new T.Matrix4().makeRotationFromQuaternion(orient(rotation)).setPosition(x,y,z))
    fn()
    world.copy(saved)
  }
  function mat(opts={}) {
    const {unlit, ...params}=opts
    return new (unlit?T.MeshBasicMaterial:T.MeshPhongMaterial)({
      vertexColors:true, ...(unlit?{}:{specular:0x12100f,shininess:18}),...params
    })
  }
  const paint=mat(), bright=mat({unlit:true})
  const metal=mat({specular:0xffd4a8,shininess:40,envMap:metalReflection(),reflectivity:.68})
  const wood=mat({map:grain(true),specular:0x372421,shininess:26})
  const cloth=mat({map:grain(),side:T.DoubleSide,specular:0x170b12,shininess:9})
  const ink=color=>[bright,color], brass=color=>[metal,color], timber=color=>[wood,color]
  function stamp(geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,r) {
    const [surface,tint]=Array.isArray(m)?m:[paint,m]
    let b=batches.get(surface)
    if(!b) {
      b={p:[],n:[],c:[],uv:[],idx:[]}
      batches.set(surface,b)
    }
    col.set(tint)
    const offset=b.p.length/3
    local.makeRotationFromQuaternion(orient(r)).scale(p.set(sx,sy,sz)).setPosition(x,y,z)
    xf.multiplyMatrices(world,local)
    normal.getNormalMatrix(xf)
    const a=geo.attributes
    for(let i=0;i<a.position.count;i++) {
      p.fromBufferAttribute(a.position,i).applyMatrix4(xf)
      n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal)
      b.p.push(p.x,p.y,p.z)
      b.n.push(n.x,n.y,n.z)
      b.uv.push(a.uv.getX(i),a.uv.getY(i))
      // Darken seams between the envelope and floor and undersides of furniture.
      let ao=1
      if(!surface.isMeshBasicMaterial) {
        ao=(.76+.24*Math.min(1,Math.abs(p.y)*1.7))*(1+.34*Math.min(n.y,0))
        ao*=.65+.35*Math.min(1,Math.max(0,Math.min(18.2-Math.abs(p.x),8.2-Math.abs(p.z)))*1.2)
      }
      if(a.color) b.c.push(ao*col.r*a.color.getX(i),ao*col.g*a.color.getY(i),ao*col.b*a.color.getZ(i))
      else b.c.push(ao*col.r,ao*col.g,ao*col.b)
    }
    if(geo.index) for(const j of geo.index.array) b.idx.push(offset+j)
    else for(let i=0;i<a.position.count;i++) b.idx.push(i+offset)
  }
  function primitive(key,create) {
    if(!primitives.has(key)) primitives.set(key,create())
    return primitives.get(key)
  }
  const box=(m,x,y,z,w,h,d,r)=>stamp(primitive('box',()=>new T.BoxGeometry()),m,x,y,z,w,h,d,r)
  const panel=(m,x,y,z,w,h,r)=>stamp(primitive('panel',()=>new T.PlaneGeometry()),m,x,y,z,w,h,1,r)
  function ball(m,x,y,z,w,h=w,d=w,seg=10,r) {
    stamp(primitive('ball'+seg,()=>new T.SphereGeometry(1,seg,Math.max(4,seg>>1))),m,x,y,z,w,h,d,r)
  }
  function cyl(m,x,y,z,rad,h,seg=16,top=rad,r) {
    const ratio=top/rad
    stamp(primitive('cyl'+seg+','+ratio,()=>new T.CylinderGeometry(ratio,1,1,seg)),m,x,y,z,rad,h,rad,r)
  }
  function rod(m,a,b,rad,seg=8,top=rad) {
    const dir=vec(b).sub(vec(a)), mid=vec(a).addScaledVector(dir,.5)
    cyl(m,mid.x,mid.y,mid.z,rad,dir.length(),seg,top,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function ring(m,x,y,z,radius,tube,seg=40,r,arc=tau) {
    stamp(primitive('ring'+[radius,tube,seg,arc],()=>new T.TorusGeometry(radius,tube,6,seg,arc)),m,x,y,z,1,1,1,r)
  }
  function pipe(m,points,rad,steps=16) {
    stamp(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),steps,rad,5,false),m)
  }
  function grid(m,cols,rows,position,shade) {
    const g=new T.PlaneGeometry(1,1,cols,rows), colors=[]
    for(let i=0;i<g.attributes.position.count;i++){
      const u=(i%(cols+1))/cols, v=1-Math.floor(i/(cols+1))/rows
      g.attributes.position.setXYZ(i,...position(u,v))
      if(shade) colors.push(...shade(u,v))
    }
    if(shade) g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    stamp(g,m)
  }
  const fade=canvasMap(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [q,a] of [[0,1],[.22,.72],[.6,.19],[1,0]])g.addColorStop(q,'rgba(255,255,255,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const shadowMat=mat({map:fade,unlit:true,transparent:true,depthWrite:false,opacity:.82})
  const glowMat=mat({map:fade,unlit:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})
  const shadow=(x,z,w,d,y=.012)=>panel([shadowMat,0x07030b],x,y,z,w,d,[-pi/2,0,0])
  const pool=(x,z,w,d,color,y=.017)=>panel([glowMat,color],x,y,z,w,d,[-pi/2,0,0])
  const glow=(x,y,z,w,h,color=0x975024,r)=>panel([glowMat,color],x,y,z,w,h,r)
  function floor(tint) {
    const surface=mat({map:planks(),specular:0x38231b,shininess:29})
    grid([surface,tint],72,32,(u,v)=>[36*u-18,0,8-16*v],(u,v)=>{
      const x=36*u-18,z=8-16*v
      const d=Math.min(18-Math.abs(x),8-Math.abs(z))
      const edge=.32+.68*Math.min(1,Math.max(0,(d-.8)/2.95))
      const corners=.36*Math.max(0,1-Math.abs(Math.abs(x)-6)/1.6)*Math.max(0,1-Math.abs(Math.abs(z)-5.4)/2)
      return [edge-corners,edge-corners,edge-corners]
    })
  }
  function trim(m,x,y,z,w,h,t=.05,d=.055) {
    for(const s of [-1,1]) {
      box(m,x+s*(w-t)/2,y,z,t,h,d)
      box(m,x,y+s*(h-t)/2,z,w-2*t,t,d)
    }
  }
  function finish() {
    for(const [material,b] of batches) {
      const g=new T.BufferGeometry()
      for(const [key,values,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]]) {
        g.setAttribute(key,new T.Float32BufferAttribute(values,size))
      }
      g.setIndex(b.idx)
      g.computeBoundingSphere()
      const mesh=new T.Mesh(g,material)
      if(material.transparent) mesh.renderOrder=material===shadowMat?1:2
      scene.add(mesh)
    }
    batches.clear()
    primitives.clear()
  }
  return {mat,metal,cloth,wood,ink,brass,timber,stamp,frame,box,panel,ball,cyl,rod,ring,pipe,grid,shadow,pool,glow,floor,trim,finish}
}

// One point pass for floating dust in the beams or the distant star field.
export function scintillation(scene,positions,tint,dust=false) {
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},color:{value:new T.Color(tint)}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time;
      varying float energy;
      void main() {
        float p=dot(position,vec3(8.16,13.27,17.42));
        float phase=time*(.47+.33*fract(p*.29))+p;
        vec3 q=position;
        #ifdef DUST
          q += vec3(.15*sin(phase*.33),.29*sin(phase*.48),.19*cos(phase*.17));
        #endif
        vec4 mv=modelViewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*mv;
        energy=.39+.25*sin(phase)+.23*cos(p);
        #ifdef DUST
          energy *= .47*smoothstep(.42,2.9,-mv.z);
          gl_PointSize=clamp((11.+6.*cos(p))/(-mv.z),1.,4.);
        #else
          gl_PointSize=1.31+2.41*pow(fract(abs(p)),7.);
        #endif
      }`,
    fragmentShader:`
      uniform vec3 color;
      varying float energy;
      void main() {
        float fade=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(color,fade*energy);
        #include <colorspace_fragment>
      }`,
    defines:dust?{DUST:1}:{}
  })
  const points=new T.Points(geo,material)
  points.renderOrder=3
  scene.add(points)
  return time=>{material.uniforms.time.value=time}
}
