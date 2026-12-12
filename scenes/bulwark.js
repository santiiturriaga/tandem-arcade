import { TAU, clamp, rng, mix, rect, line, circle, glow } from '../lib/kit.js'
import { pads, path, position, finish, cold, range, hud, magic, star } from '../games/bulwark.js'
import { workshop } from './shared/workshop.js'

const { PI, sin, cos, abs, max, min, hypot }=Math
const D=Math.SQRT2
const party=['#5ff5ff','#ff819b'], frost='#6de9ff', honey='#ffca45'
const bark='#764025', timber='#a75d2e', ochre='#cb823d', coffee='#46273a'
const milk='#fff3c5', brick='#c4a179', slate='#6d6472', teal='#176380', lake='#248ab0'
const river=y=>67+20*sin(y*.015)+7*sin(y*.025)
const forestSeed=49071

function meadow(c,trees,stones){
  const r=rng(forestSeed)
  const choose=a=>a[Math.floor(r()*a.length)]
  const patch=(x,y,w,h,col,angle=0)=>{
    c.beginPath()
    c.ellipse(x,y,w,h,angle,0,TAU)
    c.fillStyle=col
    c.fill()
  }
  const shade=(x,y,w,h,alpha=.52,angle=0)=>{
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(w,h)
    const g=c.createRadialGradient(0,0,.07,0,0,1)
    g.addColorStop(0,'rgba(25,30,52,'+alpha+')')
    g.addColorStop(.58,'rgba(25,30,52,'+alpha*.64+')')
    g.addColorStop(1,'rgba(24,33,55,0)')
    patch(0,0,1,1,g)
    c.restore()
  }
  const field=c.createLinearGradient(220,0,720,710)
  for(const [offset,hue] of [[0,'#487141'],[.28,'#acc94c'],[.7,'#90b73f'],[1,'#508443']])field.addColorStop(offset,hue)
  rect(c,0,0,1280,720,field)
  for(let i=0;i<1000;i++){
    const w=r()*72+7
    patch(r()*1280,r()*720,w,w*(.33+.48*r()),choose(['#ffe77e21','#21764f18','#d4f56324','#3d63351a']),r()-.5)
  }
  for(let i=0;i<9900;i++){
    const x=r()*1280,y=r()*720,w=1+r()*3.6
    const col=choose(['#ffd45b75','#d9f08480','#59823590','#637e4378'])
    patch(x,y,w,w*.51,col,r())
    if(i%7===0)patch(x+3,y-1,w,.9,col,-1)
    if(i%29===0){
      patch(x+1,y+1,2.5,1.5,'#3d55354a')
      patch(x,y,1.8,1.5,choose(['#fff7b1','#ffe17c','#fffad1']))
    }
  }
  const road=new Path2D()
  for(const p of path)road.lineTo(...p)
  const stroke=(curve,w,h)=>{
    c.lineWidth=w
    c.strokeStyle=h
    c.stroke(curve)
  }
  for(const [w,h] of [[102,'#46643955'],[92,'#5572388f'],[85,'#96622e'],[80,'#ffe58d'],[74,'#e1a458'],[61,'#edb668']])stroke(road,w,h)
  for(let i=0;i<2050;i++){
    const q=r()*(finish-1),[x,y]=position(q),[u,v]=position(q+1)
    const edge=i%4===0,d=(edge?(r()>.5?1:-1)*(.75+.25*r()):r()*2-1)*42
    const a=x+d*(v-y),b=y-d*(u-x)
    const col=choose(edge?['#9c612e9a','#ffd882ae','#975429ac']:['#fff2ad70','#ae63282e','#ffcd776a'])
    patch(a,b,(edge?2:1)+r()*3.8,1+r()*1.7,col,r()*PI)
  }
  for(let j=0;j<2;j++)for(let i=3;i<finish-15;i+=16+5*r()){
    const [x,y]=position(i),[u,v]=position(i+1),d=(j?1:-1)*(38+r()*2.3)
    const a=x+(v-y)*d,b=y-(u-x)*d
    c.save()
    c.translate(a,b)
    c.rotate(Math.atan2(v-y,u-x)+r()*.28-.14)
    rect(c,-7,-3,15,8,'#885b3696',3)
    rect(c,-7,-4,14,7,choose(['#dd9c5a','#e1a762','#f3c883','#c78b48']),3)
    line(c,-4,-3,3,-3,'#ffeaab90',1.3)
    c.restore()
  }
  const stream=new Path2D()
  for(let i=-21;i<=742;i+=4)stream.lineTo(river(i),i)
  for(const [w,h] of [[94,'#346845'],[87,'#99703e'],[81,'#664432'],[73,'#89e4bb'],[64,'#33c7bb'],[51,'#179ca8'],[31,'#278898']])stroke(stream,w,h)
  for(let i=0;i<410;i++){
    const y=r()*720,x=river(y)+r()*64-32
    patch(x,y,1+r()*2,1+r()*4,'#d8fff44d',-.5)
  }
  shade(65,235,92,59,.78)
  for(const [x,y,k,pine] of trees){
    shade(x+35*k,y+18*k,69*k,34*k,.53,.44)
    patch(x+35*k,y+18*k,46*k,(pine?19:27)*k,'#16233943',.44)
    shade(x,y,38*k,24*k,.82)
  }
  for(const [x,y,k] of stones)shade(x+4,y+2,18*k,11*k)
  for(const [x,y] of pads){
    shade(x+9,y+6,52,35,.57)
    shade(x,y,40,27,.64)
  }
  shade(1166,417,173,87,.83)
  shade(1227,457,173,106,.65,.47)
  c.beginPath()
  for(const p of [[1022,400],[1055,434],[1128,467],[1255,483],[1294,508],[1294,330],[1180,315]])c.lineTo(...p)
  c.fillStyle='#14143153'
  c.fill()
  shade(1124,443,107,41,.61)
  const v=c.createRadialGradient(608,355,287,608,355,754)
  v.addColorStop(0,'#faffc700')
  v.addColorStop(1,'#0631317e')
  rect(c,0,0,1280,720,v)
}

export function createScene(T,renderer){
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-640,640,360,-360,10,4100)
  camera.position.set(640,1610,360*D+1610)
  camera.lookAt(640,0,360*D)
  const {Batch,prim,group,canvasTexture,surface,halo}=workshop(T,scene)
  const R=rng(forestSeed),pick=a=>a[Math.floor(R()*a.length)]
  const clock={value:0},shapes=new Map()
  // Positions use gameplay x,y on the ground and a third, vertical coordinate.
  // Identical projected points can be moved toward the camera to keep actors
  // visible as they walk behind scenery.
  const set=(o,x,y,h=0,bias=0)=>{
    o.position.set(x,h+bias,y*D+bias)
    return o
  }
  const at=(x=0,y=0,h=0,bias=0,parent=scene)=>set(group(parent),x,y,h,bias)
  surface.uniforms.time=clock
  surface.vertexShader=surface.vertexShader
    .replace('attribute vec4 tint;', 'attribute vec4 tint; uniform float time;')
    .replace('gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);',`
      vec3 p=position;
      if(tint.a< -3.){
        float foot=sign(p.x);
        float stride=sin(time*12.+modelMatrix[3].x*.04);
        p.z+=3.3*stride*foot;
        p.y+=max(0.,stride*foot)*3.;
        hue.a=0.;
      } else if(tint.a<-.01){
        float w=time*1.8+p.x*.012+p.z*.008;
        p.x+=sin(w)*(-tint.a)*1.7;
        p.z+=sin(w*1.37)*(-tint.a)*1.5;
        hue.a=0.;
      }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    `)
  const toVec=p=>[p[0],-p[2],p[1]*D]
  class Parts extends Batch {
    block(x,y,h,w,d,t,col,turn=0,shine=0){
      this.box(col,x,-h,y*D,w,t,d,shine,0,turn)
    }
    dome(x,y,h,w,d,t,col,shine=0,n=1){
      this.add(n===0?prim.stone:n===1?prim.orb:n===2?prim.dot:prim.ball,col,x,-h,y*D,w,t,d,shine)
    }
    column(x,y,h,r,b,l,col,n=10,shine=0,turn=0){
      const ratio=Math.round(b/r*1000)/1000,key=n+':'+ratio
      if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(ratio,1,1,n))
      this.add(shapes.get(key),col,x,-h-l*.5,y*D,r,l,r,shine,0,turn)
    }
    strut(a,b,w,col,d=0,shine=0){
      this.link(col,toVec(a),toVec(b),w,d,shine)
    }
    panel(a,b,c,d,col,shine=0){
      this.tri(toVec(a),toVec(b),toVec(c),col,shine)
      this.tri(toVec(b),toVec(c),toVec(d),col,shine)
    }
  }
  const trees=[],stones=[]
  for(let j=0;j<3;j++)for(let x=-30;x<1350;x+=53+R()*26){
    const k=.72+R()*.61
    const clearance=abs(x-912)<78?64:abs(x-692)<165?29:0
    trees.push([x,20+j*51+R()*23-clearance,k,R()>.44])
    trees.push([x,738+j*51+R()*23,k,R()>.6])
  }
  for(const p of [[8,345,1.12],[14,469,1.3],[10,590,1.17],[159,488,.78],[182,549,1.12],
    [1022,203,.97],[1165,164,1.32],[1256,234,.95],[1259,317,.88],[1234,534,1.21],[1146,586,.83],
    [1197,621,1.15],[1246,669,.96],[338,137,.81],[510,660,.79],[764,660,.76],[865,610,.72]]){
    trees.push([...p,R()>.36])
  }
  for(let j=0;j<52;j++){
    const y=R()*720
    if(abs(y-223)>66)stones.push([river(y)+(j%2?1:-1)*(37+R()*11),y,R()*.88+.48])
  }
  for(const [x,y] of trees)if(R()>.35)stones.push([x+11,y+11,R()*.81+.37])
  const ground=new T.Mesh(new T.PlaneGeometry(1280,720*D),
    new T.MeshBasicMaterial({map:canvasTexture(1280,720,c=>meadow(c,trees,stones))}))
  ground.rotation.x=-PI/2
  set(ground,640,360)
  scene.add(ground)


  function grove(){
    const b=new Parts()
    const summer=[
      ['#477a37','#78b23a','#b5d749','#e0eb7a'],
      ['#13634d','#20855a','#5cba53','#91d458'],
      ['#ad4d2b','#e27425','#fda934','#ffdf73'],
      ['#7c402d','#bb4c23','#f9762b','#ffaa37']
    ]
    for(const [x,y,k,pine] of trees){
      const h=(54+R()*40)*k
      b.column(x,y,0,10*k,6*k,h*.79,pick([bark,timber]),7)
      for(const side of [-1,1])b.strut([x,y,3],[x+side*16*k,y+7*k,1],4*k,bark)
      if(pine){
        const cols=R()>.6?['#154e4c','#20654b','#318348','#6a9e38']:['#194948','#246859','#358978','#62b17c']
        for(let j=0;j<4;j++){
          const rad=(41-j*6)*k,top=11+j*19*k
          b.column(x,y,top,rad,1,51*k,cols[j],8,-j*.44,j*.32)
          b.column(x,y,top-3,rad*.83,rad,4,cols[max(0,j-1)],8,-j*.4,j*.32)
        }
      }else{
        const colors=pick(summer)
        b.dome(x,y,h*.79,42*k,38*k,34*k,colors[0],-.35)
        for(let j=0;j<8;j++){
          const a=TAU*j/8,p=x+cos(a)*25*k,q=y+sin(a)*18*k
          const z=h*.84+(R()-.5)*14
          b.dome(p,q,z,20*k,20*k,(17+R()*8)*k,colors[1],-.74)
          b.dome(p-4,q-3,z+11*k,17*k,19*k,16*k,colors[2],-.84,0)
        }
        b.dome(x-6,y-3,h*.84+20*k,32*k,31*k,26*k,colors[2],-.87)
        b.dome(x-12,y-8,h*.84+34*k,21*k,19*k,17*k,colors[3],-.99,0)
      }
    }
    for(const [x,y,k] of stones)b.dome(x,y,4,10*k,7*k,10*k,pick(['#746458','#9e9870','#b1996c','#68675c']),0,0)
    for(let i=0;i<180;i++){
      const q=R()*(finish-1),[x,y]=position(q),[a,d]=position(q+1)
      const v=(R()<.5?-1:1)*(46+12*R())
      const u=x+(d-y)*v,z=y-(a-x)*v
      if(u<132)continue
      for(let j=-1;j<=1;j++){
        const p=[u+j*4,z,0],r=[u+j*1.5,z+1,0],tip=[u+j*7,z-1,R()*7+5]
        b.tri(toVec(p),toVec(r),toVec(tip),pick(['#719b30','#97b72c','#ebdf6c']),-.34)
      }
    }
    for(const [x,y] of [[200,430],[164,578],[349,156],[755,594],[546,597],[1035,528],[924,235],[363,260],[228,644],[70,318],[1216,495],[607,111]]){
      for(let j=0;j<4;j++){
        const u=x+j*10,v=y+sin(j*2.3)*6,k=.55+R()*.59
        b.column(u,v,0,3.2*k,2.6*k,12*k,milk,6)
        b.dome(u,v,12*k,8*k,8*k,6*k,j%3?'#f6422b':'#ff9424',.15,2)
        b.dome(u-3*k,v+2*k,16*k,2.2*k,2.2*k,1.9*k,milk,0,0)
        b.dome(u+4*k,v,16*k,1.7*k,1.7*k,1.6*k,milk,0,0)
      }
    }
    const fence=(x,y,n)=>{
      for(let i=0;i<n;i++){
        const u=x+24*i
        b.block(u,y,11,6,6,23,timber,.16)
        b.column(u,y,22,4,.5,7,ochre,4)
        if(i<n-1)for(const z of [6,15])b.block(u+12,y+2,z,25,4,5,z===15?ochre:bark)
      }
    }
    fence(256,632,6);fence(744,111,4);fence(1015,594,4);fence(116,146,4)
    // A cambered bridge over the stream.
    for(let i=0;i<11;i++){
      const x=-7+i*13.5,h=10+7*sin(i/10*PI)
      b.block(x,223,h,13.2,121,8,pick([ochre,'#d99450','#be7336']),.01)
      for(const y of [187,259])b.column(x,y,h+4,1.8,1.8,1,coffee,5)
    }
    for(const y of [179,267])for(let i=0;i<4;i++){
      const x=i*41
      b.column(x,y,0,7.7,7.2,32,bark,9)
      b.column(x,y,31,7.4,7.4,2,'#e49b5a',9)
      b.column(x,y,26,8.2,8.2,2,coffee,9)
      if(i<3)b.block(x+20,y,24,42,5,5,timber)
    }
    b.mesh()
  }
  grove()
  const waterRipple=new Parts()
  for(let i=0;i<78;i++){
    const y=13+R()*675,x=river(y)+(R()-.5)*43
    waterRipple.block(x,y,1,1+R()*2,4+R()*12,.52,i%3?'#6bd9c6':'#cefff4',.16*sin(y*.025),2)
  }
  const stream=waterRipple.mesh()

  function castle(){
    const b=new Parts(),flags=[]
    const stone='#e9c695',sienna='#9c7663',cap='#fff0c4',flag='#e8354f'
    const standard=(x,y,z,k=1)=>{
      b.column(x,y,z,1.75,1.75,51*k,coffee,7)
      b.dome(x,y,z+51*k,3.8,3.8,4,honey,.45)
      const f=new Parts()
      for(let j=0;j<8;j++){
        const X=j*5*k,W=X+5*k,H=19*k
        const a=sin(.7*j)*3,c=sin(.7*j+.7)*3
        f.panel([X,a,0],[X,a,-H],[W,c,0],[W,c,-H],j%3?flag:'#b81e49',-.5-j*.14)
        f.strut([X,a,-H],[W,c,-H],1,honey)
      }
      f.tri(toVec([40*k,-2,0]),toVec([40*k,-2,-19*k]),toVec([55*k,0,-13*k]),flag,-2)
      flags.push(set(f.mesh(),x,y,z+46*k))
    }
    function turret(x,y,r,z,k=1){
      b.column(x,y,0,r+6,r+3,14,sienna,14)
      b.column(x,y,14,r,r*.9,z-14,stone,14)
      for(let h=17;h<z-11;h+=18){
        const radius=r*(1-.095*h/z)
        b.column(x,y,h,radius+1,radius+1,1.65,brick,14)
        for(let j=-1;j<=1;j++){
          const a=j*.79+sin(h*.12)*.4
          b.block(x+radius*sin(a),y+radius*cos(a)/D,h+6,1.55,1,10,brick,a)
        }
      }
      for(const a of [-.87,0,.87]){
        const X=x+r*.93*sin(a),Y=y+r*.93*cos(a)/D
        b.block(X,Y,z-29,9,2.5,21,coffee,a)
        b.dome(X,Y,z-19,4.7,4.7,5,coffee)
        b.block(X+sin(a),Y+cos(a),z-27,4,3,14,'#ffbf4c',a,2)
      }
      b.column(x,y,z-7,r*.94,r+5,7,sienna,14)
      b.column(x,y,z,r+5,r+5,9,cap,14)
      b.column(x,y,z+9,r+7,r+7,5,coffee,14)
      for(let i=0;i<5;i++){
        const rad=(r+11)*(1-i*.185)
        const H=z+13+i*14*k
        b.column(x,y,H,rad,rad*.97,4.5,'#12455f',12,0,i*.03)
        b.column(x,y,H+3,rad*.995,max(1,rad*.99-r*.34),18*k,i%2?lake:'#2997ad',12,.15,i*.03)
        for(let j=0;j<7;j++){
          const a=j*PI/6-PI/2+i*.03
          const next=max(1,rad*.99-r*.34)
          b.strut([x+rad*sin(a),y+rad*cos(a)/D,H+3],
            [x+next*sin(a),y+next*cos(a)/D,H+3+18*k],.8,'#165777')
        }
      }
      const top=z+13+74*k
      b.column(x,y,top-5,6,1,15,honey,8,.48)
      b.dome(x,y,top+5,5,5,5,honey,.6)
      if(k>=1)standard(x,y,top+4,k)
    }
    const wall=(x,y,w,z)=>{
      b.block(x,y,z*.5,w,82,z,brick)
      for(let j=0;j<z/15;j++)for(let k=0;k<7;k++){
        const u=x-w*.5+13+k*23+(j%2)*11
        if(u>x+w*.5)continue
        b.block(u,y+29.6,7.5+j*15,22.6,5,14.5,pick([stone,cap,'#f4d6a0']))
      }
      b.block(x,y,z-2,w+5,89,9,sienna)
      b.block(x,y,z+4,w+7,91,6,cap)
      b.block(x,y-1,z+8,w-8,69,3,sienna)
      for(let j=0;j<10;j++)b.block(x-64+14*j,y-2,z+10,13.5,65,2,j%2?brick:'#cea981')
      for(const y0 of [y-25,y+17])b.block(x,y0,z+12,w-7,4,3,timber)
      for(let i=-3;i<=3;i++){
        b.block(x+i*22,y-27,z+15,15,15,18,brick)
        b.block(x+i*22,y-27,z+25,16,16,4,cap)
        b.block(x+i*22,y+26,z+15,15,15,18,stone)
        b.block(x+i*22,y+26,z+25,16,16,4,cap)
      }
    }
    turret(1208,332,30,168,1)
    turret(1110,333,38,196,1.13)
    b.block(1154,345,72,110,63,144,brick)
    for(let j=0;j<4;j++){
      b.block(1154,345,147+j*9,102-18*j,66-14*j,9,j%2?teal:lake)
      b.block(1154,345,146+j*9,105-18*j,68-14*j,2,'#103650')
    }
    for(const x of [1141,1156,1171]){
      b.block(x,368,127,7,5,21,coffee)
      b.block(x,370,128,4,2,14,honey,0,2)
    }
    wall(1132,390,154,105)
    turret(1051,399,28,133,.88)
    turret(1215,399,28,133,.88)
    for(let j=0;j<4;j++)b.block(1132,432+j*7,9-j*2.3,79+j*9,12,7,j%2?brick:'#bc916a')
    // Recessed oak gate and alternating arch voussoirs.
    b.block(1132,423,31,67,11,62,coffee)
    b.dome(1132,423,60,33,7,32,coffee,0,3)
    for(let j=-3;j<=3;j++){
      const h=54+sqrtSafe(27**2-(j*7.4)**2)
      b.block(1132+j*7.4,428,h*.5,7.1,4,h,j%2?timber:bark)
    }
    for(const h of [24,52])b.block(1132,430,h,53,4,5,coffee)
    for(const side of [-1,1])b.dome(1132+side*6,432,37,3.7,3.7,3.7,honey,.72)
    for(let i=0;i<11;i++){
      const a=PI/11*(i+.5)
      b.box(i===5?honey:cap,1132+34*cos(a),-56-34*sin(a),429*D,11,10,12,.07,0,0,a)
    }
    for(const side of [-1,1]){
      for(let i=0;i<5;i++)b.block(1132+side*34,428,6+i*11,11,13,10.6,cap)
      b.block(1132+side*52,426,56,10,10,17,coffee)
      b.block(1132+side*52,428,58,8,10,12,'#ffce50',0,2)
      b.column(1132+side*52,427,65,10,.6,11,teal,6)
      b.block(1132+side*48,425,97,18,3,38,flag)
      b.block(1132+side*48,426,113,22,6,4,honey)
      b.dome(1132+side*48,427,98,6,2,8,honey,.45,0)
    }
    b.mesh()
    return flags
  }
  function sqrtSafe(x){return Math.sqrt(max(0,x))}
  const flags=castle()


  const disks=new Parts(),towerModels=[]
  for(const [i,[x,y]] of pads.entries()){
    const ice=cold(i),spark=ice?frost:honey,wood=ice?'#446379':'#764027'
    disks.column(x,y,0,36,34,15,wood,14)
    for(let j=0;j<13;j++){
      const a=TAU*j/13
      disks.column(x+cos(a)*31,y+sin(a)*31/D,1,6,4,13,j%2?bark:timber,6)
    }
    disks.column(x,y,14,35,35,3,'#f5c780',16)
    disks.column(x,y,17,30,30,1.4,timber,16)
    disks.column(x,y,18,28,28,1.4,'#e5a851',16)
    disks.column(x,y,19,25,25,1.5,wood,16)
    disks.column(x,y,20.5,21,21,.8,'#35293a',16)
    const tower=at(x,y,19),unbuilt=new Parts()
    unbuilt.block(0,0,4,24,6,3,spark,0,2)
    unbuilt.block(0,0,4.2,6,24,3,spark,0,2)
    const marker=unbuilt.mesh(tower)
    const base=new Parts()
    base.column(0,0,1,24,20,10,coffee,10)
    for(let j=0;j<4;j++){
      base.column(0,0,9+j*11,20-j,20-j,10.8,j%2?brick:milk,10,.04,j*.26)
      for(let k=-1;k<=1;k++){
        const a=k*1.9+.38*j
        base.block((20-j)*sin(a),(20-j)*cos(a)/D,14+j*11,1.4,1.4,10,'#836055',a)
      }
    }
    base.column(0,0,45,19,26,6,wood,10)
    base.column(0,0,51,25,25,6,spark,10,.39)
    base.column(0,0,57,25,25,4,coffee,10)
    base.block(0,13,30,10,4,18,coffee)
    base.dome(0,13,39,5,3,5,coffee)
    base.block(0,15,32,5,3,13,spark,0,2)
    const crystal=new Parts()
    if(ice){
      for(let j=0;j<5;j++){
        const a=j*TAU/5
        base.column(20*sin(a),20*cos(a)/D,59,6,.25,20,teal,5,.13)
      }
      crystal.column(0,0,-18,.2,12,19,'#25cdea',6,.55)
      crystal.column(0,0,1,12,.15,21,'#71faff',6,.65)
    }else{
      for(let j=0;j<3;j++){
        base.column(0,0,60+j*8,29-8*j,18-8*j,12,j===1?'#f36d26':'#cf3527',9,.11)
        base.column(0,0,60+j*8,29-8*j,28-8*j,2,'#9a352a',9)
      }
      crystal.dome(0,0,0,8,8,8,'#fff398',.71,2)
      crystal.column(0,0,-13,4,3,11,honey,9,.34)
    }
    const pillar=base.mesh(tower),jewel=crystal.mesh(tower)
    const beacon=halo(tower,0,-85,0,80,80,spark,.49)
    beacon.quaternion.copy(camera.quaternion)
    const cast=halo(scene,x,-1,y*D,116,67,'#181b2b',.75,false)
    cast.rotation.x=-PI/2
    towerModels.push({marker,pillar,jewel,beacon,cast})
  }
  disks.mesh()
  function magician(i){
    const root=at(0,0,0,305),figure=at(0,0,0,0,root)
    const b=new Parts(),col=party[i],cape=i?'#d7395d':'#078bbf',dark=i?'#862254':'#1b4689'
    b.column(0,0,7,23,12,34,cape,12)
    b.column(0,0,7,23.5,22,5,dark,12)
    b.column(0,0,12,22,21,2,honey,12,.31)
    b.column(0,0,24,18,17,5,coffee,12)
    b.block(0,12,25,9,4,7,honey,0,.5)
    b.dome(0,-3,47,22,20,23,col,.11,3)
    b.dome(0,5,48,19,19,17,'#221c36',.03,3)
    for(const s of [-1,1]){
      b.dome(s*7,16,55,3,3,5.8,'#fffad3',2,2)
      b.dome(s*14,14,49,3,2,1.8,dark)
      b.dome(s*19,3,33,7,8,9,dark)
      b.dome(s*21,7,31,7.3,7.3,7.3,cape)
      b.dome(s*22,10,32,5.5,6,6,'#462740')
    }
    // A swept hat brim frames the face, even viewed from above.
    b.column(0,-12,61,33,30,5,dark,13)
    b.column(0,-12,66,31,22,5,col,13,.12)
    b.column(0,-12,70,22,13,16,cape,11)
    b.column(0,-12,71,22,19,5,coffee,11)
    b.column(-3,-12,84,14,7,16,col,10)
    b.strut([-4,-12,96],[-19,-16,105],6,cape)
    b.dome(-20,-16,105,5,5,5,honey,.5)
    b.dome(0,2,75,5,4,6,honey,.6,0)
    b.strut([23,11,7],[31,10,68],3,timber)
    b.strut([29,10,55],[31,10,67],4,honey)
    b.column(31,10,65,.1,8,10,col,5,.51)
    b.column(31,10,75,8,.1,11,milk,5,.51)
    b.mesh(figure)
    const boots=[-1,1].map(s=>{
      const f=new Parts()
      f.dome(s*10,5,7,9,12,7,coffee,0,2)
      f.dome(s*10,10,7,8,6,6,dark)
      return f.mesh(root)
    })
    const aura=halo(figure,31,-75,14,44,44,col,.61)
    aura.quaternion.copy(camera.quaternion)
    return {figure,root,boots}
  }
  const mages=[magician(0),magician(1)]
  function monster(k){
    const b=new Parts(),hide=['#7dc041','#ee7735','#b86abc','#696cc1'][k]
    const inner=['#537c2c','#97432c','#803b87','#4e3780'][k]
    const armor=k>=2?'#554362':'#c74325'
    b.dome(0,0,16,12,10,12,armor)
    b.column(0,0,9,12,12,4,coffee,8)
    b.block(0,7,12,5,3,4,honey)
    b.dome(0,.5,31,17,15,15,hide,.02,2)
    b.dome(0,7,27,13,9,8,hide,0,2)
    b.dome(0,11,32,5,5,4,inner)
    b.dome(0,12,26,8,3,3,coffee)
    for(const s of [-1,1]){
      b.dome(s*12,1,18,5,6,7,hide)
      b.dome(s*14,4,16,5,5,5,inner)
      b.dome(s*8,3,5,6,8,5,coffee,-4.5+s*.67,1)
      b.dome(s*7,9,37,5,4,5,coffee)
      b.dome(s*7,11,39,2.6,2.6,2.3,'#fff271',2,0)
      b.strut([s*3,10,39],[s*12,7,45],2.2,inner)
      b.column(s*6,13,25,2.5,.1,6,milk,5)
      b.tri(toVec([s*12,-2,40]),toVec([s*29,-4,45]),toVec([s*15,4,27]),hide)
      b.tri(toVec([s*14,0,37]),toVec([s*25,-3,42]),toVec([s*17,4,31]),inner)
    }
    if(k<2){
      for(let i=0;i<3;i++)b.column((i-1)*5,-3,41,3.6,.1,i===1?10:7,inner,5)
    }else{
      b.column(0,-4,40,18,13,10,k===3?'#d79533':slate,10,.16)
      b.column(0,-4,39,19,19,4,k===3?honey:coffee,10)
      b.dome(0,8,46,4,4,5,k===3?'#ff4466':honey,.44,0)
      for(const side of [-1,1]){
        b.strut([side*14,-4,44],[side*22,-5,52],3.5,milk)
        b.column(side*22,-5,51,3.6,.1,9,milk,5)
        b.dome(side*15,0,23,8,9,7,slate,.28)
      }
      if(k===3)for(let i=-1;i<=1;i++)b.column(i*8,-3,48,5,.1,15,honey,5,.4)
    }
    return b.mesh()
  }
  const enemyModels=[0,1,2,3].map(monster)
  for(const m of enemyModels)m.visible=false
  const pool=[]
  const shadow=(size=74)=>{
    const disk=halo(scene,0,0,0,size,size,'#191425',.78,false)
    disk.rotation.x=-PI*.5
    return disk
  }
  const playerShadows=[shadow(79),shadow(79)]
  function slot(j){
    if(pool[j])return pool[j]
    const actor=enemyModels[0].clone()
    scene.add(actor)
    return pool[j]={actor,shade:shadow(59)}
  }
  for(const shape of shapes.values())shape.dispose()
  shapes.clear()


  function draw(s,view,c){
    const t=s.t
    clock.value=t
    stream.position.z=sin(t*1.9)*7
    for(let j=0;j<flags.length;j++)flags[j].rotation.y=.31*sin(t*2.7+j*.8)
    for(const [i,tower] of towerModels.entries()){
      const a=s.towers[i],lev=a.lv,p=lev?1:0
      const stretch=1+.15*max(0,lev-1)+.095*sin(a.build*19)*(a.build/.53)
      tower.marker.visible=!p
      tower.pillar.visible=tower.jewel.visible=!!p
      tower.pillar.scale.y=stretch
      tower.jewel.position.y=(cold(i)?105:93)*stretch+sin(t*3+i)*3
      tower.jewel.rotation.y=t*1.6+i
      tower.beacon.position.y=lev?tower.jewel.position.y:6
      tower.beacon.material.opacity=lev?.42+a.hit*2.8:.23+.09*sin(t*3+i)
      tower.beacon.scale.setScalar(lev?81:57)
      tower.cast.visible=!!p
      set(tower.cast,pads[i][0]+28,pads[i][1]+12,1)
      tower.cast.rotation.z=-.55
    }
    const [a,b]=s.p,spread=max(0,55-abs(a.x-b.x))*.5*max(0,1-abs(a.y-b.y)/69)
    for(const [i,p] of s.p.entries()){
      const {root,figure,boots}=mages[i]
      const x=clamp(p.x+(a.x<=b.x?1:-1)*(i?1:-1)*spread,32,1248)
      set(root,x,p.y,0,305)
      set(playerShadows[i],x+4,p.y+3,1)
      const step=sin(p.step)
      figure.position.y=abs(step)*3+sin(t*3+i)*1.5+p.cast*10
      figure.rotation.z=.04*step
      figure.rotation.y=.18*p.face
      figure.scale.x=p.face
      boots[0].position.z=step*5
      boots[1].position.z=-step*5
      boots[0].position.y=max(0,step)*5
      boots[1].position.y=max(0,-step)*5
    }
    for(let j=0;j<max(pool.length,s.mobs.length);j++){
      const {actor,shade}=slot(j),e=s.mobs[j]
      actor.visible=shade.visible=!!e
      if(!e)continue
      const [x,y]=position(e.q),[u,v]=position(min(finish,e.q+2)),k=[1,.88,1.2,1.87][e.k]
      const stride=e.root?0:sin(e.q*.15)
      actor.geometry=enemyModels[e.k].geometry
      actor.rotation.set(-.09,.28*(u-x),-.052*stride)
      actor.scale.set(k,k*(1+.035*stride),k)
      set(actor,x,y,abs(stride)*3*k+e.hit*40,168)
      set(shade,x+3,y+2,1)
      shade.scale.setScalar(58*k)
    }
    renderer.render(scene,camera)
    signals(c,s,view)
  }
  return {scene,draw}
}

function signals(c,s,view){
  c.save()
  c.lineJoin=c.lineCap='round'
  for(let j=0;j<36;j++){
    const x=(j*103.7+s.t*9)%1280,y=(j*181.4+12*sin(j+s.t))%720
    star(c,x,y,1.6+1.5*sin(s.t*2+j),'#fffdb4bf')
  }
  if(s.hurt)glow(c,1121,410,173,'#ff4b45ae')
  for(const [i,p] of s.p.entries()){
    if(p.cast)magic(c,p,i,s.t)
    if(p.near>=0&&!(s.solo&&i)){
      const [x,y]=pads[p.near]
      circle(c,x,y,range(s.towers[p.near]),party[i]+'14',party[i]+'da',1.8)
      c.beginPath()
      c.ellipse(x,y-9,40,29,0,0,TAU)
      c.strokeStyle=party[i]
      c.lineWidth=2
      c.stroke()
    }
  }
  for(const [i,a] of s.towers.entries()){
    if(!a.lv)continue
    const [x,y]=pads[i],hue=cold(i)?frost:honey
    rect(c,x-20,y,40,13,'#38293b',5)
    for(let j=0;j<3;j++)circle(c,x-12+12*j,y+6.5,3.9,a.lv>j?hue:'#76635a')
    if(!a.hit)continue
    const u=a.x,v=a.y-25,h=y-74-9*(a.lv-1)
    c.save()
    c.globalAlpha=a.hit/.142
    line(c,x,h,u,v,hue+'8a',11)
    line(c,x,h,u,v,hue,5)
    line(c,x,h,u,v,'#fffeda',1.6)
    star(c,u,v,16,'#ffffdf')
    glow(c,u,v,44,hue+'be')
    c.restore()
  }
  for(const e of s.mobs){
    const [x,y]=position(e.q),k=[1,.88,1.2,1.87][e.k],u=y-(e.k>1?55:45)*k
    if(e.root){
      for(let j=0;j<3;j++)line(c,x-19*k,y-(4+j*5)*k,x+17*k,y-(14+j*4)*k,'#35793c',4)
      star(c,x+14*k,y-18*k,7*k,'#b1fe60')
    }else if(e.slow)star(c,x-18*k,y-23*k,7*k,'#98feff')
    if(e.hit)glow(c,x,y-18*k,30*k,'#fff194af')
    rect(c,x-17*k,u-6,34*k,6,'#462d2b',3)
    rect(c,x-16*k,u-5,32*k*e.h/e.m,4,e.slow?frost:'#f66154',2)
  }
  for(const [x,y,at,k] of s.effects){
    const f=clamp((s.t-at)/.65,0,1)
    for(let j=0;j<12;j++){
      const dx=cos(j*2.4)*f*50,dy=sin(j*2.4)*f*31-f*37
      star(c,x+dx,y+dy-25,7*(1-f),j%2?'#fff4c2':k===3?frost:party[k]||honey)
    }
  }
  hud(c,s,view)
  c.restore()
}
