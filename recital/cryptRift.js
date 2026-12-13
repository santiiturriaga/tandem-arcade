import * as T from 'three'
import {PI,tau,sides,path,oval,radial,surface} from '../mystery/world/noirKit.js'
import {cryptSites as c} from './cryptLayout.js'
import {arch,half,flat,brass,candles,ease} from './cryptKit.js'
import {storm,glyph} from './cryptStorm.js'
import {remains,skull} from './cryptRelics.js'

const {sin,cos,abs,min,max}=Math
const center=c.rift.z

// The broken floor is sealed mechanically by concentric bronze rings and
// a central inlaid sun. Lower it into darkness between visits to the nave.
function capstone(k){
  const {cyl,ring,gold,rock,box,rod}=k
  cyl(0,-.15,0,3.45,.292,0x4d5955,rock,56)
  for(const r of [.224,.713,.786,1.24,2.004,2.12,2.829,2.972])
    ring(0,.012,0,r,.032,brass,gold,flat,tau,64,6)
  for(let i=0;i<36;i++){
    const a=i*tau/36
    const r=i%3?1.433:1.965
    rod([.722*cos(a),.022,.722*sin(a)],[r*cos(a+.083),.022,r*sin(a+.083)],.044,brass,gold,5,.009)
    box(2.474*sin(a),.017,2.474*cos(a),.102,.041,.586,0x948063,gold,[0,a+.21,0])
  }
  cyl(0,.028,0,.398,.043,0x2b4550,rock,12)
  for(const r of [.191,.422])ring(0,.044,0,r,.024,0xa3eedb,k.basic,flat,tau,24,5)
  const root=k.flush('The final seal',0,0,center)
  root.scale.z=.718
  return root
}
const contour=a=>1+.052*sin(11*a)+.037*cos(23*a)+.021*sin(51*a)

// Round the fracture out into a rectangular floor at the far walls. The
// floor actually ends at the lip so you see the funnel under your feet.
function floor(k){
  const vertices=[],uv=[],indices=[]
  const N=192,rows=11
  for(let i=0;i<=N;i++){
    const a=i/N*tau,x=3.04*cos(a),z=2.16*sin(a)
    const outer=min(10.3/abs(x),(z<0?5.994:6.493)/abs(z))
    for(let j=0;j<=rows;j++){
      const t=j/rows,r=contour(a)*(1-t)+outer*t
      vertices.push(x*r,0,z*r)
      uv.push(x*r*.302,z*r*.302)
      const u=i*(rows+1)+j,v=u+rows+1
      if(i<N&&j<rows)indices.push(u,v,u+1,v,v+1,u+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  k.add(g,k.matrix(0,0,center,1,1,1),0x797575,k.paving)
  k.plane(0,-4.91,center,10,10,0x03030a,k.basic,flat)
}

function vortex(scene,k){
  const cap=capstone(k)
  const clock={value:0},power={value:1},charge={value:0}
  const tempest=storm(scene,k,clock,power,charge)
  const funnel=new T.PlaneGeometry(1,1,192,24)
  const p=funnel.attributes.position,uv=funnel.attributes.uv
  for(let i=0;i<p.count;i++){
    const a=uv.getX(i)*tau,u=uv.getY(i)
    const r=.033+u*(contour(a)+.048)
    p.setXYZ(i,3.04*r*cos(a),-.026-4.856*(1-u)**2,2.16*r*sin(a))
  }
  const mat=new T.ShaderMaterial({
    uniforms:{clock,power,charge},side:T.DoubleSide,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock,power,charge;
      void main(){
        float r=st.y,a=st.x*6.283185;
        float q=a+clock*.93+4.3*log(r+.14);
        float silk=sin(7.*q+3.1*sin(q*3.-clock*.4)+13.*r);
        float wind=sin(5.*q+1.7*sin(9.*q+clock)+silk*.28+24.*r);
        float vein=sin(16.*q+sin(8.*a-clock*1.7)*1.3+14.*wind*.18);
        float tear=pow(.5+.5*wind,5.)+.42*pow(.5+.5*vein,8.);
        float glow=pow(r,3.)*(.2+tear*.74)+.13*pow(.5+.5*silk,2.)*r;
        float rim=smoothstep(.91,.97,r);
        float band=pow(.5+.5*sin(81.*r+3.*a+clock*3.+silk),6.);
        vec3 light=vec3(.011,.079,.25)*r+vec3(.021,.64,.81)*(glow+.17*band*r);
        float whorl=pow(.5+.5*sin(4.*a+21.*log(.11+r)+clock*3.5+wind*.42),4.);
        light*=smoothstep(.26,.82,r);
        light+=vec3(.15,.565,.7)*whorl*smoothstep(.43,.91,r);
        light+=vec3(.41,1.,.94)*rim*(.58+.35*silk);
        float foam=pow(.5+.5*sin(q*6.+sin(7.*q-clock*2.1)+r*46.+wind),8.);
        light+=vec3(.31,.71,.85)*foam*smoothstep(.39,.75,r)*(.25+tear);
        light+=vec3(.31,.05,.52)*smoothstep(.26,.48,r)*(1.-smoothstep(.41,.83,r));
        light=mix(light,light.brg*vec3(.96,.62,1.54)+vec3(.23,.05,.42)*r,charge);
        gl_FragColor=vec4(mix(vec3(.006,.009,.016),light,power),1.);
      }`
  })
  const well=new T.Mesh(funnel,mat)
  well.name='The breach';well.position.z=center
  scene.add(well)
  // A translucent, twisting curtain on the rim, with a torn upper edge.
  // Vary each longitude independently instead of rotating a billboard.
  const aura=new T.Mesh(new T.PlaneGeometry(1,1,100,15),new T.ShaderMaterial({
    uniforms:{clock,power,charge},transparent:true,blending:T.AdditiveBlending,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 st;uniform float clock,power,charge;
      void main(){
        st=uv;
        float a=uv.x*6.283185,h=uv.y;
        float swell=.18*sin(a*7.+clock*3.)+.17*sin(15.*a-clock*2.);
        float len=1.61+.84*cos(6.*a+clock)+swell;
        float r=.94-h*.72+.22*h*sin(9.*a-h*6.+clock);
        a+=h*1.6;
        vec3 pos=vec3(3.*r*cos(a),-.143+h*len*power,2.14*r*sin(a));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`varying vec2 st; uniform float clock,power,charge;
      void main(){
        float a=st.x*6.283185,h=st.y;
        float w=.5+.5*sin(16.*a+clock*1.75+h*6.+2.*sin(7.*a-clock-h*3.));
        float shimmer=pow(w,3.)*.35+pow(.5+.5*sin(41.*a-clock+h*7.+2.*w),4.)*.12;
        gl_FragColor=vec4(mix(vec3(.09,.77,1.),vec3(.63,.37,1.),charge),(.1+shimmer)*pow(1.-h,2.)*power);
      }`
  }))
  aura.position.z=center;aura.frustumCulled=false;scene.add(aura)
  const count=285,v=[]
  for(let i=0;i<count;i++)v.push(k.rnd()*tau,k.rnd(),k.rnd())
  const embers=new T.BufferGeometry()
  embers.setAttribute('position',new T.Float32BufferAttribute(v,3))
  const sparks=new T.Points(embers,new T.ShaderMaterial({
    uniforms:{clock,power,charge},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float clock,power,charge;varying float glow;
      void main(){
        float t=fract(position.y+clock*(.17+.147*position.z));
        float a=position.x-t*6.1-clock*.51;
        float r=.968-t*.6+position.z*.16;
        vec3 p=vec3(3.*r*cos(a),t*t*3.5*power-.08,2.12*r*sin(a));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        glow=power*(1.-smoothstep(.16,1.,t));
        gl_PointSize=clamp((7.+position.z*12.)/max(.34,-mv.z),1.,8.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float glow;
      void main(){gl_FragColor=vec4(.32,.98,1.,glow*(1.-smoothstep(.11,.5,length(gl_PointCoord-.5))));}`
  }))
  sparks.position.z=center;sparks.frustumCulled=false;scene.add(sparks)
  const shine=new T.PointLight(0x29c7ff,18,10,1.57)
  shine.position.set(0,.837,center);scene.add(shine)
  const cracks=k.unlit(null),frost=new T.Color(0x3cdffd),violet=new T.Color(0x9f52ff),dawn=new T.Color(0xffce83)
  // Hairline light branches follow the opening. They end before the seals.
  for(let j=0;j<39;j++){
    let a=(j+k.rnd()*.56)*tau/39,r=contour(a)-.056
    let x=3.04*cos(a)*r,z=2.16*sin(a)*r
    const n=5+Math.floor(k.rnd()*7)
    for(let i=0;i<n;i++){
      const dir=a+(k.rnd()-.5)*1.57,len=.09+k.rnd()*.229
      const b=x+cos(dir)*len,d=z+sin(dir)*len
      k.rod([x,.012,z],[b,.012,d],.024*(1-i/n),0xffffff,cracks,4,.024*(1-(i+1)/n))
      x=b;z=d
    }
    const dist=contour(a)+.034
    const jag=k.rnd()*.41
    k.add(new T.DodecahedronGeometry(1,0),k.matrix(3.04*dist*cos(a),-.009,2.16*dist*sin(a),
      .16+.211*k.rnd(),.082+k.rnd()*.124,.111+k.rnd()*.22,[.163,-a,jag]),0x636b66,k.rock)
  }
  k.flush('Fissures',0,0,center)
  return (s,fast,reduced)=>{
    const progress=s.crypt.closed||0,intensity=1-ease(progress)
    cap.visible=progress>0
    cap.position.y=-3.8*(1-progress)**3
    well.visible=progress<.944
    well.position.y=-ease((progress-.55)/.4)*1.84
    clock.value=s.t*(reduced?.18:1)
    power.value=intensity
    charge.value=ease((s.crypt.emp||0)/.62)
    tempest(s,fast,reduced)
    const shock=reduced?0:ease(((s.crypt.emp||0)-5.99)/.61)
    shine.color.copy(frost).lerp(violet,charge.value).lerp(dawn,ease((progress-.54)/.46))
    shine.intensity=1+9*(1-intensity)+intensity*(14+charge.value*19+shock*69+(reduced?0:1.68*sin(4*s.t)+1.17*sin(7.13*s.t)))
    shine.position.y=.837+1.84*(1-intensity)
    cracks.color.copy(shine.color).multiplyScalar(.02+.83*intensity)
    sparks.visible=!fast&&intensity>.01
    aura.visible=intensity>.01
  }
}

function seal(k,site,i){
  const {at,box,ring,plane,gold,halo,rock,rod}=k
  const symbol=surface(384,384,(ctx,w,h)=>{
    ctx.translate(192,192)
    radial(ctx,0,0,189,[[0,'#ffe5b760'],[.84,'#ffffff14'],[1,'#ffffff00']])
    ctx.strokeStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=6
    for(const r of [112,123,175,181]){
      ctx.beginPath();ctx.lineWidth=r===123?5:3;ctx.arc(0,0,r,0,tau);ctx.stroke()
    }
    for(let j=0;j<32;j++){
      ctx.rotate(PI/16)
      glyph(ctx,j*5+i*3,0,-149,35)
      oval(ctx,14,-149,1.45,1.45,'#fff')
    }
    const signs=[
      [[-73,-56],[0,91],[76,-56],[0,0],[-73,-56]],
      [[-78,46],[0,-91],[78,46],[-78,46],[0,102],[0,-91]],
      [[0,-92],[71,0],[0,92],[-71,0],[0,-92],[0,92]]
    ]
    path(ctx,signs[i],null,'#fff',11)
    oval(ctx,0,0,13,13,'#ffffff')
  })
  const mat=k.unlit(symbol,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})
  const yaw=[half,0,-half][i]
  at(site.x,0,site.z,yaw,()=>{
    plane(0,.019,0,1.632,1.632,0xffffff,mat,flat)
    ring(0,.027,0,.803,.026,brass,gold,flat,tau,36,5)
    const off=i===1?-1.105:-1.211
    box(0,1.363,off,1.174,2.716,.368,0x65656a,rock)
    for(const y of [.131,.41,2.573,2.728])box(0,y,off,1.337,.143,.55,0x8a8274,rock)
    for(const s of sides){
      box(s*.531,1.53,off+.204,.049,1.984,.071,brass,gold)
      for(const y of [.75,2.25]){
        rod([0,y+.137,off+.216],[s*.19,y,off+.216],.012,brass,gold)
        rod([s*.19,y,off+.216],[0,y-.137,off+.216],.012,brass,gold)
        box(s*.294,y,off+.207,.147,.028,.029,brass,gold)
      }
    }
    for(const y of [.75,2.25])k.ball(0,y,off+.235,.052,.082,.041,brass,gold)
    ring(0,1.506,off+.221,.524,.016,brass,gold,null,tau,36,5)
    plane(0,1.506,off+.222,1.099,1.099,0xffffff,mat)
    halo(0,1.49,off+.263,2.16,2.16,0xff7d48,.19)
    k.lightAt(0,1.48,off+.54,3,0xf06131,2.7)
    for(const s of sides)candles(k,s*.857,.013,off+.143,2)
  })
  const red=new T.Color(0xff7131),blue=new T.Color(0x80ffea),violet=new T.Color(0xd4acff)
  return (s,reduced)=>{
    const t=s.crypt.seals[i]||0
    mat.color.copy(red).lerp(violet,ease((s.crypt.emp||0)/.56)).lerp(blue,t)
    mat.opacity=t>=1||reduced?.98:.845+.144*sin(s.t*3.15+i)
  }
}

// Recessed reliquaries in the blind arches. All the ribs, gilt tracery
// and hanging drops stay in the existing stone and brass batches.
function reliquary(k,x,y,z,angle,scale){
  const {at,rod,ring,ball,halo,box,gold,basic}=k
  at(x,y,z,angle,()=>{
    const r=scale
    for(const d of sides){
      for(let i=0;i<3;i++){
        const w=(1.29+i*.14)*r
        const knots=[[d*w,-1.83*r,0],[d*w,.28*r,0],[d*w*.91,.81*r,0],
          [d*w*.68,1.19*r,0],[0,(1.88+i*.14)*r,0]]
        for(let j=0;j<4;j++)rod(knots[j],knots[j+1],(i===1?.084:.027)*r,i===1?0x857b65:brass,i===1?k.rock:gold,6)
      }
      for(let j=0;j<5;j++){
        const a=PI*(.16+j*.143),b=a+.33
        rod([d*1.21*r*sin(a),r*1.21*cos(a),.064],[d*.61*r*sin(b),r*.61*cos(b),.064],.022*r,brass,gold,4)
      }
      for(let i=0;i<3;i++){
        const w=d*(.88-i*.28)*r,h=1.88-i*.21
        rod([w,-.33*r,.055],[w,-h*r,.055],.014*r,brass,gold,4)
        ball(w,-h*r,.055,.044*r,.138*r,.044*r,0xb27743,basic,5)
      }
    }
    for(const a of [.57,.66,1.13,1.18])ring(0,0,.056,a*r,.024*r,brass,gold,null,tau,32,5)
    for(const d of sides){
      rod([0,.46*r,.123],[d*.25*r,0,.123],.02*r,0xaa8147,basic,4)
      rod([0,-.46*r,.123],[d*.25*r,0,.123],.02*r,0xaa8147,basic,4)
    }
    box(0,-1.91*r,0,3.25*r,.161*r,.116*r,0x857e71,k.rock)
    ball(0,0,.144,.061*r,.186*r,.068*r,0xffb278,basic,7)
    halo(0,0,.19,1.86*r,2.42*r,0xff7d35,.38)
    k.lightAt(0,.16,.57,r*3.43,0xf2a465,1.46)
  })
}

export function breach(k,scene){
  const first=scene.children.length,pulse=vortex(scene,k)
  const {at,box,plane,ring,rock,wall,gold,rod,halo}=k
  floor(k)
  for(const s of sides){
    plane(s*10.16,3.86,390,12.18,7.84,0x807775,wall,[0,-s*half,0],3,2,32,20)
    for(const z of [387,393])at(s*9.968,0,z,-s*half,()=>{
      arch(k,2.453,3.914,.46,.403,15)
      reliquary(k,0,4.84,.033,0,.649)
      for(let i=-2;i<=2;i++){
        box(i*.875,1.836,.106,.772,3.33,.237,0x33333a,rock)
        for(let j=0;j<4;j++){
          box(i*.875,.595+j*.746,.213,.675,.531,.155,0x4c4946,rock)
          box(i*.875,.683+j*.746,.301,.358,.062,.018,brass,gold)
        }
      }
      candles(k,0,.05,.671,6)
    })
    reliquary(k,s*5.67,3.827,384.011,0,1.27)
    box(s*5.67,2.001,395.97,8.797,4.027,.304,0x736b69,wall)
    for(const z of [385.613,393.934])remains(k,s*5.376,z,.217*s,true)
    for(const x of [3.14,8.214]){
      const pos=s*x
      for(let j=0;j<11;j++)box(pos,.342+j*.686,384.028,.877,.677,.66,0x786e65,rock)
      for(const y of [.35,.81,3.24,5.62,6.76])box(pos,y,384.052,1.049,.263,.947,0x7d7362,rock)
      candles(k,pos,.043,384.64,5)
      skull(k,pos,3.38,384.42,1.62)
    }
  }
  plane(0,3.79,383.787,20.48,7.85,0x81746b,wall,null,5,2,50,20)
  plane(0,5.741,395.79,20.46,3.715,0x686155,wall,[0,PI,0],5,1)
  plane(0,7.494,390,20.37,12.43,0x434851,wall,[half,0,0],5,3)
  at(0,0,384.024,0,()=>arch(k,2.61,3.749,.519,.573,19))
  for(const r of [1.344,1.526,2.118])ring(0,4.318,383.977,r,.055,brass,gold,null,tau,48,6)
  for(let i=0;i<32;i++){
    const a=i*PI/16
    rod([1.586*sin(a),4.318+1.586*cos(a),383.969],[2.067*sin(a+.21),4.318+2.067*cos(a+.21),383.969],.047,brass,gold,5)
  }
  k.cyl(0,4.318,383.918,1.295,.124,0x292528,rock,48,1.295,[half,0,0])
  skull(k,0,3.252,384.005,7.678)
  for(const s of sides)halo(s*.301,4.24,384.852,1.23,1.09,0xff5019,.68)
  k.lightAt(0,4.51,385.076,4.347,0x5292bc,1.126)
  const seals=c.runes.map((site,i)=>seal(k,site,i))
  k.flush('Hall of the breach')
  // The solid wall opposite the gate hides the entire nave from the
  // pressure chamber. Keep the light count constant for the renderer.
  const nave=new T.Group()
  nave.add(...scene.children.slice(first).filter(o=>!o.isLight))
  scene.add(nave)
  return (s,fast,reduced)=>{
    nave.visible=!s.p?.length||s.p.some(p=>p.z<=404.4)
    pulse(s,fast,reduced)
    for(const f of seals)f(s,reduced)
  }
}
