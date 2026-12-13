import * as T from 'three'
import {rng} from '../lib/kit.js'
import {rideTimes} from './carRide.js'
import {ease} from './rideMotion.js'

// Water clinging to the outside of the window has a different scale and
// velocity from the rain in the street. Only shade the small pane of glass.
function wetGlass(car,uniforms){
  const geometry=new T.PlaneGeometry(2.38,1.88)
  const pane=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float seconds,weather,pulse,warm;
      varying vec2 st;
      vec3 hash(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.xxy+a.yzz)*a.zyx);
      }
      // Bright lower lip, dark centre, tiny highlight at the top.
      vec3 bead(vec2 q,float size){
        vec2 p=q/max(size,.0001);
        float r=dot(p,p);
        float inside=1.-smoothstep(.66,1.,r);
        float glint=(1.-smoothstep(.025,.19,dot(p-vec2(-.23,.43),p-vec2(-.23,.43))));
        float rim=smoothstep(.25,.7,r)*smoothstep(.02,.6,-p.y);
        return vec3(glint+rim*.88,inside,0.)*inside;
      }
      void main(){
        vec2 uv=st*vec2(1.27,1.);
        float wet=smoothstep(.06,.97,weather);
        vec2 q=uv*48.;
        vec3 id=hash(floor(q));
        vec2 drop=fract(q)-.16-.68*id.xy;
        float strength=smoothstep(id.z*1.16,id.z*1.16+.25,wet);
        vec3 d=bead(drop*vec2(1.,.8),.034+.093*id.y)*strength;
        // Larger drops merge and trickle down individual winding paths.
        vec2 rain=uv*vec2(18.,3.3);
        float column=floor(rain.x);
        float seed=hash(vec2(column,6.)).y;
        float t=seconds*(.12+.16*seed)+seed*11.;
        rain.y+=t+.061*sin(7.5*t);
        vec3 h=hash(floor(rain));
        float drift=.052*sin(29.*uv.y+seed*45.)+.042*sin(50.*uv.y);
        vec2 p=fract(rain)-vec2(.2+h.x*.6+drift,.097);
        float activeDrop=smoothstep(h.z*.76+.16,h.z*.76+.34,wet);
        float trace=(1.-smoothstep(.007,.039,abs(p.x)))*smoothstep(.0,.015,p.y)*(1.-smoothstep(.02,.32,p.y));
        d*=1.-trace*.91;
        d+=activeDrop*bead(p*vec2(1.,3.6),.074+.048*h.y);
        float edges=pow(abs(st.x-.5)*2.,5.)+pow(abs(st.y-.5)*2.,6.);
        float shine=.016+edges*.057+.041*weather;
        vec3 c=mix(vec3(.32,.48,.65),vec3(.81,.62,.41),.21*warm)+vec3(.31,.5,.72)*pulse;
        vec3 water=mix(vec3(.09,.15,.24),vec3(.89,.955,1.),min(1.,d.x));
        c=mix(c,water,min(1.,d.y*1.8));
        float a=shine+.27*d.y+.26*d.x+trace*activeDrop*.076;
        gl_FragColor=vec4(c,min(.77,a));
      }`
  }))
  pane.rotation.y=Math.PI/2
  pane.position.set(-1.58,1.704,1.565)
  pane.renderOrder=12
  car.add(pane)
}

// Two thousand wind-driven drops in a single draw, with depth and parallax.
function shower(car,uniforms,random){
  const vertices=[],index=[],corners=[],phases=[]
  for(let i=0;i<2100;i++){
    const x=-2-random()*12.5,y=random()*24,z=random()*31
    const speed=random(),width=.002+random()*.004
    for(const side of [-1,1])for(const end of [0,1]){
      vertices.push(x,y,z)
      corners.push(side*width,end)
      phases.push(speed)
    }
    const n=i*4
    index.push(n,n+2,n+1,n+2,n+3,n+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
  g.setAttribute('phase',new T.Float32BufferAttribute(phases,1))
  g.setIndex(index)
  const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute float phase;
      uniform float seconds,weather,pulse;
      varying float alpha;
      void main(){
        vec3 p=position;
        float t=seconds*(.79+phase*.27);
        float drift=t*2.65+sin(seconds*.83)*.71;
        p.z=mod(p.z+drift,31.)-21.;
        p.y=mod(p.y-t*12.,24.)-11.;
        p.y+=uv.y*(.13+phase*.32);
        p.z+=uv.x-uv.y*(.012+.114*weather);
        alpha=(.138+.225*phase+.15*pulse)*smoothstep(.06+phase*.54,.67+phase*.28,weather)*(1.-uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){gl_FragColor=vec4(.78,.86,1.,alpha);}
    `
  })
  m.forceSinglePass=true
  const rain=new T.Mesh(g,m)
  rain.frustumCulled=false
  rain.renderOrder=4
  car.add(rain)
  return rain
}

// Ribbons are built once around the rooftop finial. The stroke and its
// finer branches share a draw, including the violet corona along each edge.
function discharge(car,uniforms,random){
  const position=[],profile=[],indices=[]
  function segment(a,b,width,strength){
    const n=position.length/3,dx=b[0]-a[0],dy=b[1]-a[1],r=width/Math.hypot(dx,dy)
    for(const [x,y,z] of [a,b])for(const sign of [-1,1]){
      const u=x+sign*dy*r
      position.push(.56*u+.828*z,y,-.828*u+.56*z)
      profile.push(sign,strength)
    }
    indices.push(n,n+1,n+2,n+1,n+3,n+2)
  }
  function arc(a,b,rough,depth,width,energy){
    if(!depth)return segment(a,b,width,energy)
    const middle=a.map((v,i)=>(v+b[i])*.5+(random()-.5)*rough*(i===0?1:i===1?.26:.38))
    arc(a,middle,rough*.56,depth-1,width,energy)
    arc(middle,b,rough*.56,depth-1,width,energy)
  }
  const joints=[[0,0,0],[.53,1.21,0],[-.12,1.34,-.21],[1.51,3.53,.18],[.33,3.38,.16],
    [2.56,6.34,.22],[1.75,6.17,.36],[3.08,8.72,.63],[2.74,9.21,.2],[4.73,13.56,-.24],[4,17,.27]]
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i]
    arc(a,b,Math.min(1.22,Math.hypot(b[0]-a[0],b[1]-a[1])*.34),4,.339,1)
    if(i<=2)continue
    const sign=i%2?1:-1
    const outer=[b[0]+sign*(1.7+random()*4.8),b[1]*(.24+random()*.53),random()*3-1.5]
    const mid=[b[0]*.56+outer[0]*.44,b[1]*.62+outer[1]*.38,random()]
    arc(b,mid,1.15,4,.139,.7)
    arc(mid,outer,1.12,4,.075,.42)
    arc(mid,[mid[0]+sign*(.85+random()*2.3),mid[1]-.83,0],.8,4,.05,.34)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(profile,2))
  geometry.setIndex(indices)
  const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 stroke;
      void main(){
        stroke=vec3(uv,position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float contact,leader;
      varying vec3 stroke;
      void main(){
        float d=abs(stroke.x);
        float bright=1.-smoothstep(.07,.26,d);
        float channel=exp(-3.6*d);
        float energy=contact*stroke.y*smoothstep(leader-.35,leader+.21,stroke.z);
        gl_FragColor=vec4(energy*(vec3(.77,.9,1.)*bright+vec3(.41,.53,1.)*channel),1.);
      }`
  })
  mat.forceSinglePass=true
  const bolt=new T.Mesh(geometry,mat)
  bolt.renderOrder=5
  car.add(bolt)
  const glow=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'),halo=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [t,c] of [[0,'#fff'],[.03,'#fafbff'],[.12,'#b2e7ff99'],[.37,'#79aeff63'],[1,'#4969ff00']])halo.addColorStop(t,c)
  ctx.fillStyle=halo;ctx.fillRect(0,0,128,128)
  glow.material.map=new T.CanvasTexture(canvas)
  glow.renderOrder=6
  glow.position.set(.15,.065,.1)
  glow.scale.set(3.55,3.4,1)
  bolt.add(glow)
  return bolt
}

export function liftStorm(car){
  const random=rng(19387)
  const vars=Object.fromEntries(['seconds','weather','pulse','warm','contact','leader'].map(k=>[k,{value:0}]))
  wetGlass(car,vars)
  const rain=shower(car,vars,random),bolt=discharge(car,vars,random)
  return (target,t,storm,strike,flash,power,reduced)=>{
    vars.seconds.value=reduced?0:t
    vars.weather.value=storm
    vars.pulse.value=strike
    vars.warm.value=power
    vars.contact.value=flash
    vars.leader.value=15*(1-ease((t-rideTimes.bolt)/.109))-.56
    rain.visible=storm>.065&&!reduced
    bolt.position.copy(target)
    bolt.visible=flash>.001
    bolt.children[0].material.opacity=flash*ease((t-rideTimes.bolt-.068)/.087)
  }
}
