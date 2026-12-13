import * as T from 'three'
import {rng} from '../lib/kit.js'
import {necropolis} from './desertRuins.js'

const {sin,cos,abs,max,PI}=Math
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const light=new T.Vector3(-21,16,6)
const haze=0xffdfba

function canvas(w,h,paint){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  paint(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c)
  map.anisotropy=4
  return map
}

// Seamless noise packed by scale. The mip chain filters the individual grains
// away as the camera drops to the level of the paving.
function makeNoise(random){
  const n=512, pixels=new Uint8Array(n*n*4)
  const field=Float32Array.from({length:n*n},()=>random()-.5)
  function layer(x,y,step){
    const mask=n/step-1,i=x/step|0,j=y/step|0
    let u=x/step-i,v=y/step-j
    u*=u*(3-2*u)
    v*=v*(3-2*v)
    const i2=(i+1)&mask,j2=((j+1)&mask)*n
    return (field[i+j*n]*(1-u)+field[i2+j*n]*u)*(1-v)+(field[i+j2]*(1-u)+field[i2+j2]*u)*v
  }
  for(let i=0;i<n*n;i++){
    const x=i%n,y=i>>9
    pixels[i*4]=128+253*field[i]
    pixels[i*4+1]=128+142*layer(x,y,8)+73*layer(x,y,4)+39*layer(x,y,2)
    pixels[i*4+2]=128+154*layer(x,y,64)+68*layer(x,y,32)+32*layer(x,y,16)
    pixels[i*4+3]=128+248*layer(x,y,128)
  }
  const t=new T.DataTexture(pixels,n,n)
  t.generateMipmaps=true
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.needsUpdate=true
  return t
}

function sky(world,grain,time){
  world.background=new T.Color(haze)
  world.fog=new T.FogExp2(haze,.013)
  const sun=new T.DirectionalLight(0xffe5c3,3.02)
  sun.position.copy(light)
  world.add(sun,new T.HemisphereLight(0xd1e5ff,0xf9b282,1.36))
  const mat=new T.ShaderMaterial({
    uniforms:{grain:{value:grain},time,sun:{value:light.clone().normalize()},haze:{value:new T.Color(haze)}},
    depthWrite:false,side:T.BackSide,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      uniform float time;
      uniform vec3 sun,haze;
      varying vec3 direction;
      void main(){
        vec3 d=normalize(direction);
        float y=max(0.,d.y);
        vec3 c=mix(haze,vec3(.081,.384,.672),1.-exp(-y*20.));
        c=mix(c,vec3(.021,.126,.357),smoothstep(.02,.56,y));
        vec2 p=d.xz/(y+.048)*vec2(.097,.142)+vec2(time*.001,0.);
        vec4 a=texture2D(grain,p);
        vec4 b=texture2D(grain,p*2.7+a.b*.076);
        float cloud=smoothstep(.49,.765,.52*a.a+.27*b.b+.13*a.g+.08*b.g);
        c=mix(c,vec3(1.,.951,.844),cloud*smoothstep(.01,.17,y)*.74);
        float dist=length(d-sun);
        c+=vec3(1.,.74,.4)*(.32*exp(-dist*3.5)+.65*exp(-dist*17.)+2.*(1.-smoothstep(.017,.019,dist)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  const dome=new T.Mesh(new T.SphereGeometry(1,32,18),mat)
  dome.frustumCulled=false
  dome.renderOrder=900
  world.add(dome)
}

function height(x,z){
  const d=max(abs(x)-3.24,abs(z)-3.24)
  if(d<-.26)return -.12
  const r=Math.hypot(x,z)
  // A raised shelf above the valley. Windward slopes are gentler than the
  // lee faces. A shallow channel leads down towards the pyramid causeway.
  const warp=sin(z*.47+x*.22)+.53*cos(z*.76-x*.28)
  const q=x*.48+z*.37+warp*.65
  const slope=sin(q)+.37*sin(q*2+.68)
  const roll=sin(x*.203+z*.076+sin(z*.17))+.52*sin(z*.34+x*.127)
  const ridge=cos(x*.88+z*1.08+warp)+sin(x*2.4+z*.53)*.42
  const dust=.054*ridge+.032*sin(x*5+z*3)+.023*cos(z*7.2-x*3.1)
  const valley=smooth(7,32,-z)*4.6
  const dunes=(.35*slope+roll*.56+ridge*.123)*smooth(3,15,r)
  const far=smooth(13,54,r)*(1-.74*smooth(0,15,-z))
  const y=dust+smooth(.1,5,d)*(dunes-.12)+far*(1.5*roll+.84*slope+.95)-valley
  const pad=1-smooth(0,.18,max(abs(x)-4.28,abs(z)-2.21))
  return T.MathUtils.lerp(-.115,T.MathUtils.lerp(y,-.024,pad),smooth(-.24,.21,d))
}

// Keep Three's directional shadow filter and normal lighting for both sand
// and rock. All wear is in world coordinates, including on instanced stones.
function surface(name,grain,code,opts={},extra={}){
  const m=new T.MeshLambertMaterial(opts)
  m.customProgramCacheKey=()=>name
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{grain:{value:grain}},extra)
    shader.vertexShader='varying vec3 xyz;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 pt=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        pt=instanceMatrix*pt;
      #endif
      xyz=(modelMatrix*pt).xyz;`)
    shader.fragmentShader=`
      varying vec3 xyz;
      uniform sampler2D grain;
      uniform sampler2D imprints;
      uniform float time;
    `+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // Project the relief gradient into the tangent plane. Sharing the
        // filtered pigment samples keeps distant grains from scintillating.
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 a=cross(dy,normal),b=cross(normal,dx);
        float det=dot(dx,a);
        vec3 slope=(dFdx(relief)*a+dFdy(relief)*b)*sign(det)/max(1.e-9,abs(det));
        normal=normalize(normal-slope/(1.+2.7*length(slope)));
      `)
  }
  // Resource collection in the table renderer also handles custom maps.
  m.grain=grain
  if(extra.imprints)m.imprints=extra.imprints.value
  return m
}

function ground(world,grain,time,imprints){
  const n=218,g=new T.PlaneGeometry(2,2,n,n)
  const p=g.attributes.position
  const spread=u=>u*(10+19*u*u+104*u**6)
  for(let i=0;i<p.count;i++){
    const x=spread(p.getX(i)),z=-spread(p.getY(i))
    p.setXYZ(i,x,height(x,z),z)
  }
  g.computeVertexNormals()
  const m=surface('giza-sand',grain,`
    vec2 p=xyz.xz;
    vec4 n=texture2D(grain,p*.113);
    vec4 micro=texture2D(grain,p*.72+n.b*.036);
    vec4 basin=texture2D(grain,p*.028);
    float dist=length(vViewPosition);
    // Interference between two wind directions splits the ripple crests.
    float u=dot(p,vec2(27.,16.))+11.*n.b+19.*basin.b+.84*micro.b+1.6*n.g;
    float v=dot(p,vec2(30.,13.))+15.*n.b+13.*basin.b+.75*micro.b;
    float r=mix(sin(u)+.43*sin(2.*u-.65),sin(v)+.34*sin(2.*v-.3),smoothstep(.26,.74,n.a));
    float visible=(1.-smoothstep(.68,3.15,fwidth(u)))*(1.-smoothstep(6.,19.,dist));
    float shadow=texture2D(imprints,vec2(p.x,-p.y)/72.+.5).r;
    shadow=mix(shadow,1.,smoothstep(31.,36.,max(abs(p.x),abs(p.y))));
    float valley=clamp(-.12+.71*n.a+.47*basin.b+.19*micro.g,0.,1.);
    vec3 sand=mix(vec3(.475,.183,.064),vec3(.98,.677,.349),valley);
    float windward=smoothstep(.14,.69,.62*n.b+.38*basin.a);
    float relief=visible*(.0067*r*windward+.0011*micro.r+.0024*micro.g+.0016*n.r);
    sand*=1.+visible*(.093*r*windward+.28*(n.r-.5)+.33*(micro.r-.5));
    sand*=.83+.18*n.b+.157*n.g;
    float ledge=max(abs(p.x),abs(p.y));
    sand*=mix(.58,1.,smoothstep(3.21,3.46,ledge+.055*n.g));
    sand*=1.-.24*smoothstep(.62,.87,micro.g)*smoothstep(.44,.72,n.g);
    sand*=mix(vec3(.22,.31,.52),vec3(1.),shadow*shadow);
    float drift=texture2D(grain,p*vec2(.095,.33)+vec2(time*.048,-.008*time)).b;
    sand+=vec3(.14,.102,.072)*smoothstep(.58,.92,drift)*smoothstep(4.,7.,length(p));
    diffuseColor.rgb=sand;
  `,{},{imprints:{value:imprints},time})
  const mesh=new T.Mesh(g,m)
  mesh.receiveShadow=true
  world.add(mesh)
}

// Thin, drifting veils break up the transition from the high court to the
// foot of the monuments. Billboards stay out of the playable square.
function wind(world,grain,time,random){
  const count=37,g=new T.InstancedBufferGeometry()
  const plane=new T.PlaneGeometry()
  g.index=plane.index
  g.attributes.position=plane.attributes.position
  g.attributes.uv=plane.attributes.uv
  const sources=[]
  for(let i=0;i<count;i++){
    const a=i*2.4,d=10+random()*19
    const x=sin(a)*d,z=cos(a)*d
    sources.push(x,height(x,z)+.31+random()*.49,z,.47+random())
  }
  g.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(sources),4))
  g.instanceCount=count
  const m=new T.ShaderMaterial({
    uniforms:{grain:{value:grain},time},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float time;
      attribute vec4 source;
      varying vec2 st;
      varying float fade;
      void main(){
        float phase=fract(time*.043+source.w*5.);
        vec3 center=source.xyz+vec3(8.,.24,-1.3)*(phase-.5);
        vec4 eye=viewMatrix*vec4(center,1.);
        eye.xy+=position.xy*vec2(10.,1.52)*source.w;
        st=uv;
        fade=sin(3.14159*phase)*smoothstep(3.,9.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float fade;
      uniform sampler2D grain;
      uniform float time;
      void main(){
        vec4 n=texture2D(grain,st*vec2(.38,.17)+vec2(-time*.024,0.));
        vec2 p=2.*st-1.;
        float density=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(1.,.75,.462,.23*fade*density*(n.b+n.g*.38));
        #include <colorspace_fragment>
      }`
  })
  const wisps=new T.Mesh(g,m)
  wisps.frustumCulled=false
  world.add(wisps)
}

function paving(world,stone,random){
  const vertices=[],colors=[],color=new T.Color()
  function tri(a,b,c,k){
    vertices.push(...a,...b,...c)
    for(let i=0;i<3;i++)colors.push(color.r*k,color.g*k,color.b*k)
  }
  function slab(x,z,w,d,tint,y=0){
    color.setHex(tint).multiplyScalar(.918+random()*.143)
    const top=[],bottom=[],base=[]
    const side=(a,b,c,e)=>{
      const length=Math.hypot(a-c,b-e)
      const n=Math.max(1,Math.round(length/.083))
      const trim=.008+random()*.025
      for(let i=0;i<n;i++){
        const t=i===0?trim/length:(i+random()*.54-.27)/n
        const dx=a+(c-a)*t,dz=b+(e-b)*t
        const chip=random()**7*.028
        const gap=.008+random()*.009+chip
        const l=Math.max(0,1-2*gap/w),h=Math.max(0,1-2*gap/d)
        top.push([x+dx*l,y,z+dz*h])
        bottom.push([x+dx,y-.011-random()*.012-chip,z+dz])
        base.push([x+dx,y-.17,z+dz])
      }
      bottom.push([x+c+(a-c)*trim/length,y-.018,z+e+(b-e)*trim/length])
      base.push([bottom.at(-1)[0],y-.17,bottom.at(-1)[2]])
      top.push([x+(bottom.at(-1)[0]-x)*(1-.025/w),y,z+(bottom.at(-1)[2]-z)*(1-.025/d)])
    }
    const u=w/2-.002,v=d/2-.002
    side(-u,-v,-u,v)
    side(-u,v,u,v)
    side(u,v,u,-v)
    side(u,-v,-u,-v)
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length
      tri([x,y,z],top[i],top[j],1)
      tri(top[i],bottom[i],bottom[j],.83)
      tri(top[i],bottom[j],top[j],.88)
      tri(bottom[i],base[i],base[j],.48)
      tri(bottom[i],base[j],bottom[j],.48)
    }
  }
  for(let i=0;i<64;i++){
    const a=i%8,b=i>>3
    slab((a-3.5)*.74,(b-3.5)*.74,.74,.74,(a+b)%2?0x435861:0xf4d69c)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const q=(i-3.5)*.74
      slab(q,sign*3.11,.74,.295,0xc99459)
      slab(sign*3.11,q,.295,.74,0xc99459)
    }
    for(const s of [-1,1])slab(sign*3.11,s*3.11,.295,.295,0x345058)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const paving=new T.Mesh(g,stone)
  paving.receiveShadow=true
  world.add(paving)
  const seams=new T.Mesh(new T.BoxGeometry(6.51,.1,6.51),new T.MeshLambertMaterial({color:0x573627}))
  seams.position.y=-.088
  world.add(seams)
  // One transparent atlas across all sides, including a carved sun at each corner.
  const map=canvas(2048,2048,(c,w)=>{
    c.translate(w/2,w/2)
    c.scale(w/6.52,w/6.52)
    c.textAlign='center'
    c.textBaseline='middle'
    c.scale(.001,.001)
    c.font='bold 190px Georgia, serif'
    for(let s=0;s<4;s++){
      c.fillStyle='#45301e'
      for(let i=0;i<8;i++){
        c.save()
        c.translate((i-3.5)*740,3110)
        if(s===1)c.rotate(-PI/2)
        if(s===3)c.rotate(PI/2)
        const digit=['ABCDEFGH','87654321','HGFEDCBA','12345678'][s][i]
        c.fillStyle='#ffdf9b'
        c.fillText(digit,2,15)
        c.fillStyle='#402a1b'
        c.fillText(digit,0,10)
        c.restore()
      }
      for(let i=0;i<8;i++){
        const x=(i-4)*740+33
        c.fillStyle='#673b21'
        c.fillRect(x,2996,674,9)
        c.fillStyle='#ffd690'
        c.fillRect(x,3005,674,5)
      }
      c.save()
      c.translate(3110,3110)
      c.fillStyle='#f6c577'
      c.beginPath()
      c.arc(0,0,42,0,2*PI)
      c.fill()
      for(let j=0;j<16;j++){
        c.rotate(PI/8)
        c.fillRect(-5,52,10,j%2?33:53)
      }
      c.restore()
      c.rotate(PI/2)
    }
  })
  map.colorSpace=T.SRGBColorSpace
  const labels=new T.Mesh(new T.PlaneGeometry(6.52,6.52),new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}))
  labels.rotation.x=-PI/2
  labels.position.y=.0013
  labels.receiveShadow=true
  world.add(labels)
}

export function desert(world){
  const random=rng(179164),time={value:0}
  const grain=makeNoise(random)
  sky(world,grain,time)
  const weather=`
    vec4 fleck=texture2D(grain,pos*.67);
    vec4 vein=texture2D(grain,pos*.26+fleck.b*.047);
    vec4 rock=texture2D(grain,pos*vec2(.091,.33)+vein.b*.05);
    float pores=smoothstep(.62,.87,fleck.g)*smoothstep(.43,.78,vein.g);
    diffuseColor.rgb*=.48+.31*vein.b+.24*fleck.g+.26*rock.b+.18*vein.r-.47*pores;
    float crack=abs(rock.b+.07*vein.g+.015*fleck.g-.48);
    float fissure=(1.-smoothstep(.002,.014,crack))*smoothstep(.43,.73,vein.a);
    diffuseColor.rgb*=1.-.23*fissure;
    float relief=.0022*fleck.g+.0011*fleck.r+.0032*vein.g+.004*rock.b-.003*pores-.0013*fissure;
  `
  const stone=surface('giza-stone',grain,'vec2 pos=xyz.xz+vec2(.43,1.36)*xyz.y;'+weather,{vertexColors:true})
  const plaza=surface('giza-plaza',grain,`
    vec2 block=floor(xyz.xz/.74);
    vec2 pos=xyz.xz+vec2(.723*block.y,.437*block.x)+vec2(.43,1.36)*xyz.y;
  `+weather+`
    float edge=max(abs(xyz.x),abs(xyz.z));
    vec2 joint=abs(fract(xyz.xz/.74)-.5);
    float lip=smoothstep(.412,.499,max(joint.x,joint.y))*(1.-smoothstep(2.95,2.98,edge));
    float drift=smoothstep(2.42,3.75,edge)*smoothstep(.33,.92,.45*rock.a+.45*vein.b+.24*fleck.g+.2*vein.r);
    drift+=lip*(.09+.38*smoothstep(.43,.86,vein.a*fleck.g+.39*vein.g));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.455,.216),drift);
    diffuseColor.rgb*=1.-.24*lip;
    relief-=.006*lip;
  `,{vertexColors:true})
  paving(world,plaza,random)
  const imprints=canvas(2048,2048,(c,w)=>{
    c.fillStyle='#fff'
    c.fillRect(0,0,w,w)
    c.translate(w/2,w/2)
    c.scale(w/72,w/72)
    necropolis({world,c,random,stone,height,light,canvas})
  })
  ground(world,grain,time,imprints)
  wind(world,grain,time,random)
  return {update(t){time.value=t}}
}
