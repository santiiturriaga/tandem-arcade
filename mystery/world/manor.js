import * as T from 'three'
import {atelier, PI, tau, sides, polar, surface, oval, path, radial, noise, landscape, pictureFrame, folio} from './noirKit.js'

const walnut=0x75432c, chestnut=0x98573a, ebony=0x361e1b, gilt=0xe5ad60, bronze=0x91623b
const coal=0x21191a, parchment=0xffdea0, ivory=0xfce1af, damask=0x861c30
const flat=[-PI/2,0,0]

function parquet(k) {
  const {rnd}=k
  const map=surface(768,768,(c,w,h)=>{
    c.fillStyle='#361f1a';c.fillRect(0,0,w,h)
    for(let col=-1;col<5;col++)for(let j=-3;j<14;j++){
      c.save();c.translate(192*col,j*64);if(col%2)c.transform(1,-.5,0,1,0,96)
      else c.transform(1,.5,0,1,0,0)
      c.fillStyle=k.choose(['#a15e3b','#844530','#94583f','#b4744e','#8f4931','#a36244'])
      c.fillRect(1,1,190,62)
      for(let n=0;n<65;n++){
        const y=rnd()*63
        c.beginPath();c.moveTo(0,y)
        c.bezierCurveTo(55,y+rnd()*8-4,134,y+rnd()*10-5,192,y+rnd()*4-2)
        c.strokeStyle=rnd()<.6?'#2d141124':'#f8c5991a';c.lineWidth=.4+rnd()*2;c.stroke()
      }
      c.fillStyle='#e6b0818c';c.fillRect(2,2,188,1.2)
      c.fillStyle='#2a1514b2';c.fillRect(190,0,2,64)
      c.restore()
    }
    noise(c,w,h,rnd,10)
  },true)
  const polished=k.phong(map,28,0x4b372e)
  polished.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 parquetPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nparquetPos=position;')
    s.fragmentShader='varying vec3 parquetPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=parquetPos;
      vec3 ray=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
      float t=(-7.92-p.z)/min(-.0001,ray.z);
      vec3 hit=p+ray*t;
      float variation=(diffuseColor.x-.10);
      float dx=min(abs(abs(hit.x)-3.94),abs(abs(hit.x+12.)-3.93));
      float mask=(1.-smoothstep(.5,1.77,dx+variation*2.))*(smoothstep(.24,1.5,hit.y)*(1.-smoothstep(5.,7.,hit.y)));
      float pane=.74+.16*sin(hit.y*6.2)+.08*cos(14.*dx);
      float fire=exp(-hit.x*hit.x*.94-abs(hit.y-1.14)*1.28);
      outgoingLight+=(vec3(.065,.169,.39)*mask*pane+vec3(.42,.085,.008)*fire)*(.3+3.*diffuseColor.r);
      float g=abs(abs(p.x-.24*(p.z+6.8))-3.94);
      float shafts=(1.-smoothstep(.82,1.52,g))*(1.-smoothstep(-5.9,.1,p.z));
      outgoingLight+=vec3(.011,.041,.112)*shafts*(.68+.24*sin(g*14.1)+.08*cos(4.*p.z));
      #include <opaque_fragment>
    `)
  }
  return polished
}

function textile(k) {
  const tex=surface(1024,1536,(c,w,h)=>{
    const red='#851e2d', cream='#e3b479', blue='#21353e', tan='#ae6e46'
    c.fillStyle=red;c.fillRect(0,0,w,h)
    function bud(x,y,r,f,b,n=8){
      c.save();c.translate(x,y)
      for(let i=0;i<n;i++){
        c.rotate(tau/n)
        path(c,[[0,-r*.08],[-r*.21,-r*.62],[0,-r],[r*.21,-r*.62]],f,b,1.3)
      }
      oval(c,0,0,r*.29,r*.29,b);oval(c,0,0,r*.16,r*.16,blue)
      c.restore()
    }
    for(let i=0;i<16;i++)for(let j=0;j<24;j++){
      const x=i*64+32*(j%2),y=j*64
      bud(x,y,18,j%2?'#aa4936':'#ba583d','#bf7449',6)
      path(c,[[x-32,y],[x,y+36],[x+32,y]],null,'#bd6f443d',2)
    }
    for(const [a,b,f] of [[7,10,cream],[21,12,blue],[33,5,tan],[76,74,blue],[84,44,'#692029'],[118,7,cream],[132,11,blue],[147,4,tan]]){
      c.lineWidth=b;c.strokeStyle=f;c.strokeRect(a,a,w-a*2,h-a*2)
    }
    for(const s of sides){
      for(let i=0;i<19;i++)bud(512+s*428,102+i*74,33,cream,tan)
      for(let i=0;i<11;i++)bud(142+i*74,768+s*684,31,cream,tan)
      for(const t of sides){
        c.save();c.translate(512+s*356,768+t*612);c.scale(-s,-t)
        path(c,[[0,0],[245,0],[195,55],[175,52],[132,104],[98,103],[87,154],[43,168],[0,262]],blue,cream,6)
        bud(60,55,49,tan,cream)
        c.restore()
      }
    }
    c.save();c.translate(512,768)
    for(const [r,f] of [[317,blue],[287,red],[255,blue],[206,tan],[190,blue],[149,red]]){
      const pts=[]
      for(let j=0;j<64;j++){
        const a=tau*j/64,radius=r*(.89+.11*Math.cos(a*16))*(1-.15*Math.abs(Math.sin(a*2)))
        const [x,y]=polar(radius,a);pts.push([x,y*1.45])
      }
      path(c,pts,f,cream,4)
    }
    for(let i=0;i<16;i++){
      const [x,y]=polar(177,i*tau/16)
      bud(x,y*1.45,21,cream,red)
    }
    bud(0,0,115,cream,tan,12)
    for(const s of sides)bud(0,495*s,59,blue,cream)
    c.restore();noise(c,w,h,k.rnd,39,true)
  })
  return k.phong(tex,3,0x060304)
}

function forest(k,moon=false) {
  return k.unlit(surface(640,1024,(c,w,h)=>{
    const {rnd}=k
    const g=c.createLinearGradient(0,0,0,h)
    ;['#102548','#2d5290','#78acdc','#9addfa','#4276a4'].forEach((x,i)=>g.addColorStop(i/4,x))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    radial(c,367,328,301,[[0,'#dbfcffcc'],[.46,'#a1dbff4f'],[1,'#7ad8ff00']])
    if(moon)oval(c,367,328,61,52,'#d9faff')
    for(let i=0;i<100;i++)oval(c,rnd()*w,410+rnd()*270,16+rnd()*142,1+rnd()*8,'#d3f2ff20')
    for(let layer=0;layer<3;layer++){
      const color=['#5793c1','#326493','#183655'][layer]
      for(let i=0;i<22-layer*8;i++){
        const x=rnd()*w,y=815+layer*100+rnd()*130
        const ht=128+210*rnd()+layer*176
        c.fillStyle=color;c.fillRect(x-ht*.008,y-ht,ht*.016,ht)
        for(let j=0;j<32;j++){
          const f=j/32,u=ht*(.011+.14*f),a=y-ht*(1-f),b=ht*.055
          const L=x-u*(.5+rnd()*.5),R=x+u*(.5+rnd()*.5)
          path(c,[[x,a-b],[L,a+b],[x-.33*u,a+.53*b],[L+2,a+1.3*b],[x,a+b],[R,a+1.21*b],[x+.28*u,a+.2*b],[R,a+b]],color)
          path(c,[[L,a+b],[x,a-.61*b],[R,a+b],[x,a-.3*b]],'#bceaff50')
        }
      }
    }
    for(let j=0;j<980;j++){
      const r=.35+rnd()**3*2.25
      oval(c,rnd()*w,rnd()*h,r,r*.83,'#dafaffcc')
    }
    noise(c,w,h,rnd,11)
  }))
}

function clock(k) {
  return k.unlit(surface(512,512,(c,w,h)=>{
    const g=c.createRadialGradient(185,156,25,256,256,248)
    g.addColorStop(0,'#fff2d8');g.addColorStop(.78,'#ead29f');g.addColorStop(1,'#8e5d37')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.translate(256,256)
    for(const r of [234,219,160,148,76,62]){
      c.strokeStyle='#6e492c';c.lineWidth=r===160?4:1.5
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    for(let i=0;i<60;i++){
      c.rotate(tau/60);c.fillStyle='#291f21';c.fillRect(-1.6,-233,3.2,i%5?7:14)
      if(i%5===4){
        c.textAlign='center';c.textBaseline='middle';c.font='bold 46px Georgia'
        c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i/5|0],0,-187)
      }
    }
    c.font='bold 17px Georgia';c.textAlign='center';c.fillText('BLACKWOOD',0,103)
    c.font='italic 14px Georgia';c.fillText('London • 1896',0,123)
    for(const [a,r] of [[-.86,132],[1.18,203]]){
      c.save();c.rotate(a)
      path(c,[[-5,40],[-6,-r*.64],[-14,-r*.71],[0,-r],[14,-r*.71],[6,-r*.64],[5,40]],'#271e20')
      oval(c,0,25,10,13,'#241a18');c.restore()
    }
    oval(c,0,0,12,12,'#613d1d')
    noise(c,w,h,k.rnd,14)
  }))
}

function fireplace(scene,k) {
  const {box,ball,rod,cyl,ring,plane,pipe,shade,halo,light,pool,at,wood,marble,gold,basic}=k
  const stone=0x54423a, cap=0xdaaf83
  box(0,4.3,-7.69,4.26,8.6,.64,ebony,wood)
  box(0,4.96,-7.29,3.95,4.47,.21,0x623030,wood)
  for(const s of sides) {
    box(s*1.86,4.96,-7.12,.25,4.56,.38,walnut,wood)
    for(const x of [1.65,1.75,1.96])box(x*s,4.92,-6.92,.03,4.31,.05,bronze,gold)
  }
  for(const y of [2.93,6.96,7.23,7.4])box(0,y,-7.05,4.28,.095,.81,bronze,gold)
  box(0,1.19,-7.59,3.2,2.35,.7,0x1a1111)
  for(let j=0;j<10;j++)for(let l=-3;l<=3;l++){
    box(l*.43+(j%2)*.21,.25+j*.179,-7.22,.418,.17,.09,k.choose([0x522216,0x421b10,0x291619]),marble)
  }
  for(const [y,w,h,d,col] of [[.069,4.6,.138,2.03,stone],[.185,4.3,.095,1.78,cap],[.27,4.05,.1,1.65,stone],
    [2.04,4.1,.43,1.25,stone],[2.25,4.27,.072,1.38,cap],[2.34,4.36,.11,1.44,stone],[2.44,4.6,.087,1.69,cap],[2.53,4.68,.1,1.71,stone]]){
    box(0,y,-7.95+d*.5,w,h,d,col,marble)
  }
  for(const s of sides) {
    box(s*1.654,1.11,-7.2,.77,1.64,1.14,stone,marble)
    box(s*1.265,1.105,-6.58,.075,1.65,.15,cap,marble)
    for(const [y,h,r,rt,col] of [[.46,.25,.346,.346,stone],[.626,.098,.307,.27,cap],[1.173,1.055,.239,.201,cap],
      [1.72,.078,.277,.28,bronze],[1.805,.106,.29,.316,cap],[1.911,.11,.34,.34,stone]]){
      cyl(s*1.715,y,-6.54,r,h,col,marble,16,rt)
    }
    for(let i=-3;i<4;i++){
      const a=i*.43
      rod([s*1.715+Math.sin(a)*.232,.66,-6.54+Math.cos(a)*.232],[s*1.715+Math.sin(a)*.198,1.675,-6.54+Math.cos(a)*.198],.019,bronze,gold,6)
    }
    for(const x of [.92,1.19,1.51])candle(k,s*x,2.58,-6.55,x===1.19?.57:.36)
    for(let i=0;i<3;i++)pipe([[0,2.04,-6.65],[s*.33,2.15,-6.65],[s*.65,2.01,-6.65],[s*.96,2.085,-6.65]].map(([x,y,z])=>[x+i*.32*s,y,z]),.018,gilt,gold,9)
  }
  box(0,1.855,-6.59,2.66,.089,.18,cap,marble)
  for(let i=-12;i<=12;i++)box(.163*i,2.318,-6.49,.081,.11,.09,bronze,gold)
  ball(0,2.067,-6.61,.171,.16,.055,gilt,gold)
  for(let i=0;i<8;i++){
    const a=PI*i/8
    box(0,4.64,-7.09,.056,3.71,.05,bronze,gold,[0,0,a])
  }
  cyl(0,4.64,-7.022,1.435,.29,coal,wood,56,1.435,[PI/2,0,0])
  for(const [r,t,col] of [[1.43,.075,bronze],[1.347,.043,gilt],[1.218,.035,gilt],[1.087,.063,bronze],[1.018,.017,ivory]]){
    ring(0,4.64,-6.827,r,t,col,gold,null,tau,64,7)
  }
  for(let i=0;i<24;i++) {
    const [dx,dy]=polar(1.275,i*tau/24)
    ball(dx,4.64+dy,-6.81,.032,.032,.04,gilt,gold,6)
  }
  k.add(new T.CircleGeometry(1.023,64),k.matrix(0,4.64,-6.836,1,1,1),0xffffff,clock(k))
  shade(0,-6.74,7.1,3.4)
  for(let i=-4;i<=4;i++){
    const z=-6.84+k.rnd()*.47,y=.37+k.rnd()*.14
    rod([i*.205-.32,y,z],[i*.205+.36,y+.12,z-.18],.098,0x3b170c,wood,8)
    rod([i*.205-.28,y+.074,z+.04],[i*.205+.314,y+.213,z-.18],.018,0xff5717,basic,5)
  }
  for(const y of [.394,.60]) box(0,y,-6.278,2.41,.055,.055,coal,gold)
  for(let i=-6;i<=6;i++){
    const h=Math.abs(i)===6?.64:.36
    rod([i*.19,.25,-6.278],[i*.19,.25+h,-6.278],.023,coal,gold)
    ball(i*.19,.25+h,-6.278,.036,.046,.036,bronze,gold,6)
  }
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float t;
    float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
    void main(){
      vec2 p=vec2(v.x*8.,v.y*2.7-t*1.9);
      p.x+=.94*noise(p*.81+vec2(0.,t*.29))+.19*sin(p.y*4.);
      float f=.54*noise(p)+.32*noise(p*1.96)+.14*noise(p*4.14);
      float d=f-(v.y*.87+pow(abs(v.x*2.-1.),4.)*.58);
      float a=smoothstep(-.13,.2,d)*smoothstep(0.,.1,v.y)*(1.-smoothstep(.83,.99,v.y));
      vec3 col=mix(vec3(1.,.035,.002),vec3(1.,.48,.02),smoothstep(.02,.27,d));
      col=mix(col,vec3(1.,.96,.64),smoothstep(.3,.55,d));
      gl_FragColor=vec4(col,a);
      #include <colorspace_fragment>
    }`})
  const fire=new T.Mesh(new T.PlaneGeometry(2.36,1.53),m)
  fire.position.set(0,1.075,-6.725);scene.add(fire)
  const l=light(0,1.025,-5.94,0xff6928,13,6.4)
  pool(0,1.2,-6.72,3.17,0xff7b28,4.3)
  pool(0,3.1,-6.74,2.85,0xffb258,2.3)
  halo(0,.842,-6.01,5.6,3.28,0xff6414,.52)
  halo(0,.744,-6.2,2.6,1.19,0xff9e22,.9)
  return t=>{m.uniforms.t.value=t;l.intensity=13.4+Math.sin(t*7.8)+.6*Math.sin(t*17.3)+.8*Math.sin(t*3.17)}
}

function candle(k,x,y,z,h) {
  k.cyl(x,y+.037,z,.079,.074,bronze,k.gold,8,.107)
  k.cyl(x,y+.072+h/2,z,.043,h,0xf1c585,k.basic,8)
  k.ball(x,y+.144+h,z,.043,.102,.043,0xfff9cc,k.basic,7)
  k.halo(x,y+.139+h,z,.93,.97,0xffa750,.87)
}

function chandelier(k,x,y,z,scale=1) {
  const {ring,rod,cyl,ball,pipe,halo,pool,gold,basic}=k
  rod([x,8.63,z],[x,y-.25,z],.047,bronze,gold,8)
  for(let i=0;i<9;i++)ring(x,y+1.52+i*.171,z,.102,.021,bronze,gold,[0,(i%2)*PI/2,0],tau,10)
  for(const [dy,r,h,col] of [[-.42,.091,.19,gilt],[-.15,.35,.21,bronze],[.035,.245,.092,bronze],[.24,.18,.29,gilt],[.73,.093,.5,bronze],[1.06,.245,.175,gilt],[1.29,.12,.155,bronze]]){
    ball(x,y+dy,z,r*scale,h,r*scale,col,gold,12)
  }
  for(let level=0;level<(scale>.8?2:1);level++){
    const n=level?8:14,r=(level?.774:1.36)*scale,Y=y+level*.744
    ring(x,Y+.065,z,r,.032,gilt,gold,flat,tau,56)
    for(let i=0;i<n;i++){
      const a=i*tau/n,pt=(d,h)=>[x+r*d*Math.cos(a),Y+h,z+r*d*Math.sin(a)]
      pipe([pt(.04,.38),pt(.31,.02),pt(.69,-.153),pt(.97,-.086),pt(1,.17)],.031,bronze,gold,11,5)
      const [X,,Z]=pt(1,0)
      candle(k,X,Y+.108,Z,.277)
      if(i%2===0)pipe([pt(.028,1.12),pt(.442,.39),pt(.938,.063)],.014,gilt,gold,9,4)
      for(let j=0;j<3;j++){
        const [px,pz]=polar(r,a+j*tau/(3*n)),h=j===0?.23:.127
        rod([x+px,Y+.02,z+pz],[x+px,Y-h,z+pz],.011,gilt,gold,4)
        cyl(x+px,Y-h-.057,z+pz,.009,.151,j===0?0xffdb97:0xa77d4d,basic,5,.051)
      }
    }
    halo(x,Y+.45,z,5.2*scale,2.14,0xffb456,.24)
  }
  pool(x,y,z,4.5,0xffb969,1.3)
}

function drape(k,x,y,z,s,h) {
  const cloth=new T.PlaneGeometry(1,h,20,16)
  const p=cloth.attributes.position
  for(let i=0;i<p.count;i++){
    const v=p.getY(i)/h+.5,u=p.getX(i)+.5
    const width=.462+.795*Math.abs(v-.34)**.7
    p.setXYZ(i,s*(u-.85)*width,p.getY(i)+.033*Math.cos(u*28),(.05+.08*width)*Math.cos(u*28+v*.95)-.282*Math.max(0,1-v*5))
  }
  if(s<0)cloth.scale(1,1,-1)
  cloth.computeVertexNormals()
  const transform=k.matrix(x,y,z,1,1,1)
  k.add(cloth,transform,damask,k.velvet)
  k.box(x-s*.112,y-h*.162,z+.02,.526,.117,.27,bronze,k.gold)
  k.ball(x-s*.289,y-h*.162,z+.13,.065,.065,.065,gilt,k.gold)
}

function windowBay(k,x,w=2.6,moon=false) {
  const {at,box,ring,rod,plane,wood,marble,gold,halo,pool}=k
  const r=w/2,top=5.43,base=.847
  at(x,0,0,0,()=>{
    plane(0,(top+r+base)*.5,.111,w,top+r-base,0xffffff,moon?k.pines:k.firs)
    for(const s of sides){
      const corners=[[s*r,top],[s*r,top+r],[0,top+r]]
      for(let i=0;i<=15;i++)corners.push([s*(r-.01)*Math.sin(PI/2*i/15),top+(r-.01)*Math.cos(PI/2*i/15)])
      at(0,0,.118,0,()=>k.face(corners,.085,ebony,wood))
      box(s*r,3.16,.231,.166,4.72,.35,walnut,wood)
      box(s*(r+.075),3.16,.438,.046,4.76,.054,bronze,gold)
      drape(k,s*(r+.16),3.58,.647,s,5.97)
    }
    for(let i=-2;i<=2;i++)box(i*w/6,3.15,.208,i===0?.072:.033,4.63,.116,coal,gold)
    for(let i=0;i<6;i++)box(0,.87+i*.912,.225,w,.056,.116,coal,gold)
    for(let i=0;i<7;i++){
      const a=PI*i/6
      rod([0,top,.246],[Math.cos(a)*r,top+Math.sin(a)*r,.246],.023,coal,gold,5)
    }
    for(const [radius,t,col] of [[r,.097,walnut],[r+.118,.034,gilt],[r*.82,.024,coal],[r*.36,.033,bronze]]){
      ring(0,top,.244,radius,t,col,gold,null,PI,30)
    }
    box(0,.81,.33,w+.476,.107,.692,0xb08056,marble)
    box(0,.689,.227,w+.35,.125,.41,walnut,wood)
    box(0,6.87,.783,w+.66,.088,.106,bronze,gold)
    for(const s of sides)k.ball(s*(r+.364),6.87,.589,.096,.109,.091,gilt,gold)
    pool(0,3.4,.78,4.27,0x70adff,3.56)
    halo(0,3.71,.61,w*1.72,7.75,0x5aafff,.22)
  })
}

function lamp(k,x,y,z) {
  const {cyl,ball,ring,halo,pool,gold,basic}=k
  cyl(x,y+.035,z,.192,.07,bronze,gold,12,.16)
  cyl(x,y+.399,z,.035,.713,gilt,gold,8)
  ball(x,y+.188,z,.115,.173,.115,bronze,gold)
  cyl(x,y+.713,z,.35,.386,0xffc673,basic,24,.213)
  for(const [r,h] of [[.35,.528],[.213,.902]])ring(x,y+h,z,r,.017,bronze,gold,flat,tau,20)
  ball(x,y+.938,z,.041,.058,.041,gilt,gold,8)
  halo(x,y+.64,z,2.63,2.198,0xffaa44,.81)
  pool(x,y+.653,z,2.46,0xffaf52,5.7)
}

function wainscot(k,length) {
  const {box,wood,gold,plane}=k
  box(0,4.36,-.112,length,8.72,.22,ebony,wood)
  plane(0,4.35,.009,length,8.63,0x994e39,k.paper,null,length/1.8,5,24,17)
  const n=Math.round(length/1.52),w=length/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w
    box(x,.763,.04,w-.04,1.452,.087,walnut,wood)
    box(x,.807,.097,w-.27,1.027,.061,ebony,wood)
    box(x,.807,.134,w-.37,.921,.045,0x7f4d31,wood)
    for(const s of sides)box(x+s*(w*.5-.05),.826,.118,.075,1.36,.17,chestnut,wood)
  }
  for(const [y,h,d,col] of [[.129,.258,.259,ebony],[.252,.045,.271,chestnut],[1.409,.107,.227,ebony],[1.496,.047,.278,bronze],
    [1.546,.05,.279,walnut],[7.234,.28,.33,ebony],[7.037,.043,.283,bronze],[7.46,.1,.395,walnut],[7.845,.341,.478,walnut],[8.062,.083,.617,bronze],[8.26,.34,.81,ebony]]){
    box(0,y,d/2+.01,length,h,d,col,col===bronze?gold:wood)
  }
}

function pier(k,x) {
  const {box,cyl,rod,ball,wood,gold}=k
  for(const [y,h,w,col] of [[.14,.28,.845,ebony],[.3,.073,.83,bronze],[.784,.925,.69,walnut],[1.264,.132,.768,ebony],[1.36,.063,.775,bronze],
    [3.944,5.18,.598,walnut],[6.56,.1,.683,bronze],[6.711,.219,.764,walnut],[6.88,.097,.82,bronze],[7.01,.144,.94,ebony]]){
    box(x,y,.264,w,h,.53,col,col===bronze?gold:wood)
  }
  for(let j=-2;j<=2;j++)box(x+j*.115,3.946,.561,.027,4.978,.053,j%2?ebony:bronze,j%2?wood:gold)
  box(x,2.997,.621,.26,.581,.07,bronze,gold)
  for(const s of sides){
    rod([x,2.955,.62],[x+s*.16,2.843,1],.029,gilt,gold,7)
    candle(k,x+s*.151,2.85,1,.287)
  }
  k.pool(x,3.23,.897,2.944,0xffa555,6.77)
  k.halo(x,3.21,1,2.97,3.133,0xffb456,.41)
}

function divider(k,x) {
  const {at,box,wood,gold,ring,face}=k
  at(x,0,0,PI/2,()=>{
    for(const s of sides){
      box(s*6.61,4.255,0,2.78,8.51,.42,ebony,wood)
      for(const t of sides){
        box(s*6.614,3.781,t*.219,2.48,6.63,.065,walnut,wood)
        box(s*6.612,3.846,t*.279,2.236,6.235,.07,ebony,wood)
        box(s*6.62,3.85,t*.326,2.123,6.106,.033,0x784326,wood)
      }
      for(const [y,w,h,col] of [[.202,.77,.404,walnut],[.431,.693,.067,bronze],[2.18,.61,3.489,walnut],[3.978,.75,.149,bronze],[4.168,.821,.218,ebony]]){
        box(s*5.213,y,0,w,h,Math.min(.7,w),col,col===bronze?gold:wood)
      }
      box(s*4.881,2.222,0,.069,3.35,.376,ebony,wood)
      for(const t of sides)box(s*4.855,2.151,t*.219,.075,3.375,.043,bronze,gold)
    }
    const arch=[[-5.25,4.167],[-5.25,8.7],[5.25,8.7],[5.25,4.167]]
    for(let i=0;i<=42;i++)arch.push([5.08*Math.cos(i*PI/42),4.167+3.498*Math.sin(i*PI/42)])
    at(0,0,-.212,0,()=>face(arch,.424,walnut,wood))
    for(const [dy,t,col] of [[.022,.093,ebony],[.195,.037,gilt],[.37,.068,ebony]])for(const s of sides){
      const p=[]
      for(let i=0;i<=32;i++)p.push([(5.08+dy)*Math.cos(PI*i/32),4.167+(3.49+dy)*Math.sin(PI*i/32),s*.215])
      k.pipe(p,t,col,col===gilt?gold:wood,36)
    }
    for(const s of sides)box(0,7.911,s*.284,.495,.84,.183,bronze,gold,[0,0,PI/4])
  })
}

function railing(k,a,b,y,z,count,slope=0) {
  const {rod,ball,box,gold,wood}=k
  const len=Math.hypot(b-a,slope)
  box((a+b)/2,y+.969+slope/2,z,len+.13,.126,.162,walnut,wood,[0,0,Math.atan(slope/(b-a))])
  rod([a,y+.864,z],[b,y+.864+slope,z],.021,gilt,gold,6)
  for(let j=0;j<=count;j++){
    const x=a+(b-a)*j/count,Y=y+slope*j/count
    if(j===0||j===count){
      box(x,Y+.533,z,.164,1.077,.164,walnut,wood)
      ball(x,Y+1.144,z,.114,.133,.114,bronze,gold,8)
    }else{
      rod([x,Y-.028,z],[x,Y+.917,z],.039,bronze,gold,6)
      rod([x,Y+.194,z],[x,Y+.53,z],.085,walnut,wood,6,.039)
      ball(x,Y+.616,z,.073,.06,.073,gilt,gold,6)
    }
  }
}

function stairs(k) {
  const {box,wood,gold,at,ball,shade}=k
  box(0,2.911,.969,3.77,.29,1.949,ebony,wood)
  box(0,3.043,1.971,3.83,.097,.077,bronze,gold)
  railing(k,-1.827,1.827,3.06,1.896,14)
  for(const s of sides){
    for(let i=0;i<16;i++){
      const x=s*(5.571-i*.24),h=(i+1)*.191
      box(x,h/2,1.066,.242,h,1.766,walnut,wood)
      box(x,h,1.093,.286,.052,1.79,chestnut,wood)
      box(x,h+.025,1.041,.276,.018,1.11,damask)
      box(x,h-.046,1.951,.24,.041,.047,bronze,gold)
    }
    railing(k,5.596*s,1.848*s,.157,1.85,16,2.907)
    box(.719*s,1.318,.31,1.394,2.636,.199,ebony,wood)
    for(const y of [.752,1.939]) {
      box(.719*s,y,.417,1.112,1.036,.086,walnut,wood)
      box(.719*s,y,.467,.986,.925,.04,ebony,wood)
    }
    ball(.177*s,1.197,.554,.071,.065,.089,gilt,gold)
    pier(k,3.89*s)
    shade(3.492*s,1.63,6.15,2.33)
  }
  at(0,5.302,.026,0,()=>pictureFrame(k,4.515,2.894,k.art1))
}

function couch(k,w,col) {
  const {box,ball,cyl,rod,shade,wood,gold}=k
  shade(0,.921,w*1.489,2.101)
  box(0,.285,.85,w-.13,.19,1.032,ebony,wood)
  rod([.21-w*.5,.345,1.385],[w*.5-.21,.345,1.385],.013,bronze,gold,6)
  ball(0,.856,.466,w*.489,.507,.208,col,k.satin,18,[-.155,0,0])
  box(0,.735,.49,w-.55,.495,.289,col,k.satin,[-.155,0,0])
  for(const s of sides){
    for(const t of sides)cyl(s*(w*.5-.233),.125,.827+t*.357,.056,.25,walnut,wood,7,.079)
    ball(s*(w/2-.151),.615,.877,.176,.251,.568,col,k.satin,12)
    ball(s*(w/2-.151),.657,1.35,.167,.174,.086,col,k.satin,12)
    ball(s*(w/2-.151),.657,1.435,.041,.041,.032,bronze,gold,7)
  }
  const n=Math.max(1,Math.round((w-.56)/.85))
  for(let i=0;i<n;i++)ball((i-(n-1)*.5)*(w-.47)/n,.487,.984,(w-.422)/n*.537,.136,.472,col,k.satin,14)
  for(let j=0;j<3;j++)for(let i=0;i<n*3-1;i++){
    const X=(i-(n*3-2)*.5)*(w-.7)/(n*3)+(j%2)*.09
    ball(X,.706+j*.159,.656-(j-1)*.024,.022,.019,.022,0x301715,k.gold,6)
  }
}

function sideTable(k,x) {
  const {cyl,ball,shade,wood,gold}=k
  cyl(x,.096,1,.32,.159,walnut,wood,12,.27)
  cyl(x,.438,1,.067,.659,walnut,wood,10,.093)
  ball(x,.331,1,.135,.115,.135,bronze,gold,8)
  cyl(x,.795,1,.48,.127,walnut,wood,18)
  cyl(x,.837,1,.478,.025,bronze,gold,18)
  shade(x,1,1.84,1.494);lamp(k,x,.86,1)
}

function books(k) {
  return k.phong(surface(1024,512,(c,w,h)=>{
    const {rnd,choose}=k
    c.fillStyle='#160f14';c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      let x=0
      while(x<w){
        const b=14+rnd()*23,H=74+rnd()*51,y=(j+1)*128-H
        const g=c.createLinearGradient(x,0,x+b,0)
        const col=choose(['#732c23','#6b4740','#80462b','#815624','#374645','#283a41','#406058','#29303e','#5a2330','#8f6940'])
        g.addColorStop(0,'#211115');g.addColorStop(.18,col);g.addColorStop(.75,col);g.addColorStop(1,'#241716')
        c.fillStyle=g;c.fillRect(x,y,b,H)
        c.fillStyle='#efd28b';c.globalAlpha=.58+rnd()*.36
        for(const z of [5,9,H-6,H-14,H*.59])c.fillRect(x+2,y+z,b-5,1+rnd()*1.8)
        for(let a=0;a<4;a++)c.fillRect(x+b*.24,y+16+a*3,b*.48,1.3)
        oval(c,x+b*.49,y+H*.444,b*.14,4.48,'#bb8750')
        c.globalAlpha=1;x+=b+.98
      }
    }
    noise(c,w,h,k.rnd,18)
  },true),24,0x271a12)
}

function stacks(k,w,n,upper=true) {
  const {box,plane,wood,gold,shade}=k
  const pitch=w/n,H=upper?6.988:3.529
  box(0,H/2,.321,w,H,.472,ebony,wood)
  for(let j=0;j<n;j++) {
    const x=(j-(n-1)/2)*pitch
    for(let i=0;i<(upper?2:1);i++) {
      const y=1.91+i*3.318
      plane(x,y,.58,pitch-.14,3.186,0xffe5c6,k.bookTex,null,1,2,6,10)
      for(let a=-4;a<=4;a++)box(x,y+a*.398,.601,pitch-.048,.055,.225,walnut,wood)
      for(let a=-4;a<4;a++){
        const X=x+(k.rnd()-.5)*(pitch-.52)
        box(X,y+a*.398+.184,.66,.092,.322,.166,k.choose([0x5e1919,0x292937,0x6f4431,0x485041]),k.satin)
        box(X,y+a*.398+.291,.746,.082,.015,.013,bronze,gold)
      }
    }
  }
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*pitch
    box(x,H/2,.59,.14,H,.29,walnut,wood)
    box(x,H/2,.749,.027,H,.047,bronze,gold)
  }
  for(const [y,t,d,col] of [[.121,.24,.87,walnut],[.262,.044,.879,bronze],[H-.177,.192,.785,chestnut],[H-.074,.057,.863,bronze],[H,.089,.944,walnut]]){
    box(0,y,d*.5,w+.17,t,d,col,col===bronze?gold:wood)
  }
  if(upper){
    box(0,3.493,1.045,w+.12,.195,1.812,ebony,wood)
    box(0,3.483,1.96,w,.056,.067,bronze,gold)
    railing(k,-w*.499,w*.499,3.596,1.853,Math.floor(w/.275))
  }
  shade(0,.777,w*1.56,2.34)
}

function piano(k) {
  const {box,rod,ball,wood,gold,shade}=k
  for(const s of sides)for(const z of [.49,1.362])rod([s*.959,.065,z],[s*.959,.793,z],.054,coal,wood,8,.087)
  box(0,.901,.983,2.431,.354,1.248,0x211919,wood)
  box(0,1.151,.677,2.42,.311,.639,0x211919,wood)
  box(0,.892,1.611,2.234,.066,.411,ebony,wood)
  for(let i=0;i<52;i++){
    const x=(i-25.5)*.04
    box(x,.951,1.623,.038,.061,.316,ivory,k.marble)
    if(![2,6].includes(i%7)&&i!==51)box(x+.019,1.012,1.554,.023,.061,.18,coal)
  }
  box(0,1.432,.891,2.515,.064,1.471,0x201919,wood,[.414,0,0])
  box(0,1.111,1.541,2.277,.027,.074,gilt,gold)
  rod([-.968,1.094,1.149],[-.968,1.653,.341],.024,bronze,gold)
  for(const s of sides)box(s*.156,1.268,1.32,.3,.354,.018,ivory,k.marble,[-.31,s*.165,0])
  shade(0,1,3.96,2.71)
}

function saloon(k) {
  const {at}=k
  for(const s of sides) {
    windowBay(k,s*3.93,2.62)
    pier(k,s*2.372)
  }
  at(0,4.177,.021,0,()=>pictureFrame(k,3.565,2.496,k.art2))
  couch(k,3.446,0x285344)
  for(const s of sides)sideTable(k,s*2.19)
}

function roomDetails(k) {
  const {at,box,plane,wood,gold,rod,shade}=k
  for(const s of sides) {
    at(0,0,s*8,s===1?PI:0,()=>wainscot(k,36))
    at(s*18,0,0,-s*PI/2,()=>wainscot(k,16))
    divider(k,s*6)
  }
  at(0,0,-8,0,()=>{
    for(const s of sides){
      windowBay(k,s*3.94,2.563,s===1)
      pier(k,s*5.545)
      at(s*3.932,0,.474,0,()=>couch(k,2.382,0x671d26))
    }
  })
  at(0,0,8,PI,()=>stairs(k))
  k.pool(0,4.978,6.631,3.178,0xffd383,1.93)
  at(-12,0,-8,0,()=>saloon(k))
  at(-12,0,8,PI,()=>{
    at(0,4.296,.041,0,()=>pictureFrame(k,4.423,2.959,k.art3))
    piano(k)
    for(const s of sides){
      at(s*3.917,0,0,0,()=>stacks(k,2.814,1,false))
      at(s*3.92,5.365,.057,0,()=>pictureFrame(k,2.611,1.86,folio(k,s<0?0:4)))
      sideTable(k,s*1.91)
    }
  })
  at(-18,0,0,PI/2,()=>{
    for(const x of [-5.74,-2.114,2.114,5.74])windowBay(k,x,3.027)
    for(const x of [-3.939,0,3.939])pier(k,x)
    for(const x of [-5.79,-2.114,2.114,5.79])at(x,0,.402,0,()=>couch(k,1.412,0x713021))
    sideTable(k,0)
  })
  for(const s of sides){
    at(12,0,8*s,s>0?PI:0,()=>{
      stacks(k,10.97,4)
      for(const x of [-4.472,4.472])sideTable(k,x)
      const x=1.84*s
      for(const t of sides)rod([x+t*.288,0,1.975],[x+t*.288,3.996,.934],.049,chestnut,wood,8)
      for(let i=0;i<13;i++)box(x,.186+i*.3,1.929-i*.078,.582,.056,.088,bronze,gold)
    })
  }
  at(18,0,0,-PI/2,()=>{
    for(const s of sides){
      at(s*5.098,0,0,0,()=>stacks(k,5.273,2))
      sideTable(k,s*2.243)
    }
    windowBay(k,0,3.831)
    at(0,0,.434,0,()=>couch(k,3.228,0x214338))
  })
  // Walnut coffer ceiling with brass fillets and contrasting recessed panels.
  box(0,8.658,0,36.188,.276,16.162,walnut,wood)
  for(let i=-6;i<=6;i++){
    box(i*3,8.4,0,.289,.37,16,ebony,wood)
    box(i*3,8.197,0,.138,.064,16,bronze,gold)
  }
  for(let i=-2;i<=2;i++){
    box(0,8.359,i*3.203,36,.309,.305,ebony,wood)
    box(0,8.186,i*3.203,36,.061,.149,bronze,gold)
  }
  for(const x of [-12,0,12])chandelier(k,x,x===0?4.743:4.892,x===0?-2.327:-1.91,x===0?1:.76)
  for(const x of [-6,6])for(const z of [-5.42,5.42]){
    shade(x,z,3.627,3.744)
    shade(x,z,1.836,1.716)
  }
  const floor=parquet(k),rug=textile(k)
  plane(0,0,0,36.06,16.04,0xbeb0af,floor,flat,9,4,108,56)
  for(const s of sides){
    shade(0,s*7.98,58,4.27)
    at(18*s,0,0,PI/2,()=>shade(0,0,25,4.521))
    for(const dx of [5.416,5.581])box(s*dx,.002,0,.042,.006,16,bronze,gold)
  }
  for(const x of [-12,0,12]){
    const w=x===0?6.33:7.155,d=x===0?9.911:10.861
    plane(x,.009,0,w,d,x===0?0xdbbfb5:x<0?0x84bfd2:0xe0b188,rug,flat,1,1,24,34)
    for(const s of sides) {
      box(x,.006,s*(d/2+.022),w,.008,.053,0xb78a4f,wood)
      for(let j=0;j<113;j++)box(x+(j-56)*w/113,.008,s*(d/2+.056),.033,.009,.08+k.rnd()*.082,0xc39366)
    }
  }
}

export function build(scene) {
  const k=atelier(scene)
  scene.background=new T.Color(0x18233b)
  scene.fog=new T.FogExp2(0x30243a,.0177)
  scene.add(new T.HemisphereLight(0xb6cbff,0x8676a6,1.085))
  const sun=new T.DirectionalLight(0xb9d9ff,.862)
  sun.position.set(-3,7,3);scene.add(sun)
  k.light(0,3.669,-.576,0xffc178,23,12.35)
  k.pool(-12,3.294,.716,11,0xffb979,1.281)
  k.pool(12,3.352,.848,12,0xffb979,1.331)
  k.paper=k.phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#c6a9a1';c.fillRect(0,0,w,h)
    for(let i=-1;i<3;i++)for(let j=-1;j<3;j++){
      c.save();c.translate(i*64+(j%2)*32,j*64)
      for(let a=0;a<8;a++){oval(c,0,12,4.2,12.8,'#886c6e');c.rotate(PI/4)}
      oval(c,0,0,5,5,'#bea384');c.restore()
    }
    noise(c,w,h,k.rnd,19,true)
  },true),8,0x100805)
  k.pines=forest(k,true)
  k.firs=forest(k)
  k.velvet=k.phong(null,13,0x32212a,{side:T.DoubleSide})
  k.satin=k.phong(null,23,0x392a2a)
  k.bookTex=books(k)
  k.art1=k.phong(landscape(k.rnd),10,0x1c130e)
  k.art2=k.phong(landscape(k.rnd,true),10,0x1c130e)
  k.art3=k.phong(surface(640,400,(c,w,h)=>{
    c.fillStyle='#1c2834';c.fillRect(0,0,w,h)
    radial(c,340,202,302,[[0,'#e29e59'],[1,'#703a2800']])
    for(let i=0;i<780;i++)oval(c,k.rnd()*w,k.rnd()*h,1+k.rnd()*13,k.rnd()*4,'#f4cf8a10')
    for(let j=0;j<3;j++){
      const x=320+(j-1)*143,y=323-j%2*33
      oval(c,x,y+28,82,17,'#151d22')
      oval(c,x,y-17,56,55,j===1?'#6b2833':'#273b45')
      for(let i=0;i<23;i++){
        const a=(k.rnd()-.5)*2.3,r=80+k.rnd()*132
        const X=x+r*Math.sin(a)*.65,Y=y-41-r*Math.cos(a)
        path(c,[[x,y-43],[X,Y]],null,'#25362a',3)
        for(let t=0;t<6;t++){
          const [dx,dy]=polar(10,t*tau/6)
          oval(c,X+dx,Y+dy,7,11,['#db9c66','#873432','#d9bf99'][i%3],t)
        }
        oval(c,X,Y,5,5,'#6c3f29')
      }
    }
    noise(c,w,h,k.rnd,32,true)
  }))
  k.velvet.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight*=.83+.17*abs(dot(normalize(vViewPosition),normal));
      #include <opaque_fragment>
    `)
  }
  roomDetails(k)
  const tick=fireplace(scene,k)
  k.finish()
  return tick
}
