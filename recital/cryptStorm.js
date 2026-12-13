import * as T from 'three'
import {surface,path,oval,tau} from '../mystery/world/noirKit.js'
import {ease} from './cryptKit.js'
import {cryptSites} from './cryptLayout.js'

// The ash alphabet is also carved into each of the three lock stones.
// Each pen stroke is a chain of points on a three by five grid.
const alphabet=[
  ['06c8a','16b'],['1d','26a','048'],['048c','26','6a'],['0d2','68','7a'],
  ['1d','042','67','7b'],['06c','28e','048'],['0e','26','9d','3a'],['1d','042','a68'],
  ['06e','26c','1d'],['04a8','8e','1d'],['0682','7d','9b'],['06e','048','9d'],
  ['04c','248','7e','9b'],['02c','68','4d'],['06a82','1d','9b'],['04e','6c','248']
]
export function glyph(c,index,x,y,size){
  c.save();c.translate(x,y);c.scale(size*.25,size*.25)
  c.lineCap='round';c.lineJoin='round'
  for(const line of alphabet[index%alphabet.length]){
    const coords=Array.from(line,s=>parseInt(s,16)).map(n=>[n%3-1,Math.floor(n/3)-2])
    path(c,coords,null,'white',.26)
  }
  c.restore()
}
function inscription(){
  return surface(2048,128,c=>{
    c.shadowBlur=9;c.shadowColor='#fff'
    for(let i=0;i<24;i++){
      const x=(i+.5)*2048/24
      glyph(c,i*7,x,64,75)
      oval(c,x-42,64,3,4,'#fff')
    }
    for(const y of [6,15,113,122])path(c,[[0,y],[2048,y]],null,'white',y%2?1:3)
  },true)
}

function ribbon(scene,uniforms,geometry,vertex,fragment,name){
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    blending:T.AdditiveBlending,
    vertexShader:`uniform float clock,power,charge,progress,burst;
      varying vec2 st; varying float strength;
      void main(){st=uv;strength=1.;
        ${vertex}
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform float clock,power,charge,progress,burst;
      uniform sampler2D writing;
      varying vec2 st; varying float strength;
      void main(){
        vec3 water=mix(vec3(.12,.82,1.),vec3(.65,.44,1.),charge);
        ${fragment}
      }`
  }))
  mesh.name=name
  mesh.frustumCulled=false
  mesh.position.z=cryptSites.rift.z
  scene.add(mesh)
  return mesh
}

// Independent strips occupy their own plane rows. Duplicate edge vertices
// so no triangle connects the tail of one streamline to the next.
function streamlines(count,steps){
  const p=[],uv=[],ix=[]
  for(let i=0;i<count;i++)for(let j=0;j<=steps;j++){
    const a=p.length/3
    for(let k=0;k<2;k++){
      p.push(i,i*.618%1,i*7.1113%1)
      uv.push(j/steps,k)
    }
    if(j<steps)ix.push(a,a+1,a+2,a+2,a+1,a+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix)
  return geo
}

function scree(scene,k){
  const mesh=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshPhongMaterial({
    color:0x635869,specular:0xb1ab9b,shininess:12,flatShading:true
  }),72)
  mesh.name='Masonry caught in the updraft'
  mesh.position.z=cryptSites.rift.z
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const stones=Array.from({length:mesh.count},()=>[k.rnd()*tau,k.rnd(),.02+.135*k.rnd()**3,k.rnd()])
  const o=new T.Object3D()
  return (time,power,charge,fast)=>{
    mesh.visible=power>.005
    if(!mesh.visible)return
    mesh.count=fast?27:stones.length
    for(let i=0;i<mesh.count;i++){
      const [phase,start,size,speed]=stones[i],u=(start+time*(.088+speed*.073))%1
      const a=phase-time*.57-4.7*u*u
      const r=1.16-.46*u+.09*Math.sin(a*3+phase)+.14*charge
      const h=Math.sin(u*Math.PI)
      const scale=size*power*ease(h*3)
      o.position.set(3.07*r*Math.cos(a),.01+h*(.53+speed*1.38+charge*.5)*power,2.18*r*Math.sin(a))
      o.rotation.set(a*2.03,phase+5*u,time+phase)
      o.scale.set(scale*1.46,scale*.68,scale)
      o.updateMatrix()
      mesh.setMatrixAt(i,o.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
}

export function storm(scene,k,clock,power,charge){
  const uniforms={clock,power,charge,writing:{value:inscription()},progress:{value:0},burst:{value:0}}
  const rubble=scree(scene,k)
  // Three helical lanes coil from the ragged rim, envelope the keeper's
  // train, then fan out again above his shoulders towards the vault.
  const wind=ribbon(scene,uniforms,streamlines(47,46),`
    float id=position.x,u=uv.x,v=uv.y-.5,seed=position.y;
    float h=fract(clock*(.062+.036*seed)+position.z);
    float level=h*.74+u*.26;
    float a=mod(id,3.)*2.0944+seed*.61-7.8*level-clock*.83;
    float w=sin(u*3.14159);
    float r=.93-.49*sin(3.14159*level)+.16*seed+.095*cos(3.*a+level*12.+clock);
    r+=.29*charge*level;
    float y=5.7*level*level+.27*level+.11*sin(a*2.+seed*8.+clock);
    y+=v*(.055+.46*pow(seed,3.))*w;
    vec3 p=vec3(3.11*r*cos(a),y*power,2.16*r*sin(a));
    strength=sin(h*3.14159)*w*(.35+.65*seed);
    st.y=v*2.;`,`
    float d=abs(st.y),ridge=pow(max(0.,1.-d),7.);
    float cloud=(1.-d)*(.84+.16*sin(st.x*32.+st.y*3.-clock));
    gl_FragColor=vec4(mix(water,vec3(.93,1.,1.),ridge*.81),
      power*strength*(.18*cloud+.64*ridge));
  `,'Spiral wind')
  const runes=ribbon(scene,uniforms,new T.PlaneGeometry(1,1,144,6),`
    float a=uv.x*6.283185-clock*.24;
    float r=1.046+.03*sin(3.*a+clock);
    float y=.39+.23*sin(a*2.+clock*.6)+.13*progress+.67*charge;
    y+=(uv.y-.5)*(.36+.13*charge);
    vec3 p=vec3(2.85*r*cos(a),y*power,2.08*r*sin(a));
    st.x=1.-uv.x;strength=.79+.21*cos(a*5.+clock);
  `,`
    float sigil=texture2D(writing,st).a;
    vec3 tint=mix(vec3(1.,.66,.32),vec3(.35,1.,.94),progress);
    tint=mix(tint,vec3(.91,.78,1.),charge);
    gl_FragColor=vec4(tint,power*strength*sigil);
  `,'The revolving oath')
  const arc=ribbon(scene,uniforms,streamlines(12,55),`
    float u=uv.x,id=position.x,seed=position.y;
    float tick=floor(clock*6.);
    float jag=(fract(sin((tick+id*128.+u)*27.929)*4217.)-.5);
    float a=id*.523599+u*.75-clock*.29+.1*jag;
    float r=.91-.39*sin(u*3.14159)+.32*u+(.1+.21*u)*jag;
    r+=.14*sin(u*17.+seed*17.)+.03*sin(55.*u+tick);
    a+=(uv.y-.5)*.055;
    vec3 p=vec3(2.7*r*cos(a),.08+u*7.4,2.06*r*sin(a));
    strength=pow(.5+.5*sin(id*4.1+clock*3.),3.)*(1.-.62*u);
  `,`
    float d=abs(st.y-.5)*2.;
    gl_FragColor=vec4(mix(vec3(.43,.18,1.),vec3(1.),1.-smoothstep(.03,.26,d)),
      power*charge*strength*(1.-d)*(1.+burst));
  `,'Static discharge')
  return (s,fast,reduced)=>{
    const c=s.crypt
    uniforms.progress.value=(c.seals[0]+c.seals[1]+c.seals[2])/3
    uniforms.burst.value=reduced?0:ease(((c.emp||0)-6.02)/.58)
    wind.visible=runes.visible=power.value>.005
    wind.geometry.setDrawRange(0,(fast?21:47)*46*6)
    arc.visible=charge.value>.005&&power.value>.005&&!reduced
    rubble(clock.value,power.value,charge.value,fast)
  }
}
