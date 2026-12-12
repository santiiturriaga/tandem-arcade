import * as T from 'three'
import {atelier, PI, tau, sides, polar, surface, oval, path, radial, noise, landscape, pictureFrame} from './noirKit.js'

const flat=[-PI/2,0,0], upright=[PI/2,0,0]
const brass=0xe3ac62, bronze=0x906039, cream=0xffe5b6, ink=0x161826, pine=0x173942
const oak=0x8f4d2e, burl=0x54281f, lemon=0xffb659
const {sin,cos}=Math

function plaque(k,name,w,y,z){
  const {box,gold,plane,unlit}=k,h=.43
  const text=unlit(surface(768,128,(c,w,h)=>{
    c.fillStyle='#10252b';c.fillRect(0,0,w,h)
    c.strokeStyle='#edb563';c.lineWidth=3
    for(const i of [6,13])c.strokeRect(i,i,w-i*2,h-i*2)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe7a9'
    c.font='bold 68px Georgia, serif';c.letterSpacing='6px'
    c.fillText(name.toUpperCase(),w/2,h*.53,w*.87)
  }))
  box(0,y,z,w+.07,h+.05,.09,brass,gold)
  plane(0,y,z+.05,w,h,0xffffff,text)
}

function lantern(k,x,y,z){
  const {cyl,ball,rod,halo,basic,gold,pool,at}=k
  at(x,y,z,0,()=>{
    rod([0,-.27,0],[0,-.27,-.3],.04,bronze,gold)
    cyl(0,0,0,.125,.5,cream,basic,8,.151)
    for(const s of sides){
      cyl(0,s*.25,0,.166,.035,brass,gold,8)
      cyl(0,s*.31,0,s>0?.16:.034,.1,bronze,gold,8,s>0?.034:.16)
      ball(0,s*.38,0,.05,.073,.05,brass,gold)
    }
    for(let j=0;j<6;j++){
      const [x,z]=polar(.134,j*tau/6)
      rod([x*.91,-.25,z*.91],[x*1.14,.25,z*1.14],.01,bronze,gold,4)
    }
    halo(0,0,.05,1.65,2.1,lemon,.64);pool(0,0,0,2.55,lemon,5)
  })
}

// The same bronze lattice appears on both sides of the lift.
function gate(k,label,wide=false){
  const {box,at,gold,marble,rod,cyl,ring,basic,pool}=k
  const w=wide?1.48:1.13,h=2.85
  box(0,1.74,-.09,w*2+.69,3.48,.18,ink,marble)
  for(const s of sides){
    box(s*w/2,h/2,.018,w-.015,h,.06,pine,marble)
    for(const x of [.04,w-.055])box(s*x,h/2,.065,.038,h,.062,brass,gold)
    for(let i=1;i<6;i++)box(s*w*i/6,h/2,.054,.014,h,.018,bronze,gold)
    for(let i=-3;i<=3;i++){
      const f=i*.35
      for(const d of sides){
        const y=1.48+f
        rod([s*.045,y,.09],[s*(w-.05),y+d*.37,.09],.017,brass,gold,5)
      }
    }
    for(const [a,b,c] of [[.06,.13,bronze],[.16,.09,ink],[.23,.035,brass],[.3,.07,bronze]])
      box(s*(w+a),1.66,.041,b,3.32,.21,c,gold)
    box(s*(w+.144),1.62,.18,.035,2.25,.012,cream,basic)
    box(s*(w+.144),1.62,.157,.096,2.43,.03,bronze,gold)
    pool(s*w,1.56,.23,1.7,lemon,2)
  }
  for(const y of [.09,.23,2.67,2.82,3.42])box(0,y,.11,w*2+.01,.047,.08,brass,gold)
  cyl(0,1.48,.116,.35,.08,ink,gold,12,.35,upright)
  for(const r of [.318,.262])ring(0,1.48,.165,r,.016,brass,gold)
  at(0,1.48,.167,0,()=>{
    for(let i=0;i<8;i++)at(0,0,0,0,()=>box(0,.116,0,.035,.196,.025,i%2?brass:cream,i%2?gold:basic),0,i*PI/4)
  })
  plaque(k,label,w*1.9,3.13,.135)
}

export function makeEntrance(){
  const entrance=new T.Group(),k=atelier(entrance)
  gate(k,'Private wing')
  k.finish()
  return entrance
}

function rosette(c,r,fill,edge){
  for(let i=0;i<16;i++){
    c.rotate(PI/8)
    const h=r*(i%2?.63:1)
    path(c,[[0,-h],[-r*.093,-r*.19],[0,0],[r*.093,-r*.19]],fill,edge,1.7)
    path(c,[[0,-h],[0,0],[r*.093,-r*.19]],edge)
  }
  oval(c,0,0,r*.112,r*.112,edge);oval(c,0,0,r*.08,r*.08,fill)
}

function inlay(k){
  return k.phong(surface(1024,1024,(c,w,h)=>{
    const edge='#d3a66b',black='#172126'
    c.fillStyle=black;c.fillRect(0,0,w,h)
    c.translate(512,512)
    for(let i=0;i<8;i++){
      c.rotate(PI/4)
      path(c,[[0,0],[-220,-512],[220,-512]],i%2?'#21363b':'#162a33',edge,2)
      for(const r of [477,463,389,374,359])
        path(c,[[-.414*r,-r],[.414*r,-r]],null,edge,r===389?9:3)
      for(let j=-3;j<=3;j++){
        c.save();c.translate(49*j,-428);c.rotate(PI/4)
        c.fillStyle=j%2?'#b47838':'#f2ce96';c.fillRect(-11,-11,22,22);c.restore()
      }
    }
    for(const r of [337,327,245,239,181]){
      oval(c,0,0,r,r,edge);oval(c,0,0,r-4,r-4,black)
    }
    rosette(c,322,'#915738',edge)
    noise(c,w,h,k.rnd,24)
  }),29,0x4d3e2f)
}

function pendant(k,x,y,z,r,ceiling){
  const {at,rod,cyl,gold,basic,halo,pool}=k
  at(x,y,z,0,()=>{
    rod([0,0,0],[0,ceiling-y,0],.035,bronze,gold)
    cyl(0,.21,0,r,.31,cream,basic,24,r*.95)
    for(let i=0;i<16;i++){
      const [a,b]=polar(r,i*PI/8)
      rod([a,.04,b],[a,.39,b],.019,bronze,gold)
      if(i%4===0)rod([a,.39,b],[0,1.44,0],.019,brass,gold)
    }
    for(const [h,w] of [[.045,1.03],[.37,1.05],[.433,.91],[-.122,.73],[-.264,.46]]){
      cyl(0,h,0,r*w,.058,brass,gold,24)
      if(h<0)cyl(0,h+.073,0,r*w*.97,.147,0xffc87a,basic,24)
    }
    cyl(0,-.344,0,r*.11,.14,bronze,gold,12,r*.39)
    halo(0,.03,0,r*5.7,r*3.6,lemon,.59);pool(0,.04,0,r*6,lemon,3)
  })
}

function rotunda(k){
  const {at,box,plane,ring,cyl,rod,shade,wood,gold,marble,pool,basic}=k
  const rose=inlay(k)
  plane(0,0,40,12,12,0xada28d,marble,flat,5,5,32,32)
  plane(0,.006,40,8.22,8.22,0xffffff,rose,flat,1,1,28,28)
  for(const s of sides){
    for(let i=0;i<12;i++)for(const a of [0,1]){
      const x=i-5.5,z=s*5.47
      box(a?x:z,.001,40+(a?z:x),.26,.004,.26,0x303744,marble,[0,PI/4,0])
    }
    for(const n of [4.12,4.22,5.1,5.2])for(const a of [0,1])
      box(a?0:s*n,.002,40+(a?s*n:0),a?n*2:.036,.006,a?.036:n*2,bronze,gold)
  }
  box(0,6.93,40,12.2,.2,12.2,ink)
  plane(0,6.8,40,9.2,9.2,0xf0ddc1,rose,upright)
  for(let i=0;i<8;i++){
    at(0,0,40,i*PI/4,()=>{
      const side=i%2, middle=i===0||i===4
      const r=side?6.06:6
      for(const [y,h,d,c] of [[4.84,.2,.34,bronze],[5.04,.16,.28,ink],[5.16,.048,.35,brass],[5.92,1.45,.18,pine],[6.6,.22,.4,bronze],[6.74,.18,.58,brass]]){
        box(0,y,-r,5.11,h,d,c,c===pine?marble:gold)
      }
      for(let j=-4;j<=4;j++){
        const x=j*.53
        box(x,5.9,-r+.105,.34,.34,.04,brass,gold,[0,0,PI/4])
        box(x,5.9,-r+.13,.24,.24,.05,ink,marble,[0,0,PI/4])
      }
      box(0,5.33,-r+.115,5.06,.045,.08,0xffc77a,basic)
      if(side){
        box(0,4.02,-r,5,.5,.14,pine,marble)
        box(0,4.5,-r,5,.62,.23,burl,wood)
        for(let j=-6;j<=6;j++)box(j*.37,4.48,-r+.135,.032,.55,.08,brass,gold)
        box(0,3.76,-r,5,.073,.18,brass,gold)
      }else{
        const gap=middle?1.7:2.5
        box(0,4.18,-6,12,1.5,.15,pine,marble)
        for(const s of sides){
          const w=6-gap,x=s*(gap+w/2)
          box(x,1.72,-6,w,3.45,.155,pine,marble)
          for(const y of [.18,1.02,3.39,3.53])box(x,y,-5.89,w,.087,.11,bronze,gold)
          box(x,.57,-5.884,w,.74,.1,burl,wood)
          for(let j=0;j<4;j++)box(s*(gap+(j+.49)*w/4),2.22,-5.914,.04,2.32,.06,brass,gold)
          at(s*(gap+.32),0,-5.73,0,()=>{
            cyl(0,2.36,0,.196,4.46,0x3a4851,marble,16)
            for(let j=0;j<10;j++){
              const [a,b]=polar(.195,j*tau/10)
              cyl(a,2.36,b,.016,3.55,bronze,gold,5)
            }
            for(const [y,h,r] of [[.14,.28,.314],[.36,.15,.266],[.5,.06,.24],[4.2,.075,.24],[4.4,.24,.29],[4.61,.17,.345]])
              cyl(0,y,0,r,h,brass,gold,12)
            shade(0,0,1.72,1.34)
          })
          lantern(k,s*(gap+1.23),2.34,-5.65)
        }
        if(!middle)plaque(k,i===2?'Glasshouse':'Planetarium',2.96,3.98,-5.87)
      }
    })
  }
  at(0,0,45.88,PI,()=>gate(k,'Return',true))
  at(0,0,34.15,0,()=>{
    for(const s of sides)box(s*1.686,1.72,0,.07,3.44,.19,brass,gold)
    for(const r of [1.52,1.41,1.35])ring(0,3.38,0,r,.028,brass,gold,null,PI)
    for(let i=1;i<16;i++){
      const a=i*PI/16
      rod([.27*cos(a),3.38+.27*sin(a),.01],[1.35*cos(a),3.38+1.35*sin(a),.01],.016,brass,gold)
    }
    plaque(k,'Private study',2.76,3.55,.11)
  })
  for(const r of [1.8,4.47,4.57])ring(0,6.68,40,r,.046,brass,gold,flat,tau,64)
  pendant(k,0,3.89,40,1.11,6.84)
  pool(0,2,34.52,4,0xffcc83,2.54)
}

// A distant tree line behind the glass, with rivulets scrolling independently.
function glazing(k){
  const {rnd,unlit}=k
  const mat=unlit(surface(1024,512,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h)
    ;['#123052','#327498','#82c9ca','#4e878e','#102536'].forEach((col,i)=>gradient.addColorStop(i/4,col))
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    radial(c,384,130,149,[[0,'#bdf3ffbc'],[1,'#63b1ce00']])
    for(let i=0;i<230;i++)oval(c,rnd()*w,rnd()*255,10+85*rnd(),1+21*rnd(),'#16324a13')
    for(let j=0;j<4;j++){
      const color=['#37738c','#27556a','#173f51','#102838'][j]
      for(let i=0;i<63;i++){
        const x=rnd()*w,y=166+rnd()*177+42*j+32*cos(x*.022+j)
        for(let a=0;a<14;a++){
          const d=a*3+6,Y=y+a*17
          path(c,[[x,Y-23],[x+d,Y+24],[x,Y+12],[x-d,Y+24]],color)
        }
      }
    }
    for(let i=0;i<3600;i++){
      const x=rnd()*w,y=rnd()*h,r=rnd()**3*1.9+.36
      oval(c,x,y,r,r*1.5,'#0c2f4679');oval(c,x,y+r,r*.76,r*.51,'#bdf5ffb8')
      if(i%7===0)path(c,[[x,y],[x+1,y-rnd()*48]],null,'#d2fcff32',r*.68)
    }
    noise(c,w,h,rnd,10)
  }))
  const time={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.wetTime=time
    shader.fragmentShader='uniform float wetTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 pane=vMapUv*vec2(108.,2.4);
      float lane=fract(sin(floor(pane.x)*92.17)*2329.517);
      float fall=fract(pane.y+wetTime*(.21+lane*.25)+lane*17.);
      float streak=(1.-smoothstep(.0,.14,fall))*(1.-smoothstep(.015,.12,abs(fract(pane.x)-.5)));
      diffuseColor.rgb+=vec3(.14,.25,.27)*streak;
    `)
  }
  return {mat,time}
}

function glasshouse(k,windows){
  const {at,box,cyl,rod,plane,ball,ring,shade,add,matrix,phong,pool,basic,marble,gold,rnd,choose}=k
  const leaf=phong(surface(64,128,(c,w,h)=>{
    c.fillStyle='#c3debd';c.fillRect(0,0,w,h)
    for(const s of sides)for(let i=0;i<25;i++)
      path(c,[[32,i*6],[32+s*31,i*6-19]],null,'#31513247',2)
    c.fillStyle='#edfcd2';c.fillRect(30,0,4,h)
  }),24,0x284843,{side:T.DoubleSide})
  const blade=new T.PlaneGeometry(1,1,2,8),p=blade.attributes.position
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5,x=p.getX(i)
    p.setXYZ(i,x*(.01+sin(t*PI)**.76),t-.65*t*t,t*t*.6+.21*Math.abs(x)*sin(t*PI))
  }
  blade.computeVertexNormals()
  function fern(x,h,flower){
    at(x,0,.32,0,()=>{
      shade(0,0,1.52,1.48)
      cyl(0,.32,0,.185,.57,0x255058,marble,10,.295)
      for(const [y,r] of [[.06,.21],[.47,.285],[.55,.316],[.615,.307]])cyl(0,y,0,r,.035,brass,gold)
      cyl(0,.62,0,.285,.015,ink)
      for(let i=0;i<22;i++){
        const a=i*2.4,L=(.39+rnd()*.54)*h
        const transform=matrix(0,.61,0,1,1,.32).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.37-i*.065,a,0,'YXZ')).scale(new T.Vector3(L*(.17+rnd()*.23),L,L)))
        add(blade,transform,choose([0x498c63,0x75b86b,0x4fc7a1,0x2f8971,0xa7c658]),leaf)
      }
      if(flower)for(let j=0;j<4;j++){
        const x=(rnd()-.5)*.52,y=.83+h*(.45+rnd()*.28)
        rod([0,.6,0],[x,y,0],.012,0x557337)
        for(let n=0;n<7;n++){
          const a=n*2.4
          ball(x+cos(a)*.059,y+n*.043,sin(a)*.068,.049,.087,.042,n>4?0xffcc6d:0xff6442,basic,6,[.63,a,0])
        }
      }
    })
  }
  // Reflect the three glazed walls in the stone without another scene render.
  const wet=k.phong(marble.map,56,0x6899a2)
  wet.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 floorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPos=position;')
    shader.fragmentShader='varying vec3 floorPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 d=reflect(normalize(floorPos-cameraPosition),vec3(0.,1.,0.));
      vec2 p=floorPos.xz+vec2(11.,-40.);
      vec2 t=(sign(d.xz)*vec2(5.,6.)-p)/(d.xz+vec2(.00001));
      float e=min(t.x,t.y);
      vec2 wall=p+d.xz*e;
      float h=d.y*e;
      float x=t.x<t.y?wall.y:wall.x;
      float bar=smoothstep(.01,.1,abs(fract(x+.5)-.5));
      float glass=smoothstep(.62,2.7,h)*(1.-smoothstep(3.7,5.4,h))*(1.-smoothstep(4.8,5.,wall.x));
      outgoingLight+=vec3(.027,.103,.145)*glass*(.32+.68*bar)*(.92+.08*sin(x*16.));
      #include <opaque_fragment>
    `)
  }
  at(-11,0,40,0,()=>{
    plane(0,0,0,10,12,0x2e7276,wet,flat,6,7,26,32)
    for(let j=-6;j<=6;j++)for(let i=-5;i<=5;i++){
      if(j===-6)box(i,.002,0,.018,.004,12,0x202637)
      if(i===-5)box(0,.002,j,10,.004,.018,0x202637)
      box(i,.005,j,.133,.006,.133,brass,gold,[0,PI/4,0])
    }
    for(const [a,r,w,n] of [[0,6,10,5],[PI,6,10,5],[PI/2,5,12,6]]){
      at(0,0,0,a,()=>at(0,0,-r,0,()=>{
        plane(0,2.58,0,w,5.2,0xffffff,windows.mat)
        for(let i=0;i<=2*n;i++){
          const x=i-w/2
          box(x,2.5,.051,i%2?.052:.126,5,.13,pine,gold)
          if(i%2===0){
            box(x,2.53,.125,.023,4.9,.04,brass,gold)
            if(i>0&&i<2*n&&i%4===0)lantern(k,x,2.7,.3)
          }else{
            ring(x,3.05,.08,.91,.031,pine,gold,null,PI,16)
            for(let j=1;j<6;j++)rod([x,3.05,.08],[x+.91*cos(j*PI/6),3.05+.91*sin(j*PI/6),.08],.018,pine,gold)
            fern(x,1.13+rnd()*1.43,i%4===1)
          }
        }
        for(const y of [.3,.65,3.05,4.12,4.97])box(0,y,.075,w,y===.3?.6:.087,.14,pine,gold)
        pool(0,2,.53,7,0x71eaff,2)
      }))
    }
    for(const s of sides){
      at(s*2.5,5.85,0,0,()=>{
        plane(0,0,0,5.31,12,0x82b4d9,windows.mat,upright)
        for(let j=-6;j<=6;j++)box(0,-.05,j,5.34,.12,.089,pine,gold)
        for(let i=-2;i<=2;i++)box(i,-.051,0,.083,.1,12,pine,gold)
      },0,-s*Math.atan(.34))
      at(0,5,s*5.995,s>0?PI:0,()=>{
        k.face([[-5,0],[0,1.7],[5,0]],.04,pine,gold)
        for(let j=-4;j<=4;j++)rod([j,0,.09],[0,1.65,.09],.024,bronze,gold)
      })
      box(4.88,2.48,s*4.27,.16,5,3.49,pine,marble)
      at(4.74,0,s*4.31,-PI/2,()=>fern(0,2.8,true))
      pendant(k,0,3.27,s*3,.46,6.72)
    }
    box(4.88,4.26,0,.16,1.65,5,pine,marble)
    box(4.99,5.91,0,.08,1.86,12,pine,marble)
    for(let j=-6;j<=6;j+=3){
      box(0,4.93,j,10,.105,.145,pine,gold)
      for(const s of sides)rod([0,4.94,j],[s*2.5,5.81,j],.043,bronze,gold)
    }
    box(0,6.71,0,.24,.18,12,bronze,gold)
  })
}

function stars(k){
  return k.unlit(surface(1024,1024,(c,w,h)=>{
    const {rnd}=k
    c.fillStyle='#0e142c';c.fillRect(0,0,w,h)
    radial(c,512,512,615,[[0,'#24618b'],[.61,'#212f53'],[1,'#151530']])
    for(let i=0;i<2800;i++){
      const x=rnd()*w,y=rnd()*h,r=.41+rnd()**6*2
      oval(c,x,y,r,r,'#c6deffb1')
      if(r>2.25)radial(c,x,y,11,[[0,'#b2ccffc4'],[1,'#215fb000']])
    }
    c.translate(512,512)
    for(const r of [88,177,266,355,442,448,488,496]){
      c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=r>440?'#b99972':'#7097b177';c.lineWidth=r===488?4:2;c.stroke()
    }
    for(let i=0;i<144;i++){
      c.rotate(PI/72)
      path(c,[[0,-485],[0,i%6?-474:-451]],null,'#d8ad6d',2)
      if(i%12)continue
      const line=Array.from({length:6},(_,j)=>[(rnd()-.5)*125,-201-j*40])
      path(c,line,null,'#efd9a0',2)
      for(const [x,y] of line)oval(c,x,y,4,4,'#fff6c9')
      path(c,[[0,0],[0,-442]],null,'#b1d4ff44')
    }
    rosette(c,148,'#a86536','#ffd181')
  }))
}

function portrait(k,index){
  return k.unlit(surface(512,512,(c,w,h)=>{
    const {rnd}=k
    c.fillStyle='#10152a';c.fillRect(0,0,w,h)
    radial(c,242,226,288,[[0,'#486395'],[1,'#151831']])
    for(let j=0;j<700;j++)oval(c,rnd()*w,rnd()*h,.4+rnd(),.4+rnd(),'#c4d9f8a1')
    c.translate(256,238)
    c.strokeStyle='#ba955f';c.lineWidth=1.8
    for(const r of [201,208]){
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    c.save();c.rotate([-.28,.08,-.39,.22][index])
    const r=index===2?103:148
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip()
    c.fillStyle=['#b15b40','#a9b0bf','#dfa767','#8eacbd'][index];c.fillRect(-r,-r,r*2,r*2)
    for(let j=0;j<330;j++){
      const x=rnd()*2*r-r,y=rnd()*2*r-r,d=rnd()**3*21+1
      if(index===1){
        oval(c,x,y,d,d,'#45557c88');oval(c,x+2,y+3,d*.86,d*.91,'#dbe9f468')
      }else{
        oval(c,x,y,d*4.7,d*.41,j%2?'#ffdfac47':'#8b2a252f',.04*cos(y*.1))
      }
    }
    if(index===0){
      oval(c,-52,38,43,19,'#ebc299');oval(c,-51,38,31,13,'#a0462e')
    }
    const shade=c.createRadialGradient(-r*.47,-r*.42,3,0,0,r*1.05)
    for(const [t,col] of [[0,'#ffead878'],[.59,'#462f4a10'],[.85,'#0a173ba4'],[1,'#000821f0']])shade.addColorStop(t,col)
    c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2)
    c.restore()
    if(index===2)for(let j=128;j<215;j+=3){
      c.lineWidth=2.1;c.strokeStyle=j%12?'#e8b575':'#ffeecc'
      c.beginPath();c.ellipse(0,0,j,j*.18,0,-.96,PI+.96);c.stroke()
    }
    c.restore()
    c.textAlign='center';c.font='bold 21px Georgia';c.letterSpacing='6px';c.fillStyle='#f2cb92'
    c.fillText(['JUPITER','LUNA','SATURN','NEPTUNE'][index],0,247)
    noise(c,w,h,rnd,17)
  }))
}

function billiards(k){
  const {box,cyl,ball,rod,at,plane,shade,pool,wood,gold,marble,basic,ring,halo}=k
  const atlas=stars(k)
  at(11,0,40,0,()=>{
    plane(0,0,0,10,12,0x845039,wood,flat,5,10,25,30)
    box(0,5.16,0,10.18,.2,12.09,ink)
    box(-4.99,5.91,0,.08,1.86,12,ink)
    plane(0,5.04,0,9.9,10,0xffffff,atlas,upright)
    for(const [a,w,r] of [[0,10,6],[PI,10,6],[-PI/2,12,5],[PI/2,12,5]]){
      at(0,0,0,a,()=>at(0,0,-r,0,()=>{
        const open=a===PI/2
        if(!open)box(0,2.5,0,w,5,.12,0x222443)
        for(const s of sides){
          if(open)box(s*4.25,1.73,.11,3.5,3.46,.08,0x212445)
          const W=open?3.5:w/2,x=s*(w-W)/2
          box(x,.61,.14,W,1.21,.13,burl,wood)
          for(const y of [.13,1.14,1.25,4.74,4.92])box(x,y,.22,W,.063,.065,brass,gold)
          const n=open?3:5
          for(let i=0;i<n;i++)box(x+((i+.5)/n-.5)*W,.64,.219,W/n-.117,.78,.07,oak,wood)
          if(!open)lantern(k,s*(w/2-1.16),2.53,.39)
        }
        if(open)box(0,4.25,0,5.2,1.63,.31,ink)
        else if(a===-PI/2){
          for(let j=-1;j<=1;j++)at(j*3.1,2.92,.11,0,()=>pictureFrame(k,2.55,2.55,portrait(k,j+1)))
        }else{
          at(0,2.92,.11,0,()=>pictureFrame(k,3.02,3.02,a===PI?atlas:portrait(k,3)))
          for(const s of sides)for(let i=0;i<3;i++){
            const x=s*(2.11+i*.35)
            box(x,2.92,.162,.042,2.64-i*.49,.09,brass,gold)
            ball(x,2.92,.202,.092,.092,.092,cream,basic)
          }
        }
      }))
    }
    // Suspended, inclined brass orrery
    rod([0,3.48,0],[0,5.04,0],.024,brass,gold)
    ball(0,3.68,0,.336,.336,.336,cream,basic,24)
    halo(0,3.68,0,3.66,3.74,lemon,.8)
    for(let i=0;i<6;i++){
      const r=.65+i*.365,a=1.87*i
      at(0,3.68,0,0,()=>{
        ring(0,0,0,r,.017,brass,gold,flat,tau,64)
        const R=[.083,.13,.14,.097,.264,.19][i],x=r*cos(a),z=r*sin(a)
        ball(x,0,z,R,R,R,[bronze,0xffda81,0x4ab6d6,0xe76c41,0xdd9263,0xf4c080][i],marble,16)
        if(i===5)ring(x,0,z,.325,.057,brass,gold,[1.9,0,.2])
      },.29*sin(i*1.9),.28*cos(i*1.9))
    }
    at(0,0,5.07,0,()=>{
      shade(0,0,5.03,3.19)
      box(0,.71,0,3.02,.26,1.43,burl,wood)
      box(0,.838,0,3.13,.06,1.54,0x13816b)
      for(const s of sides){
        box(0,.879,s*.739,3.17,.12,.155,oak,wood)
        box(1.506*s,.879,0,.155,.12,1.47,oak,wood)
        box(0,.79,s*.722,3.06,.023,.078,brass,gold)
        for(let i=-5;i<=5;i++)ball(i*.25,.94,s*.738,.015,.004,.015,cream,basic,6)
        for(const d of sides){
          const x=s*1.29,z=d*.519
          cyl(x,.31,z,.088,.59,burl,wood,12,.155)
          for(const y of [.08,.5])cyl(x,y,z,.144,.085,brass,gold)
        }
        for(const i of [-1,0,1])cyl(i*1.426,.942,s*.668,.078,.013,0x100f1a)
        cyl(s*.74,2.02,0,.319,.25,0x167a58,gold,16,.093)
        cyl(s*.74,1.89,0,.286,.023,cream,basic)
        rod([s*.74,2.12,0],[s*.74,5,0],.021,brass,gold)
        halo(s*.74,1.88,0,1.75,1.08,lemon,.5)
      }
      const colors=[0xffdd38,0x2964de,0xff3820,0x1b1321,0xffeedb]
      for(let i=0;i<5;i++)for(let j=0;j<=i;j++)ball(.35+i*.086,.914,(j-i*.5)*.098,.046,.046,.046,colors[(i+j)%5],gold,12)
      ball(-.84,.915,-.11,.047,.047,.047,cream,gold,12)
      rod([-1.32,.964,-.57],[.66,.96,-.32],.022,0xffc689,wood,8,.009)
      pool(0,1.45,0,3.3,0xffdf95,3.45)
    })
    pool(0,2.3,0,7,0xb9ceff,2.65)
  })
}

function archive(k){
  const {rnd,choose}=k
  return k.phong(surface(1024,256,(c,w,h)=>{
    c.fillStyle='#100a0a';c.fillRect(0,0,w,h)
    let x=0
    while(x<w){
      const W=23+Math.floor(rnd()*42),y=21+rnd()*65
      const grad=c.createLinearGradient(x,0,x+W,0)
      const tint=choose(['#ac5139','#90532b','#518074','#684448','#ac744a','#46516c','#853935'])
      for(const [n,col] of [[0,'#180e0c'],[.24,tint],[.68,tint],[1,'#281816']])grad.addColorStop(n,col)
      c.fillStyle=grad;c.fillRect(x,y,W-2,h-y)
      c.fillStyle='#250e0db8';c.fillRect(x+4,y+42,W-9,38)
      c.fillStyle=choose(['#f1c378','#bd8254','#cd8556'])
      for(const Y of [y+9,y+15,y+40,y+80,h-33,h-28,h-9])c.fillRect(x+4,Y,W-10,2.8)
      for(let j=0;j<4;j++)c.fillRect(x+W*.19,y+49+j*6,W*.62,1.4)
      oval(c,x+W/2,h-61,W*.17,9,'#f4cf8861')
      x+=W
    }
    const sh=c.createLinearGradient(0,0,0,h)
    for(const [p,color] of [[0,'#000a'],[.43,'#0000'],[.95,'#0002'],[1,'#0009']])sh.addColorStop(p,color)
    c.fillStyle=sh;c.fillRect(0,0,w,h);noise(c,w,h,rnd,19)
  }),11,0x18120f)
}

function cabinet(k,w,books,secret=false){
  const {box,plane,gold,wood,shade}=k
  box(0,2.07,.015,w,4.14,.055,0x221311,wood)
  for(const s of sides){
    box(s*(w/2-.064),2.06,.18,.128,4.12,.36,oak,wood)
    box(s*(w/2-.064),2.07,.368,.022,3.88,.03,brass,gold)
  }
  for(let i=0;i<7;i++){
    const y=.94+i*.511
    if(!secret||i>1)box(0,y,.155,w,.068,.38,oak,wood)
    if(i<6&&(!secret||i>1))plane(0,y+.255,.292,w-.128,.471,0xffffff,books,null,1,1,12,3)
  }
  box(0,.465,.177,w,.92,.328,burl,wood)
  for(const s of sides){
    box(s*w*.227,.5,.339,w*.413,.643,.042,oak,wood)
    box(s*w*.227,.5,.37,w*.36,.531,.035,burl,wood)
  }
  for(const y of [.14,.891,4.04,4.14])box(0,y,.201,w+.03,.06,.42,y===4.04?oak:brass,y===4.04?wood:gold)
  shade(0,.19,w*1.44,1.59)
}

function study(k,books){
  const {at,box,plane,ball,cyl,ring,rod,pool,halo,gold,wood,basic,marble,phong}=k
  const art=phong(landscape(k.rnd,true)),rug=inlay(k)
  box(0,2.35,23.936,10,4.7,.13,burl,wood)
  box(0,4.59,29,10.2,.22,10.1,burl,wood)
  plane(0,0,29,10,10,0x885133,wood,flat,5,12,21,21)
  plane(0,.007,29,5.52,7.93,0xff925f,rug,flat,1,1,20,24)
  for(const s of sides){
    box(s*4.99,2.3,29,.12,4.6,10,0x751f26)
    box(s*3.32,2.25,33.86,3.27,4.5,.14,burl,wood)
    box(s*1.76,1.76,33.73,.14,3.52,.25,oak,wood)
    box(s*1.7,1.76,33.58,.036,3.52,.043,brass,gold)
    for(let i=0;i<2;i++)at(s*(2.2+i*1.81),0,24,0,()=>cabinet(k,1.81,books))
    for(let j=-2;j<=2;j++){
      const z=29+j*2
      box(0,4.37,z,10,.204,.19,oak,wood)
      box(0,4.264,z,10,.029,.091,bronze,gold)
      if(j)at(s*4.913,0,z,-s*PI/2,()=>cabinet(k,2,books))
    }
    at(s*4.901,2.34,29,-s*PI/2,()=>pictureFrame(k,1.52,1.21,art))
    at(s*3.42,0,33.74,PI,()=>cabinet(k,2.91,books))
    lantern(k,s*1.84,2.28,24.64)
    at(s*4.83,0,29,-s*PI/2,()=>lantern(k,0,3.46,.33))
    pendant(k,0,3.14,29+s*2.12,.61,4.54)
  }
  box(0,3.97,33.86,3.42,1.04,.13,burl,wood)
  box(0,3.41,33.7,3.64,.14,.21,oak,wood)
  // Hidden brass reliquary and the sealed letter inside.
  at(0,0,24.018,0,()=>{
    box(0,2.03,.043,2.61,4.04,.083,0x143438,marble)
    for(const s of sides){
      box(s*1.07,1.97,.104,.028,3.41,.078,brass,gold)
      box(0,1.97+s*1.71,.104,2.17,.028,.078,brass,gold)
    }
    for(const r of [.72,.765,.93])ring(0,1.63,.126,r,.013,brass,gold)
    for(let j=0;j<36;j++){
      const a=tau*j/36
      rod([.57*cos(a),1.63+.57*sin(a),.12],[.91*cos(a),1.63+.91*sin(a),.12],.011,brass,gold)
    }
    box(0,1.63,.17,.92,.572,.056,cream,basic)
    for(const s of sides)rod([s*.46,1.91,.204],[0,1.58,.204],.009,bronze,gold)
    cyl(0,1.58,.217,.103,.028,0xb41624,gold,16,.103,upright)
    ring(0,1.58,.237,.069,.009,brass,gold)
    for(const y of [1.55,1.61])ball(0,y,.24,.013,.013,.013,brass,gold)
    box(0,2.99,.135,1.34,.073,.2,brass,gold)
    box(0,2.94,.145,1.25,.035,.145,cream,basic)
    halo(0,2.89,.201,2.6,2.42,lemon,.71)
    halo(0,1.61,.163,3.23,3.21,0xffbf4f,.62)
  })
  pool(0,1.91,24.97,3.65,0xffddbb,.81)
}

function slidingShelf(k,books){
  const {at,box,ring,ball,rod,wood,gold,basic}=k
  at(0,0,24.29,0,()=>{
    cabinet(k,2.58,books,true)
    box(0,.927,.154,2.48,.063,.402,oak,wood)
    box(0,1.879,.154,2.48,.135,.402,oak,wood)
    box(0,1.81,.281,2.16,.018,.078,cream,basic)
    const leather=k.phong(surface(192,384,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,0)
      for(const [x,b] of [[0,49],[.075,103],[.19,193],[.35,245],[.63,214],[.91,141],[1,64]])g.addColorStop(x,'rgb('+b+','+b+','+b+')')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let j=0;j<3600;j++)oval(c,k.rnd()*w,k.rnd()*h,.5+k.rnd()*1.9,.8,'#42221e27',k.rnd()*PI)
      for(const y of [29,81,304,355]){
        c.fillStyle='#2e111050';c.fillRect(0,y,w,9)
        c.fillStyle='#ffe0b04d';c.fillRect(0,y-2,w,3)
      }
      noise(c,w,h,k.rnd,40)
    }),28,0x1b1010)
    const colors=[0xb40f20,0x144fd8,0x0e9051,0xe57308,0x6b23d9]
    colors.forEach((color,i)=>at((i-2)*.42,1.36,0,0,()=>{
      box(0,0,.201,.38,.79,.266,color,leather)
      k.plane(0,0,.341,.38,.79,color,leather,null,1,1,8,14)
      for(const a of sides)for(const b of sides){
        const x=a*.122,y=b*.173
        ring(x,y,.358,.022,.0026,brass,gold,null,tau,12,4)
        rod([x,y,.357],[x*.61,y*.61,.357],.003,brass,gold)
      }
      for(const s of sides){
        for(const y of [.217,.303,.336]){
          box(0,s*y,.346,.362,.018,.016,brass,gold)
          box(0,s*(y+.013),.347,.362,.005,.016,cream,basic)
        }
        box(s*.163,0,.344,.007,.43,.019,brass,gold)
      }
      ring(0,0,.363,.114,.007,brass,gold,null,tau,24)
      for(let n=0;n<4+i;n++){
        const a=n*tau/(4+i)
        rod([0,0,.368],[.081*sin(a),.081*cos(a),.368],.008,cream,basic)
      }
      ball(0,0,.372,.022,.022,.011,brass,gold)
    }))
  })
}

function door(k,s){
  const {box,ball,rod,wood,gold}=k
  box(s*.853,1.73,34,1.706,3.46,.105,burl,wood)
  for(const d of sides){
    const z=34+d*.081
    for(const [y,h] of [[.61,.79],[2.21,2.12]]){
      box(s*.853,y,z,1.36,h,.077,oak,wood)
      box(s*.853,y,z+d*.03,1.18,h-.16,.069,burl,wood)
      for(const t of sides){
        box(s*.853+t*.621,y,z+d*.06,.024,h-.105,.022,brass,gold)
        box(s*.853,y+t*(h/2-.05),z+d*.06,1.25,.024,.022,brass,gold)
      }
    }
    box(s*.041,1.72,z,.04,3.44,.027,brass,gold)
    ball(s*.255,1.217,z+d*.12,.085,.085,.082,brass,gold)
    rod([s*.255,1.217,z],[s*.255,1.217,z+d*.12],.036,brass,gold)
  }
}

// Yield between independent batches so the main floor can render during setup.
export function* buildAnnex(scene,initial){
  const k=atelier(scene,719)
  yield
  const windows=glazing(k)
  yield
  const books=archive(k)
  yield
  scene.background=new T.Color(0x162336)
  scene.fog=new T.FogExp2(0x202138,.025)
  scene.add(new T.HemisphereLight(0xffeedc,0x9ca6c7,1.29))
  const sun=new T.DirectionalLight(0xc9e6ff,.93)
  sun.position.set(-4,6,2);scene.add(sun)
  k.light(0,3.42,40,0xffc887,17,10)
  k.light(0,2.8,26.64,0xffd6a0,9,7)
  for(const draw of [rotunda,()=>glasshouse(k,windows),billiards,()=>study(k,books)]){
    draw(k)
    k.finish()
    yield
  }
  function moving(name,draw){
    const group=new T.Group(),start=scene.children.length
    group.name=name
    draw();k.finish()
    group.add(...scene.children.slice(start))
    scene.add(group)
    return group
  }
  const shelf=moving('Hidden archive',()=>slidingShelf(k,books))
  yield
  const doors=sides.map(s=>moving('Study door',()=>door(k,s)))
  function update(s){
    windows.time.value=s.t||0
    doors.forEach((door,i)=>door.position.x=sides[i]*1.76*(s.study?.open||0))
    shelf.position.x=2.66*(s.study?.reveal||0)
  }
  update(initial||{})
  return {update}
}
