import {TAU,clamp,rng,circle,rect,line,label} from '../lib/kit.js'
import {roomSeed,relief,gauges,effects} from '../games/hollow.js'
import {workshop} from './shared/workshop.js'

const {sin,cos,PI,abs,min,max,hypot}=Math
const teams=['#5ff6ff','#ff7298'],navy='#071631',metal='#436485',brass='#ffba52',ivory='#fffdee'
const crystals=[
  ['#0c425f','#176d8d','#19b9ce','#49f8ff','#b4ffff','#2783bb'],
  ['#141d59','#30369e','#6247d1','#a488ff','#e7d5ff','#446ef4'],
  ['#06355b','#085875','#12a396','#5dfbcb','#d3fff2','#0a7c97'],
  ['#b54307','#fa6c0a','#ffad10','#ffe236','#fffee1','#ffba1d']
]
export function createScene(T,renderer,initialState){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1280,0,-720,1,2500)
  camera.position.z=1000
  const {Batch,group,place,halo}=workshop(T,scene)
  const clock={value:0},room={value:1}
  const rnd=rng(7821)
  const noiseBytes=new Uint8Array(256*256)
  for(let i=0;i<noiseBytes.length;i++)noiseBytes[i]=rnd()*256
  const map=new T.DataTexture(noiseBytes,256,256,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
  const screen=new T.PlaneGeometry(1280,720)
  function water(fragmentShader,z,blend=T.NoBlending){
    const mat=new T.ShaderMaterial({
      uniforms:{time:clock,room,waterMap:{value:map}},
      vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        varying vec2 v;
        uniform float time;
        uniform float room;
        uniform sampler2D waterMap;
        float n(vec2 p){return texture2D(waterMap,p/256.).r;}
        vec3 hue(){return room<1.5?vec3(.14,.92,.95):room<2.5?vec3(.21,1.,.69):vec3(.42,.64,1.);}
        `+fragmentShader,
      transparent:blend!==T.NoBlending,depthWrite:blend===T.NoBlending,blending:blend
    })
    scene.add(place(new T.Mesh(screen,mat),640,360,z))
  }
  water(`
    void main(){
      vec2 uv=v*vec2(1.85,1.);
      float d=length((uv-vec2(1.03,.77))*vec2(.86,1.24));
      float drift=.6*n(uv*6.+.045*time)+.23*n(uv*13.-.11*time)+.17*n(uv*29.);
      float haze=pow(max(0.,1.-d),1.73)*(.55+.6*drift);
      vec3 color=vec3(.014,.071,.18)+hue()*(.055+haze);
      color+=vec3(.12,.07,.22)*max(0.,.55-v.y);
      gl_FragColor=vec4(color,1.);
    }`,-780)
  // Refracted sunlight in the water column, between the ancient pillars
  // and the playable stone shelf. Shafts widen towards the cave floor.
  water(`
    void main(){
      float u=(v.x-.60)/(1.44-.52*v.y)+.55+.09*(1.-v.y);
      float x=u+.003*cos(15.*v.y+time*.54);
      float a=.63*n(vec2(x*24.+.25*time,.13*time))+.37*n(vec2(x*79.,.22*time));
      float k=pow(max(0.,a-.14),2.)+.12*pow(n(vec2(x*150.,.09*time)),4.);
      float mask=1.-smoothstep(.07,.64,abs(u-.53));
      float fade=pow(v.y,1.17)*mask;
      vec3 light=mix(hue(),vec3(.79,1.,.93),.48);
      gl_FragColor=vec4(light,fade*(1.16*k+.038));
    }`,-162,T.AdditiveBlending)
  // The last few feet of water pick up the dark silhouette of the cave mouth
  // and the flickering pattern cast onto the rock by waves at the surface.
  water(`
    void main(){
      float border=length((v-.5)*vec2(1.61,1.92));
      float fade=smoothstep(.66,1.16,border);
      vec2 p=v*vec2(13.,8.);
      float ripple=n(p+vec2(.1*time,.16*time));
      float lines=1.-smoothstep(.01,.061,abs(ripple+.26*n(p*2.-.11*time)-.64));
      float water=smoothstep(.22,.32,abs(v.y-.5))*(1.-fade);
      gl_FragColor=vec4(mix(vec3(.003,.018,.089),hue(),lines*water),.7*fade+.078*lines*water);
    }`,87,T.NormalBlending)
  const ruins=new Batch()
  for(let k=0;k<3;k++)for(let j=0;j<29;j++){
    const x=rnd()*1350-36,h=(95+207*rnd())*(k===0?1.38:k===1?1.05:.76)
    const w=19+rnd()*79,y=(j%3?730:-10),d=j%3?-1:1
    const col=['#0f5168','#113654','#0a2446'][k]
    const z=-696+k*108
    const tip=[x-17,y+d*h,z],a=[x-w,y,z],b=[x+w,y,z],m=[x+12,y+d*h*.46,z+35]
    ruins.tri(a,tip,m,col);ruins.tri(tip,b,m,col);ruins.tri(m,a,b,col)
  }
  for(const [i,x] of [78,256,445,914,1102,1235].entries()){
    const z=-440+i*13,w=i%2?58:43
    const color=i%2?'#0a2945':'#14465c'
    const stage=[x,356+rnd()*90,z]
    ruins.link(color,[x+44,95,z],stage,w,w*1.17)
    ruins.link(color,stage,[x-13,641,z],w*1.27,w*1.35)
    for(const d of [-1,1])for(let k=0;k<4;k++)ruins.rock(color,x+d*k*22,156+k*14,z,52,107-k*20,35,.04,0,0,d*.37)
    for(let k=0;k<8;k++)ruins.rock(color,x-6+k*6,224+41*k,z+28,21+rnd()*24,40,16,0,.3,rnd(),.1)
  }
  ruins.mesh()
  const motes=new T.BufferGeometry(),drift=[]
  for(let j=0;j<527;j++)drift.push(rnd()*1280,rnd()*720,rnd())
  motes.setAttribute('position',new T.Float32BufferAttribute(drift,3))
  const plankton=new T.Points(motes,new T.ShaderMaterial({
    uniforms:{t:clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying float k;
      varying float r;
      uniform float t;
      void main(){
        float h=position.z;
        float y=mod(position.y+t*(5.+14.*h),720.);
        vec3 p=vec3(position.x+13.*sin(t*.55+position.y),-720.+y,-155.+h*150.);
        k=.45+.28*sin(t*1.44+position.x);r=h;
        gl_PointSize=h>.94?7.+3.*k:1.2+3.*pow(h,3.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float k;
      varying float r;
      void main(){
        float d=length(gl_PointCoord-.5);
        float val=r>.94?(.08+.6*smoothstep(.27,.46,d))*(1.-smoothstep(.41,.5,d)):1.-smoothstep(.04,.5,d);
        gl_FragColor=vec4(.61,1.,.97,val*k);
      }`
  }))
  plankton.frustumCulled=false;scene.add(plankton)
  const shoals=[]
  for(let i=0;i<3;i++){
    const swarm=new Batch()
    for(let j=0;j<9;j++){
      const x=rnd()*203,y=rnd()*56,w=6+rnd()*8
      swarm.rock('#094261',x,y,0,w,w*.41,4,.04,0,0,-.08)
      swarm.tri([x+w*.7,y,0],[x+w*1.41,y-w*.54,0],[x+w*1.51,y+w*.46,0],'#094261')
    }
    shoals.push(swarm.mesh(scene,0,244+69*i,-237))
  }
  // Six-sided crystals, split along the prism faces to catch contrasting
  // reflected colors from the cave opening and the water below.
  function prism(b,x,y,z,h,w,angle,index,phase=0){
    const pal=crystals[index],gold=index===3
    const p=(j,k,r=1)=>{
      const a=j*TAU/6+phase,u=w*cos(a)*r
      return [x+u*cos(angle)+h*k*sin(angle),y+u*sin(angle)-h*k*cos(angle),z+w*sin(a)*r]
    }
    for(let j=0;j<6;j++){
      const a=p(j,0,.74),f=p(j+1,0,.74)
      const d=p(j,.74+.045*sin(2*j)),e=p(j+1,.74+.045*sin(2*j+2))
      const tip=p(0,1,0),m=p(j+.64,.24,.97)
      const col=pal[[2,3,1,5,2,1][j]]
      b.tri(a,d,m,pal[(j%3)+1],gold?2:.35)
      b.tri(d,m,e,col,j===1||gold?2:.42)
      b.tri(m,f,e,pal[(j%2)+1],gold?.82:.22)
      b.tri(a,m,f,pal[0],.35)
      b.tri(d,e,tip,pal[[4,3,2,1,3,2][j]],j<2||gold?2:.51)
      if(j===1||j===2){
        b.tri(d,e,p(j+.25,.69,1.08),pal[4],2)
        b.tri(d,p(j,.22,.96),p(j+.08,.68,1.04),pal[3],2)
      }
    }
  }
  // Construct a new cutaway from the actual collision profile of each room.
  // Only two static geometries are rebuilt on a transition.
  let shelfKey=-1,basalt,reef
  const lamps=[]
  for(let j=0;j<18;j++)lamps.push(halo(scene,0,0,6,139,143,'#11d4ed',.35))
  function cave(s){
    const seed=roomSeed(s),roll=rng(seed+17)
    shelfKey=seed;room.value=s.room
    const rock=new Batch(),life=new Batch()
    let lamp=0
    for(let i=0;i<2;i++){
      const edge=s.rock[i],k=i?1:-1,at=x=>relief(edge,x),z=-96
      const shades=s.room===3?['#1b396b','#203770','#132555','#101540','#080e24']:['#15657c','#134c63','#102d4b','#0c1a36','#070d23']
      for(let j=0;j<32;j++){
        const x=j*40,h=edge[j],y=edge[j+1],d=21+roll()*23
        const a=[x,h,z],b=[x+40,y,z]
        const u=[x,h+k*d,z+72],v=[x+40,y+k*d,z+72]
        const tip=[x+roll()*40,(h+y)/2+k*(14+roll()*20),z+88]
        rock.tri(a,b,tip,shades[0],.18)
        rock.tri(a,tip,u,shades[1]);rock.tri(tip,b,v,shades[2])
        rock.tri(u,v,tip,shades[2])
        const p=[x,i?771:-51,z],q=[x+40,p[1],z]
        rock.tri(a,b,p,shades[3]);rock.tri(p,q,b,shades[3])
        for(let m=0;m<4;m++){
          const depth=roll()*25+31+m*52
          rock.rock(shades[m+1],x+20,at(x+20)+depth*k,m*22-22,41+roll()*28,29+roll()*28,27+roll()*12,.048,.16,roll(),roll())
        }
        for(let m=0;m<10;m++){
          const w=2+roll()*9,xx=x+roll()*40
          life.rock(roll()>.45?'#155970':'#278582',xx,at(xx)+k*roll()*14,15,w,w*.67,w,.16,.31,roll(),roll())
        }
      }
      for(let j=0;j<36;j++){
        const x=12+j*36+roll()*22,y=at(x)
        if(s.ore.some(o=>o.k===k&&abs(o.x-x)<83))continue
        if(j%3===1){
          const tone=(Math.floor(j/3)+s.room+i)%3,size=.41+roll()*.53
          for(let a=-2;a<=2;a++)prism(life,x+a*6,y+8*k,6+roll()*8,size*(42+roll()*55),size*(7+roll()*9),i?a*.39:PI+a*.39,tone,roll())
          if(lamp<lamps.length){
            const l=lamps[lamp++];l.visible=true;l.material.color.set(crystals[tone][3])
            place(l,x,y-18*k,52)
          }
        }else if(j%3===2){
          let p=[x,y+3*k,6]
          const n=5+Math.floor(roll()*9)
          for(let m=0;m<n;m++){
            const q=[p[0]+sin(.8*m+j)*3.3,p[1]-k*8,8],d=m%2?1:-1
            life.link('#116678',p,q,1.05)
            life.rock(m%2?'#189a90':'#168075',q[0]+d*4,q[1],9,3.7,7,2,.22,.11,.2,d*.82)
            if(roll()<.24)life.dot('#7cffdf',q[0]-d*3,q[1],10,1.8,2.2,2,2)
            p=q
          }
        }else if(!i){
          const h=13+roll()*36
          rock.tri([x-16,y-12,-19],[x,y+h,-41],[x+8,y-12,-19],shades[1],.12)
          rock.tri([x+8,y-12,-19],[x,y+h,-41],[x+21,y-11,-26],shades[0],.28)
        }
      }
    }
    while(lamp<lamps.length)lamps[lamp++].visible=false
    for(const d of [-1,1])for(let j=0;j<16;j++){
      const x=d===-1?0:1280,y=j*50
      rock.rock('#071633',x,y,-8,33+roll()*29,69,32,.02,roll(),.23,roll())
      if(j===6||j===10)for(let a=-2;a<=2;a++)prism(life,x-d*6,y,43,54+roll()*57,13,a*.34-d*1.09,j%3,roll())
    }
    for(const o of s.ore){
      for(let j=-3;j<=3;j++){
        const h=o.twin?65:55
        rock.rock(j%2?'#133756':'#1d4956',o.x+j*15,o.y+o.k*(h+abs(j)*4),22,24,17+roll()*15,21,.18,roll(),.14,j*.63)
        prism(life,o.x+j*11,o.y+o.k*(h+8),18,18+roll()*31,6,o.k>0?j*.4:PI+j*.4,0,.7)
      }
    }
    for(const o of [basalt,reef])if(o){scene.remove(o);o.geometry.dispose()}
    basalt=rock.mesh();reef=life.mesh()
  }
  cave(initialState)

  const flash=new Batch()
  for(let j=0;j<8;j++){
    const pt=k=>[sin(k*PI/4)*(k%2?.17:.81),cos(k*PI/4)*(k%2?.17:1),0]
    flash.tri([0,0,.01],pt(j),pt(j+1),ivory,2)
  }
  const glint=flash.mesh()
  glint.visible=false
  const veins=[false,true].map(twin=>{
    const b=new Batch()
    for(const d of [-1,1]){
      prism(b,d*12,49,2,64,14,d*.63,3,.29)
      if(twin)prism(b,d*11,58,12,117,25,d*.24,3,d*.22)
      prism(b,d*13,55,27,39,11,d*.38,3,.39)
    }
    if(!twin)prism(b,0,51,13,99,25,.04,3,.17)
    prism(b,-2,56,31,42,10,.23,3,.16)
    const mesh=b.mesh();mesh.visible=false;return mesh
  })
  const ores=Array.from({length:7},()=>{
    const root=group(),star=glint.clone(),gold=veins[0].clone()
    star.visible=gold.visible=true
    root.add(gold,star)
    const aura=halo(root,0,2,-40,243,218,'#ff9c10',.77)
    const bloom=halo(root,0,-6,52,124,124,'#ffaf11',.28)
    return {root,star,gold,aura,bloom}
  })
  const pearl=group(),treasure=new Batch()
  treasure.ball('#7ee6ff',0,0,0,18,18,18,.68)
  treasure.ball('#ffe8ff',-2,-3,7,14.5,14.5,13,.54)
  treasure.dot(ivory,-6,-8,18,5,4.5,4,2)
  for(let j=0;j<11;j++){
    const a=TAU*j/11
    treasure.dot(j%2?'#fff0bc':'#eda239',21*cos(a),21*sin(a),0,2.45,2.45,2.45,.77)
  }
  treasure.mesh(pearl)
  halo(pearl,0,0,-24,145,145,'#8cffe5',.94)
  const beacons=[0,1].map(()=>{
    const root=group(),b=new Batch()
    b.ball('#064e60',0,0,0,19,19,12,.64)
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      b.rock('#36fdb1',cos(a)*19,sin(a)*19,0,6,6,7,.85)
      b.dot('#edffbc',cos(a)*18,sin(a)*18,6,2,2,2,2)
    }
    b.soft('#9effd7',0,0,12,17,6,3,2)
    b.soft('#9effd7',0,0,12,6,17,3,2)
    b.mesh(root)
    const light=halo(root,0,0,-24,166,166,'#29ff94',.8)
    return {root,light}
  })

  function diver(i){
    const main=group(),b=new Batch(),color=teams[i],suit=i?'#ce345e':'#0c83ba'
    const fins=[]
    b.ball(navy,-12,12,-3,21,15,14,.15)
    b.ball(suit,-14,13,1,17,13,13,.15)
    b.soft(navy,-31,5,-5,18,36,22,.33)
    b.cyl('#82a5be',-32,5,6,8,28,.53)
    b.cyl(color,-32,2,6,8.1,5,.45)
    b.cyl(metal,-32,13,6,8.3,5,.29)
    b.cyl(brass,-32,-11,6,4,7,.57)
    for(const d of [-1,1]){
      const f=new Batch()
      f.soft(navy,-7,0,0,21,10,10,.18)
      f.soft(d>0?color:suit,-22,0,0,19,11,11,.12)
      f.tri([-31,-4,4],[-23,6,4],[-40,8,4],color,.23)
      f.box(navy,-24,0,6,11,2,1)
      fins.push(f.mesh(main,-20,16+d*4,d*9))
    }
    // Rebreather with a polished porthole, visor gasket and recessed lamp.
    b.ball(suit,0,-4,0,28,27,24,.27)
    b.ball(color,1,-6,1,26,25,25,.23)
    b.cyl(navy,4,-4,15,22.2,9,.17,PI/2)
    b.cyl('#ffe191',4,-4,20,20.9,6,.65,PI/2)
    b.cyl(navy,4,-4,23,18.7,5,.48,PI/2)
    b.ball('#09294b',5,-4,24,17.5,16.8,8.2,.19)
    b.ball('#28637f',5,-10,27,14,9,3,.19)
    for(let j=0;j<8;j++){
      const a=j*PI/4+.19
      b.dot('#80533a',4+19.7*cos(a),-4+19.7*sin(a),23.4,1.24,1.24,1.24,.31)
    }
    for(const d of [-1,1])b.ball('#dcffff',8+d*5,-3,32,2.4,4.7,1.3,2)
    b.ball('#79c9ef',-3,-14,31,6,1.8,1.1,2,0,0,.64)
    b.cyl(navy,-20,-4,15,9,9,.17,PI/2)
    b.cyl(color,-20,-4,20,7,5,.21,PI/2)
    b.cyl('#ee9e43',-20,-4,23,4.5,3,.6,PI/2)
    b.cyl(navy,-20,-4,26,2.4,2,.3,PI/2)
    for(let j=0;j<9;j++){
      const pt=k=>[-27+7*cos(k*PI/9),-4+14*sin(k*PI/9),16]
      b.link(j%2?'#18233c':'#334968',pt(j),pt(j+1),2.7)
    }
    b.soft(navy,15,-22,8,19,10,13,.46)
    b.soft(brass,21,-22,9,6,11,14,.69)
    b.soft(ivory,24,-22,10,4,9,11,2)
    b.soft('#112341',17,16,18,36,14,13,.27)
    b.soft('#7a92b1',24,14,22,23,10,11,.4)
    b.soft(color,24,13,28,16,4,3,2)
    b.soft(navy,36,14,22,8,14,14,.29)
    b.soft(color,40,14,22,4,11,12,2)
    b.ball(navy,5,19,23,9,8,7,.16)
    b.ball(color,6,18,26,7,6,6,.33)
    const body=b.mesh(main)
    body.material=body.material.clone()
    body.material.uniforms={hit:{value:0}}
    body.material.fragmentShader='uniform float hit;\n'+body.material.fragmentShader.replace(
      'vec4(rgb,1.)','vec4(mix(rgb,vec3(1.,.53,.69),hit),1.)')
    const torch=halo(main,27,-22,18,52,41,'#fbffbf',.67)
    const eye=halo(main,0,0,-28,132,122,color,.46)
    const light=halo(main,80,-23,-29,173,69,color,.14)
    const thrust=halo(main,-74,12,-7,143,39,color,.78)
    const beam=new Batch()
    beam.link(color,[0,0,-2],[100,0,-2],4.2,0,2)
    beam.link(ivory,[0,0,2],[100,0,2],1.9,0,2)
    const ray=beam.mesh()
    const spark=halo(scene,0,0,332,112,112,color,.97)
    const bubbles=new T.BufferGeometry(),cloud=[]
    for(let k=0;k<8;k++)cloud.push(k*.125,rnd(),rnd())
    bubbles.setAttribute('position',new T.Float32BufferAttribute(cloud,3))
    const wake=new T.Points(bubbles,new T.ShaderMaterial({
      uniforms:{time:clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying float a;
        uniform float time;
        void main(){
          float f=fract(time*.76+position.x);
          vec3 p=vec3(-32.-f*(31.+47.*position.y),f*f*56.+sin(8.*f+position.z*8.)*6.,3.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=4.+6.*position.z;
          a=.76*(1.-f*f);
        }`,
      fragmentShader:`
        varying float a;
        void main(){
          float d=length(gl_PointCoord-.5);
          float rim=smoothstep(.16,.44,d)*(1.-smoothstep(.35,.5,d));
          gl_FragColor=vec4(.67,1.,.98,a*rim);
        }`
    }))
    wake.frustumCulled=false;main.add(wake)
    return {main,body,fins,torch,eye,light,thrust,ray,spark}
  }
  const divers=[diver(0),diver(1)]

  function jelly(stun){
    const b=new Batch(),rim=stun?'#a8fbff':'#ff97dc',shell=stun?'#1086be':'#f7329d'
    // Scalloped, ribbed crown.
    const cap=(j,k)=>{
      const a=TAU*j/32,phi=k/7*PI*.52,r=30*sin(phi)
      return [r*cos(a),-32*cos(phi)+2.7*sin(8*a)*k/7,r*sin(a)]
    }
    for(let j=0;j<32;j++){
      for(let k=0;k<7;k++){
        const a=cap(j,k),f=cap(j+1,k),d=cap(j,k+1),e=cap(j+1,k+1)
        const col=k===6?rim:k<2?stun?'#5ce6fc':'#ff6cc9':shell
        b.tri(a,d,e,col,.41)
        if(k)b.tri(a,f,e,col,.41)
      }
      if(j%4===1)b.dot(rim,...cap(j,3),2.5,2.5,2.5,2)
    }
    b.ball(stun?'#356994':'#ba136f',0,1,0,28,8,28,.23)
    for(const d of [-1,1]){
      if(!stun){
        b.ball('#271137',d*9,-6,29,4.3,5.7,2,.07)
        b.dot(ivory,d*9+1,-7,31,1.85,2,1,2)
        b.link('#48103a',[d*4,-10,31],[d*15,-15,29],1.85)
      }else b.soft(ivory,d*9,-6,29,8,2.8,2,2)
    }
    b.ball('#ffebff',-9,-22,21,6,2,2,2,0,0,.5)
    const m=b.mesh();m.visible=false;return m
  }
  const crowns=[jelly(false),jelly(true)]
  const fronds=new Batch()
  for(let i=-3;i<=3;i++){
    const length=41-abs(i)*3.6
    for(let k=0;k<9;k++){
      const pt=j=>[i*6+4*sin(i+j*.6),j*length/9,4*cos(i)]
      fronds.link(i%2?'#ff72c6':'#ffbedf',pt(k),pt(k+1),i%2?1.7:2,0,2)
    }
    fronds.dot('#fff2ff',i*6+4*sin(i+5.4),length,4*cos(i),2.8,2.8,2.8,2)
  }
  const tendrils=fronds.mesh()
  tendrils.material=tendrils.material.clone()
  tendrils.material.uniforms={t:clock}
  tendrils.material.vertexShader='uniform float t;\n'+tendrils.material.vertexShader.replace(
    'vec4(position,1.)',
    'vec4(position.x-position.y*.15*sin(.17*position.y+4.*t+.24*position.x),position.yz,1.)')
  tendrils.visible=false
  const jellies=Array.from({length:3},()=>{
    const root=group(),dome=crowns[0].clone(),legs=tendrils.clone()
    root.add(dome,legs)
    dome.visible=legs.visible=true
    const aura=halo(root,0,-4,-42,176,158,'#ff4dbb',.56)
    return {root,dome,legs,aura}
  })

  function ring(c,x,y,r,a,b,color,w){
    c.beginPath();c.arc(x,y,r,a,b)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function player(c,s,i){
    const p=s.team[i],d=divers[i],t=s.t,col=teams[i],ore=s.ore[p.beam]
    const o=ore&&ore.p<1?ore:null,dir=p.dir
    const y=p.y+1.8*sin(t*3+i)
    const a=clamp(o?Math.atan2((o.y-y)*.89,abs(o.x-p.x)):p.vy*.00086,-1.16,1.16)
    place(d.main,p.x,y,285+i*4)
    d.main.scale.x=dir
    d.main.rotation.z=-a*dir
    d.body.rotation.y=-.12+.055*sin(t*3.8+i)
    d.body.material.uniforms.hit.value=p.hurt>0&&Math.floor(t*11)%2?.62:0
    d.fins[0].rotation.z=.28+.29*sin(t*11+i)
    d.fins[1].rotation.z=-.18-.27*sin(t*11+i)
    d.thrust.visible=!!p.boost
    d.light.visible=!o
    d.ray.visible=d.spark.visible=!!o
    if(o){
      const x0=p.x+dir*(40*cos(a)-14*sin(a)),y0=y+40*sin(a)+14*cos(a)
      place(d.ray,x0,y0,267)
      d.ray.rotation.z=-Math.atan2(o.y-y0,o.x-x0)
      d.ray.scale.x=max(.001,hypot(o.x-x0,o.y-y0)/100)
      place(d.spark,o.x,o.y,235)
      d.spark.material.opacity=.83+.15*sin(t*37)
      for(let j=0;j<15;j++){
        const u=(t*3.5+j*.29)%1,l=cos(j*7.2)*u,h=sin(j*7.2)*u
        line(c,o.x+l*35,o.y+h*35,o.x+l*45,o.y+h*45,ivory,2)
      }
    }
    const cy=y-44
    for(const [color,w] of [[navy,6],[col,3.5]]){
      line(c,p.x-7,cy-3,p.x,cy+2,color,w)
      line(c,p.x,cy+2,p.x+7,cy-3,color,w)
    }
    if(p.cool){
      ring(c,p.x,y,36,PI*.27,PI*.73,navy,6)
      ring(c,p.x,y,36,PI*.27,PI*(.27+.46*(1-p.cool/1.9)),col,3)
    }
  }
  function draw(s,view,c){
    const t=s.t
    if(shelfKey!==roomSeed(s))cave(s)
    clock.value=t
    beacons.forEach(({root,light},i)=>{
      const b=s.beacons[i]
      root.visible=s.lit!==2
      place(root,b.x,b.y,184)
      root.rotation.y=.3*sin(t*2+i)
      light.material.opacity=i===s.lit?1:.57+.2*cos(4*t)
    })
    c.save();c.lineCap='round';c.lineJoin='round'
    for(let i=0;i<shoals.length;i++){
      const fish=shoals[i]
      fish.position.x=1355-(588+i*478+t*(17+i*6))%1625
      fish.position.y=-284-64*i+13*sin(1.3*t+i)
      fish.rotation.y=.24*sin(t*4+i)
    }
    for(let i=0;i<ores.length;i++){
      const o=s.ore[i],b=ores[i]
      b.root.visible=!!o&&o.p<1
      if(!b.root.visible)continue
      const active=s.team[0].beam===i||s.team[1].beam===i
      place(b.root,o.x+(active?1.55*sin(58*t):0),o.y,126)
      b.root.scale.y=o.k
      b.gold.geometry=veins[+o.twin].geometry
      b.gold.rotation.y=.12*sin(t*2+i)
      b.star.position.set(o.twin?29:5,o.twin?56:46,47)
      b.star.scale.setScalar(10+5*sin(4*t+i))
      b.star.rotation.z=.2*sin(t*4)
      b.bloom.material.opacity=.29+.11*cos(t*4+i)
      if(o.twin){
        const y=o.y-o.k*83
        rect(c,o.x-41,y-13,82,26,'#101127eb',13)
        for(let k=0;k<2;k++){
          const x=o.x+(k?25:-25),on=s.team[k].beam===i
          circle(c,x,y,7,on?teams[k]:'#253345',teams[k],2)
          if(on)circle(c,x,y,3,ivory)
        }
        label(c,'×2',o.x,y,15,'#fff8d5')
      }
      if(active||o.p){
        const r=o.twin?61:50
        ring(c,o.x,o.y,r,-PI/2,PI*1.5,'#111f36b8',7)
        if(o.p)ring(c,o.x,o.y,r,-PI/2,-PI/2+o.p*TAU,'#ffed9a',5)
      }
    }
    pearl.visible=!!s.loot
    if(s.loot){
      place(pearl,s.loot.x,s.loot.y,205)
      pearl.rotation.z=t*.85
    }
    for(let i=0;i<3;i++){
      const j=s.jellies[i],m=jellies[i]
      m.root.visible=!!j
      if(!j)continue
      place(m.root,j.x,j.y,212)
      const a=sin(t*3.4+j.phase)
      m.root.scale.set(1+.079*a,1-.104*a,1)
      m.dome.geometry=crowns[+!!j.stun].geometry
      m.dome.rotation.y=.21*sin(2*t+i)
      m.aura.material.color.set(j.stun?'#39d9ff':'#ff46ac')
      if(j.stun)for(let k=0;k<3;k++)circle(c,j.x+23*cos(5*t+k*2.09),j.y-37+5*sin(5*t+k*2.09),3.4,ivory)
    }
    player(c,s,0);player(c,s,1)
    renderer.render(scene,camera)
    effects(c,s);gauges(c,s,view)
    if(s.exit||(s.room>1&&t-s.entered<.3)){
      c.globalAlpha=clamp(1-(s.exit?(s.exit-t)/.32:(t-s.entered)/.3),0,1)
      rect(c,0,0,1280,720,'#031a2a')
    }
    c.restore()
  }
  return {scene,draw}
}
