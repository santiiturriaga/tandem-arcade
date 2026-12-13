import * as T from 'three'
import {random} from '../mystery/world/castKit.js'
import {radial,surface} from '../mystery/world/noirKit.js'
import {maxBones,sculpt} from './breachCast.js'

const {sin,cos,PI}=Math
const colors=[0x97e7ff,0xff9148,0xff6478],staticTint=new T.Color(0xae72ff)
const heights=[2.64,.88,2.16]
const radius=[.44,.94,.48]

function spectral(frames){
  return new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,
    uniforms:{
      frames:{value:frames},edgeTint:{value:new T.Color()},shock:{value:0},
      existence:{value:1},clock:{value:0},exposure:{value:0},charge:{value:0}
    },
    vertexShader:`
      attribute float boneId;
      uniform mat4 frames[${maxBones}];
      varying vec3 dye,nrm,view,anchor;
      void main(){
        mat4 bone=frames[int(boneId)];
        vec3 p=(bone*vec4(position,1.)).xyz;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        nrm=normalize(normalMatrix*mat3(bone)*normal);
        view=-mv.xyz;
        anchor=position*.008;
        dye=color;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform vec3 edgeTint;
      uniform float shock,existence,clock,exposure,charge;
      varying vec3 dye,nrm,view,anchor;
      float hash(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        vec3 direction=normalize(view);
        vec3 n=normalize(nrm);
        n*=dot(n,direction)<0.?-1.:1.;
        float facing=clamp(dot(n,direction),0.,1.);
        float rim=pow(1.-facing,2.8);
        float lambert=max(0.,dot(n,vec3(-.46,.78,.41)));
        float cool=max(0.,dot(n,vec3(.47,.71,-.47)));
        float torn=0.;
        if(existence<.999||shock>.001){
          vec3 p=anchor+vec3(.0,clock*.74,.0);
          float field=.48+.18*sin(p.x*2.+p.y*.9)+.16*sin(p.y*2.-p.z)+.12*cos(p.z*3.+p.x)+.17*(hash(floor(p*7.))-.5);
          float edge=field-(1.-existence+shock*.36);
          if(edge<0.)discard;
          torn=1.-smoothstep(.0,.094,edge);
        }
        float grain=.91+.12*hash(floor(anchor*37.));
        vec3 lit=dye*(.31+lambert*.94+exposure*1.13)*grain;
        lit+=edgeTint*((.14+cool*.67)*rim+.092*cool);
        lit+=max(dye-vec3(.94),vec3(0.))*.96;
        lit+=(1.77*torn+shock*.43)*mix(edgeTint,vec3(1.),.63);
        if(charge>.001){
          float level=fract(anchor.y*.32+sin(anchor.x*3.7+anchor.z)*.11+clock*.38+.061*sin(11.*anchor.z+anchor.x*8.));
          float spark=1.-smoothstep(.0,.068,abs(level-.5));
          lit=mix(lit,lit.bbr*vec3(.81,.6,1.2)+edgeTint*(rim*.87+spark*.63+.027),charge);
        }
        float mist=exp(-.0051*dot(view,view));
        gl_FragColor=vec4(mix(vec3(.002,.004,.011),lit,mist),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

function particles(){
  const rand=random(913),seed=[]
  for(let j=0;j<106;j++)seed.push(rand(),rand(),rand())
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(seed,3))
  return geo
}

function sparks(geometry){
  const mat=new T.ShaderMaterial({
    uniforms:{phase:{value:0},strength:{value:0},extents:{value:new T.Vector2()},tint:{value:new T.Color()}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform vec2 extents;
      uniform float phase,strength;
      varying float energy;
      void main(){
        float a=position.x*6.28318;
        float progress=fract(phase*(.29+position.y*.17)+position.z);
        float eject=1.-strength;
        float spread=extents.x*(.47+.55*position.y)+.061*sin(2.*phase+a);
        float awake=step(position.y,.23+strength);
        spread+=.93*eject*awake*step(.23,position.y);
        float y=extents.y*progress+.15*strength;
        vec3 p=vec3(sin(a+progress)*spread,y,cos(a+progress)*spread);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((9.+strength*28.)/max(.27,-mv.z),1.,19.);
        energy=awake*sin(progress*3.14159)*(.34+strength*1.23);
      }`,
    fragmentShader:`
      uniform vec3 tint;
      varying float energy;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        float center=max(0.,1.-d);
        gl_FragColor=vec4(tint*1.67,energy*center*center);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const cloud=new T.Points(geometry,mat)
  cloud.frustumCulled=false
  return cloud
}

function makeSlot(scene,geometry,sculpts,shade){
  const frames=Array.from({length:maxBones},()=>new T.Matrix4())
  const mat=spectral(frames),u=mat.uniforms
  const root=new T.Group(),body=new T.Mesh(sculpts[0].geometry,mat)
  const cloud=sparks(geometry),fx=cloud.material.uniforms
  const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,color:0x070610,map:shade
  }))
  contact.rotation.x=-PI/2
  contact.position.y=.029
  body.scale.setScalar(.001)
  root.add(body,cloud,contact)
  root.visible=false
  scene.add(root)
  return (foe,clock,pulse,reduced,emp,poseClock)=>{
    root.visible=!!foe&&foe.life>.001
    if(!root.visible)return
    const {kind,life,yaw,x,z,phase}=foe
    const hit=foe.hit||0,t=clock*(reduced?.57:1)+(phase??0)%283
    const recoil=hit*(reduced?.19:.42)
    root.position.set(x-recoil*sin(yaw),0,z-recoil*cos(yaw))
    root.rotation.y=yaw
    body.geometry=sculpts[kind].geometry
    const charge=Math.min(1,emp*2)
    const poseTime=poseClock*(reduced?.57:1)+(phase??0)%283
    sculpts[kind].pose(frames,poseTime,Math.max(hit,charge*.67)*(reduced?.34:1))
    u.charge.value=charge
    u.clock.value=reduced?0:t
    u.edgeTint.value.setHex(colors[kind]).lerp(staticTint,charge)
    u.shock.value=hit*(reduced?.57:1)
    u.existence.value=life
    u.exposure.value=pulse
    fx.extents.value.set(radius[kind],heights[kind])
    fx.phase.value=t
    fx.strength.value=Math.max(hit,charge*.58,Math.sin(PI*life))*(reduced?.48:1)
    fx.tint.value.copy(u.edgeTint.value)
    contact.scale.set(radius[kind]*2.88,radius[kind]*2.4,1)
    contact.material.opacity=(kind===2?.43:.92)*life
  }
}

// The flash leaves the reflector, expands down the line of sight and lights
// the masonry. Both the light and the ring are depth-occluded by the room.
function spiritFlash(scene,shade){
  const source=new T.Group(),light=new T.PointLight(0xd9f8ff,0,9,1.4)
  const flare=new T.Sprite(new T.SpriteMaterial({
    map:shade,color:0xbefaff,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  const wave=new T.Mesh(new T.RingGeometry(.974,1,80),new T.MeshBasicMaterial({
    color:0x9de2f9,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending
  }))
  wave.material.forceSinglePass=true
  source.add(flare,wave,light)
  scene.add(source)
  return (player,view,pulse,reduced)=>{
    const [yaw,pitch]=view.eye??[player.yaw,player.pitch]
    const eye=view.position??player
    source.position.set(eye.x,1.61,eye.z)
    source.rotation.set(pitch??0,-yaw,0,'YXZ')
    light.position.set(.186,-.143,-.385)
    light.intensity=pulse*(reduced?2.4:11)
    flare.visible=wave.visible=pulse>.001
    if(!flare.visible)return
    const f=1-pulse
    flare.position.set(.198*pulse,-.101*pulse,-.43-1.47*f)
    flare.scale.setScalar(.53+f*1.32)
    flare.material.opacity=pulse*(reduced?.14:.51)
    wave.position.set(.13*pulse,-.09*pulse,-.58-6.1*f)
    wave.scale.setScalar(.065+f*2.56)
    wave.material.opacity=pulse**2*(reduced?.11:.58)
  }
}

export function buildBreach(scene){
  const shade=surface(64,64,c=>radial(c,32,32,32,[[0,'#fff'],[.26,'#ffffffbf'],[.67,'#ffffff45'],[1,'#ffffff00']]))
  const sculpts=[0,1,2].map(sculpt),geometry=particles()
  const slots=Array.from({length:5},()=>makeSlot(scene,geometry,sculpts,shade))
  const flash=spiritFlash(scene,shade)
  let paused=0,lastTime=0
  return function update(s,view,reduced=false){
    const player=s.p[view.me],pulse=player.pulse||0
    const emp=s.crypt?.emp||0
    if(s.t<lastTime)paused=0
    if(emp&&lastTime)paused+=(s.t-lastTime)*Math.min(1,emp*2)
    lastTime=s.t
    for(let i=0;i<slots.length;i++)slots[i](s.crypt?.foes?.[i],s.t,pulse,reduced,emp,s.t-paused)
    flash(player,view,pulse,reduced)
  }
}
