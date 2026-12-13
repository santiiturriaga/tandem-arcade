import * as T from 'three'
import {atelier,surface,noise,oval} from '../mystery/world/noirKit.js'
import {pi,tau,range,sides,mesh,ink,top} from './renderKit.js'
import {rng} from '../lib/kit.js'

function water(world){
  const r=rng(318)
  const waves=surface(512,512,(c,w,h)=>{
    c.fillStyle='#858585';c.fillRect(0,0,w,h)
    for(let i=0;i<9500;i++){
      const x=r()*w,y=r()*h,dx=2+14*r(),dy=.5+r()*2
      const col=r()<.5?'#ffffff5c':'#00000053'
      oval(c,x,y,dx,dy,col,(r()-.5)*.65)
    }
    noise(c,w,h,r,20)
  },true)
  const time={value:0}
  const sea=new T.ShaderMaterial({
    uniforms:{waves:{value:waves},time},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform sampler2D waves;
      uniform float time;
      void main(){
        vec2 q=p.xz*.059;
        float a=texture2D(waves,q+vec2(.011,-.034)*time).r;
        float b=texture2D(waves,.61*q+vec2(-.017,.011)*time+vec2(.029,a*.014)).r;
        float deep=smoothstep(9.,42.,length(p.xz));
        vec3 c=mix(vec3(.013,.45,.47),vec3(.018,.18,.30),deep);
        float shade=smoothstep(4.,9.,abs(p.x)+.34*(a+b));
        c*=1.-.48*shade*(1.-deep);
        c*=.72+.66*(a+b);
        c+=vec3(.93,1.,.98)*smoothstep(.77,1.18,a+b)*.64;
        c=mix(c,vec3(.62,.84,.9),smoothstep(41.,97.,length(p.xz)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  top(world,sea,0,-3.06,0,210)
  return t=>time.value=t
}

function sky(world){
  const map=surface(1536,512,(c,w,h)=>{
    const r=rng(1907)
    const g=c.createLinearGradient(0,0,0,h*.54)
    g.addColorStop(0,'#1073bb');g.addColorStop(.68,'#60bcdf');g.addColorStop(1,'#ccedef')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<45;i++){
      const x=r()*w,y=165+r()*89
      for(let j=0;j<24;j++)oval(c,x+(r()-.5)*132,y-r()**3*14,r()*31,2+r()*9,'#fffcf026')
    }
  })
  mesh(world,new T.SphereGeometry(103,48,24),ink(0xffffff,{map,side:T.BackSide,depthWrite:false})).renderOrder=-10
  world.background=new T.Color(0xffe5bc)
  world.fog=new T.FogExp2(0xc8e8e6,.022)
  const sun=new T.DirectionalLight(0xffebc9,2.38)
  sun.position.set(-12,20,-8)
  const bounce=new T.DirectionalLight(0xffefd7,.51)
  bounce.position.set(4,6,7)
  world.add(sun,bounce,new T.HemisphereLight(0xf4fbff,0xf6b174,1.49))
}

// Tapered, curved fronds with individually split leaflets. The tree is
// folded into the same two static draw batches as the houses and stalls.
function palm(k,x,z,height,lean){
  const {rod,rnd,at,ball,add,matrix,choose}=k
  at(x,-2.99,z,0,()=>{
    let tip=[0,0,0]
    for(let j=1;j<=16;j++){
      const f=j/16,next=[lean*f*f,f*height,.22*Math.sin(f*pi)]
      rod(tip,next,.195-.075*f,j%2?0x855333:0x996442,k.wood,8,.164-.072*f)
      tip=next
    }
    at(...tip,0,()=>{
      for(let m=0;m<14;m++){
        const a=m*2.4,len=2.3+rnd()*1.6,up=m<5?2.4:m<10?1.4:.63
        const rib=t=>[len*t,up*t*2-(up+1.55)*t*t,0]
        at(0,0,0,a,()=>{
          const points=[],uv=[]
          for(let j=0;j<16;j++){
            const t=j/16,b=rib(t),e=rib(t+.063)
            const w=(.1+.47*Math.sin(pi*t)**.6)*(.84+.26*rnd())
            for(const s of sides){
              const outer=[b[0]+.32,b[1]-w*.72,w*s]
              const edge=[e[0]+.36,e[1]-w*.83,w*s*.94]
              const parts=s===1?[b,outer,e,e,outer,edge]:[b,e,outer,e,edge,outer]
              for(const p of parts){points.push(...p);uv.push(0,0)}
            }
          }
          const geo=new T.BufferGeometry()
          geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
          geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
          geo.computeVertexNormals()
          add(geo,matrix(0,0,0,1,1,1),choose([0x1d6841,0x609633,0x568d37,0x36814a]),k.leaf)
          for(let j=0;j<4;j++)rod(rib(j/4),rib((j+1)/4),.036-j*.007,0x7b953d,k.matte,5)
        })
      }
      for(let i=0;i<8;i++)ball(.26*Math.cos(i*2.4),-.28-rnd()*.31,.26*Math.sin(i*2.4),.16,.22,.15,0x866023)
    })
  })
}

function town(k){
  const {at,box,rod,cyl,ball,ring,choose,rnd,wood,marble}=k
  const wall=()=>choose([0xffe0b1,0xffefca,0xe8c7a3,0xd7c6ad,0xf4cd9c])
  function house(x,z,yaw,floors,columns,dome=false){
    at(x,-3,z,yaw,()=>{
      const w=columns*1.54+.5,h=floors*2.36,tint=wall()
      box(0,h/2,-2.5,w,h,5,tint,marble)
      box(0,h-.04,-2.5,w+.38,.26,5.42,0xc3845a)
      box(0,h+.15,-2.5,w+.48,.18,5.54,0xffedbd)
      for(const side of sides)box(side*(w/2-.1),h+.42,-2.5,.23,.56,5.1,tint)
      for(let i=0;i<columns*3;i++)box((i-columns*1.5+.5)*.514,h+.44,0,.32,.63,.27,tint)
      const shutters=choose([0x33776c,0x1e5961,0x8f4c34,0x5b392d])
      for(let f=0;f<floors;f++)for(let i=0;i<columns;i++){
        const u=(i-(columns-1)/2)*1.54,v=f*2.36
        box(u,v+1.02,.025,.89,1.48,.06,0x332325)
        cyl(u,v+1.74,.03,.445,.05,0x332325,k.matte,16,.445,[pi/2,0,0])
        ring(u,v+1.74,.071,.486,.069,0xffecbf,k.marble,null,pi,12,4)
        for(const side of sides){
          box(u+side*.49,v+1.026,.064,.105,1.52,.145,0xffecbf)
          box(u+side*.268,v+.991,.113,.302,1.41,.08,shutters,wood)
          for(let j=0;j<6;j++)box(u+side*.268,v+.43+j*.214,.161,.29,.042,.064,shutters)
        }
        if(f>0){
          box(u,v+.2,.35,1.61,.145,.92,0x7c4830,wood)
          box(u,v+.97,.77,1.6,.076,.079,0x6a382b,wood)
          for(let j=-3;j<=3;j++)box(u+j*.213,v+.58,.77,.07,.78,.067,0x784833,wood)
        }
      }
      if(dome){
        cyl(0,h+.72,-2.5,1.85,1.12,0xffe8cc,k.marble,20)
        ball(0,h+1.24,-2.5,1.87,1.77,1.87,0x397c76,k.matte,20)
        rod([0,h+2.9,-2.5],[0,h+3.77,-2.5],.072,0xbd8430,k.gold)
        ball(0,h+3.39,-2.5,.18,.18,.18,0xe7a848,k.gold)
      }
    })
  }
  // Two projecting quays frame the open channel.
  box(-15,-3,-12,14,.64,24,0xd5986a,marble)
  box(16,-3,-9,16,.64,25,0xd5986a,marble)
  house(-9.38,-10,.91,2,3)
  house(-10.3,-16,.64,3,4,true)
  house(-13,-21,.4,2,5)
  house(10,-12,-.72,2,4,true)
  house(10.2,-19,-.44,3,4)
  house(9.8,-4,-1.32,3,3)
  for(let i=0;i<8;i++)house((i-3.5)*5.3,12+rnd()*2,pi,2+(i%2),3,i===5)
  for(const side of sides)box(5.83*side,-3.38,-5.74,3.98,.89,3.38,0xcd9565,marble)
  for(const a of [[-5.1,-6.62,6.25,1.14],[5.1,-6.66,5.16,-.86],[-9,-15.7,7.3,1.5],
    [9.4,-14,7.92,-1.3],[-6,8.4,7,-1.62],[7.4,8.55,6.18,1.17]])palm(k,...a)
}

function stall(k,x,z,yaw,cloth){
  const {at,box,cyl,rod,wood,gold,ball,rnd}=k
  at(x,-3,z,yaw,()=>{
    for(const s of sides)for(const d of sides)rod([2.05*s,0,d],[2.05*s,d===1?2.47:3.19,d],.07,0x643620,wood)
    for(let j=0;j<12;j++){
      const tint=j%2?0xffedbc:cloth,u=(j-5.5)*.38
      box(u,2.87,0,.381,.044,2.87,tint,k.matte,[.345,0,0])
      box(u,2.285,1.326,.381,.255,.057,tint)
      cyl(u,2.173,1.326,.191,.06,tint,k.matte,12,.191,[pi/2,0,0])
    }
    box(0,.544,.8,4.36,1.09,1.24,0x874a2b,wood)
    for(let j=0;j<21;j++)box((j-10)*.202,.56,1.438,.174,.98,.063,0xaf6934,wood)
    for(const [j,tint] of [0xeeb72a,0xb6371e,0xe88823,0x942921,0xffd783,0x87a030,0xcf4616,0xc28148].entries()){
      const u=(j%4-1.5)*1.01,v=(j>>2)*1.13+1.03,h=j>3?.03:1.08
      cyl(u,h+.24,v,.336,.49,0xc1915c,k.marble,14,.422)
      cyl(u,h+.47,v,.43,.092,0xffce84,gold,14)
      cyl(u,h+.64,v,.407,.36,tint,k.matte,16,.055)
      for(let p=0;p<15;p++){
        const a=p*2.4,r=.39*rnd()
        ball(u+r*Math.cos(a),h+.817-r*.8,v+r*Math.sin(a),.045,.035,.046,tint,k.matte,5)
      }
    }
  })
}

function dhow(){
  const boat=new T.Group(),k=atelier(boat,458)
  const {at,box,rod,face,wood}=k
  const trim=0x502818
  at(0,0,-.39,0,()=>face([[-2.13,.78],[-1.37,.058],[-.99,-.07],[1.35,-.07],[2.34,.8],[.92,.41],[-1,.36]],.78,0x874929,wood,.045))
  for(const s of sides){
    rod([-2.16,.78,.4*s],[-.96,.38,.4*s],.064,trim)
    rod([-.96,.38,.4*s],[1.04,.42,.4*s],.056,trim)
    rod([1.04,.42,.4*s],[2.35,.81,.4*s],.056,trim)
  }
  box(.3,.48,0,1.97,.12,.97,0xce8946,wood)
  rod([.35,.44,0],[.12,4.6,0],.067,trim,wood)
  rod([-2.3,1.32,0],[1.91,5.11,0],.046,trim,wood)
  at(0,0,.084,0,()=>face([[-2.21,1.34],[1.86,5.02],[1.35,1.21],[-.55,.94]],.023,0xffefc7,k.marble))
  rod([1.35,1.21,.1],[2.13,.66,0],.014,trim)
  rod([-2.21,1.34,.1],[-1.78,.55,0],.014,trim)
  for(let j=0;j<8;j++)rod([-1.88+j*.42,1.64+j*.38,.116],[-1.38+j*.365,1.118,.116],.01,0xd1b48b)
  k.shade(0,0,6.8,2.83,.074)
  k.finish()
  return boat
}

function launch(world,boat,x,z,scale,angle){
  world.add(boat)
  boat.rotation.y=angle
  boat.scale.setScalar(scale)
  boat.position.set(x,-3.03,z)
  return t=>{
    boat.position.y=-3.03+.055*Math.sin(1.14*t+x)
    boat.rotation.z=.029*Math.sin(t+x)
    boat.rotation.x=.04*Math.cos(t*.93+z)
  }
}

export function buildCoast(world){
  sky(world)
  const sea=water(world)
  const k=atelier(world,1610)
  k.leaf=k.phong(null,9,0x182218,{side:T.DoubleSide})
  const {box,marble,rnd}=k
  box(0,-3.47,5.4,30,.9,20.5,0xbd8758,marble)
  for(let i=-7;i<=7;i++)for(let j=-5;j<=7;j++){
    const tint=k.choose([0xffdea5,0xf3c18a,0xe9b988,0xfed7aa])
    box(i*1.62+(j%2)*.81,-3.06,j*1.15+1.58,1.602,.131+rnd()*.028,1.132,tint,marble)
  }
  town(k)
  stall(k,6.54,-4.44,-.64,0xe25326)
  stall(k,-7.17,-4.04,.83,0x238c8c)
  stall(k,6.9,5.21,-1.86,0xe7a12d)
  stall(k,-6.94,5.8,1.94,0xb73328)
  k.shade(.4,.37,14,10,-2.96)
  k.finish()
  for(const part of world.children)if(part.material===k.leaf)part.castShadow=true
  const hull=dhow()
  const boats=[launch(world,hull,-1.45,-11.6,.92,-.31),launch(world,hull.clone(),5.12,-20,.77,.45),launch(world,hull.clone(),-4.73,-31,.95,.7)]
  return {update(t){sea(t);for(const sway of boats)sway(t)}}
}
