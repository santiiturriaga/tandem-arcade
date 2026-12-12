import { TAU, mix, rng, clamp, glow, line, circle, rect, label } from '../lib/kit.js'
import {jumpWindow,spikeMessage,volleyEffects} from '../games/volley.js'

const {sin,cos,PI,abs,sqrt,hypot,min,max,floor,pow}=Math
const tilt=.24,lift=sqrt(1-tilt*tilt),zAt=y=>(y-360)/tilt
const sand=598,net=418,colors=['#63f6ff','#ff8899'],navy='#352039eb'
const team=[0x1ad4e6,0xff446b],accent=[0x087798,0xc72053],cream=0xfff3ce
const sun=832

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
  function box(x,y,z,w,h,d,col,kind=0,r=0){
    const e=[w*.5,h*.5,d*.5],radius=min(r,...e)
    const n=radius?3:1
    for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
      const a=(axis+1)%3,b=(axis+2)%3
      patch(n,n,(u,v,i,j)=>{
        const delta=[0,0,0]
        delta[axis]=e[axis]*side
        delta[a]=[-e[a],-e[a]+radius,e[a]-radius,e[a]][i]
        delta[b]=[-e[b],-e[b]+radius,e[b]-radius,e[b]][j]
        if(!radius){delta[a]=e[a]*(u*2-1);delta[b]=e[b]*(v*2-1)}
        else{
          const inner=delta.map((s,k)=>clamp(s,-e[k]+radius,e[k]-radius))
          const L=hypot(...delta.map((p,k)=>inner[k]-p))||1
          for(let k=0;k<3;k++)delta[k]=inner[k]+(delta[k]-inner[k])*radius/L
        }
        return [x+delta[0],y+delta[1],z+delta[2],col,kind]
      },side<0)
    }
  }
  function rope(path,r,color,kind=0,n=9,m=6){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    const frames=curve.computeFrenetFrames(n,false)
    patch(m,n,(u,v,i,j)=>{
      const p=curve.getPointAt(v),w=typeof r==='function'?r(v):r
      p.addScaledVector(frames.normals[j],cos(u*TAU)*w)
      p.addScaledVector(frames.binormals[j],sin(u*TAU)*w)
      return [p.x,p.y,p.z,typeof color==='function'?color(v):color,kind]
    })
  }
  return {patch,oval,tube,box,rope,done}
}


function canvasMap(T,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

function dusk(T){
  return canvasMap(T,2560,666,c=>{
    c.scale(2,2)
    const r=rng(455)
    const base=c.createLinearGradient(0,0,0,333)
    for(const [p,col] of [[0,'#4b397e'],[.16,'#885599'],[.4,'#ed7586'],[.76,'#ffaa63'],[1,'#ffcd74']])base.addColorStop(p,col)
    rect(c,0,0,1280,333,base)
    c.globalCompositeOperation='screen'
    glow(c,sun,290,445,'#ffb347bb')
    for(let i=0;i<30;i++){
      const x=r()*1450-75
      c.beginPath();c.moveTo(sun,281);c.lineTo(x,0);c.lineTo(x+25+r()*94,0);c.fillStyle='#ffaf7909';c.fill()
    }
    c.globalCompositeOperation='source-over'
    // Banks of sculpted cumulus, with warm rims along their undersides.
    function cloud(x,y,w,h,pink){
      const top=pink?'#b95484':'#76477f',edge=pink?'#ffce98':'#fa8b78'
      const spots=[]
      for(let i=0;i<36;i++){
        const u=r()*2-1,l=sqrt(1-u*u)
        const radius=(.13+.36*r())*l*h
        spots.push([x+w*u,y-l*h*r()*.38,radius*(1+r()),radius])
      }
      spots.push([x,y,w,h*.22])
      for(let k=0;k<2;k++){
        const grad=c.createLinearGradient(x,y-h,x,y+h*.33)
        grad.addColorStop(0,top);grad.addColorStop(.6,pink?'#e97686':'#ad5085');grad.addColorStop(1,edge)
        c.fillStyle=k?grad:edge;c.beginPath()
        for(const [cx,cy,a,b] of spots){
          c.moveTo(cx+a,cy)
          c.ellipse(cx,cy+(k?0:2.2),a,b,0,0,TAU)
        }
        c.fill()
      }
    }
    c.globalAlpha=.45
    for(const p of [[90,92,205,89],[331,89,103,28],[572,33,155,38],[1137,68,258,69],[46,215,197,61],[295,157,137,32],[424,207,144,18],[691,146,105,16],[1004,172,152,35],[1193,236,185,49]])cloud(...p,p[1]>110)
    c.globalAlpha=1
    for(let i=0;i<53;i++){
      const x=r()*1430-75,y=25+r()*280
      c.beginPath();c.ellipse(x,y,7+r()*90,.45+r()*1.2,-.02,0,TAU)
      c.fillStyle='#ffd79e4d';c.fill()
    }
    glow(c,sun,262,276,'#ffb044b0')
    glow(c,sun,262,160,'#ffc258c4')
    const g=c.createLinearGradient(0,174,0,333)
    g.addColorStop(0,'#fffbea');g.addColorStop(.8,'#fff8a3');g.addColorStop(1,'#ffca5e')
    circle(c,sun,253,85,g)
    for(let i=0;i<6;i++){
      const y=269+i*10
      c.beginPath();c.ellipse(sun+sin(i*7)*39,y,84,1+i*.22,0,0,TAU);c.fillStyle='#ffb66373';c.fill()
    }
    // Layers of distant basalt peaks, softened with salt haze.
    const ridge=(profile,top,bottom)=>{
      const g=c.createLinearGradient(0,167,0,322)
      g.addColorStop(0,top);g.addColorStop(1,bottom)
      c.beginPath();c.moveTo(profile[0][0],345)
      for(let j=1;j<profile.length;j++){
        const [a,b]=profile[j-1],[x,y]=profile[j]
        for(let i=a;i<x;i+=2)c.lineTo(i,mix(b,y,(i-a)/(x-a))+sin(i*.14)*1.8+sin(i*.036)*5+r()*3)
      }
      c.lineTo(profile.at(-1)[0],345);c.closePath();c.fillStyle=g;c.fill()
    }
    ridge([[0,158],[89,114],[240,240],[279,211],[371,291],[478,222],[520,252],[561,240],[635,300],[704,297],[798,341]],'#a75785','#f69177')
    ridge([[862,335],[960,283],[992,299],[1084,222],[1125,242],[1224,142],[1281,170]],'#914485','#de7474')
    ridge([[0,206],[136,136],[224,204],[253,190],[397,296],[460,283],[544,327]],'#55336f','#a45171')
    ridge([[950,336],[1041,294],[1084,277],[1120,247],[1154,262],[1241,203],[1281,208]],'#593575','#ad4864')
    glow(c,sun,285,207,'#ffd37a9a')
    for(let i=0;i<1470;i++){
      const x=r()*1280,y=r()*326
      circle(c,x,y,.65*r(),'#ffe1be17')
    }
  })
}

const coastVert=`
  varying vec3 p;
  void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    p=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`
const coastFrag=`
  uniform sampler2D grain;
  uniform float time;
  varying vec3 p;
  void main(){
    vec2 q=vec2(p.x,360.+p.z*.24);
    vec2 dir=vec2(.21,.48);
    vec3 a=texture2D(grain,q*.0038).rgb;
    vec3 b=texture2D(grain,q*.00024).rgb;
    vec3 c=texture2D(grain,q*.000049).rgb;
    float shoreline=481.+sin(q.x*.022+time)*4.2+sin(q.x*.007-time*.78)*9.+3.*sin(q.x*.044+time*.57)+2.*b.r;
    float tide=q.y-shoreline+sin(.99*time)*8.;
    float light=exp(-pow(abs(q.x-832.)/287.,2.));
    vec3 sand=mix(vec3(1.,.77,.49),vec3(.87,.40,.28),clamp((q.y-526.)/290.,0.,1.));
    sand+=.07*b.r+.06*c.g+.088*(a.g-.42)-.054;
    sand+=.044*light;
    sand+=.07*smoothstep(.81,.87,a.b)-.107*smoothstep(.85,.91,a.r);
    sand*=.88+.12*smoothstep(-6.,32.,tide);
    if(tide>11.){
      gl_FragColor=vec4(sand,1.);return;
    }
    float u=clamp((q.y-319.)/174.,0.,1.);
    vec2 pos=q*vec2(.000134,.00108);
    vec3 h=texture2D(grain,pos+time*vec2(.009,-.016)).rgb;
    vec3 g=texture2D(grain,pos*.46+time*vec2(-.004,-.007)).rgb;
    vec3 k=texture2D(grain,pos*1.9+.003*h.r-time*.019).rgb;
    float d=h.r*.4+g.g*.44+.16*k.r;
    vec3 water=mix(vec3(.31,.21,.48),vec3(.03,.51,.65),smoothstep(0.,.71,u));
    water=mix(water,vec3(.19,.81,.73),smoothstep(.55,1.,u));
    water+=.36*(d-.47);
    float shimmer=exp(-pow(abs((q.x-832.+(h.r-.5)*81.)/(94.+185.*u)),2.));
    water=mix(water,vec3(1.,.42,.24),shimmer*.83*(1.-u*.88));
    water+=pow(d,4.)*shimmer*vec3(4.5,2.9,1.3);
    water+=vec3(.54,.53,.49)*smoothstep(.68,.8,h.g*.66+k.b*.34);
    water+=vec3(1.,.78,.24)*smoothstep(.54,.72,d)*shimmer;
    water+=vec3(.35,.09,.08)*exp(-u*22.);
    // Ripples break up the reflections from the pier, hull and island.
    float x=q.x+14.*(h.r-.5)+12.*(g.b-.5);
    float pier=(1.-smoothstep(351.,427.,x))*exp(-max(0.,q.y-393.)*.029);
    float post=pow(.5+.5*cos((x-36.)*.2327),6.);
    float porch=pow(.5+.5*sin((x-121.)*.18),2.);
    water=mix(water,vec3(.21,.086,.23),pier*(.28+.44*post));
    water+=pier*porch*vec3(.69,.25,.056)*smoothstep(.44,.62,d);
    float aBoat=x-967.-56.*sin(time*.105);
    float boatReflection=exp(-abs(aBoat)/23.-max(0.,q.y-371.)*.042)*step(366.,q.y);
    water=mix(water,vec3(.77,.17,.25),boatReflection*.82);
    water+=vec3(.55,.42,.29)*exp(-abs(q.y-372.-h.r*3.)*.65)*exp(-abs(aBoat)/51.);
    water*=1.-.34*smoothstep(983.,1135.,x)*exp(-max(0.,q.y-354.)*.032);
    float ripple=sin(.16*tide+time*2.4+d*5.0);
    water+=vec3(.06,.12,.12)*ripple*smoothstep(.36,1.,u);
    float boundary=tide+(a.r-.5)*2.+5.*b.r;
    float rim=1.-smoothstep(1.4,5.2,abs(boundary));
    float foam=clamp(.97*rim+smoothstep(.6,.86,b.g*.6+h.r*.4)*smoothstep(-22.,2.,boundary),0.,1.);
    vec3 col=mix(water,sand,smoothstep(-12.,4.,boundary));
    col=mix(col,vec3(1.,.98,.83),foam);
    gl_FragColor=vec4(col,1.);
  }
`

function varnish(T,grain){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:{value:grain}},
    vertexShader:`
      attribute vec3 paint;
      attribute float finish;
      varying vec3 N,C,P;
      varying float mode;
      void main(){
        N=normalMatrix*normal;C=paint;P=position;mode=finish;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      varying vec3 N,C,P;
      varying float mode;
      void main(){
        vec3 n=normalize(N);
        if(n.z<0.)n=-n;
        float key=max(0.,dot(n,normalize(vec3(.58,.75,.4))));
        float fill=max(0.,dot(n,normalize(vec3(-.6,.59,.26))));
        float edge=pow(max(0.,1.-n.z),2.);
        float rim=pow(max(0.,dot(n,normalize(vec3(.56,.61,-.15)))),3.);
        float spec=max(0.,dot(n,normalize(vec3(.37,.49,.84))));
        vec3 tint=C;
        float noise=texture2D(grain,(P.xy+P.z*.24)*.0037).g;
        tint+=(noise-.5)*.037;
        vec3 col=tint*(vec3(.65,.51,.62)+key*vec3(.38,.38,.26)+fill*vec3(.20,.24,.31)+.11*n.z);
        col+=edge*vec3(.06,.01,.077)+rim*vec3(.45,.21,.062);
        col+=vec3(.075,.043,.026)*pow(spec,7.);
        if(mode>.5&&mode<1.5)col+=pow(spec,32.)*vec3(.41,.35,.21)+.053*smoothstep(.72,.86,noise);
        if(mode>1.5&&mode<2.5)col=C;
        if(mode>2.5&&mode<3.5)col=mix(col,vec3(.96,.37,.34),.15);
        if(mode>3.5&&mode<4.5)col*=.73;
        gl_FragColor=vec4(col,1.);
      }`
  })
}


function shoreline(T,make){
  const r=rng(820),islands=sculpture(T),court=sculpture(T)
  const trunk=0x532939,pine=0x143746
  // A bent trunk and split fan leaves. Every leaflet folds on its midrib.
  function palm(x,y,h,bend,width,near){
    const z=zAt(y),k=h/340,hx=x+bend
    const stem=near?trunk:0x61334e
    islands.rope([[x,0,z],[x+bend*.06,h*.34,z-6],[x+bend*.28,h*.65,z],[hx,h,z]],v=>(18-10*v)*k,v=>floor(v*28)%2===0?stem:0x44253b,near?4:3,37,9)
    for(let j=0;j<11;j++){
      const a=j*2.4+.3,rad=(.72+r()*.47)*width
      const dx=cos(a)*rad,dz=sin(a)*rad*.71,down=rad*(j%3===0?.69:.2+r()*.32),up=(j%4===0?.71:.43)*rad
      const leaf=[0x174750,0x21725b,0x1a594f,0x37985b][j%4]
      const q=u=>[hx+u*dx,h+up*sin(u*2.72)-down*u*u,z+dz*u]
      islands.rope([q(0),q(.37),q(.68),q(1)],v=>(.012-.009*v)*rad,leaf,near?4:3,9,4)
      const num=near?17:8
      for(let l=0;l<num;l++)for(const side of [-1,1]){
        const v=(l+.28)/num,R=rad*(.085+.11*sin(PI*v))*(1-v*.33)
        islands.patch(2,3,(u,w)=>{
          const [x,y,z]=q(v+u/num*.83)
          const across=R*.72*w*side
          const tip=w*(.055+.105*v)*rad
          return [x-sin(a)*across+cos(a)*tip,y-R*w*w*.86+sin(u*PI)*.019*rad,z+cos(a)*across+sin(a)*tip,leaf,near?4:3]
        })
      }
    }
    for(let j=0;j<4;j++)islands.oval(hx+cos(j*3)*12*k,h-k*(15+r()*12),z+k*(9+j*5),11*k,15*k,11*k,0x734124,4,-.57+j*.2,9,5)
  }
  for(const [x,y,w] of [[108,358,227],[1185,345,178]]){
    const z=zAt(y)
    islands.oval(x,0,z,w,26,75,0x51374a,3,0,32,8)
    for(let i=0;i<38;i++){
      const s=7+r()*24
      islands.oval(x+(r()-.5)*1.84*w,r()*12+14,z-20+r()*40,s,s*.74,s,r()>.5?0x264e53:0x233751,3,0,8,5)
    }
  }
  palm(154,353,115,24,62,false);palm(229,354,83,-24,51,false)
  palm(1142,340,92,-17,55,false);palm(1089,343,70,16,39,false)
  palm(-3,513,368,62,176,true);palm(1288,504,333,-68,155,true)
  palm(1320,491,239,-120,105,true)
  // A stilt resort with illuminated verandas, rope lights and thatched roofs.
  const timber=0x5c2942
  for(const [x,y,w] of [[140,387,102],[244,392,89],[333,379,67]]){
    const z=zAt(y),d=w*.43
    islands.box(x,22,z,w,5,d*2,0x713846,3)
    for(let i=-2;i<=2;i++){
      const u=x+i*w*.225
      islands.tube(u,-2,z+d,2.8,2.2,62,timber,3,7)
      if(i<2){
        islands.box(u+w*.105,40,z,w*.21,27,10,i%2?0xffbe59:0xff8347,2)
        islands.box(u+w*.105,40,z+6,2,29,2,timber,3)
      }
    }
    islands.box(x,33,z+d,w+6,3,3,timber,3)
    for(let i=0;i<12;i++)islands.box(x+(i/11-.5)*w,28,z+d,1.6,11,2,timber,3)
    islands.tube(x,54,z,w*.665,w*.16,w*.31,0x76354c,3,7)
    islands.tube(x,53,z,w*.676,w*.65,4,0xd5774f,3,7)
    for(let j=-14;j<=14;j++){
      const x0=j*w*.038
      islands.rope([[x+x0*.24,54+w*.31,z+5],[x+x0,56,z+sqrt(max(0,sq(w*.62)-sq(x0)))]],.64,r()>.5?0xa55748:0x693148,3,2,4)
    }
  }
  islands.box(223,14,zAt(396),387,5,21,timber,3)
  for(let j=0;j<15;j++)islands.tube(36+j*27,0,zAt(396),2.8,2.7,19,timber,3,8)
  for(let j=0;j<5;j++){
    const x=96+j*67,z=zAt(385)
    islands.rope([[x,60,z],[x+33,46,z],[x+67,57,z]],1.1,timber,3,9,4)
    for(let l=0;l<6;l++)islands.oval(x+l*11,58-12*sin(l/6*PI),z,2.4,3,2.1,0xffde89,2,0,7,5)
  }
  // Court markings are physical rope. The far post recedes slightly into
  // depth so the fine net is visible edge-on around the true x=640 plane.
  const rope=0xfff5d6
  for(const y of [552,636])court.box(640,.8,zAt(y),1204,2.6,11,rope,0,1)
  for(let d of [-1,1]){
    const x=640+d*600
    court.rope([[x-21*d,1,zAt(552)],[x-6*d,1,zAt(593)],[x+4*d,1,zAt(636)]],2.3,rope,0,8,5)
  }
  const front=zAt(sand),back=front-145,height=(sand-net)/lift
  for(let j=0;j<=12;j++){
    const x=640+j*3.2,z=mix(front,back,j/12)
    court.tube(x,0,z,.85,.85,height,0x642c48,0,5)
  }
  for(let j=0;j<=15;j++){
    const y=height*j/15
    court.rope([[640,y,front],[660,y,front-72],[678.4,y,back]],j===15?3.7:j===0?2.4:.83,j===15||!j?rope:0x672745,0,3,5)
  }
  for(let j=0;j<2;j++){
    const x=j?678.4:640,z=j?back:front,rad=j?5.6:10.8
    court.tube(x,0,z,rad,rad,height+6,0x123f67,1,17)
    court.tube(x,7,z,rad+.5,rad+.5,height-16,0x118399,0,17)
    for(let k=0;k<3;k++)court.tube(x,16+k*(height-39)*.5,z,rad+.9,rad+.9,7,rope,0,18)
    court.oval(x,height+6,z,rad,rad*.5,rad,rope,1,0,14,6)
  }
  court.tube(640,height,front,2,2,60,0x51213a,1,10)
  court.oval(640,height+60,front,4,4,4,0xffbd2f,1)
  const banner=sculpture(T)
  banner.patch(15,5,(u,v)=>[u*51,-u*10-v*(1-u)*26,5*sin(u*5),0xff2745,0])
  const flag=make(banner);flag.position.set(641,height+57,front)
  for(let j=0;j<166;j++){
    const x=r()*1280,y=499+r()*240
    if(y>554&&y<637&&x>48&&x<1232)continue
    const s=1+r()*3
    court.oval(x,.6,zAt(y),s,s*.36,s*.8,r()>.5?0xdc9460:0xffedc2,0,0,6,4)
  }
  // Satin leaves and starfish just outside the ropes.
  for(const d of [-1,1]){
    for(let j=0;j<22;j++){
      const x=640+d*(616+r()*57),y=702+r()*54,z=zAt(y),distance=32+r()*118,h=34+r()*95
      court.patch(4,8,(u,v)=>{
        const width=(u-.5)*64*sin(v*PI)
        return [x-d*distance*v+width,h*(v-.23*v*v)+width*.34+sin(PI*u)*7,z+width*.8,j%2?0x0b4151:0x19614b,4]
      })
    }
    for(let i=0;i<3;i++){
      const x=640+d*(351+r()*173),z=zAt(656+r()*51)
      for(let k=0;k<5;k++){
        const a=k*TAU/5+i
        court.oval(x+cos(a)*7,1.6,z+sin(a)*7,4,2,4,0xff6834,0,0,9,6,(x,y,z)=>[x+cos(a)*z,y,z+sin(a)*x])
      }
    }
  }
  make(islands);make(court)
  const gulls=[]
  for(let j=0;j<6;j++){
    const halves=[]
    for(const d of [-1,1]){
      const g=sculpture(T)
      g.patch(9,2,(u,v)=>[u*d*14,sin(u*PI)*3.8-v*2.8*(1-u),v*3,0x65355a,2])
      halves.push(make(g))
    }
    gulls.push(halves)
  }
  const hull=sculpture(T)
  hull.oval(0,2,0,39,7,12,0x572b49,3,0,21,7)
  hull.tube(0,1,0,1.1,1,86,0x6e2e4e,0,8)
  for(const d of [-1,1])hull.patch(6,5,(u,v)=>[d*(2+u*(1-v)*30),11+(d<0?69:54)*v,7*sin(u*PI),d<0?0xffefd1:0xff5646,3])
  const boat=make(hull)
  return (t)=>{
    for(let j=0;j<gulls.length;j++)for(let k=0;k<2;k++){
      const bird=gulls[j][k]
      bird.position.set(335+42*j+88*sin(.15*t),135+sin(j*3.8)*24+sin(t*1.06+j)*7,zAt(332))
      bird.rotation.z=(2*k-1)*(.18+.28*sin(3.4*t+j*2.5))
      bird.scale.setScalar(.5+(j%3)*.19)
    }
    flag.rotation.z=.08*sin(t*5);flag.scale.z=1+.46*sin(t*4.3)
    boat.position.set(967+56*sin(t*.105),2*sin(t*2),zAt(369+1.4*sin(t*1.2)))
    boat.rotation.z=.05*sin(t*2.47)
  }
}
const sq=x=>x*x


const cocoa=0x34192f
function pupils(T,make,head,crab){
  const g=sculpture(T)
  for(const d of [-1,1]){
    const x=d*(crab?18:15)
    g.oval(x,0,0,crab?7.2:5.9,crab?10.7:7.9,3.6,cocoa,2,0,18,12)
    g.oval(x,-2.5,2.6,4,4.2,1.1,0x593444,2,0,12,8)
    g.oval(x+1.3,3,3.2,2.1,2.23,.97,0xfffcf1,2,0,11,7)
    g.oval(x-1.2,-2.5,3.7,.92,1.1,.49,0xf6cba0,2,0,7,5)
  }
  return make(g,head)
}
function chick(T,make,i){
  const group=new T.Group(),actor=new T.Group(),head=new T.Group()
  group.add(actor);actor.add(head)
  const g=sculpture(T),fur=0xffde68,orange=0xff9219
  g.oval(0,35,0,32.5,31,26,team[i],0,0,26,16)
  g.oval(0,47,0,31,14,27,accent[i],0,0,21,10)
  g.oval(0,46,0,32,11,28,team[i],0,0,21,10)
  for(let j=-1;j<=1;j++)g.oval(-29,29+j*5,-9,14,7,6,fur,0,-.46+j*.23)
  // Embroidered white star on each team jersey.
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    g.patch(2,2,(u,v)=>[sin(a)*11*v+cos(a)*(u-.5)*(1-v)*11,31+cos(a)*11*v-sin(a)*(u-.5)*(1-v)*11,26.5,cream,2])
  }
  make(g,actor)
  const wings=[],feet=[]
  for(const d of [-1,1]){
    const wing=sculpture(T),shoe=sculpture(T)
    wing.oval(0,-12,0,11,20,12,0xffeaa6,0,0,16,9,(x,y,z)=>[x*(1+.17*y),y,z])
    for(let j=-1;j<=1;j++)wing.oval(j*5,-24,2,5.2,9-abs(j)*1.5,7,cream,0,j*.1,11,6)
    const arm=make(wing,actor);arm.position.set(d*28,46,8);wings.push(arm)
    shoe.oval(0,6,0,12.9,6.8,14,orange,0,0,16,8)
    for(let j=-1;j<=1;j++)shoe.oval(j*6.1,5,8+2*(j===0),6,4.8,8,0xffad23,0,0,11,6)
    const foot=make(shoe,group);foot.position.x=d*14;feet.push(foot)
  }
  const face=sculpture(T)
  face.oval(0,0,0,39,37,33,fur,0,0,35,19)
  face.oval(0,-6,5,38.8,29.5,31,0xfff1be,0,0,34,17)
  for(const d of [-1,1])face.oval(d*24,-9,28,7.7,4,2.3,0xff9284,0,d*.11,13,7)
  face.oval(0,-11,37,11.4,5.2,7.8,0xa83b14,0,0,16,9)
  face.oval(0,-12.4,38,10.3,4.1,7.8,0xff7112,0,0,15,8)
  face.oval(0,-8.4,37,12.8,5.4,9.6,0xffa316,0,0,20,11,(x,y,z)=>[x*(1-.17*z),y-.22*z,z])
  face.oval(0,20,0,40.5,11,33.3,accent[i],0,0,33,11)
  face.oval(0,21,0,41.1,9.2,34,team[i],0,0,33,11)
  face.oval(0,23,0,41.4,1.5,34.4,cream,0,0,32,6)
  for(let j=-1;j<=1;j++)face.oval(j*9-5,36-abs(j)*1.8,-1,6.6,14-abs(j),6,0xffbe38,0,.41-.37*j,13,9,(x,y,z)=>[x*(1-.43*y),y,z-y*.54])
  face.oval(-36,17,-3,8,8,9,accent[i],0,0,13,8)
  make(face,head)
  const ribbon=sculpture(T)
  for(const d of [-1,1])ribbon.patch(10,2,(u,v)=>[-u*(25+d*4),d*u*9+sin(u*4)*3-v*8,4*u,team[i],0])
  const tie=make(ribbon,head);tie.position.set(-34,20,-3)
  const eyes=pupils(T,make,head,false)
  function pose(s,b,t){
    const p=s.p[i],stride=sin(p.step)*min(1,abs(p.vx)*.005)
    const jump=clamp((sand-p.y)/90,0,1),reach=max(jump,p.hit/.27)
    const z=zAt(598)+i*3
    group.position.set(p.x,(sand-p.y)/lift,z)
    actor.position.y=3+2*abs(stride)+1.4*sin(t*5+i)
    actor.rotation.set(-.055,.25+p.vx*.0007,-p.vx*.00028)
    head.position.set(0,69,1.3)
    const look=clamp((b.x-p.x)/250,-1,1)
    head.rotation.set(-.22-.13*clamp((p.y-b.y)/230,0,1),look*.28,sin(t*4+i)*.032,'YXZ')
    eyes.position.set(look*1.8,1.1+clamp((p.y-b.y)/150,0,1),33.1)
    eyes.scale.y=clamp(abs((t+i*.91)%4.35-.57)*11,.08,1)
    tie.rotation.z=.14*sin(8*t+i)+reach*.64
    for(let j=0;j<2;j++){
      const d=2*j-1
      wings[j].rotation.z=d*(.67+.12*cos(t*6+i)+reach*1.91+.17*stride*d)
      feet[j].position.set(d*14,3+d*stride*4+jump*(d+1)*4,d*stride*11+7)
    }
  }
  return {group,pose}
}

function crab(T,make,i){
  const group=new T.Group(),actor=new T.Group()
  group.add(actor)
  const g=sculpture(T),red=i===2?0xf8312a:0xff6818,lip=i===2?0xac192b:0xce3527
  g.oval(0,35,0,45,29,29,red,1,0,30,17)
  g.oval(0,26,6,38,20,24,0xff9350,0,0,23,11)
  g.oval(0,41,3,45,25,28,red,1,0,32,17)
  g.oval(0,36,30,11.2,8.2,3,cocoa,2,0,17,11)
  g.oval(0,32,32,7,3.4,2,0xff6175,0,0,14,8)
  g.oval(0,42,31,9,3,2,red,0,0,12,6)
  const joints=[],pincers=[]
  for(const d of [-1,1]){
    g.oval(d*18,64,5,9,22,10,lip,1,d*.12)
    g.oval(d*18,74,9,16.2,20.2,15.6,lip,1,-.08*d,16,11)
    g.oval(d*18,75,11,14.8,19,15.6,0xfffcde,1,-.08*d,19,12)
    g.oval(d*26,40,26,7.5,3.5,2,0xff9777,0,0,13,7)
    for(let j=0;j<5;j++)g.oval(d*(28+j*2.9),50+2*cos(j),20-j*2.4,1.7,1.35,1.1,0xffb264,1,0,7,4)
    for(let j=0;j<3;j++){
      const leg=sculpture(T),length=14+j*6
      leg.rope([[0,0,0],[length*d,-5,3],[d*(length+7),-21,8]],v=>4.6-2*v,red,1,8,6)
      leg.oval(length*d,-5,3,5.7,5.6,5.6,lip,1,0,9,6)
      const joint=make(leg,group);joint.position.set(d*17,23,-17+j*15);joints.push(joint)
    }
    const pincer=sculpture(T)
    pincer.rope([[0,0,0],[d*17,4,4],[d*25,19,7]],v=>5+v,lip,1,8,7)
    pincer.oval(d*23,22,8,16.8,15,13.4,red,1,-d*.36,19,12)
    pincer.oval(d*33,31,7,8.9,18.5,12.2,red,1,.02*d,17,12,(x,y,z)=>[x*(1-.39*y),y,z*(1-.36*y)])
    pincer.oval(d*15,31,8,6.8,15,10.4,red,1,.34*d,16,11,(x,y,z)=>[x*(1-.41*y),y,z])
    pincer.oval(d*35,39,17,2.5,4,1.5,0xffac6c,1,0,10,6)
    const arm=make(pincer,actor);arm.position.set(d*31,31,1);pincers.push(arm)
  }
  make(g,actor)
  const eyes=pupils(T,make,actor,true)
  function pose(s,b,t){
    const p=s.p[i],stride=sin(p.step),hit=p.hit/.27
    group.position.set(p.x,(sand-p.y)/lift,zAt(sand)+i*2)
    actor.position.y=2+2*sin(4*t+i)+stride*1.7
    actor.rotation.set(-.094,-.15,cos(t*4+i)*.03+p.vx*.00037)
    eyes.position.set(clamp((b.x-p.x)*.016,-4,4),76+clamp((p.y-b.y)*.018,-3,4),24.8)
    eyes.scale.y=clamp(abs((t+.37*i)%5.2-4.1)*11,.07,1)
    for(let j=0;j<6;j++)joints[j].rotation.z=.13*sin(j*4+p.step)*min(1,abs(p.vx)*.012)
    for(let j=0;j<2;j++){
      const arm=pincers[j]
      arm.position.y=31+4*sin(t*5+i+j)+hit*23
      arm.rotation.z=(2*j-1)*(-.14+.2*sin(t*5+j)+hit*.68)
    }
  }
  return {group,pose}
}

function beachball(T,make){
  const g=sculpture(T),colors=[0xff3232,0xfffbde,0x15adc4,0xfffbde,0xffb51a,0xfffbde]
  g.oval(0,0,0,22,22,22,0x331e42,0,0,34,22)
  for(let j=0;j<6;j++){
    g.patch(11,28,(u,v)=>{
      const a=(u*.957+j)*PI/3+v*1.45,b=v*PI,R=22.66
      return [R*cos(a)*sin(b),R*cos(b),R*sin(a)*sin(b),colors[j],1]
    })
  }
  g.oval(0,22,0,4.4,1.1,4.4,cream,1,0,12,6)
  return make(g)
}


function twinkle(c,x,y,r){
  c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r)
  for(let i=0;i<4;i++){c.quadraticCurveTo(r*.14,-r*.14,r,0);c.rotate(PI/2)}
  c.fillStyle='#ffffcd';c.fill();c.restore()
}
function overlay(c,s,b,t,visible,cover){
  c.save();c.lineCap='round';c.lineJoin='round'
  volleyEffects(c,s)
  if(s.burst){
    const f=1-s.burst/.37
    for(let j=0;j<11;j++){
      const a=TAU*j/11,r=24+f*(37+j%4*8)
      twinkle(c,s.bx+cos(a)*r,s.by+sin(a)*r,(1-f)*9)
    }
  }
  if(visible){
    c.beginPath();c.arc(b.x,b.y,22.8,0,TAU);c.strokeStyle='#451931';c.lineWidth=2.15;c.stroke()
    if(s.shot){
      c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(s.ball.vy,s.ball.vx))
      for(let i=0;i<7;i++){
        const y=5*i-15,x=-34-i*13%49
        line(c,-24,y,x,y*.52,i%2?'#ff8124e6':'#fff193',3+2*cos(i))
      }
      glow(c,-27,0,35,'#ffb6379f');c.restore()
    }
  }
  if(!cover){
    rect(c,23,19,267,51,navy,21)
    label(c,'YOU',62,45,17,'#8ff8ff');label(c,s.points[0],112,45,30)
    label(c,'–',148,45,21,'#ffd08b');label(c,s.points[1],184,45,30)
    label(c,'CRABS',241,45,16,'#ffa58d')
    rect(c,953,19,151,51,navy,21)
    label(c,'FIRST TO 7',1029,45,19,'#ffe6a3')
    for(let i=0;i<2;i++){
      const p=s.p[i],near=abs(p.x-s.p[1-i].x)<54
      const x=clamp(p.x+(near?(i?23:-23):0),27,608)
      let y=p.y-138
      if(visible&&abs(b.x-x)<47&&abs(b.y-y)<35)y-=46
      rect(c,x-22,y-12,44,24,navy,11)
      label(c,i&&s.solo?'CPU':'P'+(i+1),x,y,15,colors[i])
    }
    let msg=''
    if(s.wait)msg=!s.points[0]&&!s.points[1]?'Watch the landing ring':s.serve===0?'Your point!':'Crab point!'
    else if(s.set>=0||s.combo)msg=spikeMessage(s)
    else if(s.shot)msg='Spike!'
    else if(s.rally>2)msg=s.rally+' hit rally'
    else if(s.t<8)msg='Stand in the ring to dig'
    if(msg){
      const w=msg.length*9.3+46
      rect(c,640-w/2,660,w,41,navy,20)
      label(c,msg,640,681,19,s.combo?'#fff07e':'#fff8e8')
    }
  }
  c.restore()
}

export function createScene(T,renderer){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-640,640,360,-360,1,7200)
  camera.position.set(640,3500*tilt,3500*lift);camera.lookAt(640,0,0)
  const random=rng(3491)
  const data=new Uint8Array(256*256*4)
  for(let j=0;j<data.length;j++)data[j]=random()*256
  const grain=new T.DataTexture(data,256,256,T.RGBAFormat)
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
  const coat=varnish(T,grain)
  function make(g,parent=scene){
    const mesh=new T.Mesh(g.done(),coat)
    parent.add(mesh);return mesh
  }
  const sky=new T.Mesh(new T.PlaneGeometry(1280,333/lift),new T.MeshBasicMaterial({map:dusk(T)}))
  sky.position.set(640,(319-166.5)/lift,zAt(319));scene.add(sky)
  const shore=new T.Mesh(new T.PlaneGeometry(1280,415/tilt),new T.ShaderMaterial({vertexShader:coastVert,fragmentShader:coastFrag,uniforms:{grain:{value:grain},time:{value:0}}}))
  shore.rotation.x=-PI/2;shore.position.set(640,0,zAt(525))
  scene.add(shore)
  const scenery=shoreline(T,make)
  const players=[chick(T,make,0),chick(T,make,1),crab(T,make,2),crab(T,make,3)]
  for(const p of players)scene.add(p.group)
  const ball=beachball(T,make)
  const shade=canvasMap(T,128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#601b3bf0');g.addColorStop(.54,'#7a183675');g.addColorStop(1,'#893f3100')
    rect(c,0,0,128,128,g)
  })
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),32)
  const dummy=new T.Object3D()
  shadows.frustumCulled=false;scene.add(shadows)
  function shadow(x,z,w,h){
    dummy.position.set(x,.55,z);dummy.scale.set(w,1,h);dummy.updateMatrix()
    shadows.setMatrixAt(shadows.count++,dummy.matrix)
  }
  const ring=new T.Group()
  const mat=new T.MeshBasicMaterial({color:0xfffbd0,side:T.DoubleSide})
  const outer=new T.Mesh(new T.RingGeometry(40,56,64).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xa13748}))
  const inner=new T.Mesh(new T.RingGeometry(43,51,64).rotateX(-PI/2),mat)
  ring.add(outer,inner);inner.position.y=.3
  for(const dir of [-1,1]){
    const pointer=new T.Mesh(new T.ConeGeometry(10,15,3),mat)
    ring.add(pointer);pointer.position.set(dir*53,21,0);pointer.rotation.z=PI
  }
  scene.add(ring)
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffebb3}),64)
  dust.frustumCulled=false;scene.add(dust)
  const b={x:0,y:0,rot:0}
  function draw(s,view,c){
    const t=s.t,server=s.p[s.serve]
    shore.material.uniforms.time.value=t;scenery(t)
    // The countdown uses the server's live position. During play the
    // simulation is the sole authority for every ball coordinate.
    if(s.wait){
      b.x=server.x+(s.serve>1?-20:15)
      b.y=min(server.y-154,abs(b.x-640)<110?net-40:444)-13*sin(t*7)
      b.rot=t
    }else{
      b.x=s.ball.x;b.y=s.ball.y;b.rot=s.ball.rot
    }
    ball.visible=!s.wait||s.wait<.64||!s.points[0]&&!s.points[1]
    const z=zAt(sand)+58
    ball.position.set(b.x,(sand+58*tilt-b.y)/lift,z)
    ball.rotation.set(.9+sin(b.rot*.44)*.58,.55+b.rot*.33,-b.rot,'ZXY')
    shadows.count=0;dust.count=0
    shadow(632,zAt(601),45,29);shadow(677,zAt(563),21,16)
    shadow(6,zAt(519),104,61);shadow(1275,zAt(509),102,61)
    if(ball.visible)shadow(b.x,zAt(603),24,22)
    for(let i=0;i<4;i++){
      const p=s.p[i],size=clamp(1-(sand-p.y)*.0034,.41,1)
      players[i].pose(s,b,t)
      shadow(p.x-2,zAt(598),size*(i<2?48:68),size*40)
      shadow(p.x-14,zAt(603),size*(i<2?72:84),size*57)
      if(p.sand>0){
        const f=1-p.sand/.32
        for(let j=0;j<16;j++){
          const a=j*2.4,d=26+f*(21+j*3)
          dummy.position.set(p.x+cos(a)*d,sin(f*PI)*(7+j*1.9),zAt(sand)+sin(a)*d)
          dummy.scale.setScalar(.5+(1-f)*(1+j%4));dummy.updateMatrix()
          dust.setMatrixAt(dust.count++,dummy.matrix)
        }
      }
    }
    shadows.instanceMatrix.needsUpdate=true
    if(dust.count)dust.instanceMatrix.needsUpdate=true
    ring.visible=!s.wait&&!s.side
    if(ring.visible){
      ring.position.set(clamp(s.landing,40,593),1.7,zAt(601))
      ring.scale.setScalar(1+.062*sin(t*8));mat.color.set(jumpWindow(s)?'#ffe462':s.set>=0?colors[s.set]:'#fffad0')
    }
    renderer.render(scene,camera)
    overlay(c,s,b,t,ball.visible,view.cover)
  }
  return {scene,draw}
}
