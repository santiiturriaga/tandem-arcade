import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { row, overlay, ringOffset, ringX, ringBurst } from '../games/powder.js'
import { TAU, clamp, mix, rng, label, rect } from '../lib/kit.js'

const {PI,sin,cos,abs,pow}=Math
const WIDTH=6.94,STEP=18,LOOP=8
const center=u=>3.05*sin(u*TAU/LOOP)
const lane=['#27efff','#ff6c8b'],edge=['#008ab8','#e92257'],deep=['#026193','#a11d50']
const ink='#112349',steel='#385279',frost='#f8fbff'
const mod=(x,n)=>(x%n+n)%n
function texture(T,w,h,draw){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  draw(a.getContext('2d'))
  const t=new T.CanvasTexture(a)
  t.colorSpace=T.SRGBColorSpace
  return t
}

// Build static pieces and articulated parts separately. Repeated shapes share
// their source geometry and are baked into a single mesh per rigid assembly.
function builder(T){
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,9),stone=new T.DodecahedronGeometry(1)
  const shapes=new Map(),rgb=new T.Color(),V=new T.Vector3(),Q=new T.Quaternion()
  const m=new T.Matrix4(),up=new T.Vector3(0,1,0),e=new T.Euler()
  const lit=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:11,specular:0x080b13})
  const flat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  let pts=[],cols=[]
  function vertex(v){pts.push(...v);cols.push(rgb.r,rgb.g,rgb.b)}
  function face(color,a,b,c,d){
    rgb.set(color);vertex(a);vertex(b);vertex(c)
    if(d){vertex(a);vertex(c);vertex(d)}
  }
  function solid(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    rgb.set(color)
    if(rx?.isQuaternion)Q.copy(rx)
    else Q.setFromEuler(e.set(rx,ry,rz,'YXZ'))
    m.compose(new T.Vector3(x,y,z),Q,new T.Vector3(w,h,d))
    const p=g.attributes.position,n=g.index?.count||p.count
    for(let j=0;j<n;j++){
      V.fromBufferAttribute(p,g.index?g.index.getX(j):j).applyMatrix4(m)
      pts.push(V.x,V.y,V.z);cols.push(rgb.r,rgb.g,rgb.b)
    }
  }
  const box=(color,...a)=>solid(cube,color,...a)
  const oval=(color,...a)=>solid(ball,color,...a)
  const rock=(color,...a)=>solid(stone,color,...a)
  function round(color,x,y,z,w,h,d,r,...rest){
    const key=[w,h,d,r].join('/')
    if(!shapes.has(key))shapes.set(key,new RoundedBoxGeometry(w,h,d,1,r))
    solid(shapes.get(key),color,x,y,z,1,1,1,...rest)
  }
  function pole(color,a,b,r,n=7,ratio=1){
    const key='b'+n+'/'+ratio
    if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(ratio,1,1,n))
    V.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=V.length()
    Q.setFromUnitVectors(up,V.normalize())
    solid(shapes.get(key),color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,Q)
  }
  function mesh(parent,material=lit){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    g.computeVertexNormals()
    const o=new T.Mesh(g,material)
    parent.add(o)
    pts=[];cols=[]
    return o
  }
  return {box,round,oval,rock,face,pole,mesh,flat,lit}
}

// The sky is evaluated by view direction so the sun stays put as the camera
// banks. Three separate ridges use eroded height fields with lengthwise folds.
function alpine(T,scene,b,r){
  const sky=new T.Mesh(new T.SphereGeometry(470,40,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 ray;
      float hash(vec2 p){return fract(sin(dot(p,vec2(95.37,78.26)))*4237.28);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=d.y;
        vec3 color=mix(vec3(1.,.52,.43),vec3(.29,.47,.86),smoothstep(.04,.25,h));
        color=mix(color,vec3(.025,.18,.53),smoothstep(.16,.39,h));
        vec2 p=d.xy*vec2(6.,63.);
        float cloud=noise(p)*.54+noise(p*2.37)*.28+noise(p*5.81)*.18;
        color=mix(color,vec3(1.,.82,.78),smoothstep(.5,.79,cloud)*.7);
        float sun=distance(d,normalize(vec3(.366,.226,-1.)));
        color+=vec3(1.,.36,.08)*.38*exp(-sun*3.4);
        color+=vec3(1.,.58,.11)*.62*exp(-sun*12.);
        color=mix(color,vec3(1.,.985,.815),1.-smoothstep(.044,.046,sun));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=-10;scene.add(sky)
  const sun=new T.Vector3(.67,.53,-.3).normalize(),p=new T.Vector3(),q=new T.Vector3()
  const peaks=[
    [[-1.45,25],[-.89,45],[-.43,29],[-.25,22],[-.08,11],[.02,24],[.09,15],[.165,30],[.295,12],[.34,10],[.59,38],[.86,50],[1.45,37]],
    [[-1.45,35],[-.85,27],[-.61,41],[-.43,21],[-.33,48],[-.12,12],[.03,6],[.15,7],[.4,12],[.64,33],[.85,37],[1.45,36]],
    [[-1.45,23],[-.89,26],[-.7,17],[-.57,16],[-.26,2],[-.09,7],[.08,-1],[.33,5],[.46,3],[.77,17],[1.45,30]]
  ]
  const color=new T.Color(),cool=new T.Color(),warm=new T.Color()
  const mountainMat=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})
  for(let level=0;level<3;level++){
    const distance=[264,181,122][level],ridge=peaks[level]
    const profile=x=>{
      const j=clamp(ridge.findIndex(a=>x<a[0]),1,ridge.length-1)
      const a=ridge[j-1],p=ridge[j]
      return mix(a[1],p[1],(x-a[0])/(p[0]-a[0]))
    }
    const count=209,steps=19
    const prev=[]
    const mist=new T.Color(['#f9cad4','#ecc6db','#c4dced'][level])
    const tri=(a,b1,c)=>{
      p.set(b1[0]-a[0],b1[1]-a[1],b1[2]-a[2])
      q.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
      p.cross(q).normalize();if(p.y<0)p.negate()
      const L=clamp((p.dot(sun)+.13)*1.6,0,1)
      const snow=p.y>.34+r()*.12||a[1]/distance>.184
      cool.set(snow?'#849cda':'#354c84');warm.set(snow?'#fff3dd':'#ba8a96')
      const haze=clamp([.49,.13,.15][level]+.66*clamp(1-a[1]/distance*8,0,1),0,.95)
      color.copy(cool).lerp(warm,L).lerp(mist,haze)
      b.face(color,a,b1,c)
    }
    for(let j=0;j<=steps;j++){
      const t=j/steps,current=[]
      for(let i=0;i<=count;i++){
        const u=(i/count-.5)*2.46
        const x=u+.028*t*sin(18*u)+.019*t*sin(4*u+4*t)
        const corrugation=sin(54*u+level)*1.3+sin(127*u+1.2)*.86+sin(203*u-4*t)*.58
        const h=profile(u)+corrugation*(.45+t)+1.18*(r()-.5)
        const v=[x*distance,(h-t*(h*.61+25))*.0059*distance,-distance+distance*(t*.25+.022*sin(20*u)+.007*sin(130*u))]
        current.push(v)
        if(j&&i){
          tri(prev[i-1],prev[i],v)
          tri(prev[i-1],v,current[i-1])
        }
      }
      prev.splice(0,prev.length,...current)
    }
    b.mesh(scene,mountainMat)
  }
}

function pistes(T,scene,b,r){
  const {pole,face,box}=b,tiles=[]
  const hash=(x,z)=>.45*sin(x*1.8+sin(z*.73))+.38*sin(z*1.33+.7*x)+.17*cos(z*2.44)
  const bank=(x,z)=>Math.max(0,abs(x)-7.43)*(.32+.09*sin(.23*z))+.08*hash(x,z)
  // Use the same curved cross-sections for the racing surface, shoulders,
  // lift towers and safety net. Each tile wraps once it has passed the camera.
  for(let k=0;k<LOOP;k++){
    const tile=new T.Group();scene.add(tile);tiles.push(tile)
    const P=(x,y,z)=>[center(k-z/STEP)+x,y,z]
    const trees=[]
    for(const s of [-1,1])for(let i=0;i<20;i++){
      const z=-STEP*(i+r()*.78)/20
      const x=s*(i%3?13+r()*16:9+r()*2.7)
      if(k%4===2&&x>0&&x<19&&z<-3&&z>-16)continue
      const h=(3.4+r()*5.8)*(abs(x)<12?.89:1)
      trees.push({x,z,h})
    }
    const piste=texture(T,640,768,c=>{
      const g=c.createLinearGradient(0,0,640,0)
      for(const [t,col] of [[0,'#a1bfdc'],[.09,'#d1e2ff'],[.22,'#ecf5ff'],[.47,'#f8f8ff'],[.79,'#fff6ee'],[1,'#bbcee4']])g.addColorStop(t,col)
      rect(c,0,0,640,768,g)
      for(let j=0;j<3500;j++){
        const x=r()*640,z=r()*768
        rect(c,x,z,r()*1.2+1,1+r()**6*32,j%2?'#729ddd28':'#ffffffbb')
      }
      for(let j=0;j<8;j++){
        const x=r()*640
        c.beginPath()
        for(let n=0;n<90;n++)c.lineTo(x+14*sin(n*TAU/89+j),n*8.65)
        c.lineWidth=1+r()*2;c.strokeStyle='#82acda30';c.stroke()
      }
      for(const x of [36,604]){
        rect(c,x-2.5,0,5,768,'#85bae8bb')
        rect(c,x+6,0,2,768,'#e9faff')
      }
      // Dappled blue shadows cross the corduroy from the sunlit treeline.
      for(const {x,z,h} of trees)if(x>0&&x<13){
        const xx=320+40*x,yy=768+z*768/STEP
        c.beginPath();c.moveTo(xx,yy)
        for(const s of [-1,1])for(let i=0;i<=18;i++){
          const u=s<0?i/18:1-i/18
          c.lineTo(xx-h*41*u,yy+h*19*u+s*h*(1-u)*(.8+r()*6))
        }
        c.closePath();c.fillStyle='#597bd137';c.fill()
      }
    })
    const ribbon=[],uv=[],index=[]
    for(let j=0;j<=18;j++){
      const z=-j
      for(const s of [-1,1]){
        ribbon.push(...P(8*s,0,z));uv.push((s+1)*.5,j/18)
        if(j<18){
          const x=[7.75,8.65,10,12,15,19,24,31,46,85]
          const B=(u,v)=>P(u*s,bank(u*s,v)-(u<8?.18:0),v)
          for(let n=1;n<x.length;n++){
            const a=x[n-1],d=x[n]
            face(n<4?'#d7e5fd':'#dfe9ff',B(a,z),B(d,z),B(d,z-1))
            face(n<5?'#c9e0f9':'#ecf4ff',B(d,z-1),B(a,z-1),B(a,z))
          }
        }
      }
      if(j<18){const a=j*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(ribbon,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
    tile.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:piste})))
    for(const {x,z,h} of trees){
      const y=bank(x,z)-.32,base=center(k-z/STEP)+x
      const N=abs(x)<13?10:7,tiers=N===10?6:4
      const green=r()<.4?'#204963':'#0c3643'
      pole('#374668',[base,y,z],[base,y+h*.67,z],h*.024,5,.48)
      for(let j=0;j<tiers;j++){
        const t=j/(tiers-1),a0=j*1.25
        const R=h*(.188-.117*t)*(.86+r()*.29),low=y+h*(.13+t*.68),top=low+h*(.31-.08*t)
        const crown=[base,top,z]
        const V=(a,v,l)=>[base+cos(a)*v*R,low+l*R,z+sin(a)*v*R]
        for(let n=0;n<N;n++){
          const a=a0+n*TAU/N,A=a+TAU/N,C=a+PI/N
          const left=V(a,.74,.19),right=V(A,.74,.19),tip=V(C,.94+r()*.2,-r()*.16)
          const deep=V(C,1.03,-.37)
          face(green,left,deep,right,crown)
          face('#225569',left,tip,deep)
          face('#26627a',right,deep,tip)
          if(j===0&&n%2===0)continue
          const white=j>2?'#fffbfb':'#cbe4fa'
          face(white,left,tip,crown)
          face('#aacce9',tip,right,crown)
        }
      }
    }
    // Alternating slalom mesh, timber posts and top ropes.
    for(const side of [-1,1])for(let j=0;j<6;j++){
      const z=-j*3,x=7.64*side
      const A=(u,y)=>P(x,y,z-u)
      pole(ink,A(0,0),A(0,1.05),.049,5)
      pole('#ff473c',A(0,.85),A(0,1.1),.063,5)
      for(const y of [.13,.49,.86])pole('#df4252',A(0,y),A(3,y),.025,4)
      for(let f=0;f<6;f++)for(const s of [-1,1]){
        const start=A(f*.5,.13),end=A((f+1)*.5,.86)
        if(s<0){start[1]=.86;end[1]=.13}
        pole('#ff7861',start,end,.012,3)
      }
      face(j%2?'#ea4151':'#fff4ed',A(.02,.52),A(2.99,.52),A(2.99,.86),A(.02,.86))
    }
    if(k%4===2){
      const x=14+center(k+.5),y=1.72,z=-9
      box('#793c3b',x,y,z,6.8,4.3,7.2)
      for(let j=0;j<9;j++)box('#ae5a40',x,y+.34*j-1.1,z+3.62,6.8,.29,.1)
      for(const s of [-1,1]){
        box('#482743',x+s*1.87,y+3.13,z,4.3,.43,8,0,0,-s*.48)
        box('#e9f4ff',x+s*1.87,y+3.52,z,4.54,.44,8.1,0,0,-s*.48)
        box(ink,x+s*1.89,y+1,z+3.71,1.42,1.37,.16)
        box('#ffbb57',x+s*1.89,y+1,z+3.84,1.2,1.09,.16)
        box('#753d37',x+s*1.89,y+1,z+3.95,.13,1.14,.1)
        box('#ffbc68',x-3.46,y+1,z+s*1.65,.18,1.06,1.38)
      }
      face('#773e30',[x-3.4,y+2.15,z+3.6],[x,y+4.07,z+3.6],[x+3.4,y+2.15,z+3.6])
      box('#713848',x+1.77,y+4,z-.6,.77,2.62,.84)
    }
    b.mesh(tile)
  }
  return d=>tiles.forEach((tile,i)=>{
    tile.position.z=-(mod(i-d+1.55,LOOP)-1.55)*STEP
  })
}

function cableway(T,scene,b){
  const {box,pole,round}=b
  const lift=new T.Group();scene.add(lift)
  const y=x=>7.28+.0058*x*x
  for(let i=-33;i<33;i+=2)for(const j of [0,.16]){
    pole('#243051',[i,y(i)+j,0],[i+2,y(i+2)+j,0],.038,4)
  }
  for(const x of [-16,16]){
    pole(steel,[x,0,0],[x,y(x)+.25,0],.29,8,.68)
    box(ink,x,y(x),0,3,.16,.43)
    for(const v of [-1,1])pole(steel,[x,y(x)-1.4,0],[x+v*1.33,y(x),0],.083)
  }
  b.mesh(lift)
  const cars=[]
  for(let i=0;i<6;i++){
    const color=i%2?'#ee3146':'#ffa120'
    pole(ink,[0,0,0],[0,-.76,0],.07)
    round(ink,0,-1.65,0,2.02,1.84,1.49,.38)
    round(color,0,-1.7,0,1.98,1.81,1.53,.36)
    round(ink,0,-1.42,0,2.05,.98,1.58,.17)
    for(const s of [-1,1]){
      round('#31577c',s*.46,-1.41,.82,.8,.78,.051,.02)
      box('#b5e6f7',s*.46-.19,-1.36,.855,.115,.64,.04,0,0,-.48)
      box('#fef1c5',s*.71,-2.1,.77,.36,.12,.05)
    }
    round(frost,0,-.77,0,1.94,.2,1.43,.1)
    cars.push(b.mesh(lift))
  }
  return (s,t)=>{
    const cycle=mod(1.8-s.d+1,5)-1
    lift.position.set(center(s.d+cycle),0,-cycle*STEP)
    cars.forEach((car,i)=>{
      const x=mod(i*10.5+t*2.02+5,63)-31.5
      car.position.set(x,y(x),0);car.rotation.z=sin(t*1.35+i)*.04
    })
  }
}

function course(T,scene,b,seed){
  const {box,face,pole,rock}=b
  const gates=[]
  const shade=new T.MeshBasicMaterial({color:'#456eab',transparent:true,opacity:.35,depthWrite:false})
  for(let i=0;i<2;i++){
    const a=.235*WIDTH
    for(const v of [-1,1]){
      const x=v*a
      pole(ink,[x,0,0],[x,2.06,0],.066)
      pole(frost,[x,.12,0],[x,1.8,0],.047)
      pole(edge[i],[x,0,0],[x,.36,0],.095)
      pole(lane[i],[x,1.95,0],[x,2.13,0],.092)
      const p=(u,y)=>[x-u*v,y-u*.28,sin(u*6)*.105]
      for(let j=0;j<5;j++){
        const x0=j*.13,x1=x0+.13
        for(const [color,y0,y1] of [[deep[i],.89,1.09],[edge[i],1.09,1.5],[lane[i],1.5,1.81],[frost,1.81,1.87],[edge[i],1.87,1.95]]){
          face(color,p(x0,y0),p(x1,y0),p(x1,y1),p(x0,y1))
        }
      }
      pole('#738fb8',[x,.019,0],[x-1.5,.019,.66],.016,4)
    }
    box(edge[i],0,.022,0,2*a,.039,.33)
    box(lane[i],0,.046,-.04,2*a,.025,.14)
    for(const s of [-1,1])for(let j=0;j<2;j++){
      box(j?lane[i]:deep[i],s*.23,.035,.71+j*.5,.61,.04,.18,0,-s*.57)
    }
    gates.push(b.mesh(scene,b.flat))
  }
  const length=3.42,H=.74,R=.29*WIDTH
  for(const side of [-1,1]){
    face('#d85c28',[side*R,0,0],[side*R,H,0],[side*R,0,length])
    pole('#bd5822',[side*R,H,0],[side*R,.04,length],.105)
    for(let j=0;j<6;j++){
      const z=j*.55
      pole(j%2?'#fff2b1':'#ff6641',[R*side,H*(1-z/length)+.06,z],[R*side,H*(1-(z+.55)/length)+.06,z+.55],.084)
    }
  }
  face('#ffad13',[-R,H,0],[R,H,0],[R,.03,length],[-R,.03,length])
  face('#c95724',[-R,H,0],[R,H,0],[R,0,0],[-R,0,0])
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const P=(u,z)=>[s*u,H+.062-(z+j*.92)*.21,z+j*.92]
    face('#fffceb',P(0,.28),P(.83,.79),P(.83,1.1),P(0,.59))
  }
  const ramp=b.mesh(scene,b.flat)
  const hoops=[0,1].map(i=>{
    const pt=(j,r,z=0)=>[r*cos(j*TAU/40),r*sin(j*TAU/40),z]
    for(let j=0;j<40;j++){
      pole(deep[i],pt(j,1.36),pt(j+1,1.36),.125)
      pole(j%5===0?'#ffdc4d':lane[i],pt(j,1.36,.105),pt(j+1,1.36,.105),.085)
      if(j%5===0)rock('#fff5ab',...pt(j,1.36,.19),.106,.106,.106)
    }
    return b.mesh(scene,b.flat)
  })
  rock('#364868',0,.18,0,1.43,.86,.94,0,.72)
  rock('#657698',-.55,.19,.21,.86,.62,.72,0,1)
  rock('#e3f4ff',.03,.58,.02,1.23,.59,.95,0,.53)
  rock('#e64f32',0,.49,.92,.41,.45,.12)
  box(frost,0,.54,1.05,.082,.26,.02)
  box(frost,0,.31,1.05,.082,.086,.02)
  const hazard=b.mesh(scene)
  const types=[gates,[ramp,ramp],[hazard,hazard]]
  const objs=[]
  for(let n=1;n<=30;n++){
    const m=row(seed,n)
    for(let i=0;i<2;i++){
      const obj=types[m.kind][i].clone()
      scene.add(obj);obj.position.x=center(n)+(i?m.right:m.left)*WIDTH
      if(m.kind===2){
        const shadow=new T.Mesh(new T.CircleGeometry(1,15),shade)
        shadow.rotation.x=-PI/2;shadow.scale.set(1.7,1,1)
        obj.add(shadow);shadow.position.set(-.44,.012,.12)
      }
      objs.push({obj,n,kind:m.kind})
    }
  }
  for(const proto of [...gates,ramp,hazard])scene.remove(proto)
  for(const s of [-1,1])pole('#d52a4d',[7.29*s,0,0],[7.29*s,4.28,0],.17)
  for(let u=0;u<31;u++)for(let j=0;j<3;j++)box((u+j)%2?ink:frost,(u-15)*.47,3.1+j*.47,0,.47,.47,.15)
  const finish=b.mesh(scene)
  return s=>{
    const n=3+4*Math.max(0,Math.ceil((s.d-3-ringOffset)/4))
    const m=row(seed,n),gap=n+ringOffset-s.d
    for(const [i,h] of hoops.entries()){
      h.visible=n<=30&&gap<2.6
      h.position.set(center(n+ringOffset)+ringX(m,i)*WIDTH,3.85,-STEP*gap)
      h.rotation.z=s.t*(i?.48:-.48)
    }
    for(const {obj,n,kind} of objs){
      const d=n-s.d
      obj.visible=d>-.38&&d<5.4
      if(!obj.visible)continue
      obj.position.z=-STEP*d
      obj.position.y=Math.min(0,d)*(kind===0?12:6.3)
    }
    finish.position.set(center(30.43),0,(s.d-30.43)*STEP)
  }
}

function athlete(T,scene,b,i){
  const {box,face,oval,round,pole,mesh}=b
  const base=new T.Group(),body=new T.Group(),arms=[],boots=[]
  scene.add(base);base.add(body)
  const color=lane[i],dark=edge[i],coat=deep[i],side=i?-1:1
  // Cambered snowboard with a steel laminate and lifted tips.
  const strip=(k,s,y=0)=>{
    const u=k/16
    return [1.06*u,y+.073+.15*pow(abs(u),10),s*(.19+.042*u*u)*Math.sqrt(1-pow(u,14))]
  }
  for(let j=-16;j<16;j++){
    const col=abs(j)>11?ink:abs(j)===10?frost:abs(j)===9?'#ffbb34':dark
    face(col,strip(j,1),strip(j,-1),strip(j+1,-1),strip(j+1,1))
    face('#202b49',strip(j,1,-.066),strip(j,-1,-.066),strip(j+1,-1,-.066),strip(j+1,1,-.066))
    for(const v of [-1,1])face(v>0?color:ink,strip(j,v),strip(j,v,-.066),strip(j+1,v,-.066),strip(j+1,v))
  }
  for(const v of [-1,1]){
    const x=v*.384
    round(ink,x,.142,0,.286,.14,.425,.04,0,-v*.21)
    round(steel,x,.237,0,.22,.25,.36,.06,0,-v*.21)
    round('#f9fdff',x,.263,.157,.248,.074,.115,.027)
    box(color,x,.31,.156,.22,.037,.065)
  }
  mesh(base)
  for(const v of [-1,1]){
    const foot=[v*.384,.26,0],knee=[v*.362,.55,-.133],hip=[v*.122,.78,0]
    pole(ink,foot,knee,.137,9,1.1)
    pole(steel,[foot[0],.33,-.03],[foot[0],.38,-.054],.143,9)
    pole('#1f3156',knee,hip,.16,10,1.1)
    oval('#162843',...knee,.162,.154,.152)
    round('#406393',v*.31,.56,.005,.156,.093,.037,.017)
    const leg=mesh(base);boots.push(leg)
  }
  // Technical snowsuit, quilted seams, scarf, backpack and race bib.
  round(coat,0,.28,0,.673,.65,.49,.154)
  for(let j=0;j<3;j++)round(j?color:dark,0,.09+.165*j,0,.695+j*.027,.22,.548,.102)
  round(ink,0,.054,0,.685,.094,.524,.044)
  round(dark,0,.562,-.034,.748,.272,.575,.129)
  for(const v of [-1,1]){
    pole(ink,[v*.21,.15,.23],[v*.29,.6,.18],.057,8)
    box(frost,v*.26,.36,.273,.068,.08,.024)
    const a=[v*.31,.517,0],el=[v*.63,.358,.019],f=[v*.863,.376,-.078]
    pole(dark,a,el,.144,10,.87)
    oval(color,...a,.186,.16,.177)
    oval(dark,...el,.143,.139,.143)
    pole(color,el,f,.129,10,.75)
    pole(frost,[v*.715,.366,-.017],[v*.771,.37,-.035],.124,9)
    oval(ink,...f,.134,.122,.125)
    oval(steel,v*.848,.46,-.115,.075,.077,.066)
    const arm=mesh(body);arms.push(arm)
  }
  round('#111e39',0,.306,.269,.467,.519,.24,.106)
  round('#294673',0,.3,.357,.39,.405,.125,.061)
  round(color,0,.353,.419,.29,.248,.037,.017)
  if(!i){
    box(ink,0,.353,.442,.057,.174,.014)
    box(ink,-.039,.402,.442,.094,.043,.014,0,0,.48)
  }else{
    for(const y of [.277,.353,.43])box(ink,0,y,.442,.147,.033,.014)
    for(const v of [-1,1])box(ink,.055*v,.353+v*.041,.442,.036,.086,.014)
  }
  box('#ffb32d',0,.156,.419,.22,.054,.036)
  round('#f59519',0,.707,-.032,.707,.181,.662,.086)
  oval('#ffc846',0,.776,-.036,.352,.128,.335)
  mesh(body)
  const head=new T.Group();body.add(head);head.position.set(0,1.043,-.076)
  oval(ink,0,-.021,0,.387,.352,.376)
  oval(dark,0,.056,0,.412,.362,.393)
  oval(color,0,.095,0,.408,.343,.39)
  // Helmet stripe, ear guards and mirrored amber lens.
  for(let n=0;n<13;n++){
    const P=(a,u)=>[u,.095+.343*cos(a),.392*sin(a)]
    const a=n*.155-.8,d=a+.155
    face(frost,P(a,-.043),P(a,.043),P(d,.043),P(d,-.043))
  }
  for(const v of [-1,1]){
    oval(ink,.37*v,-.063,.036,.079,.178,.152)
    oval(dark,.41*v,-.066,.048,.045,.12,.105)
    round(ink,v*.382,.058,-.034,.093,.14,.406,.042,0,v*.08)
    box('#ffe992',v*.431,.075,-.023,.018,.042,.103)
  }
  round(ink,0,.018,-.301,.747,.304,.247,.114)
  round('#e85b35',0,.018,-.357,.68,.24,.18,.088)
  round('#ffb733',0,.059,-.389,.615,.13,.145,.064)
  box('#fffadb',.094,.078,-.468,.068,.112,.015,0,0,-.54)
  round('#233357',0,.185,-.296,.792,.091,.264,.043,.16)
  round(color,0,.215,-.295,.727,.078,.24,.037,.16)
  mesh(head,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x45405b,shininess:34}))
  // Two hinged segments of the windblown scarf.
  round('#ffac2d',0,0,.212,.153,.066,.493,.03)
  box('#ff6525',0,0,.319,.154,.071,.086)
  const scarf=mesh(body)
  scarf.position.set(-side*.242,.718,.078)
  const ao=texture(T,96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#132b65c9');g.addColorStop(.56,'#395b9e89');g.addColorStop(1,'#4264ab00')
    rect(c,0,0,96,96,g)
  })
  const shadow=new T.Mesh(new T.PlaneGeometry(2.92,1.57),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}))
  shadow.rotation.x=-PI/2;scene.add(shadow)
  return (s,t,x,z,launch)=>{
    const p=s.p[i],flying=p.h>0,turn=clamp(p.v/1.31,-1,1)
    const lift=p.h*.0146+launch
    const crouch=.15*clamp(p.land/.26,0,1)+.041*abs(turn)+(flying?.139:.026+.019*sin(t*7+i))
    const rotation=side*.48-turn*.37+side*TAU*p.spin
    base.position.set(x,lift+.02,z)
    base.rotation.set((flying?-.091*sin(t*8):-.054*turn),rotation,
      flying?side*.27*sin(t*4)+turn*.17:turn*-.095,'YXZ')
    boots.forEach(leg=>{leg.scale.y=1-crouch;leg.position.y=crouch*.22})
    body.position.set(0,.741-crouch,.025)
    body.rotation.set(-.164-.16*abs(turn),-.33*side,-turn*.27+(p.stun?.29*sin(t*23):0),'YXZ')
    head.rotation.y=turn*.43-side*.41
    head.rotation.z=.13*turn
    arms.forEach((arm,j)=>{
      arm.rotation.z=(j?1:-1)*(flying?.42+.1*cos(t*10+i):-.15+.06*cos(t*5+i))-.17*turn
      arm.rotation.y=(j?1:-1)*(.16+.14*sin(4*t+i))
    })
    scarf.rotation.set(.16+.21*sin(t*13+i),-.92*side+.29*cos(t*7+i),-.23)
    shadow.position.set(x-.37-lift*.38,.024,z+.235+lift*.19)
    shadow.rotation.z=-rotation
    shadow.material.opacity=.93-.2*lift
    return {x,y:2.29+lift,z,turn}
  }
}

function flurries(T,scene,r){
  const material=new T.MeshBasicMaterial({transparent:true,opacity:.79,depthWrite:false})
  const snow=new T.InstancedMesh(new T.IcosahedronGeometry(1),material,570)
  scene.add(snow);snow.frustumCulled=false;snow.renderOrder=4
  const random=Array.from({length:570},()=>[r(),r(),r(),r()])
  const m=new T.Matrix4(),color=new T.Color()
  const geometry=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array(2*2*22*6*3),3)
  geometry.setAttribute('position',v)
  const runner=new T.Mesh(geometry,new T.MeshBasicMaterial({color:'#94b8e6',side:T.DoubleSide,transparent:true,opacity:.63,depthWrite:false}))
  runner.frustumCulled=false;scene.add(runner)
  const paths=[[],[]]
  return (s,players)=>{
    let k=0,vj=0
    const dot=(x,y,z,size,shade,aspect=1)=>{
      m.makeScale(size,size,size*aspect).setPosition(x,y,z)
      snow.setMatrixAt(k,m);snow.setColorAt(k++,color.set(shade))
    }
    players.forEach(({x,z,turn},i)=>{
      const p=s.p[i],history=paths[i]
      if(!history.length||s.d-history[0].d>.011){
        if(history.length&&s.d-history[0].d>.08)history.length=0
        history.unshift({d:s.d,x,on:p.h===0,z})
        if(history.length>22)history.pop()
      }
      for(let j=1;j<history.length;j++){
        const a=history[j-1],b=history[j]
        if(!a.on||!b.on)continue
        for(const side of [-1,1]){
          for(let n=0;n<6;n++){
            const e=n===0||n>3?a:b
            const shift=n===0||n===1||n===5?-.056:.056
            v.setXYZ(vj++,e.x+.29*side+shift,.019,e.z+(s.d-e.d)*STEP)
          }
        }
      }
      const intensity=1+.85*abs(turn)+p.land*4.8
      for(let j=0;j<125;j++){
        const [a,b,d,f]=random[i*125+j]
        const age=mod(s.t*2.35+a,1)
        if(p.h>0&&(p.vy<0||age<p.h*.004))continue
        const width=(b-.5)*(1.85+age*intensity)-turn*age*2.23
        dot(x+width,.05+Math.sin(age*PI)*d*.64*intensity,z+age*3.45,
          (.017+f*f*.112)*(1-age*.68)*intensity**.53,j%4?frost:'#b3d8ff')
      }
    })
    for(let j=250;j<490;j++){
      const [a,b,d,f]=random[j]
      dot(a*27-13.5+sin(s.t+f*6),mod(d*11-s.t*.61,11),mod(b*36+s.d*STEP,36)-28,.008+f*.017,frost,s.turbo>0?9:1.6)
    }
    const danger=clamp(1-s.gap/51,0,1)
    if(danger)for(let j=490;j<570;j++){
      const [a,b,d,f]=random[j]
      const age=mod(s.t*.93+b,1)
      dot(center(s.d)+(a-.5)*14,.04+danger*.95+.17*sin(f*23+s.t*3),3.6+age*1.5,.61+d*.39+danger*.32,j%2?frost:'#d5ebff')
    }
    geometry.setDrawRange(0,vj);v.needsUpdate=true
    snow.count=k;snow.instanceMatrix.needsUpdate=true;snow.instanceColor.needsUpdate=true
  }
}

export function createScene(T,renderer,initial){
  const scene=new T.Scene(),b=builder(T),r=rng(33418)
  const camera=new T.PerspectiveCamera(51,16/9,.08,510)
  scene.background=new T.Color('#dce6fc')
  scene.fog=new T.Fog('#d7e4fc',16,100)
  const sun=new T.DirectionalLight(0xffe4c3,2.27)
  sun.position.set(7,9,-5)
  const fill=new T.DirectionalLight(0xd7e8ff,1.1)
  fill.position.set(-3,3,6)
  scene.add(sun,fill,new T.HemisphereLight(0xf3f7ff,0xa7bceb,1.58))
  alpine(T,scene,b,r)
  const move=pistes(T,scene,b,r),lift=cableway(T,scene,b),obstacles=course(T,scene,b,initial.seed)
  const athletes=[0,1].map(i=>athlete(T,scene,b,i))
  const particles=flurries(T,scene,r),v=new T.Vector3()
  return {
    scene,
    draw(s,view,c){
      const t=s.t,d=s.d,mid=center(d),contact=clamp((.29-abs(s.p[0].x-s.p[1].x))/.22,0,1)
      const shake=s.shake*.24,boost=s.turbo
      camera.position.set(mid+shake*cos(t*48),4.35+shake*sin(t*63)+.035*cos(t*3),10.06+boost*.34)
      camera.rotation.set(-.135-.006*sin(d*1.72),0,.009*sin(d*.79),'YXZ')
      camera.updateMatrixWorld()
      move(d);lift(s,t);obstacles(s)
      const next=row(s.seed,s.row)
      const players=athletes.map((update,i)=>{
        const p=s.p[i],z=contact*(i?-.92:.79),x=mid+p.x*WIDTH
        let launch=0
        if(p.ramp)launch=.74*clamp(1-(s.d-p.ramp)*2,0,1)
        else if(next.kind===1&&s.row<=30&&Math.min(abs(next.left-p.x),abs(next.right-p.x))<.29){
          launch=.74*clamp(1-(s.row-d)*STEP/3.42,0,1)
        }
        return update(s,t,x,z,launch)
      })
      particles(s,players)
      renderer.render(scene,camera)
      if(view.cover)return
      overlay(c,s)
      players.forEach(({x,y,z},i)=>{
        const p=s.p[i]
        if(p.spark&&s.t-p.spark<.53){
          v.set(x,y-1.22,z).project(camera)
          ringBurst(c,s,p,i,640+v.x*640,360-v.y*360)
        }
        if(!p.flash&&!(p.h&&p.spin>=1))return
        const caption=p.h&&p.spin>=1?(p.spin>=2?'720°':'360°'):p.text
        const width=38+caption.length*9
        v.set(x,y,z).project(camera)
        const px=clamp(640+v.x*640+(i?1:-1)*contact*64,width/2+4,1276-width/2)
        const py=clamp(360-v.y*360-18,123,600)
        rect(c,px-width/2,py-15,width,30,'#11284bf2',9)
        label(c,caption,px,py,16,lane[i])
      })
    }
  }
}
