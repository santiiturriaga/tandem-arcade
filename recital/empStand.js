import * as T from 'three'
import {atelier,oval,path,radial,sides,surface,tau} from '../mystery/world/noirKit.js'
import {brass,half,ink} from './cryptKit.js'
import {glyph} from './cryptStorm.js'

const {sin,cos,PI}=Math
const trim=0xfbd18a,slate=0x454055
const marks=[
  [[-19,-14],[0,22],[19,-14],[0,0],[-19,-14]],
  [[-19,11],[0,-22],[19,11],[-19,11],[0,24],[0,-22]],
  [[0,-22],[18,0],[0,22],[-18,0],[0,-22],[0,22]]
]

// Two enamel faces. Repaint only when a seal or one of the gilt ticks changes.
function enamel(k,patch){
  const map=surface(512,512,()=>{})
  const c=map.image.getContext('2d')
  const mat=k.unlit(map,{alphaTest:.5})
  const ring=(r,tint,width,end=tau)=>{
    c.beginPath();c.arc(0,0,r,-half,end-half)
    c.lineWidth=width;c.strokeStyle=tint;c.stroke()
  }
  let last=-1
  function paint(mask,awake,progress){
    const ticks=Math.round(progress*48),key=ticks*16+mask+8*awake
    if(key===last)return
    last=key
    const tint=patch?'#8effe2':'#d2adff',light=awake?tint:'#cda578'
    c.save();c.translate(256,256)
    oval(c,0,0,254,254,'#110f1b');c.clip()
    radial(c,0,0,247,[[0,awake?(patch?'#155958':'#6635a3'):'#452e3a'],[1,'#161020']])
    for(const r of [155,162,210,246])ring(r,'#d5a15e',r===155?5:2)
    c.save()
    for(let i=0;i<24;i++){
      c.rotate(PI/12);c.globalAlpha=awake?.91:.52
      glyph(c,i*5,0,-186,29)
      oval(c,24,-184,2,2,light)
    }
    c.restore()
    ring(227,'#493a49',17)
    if(ticks)ring(227,patch?'#78ffef':'#b386ff',17,tau*ticks/48)
    for(let i=0;i<48;i++){
      c.rotate(PI/24)
      path(c,[[0,-216],[0,-238]],null,'#100e18',4)
    }
    c.textAlign='center';c.fillStyle=awake?'#fff8e4':'#eccda6'
    c.shadowColor=light;c.shadowBlur=awake?14:0
    c.font=patch?'bold 58px Georgia':'bold 85px Georgia'
    c.fillText(patch?'PATCH':'EMP',0,patch?1:15)
    for(const d of sides)path(c,[[9*d,40],[106*d,40]],null,light,3)
    path(c,[[0,33],[7,40],[0,47],[-7,40]],light)
    if(patch){
      // The seam remains mended between successive field windows.
      const seam=[[-86,87],[-56,76],[-27,90],[4,78],[27,89],[62,76],[86,85]]
      path(c,seam,null,'#080a17',14)
      path(c,seam,null,'#f8b564',3)
      for(let j=0;j<8;j++){
        const x=j*21-73,lit=ticks>=6*(j+1)
        path(c,[[x-7,63],[x+7,102]],null,lit?'#efffff':'#655065',lit?8:5)
      }
      path(c,[[-65,-74],[0,-108],[65,-74]],null,light,4)
    }else{
      for(let j=0;j<3;j++){
        c.save();c.translate((j-1)*73,j===1?-96:-77)
        const lit=mask&(1<<j)
        oval(c,0,0,31,31,lit?'#2f947e':'#211829')
        ring(31,lit?'#92ffe2':'#956646',3)
        path(c,marks[j],null,lit?'#eeffff':'#b5835d',5)
        c.restore()
      }
      for(let j=0;j<3;j++)path(c,[[-62+j*13,62+j*16],[0,88+j*16],[62-j*13,62+j*16]],null,light,5)
    }
    c.restore();map.needsUpdate=true
  }
  return {mat,paint}
}

// Both coronas share a single draw. Green vertices identify the mending seal.
function corona(){
  return new T.ShaderMaterial({
    transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0},power:{value:new T.Vector2()}},
    vertexShader:`varying vec2 p;varying float mend;
      void main(){p=uv*2.-1.;mend=color.g;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;varying float mend;
      uniform float clock;uniform vec2 power;
      void main(){
        float t=clock*(1.-mend*1.6),a=atan(p.y,p.x),r=length(p);
        float gain=mix(power.x,power.y,mend);
        float flare=pow(.5+.5*sin(a*3.+t*2.2),3.);
        float bend=.045*sin(a*9.+t)+.016*sin(a*31.-t*3.)+.011*sin(a*77.+t);
        float d=abs(r-.68-bend*(.35+flare));
        float core=1.-smoothstep(.003,.018,d);
        vec3 tint=mix(vec3(.48,.16,1.),vec3(.13,1.,.75),mend);
        vec3 light=tint*(.35*exp(-9.*abs(r-.68))+exp(-30.*d)*flare)+vec3(core);
        gl_FragColor=vec4(light,gain*(.45+.55*flare));
      }`
  })
}

export function createStand(scene){
  const root=new T.Group()
  root.name='Oath press and sutures'
  root.position.set(3.52,0,393.15);scene.add(root)
  const k=atelier(root,1932),{at,box,cyl,ring,rod,plane,gold,marble}=k
  const press=enamel(k,false),patch=enamel(k,true),glow=corona()
  const tilt=[half,0,0]
  function dial(face,r,mend){
    cyl(0,0,0,r,.11,ink,marble,40,r,tilt)
    for(const [size,edge] of [[1,.044],[.93,.017],[.82,.027]])
      ring(0,0,.056,r*size,r*edge,size===1?brass:trim,gold,null,tau,56)
    plane(0,0,.058,r*1.9,r*1.9,0xffffff,face.mat)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      box(r*.97*sin(a),r*.97*cos(a),.071,.024,.045,.02,trim,gold,[0,0,-a])
    }
    plane(0,0,.084,r*3,r*3,mend?0x00ff00:0xff0000,glow)
  }
  k.shade(0,0,1.34,1.12)
  k.pool(0,1.35,.42,1.56,0xffdbb1,1.72)
  k.pool(0,.22,.39,.9,0xb099ff,.96)
  for(const [y,r,h,rt,color] of [
    [.05,.38,.1,.36,slate],[.112,.35,.026,.35,trim],[.16,.326,.08,.26,ink],
    [.208,.267,.022,.267,brass],[.465,.226,.5,.181,slate],[.741,.2,.061,.286,brass],
    [.8,.285,.07,.294,ink],[.851,.294,.032,.295,trim]
  ])cyl(0,y,0,r,h,color,color===brass||color===trim?gold:marble,8,rt,[0,PI/8,0])
  for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    for(const d of sides){
      rod([d*.067,.22,.214],[d*.051,.715,.171],.009,brass,gold,5)
      rod([0,.303,.21],[d*.054,.578,.19],.007,trim,gold,5)
      rod([d*.054,.578,.19],[0,.678,.187],.007,trim,gold,5)
    }
  })
  // A stepped sunburst behind the tilted press, with gilded feather tips.
  at(0,1.084,0,0,()=>{
    for(const d of sides)for(let j=0;j<5;j++){
      const x=d*(.205+j*.042),h=.425-j*.057
      box(x,.026,-.046,.042,h,.07,slate,marble,[0,0,-d*.21])
      box(x,.026,-.007,.013,h,.012,brass,gold,[0,0,-d*.21])
      box(x+d*.101*h,.026+h*.49,-.041,.043,.026,.083,trim,gold,[0,0,-d*.21])
    }
    dial(press,.302,false)
  },-.62)
  at(-3.52,0,-.91,0,()=>{
    k.pool(0,.68,.34,1.19,0xffe8bc,1.57)
    cyl(0,.051,0,.371,.102,ink,marble,12,.328)
    cyl(0,.104,0,.332,.017,brass,gold,12)
    cyl(0,.148,0,.301,.092,slate,marble,12,.246)
    at(0,.293,0,0,()=>dial(patch,.307,true),-1.08)
  })
  k.finish()
  return (s,reduced)=>{
    root.visible=!s.p?.length||s.p.some(p=>p.z<=404.4)
    if(!root.visible)return
    const {seals,charge=0,closed=0,emp=0}=s.crypt
    const mask=(seals[0]>=1)|((seals[1]>=1)<<1)|((seals[2]>=1)<<2)
    const ready=mask===7&&closed<1,active=ready&&emp>0
    press.paint(mask,ready,active?emp/(s.solo?6.6:4.75):ready?charge:0)
    patch.paint(0,active||closed>=1,closed)
    glow.uniforms.clock.value=reduced?0:s.t
    glow.uniforms.power.value.set(ready?(active?.57:.46+charge*.78):0,active?1.12:0)
    glow.visible=ready
  }
}
