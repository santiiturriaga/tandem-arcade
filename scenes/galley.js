import { TAU, clamp, mix, rng, circle, rect, line, label, glow } from '../lib/kit.js'
import {kitchenHints} from '../games/galley.js'

const { PI, sin, cos, sqrt, round, floor, abs, min, max, hypot }=Math
const bins=[166,482,798,1114], tables=[252,640,1028]
const tags=['RICE','SALMON','CUCUMBER','EGG']
const ink='#321e2a', ivory='#fff3da', colors=['#58f6ff','#ff798a']
const lacquer=0x532432, red=0xd82d34, gold=0xfbbc53, cream=0xfff5df, navy=0x1b2540, jade=0x16817d
const stripe=[0x0abccb,0xf32249],bright=[0x59f9ff,0xff819b]
const Z=y=>(y-360)/.6
const shadowBrown=0x39172a

// Build each independently moving part as a single multicolored buffer.
function sculpture(T){
  const vertices=[],faces=[],colors=[],kinds=[]
  function patch(n,m,fn,reverse=false){
    const start=vertices.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,col,kind=0]=fn(i/n,j/m,i,j)
      vertices.push(x,y,z)
      colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255)
      kinds.push(kind)
      if(i<n&&j<m){
        const k=start+j*(n+1)+i
        if(reverse)faces.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
        else faces.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
      }
    }
  }
  function oval(x,y,z,w,h,d,col,kind=0,turn=0,n=14,m=9,warp){
    const s=sin(turn),c=cos(turn)
    patch(n,m,(u,v)=>{
      const a=TAU*u-PI*.5,theta=PI*v
      let dx=cos(a)*sin(theta),dy=cos(theta),dz=sin(a)*sin(theta)
      if(warp)[dx,dy,dz]=warp(dx,dy,dz,u,v)
      return [x+dx*w*c-dy*h*s,y+dx*w*s+dy*h*c,z+dz*d,typeof col==='function'?col(dx,dy,dz,u,v):col,kind]
    })
  }
  function tube(x,y,z,r,R,h,col,kind=0,n=24){
    patch(n,1,(u,v)=>[x+cos(TAU*u)*mix(R,r,v),y+h*(1-v),z+sin(TAU*u)*mix(R,r,v),col,kind])
    patch(n,1,(u,v)=>[x+cos(TAU*u)*R*v,y+h,z+sin(TAU*u)*R*v,col,kind])
  }
  function done(){
    const geo=new T.BufferGeometry()
    for(const [name,values,size] of [['position',vertices,3],['paint',colors,3],['finish',kinds,1]])
      geo.setAttribute(name,new T.Float32BufferAttribute(values,size))
    geo.setIndex(faces);geo.computeVertexNormals()
    return geo
  }
  function box(x,y,z,w,h,d,col,kind=0,r=0){
    const e=[w*.5,h*.5,d*.5],radius=min(r,...e)
    const n=radius?3:1
    for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
      const a=(axis+1)%3,b=(axis+2)%3
      patch(n,n,(u,v,i,j)=>{
        const delta=[0,0,0]
        delta[axis]=e[axis]*side
        delta[a]=[-e[a],-e[a]+radius,e[a]-radius,e[a]][i]
        delta[b]=[-e[b],-e[b]+radius,e[b]-radius,e[b]][j]
        if(!radius){delta[a]=e[a]*(u*2-1);delta[b]=e[b]*(v*2-1)}
        else{
          const inner=delta.map((s,k)=>clamp(s,-e[k]+radius,e[k]-radius))
          const L=hypot(...delta.map((p,k)=>inner[k]-p))||1
          for(let k=0;k<3;k++)delta[k]=inner[k]+(delta[k]-inner[k])*radius/L
        }
        return [x+delta[0],y+delta[1],z+delta[2],col,kind]
      },side<0)
    }
  }
  function rope(path,r,color,kind=0,n=9,m=6){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    const frames=curve.computeFrenetFrames(n,false)
    patch(m,n,(u,v,i,j)=>{
      const p=curve.getPointAt(v),w=typeof r==='function'?r(v):r
      p.addScaledVector(frames.normals[j],cos(u*TAU)*w)
      p.addScaledVector(frames.binormals[j],sin(u*TAU)*w)
      return [p.x,p.y,p.z,typeof color==='function'?color(v):color,kind]
    })
  }
  return {patch,oval,tube,box,rope,done}
}


function canvasMap(T,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
function surface(T){
  const n=256,rngState=rng(491)
  const noise=new Uint8Array(n*n*4)
  for(let i=0;i<noise.length;i++)noise[i]=rngState()*255
  const noiseTex=new T.DataTexture(noise,n,n,T.RGBAFormat)
  noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping
  noiseTex.generateMipmaps=true;noiseTex.minFilter=T.LinearMipmapLinearFilter;noiseTex.magFilter=T.LinearFilter
  noiseTex.needsUpdate=true
  return new T.ShaderMaterial({
    uniforms:{textureNoise:{value:noiseTex}},side:T.DoubleSide,
    vertexShader:`
      attribute vec3 paint;
      attribute float finish;
      varying vec3 albedo,P,N,world;
      varying float kind;
      void main(){
        N=normalMatrix*normal;
        world=(modelMatrix*vec4(position,1.)).xyz;
        albedo=paint;P=position;kind=finish;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:`
      varying vec3 albedo,P,N,world;
      varying float kind;
      uniform sampler2D textureNoise;
      void main(){
        vec3 n=normalize(N);
        vec3 col=albedo;
        float facing=abs(n.z);
        float rim=pow(1.-min(1.,facing),2.);
        float diffuse=dot(n,normalize(vec3(-.55,.75,.54)));
        float fill=max(0.,dot(n,vec3(.92,.35,.25)));
        float spec=max(0.,dot(n,normalize(vec3(-.36,.64,.71))));
        float shade=max(0.,dot(n,normalize(vec3(.36,-.8,.19))));
        vec2 q=(P.xy+vec2(.38,.25)*P.z)*.004;
        vec3 noise=texture2D(textureNoise,q).rgb;
        if(kind>.5&&kind<1.5){ // silk, fur, and the chefs' linen
          col+=.07*(noise.r-.5)+.04*(texture2D(textureNoise,q*vec2(1.,.39)).g-.5);
        }
        if(kind>1.5&&kind<2.5){ // cut cedar, oiled end grain
          vec2 p=vec2(P.x*.000046,(P.z+.75*P.y)*.00092);
          p.y+=.0016*sin(P.x*.031)+.0022*sin(P.x*.012+P.z*.052);
          vec3 fibres=texture2D(textureNoise,p).rgb;
          vec3 rings=texture2D(textureNoise,p*vec2(.81,2.3)+fibres.g*.003).rgb;
          col*=.84+.17*fibres.r+.12*rings.b+.05*noise.g;
          col-=.043*smoothstep(.65,.82,rings.b)*fibres.r;
        }
        vec3 light=vec3(.69,.64,.69)+.094*n.y
          +vec3(.38,.34,.24)*max(0.,diffuse)
          +vec3(.24,.155,.09)*fill
          +vec3(.115,.054,.037)*shade;
        col*=light;
        if(kind>1.5&&kind<2.5){
          float x=world.x,z=world.z*.6+360.;
          float pool=pow(.5+.5*cos((x-43.)*.01588),1.7);
          float falloff=1.-smoothstep(244.,565.,z);
          col*=vec3(.90,.82,.79)+pool*falloff*vec3(.24,.16,.066);
          col+=pow(pool,3.)*falloff*vec3(.09,.038,.008);
          col*=1.-.18*smoothstep(474.,570.,z)*(1.-step(26.,world.y));
        }
        col+=pow(spec,9.)*vec3(.047,.045,.022);
        col+=rim*vec3(.18,.086,.057)+pow(fill,7.)*vec3(.25,.115,.047);
        if(kind>2.5&&kind<3.5)col=albedo;
        if(kind>3.5&&kind<4.5){ // glazed stoneware
          col+=pow(spec,54.)*vec3(.37,.29,.21);
          col+=pow(fill,26.)*vec3(.25,.25,.23);
        }
        if(kind>4.5&&kind<5.5){
          float pool=.08+.16*sin(world.x*.017+.28);
          col+=pool*vec3(1.,.64,.22)*.33;
          float obstruct=smoothstep(220.,335.,world.z*.6+360.)*(1.-smoothstep(544.,632.,world.z*.6+360.));
          col*=.56+.44*obstruct;
          col+=(noise.x-.5)*.055;
        }
        if(kind>5.5&&kind<6.5) col=albedo*vec3(1.15,.96,.75)*(.74+.52*abs(n.z));
        gl_FragColor=vec4(col,1.);
      }
    `})
}

// A night market seen through wavy glass. Distant light is deliberately
// soft so the silhouettes of the guests and their order tickets stay sharp.
function street(T){
  return canvasMap(T,1920,390,(c)=>{
    c.scale(1.5,1.5)
    const r=rng(820)
    const g=c.createLinearGradient(0,0,0,255)
    g.addColorStop(0,'#101331');g.addColorStop(.4,'#244d71');g.addColorStop(.95,'#f18576')
    rect(c,0,0,1280,260,g)
    for(let i=0;i<55;i++){
      const w=24+r()*71,x=r()*1340-20,h=25+r()*145
      rect(c,x,220-h,w,h+40,'#142443a1')
      for(let j=0;j<8;j++)for(let k=0;k<4;k++)if(r()>.48)rect(c,x+6+k*12,226-h+j*15,7,6,r()<.5?'#75d4dfa0':'#ffc48d9a')
    }
    const lights=['#ff815e','#ffd489','#a8fff5','#f83f62']
    for(let i=0;i<179;i++){
      const x=r()*1280,y=29+r()*176,radius=r()*6+1.6,col=lights[i%4]
      glow(c,x,y,radius*3.75,col+'7f');circle(c,x,y,radius,col+'bb')
    }
    for(let x=0;x<1320;x+=61){
      const y=54+22*sin(x*.012)
      rect(c,x,y,20,29,'#ee3553',9)
      glow(c,x+10,y+13,31,'#ff994ec0')
      circle(c,x+10,y+13,6,'#ffd390')
    }
    c.filter='blur(3px)';c.drawImage(c.canvas,0,0,1280,260);c.filter='none'
    for(let i=0;i<310;i++){
      const x=r()*1280,y=r()*226
      line(c,x,y,x-2,y+1+r()*17,'#bbebff40',.62)
    }
  })
}


function shop(T,make,scene){
  const plant=sculpture(T),timber=sculpture(T),decor=sculpture(T)
  const r=rng(440)
  const night=new T.Mesh(new T.PlaneGeometry(1280,325),new T.MeshBasicMaterial({map:street(T)}))
  night.position.set(640,100,Z(210));scene.add(night)
  // Warm planked floor and ceramic trim, including the recess at both sides.
  timber.box(640,-7,Z(412),1280,10,550,0x4d2530,2)
  for(let j=0;j<6;j++)for(let i=-1;i<7;i++){
    const x=117+i*224+j%2*111
    const tone=[0xb76b43,0xc98255,0xc6794d,0xd48a57,0xba7049][floor(r()*5)]
    timber.box(x,-3,Z(277+j*53),223,6,87,tone,2,2.3)
  }
  for(const x of [23,1257]){
    timber.box(x,24,Z(433),72,53,497,0x532134,2,5)
    timber.box(x,51,Z(433),72,8,491,0x873a29,2,3)
    timber.box(x+(x<640?30:-30),53,Z(433),5,4,470,gold,4,1)
  }
  // Raised serving bar, with a narrow brass-inlaid lip.
  timber.box(640,27,Z(257),1320,54,117,0x5d2830,2)
  for(let j=0;j<45;j++)timber.box(j*30,27,Z(291),25,45,6,0x863d2a,2,2)
  timber.box(640,55,Z(259),1310,13,117,0xd38550,2,5)
  timber.box(640,51,Z(295),1310,4,5,gold,4)
  timber.box(640,62,Z(227),1310,7,7,0xf6b865,2,2.5)
  timber.box(640,29,Z(697),1310,60,353,0x722936,2)
  timber.box(640,55,Z(682),1310,18,309,0xc3703c,2,5)
  timber.box(640,63,Z(591),1310,8,7,0xf4b961,2,2)
  timber.box(640,54,Z(776),1310,4,5,gold,4)
  for(const x of [19,417,849,1261]){
    timber.box(x,145,Z(215),20,335,17,0x572433,2,3)
    timber.box(x,146,Z(222),4,332,5,0x99422e,2)
    for(const d of [-1,1])timber.box(x+23*d,128,Z(214),5,257,8,0x4b2636,2)
  }
  timber.box(640,36,Z(217),1290,9,14,0x592438,2)
  // Indigo noren with a wave border and a white fish emblem.
  const valance=canvasMap(T,1536,768,(c,w,h)=>{
    c.scale(3,3)
    const g=c.createLinearGradient(0,0,512,0)
    for(let n=0;n<=8;n++)g.addColorStop(n/8,n%2?'#343f65':'#182849')
    rect(c,0,0,512,256,g)
    for(let y=0;y<5;y++)for(let j=-1;j<11;j++)for(let k=1;k<5;k++){
      c.beginPath();c.arc(j*53+y%2*26,157+y*22,k*6,PI,TAU)
      c.strokeStyle='#e9c9a338';c.lineWidth=1.8;c.stroke()
    }
    c.fillStyle='#ffefc8';c.beginPath();c.ellipse(246,127,63,32,-.13,0,TAU);c.fill()
    c.beginPath();c.moveTo(290,126);c.lineTo(335,88);c.lineTo(330,158);c.fill()
    circle(c,220,123,5,'#152441')
    for(let i=0;i<3;i++)line(c,248+i*12,111,259+i*12,137,'#3c445e',4)
    rect(c,0,231,512,4,'#bf8557')
    rect(c,0,240,512,2,'#d89d6b')
  })
  const clothMat=new T.MeshBasicMaterial({map:valance,side:T.DoubleSide})
  for(let i=0;i<8;i++){
    const geom=new T.PlaneGeometry(158,90,24,6)
    const p=geom.attributes.position
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k)
      p.setZ(k,5*sin(x*.082+i)+2*sin(x*.24))
      p.setY(k,y+sin(x*.073)*2)
    }
    geom.computeVertexNormals()
    const cloth=new T.Mesh(geom,clothMat)
    cloth.position.set(80+160*i,256+sin(i)*3,Z(221));scene.add(cloth)
  }
  // Ribbed washi lanterns and tassels suspended from the window beam.
  for(const x of [45,431,837,1235]){
    const outside=x<100||x>1200,s=outside?1:.72,z=Z(226),y=143
    decor.tube(x,y+34*s,z,2.3,2.3,116,shadowBrown,0,8)
    decor.patch(28,36,(u,v)=>{
      const a=TAU*u,rr=(18+12*powRound(sin(PI*v)))*(1+.038*cos(v*PI*18))*s
      return [x+cos(a)*rr,y+(v-.5)*85*s,z+sin(a)*rr,(round(v*36)%4===0?0xbf2f32:0xff5730),6]
    },true)
    for(const d of [-1,1]){
      decor.tube(x,y+d*43*s-3,z,19*s,19*s,7,navy,0,16)
      decor.tube(x,y+d*42*s-1,z,19.5*s,19.5*s,2,gold,0,16)
    }
    decor.tube(x,y-63*s,z,3*s,1.6*s,18*s,gold,3,9)
    decor.oval(x,y-55*s,z,3.7*s,5*s,3.7*s,red,4,0,10,6)
    decor.oval(x,y+3*s,z+29*s,18*s,21*s,3*s,0xffde8b,3,0,22,12)
    decor.oval(x-2*s,y+3*s,z+32*s,9.5*s,5.5*s,2*s,lacquer,3,.1,13,7)
    decor.patch(2,1,(u,v)=>[x+(4+8*u)*s,y+(3+(v-.5)*u*13)*s,z+33*s,lacquer,3])
    decor.oval(x-6*s,y+5*s,z+34*s,1.3*s,1.5*s,1.4*s,cream,3,0,7,4)
  }
  function powRound(u){return Math.pow(max(.001,u),.52)}
  // Teacups and the red-topped shoyu cruets between the three settings.
  for(const x of [43,438,826,1234]){
    const z=Z(245)
    decor.tube(x+16,62,z,11,13,23,0x2a1c28,4,20)
    decor.tube(x+16,85,z,13,7,10,0x38242c,4,20)
    decor.tube(x+16,95,z,9,12,7,red,4,20)
    decor.tube(x+16,69,z,12,12.7,12,0xffd999,0,20)
    decor.oval(x+16,76,z+12,4,5,1,red,0,0,10,5)
    decor.tube(x-15,62,z+17,9.7,12,23,0x73b4a5,4,18)
    decor.tube(x-15,81,z+17,12,12,4,cream,4,20)
    decor.tube(x-15,85,z+17,10,10,1,0x768942,4,20)
    for(let j=0;j<4;j++)decor.tube(x-15,64+j*4,z+17,10.2+j*.4,10.2+j*.4,1,0x2c655f,4,16)
  }
  for(const x of tables){
    decor.box(x,63,Z(261),209,4,95,0x20424a,0,6)
    decor.box(x,65,Z(261),203,2,90,0x346560,0,4)
    for(let j=0;j<2;j++){
      const u=x+84+6*j
      decor.tube(u,67,Z(262),1.8,2,3,0xc2864d,0,8)
      decor.box(u,69,Z(262),3.5,4,78,0xffbe6e,2,1.4)
      decor.box(u,69,Z(286),4,4,12,red,0,1.5)
    }
    decor.oval(x-2,69,Z(259),76,6,40,0x123f4a,4,0,40,9)
    decor.oval(x-2,72,Z(259),74,5,39,0xacdfce,4,0,40,9)
    decor.oval(x-2,75,Z(259),69,4,36,0xfff5df,4,0,40,9)
    decor.oval(x-2,77,Z(259),60,2.8,30,0x509192,4,0,40,9)
    decor.oval(x-2,78,Z(259),57,2.6,28,cream,4,0,40,9)
  }
  for(const x of bins){
    const z=Z(685)
    decor.box(x,69,z,272,12,227,0x612632,2,10)
    decor.box(x,76,z,266,8,218,0xeba54f,2,8)
    decor.box(x,80,z,260,8,212,0x913d28,2,8)
    decor.box(x,82,z-23,249,10,149,0x351f2c,0,7)
    decor.box(x,87,z-23,231,4,139,0x492731,0,3)
    for(let j=0;j<32;j++)decor.box(x+(j-15.5)*7,89,z-23,5,1.5,127,0x6e4437,2)
    decor.box(x,86,z+75,192,5,46,0xf9dfae,0,4)
    for(const d of [-1,1])decor.oval(x+d*80,89,z+75,3.7,2,4.5,0x99532e,4,0,8,5)
  }
  for(const side of [-1,1]){
    const x=640+side*622
    for(const y of [370,538]){
      const z=Z(y)
      plant.tube(x,52,z,20,28,37,0x193d50,4,21)
      plant.tube(x,82.3,z,29,29,7,0x397d75,4,21)
      for(let j=0;j<18;j++){
        const a=j*2.4,w=14+r()*38,h=26+r()*61,tip=12+r()*12
        plant.patch(3,7,(u,v)=>{
          const width=(u-.5)*tip*sin(PI*v)
          return [x+cos(a)*w*v+sin(a)*width,88+h*(v-.58*v**3)+5*sin(u*PI),z+sin(a)*w*v-cos(a)*width,j%2?0x62a542:0x28835c]
        })
      }
    }
  }
  for(const x of [20,1260]){
    for(let j=0;j<5;j++)decor.tube(x,51+6*j,Z(456),22,26,7,j%2?0x61b8aa:0xf3e6cb,4,23)
    decor.tube(x,82.4,Z(456),18,19,1,0x2a6c6d,4,18)
  }
  make(timber);make(plant);make(decor)
}


// Every station, order and handheld tray uses the same physical ingredients.
function ingredient(T,id){
  const g=sculpture(T),r=rng(113)
  if(id===0){
    g.tube(0,0,0,13,25,18,0x168883,4,24)
    g.tube(0,13,0,22.4,23.7,2,0x83d8c1,4,24)
    g.tube(0,17,0,25,25,3,0x9ad5c9,4,24)
    g.oval(0,19,0,23,11,23,cream,1,0,19,9)
    for(let j=0;j<33;j++){
      const a=j*2.4,b=sqrt(j/34)*21
      g.oval(b*cos(a),19+11*sqrt(1-(b/22)**2),sin(a)*b,3.3,1.9,2.1,j%4?0xfff8e4:0xffe6b7,1,r()-.5,7,4)
    }
  }else if(id===1){
    g.box(0,8,0,61,16,37,0xf85135,4,6)
    const stripe=(u,v)=>[61*(u-.5),14+4*sin(u*PI)+sin(v*PI)*1.4,36*(v-.5)]
    g.patch(15,7,(u,v)=>[...stripe(u,v),0xff6d43,4],true)
    for(let j=0;j<4;j++){
      g.patch(2,9,(u,v)=>{
        const t=.045+.221*j+.058*u+.108*sin(PI*v)
        const [x,y,z]=stripe(t,v)
        return [x,y+.8,z,0xffd1a5,4]
      },true)
      g.patch(2,4,(u,v)=>[61*(.044+.221*j+.061*u-.5)+v*4,15*(1-v)+1,18.8,0xffb289,0],true)
    }
  }else if(id===2){
    g.patch(22,2,(u,v,i)=>[mix(-26,15,v),17+16*sin(u*TAU),16*cos(u*TAU),i%3?0x16854e:0x72bd39,4],true)
    for(let k=0;k<3;k++){
      const x=k===0?15:29+8*k,z=k===0?0:12*k,y=k===0?17:5-k
      const rad=k===0?16:13
      const disk=(s,h,color)=>{
        g.patch(24,1,(u,v)=>k===0?[x+h,y+rad*s*sin(u*TAU)*v,z+rad*s*cos(u*TAU)*v,color,0]:
          [x*.56-12+rad*s*sin(u*TAU)*v,y+h,z+rad*s*cos(u*TAU)*v,color,0],true)
      }
      disk(1,0,0x237337);disk(.87,.26,0xa4e053);disk(.7,.5,0xe8f499)
      if(!k)for(let i=0;i<5;i++)g.oval(16,17+sin(i*TAU/5)*5,cos(i*TAU/5)*5,1.2,1.7,1.5,0x65a246,0,0,7,4)
    }
  }else{
    g.box(0,11,0,58,22,35,0xffaa16,0,6)
    for(let j=0;j<3;j++)g.box(0,5+j*6,.5,57,4.4,35.5,0xffd745,0,2)
    g.box(0,21,0,57,4,34,0xffe874,0,3)
    for(let j=0;j<7;j++)g.oval(r()*33-17,23.1,r()*20-10,1.6,.43,1,0xd99522,0,0,7,4)
  }
  return g.done()
}

const fur=[0xef8829,0xfff3d6,0x9b5b45,0xf6aaa7,0x51495f]
const markings=[0xaa421d,0xd9926a,0x744034,0xd98485,0x2a2038]
function face(T,type,chef){
  const g=sculpture(T),coat=fur[type],dark=markings[type]
  const bunny=type===1||type===3
  g.oval(0,0,0,41,32,31,coat,1,0,30,18,(x,y,z)=>[x*(1-.1*y),y,z])
  for(const d of [-1,1]){
    if(bunny){
      g.oval(d*23,29,-3,11,24,10,coat,1,-d*.24,15,10)
      g.oval(d*23,30,3,6.7,18,5,0xff8c93,1,-d*.24,13,8)
    }else if(type===2){
      g.oval(29*d,20,-1,14,14,11,coat,1)
      g.oval(29*d,20,8,9,9,4,0xe49982,1)
    }else{
      g.oval(28*d,23,0,15,23,12,coat,1,-d*.36,16,11,(x,y,z)=>[x*(.88-y*.67),y,z*(1-y*.42)])
      g.oval(29*d,27,8,10,15,6,0xff8684,1,-d*.36,14,9,(x,y,z)=>[x*(.83-y*.58),y,z])
      for(const sign of [-1,1])g.rope([[d*25,-8,24],[d*39,-8+2*sign,15],[d*50,-8+6*sign,11]],v=>.95-.56*v,0x482035,0,5,4)
      for(let i=0;i<2;i++)g.oval(d*(37.3-i*1.4),4-i*9,10+i*3,4.5,2.55,5,dark,1,d*.2,8,5)
    }
    g.oval(d*8,-10,25,14,11,7.4,cream,1,0,16,9)
    g.oval(d*25,-6,24,5.8,3,2.4,0xff827c,0,0,11,7)
    g.rope([[0,-9,33],[d*4,-12,32.9],[d*7,-11.5,33],[d*10,-9.4,32.8]],.94,0x431e2b,3,6,5)
  }
  if(!bunny&&type!==2){
    for(let j=-1;j<=1;j++){
      g.oval(j*10,18,22,3.6,8,3.3,dark,1,-j*.3,11,7,(x,y,z)=>[x*(1+y*.38),y,z-y*1.47])
    }
  }
  g.oval(0,-6.3,32,4.4,2.9,2.7,0x662637,0,0,13,7,(x,y,z)=>[x*(1+.29*y),y,z])
  g.oval(-1,-5,34.4,1.3,.77,.6,0xffac9c,3,0,7,4)
  if(chef>=0){
    const band=stripe[chef]
    g.oval(0,28,0,34,13,30,cream,1,0,25,10)
    for(let j=-2;j<=2;j++){
      g.oval(11.9*j,39-j*j*1.55,0,14.4,14.8,24.5,cream,1,j*.15,15,10)
    }
    g.oval(0,23,0,35.8,7,30.1,band,1,0,31,10)
    g.oval(0,23,0,36,6,31,bright[chef],1,0,31,8)
    g.oval(0,25,31,6.7,6.7,2.8,cream,1,0,16,7)
    g.oval(0,25,33.3,3.62,3.62,1.4,red,0,0,12,7)
  }
  return g.done()
}
function eyes(T){
  const g=sculpture(T)
  for(const d of [-1,1]){
    g.oval(d*15,0,28,5.7,6.9,3.3,0x251724,3,0,17,10)
    g.oval(d*15,-2,30,4,3.7,1.4,0x583642,3,0,11,7)
    g.oval(d*15-1.8,2.5,31.2,1.84,1.9,.9,0xfdfaff,3,0,10,6)
    g.oval(d*15+1.2,-1,31.5,.76,.76,.7,0xffd799,3,0,8,5)
  }
  return g.done()
}

function chefModel(T,make,i,foods,eyeGeo){
  const group=new T.Group(),actor=new T.Group(),head=new T.Group()
  group.add(actor);actor.add(head)
  const color=stripe[i],coat=fur[i?4:0],dark=markings[i?4:0]
  const g=sculpture(T)
  g.oval(0,33,0,30,30,22,color,1,0,22,15)
  g.box(0,27,18,35,32,11,cream,1,5)
  g.oval(0,45,10,31,10,22,bright[i],1,0,23,11)
  g.box(0,18,24,34,6,3,bright[i],1,1)
  g.oval(-1,30,24,6.3,3.9,1.8,color,0,0,12,8)
  g.patch(2,1,(u,v)=>[3+6*u,30+(v-.5)*u*9,25,color,3])
  for(const side of [-1,1]){
    g.oval(side*25,34,9,10,12,12,cream,1)
    g.oval(side*30,30,15,9,10,10,coat,1)
    g.oval(side*31,29,19,8.9,8.2,9,cream,1)
  }
  make(g,actor)
  const legs=[]
  for(const d of [-1,1]){
    const shoe=sculpture(T)
    shoe.oval(0,5,0,11,7,12,cream,1,0,13,7)
    const foot=make(shoe,group);foot.position.x=d*15;legs.push(foot)
  }
  const tailShape=sculpture(T)
  tailShape.rope([[1,0,0],[25,0,-5],[42,9,-3],[49,25,0],[45,36,3]],v=>6+v*1.8,v=>v>.82?cream:v>.6&&v<.75||v>.27&&v<.45?dark:coat,1,20,9)
  tailShape.oval(45,36,3,7.5,7.5,7.5,cream,1,0,12,7)
  const tail=make(tailShape,actor)
  make(face(T,i?4:0,i),head)
  const gaze=make(eyeGeo,head)
  head.position.set(0,67,1);gaze.position.y=1
  const platter=new T.Group(),dish=sculpture(T)
  dish.oval(0,0,0,31,5,24,jade,4,0,22,7)
  dish.oval(0,1,0,30,4.9,23,cream,4,0,22,7)
  actor.add(platter);make(dish,platter)
  const meal=make(foods[0],platter);meal.scale.setScalar(.83)
  meal.position.y=5
  const ring=new T.Mesh(new T.RingGeometry(43,47,64).rotateX(-PI/2),new T.MeshBasicMaterial({color:bright[i],side:T.DoubleSide}))
  group.add(ring);ring.position.y=1.2;ring.scale.z=.66
  function pose(p,t,x,z){
    const phase=sin(p.step),jump=sin(p.hop/.28*PI)
    group.position.set(x,0,z)
    actor.position.set(0,4+3.5*abs(phase)+1.2*sin(t*4+i)+12*jump,0)
    actor.rotation.set(-.11,p.dir*.11,.045*phase-p.dx*p.dash*.8+sin(p.whoops*54)*.075)
    head.rotation.set(-.39+.036*sin(3*t+1.33*i),p.dir*.12+.045*sin(t*2+i),phase*.047+.028*cos(t*3.3+i),'YXZ')
    gaze.scale.y=clamp(abs((t+i*2.1)%4-2.6)*11,.09,1)
    for(let j=0;j<2;j++){
      legs[j].position.y=(j?1:-1)*phase*3.3+2+jump*10
      legs[j].position.z=(j?1:-1)*cos(p.step)*7+6
    }
    tail.position.set(-p.dir*8,17,-8);tail.scale.x=-p.dir
    tail.rotation.z=-p.dir*(.19*sin(t*5+i)+.2*phase)
    platter.visible=p.hand>=0
    if(platter.visible){
      platter.position.set(p.dir*51,35+jump*8,29)
      platter.rotation.y=p.dir*-.3
      meal.geometry=foods[p.hand]
    }
  }
  return {group,pose}
}


function ticket(T,make,i,foods,faces,eyeGeo){
  const x=tables[i]
  const guest=new T.Group(),board=new T.Group(),set=new T.Group()
  set.add(guest,board)
  const muzzle=make(faces[i],guest),gaze=make(eyeGeo,guest)
  const paws=sculpture(T)
  for(const d of [-1,1])paws.oval(d*22,-28,8,10,8,12,cream,1,0,12,7)
  make(paws,guest)
  guest.position.set(x-102,96,Z(216))
  const sign=sculpture(T)
  sign.box(0,0,-5,180,87,11,lacquer,0,8)
  sign.box(0,0,0,175,82,9,0xffe4a1,0,7)
  sign.box(0,0,4,170,78,6,0xfff4db,3,6)
  for(const d of [-1,1])sign.box(59*d,39,8,13,14,7,0x66413e,4,3)
  make(sign,board)
  board.position.set(x+35,161,Z(249))
  board.rotation.x=-Math.asin(.6)
  const icons=[],plated=[]
  const rolls=sculpture(T)
  for(const d of [-1,1]){
    rolls.tube(16*d,0,0,14.6,14.6,21,0x1b3b34,1,24)
    rolls.tube(16*d,20,0,12.3,12.3,2,cream,1,24)
    rolls.tube(16*d,22,0,6.8,6.8,1,0x7fc738,0,21)
    rolls.box(16*d+2,23,1,5,2,6,0xe6ee89,0,1)
    rolls.box(16*d-3,23,-1,5,2,5,0x298149,0,1)
  }
  const maki=make(rolls,set)
  maki.position.set(x,81,Z(261));maki.rotation.y=-.17
  const nigiri=new T.Group(),rice=sculpture(T)
  rice.oval(0,9,0,29,12,17,0xfff5dc,1,0,23,10)
  for(let k=0;k<15;k++)rice.oval(22*sin(k*4),8+5*sin(k),12+cos(k)*2.5,3.6,2.7,3.7,cream,1,0,8,5)
  make(rice,nigiri)
  const slice=make(foods[1],nigiri)
  slice.position.set(0,16,0)
  const nori=sculpture(T)
  nori.box(0,17,0,9,31,34,0x173e38,4,3)
  const wrap=make(nori,nigiri)
  set.add(nigiri);nigiri.position.set(x,81,Z(260));nigiri.rotation.y=-.15
  for(let j=0;j<3;j++){
    const icon=make(foods[0],board)
    icon.scale.setScalar(.78);icon.rotation.x=Math.asin(.6)
    icons.push(icon)
    const item=make(foods[0],set);item.scale.setScalar(.64)
    plated.push(item)
  }
  const ring=new T.Mesh(new T.RingGeometry(77,81,60).rotateX(-PI/2),new T.MeshBasicMaterial({side:T.DoubleSide}))
  set.add(ring);ring.scale.z=.55;ring.position.set(x,70,Z(259))
  function pose(s){
    const t=s.t,o=s.orders[i],n=o.needs.length,happy=o.wait&&o.pay
    guest.position.y=96+sin(t*3+i)*1.5+(happy?9*abs(sin(o.wait*9)):0)
    guest.rotation.set(-.37,.12*sin(t*1.3+i)+.08,.05*cos(t*2+i)+(happy?.12*sin(t*9):0))
    muzzle.geometry=faces[o.guest]
    gaze.scale.y=happy?.11:clamp(abs((t+.88*i)%3.9-2.71)*11,.08,1)
    board.scale.x=n===3?1.12:.89
    maki.visible=!!happy&&o.needs[1]===2
    nigiri.visible=!!happy&&!maki.visible
    if(happy){
      const topping=o.needs[1]
      slice.geometry=foods[topping]
      slice.scale.set(1,.69,.92)
      wrap.visible=topping===3
      nigiri.scale.setScalar(.92+.095*sin(t*8))
    }
    for(let j=0;j<3;j++){
      const active=j<n,done=o.mask&(1<<j)
      const a=icons[j],b=plated[j],d=j-(n-1)*.5
      a.visible=active&&!o.wait;b.visible=active&&!!done&&!happy
      if(!active)continue
      const id=o.needs[j]
      a.geometry=foods[id];b.geometry=foods[id]
      a.position.set(d*(n===3?50:70),-2,22)
      a.rotation.y=id===2?-1.03:-.22
      a.scale.x=.78/board.scale.x
      b.rotation.y=id===2?-1.08:-.21
      b.position.set(x+d*39,80+o.pop*13,Z(260))
    }
    const near=s.cats.filter(p=>p.focus===i+4)
    ring.visible=!!(near.length||o.gold)&&!o.wait
    const ready=near.some(p=>o.needs.some((id,k)=>id===p.hand&&!(o.mask&(1<<k))))
    ring.material.color.set(ready?0x77ffb8:near.length?0xff627b:0xffcf3a)
    ring.scale.x=1+(o.gold?.045*sin(t*6):0)
  }
  return {set,pose}
}

function overlay(c,s,where){
  const t=s.t
  c.save();c.lineCap='round';c.lineJoin='round'
  for(const x of [45,431,837,1235])glow(c,x,123,58+3*sin(x+t*2),'#ffa34546')
  for(let i=0;i<3;i++){
    const o=s.orders[i],x=tables[i]+35,y=120,n=o.needs.length
    if(o.wait){
      label(c,o.pay?'+'+o.pay:'LEFT',x,y,26,o.pay?'#107860':'#a72435')
      if(o.pay)for(let j=0;j<9;j++){
        const a=TAU*j/9
        circle(c,x+cos(a)*(83+23*(1.25-o.wait)),y+sin(a)*49,4*o.wait,'#ffdb4c')
      }
    }else{
      for(let j=0;j<n;j++)if(o.mask&(1<<j)){
        const u=x+(j-(n-1)*.5)*(n===3?56:62)+15
        circle(c,u,y+8,10,'#129968','#fff3df',2)
        line(c,u-4,y+8,u-1,y+12,ivory,3);line(c,u-1,y+12,u+5,y+4,ivory,3)
      }
      const w=n===3?160:122
      rect(c,x-w/2,y+23,w,7,'#e5bf97',4)
      rect(c,x-w/2,y+23,w*clamp(o.life/o.max,0,1),7,o.life<7?'#de3847':'#229d84',4)
    }
    if(!o.mask&&!o.pay)label(c,'SERVE',tables[i]-2,195,13,'#914838')
    if(s.cats.some(p=>p.focus===i+4&&p.whoops>0)){
      rect(c,tables[i]+73,184,63,24,'#a92234',12)
      label(c,'SKIP',tables[i]+104,196,14,ivory)
    }
  }
  for(let i=0;i<4;i++){
    const x=bins[i]
    label(c,tags[i],x,659,18,ink)
    const who=s.cats.findIndex(p=>p.focus===i)
    if(who>=0){
      c.beginPath();c.roundRect(x-137,551,274,141,12)
      c.strokeStyle=colors[who];c.lineWidth=5;c.stroke()
    }
  }
  for(let j=0;j<11;j++){
    const a=(t*.63+j*.619)%1,x=92+(j%3)*72+8*sin(a*7+j)
    c.beginPath();c.moveTo(x,577-a*47)
    c.bezierCurveTo(x+12,568-a*47,x-8,561-a*47,x,551-a*47)
    c.strokeStyle='rgba(255,248,224,'+.32*sin(PI*a)+')'
    c.lineWidth=2.8+a*2;c.stroke()
  }
  for(const x of [28,423,811,1219])for(let k=0;k<2;k++){
    const a=(t*.67+k*.5+x*.01)%1
    c.beginPath()
    c.moveTo(x-4*sin(4*a+x),186-a*24)
    c.quadraticCurveTo(x+7*cos(x+a*4),178-a*24,x+4*sin(x+a*4),170-a*24)
    c.lineWidth=2+a*2;c.strokeStyle='rgba(255,240,212,'+.38*sin(PI*a)+')';c.stroke()
  }
  for(let i=0;i<2;i++){
    const p=s.cats[i],x=where[i].x,y=where[i].y,col=colors[i]
    const h=y-129-abs(sin(p.step))*3-11*sin(p.hop*PI/.28)
    if(p.dash)for(let j=-1;j<=1;j++)line(c,x-p.dx*48+j*9,y-p.dy*42-27+j*5,x-p.dx*95+j*12,y-p.dy*73-27+j*7,col,3)
    rect(c,x-20,h-10,40,20,ink,10)
    label(c,i?s.solo?'AI':'P2':'P1',x,h,14,col)
    if(p.cd>0)rect(c,x-15,h+7,30*(1-p.cd/1.6),3,col,2)
    if(p.work>0){
      rect(c,x-27,y+11,54,9,ink,4)
      rect(c,x-24,y+13,p.work*48,5,col,2)
    }
  }
  kitchenHints(c,s)
  rect(c,21,15,282,45,'#301927eb',21)
  label(c,s.served+' / 10 SERVED',109,38,19,ivory)
  line(c,210,26,210,50,'#965d5e',1.5)
  label(c,Math.ceil(s.clock)+'s',256,38,20,s.clock<12?'#ff8492':'#ffe495')
  if(s.chain>0){
    rect(c,825,13,237,48,ink,19)
    label(c,'STREAK   ×'+s.streak,943,32,18,'#ffe47b')
    rect(c,849,46,190*s.chain/6,5,'#fd9754',2)
  }
  c.restore()
}

export function createScene(T,renderer){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-640,640,360,-360,1,6000)
  camera.position.set(640,1800,2400);camera.lookAt(640,0,0)
  scene.background=new T.Color(0x311827)
  const mat=surface(T)
  function make(geo,parent=scene){
    const mesh=new T.Mesh(geo.done?geo.done():geo,mat)
    parent.add(mesh);return mesh
  }
  shop(T,make,scene)
  const shadowMap=canvasMap(T,128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#2d0f1dd9');g.addColorStop(.53,'#3a142089');g.addColorStop(1,'#24092100')
    rect(c,0,0,128,128,g)
  })
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),78)
  shadows.count=0;shadows.frustumCulled=false;scene.add(shadows)
  const dummy=new T.Object3D()
  function shadow(x,y,z,w,d){
    dummy.position.set(x,y,z);dummy.scale.set(w,1,d);dummy.updateMatrix()
    shadows.setMatrixAt(shadows.count++,dummy.matrix)
  }
  for(let j=0;j<9;j++)shadow(160*j,.3,Z(289),193,82)
  for(const x of [25,1255])for(let j=0;j<4;j++)shadow(x,.3,Z(326+j*75),114,138)
  for(const x of tables){
    shadow(x+3,66.8,Z(265),93,50)
    shadow(x+88,66.8,Z(265),11,46)
  }
  for(const x of [43,438,826,1234]){
    shadow(x+17,62.2,Z(247),23,18)
    shadow(x-14,62.2,Z(264),22,19)
  }
  const foods=[0,1,2,3].map(i=>ingredient(T,i))
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
    const sample=make(foods[i]),x=bins[i]+75*j,z=Z(673+abs(j)*5)
    sample.scale.setScalar(i===0?1.31:i===2?1.32:1.14)
    sample.rotation.y=(i===2?-1.04:-.25)+j*.18
    sample.position.set(x,91,z)
    shadow(x+3,90.2,z,52,56)
  }
  const eyeGeo=eyes(T),faces=fur.map((_,i)=>face(T,i,-1))
  const guests=tables.map((_,i)=>ticket(T,make,i,foods,faces,eyeGeo))
  const cooks=[0,1].map(i=>chefModel(T,make,i,foods,eyeGeo))
  for(const guest of guests)scene.add(guest.set)
  for(const cook of cooks)scene.add(cook.group)
  const count=shadows.count,where=[{},{}]
  function draw(s,view,c){
    const [a,b]=s.cats
    const close=max(0,94-hypot(a.x-b.x,a.y-b.y))*.49
    shadows.count=count
    for(let i=0;i<2;i++){
      const p=s.cats[i]
      const x=p.x+(i?1:-1)*(a.x>b.x?-1:1)*close
      const y=354+(p.y-306)*.775
      where[i].x=x;where[i].y=y
      shadow(x+5,.8,Z(y+1),61,36)
      cooks[i].pose(p,s.t,x,Z(y))
    }
    shadows.instanceMatrix.needsUpdate=true
    for(const customer of guests)customer.pose(s)
    renderer.render(scene,camera)
    if(!view.cover)overlay(c,s,where)
  }
  return {scene,draw,dispose(){for(const geo of faces)geo.dispose()}}
}
