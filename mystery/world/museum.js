import * as T from 'three'
import {atelier,PI,tau,V,sides,polar,surface,noise,path,oval,radial,pictureFrame,folio,landscape} from './noirKit.js'

const brass=0xd9a958, darkGold=0x966836, gleam=0xffdf93, iron=0x21343d
const chalk=0xe0d3b8, alabaster=0xfff1cd, jade=0x234942, navy=0x153448
const flat=[-PI/2,0,0]

function starMap(k){
  return k.unlit(surface(1024,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#0c2043');g.addColorStop(.56,'#214570');g.addColorStop(1,'#5f9cb1')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<80;i++){
      const x=k.rnd()*w,y=x*.35+k.rnd()*140
      radial(c,x,y,32+k.rnd()*120,[[0,'#6eb4d61a'],[1,'#93ddee00']])
    }
    for(let i=0;i<1100;i++){
      const r=.31+k.rnd()**5*1.31,x=k.rnd()*w,y=k.rnd()*h
      oval(c,x,y,r,r,'#daebf5')
      if(r>1.4)radial(c,x,y,r*6,[[0,'#e0ebffaf'],[1,'#badfff00']])
    }
    noise(c,w,h,k.rnd,9)
  },true))
}

function engraving(k,title,sub,background='#133043',wide=false) {
  const key=title+sub
  if(k.labels.has(key))return k.labels.get(key)
  const w=wide?1024:384,h=wide?192:960
  const material=k.unlit(surface(w*.625,h*.625,c=>{
    c.scale(.625,.625)
    const cream='#ffe3a7'
    c.fillStyle=background;c.fillRect(0,0,w,h)
    c.strokeStyle='#bc9859';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24)
    c.strokeStyle='#967344';c.lineWidth=1.3;c.strokeRect(19,19,w-38,h-38)
    if(!wide){
      c.save();c.translate(w/2,317)
      for(let i=0;i<48;i++){
        c.rotate(tau/48)
        path(c,[[0,100],[0,i%6===0?151:123]],null,'#b89553',i%6?1.3:3.6)
      }
      for(const r of [38,77,91,98,135]){
        c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
      }
      path(c,[[0,-99],[17,-17],[95,0],[17,17],[0,99],[-17,17],[-95,0],[-17,-17]],'#d4ae64')
      oval(c,0,0,13,13,background);c.restore()
      c.textAlign='center';c.fillStyle=cream
      c.font='21px Georgia';c.fillText('M  E  R  I  D  I  A  N',192,104)
      c.font='18px Georgia';c.fillText('M U S E U M',192,139)
      c.font='47px Georgia'
      const words=title.toUpperCase().split(' ')
      words.forEach((word,i)=>c.fillText(word,192,585+i*61,336))
      c.font='italic 26px Georgia';c.fillText(sub,192,764,322)
      for(const y of [509,698,853])path(c,[[84,y],[300,y]],null,'#cc9f54',2)
      oval(c,192,852,7,7,cream)
    }else{
      c.textAlign='center';c.fillStyle=cream;c.font='66px Georgia'
      c.fillText(title.toUpperCase(),w/2,94,w-100)
      c.font='italic 35px Georgia';c.fillText(sub,w/2,149,w-90)
    }
    noise(c,w*.625,h*.625,k.rnd,11,true)
  }))
  k.labels.set(key,material)
  return material
}

function tiles(k) {
  const tex=surface(768,768,(c,w,h)=>{
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=i*192,y=j*192
      c.save();c.translate(x,y)
      c.fillStyle=k.choose(['#b5b3a7','#b9b9b3','#c2bfb3','#c1c0b9']);c.fillRect(0,0,192,192)
      c.strokeStyle='#63655e';c.lineWidth=2;c.strokeRect(0,0,192,192)
      for(let l=0;l<12;l++) {
        let X=k.rnd()*200,Y=0
        for(let a=0;a<18;a++){
          const xx=X+10*k.rnd()-9,yy=Y+11
          if(xx>0&&X<192)path(c,[[X,Y],[xx,yy]],null,k.rnd()<.67?'#74746c23':'#ffffeb38',k.rnd()*2.5)
          X=xx;Y=yy
        }
      }
      c.restore()
    }
    for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){
      const x=i*192,y=j*192
      path(c,[[x,y-27],[x+27,y],[x,y+27],[x-27,y]],'#263536','#b19462',3)
    }
    noise(c,w,h,k.rnd,9)
  },true)
  const tile=k.phong(tex,46,0x6f706d)
  tile.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 tilePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntilePos=position;')
    s.fragmentShader='varying vec3 tilePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ray=reflect(normalize(tilePos-cameraPosition),vec3(0.,1.,0.));
      vec3 hit=tilePos+ray*(9./max(ray.y,.01));
      float clear=(1.-smoothstep(3.,6.5,abs(hit.z)))*(1.-smoothstep(15.,20.,abs(hit.x)));
      float rib=.87+.13*cos(3.14*hit.x)+.09*cos(hit.z*4.);
      outgoingLight+=vec3(.07,.14,.22)*clear*rib*(.55+diffuseColor.r);
      float t=(7.7-abs(tilePos.z))/max(abs(ray.z),.001);
      vec2 reflection=vec2(tilePos.x+ray.x*t,t*ray.y);
      float curtain=1.-smoothstep(1.,5.,reflection.y);
      float beat=.5+.5*cos(reflection.x*1.57);
      outgoingLight+=curtain*mix(vec3(.019,.053,.064),vec3(.15,.086,.026),beat)*diffuseColor.r*1.9;
      #include <opaque_fragment>
    `)
  }
  return tile
}

function medallion(k) {
  return k.phong(surface(1024,1024,(c,w,h)=>{
    c.translate(w*.5,h*.5)
    for(const [r,f] of [[509,'#15272a'],[496,'#be9657'],[485,'#254748'],[421,'#d0a761'],[416,'#20383d'],[395,'#a98b54'],[383,'#c8bda1'],[292,'#9a874e'],[285,'#1f393e'],[262,'#c3b9a0']])oval(c,0,0,r,r,f)
    for(let i=0;i<120;i++){
      c.rotate(tau/120)
      path(c,[[0,428],[0,i%5?449:479]],null,'#e7c586',i%5?2:5)
    }
    for(let i=0;i<16;i++){
      c.rotate(tau/16)
      const r=i%4===0?377:i%2?242:313
      path(c,[[0,-r],[-41,-74],[0,0]],'#22423f','#b78949',3)
      path(c,[[0,-r],[41,-74],[0,0]],'#b79558','#967537',3)
    }
    for(const [r,f] of [[94,'#22433e'],[83,'#bd9758'],[67,'#172e33'],[44,'#cba062']])oval(c,0,0,r,r,f)
    noise(c,w,h,k.rnd,15)
  }),34,0x4a432d,{alphaTest:.6})
}

function colonnade(k,x,z,H=6.48,r=.372) {
  const {box,cyl,rod,marble,gold,shade,pool}=k
  const R=r/.372
  for(const [y,w,h,col] of [[.104,1.27,.208,jade],[.233,1.148,.081,brass],[.495,1.012,.449,chalk],[.75,1.126,.088,chalk],
    [H-.164,1.308,.328,chalk],[H-.362,1.168,.071,brass]]){
    box(x,y,z,w*R,h,w*R,col,col===brass?gold:marble)
  }
  for(const [y,w,h,top,col] of [[.836,.53,.109,.488,alabaster],[.946,.463,.103,.422,brass],[(H+.145)*.5,.416,H-1.82,.346,chalk],
    [H-.807,.411,.107,.411,brass],[H-.635,.39,.28,.555,alabaster],[H-.456,.561,.098,.561,chalk]]){
    cyl(x,y,z,w*R,h,col,marble,18,top*R)
  }
  for(let i=0;i<14;i++){
    const [a,b]=polar(R,i*tau/14)
    rod([x+a*.409,1.031,z+b*.409],[x+a*.343,H-.887,z+b*.343],.026*R,alabaster,marble,5)
  }
  shade(x,z,r*9.401,r*8.672)
  shade(x,z,r*5.846,r*5.44)
  pool(x,.726,z,2.532,0xffc673,1.33)
}

function architecture(k) {
  const {box,at,rod,plane,ring,face,pipe,marble,gold,basic,shade,halo,pool}=k
  plane(0,0,0,36.03,16.026,0xb3b9bc,tiles(k),flat,7.5,3.333,92,44)
  const medal=medallion(k)
  for(const x of [-12,0,12]) {
    const geo=new T.CircleGeometry(x===0?3.964:2.71,88)
    k.add(geo,k.matrix(x,.01,0,1,1,1,flat),0xe1d4bf,medal)
    for(const s of sides) {
      for(const [d,w,col] of [[5.322,.242,jade],[5.526,.046,brass],[5.157,.036,darkGold]]) {
        box(x,.002,d*s,11.078,.009,w,col,marble)
        box(x+d*s,.002,0,w,.009,10.856,col,marble)
      }
    }
  }
  function wall(length) {
    box(0,3.88,-.12,length,7.76,.24,0xb9ac92,marble)
    for(let i=0;i<length/2;i++){
      const x=(i+.5)*2-length/2
      box(x,3.541,.045,1.978,5.449,.105,0xc7c1ae,marble)
      box(x,.527,.13,1.989,.869,.25,jade,marble)
    }
    for(const [y,h,d,col] of [[.112,.224,.366,iron],[.887,.106,.427,brass],[1.0,.104,.36,chalk],[6.376,.245,.463,jade],[6.563,.093,.547,brass],[6.792,.277,.652,chalk],[7.22,.472,.791,iron],[7.528,.102,.848,brass]])box(0,y,d*.5,length,h,d,col,col===brass?gold:marble)
    shade(0,.049,length*1.67,4.664)
  }
  for(const s of sides){
    at(0,0,s*8,s===1?PI:0,()=>wall(36))
    at(s*18,0,0,-s*PI/2,()=>{
      wall(16)
      for(const x of [-4.898,0,4.898]){
        plane(x,3.478,.173,4.534,5.48,0xffffff,k.stars)
        for(let i=-3;i<=3;i++)box(x+.593*i,3.524,.303,.055,5.486,.134,iron,gold)
        for(let i=0;i<=5;i++)box(x,.881+i*1.038,.303,4.611,.062,.162,iron,gold)
        for(const r of [1.964,1.76,.884])ring(x,3.523,.368,r,.039,brass,gold,null,tau,42)
        for(let j=0;j<12;j++){
          const [u,v]=polar(1.962,j*tau/12)
          rod([x+.437*u,3.523+.437*v,.375],[x+u,3.523+v,.375],.023,brass,gold,5)
        }
        pool(x,3.333,.952,4.82,0x81d9ff,2.8)
      }
      for(const x of [-7.264,-2.438,2.438,7.264])colonnade(k,x,.863,6.56,.341)
    })
    at(6*s,0,0,PI/2,()=>{
      for(const t of sides){
        box(6.795*t,3.77,0,2.541,7.545,.56,jade,marble)
        colonnade(k,5.319*t,0,5.004,.288)
        for(const u of sides)box(6.774*t,3.9,.295*u,2.032,6.869,.056,iron,gold)
      }
      const arch=[[-5.71,4.952],[-5.71,9.289],[5.71,9.289],[5.71,4.952]]
      for(let i=0;i<=36;i++)arch.push([5.291*Math.cos(PI*i/36),4.95+3.35*Math.sin(PI*i/36)])
      at(0,0,-.228,0,()=>face(arch,.456,jade,marble))
      for(const v of sides)for(const [off,r,col] of [[0,.102,chalk],[.184,.042,brass],[.311,.064,chalk]]){
        const pts=[]
        for(let i=0;i<=36;i++)pts.push([(5.295+off)*Math.cos(PI*i/36),4.947+(3.353+off)*Math.sin(PI*i/36),.246*v])
        pipe(pts,r,col,col===brass?gold:marble,36,6)
      }
    })
  }
  // Iron barrel vault sits on the cornice. Each strip is a separate pane of glass.
  const slices=16
  const pt=a=>[7.273+3.197*Math.sin(a),7.871*Math.cos(a)]
  for(let j=0;j<slices;j++){
    const [y,z]=pt(j*PI/slices),[Y,Z]=pt((j+1)*PI/slices)
    const pitch=Math.atan2(Y-y,z-Z)
    const pane=new T.PlaneGeometry(1,1),uv=pane.attributes.uv
    for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getX(n)*1.37,1-(j+uv.getY(n))/slices)
    k.add(pane,k.matrix(0,(y+Y)*.5,(z+Z)*.5,36.3,Math.hypot(y-Y,z-Z)+.026,1,[PI/2+pitch,0,0]),0x9dbdc9,k.stars)
    box(0,y-.02,z,36.446,.095,.087,iron,gold)
  }
  // End-wall tympana and the repetitive cast-iron lattice.
  for(const s of sides)at(18*s,0,0,PI/2,()=>{
    const poly=[]
    for(let j=0;j<=slices;j++){const [y,z]=pt(j*PI/slices);poly.push([z,y])}
    face(poly,.163,navy,marble)
  })
  for(let i=-9;i<=9;i++){
    const x=i*2,pts=[]
    for(let j=0;j<=slices;j++){
      const [y,z]=pt(j*PI/slices)
      pts.push([x,y-.08,z])
    }
    pipe(pts,.078,iron,gold,32,6)
    if(i%2===0) {
      pipe(pts.map(([x,y,z])=>[x,y-.375,z]),.041,brass,gold,32,5)
      for(let j=1;j<slices;j++){const [x,y,z]=pts[j];rod([x,y,z],[x,y-.375,z],.022,brass,gold,5)}
    }
  }
  for(const z of [-4.479,4.479])for(const x of [-15,-9,-3,3,9,15]){
    rod([x,5.425,z],[x,9.888,z],.028,iron,gold)
    k.cyl(x,5.51,z,.188,.731,0xffe2ac,basic,10)
    for(const y of [5.144,5.891])k.cyl(x,y,z,.26,.102,brass,gold,12)
    for(let i=0;i<6;i++){
      const [u,v]=polar(.193,i*PI/3)
      rod([x+u,5.148,z+v],[x+u,5.875,z+v],.014,iron,gold,5)
    }
    halo(x,5.457,z,2.547,2.841,0xffbe6a,.58)
    pool(x,5.457,z,3.816,0xffcc7d,1.61)
  }
}

function display(k,x,w,h,title,subtitle) {
  const {box,marble,gold,plane,shade,pool}=k
  const plaque=engraving(k,title,subtitle,'#102a2e',true)
  for(const [y,a,b,d,col] of [[.092,w,.184,1.913,iron],[.214,w-.134,.074,1.837,brass],[(h+.24)/2,w-.302,h-.24,1.692,jade],
    [h-.082,w-.083,.088,1.889,brass],[h,w,.103,1.928,chalk]]){
    box(x,y,1.047,a,b,d,col,col===brass?gold:marble)
  }
  const W=Math.min(2.46,w*.869)
  plane(x,(h+.136)*.5,1.912,W,W*.1875,0xffffff,plaque)
  shade(x,1.551,w*1.679,3.81)
  shade(x,1.871,w*1.451,1.509)
  pool(x,h+.494,1.754,4.05,0xffdaa1,2.17)
}

function banner(k,x,title,subtitle,color) {
  const cloth=engraving(k,title,subtitle,color)
  k.plane(x,4.483,1.288,1.409,3.523,0xffffff,cloth)
  for(const y of [2.71,6.265]) {
    k.rod([x-.814,y,1.29],[x+.814,y,1.29],.036,brass,k.gold,8)
    for(const s of sides)k.ball(x+s*.839,y,1.29,.081,.081,.081,brass,k.gold,7)
  }
}

function galleryWall(k,title,subtitle,color) {
  const {box,plane,marble,gold,ring}=k
  box(0,3.64,.162,9.827,5.426,.113,navy,marble)
  plane(0,3.614,.256,9.692,5.356,title==='Sky Gallery'?0x8499aa:0xffffff,mural(k,title))
  for(const s of sides){
    colonnade(k,s*5.268,.866)
    banner(k,s*4.45,title,subtitle,color)
  }
  for(const y of [1.076,6.219])box(0,y,.344,9.793,.077,.138,brass,gold)
}

// Low-relief bronze feathers, individually ridged down the rachis.
function plume(k,A,B,width,col) {
  const a=V(...A),b=V(...B),t=b.clone().sub(a)
  const wing=V(-t.y,t.x,0).normalize().multiplyScalar(width)
  const shape=new T.BufferGeometry(),p=[],uv=[],idx=[]
  for(let i=0;i<5;i++){
    const f=[0,.19,.47,.81,1][i],w=[.28,.92,1,.67,.03][i]
    const pt=a.clone().lerp(b,f).addScaledVector(wing,.2*Math.sin(PI*f))
    for(let j=-1;j<=1;j++){
      const v=pt.clone().addScaledVector(wing,j*w)
      p.push(v.x,v.y,v.z+(j===0?1:-.2)*width*.45*w)
      uv.push(.5*j+.5,f)
    }
    if(i>0)for(let j=0;j<2;j++){
      const l=(i-1)*3+j
      idx.push(l,l+3,l+1,l+1,l+3,l+4)
    }
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(idx);shape.computeVertexNormals()
  k.add(shape,k.matrix(0,0,0,1,1,1),col,k.feather)
}

function eagle(k) {
  const {box,ball,cyl,rod,pipe,ring,at,marble,gold,basic,pool,halo}=k
  galleryWall(k,'Eagle Court','The Founders • 1898','#173d3f')
  display(k,0,3.317,1.034,'The Sentinel','Gilded bronze  •  1898')
  for(const r of [1.785,2.267,2.418])ring(0,3.699,.354,r,.031,brass,gold,null,tau,72)
  for(let i=0;i<64;i++){
    const [dx,dy]=polar(1,i*tau/64)
    rod([dx*2.147,3.699+dy*2.147,.341],[dx*2.386,3.699+dy*2.386,.341],i%4?.012:.026,brass,gold,5)
  }
  at(0,0,1.014,0,()=>{
    for(const [y,r,h,col] of [[1.119,1.025,.141,darkGold],[1.274,.816,.211,iron],[1.387,.937,.056,brass]])cyl(0,y,0,r,h,col,marble,32)
    ball(0,1.641,0,.782,.429,.462,darkGold,gold,16)
    for(const s of sides){
      for(let i=0;i<6;i++){
        const dx=(i+.6)*.148
        plume(k,[s*.099,2.93,-.17],[s*dx,1.884+dx*.269,-.39],.164,i%2?0x986135:0xb68c4b)
      }
      ball(s*.297,2.697,.062,.25,.496,.28,0xb78139,gold,12,[0,0,s*.241])
      rod([s*.24,2.411,.082],[s*.343,2.014,.214],.10,brass,gold,9,.071)
      for(let i=-1;i<=1;i++)pipe([[s*.342,2.016,.212],[s*.338+i*.095,2.055,.342],[s*.354+i*.138,1.967,.445],[s*.368+i*.157,1.839,.451]],.041,gleam,gold,7,5)
      // Sweep the primaries high, overlap the secondaries and small coverts.
      for(let i=0;i<17;i++){
        const t=i/16,u=.23+t*1.99
        const X=.461+3.609*t+Math.sin(t*PI)*.383
        const Y=2.788+1.74*t+1.501*t**3
        plume(k,[s*u,3.72+.612*t,-.23],[s*X,Y,-.684+.412*t],.229-t*.083,k.choose([0xc5914b,0xe4b064,0xb28143,0xa27640]))
      }
      for(let i=0;i<15;i++){
        const t=i/14
        plume(k,[s*(.223+1.771*t),3.771+.625*t,-.061],[s*(.568+2.935*t),3.15+.803*t+1.697*t*t,-.302],.175,k.choose([0xe3b165,0xb58842,0xd7a759]))
      }
      for(let i=0;i<14;i++){
        const t=i/13
        plume(k,[s*(.185+1.962*t),3.825+.832*t,.042],[s*(.615+2.224*t),3.32+.975*t+.688*t*t,-.122],.151,k.choose([0xffdd8a,0xe7b65d,0xcd994d]))
      }
      pipe([[s*.177,3.626,0],[s*.941,4.008,.033],[s*1.782,4.272,.025],[s*2.199,4.651,-.029],[s*2.878,4.951,-.089]],.092,brass,gold,19,8)
    }
    ball(0,3.34,.056,.542,.901,.504,0xb78343,gold,22,[-.226,0,0])
    for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
      const x=i*.128,zz=.538-x*x*.89-(j-2)**2*.027
      plume(k,[x*.96,3.885-j*.228,zz],[x*1.172,3.418-j*.203+Math.abs(x)*.243,zz+.022],.107,k.choose([0xd7a44c,0xc58f43,0xe9b962]))
    }
    ball(.006,3.982,.179,.363,.548,.412,gleam,gold,18,[-.476,0,-.311])
    ball(.193,4.304,.377,.442,.333,.316,0xffdc86,gold,20)
    for(let i=-2;i<=2;i++)plume(k,[-.087+i*.069,4.391,.573],[-.376+i*.168,3.782+Math.abs(i)*.117,.448],.115,gleam)
    ball(.542,4.249,.434,.289,.143,.184,0xe4a33a,gold,14,[0,0,-.226])
    rod([.761,4.234,.448],[.754,4.021,.459],.112,brass,gold,10,.013)
    ball(.351,4.374,.673,.059,.055,.039,0x120e09,gold,10)
    rod([.206,4.458,.675],[.508,4.397,.658],.044,gleam,gold,7,.027)
    ball(.358,4.391,.71,.014,.014,.012,alabaster,basic,6)
    pool(0,4.247,1.16,4.441,0xffd99a,.27)
    halo(0,4.334,-.62,6.14,5.164,0xf0b854,.204)
  })
}

export function build(scene) {
  const k=atelier(scene,1898)
  scene.background=new T.Color(0x14203a)
  scene.fog=new T.FogExp2(0x22354c,.0203)
  scene.add(new T.HemisphereLight(0xa7d6ff,0x8d7a68,1.049))
  const sun=new T.DirectionalLight(0xc8e1ff,.997)
  sun.position.set(-5,9,3.85);scene.add(sun)
  for(const x of [0,12])k.light(x+(x===0?1.605:0),5.87,-3.615,x===12?0x88cbff:0xffc58a,22,11)
  k.pool(-12,4.872,-4.811,9.521,0xffba71,1.328)
  k.labels=new Map()
  k.stars=starMap(k)
  k.feather=k.phong(null,26,0x957447,{side:T.DoubleSide})
  architecture(k)
  k.at(0,0,-8,0,()=>eagle(k))
  collections(k)
  plesiosaur(k)
  k.finish()
}

function fossil(k) {
  const {box,ball,cyl,rod,pipe,ring,at,marble,gold,pool,shade}=k
  galleryWall(k,'Fossil Hall','The Jurassic','#5c3023')
  display(k,0,8.582,.689,'Allosaurus','Late Jurassic  •  Morrison Formation')
  const antique=0xc2a177, bone=0xefd5a2, patina=0x97764c
  function limb(A,B,r=.101){
    rod(A,B,r*.768,antique,marble,9,r*.608)
    for(const p of [A,B])ball(...p,r,r*1.077,r*1.055,bone,marble,9)
  }
  at(0,0,1.047,0,()=>{
    const spine=new T.CatmullRomCurve3([[-4.548,1.846,-.28],[-3.488,2.163,-.153],[-2.258,2.892,.035],[-.779,3.481,0],[.186,3.643,0],
      [1.055,3.511,.021],[1.752,3.358,.124],[2.141,3.708,.276],[2.458,4.129,.323]].map(p=>V(...p)))
    for(let j=0;j<49;j++){
      const f=j/49,a=spine.getPointAt(f),b=spine.getPointAt((j+.91)/49),r=.024+.119*Math.sin(f*2.574)
      const pos=a.clone().lerp(b,.5)
      rod(a.toArray(),b.toArray(),r,antique,marble,8,r*.796)
      rod([pos.x,pos.y,pos.z],[pos.x-r*.462,pos.y+r*2.299,pos.z],r*.493,bone,marble,6,r*.23)
      if(j>=7&&j<31)rod([pos.x,pos.y-.023,pos.z],[pos.x-r,pos.y-1.82*r,pos.z],r*.353,antique,marble,5,.012)
      if(j%2===0&&j>=21&&j<39){
        for(const s of sides){
          const d=.42+.57*Math.sin((j-21)/18*PI),x=pos.x,y=pos.y,z=pos.z
          pipe([[x,y,z],[x-.023,y-.26,z+s*d*.542],[x-.103,y-d*.739,z+s*d*.632],[x-.338,y-d*1.154,z+s*d*.368],[x-.573,y-d*1.272,z+s*.043]],.047,antique,marble,11,6)
        }
      }
    }
    for(const s of sides){
      const p=[-.628,3.302,s*.273],knee=[.132+s*.331,2.246,s*.49],ankle=[-.455+s*.588,1.231,s*.481],heel=[-.212+s*.66,.842,s*.53]
      ball(-.675,3.334,s*.243,.678,.236,.122,antique,marble,12,[0,0,.188])
      limb(p,knee,.159);limb(knee,ankle,.118);limb(ankle,heel,.091)
      limb([knee[0]-.144,knee[1],knee[2]],[ankle[0]-.106,ankle[1],ankle[2]],.052)
      for(let j=-1;j<=1;j++){
        const toe=[heel[0]+.417-Math.abs(j)*.097,.819,heel[2]+j*.181]
        limb(heel,toe,.057)
        rod(toe,[toe[0]+.139,.739,toe[2]+j*.078],.057,patina,marble,7,.007)
      }
      const elbow=[.923,2.755,.146+s*.407],wrist=[1.401,2.65,.208+s*.429]
      limb([1.327,3.366,.179+s*.245],elbow,.069);limb(elbow,wrist,.051)
      for(let i=0;i<3;i++){
        const p=[wrist[0]+i*.072+.026,2.515+i*.022,wrist[2]+s*i*.045]
        limb(wrist,p,.029)
        rod(p,[p[0]+.054,p[1]-.113,p[2]],.029,bone,marble,6,.005)
      }
    }
    // Recessed orbital openings, cheek arches, jaw hinges and individual tooth roots.
    at(2.396,4.143,.294,-.179,()=>{
      for(const s of sides){
        const z=s*.181
        ring(.248,.084,z,.212,.069,bone,marble,null,tau,17,6)
        ball(.079,.018,z,.176,.223,.081,antique,marble,10)
        pipe([[.072,.222,z],[.437,.389,z],[.641,.241,z],[1.126,.126,z],[1.334,-.038,z],[1.298,-.188,z],[.513,-.169,z],[.147,-.116,z]],.084,bone,marble,17,7)
        limb([.446,.171,z],[.531,-.132,z],.054)
        limb([.767,.158,z],[1.011,-.137,z],.053)
        limb([.013,-.078,z],[.147,-.341,z],.087)
        pipe([[.041,-.141,z],[.215,-.397,z],[.815,-.644,z],[1.24,-.675,z],[1.325,-.617,z]],.063,antique,marble,12,6)
        for(let i=0;i<12;i++){
          const x=.367+i*.084
          rod([x,-.192,z],[x-.018,-.308-k.rnd()*.133,z],.042,bone,marble,6,.005)
          rod([x,-.406-.195*x,z],[x-.023,-.329-.195*x+k.rnd()*.075,z],.032,bone,marble,6,.003)
        }
      }
      ball(1.202,-.062,0,.16,.092,.196,bone,marble,10)
    },0,-.138)
    for(const [x,y,z] of [[-2.594,2.704,-.122],[-.718,3.375,0],[1.455,3.358,.118],[2.372,4.053,.322]]){
      rod([x,.747,z],[x,y,z],.022,iron,gold,6)
      cyl(x,.761,z,.093,.041,darkGold,gold,8)
    }
    shade(0,0,6.125,1.065,.748)
    pool(2.757,3.89,.652,2.71,0xffda9a,.729)
  })
}

function orrery(k) {
  const {box,cyl,rod,ball,pipe,ring,at,marble,gold,basic,halo,pool}=k
  galleryWall(k,'Sky Gallery','Celestial mechanics','#25294b')
  display(k,0,4.711,.872,'Atlas of the Heavens','A mechanical universe  •  1912')
  for(const s of sides)for(const x of [1.719,2.031]) {
    cyl(s*x,1.8,1,.082,1.866,brass,gold,12)
    ball(s*x,2.681,1,.145,.147,.147,brass,gold,12)
    pipe([[s*x,2.711,1],[s*2.155,3.065,1],[s*2.397,3.554,1]],.062,brass,gold,12)
  }
  for(const [y,r,h,col] of [[1.018,1.064,.176,jade],[1.174,.94,.129,brass],[1.265,.722,.093,iron]]){
    cyl(0,y,1,r,h,col,marble,32)
  }
  at(0,3.709,.991,0,()=>{
    for(const [r,t,col] of [[2.529,.055,brass],[2.434,.024,gleam],[2.281,.017,darkGold],[2.164,.041,brass],[1.919,.018,gleam],[1.53,.025,brass],[1.164,.017,brass]])ring(0,0,0,r,t,col,gold,null,tau,80,6)
    for(let i=0;i<120;i++){
      const a=i*tau/120
      const [x,y]=polar(1,a)
      rod([x*2.432,y*2.432,0],[x*(i%5?2.368:2.285),y*(i%5?2.368:2.285),0],i%5?.009:.018,brass,gold,5)
    }
    for(const [i,r,a,col,b] of [[0,1.16,.767,0xeba349,.155],[1,1.538,2.457,0x47aaba,.247],[2,1.916,4.159,0x965338,.183],[3,2.154,5.918,0xc7844a,.328],[4,2.415,1.336,0x6bb8b0,.111]]){
      const [x,y]=polar(r,a)
      rod([0,0,.051+i*.065],[x,y,.051+i*.065],.026,darkGold,gold,7)
      ball(x,y,.12+i*.065,b,b,b,col,k.enamel,22)
      if(i===3)for(const R of [.451,.501,.559])ring(x,y,.292,R,.019,gleam,gold,[1.26,.257,.134],tau,42)
    }
    for(let i=0;i<4;i++){
      const tilt=.332+i*PI/4
      at(0,0,0,0,()=>ring(0,0,0,2.071,.019,brass,gold,[1.184,0,0],tau,60),0,tilt)
    }
    for(let i=0;i<24;i++){
      const [x,y]=polar(1,tau*i/24)
      rod([x*.535,y*.535,.405],[x*(i%2?.826:.997),y*(i%2?.826:.997),.414],.069,brass,gold,6,.007)
    }
    ball(0,0,.432,.642,.642,.642,0xffc656,basic,30)
    halo(0,0,1.089,3.646,3.646,0xffb549,.81)
    pool(0,0,.795,3.212,0xffbd58,2.204)
  })
}

function exhibitCase(k,which) {
  const {box,cyl,ball,pipe,rod,at,ring,gold,marble,glass,halo,pool}=k
  const names=['Tidal Forms','The Western Sky','Strata','Moonstone','Monolith','Double Orbit']
  display(k,0,2.494,.962,names[which],['Calcite','Bronze','Fossil shell','Feldspar','Obsidian','Copper and steel'][which])
  for(const s of sides)for(const t of sides)box(s*1.054,2.097,1.017+t*.686,.035,2.123,.035,brass,gold)
  box(0,2.092,1.029,2.104,2.112,1.367,0x9cdef1,glass)
  box(0,3.179,1.023,2.205,.097,1.48,jade,marble)
  box(0,3.114,1.023,2.136,.03,1.424,0xffdf99,k.basic)
  at(0,1.134,1.042,0,()=>{
    cyl(0,-.038,0,.629,.156,iron,marble,24)
    if(which===2||which===0){
      let last
      for(let i=0;i<=76;i++){
        const a=i*.214,r=.032*Math.exp(.188*a),[x,y]=polar(r,a)
        const p=[x,.861+y,.016*i/76],R=.031+r*.289
        if(last)rod(last,p,R,which?0xcfa477:0x75b8ac,marble,10,R*1.071)
        if(i%2===0)ball(...p,R*1.087,R*1.087,R*1.106,which?alabaster:0x9bddda,marble,8)
        last=p
      }
      rod([0,0,0],[0,.795,0],.023,darkGold,gold)
    }else if(which===1||which===5){
      for(let j=0;j<7;j++)ring(0,.818,0,.781,.04,j%2?brass:which===5?0x9cb6c5:0xb36945,gold,[j*.452,j*.856,0],tau,42,7)
      ball(0,.809,0,.239,.239,.239,jade,k.enamel,16)
    }else{
      for(let i=0;i<8;i++){
        const [x,z]=polar(i*.074,i*2.33),H=1.668-i*.133
        const color=which===3?k.choose([0xc5ddff,0xe9d7fc,0x96adcf]):k.choose([0x252945,0x192a2e,0x494154])
        cyl(x,H*.51,z,.159,H,color,k.enamel,6,.144)
        cyl(x,H+.115,z,.146,.263,color,k.enamel,6,.012)
      }
    }
  })
  pool(0,2.457,1.388,1.952,0xffd694,2.856)
  halo(0,3.064,1.497,1.822,.646,0xffd790,.39)
}

function collections(k) {
  const {at,box,rod,ball,ring,plane,cyl,gold,marble,pool}=k
  k.enamel=k.phong(null,43,0x927153)
  at(-12,0,-8,0,()=>fossil(k))
  at(12,0,-8,0,()=>orrery(k))
  const art=[folio(k,0),k.phong(landscape(k.rnd,true)),folio(k,4),folio(k,2),k.phong(landscape(k.rnd)),folio(k,3)]
  for(const s of sides){
    at(12*s,0,8,PI,()=>{
      for(const x of [-5.346,-1.803,1.803,5.346])colonnade(k,x,.817,6.592,.302)
      for(let i=0;i<3;i++){
        const x=(i-1)*3.587
        at(x,0,0,0,()=>exhibitCase(k,(s+1)*1.5+i))
        at(x,4.702,.151,0,()=>pictureFrame(k,2.66,1.829,art[(s+1)*1.5+i]))
        pool(x,4.831,1.149,2.861,0xffefc7,2.34)
      }
    })
    at(18*s,0,0,-s*PI/2,()=>{
      for(const x of [-4.935,0,4.935]){
        at(x,0,0,0,()=>{
          for(const t of sides){
            box(t*1.24,.251,1.18,.237,.534,.851,jade,marble)
            box(t*1.24,.416,1.18,.254,.056,.872,brass,gold)
          }
          for(let i=0;i<5;i++)box(0,.524,.803+i*.18,3.121,.131,.166,0x895431,k.wood)
          k.shade(0,1.19,4.874,1.915)
        })
      }
    })
  }
  at(0,0,8,PI,()=>{
    for(const s of sides){
      colonnade(k,s*5.292,.892)
      colonnade(k,s*2.197,.801)
      banner(k,s*3.837,'Meridian Museum','Est. MDCCCXCVIII','#16384b')
      box(s*.913,1.819,.217,1.789,3.569,.391,iron,marble)
      for(const y of [1.01,2.673]){
        box(s*.913,y,.438,1.499,1.453,.098,darkGold,gold)
        box(s*.913,y,.503,1.402,1.352,.051,jade,marble)
      }
      rod([s*.23,1.024,.608],[s*.23,1.981,.608],.039,brass,gold)
      for(const y of [1.024,1.981])ball(s*.23,y,.599,.086,.087,.096,brass,gold,10)
      for(const x of [2.894,4.607]){
        cyl(s*x,.506,1.431,.034,.984,brass,gold)
        cyl(s*x,.043,1.431,.176,.081,brass,gold)
        ball(s*x,1.048,1.431,.085,.085,.085,brass,gold,9)
      }
      k.pipe([[s*2.894,1.012,1.431],[s*3.73,.731,1.431],[s*4.607,1.012,1.431]],.042,0x9a3032,k.matte,12,6)
      pool(s*2.01,2.546,1.46,3.711,0xffd992,2.34)
    }
    for(const r of [1.353,1.583,1.871])ring(0,3.555,.313,r,.044,brass,gold,null,PI,44)
    for(let i=0;i<13;i++){
      const [x,y]=polar(1.861,i*PI/12)
      rod([0,3.555,.345],[x,3.555+y,.345],.027,darkGold,gold,5)
    }
    box(0,3.619,.482,3.817,.116,.308,brass,gold)
    plane(0,5.852,.335,3.81,.715,0xffffff,engraving(k,'Meridian Museum','Natural history & fine art','#102a31',true))
  })
}


// A second skeleton hangs high above the walking route in the fossil hall.
// The long neck, barrel-shaped rib cage and four paddles distinguish the marine reptile.
function plesiosaur(k) {
  const {at,rod,ball,pipe,ring,marble,pool}=k
  const bone=0xe3c599, ivory=0xf1d7aa, dark=0x886f50
  at(-12.25,6.483,-.059,1.17,()=>{
    const line=new T.CatmullRomCurve3([[-3.796,.251,-.534],[-2.653,.198,-.224],[-1.558,.074,-.063],[-.383,.164,0],
      [.652,.134,.014],[1.373,.076,.093],[2.189,.381,.197],[2.969,.698,.361],[3.695,.678,.491]].map(p=>V(...p)))
    for(let j=0;j<54;j++){
      const f=j/54,p=line.getPointAt(f),q=line.getPointAt((j+.9)/54)
      const r=.039+.071*Math.sin(PI*f)
      rod(p.toArray(),q.toArray(),r,bone,marble,7,r*.923)
      rod([p.x,p.y,p.z],[p.x-.049,p.y+r*1.912,p.z],r*.41,ivory,marble,5,.016)
      if(j>=16&&j<=34){
        const w=.191+.478*Math.sin((j-16)*PI/18)
        for(const s of sides)pipe([[p.x,p.y,p.z],[p.x-.083,p.y-.159,p.z+s*.71*w],[p.x-.14,p.y-.397,p.z+s*w],
          [p.x-.185,p.y-.353-.547*w,p.z+s*.541*w],[p.x-.205,p.y-.394-.573*w,p.z]],.031,bone,marble,9,5)
      }
    }
    for(const s of sides){
      for(const row of [-1,1]){
        const x=row*.876-.19,e=[x-.203,-.157,s*.919]
        rod([x,-.162,.125*s],e,.118,bone,marble,8,.083)
        ball(...e,.142,.073,.127,ivory,marble,8)
        for(let j=0;j<5;j++){
          const spread=(j-2)*.14
          const p=[x-.453+spread,-.238,1.26*s]
          rod(e,p,.041,bone,marble,6,.033)
          const dx=-.621+spread*.614,dz=(.974-.11*Math.abs(j-2))*s
          for(let a=0;a<5;a++){
            const t=a/5,u=(a+.902)/5
            rod([p[0]+dx*t,p[1]-.36*t,p[2]+dz*t],[p[0]+dx*u,p[1]-.36*u,p[2]+dz*u],.033-a*.004,ivory,marble,6,.03-a*.004)
          }
        }
      }
      const z=.476+s*.128
      ring(3.797,.709,z,.104,.037,bone,marble,null,tau,12,6)
      pipe([[3.61,.71,z],[3.812,.906,z],[4.18,.77,z],[4.438,.666,z],[4.287,.599,z],[3.803,.586,z]],.059,bone,marble,12,6)
      rod([3.628,.614,z],[4.419,.392,z],.05,bone,marble,7,.031)
      for(let i=0;i<9;i++){
        const x=3.973+i*.048
        rod([x,.604,z],[x-.012,.534-k.rnd()*.056,z],.019,ivory,marble,5,.003)
      }
    }
    for(const t of [.206,.464,.578,.905]){
      const p=line.getPointAt(t)
      rod(p.toArray(),[p.x,4.06,p.z],.007,iron,k.gold,4)
    }
    pool(-.231,-.673,.534,3.82,0xc3eaff,.672)
  })
}

function mural(k,title) {
  if(title==='Sky Gallery')return k.stars
  return k.unlit(surface(768,432,(c,w,h)=>{
    c.fillStyle=title==='Fossil Hall'?'#122d2d':'#152642';c.fillRect(0,0,w,h)
    if(title==='Fossil Hall') {
      radial(c,387,264,456,[[0,'#577063'],[.72,'#23423c'],[1,'#132927']])
      for(let i=0;i<18;i++){
        const line=[]
        for(let x=0;x<=w;x+=6){
          line.push([x,187+13*i+Math.sin(.021*x+i*.17)*35+Math.sin(.058*x+i*.21)*7+k.rnd()*2])
        }
        path(c,line,null,'#bfd4a52a',1.2)
      }
      c.textAlign='center';c.fillStyle='#d9c493';c.font='21px Georgia';c.fillText('T H E   A G E   O F   R E P T I L E S',384,49)
      for(let i=0;i<=110;i++){
        const x=109+i*5
        path(c,[[x,74],[x,74+(i%10===0?14:5)]],null,'#d9c4939f',1)
      }
      c.font='italic 13px Georgia';c.fillText('Triassic',191,109);c.fillText('Jurassic',383,109);c.fillText('Cretaceous',561,109)
    }else{
      radial(c,384,212,363,[[0,'#546366'],[.67,'#172d4a'],[1,'#0e2034']])
      c.translate(384,212)
      for(let i=0;i<96;i++){
        c.rotate(tau/96)
        path(c,[[-2,121],[0,305+k.rnd()*172],[2,121]],i%2?'#ac91532b':'#9f874b15')
      }
      c.fillStyle='#e3be78'
      for(let i=0;i<64;i++){
        c.rotate(tau/64)
        oval(c,0,172,i%4?1:2,i%4?1:2,'#cca65f')
      }
      c.resetTransform()
    }
    noise(c,w,h,k.rnd,18)
  }))
}
