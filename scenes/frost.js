import { TAU, clamp, mix, rng, circle, rect, line, label, glow } from '../lib/kit.js'

const {sin,cos,PI,abs,pow,sqrt,max,min,floor,exp} = Math
const home=24, spacing=174, row=244, firstZ=-240, tilt=.5, lift=sqrt(.75)
const palette=['#59f4ff','#ff8496']
const ink='#0b193be8'
const sq=x=>x*x

// The camera sees one pixel per unit along X and half a pixel per unit along Z.
function texture(T,w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}

// A terraced, wind-scoured massif. Project the ridges back to front, keeping
// distant features in the haze and catching the NE edges in the low sunlight.
function skyMap(T){
  return texture(T,3072,408,c=>{
    c.scale(2.4,2.4)
    const random=rng(524)
    const gradient=c.createLinearGradient(0,0,0,150)
    for(const [p,color] of [[0,'#424983'],[.27,'#8d7eb4'],[.62,'#ffafb3'],[.87,'#ffcd9e'],[1,'#ffede0']])
      gradient.addColorStop(p,color)
    c.fillStyle=gradient;c.fillRect(0,0,1280,170)
    glow(c,912,99,355,'#ff978dc0')
    glow(c,912,99,202,'#ffda8db0')
    glow(c,912,99,105,'#ffeba3ca')
    for(let i=0;i<134;i++){
      const x=random()*1280,y=random()*82
      circle(c,x,y,.22+random()*.75,'#fffcebbb')
      if(i%9===0)glow(c,x,y,5,'#fff4f785')
    }
    const cloud=(x,y,w,h,color)=>{
      c.fillStyle=color;c.beginPath()
      c.moveTo(x-w,y)
      for(let j=-24;j<=24;j++){
        const u=j/24
        c.lineTo(x+u*w,y-h*(1-u*u)*(.65+sin(u*8)*.11+random()*.24)+u*2)
      }
      c.quadraticCurveTo(x,y+h*.23,x-w,y);c.fill()
    }
    for(let j=0;j<46;j++){
      const x=random()*1360,y=11+random()*98,w=8+random()*124,h=random()*9
      cloud(x,y+1.3,w,h,'#ffcbafb0')
      cloud(x,y,w,h,'#b47ca961')
    }
    circle(c,912,100,38,'#fff5bd')
    circle(c,912,100,36,'#fffbd9')
    glow(c,912,100,64,'#fff8c2af')
    for(let i=0;i<8;i++)cloud(912+random()*180-90,86+random()*35,12+random()*63,random()*2,'#fff2b57a')

    const tri=(a,b,d,col)=>{
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath()
      c.fillStyle=c.strokeStyle=col;c.lineWidth=.48;c.fill();c.stroke()
    }
    const profiles=[
      [[-30,76],[51,23],[87,56],[152,35],[244,107],[335,49],[364,77],[403,60],[498,85],[562,56],[639,105],[727,75],[785,93],[815,87],[881,120],[962,109],[1021,49],[1097,100],[1217,42],[1320,105]],
      [[-80,94],[88,46],[149,95],[222,75],[249,90],[291,51],[313,56],[373,93],[425,34],[439,50],[460,61],[513,99],[558,80],[610,119],[695,53],[732,80],[759,88],[791,118],[846,105],[931,134],[994,99],[1036,73],[1075,88],[1135,33],[1191,85],[1252,60],[1320,110]],
      [[-77,133],[44,89],[123,126],[225,107],[280,128],[376,74],[460,117],[535,126],[622,101],[710,132],[760,120],[843,132],[885,143],[972,140],[1050,111],[1083,123],[1163,97],[1194,106],[1262,70],[1345,128]]
    ]
    for(const [layer,profile] of profiles.entries()){
      const n=460,steps=28,delta=1370/n
      const ridge=Array.from({length:n+1},(_,i)=>{
        const x=i*delta-40
        let j=1
        while(j<profile.length-1&&profile[j][0]<x)j++
        const a=profile[j-1],b=profile[j]
        return [x,mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))+sin(i*.51)*2+sin(i*1.8)*1.25+random()*3]
      })
      let previous=ridge
      for(let j=1;j<=steps;j++){
        const f=j/steps
        const next=ridge.map(([x,y],i)=>[
          x+(x<910?-1:1)*f*29+f*sin(i*.19)*6+random()*.85,
          mix(y,164,f)+sin(.54*j+i*.29+sin(j*.39)*.65)*1.9+random()*1.9
        ])
        for(let i=0;i<n;i++){
          const a=previous[i],b=previous[i+1],d=next[i],e=next[i+1]
          const sun=a[0]<910?1:-1
          const slope=(ridge[min(n,i+1)][1]-ridge[max(0,i-1)][1])*.5*sun+sin(i*.55+j*.79)*1.35
          const side=clamp(.42+slope*.145+(b[1]-a[1])*.08*sun,0,1)
          const snow=clamp(.95-(a[1]-43)*.012+sin(i*.47)*.14+side*.19+random()*.12,0,1)
          const warm=exp(-sq((a[0]-912)/183))
          const haze=clamp((a[1]-105)/58,0,.95)
          const shade=[50,70,129],light=[255,215,189]
          const col=shade.map((v,k)=>{
            const base=mix(v,[149,164,217][k],snow*sqrt(snow))
            const val=mix(base,light[k],side*side*snow)
            const fog=layer===0?.53:layer===1?.08:.03
            return floor(mix(mix(val,[255,170,155][k],min(.91,fog+warm*.62)),[145,169,210][k],haze*.53))
          })
          const fill='rgb('+col.join(',')+')'
          tri(a,b,d,fill);tri(b,e,d,fill)
        }
        previous=next
      }
    }
    const mist=c.createLinearGradient(0,106,0,149)
    mist.addColorStop(0,'#ffdbde00');mist.addColorStop(.88,'#e0c1eb48');mist.addColorStop(1,'#ffe1ce95')
    c.fillStyle=mist;c.fillRect(0,106,1280,65)
    glow(c,912,112,156,'#ffd698af')
  })
}

function grainMap(T){
  const random=rng(3389),n=256,a=new Uint8Array(n*n*4)
  for(let i=0;i<a.length;i++)a[i]=random()*256
  const tex=new T.DataTexture(a,n,n,T.RGBAFormat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
  return tex
}
function fractures(T){
  return texture(T,1024,1024,c=>{
    const random=rng(351)
    for(let index=0;index<16;index++){
      c.save();c.translate((index%4+.5)*256,(floor(index/4)+.5)*256)
      c.beginPath();c.rect(-127,-127,254,254);c.clip();c.rotate(random()*TAU)
      const paths=[]
      function split(x,y,a,length,width,depth){
        const seg=depth?6:4,step=length/seg
        const offsets=[]
        for(let k=0;k<seg;k++){
          const d=a+(random()-.5)*1.37
          const dx=x+cos(d)*step,dy=y+sin(d)*step
          offsets.push([x,y,dx,dy,width*(1-.55*k/seg)])
          if(depth&&(k===2||k===4&&random()<.5))
            split(dx,dy,a+(random()>.5?1:-1)*(.53+random()),length*.47,width*.47,depth-1)
          x=dx;y=dy
        }
        paths.push(...offsets)
      }
      const x=random()*42-21,y=random()*39-19
      for(const a of [0,1.8+random()*.4,3.7+random()*.8])split(x,y,a,168,7+random()*3,2)
      c.lineCap='round'
      for(const [a,b,x,y,w] of paths)line(c,a,b,x,y,'#ffffff',w+4)
      for(const [a,b,x,y,w] of paths)line(c,a,b,x,y,'#ff0000',w)
      c.restore()
    }
  })
}

// Small parametric surfaces share a single indexed buffer, including their
// local albedo and material type. All coordinates are in the parent space.
function sculpture(T){
  const vertices=[],faces=[],colors=[],kinds=[]
  function patch(n,m,fn,reverse=false){
    const start=vertices.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,col,kind=0]=fn(i/n,j/m,i,j)
      vertices.push(x,y,z)
      colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255)
      kinds.push(kind)
      if(i<n&&j<m){
        const k=start+j*(n+1)+i
        if(reverse)faces.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
        else faces.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
      }
    }
  }
  function oval(x,y,z,w,h,d,col,kind=0,turn=0,n=14,m=9,warp){
    const s=sin(turn),c=cos(turn)
    patch(n,m,(u,v)=>{
      const a=TAU*u-PI*.5,theta=PI*v
      let dx=cos(a)*sin(theta),dy=cos(theta),dz=sin(a)*sin(theta)
      if(warp)[dx,dy,dz]=warp(dx,dy,dz,u,v)
      return [x+dx*w*c-dy*h*s,y+dx*w*s+dy*h*c,z+dz*d,typeof col==='function'?col(dx,dy,dz,u,v):col,kind]
    })
  }
  function tube(x,y,z,r,R,h,col,kind=0,n=24){
    patch(n,1,(u,v)=>[x+cos(TAU*u)*mix(R,r,v),y+h*(1-v),z+sin(TAU*u)*mix(R,r,v),col,kind])
    patch(n,1,(u,v)=>[x+cos(TAU*u)*R*v,y+h,z+sin(TAU*u)*R*v,col,kind])
  }
  function done(){
    const geo=new T.BufferGeometry()
    for(const [name,values,size] of [['position',vertices,3],['paint',colors,3],['finish',kinds,1]])
      geo.setAttribute(name,new T.Float32BufferAttribute(values,size))
    geo.setIndex(faces);geo.computeVertexNormals()
    return geo
  }
  return {patch,oval,tube,done}
}

const paintedVert=`
  attribute vec3 paint;
  attribute float finish;
  varying vec3 vPaint,vN,vP;
  varying float mat;
  void main(){
    vP=position;vPaint=paint;mat=finish;
    vN=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const paintedFrag=`
  uniform sampler2D noiseMap;
  varying vec3 vPaint,vN,vP;
  varying float mat;
  void main(){
    vec3 N=normalize(vN);
    float z=abs(N.z);
    vec3 L=normalize(vec3(.83,.81,.3));
    float sun=max(0.,dot(N,L));
    float edge=pow(1.-z,2.0);
    float bounce=max(0.,dot(N,vec3(-.29,-.91,.2)));
    float radiance=max(0.,dot(N,normalize(vec3(.93,.67,-.4))));
    vec3 albedo=vPaint;
    vec2 st=(vP.xy+vP.z*vec2(.45,.2));
    vec3 grain=texture2D(noiseMap,st*.0037).rgb;
    if(mat>.5&&mat<1.5){  // fine down and contour feathers
      vec2 q=vec2(st.x+.13*st.y,st.y)*vec2(1.0,.36);
      vec2 p=texture2D(noiseMap,q*.0055).gb;
      albedo+=(p.x-.5)*.095+(p.y-.5)*.048;
    }
    if(mat>1.5&&mat<2.5){  // knitted wool
      float loop=sin((st.x+sin(st.y*2.4)*.54)*2.22);
      albedo*=1.+loop*.08+(grain.x-.5)*.12;
    }
    vec3 dim=vec3(.60,.71,.91)+N.y*.12;
    vec3 light=dim+sun*vec3(.44,.34,.18)+bounce*vec3(.04,.12,.15);
    vec3 col=albedo*light;
    col+=edge*vec3(.07,.14,.21)+pow(radiance,2.)*vec3(.64,.34,.13);
    col+=vec3(.06,.065,.1)*pow(max(0.,dot(N,normalize(vec3(-.33,.5,.86)))),6.);
    if(mat>2.5&&mat<3.5)col=vPaint;
    if(mat>3.5&&mat<4.5){
      col+=pow(max(0.,dot(N,normalize(vec3(.27,.5,.87)))),35.)*.25;
      col+=pow(max(0.,dot(N,normalize(vec3(-.5,.64,.62)))),8.)*vec3(.08,.15,.19);
    }
    if(mat>4.5)col+=(grain.b-.5)*.057;
    gl_FragColor=vec4(col,1.);
  }
`


// The head is its own articulated part. The heart-shaped mask is a patch
// on the face itself, so the eyes track with it through every hop.
function penguin(T,make,who){
  const baby=who<0,coat=baby?0x657490:0x101a35,cap=baby?0x253354:0x0c162e
  const knit=baby?0xffad1f:who?0xff3854:0x13dae5
  const dark=baby?0xc95712:who?0xb4103e:0x076395
  const stripe=baby?0xffec9b:who?0xffbcb1:0x9efffa
  const cream=0xfffcf4
  const root=new T.Group(),face=new T.Group()
  root.add(face)
  face.position.set(0,baby?55:64,2)
  const body=sculpture(T)
  body.oval(0,29,0,29,30,24,coat,1,0,24,15,(x,y,z)=>[x*(1-y*.14),y,z*(1-y*.1)])
  body.oval(0,27,9,22,25,17,baby?0xcdd6e2:cream,1,0,20,12)
  const wings=[]
  for(const d of [-1,1]){
    body.oval(d*13,4,8,12,5.6,14,0xff8c19,0,0,14,8)
    for(let j=-1;j<=1;j++)body.oval(d*13+j*6,3.6,17-abs(j),5.1,4.35,7,0xffaa27,0,0,9,5)
    const flipper=sculpture(T)
    flipper.oval(0,-12,0,8.9,21.5,9,coat,1,0,14,9,(x,y,z)=>[x*(.94+y*.29),y,z*(1+y*.2)-y*.6])
    const arm=make(flipper,root)
    arm.position.set(d*24,41,1)
    wings.push(arm)
  }
  // A turned rib at the neck and a striped scarf tail.
  body.oval(0,baby?35:43,4,30.5,9,29,dark,2,0,30,8)
  body.oval(0,baby?37:45,5,31,8.1,29,knit,2,0,30,9)
  body.oval(-21,baby?32:41,19,10,7,9,knit,2,-.18,14,8)
  make(body,root)
  const flag=sculpture(T)
  flag.patch(12,5,(u,v)=>{
    const x=-u*(baby?24:36)
    return [x,3*sin(6*u)-3*u-11*v,4*u+sin(v*PI)*2,abs(u-.75)<.055||u>.93?stripe:knit,2]
  })
  for(let j=0;j<5;j++)flag.oval(baby?-25:-37,-6-j*2.2,4,4,1.35,1.2,knit,2,-.44,6,4)
  const scarf=make(flag,root)
  scarf.position.set(-20,baby?37:46,18)
  const head=sculpture(T)
  const width=baby?37:34,height=baby?33:31,depth=31
  head.oval(0,0,0,width,height,depth,cap,1,0,30,18)
  head.patch(38,14,(u,v)=>{
    const a=(u-.5)*2.43
    const brow=.45+.202*sin(abs(a)*3.15)-.22*pow(abs(a),3)
    const b=mix(brow,-1.23+.37*a*a,v),r=cos(b)
    return [sin(a)*r*(width+.65),sin(b)*(height+.63),cos(a)*r*(depth+.74),cream,1]
  },true)
  const eyes=sculpture(T)
  for(const d of [-1,1]){
    const x=d*(baby?14:13),size=baby?6.1:5.65
    eyes.oval(x,0,29.2,size,7.1,3.2,0x111120,3,0,18,12)
    eyes.oval(x,1,31.5,4.2,4.4,1.4,0x222643,3,0,13,8)
    eyes.oval(x+1.5,2.8,32.7,1.87,1.93,.79,0xfffef8,3,0,10,6)
    eyes.oval(x-1.7,-2.4,32.58,.95,1.04,.55,0x9aebff,3,0,8,5)
    head.oval(d*21,-6,24.1,5.7,2.5,1.5,0xff9a8b,0,d*.08,12,7)
  }
  const blink=make(eyes,face)
  blink.position.y=1.75
  head.oval(0,-6,31.8,7.7,3.3,6.4,0x9e4218,0,0,16,9)
  head.oval(0,-7.1,32.5,6.8,3,5.7,0xff8912,0,0,16,8)
  head.oval(0,-4.35,32.6,8.2,3.75,7.4,0xffb526,0,0,18,10,(x,y,z)=>[x*(1-z*.27),y-.3*z,z])
  if(baby){
    for(let i=-1;i<=1;i++){
      head.oval(i*7-2,32-abs(i)*3,1,4.9,10.3-abs(i)*1.2,5,cap,1,.44-i*.37,10,7,
        (x,y,z)=>[x*(1-y*.5),y,z+y*.72])
    }
  }else{
    head.oval(0,22,-1,33.8,21,30.8,knit,2,0,30,14)
    head.oval(0,19,0,36.5,9.8,33.5,dark,2,0,34,9)
    head.oval(0,21,0,36.7,10,34.1,knit,2,0,34,10)
    head.patch(52,2,(u,v)=>{
      const a=u*TAU
      return [cos(a)*36.82,20+v*3.2,sin(a)*34.27,stripe,2]
    },true)
    for(let i=0;i<11;i++){
      const a=PI*(i+.5)/11
      head.oval(cos(a)*30.9,31,sin(a)*28.9,1.95,3.3,1.61,cream,2,.28*cos(a),7,5)
    }
    head.oval(-4,44,-5,10.7,10.4,10.4,cream,1,0,15,10)
    for(let j=0;j<11;j++){
      const a=j/11*TAU
      head.oval(-4+cos(a)*8.35,44+sin(a)*8.24,-2+2*sin(a*3),3.3,3.3,3.9,cream,1,0,8,5)
    }
  }
  make(head,face)
  function pose(t,dir,air,step,scale,x,y,z,heading){
    const phase=t*(baby?4.2:2.9)+step
    const bounce=sin(phase),blinkCycle=(t+step*1.67)%4.8
    root.visible=true
    root.position.set(x,y,z)
    root.rotation.set(-.103-.07*air,.14*dir,.025*bounce-.12*air*heading,'YXZ')
    root.scale.set(scale*(1-.069*air),scale*(1+.018*bounce+.075*air),scale)
    face.rotation.set(-.23+.029*sin(phase*.54)-.11*air,.21*dir+.115*sin(phase*.65),.055*sin(phase*.75),'YXZ')
    blink.scale.y=clamp(abs(blinkCycle-.49)*10,.065,1)
    wings[0].rotation.z=-.46-.1*bounce-air*1.19
    wings[1].rotation.z=.46+.09*bounce+air*1.19
    scarf.rotation.z=.1+.17*sin(phase*2.3)-air*.54
  }
  return {root,pose}
}

function shelter(T,make){
  const group=new T.Group(),base=sculpture(T),ivory=0xf8fbff
  base.oval(0,1,0,57,57,53,0x75aed4,5,0,30,14)
  const random=rng(230)
  for(let k=0;k<5;k++){
    const n=[17,16,13,10,6][k]
    for(let i=0;i<n;i++){
      const a0=TAU*(i+(k%2)*.5)/n
      const color=[ivory,0xe3f7ff,0xc3e9fc,0xfefeff,0xd2f3ff][floor(random()*5)]
      base.patch(6,5,(u,v,p,q)=>{
        const a=a0+(u*.94+.03)*TAU/n,b=(k+.016+v*.94)*.286
        const r=(p===0||q===0||p===6||q===5)?57.25:60.5
        return [cos(a)*r*cos(b),sin(b)*r,sin(a)*r*cos(b)*.94,color,5]
      },true)
    }
  }
  base.oval(0,58,0,13,4,13,ivory,5)
  // A barrel-vaulted tunnel with a warm amber window and a tiny porch lantern.
  base.patch(32,5,(u,v)=>{
    const a=PI*u
    return [cos(a)*26,8+sin(a)*24,35+v*35,ivory,5]
  })
  base.patch(32,5,(u,v)=>{
    const a=PI*u
    return [cos(a)*26*v,8+sin(a)*24*v,70.1,ivory,5]
  },true)
  for(const d of [-1,1])base.oval(d*21,6,58,5.2,11,15,ivory,5)
  base.oval(0,9,70,18,18,2,0x905059,0,0,28,12)
  base.oval(0,8,71.6,15.4,16.6,1.5,(x,y)=>y>.45?0xff8431:y>-.1?0xffb83a:0xffed97,3,0,24,14)
  for(let j=0;j<9;j++){
    const a=PI*(j+.5)/9
    base.oval(cos(a)*22,8+sin(a)*21,70,4.9,4.6,4.6,ivory,5,a,9,6)
  }
  base.tube(-35,29,-6,1.55,1.45,52,0x754054,0,12)
  base.oval(-35,82,-6,3,3,3,0xffce45,3)
  base.patch(18,5,(u,v)=>[-35+u*36,80-20*v-u*3+sin(u*7)*2,-6+sin(u*6)*3,0xff3441,0])
  base.oval(-23,70,-2,4,4,2,ivory,3)
  for(let i=0;i<9;i++)base.oval(30+random()*28,3,19+random()*21,7,5,8,ivory,5,0,9,6)
  make(base,group)
  return group
}

function killerWhale(T,make){
  const g=sculpture(T),ink=0x0a152b
  g.oval(11,0,0,65,24,24,ink,4,.04,32,16,(x,y,z)=>[x,y*(1+.39*x),z*(1+.39*x)])
  g.oval(23,-8,1,53,17,21,0xebfaff,4,0,26,14)
  g.oval(4,2,0,31,12,20,ink,4,-.11)
  for(const d of [-1,1]){
    g.oval(31,10,d*22.1,13,5.7,3.7,0xf3fbfc,4,.29)
    g.oval(52,5,d*20,2.4,2.4,1.8,0x070a18,3)
    g.oval(52.8,6,d*21,.9,.9,.98,0xe6fbff,3,0,7,4)
    g.oval(-7,-7,d*23,23,5,9,ink,4,.39,14,8,(x,y,z)=>[x,y,z-x*d])
    g.oval(-64,14,d*11,11,4.4,17,ink,4,-.34,16,7,(x,y,z)=>[x-z*d,y,z])
  }
  g.oval(-43,4,0,24,10,10,ink,4,-.42)
  g.oval(-16,28,0,12,23,5,ink,4,.43,14,10,(x,y,z)=>[x*(1-y*.67)-y*.37,y,z])
  return make(g)
}


// A single animated mesh for all 28 floes. Each ring forms a different
// stratum of the weathered ice, with a rolled rim of snow at the top.
function iceGeometry(T){
  const r=rng(252),pos=[],info=[],index=[]
  for(let i=0;i<28;i++){
    const n=11+floor(r()*4),big=i===home?1.12:1
    const rim=[]
    const points=Array.from({length:n},(_,k)=>{
      const angle=(k+.23*r())*TAU/n+i
      const x=cos(angle),z=sin(angle)
      return [Math.sign(x)*pow(abs(x),.84)*(71+10*r())*big,Math.sign(z)*pow(abs(z),.89)*(84+14*r())*big,r()]
    })
    for(let j=0;j<n;j++){
      const a=points[(j+n-1)%n],b=points[j],d=points[(j+1)%n]
      rim.push([mix(a[0],b[0],.83),mix(a[1],b[1],.83),b[2]],b,
        [mix(d[0],b[0],.83),mix(d[1],b[1],.83),b[2]])
    }
    const rings=[
      [-28,.92,0],[-15,.99,.07],[-7,1,.25],[-4,1.004,.6],[-1,.976,.88],[.5,.92,1],[.36,.84,1],[0,0,1]
    ]
    const count=rim.length,base=pos.length/3
    for(let j=0;j<rings.length;j++)for(let k=0;k<count;k++){
      const [x,z,w]=rim[k],[y,m,snow]=rings[j]
      const g=j===2||j===3?w*2.5:0
      const f=m+(j===5||j===6?(w-.5)*.028:0)
      pos.push(x*f,y+g,z*f);info.push(i,snow,m,w)
      const id=base+j*count+k,next=base+j*count+(k+1)%count
      if(j<rings.length-1)index.push(id,id+count,next,next,id+count,next+count)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('info',new T.Float32BufferAttribute(info,4))
  geo.setIndex(index);geo.computeVertexNormals()
  return geo
}
const iceVert=`
  uniform vec4 tiles[28];
  attribute vec4 info;
  varying vec4 detail;
  varying vec3 N,P;
  varying float mode;
  void main(){
    vec4 f=tiles[int(info.x+.5)];
    P=position;N=normal;
    if(f.y<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    mode=f.w;detail=info;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(P+f.xyz,1.);
  }
`
const iceFrag=`
  uniform sampler2D noiseMap,fracture;
  uniform float cold,t;
  varying vec4 detail;
  varying vec3 N,P;
  varying float mode;
  void main(){
    float i=floor(detail.x+.5),snow=detail.y;
    vec2 coord=P.xz+vec2(782.,463.)*i;
    vec3 n=texture2D(noiseMap,coord*.00019).rgb;
    vec3 grain=texture2D(noiseMap,coord*.0031).rgb;
    float flurry=n.r*.37+n.g*.26+grain.b*.2+grain.r*.17;
    vec3 norm=normalize(N);
    float edge=detail.z;
    float light=clamp(dot(norm,vec3(.62,.58,-.48)),0.,1.);
    vec3 color=mix(vec3(.09,.45,.75),vec3(.30,.92,1.),snow+.28*light);
    float lines=texture2D(noiseMap,(P.xz+.19*P.y)*.0019).r;
    color+=(lines-.5)*.10+detail.w*vec3(.036,.072,.077);
    color+=vec3(.04,.09,.15)*smoothstep(.67,.8,lines);
    color+=vec3(.22,.12,.06)*light*light;
    vec3 top=mix(vec3(.58,.82,.96),vec3(.93,1.,1.),smoothstep(.24,.83,flurry));
    top+=vec3(.08,.035,.01)*(clamp((P.x-P.z+120.)/230.,0.,1.));
    top+=smoothstep(.80,.96,grain.x)*.075;
    top=mix(top,vec3(1.,.99,.97),smoothstep(.73,.94,edge)*.92);
    if(mode>.5&&mode<1.5){
      vec2 uv=P.xz/vec2(184.,213.)+.5;
      vec2 q=(uv+vec2(mod(i,4.),mod(floor(i/4.),4.)))*.25;
      vec4 crack=texture2D(fracture,q);
      top=mix(top,vec3(.055,.37,.60),max(0.,crack.r-crack.g));
      top+=crack.g*vec3(.23,.28,.3);
    }
    color=mix(color,top,smoothstep(.65,.965,snow));
    if(cold>.0)color=mix(color,vec3(.36,.98,.94),.34+.18*sin(length(coord*.03)-t*3.));
    if(mode>1.5)color=mix(color,vec3(1.,.11,.2),.35+.09*sin(t*18.)+smoothstep(.72,.95,edge)*.47);
    gl_FragColor=vec4(color,1.);
  }
`
const waterVert=`
  varying vec3 world;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`
const waterFrag=`
  varying vec3 world;
  uniform vec4 tiles[28];
  uniform sampler2D noiseMap,mirror;
  uniform float t,cold;
  void main(){
    vec2 p=world.xz;
    vec2 uv=vec2(.5+p.x/1280.,.5+p.y/1440.);
    vec2 q=p*vec2(.00017,.00039);
    vec3 n=texture2D(noiseMap,q+vec2(t*.015,t*.012)).rgb;
    vec3 k=texture2D(noiseMap,vec2(-q.x,q.y*1.6)*.58-t*.009).rgb;
    vec3 r=texture2D(noiseMap,q*2.75-t*.023+.007*n.rb).rgb;
    vec2 wave=(n.gb-.5)*.76+(k.gr-.5)*.62+(r.bg-.5)*.27;
    float depth=clamp((p.y+426.)*.00094,0.,1.);
    vec2 distortion=wave*vec2(.017,.049)*(depth+.56);
    vec3 refl=texture2D(mirror,clamp(uv+distortion,.002,.998)).rgb;
    vec3 col=mix(vec3(.13,.67,.81),vec3(.018,.14,.34),sqrt(depth));
    col+=vec3(.015,.18,.21)*(n.r*.29+k.r*.4+r.r*.21-.48);
    float fresnel=.18+.55*exp(-depth*9.);
    col=mix(col,refl*vec3(.72,.91,1.),fresnel);
    float path=exp(-pow(abs((p.x-272.)/(115.+depth*173.)),2.));
    vec3 sparkle=vec3(1.,.64,.28)*path*exp(-depth*4.);
    col+=sparkle*(.94+wave.x*.39);
    col+=sparkle*smoothstep(.30,.58,wave.y)*1.35;
    float glint=smoothstep(.46,.73,wave.y+.12*(r.r-.4));
    col+=glint*vec3(.33,.55,.73)*(.36+.6*path);
    float x=clamp(floor((p.x+522.)/174.+.5),0.,6.);
    float z=clamp(floor((p.y+240.)/244.+.5),0.,3.);
    int i=int(z*7.+x+.5);
    vec4 tile=tiles[i];
    vec2 dst=p-vec2(tile.x,tile.z);
    float dist=length(dst/vec2(77.,93.))*(i==24?.885:1.);
    if(tile.y>0.){
      float coast=dist+.11*wave.x+.045*sin(7.*atan(dst.y,dst.x)+float(i));
      float shadow=length((dst-vec2(-11.,19.))/vec2(86.,99.));
      col*=1.-.47*(1.-smoothstep(.82,1.11,shadow));
      col+=vec3(.03,.29,.37)*(1.-smoothstep(.85,1.32,coast));
      col+=vec3(.44,.73,.72)*smoothstep(.34,.78,n.g)*exp(-abs(coast-1.025)*29.);
      col+=vec3(.15,.32,.32)*smoothstep(.2,.72,r.r)*exp(-abs(coast-1.135)*54.);
    }else{
      col*=.62+.38*smoothstep(.63,1.07,dist);
      col+=vec3(.35,.77,.92)*exp(-abs(dist-.78-wave.x*.05)*40.)*(.16+.7*r.r);
    }
    col+=vec3(.005,.16,.15)*cold;
    gl_FragColor=vec4(col,1.);
  }
`

function ledges(T,make){
  const r=rng(290),crag=sculpture(T)
  function shard(x,z,w,h,d,lean){
    const n=5+floor(r()*4),ang=r()*TAU
    const poly=Array.from({length:n},(_,i)=>{
      const a=ang+TAU*i/n
      return [cos(a)*w*(.84+r()*.23),sin(a)*d*(.86+r()*.25),h*(.59+r()*.46)]
    })
    for(let i=0;i<n;i++){
      const a=poly[i],b=poly[(i+1)%n]
      const blue=[0x71c4ee,0x5696db,0x94deeb,0x7cc5e4][floor(r()*4)]
      crag.patch(1,3,(u,v,p,j)=>{
        const [px,pz,py]=u?b:a
        const width=[1,.84,.8,0][j]
        return [x+px*width+lean*min(1,v*2),[-5,py-2,py,h*1.1][j],z+pz*width,j<2?blue:0xfffcf4,5]
      },true)
    }
  }
  for(const [x,z,w,h,d] of [[-585,-402,83,47,42],[-484,-417,67,19,28],[490,-409,89,27,38],[570,-394,88,70,40],[651,-353,72,45,49],[-664,326,67,54,80],[662,132,52,36,68],[-588,739,120,33,55],[604,739,170,47,69]]){
    shard(x,z,w,h,d,8)
    for(let i=0;i<5;i++)shard(x+w*(r()-.5)*1.91,z+(r()-.2)*d,w*(.1+r()*.32),h*(.29+r()*.8),d*r()*.77,r()*9)
  }
  for(let i=0;i<72;i++){
    const x=r()*1330-665,z=r()*1140-423
    const near=Math.round((z-firstZ)/row)*row+firstZ
    if(abs(z-near)<92&&abs(x)<606)continue
    const s=4+r()*12
    shard(x,z,s,2+r()*4,s*.73,0)
  }
  // A tiny striped beacon on the far shore gives the archipelago scale.
  const x=-426,z=-406
  shard(x,z,60,14,31,0)
  for(let j=0;j<5;j++)crag.tube(x,10+j*9,z,11-j,10-j,9,j%2?0xd92542:0xfff6e8,0,14)
  crag.tube(x,55,z,10,10,3,0x21314e,0,14)
  crag.tube(x,58,z,6,6,8,0xffdf79,3,12)
  crag.tube(x,66,z,9,.3,7,0xbb2639,0,14)
  crag.tube(x,70,z,.9,.7,9,0x263355,0,8)
  for(const side of [-1,1])crag.tube(x+side*5,57,z+2,.8,.8,9,0x4b3b48,0,6)
  crag.oval(x,37,z+8,1.9,3.1,1.2,0x2d2d47,0,0,8,5)
  make(crag)
}


function glimmer(c,x,y,r){
  c.save();c.translate(x,y)
  c.beginPath();c.moveTo(0,-r)
  for(let j=0;j<4;j++){c.quadraticCurveTo(r*.08,-r*.08,r,0);c.rotate(PI/2)}
  c.fillStyle='#fffce2';c.fill();c.restore()
}
function overlay(c,s,view,tiles){
  const t=s.t
  c.save()
  for(let i=0;i<28;i++){
    const v=tiles[i],x=v.x+640,y=v.z*tilt+360
    if(v.y<0&&s.floes[i]>1){
      c.beginPath();c.ellipse(x,y,47,24,0,-PI/2,-PI/2+TAU*(5.4-s.floes[i])/4.4)
      c.lineWidth=2.6;c.strokeStyle='#acfcff';c.stroke()
    }
    if(s.warn&&s.attack===i){
      c.beginPath();c.ellipse(x,y-v.y*lift,79,46,0,-.8,PI+.8)
      c.lineWidth=3+sin(t*17);c.strokeStyle='#ff3348';c.stroke()
      circle(c,x+54,y-62,15,'#dc253f','#fffcea',2)
      label(c,'!',x+54,y-62,22)
    }
    if(s.chicks.includes(i)){
      const h=y-v.y*lift
      glow(c,x+32,h-54,13,'#ffbb35de');glimmer(c,x+32,h-54,5.6+sin(t*4+i)*2.7)
      glimmer(c,x-32,h-45,4.2+cos(t*3+i)*2.3)
    }
  }
  glow(c,214,103,19+sin(t*2)*5,'#ffb849bb')
  glimmer(c,214,103,3+sin(t*2))
  for(let i=0;i<87;i++){
    const x=(i*473+t*(12+i%8))%1310-15,y=(i*143+t*(11+i%17))%740-10
    circle(c,x,y,.4+i%4*.42,'#ffffff95')
  }
  if(!view.cover){
    rect(c,22,17,349,43,ink,21)
    label(c,s.n+' / 10 HOME',91,39,18,'#ffdf8e')
    line(c,157,28,157,50,'#657995',1)
    label(c,'FIELD '+s.stage+' / 2',219,39,16,'#eff9ff')
    line(c,282,28,282,50,'#657995',1)
    label(c,Math.ceil(s.left)+'s',326,39,19,s.left<12?'#ff718d':'#ffffff')
    for(const [i,p] of s.p.entries()){
      const x=i?1005:24
      rect(c,x,662,251,39,ink,19)
      label(c,i?s.solo?'AI':'P2':'P1',x+26,682,16,palette[i])
      label(c,'FREEZE',x+85,682,15,'#deeaff')
      rect(c,x+129,678,103,8,'#37486e',4)
      rect(c,x+129,678,103*(1-p.freeze/10),8,palette[i],4)
    }
    let msg=''
    if(s.exit)msg=s.stage===1?'Five safe!   Next ice field…':'Everyone is home!'
    else if(s.sun)msg='Frozen   •   '+s.sun.toFixed(1)+'s'
    else if(s.warn)msg='Orca!   Leave the red floe'
    else if(t<7)msg='Hop to a chick and lead it home'
    if(msg){
      const w=34+msg.length*9
      rect(c,640-w/2,662,w,39,s.warn?'#c11f42':ink,19)
      label(c,msg,640,682,17,'#fff8e8')
    }
    for(const e of s.events){
      const a=t-e.t,tile=tiles[e.pos],u=640+tile.x+(e.i?35:-35),v=360+tile.z*tilt-95-51*a
      c.save();c.globalAlpha=clamp(2-2*a,0,1)
      rect(c,u-35,v-13,70,26,ink,13)
      label(c,e.points>0?'+'+e.points:'−3s',u,v,16,e.points>0?'#fff399':'#ff7889')
      c.restore()
    }
  }
  c.restore()
}

export function createScene(T,renderer){
  const scene=new T.Scene()
  scene.background=new T.Color(0x387696)
  function cameraFrom(side){
    const lens=new T.OrthographicCamera(-640,640,360,-360,1,6000)
    lens.position.set(0,side*3000*tilt,3000*lift);lens.lookAt(0,0,0)
    return lens
  }
  const camera=cameraFrom(1),reflected=cameraFrom(-1)
  const tiles=Array.from({length:28},()=>new T.Vector4())
  const mirror=new T.WebGLRenderTarget(544,306,{depthBuffer:true})
  const uniforms={tiles:{value:tiles},noiseMap:{value:grainMap(T)},fracture:{value:fractures(T)},t:{value:0},cold:{value:0},mirror:{value:mirror.texture}}
  function shader(vertexShader,fragmentShader){
    return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
  }
  const paint=shader(paintedVert,paintedFrag)
  function make(g,parent=scene){
    const m=new T.Mesh(g.done(),paint)
    parent.add(m);return m
  }
  const sky=skyMap(T);sky.colorSpace=T.SRGBColorSpace
  const skyMesh=new T.Mesh(new T.PlaneGeometry(1280,170/lift),new T.MeshBasicMaterial({map:sky,side:T.DoubleSide}))
  skyMesh.position.set(0,85/lift,-426);scene.add(skyMesh)
  const ocean=new T.Mesh(new T.PlaneGeometry(1300,1170),shader(waterVert,waterFrag))
  ocean.rotation.x=-PI/2;ocean.position.z=158;scene.add(ocean)
  const floes=new T.Mesh(iceGeometry(T),shader(iceVert,iceFrag))
  floes.frustumCulled=false;scene.add(floes)
  ledges(T,make)
  const whale=killerWhale(T,make)
  const igloo=shelter(T,make);scene.add(igloo)
  const parents=[penguin(T,make,0),penguin(T,make,1)]
  const chicks=Array.from({length:5},()=>penguin(T,make,-1))
  for(const bird of [...parents,...chicks])scene.add(bird.root)
  // On a 306 px reflection pass the chicks are smaller than the wave
  // displacement and mostly concealed by the ice shelf.
  camera.layers.enable(1)
  for(const chick of chicks)chick.root.traverse(o=>o.layers.set(1))
  const shadowTex=texture(T,128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [p,col] of [[0,'#0c2859e4'],[.5,'#13468097'],[.8,'#407eb349'],[1,'#5688ba00']])g.addColorStop(p,col)
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  shadowTex.colorSpace=T.SRGBColorSpace
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),18)
  shadows.frustumCulled=false;scene.add(shadows)
  const dummy=new T.Object3D()
  function shadow(x,y,z,w,d){
    dummy.position.set(x,y+.9,z)
    dummy.scale.set(w,1,d);dummy.updateMatrix()
    shadows.setMatrixAt(shadows.count++,dummy.matrix)
  }
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xdffaff}),39)
  spray.frustumCulled=false;scene.add(spray)
  function draw(s,view,c){
    const t=s.t
    uniforms.t.value=t
    uniforms.cold.value=min(1,s.sun*3.5)
    for(let j=0;j<28;j++){
      const status=s.floes[j],good=s.sun>0||status===0||status===1
      const x=(j%7-3)*spacing+sin(j*3.7+t*.83)*5
      const z=floor(j/7)*row+firstZ+sin(j*4+t)*5.4
      const h=good?18+1.6*sin(j+1.74*t):-36
      const mode=s.warn&&s.attack===j?2:status===1&&!s.sun?1:0
      tiles[j].set(x,h,z,mode)
    }
    shadows.count=0
    const h=tiles[home]
    igloo.position.set(h.x,h.y,h.z-16)
    shadow(h.x-9,h.y,h.z-11,74,71)
    let count=0
    for(const j of s.chicks){
      const v=tiles[j],direction=j%7<3?1:-1
      const pulse=max(0,sin(t*2.1+j*24.1))**22
      chicks[count++].pose(t,direction,pulse*.29,j,.78,v.x,v.y+3+pulse*4.5,v.z+13,0)
      shadow(v.x-8,v.y,v.z+11,39,32)
    }
    const both=s.p[0].pos===s.p[1].pos
    for(const [i,p] of s.p.entries()){
      const a=tiles[p.from],b=tiles[p.pos],phase=1-p.wait/p.span
      const air=sin(phase*PI),dir=p.face
      const x=mix(a.x,b.x,phase)+(both?(i?38:-38)*phase:0)
      const z=mix(a.z+(p.from===home?71:25),b.z+(p.pos===home?71:25),phase)
      const y=mix(max(17,a.y),max(15,b.y),phase)
      const plane=phase<.5?a:b
      if(plane.y>0)shadow(x-8,plane.y,z-2,49-air*10,35-air*9)
      const leap=abs(p.pos-p.from)===2||abs(p.pos-p.from)===14
      parents[i].pose(t,dir,air,3+i,1.04,x,y+4+air*(leap?76:49),z,Math.sign(b.x-a.x))
      for(let j=0;j<p.bag.length&&count<5;j++){
        const f=max(0,phase-.18*(j+1)*air),hop=sin(f*PI)
        const xx=mix(a.x,b.x,f)-dir*(41+j*29)
        const zz=mix(a.z,b.z,f)+41+j*5
        chicks[count++].pose(t,dir,hop,j,.45,xx,y+3+hop*32,zz,dir)
        if(plane.y>0)shadow(xx,plane.y,zz,16,14)
      }
    }
    while(count<5)chicks[count++].root.visible=false
    shadows.instanceMatrix.needsUpdate=true
    spray.count=0
    whale.visible=!s.sun
    if(s.splash&&s.attack>=0){
      const v=tiles[s.attack],u=1-s.splash/.87
      whale.position.set(v.x+(u-.5)*88,10+101*sin(u*PI),v.z)
      whale.rotation.z=(.5-u)*2.1
      for(let j=0;j<39;j++){
        const p=(u*1.12+j*.035)%1
        dummy.position.set(v.x+110*p*cos(j*7.4),sin(PI*p)*(27+j%10*6),v.z+85*p*sin(j*7.4))
        dummy.scale.setScalar((1-p)*(2+j%6));dummy.updateMatrix()
        spray.setMatrixAt(spray.count++,dummy.matrix)
      }
      spray.instanceMatrix.needsUpdate=true
    }else{
      whale.position.set((484+t*78)%1490-745,2+5*sin(t*2.3),firstZ+1.5*row+6+sin(t)*10)
      whale.rotation.z=.12*sin(t*2)
    }
    const before=renderer.getRenderTarget()
    ocean.visible=false;shadows.visible=false
    renderer.setRenderTarget(mirror)
    renderer.render(scene,reflected)
    renderer.setRenderTarget(before)
    ocean.visible=true;shadows.visible=true
    renderer.render(scene,camera)
    overlay(c,s,view,tiles)
  }
  return {scene,draw,dispose(){mirror.dispose()}}
}
