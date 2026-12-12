import * as T from 'three'

export const π = Math.PI, τ = π*2
export const brass = '+d5a45a', bronze = '+805135', steel = '+bad9db', black = '#101829'
export const amber = '!fff1bc', frost = '!bdffff'

// All imagery is made at venue construction time. The canvas is retained by its texture only.
export function paint(w,h,draw,repeat=false) {
  const c = document.createElement('canvas')
  c.width=w; c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}
export function text(c,str,x,y,size,fill='#ffefc4',face='bold Georgia',spacing=0) {
  c.font=face.replace(' ', ' '+size+'px ')
  c.textAlign='center'; c.textBaseline='middle'
  c.fillStyle=fill; c.letterSpacing=spacing+'px'
  c.fillText(str,x+spacing/2,y)
}
export function grain(c,w,h,rand,amount=14) {
  const im=c.getImageData(0,0,w,h), data=im.data
  for(let i=0;i<data.length;i+=4) {
    const v=(rand()-.5)*amount
    data[i]+=v; data[i+1]+=v; data[i+2]+=v
  }
  c.putImageData(im,0,0)
}

export function club(scene,pool) {
  let seed=81
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const bins=new Map(), colors=new Map(), forms=new Map()
  const basic=new T.MeshBasicMaterial({vertexColors:true})
  const polished=new T.MeshPhongMaterial({vertexColors:true,specular:0x8e8171,shininess:31})
  const satin=new T.MeshPhongMaterial({vertexColors:true,specular:0x161d25,shininess:22})
  const metalLight=`
      vec3 r=reflect(-normalize(vViewPosition),normal);
      vec3 f=inverseTransformDirection(r,viewMatrix);
      float glint=pow(max(cos(10.*f.x+3.*f.z),0.),14.);
      float band=pow(max(1.-abs(f.y-.22),.0),12.);
      outgoingLight*=.47+.43*smoothstep(-.4,.47,f.y)+glint*.31;
      outgoingLight+=mix(diffuseColor.rgb,vec3(1.,.91,.78),.2)*(glint*.53+band*.69);
    `
    const env=pool?'vec3(.07,.54,.61)':'vec3(.18,.27,.55)'
  // Bake light spill from repeated fixtures into the surface shader, keeping the light count low.
  function surface(options={}) {
    const m=options.isMaterial?options:new T.MeshPhongMaterial({...options,vertexColors:true})
    m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 housePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhousePos = position;')
      s.fragmentShader='varying vec3 housePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=housePos;
        float front=1./(1.+.18*(p.z+7.7)*(p.z+7.7));
        float back=1./(1.+.25*(p.z-7.35)*(p.z-7.35));
        vec3 nearLamp=vec3(mod(p.x+2.,4.)-2.,p.y-2.65,p.z-7.25);
        float warmth=1./(1.+2.*dot(nearLamp,nearLamp));
        float side=1./(1.+.47*pow(max(17.9-abs(p.x),0.),2.));
        float caustic=.7+.3*cos(p.x*1.57);
        vec3 spill=${env}*front*(.45+caustic)+vec3(1.,.53,.22)*(warmth*3.8+.45*back+.38*side);
        vec3 column=vec3(abs(p.x)-6.,p.y-2.61,abs(p.z)-4.9);
        float spillColumn=1./(1.+2.*dot(column,column));
        outgoingLight=outgoingLight*.77+spill*diffuseColor.rgb;
        outgoingLight+=vec3(1.,.59,.24)*spillColumn*(.082+diffuseColor.rgb*2.65);
        ${m===polished?metalLight:''}
        float occlusion=min(min(abs(p.x-18.),abs(p.x+18.)),abs(p.z-8.));
        if(p.y<.03) {
          vec2 toPost=abs(p.xz)-vec2(6.,5.36);
          float edge=smoothstep(0.,2.6,occlusion)*smoothstep(.25,2.2,length(toPost));
          outgoingLight*=.24+.74*edge;
          vec3 refl=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
          vec2 beam=abs(p.xz+refl.xz*2.82/max(.05,refl.y))-vec2(6.,4.87);
          float spec=1./(1.+2.8*beam.x*beam.x+.12*beam.y*beam.y);
          outgoingLight+=vec3(.76,.52,.23)*spec*${pool?'.39':'.11'};
        }
        if(p.y>.03 && p.y<.6) outgoingLight*=.56+.44*smoothstep(.03,.6,p.y);
        #include <opaque_fragment>
      `)
    }
    m.customProgramCacheKey=()=>(pool?'azure':'crown')+(m===polished?'metal':'diffuse')
    return m
  }
  surface(polished); surface(satin)
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry()
  const cubeMat=new T.Matrix4(), trans=new T.Vector3(), size=new T.Vector3()
  const q=new T.Quaternion(), euler=new T.Euler(), up=new T.Vector3(0,1,0)
  const normalMat=new T.Matrix3(), v=new T.Vector3()
  function put(g,x,y,z,w,h,d,mat,rx=0,ry=0,rz=0,u=1,vv=1) {
    let m=mat, tint=0xffffff
    if(typeof mat==='string'){
      m=mat[0]==='!'?basic:mat[0]==='+'?polished:satin
      tint=Number.parseInt(mat.slice(1),16)
    } else if(mat.m) {m=mat.m;tint=mat.c}
    if(!colors.has(tint)) colors.set(tint,new T.Color(tint))
    const col=colors.get(tint)
    if(!bins.has(m)) bins.set(m,{P:[],N:[],C:[],U:[],I:[]})
    const {P,N,C,U,I}=bins.get(m), offset=P.length/3
    const a=g.attributes
    if(rx!==null) q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    cubeMat.compose(trans.set(x,y,z),q,size.set(w,h,d))
    normalMat.getNormalMatrix(cubeMat)
    for(let i=0;i<a.position.count;i++) {
      v.fromBufferAttribute(a.position,i).applyMatrix4(cubeMat)
      P.push(v.x,v.y,v.z)
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMat)
      N.push(v.x,v.y,v.z); C.push(col.r,col.g,col.b)
      U.push(a.uv.getX(i)*u,a.uv.getY(i)*vv)
    }
    if(g.index) for(const index of g.index.array) I.push(index+offset)
    else for(let i=0;i<a.position.count;i++) I.push(i+offset)
  }
  function box(x,y,z,w,h,d,m,ry=0,rx=0,rz=0) {put(cube,x,y,z,w,h,d,m,rx,ry,rz)}
  function rect(x,y,z,w,h,m,ry=0,rx=0,u=1,v=1,rz=0) {put(plane,x,y,z,w,h,1,m,rx,ry,rz,u,v)}
  function form(key,create){ if(!forms.has(key)) forms.set(key,create());return forms.get(key) }
  function cyl(n,taper=1) {return form('c'+n+'/'+taper,()=>new T.CylinderGeometry(taper,1,1,n))}
  function drum(x,y,z,r,h,m,taper=1,n=16,rx=0,rz=0) {put(cyl(n,taper),x,y,z,r,h,r,m,rx,0,rz)}
  function rod(a,b,r,m,n=8,d=0) {
    const [x,y,z]=a, [X,Y,Z]=b
    v.set(X-x,Y-y,Z-z)
    const len=v.length()
    q.setFromUnitVectors(up,v.normalize())
    put(d?cube:cyl(n),(X+x)/2,(Y+y)/2,(Z+z)/2,r,len,d||r,m,null)
  }
  function orb(x,y,z,r,m,h=r,d=r,n=12) {
    put(form('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.6))),x,y,z,r,h,d,m)
  }
  function rim(x,y,z,r,t,m,rx=0,ry=0,start=0,length=τ,n=32) {
    const g=form([r,t,length,n].join(','),()=>new T.TorusGeometry(r,t,6,n,length))
    put(g,x,y,z,1,1,1,m,rx,ry,start)
  }
  function finish(){
    for(const [m,{P,N,C,U,I}] of bins) {
      const g=new T.BufferGeometry()
      for(const [name,a,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(a,n))
      g.setIndex(I)
      const mesh=new T.Mesh(g,m)
      if(m.transparent)mesh.renderOrder=m.blending===T.AdditiveBlending?3:1
      scene.add(mesh)
    }
    bins.clear(); forms.clear(); colors.clear()
  }

  const falloff=paint(128,128,c=>{
    const gr=c.createRadialGradient(64,64,0,64,64,64)
    for(const [i,v] of [[0,1],[.12,.82],[.33,.46],[.62,.12],[1,0]]) gr.addColorStop(i,'rgba(255,255,255,'+v+')')
    c.fillStyle=gr;c.fillRect(0,0,128,128)
  })
  const shade=new T.MeshBasicMaterial({map:falloff,color:0x040409,transparent:true,opacity:.93,depthWrite:false})
  const shine=new T.MeshBasicMaterial({map:falloff,transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false,side:T.DoubleSide})
  function shadow(x,z,w,d,y=.014) {rect(x,y,z,w,d,shade,0,-π/2)}
  function halo(x,y,z,w,h,c=0x916444,ry=0,rx=0) {rect(x,y,z,w,h,{m:shine,c},ry,rx)}
  function label(x,y,z,w,h,map,ry=0,rx=0){
    const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
    rect(x,y,z,w,h,m,ry,rx)
  }
  function light(x,y,z,color,intensity,d) {
    const l=new T.PointLight(color,intensity,d,1.7)
    l.position.set(x,y,z); scene.add(l)
  }
  function sconce(x,y,z,ry=π,h=1){
    const a=Math.sin(ry),b=Math.cos(ry)
    box(x,y,z,.39,h+.24,.14,bronze,ry)
    const X=x+.17*a,Z=z+.17*b
    drum(X,y,Z,.103,h,amber)
    for(const j of [-1,1]){
      drum(X,y+j*(h*.5+.04),Z,.14,.08,brass)
      drum(X,y+j*h*.39,Z,.114,.025,bronze)
    }
    halo(X+a*.12,y,Z+b*.12,1.4,h*2.8,0xac713a,ry)
    halo(X+a*.12,y,Z+b*.12,.56,h*1.9,0xffad55,ry)
  }
  const foliage=surface({side:T.DoubleSide,specular:0x33442a,shininess:13})
  function plant(x,z,s=1) {
    shadow(x,z,s*1.65,s*1.45)
    drum(x,.34*s,z,.28*s,.68*s,'#1a3543',1.35,20)
    for(const y of [.1,.16,.56,.65])drum(x,y*s,z,(.296+y*.15)*s,.026*s,brass,1,20)
    drum(x,.69*s,z,.35*s,.03*s,'#271a17')
    const leaf=new T.PlaneGeometry(1,1,2,7)
    for(let i=0;i<26;i++){
      const a=i*2.3999, spread=.15+rand()*.64, height=1.3+rand()*.75-.47*spread
      const width=(.064+rand()*.073)
      for(let j=0;j<8;j++){
        const t=j/7, radius=spread*(.6*t+.4*t*t)
        const y=.67+height*(1.96*t-.96*t*t)-radius*.61*t*t
        const half=Math.pow(Math.sin(π*t),.69)*width
        for(let n=-1;n<=1;n++){
          leaf.attributes.position.setXYZ(j*3+1+n,n*half,y-Math.abs(n)*half*.54,radius)
        }
      }
      leaf.computeVertexNormals()
      const c=[0x326d55,0x2c634e,0x518e64,0x346557,0x70a96b][i%5]
      put(leaf,x,0,z,s,s,s,{m:foliage,c},0,a)
    }
  }
  const tile=paint(1024,1024,(c,w,h)=>{
    c.fillStyle=pool?'#263940':'#151421';c.fillRect(0,0,w,h)
    const base=pool?[80,112,123]:[48,52,73]
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=i*128,y=j*128
      const offset=rand()*(pool?16:8)-5, g=c.createLinearGradient(x,y,x+128,y+128)
      for(const [at,l] of [[0,9],[.06,1],[.65,-1],[.97,-4],[1,-15]])
        g.addColorStop(at,'rgb('+base.map(v=>v+offset+l).join(',')+')')
      c.fillStyle=g;c.fillRect(x+1,y+1,126,126)
      c.fillStyle='#ffffff26';c.fillRect(x+1,y+1,125,1)
      for(let k=0;k<40;k++){
        c.fillStyle=rand()>.5?'#ffffff0b':'#1016210c'
        c.beginPath();c.ellipse(x+rand()*128,y+rand()*128,rand()*11,rand()*3,.42,0,τ);c.fill()
      }
    }
    grain(c,w,h,rand,pool?18:22)
  },true)
  const stone=surface({map:tile,bumpMap:tile,bumpScale:.012,shininess:38,specular:pool?0x597e89:0x8c8897})
  const wood=surface({map:paint(512,512,(c,w,h)=>{
    c.fillStyle=pool?'#985537':'#663626';c.fillRect(0,0,w,h)
    for(let i=0;i<940;i++){
      const x=rand()*512
      c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+4,170,x-6,300,x,512)
      c.strokeStyle=rand()>.5?'#ffc2791b':'#290f1060'; c.lineWidth=.3+rand()*1.4; c.stroke()
    }
    grain(c,w,h,rand,9)
  },true),shininess:28,specular:0x58302a})
  scene.background=new T.Color(pool?0x142f50:0x0e1834)
  scene.fog=new T.FogExp2(pool?0x275373:0x263b66,pool?.013:.0032)
  scene.add(new T.HemisphereLight(pool?0xd2f4ff:0xd8e6ff,pool?0x537d98:0x856e69,pool?1.15:.93))
  const key=new T.DirectionalLight(pool?0xffecd3:0xffdbb9,pool?1.17:1.1)
  key.position.set(-4,8,-3);scene.add(key)
  light(0,4,-4,pool?0x7bf7ff:0x9acaff,54,16)
  light(0,4,5,0xffab63,38,15)
  rect(0,0,0,36,16,stone,0,-π/2,pool?6:4.5,pool?16/6:2)
  return {rand,put,box,rod,rect,drum,orb,rim,finish,shadow,halo,label,sconce,plant,stone,wood,surface}
}
