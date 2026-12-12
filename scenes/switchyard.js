import { workshop } from './shared/workshop.js'
import { angle, badge, dashboard, fork, join, lanes, riverX, signal, track } from '../games/switchyard.js'
import { circle, clamp, label, line, rect, rng, TAU } from '../lib/kit.js'

const {sin,cos,PI,abs}=Math
const coal='#202e37',timber='#773d29',gold='#ffbf47',cream='#fff1c2'
const team=['#50efff','#ff7f9a'],shade=['#037994','#ce2346'],enamel=['#07b6c8','#f64161']
function grass(c,r){
  const g=c.createLinearGradient(0,0,0,720)
  for(const [u,col] of [[0,'#488e4c'],[.27,'#a1ca50'],[.53,'#85c555'],[.76,'#b2d25b'],[1,'#519d52']])g.addColorStop(u,col)
  rect(c,0,0,1280,720,g)
  for(let i=0;i<680;i++){
    const x=r()*1280,y=r()*720
    c.beginPath();c.ellipse(x,y,9+r()*48,3+r()*19,r()*.5,0,TAU)
    c.fillStyle=i%2?'#e6f47123':'#36873c20';c.fill()
  }
  for(let i=0;i<4600;i++){
    const x=r()*1280,y=r()*720,s=1+r()*2.3
    line(c,x,y,x+s,y-s,i%2?'#f6ff906e':'#287e4659',1.4)
    if(i%5===0)line(c,x,y,x-s,y-s*.72,'#1c773555',1.8)
    if(i%17===0){
      circle(c,x,y-3,s*.94,i%3?'#fffbc0':'#ff973b')
      circle(c,x+3,y+1,s*.62,'#ffffde')
    }
  }
  const path=(start,control,end)=>{
    c.beginPath();c.moveTo(...start);c.quadraticCurveTo(...control,...end)
    for(const [width,color] of [[29,'#829743'],[25,'#d3ac61'],[19,'#f4d896']]){
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
  }
  path([1278,328],[1055,285],[981,453])
  path([1276,46],[1040,3],[940,198])
  path([-20,327],[193,451],[294,333])
  for(const y of lanes){
    rect(c,1037,y-119,235,111,'#637a39',22)
    rect(c,1044,y-115,222,106,'#d49e60',18)
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const lo=i===j?-16:fork,hi=i===j?1300:join
    c.beginPath()
    for(let x=lo;x<=hi;x+=4)c.lineTo(x,track(x,i,j))
    for(const [width,color] of [[57,'#4d753a'],[52,'#928563'],[47,'#aea283'],[37,'#70625a']]){
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    for(let u=0;u<(hi-lo)*.84;u++){
      const x=lo+r()*(hi-lo)
      circle(c,x,track(x,i,j)+(r()-.5)*48,.5+r()*1.9,u%2?'#e8dfae8c':'#48302e82')
    }
  }
  c.beginPath()
  for(let y=-35;y<=765;y+=5)c.lineTo(riverX(y),y)
  for(const [width,color] of [[169,'#338253'],[160,'#e6bc69'],[148,'#f6df96'],[140,'#58d6b7'],[115,'#169baf']]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
}

function river(T,world,b,B,r){
  const v=[],uv=[],idx=[]
  for(let k=0;k<=160;k++){
    const y=k*5-36,x=riverX(y),a=k*2
    for(const s of [-1,1]){v.push(x+68*s,-y,-9);uv.push((s+1)*.5,y)}
    if(k<160)idx.push(a,a+2,a+1,a+1,a+2,a+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock:{value:0}},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;uniform float clock;
      void main(){
        float u=st.x,v=st.y-clock*21.;
        float wave=.5*sin(u*76.+sin(v*.051)*2.5)+.3*cos(v*.116+u*22.)+.2*sin(284.*u-v*.031+sin(u*71.+v*.08));
        float d=abs(u-.5)+wave*.014;
        vec3 color=mix(vec3(.035,.52,.67),vec3(.07,.73,.74),smoothstep(.07,.42,d));
        color=mix(color,vec3(.44,.91,.75),smoothstep(.33,.50,d));
        color+=wave*.027;
        float glint=sin(v*.15+u*61.+3.8*wave)*sin(v*.069-u*38.+sin(v*.14)*1.65+cos(v*.045));
        color+=.47*smoothstep(.86,.997,glint);
        color+=.28*smoothstep(.475,.49,d);
        float shade=min(abs(st.y-234.),abs(st.y-515.));
        float x=626.+65.*sin(st.y*.009+1.4)+(u-.5)*136.;
        shade=min(shade,abs(abs(st.y-369.)-abs(x-627.)*.78));
        color*=.66+.34*smoothstep(21.,48.,shade);
        gl_FragColor=vec4(color,1.);
      }`
  })
  world.add(new T.Mesh(geo,mat))
  const bank=new B()
  for(let j=0;j<220;j++){
    const y=r()*754-15,sgn=j%2?1:-1,x=riverX(y)+sgn*(60+16*r())
    const w=3+r()*8
    if(abs(y-220)<40||abs(y-500)<40||abs(y-360)<65)continue
    bank.rock(j%3?'#a2a782':'#72877b',x,y,-7.5,w,w*.8,w*.78,.23,r(),0,r()*4)
    if(j%4===0)for(let k=0;k<6;k++){
      const X=x+sgn*13
      bank.tri([X-2,y,-7],[X+2,y+2,-7],[X+r()*18-9,y+r()*9-4,r()*14],k%2?'#cee559':'#398651')
    }
  }
  const ducks=[]
  for(let i=0;i<4;i++){
    const duck=new B(),size=i?.66:1
    duck.dot(i?'#ffe452':'#fffbea',0,0,0,7,9,5,.14)
    duck.dot(i?'#ffcd3d':'#176554',0,5,6,5,5,5,.23)
    duck.box('#ff8123',0,10,5,5,4.4,2,.11)
    duck.dot(coal,3.6,6.3,7,1.2,1.2,1.2)
    for(const s of [-1,1])duck.link('#9bf8e6',[s*5,-2,-1],[s*11,-17,-1],1.3,.53,2)
    const o=duck.mesh(world)
    o.scale.setScalar(size);ducks.push(o)
  }
  return {bank,update(t){
    mat.uniforms.clock.value=t
    ducks.forEach((o,i)=>{
      const y=(t*14+730-i*22)%855-48
      b.place(o,riverX(y)+19*sin(y*.011)+sin(i*2)*9,y,-7+sin(t*4+i)*.58)
      o.rotation.z=.4*cos(y*.009+1.4)
    })
  }}
}

function woods(B,r){
  const b=new B()
  const trunk=(x,y,k)=>b.box(timber,x,y,9*k,7*k,6*k,43*k,.07)
  const pine=(x,y,k)=>{
    trunk(x,y,k)
    const R=23*k,h=70*k
    const color=r()<.55?'#168054':'#287950'
    for(let j=0;j<4;j++){
      const radius=R*(1-.17*j),z=h*(.21+j*.2)-9
      const top=[x,y,z+h*(.48-j*.028)]
      const P=(a,f,d)=>[x+radius*cos(a)*f,y+radius*sin(a)*f,z+d*k]
      for(let n=0;n<8;n++){
        const a=n*PI/4+j,bottom=P(a+PI/8,1.19,-4)
        const left=P(a,.73,1),right=P(a+PI/4,.73,1)
        b.tri(top,left,bottom,j===3?'#8bc946':color,.045)
        b.tri(top,bottom,right,j===2?'#49a948':j===3?'#83b741':'#368f43')
        b.tri(left,bottom,right,'#115534')
      }
    }
  }
  const oak=(x,y,k)=>{
    trunk(x,y,k)
    const light=r()<.56
    for(let j=0;j<4;j++){
      const dx=cos(j*TAU/3)*13*k,dy=sin(j*TAU/3)*12*k
      const v=(16+r()*8)*k
      b.rock(light?j===3?'#e9cb41':'#aabd30':j===3?'#9fd341':'#51ab3d',
        x+(j===3?0:dx),y+(j===3?0:dy),k*(j===3?46:32)-6,v,v*.95,v*1.08,.035,0,r(),r()*2)
    }
  }
  for(let j=0;j<3;j++)for(const y0 of [-13+j*43,680+j*43]){
    for(let x=-28;x<1330;x+=26+r()*22){
      const y=y0+r()*27
      if(abs(x-riverX(y))<86||x>978&&y<136||x>625&&x<797&&y<117)continue
      ;(r()<.66?pine:oak)(x,y,.75+r()*.86)
    }
  }
  for(const [x0,x1,y0] of [[-15,386,359],[863,1004,366],[9,259,104],[814,946,106],[55,220,646],[922,1270,664]]){
    for(let j=0;j<2;j++)for(let x=x0;x<x1;x+=24+r()*23){
      const y=y0+j*41+r()*21
      if(abs(x-194)<69&&y>295&&y<465)continue
      ;(r()<.49?pine:oak)(x,y,.69+r()*.56)
    }
  }
  for(const [x,z] of [[436,126],[478,132],[768,126],[792,162],[928,158],[860,571],[580,627],[526,653],[1182,617],[1007,653],[426,389],[754,421]]){
    ;(r()<.68?oak:pine)(x,z,.91)
  }
  for(let j=0;j<870;j++){
    const x=r()*1280,y=r()*740
    if(abs(x-riverX(y))<84||abs(y-220)<38||abs(y-500)<38||x>1020&&y<480||
      x>320&&x<902&&(abs(track(x,0,1)-y)<38||abs(track(x,1,0)-y)<38))continue
    if(j%5===0){
      b.rock(j%2?'#f9b930':'#fffaca',x,y,-4.7,3.5,3.5,3)
      b.rock('#fffada',x+5,y-3,-4,2.5,2.5,2.7)
    }else for(let n=0;n<4;n++)b.tri([x-1,y,-8],[x+2,y+2,-8],[x+r()*11-5,y+r()*6-3,-1+r()*4],n%2?'#7fa535':'#aede48')
  }
  // Split-rail fences.
  for(const [x0,x1,y] of [[10,287,595],[835,1055,600],[28,242,163],[823,977,164],[12,206,312],[1024,1258,586]]){
    for(let x=x0;x<x1;x+=29){
      b.box('#9c592f',x,y,5,6,6,26,.08)
      b.box('#ffe3a1',x,y,18.5,7,7,3,.08)
      if(x+29<x1)for(const z of [2,12])b.box('#cf8548',x+14.5,y-.5,z,30,4,4,.09)
    }
  }
  return b
}

function rails(T,world,B){
  const bed=new B(),moving=[]
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const direct=i===j,lo=direct?-18:fork,hi=direct?1302:join
    const lift=(i*2+j)*.084
    const at=(x,off,h)=>{
      const a=angle(x,i,j)
      return [x-off*sin(a),track(x,i,j)+off*cos(a),h+lift]
    }
    // Sleeper ends sit on a warm timber trestle, including on the
    // crossing itself. The inner flange of each rail is polished.
    for(let x=lo;x<=hi;x+=13){
      const y=track(x,i,j),a=-angle(x,i,j)
      if(abs(x-riverX(y))<94){
        bed.box('#693a2b',x,y,-4+lift,19,62,4.3,.09,0,0,a)
        bed.box(x%2?'#b86d39':'#d48645',x,y,-2.3+lift,12.4,60,4,.085,0,0,a)
        for(const side of [-1,1]){
          const p=at(x,side*26,.3)
          bed.box('#f9c26e',...p,13.5,3,2,.08,0,0,a)
          if(((x-lo)/13)%3===0){
            bed.box('#6a3a27',...at(x,side*27,-4),7,7,12,.08)
            bed.box('#f4cb80',...at(x,side*27,2),7,7,2,.1)
          }
        }
      }
      bed.box('#654434',x,y,.12+lift,6.7,38,3.5,.07,0,0,a)
      bed.box('#b98051',x,y,1.79+lift,5.3,37,1.2,.07,0,0,a)
      if(direct)for(const side of [-1,1])bed.box('#d5b595',...at(x,side*14,2.57),2.3,2.3,1,.19)
    }
    for(let x=lo;x<hi;x+=12){
      const end=Math.min(hi,x+12)
      for(const side of [-1,1]){
        const off=side*10.5
        bed.link('#392d32',at(x,off,2.6),at(end,off,2.6),5.9,3.2,.12)
        bed.link('#ccc8b7',at(x,off,4.45),at(end,off,4.45),3.6,1.5,.39)
        bed.link('#fff7dd',at(x,off-1,5.2),at(end,off-1,5.2),1.25,.5,.45)
      }
    }
    const p=[],uv=[],ix=[]
    for(let k=0;k<=88;k++){
      const x=fork+(join-fork)*k/88
      for(const side of [-1,1]){
        const [u,v,h]=at(x,side*7,6.22+.05*i)
        p.push(u,-v,h);uv.push(x,side)
      }
      const v=2*k
      if(k<88)ix.push(v,v+1,v+2,v+1,v+2,v+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix)
    const mat=new T.ShaderMaterial({
      uniforms:{t:{value:0},color:{value:new T.Color(team[i])}},
      side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 st;
        uniform float t; uniform vec3 color;
        void main(){
          float d=abs(st.y),p=fract((st.x+d*8.-t*57.)/25.);
          float dash=(1.-smoothstep(.55,.7,d))*(1.-smoothstep(.33,.38,p));
          gl_FragColor=vec4(color+dash*.17,(1.-d)*.39+.79*dash);
          #include <colorspace_fragment>
        }`
    })
    const o=new T.Mesh(geo,mat);world.add(o);moving.push({i,j,o})
  }
  for(const y of lanes)for(const x of [fork,join]){
    bed.cyl(coal,x,y,4,15,4,.3,PI/2)
    bed.cyl('#ad8c52',x,y,6.1,12,2,.32,PI/2)
    bed.cyl(coal,x,y,7,8,2,.27,PI/2)
    bed.cyl('#ddd3bc',x,y,8.5,4,2,.3,PI/2)
  }
  return {bed,update(s){
    for(const {i,j,o} of moving){
      o.visible=s.trains[i].route===j&&!s.trains[i].done
      o.material.uniforms.t.value=s.t
    }
  }}
}

function depots(B){
  const b=new B()
  for(let i=0;i<2;i++){
    const x=1145,y=lanes[i],tile=i?'#7043a3':'#c93220',ridge=i?'#ac76df':'#ff7745'
    // Boardwalk, flower boxes and benches.
    b.box('#765039',x,y-66,-4,235,102,12)
    for(let n=0;n<20;n++)b.box(n%2?'#d69755':'#e3aa6c',x-112+n*11.8,y-66,2,11.5,100,3,.08)
    b.box(cream,x,y-23,4,233,3,2,.15)
    b.box(timber,x,y-79,26,168,65,47)
    b.box('#ffe6ae',x,y-78,31,164,68,49,.14)
    b.box(timber,x,y-43,9,165,4,11)
    for(const u of [-80,-44,-19,19,44,80]){
      b.box('#8d4224',x+u,y-43,33,4.5,4,48,.08)
    }
    for(const u of [-63,-32,32,63]){
      b.box('#8c4427',x+u,y-42,31,22,4,29,.08)
      b.box('#133b53',x+u,y-39,31,19,2,25,.4)
      b.box('#7cd0d9',x+u,y-37,35,15,1,13,.29)
      b.box(cream,x+u,y-36,31,2,1.5,25,.16)
      b.box(cream,x+u,y-36,30,18,1.5,2.5,.15)
      b.box('#ab5540',x+u,y-37,16,22,6,5,.1)
      for(let k=0;k<4;k++)b.rock(k%2?'#ff5969':'#ffe166',x+u+k*5-7,y-36,20,3.2,3,3,.1)
    }
    b.box('#91472a',x,y-42,24,28,5,40)
    b.box('#144456',x,y-38,31,21,3,19,.34)
    b.box('#ffc15e',x+8,y-36,17,3,3,3,.38)
    for(const s of [-1,1]){
      b.box('#875537',x+s*87,y-37,29,6,6,55,.06)
      b.box(cream,x+s*87,y-37,11,8,8,14,.1)
      b.box('#7b492d',x,y-78+s*22,67,193,52,7,.08,s*.51)
      b.box(tile,x,y-78+s*22,71,195,52,6,.11,s*.51)
      for(let u=-94;u<95;u+=10){
        b.link(ridge,[x+u,y-78,87],[x+u,y-78+s*46,61],3.1,3.3,.17)
      }
      b.box(cream,x,y-78+s*45,56,201,6,5,.15)
      b.box('#603925',x,y-78+s*45,52,200,6,3)
    }
    b.box(ridge,x,y-78,88,198,7,7,.24)
    b.box('#9f5b37',x+58,y-83,82,15,16,36,.1)
    b.box('#ffd097',x+58,y-83,101,21,20,6,.14)
    b.box(coal,x+58,y-83,105,14,12,3)
    for(const s of [-1,1]){
      const xx=x+s*105
      b.box(coal,xx,y-48,23,3.4,3.4,44,.27)
      b.box('#ffdb69',xx,y-48,44,9,9,13,2)
      b.box(coal,xx,y-48,52,13,13,4,.3)
      b.box('#ae5330',xx,y-79,14,16,21,16,.09)
      b.box('#c66534',xx,y-79,23,18,23,4,.08)
    }
  }
  return b
}

function windmill(B,world){
  const b=new B(),x=194,y=379
  b.cyl('#774130',x,y,1,26,18,.12,PI/2)
  b.cyl(cream,x,y,33,21,58,.11,PI/2)
  b.cyl('#f6ad5e',x,y,65,24,10,.13,PI/2)
  b.box(timber,x,y+20,11,11,5,27,.07)
  b.box('#396079',x+10,y+17,33,7,3,12,.12)
  for(let j=0;j<14;j++){
    const rim=a=>[x+27*cos(a),y+27*sin(a),68]
    b.tri(rim(j*TAU/14),rim((j+1)*TAU/14),[x,y,103],j%2?'#ee4a2b':'#c33425',.18)
  }
  b.dot(gold,x,y,103,4,4,4,.34)
  const blades=new B()
  for(let n=0;n<4;n++){
    const a=n*PI/2
    const P=(r,s)=>[r*cos(a)-s*sin(a),0,r*sin(a)+s*cos(a)]
    blades.link('#713e2b',P(1,0),P(48,0),3.2,3.5,.1)
    blades.tri(P(11,1),P(47,1),P(47,12),cream,2)
    blades.tri(P(11,1),P(47,12),P(11,7),cream,2)
    for(let d=13;d<48;d+=7)blades.link('#ad6c33',P(d,0),P(d,6+d*.12),1.1,1.1)
  }
  blades.dot('#ef772c',0,4,0,6,6,6,.2)
  const rotor=blades.mesh(world,x,y+27,61)
  return {b,update(t){rotor.rotation.y=-t*.78}}
}

function locomotive(T,world,b,B,i){
  const engine=b.group(world),coach=b.group(world)
  const frame=new B(),car=new B(),wheels=[]
  const mid=enamel[i],dark=shade[i],col=team[i]
  // Firebox, cab windows, lamp and brass boiler hoops.
  frame.box(coal,0,0,17,74,34,7,.25)
  frame.box('#cf432d',0,0,21,76,35,3,.19)
  frame.soft(dark,-21,0,36,32,32,34,.2)
  frame.soft(mid,-21,0,40,30,33,29,.24)
  frame.box(col,-21,0,48,32,35,10,.15)
  for(const s of [-1,1]){
    frame.box(coal,-21,s*17,39,22,2,19,.18)
    frame.box('#ffae3f',-21,s*18.4,39,17,1,15,1.9)
    frame.box('#ffe4a9',-21,s*18.9,42,15,1,7,1.9)
    frame.box('#9f5529',-21,s*19,39,2,1,15,.16)
    frame.box(col,-21,s*18,28,30,2,4,.23)
    frame.box(coal,-5.6,s*8,43,2,10,14,.25)
    frame.box('#ffe8a0',-4.2,s*8,43,1,7,9,2)
  }
  frame.soft(coal,-21,0,57,39,40,7,.26)
  frame.soft('#485a67',-21,0,60.2,35,35,3,.43)
  for(const x of [-34,-27,-20,-13,-6])frame.box('#556a78',x,0,62,2,34,1.5,.24)
  frame.cyl(mid,13,0,34,14,38,.32,0,0,PI/2)
  for(const x of [-3,8,26])frame.cyl(gold,x,0,34,14.7,2.8,.54,0,0,PI/2)
  frame.cyl(coal,33,0,34,14,7,.37,0,0,PI/2)
  frame.cyl('#5a6a70',37,0,34,11,2.5,.42,0,0,PI/2)
  frame.cyl(gold,40,0,34,7,5,.5,0,0,PI/2)
  frame.cyl('#fff8b4',43,0,34,5,2,2,0,0,PI/2)
  frame.cyl(coal,23,0,50,5.7,13,.36,PI/2)
  frame.cyl(coal,23,0,57,8.7,7,.35,PI/2)
  frame.cyl(gold,23,0,59,9,2,.46,PI/2)
  frame.cyl('#142031',23,0,61,7.7,2,.2,PI/2)
  frame.dot('#ffb63a',5,0,48,5.7,5.7,6,.43)
  for(const s of [-1,1]){
    frame.link(gold,[-5,s*14,35],[29,s*14,35],1.3,1.5,.42)
    frame.box('#bd3828',37,s*11,15,6,16,8,.16)
    for(let j=0;j<4;j++)frame.link('#df5230',[36,s*(4+3*j),15],[46-j*2.4,s*(4+3*j),8],2,2,.2)
    frame.box(coal,38,s*14,19,6,6,5,.14)
  }
  frame.mesh(engine)
  car.box(coal,0,0,16,64,33,7,.18)
  car.soft(dark,0,0,31,62,31,25,.22)
  car.soft(col,0,0,35,61,32,22,.24)
  car.box(mid,0,0,23,63,32,8,.16)
  for(const v of [-1,1])for(const x of [-21,-7,7,21]){
    car.box(coal,x,v*16.5,35,12,2,16,.23)
    car.box('#ffb747',x,v*17.9,35,9,1,12,2)
    car.box('#fff4bd',x,v*18.3,37,8,1,7,2)
  }
  car.soft(coal,0,0,49,67,39,8,.31)
  car.soft('#365666',0,0,53,63,36,4,.32)
  for(const x of [-26,-13,0,13,26])car.box('#66818a',x,0,55,2,33,2,.27)
  car.soft(mid,0,0,56,32,13,4,.18)
  car.box(col,0,0,58,28,3,1,.2)
  car.mesh(coach)
  function wheel(parent,x,r){
    const w=new B()
    for(const v of [-1,1]){
      w.cyl('#14212c',0,15*v,0,r,5,.28)
      w.cyl('#e3ad61',0,17.7*v,0,r*.86,1.3,.32)
      w.cyl('#c03725',0,18.6*v,0,r*.72,1.5,.21)
      for(let j=0;j<4;j++){
        const a=j*PI/4,X=cos(a)*r*.64,Z=sin(a)*r*.64
        w.link('#792923',[-X,19.3*v,-Z],[X,19.3*v,Z],1.35,1.4,.11)
      }
      w.cyl('#ffcb6d',0,20*v,0,r*.24,2.1,.39)
    }
    const o=w.mesh(parent,x,0,r+5)
    wheels.push({o,r})
  }
  for(const x of [-24,-2,21])wheel(engine,x,x===21?8:10)
  for(const x of [-20,20])wheel(coach,x,8)
  const drive=new B()
  for(const v of [-1,1]){
    drive.box('#ffdea1',-13,21*v,15,26,2.4,2.7,.32)
    for(const x of [-24,-2])drive.cyl('#e9be68',x,21.6*v,15,2.7,3,.31)
  }
  const rod=drive.mesh(engine)
  const l=new B()
  l.box(coal,0,0,14,1,7,6,.18)
  const coupling=l.mesh(world)
  const headlamp=b.halo(engine,44,0,34,37,40,'#fff39f',.81)
  const beam=b.halo(engine,62,0,7,72,34,'#ffd871',.55)
  const brake=b.halo(engine,-38,0,28,39,31,'#ff5225',1.1)
  for(const group of [engine,coach]){
    b.halo(group,0,3,6.7,110,55,'#1c1722',.76,false)
  }
  const steam=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshLambertMaterial({
    color:'#fff7dd',transparent:true,opacity:.7,depthWrite:false
  }),19)
  world.add(steam);steam.frustumCulled=false
  const m=new T.Matrix4(),v=new T.Vector3()
  return (s,e)=>{
    engine.visible=coach.visible=coupling.visible=steam.visible=!e.done
    if(e.done)return
    const x=e.x-33,u=e.x-104,y=track(x,i,e.route),z=track(u,i,e.route)
    b.place(engine,x,y,0);engine.rotation.z=-angle(x,i,e.route)
    b.place(coach,u,z,0);coach.rotation.z=-angle(u,i,e.route)
    b.place(coupling,(x+u)*.5,(y+z)*.5,0)
    coupling.rotation.z=-Math.atan2(y-z,x-u)
    coupling.scale.x=Math.hypot(x-u,y-z)
    for(const {o,r} of wheels)o.rotation.y=x/r
    b.place(rod,4*cos(x/10),0,-4*sin(x/10))
    headlamp.material.opacity=.73+.11*sin(s.t*6)
    beam.material.opacity=e.brake?.19:.58
    brake.visible=e.brake
    const a=angle(x,i,e.route)
    for(let k=0;k<19;k++){
      const f=(k/19+s.t*.91)%1
      const px=x+(23-f*(e.brake?29:103))*cos(a)+5*sin(k*4+s.t)
      const py=y+(23-f*(e.brake?29:103))*sin(a)+sin(f*11+k*31)*7
      const scale=(5+f*12)*(1-f**4)
      v.set(px,-py,65+f*63+sin(f*15+k)*4)
      m.makeScale(scale,scale,scale*.95).setPosition(v)
      steam.setMatrixAt(k,m)
    }
    steam.instanceMatrix.needsUpdate=true
  }
}

// Bake cast shadows once, directly from the static triangle batches. A low
// warm sun gives even the rail ties and flower boxes a readable silhouette.
function foundation(T,b,world,batches,r){
  const mask=document.createElement('canvas')
  mask.width=1312;mask.height=800
  const m=mask.getContext('2d')
  m.translate(16,40);m.fillStyle='#102748'
  for(const batch of batches){
    const {p,i}=batch
    for(let j=0;j<i.length;j+=3){
      m.beginPath()
      for(let k=0;k<3;k++){
        const a=i[j+k]*3,h=p[a+2]+10
        m.lineTo(p[a]+.47*h,-p[a+1]+.255*h)
      }
      m.fill()
    }
    batch.mesh(world)
  }
  const tex=b.canvasTexture(1312,800,c=>{
    c.translate(16,40)
    rect(c,-16,-40,1312,800,'#488e4c')
    grass(c,r)
    c.globalAlpha=.39;c.filter='blur(2.4px)'
    c.drawImage(mask,-16,-40)
  })
  const ground=new T.Mesh(new T.PlaneGeometry(1312,800),new T.MeshBasicMaterial({map:tex}))
  b.place(ground,640,360,-10);world.add(ground)
}

function interfaceLayer(c,s,view){
  for(let i=0;i<2;i++){
    const e=s.trains[i],x=e.x,y=track(x,i,e.route)
    badge(c,1145,lanes[i]-124,i,28)
    c.save()
    if(x>fork-9&&x<fork+163&&!e.done){
      c.beginPath()
      c.rect(0,0,1280,720);c.rect(fork-12,lanes[i]-62,24,88);c.clip('evenodd')
    }
    signal(c,s,e,i,view)
    c.restore()
    if(e.done){
      const correct=e.done===1
      rect(c,x-63,y-43,126,41,'#142931f5',12)
      label(c,correct?'Arrived!':'Wrong stop',x,y-22,18,correct?'#9dfd9a':'#ff946c')
      if(correct)for(let j=0;j<16;j++){
        const a=j*2.37+s.t
        circle(c,x+cos(a)*73,y+sin(a)*40-19,2+j%3,j%2?gold:team[i])
      }
    }else{
      const other=s.trains[1-i]
      const near=!other.done&&abs(x-other.x)<108&&abs(y-track(other.x,1-i,other.route))<143
      const below=near&&y>track(other.x,1-i,other.route)
      const cx=clamp(x+8,43,1225),cy=y+(below?56:-73)
      line(c,cx,cy+(below?-9:9),x-3,y+(below?5:-24),coal,4)
      badge(c,cx,cy,e.dest,23)
      if(e.brake){
        rect(c,cx+21,cy-15,34,30,'#1c333a',8)
        for(const p of [cx+28,cx+40])rect(c,p,cy-8,7,16,'#fff4bf',2)
      }
    }
  }
  dashboard(c,s,view)
}

export function createScene(T,renderer){
  const scene=new T.Scene(),b=workshop(T,scene),B=b.Batch,r=rng(8873)
  const tilt=.807,camera=new T.OrthographicCamera(-640,640,360,-360,2,3200)
  camera.position.set(640,-360-1400*sin(tilt),1400*cos(tilt))
  camera.lookAt(640,-360,0)
  const world=b.group()
  world.scale.y=1/cos(tilt)
  world.position.y=360*(world.scale.y-1)
  const water=river(T,world,b,B,r),tracks=rails(T,world,B),mill=windmill(B,world)
  foundation(T,b,world,[woods(B,r),water.bank,tracks.bed,depots(B),mill.b],r)
  const trains=[0,1].map(i=>locomotive(T,world,b,B,i))
  scene.add(new T.HemisphereLight(0xfff9eb,0x80aaea,2.93))
  return {
    scene,
    draw(s,view,c){
      water.update(s.t);tracks.update(s);mill.update(s.t)
      trains.forEach((update,i)=>update(s,s.trains[i]))
      renderer.render(scene,camera)
      if(!view.cover)interfaceLayer(c,s,view)
    }
  }
}
