import {clamp, mix, TAU, rng, circle, rect, line, label} from '../lib/kit.js'

const {sin,cos,abs,max,min,sqrt,PI}=Math
const col=['#5ff5ff','#ff819b'], ink='#100f2d', gold='#ffdb67', white='#d9fff9'
const accent=[0x65f9ff,0xff7eac]
// Keep the warning arm in front of the kraken at the top steering limit.
const reachY=(s,d)=>clamp(s.y+d*92,268,634)

export function createScene(T,renderer,initialState){
  const scene=new T.Scene()
  const D=1520,horizon=165,H=295
  const camera=new T.PerspectiveCamera(360/PI*Math.atan(360/D),16/9,10,42000)
  camera.setViewOffset(1280,720,0,360-horizon,1280,720)
  camera.position.set(640,H,D)
  const clock={value:0},flash={value:0}
  const rnd=rng(22871), r=(a,b)=>a+(b-a)*rnd()
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  const tint=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]
  const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
  function group(parent=scene) { const obj=new T.Group();parent.add(obj);return obj }
  function place(obj,x,y,z=0,scale=1) {
    const k=(D-z)/D
    obj.position.set(640+(x-640)*k,H+(horizon-y)*k,z)
    obj.scale.setScalar(k*scale)
    return obj
  }
  function mesh(geo,mat,parent=scene) {
    const m=new T.Mesh(geo,mat)
    parent.add(m);return m
  }
  function program(vertexShader,fragmentShader,uniforms={},opts={}) {
    return new T.ShaderMaterial({uniforms:{t:clock,flash,...uniforms},vertexShader,fragmentShader,side:T.DoubleSide,...opts})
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
  `

  function sailAt(o,x,y,size=1){
    const k=H/(y-horizon)
    o.position.set(640+(x-640)*k,0,D*(1-k))
    o.scale.setScalar(k*size)
    o.rotation.y=Math.atan((640-x)/D)
    return o
  }
  const commonVert=`
    uniform float t;
    attribute vec3 paint;
    attribute float sway;
    varying vec3 vN,vCol,vPos,vLocal;
    varying float w;
    void main(){
      vec3 p=position;
      vec3 n=normal;
      w=sway;
      DEFORM
      vec4 vp=modelViewMatrix*vec4(p,1.);
      vPos=vp.xyz;vLocal=position;vN=normalMatrix*n;vCol=paint;
      gl_Position=projectionMatrix*vp;
    }`
  const commonFrag=`
    varying vec3 vN,vCol,vPos,vLocal;
    varying float w;
    uniform float t,flash;
    ${noise}
    void main(){
      vec3 V=normalize(-vPos);
      vec3 N=normalize(vN);
      if(dot(N,V)<0.)N=-N;
      vec3 L=normalize(vec3(-.61,.77,.37));
      vec3 B=normalize(vec3(.67,.31,-.76));
      float sun=max(0.,dot(N,L));
      float rim=pow(1.-max(dot(N,V),0.),2.1);
      float gloss=max(dot(normalize(L+V),N),0.);
      float edge=max(dot(B,N),0.);
      vec3 c=vCol;
      SHADE
      c+=flash*vec3(.36,.46,.63)*(.11+sun*.62+edge);
      gl_FragColor=vec4(c,1.);
    }`
  const shade=(code,warp='',uniforms={})=>program(commonVert.replace('DEFORM',warp),commonFrag.replace('SHADE',code),uniforms)
  const glowMat=shade('c*=1.11;')
  const lacquer=shade(`
    c*=vec3(.54,.45,.59)+vec3(.5,.60,.58)*sun;
    c+=vec3(.28,.66,.97)*rim*.48+vec3(.31,.47,.86)*edge*.55;
    c+=vec3(.99,.89,.59)*(.67*pow(gloss,19.)+.42*pow(gloss,59.));
  `)
  const basalt=shade(`
    float f=billow(vLocal.xy*.094+vLocal.zz*.056);
    c*=vec3(.51,.42,.53)+vec3(.43,.75,1.)*sun;
    c*=.72+.64*f;
    c+=vec3(.19,.31,.56)*edge+vec3(.21,.43,.75)*rim*.76;
    c+=vec3(.62,.69,.88)*pow(gloss,34.)*.32;
    c=mix(c,vec3(.11,.13,.29),smoothstep(3900.,11200.,-vPos.z)*.58);
  `)
  const cloth=shade(`
    float wool=noise2(vLocal.xy*1.2);
    c*=vec3(.69,.58,.54)+vec3(.43,.52,.53)*sun;
    c*=.92+wool*.11+.042*cos(vLocal.x*.42+vLocal.y*.08);
    c+=vec3(.37,.3,.24)*pow(gloss,8.)*.34;
    c+=vec3(.22,.36,.86)*rim*.42;
  `,`
    float a=t*4.2+p.x*.054+p.y*.065;
    p.x+=w*(sin(a)*1.2+.66*cos(a*.78));
    p.z+=w*sin(a)*3.3;
    p.y+=sin(a*1.21)*w*1.72;
    n.x+=w*.17*cos(a);
  `)
  const wood=shade(`
    float grain=noise2(vec2(vLocal.x*.057,vLocal.y*1.27+vLocal.z*.047));
    c*=.82+.31*grain;
    c*=vec3(.51,.38,.56)+vec3(.59,.67,.57)*sun;
    c+=vec3(.31,.57,.77)*rim*.49+vec3(.39,.51,.81)*edge*.45;
    c+=vec3(1.,.4,.07)*.53*exp(-.033*length(vLocal-vec3(-80.,47.,31.)));
    c+=vec3(1.,.5,.11)*.39*exp(-.038*length(vLocal-vec3(78.,43.,20.)));
  `)

  // Moon and drifting shelf clouds. A single draw shades even the farthest
  // strip of mist. The near wave mesh gradually disappears into the same hue.
  const sky=mesh(new T.PlaneGeometry(2,2),program(`
    varying vec2 px;
    void main(){px=vec2(uv.x*1280.,(1.-uv.y)*720.);gl_Position=vec4(uv*2.-1.,.99999,1.);}
  `,`
    uniform float t,flash;
    varying vec2 px;
    ${noise}
    void main(){
      vec2 p=px;
      vec2 moon=(p-vec2(356.,127.))/65.;
      float R=length(moon);
      float h=clamp(p.y/209.,0.,1.);
      vec3 c=mix(vec3(.047,.058,.184),vec3(.492,.306,.636),h);
      c+=vec3(.45,.26,.24)*pow(h,4.);
      c+=vec3(.35,.47,.64)*exp(-.63*R);
      c+=vec3(.19,.36,.61)*exp(-3.*abs(R-1.));
      c+=vec3(.21,.47,.88)*exp(-abs(p.x-651.)*.009)*h;
      float crater=billow(moon*3.1)+.14*noise2(moon*27.);
      vec3 lunar=vec3(1.05,1.01,.842)-smoothstep(.34,.83,crater)*vec3(.12,.072,.031);
      c=mix(c,lunar,1.-smoothstep(.981,1.,R));
      vec2 uv=vec2(p.x*.0053+t*.053,p.y*.016);
      float f=billow(uv+vec2(0.,billow(uv*.75)*1.8));
      float mist=billow(uv*vec2(1.38,3.64)+t*.07);
      float a=1.-smoothstep(.21,.73,h+(f-.51)*1.52);
      vec3 dark=mix(vec3(.033,.034,.14),vec3(.23,.198,.429),f);
      dark+=vec3(.41,.38,.56)*pow(1.-a,4.)*(.37+exp(-R*.49));
      c=mix(c,dark,a*.98);
      c=mix(c,vec3(.146,.147,.339)+.13*f,smoothstep(.56,.71,mist)*(.68-.43*exp(-R)));
      float sweep=.09+.18*sin(t*.64);
      float beam=1.-smoothstep(.15,1.3+.027*abs(p.x-106.),abs((p.y-110.)-(p.x-106.)*sweep));
      c+=vec3(.65,.49,.19)*beam*.59*step(106.,p.x)*exp(-abs(p.x-106.)*.008);
      float veils=pow(mist,2.)*smoothstep(75.,176.,p.y);
      c=mix(c,vec3(.41,.43,.69),veils*.78);
      c+=vec3(.47,.59,.93)*flash*(.31+.72*exp(-abs(p.x-651.)*.006)+f*.43);
      gl_FragColor=vec4(c,1.);
    }
  `,{},{depthWrite:false,depthTest:false}))
  sky.frustumCulled=false;sky.renderOrder=-10

  // Real displaced water. Projection-aware tessellation keeps wave density
  // close to constant from the foreground to the horizon.
  const boatPos={value:new T.Vector2()}, beastPos={value:new T.Vector2()}
  const ocean=mesh(new T.PlaneGeometry(2,2,196,109),program(`
    varying vec3 world,normalSea;
    varying float crest;
    uniform float t;
    void main(){
      float sy=mix(810.,180.,uv.y),k=295./(sy-165.);
      vec3 p=vec3(640.+(uv.x-.5)*1510.*k,0.,1520.*(1.-k));
      float a=p.x*.020+p.z*.016+t*2.61;
      float b=p.x*.047-p.z*.022+t*3.57;
      float d=p.x*.0088-p.z*.013+t*2.12;
      float e=p.x*.071+p.z*.037+t*4.11;
      float h=8.1*sin(a)+3.65*sin(b)+7.1*sin(d)+1.74*sin(e);
      vec2 grad=vec2(.020,.016)*8.1*cos(a)+vec2(.047,-.022)*3.65*cos(b)+vec2(.0088,-.013)*7.1*cos(d)+vec2(.071,.037)*1.74*cos(e);
      p.y=h*1.14;
      p.x+=3.4*cos(a)+2.6*cos(b);
      normalSea=normalize(vec3(-grad.x,1.,-grad.y));
      world=p;crest=h;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,`
    varying vec3 world,normalSea;
    varying float crest;
    uniform vec2 boatPos,beastPos;
    uniform float t,flash;
    ${noise}
    void main(){
      vec3 V=normalize(cameraPosition-world);
      float k=(1520.-world.z)/1520.;
      float sy=165.+295./k;
      float sx=640.+(world.x-640.)/k;
      float v=smoothstep(173.,728.,sy);
      vec2 uv=world.xz*vec2(.027,.031)+vec2(t*1.87,-t*.48);
      float f=billow(uv);
      vec2 rough=vec2(noise2(uv*1.9+t*.82),noise2(uv*1.42-9.+t*.49))-.5;
      vec3 N=normalize(normalSea+vec3(rough.x*.29,0.,rough.y*.33));
      vec3 R=reflect(-V,N);
      float fres=pow(1.-max(0.,dot(N,V)),3.);
      float slope=clamp(1.8*N.z+.51+crest*.023,0.,1.);
      vec3 c=mix(vec3(.135,.271,.514),vec3(.021,.024,.124),pow(v,.71));
      c+=mix(vec3(.016,.117,.197),vec3(.015,.347,.461),slope)*(.45+.52*f);
      c+=vec3(.041,.058,.114)*fres;
      float shine=pow(max(0.,dot(R,normalize(vec3(-.18,.21,-1.)))),49.);
      float stripe=exp(-abs(sx-356.)/(89.+v*192.));
      c+=vec3(.64,.57,.54)*stripe*(.18+1.55*shine+.31*fres)*exp(-v*1.9);
      float roll=crest*.035+.47*f+.67*N.z+.28*rough.y;
      float detail=noise2(uv*vec2(4.7,8.1)+f*2.);
      float foam=smoothstep(.73,1.24,roll+.19*(detail-.5));
      float lineFoam=smoothstep(.77,.98,roll)*smoothstep(.49,.76,detail+rough.y*.28);
      c+=vec3(.33,.59,.56)*lineFoam;
      c+=vec3(.22,.48,.49)*foam;
      c+=vec3(.38,.63,.89)*pow(max(0.,R.y),3.)*.25;
      c+=vec3(.35,.55,.83)*flash*(.19+shine*.59+.42*exp(-abs(sx-650.)*.008));
      float depth=smoothstep(184.,263.,sy);
      c=mix(vec3(.414,.448,.694)+flash*vec3(.28,.36,.57),c,.34+.66*depth);
      vec2 rel=vec2(sx,sy)-boatPos;
      float shadow=exp(-dot(rel/vec2(113.,23.),rel/vec2(113.,23.)));
      c=mix(c,vec3(.019,.022,.083),.83*shadow);
      float refl=exp(-abs(rel.x+(f-.5)*132.)*.019)*step(0.,rel.y)*exp(-rel.y*.027);
      c+=vec3(.47,.215,.085)*refl*(.19+1.4*shine);
      float trail=clamp((98.-rel.x)/349.,0.,1.);
      float width=8.+trail*44.;
      float dist=abs(abs(rel.y-6.)-width+14.*(f-.5));
      float wake=(1.-smoothstep(0.,17.,dist))*smoothstep(.0,.08,trail)*(1.-trail);
      c=mix(c,vec3(.49,.94,.99),wake*(.29+.87*f));
      vec2 kr=vec2(sx,sy)-beastPos;
      c=mix(c,vec3(.18,.046,.26),.77*exp(-dot(kr/vec2(195.,27.),kr/vec2(195.,27.))));
      c+=vec3(.45,.098,.18)*exp(-abs(kr.x+cos(f*9.)*32.)*.009)*exp(-abs(kr.y)*.026)*shine;
      gl_FragColor=vec4(c,1.);
    }`,{boatPos,beastPos}))
  ocean.frustumCulled=false

  // Split sea stacks, rim-lit by the moon.
  function basaltSpire(g,x,y,z,w,h,seed){
    g.grid(6,10,(u,v)=>{
      const a=v*TAU,R=(1-u**3.6)*w*(.93+.25*cos(a*4+seed)+.082*sin(9*a+u))
      g.vertex(x+cos(a)*R+.4*u*h*sin(seed),y+h*u+u*(1-u)*sin(a*4)*h*.59,z+sin(a)*R*.7,tint(rgb(0x152048),rgb(0x665d9d),u*.87))
    })
  }
  const rocks=new Sculpt()
  for(let i=0;i<30;i++){
    const x=i*48-64,h=(23+74*rnd())*(.36+.68*abs(cos(x*.006)))
    if(abs(x-333)>117)basaltSpire(rocks,x,-8,r(-18,12),r(20,77),h,i)
  }
  place(mesh(rocks.build(),basalt),0,194,-13700)
  const isle=new Sculpt()
  for(let j=-3;j<=3;j++)basaltSpire(isle,j*41,-14,r(-19,16),r(44,71),r(58,138),j)
  place(mesh(isle.build(),basalt),34,228,-5650)
  // Curled, bifurcated lightning paths, with a translucent blue corona.
  const bolt=new Sculpt()
  function fork(x,y,dx,h,b,levels){
    const points=[]
    for(let j=0;j<=15;j++){
      const u=j/15
      points.push([x+dx*u+r(-9,9)*sin(PI*u),y-u*h,0])
      if((j===5||j===10)&&levels)fork(points.at(-1)[0],y-u*h,r(-93,94),h*r(.19,.51),b*.52,levels-1)
    }
    bolt.tube(points,u=>b*(1-.81*u),0xe4fcff,5,34)
  }
  fork(0,0,-117,221,2.7,2)
  const bolts=group()
  const boltMat=program(commonVert.replace('DEFORM',''),`
    uniform float flash; void main(){gl_FragColor=vec4(.86,.965,1.,min(1.,flash*2.13));}
  `,{},{transparent:true,depthWrite:false})
  mesh(bolt.build(),boltMat,bolts)
  place(bolts,705,-15,-16700)

  // Mantle and tentacles. Each pair of suckers follows the moving Frenet
  // frame of the arm, including the inward curl at the very tip.
  const skin=shade(`
    vec2 uv=vLocal.xy*.079+vLocal.zz*vec2(.023,.061);
    float bumps=billow(uv);
    float marks=noise2(uv*1.35);
    c*=.82+.32*bumps;
    c+=vec3(.36,.14,.17)*smoothstep(.79,.86,marks)*sun;
    c*=vec3(.56,.33,.62)+vec3(.68,.69,.64)*sun;
    c+=vec3(.79,.39,.59)*pow(gloss,21.)*.61;
    c+=vec3(.93,.67,.98)*pow(gloss,75.)*.67;
    c+=vec3(.29,.73,1.)*rim*.65+vec3(.84,.17,.43)*edge*.59;
    c+=vec3(.12,.039,.098)*max(.0,-N.y);
  `,`
    p.x+=w*(5.*sin(t*2.05+position.y*.018)+3.*sin(t*3.2+position.x*.047));
    p.z+=w*5.*sin(t*3.+p.y*.023);
    p.y+=w*3.*cos(t*1.86+p.x*.059);
  `)
  function armGeo(){
    const g=new Sculpt()
    const path=new T.CatmullRomCurve3([
      V(0,-24,0),V(4,26,5),V(29,70,6),V(47,112,0),V(40,154,-1),
      V(11,175,4),V(-24,165,11),V(-36,141,17),V(-28,121,23),V(-7,120,27),V(1,134,26)
    ])
    const up=V(0,0,1)
    const basis=u=>{
      const o=path.getPointAt(u),d=path.getTangentAt(u),e=V(0,0,0).crossVectors(d,up).normalize()
      const f=V(0,0,0).crossVectors(e,d).normalize()
      const R=1.1+34*(1-u)**.82
      return {o,d,e,f,R}
    }
    let b
    g.grid(66,18,(u,v,i,j)=>{
      if(!j)b=basis(u)
      const {o,e,f,R}=b
      const a=v*TAU+.42*sin(u*6)
      const p=o.clone().addScaledVector(e,R*cos(a)).addScaledVector(f,R*sin(a))
      const skin=tint(rgb(0x542384),rgb(0xeb4ca3),u**.7)
      const inside=tint(rgb(0xc03873),rgb(0xff9e8b),u)
      const stripe=clamp((sin(a-.43)-.54)*6,0,1)
      g.vertex(p.x,p.y,p.z,tint(skin,inside,stripe),u)
    })
    for(let i=0;i<15;i++){
      const u=.083+.865*(1-(1-i/15)**1.43)
      const {o,d,e,f,R}=basis(u)
      for(const side of [-1,1]){
        const a=PI*.5+.43+side*.354
        const out=e.clone().multiplyScalar(cos(a)).addScaledVector(f,sin(a))
        const across=e.clone().multiplyScalar(-sin(a)).addScaledVector(f,cos(a))
        const root=o.clone().addScaledVector(out,R*.948)
        const profile=[[.82,0,0xa32972],[1,.39,0xff7892],[.84,.73,0xffc496],[.54,.67,0xff987f],[.48,.21,0x871656],[.001,.18,0x471242]]
        g.grid(5,8,(q,v,k)=>{
          const [size,height,color]=profile[k],w=R*.29+.44
          const p=root.clone().addScaledVector(out,height*w).addScaledVector(across,cos(v*TAU)*size*w).addScaledVector(d,sin(v*TAU)*size*w*.94)
          g.vertex(p.x,p.y,p.z,color,u)
        })
      }
    }
    return g.build()
  }
  const armShape=armGeo(),kraken=group(),body=group(kraken)
  const mantle=new Sculpt(),eyes=new Sculpt(),pupil=new Sculpt()
  mantle.grid(27,48,(u,v)=>{
    const a=v*TAU,Y=184*u-17
    const R=(85+15*cos(u*6.8)+20*sin(u*4.5))*sqrt(1-u**4.1)+1.7*sin(a*8)*sin(PI*u)
    const pigment=tint(rgb(0x39185f),rgb(0xd03fa9),u)
    mantle.vertex(cos(a)*R,Y,sin(a)*R*.85-14*u,pigment)
  })
  for(const d of [-1,1]){
    mantle.ball(56*d,38,31,49,42,38,0x782576,20,12)
    mantle.ball(79*d,74,9,26,36,28,0x9e328d,16,10,.19*d)
    mantle.tube([[d*78,74,7],[d*96,108,-4],[d*105,129,-18]],u=>17*(1-u)**.94,u=>tint(rgb(0x8d2b81),rgb(0xff89ae),u),12,11)
    for(let k=0;k<6;k++){
      const x=d*(22+k*9),y=124-k*3+9*cos(k*.6)
      const rad=2.3+1.3*cos(k*.95)
      mantle.ball(x,y,53-k*.79,rad,rad*.73,rad*.9,0xff8eae,7,5)
    }
    // Recessed orbital rims and bright slit pupils.
    mantle.ball(d*40,59,68,36,20,14,0x36103f,22,12,d*.39)
    eyes.ball(d*40,58,79,29.4,13.8,7.3,0xff8d22,20,11,d*.39,.87)
    eyes.ball(d*39,58.8,83,23,10.1,5.8,0xffde5a,19,11,d*.39,.95)
    pupil.ball(d*35,57.8,89,4.6,11.3,2.1,0x260d37,14,8,0,.92)
    eyes.ball(d*32,61,91.6,2.1,2.45,1.4,0xffffee,8,5)
    mantle.tube([[d*5,58,82],[d*27,76,79],[d*59,89,66],[d*86,92,42],[d*96,108,31]],u=>10.8*sin(PI*(.06+u*.94))**.48,u=>tint(rgb(0x631860),rgb(0xe653a2),u),12,19)
    mantle.tube([[d*10,45,77],[d*31,38,81],[d*58,46,73],[d*72,59,63]],u=>6.4*sin(PI*u)**.52,0x762367,10,12)
    for(let k=0;k<3;k++){
      const x=d*(12+k*21)
      mantle.tube([[x,36,75-k*3],[x+d*8,22,88-k*5],[x+d*24,7,91-k*6],[x+d*26,-18,94],[x+d*13,-28,91]],u=>15*(1-u*.88),u=>tint(rgb(0xb5378b),rgb(0x621952),u),10,16,.52)
    }
  }
  for(let k=-2;k<=2;k++){
    const x=k*16
    mantle.tube([[x,99,65-abs(k)*3],[x*1.24,130,54-abs(k)*4],[x*.98,155,29],[x*.51,166,-5]],u=>4.1*sin(PI*u)**.68,0xe951b4,8,10)
  }
  mesh(mantle.build(),skin,body)
  mesh(eyes.build(),glowMat,body)
  mesh(pupil.build(),wood,body)
  const limbs=[]
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const o=mesh(armShape,skin,kraken)
      const size=[.98,.86,.71][j]
      o.scale.set(d*size,size,size)
      o.position.set(d*[112,181,70][j],0,[-24,-67,84][j])
      limbs.push({o,d,j})
    }
  }
  function monster(t){
    const x=946+sin(t*.51)*35,y=254+sin(t*1.8)*4
    beastPos.value.set(x,y)
    sailAt(kraken,x,y,1.064)
    body.rotation.z=.035*cos(t*1.64)
    body.position.y=5*sin(t*1.42)
    body.rotation.y=.064*sin(t*.85)
    for(const {o,d,j} of limbs){
      o.rotation.z=d*([-.19,-.74,-1.03][j]+.1*sin(t*1.6+.9*d+2*j))
      o.rotation.y=d*(.12+.31*sin(t*1.42+j+d*.32))
      o.position.y=9*sin(t*2+d+j)
    }
  }

  // Plank-built brig with a raised quarterdeck, glowing stern gallery, two
  // working yards, stays, shrouds and a small triangular jib.
  const ship=group(), hull=new Sculpt(),trim=new Sculpt(),lit=new Sculpt(),canvas=new Sculpt()
  const brass=0xffb440,mahogany=0x843323,oak=0x9d562d,rope=0x392337
  const strand=(g,p,width,c,seg=1,sides=6)=>g.tube(p,width,c,sides,seg)
  function beam(g,a,b,rad,c){strand(g,[a,b],rad,c,1,8)}
  function block(g,x,y,z,dx,dy,dz,color){
    const X=dx*.5,Y=dy*.5,Z=dz*.5
    for(const d of [-1,1]){
      g.grid(1,1,(u,v)=>g.vertex(x+d*X,y+(u*2-1)*Y,z+(v*2-1)*Z,color),false)
      g.grid(1,1,(u,v)=>g.vertex(x+(u*2-1)*X,y+d*Y,z+(v*2-1)*Z,color),false)
      g.grid(1,1,(u,v)=>g.vertex(x+(u*2-1)*X,y+(v*2-1)*Y,z+d*Z,color),false)
    }
  }
  function keel(u,v){
    const x=mix(-102,111,u),edge=abs(u-.49)*2
    const deck=40+19*edge**3+(u<.17?10*(1-u/.17):0)
    const w=39*(.13+.87*sin(PI*u)**.59)*(1-.68*(1-v)**2)
    return [x*(.74+.26*v),mix(-19,deck,v),w]
  }
  for(const d of [-1,1]){
    for(let j=0;j<8;j++){
      const tint=[0x451735,0x5e2540,0x773431,0xa1462b,0x9a4329,0xb7522b,0x8d3a2d,0x642338][j]
      hull.grid(3,28,(s,u)=>{
        const [x,y,w]=keel(u,(j+s)/8)
        hull.vertex(x,y,d*(w+sin(PI*s)*.74),tint)
      },false)
    }
    for(const row of [.47,.86,1]){
      const pts=Array.from({length:19},(_,n)=>{
        const [x,y,w]=keel(n/18,row)
        return [x,y,d*(w+1)]
      })
      strand(trim,pts,row===1?2.8:1.42,brass,32)
    }
    for(let i=-2;i<=2;i++){
      const u=.5+i*.129,[x,y,w]=keel(u,.665)
      trim.ball(x,y,w*d,6.5,6.7,3.6,brass,12,7)
      hull.ball(x,y,(w+2.8)*d,4.3,4.55,2.5,0x190f2c,10,6)
      lit.ball(x-1,y+1,(w+4.6)*d,1.77,1.15,1.3,0xffd673,6,5)
    }
    for(let j=0;j<=16;j++){
      const [x,y,w]=keel(j/16,1)
      beam(hull,[x,y,w*d],[x,y+8,w*d],1.1,oak)
    }
    const rail=Array.from({length:17},(_,n)=>{
      const [x,y,w]=keel(n/16,1)
      return [x,y+8,d*w]
    })
    strand(trim,rail,1.4,brass,32)
  }
  for(let j=0;j<10;j++){
    hull.grid(1,24,(v,u)=>{
      const [x,y,w]=keel(u,1)
      hull.vertex(x,y-.1,w*((j+v)*.2-1),j%2?0x924126:0xc3783e)
    },false)
  }
  block(hull,-84,63,0,41,30,47,mahogany)
  block(trim,-84,77,0,45,4,50,brass)
  block(hull,-84,80,0,47,3,52,0x3c2230)
  for(let k=0;k<4;k++){
    const x=-98+9*k
    block(lit,x,65,24.6,6,11,2,0xffb549)
    block(hull,x,65,25.9,7,1.15,1.3,mahogany)
    block(hull,x,65,25.9,1.14,12,1.3,mahogany)
  }
  for(const [x,y,z] of [[-102,89,22],[82,66,16]]){
    beam(hull,[x,y-18,z],[x,y+4,z],1.47,mahogany)
    lit.ball(x,y,z+2,4.25,6.36,4.65,0xffde6b,8,5)
    trim.ball(x,y+5,z+2,6.12,2.4,5.7,brass)
    trim.ball(x,y-5,z+2,5.3,1.94,5.3,brass)
  }
  beam(hull,[-15,39,0],[-28,238,0],4.25,oak)
  beam(hull,[80,49,0],[154,94,0],3.45,oak)
  strand(trim,[[77,36,27],[102,44,15],[113,63,7],[118,77,3],[110,81,4],[107,74,6]],2.9,brass,19,8)
  for(let j=0;j<4;j++)trim.ball(50+j*10,33+j*3,30-j*4,2.1,2.1,2.1,brass)
  for(const [y,x,w] of [[173,-23,81],[216,-27,59],[76,-16,69]]){
    beam(hull,[x-w,y,-7],[x+w,y,6],2.75,mahogany)
    for(const d of [-1,1])trim.ball(x+d*w,y,d*6,3.8,3.8,3.8,brass)
  }
  hull.tube([[-24,171,0],[-25,184,0]],u=>11+4.6*u,mahogany,14,3)
  trim.tube([[-25,183,0],[-25,186,0]],15.6,brass,16,2)
  for(const pts of [
    [[-102,80,2],[-70,136,-4],[-28,222,0]],
    [[-28,221,0],[52,152,-8],[151,92,0]],
    [[-24,174,-3],[46,125,1],[136,82,2]],
    [[-103,171,-6],[-95,140,-6],[-80,81,8]],
    [[57,172,7],[76,117,6],[79,57,9]],
    [[-79,80,6],[-41,69,30],[-16,43,33]],
    [[148,90,0],[122,59,1],[90,32,4]],
    [[-87,217,-7],[-98,188,-7],[-103,173,-7]],
    [[32,218,7],[48,199,9],[57,173,7]]
  ])strand(hull,pts,1.13,rope,8,5)
  for(let k=0;k<4;k++)beam(hull,[-107+k*8,80,23],[-65+k*4,176,16],.71,rope)
  for(let k=0;k<10;k++)beam(hull,[-106+4.1*k,85+k*9,23-k*.63],[-84+3.1*k,85+k*9,23-k*.63],.65,rope)
  // The skull and compass on the mainsail are dyed into its warped cloth.
  const mainsail=new Sculpt()
  function squareSail(g,bottom,top,cx,half,zoom){
    g.grid(21,30,(u,v)=>{
      const norm=2*v-1,curve=sin(PI*u)
      const x=cx+norm*half*(1-.085*u)+curve*zoom*16-u*6
      const y=mix(bottom,top,u)-(1-u)*(1-norm*norm)*6
      const z=14+curve*zoom*(17+11*sin(PI*v))+norm*6+cos(v*TAU*7)*1.23
      const stripe=v<.095||v>.905
      const c=stripe?0xe03939:u<.06||u>.966?0xf3bd63:0xffe5aa
      g.vertex(x,y,z,c,(.12+curve)*zoom)
    },false)
  }
  squareSail(mainsail,83,170,-20,69,1)
  squareSail(canvas,184,214,-24,48,.63)
  canvas.grid(18,18,(u,v)=>{
    const shape=(1-u)**.81, width=71*shape
    const x=56+v*width+sin(PI*u)*15+u*.8
    const y=mix(68,160,u)+sin(PI*u)*3+17*v*shape
    const z=sin(v*PI)*15*shape+cos(6*v*PI)+9
    canvas.vertex(x,y,z,v>.87||u<.08?0xcf303b:0xffdf9a,sin(PI*v)*shape)
  },false)
  canvas.grid(7,19,(u,v)=>{
    const x=-28-73*v+(1-abs(2*u-1))*20*v**5
    canvas.vertex(x,216+u*24+v*5+3*sin(v*TAU),-1+sin(v*9)*4,v<.075?brass:0xf02d48,v*2.36)
  },false)
  const insignia=cloth.clone()
  insignia.uniforms=cloth.uniforms
  insignia.fragmentShader=insignia.fragmentShader.replace('float wool=',`
    vec2 p=(vLocal.xy-vec2(-7.,126.))*vec2(.91,1.);
    p.x-=.1*p.y;
    float d=length(p);
    float angle=atan(p.y,p.x);
    float star=abs(cos(angle*4.));
    vec3 dye=vec3(.133,.072,.164);
    if(d>27.&&d<29.5)c=vec3(.78,.27,.17);
    if(d<32.8*pow(star,6.)&&d>19.)c=dye;
    if(length((p-vec2(0.,3.))*vec2(1.,1.1))<16.||max(abs(p.x)*1.12,abs(p.y+9.)*1.46)<11.6)c=dye;
    if(length((abs(p-vec2(0.,5.))-vec2(6.1,0.))*vec2(.94,1.09))<4.3)c=vec3(1.,.85,.46);
    if(abs(p.x)<1.65&&p.y<1.&&p.y>-4.)c=vec3(.98,.75,.39);
    if(abs(abs(p.x)-3.6)<1.2&&p.y< -10.&&p.y> -17.)c=vec3(.97,.68,.4);
    float wool=`)
  for(let i=0;i<2;i++){
    const x=i?60:-54,y=i?51:53
    trim.ball(x,y+5,28,8.7,10,6.4,accent[i],12,7)
    hull.ball(x,y+16,28,10.3,10.45,9.7,0x241937,12,8)
    lit.ball(x,y+19,29,11,8,10,accent[i],12,6)
    hull.ball(x,y+15,34,8.4,6.86,6.5,0x251c35)
    for(const d of [-1,1])lit.ball(x+2.9+d*2.8,y+16,40,1.26,1.98,1.35,0xfff7d5,6,4)
    lit.ball(x-9,y+23,24,4,3,3,accent[i])
  }
  mesh(hull.build(),wood,ship)
  mesh(trim.build(),lacquer,ship)
  mesh(canvas.build(),cloth,ship)
  mesh(mainsail.build(),insignia,ship)
  mesh(lit.build(),glowMat,ship)

  // One instanced quad stream for rain, spray, foam, wakes, glints
  // and light halos. Depth is still tested against the 3D scene.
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
      vec4 clip=projectionMatrix*vec4(0.,0.,kind.z-1520.,1.);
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
  function dot(type,x,y,w,h,col,alpha=1,angle=0,z=1390){
    if(count>=1600||alpha<.008||w<=0||h<=0||x< -w-h||x>1280+w+h||y>720+w+h||y< -w-h)return
    centers.setXYZW(count,x,y,w,h)
    pigments.setXYZW(count,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,alpha)
    types.setXYZ(count++,type,angle,z)
  }


  // A watch light on the windward sea stack.
  const lightHouse=group(),tower=new Sculpt(),glass=new Sculpt()
  tower.tube([[0,0,0],[0,56,0]],u=>8.2-4*u,u=>u>.5?0xdcd2d1:0x8c4057,12,6)
  tower.tube([[0,54,0],[0,58,0]],8.8,0x241e3e,12,1)
  glass.tube([[0,58,0],[0,69,0]],5.8,0xffd47a,10,1)
  for(let k=0;k<6;k++){
    const x=6*cos(k*TAU/6),z=6*sin(k*TAU/6)
    beam(tower,[x,56,z],[x,71,z],.82,0x28132a)
  }
  tower.tube([[0,69,0],[0,77,0]],u=>9.2*(1-u),0x531b38,11,2)
  mesh(tower.build(),basalt,lightHouse);mesh(glass.build(),glowMat,lightHouse)
  place(lightHouse,106,173,-5740)
  const lighthouseRock=new Sculpt()
  for(let k=0;k<5;k++)basaltSpire(lighthouseRock,k*9-18,0,0,26,59-abs(k-2)*8,0)
  place(mesh(lighthouseRock.build(),basalt),106,230,-5590)

  // Drifting doubloons. A turned edge, inset field and raised compass rose.
  const coin=new Sculpt()
  const bands=[[0,4,0xffbe2b],[18,4,0xffbd24],[19,3,0xb65a10],[21,4.4,0xd66911],[22,6,0xffdf62],[25,6.4,0xfff2a2],[27,4,0xffce45],[27,-4,0xbd6716],[24,-5,0xf8af29],[0,-5,0xdb661a]]
  coin.grid(bands.length-1,36,(u,v,j,k)=>{
    const [r,z,c]=bands[j],a=v*TAU
    coin.vertex(r*cos(a),r*sin(a),z,k%2&&j===7?0xffcf4e:c)
  })
  for(let j=0;j<8;j++){
    const a=j*PI/4,an=(j+1)*PI/4
    const r=j%2?6:16.5,R=j%2?16.5:6
    coin.grid(1,1,(u,v)=>{
      coin.vertex(u*mix(r*cos(a),R*cos(an),v),u*mix(r*sin(a),R*sin(an),v),9-u*4.65,j%2?0xffe87a:0xd15a0d)
    },false)
  }
  const lootMat=shade(`
    c*=.83+.26*sun;
    float glint=1.-smoothstep(.01,.22,abs(sin(vLocal.x*.038+vLocal.y*.024+t*2.7)));
    c+=vec3(.62,.48,.22)*glint+.42*pow(gloss,17.)+rim*.28;
  `)
  const coinGeo=coin.build(),danger=new Sculpt()
  for(let k=-2;k<=2;k++){
    basaltSpire(danger,k*16,-13,8*sin(k),21+6*cos(k),k===0?76:r(32,59),k*.61)
  }
  for(let n=0;n<9;n++){
    const a=n*2.4
    danger.ball(40*cos(a),0,28*sin(a),r(8,12),r(6,15),r(9,15),0x392659,6,4)
  }
  const dangerGeo=danger.build()
  const items=Array.from({length:12},()=>({medal:mesh(coinGeo,lootMat),stone:mesh(dangerGeo,basalt)}))
  function foam(x,y,t,w,h,n,dark=false){
    const depth=D-(D-53)*H/(y-horizon)
    dot(0,x,y,w*1.7,h*2.7,0x080e32,.81,0,depth)
    for(let i=0;i<n;i++){
      const f=(i*.319+t*1.05)%1
      const a=i*7.29+t*.15
      const vx=x+cos(a)*w*(.72+.44*f)
      const vy=y+sin(a)*h*(.65+.6*f)
      dot(4,vx,vy,5+13*f,1.7+sin(PI*f),dark?0x95caff:0xb6fcff,sin(PI*f)*.85,.11*sin(a),depth)
    }
  }
  function debris(s,t){
    for(let j=0;j<items.length;j++){
      const item=s.flotsam[j],{medal,stone}=items[j]
      medal.visible=!!item?.coin;stone.visible=!!item&&!item.coin
      if(!item)continue
      const {x,y,coin}=item,bob=4.7*sin(t*3.62+x*.019)
      const o=coin?medal:stone
      if(coin){
        place(o,x,y-18+bob,D*(1-H/(y-horizon)))
        o.lookAt(camera.position)
        o.rotateY(.79*sin(t*4.3+x*.004))
        o.rotateZ(.094*sin(t*1.8))
        dot(0,x,y-19+bob,69,69,0xffad19,.63,0,o.position.z-71*o.scale.x)
        const glint=10+3*sin(t*7)
        dot(2,x+15,y-39+bob,glint,glint*1.42,0xfffee5,.99,.16)
        dot(2,x-17,y-9+bob,6,8,0xffeda1,.83,-.08)
        foam(x,y+8,t+x*.03,37,7,13)
      }else{
        sailAt(o,x,y)
        o.position.y=abs(bob)*o.scale.x
        foam(x,y+4,t+x*.035,54,9,21)
      }
    }
  }
  const attacks=[0,1].map(i=>{
    const mat=skin.clone()
    mat.uniforms=skin.uniforms
    mat.fragmentShader=mat.fragmentShader.replace('c+=flash*',`
      float lit=.47+.19*sin(t*8.+vLocal.y*.04);
      vec3 beacon=${i?'vec3(1.,.23,.39)':'vec3(.03,.89,1.)'};
      c=mix(c,beacon*(.61+.45*sun),lit*(.64+rim*.3));
      c+=beacon*(.46*rim+.27*pow(max(0.,sin(t*5.8-vLocal.y*.074)),8.));
      c+=flash*`)
    return mesh(armShape,mat)
  })
  function attacking(s,t){
    for(let i=0;i<2;i++){
      const p=s.guard[i],d=i?1:-1,o=attacks[i]
      o.visible=!!(p.arm||p.smash||p.flash>.52)
      if(o.visible){
        const lunge=p.smash?1:p.arm?(1-p.arm/p.span)*.57:0
        const x=s.x+243-142*lunge,y=reachY(s,d)
        const rise=p.arm?clamp((p.span-p.arm)*6.6,.04,1):p.smash?clamp(p.smash*4,.03,1):clamp((p.flash-.52)*2.33,.03,1)
        sailAt(o,x,y,1.04)
        o.scale.x*=-1
        o.rotation.z=.38+lunge*.71+.064*sin(t*4.63)
        o.position.y-=o.scale.y*(1-rise)*153
        foam(x,y,t,66,12,32)
        dot(0,x,y-60,125,142,accent[i],.36+.15*sin(t*9),0,o.position.z-125*o.scale.z)
        dot(5,x,y,73,13,accent[i],.95)
      }
      if(p.pulse){
        const f=1-p.pulse/.55
        for(let j=0;j<3;j++)dot(5,s.x+62+f*214,s.y-32+d*(f*89+j*21),21+f*63,13+f*36,accent[i],1-f)
        for(let j=0;j<24;j++){
          const a=j*2.4
          dot(2,s.x+62+f*(205+cos(a)*66),s.y-31+d*(f*94+sin(a)*54),5,8,accent[i],1-f,a)
        }
      }
    }
  }
  function wake(s,t){
    const {x,y}=s
    for(let i=0;i<136;i++){
      const age=(i*.313+t*(i%3?1.9:1.18))%1
      const bow=i%3!==0
      const xx=x+(bow?91:-78)-age*(bow?62:166)+9*sin(i*3.7)
      const yy=y+5+sin(i*93.4)*(7+age*14)-sin(age*PI)*(8+23*abs(cos(i*3.82)))+age*9
      const w=(1-age*.72)*(1.2+3.4*abs(sin(i*49)))
      dot(3,xx,yy,w,w*(bow?1.4:.69),i%3?0xd5faff:0x61d0f8,.91*(1-age**2),.73)
    }
    for(let i=0;i<74;i++){
      const f=(i*.219+t*1.86)%1
      const X=x+78-f*220,Y=y+5+13*sin(f*PI)+sin(i*6.49)*(5+f*9)
      dot(4,X,Y,6+14*f,1.4+2.3*abs(cos(i)),i%2?0x77d9ed:0xedffff,(1-f)*.87,-.069)
    }
    for(const a of [-1,1]){
      const xx=x+(a<0?-103:81),yy=y-(a<0?87:64)-a*ship.rotation.z*91
      dot(0,xx,yy,29,29,0xffb744,.79)
    }
    if(s.hit)dot(0,x,y-27,170,114,0xff3438,s.hit*(.73+.27*sin(t*33)))
    if(s.plank)dot(0,x,y-44,139,106,0x72ffc2,s.plank*.7)
  }
  function rain(t){
    for(let i=0;i<264;i++){
      const z=(i*.389)%1
      const x=(i*367+1480-(t*(292+z*191))%1480)%1480-100
      const y=(i*51+t*(602+z*312))%816-54
      const l=5.6+z*14
      dot(4,x,y,l,.53+.5*z,0xa5d1ff,.13+.24*z,-1.11)
    }
  }
  function draw(s,view,c){
    const t=clock.value=view.time??s.t
    count=0
    const age=(t+1.7)%6.1
    flash.value=age<.61?(.33+.23*cos(age*33))*(1-age/.61):0
    bolts.visible=flash.value>.012
    monster(t)
    boatPos.value.set(s.x,s.y)
    sailAt(ship,s.x,s.y,1)
    ship.rotation.z=-s.vy*.00048+.043*sin(t*3.8)
    ship.rotation.y-=.099+.063*sin(t*1.4)
    ship.rotation.x=.043*sin(t*2.02)
    ship.position.y=(5+sin(t*4.7)*3)*ship.scale.y
    foam(beastPos.value.x,beastPos.value.y+2,t,191,14,64,true)
    dot(0,106,110,44,44,0xffc058,.67)
    for(let i=0;i<90;i++){
      const f=(i*.247+t*1.29)%1
      const X=beastPos.value.x+sin(i*54.9)*(103+49*f)
      const Y=beastPos.value.y+8*sin(i*6.63)-sin(PI*f)*(10+16*abs(sin(i*8.491)))
      const w=(.78+1.35*abs(cos(i)))*(1-f*.5)
      dot(3,X,Y,w,w*1.54,0x76d7ff,(1-f)*.85,.41*sin(i))
    }
    for(const d of [-1,1])dot(0,beastPos.value.x+d*42,beastPos.value.y-62,48,32,0xff8c1d,.43,-d*.39)
    debris(s,t)
    wake(s,t)
    attacking(s,t)
    rain(t)
    particleGeo.instanceCount=count
    centers.needsUpdate=pigments.needsUpdate=types.needsUpdate=true
    renderer.render(scene,camera)
    if(!view.cover)overlay(c,s,view)
  }
  return {scene,draw}
}

function overlay(c,s,view){
  c.save();c.lineJoin='round';c.lineCap='round'
  for(const f of s.flotsam)if(!f.coin){
    const x=f.x,y=f.y
    c.beginPath();c.moveTo(x,y-43);c.lineTo(x+14,y-18);c.lineTo(x-14,y-18);c.closePath()
    c.fillStyle='#ff6d7b';c.fill();c.lineWidth=2;c.strokeStyle='#29122d';c.stroke()
    line(c,x,y-35,x,y-28,ink,3);circle(c,x,y-23,1.7,ink)
  }
  for(let i=0;i<2;i++){
    const p=s.guard[i],d=i?1:-1
    const remote=!view.local&&!s.solo&&i!==(view.me||0)
    const key=i&&s.solo?'AI':remote?'MATE':p.cd>0?p.cd.toFixed(1)+'s':i&&view.local?'ENTER':'SPACE'
    if(p.arm){
      const x=s.x+243-142*(1-p.arm/p.span)*.57,u=reachY(s,d)-90
      rect(c,x-91,u-22,182,48,ink,16)
      rect(c,x-87,u-18,174,29,col[i],11)
      label(c,'P'+(i+1)+'   '+key,x,u-3,18,ink)
      rect(c,x-74,u+15,148*p.arm/p.span,5,p.arm<.6?'#ff4555':gold,3)
      c.globalAlpha=.61+.35*sin(s.t*11)
      line(c,x-91,u-8,x-104,u-12,col[i],4);line(c,x+91,u-8,x+104,u-12,col[i],4)
      c.globalAlpha=1
    }
    if(p.flash){
      const x=s.x+181,y=s.y-50+d*60-p.flash*22
      rect(c,x-36,y-14,72,28,ink,12);label(c,'+90',x,y,17,col[i])
    }
  }
  hud(c,s,view)
  c.restore()
}
function hud(c,s,view) {
  rect(c,18,16,348,53,'#0f1031ee',16)
  label(c,'HULL',38,43,16,white,'left')
  for(let j=0;j<6;j++) rect(c,97+j*19,33,15,20,j<s.hull?s.hull>2?'#67f1bf':'#ff546d':'#3e385c',4)
  circle(c,237,42,10,'#f8ad31',gold,3);label(c,s.coins,260,43,19,white)
  line(c,281,29,281,56,'#514875',2)
  label(c,Math.ceil(55-s.t)+'s',321,43,20,white)
  for(let i=0;i<2;i++){
    const x=i?997:22,p=s.guard[i]
    const name=i&&s.solo?'AI':'P'+(i+1)
    const text=p.cd?p.cd.toFixed(1)+'s':p.arm?'REPEL!':p.fix?'REPAIR':'READY'
    rect(c,x,657,261,46,'#0e0e32df',16)
    label(c,name+'   '+(i?'LOWER':'UPPER'),x+17,677,16,col[i],'left')
    label(c,text,x+240,677,16,p.arm?gold:white,'right')
    rect(c,x+17,691,223*(1-p.cd/1.33),4,col[i],2)
  }
  const repairing=s.heal>0
  if(repairing||s.plank||s.bonus) {
    rect(c,498,655,284,49,ink,20)
    label(c,repairing?'PATCHING HULL':s.plank?'HULL +1':'DOUBLE REPEL   +60',640,677,18,gold)
    if(repairing)rect(c,524,692,s.heal/.88*232,5,white,3)
  }
}
