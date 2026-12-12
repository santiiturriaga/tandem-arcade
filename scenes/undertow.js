import { rng, circle, line, rect, label, glow, clamp, mix, TAU } from '../lib/kit.js'
import { diveSignals, suitColors, teamHud } from '../games/undertow.js'

const { sin, cos, PI, abs, atan2, hypot, max, min, sqrt } = Math
const aqua='#60faff', rose='#ff7c94', gold='#ffdb65', ink='#031326'
const D=1220
const wet=4, metal=1, glass=2, light=3, timber=5, fabric=6, rock=7
const navy=0x0a192d, rubber=0x13253c, steel=0x7898b1, brass=0xe6a143, sun=0xffd480
const interpolate=(x,a,b)=>a.map((n,i)=>mix(n,b[i],x))

// The playing plane is z=0. The camera slides parallel to that plane with an
// off-axis frustum so a strike still lands at exactly its simulation coordinate.
export function createScene(T, renderer, initial) {
  const size=initial?.divers?.length??8
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(360/PI*Math.atan(360/D),16/9,10,6400)
  cam.position.z=D
  const R=rng(859319), clock={value:0}, shapes=new Map(), colors=new Map()
  const group=(parent=scene)=>{
    const g=new T.Group()
    parent.add(g)
    return g
  }
  const V=(a)=>new T.Vector3(...a)
  const unitY=V([0,1,0])
  const mat4=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), vec=new T.Vector3(), sc=new T.Vector3()
  function color(hex){
    if(Array.isArray(hex))return hex
    if(!colors.has(hex)) colors.set(hex,[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255])
    return colors.get(hex)
  }
  const tint=(hex,f)=>color(hex).map(k=>k*f)

  // A small periodic texture supplies both refracted light and turbidity.
  const N=256, field=new Uint8Array(N*N*4)
  const noise=Float32Array.from({length:N*N},()=>R())
  const sample=(x,y)=>noise[(x&255)+((y&255)<<8)]
  function value(x,y,k){
    const i=Math.floor(x),j=Math.floor(y),dx=x-i,dy=y-j
    const u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy)
    return mix(mix(sample(i%k,j%k),sample((i+1)%k,j%k),u),
      mix(sample(i%k,(j+1)%k),sample((i+1)%k,(j+1)%k),u),v)
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const a=x/N,b=y/N,i=(x+y*N)*4
    let n=0
    for(let k=4,w=.48;k<=128;k*=2,w*=.54)n+=w*value(a*k,b*k,k)
    const u=TAU*a,v=TAU*b
    const xo=u+sin(v*2+.6*sin(3*u))*.23+sin(v*5+u)*.052
    const yo=v+sin(u*2.0+cos(3*v))*.25+cos(5*u-v)*.075
    let caustic=abs(sin(6*xo+2*yo)+cos(6*yo-xo)+.5*sin(8*xo-5*yo))
    field[i]=min(255,n*255)
    field[i+1]=255/(1+75*caustic*caustic)
    field[i+2]=noise[x+N*y]*255
    field[i+3]=255
  }
  const waterTex=new T.DataTexture(field,N,N)
  waterTex.wrapT=waterTex.wrapS=T.RepeatWrapping
  waterTex.generateMipmaps=true
  waterTex.magFilter=T.LinearFilter
  waterTex.minFilter=T.LinearMipMapLinearFilter
  waterTex.needsUpdate=true
  const common={t:clock,sea:{value:waterTex}}
  const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    uniforms:common,
    vertexShader:`
      varying vec2 st;
      void main(){ st=uv; gl_Position=vec4(position.xy,1.,1.); }
    `,
    fragmentShader:`
      uniform sampler2D sea;
      uniform float t;
      varying vec2 st;
      void main(){
        vec2 p=st;
        float y=p.y, h=1.-y;
        float n=texture2D(sea,p*vec2(.85,.68)+t*vec2(.008,.001)).r;
        float hot=exp(-pow(abs(p.x-.34)/.26,2.)-h*2.45);
        float ray=(p.x-.37+h*.22)/(1.+h*.77);
        float r=texture2D(sea,vec2(ray*1.86+.002*t,.62+.012*t+.045*h)).r;
        float r2=texture2D(sea,vec2(ray*4.9-.004*t,.3+.018*t+.07*h)).r;
        float shaft=pow(max(.0,1.28*r+.60*r2-.37),2.);
        vec3 c=mix(vec3(.009,.045,.123),vec3(.0,.34,.49),pow(y,1.45));
        c+=vec3(.008,.28,.29)*hot+vec3(.08,.08,.085)*(n-.52);
        c+=vec3(.19,.48,.425)*shaft*(.13+.87*y)*(.4+hot);
        c+=vec3(.25,.38,.37)*hot*hot;
        float d=.075+h*.8;
        vec2 q=vec2((p.x-.43)/d*.29,.09/d);
        vec3 surface=texture2D(sea,q+vec2(.012,-.031)*t).rgb;
        float foam=texture2D(sea,q*1.41+vec2(.021,.02)*t+surface.r*.18).r;
        c+=vec3(.6,1.,.93)*exp(-h*19.)*(.4+hot)*(surface.g*.32+1.5*(surface.r+foam-.94));
        c*=1.0-.44*pow(abs(p.x-.45)*1.65,2.);
        gl_FragColor=vec4(max(c,vec3(.004,.047,.104)),1.);
      }
    `
  }))
  backdrop.frustumCulled=false
  backdrop.renderOrder=-50
  scene.add(backdrop)
  const shafts=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:common,
    vertexShader:`varying vec2 st;
      void main(){ st=uv;gl_Position=vec4(position.xy,.984,1.); }`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D sea;
      uniform float t;
      void main(){
        float h=1.-st.y;
        float x=(st.x-.37+h*.22)/(1.+h*.77);
        float a=texture2D(sea,vec2(x*2.35+.002*t,.2+.008*t+.046*h)).r;
        float b=texture2D(sea,vec2(x*6.9-.004*t,.3+.017*t+.07*h)).r;
        float ray=pow(max(0.,a*.87+.53*b-.23),2.);
        float melt=exp(-abs(x)*4.)*smoothstep(0.,.57,st.y);
        gl_FragColor=vec4(.22,.82,.87,(.035+.45*ray)*melt);
      }`
  }))
  shafts.frustumCulled=false
  scene.add(shafts)

  // Material channels are baked into the geometry so the reef, ship, and
  // articulated animals each need only a handful of draw calls.
  function surface(action=0){
    return new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{...common,action:{value:action},beat:{value:0}},
      vertexShader:`
        attribute vec3 pigment;
        attribute vec2 finish;
        uniform float t,action,beat;
        varying vec3 col,P,N;
        varying float kind;
        void main(){
          vec3 p=position;
          vec3 n=normal;
          if(action==1.){
            float a=max(0.,-p.x*.005);
            float wave=beat+2.55*a;
            p.z+=sin(wave)*a*a*36.;
            p.y+=sin(wave*.55)*a*a*4.;
            n.x+=n.z*(.36*a*sin(wave)+.46*a*a*cos(wave));
          }
          if(action==2.){
            p.x+=finish.y*(13.*sin(t*1.29+p.y*.018+p.z*.013)+5.*cos(p.x*.02+.78*t));
            p.z+=finish.y*8.*sin(t*.91+p.y*.026);
          }
          col=pigment;
          kind=finish.x;
          P=(modelMatrix*vec4(p,1.)).xyz;
          N=normalMatrix*n;
          gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
        }
      `,
      fragmentShader:`
        uniform sampler2D sea;
        uniform float t;
        varying vec3 col,P,N;
        varying float kind;
        void main(){
          vec3 V=normalize(cameraPosition-P),n=normalize(N);
          if(dot(n,V)<0.)n=-n;
          vec3 key=normalize(vec3(-.43,.9,.31));
          vec3 back=normalize(vec3(.66,.62,-.64));
          float a=max(0.,dot(n,key));
          float b=max(0.,dot(n,back));
          float f=1.-max(0.,dot(n,V));
          float rim=f*f;
          float spec=max(0.,dot(normalize(V+key),n));
          vec3 c=col;
          vec2 uv=P.xy+P.z*vec2(.61,.64);
          float stone=step(6.5,kind);
          float grain=texture2D(sea,uv*vec2(.005,.005+.031*float(abs(kind-5.)<.4))).r;
          vec2 w=(P.xy*vec2(.004,.005)+P.z*.002)+vec2(.019,.024)*t;
          vec2 caustic=texture2D(sea,w).rg;
          float ripple=caustic.g*texture2D(sea,w*1.22+caustic.r*.14-t*.035).r;
          if(kind>4.5)c*=.61+.74*grain;
          vec3 lit=vec3(.36,.44,.53)+vec3(.76,.81,.84)*a;
          lit+=vec3(.04,.15,.19)*b;
          vec3 result=c*lit;
          result+=vec3(.13,.7,.9)*(rim*(.12+.34*b+.35*a)+.15*b+.26*ripple*(.15+a))*(1.-.4*stone);
          result+=vec3(.6,.85,1.)*pow(spec,34.)*.11;
          if(abs(kind-1.)<.35){
            result+=c*(.14+.31*smoothstep(.58,.75,n.y));
            result+=vec3(1.,.95,.75)*(.61*pow(spec,26.)+.48*rim);
          }
          if(abs(kind-2.)<.35){
            vec3 r=reflect(-V,n);
            result=c*(.23+.29*n.y)+vec3(.02,.13,.18);
            result+=vec3(.3,.83,1.)*(.76*rim+.35*smoothstep(.49,.68,r.y)+.19*ripple);
            result+=vec3(.85,1.,1.)*(pow(spec,62.)+.43*smoothstep(.75,.78,r.y)*(1.-smoothstep(.86,.90,r.y)));
          }
          if(abs(kind-3.)<.35)result=c;
          if(abs(kind-4.)<.35)result+=vec3(.43,.85,1.)*(.26*pow(spec,14.)+.2*rim+.06*ripple);
          float z=max(0.,-P.z);
          float fog=1.-exp(-max(0.,z-90.)*.00088);
          float elev=clamp(.46+P.y/(720.*(1.+z/1220.)),0.,1.);
          vec3 abyss=mix(vec3(.008,.068,.16),vec3(.0,.355,.455),elev);
          if(z>125.)result*=vec3(.56,.76,.84);
          result=mix(result,abyss,fog);
          gl_FragColor=vec4(result,1.);
        }
      `
    })
  }
  const bodyMat=surface(), flowMat=surface(2)
  function shape(key,make){
    if(!shapes.has(key))shapes.set(key,make())
    return shapes.get(key)
  }
  class Batch{
    constructor(){this.p=[];this.c=[];this.f=[];this.i=[]}
    vertex(x,y,z,h,m=0,flex=0){
      this.p.push(x,y,z)
      const rgb=color(h)
      this.c.push(rgb[0],rgb[1],rgb[2])
      this.f.push(m,flex)
    }
    grid(u,v,fn,m=0){
      const start=this.p.length/3
      for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
        const [x,y,z,h,flex]=fn(i/u,j/v,i,j)
        this.vertex(x,y,z,h,m,flex)
        if(i&&j){
          const a=start+j*(u+1)+i
          this.i.push(a-u-2,a-u-1,a,a,a-1,a-u-2)
        }
      }
    }
    add(geo,p,s,h,m=0,rotation,mutate){
      const start=this.p.length/3
      if(Array.isArray(rotation))q.setFromEuler(e.set(...rotation))
      else if(rotation)q.copy(rotation)
      else q.identity()
      mat4.compose(vec.fromArray(p),q,sc.fromArray(s))
      const a=geo.attributes.position
      for(let i=0;i<a.count;i++){
        vec.fromBufferAttribute(a,i)
        if(mutate)mutate(vec)
        vec.applyMatrix4(mat4)
        this.vertex(vec.x,vec.y,vec.z,h,m)
      }
      if(geo.index)for(const i of geo.index.array)this.i.push(start+i)
      else for(let i=0;i<a.count;i++)this.i.push(start+i)
    }
    orb(p,s,h,m=0,n=10,r){
      this.add(shape('o'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.6)))),p,s,h,m,r)
    }
    box(p,s,h,m=0,r){
      this.add(shape('b',()=>new T.BoxGeometry()),p,s,h,m,r)
    }
    ring(p,r,w,h,m=0,rot,n=18){
      this.add(shape('r'+r+','+w+','+n,()=>new T.TorusGeometry(r,w,6,n)),p,[1,1,1],h,m,rot)
    }
    rod(a,b,r,h,m=0,end=r,n=7){
      const d=V(b).sub(V(a)), l=d.length()
      if(l<.001)return
      const turn=q.setFromUnitVectors(unitY,d.normalize())
      this.add(shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),
        interpolate(.5,a,b),[1,l,1],h,m,turn,p=>{
          const rad=mix(r,end,p.y+.5)
          p.x*=rad;p.z*=rad
        })
    }
    cord(points,r,h,m=0,n=9){
      const path=new T.CatmullRomCurve3(points.map(V))
      const tube=new T.TubeGeometry(path,n,r,5,false)
      this.add(tube,[0,0,0],[1,1,1],h,m)
      tube.dispose()
    }
    geo(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
      g.setAttribute('pigment',new T.Float32BufferAttribute(this.c,3))
      g.setAttribute('finish',new T.Float32BufferAttribute(this.f,2))
      g.setIndex(this.i)
      g.computeVertexNormals()
      return g
    }
    mesh(parent=scene,mat=bodyMat){
      const mesh=new T.Mesh(this.geo(),mat)
      parent.add(mesh)
      return mesh
    }
  }

  // Raised stern, exposed ribs and a listing, half-buried galleon.
  function wreck(){
    const hull=new Batch(), sails=new Batch(), wreck=group()
    wreck.position.set(20,-241,-615)
    wreck.rotation.set(.19,-.36,.145)
    wreck.scale.setScalar(1.42)
    const oak=0x392d36, wood=0x5d423e, cable=0x1e242d, trim=0xb57a47
    const width=x=>114*max(.02,1-(x>0?.99:.44)*(abs(x)/410)**2.8)
    const sheer=x=>50*(abs(x)/410)**3.3+max(0,(-x-202)*.18)
    const plank=(x,f,s)=>[x*(1-.17*f),sheer(x)*(1-f)-152*f,s*width(x)*(.95+.105*sin(f*PI*1.8)-f*f*.78)]
    hull.grid(42,1,(u,v)=>{
      const x=mix(-410,410,u)
      return [x,sheer(x)-1,(v*2-1)*width(x)*.94,oak]
    },timber)
    for(const sign of [-1,1]){
      for(let j=0;j<14;j++){
        const h=tint(j%6===0?trim:wood,.77+R()*.33)
        hull.grid(39,2,(u,v)=>{
          const x=mix(-410,410,u),p=plank(x,(j+v*.98)/14,sign)
          p[2]+=sign*(v===.5?1.5:0)
          return [...p,tint(h,v>.95?.45:1)]
        },timber)
      }
      for(let x=-398;x<390;x+=40){
        const side=width(x)*sign
        const h=sheer(x)
        for(let j=0;j<3;j++)hull.rod(plank(x,j/3,sign),plank(x,(j+1)/3,sign),3.3,oak,timber)
        if(x>185&&x<310)continue
        hull.rod([x,h,side*.93],[x,h+25,side*.94],2.4,wood,timber)
        const xx=x+40
        hull.rod([x,h+25,side*.94],[xx,sheer(xx)+25,width(xx)*sign*.94],2.8,trim,timber)
        if(sign<0||x>284||x<-316)continue
        const p=plank(x,.205,sign)
        p[2]+=2.3
        hull.orb(p,[11,11,3],0x090f17,0,9)
        hull.ring(p,11.3,1.8,trim,metal,undefined,10)
      }
      for(let x=198;x<307;x+=14){
        const h=10+R()*43
        hull.rod([x,sheer(x),width(x)*sign*.91],[x+R()*18,sheer(x)+h,width(x)*sign*.93],5,wood,timber,1)
      }
    }
    for(let i=0;i<2;i++){
      const x=-312-i*27,y=28+i*39,w=194-i*43
      hull.box([x,y,0],[w,44,136],wood,timber)
      hull.box([x,y+22,0],[w+14,6,148],trim,timber)
      for(let j=0;j<5-i;j++){
        const u=x-w/2+21+34*j
        hull.box([u,y,69],[25,26,5],oak,timber)
        hull.box([u,y,72],[21,22,3],0x081d2b)
        hull.box([u,y,74],[2,25,2],trim,timber)
        hull.box([u,y+2,74],[24,2,2],trim,timber)
      }
      for(let j=-2;j<=2;j++){
        hull.box([x-w/2-1,y,j*25],[5,24,19],0x0f1823)
        hull.box([x-w/2-3,y,j*25],[5,2,19],trim,timber)
      }
    }
    // Chipped transom galleries and the broken bowsprit.
    for(const z of [-62,62]){
      hull.rod([-405,0,z],[-423,115,z],6,wood,timber)
      hull.rod([-411,109,z],[-260,100,z],4,trim,timber)
    }
    hull.rod([302,18,0],[527,171,0],10,wood,timber,3.5)
    hull.cord([[385,-3,-1],[445,72,-1],[525,169,0]],1.8,cable)
    const rig=(a,b,sag,w=1.3)=>{
      const mid=interpolate(.5,a,b)
      mid[1]-=sag
      hull.cord([a,mid,b],w,cable,0,7)
    }
    function mast(x,h,lean,w,twist){
      const at=(v,d=0)=>[x+lean*v+d*cos(twist),h*v,twist*42*v+d*sin(twist)]
      hull.rod(at(0),at(1),9.4,wood,timber,4.3,10)
      hull.rod(at(.71),at(.73),25,oak,timber,26,10)
      hull.rod(at(.73),at(.79),19,wood,timber,25,10)
      hull.rod(at(.78),at(.79),26,trim,timber,26,10)
      for(const sign of [-1,1]){
        rig(at(.97),[x+sign*166,16,sign*26],19,1.6)
        const base=[x+sign*68,6,91],top=at(.72)
        rig(top,base,3,1.8)
        for(let j=0;j<2;j++){
          const b=[base[0]-sign*(22+23*j),6,93]
          hull.rod(top,b,1.1,cable,0,1.1,4)
        }
        for(let j=0;j<14;j++){
          const p=interpolate(.04+j*.059,base,top)
          hull.rod(p,[p[0]-sign*48*(1-j*.059),p[1],p[2]],.9,cable,0,.9,4)
        }
      }
      for(let row=0;row<2;row++){
        const ht=row?.644:.904,len=row?w:w*.72
        const boom=d=>{const p=at(ht,d);p[1]+=d*(row?-.11:.04);return p}
        hull.rod(boom(-len),boom(len),5.2,wood,timber,4,8)
        for(let side of [-1,1]){
          rig(boom(len*side),at(row?.78:1),5)
          rig(boom(len*side),[x+side*126,6,side*33],24)
        }
        const strips=32, tattered=Array.from({length:strips+1},(_,i)=>.47+R()*.45+sin(i*.71)*.15)
        for(let i=0;i<strips;i++){
          if((i===6||i===19||i===26)&&row) continue
          const rag=R()*.15
          sails.grid(1,7,(u,v)=>{
            const k=i+u, a=(k/strips-.5)*1.91,
              drop=(row?h*.373:h*.255)*v*(row?tattered[k]:.69+tattered[k]*.29)
            const p=boom(a*len)
            p[0]+=sin(v*2.7)*17+v*v*10
            p[1]-=drop
            p[2]+=4+sin(v*PI*.83)*27+6*cos(a*5)
            const hue=(row?0x615852:0x80736a)
            return [...p,tint(hue,.68+rag+.1*sin(a*20)),v*.5]
          },fabric)
        }
      }
      for(let i=0;i<3;i++)hull.rod(at(.94+i*.028),at(.949+i*.028),5.8,trim,timber)
      return at(1)
    }
    const a=mast(-114,375,-44,146,.38),b=mast(134,286,25,114,-.27)
    rig(a,b,63,1.65);rig(a,[-411,111,0],48);rig(b,[526,171,0],34)
    for(let k=0;k<2;k++)sails.grid(14,2,(u,v)=>[
      a[0]-u*(87-36*v),a[1]+sin(u*6)*7-v*(15+u*8)-k*16,a[2]+sin(u*7)*11,0x852d32,u*.6],fabric)
    hull.mesh(wreck)
    sails.mesh(wreck,flowMat)
  }
  wreck()

  const reef=new Batch(), plants=new Batch()
  const chunk=shape('crag',()=>new T.DodecahedronGeometry(1,0))
  function crag(x,y,z,w,h,d,hex){
    const offset=R()*13
    reef.add(chunk,[x,y,z],[w,h,d],hex,rock,[R()*.42,R()*3,R()*.85],p=>{
      p.multiplyScalar(.95+.18*sin(p.x*9+p.y*5+p.z*2+offset))
    })
  }
  // Basalt pillars fade into the blue at different distances.
  for(const sign of [-1,1]){
    for(let i=0;i<32;i++){
      const depth=450+R()*1790,k=1+depth/D,u=R()
      const w=45+R()*109,x=(695-u*480)*sign
      const top=260-u**.64*480+R()*85
      crag(x*k,(top-273)*k,-depth,w*k,335*k,156,tint(0x123654,.55+R()*.55))
    }
  }
  function fronds(x,y,z,h,c){
    const bend=R()-.5
    for(let j=0;j<6;j++){
      const len=h*(.48+R()*.62),splay=(j-2.5)*.13,b=R()*2+2
      const phase=R()*TAU,w=4+R()*8
      plants.grid(2,9,(u,v)=>{
        const a=phase+v*3,r=w*(u*2-1)*(.22+.78*sin(PI*v**1.3))*(v===1?.01:1)
        return [x+len*(splay+bend)*v+sin(phase+v*7)*11+r*cos(a),
          y+v*len,z+20*sin(b*v+phase)+r*sin(a),tint(c,(.38+v*.65)*(u===.5?1.23:.87)),v]
      },fabric)
    }
  }
  function coral(p,len,angle,depth,c){
    const x=p[0]+len*sin(angle), y=p[1]+len*cos(angle), z=p[2]+len*(R()-.5)*1.5
    const tip=[x,y,z],h=tint(c,1.18-depth*.16),r=.9+depth*1.37
    reef.rod(p,tip,r,h,0,r*.76,5)
    if(!depth){
      reef.orb(tip,[1.6,1.7,1.6],tint(c,1.54),light,5)
      return
    }
    coral(tip,len*(.65+R()*.19),angle+.13+R()*.69,depth-1,c)
    coral(tip,len*(.64+R()*.25),angle-.19-R()*.65,depth-1,c)
    if(depth===3)coral(interpolate(.55,p,tip),len*.97,angle+(R()-.5)*2.7,depth-1,c)
  }
  function tube(x,y,z,len,dx,c){
    const r=4+R()*6
    reef.grid(9,5,(u,v,i,j)=>{
      const w=r*[.66,.88,1,1.13,.84,.63][j]
      return [x+dx*min(v*1.7,1)+cos(u*TAU)*w,
        y+len*[0,.37,.84,1,.99,.63][j]-sin(u*TAU)*w*.36,z+w*sin(u*TAU),
        j===3?tint(c,1.77):tint(c,[.24,.65,.98,1,.83,.15][j])]
    },wet)
  }
  for(let layer=0;layer<3;layer++){
    for(let i=-13;i<=13;i++){
      const x=i*54+(R()-.5)*38,z=-422+layer*232+R()*40
      const k=1-z/D
      const y=-333-layer*32+abs(x/660)**3*145+R()*43
      crag(x*k,y*k,z,(74+R()*64)*k,(59+R()*39)*k,88,tint([0x17405a,0x123751,0x09172e][layer],.55+R()*.62))
      if(layer===0||i%4===0)fronds(x*k,(y+25)*k,z+5,55+R()*87,[0x135466,0x1a9192,0x075068][layer])
      if(layer===1&&i%3===1)coral([x*k,(y+28)*k,z+42],18+R()*18,R()-.5,3,0x6968b3)
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<14;j++){
      const z=-89-R()*150,k=1-z/D
      const x=s*(660+R()*55),y=-231+j*39
      crag(x*k,y*k,z,(57+R()*68)*k,(81+R()*84)*k,95,tint(0x112d44,.62+R()*.42))
      if(j%3===0)fronds(s*(588+R()*45)*k,y*k,z+58,75+R()*88,0x187887)
    }
    for(let i=0;i<7;i++){
      const x=s*(385+i*40+R()*22),y=-346+102*abs(x/630)**4
      fronds(x,y,-25,87+R()*117,i%2?0x117980:0x133f5e)
      if(i%2===0)coral([x,y,-5],23+R()*18,-s*.38,4,i===4?0xff6568:0x9e54b6)
      for(let j=0;j<5;j++)tube(x+R()*32,y+13,-2+R()*25,15+R()*50,(R()-.5)*21,i%3===2?0xe6765a:0x7346aa)
    }
    coral([s*616,-163,-44],46,-s*.42,4,s===1?0xf5577c:0xde7048)
    coral([s*606,-148,-46],38,-s*.12,4,0xbc3a73)
    for(let j=0;j<11;j++){
      crag(s*(511+R()*119),-300+R()*123,103,36+R()*60,41+R()*57,76,tint(0x071429,.65+R()*.55))
      if(j%3===0)fronds(s*(532+R()*61),-280+R()*122,126,125,0x0d3549)
    }
  }
  // Close-up sponge colonies and fans grow across the lip of the ravine.
  for(let i=-12;i<=12;i++){
    const x=i*42+(R()-.5)*27,depth=211+R()*22,k=1-depth/D
    const y=k*(-360+abs(x/510)**3*114)
    const hue=[0xf36c47,0xe54886,0x935ccb,0x1ec7bd][Math.floor(R()*4)]
    fronds(x,y-12,depth,45+R()*59, i%2?0x17606f:0x1e9391)
    if(i%3===1||i%3===-2)coral([x,y,depth+13],21+R()*16,R()-.5,4,hue)
    if(i%3===0||abs(i)>8)for(let j=0;j<5;j++)tube(x+R()*27,y-8,depth+31+R()*12,21+R()*42,(R()-.5)*28,hue)
    crag(x,y-35,depth+69,38+R()*34,29+R()*26,45,tint(0x081329,.66+R()*.42))
  }
  reef.mesh()
  plants.mesh(scene,flowMat)


  // Curved sectional profiles for the shark's belly, snout, and lunate tail.
  function section(rows,u){
    const f=u*(rows.length-1),i=min(rows.length-2,Math.floor(f)),t=f-i
    const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)]
    return b.map((x,j)=>x+.5*t*((c[j]-a[j])+t*((2*a[j]-5*x+4*c[j]-d[j])+t*(3*(x-c[j])+d[j]-a[j]))))
  }
  function sharkGeometry(){
    const b=new Batch(), blue=0x325271, pearl=0xc5dce1
    const spine=[
      [-185,7,-7,5,-1],[-154,9,-9,7,-1],[-127,17,-15,12,-2],
      [-97,28,-24,20,-4],[-66,36,-32,28,-6],[-40,38,-35,31,-7],[-18,36,-34,30,-6],
      [0,32,-34,28,-7],[21,25,-32,23,-5],[39,17,-22,15,-2],[51,8,0,6,2],[53,5,1,.5,4]
    ]
    for(const side of [-1,1]){
      b.grid(66,28,(u,v)=>{
        let [x,top,bot,r,y]=section(spine,u)
        const a=(v-.5)*PI, f=cos(a)
        if(side<0&&x>-18){
          const t=(x+18)/71
          x=-18+t*52
          y=-6-18*sin(t*1.85)
          bot=-34+10*t**3-2*sin(t*PI)
          r=30*sqrt(max(0,1-t*t))
        }
        const height=mix(y,side>0?top:bot,f),z=r*sin(a)
        const fleck=.045*sin(x*.43)+.072*sin(x*.14)+.043*sin(x*.79)
        let hue=side>0?tint(blue,.77+.55*f+.04*sin(x*.29)):tint(pearl,1-.17*f)
        if(side<0&&f<.31+fleck&&x<-18)hue=tint(blue,.74)
        if(side>0&&x>2&&f<.2)hue=tint(pearl,.92)
        if(side>0&&x<-18&&f>.8)hue=tint(0x43718a,.84+fleck)
        return [x,height,z,hue]
      },wet)
    }
    // Both jaws are solid, with a recessed mouth cavity and two dental arches.
    b.grid(22,8,(u,v)=>{
      const x=mix(-19,34,u)
      const w=mix(29.4-12*u,28*sqrt(1-u*u),v)
      return [x,mix(-6+3*u,-6-18*sin(u*1.85),v),w*(v===0||v===1?.89:.8),v>.69?0x881b36:0x280e20]
    })
    b.grid(15,6,(u,v)=>[-17+56*u,-6+4*u-4*(1-v*v),v*(29-13*u),0x411c28])
    b.grid(14,6,(u,v)=>[-16+50*u,-6-18*sin(u*1.85)+2*cos(PI*v*.5),v*28*sqrt(1-u*u),0xa03a49])
    b.grid(8,8,(u,v)=>[31+7*u-6*v,-4-19*v,18*u*(1-.8*v),0x2b0c1b])
    for(let i=0;i<10;i++){
      const x=-10+i*5.15,u=(x+18)/71
      const z=29.5-14*u**1.6-4.3*u**3
      const y=-6+5.1*u
      const len=3.1+u*6+sin(i*4)*.84
      b.rod([x,y+1,z],[x-1.7,y-len,z-.28],3.1,0xfff6de,0,.1,5)
      if(i>7)continue
      const a=(x+18)/52,lower=-6-18*sin(a*1.85),w=29*sqrt(1-a*a)
      b.rod([x,lower-1,w],[x-1,lower+2.5+4.9*a,w-.18],2.5,0xfff9e7,0,.08,5)
    }
    for(let i=0;i<4;i++){
      b.rod([40,-1,i*4],[38,-9,i*4],2.8,0xfffbe4,0,.05,5)
      b.rod([32,-24,i*4],[30,-18,i*4],2.6,0xfffaef,0,.05,5)
    }
    b.orb([14,10.5,21.4],[6.3,5.2,4.6],0x0e1e2c,0,12)
    b.orb([14.8,10.6,23.3],[3.85,3.5,3.5],0xe17523,1,10)
    b.orb([15.6,10.8,24.9],[2.65,2.9,2.6],0x030810,0,10)
    b.orb([16.8,11.9,27.3],[.85,.92,.71],0xe8ffff,light,7)
    b.cord([[2,16,24],[12,14.8,23],[22,15.9,17]],1.6,0x406282)
    b.orb([42,5,12],[3,.92,1.1],navy,0,7,[0,.34,.11])
    for(let i=0;i<5;i++){
      const x=-18-6.8*i,z=30.5+.18*i
      b.cord([[x,14-i*.5,z-3.5],[x-3.7,5,z-.6],[x-3.2,-5,z+.48],[x+1,-14+i*.72,z-.4]],1.35,0x10233b,0,6)
    }
    for(let i=0;i<3;i++)b.rod([-76+i*5,17,21],[-69+i*5,5,25.8],.79,0x89aeb9,0,.14,4)
    const fin=(rows,hue,dir=0)=>{
      b.grid(22,12,(u,v)=>{
        const [a,x,w,r,z=0]=section(rows,u),f=cos(TAU*v)
        const col=tint(hue,.76+.36*max(0,f)+.14*u)
        return dir?[x+w*f,a,r*sin(v*TAU)+z,col]:[x+w*f,z+r*sin(v*TAU),a,col]
      },wet)
    }
    fin([[21,-70,36,10],[42,-67,21,7],[66,-72,12,4],[84,-82,6,2],[92,-89,.5,.2]],0x345674,1)
    fin([[8,-143,13,4],[16,-141,6,2],[23,-146,.3,.3]],blue,1)
    fin([[-53,-226,.6,.4],[-44,-215,7,2],[-24,-198,12,4],[-5,-184,15,7],[10,-182,17,7],[26,-193,13,4],[52,-212,9,2],[75,-226,.3,.4]],0x406485,1)
    for(const s of [-1,1]){
      fin([[13*s,-52,24,9,-10],[34*s,-59,24,6,-15],[65*s,-76,16,4,-26],[91*s,-99,8,2,-37],[108*s,-115,.3,.25,-41]],0x274563)
      fin([[4*s,-110,17,6,-12],[19*s,-119,10,3,-21],[27*s,-136,.4,.3,-29]],0x45607a)
    }
    return b.geo()
  }
  const sharkGeo=sharkGeometry()
  const sharks=Array.from({length:Math.ceil((size-1)/3)+1},()=>{
    const root=group(),pivot=group(root),bend=surface(1)
    const shark=new T.Mesh(sharkGeo,bend)
    pivot.add(shark)
    return {root,pivot,shark,bend}
  })


  // Beam falloff is evaluated in local coordinates for each moving light.
  const plane=shape('p',()=>new T.PlaneGeometry(1,1))
  function beam(parent,x,y,z,w,h,hue,amount,flare=false){
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
      uniforms:{hue:{value:color(hue)},alpha:{value:amount},flare:{value:flare}},
      vertexShader:`varying vec2 st;
        void main(){ st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`varying vec2 st;
        uniform vec3 hue;
        uniform float alpha;
        uniform bool flare;
        void main(){
          vec2 p=st*2.-1.;
          float a=pow(max(0.,1.-length(p)),2.5);
          if(!flare){
            float w=abs(p.y)/(.06+st.x*.94);
            a=(1.-smoothstep(.2,1.,w))*(1.-st.x)*(1.-st.x)*(.92+.08*cos(w*16.));
          }
          gl_FragColor=vec4(hue,alpha*a);
        }`
    })
    const o=new T.Mesh(plane,mat)
    o.position.set(x,y,z);o.scale.set(w,h,1)
    parent.add(o)
    return o
  }
  function diver(index){
    const root=group(), pivot=group(root), suit=group(pivot)
    const c=index>1?parseInt(suitColors[index].slice(1),16):index?0xff536e:0x09dff7
    const rim=index>1?0xffffff:index?0xffb5ac:0xbaffff, dark=index>1?tint(c,.55):index?0x982849:0x097aa4
    const b=new Batch()
    b.orb([-9,-2,0],[23,14,14],rubber,0,14)
    b.orb([-10,-1,1],[19,13.2,14],dark,wet,13)
    b.rod([-23,-1,0],[-16,-1,0],13.4,navy,0,13.4,14)
    b.box([-20,-2,13],[5,6,3],steel,metal)
    // Tank and harness with regulator and double hose.
    for(const side of [-1,1]){
      const z=side*6
      b.rod([-34,12,z],[-5,12,z],6.2,brass,metal,6.2,12)
      b.orb([-34,12,z],[4,6,6],brass,metal)
      b.rod([-35,12,z],[-31,12,z],6.6,rubber,0,6.6,10)
      b.rod([-22,12,z],[-18,12,z],6.6,rubber,0,6.6,10)
      b.rod([-9,12,z],[-4,12,z],6.5,steel,metal)
      b.rod([-5,12,z],[1,12,z],3.5,rubber)
    }
    b.cord([[-5,12,7],[-12,24,7],[-25,20,9],[-23,13,13],[-14,8,13]],1.5,navy)
    // Helmet shell, gasket, and reflecting polycarbonate face shield.
    b.orb([10,3,0],[21,22,22],c,wet,22)
    b.orb([16,3,6],[20,18,19],navy,0,20)
    b.orb([18,4,7],[19,15.2,17.5],0x082947,glass,22)
    b.orb([-5,3,16],[6,7,4],navy,0,12)
    b.orb([-5,3,19],[4,5,2],steel,metal,11)
    b.orb([-5,4,21],[2,2,1],rim,light,8)
    b.rod([6,23,4],[22,23,4],5,navy,0,5.7,10)
    b.rod([19,23,4],[24,23,4],5.7,steel,metal,5.7,10)
    b.orb([25,23,5],[2.9,4.75,5],0xfff8bf,light)
    b.orb([28,-8,12],[5,5,6],rubber)
    b.cord([[28,-8,15],[25,-17,17],[8,-15,20],[0,-6,16]],1.72,rubber)
    for(let i=0;i<3;i++)b.rod([13+i*4,-12,13],[13+i*4,-17,13],1.14,c,0)
    for(let side of [-1,1]){
      const p=[-4,-5,15*side],q=[5,-16,16*side],r=[21,-18,13*side]
      b.orb(p,[7,6,6],dark)
      b.rod(p,q,5,c,wet,4.3)
      b.orb(q,[4.45,4.45,4.45],rubber)
      b.rod(q,r,4.7,rubber,0,3)
      b.rod(interpolate(.47,q,r),interpolate(.77,q,r),4.1,c,wet,3.95)
      b.orb(r,[6,4.6,4.3],navy)
    }
    b.mesh(suit)
    const legs=[-1,1].map(side=>{
      const a=new Batch()
      a.rod([0,0,0],[-16,-3,0],6,rubber,0,4)
      a.orb([-16,-3,0],[5,5,5],navy)
      a.rod([-16,-3,0],[-25,0,0],4.6,navy)
      a.rod([-20,-2,0],[-24,0,0],4.8,c)
      a.grid(5,4,(u,v)=>[-23-u*21,5*u+(2*v-1)*(3+u*4),2*sin(PI*v)+u*3,v===.5?dark:c],wet)
      a.rod([-23,3,1],[-44,12,3],1.25,dark)
      a.rod([-24,-3,1],[-44,-2,3],1.25,dark)
      const limb=a.mesh(suit)
      limb.position.set(-21,side*3-3,side*6)
      return limb
    })
    const lamp=beam(suit,138,22,4,228,130,0xc2faff,.55)
    beam(suit,25,23,13,46,46,0xfff6b8,.89,true)
    beam(pivot,1,0,-21,161,127,c,.52,true)
    return {root,pivot,suit,lamp,legs}
  }
  const divers=Array.from({length:size},(_,i)=>diver(i))

  function lootGeometry(){
    const b=new Batch(),mahogany=0x8f351d, polished=0xffbd35
    b.box([0,-8,0],[56,25,34],0x51222a,timber)
    for(let j=0;j<3;j++)b.box([0,-15+7*j,0],[57,6,35],j%2?0xb64f21:mahogany,timber)
    for(let y of [-20,3])b.box([0,y,0],[60,4,38],polished,metal)
    for(let x of [-22,22]){
      b.box([x,-8,0],[7,25,39],polished,metal)
      for(let y of [-15,-4])b.orb([x,y,19.4],[1.55,1.55,1],0x652322,metal,7)
    }
    // A curved, banded lid opens on two hinges.
    const lid=(x,u,r)=>{
      const t=u*PI,y=sin(t)*r,z=cos(t)*r+18
      return [x,5+y*.7+z*.71,-17-y*.71+z*.7]
    }
    b.grid(12,10,(u,v)=>[...lid((u-.5)*56,v,17),tint(mahogany,.75+abs(sin(v*14))*.3)],timber)
    for(let x of [-28,28])b.grid(1,9,(u,v)=>[...lid(x,v,u*17),mahogany],timber)
    for(let x of [-23,23])b.grid(1,10,(u,v)=>[...lid(x+6*(u-.5),v,18),polished],metal)
    for(const u of [0,1])b.rod(lid(-29,u,18),lid(29,u,18),2.35,polished,metal,2.35,8)
    b.box([0,3,0],[52,2,32],0xffcc27,light)
    for(let j=0;j<46;j++){
      const x=R()*46-23,z=R()*23-10,y=6+R()*7+4*(1-abs(x)/23)
      b.orb([x,y,z],[4,2.3,3],j%3?0xffcc25:0xfff588,j%4?metal:light,6,[0,R(),R()])
    }
    for(const [x,h] of [[-15,0x34f6ff],[9,0xff3a6c],[17,0x56ffaf]])
      b.add(chunk,[x,13,7],[3.9,5,3.2],h,wet,[.3,.32,.17])
    b.box([0,-4,20],[15,15,5],polished,metal)
    b.orb([0,-2,23],[3.2,3.2,1.2],0x432336,0,10)
    b.box([0,-5,23],[3.3,6,1],0x432336)
    return b.geo()
  }
  const treasure=lootGeometry()
  function chest(parent,bag){
    const root=group(parent)
    const box=new T.Mesh(treasure,bodyMat)
    root.add(box)
    if(!bag){
      beam(root,0,6,-32,197,177,0xff9d13,.76,true)
      beam(root,0,13,19,87,49,0xffbc33,.6,true)
      const pillar=beam(root,0,60,-8,112,75,0xffb437,.31)
      pillar.rotation.z=PI/2
    }
    return {root,box}
  }
  const chests=Array.from({length:size*2},()=>chest(scene,false))
  for(const d of divers){
    d.bag=chest(d.pivot,true).root
    d.bag.scale.setScalar(.55)
    const cord=new Batch()
    cord.cord([[-8,9,0],[-5,20,0],[9,30,0]],1.9,sun,metal)
    cord.mesh(d.bag)
  }
  function pod(){
    const root=group(),b=new Batch()
    b.rod([0,47,0],[0,191,0],4.1,steel,metal)
    b.ring([0,51,0],11,3.2,rubber)
    b.rod([0,32,0],[0,49,0],17,rubber,0,12,17)
    b.orb([0,10,0],[42,33,40],0xe0993a,metal,21)
    b.rod([0,-25,0],[0,12,0],44,0xdf7c28,metal,41.9,24)
    for(const y of [-31,-24,14])b.rod([0,y,0],[0,y+5,0],y===14?43:49,navy,0,y===14?43:49,24)
    b.rod([0,-31,0],[0,-28,0],50,sun,metal,50,24)
    b.rod([0,-36,0],[0,-31,0],38,0x81fff3,light,38,24)
    b.orb([0,0,38],[26,26,9],rubber,0,16)
    b.ring([0,0,43],22,3.3,brass,metal)
    b.orb([0,0,43],[19,19,7],0x063348,glass,18)
    for(let j=0;j<10;j++)b.orb([22*cos(TAU*j/10),22*sin(TAU*j/10),46],[1.5,1.5,1.5],rubber,0,6)
    for(const side of [-1,1]){
      b.cord([[side*20,32,6],[side*45,23,6],[side*47,-24,6]],3,steel,metal)
      b.orb([side*34,-12,27],[7,7,6],navy)
      b.orb([side*34,-12,31],[4.9,4.9,5],0xffffb2,light)
      beam(root,side*34,-12,37,43,43,0xffff88,.73,true)
      const down=beam(root,side*29,-94,3,125,87,0x61fff4,.36)
      down.rotation.z=-PI/2
      b.rod([0,11,51],[side*10,0,51],2.8,0xbbffff,light)
    }
    b.rod([0,11,51],[0,-9,51],3.9,0xbfffff,light)
    b.mesh(root)
    beam(root,0,-10,-48,239,217,0x33e6c3,.35,true)
    return root
  }
  const home=pod()


  // A school behind the wreck and suspended silt crossing in front of it.
  const fry=new Batch()
  fry.orb([0,0,0],[11,4,3],0x10354d,wet,7)
  fry.grid(1,1,(u,v)=>[-7-u*9,(v-.5)*(2+u*10),0,0x133950])
  const shoal=new T.InstancedMesh(fry.geo(),new T.MeshBasicMaterial({color:0x0a3449,side:T.DoubleSide}),47)
  shoal.frustumCulled=false
  scene.add(shoal)
  const prop=new T.Object3D()
  const points=new T.BufferGeometry()
  points.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:950*3},()=>R()),3))
  const silt=new T.Points(points,new T.ShaderMaterial({
    uniforms:{...common,scale:{value:renderer.domElement.height/720}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float t,scale; varying float fade;
      void main(){
        float z=position.z;
        vec3 p=vec3((position.x-.5)*1900.+sin(t*.65+position.y*79.)*16.,
          (fract(position.y+t*.013*(.6+z))-.5)*1150.,z*978.-690.);
        fade=(.17+.15*sin(t*1.5+position.y*69.))*(.38+.75*z);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize=(1.1+z*z*3.4)*scale;
      }`,
    fragmentShader:`varying float fade;
      void main(){ gl_FragColor=vec4(.6,.95,1.,fade*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5)))); }`
  }))
  silt.frustumCulled=false
  scene.add(silt)
  for(const g of shapes.values())if(g!==plane)g.dispose()
  shapes.clear()
  colors.clear()
  function place(g,x,y,z){
    const k=1-z/D
    g.position.set((x-640)*k+cam.position.x*(1-k),(360-y)*k+cam.position.y*(1-k),z)
    g.lookAt(cam.position)
    g.scale.setScalar(k)
  }
  function draw(s,view,c){
    const t=s.t
    clock.value=t
    const [a,b]=s.divers.length>2?[s.divers[view.me],s.divers[view.me]]:s.divers
    const ox=(a.x+b.x-1280)*.045+sin(t*.21)*8,oy=(426-a.y-b.y)*.04+cos(t*.33)*5
    cam.position.set(ox,oy,D)
    cam.setViewOffset(1280,720,-ox,oy,1280,720)
    place(home,640,142+sin(t)*2,226)
    for(let i=0;i<shoal.count;i++){
      const j=i%3,s=j===1?-1:1
      prop.position.set(s*(((t*(38+j*10)+870*j+sin(i*4)*114+i*4)%2390)-1140),
        266-107*j+sin(i*17)*43+cos(t*2+i)*7,-492-j*170+sin(i*54)*80)
      prop.rotation.set(0,sin(t*4+i)*.51,.11*cos(t+i))
      prop.scale.set(s*(.82+.42*sin(i*63)),.9,1)
      prop.updateMatrix()
      shoal.setMatrixAt(i,prop.matrix)
    }
    shoal.instanceMatrix.needsUpdate=true
    chests.forEach(({root,box},i)=>{
      const p=s.loot[i]
      root.visible=!!p
      if(!p)return
      place(root,p.x,p.y+3*sin(t*2+p.x),386)
      box.rotation.set(.19+.04*cos(t+p.x),.36*sin(t*.9+p.x),.04*sin(t+p.y))
    })
    sharks.forEach(({root,pivot,shark,bend},i)=>{
      const p=s.sharks[i]
      root.visible=!!p
      if(!p)return
      const lock=p.mode==='lock',rush=p.mode==='strike',d=p.d
      const vx=lock?p.tx-p.x:p.vx,vy=lock?p.ty-p.y:p.vy
      place(root,p.x,p.y,464)
      pivot.rotation.z=p.mode==='stun'?.16*sin(t*4):atan2(-vy,abs(vx))*d
      shark.scale.x=d
      shark.rotation.set(.1+.08*sin(t*2),-d*(.31+.09*cos(t*2)),.02*sin(t*3))
      bend.uniforms.beat.value=t*(rush?13:lock?8:4.5)+i*11
    })
    divers.forEach(({root,pivot,suit,lamp,legs,bag},i)=>{
      const p=s.divers[i]
      root.visible=!!p
      if(!p)return
      const d=p.d
      place(root,p.x,p.y+sin(t*3+i)*1.8,555+i*5)
      pivot.rotation.z=p.down?1.12:.03*sin(t*3+i)-d*clamp(p.vy*.0026,-.77,.77)
      suit.scale.x=d
      suit.rotation.set(.12,-d*.24,0)
      lamp.visible=!p.down
      legs.forEach((leg,j)=>{leg.rotation.z=(j?1:-1)*(.18+.26*sin(t*(p.down?1:8)+i*2))})
      bag.visible=p.bag
      bag.position.set(-d*23,-35,4)
      bag.rotation.set(.16,d*.4,-pivot.rotation.z*.66+.16*cos(t*4))
    })
    renderer.render(scene,cam)
    diveSignals(c,s,view)
    hud(c,s,view)
  }
  return {scene,draw,dispose(){waterTex.dispose()}}
}

function hud(c,s,view){
  const t=s.t,team=s.divers.length>2
  c.save()
  c.lineCap='round'
  c.lineJoin='round'
  circle(c,640,142,82,'#39fff307','#7bfff377',1.5)
  const flash=1-(t-s.flare)*1.7
  if(flash>0){
    c.globalAlpha=flash
    circle(c,640,142,132-63*flash,null,gold,2)
    c.globalAlpha=1
  }
  for(const p of s.loot){
    for(let j=0;j<7;j++){
      const n=(t*.49+j*.37+p.y)%1
      const x=p.x+33*sin(j*526+p.x),y=p.y-10-n*69
      const r=(1.5+sin(n*PI)*2.5)*(.65+.35*cos(j*17+t*4))
      c.globalAlpha=sin(n*PI)
      line(c,x-r,y,x+r,y,'#fff498',1.5)
      line(c,x,y-r*1.5,x,y+r*1.5,'#fffccb',1.5)
    }
    c.globalAlpha=1
  }
  for(const p of s.lures){
    const col=team?suitColors[p.i]:p.i?rose:aqua
    for(let i=0;i<3;i++){
      const f=(3.1-p.life+i/3)%1
      c.globalAlpha=(1-f)*.9
      circle(c,p.x,p.y,14+95*f,null,col,3)
    }
    c.globalAlpha=1
    circle(c,p.x,p.y,11,ink,col,2)
    circle(c,p.x,p.y,5,col)
  }
  for(const h of s.sharks){
    if(h.mode==='lock'){
      const angle=atan2(h.ty-h.y,h.tx-h.x), col=h.mark?gold:'#ff3c5b'
      c.setLineDash([10,8])
      line(c,h.x,h.y,h.x+cos(angle)*420,h.y+sin(angle)*420,col,3)
      c.setLineDash([])
      circle(c,h.tx,h.ty,35+10*h.wait,null,col,3)
      circle(c,h.x,h.y-58,15,col)
      label(c,'!',h.x,h.y-57,22)
    }
    if(h.mode==='strike'||h.mode==='lock')glow(c,h.x,h.y,86,'#ff173b80')
  }
  s.divers.forEach((p,i)=>{
    const col=team?suitColors[i]:i?rose:aqua
    for(let j=0;j<6;j++){
      const n=(t*.85+j*.18)%1
      c.globalAlpha=.67*(1-n)
      circle(c,p.x-(17+24*n)*p.d+sin(t*4+j)*8,p.y-13-n*66,1.4+n*3,'#adefff28','#d9ffff',1.15)
    }
    c.globalAlpha=1
    if(p.blink||p.safe)circle(c,p.x,p.y,44+sin(t*9)*3,null,p.safe?col:gold,2)
    if(p.dash){
      const ang=atan2(p.dy,p.dx)
      for(let k=-1;k<=1;k++){
        const x=p.x-k*11*sin(ang),y=p.y+k*11*cos(ang)
        line(c,x-38*cos(ang),y-38*sin(ang),x-94*cos(ang),y-94*sin(ang),col,3)
      }
    }
    if(!team && p.down){
      rect(c,p.x-49,p.y-59,98,24,'#54162e',10)
      label(c,'+  SAVE  '+Math.ceil(p.down),p.x,p.y-47,14,'#ffb5b9')
    }else if(!team){
      rect(c,p.x-17,p.y-56,34,19,ink,8)
      label(c,i?(s.solo?'AI':'P2'):'P1',p.x,p.y-46,13,col)
    }
    if(team && i!==view.me)return
    const x=!team&&i?1022:22
    rect(c,x,666,236,38,'#031326df',16)
    label(c,team?'P'+(i+1):i?(s.solo?'AI':'P2'):'P1',x+26,685,16,col)
    for(let j=0;j<2;j++){
      const cd=j?p.boost:p.sonar,u=x+49+j*93
      label(c,j?'DASH':'SONAR',u,679,12,cd?'#9bbccc':'#f3faff','left')
      if(cd)label(c,Math.ceil(cd)+'s',u+75,679,12,col,'right')
      rect(c,u,689,75,5,'#273f55',3)
      rect(c,u,689,75*(1-cd/(j?2.7:7.5)),5,col,3)
    }
  })
  if(team)teamHud(c,s,view)
  const air=s.air<15?rose:aqua
  rect(c,22,18,277,46,'#031326e3',19)
  rect(c,35,30,30,22,'#e4a635',6)
  rect(c,37,32,26,18,'#753821',4)
  for(const x of [40,57])rect(c,x,31,3,20,gold,1)
  rect(c,35,38,30,3,gold,1)
  rect(c,46,37,8,8,'#fff1a7',1)
  circle(c,50,40,1.55,ink)
  label(c,s.n+' / '+s.divers.length*6,79,41,19,gold,'left')
  line(c,153,29,153,53,'#458398')
  label(c,'AIR',171,34,12,'#efffff','left')
  label(c,Math.ceil(s.air)+'s',277,35,16,air,'right')
  rect(c,172,47,106,6,'#284565',3)
  if(s.air>0)rect(c,172,47,106*s.air/75,6,air,3)
  c.restore()
}
