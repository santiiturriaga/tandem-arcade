import * as T from 'three'
import {π,τ,brass,bronze,steel,black,amber,frost,club,paint,grain,text} from './azureKit.js'

const deep='#103753', peacock='#087079', tile='#c1e1d9', beam='#194254', orange='#fa5438'
const sides=[-1,1]

// A tiled basin drawn through the refracted ray, plus a grazing reflection of the skylights.
function basin(scene,rand) {
  const waves=paint(256,256,(c,w,h)=>{
    const im=c.createImageData(w,h)
    const ripples=Array.from({length:27},()=>[Math.round(rand()*16)-8,Math.round(rand()*18)-9,rand()*τ])
    for(let i=0;i<w*h;i++) {
      const x=i%w,y=Math.floor(i/w)
      let dx=0,dy=0,curve=0
      for(const [a,b,p] of ripples){
        const angle=τ*(x*a/w+y*b/h)+p, s=Math.sin(angle)
        dx+=a*s;dy+=b*s;curve+=Math.cos(angle)
      }
      im.data.set([128+dx*3.1,128+dy*3.1,128+curve*16,255],i*4)
    }
    c.putImageData(im,0,0)
  },true)
  waves.colorSpace=T.NoColorSpace
  const m=new T.ShaderMaterial({
    uniforms:{waves:{value:waves},time:{value:0}},
    vertexShader:`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p;
      uniform sampler2D waves;
      uniform float time;
      float stripes(float v,float n,float w) {
        float d=abs(fract(v/n+.5)-.5)*n;
        return 1.-smoothstep(w,w+max(fwidth(d),.002),d);
      }
      void main() {
        vec3 eye=normalize(p-cameraPosition);
        vec2 uv=p.xz;
        vec3 a=texture2D(waves,uv/5.4+time*vec2(.021,-.032)).rgb-.5;
        vec3 b=texture2D(waves,uv.yx/3.1+time*vec2(.031,.018)).rgb-.5;
        vec3 c=texture2D(waves,uv/1.24+time*vec2(.052,.018)).rgb-.5;
        vec3 n=normalize(vec3(a.x+b.g*.53+c.r*.27,7.5,a.y+b.r*.46+c.g*.36));
        vec3 under=refract(eye,n,.752);
        vec2 q=uv-1.9*under.xz/under.y;
        float caustic=pow(1.-min(1.,abs(a.b+b.b*.61+c.b*.29)),7.);
        vec3 blue=vec3(.012,.385,.468)+vec3(.035,.27,.26)*caustic;
        blue*=1.-.28*max(stripes(q.x,.25,.005),stripes(q.y,.25,.005));
        blue*=1.-.64*stripes(q.y+9.2,2.4,.074);
        float wall=clamp(1.-min(min(15.-abs(q.x),q.y+20.),-q.y-8.)*.45,0.,1.);
        float lamp=pow(max(cos(q.x*1.57),0.),16.)*wall;
        blue*=.94-.51*wall;
        blue+=vec3(.12,.88,1.)*lamp;
        vec3 r=reflect(eye,n);
        float t=min(10./max(.01,r.y),(r.z<0.?-22.9-p.z:7.9-p.z)/r.z);
        vec3 f=p+r*t;
        float window=sin(f.x*1.045)*.5+.5;
        vec3 mirror=vec3(.025,.103,.17);
        mirror+=vec3(.074,.22,.31)*smoothstep(.3,1.,window);
        mirror+=vec3(.38,.89,.95)*stripes(f.x,6.,.08);
        mirror+=vec3(.72,.64,.35)*stripes(f.y-2.3,4.2,.115)*window;
        mirror+=vec3(.5,.76,1.)*stripes(f.z+2.,4.,.065)*smoothstep(6.,8.,f.y);
        float fresnel=.07+.72*pow(1.-max(dot(-eye,n),0.),3.);
        vec3 color=mix(blue,mirror,fresnel);
        color+=vec3(.78,.96,1.)*pow(max(dot(r,normalize(vec3(.04,.17,-1.))),0.),390.)*.94;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  const g=new T.PlaneGeometry(30,12).rotateX(-π/2).translate(0,-.108,-14)
  m.addEventListener('dispose',()=>waves.dispose())
  scene.add(new T.Mesh(g,m))
  return t=>{m.uniforms.time.value=t}
}

function emblem(c,w,h) {
  c.translate(w*.5,h*.47)
  for(let i=0;i<60;i++){
    c.rotate(π/30)
    c.fillStyle=i%5?'#72b4af':'#ffdd87'
    c.fillRect(-2.4,183,4.8,i%5?13:28)
  }
  c.fillStyle='#fff4d4'
  c.fillRect(-4,-141,8,149);c.rotate(2.1);c.fillRect(-6,-106,12,116)
  c.beginPath();c.arc(0,0,12,0,τ);c.fill()
}

function signage(sign) {
  return paint(1024,256,(c,w,h)=>{
    c.fillStyle='#092b3c';c.fillRect(0,0,w,h)
    c.strokeStyle='#c69954';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16)
    text(c,sign,512,104,100,'#fff6ce','normal Georgia',17)
    for(let i=0;i<3;i++){
      c.beginPath()
      for(let x=354;x<=670;x++)c.lineTo(x,181+i*14+Math.sin((x-354)*.06)*6)
      c.strokeStyle='#66e1d8';c.stroke()
    }
    for(const x of [88,936])for(let i=0;i<3;i++)c.fillRect(x+i*17-19,163,6,55-12*i)
  })
}

function poolside(k) {
  const {box,rod,rect,drum,rim,shadow,halo,label,stone}=k
  for(const side of sides) {
    box(16.5*side,-.92,-14,3,1.84,12,deep)
    rect(16.5*side,.005,-14,3,12,stone,0,-π/2,.5,2)
    for(const x of [3.7,12.48]) {
      for(const off of [-.323,.323]) {
        const u=x*side+off
        drum(u,.017,-7.48,.095,.04,steel)
        rod([u,0,-7.48],[u,.56,-7.48],.041,steel,12)
        rim(u,.56,-7.91,.43,.041,steel,0,π/2,0,π,16)
        rod([u,.56,-8.34],[u,-.38,-8.34],.041,steel,12)
        shadow(u,-7.48,.44,.35)
      }
      for(const h of [-.02,.24])box(x*side,h,-8.34,.64,.049,.115,steel)
    }
    // Starting blocks and the pool's depth markings.
    for(let j=0;j<5;j++) {
      const z=-9.2-j*2.4,x=15.39*side
      shadow(x,z,1.34,1.18)
      box(x,.29,z,.35,.58,.43,tile)
      box(x,.053,z,.53,.1,.56,deep)
      box(x-side*.12,.57,z,.76,.11,.63,tile,0,0,.09*side)
      box(x-side*.12,.635,z,.76,.025,.61,'#1889b3',0,0,.09*side)
      label(x-side*.18,.29,z,.32,.32,paint(64,64,c=>text(c,j+1,32,36,56,'#063644','bold Arial')),-side*π/2)
    }
    for(const z of [-7.73,-20.2]){
      const x=side*7.8
      drum(x,.94,z,.041,1.88,steel)
      drum(x,.031,z,.145,.06,steel)
      rim(x,1.4,z+.06,.343,.093,orange,0,0,0,τ,24)
      for(let a=0;a<4;a++)rim(x,1.4,z+.06,.343,.096,tile,0,0,π/4+a*π/2-.142,.283,4)
      rim(x,1.4,z+.06,.474,.012,steel)
    }
  }
  rect(0,.004,-21.5,36,3,stone,0,-π/2,6,.5)
  box(0,-1,-21.5,36,2,3,deep)
  box(0,-.89,-7.967,30,1.78,.066,deep)
  for(const z of [-7.87,-20.13]) {
    box(0,.015,z,30,.03,.26,tile)
    for(let j=-18;j<=18;j++){
      box(j*.8,.04,z,.015,.01,.26,deep)
      if(j%2===0) {
        box(j*.8,-.057,z+(z>-12?-.14:.14),.56,.06,.045,frost)
        halo(j*.8,.046,z,1.48,.71,0x359caa,0,-π/2)
      }
    }
  }
  // Narrow slots in the drain let the tile and brass lip read at a grazing angle.
  for(let i=0;i<7;i++)box(0,.018,-7.64+i*.04,30,.013,.023,black)
  for(let lane=1;lane<=4;lane++) {
    const z=-8-2.4*lane
    rod([-15,-.063,z],[15,-.063,z],.03,deep,6)
    for(let j=0;j<150;j++) {
      const x=j*.2-14.9
      rod([x-.092,-.082,z],[x+.092,-.082,z],.078,
        Math.abs(x)>12?'#fd4230':j%10<5?'#fff9d7':lane%2?'#1364b3':'#f2c54e',6)
    }
  }
  // Diving tower, cantilevered boards and ladder on the west wall.
  for(const z of [-13.4,-14.6]) {
    box(-16.56,2.59,z,.47,5.18,.32,tile,0,0,-.185)
    box(-16.56,2.59,z+.175,.14,5.18,.04,peacock,0,0,-.185)
    for(const y of [2.55,5]) {
      box(-15.91,y,z,2.9,.21,.26,deep)
      for(let i=0;i<5;i++)drum(-17.18+i*.51,y+.49,z,.027,1,steel,1,8)
      for(const h of [.44,.98])rod([-17.2,y+h,z],[-15.12,y+h,z],.032,steel)
    }
  }
  for(const h of [2.55,5]) {
    box(-16,h,-14,3,.24,1.26,tile)
    box(-14.2,h+.155,-14,2,.094,.61,peacock)
    box(-14.2,h+.206,-14,2,.015,.58,frost)
  }
  for(const z of [-13.71,-14.29])drum(-17.55,2.95,z,.043,5.9,steel)
  for(let i=0;i<17;i++)box(-17.55,.18+.29*i,-14,.055,.058,.72,steel)
  // Pennants over each turning line.
  const flag=new T.BufferGeometry()
  flag.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,0,-1,0,0,0,.5, 0,0,.5,0,-1,0,0,0,-.5],3))
  flag.setAttribute('uv',new T.Float32BufferAttribute(Array(12).fill(0),2))
  flag.computeVertexNormals()
  for(const x of [-10.4,10.4]) {
    for(const z of [-7.72,-20.28]){
      drum(x,1.83,z,.037,3.66,brass)
      drum(x,.1,z,.134,.2,bronze)
    }
    for(let i=0;i<24;i++){
      const point=t=>[x,3.55-.45*Math.sin(t*π/24),-7.72-t*12.56/24]
      const [a,b,c]=point(i+.5)
      rod(point(i),point(i+1),.01,steel,5)
      k.put(flag,a,b,c,1,.44,.43,['#eac271',tile,'#17b6b4',deep][i%4])
    }
  }
}

function gallery(k) {
  const {box,rect,rod,drum,rim,label,halo,sconce,plant,rand}=k
  const glass=new T.MeshBasicMaterial({map:paint(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#0f213e');g.addColorStop(.46,'#204b73');g.addColorStop(1,'#6696ac')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<220;i++){
      c.fillStyle='rgba(180,235,255,'+rand()*.6+')';c.fillRect(rand()*w,rand()*h,1+rand(),1+rand())
    }
    grain(c,w,h,rand,7)
  },true),side:T.DoubleSide})
  // A glazed barrel vault with paired steel bowstrings and brass tie plates.
  const node=(i,x,offset=0)=>[x,7.48+Math.sin(π*i/16)*5.25+offset, -7.5-15.5*Math.cos(π*i/16)]
  for(let i=0;i<16;i++){
    const [,a,b]=node(i,0),[,c,d]=node(i+1,0)
    rect(0,(a+c)/2,(b+d)/2,36.3,Math.hypot(c-a,d-b)+.06,glass,0,Math.atan2(d-b,c-a),5,1)
    box(0,a,b,36,.17,.16,beam)
    for(let j=0;j<13;j++){
      const x=-18+j*3, main=j%2===0
      rod(node(i,x),node(i+1,x),main?.28:.074,beam,4,main?.22:.064)
      if(main){
        rod(node(i,x,-.65),node(i+1,x,-.65),.126,beam,4,.145)
        rod(node(i,x,i%2?-.65:0),node(i+1,x,i%2?0:-.65),.052,bronze,5)
        rod(node(i,x,-.735),node(i+1,x,-.735),.023,'!6ab6bc',5)
      }
    }
  }
  for(const side of sides){
    const x=side*17.99
    box(x,6.29,-7.5,.18,12.58,31,deep)
    for(let i=0;i<12;i++){
      const z=-21.5+i*2.55
      box(x-side*.11,5.35,z,.16,4.2,2.33,beam)
      box(x-side*.22,5.38,z,.067,3.89,2.16,peacock)
      rect(x-side*.28,5.4,z,2,3.69,glass,-side*π/2)
      for(const y of [3.66,4.48,5.51,6.54,7.26])box(x-side*.34,y,z,.098,.071,2.14,brass)
      box(x-side*.35,5.4,z,.086,3.8,.067,beam)
    }
    for(const y of [.25,2.92,3.16,7.4,7.58,8.17,9.11,10.48]){
      box(x-side*.16,y,-7.5,.4,.145,31,beam)
      box(x-side*.38,y,-7.5,.05,.033,31,brass)
    }
    for(let j=0;j<7;j++) {
      const z=-21.1+j*2.04
      box(x-side*.13,1.44,z,.13,2.68,1.94,peacock)
      if(j%2===0)sconce(x-side*.39,1.95,z,-side*π/2)
    }
  }
  box(0,3.7,-23.1,36,.44+7.4,.21,deep)
  for(let j=-4;j<=4;j++) {
    const x=j*4
    if(Math.abs(j)<=1) continue
    box(x,3.92,-22.92,3.8,6.78,.27,beam)
    rect(x,4.15,-22.758,3.41,5.97,glass)
    for(const a of [-1.66,-.55,.55,1.66])box(x+a,4.15,-22.644,.092,6,.1,deep)
    for(const h of [1.28,2.7,4.2,5.78,7.02])box(x,h,-22.62,3.53,.073,.09,brass)
    rim(x,5.15,-22.55,1.68,.089,bronze,0,0,0,π,20)
    for(let i=0;i<9;i++)rod([x,5.15,-22.56],[x+Math.cos(i*π/8)*1.65,5.15+Math.sin(i*π/8)*1.65,-22.56],.021,brass,5)
    sconce(x,1.8,-22.38,0)
    plant(x-1.16,-21.7,.9)
  }
  for(const y of [.14,.91,3.51,7.23,7.54]){
    box(0,y,-22.77,36,.163,.44,beam)
    box(0,y,-22.53,36,.046,.048,y===3.51?frost:brass)
  }
  // Raised clock tower framed by fluted fins, with a stepped, illuminated crown.
  for(let j=-4;j<=4;j++){
    const x=j*1.28, h=9.54-Math.abs(j)*.91
    box(x,h*.5,-22.24,1.27,h,.86,peacock)
    box(x,h*.5,-21.77,1.18,h,.1,deep)
    box(x,h,-22.02,1.29,.13,1.16,brass)
    if(j!==0)for(const off of [-.45,0,.45]){
      box(x+off,h*.5,-21.67,.054,h-.4,.15,brass)
      box(x+off,h*.5,-21.586,.019,h-.4,.02,'!67b9b1')
    }
    halo(x,h-.08,-21.41,1.91,2.38,0x266975)
  }
  for(let j=-3;j<=3;j++){
    const x=j*1.05
    box(x,1.53,-21.52,1.02,3.06,.61,beam)
    box(x,1.52,-21.16,.92,2.81,.13,peacock)
    if(j%2) sconce(x,1.73,-21,0,1.33)
  }
  drum(0,6.78,-21.37,1.854,.64,deep,1,48,π/2)
  for(const [r,t,m] of [[1.84,.08,brass],[1.71,.032,frost],[1.23,.02,brass]])rim(0,6.78,-21.014,r,t,m,0,0,0,τ,52)
  label(0,6.68,-20.99,3.91,3.91,paint(512,512,emblem))
  label(0,3.94,-21.068,7.38,1.844,signage('AZURE'))
  for(const x of [-6.16,6.16]) {
    box(x,3.71,-21.92,.59,7.44,.93,tile)
    for(const a of [-.2,0,.2]) box(x+a,3.71,-21.41,.075,7.35,.1,brass)
    sconce(x,4.89,-21.27,0,2.85)
    plant(x,-20.91,1.28)
  }
  for(const x of [-12,0,12])for(const z of [-16,-4,4]) {
    if(x===0&&z===-16)continue
    const y=z===4?5.93:7.92
    rod([x,y,z],[x,12.2,z],.036,bronze)
    for(const [dy,r,h,m] of [[.45,.18,.36,brass],[.28,.61,.1,bronze],[.08,.52,.29,amber],[-.1,.59,.047,brass],[-.19,.38,.135,frost],[-.29,.43,.061,brass]])
      drum(x,y+dy,z,r,h,m,1,24)
    halo(x,y,z,3.87,2.48,0x99835c)
    halo(x,.027,z,7.8,6.3,0x474533,0,-π/2)
  }
}

function deck(k) {
  const {box,rect,rod,drum,rim,orb,label,shadow,halo,wood,sconce,plant,rand}=k
  // A waterline mosaic set into the deck.
  const compass=paint(768,768,(c,w,h)=>{
    c.translate(w*.5,h*.5)
    for(const [r,col] of [[381,'#806645'],[373,'#bbad7f'],[364,'#163446'],[301,'#ac9b66'],[294,'#1d5262'],[282,'#a59b77'],[275,'#143441']]){
      c.beginPath();c.arc(0,0,r,0,τ);c.fillStyle=col;c.fill()
    }
    for(let i=0;i<84;i++){
      c.rotate(τ/84)
      c.fillStyle=i%3?'#64a6a8':'#f3d994';c.fillRect(-3,-354,6,i%3?23:42)
    }
    c.strokeStyle='#e4d2a4';c.lineWidth=12
    for(let j=-1;j<=1;j++){
      c.beginPath()
      for(let t=-192;t<=192;t++)c.lineTo(t,94+j*36+Math.sin(t*π/64)*14)
      c.stroke()
    }
    for(let i=0;i<=16;i++){
      const a=i*π/16
      c.beginPath()
      for(const r of [119,159+(i%2===0?22:0)])c.lineTo(Math.cos(a)*r,-12-Math.sin(a)*r)
      c.stroke()
    }
    c.fillStyle='#c6a573'; c.beginPath();c.arc(0,-11,96,π,τ);c.fill()
    c.globalCompositeOperation='source-atop'
    c.fillStyle='#0826344a'
    for(let j=-384;j<384;j+=14){c.fillRect(-384,j,768,2);c.fillRect(j,-384,2,768)}
    grain(c,w,h,rand,28)
  })
  rect(0,.008,-.51,3.52,3.52,k.surface({map:compass,alphaTest:.5,shininess:31,specular:0x59808a}),0,-π/2)
  for(const x of [-12,12])for(const dx of [-3.8,3.8]) {
    for(const scale of [-1,1])box(x+dx+.086*scale,.004,.01,.035,.008,10.79,peacock)
    for(const z of [-4.71,0,4.71]){
      box(x+dx,.009,z,.277,.009,.277,brass,π/4)
      box(x+dx,.015,z,.194,.008,.194,deep,π/4)
    }
  }
  // Enamel mosaic borders, a pair of fluted entry arches, and deck-side brass lamps.
  for(const z of [-6.66,5.43]){
    box(0,.006,z,36,.012,.476,deep)
    for(const j of [-1,1]){
      box(0,.014,z+j*.259,36,.012,.039,brass)
      box(0,.014,z+j*.179,36,.01,.022,tile)
    }
    for(let i=-35;i<=35;i++){
      box(i*.5,.016,z,.18,.01,.18,tile,π/4)
      box(i*.5,.022,z,.118,.009,.118,peacock,π/4)
    }
  }
  for(const s of sides){
    const x=6*s
    for(const z of [-5.61,5.61]){
      shadow(x,z,2.86,3.5)
      box(x,3.95,z,.57,7.9,.75,deep)
      for(let i=-2;i<=2;i++)for(const d of sides)box(x+i*.107,3.62,z+d*.39,.056,6.62,.085,brass)
      for(const [y,h,m] of [[.16,.32,deep],[.35,.06,brass],[.54,.31,beam],[.74,.087,brass],[4.67,.088,brass],[4.84,.22,beam],[4.99,.058,brass],[7.11,.32,beam]]){
        box(x,y,z,.69,h,.99,m)
      }
      sconce(x,2.76,z-Math.sign(z)*.43,z<0?0:π,1.85)
      halo(x,.025,z,2.7,4.8,0x7d6743,0,-π/2)
    }
    for(let i=0;i<24;i++){
      const pt=(t,r)=>[x,4.78+Math.sin(t*π/24)*r,Math.cos(t*π/24)*5.59]
      rod(pt(i,2.95),pt(i+1,2.95),.56,beam,4,.4)
      for(const d of sides) {
        const p=pt(i,2.95),q=pt(i+1,2.95)
        p[0]+=d*.29;q[0]+=d*.29
        rod(p,q,.07,brass,6)
      }
      rod(pt(i,2.69),pt(i+1,2.69),.037,frost,6)
    }
    for(const z of [-3.75,-.11,3.53]) {
      const X=17.86*s
      box(X,1.48,z,.27,2.85,3.48,beam)
      box(X-s*.17,1.45,z,.13,2.63,3.28,wood)
      for(let i=-7;i<=7;i++)box(X-s*.245,1.47,z+i*.207,.027,2.51,.015,bronze)
      for(const off of [-1.52,0,1.52])box(X-s*.26,1.47,z+off,.052,2.57,.044,brass)
      for(const j of sides){
        drum(X-s*.38,1.23,z+j*.163,.03,.52,brass)
        for(const y of [1.02,1.44])box(X-s*.32,y,z+j*.163,.172,.036,.041,brass)
      }
      rim(X-s*.282,1.94,z,.325,.02,brass,0,π/2)
      for(let i=0;i<3;i++)box(X-s*.3,1.83+i*.091,z,.024,.023,.46,brass)
      sconce(X-s*.37,2.03,z+1.76,-s*π/2)
    }
    label(17.52*s,2.78,-.11,2.1,.526,signage(s<0?'SAUNA':'BATHS'),-s*π/2)
    plant(s*16.95,-5.76,1.25)
    plant(s*16.95,5.86,1.25)
  }

  box(0,3.8,8.14,36,7.6,.28,deep)
  for(const [y,w,m] of [[.2,.29,beam],[.39,.07,brass],[2.94,.42,beam],[3.17,.08,brass],[3.38,.07,frost],[6.81,.09,brass],[7.2,.35,beam]]){
    box(0,y,7.85,36,w,.3,m)
  }
  for(let i=-4;i<=4;i++) {
    const x=i*4
    box(x,5.11,7.91,3.67,3.21,.19,beam)
    box(x,5.11,7.79,3.42,2.95,.09,peacock)
    for(let j=-5;j<=5;j++){
      const h=2.27-.17*Math.abs(j)
      box(x+j*.278,5.11,7.725,.071,h,.058,brass)
      box(x+j*.278,5.11,7.69,.03,h-.035,.015,'!86cac0')
    }
    for(const r of [.51,.64,1.02,1.12])rim(x,5.11,7.57,r,.029,brass)
    for(const z of [7.43])halo(x,5.11,z,4.55,4.81,0x1e6669)
    if(x!==0)sconce(x,2.19,7.44,π,1.09)
  }
  for(const side of sides) {
    const idLabels=paint(1024,128,(c,w,h)=>{
      for(let i=0;i<14;i++)text(c,(side<0?'W':'E')+String(i+1).padStart(2,'0'),(i+.5)*w/14,h*.5,28,'#1b2935','bold Arial')
    })
    const ids=new T.MeshBasicMaterial({map:idLabels,transparent:true,depthWrite:false})
    const card=new T.PlaneGeometry(.16,.116)
    for(const center of [10,14]){
      const x=side*center
      box(x,1.46,7.69,3.63,2.77,.49,black)
      for(let j=0;j<7;j++){
        const u=x+(j-3)*.51
        box(u,1.39,7.361,.482,2.42,.142,j%3===0?'#227584':'#286479')
        box(u,1.39,7.278,.426,2.32,.028,j%3===0?'#307b83':'#386e7d')
        for(const h of [.48,2.16])for(let n=0;n<5;n++)box(u,h+n*.048,7.254,.29,.024,.027,deep)
        box(u-.154,1.44,7.21,.073,.21,.08,brass)
        orb(u-.154,1.455,7.141,.036,black)
        box(u,1.92,7.24,.172,.085,.041,brass)
        for(let index=0;index<4;index++)card.attributes.uv.setX(index,((center===10?0:7)+j+index%2)/14)
        k.put(card,u,1.92,7.211,1,1,1,ids,0,π)
      }
      shadow(x,6.71,5.6,2.45)
      for(const u of [x-1.37,x+1.37]){
        box(u,.23,6.326,.11,.46,.51,bronze)
        box(u,.057,6.326,.25,.069,.58,deep)
      }
      for(let i=0;i<5;i++)box(x,.49,6.08+i*.121,3.33,.088,.106,wood)
      for(let j=0;j<3;j++){
        const u=x+1.14*side+(j===2?.095:0)
        box(u,.57+j*.081,6.29,.49,.078,.35,j===1?'#5bc6c6':tile)
        box(u,.572+j*.081,6.102,.49,.02,.022,j===1?tile:peacock)
      }
    }
    plant(side*7.27,6.8,1.17)
    plant(side*4.73,6.82,.93)
    for(const z of [6.82,7.56])for(const x of [side*5.76,side*6.63])orb(x,.093,z,.084,black)
    box(side*6.194,.542,7.19,1.04,.824,.889,tile)
    for(const y of [.192,.77,.91])box(side*6.194,y,7.19,1.07,.047,.93,brass)
    for(let j=0;j<4;j++)for(let i=0;i<2;i++)drum(side*6.19+(j-1.5)*.239,.985+i*.201,7.19,.111,.73,(j+i)%3===1?'#8fe5df':tile,1,12,π/2)
  }
  // The reception desk is recessed between the changing rooms.
  box(0,1.45,7.8,7.31,2.86,.26,wood)
  for(let i=-18;i<=18;i++)box(i*.19,1.44,7.63,.126,2.8,.1,wood)
  shadow(0,6.73,10,2.77)
  box(0,.56,6.7,6.74,1.11,1.123,beam)
  for(let j=-24;j<=24;j++)box(j*.134,.54,6.12,.105,.84,.07,peacock)
  box(0,1.083,6.69,6.94,.16,1.32,tile)
  for(const y of [.14,.96,1.058])box(0,y,6,6.89,.045,.05,brass)
  label(0,2.173,7.53,4.61,1.15,signage('SWIM CLUB'),π)
  for(const x of [-2.8,2.8]) {
    drum(x,1.21,6.52,.19,.08,brass)
    drum(x,1.46,6.52,.034,.51,brass)
    orb(x,1.82,6.52,.196,amber)
    halo(x,1.82,6.27,1.6,1.55,0xde9957)
  }
}

export function build(scene) {
  const k=club(scene,true)
  const animate=basin(scene,k.rand)
  poolside(k); gallery(k); deck(k)
  k.finish()
  return animate
}
