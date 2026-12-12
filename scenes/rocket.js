import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { circuit, at } from '../games/rocket.js'
import { TAU, mix, clamp, rng, label, line, circle, rect } from '../lib/kit.js'

const paint=['#52f5ff','#ff7392','#ffdf43','#95f845']
const trim=['#0098bb','#c32354','#ed7615','#219c55']
const ink='#151932', ivory='#fff6d5'
const {sin,cos,abs,PI}=Math

function canvas(w,h){
  const a=document.createElement('canvas')
  a.width=w;a.height=h
  return a.getContext('2d')
}
function texture(T,c){
  const tex=new T.CanvasTexture(c.canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
function ellipse(c,x,z,rx,rz,col,ang=0){
  c.beginPath();c.ellipse(x,z,rx,rz,ang,0,TAU);c.fillStyle=col;c.fill()
}
function polygon(c,points,col){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath();c.fillStyle=col;c.fill()
}

// The tarmac, sand and projected sun shadows share one atlas. Normalized
// distance along the actual course drives both painted and raised details.
function surface(tr,r){
  const c=canvas(3072,1920)
  c.scale(1.5,1.5);c.translate(384,280)
  rect(c,-384,-280,2048,1280,'#f6aa60')
  for(let i=0;i<1100;i++){
    const x=r()*2100-400,z=r()*1350-300,w=8+r()*95,h=w*(.12+r()*.3)
    polygon(c,[[x-w,z],[x-w*.4,z-h*.55],[x+w*.22,z-h*.7],[x+w,z-h],[x+w*.3,z+h*.04],[x-w*.4,z+h*.16]],
      i%2?'#ffce7b66':'#df744838')
  }
  for(let i=0;i<29000;i++){
    const x=r()*2048-384,z=r()*1280-280
    rect(c,x,z,.8+r()*3,.6+r(),i%3?'#ffdf945f':'#ad47353b')
  }
  c.beginPath()
  for(const a of tr.table)c.lineTo(a.x,a.y)
  c.closePath();c.lineJoin='round'
  for(const [w,col] of [[151,'#e58949'],[144,'#ffcf81'],[132,'#bc7149'],[125,'#673939'],[117,'#282336'],[105,'#fdf1c8'],[99,'#373746'],[86,'#414252']]){
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  for(let i=0;i<21500;i++){
    const a=at(tr,r()*tr.len,(r()-.5)*98)
    rect(c,a.x,a.y,.45+r()*1.5,.4+r()*.9,i%2?'#1813294a':'#a3b3d632')
  }
  for(let i=0;i<86;i++){
    const d=r()*tr.len,l=r()*60-30
    if(abs(at(tr,d).turn)<.36)continue
    for(const side of [-1,1]){
      c.beginPath()
      for(let j=0;j<36;j++){
        const q=at(tr,d-66+4*j,l+7*side+sin(j*.13+i)*8)
        c.lineTo(q.x,q.y)
      }
      c.lineWidth=1.2+r()*1.4;c.strokeStyle='#13142b52';c.stroke()
    }
  }
  for(let j=1;j<65;j++){
    const a=at(tr,tr.len*j/65)
    c.save();c.translate(a.x,a.y);c.rotate(a.ang)
    if(j%5===3){
      for(const u of [-6,4])polygon(c,[[u-4,-11],[u+1,-11],[u+9,0],[u+1,11],[u-4,11],[u+4,0]],'#ffefb59e')
    }else rect(c,-8,-1.1,16,2.2,'#fff7d87d')
    c.restore()
  }
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const p=at(tr,-i*51,22*s)
    c.save();c.translate(p.x,p.y);c.rotate(p.ang)
    c.strokeStyle='#fff5d2bf';c.lineWidth=1.75
    c.beginPath();c.moveTo(8,-16);c.lineTo(22,-16);c.lineTo(22,16);c.lineTo(8,16);c.stroke()
    c.restore()
  }
  const p=at(tr,0)
  c.save();c.translate(p.x,p.y);c.rotate(p.ang)
  rect(c,-11,-50,22,100,ivory)
  for(let j=0;j<14;j++)for(let k=0;k<3;k++)if((j+k)%2)rect(c,k*7-10.5,j*7-49,7.1,7.1,'#16162a')
  c.restore()
  // Scalloped oasis, pale mineral deposits and concentric shallows.
  const shore=[]
  for(let j=0;j<55;j++){
    const a=TAU*j/55,h=1+.068*sin(3*a)+.043*cos(7*a)
    shore.push([114*cos(a)*h,64*sin(a)*h])
  }
  for(const [scale,col] of [[1.21,'#e88d48'],[1.18,'#ffd179'],[1.11,'#ffe7a4'],[1.025,'#fbf4b3'],[1,'#80efcc'],[.92,'#3bdcd1'],[.77,'#21bccc'],[.66,'#1898c1']]){
    polygon(c,shore.map(([x,z])=>[892+x*scale,403+z*scale]),col)
  }
  for(let j=0;j<120;j++){
    const a=r()*TAU,l=Math.sqrt(r())*.87
    ellipse(c,892+cos(a)*l*114,403+sin(a)*l*63,1+r()*7,.35+r()*.59,'#d1ffed70')
  }
  return c
}

// Small geometry builder. Bake each assembly into a single vertex-coloured
// mesh. Only the cars, exhaust, trails and water change on the fly.
function workshop(T,scene,ground){
  const cube=new T.BoxGeometry(),rocks=new T.DodecahedronGeometry(),ball=new T.SphereGeometry(1,10,6)
  const cylinders=new Map(),col=new T.Color(),pos=new T.Vector3(),euler=new T.Euler()
  const v=new T.Vector3(),scale=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion()
  const shadows=canvas(2048,1280)
  shadows.translate(384,280);shadows.fillStyle='#240e34'
  let pts=[],rgb=[],bake=true

  function shadow(x,z,a,b,opacity=.45){
    if(!bake)return
    ground.save();ground.translate(x,z);ground.scale(a,b)
    const g=ground.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(80,26,36,'+opacity+')');g.addColorStop(1,'#501a2400')
    rect(ground,-1,-1,2,2,g);ground.restore()
  }
  function add(x,y,z){
    pts.push(x,y,z);rgb.push(col.r,col.g,col.b)
    if(bake){
      if(pts.length%9===3)shadows.beginPath()
      shadows.lineTo(x+y*.73,z-y*.48)
      if(pts.length%9===0)shadows.fill()
    }
  }
  function face(color,a,b,c,d){
    col.set(color)
    add(...a);add(...b);add(...c)
    if(d){add(...c);add(...d);add(...a)}
  }
  function piece(geo,color,x,y,z,w,h,d,ry=0,rz=0,rx=0){
    col.set(color)
    if(ry?.isQuaternion)q.copy(ry)
    else q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    m.compose(pos.set(x,y,z),q,scale.set(w,h,d))
    const a=geo.attributes.position,idx=geo.index,n=idx?idx.count:a.count
    for(let j=0;j<n;j++){
      v.fromBufferAttribute(a,idx?idx.getX(j):j).applyMatrix4(m)
      add(v.x,v.y,v.z)
    }
  }
  const box=(color,...args)=>piece(cube,color,...args)
  function cylinder(color,x,y,z,rad,h,ratio=1,n=8,angle=0,roll=0,tilt=0){
    const key=ratio*1000+n
    if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(ratio,1,1,n))
    piece(cylinders.get(key),color,x,y,z,rad,h,rad,angle,roll,tilt)
  }
  function bar(color,a,b,r,n=6,ratio=1){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a)),h=dir.length()
    const qa=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
    cylinder(color,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,ratio,n,qa)
  }
  function mesh(parent=scene,mat){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.computeVertexNormals()
    const o=new T.Mesh(geo,mat||new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:9,specular:0x0e0b12}))
    parent.add(o);pts=[];rgb=[]
    return o
  }
  function finish(){
    bake=false
    ground.save();ground.globalAlpha=.35;ground.filter='blur(1.45px)'
    ground.drawImage(shadows.canvas,-384,-280);ground.restore()
    const floor=new T.Mesh(new T.PlaneGeometry(2048,1280),new T.MeshBasicMaterial({map:texture(T,ground)}))
    floor.rotation.x=-PI/2;floor.position.set(640,0,360);scene.add(floor)
    const base=new T.Mesh(new T.PlaneGeometry(6400,5400),new T.MeshBasicMaterial({color:0xf4a359}))
    base.rotation.x=-PI/2;base.position.set(640,-.45,360);scene.add(base)
  }
  return {mesh,finish,box,cylinder,bar,piece,face,shadow,rocks,ball}
}

function desert(T,scene,tr,w,r){
  const {piece,box,bar,cylinder,shadow,rocks,face}=w
  const distance=(x,z)=>Math.sqrt(tr.table.reduce((m,a)=>Math.min(m,(x-a.x)**2+(z-a.y)**2),Infinity))
  function pebble(x,z,size){
    if(distance(x,z)<size+76)return
    piece(rocks,r()<.55?'#d3663b':'#f48a47',x,size*.22,z,size,size*.76,size*.82,r()*PI)
  }
  function mesa(x,z,R,H){
    R=Math.min(R,distance(x,z)-73)
    shadow(x,z,R*1.5,R*1.22,.75)
    const angles=Array.from({length:10},(_,i)=>[i*TAU/10,.78+r()*.27])
    let prev
    for(const [k,h,col] of [[1,0],[.93,.1,'#942f33'],[.83,.21,'#ca4437'],[.72,.24,'#f46b3f'],[.67,.5,'#bc4135'],[.64,.58,'#ff8a4a'],[.58,.78,'#d35838'],[.63,.8,'#94303a'],[.65,.92,'#e15d3d'],[.58,1,'#ff9452']]){
      const ring=angles.map(([a,l])=>[x+R*k*l*cos(a)+H*h*.055,H*h,z+R*k*l*sin(a)*.85])
      if(prev)for(let j=0;j<ring.length;j++){
        const b=(j+1)%ring.length
        face(col,prev[b],prev[j],ring[j],ring[b])
        if(h===1)face('#ff9955',ring[b],ring[j],[x,H,z])
      }
      prev=ring
    }
    for(let i=0;i<7;i++){
      const a=r()*TAU,l=R*(.81+r()*.32)
      pebble(x+cos(a)*l,z+sin(a)*l*.83,3+r()*R*.16)
    }
  }
  for(const a of [
    [35,28,113,150],[130,13,64,107],[-58,135,120,78],[283,-121,156,196],
    [610,19,93,79],[696,5,53,104],[548,-48,61,111],[693,-160,126,199],
    [1199,20,120,155],[1270,116,114,168],[1202,229,67,76],[1310,286,84,78],
    [1488,400,166,158],[1530,600,132,173],[1326,668,120,111],[1194,726,94,88],
    [1174,768,144,110],[1042,853,141,117],[721,881,132,138],[539,858,130,85],
    [239,634,105,119],[298,610,65,68],[154,706,85,76],[-10,568,118,98],
    [42,481,68,72],[-126,408,105,126],[-209,244,118,178],
    [323,244,73,59],[389,252,58,82],[433,268,35,44],
    [555,385,72,66],[504,361,45,42],[584,355,34,40],[735,395,39,43]
  ])mesa(...a)
  function cactus(x,z,h){
    if(distance(x,z)<83||abs(x-615)<60&&abs(z-92)<45||abs(x-245)<55&&abs(z-269)<40)return
    const k=h/35,t=r()-.5
    const arm=(u,y)=>[x+u*k*cos(t),y*k,z+u*k*sin(t)]
    shadow(x,z,k*9,k*6)
    cylinder('#25805d',x,h*.48,z,k*4.3,h,.92)
    piece(rocks,'#68ba58',x,h*.97,z,k*4,k*4,k*4)
    for(const s of [-1,1]){
      const y=s===1?13:18
      bar('#23885c',arm(0,y-3),arm(s*10,y),k*3.2)
      bar('#43a357',arm(s*10,y-1),arm(s*10,y+10),k*3.2,7,.86)
      piece(rocks,'#99d553',...arm(s*10,y+10),k*2.8,k*2.8,k*2.8)
    }
    piece(rocks,'#ff3264',x,h+k*4,z,k*3,k*3.4,k*3)
    cylinder('#ffd443',x,h+k*7,z,k*1.5,k*1.9)
  }
  for(let j=0;j<810;j++){
    const x=r()*1970-350,z=r()*1190-250
    if(distance(x,z)<80 || (x>448&&x<1040&&z>287&&z<525))continue
    if(j%6===0)cactus(x,z,19+r()*30)
    else if(j%3===0){
      const s=4+r()*9
      for(let i=0;i<7;i++){
        const a=i*TAU/7
        face(i%2?'#aac143':'#699234',[x-sin(a)*s*.24,0,z+cos(a)*s*.24],
          [x+cos(a)*s,s*(.52+r()*.56),z+sin(a)*s],[x+sin(a)*s*.24,0,z-cos(a)*s*.24])
      }
    }else pebble(x,z,1+r()*5)
  }
  for(const [x,z] of [[275,316],[446,326],[488,430],[312,493],[214,534],[764,336],[939,321],[1087,56],[1113,639],[1222,312],[1028,481]])cactus(x,z,32+r()*13)

  // Palms with creased, two-tone fronds and leaning ringed trunks.
  for(const [x,z,h] of [[798,355,50],[824,340,39],[777,423,45],[966,470,43],[1018,436,58],[1046,420,42],[870,481,35]]){
    const bend=(x<890?-1:1)*9
    shadow(x,z,13,9)
    for(let i=0;i<7;i++){
      const a=t=>[x+bend*t*t,h*t,z-4*t]
      bar(i%2?'#a3532e':'#793d29',a(i/7),a((i+1)/7),3.25-i*.15,7,.85)
    }
    for(let i=0;i<11;i++){
      const a=i*TAU/11,L=(.44+r()*.25)*h
      const P=(u,v,y)=>[x+bend+L*(cos(a)*u-sin(a)*v),h+L*y,z-4+L*(sin(a)*u+cos(a)*v)]
      const root=P(0,0,0),tip=P(1,0,i%2?-.36:.02),ridge=P(.51,0,i%2?.18:.33)
      for(const side of [-1,1]){
        const edge=P(.47,side*.215,i%2?.04:.18)
        face(side===1?'#2a9762':'#72bd3d',root,ridge,edge)
        face(side===1?'#5bad43':'#b0da3c',ridge,edge,tip)
      }
    }
  }
  // Jetty and parasols on the beach.
  for(let i=0;i<11;i++)box(i%2?'#ba6735':'#df9050',922,2.3,432+4*i,18,2,3.7)
  for(const x of [913,931])for(const z of [432,459,472])cylinder('#633739',x,3,z,1.8,7)
  for(const [x,z,color] of [[852,467,'#ff4758'],[942,486,'#06abc5'],[988,453,'#ff6849']]){
    cylinder('#f7e8bd',x,8,z,.86,16)
    const P=i=>[x+14*cos(i*TAU/10),15,z+14*sin(i*TAU/10)]
    for(let i=0;i<10;i++)face(i%2?color:ivory,[x,20,z],P(i),P(i+1))
  }
  w.mesh()
  // Slow, changing sun flecks across the lagoon.
  for(let j=0;j<39;j++){
    const a=r()*TAU,l=Math.sqrt(r())*.76,x=892+cos(a)*l*114,z=403+sin(a)*l*63
    face('#ecfff1',[x-6,.26,z],[x,.26,z-.95],[x+6,.26,z],[x,.26,z+.95])
  }
  return w.mesh(scene,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide}))
}

function circuitDetails(T,scene,tr,w,r){
  const {box,face,cylinder,piece,rocks,shadow}=w
  const N=tr.table.length
  // A parallel curve can fold back into the racing line on a hairpin.
  // Clip those kerbs to the shoulder of the nearest section of track.
  const outside=([x,,z])=>!tr.table.some(p=>(p.x-x)**2+(p.y-z)**2<51.8**2)
  for(let j=0;j<N;j++)for(const side of [-1,1]){
    const f=(k,offset,y)=>{
      const a=tr.table[(k+N)%N]
      return [a.x-side*offset*sin(a.ang),y,a.y+side*offset*cos(a.ang)]
    }
    const color=j%8<4?'#fa3d39':'#fff2da'
    const a=f(j,52,.22),b=f(j+1,52,.22),c=f(j+1,60,2.3),d=f(j,60,2.3)
    if((c[0]-d[0])*cos(tr.table[j].ang)+(c[2]-d[2])*sin(tr.table[j].ang)>.2 && outside(a)&&outside(b)&&outside(c)&&outside(d)){
      face(color,a,b,c,d)
      face(j%8<4?'#bc273d':'#cba486',d,c,f(j+1,60,0),f(j,60,0))
    }
    const left=side*tr.table[j].turn<-.41
    if(left){
      const A=f(j,69,0),B=f(j+1,69,0),C=f(j+1,69,8.5),D=f(j,69,8.5)
      face(j%10<5?'#263358':'#f7b633',A,B,C,D)
      face('#ffeece',D,C,f(j+1,73,8.5),f(j,73,8.5))
      face('#833b36',f(j,73,0),f(j+1,73,0),f(j+1,73,8.5),f(j,73,8.5))
      if(j%8===0)box('#ffffff',...f(j,70,6),2,13,4,-tr.table[j].ang)
    }
    if(j%16===0&&left){
      const A=f(j,77,0)
      cylinder('#503336',A[0],13,A[2],1.12,27,1,6)
      const ang=-tr.table[j].ang
      const board=(u,h,v)=>[A[0]+u*cos(ang)+v*sin(ang),h,A[2]-sin(ang)*u+v*cos(ang)]
      box('#242139',...board(0,23,0),16,13,2,ang)
      for(const z of [-1.2,1.2])for(const dir of [-1,1])box('#ffbd23',...board(.3,23+dir*2.25,z),7.5,2.9,.53,ang,-dir*.72)
    }
  }
  // Paddock and hospitality boxes along the main straight.
  for(let i=0;i<6;i++){
    const x=532+i*44,z=480+(i<2?-6:0),color=i%2?'#fa3c52':'#03b6c5'
    shadow(x,z,49,38)
    box('#242139',x,7,z,44,14,36)
    for(let j=0;j<3;j++){
      box('#eff6de',x-14+14*j,8,z+18,12,10,1)
      box('#343d5d',x-14+14*j,7,z+18.6,10,8,1)
      box(color,x-14+14*j,8,z+19.3,9,1.7,1)
    }
    box(color,x,16,z,44,4,38)
    box('#fff6d6',x,18,z,44,1,39)
    for(const s of [-1,1])for(const v of [-1,1])box(ink,x+s*20,23,z+v*16,1.5,12,1.5)
    for(let j=0;j<13;j++)piece(rocks,[ivory,ink,'#f66d49','#ffba24','#57d5ce'][j%5],x+r()*36-18,20+r()*3,z+r()*22-11,2.3,3.7,2.2)
    for(let j=0;j<7;j++){
      const q=x-22+j*44/7,co=j%2?ivory:color
      for(const s of [-1,1])face(co,[q,37,z],[q+6.3,37,z],[q+6.3,28,z+s*21],[q,28,z+s*21])
      box(co,q+3.15,27,z+21,6.3,3,1)
    }
  }
  // The roadside sign is a tilted, dimensional painted enamel panel.
  function sign(x,y,z,width,height,caption,bg,angle){
    const panel=canvas(768,200)
    rect(panel,0,0,768,200,ink);rect(panel,4,4,760,192,ivory,14)
    rect(panel,12,12,744,176,bg,10)
    for(const s of [-1,1])for(let k=0;k<5;k++)for(let j=0;j<3;j++){
      if((k+j)%2===0)rect(panel,384+s*288-44+j*29,28+k*29,29,29,ivory)
    }
    panel.save();panel.transform(1,0,-.14,1,14,0)
    panel.font='italic 900 89px Arial,sans-serif';panel.textAlign='center';panel.textBaseline='middle'
    panel.fillStyle=ink;panel.fillText(caption,384,109,455)
    panel.fillStyle=ivory;panel.fillText(caption,384,99,455)
    panel.restore()
    const o=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture(T,panel)}))
    o.rotation.set(-.62,angle,0,'YXZ')
    o.position.set(x,y,z);scene.add(o)
    box(ink,x,y-1.8,z-2.4,width+2,height+2,4,angle,0,-.62)
    for(const s of [-1,1]){
      const xx=x+s*width*.37*cos(angle),zz=z-s*width*.37*sin(angle)-4
      cylinder('#34405c',xx,y*.5,zz,1.7,y)
      cylinder('#ffb932',xx,4,zz,3.4,8)
    }
  }
  sign(667,53,424,128,33,'RED ROCK','#ea3642',0)
  sign(243,30,275,75,20,'APEX','#1466a2',.3)
  sign(615,29,100,82,21,'NITRO','#d92a44',-.35)
  for(const [x,z] of [[518,454],[570,454],[752,455],[804,458],[199,233],[307,212],[809,5],[1147,304],[134,481]]){
    cylinder('#e4d9b7',x,25,z,.92,50)
    for(let j=0;j<3;j++){
      const l=21-j*2
      face(j===1?ivory:'#ff4546',[x,49-j*4,z],[x+l,46-j*4,z+1.6],[x+l,42-j*4,z+1.6],[x,45-j*4,z])
    }
  }
  w.mesh()
}

function racer(T,scene,w,i){
  const car=new T.Group(),body=new T.Group()
  scene.add(car);car.add(body)
  const {box,cylinder,piece,ball}=w,col=paint[i],dark=trim[i],tire='#111026'
  const rounded=(color,x,y,z,a,b,c,r=1,ry=0,rz=0)=>{
    piece(new RoundedBoxGeometry(a,b,c,1,r),color,x,y,z,1,1,1,ry,rz)
  }
  rounded(ink,0,3.7,0,39,4,19,1.8)
  rounded(dark,0,5.7,0,39,5.6,20.4,2)
  rounded(col,.3,7.2,0,37.5,5.7,20.5,2.5)
  rounded(col,14,6,0,10.5,6,18,2.5)
  rounded('#111a34',-2,10.5,0,22,7.9,16.4,3.5)
  rounded('#285084',.8,11.7,0,16,6.3,15,3)
  rounded(col,-2.4,14.2,0,12.8,3.25,14.4,1.62)
  for(const v of [-1,1]){
    box('#4d83ac',7.02,13.12,3.52*v,4.26,.35,7.08,0,-.81)
    box('#b9eff4',6.18,14.25,3.52*v,.49,.37,6.81,0,-.81)
    box('#83ceeb',-.93,12.37,7.79*v,6.87,1.49,.54,0,.1)
    box(ivory,13.65,10.12,1.9*v,9.4,.26,2.1)
    box(ivory,-2.35,15.88,v*1.89,10.5,.2,2.12)
    box(ivory,-14.3,10.11,v*1.89,4,.2,2.12)
    rounded('#fff8ae',18.64,7,v*6.45,1.9,2.8,4.4,.85)
    box('#fa3c46',-19.48,6.6,v*6.6,.85,2.5,4.6)
    box(ink,-17.5,10.4,v*6,1.9,6.1,1.6)
    box(dark,-18.65,13.5,v*10.5,5,3.3,1)
    box(tire,4,10,v*10.9,2.5,1.7,3.5)
    box(col,4,10.4,v*11.9,2.7,1.6,2)
    box('#39354b',-19.7,3.2,v*4.5,3.1,2.5,3.1)
    box(ink,-21.35,3.2,v*4.5,.6,1.76,2.2)
    box(ink,-.1,4,v*10.5,11.5,2.6,1.7)
    box(ivory,-.1,5.6,v*10.36,10,.73,.81)
    for(const s of [-1,1]){
      const x=s*12.25
      cylinder(tire,x,5.1,v*10.4,5.12,5.4,1,16,0,0,PI*.5)
      cylinder('#525177',x,5.1,v*13.2,3.46,.5,1,12,0,0,PI*.5)
      cylinder('#18182e',x,5.1,v*13.5,2.71,.52,1,12,0,0,PI*.5)
      cylinder(col,x,5.1,v*13.9,1.55,.34,1,8,0,0,PI*.5)
      rounded(col,x,8.88,v*10.1,11.4,3.9,4.15,1.55)
    }
  }
  rounded(ink,-18.25,13.8,0,4,1.75,21,.8)
  box(col,-18.1,14.75,0,2.2,.42,19)
  box(ink,19.55,4.78,0,.6,2.15,7.2)
  box('#f9e9bc',19.9,4.89,0,.4,.61,6)
  w.mesh(body,new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x493947}))
  for(const s of [-1,1]){
    cylinder(col,-30,3.55,4.5*s,3.4,23,.01,7,0,PI/2)
    cylinder('#fffbcd',-26,3.55,4.5*s,3.65,13,.01,6,0,PI/2)
    piece(ball,col,-20,3.55,4.5*s,3.4,3.4,3.4)
  }
  const fire=w.mesh(car,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  return {car,body,fire}
}

function effects(T,scene,teams){
  const canvasAO=canvas(128,96)
  canvasAO.translate(64,48);canvasAO.scale(64,48)
  const g=canvasAO.createRadialGradient(0,0,0,0,0,1)
  for(const [at,alpha] of [[0,.95],[.59,.8],[.88,.29],[1,0]])g.addColorStop(at,'rgba(12,6,28,'+alpha+')')
  rect(canvasAO,-1,-1,2,2,g)
  const mat=new T.MeshBasicMaterial({map:texture(T,canvasAO),transparent:true,depthWrite:false})
  const geo=new T.PlaneGeometry(61,42)
  for(const {car} of teams){
    const ao=new T.Mesh(geo,mat)
    ao.rotation.x=-PI/2;ao.position.set(1,.23,-.75);car.add(ao)
  }
  const geom=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(6*3*192),3),colors=new T.BufferAttribute(new Float32Array(6*4*192),4)
  geom.setAttribute('position',verts);geom.setAttribute('color',colors)
  const tireMarks=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}))
  tireMarks.frustumCulled=false;scene.add(tireMarks)
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:false}),52)
  scene.add(dust);dust.frustumCulled=false
  const m=new T.Matrix4(),color=new T.Color()
  const sides=[-1,-1,1,1,1,-1]
  return function drawEffects(s,tr){
    let j=0,k=0
    function trail(a,b,width,col,alpha,h){
      color.set(col)
      for(let i=0;i<6;i++){
        const p=i===0||i>=4?a:b,sign=sides[i]
        verts.setXYZ(j,p.x-width*sign*sin(p.ang),h,p.y+width*sign*cos(p.ang))
        colors.setXYZW(j++,color.r,color.g,color.b,alpha)
      }
    }
    for(let i=0;i<4;i++){
      const p=s.cars[i]
      if(p.finish)continue
      for(let n=1;n<p.skid.length;n++){
        const [d,l,t,sand]=p.skid[n],prev=p.skid[n-1]
        if(d-prev[0]>19)continue
        for(const side of [-9,9])trail(at(tr,prev[0]-10,prev[1]+side),at(tr,d-10,l+side),1.48,sand?'#ffc175':'#090a17',clamp(.9-s.t+t/10,0,.63),.36)
      }
      if(p.boost||p.draft>.2)for(const side of [-1,1])for(let n=0;n<10;n++){
        const d=p.d-12-n*7,l=p.lane+side*(p.boost?5:10+n*.53)
        trail(at(tr,d-7,l),at(tr,d,l),p.boost?3.1-n*.23:1.25,paint[i],(.68-n*.061)*(p.boost?1:p.draft),2.9)
      }
      if(!p.wall&&p.drift<.12&&abs(p.lane)<41)continue
      const sand=p.wall>0||abs(p.lane)>41
      for(let n=0;n<13;n++){
        const t=(s.t*2.25+n/13)%1,d=p.d-15-t*49,l=p.lane+(n%2?1:-1)*(8+sin(n*6.78+t)*7)
        const a=at(tr,d,l),size=(2.3+sin(n*22+t))*sin(PI*t)*(sand?1.9:1.45)
        m.makeScale(size,size,size).setPosition(a.x,t*11+1.4,a.y)
        dust.setMatrixAt(k,m);dust.setColorAt(k++,color.set(sand?n%2?'#ffd295':'#ffae49':'#e0efff'))
      }
    }
    dust.count=k
    if(k){dust.instanceMatrix.needsUpdate=true;dust.instanceColor.needsUpdate=true}
    geom.setDrawRange(0,j);verts.needsUpdate=colors.needsUpdate=true
  }
}

function raceTime(t){
  return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10%10)
}
function instruments(c,s,positions){
  const back='#12152cf5'
  rect(c,18,14,179,41,back,13)
  label(c,'TIME',54,35,14,'#ffd575')
  label(c,raceTime(Math.max(0,s.t-2.6)),130,35,24)
  rect(c,873,14,229,41,back,13)
  label(c,'ORDER',916,35,14,'#ffd575')
  const order=[0,1,2,3].sort((i,j)=>{
    const a=s.cars[i],b=s.cars[j]
    if(a.finish||b.finish)return (a.finish||1e6)-(b.finish||1e6)
    return b.d-a.d
  })
  order.forEach((id,j)=>{
    const x=969+j*37
    rect(c,x-14,21,28,27,paint[id],7);label(c,'12AB'[id],x,35,17,ink)
  })
  for(let i=0;i<2;i++){
    const p=s.cars[i],x=i?874:16,y=663,col=paint[i]
    c.save();c.translate(x,y)
    rect(c,22,-22,366,60,back,18)
    circle(c,43,5,44,ink)
    c.lineWidth=5;c.lineCap='round'
    for(let j=0;j<20;j++){
      c.beginPath();c.arc(43,5,35,2.48+j*.223,2.48+j*.223+.135)
      c.strokeStyle=j*15.5<p.speed?(j>16?'#ffcf3d':col):'#414868';c.stroke()
    }
    label(c,Math.round(p.speed*.78),43,3,23,ivory)
    label(c,'KM/H',43,20,10,col)
    label(c,s.solo&&i?'CPU':'P'+(i+1),113,-4,17,col)
    label(c,p.finish?raceTime(p.finish):'LAP '+(p.lap+1)+'/4',175,-4,17,ivory)
    const status=p.glint&&p.cleanLap?'CLEAN!':p.finish?'FINISHED':p.boost?'BOOST':p.wall?'CURB':p.drift>.1?'DRIFT':p.draft>.5?'DRAFT':p.tank>=40?'READY':'CHARGE'
    label(c,status,282,-4,15,col)
    for(let j=0;j<20;j++){
      const v=clamp((p.tank-5*j)*.2,0,1)
      rect(c,94+j*11.9,11,9.3,13,'#40415c',2)
      if(v>0)rect(c,94+j*11.9,11,9.3*v,13,col,2)
    }
    line(c,188,9,188,26,'#ffd67d',2)
    if(!p.finish&&abs(p.look)>.3){
      c.translate(357,7);c.scale(Math.sign(p.look),1)
      polygon(c,[[-10,-13],[0,-13],[12,0],[0,13],[-10,13],[1,0]],'#ffd659')
    }
    c.restore()
  }
  if(s.go||s.t<3.3||s.banner){
    if(s.go){
      rect(c,565,85,150,52,back,26)
      for(let j=0;j<3;j++){
        const on=j<4-Math.ceil(s.go),x=594+j*46
        circle(c,x,111,16,on?'#ff4759':'#443449','#7b404d',2)
        if(on)circle(c,x-3,106,5,'#ffb99b')
      }
    }else{
      const go=s.t<3.3
      rect(c,go?583:520,82,go?114:240,50,back,18)
      label(c,go?'GO!':s.shout,640,107,go?31:20,go?'#a8ff79':ivory)
    }
  }
  const occupied=positions.filter(Boolean)
  for(let i=0;i<2;i++){
    const p=positions[i]
    if(!p)continue
    let best=-Infinity,x=0,y=0
    for(const [dx,dy] of [[0,-1],[0,1],[.91,-.68],[-.91,-.68],[.91,.68],[-.91,.68],[1.1,0],[-1.1,0]]){
      const px=p.x+dx*p.r,py=p.y+dy*p.r
      let clearance=py<80||py>625||px<17||px>1263?-100:1
      for(const q of occupied)if(q!==p)clearance=Math.min(clearance,Math.hypot(q.x-px,q.y-py)/(q.r+6))
      if(clearance>best){best=clearance;x=px;y=py}
      if(best===1)break
    }
    occupied.push({x,y,r:29})
    line(c,p.x+(x-p.x)*.54,p.y+(y-p.y)*.54,x,y,ink,4)
    line(c,p.x+(x-p.x)*.54,p.y+(y-p.y)*.54,x,y,paint[i],2)
    circle(c,x,y,14,ink);circle(c,x,y,11.8,paint[i])
    label(c,String(i+1),x,y+.5,16,ink)
  }
}

// Start on the front row, then pull up to frame both drivers. As the pack
// splits, fit to the human team first. Finished cars stop influencing the rig.
function director(T,camera){
  let last=-1,distance=0,x=0,z=0
  const v=new T.Vector3(),f=Math.tan(camera.fov*PI/360)
  return (s,points)=>{
    const focus=points.slice(0,2).filter(Boolean)
    if(!focus.length)focus.push(...points.filter(Boolean))
    if(!focus.length)return []
    const approach=clamp((s.t-.18)/2.7,0,1),rise=approach*approach*(3-2*approach)
    const packX=focus.reduce((sum,p)=>sum+p.x,0)/focus.length
    const packZ=focus.reduce((sum,p)=>sum+p.y,0)/focus.length
    const w=focus.length>1?Math.hypot(focus[0].x-focus[1].x,focus[0].y-focus[1].y):0
    const tilt=mix(1.02,.69-clamp(w/800,0,1)*.27,rise)
    const yaw=(1-rise)*.62
    const dt=s.t-last,alpha=dt<=0||dt>.2?1:1-Math.exp(-dt*6.8)
    x=mix(x,packX-20*(1-rise)+rise*(640-packX)*.16,alpha)
    z=mix(z,packZ-5-rise*(packZ-360)*.17,alpha)
    let need=0
    for(const p of focus){
      const dx=p.x-x,dz=p.y-z
      const side=abs(dx*cos(yaw)-dz*sin(yaw))
      const towards=dx*sin(yaw)+dz*cos(yaw)
      const height=abs(towards)*cos(tilt)
      need=Math.max(need,towards*sin(tilt)+Math.max((side+37)*9/16/.91,(height+28)/.72)/f)
    }
    const target=Math.max(need,mix(225,629,rise))
    distance=Math.max(need,mix(distance,target,alpha))
    camera.position.set(x+distance*sin(tilt)*sin(yaw),distance*cos(tilt),z+distance*sin(tilt)*cos(yaw))
    camera.lookAt(x,0,z);camera.updateMatrixWorld();last=s.t
    return points.map(p=>{
      if(!p)return null
      v.set(p.x,10,p.y).project(camera)
      return {x:640+640*v.x,y:360-360*v.y,r:clamp(19+23500/distance,36,130)}
    })
  }
}

export function createScene(T,renderer,initialState){
  const tr=circuit(initialState.seed),r=rng(78134),scene=new T.Scene()
  scene.background=new T.Color('#ffc17b')
  scene.fog=new T.Fog('#ffbe86',1730,2880)
  const camera=new T.PerspectiveCamera(34,16/9,2,3700)
  const hemi=new T.HemisphereLight(0xfff5e2,0xffae9b,1.63),sun=new T.DirectionalLight(0xfff4dc,2.22)
  sun.position.set(-.73,1,.48)
  const fill=new T.DirectionalLight(0xacd1ff,.88);fill.position.set(.45,.38,-1)
  scene.add(hemi,sun,fill)
  const floor=surface(tr,r),w=workshop(T,scene,floor)
  const glints=desert(T,scene,tr,w,r)
  circuitDetails(T,scene,tr,w,r)
  w.finish()
  const teams=paint.map((_,i)=>racer(T,scene,w,i))
  const particles=effects(T,scene,teams),frame=director(T,camera)
  return {
    scene,
    draw(s,view,c){
      const positions=s.cars.map((p,i)=>{
        const {car,body,fire}=teams[i]
        car.visible=!p.finish
        if(!car.visible)return null
        const a=at(tr,p.d,p.lane)
        car.position.set(a.x,0,a.y)
        car.rotation.y=-a.ang-Math.atan2(p.side,Math.max(p.speed,75))*.52-p.turn*p.drift*.28
        body.rotation.x=p.turn*.038
        body.position.y=sin(s.t*25+i)*.12+(abs(p.lane)>41?.56*abs(sin(s.t*53)):0)
        fire.visible=p.boost>0
        fire.scale.x=1+.076*sin(s.t*41+i)
        return a
      })
      const tags=frame(s,positions)
      scene.fog.near=camera.position.y*1.07+224
      scene.fog.far=scene.fog.near+1320
      glints.position.set(2.5*sin(s.t),0,cos(s.t*.7))
      glints.material.opacity=.57+.25*sin(s.t*3)
      particles(s,tr)
      renderer.render(scene,camera)
      if(!view.cover)instruments(c,s,tags)
    }
  }
}
