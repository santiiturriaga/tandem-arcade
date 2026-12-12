import {clamp, mix, TAU, rng, circle, rect, line, label} from '../lib/kit.js'
import {shield,shieldStatus} from '../games/drift.js'

const {sin,cos,pow,abs,max,min,sqrt,PI}=Math
const colors = ['#66f9ff','#ff86aa']
const quotas = [3,3,4,4,5]
const SEA = 240

// All geometry is authored in local, y-up coordinates. The off-axis frustum
// puts the horizon above the waterline and the game plane exactly at z = 0.
export function createScene(T, renderer, initialState) {
  const scene = new T.Scene()
  const D=1420, horizon=162
  const camera = new T.PerspectiveCamera(360/PI*Math.atan(360/D),16/9,8,14000)
  camera.position.set(640,720-horizon,D)
  camera.setViewOffset(1280,720,0,360-horizon,1280,720)
  const clock={value:0}, travel={value:0}
  const rnd=rng(26391), r=(a,b)=>a+(b-a)*rnd()
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  const tint=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]
  const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
  function group(parent=scene) { const obj=new T.Group();parent.add(obj);return obj }
  function place(obj,x,y,z=0,scale=1) {
    const k=(D-z)/D
    obj.position.set(640+(x-640)*k,720-horizon+(horizon-y)*k,z)
    obj.scale.setScalar(k*scale)
    return obj
  }
  function mesh(geo,mat,parent=scene) {
    const m=new T.Mesh(geo,mat)
    parent.add(m);return m
  }
  function program(vertexShader,fragmentShader,uniforms={},opts={}) {
    return new T.ShaderMaterial({uniforms:{t:clock,travel,...uniforms},vertexShader,fragmentShader,side:T.DoubleSide,...opts})
  }
  // Small smooth parametric surfaces are accumulated into one indexed mesh.
  class Sculpt {
    constructor(){this.p=[];this.c=[];this.f=[];this.a=[]}
    vertex(x,y,z,color,w=0){
      this.p.push(x,y,z)
      const c=typeof color==='number'?rgb(color):color
      this.c.push(...c);this.a.push(w)
    }
    grid(rows,cols,fn,closed=true){
      const off=this.p.length/3, n=closed?cols:cols+1
      for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){
        fn(i/rows,j/cols,i,j)
        if(i===0||(!closed&&!j))continue
        const b=off+i*n+j, a=j?b-1:b+n-1
        this.f.push(a-n,b-n,b,a-n,b,a)
      }
    }
    ball(x,y,z,sx,sy,sz,col,n=8,m=5,tilt=0,shade=.68){
      const c=typeof col==='number'?rgb(col):col
      const ct=cos(tilt),st=sin(tilt)
      this.grid(m,n,(u,v)=>{
        const a=PI*(u-.5), b=TAU*v
        const dx=sx*cos(a)*cos(b),dy=sy*sin(a)
        this.vertex(x+dx*ct-dy*st,y+dy*ct+dx*st,z+sz*cos(a)*sin(b),c.map(q=>q*(shade+(1-shade)*u)))
      })
    }
    tube(points,rad,col,n=7,steps=8,wt=0){
      const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
      let p,e,f,ro,co
      this.grid(steps,n,(u,v,i,j)=>{
        if(!j){
          p=curve.getPoint(u)
          const d=curve.getTangent(u)
          e=V(0,0,1).cross(d)
          if(e.lengthSq()<.0001)e=V(1,0,0)
          e.normalize(); f=d.clone().cross(e)
          ro=typeof rad==='function'?rad(u):rad
          co=typeof col==='function'?col(u):col
        }
        const x=cos(v*TAU)*ro,y=sin(v*TAU)*ro
        this.vertex(p.x+e.x*x+f.x*y,p.y+e.y*x+f.y*y,p.z+e.z*x+f.z*y,co,wt*u)
      })
    }
    build(){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
      geo.setAttribute('paint',new T.Float32BufferAttribute(this.c,3))
      geo.setAttribute('sway',new T.Float32BufferAttribute(this.a,1))
      geo.setIndex(this.f);geo.computeVertexNormals()
      return geo
    }
  }

  const noise=`
    float hash(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise2(vec2 p) {
      vec2 f=fract(p);
      f=f*f*(3.-2.*f);
      vec2 i=floor(p);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float billow(vec2 p) {
      return noise2(p)*.55+noise2(p*2.11+12.)*.26+noise2(p*4.3)*.13+noise2(p*8.73)*.06;
    }
    float caustic(vec2 p,float time){
      p+=.27*vec2(sin(p.y*2.2+time),cos(p.x*1.5-.8*time));
      float a=noise2(p+time*.28);
      float b=noise2(p*1.35+vec2(-time*.1,time*.21)+41.5);
      float d=abs(a-b);
      return .48*exp(-16.*d)+.52*exp(-60.*d);
    }
  `
  const backdropVert=`
    varying vec2 px;
    void main(){
      px=vec2(uv.x*1280.,(1.-uv.y)*720.);
      gl_Position=vec4(uv*2.-1.,.99999,1.);
    }`
  const backdrop=mesh(new T.PlaneGeometry(2,2),program(backdropVert,`
    varying vec2 px;
    uniform float t,travel;
    ${noise}
    void main(){
      vec2 p=px;
      vec3 c;
      if(p.y<213.){
        float f=clamp(p.y/191.,0.,1.);
        c=mix(vec3(.075,.52,.91),vec3(.32,.86,1.),f);
        c=mix(c,vec3(1.,.945,.752),pow(f,4.));
        vec2 cloud=vec2((p.x+travel*.013)/112.,p.y/40.);
        float mist=billow(cloud+vec2(t*.019,0.));
        c=mix(c,vec3(1.,.99,.923),smoothstep(.52,.80,mist)*(.18+.6*f));
        vec2 sun=p-vec2(823.,101.);
        float d=length(sun);
        c+=vec3(.64,.33,.035)*exp(-d*.012)+vec3(.39,.19,.09)*exp(-d*.025);
        c=mix(c,vec3(1.,1.,.91),1.-smoothstep(32.3,34.,d));
      }else{
        float h=max(0.,(p.y-240.)/480.);
        float x=p.x+travel*.072;
        float w=.5+.5*sin(x*.009+h*3.);
        float ray=(p.x-835.)/(1.+h*.81)+travel*.037;
        float a=noise2(vec2(ray*.019+sin(t*.36)*.4,t*.14));
        float b=noise2(vec2(ray*.061-t*.22,t*.2));
        float q=noise2(vec2(ray*.0053,t*.128));
        float light=pow(a*.42+b*.19+q*.39,2.4);
        c=mix(vec3(.025,.68,.77),vec3(.008,.369,.68),smoothstep(0.,.58,h));
        c=mix(c,vec3(.016,.090,.308),smoothstep(.39,1.,h));
        c+=vec3(.012,.097,.116)*(w-.4);
        c+=vec3(.365,.77,.72)*light*(1.-smoothstep(.23,1.12,h));
        c+=vec3(.073,.11,.075)*exp(-abs(ray)*.0045)*(1.-h);
        vec2 uv=vec2(x*.017,3.9*log(.027+h));
        c+=vec3(.35,.51,.43)*caustic(uv,t*.65)*exp(-13.*h);
        c+=vec3(.08,.18,.11)*exp(-18.*h)*billow(uv*.55);
        c+=vec3(.03,.075,.12)*billow(vec2(x*.006,p.y*.021)+t*.024);
      }
      gl_FragColor=vec4(c,1.);
    }`,{},{depthWrite:false,depthTest:false}))
  backdrop.frustumCulled=false;backdrop.renderOrder=-10

  const baseVert=`
    uniform float t,travel;
    attribute vec3 paint;
    attribute float sway;
    varying vec3 vN,vCol,vPos,vLocal;
    void main(){
      vec3 p=position;
      vec3 n=normal;
      DEFORM
      vec4 vp=modelViewMatrix*vec4(p,1.);
      vPos=vp.xyz;vLocal=position;vN=normalMatrix*n;vCol=paint;
      gl_Position=projectionMatrix*vp;
    }`
  const baseFrag=`
    varying vec3 vN,vCol,vPos,vLocal;
    uniform float t,travel;
    ${noise}
    void main(){
      vec3 V=normalize(-vPos);
      vec3 N=normalize(vN);
      if(dot(N,V)<0.)N=-N;
      vec3 L=normalize(vec3(.39,.85,.34));
      vec3 H=normalize(L+V);
      float sun=max(0.,dot(N,L));
      float rim=pow(1.-max(dot(N,V),0.),2.5);
      float spec=max(dot(H,N),0.);
      vec2 screen=vec2(640.,162.)+vec2(vPos.x,-vPos.y)*1420./(-vPos.z);
      vec3 c=vCol;
      SHADE
      gl_FragColor=vec4(c,1.);
    }`
  function surface(shade,deform='',uniforms={}){return program(baseVert.replace('DEFORM',deform),baseFrag.replace('SHADE',shade),uniforms)}
  const rockMat=surface(`
    float detail=billow(vLocal.xy*.078+vLocal.zz*.041);
    c*=vec3(.61,.76,.85)+vec3(.65,.53,.32)*sun;
    c*=.82+.34*detail;
    c+=vec3(.1,.16,.09)*rim;
    c=mix(c,vec3(.50,.83,.87),smoothstep(2800.,7000.,-vPos.z)*.64);
  `)
  const clouds=surface(`
    c*=.92+.11*sun;
    c+=vec3(.025,.023,.02)*billow(vLocal.xy*.09);
    c=mix(c,vec3(.96,.975,1.),.18+rim*.3);
  `)
  const reefMat=surface(`
    float wet=caustic(vLocal.xy*.035+vLocal.zz*.018,t*.64);
    c*=vec3(.44,.49,.72)+vec3(.79,.84,.62)*sun+vec3(.10,.12,.055)*N.y;
    c+=vec3(.134,.32,.35)*wet*(.44+.56*sun)+vec3(.25,.34,.32)*pow(spec,14.)*.37;
    c+=vec3(.032,.12,.146)*rim;
    c=mix(c,vec3(.025,.43,.64),smoothstep(1430.,2550.,-vPos.z)*.87);
    c*=1.-.39*smoothstep(647.,735.,screen.y);
  `,`
    p.x+=sway*sin(position.y*.036+position.x*.028+t*1.56);
    p.z+=sway*.38*cos(position.x*.036+t*1.8);
  `)

  // Deep, fluted limestone outcrops, a dense canopy, sand shelves and palms.
  const drifting=[]
  function bank(o,x,y,z,speed,scale=1){
    place(o,x,y,z,scale)
    drifting.push({o,x,y,z,speed,scale})
  }
  function island(x,y,z,w,h,seed,palms=false) {
    const g=new Sculpt(),local=rng(seed)
    function peak(cx,cz,width,height){
      const bend=(local()-.5)*width*.42
      const phase=local()*6
      g.grid(10,35,(u,v)=>{
        const a=v*TAU
        const crest=sin(a*6+phase)*.072+cos(a*13-phase)*.047+sin(a*3+phase)*.13
        const radius=pow(1-u, .34)*(.93+.05*cos(u*6)+crest*(.57+.4*u)+.043*cos(a*7-u*4))
        const X=cx+bend*u+width*radius*cos(a)
        const Y=height*(u+.024*sin(a*5+u*7)*sin(PI*u)) - 8
        const Z=cz+width*.62*radius*sin(a)
        const moss=clamp((u-.55+crest*1.2+.17*sin(9*a)) * 5,0,1)
        const col=tint(tint(rgb(0x216c77),rgb(0x7c9681),u),tint(rgb(0x147656),rgb(0xb3d953),u),moss)
        g.vertex(X,Y,Z,col)
      })
      for(let j=0;j<19;j++){
        const a=TAU*local(),u=.7+.26*local(),f=pow(1-u,.34)*.9
        const size=(.03+.08*local())*width
        g.ball(cx+bend*u+width*f*cos(a),height*u-6,cz+width*.59*f*sin(a),size,size*.94,size,local()<.48?0x83ba3b:0x499441,5,3)
      }
    }
    peak(-w*.23,-w*.19,w*.49,h*.75)
    peak(w*.17,-w*.3,w*.48,h)
    peak(w*.49,-w*.02,w*.33,h*.5)
    g.ball(0,-3,4,w,24,w*.5,0xffe9b0,25,7)
    g.ball(0,-3,6,w*.82,22,w*.31,0x43a052,20,6)
    for(let j=0;j<49;j++){
      const a=TAU*local(),size=w*(.03+.064*local())
      g.ball(.78*w*cos(a),10,w*.275*sin(a),size,size*.75,size*.83,[0x18764a,0x59ab3b,0x90c936][j%3],6,4)
    }
    if(palms)for(let j=0;j<6;j++){
      const x0=w*(.12+j*.119)*(x>640?-1:1), y0=7, z0=w*.32
      const height=38+local()*56,lean=(local()-.37)*height*.68*(x>640?-1:1)
      g.tube([[x0,y0,z0],[x0+lean*.24,height*.56,z0],[x0+lean,height,z0]],u=>3.6-2.22*u,u=>tint(rgb(0x553732),rgb(0xbf7f42),u),6,6)
      for(let f=0;f<10;f++){
        const a=f*2.4, l=height*(.38+local()*.27),arch=.47+local()*.36,leanY=local()*.74-.5
        g.grid(8,2,(u,v,i)=>{
          const k=l*u,dx=(v-.5)*l*.37*pow(sin(PI*u),.58)*(i%2?.76:1)
          const col=tint(rgb(0x084f43),rgb(f%2?0x8ccc31:0x49af3b),.27+u*.63)
          g.vertex(x0+lean+k*cos(a)-dx*sin(a),height+l*(sin(PI*u)*arch*.64+leanY*u)-abs(dx)*.52,z0+k*sin(a)+dx*cos(a),col)
        },false)
      }
    }
    bank(mesh(g.build(),rockMat),x,y,z,palms?.015:.007)
  }
  // The bases sit below the mean surface so waves wash over the beaches.
  island(364,181,-5080,173,78,16)
  island(1021,180,-5360,194,94,88)
  island(53,205,-1490,214,146,65,true)
  island(1255,205,-1370,201,143,11,true)
  const skyG=new Sculpt()
  for(const [x,y,w] of [[166,91,117],[369,128,98],[510,117,91],[685,138,61],[970,110,103],[1158,73,138]]){
    for(let k=0;k<15;k++){
      const a=r(-1,1),q=w*r(.11,.30)*(1-.5*abs(a))
      skyG.ball(x+a*w,162-y+r(0,24)*(1-abs(a)),r(-6,9),q*1.55,q*.88,q,0xfffff6,7,5,0,.78)
    }
    skyG.ball(x,162-y-7,0,w*1.17,9,23,0xfffbea,18,6,0,.86)
  }
  bank(mesh(skyG.build(),clouds),0,162,-8200,.006)

  // Projected wave mesh. The last row and the foam ribbon share the same
  // displacement function, so there is no seam as the swell rolls by.
  const waves=`
    float swell(float x,float t){
      return 3.8*sin(x*.025+t*2.5)+2.1*cos(x*.051+t*3.13)+3.2*sin(x*.011-t*1.6)+.9*cos(x*.092+t*3.8);
    }`
  function seaMesh(lip){
    const o=mesh(new T.PlaneGeometry(2,2,210,lip?1:15),program(`
      uniform float t,travel;
      varying vec2 path;
      ${waves}
      void main(){
        float x=uv.x*1290.-5.;
        float v=uv.y;
        float wave=swell(x+travel*.34,t);
        float y=${lip?'240.+wave+mix(11.,-3.,v)':'mix(240.+wave,172.,v)+sin(v*94.+x*.037+t*1.96)*1.4*sin(v*3.14159)'};
        float z=${lip?'68.':'-9.-6750.*v/(5.7-4.7*v)'};
        float k=1.-z/1420.;
        path=vec2(x,v);
        gl_Position=projectionMatrix*viewMatrix*vec4(640.+(x-640.)*k,558.+(162.-y)*k,z,1.);
      }`,`
      varying vec2 path;
      uniform float t,travel;
      ${noise}
      void main(){
        float v=path.y,x=path.x;
        ${lip?`
          float w=billow(vec2((x+travel*.42)*.046,v*.8+t*.83));
          vec3 c=mix(vec3(.017,.63,.71),vec3(.37,1.,.9),smoothstep(.16,.82,v));
          c=mix(c,vec3(1.,1.,.95),smoothstep(.85,1.08,v+.39*w));
          float a=smoothstep(.0,.43,v+.29*w-.11);
          gl_FragColor=vec4(c,a);
        `:`
          vec2 p=vec2((x+travel*.35)*.031,44.*log(1.25-v)+t*1.35);
          float rough=billow(p);
          float n=noise2(p*1.8+rough*1.6);
          float shine=pow(1.-min(1.,abs(x-823.)/330.),3.);
          float edge=smoothstep(.52,.89,n*.5+.55*rough+shine*.23);
          vec3 c=mix(vec3(.028,.83,.79),vec3(.033,.45,.78),v);
          c+=vec3(.26,.25,.17)*(rough-.46)*2.;
          c=mix(c,vec3(.41,.93,.97),smoothstep(.7,1.,v)*.63);
          c+=vec3(.91,.83,.54)*(shine*(.34+.36*rough)+edge);
          c+=.4*smoothstep(.71,.8,n)*smoothstep(.56,.72,rough);
          gl_FragColor=vec4(c,1.);
        `}
      }`,{},lip?{transparent:true,depthWrite:false}:{}))
    o.frustumCulled=false
    if(lip)o.renderOrder=5
  }
  seaMesh(false);seaMesh(true)

  // The melon, beak, tapering peduncle and jaw are a single continuous loft.
  // The flukes and flippers have separate, swept hydrofoil cross sections.
  const skins=[
    [0x1566ca,0x20ddfc,0x78fff2,0x064990],
    [0xdc2670,0xff768e,0xffca96,0x91215f],
    [0x663acc,0xa796ff,0xffdaff,0x42259b]
  ]
  const gloss=`
    float ca=caustic(vLocal.xy*.064+vLocal.z*.034,t*.96);
    float wet=smoothstep(226.,251.,screen.y);
    vec3 R=reflect(-V,N);
    float sky=smoothstep(.47,.66,R.y);
    c*=vec3(.63,.69,.87)+vec3(.47,.4,.30)*sun+.085*N.y;
    c+=vec3(.07,.1,.095)*sky;
    c+=vec3(.7,.89,.96)*(.5*pow(spec,35.)+.6*pow(spec,124.));
    c+=vec3(.45,.93,.94)*rim*(.41+.4*max(N.y,0.));
    c+=vec3(.28,.51,.47)*ca*wet*max(.0,N.y+.19);
    c+=vec3(.07,.09,.09)*max(.0,-N.y);
  `
  const deform=`
    float w=smoothstep(5.,96.,-position.x);
    float phase=t*8.6+position.x*.041+offset;
    float bend=amplitude*w;
    p.y+=bend*sin(phase)-w*.39*position.z;
    p.z+=bend*.31*cos(phase);
    p.y+=sway*sin(phase+.5);
    n.x+=bend*(.017*sin(phase)-.04*cos(phase))*normal.y;
  `
  function dolphin(id){
    const [dark,bright,light,deep]=skins[id].map(rgb)
    const g=new Sculpt(),eyes=new Sculpt()
    const back=rgb(0xfff8e6),white=rgb(0xfffefa)
    const profile=[
      [-83,-5,1,2],[-74,-5,5.6,4.6],[-59,-3,7.4,6.1],[-42,.2,10.6,8.9],[-23,3,16.2,14],
      [-3,4,21.3,19],[18,4,24.7,22.2],[33,4.6,25.3,23.1],[44,5.3,23.1,21.9],
      [52,5.2,19.3,18.8],[58,3.1,13.1,15.3],[61,1.5,9.6,13.5],[65,1.4,7.7,12],
      [76,2.5,6.4,9.1],[82,4,5.2,6.6],[85,4.5,3.6,4.2],[86.5,4.6,.12,.1]]
    function sample(u,rows){
      const x=u*(rows.length-1),i=Math.floor(x),a=x-i
      const A=rows[max(0,i-1)],B=rows[i],C=rows[min(i+1,rows.length-1)],E=rows[min(i+2,rows.length-1)]
      return A.map((p,j)=>.5*((2*B[j])+(-p+C[j])*a+(2*p-5*B[j]+4*C[j]-E[j])*a*a+(-p+3*B[j]-3*C[j]+E[j])*a*a*a))
    }
    function jaw(x){return -1.6+cos((x+27)*.061)*2.35+max(0,x-62)*.237}
    function row(u){
      const [x,y,h,w]=sample(u,profile)
      return {x,y,h,w}
    }
    g.grid(60,32,(u,v)=>{
      const {x,y,h,w}=row(u),a=v*TAU
      const Y=y+h*cos(a),Z=w*sin(a)
      let pigment=tint(dark,bright,clamp(.09+.94*(1-abs(cos(a)-.19)*1.35),0,1))
      pigment=tint(pigment,light,.23*max(0,cos(a))+.12)
      const edge=jaw(x)
      if(Y<edge) pigment=tint(rgb(0x94dff6),back,clamp((edge-Y)*.28+.25,0,1))
      else if(Y-edge<1.7)pigment=tint(bright,light,.41)
      g.vertex(x,Y,Z,pigment)
    })
    function foil(points,dorsal,base,tip,wave=0){
      g.grid(11,10,(u,v)=>{
        const [x,y,z,width,depth]=sample(u,points)
        const a=v*TAU, zz=sin(a)*depth
        let co=tint(base,tip,u)
        co=tint(co,light,max(0,cos(a))**5*.38)
        g.vertex(x+width*cos(a),y+(dorsal?0:zz),z+(dorsal?zz:0),co,wave*u)
      })
    }
    foil([[0,17,0,21,5.2],[-4,25,0,13.7,4.3],[-10,34,0,8.1,2.8],[-20,42,0,4,1.4],[-27,45,0,.1,.1]],true,bright,dark)
    for(const side of [-1,1]){
      foil([[-75,-4,0,10,4.2],[-82,-4.1,side*10,14,3.8],[-86,-4.8,side*21,12.9,2.9],[-92,-3,side*30,7.4,1.8],[-101,1,side*37,.15,.1]],false,bright,dark)
      foil([[11,-2,side*13,13,6],[5,-6,side*22,12.5,5.6],[-5,-11,side*29,11.5,4.2],[-17,-16,side*36,7,2.7],[-29,-18,side*38,.16,.16]],false,bright,deep,3.1)
      const pip=(x,y,z,sz)=>g.ball(x,y,side*z,sz,sz*.74,sz*.41,light,6,4)
      pip(-4,12,17.9,2.5);pip(-13,10.8,15.2,1.65);pip(-20,9.6,13.35,.95)
      pip(2,15.6,17.7,1.3);pip(-8,16.5,13.73,1.1)
      const face=[]
      for(let k=0;k<=16;k++){
        const {x,y,h,w}=row(.51+.487*k/16)
        const yy=jaw(x)+4.1*max(0,1-k/3)**2+.38
        face.push([x,yy,side*(.31+w*sqrt(max(.01,1-((yy-y)/h)**2)))])
      }
      g.tube(face,u=>.25+.74*pow(sin(PI*(.12+u*.84)),.48),0x183258,7,23)
      g.ball(...face[0],1.47,1.32,1.4,0x143361)
      g.ball(27,1,side*22.9,4.7,1.94,1.05,id===1?0xff496b:0xff988d,10,6)
      // White crescent, dark cornea, iris and two pin lights, all in relief.
      eyes.ball(40,10.1,side*21.5,7.6,8.65,3.5,0xf9fffa,16,10,-.06)
      eyes.ball(40.85,10.7,side*23.25,6.7,7.76,3.55,0x040d2b,18,12,-.08)
      eyes.ball(41,8.9,side*24.7,5.23,5.4,2.51,id===1?0x70245c:0x08578e,16,8)
      eyes.ball(41.3,11.2,side*25,4.95,5.76,2.85,0x030e24,16,9)
      eyes.ball(43.1,14,side*27.36,2.39,2.16,1.1,0xffffff,10,6)
      eyes.ball(38.7,8.3,side*27.3,1.12,1.1,.63,0xcbffff,8,5)
    }
    const obj=group()
    const motion={offset:{value:id*2.4},amplitude:{value:17}}
    const mat=surface(gloss,deform,motion)
    mat.vertexShader='uniform float offset, amplitude;\n'+mat.vertexShader
    mesh(g.build(),mat,obj)
    const eye=mesh(eyes.build(),surface('c+=vec3(.072,.105,.185)*rim;'),obj)
    return {obj,motion,eye}
  }
  const pod=[0,1,2].map(dolphin)
  function swim(i,x,y,angle,t,scale,dir=1,fast=false,joy=false){
    const {obj,motion,eye}=pod[i]
    place(obj,x,y,21-i*44,scale)
    obj.lookAt(camera.position)
    obj.rotateZ(-angle)
    obj.rotateX(.24+.088*sin(t*3.05+i*3.2))
    obj.scale.x*=dir
    obj.visible=true
    motion.amplitude.value=fast?23:15
    const blink=joy?.36:clamp(abs((t+.59*i)%4.3-3.65)*16,.08,1)
    eye.scale.y=blink;eye.position.y=10*(1-blink)
  }

  // Collectible hoops carry four enamel settings over a luminous ceramic core.
  const gold=rgb(0xffc553)
  const jewel=surface(`
    float shine=pow(spec,13.)*.54+pow(spec,73.);
    float sky=smoothstep(.25,.46,reflect(-V,N).y);
    c*=.65+.39*sun;
    c+=vec3(.3,.34,.28)*sky+vec3(1.,1.,.91)*shine;
    c+=vec3(.87,.94,.88)*rim*.78;
  `)
  function torus(g,radius,thick,paint,z=0,u0=0,u1=1,steps=56,cols=10) {
    g.grid(steps,cols,(u,v)=>{
      const a=mix(u0,u1,u)*TAU, b=v*TAU, R=radius+cos(b)*thick
      g.vertex(cos(a)*R,sin(a)*R,z+thick*sin(b),typeof paint==='function'?paint(u,v,b):paint)
    })
  }
  function hoopGeo(i){
    const g=new Sculpt(),shell=rgb(i?0xff2269:0x00e6ff),edge=rgb(i?0x9b1759:0x0063b2)
    torus(g,45,6.7,(u,v,b)=>tint(edge,shell,.24+.76*abs(sin(b))),0,0,1,51,10)
    torus(g,45,1.48,0xfffbe1,6.41,0,1,46,5)
    for(let j=0;j<4;j++){
      const a=j*.25
      torus(g,45,7.35,gold,0,a-.018,a+.018,4)
      const x=45*cos(a*TAU),y=45*sin(a*TAU)
      g.ball(x,y,7.1,5.1,5.1,3.85,0xfff0a8,8,5)
      g.ball(x,y,9.3,3.54,3.54,3.29,shell,7,4)
    }
    return g.build()
  }
  const hoops=[0,1].map(i=>{
    const geo=hoopGeo(i),sign=new Sculpt()
    const accent=i?0xff83ad:0x65fcff
    for(const dir of [-1,1]){
      sign.tube([[-5,dir*10,0],[4,0,0]],3.35,accent,8,1)
      sign.ball(-5,dir*10,0,3.37,3.37,3.37,accent)
    }
    sign.ball(4,0,0,3.4,3.4,3.4,accent)
    const arrow=sign.build()
    return Array.from({length:5},()=>{
      const obj=group(),ring=mesh(geo,jewel,obj),mark=mesh(arrow,jewel,obj)
      return {obj,ring,mark}
    })
  })
  // The reef is recycled in independently projected chunks, with separate
  // scrolling speeds for the distant escarpment, main bed and near fronds.
  const shelves=[]
  function shelf(geo,x,y,z,rate,period,mat=reefMat){
    const o=mesh(geo,mat)
    place(o,x,y,z)
    shelves.push({o,x,y,z,rate,period})
  }
  function rock(g,x,y,z,w,h,c,steps=9){
    const phase=r(0,6.28)
    g.grid(5,steps,(u,v)=>{
      const a=v*TAU, b=(u-.5)*PI
      const radius=w*cos(b)*(.95+.13*sin(4*a+phase)+.11*cos(3*a+phase+u*3))
      const col=tint(rgb(0x061640),rgb(c),u**1.2)
      g.vertex(x+radius*cos(a),y+h*sin(b)+sin(3*a+u*3)*h*.14*cos(b),z+radius*sin(a)*.64,col)
    })
  }
  function blade(g,x,y,z,h,dx,w,col,sections=6) {
    const k=r(0,TAU)
    g.grid(sections,2,(u,v)=>{
      const f=sin(u*PI)**.67
      const bend=sin(u*6.2+k)*f*h*.095
      g.vertex(x+dx*u+bend+(v-.5)*w*f,y+h*u,z+f*sin(k+u*3)*w*.46+abs(v-.5)*w*.47,
        tint(rgb(0x052749),rgb(col),(.28+.72*u)*(v===.5?1:.83)),u*u*h*.14)
    },false)
  }
  function branch(g,x,y,z,h,col,tip,buds=3){
    const c=rgb(col),d=rgb(tip)
    function split(x,y,z,len,ang,b,n){
      const X=x+len*sin(ang),Y=y+len*cos(ang),Z=z+r(-.2,.2)*len
      g.tube([[x,y,z],[x+(X-x)*.61,y+(Y-y)*.49,z],[X,Y,Z]],u=>b*(1-u*(n?.34:.59)),u=>tint(c,d,(u*.76+3-n)*.24),5,3)
      if(n){
        split(X,Y,Z,len*r(.76,.98),ang*.61+r(.22,.72),b*.69,n-1)
        split(X,Y,Z,len*r(.75,.88),ang*.57-r(.24,.73),b*.75,n-1)
      }else g.ball(X,Y,Z,b*.68,b*.85,b*.68,tip,4,3)
    }
    for(let j=0;j<buds;j++)split(x+r(-8,8),y,z+r(-5,5),h*r(.26,.39),j*.81-(buds-1)*.405,h*.068,3)
  }
  function tubes(g,x,y,z,h,color){
    for(let j=0;j<6;j++){
      const center=x+(j-2.5)*10,z0=z+r(-9,11),a=r(-.36,.36)
      const H=h*r(.38,1),w=H*r(.17,.24)+2.1
      const rings=[[0,.8,0],[.52,.74,.34],[.88,1,.72],[1,1,1],[1,.68,1],[.87,.63,-.46],[.58,.52,-.88],[.52,0,-.98]]
      g.grid(7,9,(u,v,k)=>{
        const [e,b,l]=rings[k],q=v*TAU
        let c=l>=0?tint(rgb(color),rgb(0xffdd96),l**3):tint(rgb(color),rgb(0x190836),-l)
        g.vertex(center+w*b*cos(q)+a*e*H,y+H*e-w*b*cos(q)*a+.95*cos(3*q),z0+w*b*sin(q),c,e*1.1)
      })
    }
  }
  function fans(g,x,y,z,col){
    for(let k=0;k<6;k++){
      const R=r(15,31),phase=r(0,6),X=x+sin(k*2.5)*14
      g.grid(4,12,(u,v)=>{
        const a=v*TAU,rr=R*sin(u*PI*.67)*(1+.11*sin(5*a+phase))
        const c=tint(rgb(col),rgb(0xffeda0),u===.75?.82:.11)
        g.vertex(X+rr*cos(a),y+k*6+6*u+sin(4*a+phase)*u*2.2,z+rr*sin(a),c)
      })
    }
  }
  const hazeMat=surface(`
    float h=smoothstep(328.,725.,screen.y);
    vec3 water=mix(vec3(.018,.59,.76),vec3(.022,.113,.337),h);
    c=c*(.52+sun*.66);
    c=mix(c,water,.59+rim*.18);
    c+=vec3(.034,.13,.13)*caustic(vLocal.xy*.018,t*.41);
  `,`p.x+=sway*sin(t*1.64+p.x*.02);`)
  for(let n=0;n<6;n++){
    const g=new Sculpt()
    const x=n*375-160
    for(let k=-2;k<=2;k++){
      const dx=k*93, h=r(81,179)+72*cos(1.8*n+.9*k)
      rock(g,dx,4,-53,137,h,0x116191,10)
      rock(g,dx+52,1,31,127,h*.68,0x125287,8)
      for(let j=-3;j<4;j++)blade(g,dx+j*6,h-20,0,r(19,61),j*7,r(7,16),0x22a8ab,4)
    }
    if(n%2===0){
      const offset=n===0?-12:20
      g.grid(19,9,(u,v)=>{
        const a=u*PI,b=v*TAU
        const rr=37+11*cos(5*a)+7*sin(13*a+3*b)
        const R=166+rr*cos(b)
        g.vertex(offset+cos(a)*R,43+sin(a)*R+32*sin(2*a),rr*sin(b)+12,0x126490)
      })
      for(let j=0;j<26;j++){
        const a=r(.5,2.6)
        blade(g,offset+190*cos(a),43+182*sin(a)+32*sin(2*a),45,r(18,64),r(-24,25),12,0x1aa29d)
      }
    }
    shelf(g.build(),x,693,-1290,.2,2250,hazeMat)
  }
  for(let n=0;n<6;n++){
    const g=new Sculpt(),x=n*322-153
    const stone=[0x337e9a,0x126580,0x157c83,0x5187a2]
    for(let j=-2;j<=2;j++){
      const dx=j*74,h=44+19*sin((n*4+j)*1.11)+r(-6,10)
      rock(g,dx,-14,-16,87,h+35,stone[(j+n+4)%4],10)
      rock(g,dx+29,-3,39,54,h*.9,stone[(j+n+5)%4],8)
      for(let m=-3;m<4;m++){
        const H=r(17,74)
        blade(g,dx+m*4,h-2,-5,H,m*12,r(9,24),m%2?0x31dda0:0x1caeb8)
      }
      for(let k=0;k<3;k++)g.ball(dx+r(-24,35),8+r(0,24),60,r(9,19),r(7,12),8,stone[(n+k)%4],6,4)
    }
    branch(g,-104+16*cos(n*2.6),26,28,83+23*sin(n*7),n%2?0xc51a70:0xe73543,n%2?0xff9799:0xffc07b)
    tubes(g,1+15*sin(n*1.12),21,43,67+13*cos(n*3.3),n%2?0x8432bf:0xd16136)
    fans(g,106+16*sin(n*3.74),24+12*sin(n*6.51),32,n%2?0xff7925:0xbd42cd)
    const stalk=sin(n*3.73)*40+69
    if(n%3!==2)branch(g,stalk,25,67,40+13*sin(n*3.1),0x7b1f8d,0xff96ed,2)
    for(let k=0;k<12;k++){
      const a=k*2.39,X=stalk+cos(a)*34
      g.ball(X,9+9*sin(a),71,4+rnd()*5,5+rnd()*6,7,k%3?0xd85068:0xff9d48,6,4)
    }
    for(let k=0;k<28;k++){
      const x0=r(-164,164)
      blade(g,x0,-14,74,r(23,69),r(-43,43),r(11,23),k%2?0x19537c:0x106971)
    }
    shelf(g.build(),x,723,-211,.69,1932)
  }
  const shoals=[]
  for(let n=0;n<3;n++){
    const g=new Sculpt()
    for(let i=0;i<11;i++){
      const x=i*23+r(-18,18),y=r(-37,37),z=r(-40,40),l=r(5.2,12.3)
      const col=n%2?0x68dae1:0x147295
      g.ball(x,y,z,l,l*.43,l*.26,col,6,4)
      g.grid(2,4,(u,v)=>{
        g.vertex(x+l*(.65+.95*u),y+u*cos(v*TAU)*l*.58,z+sin(v*TAU)*l*.12,col,u*4)
      })
    }
    const o=mesh(g.build(),hazeMat)
    shoals.push(o)
  }
  // One instanced quad stream for suspended plankton, bubble lenses, glitter,
  // foam, wakes and light halos. Depth is still tested against the 3D scene.
  const particleGeo=new T.InstancedBufferGeometry()
  const square=new T.PlaneGeometry(2,2)
  particleGeo.setIndex(square.index)
  particleGeo.setAttribute('position',square.attributes.position)
  const floatStream=(name,n)=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(1600*n),n)
    a.setUsage(T.DynamicDrawUsage)
    particleGeo.setAttribute(name,a)
    return a
  }
  const centers=floatStream('centerSize',4),pigments=floatStream('pigment',4),types=floatStream('kind',3)
  const particles=mesh(particleGeo,program(`
    attribute vec4 centerSize,pigment;
    attribute vec3 kind;
    varying vec2 uvp;
    varying vec4 tone;
    varying float type;
    void main(){
      float a=kind.y;
      vec2 xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*centerSize.zw);
      vec2 p=centerSize.xy+xy;
      vec4 clip=projectionMatrix*vec4(0.,0.,kind.z-1420.,1.);
      gl_Position=vec4((p/vec2(640.,-360.)+vec2(-1.,1.))*clip.w,clip.z,clip.w);
      type=kind.x;uvp=position.xy;tone=pigment;
    }`,`
    varying vec2 uvp;
    varying vec4 tone;
    varying float type;
    void main(){
      vec2 u=uvp;
      float l=length(u);
      if(l>1.)discard;
      float a=1.;
      vec3 c=tone.rgb;
      if(type<.5){
        a=pow(1.-l,2.2);
      }else if(type<1.5){
        a=.1+.86*smoothstep(.51,.89,l);
        float spark=1.-smoothstep(.10,.29,length(u+vec2(.36,.44)));
        c=mix(vec3(.15,.73,.89),c,clamp(l-u.y*.53,0.,1.));
        c+=vec3(.7)*spark;
        a=max(spark,a)*(1.-smoothstep(.82,1.,l));
      }else if(type<2.5){
        vec2 w=sqrt(abs(u));
        a=1.-smoothstep(.79,1.12,w.x+w.y);
        a+=.47*pow(1.-l,3.);
      }else if(type<3.5){
        a=1.-smoothstep(.73,1.,l);
        c=mix(c,vec3(1.),.31+.52*max(-u.y,0.)+.37*pow(l,4.));
      }else if(type<4.5){
        a=(1.-smoothstep(.22,1.,abs(u.y)))*(1.-l*l);
      }else{
        a=pow(l,3.)*.44+smoothstep(.90,.98,l)*.53;
        a*=1.-smoothstep(.981,1.,l);
        a+=.88*(1.-smoothstep(.016,.06,length((u+vec2(.48,.64))*vec2(.53,1.))));
      }
      gl_FragColor=vec4(c,a*tone.a);
    }`,{},{transparent:true,depthWrite:false}))
  particles.frustumCulled=false;particles.renderOrder=6
  let count=0
  function dot(type,x,y,w,h,col,alpha=1,angle=0,z=90){
    if(count>=1600||alpha<.008||w<=0||h<=0||x< -w-h||x>1280+w+h||y>720+w+h||y< -w-h)return
    centers.setXYZW(count,x,y,w,h)
    pigments.setXYZW(count,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,alpha)
    types.setXYZ(count++,type,angle,z)
  }
  const accents=[0x58ffff,0xff7cae]
  function glitter(x,y,t,color,radius,n,fade=1){
    for(let k=0;k<n;k++){
      const a=t*2.1+k*TAU/n
      const w=(6.1+4*sin(t*6.2+k*4.7))*fade
      dot(2,x+cos(a)*radius,y+sin(a)*radius*.64,w,w*1.43,k%3?color:0xffffff,fade,.21*sin(a))
    }
  }
  const dust=Array.from({length:298},()=>[r(0,1460),r(0,423),r(.1,1),r(0,6)])
  function suspended(s,t){
    for(let i=0;i<dust.length;i++){
      const [dx,dy,f,p]=dust[i], bubble=i%6===0
      const x=(dx+1460-(s.scroll*(.19+.58*f))%1460)%1460-80+sin(p+t*1.6)*7
      const y=675-(dy+t*(bubble?24:7)*f)%420
      const size=bubble?1.2+3.8*f:.55+f*1.76
      dot(bubble?1:3,x,y,size,size,0xc8ffff,(bubble?.23:.08)+f*.28,0,-120)
    }
    for(let i=0;i<26;i++){
      const x=(i*293+1330-s.scroll*.47%1330)%1330-25,y=195+sin(i*7.6)*17
      const size=4.4+4.35*sin(t*5+i*2.74)
      dot(2,x,y,size*.94,size*1.45,0xffffd4,.94)
    }
  }
  function wake(s,p,i,t){
    const n=p.trail.length
    const fast=p.kick||p.phase
    for(let j=0;j<n;j++){
      const q=p.trail[j],next=p.trail[min(j+1,n-1)]
      const f=(j+1)/n,tangent=Math.atan2(next[1]-q[1],next[0]-q[0])
      const angle=j===n-1?p.angle:tangent
      const x=q[0]-s.scroll-cos(angle)*70,y=q[1]-sin(angle)*70
      if(y<SEA+3)continue
      const w=fast?24:13,amp=(fast?33:17)*(1.35-.67*f)
      for(const dir of [-1,1]){
        const h=amp*sin(j*7.63+t*4.6+dir)
        const size=(1.4+2*abs(cos(j*2.64+dir)))*(fast?1.44:1)
        dot(1,x+dir*j*.41,y+h,size,size,0xcfffff,.32+.6*f,0,-45)
        dot(4,x,y+dir*amp*.47,w,fast?5.5:2.4,accents[i],f*(fast?.64:.35),angle,-54)
      }
      dot(0,x,y,w*1.9,w*1.6,accents[i],f*.31,0,-51)
    }
  }
  const fountains=[0,1].map(()=>{
    const mat=program(`
      uniform float age;
      varying vec2 q;
      void main(){
        float a=uv.x*6.283185, u=uv.y;
        float finger=.39+.28*pow(.5+.5*sin(a*9.+age*2.),1.7)+.17*sin(a*5.+.7)+.069*cos(17.*a);
        float height=sin(3.14159*pow(age,.65))*98.;
        float radius=13.+age*61.+u*u*60.*finger;
        vec3 p=vec3(radius*cos(a),u*height*finger-8.,radius*sin(a)*.39);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        q=uv;
      }`,`
      uniform float age;
      varying vec2 q;
      void main(){
        float crest=smoothstep(.47,.94,q.y);
        vec3 c=mix(vec3(.15,.84,.93),vec3(.97,1.,1.),crest);
        c+=vec3(.23,.11,.1)*sin(q.x*115.+q.y);
        gl_FragColor=vec4(c,(.56+.43*crest)*(1.-age*age));
      }`,{age:{value:0}},{transparent:true,depthWrite:false,forceSinglePass:true})
    const obj=mesh(new T.PlaneGeometry(1,1,82,6),mat)
    obj.frustumCulled=false;obj.renderOrder=4
    return obj
  })
  function splash(s,p,i,t){
    const o=fountains[i]
    o.visible=p.splash>0
    if(!o.visible)return
    const x=p.sx-s.scroll,f=1-p.splash/.74
    place(o,x,SEA,-37)
    o.material.uniforms.age.value=f
    for(let j=0;j<94;j++){
      const V=.5+.49*sin(411.9*j+i),dir=j%2?1:-1
      const vx=(.22+.76*abs(cos(2.72*j)))*dir*177
      const vy=245+V*272
      const xx=x+vx*f,yy=SEA-f*vy+f*f*570+4
      const w=(1.4+3.67*abs(sin(j*3.8)))*(1-.67*f)
      if(yy<SEA+6)dot(3,xx,yy,w*.73,w*1.58,j%3?0x90f5ff:0xffffff,1-f*.63,Math.atan2(vx,vy-f*1140),j%4?-42:97)
      else dot(1,xx,SEA+5+sin(j*12)*14+w*6,w,w,0xeaffff,(1-f)*.82)
    }
    for(let j=0;j<38;j++){
      const a=j*3.51,R=(31+110*f)*cos(a)
      dot(3,x+R,SEA+sin(a)*6+sin(t*14+j)*4,8+7*cos(j),2+2*sin(j*8),0xeaffff,1-f*f)
    }
  }

  // Stinging violet moon jellies with a scalloped mantle and swaying tendrils.
  const medusa=new Sculpt()
  medusa.grid(13,32,(u,v)=>{
    const a=v*TAU, R=sin(u*PI*.546)*(29+1.85*cos(a*8)*u)
    const y=29*cos(u*PI*.546)+3*cos(a*8)*u**3
    const col=tint(rgb(0xff92d3),rgb(0xa519ac),u)
    medusa.vertex(R*cos(a),y,R*sin(a),u>.91?0xff9bbf:col)
  })
  for(let k=0;k<9;k++){
    const a=TAU*k/9,x=cos(a)*21,z=sin(a)*20
    medusa.tube([[x,0,z],[x+4,-11,z],[x-3,-24,z],[x+2,-32-sin(k)*6,z]],u=>3.4-2.4*u,u=>tint(rgb(0xce30bd),rgb(0xffc094),u),6,10,6)
    medusa.ball(x*.79,18,z*.79,3.7,3.25,3.7,0xffd3e4,6,4)
  }
  for(const d of [-1,1]){
    medusa.ball(d*9,5,27,3.2,4.5,2.1,0x2a103b)
    medusa.tube([[5*d,8,27],[10*d,11,25],[15*d,15,20]],1.9,0x30183e,6,4)
  }
  medusa.tube([[-4,-2,29],[0,1.1,30],[4,-2,29]],1.35,0x310542,6,4)
  const jellyGeo=medusa.build()
  const jellyMat=surface(gloss,`p.x+=sway*sin(t*5.+p.y*.22+p.z*.13);p.z+=sway*cos(t*4.+p.y*.2+p.x*.3);`)
  const jellies=Array.from({length:5},()=>mesh(jellyGeo,jellyMat))

  // The calf waits inside a pearlescent bubble held by a brass clasp.
  const rescue=new Sculpt()
  torus(rescue,69,4.2,gold)
  for(let k=0;k<12;k++){
    rescue.ball(cos(k*TAU/12)*69,sin(k*TAU/12)*69,3,5,5,5,k%2?0xff9266:0xfffbd0)
  }
  for(const d of [-1,1])for(let k=-3;k<=3;k++){
    const rr=k*17,b=sqrt(65*65-rr*rr)
    rescue.tube([[(rr-b)*.707,(rr+b)*d*.707,-16],[rr*.707,rr*d*.707,-42],[(rr+b)*.707,(rr-b)*d*.707,-16]],1.13,0xf3d597,5,3)
  }
  rescue.tube([[-9,-59,18],[-8,-47,18],[0,-42,18],[8,-47,18],[9,-59,18]],3.3,0xffedb3,8,18)
  rescue.ball(0,-65,19,18,15,7,0xffb538,15,9)
  rescue.ball(0,-62,26,4.1,4.1,2,0x663c46)
  rescue.tube([[0,-62,27],[0,-70,27]],2,0x663c46,6,2)
  const cage=mesh(rescue.build(),jewel)
  function rescueCalf(s,t){
    pod[2].obj.visible=cage.visible=false
    if(!s.arrivals&&!s.release)return
    const f=s.release?1-s.release/1.74:0
    const x=1016+400*(1-s.arrivals)**3+f*f*452,y=411+sin(t*3)*9-sin(f*PI)*98
    swim(2,x,y,f===0?-.11:-.49*cos(f*PI),t,.654,f===0?-1:1,true,false)
    if(f===0){
      cage.visible=true
      place(cage,x,y,-102);cage.lookAt(camera.position)
      dot(5,x,y,69,69,0xfff3c7,.81,0,61)
      dot(0,x,y,135,135,0xffde64,.74,0,-165)
      glitter(x,y,t,0xffefa3,84,7)
    }else{
      for(let k=0;k<34;k++){
        const a=k*2.4+t*.13,rad=65+(150+sin(k*14.2)*58)*f
        dot(2,1016+cos(a)*rad,411+sin(a)*rad,11*(1-f),15*(1-f),k%2?0xffe497:0xffffff,1-f,a*.4)
      }
      dot(0,x,y,118,118,0xffefb5,.47,0,-168)
    }
  }

  function draw(s,view,c){
    const t=clock.value=view.time??s.t
    travel.value=s.scroll
    for(const {o,x,y,z,speed,scale} of drifting)place(o,x-s.scroll*speed,y,z,scale)
    for(const {o,x,y,z,rate,period} of shelves){
      const xx=(x+335-s.scroll*rate%period+period)%period-335
      place(o,xx,y,z)
    }
    for(let i=0;i<shoals.length;i++){
      const x=((i*681+956-s.scroll*.26-t*42)%1990+1990)%1990-302
      place(shoals[i],x,364+81*i+sin(t*1.15+i)*21,-840)
    }
    count=0
    suspended(s,t)
    rescueCalf(s,t)
    for(let k=0;k<jellies.length;k++){
      const j=s.jellies[k],o=jellies[k]
      o.visible=!!j
      if(!j)continue
      const y=j.y+sin(j.phase+s.t*2.7)*41,f=sin(t*5+j.phase)*.073
      place(o,j.x,y,-23);o.lookAt(camera.position)
      o.scale.x*=1+f;o.scale.y*=1-f
      dot(0,j.x,y,83,84,0xff4dfa,.61,0,-65)
    }
    for(let i=0;i<2;i++){
      const p=s.p[i],full=p.rings>=quotas[s.saved]
      swim(i,p.x,p.y,p.angle,t,1.06,1,p.kick||p.phase,p.lit>.2)
      wake(s,p,i,t)
      splash(s,p,i,t)
      const lit=p.lit>0||full
      dot(0,p.x,p.y,111,70,full?0xffda62:accents[i],lit||p.kick?.86:.23,p.angle,-94)
      if(lit)glitter(p.x,p.y,t,0xffed9f,81,8)
      if(p.sting)dot(0,p.x,p.y,133,105,0xff3974,.44+.42*sin(s.t*33),0,84)
      for(let j=0;j<hoops[i].length;j++){
        const g=s.gates[j],{obj,ring,mark}=hoops[i][j]
        obj.visible=!!g&&!g.got[i]&&!full&&!s.release
        if(!g)continue
        const x=g.x,y=g.y[i]
        if(g.pulse[i]){
          const f=1-g.pulse[i]/.48,rad=47+64*f
          dot(5,x,y,rad*(.65+.35*f),rad,accents[i],.85*(1-f))
          for(let k=0;k<18;k++){
            const a=k*2.4,rr=(39+f*(67+21*sin(k*8.6)))
            dot(2,x+cos(a)*rr,y+sin(a)*rr,8*(1-f),12*(1-f),k%3?0xfff8be:accents[i],1-f,a+.41*t)
          }
        }
        if(!obj.visible)continue
        place(obj,x,y,-68)
        obj.lookAt(camera.position)
        const angle=.935+.08*cos(t*2+j*3.1)
        ring.rotation.set(.03,angle,.085)
        mark.position.x=2.1*sin(t*4.2)
        dot(0,x,y,76,90,accents[i],i?.67:.55,0,-131)
        for(let k=0;k<3;k++){
          const a=t*1.8+k*TAU/3+i,sz=8+3*sin(a*3)
          dot(2,x+cos(angle)*45*cos(a),y+45*sin(a),sz,sz*1.39,0xfffee2,.97,.14)
        }
      }
    }
    particleGeo.instanceCount=count
    centers.needsUpdate=pigments.needsUpdate=types.needsUpdate=true
    renderer.render(scene,camera)
    shield(c,s)
    if(!view.cover)hud(c,s,view)
  }
  return {scene,draw}
}

function hud(c,s,view){
  c.save()
  shieldStatus(c,s)
  c.lineCap='round';c.lineJoin='round'
  const panel='#042946ed',gold='#ffe58b'
  const quota=quotas[clamp(s.saved-(s.release?1:0),0,4)]
  for(let i=0;i<2;i++){
    const p=s.p[i],y=p.y+(p.y<303?58:-61),x=p.x,col=colors[i]
    if(p.phase)continue
    const w=s.solo&&i?48:39
    rect(c,x-w*.5,y-12,w,24,panel,10)
    label(c,s.solo&&i?'CPU':'P'+(i+1),x,y,14,col)
    if(p.cool)rect(c,x-15,y+9,30*(1-p.cool/.87),2.5,col,1)
  }
  rect(c,22,16,436,54,panel,17)
  label(c,'CALVES',69,43,15,'#abe9ed')
  label(c,s.saved+' / 5',144,43,22,'#fff9d1')
  line(c,185,28,185,58,'#4792ac',1.4)
  for(let i=0;i<2;i++){
    const p=s.p[i],x=218+129*i
    label(c,s.solo&&i?'CPU':'P'+(i+1),x,43,16,colors[i])
    for(let k=0;k<quota;k++){
      circle(c,x+29+k*15,43,5.8,k<p.rings?colors[i]:'#12345a',k<p.rings?'#fff9de':colors[i],1.5)
    }
  }
  rect(c,900,16,192,54,panel,17)
  label(c,'TIDE',948,43,16,'#abe9ed')
  label(c,Math.ceil(s.life)+'s',1028,43,26,s.life<=15||s.penalty?'#ff8c91':'#fff9d1')
  if(s.penalty)label(c,'−1.25s',1028,91-17*(1-s.penalty),21,'#9a1d4f')
  let msg='',color='#fff9d1'
  if(s.release){
    msg=s.perfect?'Perfect leap!  +345':'Calf freed!  +245'
    color=gold
  }else if(s.p.every(p=>p.rings>=quota)){
    const airborne=s.p.findIndex(p=>p.phase===2||p.phase===1)
    msg=airborne!==-1&&!s.solo
      ? 'P'+(2-airborne)+'  •  Leap now!'
      : view.local?'Leap together!    Shift  +  /':s.solo?'Leap with your partner!    Shift':'Leap together!    Shift'
    color=airborne!==-1&&!s.solo?colors[1-airborne]:gold
  }else if(s.t<5)msg='Swim through your color'
  else if(s.jellies.length&&s.saved===1&&s.t<21)msg='Dodge the jellies!'
  if(msg){
    c.font='800 23px Outfit, sans-serif'
    const w=c.measureText(msg).width+55
    rect(c,640-w/2,647,w,51,panel,19)
    label(c,msg,640,673,23,color)
  }
  c.restore()
}
