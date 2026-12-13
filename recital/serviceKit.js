import * as T from 'three'
import {atelier, surface, radial, path, oval, noise, PI, tau, sides} from '../mystery/world/noirKit.js'
const {sin,cos}=Math
export const flat=[-PI/2,0,0],front=[PI/2,0,0]
export const bronze=0xc28c4e,rim=0xffdb88,coal=0x161a1d,iron=0x48545a,red=0xb42920

function lettering(k){
  const labels=new Map()
  const map=surface(1024,1024,c=>{
    const texts=['E L E V A T O R','M E R I D I A N','T O O L S','HIGH   VOLTAGE','S T E A M','F E E D   P U M P','F I R E   •   1','F I R E   •   2',
      'W M E R    •    NEW YORK','B E A C O N','A E R I A L','GENERATOR  No.  2','P O W E R','C I R C U I T S','A','B','C','D',
      'O N   A I R','B O I L E R   R O O M','S E R V I C E','R O O F','DISTRESS   SIGNAL','NIGHT   SERVICE']
    for(const [i,text] of texts.entries()){
      const x=i%2*512,y=Math.floor(i/2)*56
      c.save();c.translate(x,y)
      c.fillStyle=[3,6,7,18,22].includes(i)?'#691c10':'#112326';c.fillRect(0,0,512,56)
      c.fillStyle=c.strokeStyle='#f6d598';c.lineWidth=1.8;c.strokeRect(4,4,504,48)
      c.font='bold 33px Georgia';c.textAlign='center'
      if(text.length===1)c.scale(4,1)
      c.fillText(text,text.length===1?64:256,39,445)
      c.restore()
      labels.set(text,[x,y,512,56])
    }
    for(const [i,text] of ['PSI','V','A','KC'].entries()){
      const x=i*256+128
      c.save();c.translate(x,814)
      radial(c,0,0,128,[[0,'#fff1bd'],[.79,'#e3c58d'],[.92,'#976d42'],[1,'#20171a']])
      for(let j=-25;j<=25;j++){
        const a=j*.092
        c.save();c.rotate(a)
        c.fillStyle=j>18?'#b22214':'#201c17';c.fillRect(-1.3,-108,2.6,j%5===0?18:9)
        c.restore()
        if(j%5===0){
          c.fillStyle='#211d16';c.font='bold 14px Georgia';c.textAlign='center'
          c.fillText((j+25)*4,76*sin(a),6-76*cos(a))
        }
      }
      c.font='bold 25px Georgia';c.fillText(text,0,63)
      c.font='bold 11px Georgia';c.fillText('MERIDIAN',0,-36)
      c.rotate([.48,-.84,1.06,-.31][i])
      path(c,[[-5,23],[0,-103],[5,23]],'#b12714','#3c231c',1.2)
      oval(c,0,0,9,9,'#382b21');oval(c,-2,-3,3,3,'#f5c173')
      c.restore()
      labels.set(text==="A"?"amp":text,[x-128,686,256,256])
    }
    noise(c,1024,1024,k.rnd,12)
  })
  const enamel=k.unlit(map)
  function stamp(text,x,y,z,w,h,ink=0xffffff){
    const [u,v,du,dv]=labels.get(text)
    const g=du===dv?new T.CircleGeometry(.5,32):new T.PlaneGeometry()
    const a=g.attributes.uv
    for(let i=0;i<a.count;i++)a.setXY(i,(u+1+a.getX(i)*(du-2))/1024,1-(v+1+(1-a.getY(i))*(dv-2))/1024)
    k.add(g,k.matrix(x,y,z,w,h,1),ink,enamel)
  }
  function gauge(x,y,z,r,unit){
    k.cyl(x,y,z,r*1.12,r*.6,coal,k.metal,24,r*1.12,front)
    k.cyl(x,y,z+r*.33,r*1.05,r*.15,bronze,k.gold,32,r*1.05,front)
    k.ring(x,y,z+r*.43,r*.978,r*.066,rim,k.gold)
    stamp(unit,x,y,z+r*.435,r*1.91,r*1.91)
  }
  return {stamp,gauge}
}

// Ripples share one draw call. The two basement sources sit directly under
// the leaking couplings. On the open roof the rings are scattered by rain.
function ripples(k,roof){
  const count=roof?248:6
  const g=new T.RingGeometry(.929,1,18)
  g.rotateX(-PI/2)
  const m=new T.MeshBasicMaterial({color:0xb2d6ed,transparent:true,opacity:.27,
    depthWrite:false,blending:T.AdditiveBlending})
  const batch=new T.InstancedMesh(g,m,count)
  const pos=Array.from({length:count},(_,i)=>roof?[k.rnd()*27-13.5,k.rnd()*17-8.5,k.rnd()]:
    [i<3?-1.304:3.49,i<3?1.17:2.23,(i%3)/3])
  k.group.add(batch)
  const matrix=new T.Matrix4(),ink=new T.Color()
  batch.frustumCulled=false
  return (t,p)=>{
    batch.visible=!roof||p<.99
    m.opacity=roof?.19*(1-p):.34
    if(!batch.visible)return
    for(let i=0;i<count;i++){
      const [x,z,seed]=pos[i],u=(t*(roof?1.74:1.146)+seed)%1
      const r=.013+(roof?.138:.39)*u
      batch.setMatrixAt(i,matrix.makeScale(r,1,r).setPosition(x,.009,z))
      batch.setColorAt(i,ink.setScalar((1-u)**2))
    }
    batch.instanceMatrix.needsUpdate=batch.instanceColor.needsUpdate=true
  }
}

function deck(k,roof){
  const map=surface(512,512,(c,w,h)=>{
    c.fillStyle=roof?'#485761':'#6a706e';c.fillRect(0,0,w,h)
    for(let i=0;i<900;i++){
      oval(c,k.rnd()*w,k.rnd()*h,k.rnd()*79,k.rnd()*42,i%2?'#d7cab811':'#11152218',k.rnd()*2)
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*128,y=j*128
      c.lineWidth=2;c.strokeStyle='#1a1e20';c.strokeRect(x,y,128,128)
      c.strokeStyle='#9ca1a2';c.lineWidth=1.2;c.strokeRect(x+2,y+2,124,124)
      for(const a of [7,121])for(const b of [7,121])oval(c,x+a,y+b,1.5,1.5,'#22272c')
    }
    noise(c,w,h,k.rnd,48)
  },true)
  const floor=k.phong(map,46,0x434d53)
  const time={value:0},live={value:0},splash=ripples(k,roof)
  floor.customProgramCacheKey=()=>roof?'roofDeck':'basementDeck'
  floor.onBeforeCompile=s=>{
    s.uniforms.clockWet=time;s.uniforms.powerWet=live
    s.vertexShader='varying vec3 wetPos;\n'+s.vertexShader.replace('#include <project_vertex>',
      'wetPos=(modelMatrix*vec4(position,1.)).xyz;\n#include <project_vertex>')
    s.fragmentShader=`
      varying vec3 wetPos;
      uniform float clockWet, powerWet;
      float glint(vec3 imagePos, vec3 dir, float width){
        vec3 v=normalize(imagePos-wetPos);
        float d=length((dir-v)*vec3(3.6,1.,3.6));
        return 1./(1.+width*d*d);
      }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=wetPos.xz;
      float grit=texture2D(map,p*.29).r;
      float wet=smoothstep(.049,.143,texture2D(map,p*.12+vec2(.04,.33)).r+grit*.46);
      vec2 r=vec2(sin(p.x*52.+p.y*14.+clockWet),cos(p.y*63.-clockWet+p.x*21.));
      vec3 dir=normalize(reflect(wetPos-cameraPosition,vec3(0.,1.,0.))+
          vec3((grit-.09)*.31+r.x*.009,r.y*.027+grit*.29,0.));
      float fresnel=pow(1.-abs(dir.y),2.);
      float left=glint(vec3(-7.,2.37,${roof?'116.':'76.'}),dir,64.);
      float right=glint(vec3(7.,2.37,${roof?'116.':'76.'}),dir,64.);
      vec3 light=vec3(1.,.42,.113)*(left+right)*1.18;
      ${roof?`
        light+=vec3(.23,.43,.71)*fresnel*.63;
        light+=vec3(1.,.47,.18)*powerWet*(.34+glint(vec3(.7,5.,89.),dir,9.));
        light+=vec3(1.,.015,.01)*glint(vec3(7.28,9.8,113.43),dir,55.);
      `:`
        light+=vec3(1.,.147,.034)*(glint(vec3(-2.86,1.18,76.38),dir,9.)+glint(vec3(2.86,1.18,76.38),dir,9.));
        light+=vec3(.2,.63,.92)*glint(vec3(0.,3.5,71.3),dir,19.);
        light+=vec3(1.,.62,.21)*powerWet*glint(vec3(0.,3.45,79.),dir,23.);
      `}
      outgoingLight+=light*(.18+.82*wet)*(.2+fresnel*1.5)*(.54+grit*2.);
      #include <opaque_fragment>`)
  }
  k.plane(0,0,0,28.22,18.22,0xffffff,floor,flat,6,4,66,44)
  return (t,p)=>{time.value=t;live.value=p;splash(t,p)}
}

export function* workshop(scene,roof){
  const group=new T.Group()
  group.position.z=roof?120:80
  scene.add(group)
  const k=atelier(group,roof?1940:1927)
  k.group=group
  yield
  k.metal=k.phong(surface(256,256,(c,w,h)=>{
    c.fillStyle='#d8d8d3';c.fillRect(0,0,w,h)
    for(let i=0;i<128;i++)oval(c,k.rnd()*w,k.rnd()*h,k.rnd()*13,k.rnd()*52,'#5b34141a')
    noise(c,w,h,k.rnd,39)
  },true),34,0x5b6671)
  const env=new T.CubeTexture(Array.from({length:6},(_,i)=>surface(64,64,c=>{
    c.fillStyle='#050a11';c.fillRect(0,0,64,64)
    if(i===3)return
    c.filter='blur(2px)'
    c.fillStyle=roof?'#bfdafc':'#77b3d1';c.fillRect(0,8,64,7)
    for(const x of [7,15,41])c.fillRect(x,19,4,15)
    c.fillStyle='#edac5d';c.fillRect(49,24,9,12);c.fillRect(0,46,64,3)
  }).image))
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  for(const m of [k.gold,k.metal]){m.envMap=env;m.combine=T.AddOperation}
  k.gold.reflectivity=.18;k.metal.reflectivity=.074
  yield
  Object.assign(k,lettering(k))
  yield
  k.wet=deck(k,roof)
  yield
  const {at,box,stamp,rod,metal,gold,shade,pool,ball,basic,halo}=k
  at(9,0,6,PI,()=>{
    shade(0,0,2.6,2.2)
    box(0,1.11,0,1.4,2.15,1,0x426260,metal)
    for(const y of [.11,2.15])box(0,y,0,1.44,.095,1.04,iron,metal)
    for(const s of sides){
      const x=s*.337
      box(x,1.12,.506,.655,1.98,.025,0x70908a,metal)
      for(const y of [.27,1.72])for(let i=0;i<5;i++){
        box(x,y+i*.058,.52,.41,.028,.012,coal)
        box(x,y+.019+i*.058,.531,.434,.024,.035,0x597972,metal,[-.39,0,0])
      }
      for(const y of [.29,1.08,1.93])box(s*.643,y,.53,.044,.124,.032,bronze,gold)
      rod([s*.094,.93,.556],[s*.094,1.18,.556],.027,rim,gold)
      for(const y of [.93,1.18])box(s*.094,y,.545,.068,.052,.057,bronze,gold)
    }
    stamp('T O O L S',-.338,1.51,.521,.457,.112)
    pool(0,1.72,.94,2.1,0xffd991,2.8)
  })
  at(0,0,8.76,PI,()=>{
    shade(0,0,5.2,2.86)
    box(0,1.8,-.98,3.86,3.61,2,0x39484d,metal)
    for(let i=0;i<3;i++)box(0,3.61+.09*i,-1,4.09+.18*i,.12,2.4+.11*i,iron,metal)
    for(const s of sides){
      box(s*.594,1.303,.043,1.18,2.6,.059,bronze,metal)
      for(let j=0;j<4;j++)box(s*(1.22+j*.134),1.4,.065,.11,2.82-j*.061,.16,bronze,gold)
      for(let j=0;j<6;j++){
        const a=s*(.107+j*.175)
        for(const t of sides)rod([a,1.31+t*1.22,.085],[s*.096,1.31+t*(.18+j*.075),.085],.014,rim,gold)
        rod([a,.079,.096],[a,2.53,.096],.01,coal,metal)
      }
      for(const y of [.082,2.54])box(s*.597,y,.09,1.062,.031,.017,rim,gold)
      box(s*1.754,1.5,.076,.17,.39,.078,coal,metal)
      ball(s*1.754,1.5,.123,.06,.06,.051,0xffd477,basic)
    }
    box(0,2.81,.068,2.57,.37,.095,bronze,gold)
    stamp('E L E V A T O R',0,2.81,.12,2.44,.294)
    stamp(roof?'R O O F':'B O I L E R   R O O M',0,3.27,.042,1.97,.229)
    box(0,2.58,.12,2.19,.06,.048,0xffdd8f,basic)
    halo(0,2.55,.23,3.4,1.42,0xff9651,.42)
    pool(0,1.82,.6,3.74,0xffd680,5)
  })
  return k
}

function schematic(k){
  const drawing=surface(1024,576,(c,w,h)=>{
    c.fillStyle='#193a49';c.fillRect(0,0,w,h)
    c.fillStyle='#7291a447'
    for(let x=0;x<w;x+=19)c.fillRect(x,0,1,h)
    for(let y=0;y<h;y+=19)c.fillRect(0,y,w,1)
    const line=p=>path(c,p,null,'#f2deb0',3)
    c.fillStyle=c.strokeStyle='#f2deb0';c.textAlign='center'
    c.lineWidth=3;c.strokeRect(13,13,w-26,h-26)
    c.font='29px Georgia';c.fillText('M E R I D I A N    /    E L E C T R I C A L    P L A N T',512,63)
    c.font='20px monospace';c.fillText('DISTRIBUTION  BOARD     •     NIGHT  SERVICE',512,98)
    for(let i=0;i<4;i++){
      const x=173+226*i
      line([[x,148],[x,212],[x+24,220],[x-24,239],[x+24,262],[x,268],[x,309]])
      line([[x,310],[x-38,369]])
      line([[x,371],[x,409]])
      for(const y of [148,307,371])oval(c,x,y,6,6,'#ffe7b1')
      c.strokeStyle='#f2deb0';c.strokeRect(x-67,409,134,60)
      c.fillStyle='#fff0bd';c.font='bold 33px Georgia';c.fillText('ABCD'[i],x,451)
      c.font='18px monospace';c.fillText(['LIFT','LIGHTS','PUMPS','RADIO'][i],x,502)
      c.fillStyle='#f2deb0'
    }
    line([[67,148],[957,148]]);line([[67,535],[957,535]])
    for(let j=0;j<8;j++)oval(c,k.rnd()*w,k.rnd()*h,70,91,'#97754512')
    noise(c,w,h,k.rnd,20)
  })
  k.plane(0,1.419,.023,1.831,1.036,0xffffff,k.unlit(drawing))
  for(const x of [-.883,.883])for(const y of [.927,1.902])k.ball(x,y,.036,.018,.018,.016,rim,k.gold)
}

function radio(k){
  const {box,ball,ring,cyl,gauge,gold,metal,plane}=k
  const dial=surface(768,192,(c,w,h)=>{
    c.fillStyle='#efbf76';c.fillRect(0,0,w,h)
    for(let j=0;j<2;j++)for(let i=0;i<=100;i++){
      c.fillStyle='#452611';c.fillRect(24+i*7.2,21+j*82,2,i%5?14:27)
      c.textAlign='center';c.font='bold 18px Georgia'
      if(i%10===0)c.fillText((j?5:540)+i*(j?.1:11),24+i*7.2,72+j*82)
    }
    c.fillStyle='#aa2517';c.fillRect(281,0,5,h)
    noise(c,w,h,k.rnd,15)
  })
  box(0,1.416,.024,1.901,.997,.079,0x723d20,k.wood)
  box(-.36,1.48,.071,1.018,.71,.05,coal)
  for(let i=0;i<14;i++)box(-.82+i*.071,1.48,.11,.029,.686,.036,bronze,gold)
  box(.52,1.513,.084,.748,.705,.042,iron,metal)
  plane(.52,1.684,.111,.675,.176,0xffffff,k.unlit(dial))
  gauge(.52,1.376,.106,.165,'KC')
  for(const x of [-.48,-.247,.256,.777]){
    cyl(x,1.018,.119,.069,.096,coal,metal,20,.062,front)
    ring(x,1.018,.169,.053,.007,rim,gold,null,tau,18)
    box(x+.015,1.043,.173,.008,.045,.012,rim,gold,[0,0,-.45])
  }
  // Ribbed chrome microphone on its own weighted stand.
  cyl(-.72,.88,.253,.154,.055,coal,metal)
  cyl(-.72,1.119,.252,.027,.475,bronze,gold)
  ball(-.72,1.424,.25,.151,.194,.095,coal,metal,16)
  for(let i=-4;i<=4;i++)box(-.72,1.424+i*.034,.342,.28-i*i*.006,.015,.011,rim,gold)
  box(-.72,1.424,.354,.026,.337,.014,bronze,gold)
  k.pipe([[-.72,.87,.285],[-.79,.844,.402],[-.85,.43,.272],[-.69,.21,.192],[-.43,.36,.07]],.014,coal)
}

// Each lever is a single movable mesh. The indicator studs share one
// instanced buffer so their colors can follow the operator's input.
function controls(k,roof){
  const {box,stamp,gauge,cyl,ring,gold,metal,group}=k
  const xs=roof?[0]:[-.706,-.236,.236,.706]
  for(const [i,x] of xs.entries()){
    if(!roof)stamp('ABCD'[i],x,1.704,.032,.233,.112)
    else stamp('DISTRESS   SIGNAL',x,1.701,.034,1.045,.119)
    box(x,1.32,.04,.353,.57,.046,bronze,gold)
    box(x,1.32,.068,.307,.521,.018,coal)
    box(x,1.32,.08,.072,.45,.02,0x080906)
    for(const s of sides){
      box(x+s*.088,1.325,.105,.044,.134,.116,iron,metal)
      for(const t of sides)box(x+s*.122,1.313+t*.215,.09,.023,.023,.021,rim,gold)
    }
    if(!roof){
      cyl(x,1.873,.083,.044,.166,0x9ebcc4,k.glass)
      for(const t of sides)cyl(x,1.873+t*.084,.083,.051,.048,bronze,gold)
      cyl(x,1.873,.083,.013,.146,rim,k.basic)
    }
    ring(x,.962,.051,.05,.008,bronze,gold,null,tau,18)
  }
  if(roof)for(const s of sides){
    gauge(s*.628,1.395,.07,.21,s>0?'V':'amp')
    for(let j=0;j<6;j++)box(s*.625,1.036+j*.028,.057,.34,.013,.033,iron,metal)
  }
  const levers=[],lights=new T.InstancedMesh(new T.SphereGeometry(.041,10,6),new T.MeshBasicMaterial(),xs.length)
  const col=new T.Color()
  group.add(lights)
  return function mount(){
    // Flush the architectural batch first, then draw a local-space handle.
    k.finish()
    const index=group.children.length
    for(const s of sides){
      box(s*.054,0,.112,.019,.034,.254,bronze,gold)
      cyl(s*.106,0,.254,.042,.027,bronze,gold,10,.042,[0,0,PI/2])
    }
    cyl(0,0,.254,.048,.193,red,gold,14,.048,[0,0,PI/2])
    k.finish()
    const handle=group.children[index]
    xs.forEach((x,i)=>{
      const lever=i===0?handle:handle.clone()
      lever.position.set(7+x,1.32,-3.875);group.add(lever);levers.push(lever)
      lights.setMatrixAt(i,new T.Matrix4().makeTranslation(7+x,.962,-3.933))
    })
    return s=>{
      for(let i=0;i<xs.length;i++){
        const on=roof?s.beacon:(s.breakers?.[i]??s.power)
        levers[i].rotation.x=.91-1.82*Number(on||0)
        lights.setColorAt(i,col.setHex(!roof&&!s.power&&s.breakerPick===i?0xffcf72:on?0x79ffbc:0xd12c16))
      }
      lights.instanceColor.needsUpdate=true
    }
  }
}

export function* stations(k,roof){
  const {at,shade,box,stamp,metal,gold,halo,pool,rod,cyl,basic}=k
  let mount
  for(const s of sides){
    at(s*7,0,-4,0,()=>{
      shade(0,-.26,3.9,2.51)
      box(0,1.101,-.33,2.114,2.156,.647,roof?0x304249:0x345450,metal)
      box(0,1.507,.001,2.025,1.37,.029,0x172324,metal)
      box(0,.088,-.3,2.22,.158,.802,coal,metal)
      box(0,.818,-.112,2.178,.089,1.028,0x67432a,k.wood)
      for(const t of sides){
        box(t*1.022,1.464,.028,.056,1.454,.073,bronze,gold)
        box(t*.511,.451,.002,.962,.509,.027,0x253231,metal)
        for(let j=0;j<7;j++)box(t*.51,.301+.049*j,.031,.683,.028,.071,iron,metal,[-.29,0,0])
        rod([t*.71,2.161,-.17],[t*.71,2.344,.249],.022,bronze,gold)
      }
      box(0,2.208,-.109,2.219,.092,1.136,coal,metal)
      box(0,2.28,.253,1.52,.104,.199,bronze,gold)
      cyl(0,2.229,.264,.048,1.448,0xffe4a6,basic,16,.048,[0,0,PI/2])
      halo(0,2.222,.397,2.33,1.306,0xffb865,.51)
      pool(0,1.971,.376,2.61,0xffdc96,4.3)
      stamp(roof?s<0?'W M E R    •    NEW YORK':'B E A C O N':s<0?'C I R C U I T S':'P O W E R',0,2.074,.04,1.796,.157)
      if(s<0){if(roof)radio(k);else schematic(k)}
      else mount=controls(k,roof)
    })
    yield
  }
  return mount()
}
