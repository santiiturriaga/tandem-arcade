import * as T from 'three'
import {PI,sides,surface} from '../mystery/world/noirKit.js'

const brass=0xbc8844,gilt=0xf5cb7c,oak=0x82462b,ink=0x25171b

export function candle(k,x,y,z){
  const {cyl,ball,plane,gold}=k
  cyl(x,y+.015,z,.097,.03,brass,gold,12,.08)
  cyl(x,y+.06,z,.026,.092,gilt,gold,10,.045)
  cyl(x,y+.116,z,.054,.041,brass,gold,12,.071)
  cyl(x,y+.22,z,.041,.188,0xffd798,k.matte)
  ball(x,y+.353,z,.026,.059,.026,0xffd381,k.flame,8)
  ball(x,y+.335,z,.028,.026,.028,0xfff6cd,k.flame,8)
  plane(x,y+.347,z+.028,1.34,1.42,0xffae65,k.candlelight)
  plane(x,y+.348,z+.031,.405,.542,0xffbf67,k.candlelight)
}

function shelving(k,wide){
  const {box,wood,gold,rnd,choose}=k
  const width=wide?2.76:1.84
  for(let row=0;row<(wide?2:3);row++){
    const y=1.36+row*.424
    box(0,y,.115,width,.045,.234,oak,wood)
    box(0,y+.012,.237,width,.012,.016,brass,gold)
    for(let x=-width/2+.047;x<width/2-.114;){
      const w=.043+rnd()*.053,h=.201+rnd()*.17
      const color=choose([0x14606a,0xa35d3f,0x441b28,0x283442,0x74322a,0x3f5146])
      box(x+w/2,y+.022+h/2,.122,w-.003,h,.159,color,wood)
      if(rnd()<.64)box(x+w/2,y+h-.018,.203,w-.005,.009,.006,gilt,gold)
      x+=w
      if(rnd()<.148)x+=.095
    }
  }
}

function vase(k,x,y,z,i){
  const {rod,ball,cyl,gold}=k
  ball(x,y+.165,z,.14,.183,.14,i%2?0x41757d:0xf0ddb4,k.marble,12)
  cyl(x,y+.327,z,.058,.113,brass,gold,12,.079)
  for(let j=0;j<8;j++){
    const a=j*2.4,u=x+.228*Math.cos(a),v=z+.085*Math.sin(a),h=y+.59+.128*Math.sin(j*4.2)
    rod([x,y+.34,z],[u,h,v],.009,0x314530,k.matte,5)
    ball((u+x)*.5,h-.118,(v+z)*.5,.095,.022,.044,0x516b39,k.matte,6,[0,a,.48])
    ball(u,h,v,.065,.074,.067,j%3?0xd38268:0xffe0ae,k.textile,8,[.16,a,.35])
  }
}

// Keep the floor and the survey camera's central sight line clear. The suites
// vary at the perimeter, above the headboards, along the cornice and overhead.
export function dressSuite(k,i,s,tint){
  const {box,at,wood,gold,rod,ball}=k
  for(const side of sides){
    for(const [a,y,h,col] of [[2.875,3.867,.094,oak],[2.79,3.899,.031,brass]]){
      box(0,y,side*a,9.311,h,.078,col,col===oak?wood:gold)
      box(side*(a+1.805),y,.031,.085,h,5.686,col,col===oak?wood:gold)
    }
  }
  if(i===0||i===4){
    at(-4.14*s,0,.38,s*PI/2,()=>{
      for(const q of sides){
        for(const w of sides){
          rod([q*1.19,.27,w*1.507],[q*1.19,2.732,w*1.507],.046,ink,wood)
          ball(q*1.19,2.816,w*1.507,.079,.13,.079,gilt,gold)
        }
        box(0,2.658,1.507*q,2.47,.167,.113,tint,k.textile)
        box(1.19*q,2.63,0,.103,.188,2.904,tint,k.textile)
        box(1.19*q,2.531,0,.112,.024,2.901,gilt,gold)
      }
    })
  }
  at(5.956*s,0,0,-s*PI/2,()=>{
    if(i===1||i===3||i===5)at(-2.51*s,0,0,0,()=>shelving(k,i===3))
    else for(const q of sides){
      box(q*2.477,1.21,.135,1.278,.078,.281,oak,wood)
      vase(k,q*2.477,1.252,.149,i)
    }
  })
  // A shallow gallery shelf under the engraving opposite the desk.
  at(-3.65*s,0,3.899,PI,()=>{
    box(0,1.109,.147,2.898,.071,.291,oak,wood)
    for(const q of sides){
      box(1.163*q,1.02,.18,.125,.123,.139,brass,gold)
      if(i%3===1||q===s)vase(k,1.226*q,1.151,.165,i)
      else for(let j=0;j<3;j++)box(q*1.154,1.183+.083*j,.179,.407,.077,.258,j===1?0x496058:tint,wood,[0,.11*j,0])
    }
  })
}

// Painted windows are built once. A nearby row of solid tenements gives the
// skyline depth as the viewer walks right up to a pane or looks down.
function facade(k){
  return k.unlit(surface(768,1024,(c,w,h)=>{
    c.fillStyle='#192533';c.fillRect(0,0,w,h)
    for(let j=0;j<16;j++){
      const y=j*64
      c.fillStyle='#516072';c.fillRect(0,y,w,2)
      c.fillStyle='#0d1826';c.fillRect(0,y+2,w,4)
      for(let n=0;n<16;n++){
        const x=n*48
        c.fillStyle='#344155';c.fillRect(x,y,4,64)
        c.fillStyle='#0f1924';c.fillRect(x+4,y+5,5,59)
        c.fillStyle='#0b121c';c.fillRect(x+12,y+13,29,42)
        c.fillStyle=k.rnd()<.64?'#142032':k.choose(['#c79863','#ffde9a','#86a1b3','#7d6455','#e3b16f'])
        c.fillRect(x+14,y+15,24,37)
        c.fillStyle='#152131';c.fillRect(x+25,y+15,2,37);c.fillRect(x+13,y+30,25,3)
        c.fillStyle='#0c1926aa';c.fillRect(x+14,y+15,24,k.rnd()*22)
        c.fillStyle='#506478';c.fillRect(x+10,y+54,32,2)
      }
    }
  },true),{fog:false})
}

export function cityBlocks(k){
  const {box,at,skyline}=k
  // A finite cylinder exposed sky-coloured gaps above and below the
  // roofline. Centre the dome on each camera, including split views.
  // The corridor portholes still use the unmodified, flat material.
  const dome=skyline.clone()
  dome.color=skyline.color
  dome.depthWrite=false
  dome.side=T.BackSide
  dome.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 suiteSight;\n'+s.vertexShader.replace('#include <project_vertex>',`
      suiteSight=position-vec3(0.,1.65,40.);
      vec4 mvPosition=vec4(mat3(viewMatrix)*suiteSight,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_Position.z=gl_Position.w;
    `)
    s.fragmentShader='varying vec3 suiteSight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 d=normalize(suiteSight);
      vec2 city=vec2(.44+atan(d.x,-d.z)*.318309886,.5+.924*asin(clamp(d.y,-1.,1.)));
      vec2 tangent=vec2(-d.z,d.x)*.318309886/max(.0001,dot(d.xz,d.xz));
      vec2 dx=vec2(dot(tangent,dFdx(d.xz)),dFdx(city.y));
      vec2 dy=vec2(dot(tangent,dFdy(d.xz)),dFdy(city.y));
      vec3 sky=textureGrad(map,city,dx,dy).rgb;
      sky=mix(sky,vec3(.002,.005,.012),smoothstep(.87,1.25,city.y));
      sky=mix(vec3(.002,.004,.009),sky,smoothstep(-.2,.17,city.y));
      diffuseColor.rgb*=sky;
    `)
  }
  skyline.map.wrapS=T.MirroredRepeatWrapping
  skyline.map.wrapT=T.ClampToEdgeWrapping
  k.add(new T.SphereGeometry(35,32,20),k.matrix(0,1.65,40,1,1,1),0xffffff,dome)
  k.rain.color.setScalar(.33)
  k.drops.color.setScalar(.55)
  k.facades=facade(k)
  const steel=k.unlit(null,{fog:false})
  for(const side of sides)at(0,0,40,side===1?0:PI,()=>{
    for(let j=-4;j<=4;j++){
      const x=j*7.32+side*1.74,z=-24-k.rnd()*6,y=-4.87+k.rnd()*4.32
      const w=5.54+k.rnd()*1.614,h=25+y
      at(x,0,z,0,()=>{
        box(0,y-h*.5,0,w,h,5.4,0x1c2e40,steel)
        const wall=new T.PlaneGeometry(1,1),uv=wall.attributes.uv
        for(let n=0;n<uv.count;n++)uv.setXY(n,((j+4)%4*4+uv.getX(n)*4)/16,uv.getY(n)*.6875)
        k.add(wall,k.matrix(0,y-h*.5,2.713,w,h,1),k.choose([0xbac6d9,0x95a5b8,0xa9b5ce]),k.facades)
        for(const q of sides)k.plane(q*(w/2+.011),y-h*.5,0,5.4,h,0x8694a7,k.facades,[0,q*PI/2,0],.25,.78)
        box(0,y+.058,0,w+.32,.18,5.77,0x36495c,steel)
        box(0,y+.189,0,w+.16,.097,5.544,0x142438,steel)
        box(-1,y+.57,0,1.318,.814,1.174,0x1d2c3c,steel)
        if(j%3===side){
          for(const a of sides)for(const b of sides)box(1.56+.513*a,y+.722,.53*b,.081,1.316,.081,0x121f30,steel)
          k.cyl(1.56,y+2,0,.848,1.696,0x1b2738,steel,14)
          k.cyl(1.56,y+3.102,0,.963,.565,0x172134,steel,14,.044)
          for(const d of [1.426,2.529])k.cyl(1.56,y+d,0,.864,.056,0x526074,steel,14)
        }
      })
    }
  })
}
