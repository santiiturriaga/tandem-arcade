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
export function fabric(map,specular=0x121114,expression,joints){
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,specular,shininess:22,side:T.DoubleSide})
  mat.userData.woven=!expression
  // A woven cross-grain fades into a plain tone at distance. The light
  // returned from the camera side keeps faces legible against bright windows.
  mat.onBeforeCompile=shader=>{
    if(expression){
      // Work in the eye chart only, so a glance moves the iris without
      // shifting the lids. The jaw follows speech on the continuous skull.
      shader.uniforms.expression={value:expression}
      shader.vertexShader='uniform vec3 expression;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if (uv.y > .24 && uv.y < .38) vMapUv -= expression.xy;
        if (uv.y > .39) {
          float jaw = smoothstep(55.,92.,-position.y)*smoothstep(-42.,54.,position.z)*expression.z;
          transformed.y -= 5.8*jaw;
          transformed.z -= 1.1*jaw;
        }
      `)
      shader.fragmentShader=shader.fragmentShader.replace('#include <specularmap_fragment>',`
        #include <specularmap_fragment>
        // A softer highlight on skin, a sharp wet catch along the iris.
        float cornea = step(.24,vMapUv.y) * step(vMapUv.y,.38);
        specularStrength *= 1. + 9.*cornea;
        totalEmissiveRadiance += .17*cornea*diffuseColor.rgb;
      `)
    }else{
      // Rigid joints have one local frame each. Applying that frame before
      // Phong lighting lets the whole outfit share a single draw.
      shader.uniforms.frames={value:joints}
      shader.vertexShader=`attribute float joint; uniform mat4 frames[${joints.length}];
        attribute float thread; varying vec3 tailoring;
      `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        mat4 frame=frames[int(joint)];
        objectNormal=mat3(frame)*objectNormal;
      `).replace('#include <begin_vertex>',`
        vec3 transformed=(frame*vec4(position,1.)).xyz;
        tailoring=vec3(position.x+.48*position.z,position.y,thread);
      `)
      shader.fragmentShader='varying vec3 tailoring;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 dye=texture2D(map,vMapUv).rgb*1.25;
        diffuseColor.rgb*=mix(vec3(1.),dye,max(0.,tailoring.z-1.));
      `).replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 grain=tailoring.xy*1.12;
        float visibility=1.-smoothstep(.8,3.,length(fwidth(grain)));
        float weave=sin(grain.y+grain.x)*sin(grain.x-grain.y);
        diffuseColor.rgb*=.975+min(1.,tailoring.z)*visibility*.112*weave;
      `)
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 eyeDir=normalize(vViewPosition);
      float rim=1.-clamp(abs(dot(normal,eyeDir)),0.,1.);
      float fill=max(0.,dot(normal,vec3(-.59,.61,.53)));
      outgoingLight+=diffuseColor.rgb*(vec3(.105,.098,.121)+vec3(.263,.187,.142)*fill);
      outgoingLight+=vec3(.047,.081,.12)*rim*rim*max(0.,normal.x+.42*normal.y);
      outgoingLight+=diffuseColor.rgb*vec3(.26,.159,.091)*rim*fill;
      #include <opaque_fragment>`)
  }
  // Extra party members use a simpler rig than the two leads. The matrix
  // array size is part of the GLSL program, even when the fabrics match.
  mat.customProgramCacheKey=()=>expression?'cast-skin':'cast-cloth-'+joints.length
  return mat
}

// Bones are expressed in rig space, independent of scene, camera or the
// caller's world transform. Every range below is a single rigid surface.
export function bodyRig(parent,trunk,texture,d){
  const joints=[],frames=[trunk.matrix],ranges=[0]
  let batch=new Batch(d.skin,d.cloth)
  function joint(basis,x,y,z){
    const obj=new T.Object3D()
    obj.position.set(x,y,z)
    const relative=basis===trunk?trunk.matrix:basis?.matrixWorld
    joints.push({obj,relative})
    frames.push(obj.matrixWorld)
    ranges.push(batch.p.length/3)
    return obj
  }
  function finish(){
    const mesh=batch.mesh(parent,fabric(texture,0x0e0c10,null,frames))
    const ids=new Uint8Array(batch.p.length/3)
    for(let i=0;i<ranges.length;i++)ids.fill(i,ranges[i],ranges[i+1])
    mesh.geometry.setAttribute('joint',new T.BufferAttribute(ids,1))
    mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,763,0),985)
    mesh.geometry.boundingBox=new T.Box3(new T.Vector3(-470,0,-465),new T.Vector3(470,1510,580))
    // Keep only the typed buffers and pose matrices for the animation loop.
    batch=null
    return ()=>{
      trunk.updateMatrix()
      for(let i=0;i<joints.length;i++){
        const {obj,relative}=joints[i]
        obj.updateMatrix()
        if(relative)obj.matrixWorld.multiplyMatrices(relative,obj.matrix)
        else obj.matrixWorld.copy(obj.matrix)
      }
    }
  }
  return {batch,joint,finish}
}

// Closed rows share their seam normals.
// Extra coordinates are the absolute positions of facial blend shapes.
export class Batch{
  p=[]; c=[]; ix=[]; uv=[]; morph=[]; seams=[]; thread=[]
  constructor(skin,textile){this.skin=skin;this.textile=textile}
  vertex(x,y,z,ink,gain=1,u=.998,v=.002,...poses){
    const c=color(ink)
    this.c.push(c.r*gain,c.g*gain,c.b*gain)
    this.p.push(x,y,z)
    this.uv.push(u,v)
    this.thread.push(ink===this.skin?0:ink===this.textile?2:1)
    for(let j=0;j<poses.length;j++){
      const other=poses[j]
      if(!other)continue
      const target=this.morph[j]??=[]
      while(target.length<this.p.length-3)target.push(0)
      target.push(other[0]-x,other[1]-y,other[2]-z)
    }
  }
  grid(nx,ny,fn,loop=false,poles=false){
    const base=this.p.length/3
    for(let j=0;j<=ny;j++){
      const row=base+j*(nx+1)
      if(loop)this.seams.push(row,row+nx)
      for(let i=0;i<=nx;i++){
        this.vertex(...fn(i/nx,j/ny,i,j))
        if(i===nx||j===ny)continue
        const a=row+i,b=a+nx+1
        // Omit the triangles collapsed at the poles of a closed oval.
        if(!poles||j>0)this.ix.push(a,a+1,b)
        if(!poles||j<ny-1)this.ix.push(b,a+1,b+1)
      }
    }
  }
  body(rows,ink,n=20,warp){
    const repeats=ink===this.textile?Math.round(TAU*max(...rows.map(row=>row[1]))/101):0
    this.grid(n,rows.length-1,(u,v,i,j)=>{
      const [y,w,r,z=0,x=0,g=1]=rows[j],a=TAU*u
      const pt=[x+w*sin(a),y,z+r*cos(a),ink,g]
      if(repeats)pt.push(u*repeats,y/104)
      return warp?warp(pt,a,v,j):pt
    },true)
  }
  gem(x,y,z,w,h,d,ink,n=8,m=5,tilt=0){
    const sn=sin(tilt),cs=cos(tilt)
    this.grid(n,m,(u,v)=>{
      const a=u*TAU,b=PI*(v-.5),xx=w*sin(a)*cos(b),yy=h*sin(b)
      return [x+xx*cs-yy*sn,y+yy*cs+xx*sn,z+d*cos(a)*cos(b),ink,.72+.42*v]
    },true,true)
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
    if(material.userData.woven)geo.setAttribute('thread',attr(this.thread,1))
    if(this.morph.length){
      geo.morphAttributes.position=this.morph.map(target=>{
        while(target.length<this.p.length)target.push(0)
        return attr(target)
      })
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
