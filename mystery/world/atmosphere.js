import * as T from 'three'
import {rng} from '../../lib/kit.js'

const V=(...args)=>new T.Vector3(...args)
const sides=[-1,1]
const grain=`
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
`

// Integrate a soft ellipsoidal density along the view ray. Test the depth
// inside the lit air so the far tip can cross the sill without a hard cut.
function scatter(add,lights){
  const g=new T.SphereGeometry(1,20,12)
  const data=[],matrices=[]
  for(const [start,end,width,depth,tint,energy,axis,steam] of lights){
    const a=V(...start),b=V(...end),w=b.clone().sub(a).normalize()
    const v=V().crossVectors(w,V(...axis)).normalize(),u=V().crossVectors(v,w)
    matrices.push(new T.Matrix4().makeBasis(u.multiplyScalar(width),v.multiplyScalar(depth),
      w.multiplyScalar(a.distanceTo(b)*.5)).setPosition(a.lerp(b,.5)))
    data.push(...new T.Color(tint).toArray(),steam?-energy:energy)
  }
  g.setAttribute('light',new T.InstancedBufferAttribute(new Float32Array(data),4))
  const mesh=add('Light in the air',g,`
    attribute vec4 light;
    varying vec3 local,eye,world;
    varying vec4 hue;
    void main(){
      hue=light;
      local=position;
      vec3 a=instanceMatrix[0].xyz,b=instanceMatrix[1].xyz,c=instanceMatrix[2].xyz;
      vec3 delta=cameraPosition-instanceMatrix[3].xyz;
      eye=vec3(dot(delta,a),dot(delta,b),dot(delta,c))/vec3(dot(a,a),dot(b,b),dot(c,c));
      world=(instanceMatrix*vec4(local,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,`
    varying vec3 local,eye,world;
    varying vec4 hue;
    uniform mat4 projectionMatrix;
    ${grain}
    void main(){
      vec3 dir=normalize(local-eye);
      float mid=-dot(dir,eye);
      vec3 p=eye+dir*mid;
      float r2=max(0.,1.-dot(p,p));
      float r=sqrt(r2);
      float density=r2*r2*r*smoothstep(-r-.001,r+.001,mid);
      vec3 q=world-.62*(world-cameraPosition)*min(1.,2.*r/length(local-eye));
      vec4 depth=projectionMatrix*viewMatrix*vec4(q,1.);
      gl_FragDepth=.5+.5*depth.z/depth.w;
      if(hue.a<0.){
        // The mist curls upward in layers over the warm water.
        vec2 uv=vec2(q.x+.47*q.z,q.y*2.8+.31*q.z)-time*vec2(.091,.17);
        float curl=noise(uv*.66+vec2(0.,time*.2));
        float veil=.63*noise(uv+curl)+.24*noise(2.8*uv-curl)+.13*noise(6.*uv);
        density*=smoothstep(.24,.68,veil)*1.7;
      }else{
        density*=1.-.68*p.z;
        density*=.81+.36*noise(q.xz*.53+q.y*.42+time*vec2(.032,-.041));
      }
      gl_FragColor=vec4(hue.rgb,abs(hue.a)*density);
      #include <colorspace_fragment>
    }`,{side:T.BackSide},lights.length)
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
}

// Project the glazing onto the floor with the same shear as the shafts.
// Both the carpet and stone inlays are only a few millimetres above the floor.
function footprints(add,cards){
  const g=new T.PlaneGeometry()
  const data=[],matrices=[]
  for(const [x,z,dx,dz,width,length,shear,kind,energy,y=.012] of cards){
    const u=V(dz,0,-dx).multiplyScalar(width)
    const v=V(dx+dz*shear,0,dz-dx*shear).multiplyScalar(length)
    matrices.push(new T.Matrix4().makeBasis(u,v,V(0,-1,0)).setPosition(V(x,y,z).addScaledVector(v,.5)))
    data.push(width,length,kind,energy)
  }
  g.setAttribute('pattern',new T.InstancedBufferAttribute(new Float32Array(data),4))
  const mesh=add('Reflected light',g,`
    attribute vec4 pattern;
    varying vec2 pos;
    varying vec4 pane;
    void main(){
      pane=pattern;
      pos=vec2(position.x,uv.y)*pane.xy;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 pos;
    varying vec4 pane;
    float gap(float x,float pitch,float blur){
      float d=abs(fract(x/pitch+.5)-.5)*pitch;
      return smoothstep(.0,blur+min(.15,fwidth(x)),d);
    }
    void main(){
      float x=pos.x,d=pos.y,r=pane.x*.5;
      vec2 uv=vec2(x/r,2.*d/pane.y-1.);
      vec3 tint=vec3(.17,.46,1.);
      float level=1.;
      if(pane.z<.5){
        // Six lights across each arched Blackwood window.
        float h=d*.78;
        float edge=length(vec2(x,max(0.,h-5.43)));
        float bar=gap(x,r/3.,.064+.011*d)*gap(h-.87,.912,.095+.011*d);
        float halo=smoothstep(1.7,3.6,d)*(1.-smoothstep(4.6,8.4,d));
        level=(1.-smoothstep(.58*r,r,edge))*halo*(.26+.74*bar);
      }else if(pane.z<1.5){
        // Skylight ribs following the museum's barrel vault.
        float lattice=gap(x+1.,2.,.28)*gap(d-1.,1.53,.19);
        level=pow(max(0.,1.-dot(uv,uv)),1.7)*(.21+.79*lattice);
        tint=vec3(.34,.8,1.);
      }else if(pane.z<2.5){
        // The brass guard casts a fan of flickering shadows.
        float heat=1.+.1*sin(7.8*time)+.05*sin(17.3*time)+.08*sin(3.17*time);
        float bars=gap(x/(1.+d*.38),.19,.066);
        level=heat*smoothstep(0.,.55,d)*pow(max(0.,1.-d/pane.y),2.)*
          (1.-smoothstep(.11,1.,abs(uv.x)))*(.68+.32*bars);
        tint=vec3(1.,.142,.009);
      }else if(pane.z<3.5){
        // Long silhouettes of the observatory's window uprights.
        float bar=max(1.-smoothstep(.3,.65,abs(x)),gap(x,1.545,.21));
        level=pow(max(0.,1.-dot(uv,uv)),1.4)*(.29+.71*bar);
      }else if(pane.z>5.5){
        // Ripples throw thin, broken lines of reflected light onto the tiled lip.
        float phase=.66*sin(3.1*x+4.7*d+time*.71)+.44*sin(2.1*d-1.7*x-time*.38);
        float ripple=sin(d*8.1+1.5*phase)+.64*sin(5.76*x+2.8*d-time*.98+phase);
        float streak=pow(max(0.,1.-abs(ripple)),4.);
        level=(.18+.82*streak)*smoothstep(.0,.51,d)*(1.-smoothstep(.4,pane.y,d));
        level*=1.-smoothstep(.71,1.,abs(uv.x));
        tint=vec3(.09,.88,1.);
      }else if(pane.z>4.5){
        // Grazing reflections of the footlights along the polished apron.
        float t=.686/max(cameraPosition.y,.1);
        float px=x+t*(x-cameraPosition.x);
        float pz=.068+d+t*(-6.5+d-cameraPosition.z);
        float blur=.06+.015*d;
        float glass=1.-gap(px,.297,blur);
        level=(.34+.66*glass)*exp(-abs(pz)*1.21);
        level*=smoothstep(.0,.4,d)*(1.-smoothstep(3.94,5.1,abs(px)));
        level*=1.-smoothstep(.83,1.,abs(uv.x));
        tint=vec3(1.,.33,.08);
      }else{
        float radius=dot(uv,uv);
        level=pow(max(0.,1.-radius),2.);
        tint=vec3(1.,.53,.21);
      }
      gl_FragColor=vec4(tint,pane.w*level);
      #include <colorspace_fragment>
    }`,{side:T.BackSide},cards.length)
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
  mesh.renderOrder=0
}

// One point batch for each local effect. All motion is a function of scene
// time, so both detectives see identical weather in split screen.
function points(add,name,positions,params,body,fragment){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('seed',new T.Float32BufferAttribute(params,4))
  const obj=add(name,g,`
    attribute vec4 seed;
    varying float energy;
    void main(){
      vec3 p=position;
      ${body}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    varying float energy;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      ${fragment}
      #include <colorspace_fragment>
    }`)
  obj.frustumCulled=false
}

function manor(add,beam,shapes,random){
  const snow=[],drift=[],flecks=[],glints=[]
  function bay(x,z,width,dx,dz,power){
    const offset=(u,y,v)=>[x+u*dz+v*dx,y,z-u*dx+v*dz]
    const slope=dz?.24:-.155
    const ray=(u,y,v)=>offset(u+slope*v,y,v)
    const axis=[dz,0,-dx]
    beam(ray(0,5.86,-1.65),ray(0,.24,6.91),width*.78,1.91,0x609dff,.134*power,axis)
    for(const [u,a,b,base] of [[-.19,.21,.088,4.2],[.044,.108,.072,5.37],[.21,.142,.07,4.16]]){
      beam(ray(width*u,base+1.1,-1.2),ray(width*u,.055,base*1.44),
        width*a,.56,0x9fdcff,b*power,axis)
    }
    shapes.push([x,z,dx,dz,width,8.42,slope,0,.24*power])
    for(let i=0;i<95;i++){
      snow.push(...offset((random()-.5)*(width-.19),0,.148))
      drift.push(random(),random(),dz,dx)
    }
    for(let i=0;i<90;i++){
      const v=random()*4.9+1.05,h=4.65-v*.65+1.95*(random()-.5)
      flecks.push(...ray((random()-.5)*width*.68,h,v))
      glints.push(random(),random(),random(),power)
    }
  }
  for(const s of sides){
    bay(s*3.94,-8,2.563,0,1,s>0?1.14:.91)
    bay(-12+s*3.93,-8,2.62,0,1,.78)
    for(const z of [2.114,5.74])bay(-18,s*z,3.027,1,0,.69)
  }
  bay(18,0,3.831,-1,0,1.08)
  points(add,'Flurries beyond the glass',snow,drift,`
    float f=fract(seed.x-time*(.071+.054*seed.y));
    p.y=.89+f*5.54;
    p.xz+=vec2(seed.z,-seed.w)*(.049*sin(time*1.5+seed.x*74.)+.022*cos(time*.8+seed.y*55.));
    float dist=length(cameraPosition-p);
    energy=(.3+.51*seed.y)*smoothstep(0.,.15,f)*(1.-smoothstep(.76,.97,f));
    energy*=1.-smoothstep(10.,22.,dist);
    gl_PointSize=clamp((11.+17.*seed.y)/dist,1.,5.);
    `,`gl_FragColor=vec4(.71,.89,1.,energy*(1.-smoothstep(.1,1.,length(q))));`)
  points(add,'Silver in the window light',flecks,glints,`
    float t=seed.x*81.+time*(.33+seed.y*.61);
    p+=vec3(.199*sin(t),.192*sin(t*.61),.229*cos(t*.65));
    float dist=length(cameraPosition-p);
    float glint=pow(.5+.5*sin(t*2.1+seed.z*9.),4.);
    energy=(.09+.71*glint)*seed.w*smoothstep(.88,2.9,dist);
    gl_PointSize=clamp((12.+18.*seed.z)/dist,1.,4.4);
    `,`gl_FragColor=vec4(.59,.83,1.,energy*(1.-smoothstep(.0,1.,length(q))));`)
  const sparks=[],embers=[]
  for(let i=0;i<41;i++){
    sparks.push((random()-.5)*1.72,.51+random()*.125,-6.38-random()*.21)
    embers.push(random(),random(),random(),random())
  }
  points(add,'Hearth embers',sparks,embers,`
    float f=fract(seed.x+time*(.62+.51*seed.z));
    p.y+=f*(.63+.56*seed.w);
    p.x+=f*(.071*sin(12.*f+seed.x*9.)+.45*(seed.y-.5));
    float dist=length(cameraPosition-p);
    energy=smoothstep(.04,.35,f)*(1.-smoothstep(.58,1.,f))*(.73+.26*cos(f*16.));
    gl_PointSize=clamp((35.+24.*seed.y)/dist,2.,15.);
    `,`
    q.x+=q.y*.14;
    float hot=1.-smoothstep(.0,.62,length(q*vec2(2.,.77)));
    float glow=1.-smoothstep(.0,1.,length(q));
    gl_FragColor=vec4(1.,.2+hot*.53,.02+hot*.15,energy*(hot+.29*glow));`)
  shapes.push([0,-6.1,0,1,5.83,4.75,0,2,.46])
}

function museum(beam,cards){
  for(const x of [-12,0,12]){
    // Light falls diagonally through gaps in the iron roof trusses.
    for(const u of [-3,-1,1]){
      const source=x+u,main=u===-3
      beam([source,10.08,-3.79],[source+3.68,.33,-1.73],
        main?1.59:1.14,1.32,0x8ed8ff,main?.175:.087)
      if(main)beam([source+.41,9.77,-3.64],[source+4.09,1.21,-1.83],
        .38,.68,0xb6edff,.064)
    }
    cards.push([x+.1,-5.85,0,1,8.83,8.6,.14,1,.188])
    // The hanging lanterns pool warm light opposite the moonlit exhibits.
    for(const s of sides){
      const u=x+s*3
      beam([u,5.67,4.48],[u,1.14,4.48],1.54,1.54,0xffbd79,.081)
      cards.push([u,2.61,0,1,3.93,3.61,0,4,.11])
    }
  }
  for(const s of sides){
    for(const z of [-4.898,0,4.898]){
      beam([s*18.35,5.1,z],[s*11.61,.24,z+1.4],1.52,1.95,
        0x69cfff,.095,[0,0,1])
    }
  }
}

function theatre(beam,cards){
  // The existing light bridge already catches dust in its four beams.
  // Coloured footlight spill rises out of the wings, behind the microphone.
  for(const s of sides){
    beam([s*2.01,.54,-7.43],[s*.83,3.26,-7.98],1.44,.98,0xff8756,.196)
    beam([s*2.43,.77,-7.16],[s*.52,1.29,-7.41],.72,.85,0xbf95ff,.12,[0,1,0])
    beam([s*12,6.53,0],[s*12,.84,0],2.95,2.54,0xffb74f,.086)
    beam([s*12,2.89,-7.31],[s*12,1.22,-4.86],2.47,1.11,0xffb16a,.105)
    cards.push([s*12,-2.88,0,1,7.02,6.84,0,4,.119])
  }
  cards.push([0,-6.5,0,1,11.2,7,0,5,.27],[0,-8.93,0,1,4.3,3.12,0,4,.42,.581])
}

function baths(beam,cards,random){
  for(const s of sides){
    for(const x of [8,12,16]){
      beam([s*x,6.41,-23.2],[s*(x-2),.21,-14.1],1.43,1.18,0x7dcbff,.146)
    }
    for(const z of [-13.85,-8.75,-3.65,1.45]){
      beam([s*18,6.79,z],[s*10.71,.04,z+2.04],1.2,1.54,0x79ddf8,.108,[0,0,1])
    }
  }
  for(const z of [-10.1,-13.7,-17.2])for(let x=-13;x<15;x+=4.47){
    const y=.09+random()*.33,depth=.5+random()*.64
    beam([x-4,y,z],[x+4,y+.31,z+random()*2-1],depth,2.43,
      0x99f9ff,.109,[0,1,0],true)
  }
  cards.push([0,-7.89,0,1,30,4.71,0,6,.132,.013])
  for(const x of [-12,0,12]){
    beam([x,7.93,-4],[x,.91,-4],2.38,2.78,0x8fefff,.078)
    cards.push([x,1.49,0,1,5.99,4.82,0,4,.114])
  }
}

function stadium(add,beam,random){
  // Soft spill beneath the floodlights and rain beyond the grandstand rail.
  for(let i=-3;i<=3;i++){
    beam([i*15,37.7,-123.2],[i*12,-5.4,-76],11.52,19.3,0x8fccff,.132)
  }
  const drops=[],wind=[]
  for(let i=0;i<3700;i++){
    drops.push(random()*61-30.5,0,-8.75-29*random())
    wind.push(random(),random(),random(),random())
  }
  points(add,'Rain over the stands',drops,wind,`
    float h=fract(seed.x-time*(.29+.22*seed.y));
    p.y=19.*h-6.;
    p.x+=3.1*(1.-h)+.41*cos(seed.z+time*.64);
    float dist=length(p-cameraPosition);
    energy=(.16+.25*seed.w)*smoothstep(.0,.29,h)*(1.-smoothstep(.78,1.,h));
    gl_PointSize=clamp((79.+seed.z*47.)/dist,1.8,12.);
    `,`
    float d=length(vec2((q.x-.16*q.y)*5.4,q.y));
    gl_FragColor=vec4(.57,.76,1.,energy*(1.-smoothstep(.0,1.,d)));`)
  // A few distant cameras in the crowd, scattered through the three tiers.
  const seats=[],cameras=[]
  for(let i=0;i<280;i++){
    const row=random(),tier=i%3,r=16.53+tier*11.5+row*14
    const y=-4.34+tier*13.6+row*10.45
    const angle=(random()-.5)*Math.PI
    seats.push((random()<.5?-1:1)*random()*44,y,-98-r)
    seats.push(Math.sign(angle)*(45+Math.abs(Math.sin(angle))*r),y,-98-Math.cos(angle)*r)
    for(let j=0;j<2;j++)cameras.push(random(),random(),random(),random())
  }
  points(add,'Grandstand reflections',seats,cameras,`
    float t=fract(seed.x+time*(.013+.029*seed.y));
    energy=(1.-smoothstep(0.,.012,abs(t-.5)))*.84;
    gl_PointSize=6.+seed.z*8.;
    `,`
    float f=exp(-dot(q,q)*6.)+exp(-dot(q,q)*49.);
    gl_FragColor=vec4(.68,.82,1.,energy*f);`)
}

function observatory(add,beam,cards){
  // The moon sits at (-19,24,-97), shining through the arched north windows.
  for(const s of sides){
    for(const i of [-1,0,1]){
      const x=s*12+i*3.765
      beam([x,4.47,-8.3],[x+1.74,1.77,.1],1.72,1.53,0x6bacff,.124)
    }
    const x=s*2.25
    beam([x,3.43,-8.14],[x+2.47,.51,4.09],2.33,1.96,0x709eff,.105)
    beam([x-.41,3.09,-8.29],[x+1.99,.34,3.17],.55,.71,0xb3dfff,.067)
  }
  cards.push([.52,-5.23,0,1,11.11,12.34,.196,3,.155])
  // A moving green fold behind the moon, between the painted sky and the peaks.
  const curtain=new T.PlaneGeometry(166,54).translate(0,28,-108)
  add('Northern lights',curtain,`
    varying vec2 v;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 v;
    ${grain}
    void main(){
      float x=v.x*14.+time*.061;
      float y=v.y-.39-.103*sin(1.18*x)-.072*cos(2.66*x-.18*time)-.067*noise(vec2(x*3.,time*.064));
      float threads=.41+.59*noise(vec2(x*24.,y*1.81+time*.19));
      float f=smoothstep(-.071,.0,y)*(1.-smoothstep(.0,.38,y));
      f*=smoothstep(.0,.23,min(v.x,1.-v.x));
      vec3 color=mix(vec3(.019,.95,.57),vec3(.12,.14,1.),smoothstep(.0,.23,y));
      gl_FragColor=vec4(color,.31*threads*f*(.62+.38*sin(x*.84)));
      #include <colorspace_fragment>
    }`,{},1)
}

export function atmosphere(scene,venueIndex){
  const time={value:0},random=rng(31217+venueIndex)
  function add(name,geometry,vs,fs,options={},instances=0){
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{time},vertexShader:'uniform float time;\n'+vs,
      fragmentShader:'uniform float time;\n'+fs,...options
    })
    const object=instances?new T.InstancedMesh(geometry,material,instances):new T.Points(geometry,material)
    object.name=name
    object.renderOrder=3
    scene.add(object)
    return object
  }
  const lights=[],cards=[]
  const beam=(a,b,w,d,tint,power,axis=[1,0,0],steam=false)=>lights.push([a,b,w,d,tint,power,axis,steam])
  if(venueIndex===0)manor(add,beam,cards,random)
  if(venueIndex===1)museum(beam,cards)
  if(venueIndex===2)theatre(beam,cards)
  if(venueIndex===3)baths(beam,cards,random)
  if(venueIndex===4)stadium(add,beam,random)
  if(venueIndex===5)observatory(add,beam,cards)
  if(lights.length)scatter(add,lights)
  if(cards.length)footprints(add,cards)
  return function update(t,dt,camera){time.value=t}
}
