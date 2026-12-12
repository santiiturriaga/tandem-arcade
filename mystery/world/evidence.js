import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export {workshop,desk}

const pi=Math.PI,half=pi/2,tau=pi*2
const brass=0xe5ab59, gold=0xffda8e, bronze=0xa16632, iron=0x33424a, ebony=0x22191c
const walnut=0x773f2c, mahogany=0x50251e, ink=0x12232a, wine=0x842637, jade=0x175147
const wood=-1, metal=1, glow=2, pair=[-1,1]
const vec=(x,y,z)=>new T.Vector3(x,y,z)

function canvas(w,h,draw){
  const el=document.createElement('canvas')
  el.width=w; el.height=h
  let n=4379
  draw(el.getContext('2d'),()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296))
  const texture=new T.CanvasTexture(el)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// A small, fixed studio reflection keeps the mechanisms legible under each venue's lighting.
// The material code is shared between the static batches, animated parts and instanced slats.
function finish(){
  const mat=new T.MeshBasicMaterial({vertexColors:true})
  const grain=canvas(256,256,(c,rand)=>{
    const pixels=c.createImageData(256,256)
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=rand()*255
      pixels.data[i+1]=rand()*255
      pixels.data[i+2]=rand()*255
      pixels.data[i+3]=255
    }
    c.putImageData(pixels,0,0)
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.colorSpace=T.NoColorSpace
  grain.anisotropy=1
  mat.map=grain
  mat.onBeforeCompile=shader=>{
    const args=`
      varying vec3 vEye, vNorm, vPart;
      varying float vSurface;
    `
    shader.vertexShader=args+'attribute float surface;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vEye=-mvPosition.xyz;
      vPart=position;
      vSurface=surface;
      vec3 n=normal;
      #ifdef USE_INSTANCING
        n=mat3(instanceMatrix)*n;
      #endif
      vNorm=normalize(normalMatrix*n);
    `)
    shader.fragmentShader=args+shader.fragmentShader.replace('#include <map_fragment>','')
      .replace('#include <opaque_fragment>',`
        vec3 N=normalize(vNorm),V=normalize(vEye),R=reflect(-V,N);
        vec2 p=vec2(vPart.x+vPart.z*.27,vPart.y+vPart.z*.74);
        vec3 fleck=texture2D(map,p*2.7).rgb;
        float diffuse=max(dot(N,vec3(-.51,.72,.47)),0.);
        float edge=max(dot(N,vec3(.86,.4,-.3)),0.);
        float m=step(.5,vSurface);
        float baseLight=.27+.78*diffuse+.1*N.y;
        vec3 light=vec3(1.15,.995,.84)*baseLight+edge*vec3(.18,.3,.48);
        vec3 base=diffuseColor.rgb;
        if(vSurface<-.5){
          float knots=texture2D(map,p*vec2(.021,.13)).r;
          float lines=texture2D(map,p*vec2(.078,1.96)+knots*.016).g;
          base*=.66+.42*lines+.28*knots+.11*sin(370.*p.y+14.*knots);
        }
        float strip=pow(max(0.,1.-abs(R.y-.28-.16*R.x)),17.);
        float rim=pow(1.-max(0.,dot(N,V)),3.);
        float spec=pow(max(0.,dot(R,vec3(-.5,.63,.594))),42.);
        float window=pow(max(0.,dot(R,vec3(.87,.19,-.453))),18.);
        vec3 polish=mix(vec3(.14,.12,.09),base+vec3(.28,.23,.17),m);
        vec3 finishColor=base*light+polish*(.53*strip+2.1*spec+.31*rim+.58*window);
        finishColor+=m*base*(-.07+.33*sin(R.y*9.+R.x*4.));
        finishColor=max(finishColor,base*.12);
        outgoingLight=(vSurface>1.5?base:finishColor)*(.87+.26*fleck.r);
        #include <opaque_fragment>
      `)
  }
  return mat
}

function workshop(root){
  const material=finish()
  let aura
  const staticParts=[]
  const shadeMap=canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [d,a] of [[0,1],[.28,.89],[.67,.4],[.92,.05],[1,0]])g.addColorStop(d,'rgba(4,1,3,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const occlusion=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,vertexColors:true})
  const shadowParts=[]
  function put(batch,g,x,y,z,color,surface=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)))
    g.translate(x,y,z)
    if(!g.index){
      const n=g.attributes.position.count, indices=new Uint16Array(n)
      for(let j=0;j<n;j++)indices[j]=j
      g.setIndex(new T.BufferAttribute(indices,1))
    }
    const n=g.attributes.position.count,c=new T.Color(color)
    const colors=new Float32Array(n*3)
    for(let i=0;i<n;i++)c.toArray(colors,i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.setAttribute('surface',new T.BufferAttribute(new Float32Array(n).fill(surface),1))
    batch.push(g)
  }
  const box=(b,x,y,z,w,h,d,c,f=0,r=0,rx=0,ry=0,rz=0)=>
    put(b,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,c,f,rx,ry,rz)
  const cyl=(b,x,y,z,r,h,c,f=metal,rx=0,rz=0,rt=r,n=20)=>
    put(b,new T.CylinderGeometry(rt,r,h,n),x,y,z,c,f,rx,0,rz)
  const bead=(b,x,y,z,r,c,f=metal,sx=1,sy=1,sz=1,n=10)=>
    put(b,new T.SphereGeometry(r,n,6).scale(sx,sy,sz),x,y,z,c,f)
  const ring=(b,x,y,z,r,t,c,f=metal,rx=0,sx=1,sy=1,n=32)=>
    put(b,new T.TorusGeometry(r,t,6,n).scale(sx,sy,1),x,y,z,c,f,rx)
  const turned=(b,x,y,z,profile,c,f=metal,n=20)=>
    put(b,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z,c,f)
  function wire(b,points,r,c,f=metal,n=16){
    const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
    put(b,new T.TubeGeometry(curve,n,r,6),0,0,0,c,f)
  }
  function rod(b,a,e,r,c,f=metal,n=10){
    const end=vec(...e),start=vec(...a),d=end.clone().sub(start),mid=start.lerp(end,.5)
    const g=new T.CylinderGeometry(r,r,d.length(),n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize()))
    put(b,g,mid.x,mid.y,mid.z,c,f)
  }
  function shadow(x,z,w,d,a=.7,y=.856){
    const g=new T.PlaneGeometry(w,d).rotateX(-half).translate(x,y,z)
    g.setAttribute('color',new T.BufferAttribute(new Float32Array([1,1,1,a,1,1,1,a,1,1,1,a,1,1,1,a]),4))
    shadowParts.push(g)
  }
  function mesh(geo,mat,x=0,y=0,z=0,parent=root){
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  function bake(parts,x=0,y=0,z=0,parent=root){
    return mesh(mergeGeometries(parts),material,x,y,z,parent)
  }
  function plaque(map,x,y,z,w,h,angle=0,parent=root,clear=false){
    const mat=new T.MeshBasicMaterial({map,transparent:clear,depthWrite:!clear})
    const p=mesh(new T.PlaneGeometry(w,h),mat,x,y,z,parent)
    p.rotation.x=angle
    return p
  }
  function halo(x,y,z,size,color,strength,parent=root){
    if(!aura)aura=canvas(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      for(const [at,opacity] of [[0,1],[.12,.74],[.32,.38],[.6,.12],[1,0]])
        g.addColorStop(at,'rgba(255,255,255,'+opacity+')')
      c.fillStyle=g
      c.fillRect(0,0,128,128)
    })
    const mat=new T.SpriteMaterial({color,map:aura,blending:T.AdditiveBlending,transparent:true,opacity:strength,depthWrite:false})
    const sprite=new T.Sprite(mat)
    sprite.scale.set(size,size,1)
    sprite.position.set(x,y,z)
    parent.add(sprite)
    return sprite
  }
  function done(){
    bake(staticParts)
    mesh(mergeGeometries(shadowParts),occlusion)
  }
  return {root,b:staticParts,material,box,cyl,bead,ring,turned,wire,rod,shadow,mesh,bake,plaque,halo,done}
}

function desk({b,box,cyl,bead,turned,wire,shadow},k){
  const leather=[0x51242a,0x16313c,0x173632][k]
  shadow(0,.07,2.44,1.5,.73,.021)
  for(const s of pair){
    for(const t of pair){
      const x=.677*s,z=.308*t
      shadow(x,z,.32,.245,.94,.022)
      turned(b,x,0,z,[[0,.006],[.053,.006],[.058,.036],[.04,.066],[.03,.101],[.048,.152],[.048,.179],[.03,.224],[.045,.46],[.062,.511],[.045,.556],[.058,.61],[.057,.725]],mahogany,wood,12)
      for(const [y,r,h] of [[.036,.058,.016],[.118,.044,.012],[.177,.051,.014],[.502,.061,.017],[.574,.058,.018]])
        cyl(b,x,y,z,r,h,brass,metal,0,0,r,12)
      box(b,x,.655,z,.124,.119,.125,walnut,wood,.008)
      box(b,x,.652,z+t*.065,.059,.059,.007,bronze,metal,0,0,0,pi/4)
      bead(b,x,.652,z+t*.071,.017,gold)
    }
    box(b,.672*s,.17,0,.062,.057,.604,mahogany,wood,.005)
    box(b,.679*s,.657,0,.088,.142,.53,walnut,wood,.006)
    box(b,.724*s,.664,0,.006,.005,.48,brass,metal)
    box(b,0,.663,.305*s,1.24,.158,.083,mahogany,wood,.009)
    for(let j=-1;j<=1;j++){
      const x=j*.395
      box(b,x,.66,.35*s,.382,.112,.022,walnut,wood,.008)
      box(b,x,.66,.362*s,.333,.08,.009,mahogany,wood,.005)
      for(const t of pair)bead(b,x+t*.053,.676,.373*s,.016,brass)
      wire(b,[[x-.054,.676,.375*s],[x-.041,.638,.408*s],[x+.041,.638,.408*s],[x+.054,.676,.375*s]],.0072,brass,metal,8)
    }
  }
  box(b,0,.172,0,1.34,.051,.059,walnut,wood,.004)
  box(b,0,.743,0,1.543,.04,.786,ebony,wood,.01)
  box(b,0,.767,0,1.56,.012,.8,bronze,metal,.004)
  box(b,0,.799,0,1.594,.06,.836,walnut,wood,.012)
  box(b,0,.827,0,1.588,.014,.822,brass,metal,.006)
  box(b,0,.84,0,1.6,.02,.84,mahogany,wood,.01)
  box(b,0,.851,0,1.452,.005,.732,leather,0,.002)
  for(const s of pair){
    for(const d of [0,.011]){
      box(b,0,.854,s*(.347-d),1.403-2*d,.0015,.003,brass,metal)
      box(b,s*(.701-d),.854,0,.003,.0015,.696-2*d,brass,metal)
    }
    for(const t of pair){
      for(let j=0;j<3;j++)box(b,s*(.667-j*.014),.8545,t*(.308-j*.014),.006,.0015,.063-j*.012,brass,metal,0,0,-s*t*pi/4)
      box(b,s*.75,.852,t*.37,.054,.004,.054,bronze,metal,.001,0,pi/4)
      cyl(b,s*.75,.857,t*.37,.01,.007,gold)
    }
  }
}


function hatch(w){
  const {root,b,material,box,cyl,bead,ring,wire,rod,turned,bake,shadow,plaque,halo}=w
  const pulleys=[],catches=[]
  shadow(0,-.074,1.59,.78)
  box(b,0,.889,-.068,1.404,.07,.47,mahogany,wood,.014)
  box(b,0,.922,-.068,1.373,.012,.456,bronze,metal,.004)
  box(b,0,1.227,-.19,.982,.625,.158,mahogany,wood,.015)
  box(b,0,1.213,-.106,.89,.57,.023,ebony)
  box(b,0,1.212,-.091,.78,.514,.012,0x183f3d)
  box(b,0,1.533,-.068,1.014,.063,.354,mahogany,wood,.012)
  box(b,0,1.574,-.068,1.043,.027,.378,bronze,metal,.006)
  box(b,0,1.603,-.068,1.07,.036,.399,walnut,wood,.009)
  box(b,0,1.622,-.068,1.048,.01,.384,gold,metal,.004)
  for(const s of pair){
    box(b,s*.442,1.221,-.064,.076,.589,.287,mahogany,wood,.008)
    box(b,s*.416,1.221,.08,.009,.568,.009,brass,metal)
    for(const y of [.952,1.455])box(b,s*.444,y,.074,.087,.042,.041,bronze,metal,.005)
    // Spoked winding wheels, rails, counterweights and their two running lines.
    const x=s*.518
    cyl(b,x,1.493,-.007,.026,.3,bronze,metal,half)
    rod(b,[s*.621,.927,-.051],[s*.621,1.474,-.051],.012,brass)
    box(b,s*.555,1.482,-.051,.192,.048,.047,mahogany,wood,.007)
    box(b,s*.621,.946,-.051,.095,.034,.084,bronze,metal,.005)
    const wheel=[]
    for(let j=0;j<8;j++){
      const a=j*pi/4
      box(wheel,.06*Math.sin(a),.06*Math.cos(a),0,.015,.099,.021,bronze,metal,.004,0,0,-a)
      bead(wheel,.103*Math.sin(a),.103*Math.cos(a),.019,.006,gold)
    }
    ring(wheel,0,0,0,.107,.014,bronze,metal,0,1,1,40)
    ring(wheel,0,0,.014,.111,.004,gold)
    ring(wheel,0,0,.013,.098,.004,brass)
    cyl(wheel,0,0,.006,.034,.042,brass,metal,half)
    cyl(wheel,0,0,.031,.023,.014,iron,metal,half,0,.022,6)
    bead(wheel,0,0,.043,.011,gold)
    const pulley=bake(wheel,x,1.493,.121)
    const cord=[]
    for(let i=0;i<17;i++)cord.push([x+.117*Math.cos(pi*i/16),1.493+.117*Math.sin(pi*i/16),.122])
    wire(b,cord,.006,0xd7ad71,0,18)
    const bob=[]
    turned(bob,0,0,0,[[0,-.076],[.046,-.076],[.057,-.063],[.057,.043],[.053,.05],[.037,.061],[.023,.064],[.022,.073],[0,.073]],bronze)
    for(const y of [-.063,-.048,.034,.044])cyl(bob,0,y,0,.058,.006,gold)
    cyl(bob,0,-.009,0,.058,.065,iron)
    for(let j=-2;j<=2;j++)box(bob,j*.018,-.009,Math.sqrt(.058**2-(j*.018)**2),.006,.058,.005,brass,metal)
    ring(bob,0,.078,0,.014,.005,gold)
    const weight=bake(bob,s*.635,1.318,.122)
    const line=[]
    cyl(line,0,0,0,.006,1,0xdec18a,0,0,0,.006,8)
    const outer=bake(line,s*.635,0,.122),inner=bake(line,s*.401,0,.122)
    pulleys.push({s,pulley,weight,outer,inner})
  }

  for(let i=0;i<3;i++){
    const x=(i-1)*.239
    cyl(b,x,1.124,-.075,.105,.025,ebony,0,half)
    ring(b,x,1.124,-.055,.095,.006,brass)
    ring(b,x,1.124,-.055,.085,.003,bronze)
    const catchParts=[]
    cyl(catchParts,0,0,0,.068,.024,bronze,metal,half)
    cyl(catchParts,0,0,.012,.058,.01,iron,metal,half)
    box(catchParts,0,0,.023,.029,.144,.023,brass,metal,.009)
    const latch=bake(catchParts,x,1.124,-.041)
    const lamp=[]
    bead(lamp,0,0,0,.023,0x77ffdf,glow,1,1,.58,16)
    const lit=bake(lamp,x,1.124,.004)
    const gleam=halo(x,1.124,.011,.176,0x63ffcb,.55)
    catches.push({latch,lit,gleam})
  }

  // The tambour travels around a quarter-circle behind the cornice.
  const row=[]
  box(row,0,0,0,.823,.055,.032,walnut,wood,.005)
  box(row,0,.021,.015,.819,.003,.004,bronze,metal)
  for(const s of pair){
    box(row,s*.334,0,.017,.044,.049,.007,mahogany,wood,.002)
    bead(row,s*.334,0,.022,.0065,brass,metal,1,1,.6,8)
  }
  const slats=new T.InstancedMesh(mergeGeometries(row),material,10)
  slats.boundingSphere=new T.Sphere(vec(0,1.27,-.028),.61)
  root.add(slats)
  const transform=new T.Matrix4()
  const rail=[]
  box(rail,0,0,0,.83,.052,.062,bronze,metal,.009)
  box(rail,0,-.005,.034,.814,.023,.007,ebony)
  for(const s of pair){
    box(rail,s*.377,0,.04,.066,.063,.066,brass,metal,.007)
    bead(rail,s*.377,0,.077,.011,iron)
    cyl(rail,s*.139,0,.055,.024,.078,bronze,metal,half)
  }
  cyl(rail,0,0,.092,.014,.302,gold,metal,0,half)
  cyl(rail,0,0,.092,.018,.23,0x462225,wood,0,half)
  const handle=bake(rail,0,0,.058)

  // A physical timing scale mirrors the co-op catch window.
  box(b,0,.978,.208,.984,.17,.104,mahogany,wood,.014)
  for(const s of pair){
    box(b,s*.22,.932,.261,.385,.004,.003,bronze,metal)
    box(b,s*.442,.932,.262,.023,.023,.003,brass,metal,0,0,0,pi/4)
  }
  box(b,0,1.02,.262,.941,.093,.014,brass,metal,.006)
  box(b,0,1.02,.27,.901,.078,.008,ink,0,.005)
  for(let j=-20;j<=20;j++)box(b,j*.021,1.035,.275,.002,j%5?.014:.029,.002,gold)
  const zoneParts=[]
  box(zoneParts,0,-.011,0,.3024,.032,.003,0xf3b544,glow)
  const zone=bake(zoneParts,0,1.018,.277)
  const pin=[]
  box(pin,0,0,0,.007,.091,.01,0xffffdf,glow)
  box(pin,0,.038,.007,.022,.022,.01,0xfff0ac,glow,0,0,0,pi/4)
  const needle=bake(pin,0,1.021,.285)
  const label=canvas(512,64,c=>{
    c.fillStyle='#27191a'; c.fillRect(0,0,512,64)
    c.strokeStyle='#c98c4d'; c.lineWidth=3;c.strokeRect(4,4,504,56)
    c.fillStyle='#ffdc86';c.textAlign='center';c.font='bold 36px Georgia'
    c.fillText('S E R V I C E    •    N°  3',256,44)
  })
  plaque(label,0,1.537,.114,.54,.067)
  for(const s of pair)for(let i=0;i<3;i++)
    box(b,s*(.291+i*.023),1.537,.114,.008,.051-.012*i,.011,brass,metal,0,0,0,s*.44)

  return (v,solved)=>{
    const lift=(v?.a??(solved?1:0))*.304
    const y=.968+lift
    if(y!==handle.position.y){
      handle.position.y=y
      for(let j=0;j<10;j++){
        const h=y+.054+j*.056,d=Math.max(0,h-1.492),r=.077,a=Math.min(d/r,pi)
        transform.makeRotationX(-a)
        transform.setPosition(0,Math.min(h,1.492)+Math.sin(a)*r-Math.max(0,d-pi*r),.058-r*(1-Math.cos(a)))
        slats.setMatrixAt(j,transform)
      }
      slats.instanceMatrix.needsUpdate=true
      for(const {s,pulley,weight,outer,inner} of pulleys){
        pulley.rotation.z=-s*lift/.117
        weight.position.y=1.332-lift
        outer.scale.y=1.493-weight.position.y-.088
        outer.position.y=1.493-outer.scale.y*.5
        inner.scale.y=1.493-y
        inner.position.y=1.493-inner.scale.y*.5
      }
    }
    for(let i=0;i<3;i++){
      const engaged=(v?.n??(solved?3:0))>i,clasp=catches[i]
      clasp.latch.rotation.z=engaged?half:0
      clasp.lit.visible=clasp.gleam.visible=engaged
    }
    zone.position.x=((v?.target??.5)-.5)*.84
    needle.position.x=((v?.value??.5)-.5)*.84
  }
}


export function makeStation(k,slot=k){
  const root=new T.Group()
  root.name=['Service hatch','Silvered mirror','Private ledger'][k]
  const w=workshop(root)
  desk(w,k)
  const act=k===0?hatch(w):k===1?mirror(w):ledger(w)
  w.done()
  act(null,false,0)
  function animate(s){
    const v=s.view==='puzzle'&&s.index===slot?s.clue:null
    act(v,!!s.found?.[slot],s.clock)
  }
  return {root,animate}
}

function silverGlass(){
  const map=canvas(768,640,(c,r)=>{
    const sky=c.createLinearGradient(30,0,510,600)
    for(const [at,col] of [[0,'#141f39'],[.27,'#405e76'],[.55,'#162c46'],[1,'#080e23']])sky.addColorStop(at,col)
    c.fillStyle=sky;c.fillRect(0,0,768,640)
    c.save()
    c.filter='blur(6px)'
    c.transform(1,-.16,.057,1,0,0)
    for(let i=0;i<5;i++){
      const x=30+i*167
      c.beginPath();c.arc(x,298,64,pi,tau);c.lineTo(x+64,627);c.lineTo(x-64,627);c.closePath()
      c.fillStyle=i<2?'#648291':'#31445e';c.fill()
      c.lineWidth=14;c.strokeStyle='#1b273e';c.stroke()
      c.fillStyle='#142337'
      for(let j=0;j<4;j++)c.fillRect(x-63,288+j*84,126,8)
      for(const s of pair)c.fillRect(x-5+s*22,247,10,380)
    }
    c.restore()
    const shadow=c.createRadialGradient(384,302,10,384,310,394)
    for(const [at,col] of [[0,'#0e2039d8'],[.41,'#15284195'],[.76,'#141d3441'],[1,'#040917f9']])shadow.addColorStop(at,col)
    c.fillStyle=shadow;c.fillRect(0,0,768,640)
    for(let j=0;j<47;j++){
      const x=r()*768,y=400+r()*170,a=r()*13+2
      const g=c.createRadialGradient(x,y,0,x,y,a)
      g.addColorStop(0,j%2?'#fac28387':'#a3e5ff99')
      g.addColorStop(.68,'#fccf8231');g.addColorStop(1,'#ffcc8800')
      c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
    }
    c.save(); c.transform(1,0,-.59,1,0,0)
    for(const [x,w,a] of [[260,64,.09],[335,16,.13],[386,4,.1],[715,90,.048],[825,20,.067]]){
      c.fillStyle='rgba(202,247,255,'+a+')';c.fillRect(x,0,w,640)
    }
    c.restore()
    for(let i=0;i<16000;i++){
      const a=r()*tau,d=1-r()**3
      c.fillStyle=i%2?'#cfdbce4c':'#0a0d1566'
      c.fillRect(384+Math.cos(a)*384*d,320+Math.sin(a)*320*d,r()*3,r()*2)
    }
  })
  const mat=new T.MeshBasicMaterial({map})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 parallax;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 V=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
      parallax=vec2(dot(V,normalize(modelMatrix[0].xyz)),V.y);
    `)
    shader.fragmentShader='varying vec2 parallax;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 tex=.5+(vMapUv-.5)*.92-parallax*.085;
      diffuseColor*=texture2D(map,tex);
    `)
  }
  return mat
}

function mirror(w){
  const {root,b,box,bead,cyl,ring,turned,wire,shadow,bake,mesh,halo}=w
  const y=1.292,z=-.129,rigs=[]
  shadow(0,-.14,1.56,.682)
  box(b,0,.885,-.14,1.222,.064,.349,mahogany,wood,.015)
  box(b,0,.917,-.14,1.193,.012,.323,bronze,metal,.005)
  box(b,0,.932,-.14,1.143,.022,.286,walnut,wood,.008)
  for(const s of pair){
    const x=s*.519
    turned(b,x,.94,z,[[.067,0],[.068,.014],[.053,.02],[.049,.045],[.032,.052],[.022,.19],[.032,.218],[.031,.367],[.052,.379],[.049,.407],[.03,.42],[0,.42]],mahogany,wood)
    for(const [a,r] of [[.024,.059],[.064,.036],[.213,.036],[.368,.046],[.405,.054]])
      cyl(b,x,.94+a,z,r,.009,brass)
    bead(b,x,1.39,z,.036,brass,metal,1,1.3,1)
    bead(b,x,1.44,z,.014,gold)
    cyl(b,x,y,z,.019,.189,brass,metal,0,half)
    cyl(b,x,y,z+.032,.043,.029,bronze,metal,half)
    ring(b,x,y,z+.049,.029,.005,gold)
    bead(b,x,y,z+.053,.015,0x21999c)
    wire(b,[[x,.98,z],[s*.414,.99,z],[s*.338,1.05,z],[s*.334,1.082,z],[s*.367,1.093,z],[s*.376,1.063,z]],.009,brass)
    wire(b,[[s*.26,.939,z],[s*.33,.969,z],[s*.387,1.015,z],[s*.426,1.025,z],[s*.446,1.005,z]],.007,bronze)
  }
  const back=new T.CylinderGeometry(.355,.355,.052,72).rotateX(half).scale(1.242,1,1)
  mesh(back,new T.MeshBasicMaterial({color:mahogany}),0,y,z-.029)
  for(const [r,t,d,c] of [[.355,.029,0,mahogany],[.369,.009,.009,bronze],[.356,.01,.026,brass],[.34,.009,.023,ebony],[.332,.005,.026,gold],[.323,.004,.019,bronze]])
    ring(b,0,y,z+d,r,t,c,c===mahogany?wood:metal,0,1.242,1,72)
  for(let i=0;i<60;i++){
    const a=tau*i/60,r=.348
    bead(b,Math.cos(a)*r*1.242,y+Math.sin(a)*r,z+.026,i%5?.0046:.0077,i%5?bronze:gold,metal,1,1,.68,6)
  }
  mesh(new T.CircleGeometry(.336,80).scale(1.242,1,1),silverGlass(),0,y,z+.01)
  for(let j=-3;j<=3;j++){
    const a=j*.264,h=.104-.009*Math.abs(j)
    box(b,Math.sin(a)*h*.57,1.613+Math.cos(a)*h*.57,z+.029,.018,h,.022,j%2?brass:bronze,metal,.005,0,0,-a)
  }
  bead(b,0,1.64,z+.056,.026,gold)
  bead(b,0,1.64,z+.074,.02,0x229b9e,metal,1,1.23,.5)
  for(const s of pair)wire(b,[[s*.026,1.644,z+.05],[s*.08,1.682,z+.046],[s*.139,1.668,z+.04],[s*.158,1.643,z+.04],[s*.141,1.634,z+.04],[s*.131,1.648,z+.04]],.005,brass)

  const highlight=[]
  ring(highlight,0,0,0,.045,.0033,0xffe7a7,glow)
  ring(highlight,0,0,0,.055,.0015,0xa89c83,glow)
  for(let i=0;i<4;i++){
    const a=i*half
    box(highlight,.065*Math.cos(a),.065*Math.sin(a),0,.017,.003,.002,gold,glow,0,0,0,a)
  }
  const target=bake(highlight,0,y,z+.028)
  const shine=halo(0,y,z+.087,.353,0xfff8cd,.4)
  for(const s of pair){
    const x=.535*s,baseZ=.198,baseY=1.045,color=s<0?0x52d4ff:0xffb446
    shadow(x,baseZ,.387,.319)
    turned(b,x,.854,baseZ,[[0,0],[.119,0],[.119,.016],[.1,.027],[.09,.031],[.082,.054],[.061,.064],[.048,.079],[.042,.177],[0,.177]],bronze)
    for(const [h,r] of [[.017,.119],[.04,.089],[.067,.062],[.13,.052]])cyl(b,x,.854+h,baseZ,r,.007,brass)
    for(let j=-3;j<=3;j++)bead(b,x+.105*Math.sin(j*.38),.884,baseZ+.105*Math.cos(j*.38),.004,gold)
    const barrel=[]
    cyl(barrel,0,0,0,.061,.195,iron,metal,half)
    for(const a of [-.084,-.054,.034,.063,.098])cyl(barrel,0,0,a,.07,.013,brass,metal,half)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      box(barrel,.061*Math.sin(a),.061*Math.cos(a),-.009,.008,.008,.08,bronze,metal,0,0,0,-a)
    }
    cyl(barrel,0,0,-.104,.044,.03,bronze,metal,half)
    cyl(barrel,0,0,-.122,.032,.009,color,glow,half)
    cyl(barrel,0,0,.109,.061,.02,bronze,metal,half)
    bead(barrel,0,0,.123,.046,color,glow,1,1,.5,16)
    const projector=bake(barrel,x,baseY,baseZ)
    const beam=new T.Group()
    beam.position.set(x,baseY,baseZ)
    root.add(beam)
    const ray=[]
    cyl(ray,0,0,.5,.0034,1,color,glow,half,0,.004,8)
    bake(ray,0,0,0,beam)
    const soft=new T.MeshBasicMaterial({color,transparent:true,opacity:.19,blending:T.AdditiveBlending,depthWrite:false})
    mesh(new T.CylinderGeometry(.02,.01,1,12,1,true).rotateX(half),soft,0,0,.5,beam)
    const spot=[]
    cyl(spot,0,0,0,.016,.004,0xfff9ea,glow,half)
    ring(spot,0,0,0,.021,.002,color,glow)
    const point=bake(spot)
    const bloom=halo(0,0,0,.184,color,.78)
    halo(0,0,.155,.165,color,.74,projector)
    rigs.push({s,projector,beam,point,bloom})
  }
  const forward=vec(0,0,1),axis=vec(0,0,0)
  return (v,solved,time)=>{
    const heat=v?.hold??(solved?1:0)
    target.rotation.z=heat*half
    shine.material.opacity=.08+heat*.83
    for(const {s,projector,beam,point,bloom} of rigs){
      const offset=v?(s<0?v.a-v.target:v.b-(1-v.target)):(solved?0:s*.39)
      const dx=offset*.485,dy=y+s*offset*.202
      point.position.set(dx,dy,z+.039)
      bloom.position.set(dx,dy,z+.059)
      axis.subVectors(point.position,beam.position)
      beam.scale.z=axis.length()
      beam.quaternion.setFromUnitVectors(forward,axis.normalize())
      projector.quaternion.copy(beam.quaternion)
      bloom.material.opacity=.76+Math.sin(time*5+s)*.09
    }
  }
}

function pages(){
  const map=canvas(1536,1024,(c,r)=>{
    const paper=c.createLinearGradient(0,0,1536,0)
    for(const [p,col] of [[0,'#bd9059'],[.028,'#e4c594'],[.17,'#ffe6b3'],[.39,'#f1d3a2'],[.475,'#e6c393'],[.497,'#815332'],[.5,'#4a2b22'],[.51,'#c79c67'],[.56,'#ffe0ad'],[.79,'#ebd2a4'],[.98,'#d7b27c'],[1,'#a47b4f']])paper.addColorStop(p,col)
    c.fillStyle=paper;c.fillRect(0,0,1536,1024)
    for(let j=0;j<160;j++){
      const x=r()*1536,y=r()*1024,d=8+r()*120
      const stain=c.createRadialGradient(x,y,0,x,y,d)
      stain.addColorStop(0,'#62280912');stain.addColorStop(1,'#7d3b0c00')
      c.fillStyle=stain;c.fillRect(x-d,y-d,2*d,2*d)
    }
    const entries=['Linen & repairs','Stillroom','Cloakroom','Hand cart','Deliveries','House flowers','Stationery','Crystal & glass','Relief staff','Piano service','Porters','Express post','Carriage','Candles','Parcel office','Glasshouse','West rooms','Restoration','Night service','Cab fares','Lacquer','Guest list','Tailoring','Photographs','Silverwork','Advance']
    for(let i=0;i<2;i++){
      c.save()
      c.translate(768*i,0)
      c.lineWidth=3;c.strokeStyle='#754c38';c.strokeRect(44,55,680,915)
      c.lineWidth=1.5;c.strokeRect(51,62,666,901)
      c.fillStyle='#452c27';c.textAlign='center'
      c.font='bold 18px Georgia';c.fillText(i?'F O L I O     N °   2 8':'F O L I O     N °   2 7',384,103)
      c.font='italic bold 64px Georgia';c.fillText(i?'Disbursements':'Private Ledger',384,175)
      c.lineWidth=2;c.strokeStyle='#9f4937';c.strokeRect(74,207,620,641)
      for(const p of [77,155,477,582,692])c.strokeRect(p,210,2,637)
      c.font='bold 20px Georgia';c.fillStyle='#872f24'
      for(const [p,t] of [[116,'No.'],[316,'PARTICULARS'],[530,'DEBIT'],[637,'CREDIT']])c.fillText(t,p,240)
      c.textAlign='left'
      for(let j=0;j<13;j++){
        const y=284+j*46,idx=i*13+j
        c.fillStyle='#33445577';c.fillRect(75,y-31,619,1.8)
        c.fillStyle=r()<.07?'#943f2b':'#303744'
        c.font='italic 28px Georgia'
        c.fillText(String(51+idx),95,y)
        c.font='italic 36px "Segoe Script", Georgia'
        c.fillText(entries[idx],166+r()*9,y+r()*4,292)
        c.font='italic 30px Georgia'
        c.fillText((5+r()*80).toFixed(2),r()>.6?490:593,y)
      }
      c.fillStyle='#4d3531';c.font='italic 26px Georgia';c.fillText('Carried forward',89,901)
      c.font='italic 42px "Segoe Script", Georgia';c.fillText(i?'L. Barrett':'A. Renard',432,929,250)
      c.save()
      c.translate(i?477:298,i?674:753)
      c.rotate(i?-.3:.19)
      c.strokeStyle='#942820b0';c.fillStyle='#942820c9';c.lineWidth=7
      c.strokeRect(-131,-41,262,82);c.lineWidth=2;c.strokeRect(-121,-31,242,62)
      c.font='bold 44px Georgia';c.textAlign='center'
      c.fillText(i?'PRIVATE':'PAID',0,16)
      c.restore()
      c.restore()
    }
    for(let i=0;i<52000;i++){
      c.fillStyle=i%2?'#fdf5cf32':'#63300f23'
      c.fillRect(r()*1536,r()*1024,.5+2*r(),1+r())
    }
    const wear=c.createLinearGradient(0,0,0,1024)
    wear.addColorStop(0,'#62341274');wear.addColorStop(.05,'#67361300')
    wear.addColorStop(.9,'#67361300');wear.addColorStop(1,'#471f1281')
    c.fillStyle=wear;c.fillRect(0,0,1536,1024)
  })
  return map
}

function bankerLamp({b,turned,cyl,ring,wire,rod,box,bead,shadow,halo}){
  const x=-.564,z=-.104
  shadow(x,z,.41,.392)
  turned(b,x,.854,z,[[0,0],[.129,0],[.132,.018],[.108,.026],[.102,.042],[.078,.05],[.057,.052],[.04,.085],[.024,.104],[.018,.127],[.019,.345],[.038,.364],[.039,.393],[0,.398]],bronze)
  for(const [h,r] of [[.018,.132],[.042,.104],[.086,.04],[.132,.026],[.319,.027],[.389,.042]])cyl(b,x,.854+h,z,r,.008,brass)
  for(let j=0;j<10;j++){
    const a=tau*j/10,dx=.02*Math.cos(a),dz=.02*Math.sin(a)
    rod(b,[x+dx,.99,z+dz],[x+dx,1.168,z+dz],.0025,brass)
  }
  for(const s of pair){
    wire(b,[[x,1.23,z],[x+s*.084,1.256,z],[x+s*.163,1.3,z],[x+s*.187,1.364,z],[x+s*.187,1.475,z]],.009,brass)
    cyl(b,x+s*.184,1.472,z,.026,.048,brass,metal,0,half)
    bead(b,x+s*.21,1.472,z,.014,bronze)
  }
  box(b,x,1.487,z,.357,.152,.219,0x098668,metal,.063,.08)
  box(b,x,1.432,z,.36,.047,.223,0x11aa78,metal,.02,.08)
  box(b,x,1.414,z,.365,.019,.229,brass,metal,.009,.08)
  box(b,x,1.402,z,.34,.016,.204,0xffecaa,glow,.008,.08)
  for(const s of pair)for(let i=0;i<2;i++)
    box(b,x+s*(.148+i*.008),1.501,z,.003,.104,.208,bronze,metal,.001,.08)
  rod(b,[x-.108,1.411,z+.037],[x-.108,1.201,z+.037],.0016,brass)
  for(let j=0;j<14;j++)bead(b,x-.108,1.391-j*.014,z+.037,.004,gold,metal,1,1,1,6)
  bead(b,x-.108,1.195,z+.037,.011,brass,metal,1,1.6,1)
  halo(x,1.384,z+.059,.452,0xffbc5f,.36)
  return halo(x,1.394,z+.108,.294,0xffe096,.56)
}

function correspondence({b,box,cyl,ring,bead,turned,wire,rod,shadow,plaque}){
  shadow(.575,.036,.421,.711)
  for(let j=0;j<4;j++){
    const a=.17-j*.083,x=.584+j*.005
    box(b,x,.866+j*.022,-.109,.283,.021,.323,0xe7ca91,0,.003,0,a)
    box(b,x,.877+j*.022,-.109,.291,.005,.336,j%2?wine:mahogany,wood,.002,0,a)
  }
  // Inkwell and a cut quill.
  const x=.575,z=-.094
  turned(b,x,.951,z,[[0,0],[.077,0],[.082,.016],[.07,.085],[.042,.107],[.041,.136],[0,.136]],0x152b37,metal,8)
  for(const h of [.012,.106,.129])cyl(b,x,.951+h,z,h===.012?.084:.049,.01,brass,metal,0,0,h===.012?.084:.049,12)
  cyl(b,x,1.09,z,.033,.006,ebony)
  const feather=canvas(160,640,(c,r)=>{
    for(let j=0;j<256;j++){
      const y=60+j*1.9,w=(Math.sin(pi*j/255)**.54)*64
      for(const s of pair){
        if((j>86&&j<96&&s>0)||(j>181&&j<187&&s<0))continue
        c.strokeStyle=s>0?(r()>.3?'#e1c9a2':'#d5b485'):(r()>.42?'#f6e4bc':'#edd8a9')
        c.lineWidth=3
        c.beginPath()
        c.moveTo(78,y)
        c.quadraticCurveTo(78+s*w*.69,y-23,78+s*w*(.9+r()*.16),y-52-r()*19)
        c.stroke()
      }
    }
    c.strokeStyle='#b58759';c.lineWidth=4;c.beginPath();c.moveTo(78,36);c.lineTo(78,636);c.stroke()
  })
  const plume=plaque(feather,.64,1.317,-.084,.117,.501,0,undefined,true)
  plume.rotation.z=-.265
  rod(b,[x,1.08,z],[.69,1.495,-.09],.0024,0xb0875d,0)
  for(let j=0;j<5;j++){
    const y=.856+j*.004
    box(b,.566+j*.004,y,.202,.307,.0038,.182,j%2?0xf5d4a1:0xd6ac78,0,0,0,.13-j*.065)
  }
  box(b,.583,.877,.202,.018,.004,.184,wine,0,.001,0,-.13)
  cyl(b,.583,.886,.205,.031,.014,0x972328,0)
  ring(b,.583,.894,.205,.022,.0025,0xdb5240,0,half)
  // A gold fob watch rests against its velvet case.
  box(b,-.539,.894,.175,.228,.076,.172,wine,0,.012,0,.15)
  cyl(b,-.541,.944,.175,.081,.027,brass)
  cyl(b,-.541,.96,.175,.071,.005,0xffe8b8)
  ring(b,-.541,.964,.175,.072,.005,gold,metal,half)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    box(b,-.541+Math.sin(a)*.058,.967,.175+Math.cos(a)*.058,.003,.002,.012,ebony,0,0,0,a)
  }
  for(const a of [.54,-1.7])box(b,-.541+.023*Math.sin(a),.969,.175+.023*Math.cos(a),.005,.003,.055,ebony,0,0,0,a)
  ring(b,-.541,.944,.086,.014,.004,gold,metal,half)
  wire(b,[[-.54,.946,.084],[-.636,.943,.108],[-.68,.876,.165],[-.661,.867,.289],[-.539,.862,.306],[-.502,.864,.267]],.0035,brass)
  shadow(-.546,.188,.327,.296)
}

function ledger(w){
  const {root,b,box,cyl,bead,ring,rod,shadow,bake,mesh,halo}=w
  const lamp=bankerLamp(w)
  correspondence(w)
  shadow(0,-.04,1.25,.765,.86)
  box(b,0,.879,-.054,.914,.044,.493,mahogany,wood,.009)
  for(const s of pair){
    box(b,s*.35,.912,-.056,.05,.038,.52,bronze,metal,.005)
    rod(b,[s*.35,.925,-.28],[s*.35,1.34,-.123],.017,brass)
    cyl(b,s*.35,.919,-.265,.031,.064,brass,metal,0,half)
  }
  const stand=new T.Group()
  stand.position.set(0,1.176,.008)
  stand.rotation.x=-.675
  root.add(stand)
  const parts=[]
  box(parts,0,0,-.024,.929,.696,.047,walnut,wood,.013)
  box(parts,0,0,.003,.904,.676,.031,0x672625,0,.011)
  box(parts,0,-.344,.028,.948,.032,.142,mahogany,wood,.01)
  box(parts,0,-.344,.098,.947,.011,.009,brass,metal,.004)
  for(const s of pair){
    box(parts,s*.219,0,.037,.425,.63,.05,0xd2a365,0,.005)
    for(let j=0;j<5;j++)
      box(parts,s*.219,0,.024+j*.008,.426,.633,.002,0xad8352)
    box(parts,s*.383,-.285,.024,.029,.217,.006,s===1?wine:jade)
    box(parts,s*.43,-.346,.103,.049,.034,.008,brass,metal,.004)
    bead(parts,s*.43,-.346,.112,.007,gold)
  }
  bake(parts,0,0,0,stand)
  const sizeX=.857,sizeY=.62
  const leaves=new T.PlaneGeometry(sizeX,sizeY,60,8)
  const pos=leaves.getAttribute('position')
  for(let j=0;j<pos.count;j++){
    const x=Math.abs(pos.getX(j)),y=pos.getY(j)
    pos.setZ(j,.066+.021*Math.sin(Math.sqrt(x/.43)*pi)-.014*Math.exp(-x*70)+.003*Math.sin(y*6+x*19))
  }
  const map=pages()
  const sweep={value:-2},power={value:0}
  const paper=new T.MeshBasicMaterial({map})
  paper.onBeforeCompile=shader=>{
    shader.uniforms.patrol=sweep
    shader.uniforms.danger=power
    shader.fragmentShader='uniform float patrol, danger;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float light=1.-smoothstep(0.,.42,abs(vMapUv.x+vMapUv.y*.28-patrol));
      outgoingLight*=mix(vec3(.96,.93,.92),vec3(.88,.41,.34),danger);
      outgoingLight+=light*vec3(.95,.28,.16);
      #include <opaque_fragment>
    `)
  }
  mesh(leaves,paper,0,0,0,stand)

  const loupe=[]
  ring(loupe,0,0,0,.09,.009,bronze,metal,0,1,1,48)
  ring(loupe,0,0,.007,.088,.004,gold,metal,0,1,1,48)
  ring(loupe,0,0,.009,.081,.0018,brass,metal,0,1,1,48)
  rod(loupe,[.062,-.062,0],[.229,-.229,0],.011,brass)
  rod(loupe,[.093,-.093,0],[.219,-.219,0],.018,ebony,wood,16)
  for(const t of [.088,.099,.211,.219])
    rod(loupe,[t,-t,0],[t+.005,-t-.005,0],.021,brass)
  bead(loupe,.228,-.228,0,.019,bronze)
  const glass=bake(loupe,.125,.01,.116,stand)
  const center={value:new T.Vector2()}
  const lens=new T.MeshBasicMaterial({map})
  lens.onBeforeCompile=shader=>{
    shader.uniforms.focusPoint=center
    shader.uniforms.danger=power
    shader.fragmentShader='uniform vec2 focusPoint; uniform float danger;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 xy=vMapUv-.5;
      float radius=length(xy);
      vec2 source=focusPoint+xy*vec2(.116,.16)*(.88+radius*.36);
      diffuseColor=texture2D(map,source);
      diffuseColor.rgb*=mix(vec3(.95,1.,1.16),vec3(.84,.53,.42),danger);
      diffuseColor.rgb+=vec3(.65,.85,1.)*(.55*pow(max(0.,1.-abs(xy.x-xy.y*.52+.21)),27.)+.32*pow(radius*2.,8.));
    `)
  }
  mesh(new T.CircleGeometry(.085,52),lens,0,0,.002,glass)
  const flash=halo(0,.05,.179,.799,0xff412c,.64,stand)
  let lastTime=0
  return (v,solved,time)=>{
    const progress=v?.hold??(solved?1:.25)
    const watch=!!v?.a, searching=!!v?.b
    const danger=!!v?.seen
    const phase=v?.value??0
    const scanning=searching&&!watch
    let x=.18, y=.076
    if(v||solved){
      x=watch?.308:(progress<.5?-.204:.204)+(scanning?.097*Math.sin(time*4):0)
      y=watch?-.152:.084-(progress>=.5?progress-.5:progress)*.45
    }
    const dt=time-lastTime
    lastTime=time
    const ease=v&&dt>0&&dt<.25?1-Math.exp(-dt*15):1
    glass.position.x+=(x-glass.position.x)*ease
    glass.position.y+=(y-glass.position.y)*ease
    glass.position.z+=((watch?.103:.121)-glass.position.z)*ease
    center.value.set(glass.position.x/sizeX+.5,glass.position.y/sizeY+.5)
    const d=danger?(phase-2.15/3.6)/(1-2.15/3.6):0
    sweep.value=danger?d*1.88-.3:-2
    power.value=danger?(watch?.34:.81):0
    flash.position.x=(sweep.value-.65)*sizeX
    flash.material.opacity=danger?(watch?.39:.78)*Math.sin(d*pi):0
    flash.visible=!!danger
    lamp.material.opacity=watch?.11:.54
  }
}
