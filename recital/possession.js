import * as T from 'three'
import {random} from '../mystery/world/castKit.js'
import {radial,surface} from '../mystery/world/noirKit.js'
import {seventhFloor} from './possessionKit.js'

const {sin,cos,PI}=Math
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const sides=[-1,1]

// This chart uses the same millimetres as the guest rig. Tiny branches
// grow out of both sockets, then retreat behind the lids on release.
function ink(){
  return surface(768,768,c=>{
    const rnd=random(1907)
    c.translate(384,384);c.scale(3,-3)
    function stain(x,y,w,h,color){
      c.save();c.translate(x,y);c.scale(w,h)
      radial(c,0,0,1,[[0,color],[.48,color.slice(0,7)+'b0'],[1,'#08121a00']])
      c.restore()
    }
    function vein(x,y,a,n,r){
      for(let j=0;j<n;j++){
        const u=x+cos(a)*(1+rnd()*4),v=y+sin(a)*(1+rnd()*4)
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
        c.lineWidth=r;c.strokeStyle='#090917df';c.stroke()
        if(r>.42&&rnd()<.19)vein(u,v,a+1.5*rnd()-.75,6,r*.52)
        x=u;y=v;a+=rnd()*.9-.45;r*=.9
      }
    }
    for(const s of sides){
      c.save();c.scale(s,1)
      stain(32,0,36,28,'#180e1bfc')
      stain(32,0,27,15,'#030309ff')
      stain(36,-17,14,34,'#221723b0')
      for(let j=0;j<16;j++)vein(15+rnd()*32,-4,-2.1+rnd()*1.47,7+rnd()*12,rnd()*1.25+.34)
      for(let j=0;j<9;j++)vein(29+rnd()*18,4,.13+rnd()*1.6,6+rnd()*10,rnd()+.12)
      c.restore()
    }
  })
}

// Use the actor's actual moving eyelids, cheeks and lip contours as the
// projection surface. The rig may be borrowed by other shots unchanged.
function haunting(scene,neck){
  const layer=new T.Group()
  layer.matrixAutoUpdate=false
  scene.add(layer)
  const mat=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{amount:{value:0},glaze:{value:ink()},shine:{value:0}},
    vertexShader:`
      #include <common>
      #include <morphtarget_pars_vertex>
      varying vec3 local;
      varying vec2 chart;
      void main(){
        #include <begin_vertex>
        #include <morphtarget_vertex>
        local=transformed; chart=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:`
      varying vec3 local;
      varying vec2 chart;
      uniform float amount,shine;
      uniform sampler2D glaze;
      void main(){
        vec2 p=local.xy;
        vec2 d=vec2(abs(p.x)-31.,p.y);
        float r=length(d);
        vec4 stain=texture2D(glaze,p/256.+.5);
        float spread=1.-smoothstep(68.*amount,68.*amount+11.,r+.9*sin(p.x*2.));
        float visible=spread*smoothstep(34.,58.,local.z)*smoothstep(.0,.35,amount);
        vec3 hue=stain.rgb;
        float opacity=stain.a*.94;
        if(chart.y>.24&&chart.y<.38){
          float ring=1.-smoothstep(4.2,5.3,r);
          float pupil=1.-smoothstep(.85,1.52,r);
          float glint=1.-smoothstep(.2,.98,length(d-vec2(-1.6,1.7)));
          hue=vec3(.012,.026,.034)+vec3(.16,.53,.52)*exp(-r*.24)
            +ring*vec3(.85,1.2,1.1)*(.75+shine*.25+.18*sin(atan(d.y,d.x)*20.))
            -pupil*vec3(.83,1.3,1.25)+glint*1.2;
          opacity=1.;
        }
        gl_FragColor=vec4(hue,opacity*visible);
        #include <colorspace_fragment>
      }`
  })
  for(const mesh of neck.children){
    const overlay=new T.Mesh(mesh.geometry,mat)
    overlay.morphTargetInfluences=mesh.morphTargetInfluences
    overlay.renderOrder=3
    layer.add(overlay)
  }
  const glint=new T.SpriteMaterial({
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#bcfffcca'],[.24,'#73ffec58'],[1,'#38c9fc00']])),
    transparent:true,blending:T.AdditiveBlending,depthWrite:false
  })
  for(const side of sides){
    const gleam=new T.Sprite(glint)
    gleam.position.set(side*31,0,87)
    gleam.scale.set(46,31,1)
    gleam.renderOrder=5
    layer.add(gleam)
  }
  return {layer,set(amount,shine){
    layer.visible=amount>0
    layer.matrix.copy(neck.matrixWorld)
    layer.matrixWorldNeedsUpdate=true
    mat.uniforms.amount.value=amount
    mat.uniforms.shine.value=shine
    glint.opacity=amount*(.7+.28*shine)
  }}
}

// The spectral hands are independent of the retreating body. The original
// wrist meshes include four separately curling fingertips and their tendons.
function createHands(scene,visitor){
  const hands=[]
  visitor.root.traverse(m=>{
    if(!m.isMesh||m.morphTargetInfluences?.length!==4)return
    const hand=m.clone(),side=Math.sign(m.parent.parent.parent.position.x)
    hand.material=m.material.clone()
    hand.material.color.set(0xb4dbda)
    hand.material.emissive.set(0x061015)
    hand.material.transparent=true;hand.material.depthWrite=true
    hand.renderOrder=2
    const arc=new T.CatmullRomCurve3([
      new T.Vector3(0,-4,0),new T.Vector3(0,28,-18),
      new T.Vector3(0,36,-115),new T.Vector3(0,-37,-222)
    ])
    const wrist=new T.Mesh(new T.TubeGeometry(arc,14,27,10),hand.material)
    wrist.renderOrder=2
    hand.add(wrist)
    const shadow=new T.Mesh(hand.geometry,new T.MeshBasicMaterial({
      color:0x050409,transparent:true,depthWrite:false,side:T.DoubleSide
    }))
    shadow.morphTargetInfluences=hand.morphTargetInfluences
    shadow.renderOrder=1
    scene.add(hand,shadow);hands.push({hand,side,shadow})
  })
  return (t,amount,y,tilt)=>{
    for(const {hand,side,shadow} of hands){
      const weight=amount*(.96+.04*sin(t*2+side))
      hand.visible=weight>.005
      hand.scale.setScalar(.00082)
      hand.position.set(side*(.172+.04*(1-weight)),y-.153-side*tilt*.006+.051*(1-weight),-.1+.189*weight)
      hand.rotation.set(-.52-.33*(1-weight),side*.39,-side*(.39+.11*sin(t*1.3+side)))
      hand.material.opacity=weight
      for(let i=0;i<4;i++)hand.morphTargetInfluences[i]=.13+weight*(.62+.14*sin(3*t+i+side))
      shadow.visible=hand.visible
      shadow.scale.copy(hand.scale)
      shadow.quaternion.copy(hand.quaternion)
      shadow.position.copy(hand.position)
      shadow.position.y-=.016
      shadow.position.z-=.022
      shadow.material.opacity=.27*weight
    }
  }
}

// Long, tapered ribbons of smoke turn in depth around the shoulders.
// The broken leading edges collapse into the neck instead of fading in place.
function shroud(scene){
  const rnd=random(708),indices=[],coords=[],params=[]
  const count=46,n=54
  for(let i=0;i<count;i++){
    const id=coords.length/3,s=i%2?-1:1,a=rnd()*PI*2,r=rnd(),w=.001+rnd()**3*.026
    for(let j=0;j<=n;j++)for(let v=0;v<2;v++){
      coords.push(j/n,v?1:-1,s)
      params.push(a,r,w)
      const k=id+j*2
      if(j<n&&!v)indices.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('strand',new T.Float32BufferAttribute(params,3))
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{clock:{value:0},weight:{value:0},unwind:{value:0}},
    vertexShader:`
      attribute vec3 strand;
      uniform float clock,weight,unwind;
      varying vec3 tint;
      varying float alpha,edge;
      void main(){
        float u=position.x,s=position.z,a=strand.x,r=strand.y;
        float t=clock*(.56+r*.53)+a;
        float f=u*(.32+.68*weight);
        float turn=sin(5.*f+t);
        float taper=pow(sin(3.14159*u),.61);
        vec3 p=vec3(
          s*(.062+(.32+r*.3)*f+.061*turn+.13*f*cos(7.*f+a+t*.7)),
          -.233+f*(.16+r*.48)+.119*sin(t*.86+f*5.)+.04*sin(13.*f+a),
          -.136-.157*f+.152*cos(t+6.*f));
        p.x+=position.y*strand.z*taper*.5;
        p.y+=position.y*strand.z*taper+unwind*f*.7;
        p.z+=.05*sin(t*.61+u*8.);
        tint=mix(vec3(.002,.004,.009),vec3(.084,.26,.254),step(.83,r)*.23);
        edge=position.y;
        alpha=taper*weight*(.42+.46*r);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float alpha,edge;
      void main(){
        gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.34,1.,abs(edge))));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  scene.add(mesh)
  return (t,y,amount,release)=>{
    mesh.visible=amount>.01
    mesh.position.y=y
    mat.uniforms.clock.value=t
    mat.uniforms.weight.value=amount
    mat.uniforms.unwind.value=release
  }
}

function atmosphere(scene,camera){
  const rnd=random(907),motes=[],geo=new T.BufferGeometry()
  for(let i=0;i<495;i++)motes.push((rnd()-.5)*3.4,.66+rnd()*1.75,rnd()*2-1.36)
  geo.setAttribute('position',new T.Float32BufferAttribute(motes,3))
  const glint=surface(32,32,c=>radial(c,16,16,16,[[0,'#fffdeb'],[.3,'#fff7ce99'],[1,'#fff9dd00']]))
  const dust=new T.Points(geo,new T.PointsMaterial({size:.008,map:glint,opacity:.54,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(dust)
  const lens=surface(512,512,c=>radial(c,256,222,388,[[0,'#02061000'],[.35,'#02061008'],[.59,'#02061077'],[1,'#010307fc']]))
  const corners=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:lens,transparent:true,depthTest:false,depthWrite:false,fog:false}))
  corners.position.z=-.05;corners.renderOrder=9
  camera.add(corners)
  return (t,amount)=>{
    const h=.1*Math.tan(camera.fov*PI/360)
    corners.scale.set(h*camera.aspect,h,1)
    dust.position.set(.033*sin(t),.05*sin(t*.41),.05*cos(t*.42))
    dust.material.opacity=.29+.48*amount
  }
}

export function createPossession(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,16/9,.018,12)
  const spirit=new T.Group()
  scene.add(camera,spirit)
  scene.background=new T.Color(0x080e16)
  scene.fog=new T.FogExp2(0x0c1822,.115)
  const dim=seventhFloor(scene),mist=shroud(scene),dust=atmosphere(scene,camera)
  const key=new T.PointLight(0xffd2a1,1,3.9,1.6)
  const rim=new T.PointLight(0x90e9f1,1,2.7,1.7)
  const sky=new T.HemisphereLight(0xaccde9,0x7c4340,.42)
  const beam=new T.SpotLight(0xffefd4,0,3.7,.229,.8,1.45)
  scene.add(key,rim,sky,beam,beam.target)
  const temp=new T.Vector3(),eyes=new T.Vector3(),cold=new T.Color(0x78cfe4),warm=new T.Color(0xffd4a3)
  const masks=new WeakMap()
  let hands,previous,angle=0
  function update(s,reduced,actor,visitor){
    const p=s.possession,arrive=p.phase==='arrival',release=p.phase==='release',c=p.clock
    const t=s.t??(arrive?c:release?6+c:4.5+c),move=reduced?0:1
    const onset=(a,b)=>arrive?ease(a,b,c):1
    const off=(a,b)=>release?ease(a,b,c):0
    const rise=onset(1.12,2.28),strike=onset(2.35,2.88),exit=off(.25,1.17)
    const dark=onset(1.36,3.05)*(1-off(.54,2.1))
    const grip=onset(2.51,3.11)*(1-off(.13,.89))
    const mark=onset(2.86,3.32)*(1-off(.17,.86))
    const tilt=onset(3.48,3.79)*(1-off(.1,.63))
    const gasp=off(.26,1.14)*(1-off(1.34,2.36))
    const strength=p.light||0,progress=p.progress||0,flash=(p.flash||0)*(reduced?.18:1)
    const drive=onset(.27,3.61)*(1-off(.72,2.71))
    const y=1.603+.014*grip-.049*gasp
    if(actor.root.parent!==scene)scene.add(actor.root)
    if(visitor.root.parent!==spirit)spirit.add(visitor.root)
    actor.root.visible=true
    actor.animate(t,0,false,(arrive&&c<1.64)||(release&&c>1.85),dark>.26)
    const rig=actor.root.children[0],trunk=rig.children.find(o=>o.isGroup),neck=trunk.children[0]
    const lids=neck.children[1].morphTargetInfluences,lips=neck.children[2].morphTargetInfluences
    lids[0]=T.MathUtils.lerp(lids[0],-.24,mark)+gasp*.93
    lips[0]=Math.max(lips[0],.56*grip+.35*gasp+.22*mark*sin(2*t)**2)
    lips[2]-=mark*1.52
    neck.rotation.z+=(.23+.13*move)*tilt+.035*mark*sin(t*1.7)-gasp*.15
    neck.rotation.x+=grip*.126-(.16+.33*move)*strike*(1-onset(2.86,3.45))+.26*gasp
    actor.root.rotation.set(0,-.16*(1-drive)+.034*mark,-.046*grip)
    actor.root.position.set(0,0,0)
    neck.updateWorldMatrix(true,false)
    eyes.set(0,0,79).applyMatrix4(neck.matrixWorld)
    actor.root.position.set(-eyes.x,y-eyes.y,.091-eyes.z)
    neck.updateWorldMatrix(true,false)
    if(!masks.has(neck))masks.set(neck,haunting(scene,neck))
    const mask=masks.get(neck)
    if(previous&&previous!==mask)previous.layer.visible=false
    previous=mask
    mask.set(mark,strength)
    hands??=createHands(scene,visitor)
    hands(t,grip,y,tilt)
    const rush=release?1-exit:strike
    const threat=rise*(1-rush),x=.325*threat+.56*(1-rise)+exit*.23
    const size=release?off(.16,.57)*(1-off(.66,1.17)):onset(1.12,1.87)*(1-onset(2.66,2.96))
    visitor.root.visible=size>.002
    if(visitor.root.visible){
      visitor.animate(reduced?1.1:t,.16+.81*(release?1-exit:onset(2.08,2.61)),0)
      visitor.root.rotation.set(0,-.25*threat,-.21*threat)
      visitor.root.position.set(0,0,0)
      spirit.position.set(0,0,0)
      spirit.scale.setScalar(size)
      visitor.focus.getWorldPosition(temp)
      spirit.position.set(x-temp.x,
        y+.087*threat+.54*exit-.083*(1-rise)-temp.y,-.169-.424*(1-rush)-.47*(1-rise)-temp.z)
    }
    mist(t*move,y,onset(1.74,3.31)*(1-exit)*(.99-.22*progress),exit)
    dim(dark,y,tilt,size,x,exit)
    key.position.set(-.48,y+.36-.59*dark,.47)
    key.color.copy(warm).lerp(cold,dark)
    key.intensity=1.53-1.12*dark
    rim.position.set(.42,y+.19,-.45)
    rim.intensity=1.84+2.75*dark
    sky.intensity=.49-.32*dark+.45*flash
    beam.position.set(.08,y+.03,1.05);angle+=((p.aim-1)*.154-angle)*(reduced?1:.24)
    beam.target.position.set(angle,y-.041,.06)
    beam.intensity=(p.phase==='hold'?.47:0)+strength*1.53+flash*2.62+.8*gasp
    camera.fov=33-3.2*drive*move
    const z=1.555-.306*drive*move
    camera.position.set(-.075*move*(1-drive),1.53,z)
    const dy=(z-.091)*.375*Math.tan(camera.fov*PI/360)
    camera.lookAt(0,1.603+.014*grip-dy,.091)
    camera.rotateZ(-.041*tilt*move)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    dust(t*move,dark)
  }
  return {scene,camera,update}
}
