import * as T from 'three'
import {PI,sides,oval,path,radial,surface,noise} from '../mystery/world/noirKit.js'
const {sin,cos}=Math

// The sky wraps the street. Distant profiles and cloud banks stay on one
// cylinder, with the closer shop fronts and water towers in real perspective.
export function skyline(k){
  const {rnd,choose,add,matrix,unlit}=k
  const map=surface(3072,768,(c,w,h)=>{
    const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,ink] of [[0,'#6386a3'],[.39,'#8aabc1'],[.67,'#ffd8a3'],[.85,'#fff2cc'],[1,'#e6b882']])g.addColorStop(t,ink)
    rect(0,0,w,h,g)
    for(let i=0;i<12;i++)radial(c,rnd()*w,420+rnd()*190,230,[[0,'#b8e3ff75'],[1,'#8da3cc00']])
    // Layer several scales of interpolated noise to give the clouds ragged,
    // backlit edges without per-frame noise evaluation.
    const tex=document.createElement('canvas')
    for(let n=0;n<6;n++){
      tex.width=30<<n;tex.height=13<<n
      const layer=tex.getContext('2d'),d=layer.createImageData(tex.width,tex.height)
      for(let j=0;j<d.data.length;j+=4){
        const l=rnd(),dark=l<.5
        d.data[j]=dark?69:255;d.data[j+1]=dark?97:251;d.data[j+2]=dark?126:221
        d.data[j+3]=Math.abs(2*l-1)*138/(1+n*.76)
      }
      layer.putImageData(d,0,0)
      c.drawImage(tex,0,0,w,h)
    }
    function tower(x,y,b,depth,step){
      const side=b*.26,ink=['#a5a5a2','#868d93','#626e7a','#596473'][depth]
      rect(x,y,b,742-y,ink);rect(x,y,side,742-y,'#030c1a64')
      rect(x-1,y,b+2,1.6,'#9bbfd05a')
      for(let j=x+3;j<x+b-3;j+=step*.78){
        rect(j-2,y+1,.8,740-y,'#98bccc2c')
        for(let i=y+5;i<735;i+=step){
          if(rnd()>.4)continue
          rect(j,i,step*.36,step*.53,choose(['#adadb1','#e9c487','#7597aa','#f2ba73','#ffe0a4']))
        }
      }
    }
    for(let a=0;a<2;a++)for(let x=-23;x<w;){
      const b=rnd()*72+19,y=550+rnd()*109+a*29
      tower(x,y,b,a,6+a);x+=b*.95
    }
    function spire(x,y,chrysler){
      radial(c,x,y+54,150,[[0,'#c4e6fd90'],[1,'#badbff00']])
      tower(x-43,y+149,86,2,8);tower(x-33,y+80,66,2,8)
      for(let j=-4;j<=4;j++)rect(x+j*7,y+82,1,135,'#91bacc78')
      if(chrysler){
        for(let i=0;i<6;i++){
          const r=35-i*5,t=y+99-18*i
          oval(c,x,t,r,r*1.49,'#f8dda9')
          oval(c,x,t+2,r-1.4,r*1.49-1,'#697989')
          for(let a=-1;a<1;a+=.33)
            path(c,[[x+sin(a-.15)*r*.77,t-cos(a-.15)*r],[x+sin(a)*r*.91,t-cos(a)*r*1.39],[x+sin(a+.15)*r*.77,t-cos(a+.15)*r]],'#ffdf9a')
        }
        path(c,[[x-3,y],[x,y-63],[x+3,y]],'#ffeabd')
      }else{
        for(const [r,b,ht] of [[30,59,22],[24,31,29],[17,15,18],[8,-26,42],[10,-31,6],[4,-47,17],[2,-67,21]]){
          rect(x-r,y+b,r*2,ht,'#596473')
          for(let j=-r+1;j<r;j+=5)rect(x+j,y+b,2,ht-2,'#fad89f')
          rect(x-r,y+b,r*2,2,'#fff8d8')
        }
      }
      oval(c,x,y-65,2,2,'#ff6541');radial(c,x,y-65,13,[[0,'#f50a'],[1,'#f500']])
    }
    spire(818,390,true);spire(2220,397,false);spire(1590,330,true);spire(548,378,false)
    for(let x=-20;x<w;){
      const b=45+rnd()*65,y=572+rnd()*127
      tower(x+b*.23,y-12,b*.56,2,8)
      tower(x,y,b,2,9);x+=b*.84
    }
    const mist=c.createLinearGradient(0,580,0,723)
    mist.addColorStop(0,'#eed7bc00');mist.addColorStop(.66,'#f6c99953');mist.addColorStop(1,'#e0c6a9b0')
    rect(0,580,w,145,mist)
    rect(0,722,w,47,'#1c2a3a')
    radial(c,632,458,396,[[0,'#fffdea'],[.11,'#fff3bfdd'],[.37,'#ffbd7377'],[1,'#ffd99900']])
    radial(c,632,458,86,[[0,'#ffffff'],[.24,'#ffffe6'],[.26,'#fffcd3ab'],[1,'#fff4ad00']])
    noise(c,w,h,rnd,7)
  })
  const city=unlit(map,{side:T.BackSide,fog:false})
  add(new T.CylinderGeometry(39,39,48,96,1,true),matrix(0,21,-35,1,1,1),0xffffff,city)
  // A sliced shaft of amber light through the elevated spans. Each band
  // has feathered edges and fades at the pavement and overhead.
  const beams=surface(768,512,(c,w,h)=>{
    for(const [x,width,strength] of [[92,91,.12],[175,21,.062],[274,117,.105],[360,31,.057],[467,29,.068],[516,83,.091],[665,65,.074]]){
      const light=c.createLinearGradient(x-width,0,x+width,0)
      for(const [f,k] of [[0,0],[.25,.56],[.52,1],[.63,.88],[1,0]])light.addColorStop(f,'rgba(255,213,138,'+k*strength+')')
      c.fillStyle=light;c.fillRect(x-width,0,width*2,h)
    }
    c.globalCompositeOperation='destination-in'
    const fade=c.createLinearGradient(0,0,0,h)
    for(const [v,col] of [[0,'#fff0'],[.18,'#fff'],[.59,'#fffb'],[1,'#fff0']])fade.addColorStop(v,col)
    c.fillStyle=fade;c.fillRect(0,0,w,h)
  })
  const material=unlit(beams,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false})
  for(const [x,z] of [[10,-30],[-6,-32]]){
    const sheet=new T.PlaneGeometry(22,10)
    const p=sheet.attributes.position
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)
      p.setXYZ(i,y*1.84,y,p.getX(i)+y*.47)
    }
    add(sheet,matrix(x,4.81,z,1,1,1),0xffffff,material)
  }
  return city
}

export function pavement(k,cab){
  const {unlit,plane,rnd}=k
  // Surface height and the broken reflection mask use different scales.
  // Project the reflected view ray onto a simplified light elevation of
  // the two street walls and onto the moving cab's lights.
  const grain=surface(512,512,(c,w,h)=>{
    c.fillStyle='#788080';c.fillRect(0,0,w,h)
    for(let n=0;n<5300;n++){
      const x=rnd()*w,y=rnd()*h,r=.7+rnd()**4*14
      oval(c,x,y,r*2,r*.51,rnd()>.5?'#fff2':'#0002',rnd()*.28)
    }
    for(let i=0;i<28;i++){
      let x=rnd()*w,y=rnd()*h
      for(let j=0;j<22;j++){
        let a=x+rnd()*9-2,b=y+rnd()*10-3
        path(c,[[x,y],[a,b]],null,'#0e14195d',rnd()+.1);x=a;y=b
      }
    }
    noise(c,w,h,rnd,63)
  },true)
  const road=unlit(grain)
  road.onBeforeCompile=s=>{
    s.uniforms.taxi={value:cab.position}
    s.uniforms.steering={get value(){return cab.rotation.y}}
    s.vertexShader='varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld=position;')
    s.fragmentShader='varying vec3 world; uniform vec3 taxi; uniform float steering;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=world.xz;
      float rough=texture2D(map,p*.41).g;
      float water=texture2D(map,p*vec2(.09,.22)).g;
      float wet=smoothstep(.1,.26,water);
      vec3 ray=world-cameraPosition;
      vec3 dir=normalize(vec3(ray.x,-ray.y,ray.z));
      float ground=step(p.y,-37.);
      vec2 tile=abs(fract((p+vec2(0.,37.))/1.2)-.5);
      float seam=smoothstep(.484,.499,max(tile.x,tile.y));
      float dist=length(ray);
      vec3 ink=mix(vec3(.037,.051,.061),vec3(.149,.154,.166)*(1.-.71*seam),ground);
      ink*=(rough+.11)*2.7;
      float dz=dir.z<0.?-45.9-p.y:-23.-p.y;
      float reach=min(120.,abs(dz)/max(.015,abs(dir.z)));
      vec2 hit=world.xy+dir.xy*reach;
      vec2 roughness=(vec2(rough,water)-.205)*vec2(.72,2.3);
      hit+=roughness*(.7+.11*reach);
      vec3 gold=vec3(1.,.52,.18);
      float grid=abs(fract((hit.x+1.6)/3.2)-.5);
      vec3 reflection=vec3(.132,.184,.224)+gold*(1.-smoothstep(.17,.33,grid))*(.08+.12*sin(hit.x*2.1))*(1.-smoothstep(.21,.46,abs(fract(hit.y/3.4)-.48)));
      if(dir.z<0.){
        float door=1.-smoothstep(1.9,2.5,abs(hit.x));
        reflection+=gold*(door*(.12+.4*(1.-smoothstep(1.5,2.8,abs(hit.y-2.8))))+.38*(1.-smoothstep(0.,.86,abs(abs(hit.x)-3.8))));
        float awn=abs((-42.-p.y)/dir.z);
        vec2 sign=world.xy+dir.xy*awn+roughness*1.3;
        reflection+=gold*(1.-smoothstep(3.4,3.92,abs(sign.x)))*(1.-smoothstep(.04,.6,abs(sign.y-4.99)));
      }else{
        reflection+=vec3(.5,.07,.025)*(1.-smoothstep(0.,1.1,abs(hit.y-3.6)))*(.6+.4*sin(hit.x*1.7));
      }
      float sun=pow(max(0.,dot(dir,normalize(vec3(1.,.41,.265)))),11.);
      reflection+=vec3(.94,.56,.29)*sun*(.6+rough*4.);
      // Down-sun shadows and a broken virtual image of the moving body
      // keep the tires grounded even as the cab yaws across the lane.
      float c=cos(steering),s=sin(steering);
      mat2 local=mat2(c,s,-s,c);
      vec2 rel=local*(p-taxi.xz);
      vec2 d=abs(rel);
      vec2 umbra=abs(local*(p+vec2(1.54,.41)-taxi.xz));
      float shade=(1.-smoothstep(2.45,3.43,umbra.x))*(1.-smoothstep(.74,1.28,umbra.y));
      vec2 facing=local*dir.xz;
      float projection=(sign(rel.y)*.88-rel.y)/(abs(facing.y)<.01?.01:facing.y);
      vec2 mirage=vec2(rel.x+projection*facing.x,projection*dir.y)+roughness*vec2(.37,.19);
      float side=step(0.,projection)*(1.-smoothstep(1.92,2.19,abs(mirage.x)))*(1.-smoothstep(.80,1.07,mirage.y));
      float wheel=1.-smoothstep(.29,.5,length(vec2(abs(mirage.x)-1.56,mirage.y-.38)));
      vec3 body=mix(vec3(.032,.024,.018),vec3(.96,.424,.067),smoothstep(.31,.48,mirage.y)*(1.-wheel));
      reflection=mix(reflection,body,side*.88);
      ink*=1.-.59*shade;
      ink*=1.-.92*(1.-smoothstep(.87,1.25,d.y))*(1.-smoothstep(1.74,2.5,d.x));
      float lampX=p.x-taxi.x+roughness.x;
      float lampZ=abs(abs(p.y-taxi.z+roughness.y*.4)-.77);
      reflection+=vec3(1.,.032,.012)*exp(-abs(lampX-2.02)*2.-lampZ*2.1);
      reflection+=vec3(.92,.66,.39)*exp(-abs(lampX+3.4)*.6-lampZ*2.);
      vec2 lamp=vec2(mod(p.x+6.,12.)-6.,p.y+37.5);
      reflection+=gold*exp(-abs(lamp.x+5.48+roughness.x)*2.6-abs(lamp.y)*.28);
      // Soft contact at the edge of the carpet, colonnade and lampposts.
      vec2 post=vec2(mod(p.x+11.48,12.)-6.,p.y+37.4);
      float contact=1.-.81*exp(-3.6*length(post));
      vec2 stair=max(vec2(0.),vec2(abs(p.x)-3.29,p.y+41.));
      contact*=1.-.72*exp(-4.15*length(stair));
      contact*=.48+.52*smoothstep(-45.95,-44.61,p.y);
      float strength=(.08+.58*pow(1.-dir.y,2.))*(.1+wet*.85+.45*rough);
      float shadow=1.-.87*(1.-smoothstep(.85,1.36,d.y))*(1.-smoothstep(1.9,2.7,d.x));
      float tyre=length((d-vec2(1.56,.87))*vec2(1.,1.55));
      shadow*=.23+.77*smoothstep(.07,.36,tyre);
      diffuseColor.rgb=(ink+strength*reflection*(1.-shade*.44))*shadow*contact;
    `)
  }
  plane(0,-.125,-29,102,16,0xffffff,road,[-PI/2,0,0])
  plane(0,0,-41.6,102,9.2,0xffffff,road,[-PI/2,0,0])
  for(const z of [-36.92,-23.08])k.box(0,-.065,z,97,.138,.166,0x6c7c87,k.marble)
  for(let i=-14;i<=14;i++)k.box(i*3.7,-.125,-30,1.8,.014,.105,0x98856d)
}

export function downpour(scene,k,taxi){
  const pos=[],a=[],end=[],g=new T.BufferGeometry()
  for(let i=0;i<2475;i++){
    const x=k.rnd()*47-21,y=k.rnd()*14,z=k.rnd()*24-47
    pos.push(x,y,z,x+.021,y+.087+k.rnd()*.106,z+.009)
    const v=8+k.rnd()*3.4
    a.push(v,v);end.push(0,pos[pos.length-2]-y)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('speed',new T.Float32BufferAttribute(a,1))
  g.setAttribute('tip',new T.Float32BufferAttribute(end,1))
  const time={value:0},rain=new T.LineSegments(g,new T.ShaderMaterial({
    uniforms:{time,cab:{value:taxi.position}},
    vertexShader:`
      attribute float speed,tip;
      uniform float time;
      uniform vec3 cab;
      varying float light;
      void main(){
        vec3 p=position;
        float len=mod(position.y-tip-time*speed,14.)+tip;
        p.y=len-.12;
        p.x+=len*.156;p.z+=len*.075;
        vec3 d=abs(p-cab);
        float cover=float(d.x<2.25&&d.z<1.1&&p.y<1.97||abs(p.x)<3.7&&p.z< -41.9&&p.y<5.03);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        light=(1.-cover)*smoothstep(.36,2.,-mv.z)*(1.-smoothstep(7.,18.,-mv.z))*(.058+.054*mod(speed,1.));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        gl_FragColor=vec4(.97,.91,.81,light);
      }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  rain.name='Sunshower';rain.frustumCulled=false;scene.add(rain)
  return (t,reduced)=>{time.value=t*(reduced?.37:1)}
}
