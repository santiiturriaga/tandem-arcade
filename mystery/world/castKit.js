import * as T from 'three'

export const {PI,sin,cos,abs,min,max,sqrt,pow,exp}=Math
export const TAU=PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=t=>max(0,min(1,t))
export function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const paint=new Map()
function color(value){
  if(value.isColor)return value
  if(!paint.has(value))paint.set(value,new T.Color(value))
  return paint.get(value)
}
export const mix=(a,b,f)=>color(a).clone().lerp(color(b),f)
export const tone=(a,f)=>color(a).clone().multiplyScalar(f)

// Row data is in millimetres. The same sections supply both the actual
// surface and the paths used to cut collars, lapels, and inlaid trim.
export function sample(rows,y){
  let n=1
  while(n<rows.length-1&&rows[n][0]<y)n++
  const a=rows[n-1],b=rows[n],t=clamp((y-a[0])/(b[0]-a[0]))
  return [y,lerp(a[1],b[1],t),lerp(a[2],b[2],t),
    lerp(a[3]||0,b[3]||0,t),lerp(a[4]||0,b[4]||0,t),lerp(a[5]??1,b[5]??1,t)]
}
export function front(rows,x,y){
  const [,w,r,z,dx]=sample(rows,y)
  return z+r*sqrt(max(.001,1-((x-dx)/w)**2))
}
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group()
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
export function fabric(map,specular=0x121114){
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,specular,shininess:22,side:T.DoubleSide})
  // A woven cross-grain fades into a plain tone at distance. The light
  // returned from the camera side keeps faces legible against bright windows.
  mat.onBeforeCompile=shader=>{
    if(!map){
      shader.vertexShader='attribute float thread; varying vec3 tailoring;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        tailoring=vec3(position.x+.48*position.z,position.y,thread);
      `)
      shader.fragmentShader='varying vec3 tailoring;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 grain=tailoring.xy*1.12;
        float visibility=1.-smoothstep(.8,3.,length(fwidth(grain)));
        float weave=sin(grain.y+grain.x)*sin(grain.x-grain.y);
        diffuseColor.rgb*=.969+tailoring.z*visibility*.079*weave;
      `)
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
      float fill=max(0.,dot(normal,vec3(-.59,.61,.53)));
      outgoingLight+=diffuseColor.rgb*(vec3(.142,.13,.15)+vec3(.157,.112,.09)*fill);
      outgoingLight+=vec3(.022,.038,.06)*rim*max(0.,normal.x);
      #include <opaque_fragment>`)
  }
  mat.customProgramCacheKey=()=>map?'cast-skin':'cast-cloth'
  return mat
}

// One indexed mesh for each joint. Closed rows share their seam normals.
// Optional last coordinate is a second position for a facial blend shape.
export class Batch{
  p=[]; c=[]; ix=[]; uv=[]; morph=[]; seams=[]; thread=[]
  constructor(skin){this.skin=skin}
  vertex(x,y,z,ink,gain=1,u=.998,v=.002,other){
    const c=color(ink)
    this.c.push(c.r*gain,c.g*gain,c.b*gain)
    this.p.push(x,y,z)
    this.uv.push(u,v)
    this.thread.push(ink===this.skin?0:1)
    if(other){
      while(this.morph.length<this.p.length-3)this.morph.push(0)
      this.morph.push(other[0]-x,other[1]-y,other[2]-z)
    }
  }
  grid(nx,ny,fn,loop=false){
    const base=this.p.length/3
    for(let j=0;j<=ny;j++){
      const row=base+j*(nx+1)
      if(loop)this.seams.push(row,row+nx)
      for(let i=0;i<=nx;i++){
        this.vertex(...fn(i/nx,j/ny,i,j))
        if(i===nx||j===ny)continue
        const a=row+i,b=a+nx+1
        this.ix.push(a,a+1,b,b,a+1,b+1)
      }
    }
  }
  body(rows,ink,n=20,warp){
    this.grid(n,rows.length-1,(u,v,i,j)=>{
      const [y,w,r,z=0,x=0,g=1]=rows[j],a=TAU*u
      const pt=[x+w*sin(a),y,z+r*cos(a),ink,g]
      return warp?warp(pt,a,v,j):pt
    },true)
  }
  gem(x,y,z,w,h,d,ink,n=8,m=5,tilt=0){
    const sn=sin(tilt),cs=cos(tilt)
    this.grid(n,m,(u,v)=>{
      const a=u*TAU,b=PI*(v-.5),xx=w*sin(a)*cos(b),yy=h*sin(b)
      return [x+xx*cs-yy*sn,y+yy*cs+xx*sn,z+d*cos(a)*cos(b),ink,.72+.42*v]
    },true)
  }
  // A tapered sweep with a transported frame. Radius can vary independently
  // at every control point, allowing a single lock to go from root to flyaway.
  cord(points,radius,ink,n=5,steps=points.length*2,texture=false){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    curve.arcLengthDivisions=max(12,steps*3)
    const frames=curve.computeFrenetFrames(steps,false)
    const path=curve.getSpacedPoints(steps)
    this.grid(n,steps,(u,v,i,j)=>{
      const a=u*TAU,k=v*(points.length-1),l=Math.floor(k),r=radius*lerp(points[l][3]??1,points[min(points.length-1,l+1)][3]??1,k-l)
      const pt=path[j],p=frames.normals[j],q=frames.binormals[j]
      const c=r*cos(a),s=r*sin(a)
      return [pt.x+c*p.x+s*q.x,pt.y+c*p.y+s*q.y,pt.z+c*p.z+s*q.z,ink,
        texture?.68+.45*sin(v*PI):1,texture?u*.94+.021:undefined,texture?.031+v*.18:undefined]
    },true)
  }
  mesh(parent,material){
    const geo=new T.BufferGeometry()
    const attr=(data,n=3)=>new T.Float32BufferAttribute(data,n)
    geo.setAttribute('position',attr(this.p))
    geo.setAttribute('color',attr(this.c))
    if(material.map)geo.setAttribute('uv',attr(this.uv,2))
    else geo.setAttribute('thread',attr(this.thread,1))
    if(this.morph.length){
      while(this.morph.length<this.p.length)this.morph.push(0)
      geo.morphAttributes.position=[attr(this.morph)]
      geo.morphTargetsRelative=true
    }
    geo.setIndex(this.ix)
    geo.computeVertexNormals()
    const normals=geo.attributes.normal
    for(let k=0;k<this.seams.length;k+=2){
      const a=this.seams[k],b=this.seams[k+1]
      const x=normals.getX(a)+normals.getX(b),y=normals.getY(a)+normals.getY(b),z=normals.getZ(a)+normals.getZ(b)
      normals.setXYZ(a,x,y,z)
      normals.setXYZ(b,x,y,z)
    }
    geo.normalizeNormals()
    const mesh=new T.Mesh(geo,material)
    parent.add(mesh)
    return mesh
  }
}
