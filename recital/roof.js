import * as T from 'three'
import {surface,noise,PI,tau,sides} from '../mystery/world/noirKit.js'
import {workshop,stations,iron,bronze,coal,flat} from './serviceKit.js'
import {manhattan} from './lobbySky.js'

const {sin,cos}=Math
export function* prepareRoof(scene){
  const k=yield* workshop(scene,true)
  const sky=skyline(k)
  yield
  const beacon=towers(k)
  yield
  terraces(k)
  yield
  const shower=rain(k)
  const toggle=yield* stations(k,true)
  const fill=new T.HemisphereLight(0xb0cff6,0x596188,.72)
  const sun=new T.DirectionalLight(0x95cfff,1.46)
  sun.position.set(.4,2.8,-6)
  scene.add(fill,sun)
  scene.fog=new T.FogExp2(0x234266,.028)
  const gold=new T.Color(0xffbf78),peach=new T.Color(0xd49472)
  function update(s,fast,reduced){
    const t=s.t,d=s.dawn||0,flash=reduced?0:Math.max(0,sin((.7-(s.bolt||0))*26))*(s.bolt||0)
    fill.intensity=.96+flash*2.75+d*.93
    sun.intensity=1.62+flash*3.4+d*1.82
    sun.color.setHex(0x91ccff).lerp(gold,d)
    fill.color.setHex(0xa2c6ea).lerp(gold,d*.67)
    scene.fog.color.setHex(0x223e5e).lerp(peach,d*.74)
    sky(d,flash);toggle(s);shower(t,fast,reduced,d);beacon(t,s.beacon,reduced)
    k.wet(reduced?0:t,d)
  }
  update({t:0,bolt:0})
  return {update}
}

// A camera-centered infinity sphere wraps the same illuminated skyline and
// bridge seen through the lobby windows. Closer buildings move independently.
function skyline(k){
  const {pane,morning,flash}=manhattan(k)
  pane.side=T.BackSide;pane.depthWrite=false;pane.vertexColors=false
  const base=pane.onBeforeCompile
  pane.onBeforeCompile=s=>{
    const sources={uniforms:{},vertexShader:'',fragmentShader:''}
    base(sources)
    Object.assign(s.uniforms,sources.uniforms)
    s.vertexShader='varying vec3 skylineDir;\n'+s.vertexShader.replace('#include <project_vertex>',`
      skylineDir=position;
      vec4 mvPosition=vec4(mat3(viewMatrix)*position,1.);
      gl_Position=projectionMatrix*mvPosition;`)
    s.fragmentShader='varying vec3 skylineDir; uniform float morning,flash; uniform sampler2D fork;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 d=normalize(skylineDir);
      vec2 uv=vec2(.501+atan(d.x,-d.z)*.4774648,.363+.914*asin(d.y));
      vec3 night=texture2D(map,uv).rgb;
      // Keep the Empire State and Chrysler spires together on the east
      // horizon. Elsewhere the nearer buildings disappear into low cloud.
      float side=smoothstep(.402,.619,abs(uv.x-.5));
      vec2 hazeUV=vec2(.51+.114*d.x+.021*d.z,.558+.74*d.y);
      vec3 cloud=texture2D(map,hazeUV).rgb;
      night=mix(night,cloud,side*smoothstep(.335,.496,uv.y));
      vec3 day=vec3(.91,.32,.131);
      float mask=smoothstep(.364,.539,uv.y)*smoothstep(.041,.147,night.b);
      float distSun=distance(d,normalize(vec3(.067,.104+morning*.142,-1.)));
      float disc=1.-smoothstep(.061,.064,distSun);
      float haze=exp(-3.8*distSun);
      vec3 sky=night*(.903+morning*.34)+morning*
          (mask*(day*1.83*haze+vec3(1.,.734,.33)*disc*3.1+vec3(.65,.114,.097)*exp(-7.*abs(d.y-.273)))
          +vec3(.067,.042,.037)*smoothstep(.27,.61,uv.y));
      if(flash>0.) sky+=flash*(texture2D(fork,uv).rgb*5.+vec3(.125,.216,.346)*smoothstep(.25,.69,uv.y));
      diffuseColor.rgb*=sky;`)
  }
  const dome=new T.Mesh(new T.SphereGeometry(48,48,28),pane)
  dome.frustumCulled=false;dome.renderOrder=-5;k.group.add(dome)
  const offices=k.unlit(surface(384,512,(c,w,h)=>{
    c.fillStyle='#101b2c';c.fillRect(0,0,w,h)
    for(let j=0;j<15;j++){
      const x=j*26
      c.fillStyle='#172938';c.fillRect(x,0,6,h)
      for(let i=0;i<14;i++){
        const y=9+i*37
        c.fillStyle=k.rnd()>.57?k.choose(['#dbab62','#aa7447','#d6cb92','#557187']):'#06101c'
        c.fillRect(x+8,y,11,22)
        c.fillStyle='#14202a';c.fillRect(x+8,y+7,11,3)
      }
    }
    noise(c,w,h,k.rnd,16)
  },true))
  for(let i=0;i<34;i++){
    const a=i*tau/34,r=24+k.rnd()*9
    const y=(i===1||i===33||i===0?-1.7:k.rnd()*8-2.44),w=3+k.rnd()*4
    k.at(r*sin(a),0,-r*cos(a),-a+.3,()=>{
      k.box(0,y-6,0,w,12,w,0x70859a,offices)
      k.box(0,y,0,w+.226,.174,w+.226,0x243548)
      k.box(.3,y+.53,-.4,w*.53,1.06,w*.45,iron)
      k.rod([0,y,0],[0,y+2.06,0],.032,coal)
    })
  }
  return (d,b)=>{morning.value=d;flash.value=b}
}

function towers(k){
  const {at,box,cyl,rod,ring,metal,gold,wood,shade,halo,pipe}=k
  at(-7.94,0,-6.67,0,()=>{
    shade(0,0,6.232,6.242)
    for(const s of sides)for(const t of sides){
      const x=s*1.338,z=t*1.338
      box(x,.21,z,.448,.419,.448,iron,metal)
      box(x,2.138,z,.171,3.989,.171,iron,metal)
      rod([x,.332,z],[-x,3.871,z],.046,iron,metal,5)
      rod([x,.332,z],[x,3.871,-z],.046,iron,metal,5)
      box(0,3.931,z,3.612,.266,.219,iron,metal)
      box(x,3.931,0,.216,.266,3.612,iron,metal)
    }
    cyl(0,5.754,0,1.861,3.413,0x885631,wood,48)
    for(let j=0;j<48;j++){
      const a=j*tau/48
      box(1.858*sin(a),5.752,1.858*cos(a),.031,3.416,.036,0x412817,wood,[0,a,0])
    }
    for(const y of [4.16,4.425,4.756,5.201,5.877,6.72,7.292])
      ring(0,y,0,1.881,.046,iron,metal,flat,tau,48)
    cyl(0,7.953,0,2.062,1.057,0x52636b,metal,32,.042)
    for(let j=0;j<16;j++){
      const a=j*tau/16
      rod([2.059*sin(a),7.443,2.059*cos(a)],[0,8.498,0],.025,iron,metal)
    }
    cyl(0,8.56,0,.117,.314,bronze,metal)
    for(const s of sides)rod([-1.673,.22,s*.284],[-2.057,7.584,s*.284],.039,iron,metal)
    for(let j=0;j<24;j++)rod([-1.677-j*.016,.36+j*.307,-.284],[-1.677-j*.016,.36+j*.307,.284],.031,iron,metal)
    cyl(0,2.04,0,.211,4.06,bronze,metal)
  })
  const lamp=k.unlit()
  at(7.28,0,-6.57,0,()=>{
    shade(0,0,5.422,5.482)
    for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
      box(1.345,.282,1.345,.68,.564,.68,iron,metal)
      rod([1.345,.362,1.345],[.123,9.081,.123],.104,iron,metal,7,.042)
      for(let j=0;j<9;j++){
        const a=1.345-j*.136,b=a-.136,y=.36+j*.967
        for(const s of sides)
          rod([s*a,y,a],[-s*b,y+.967,b],.037,j%3?iron:bronze,metal,5)
        rod([a,y,a],[-a,y,a],.058,iron,metal,6)
      }
    })
    for(const y of [4.24,6.166,8.091]){
      box(0,y,0,3.47,.147,.153,iron,metal)
      for(const s of sides){
        cyl(s*1.55,y+.217,0,.026,.456,bronze,gold)
        for(let j=0;j<4;j++)cyl(s*1.55,y+.123+j*.073,0,.109,.042,0xe5c594,metal)
      }
    }
    for(const x of [-1.55,1.55])pipe([[x,8.49,0],[x*1.04,7.37,.115],[x,6.572,0],[x*.94,5.43,.195],[x,4.678,0]],.018,coal)
    cyl(0,9.32,0,.138,.994,iron,metal)
    for(const y of [9.511,10.104])cyl(0,y,0,.426,.113,iron,metal,16)
    cyl(0,9.816,0,.368,.572,0xff220f,lamp,16)
    for(const s of sides)for(const t of sides)cyl(s*.269,9.812,t*.269,.022,.578,iron,metal)
    cyl(0,10.211,0,.426,.168,iron,metal,16,.174)
    halo(0,9.83,.338,4.435,4.435,0xff260b,1.33)
    halo(0,9.83,.425,6.444,.39,0xff3a16,.714)
    for(const s of sides)rod([0,8.095,0],[s*5.757,.961,-2.262],.016,coal)
    rod([0,7.857,0],[4.58,1.572,10.922],.018,coal)
  })
  for(const y of [4.172,4.497])pipe([[-6.41,y+.41,-6.61],[-1.64,y-.877,-6.69],[3.07,y-.733,-6.788],[5.735,y+.205,-6.57]],.016,coal,metal,18)
  for(const x of [-7,7])pipe([[x,1.386,-4.437],[x+.37,.221,-4.267],[x+.595,.056,-3.61],[x+.903,.056,-2.99],[x+1.518,.052,-3.42],[x+1.47,.055,-5.07],[x+.687,.044,-6.23]],.034,coal,metal,26)
  for(const x of [7,7.524]){
    cyl(x,2.512,-4.249,.109,.442,0xff120d,lamp,16)
    for(const y of [2.294,2.733])cyl(x,y,-4.249,.137,.065,iron,metal)
    halo(x,2.524,-4.118,.865,.832,0xff370d,.589)
  }
  const glow=k.light(7.21,2.608,-3.563,0xff3118,3.4,6)
  return (t,b,reduced)=>{
    const a=reduced?1:.68+.32*cos(t*3.7)
    lamp.color.setScalar(a*(b?3.8:1.06))
    glow.intensity=a*(b?12:3.82)
  }
}

function terraces(k){
  const {at,box,metal,rod,cyl,shade,ring,ball,basic,halo}=k
  for(const s of sides){
    for(const [x,z,a,w] of [[0,s*9,s===1?PI:0,28],[s*14,0,-s*PI/2,18]])at(x,0,z,a,()=>{
      box(0,.394,0,w,.804,.291,0x5e686d,k.marble)
      box(0,.814,0,w,.134,.429,0x879095,k.marble)
      box(0,.172,.166,w,.192,.109,iron,metal)
      for(let j=.67;j<w;j+=2.19){
        box(j-w/2,.542,0,.373,1.084,.455,0x5d666c,k.marble)
        box(j-w/2,1.061,0,.448,.071,.499,iron,metal)
      }
      rod([-w/2,1.043,0],[w/2,1.043,0],.043,bronze,metal)
    })
    at(s*11.72,0,4.45,-s*PI/2,()=>{
      shade(0,0,3.878,5.84)
      box(0,.708,0,2.21,1.436,3.013,iron,metal)
      for(const a of sides){
        box(0,.793,a*1.509,1.985,1.031,.039,coal)
        for(let j=0;j<9;j++)box(0,.344+j*.115,a*1.529,1.951,.052,.122,iron,metal,[-.52,0,0])
        cyl(0,1.523,a*.713,.634,.183,coal,metal,24)
        for(let j=1;j<7;j++)ring(0,1.629,a*.713,j*.095,.013,iron,metal,flat,tau,20)
        for(let j=0;j<4;j++)box(0,1.633,a*.713,1.184,.026,.046,iron,metal,[0,j*PI/4,0])
      }
    })
    at(s*4.86,0,7.34,0,()=>{
      shade(0,0,3.911,3.983)
      box(0,.514,0,1.462,1.033,1.463,iron,metal)
      cyl(0,2.161,0,.563,2.487,0x402f2b,metal,22,.464)
      for(const y of [1.245,2.65,3.431])cyl(0,y,0,.597,.16,iron,metal,22)
      cyl(0,3.824,0,.71,.326,iron,metal,22,.13)
    })
    at(s*12.08,0,-3.94,0,()=>{
      shade(0,0,3.824,5.024)
      for(const z of [-.798,.798]){
        cyl(0,.623,z,.591,1.241,iron,metal,24)
        cyl(0,1.23,z,.725,.135,bronze,metal,24)
        cyl(0,1.52,z,.721,.315,iron,metal,24,.139)
      }
    })
    for(const x of [s*13.6,s*4.27]){
      cyl(x,1.237,-8.877,.065,.973,iron,metal)
      ball(x,1.757,-8.877,.082,.127,.082,0xff5e24,basic)
      halo(x,1.77,-8.877,.66,.77,0xff5c21,.74)
    }
  }
}

function rain(k){
  const positions=[]
  for(let i=0;i<5800;i++){
    const x=k.rnd()*38-19,y=k.rnd()*12,z=k.rnd()*28-14
    positions.push(x,y,z,x,y,z)
  }
  const time={value:0},g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const mat=new T.LineBasicMaterial({color:0x9ac6e5,opacity:.28,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  mat.onBeforeCompile=s=>{
    s.uniforms.rainTime=time
    s.vertexShader='uniform float rainTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float speed=7.3+3.3*fract(position.x*77.);
      transformed.y=mod(position.y-rainTime*speed,12.)+float(gl_VertexID%2)*speed*.024;
      transformed.x-=transformed.y*.217;
    `)
  }
  const rain=new T.LineSegments(g,mat)
  rain.frustumCulled=false
  k.group.add(rain)
  return (t,fast,reduced,d)=>{
    time.value=t*(reduced?.26:1)
    mat.opacity=(reduced?.086:.217)*(1-d)
    g.setDrawRange(0,fast?4400:11600)
    rain.visible=d<.999
  }
}
