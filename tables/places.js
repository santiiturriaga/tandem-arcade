import * as T from 'three'
import { atelier, V } from '../mystery/world/noirKit.js'
import { caldera, niagara } from './placeWilds.js'
import { paris, cabin, oval } from './placeRooms.js'

const settings = {
  // Zenith, horizon, haze, ground bounce, sunlight, density, sun position
  chess: [0x398cc2,0xffe3a2,0xecaf79,0xf0a575,0xffdfa7,.021,[-22,14,-29]],
  four: [0x221b38,0xf68744,0x913a32,0xce4f36,0xffdec5,.036,[18,8,-24]],
  reversi: [0x207fc9,0xd5f9ff,0x9ed9e6,0x68a1bd,0xfff2da,.022,[-23,20,-24]],
  words: [0x687abc,0xffccaf,0xe19f98,0xe09787,0xffdfba,.017,[12,9,-26]],
  cards: [0x1656a3,0xe6f6ff,0x91d2ea,0xc79076,0xffefdc,.013,[-19,17,-25]],
  draughts: [0x5197c4,0xfdffda,0xa4c1b8,0xd59f78,0xffe6c1,.013,[-9,12,-24]]
}

const noiseGLSL = `
float hash(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float ridge(vec2 p) {
  mat2 m=mat2(1.6,1.2,-1.2,1.6);
  return noise2(p)*.55 + noise2(m*p)*.26 + noise2(m*m*p)*.13 + noise2(m*m*m*p)*.06;
}`

// World coordinates keep the terrain, water and sky continuous across mesh seams.
function material(clock, code, params={}, warp='') {
  return new T.ShaderMaterial({
    uniforms:{time:clock,...Object.fromEntries(Object.entries(params).map(([name,value])=>[name,{value}]))},
    side:T.DoubleSide,
    vertexShader:`uniform float time;
      varying vec3 v;
      void main() {
        vec4 w=modelMatrix*vec4(position,1.);
        ${warp}
        v=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`uniform float time;
      varying vec3 v;
      ${noiseGLSL}
      ${code}
      void main() {
        gl_FragColor=vec4(paint(),1.);
        #include <colorspace_fragment>
      }`
  })
}

function atmosphere(scene, clock, [top,sky,fog,soil,light,density,position],night,indoor) {
  scene.background=new T.Color(fog)
  scene.fog=new T.FogExp2(fog,density)
  const sun=V(...position).normalize()
  const mat=material(clock,`
    uniform vec3 zenith, horizon, sun, haze;
    vec3 paint() {
      vec3 p=normalize(v-cameraPosition);
      float y=p.y+.08;
      vec3 c=mix(horizon,zenith,smoothstep(-.06,.62,y));
      vec2 cloud=p.xz/(max(y,.0)+.16)*vec2(1.25,2.)+vec2(time*.016,0);
      float n=ridge(cloud);
      c=mix(c,horizon*1.25,smoothstep(.44,.68,n)*smoothstep(.02,.29,y)*.8);
      c=mix(haze,c,smoothstep(-.32,.02,y));
      float d=distance(p,sun);
      return c+vec3(1.,.76,.45)*(.26*exp(-5.*d)+.4*exp(-15.*d)+1.7*(1.-smoothstep(.056,.058,d)));
    }`,{zenith:new T.Color(top),horizon:new T.Color(sky),sun,haze:new T.Color(fog)})
  mat.depthWrite=false
  const dome=new T.Mesh(new T.SphereGeometry(83,36,24),mat)
  dome.renderOrder=-100
  scene.add(dome)
  const key = new T.DirectionalLight(light,night?1.85:indoor?1.95:2.22)
  key.position.set(position[0]*.72,20,-8)
  const fill = new T.DirectionalLight(night?0xaaaaff:0xc2deff,night?.85:.61)
  fill.position.set(4,6,9)
  scene.add(new T.HemisphereLight(night?0xffdbdd:0xfff9f7,soil,night?1.28:1.56),key,fill)
}

export function buildPlace(scene,id) {
  const clock={value:0}, actions=[]
  // The furnishings share the office scale. Keep the game table and its
  // raycast plane at their usual dimensions, with the legs on the rug.
  let room=scene
  if(id==='draughts'){
    room=new T.Group()
    room.name='Oval Office'
    room.scale.set(1.28,1.22,1.4)
    room.position.y=.64
    scene.add(room)
  }
  const k=atelier(room,1794)
  k.scene=room
  k.animate=fn=>actions.push(fn)
  k.shader=(code,params,warp)=>material(clock,code,params,warp)
  k.mesh=(geo,mat,x=0,y=0,z=0)=>{
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z)
    room.add(obj)
    return obj
  }
  // One instanced draw for each moving swarm, plume or stream of spray.
  k.swarm=(count,geo,mat,make)=>{
    const mesh=new T.InstancedMesh(geo,mat,count)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const obj=new T.Object3D()
    const movers=Array.from({length:count},(_,i)=>make(i,mesh))
    k.animate(t=>{
      for(let i=0;i<count;i++){
        movers[i](t,obj)
        obj.updateMatrix()
        mesh.setMatrixAt(i,obj.matrix)
      }
      mesh.instanceMatrix.needsUpdate=true
    })
    room.add(mesh)
    return mesh
  }
  atmosphere(scene,clock,settings[id],id==='four',id==='cards'||id==='draughts')
  ;({four:caldera,reversi:niagara,words:paris,cards:cabin,draughts:oval})[id](k)
  k.finish()
  function update(t) {
    clock.value=t
    for(const action of actions)action(t)
  }
  update(0)
  return {update}
}
