import * as T from 'three'
import { tau, PI, sides, surface, radial, noise, path } from '../mystery/world/noirKit.js'

const {sin,cos}=Math
function ground(k,width,n,y,mat,height) {
  const g=new T.PlaneGeometry(width,width,n,n)
  g.rotateX(-PI/2)
  const p=g.attributes.position
  if(height) for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
  g.computeVertexNormals()
  return k.mesh(g,mat,0,y)
}

function cloudlets(k,n,col,opacity,make) {
  const map=surface(128,128,c=>radial(c,64,64,64,[[0,'#ffffff'],[.5,'#ffffff8a'],[1,'#ffffff00']]))
  const mat=new T.MeshBasicMaterial({map,color:col,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
  k.swarm(n,new T.PlaneGeometry(1,1),mat,make)
}

export function caldera(k) {
  const {rnd,choose,cyl,halo,light}=k
  const cinders=[0x211d2c,0x4e3441,0x351f2b,0x6b3333,0x231d23]
  const molten=k.shader(`
    vec3 paint(){
      vec2 p=v.xz;
      float t=time*.12;
      float x=ridge(p*.51+vec2(.5*t,t));
      float n=ridge(p*1.15+x*1.7+vec2(-t,t));
      float crust=smoothstep(.009,.085,abs(n-.495));
      float dark=smoothstep(.53,.73,x);
      float fine=noise2(p*19.);
      vec3 fire=mix(vec3(1.45,.036,.003),vec3(1.5,.83,.17),pow(1.-crust,2.)+.15*fine);
      vec3 c=mix(fire,vec3(.09,.002,.006)*(.8+fine),crust*(.52+dark*.46));
      return mix(c,vec3(.3,.049,.033),smoothstep(12.,48.,length(p)));
    }`)
  ground(k,108,64,-4.5,molten,(x,z)=>.14*sin(z*1.3+x)+.14*cos(x*1.75-z))
  const cone=k.shader(`
    vec3 paint(){
      vec2 p=v.xz-vec2(-8.8,-10.);
      float t=time*.87;
      float a=atan(p.y,p.x);
      float r=length(p);
      float n=ridge(p*1.4);
      float rift=sin(a*8.+r*1.8+n*3.)*.06+sin(a*17.+r*.9+n*1.55);
      float spark=ridge(vec2(a*13.,r-t)*1.46);
      float thickness=max(.005,.44-.062*r)+n*.13;
      float flow=1.-smoothstep(thickness*.25,thickness+.1,abs(rift));
      flow=max(flow,1.-smoothstep(1.57,1.79,r+n*.23));
      float ash=pow(n,2.)*(.54+noise2(p*7.));
      vec3 rock=vec3(.04,.015,.028)+vec3(.28,.067,.056)*(ash+.28*abs(sin(a*36.+n)));
      vec3 fire=vec3(1.65,.018+.79*pow(spark,2.),.003+pow(spark,5.));
      return mix(rock+vec3(.58,.063,.005)*pow(max(0.,1.-abs(rift)),2.),fire,flow);
    }`)
  // Uneven radial rings leave an open vent at the summit.
  const g=new T.PlaneGeometry(1,1,192,42),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const a=(i%193)*tau/192,u=Math.floor(i/193)/42,r=1.12+u*6.86
    const fold=sin(a*14+r*.5)+.48*cos(a*31-r*2)+.28*sin(a*56+r)
    const h=2.85-Math.pow(u,.81)*8.36+.18*fold+.19*sin(a*4+r*.9)+.084*rnd()
    p.setXYZ(i,cos(a)*r,h,sin(a)*r)
  }
  k.mesh(g,cone,-8.8,0,-10)
  cyl(-8.8,2.55,-10,1.2,.32,0xffd568,k.basic,32)
  for(let i=0;i<56;i++){
    const a=i*tau/56,r=20+rnd()*14,h=3+rnd()*5.7
    cyl(cos(a)*r,h/2-6.2,sin(a)*r,3+rnd()*5,h,choose(cinders),undefined,6,rnd()*2)
  }
  for(let i=0;i<245;i++){
    const a=rnd()*tau,r=6.34+rnd()*16,x=cos(a)*r,z=sin(a)*r
    if(Math.hypot(x+8.8,z+10)<7.2)continue
    const h=.33+rnd()**3*4
    cyl(x,-5+h*.5,z,.33+rnd()*1.35,h,choose(cinders),undefined,6,.3+rnd()*.44,[rnd()*.35,a,.13])
  }
  for(let j=-8;j<=8;j++)for(let i=-6;i<=6;i++){
    const x=.79*j,z=.85*i+(j%2)*.43,r=Math.hypot(x*.83,z)
    if(r>4.65+rnd()*.57)continue
    const h=-.86-Math.max(0,r-4.12)*1.5-rnd()*.3
    cyl(x,h/2-2.54,z,.51,5.1+h,choose(cinders),undefined,6,.47)
    if(r>3.9) {
      cyl(x,h-.14,z,.483,.048,0xf85920,k.basic,6)
      cyl(x,h-.18,z,.48,.07,0xff9327,k.basic,6)
    }
  }
  const ember=light(-4,1,-4,0xff500f,26,8)
  light(5,-1,1,0xfd4722,17,7)
  k.animate(t=>{ember.intensity=21+3*sin(t*7)+sin(t*21)})
  halo(-8.8,3.02,-9.6,8.4,5,0xff6428,1.6)
  halo(-8.8,3.02,-9,5.2,1.8,0xff9a21,1.6)
  for(let i=0;i<30;i++)halo((rnd()-.5)*27,-4,-rnd()*17,3.9,2,0xff3300,.5)
  cloudlets(k,100,0x3c2631,.39,()=>{
    const b=rnd(),s=rnd()*.13+.19,x=rnd()*1.8-.9
    return(t,o)=>{
      const u=(b+t*s)%1
      o.position.set(-8.8+x*(1+u*3)+u*u*5,u*11+2.72,-10.4+x)
      o.scale.setScalar((2.35+u*9)*Math.min(1,6-6*u))
      o.rotation.z=u*1.35
    }
  })
  k.swarm(270,new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),(i,m)=>{
    m.setColorAt(i,new T.Color(choose([0xff6223,0xffbb41,0xfff0ab,0xff3716])))
    const a=rnd()*tau,b=rnd(),w=.4+rnd()*.35,r=1+rnd()*4,h=rnd()*4.4+.5,s=.022+rnd()**3*.084
    return(t,o)=>{
      const u=(b+t*w)%1
      const d=r*(u+.13)
      o.position.set(-8.8+d*cos(a),h*4*u*(1-u)+2.7-3.6*u*u,-10+d*sin(a))
      o.scale.set(s,s*1.8,s)
      o.rotation.z=(u-.5)*cos(a)*4
    }
  })
  k.swarm(280,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffab45}),(i)=>{
    const a=rnd()*tau,b=rnd(),w=.12+rnd()*.22,r=5+rnd()*9,h=4+rnd()*8,s=.014+.038*rnd()
    return(t,o)=>{
      const u=(b+t*w)%1
      o.position.set(r*cos(a)+sin(t+a)*.26+u,-4.4+u*h,r*sin(a))
      const size=s*(1-u*u)
      o.scale.set(size,size*1.9,size)
      o.rotation.z=-.22
    }
  })
  lavaFalls(k)
}

// Columnar basalt, split by an overflowing lava lake on the far escarpment.
function lavaFalls(k){
  const {rnd,halo}=k
  const rock=k.shader(`
    vec3 paint(){
      vec3 normal=normalize(cross(dFdx(v),dFdy(v)));
      vec2 p=vec2(v.x+.61*v.z,v.y);
      float n=ridge(p*vec2(8.,1.9))+.32*noise2(p*41.);
      float seam=abs(fract(p.y*1.25+n*.25)-.5);
      float crack=.65+.35*smoothstep(.012,.056,seam);
      vec3 ash=mix(vec3(.021,.011,.031),vec3(.105,.039,.045),n);
      float sky=max(0.,dot(normal,normalize(vec3(1.,.52,.25))));
      float rim=pow(sky,7.)*smoothstep(1.3,4.6,p.y);
      vec3 light=vec3(.6,.12,.035)*rim;
      float heat=exp(-.7*abs(v.x-9.15))+.68*exp(-.57*(v.y+4.5));
      light+=vec3(.83,.098,.007)*heat*(.57+n)*(.56-.44*normal.x*sign(v.x-9.15));
      return (ash*(.71+sky)+light)*crack;
    }`)
  const vertices=[]
  function pillar(x,y,z,r){
    const a=rnd(),lean=(rnd()-.5)*.73
    const rings=[[-5,r*1.17],[y-.2,r],[y,r*.79]].map(([h,w])=>
      Array.from({length:6},(_,i)=>{
        const b=a+i*PI/3
        return [x+cos(b)*w+lean*(h+5)*.13,h+.11*sin(3*b+i),z+sin(b)*w]
      }))
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      for(let level=1;level<=2;level++){
        const b=rings[level-1],t=rings[level]
        vertices.push(...b[i],...t[i],...t[j],...b[i],...t[j],...b[j])
      }
      vertices.push(...rings[2][i],x+lean,y,z,...rings[2][j])
    }
  }
  for(let i=0;i<31;i++){
    const x=4.35+i*.36,d=Math.abs(x-9.15)
    const height=3.36+.36*sin(x*3.1)+.78*rnd()+1.13*Math.cos(d*2.2+1)
    pillar(x,d<1.46?2.84:height,-9-rnd()*.86,.65+.37*rnd())
    if(d>1.6)pillar(x,height-rnd()*1.6-.7,-7.83-rnd()*.72,.5+rnd()*.39)
    if(d>1.96)pillar(x,-1.1+rnd()*2.63,-6.48-rnd(),.42+rnd()*.34)
  }
  const ridge=new T.BufferGeometry()
  ridge.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  k.mesh(ridge,rock)
  const melt=k.shader(`
    vec3 paint(){
      float t=time*.85;
      float y=v.y+v.z*.15;
      float x=v.x+.03*sin(y*4.+t*3.);
      float stripe=ridge(vec2(x*5.1,(y+3.*t)*.46));
      float grit=ridge(vec2(28.*x+stripe,y*2.8+8.*t));
      float crust=smoothstep(.46,.85,stripe+.43*grit);
      float hot=pow(crust,3.);
      return mix(vec3(.46,.014,.004),vec3(2.,.2,.004),crust)
        +vec3(.36,.67,.21)*hot+vec3(.3,.115,.027)*smoothstep(2.6,3.15,v.y);
    }`)
  for(const [x,y,z,w] of [[9.04,3.11,-8.18,1.44],[10.19,2.93,-8.3,.38],[7.94,2.99,-8.31,.31]]){
    const flow=new T.PlaneGeometry(1,1,31,48)
    const p=flow.attributes.position
    for(let i=0;i<p.count;i++){
      const u=i%32/31-.5,t=Math.floor(i/32)/48
      const strand=.043*sin(u*37)+.036*cos(u*21)
      p.setXYZ(i,x+u*w*(1+t*t*.38)+.064*sin(t*9+u*2),
        y-7.7*t*t+strand,z-.94*Math.exp(-24*t)+t*2.8+strand+.043*sin(t*19+u*14))
    }
    k.mesh(flow,melt)
    halo(x,y,-7.53,w*3.62,1.51,0xff7914,.85)
    halo(x,.06,-6.24,w*3.63,6.44,0xff3f11,.48)
    halo(x,-3.66,-4.66,4.94,3.31,0xff5918,1.1)
  }
  cloudlets(k,46,0x552532,.18,()=>{
    const b=rnd(),s=.091+rnd()*.1,x=rnd()*2-1
    return(t,o)=>{
      const u=(b+t*s)%1
      o.position.set(9+x*(1+u*2)+u*u*6,2.8+u*6,-8.74+x)
      o.scale.setScalar((1.7+5*u)*sin(PI*u))
      o.rotation.z=u+x
    }
  })
  k.swarm(132,new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),(i,m)=>{
    const x=rnd()*2.3-1.15,b=rnd(),rate=.26+rnd()*.51,h=1.42*rnd()+.23
    m.setColorAt(i,new T.Color(k.choose([0xffd765,0xff7232,0xffedc0])))
    return(t,o)=>{
      const u=(b+t*rate)%1
      o.position.set(9.05+x*(1+.88*u),3.04+h*4*u*(1-u)-.2*u,-8.12+u)
      o.scale.setScalar(.046*(1-u*u))
      o.rotation.z=x*u
    }
  })
}

function gulls(k,n,color,h,z) {
  const wings=new T.BufferGeometry()
  wings.setAttribute('position',new T.Float32BufferAttribute([
    -.62,.11,-.13,-.2,.19,0,-.28,.08,.14,
    -.28,.08,.14,-.2,.19,0,0,0,-.11,
    0,0,-.11,0,0,.21,-.28,.08,.14,
    .62,.11,-.13,.2,.19,0,.28,.08,.14,
    .28,.08,.14,.2,.19,0,0,0,-.11,
    0,0,-.11,0,0,.21,.28,.08,.14
  ],3))
  k.swarm(n,wings,new T.MeshBasicMaterial({color,side:T.DoubleSide}),()=>{
    const a=k.rnd()*tau,y=h+k.rnd()*2.2,s=.28+k.rnd()*.55,depth=k.rnd()*4
    return(t,o)=>{
      const b=a+t*.16
      o.position.set(sin(b)*11,y+.53*sin(2*b),z-depth+cos(b)*4)
      o.rotation.set(0,PI*.5+b,.21*sin(b*2))
      o.scale.set(s,s*(.3+sin(4*t+a)),s)
    }
  })
}

export function niagara(k) {
  const {rnd,choose,cyl,ring,rod,wood,ball}=k
  const water=k.shader(`
    vec3 paint(){
      vec2 p=v.xz;
      float t=time*.96;
      vec2 q=p*vec2(1.4,.63)+vec2(0.,t*1.7);
      float wave=ridge(q*.55);
      float n=ridge(q*1.6+2.*wave+vec2(0.,t*1.9));
      float foam=(1.-smoothstep(.006,.12,abs(n-.52)))*smoothstep(.29,.56,wave);
      float froth=smoothstep(.61,.76,n);
      vec3 c=mix(vec3(.002,.135,.228),vec3(.063,.65,.59),wave);
      float spill=smoothstep(4.5,5.8,-p.y);
      return mix(c,vec3(.89,.99,1.),max(max(foam,froth),spill*.86));
    }`,{},`
      w.y+=.089*sin(w.z*4.+sin(w.x*3.)+time*4.5)+.067*sin(w.z*2.+w.x*2.1+time*3.);
    `)
  const rapids=new T.PlaneGeometry(29,32,90,140)
  rapids.rotateX(-PI/2)
  const pos=rapids.attributes.position
  for(let i=0;i<pos.count;i++) {
    const z=pos.getZ(i)+8.5,x=pos.getX(i)
    const v=Math.max(0,-z-4.6)+Math.max(0,Math.abs(x)-6.5)*.36
    pos.setXYZ(i,x,-1.87-v*v*.75,z)
  }
  k.mesh(rapids,water)
  // The second lip curves around the basin and falls behind the raft.
  const wall=k.shader(`
    vec3 paint(){
      float a=atan(v.x,-v.z);
      float y=v.y;
      float d=length(v.xz);
      float t=time*2.7;
      float n=ridge(vec2(a*63.,(y+t)*.72));
      float m=ridge(vec2(a*123.+n*2.,(y+t*2.)*.8));
      float stripe=noise2(vec2(a*84.+n*.63,y*.18));
      float f=m*.63+n*.45+stripe*.47;
      float top=smoothstep(12.7,14.,d);
      float foam=smoothstep(.57,1.13,f+max(.0,-y*.021));
      vec3 blue=mix(vec3(.004,.23,.33),vec3(.1,.64,.61),stripe);
      vec3 c=mix(blue,vec3(.87,.98,1.),foam);
      c=mix(c,vec3(.018,.38,.48)+vec3(.52)*smoothstep(.53,.62,ridge(v.xz*1.8+t)),top);
      return mix(c,vec3(.77,.95,1.),smoothstep(4.,8.5,-y)*.7);
    }`)
  const falls=new T.PlaneGeometry(1,1,260,32),p=falls.attributes.position
  for(let i=0;i<p.count;i++){
    const a=(i%261/260-.5)*4.22,u=Math.floor(i/261)
    const t=Math.max(0,1-u/23)
    const r=13.8-(1-t*t*t)*2.6+Math.max(0,u-23)*1.72+.37*sin(6*a)+.18*cos(17*a)+rnd()*.085
    const y=.28-8*t*t+.09*rnd()
    p.setXYZ(i,r*sin(a),y,-r*cos(a))
  }
  k.mesh(falls,wall)
  ground(k,79,8,-7.15,new T.MeshBasicMaterial({color:0x69bfc7}))
  const greens=[0x226764,0x357444,0x346b52,0x467640,0x75a340,0x97a641]
  for(let i=0;i<150;i++) {
    const a=(rnd()-.5)*4.54,r=17+rnd()*11,x=sin(a)*r,z=-cos(a)*r,h=rnd()*3.7
    cyl(x,-1.4,z,2+rnd()*2,4+h,0x526c61,undefined,7,1+rnd()*2)
    for(let j=0;j<3;j++){
      const y=1+h*.5,dx=x+rnd()*2-1,dz=z+rnd()*2-1
      cyl(dx,y,dz,.095,1.8,0x594531,undefined,5)
      const crown=choose(greens),width=.61+rnd()*.6,H=1.6+rnd()*1.3
      if(i%3===0)ball(dx,y+.81,dz,width,H*.49,width,crown,undefined,7)
      else for(let b=0;b<3;b++)cyl(dx,y+.4+b*H*.25,dz,width*(1-b*.21),H*.68,crown,undefined,6,.022)
    }
  }
  for(let i=0;i<23;i++){
    const a=(rnd()-.5)*3.7,r=11.2+rnd()*.9
    ball(sin(a)*r,-6,-cos(a)*r,2.8,1+rnd()*.96,2.7,0xe3fdff,undefined,9)
  }
  cloudlets(k,194,0xe6fbff,.31,()=>{
    const a=(rnd()-.5)*4.1,r=8.2+rnd()*3.1,b=rnd(),v=.09+rnd()*.14
    return(t,o)=>{
      const u=(b+t*v)%1
      o.position.set(r*sin(a)+.64*sin(u*PI),-6.62+u*7.4,-r*cos(a))
      o.scale.setScalar(6.75*sin(PI*u))
      o.rotation.y=-a*.83
    }
  })
  k.swarm(380,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),()=>{
    const a=(rnd()-.5)*4.05,b=rnd(),speed=.44+rnd()*.51,r=5.2+rnd()*1.92,s=.025+rnd()*.032
    return(t,o)=>{
      const u=(b+t*speed)%1
      o.position.set((r+u)*sin(a),-2+u*4.4*(1-u)*1.8,-(r+u)*cos(a))
      o.scale.set(s,s*(1.3+u),s)
    }
  })
  // Wet cedar logs, cross-members and several turns of hemp lashing.
  for(let i=-7;i<=7;i++){
    const x=i*.72,l=8.38+rnd()*.48
    cyl(x,-1.17,0,.383,l,choose([0xb86c3d,0xe09855,0xca7c46]),wood,14,.37,[PI/2,0,0])
    for(const s of sides){
      cyl(x,-1.17,s*l/2,.318,.015,0xe6b373,wood,14,.318,[PI/2,0,0])
      for(const r of [.094,.18,.27])ring(x,-1.17,s*(l/2+.012),r,.009,0xa96445,undefined,undefined,tau,15)
      for(let j=-1;j<=1;j++)ring(x,-1.17,s*3.75+j*.094,.389,.046,0xcfa771,undefined,undefined,tau,16)
    }
  }
  for(const s of sides){
    rod([-5.46,-.72,s*3.68],[5.46,-.72,s*3.68],.11,0x824426,wood,12)
    for(const x of [-5,-2.82,0,2.82,5]){
      for(let j=-1;j<=1;j++)ring(x+j*.114,-.72,s*3.68,.144,.054,0xf3c073,undefined,[0,PI/2,0],tau,13)
    }
  }
  // A faint spectrum in the mist, clearest in the side spray.
  const arc=new T.RingGeometry(6.4,7.48,100,1,0,PI)
  const spectrum=k.shader(`
    vec3 paint(){
      float u=(length(v.xy-vec2(4.2,-5.6))-6.4)/1.08;
      return .51+.48*cos(6.283*(vec3(.61,.37,.035)-u*.67));
    }`)
  spectrum.depthWrite=false
  spectrum.transparent=true
  spectrum.fragmentShader=spectrum.fragmentShader.replace('vec4(paint(),1.)',
    'vec4(paint(),.26*sin(3.1416*clamp((length(v.xy-vec2(4.2,-5.6))-6.4)/1.08,0.,1.)))')
  k.mesh(arc,spectrum,4.2,-5.6,-8.2)
  gulls(k,12,0xf9f7e7,.24,-12)
}
