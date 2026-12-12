import * as T from 'three'
import {workshop,desk} from './evidence.js'
import {studio,surface,walnut,leather,labSheet} from './inspectKit.js'
import {rng,TAU,circle,rect,line,glow} from '../../lib/kit.js'
import {lane,rail,ballRadius,mazePlan,polar,gemEvidence,stones,mirrorPlan,mirrorAim,galleryWidth} from '../mechanisms.js'

const {PI,sin,cos,hypot}=Math,half=PI/2
const brass=0xda9c48,gold=0xffdf91,bronze=0x864523,ebony=0x221921,mahogany=0x672f1e,blue=0x17373f
const metal=1,wood=-1,lit=2,sides=[-1,1]
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  parent.add(g);g.position.set(x,y,z)
  return g
}
function plain(color,extra){return new T.MeshBasicMaterial({color,...extra})}
function matcap(color,map){return new T.MeshMatcapMaterial({color,matcap:map})}
function dial(c,r0,r1,n,col,w){
  c.save()
  for(let j=0;j<n;j++){
    line(c,r0,0,j%5?r1:r1+(r1-r0)*.65,0,col,j%5?w:w*1.55)
    c.rotate(TAU/n)
  }
  c.restore()
}
function star(c,x,y,r,col,points=8){
  c.beginPath()
  for(let i=0;i<points*2;i++){
    const l=i%2?.29:i%4?.68:1,a=i*PI/points
    c.lineTo(x+cos(a)*r*l,y+sin(a)*r*l)
  }
  c.closePath();c.fillStyle=col;c.fill()
}

function inlay(c,rand,plan){
  rect(c,0,0,1024,1024,'#c88951')
  for(let i=0;i<2400;i++){
    const y=rand()*1200-80,x=rand()*1260-460,a=rand()*TAU,d=rand()*5
    c.beginPath()
    for(let u=0;u<700;u+=12){
      const X=u+x
      c.lineTo(X,y+sin(X*.008+sin(y*.026))*14+cos(X*.019+y*.052)*3+sin(X*.01+a)*d)
    }
    c.strokeStyle=i%3?'#7437151d':'#ffe5a431';c.lineWidth=.35+rand()**3*2;c.stroke()
  }
  c.translate(512,512);c.scale(512/(lane*4),512/(lane*4))
  // Each setting casts a little occlusion and a longer shadow across the grain.
  const shade=(wall,color,width,offset=0)=>{
    c.save();c.translate(offset,offset*1.45)
    c.beginPath()
    if(wall.r)c.arc(0,0,wall.r,wall.a+wall.gap,wall.a+TAU-wall.gap)
    else{c.moveTo(...wall.p);c.lineTo(...wall.q)}
    c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore()
  }
  for(const wall of [...plan.walls,{r:4*lane,a:0,gap:0}]){
    shade(wall,'#3615111f',.35);shade(wall,'#36120834',.25)
    shade(wall,'#31100559',.21,.082);shade(wall,'#4a160990',.19,.04)
  }
  circle(c,0,0,.84,'#7d3c23','#ffda86',.027)
  circle(c,0,0,.76,'#133139','#ffc675',.029)
  dial(c,.57,.68,40,'#ffdf98',.018)
  for(const {a,r} of plan.gates){
    c.save();c.rotate(a)
    for(const d of sides){
      line(c,r-.065,d*.42,r+.065,d*.42,'#5e2f1c',.04)
      circle(c,r,d*.42,.027,'#ffdb95')
    }
    c.restore()
  }
  for(let j=0;j<36;j++){
    c.rotate(TAU/36)
    for(let k=0;k<4;k++){
      const r=k*lane+.58
      if(k&&j%Math.ceil(4/k)===0)star(c,r,0,.105,'#8b4e2999',4)
    }
  }
  const g=c.createLinearGradient(-3,-4,4,4)
  g.addColorStop(0,'#fff6bc3f');g.addColorStop(.55,'#fff19600');g.addColorStop(1,'#38131159')
  rect(c,-5,-5,10,10,g)
}
function makeBoard(parent,seed,mini=false){
  const root=group(parent),w=workshop(root),{b,cyl,box,ring,bead,turned,mesh,rod}=w,plan=mazePlan(seed)
  const cap=surface(256,256,studio)
  cyl(b,0,-.43,0,5.05,.46,mahogany,wood,0,0,5.36,96)
  cyl(b,0,-.13,0,5.39,.19,bronze,metal,0,0,5.42,96)
  cyl(b,0,-.054,0,5.3,.1,mahogany,wood,0,0,5.3,96)
  if(!mini){
    const map=surface(1024,1024,(c,r)=>inlay(c,r,plan))
    mesh(new T.CircleGeometry(lane*4,128).rotateX(-half),plain(0xffffff,{map}),0,.008,0)
  }
  turned(b,0,0,0,[[4.53,0],[4.53,.21],[4.58,.27],[4.71,.27],[4.75,.19],[4.75,.08],[5.26,.08],[5.32,.17],[5.42,.1],[5.42,-.09]],blue,metal,112)
  for(const [r,y,t,col] of [[4.59,.265,.055,gold],[4.71,.2,.034,brass],[4.82,.092,.019,bronze],[5.22,.092,.022,brass],[5.35,.16,.058,gold],[5.36,-.17,.054,gold],[5.08,-.57,.035,brass]]){
    ring(b,0,y,0,r,t,col,metal,half,1,1,112)
  }
  for(let i=0;i<120;i++){
    const a=i*TAU/120,[x,z]=polar(5,a)
    if(i%10===0){
      cyl(b,x,.113,z,.133,.064,brass,metal,0,0,.114,12)
      box(b,x,.148,z,.15,.011,.024,ebony,0,0,0,-a-.35)
    }else if(!mini||i%2===0)box(b,x,.097,z,i%5?.145:.31,.028,.031,i%5?brass:gold,metal,0,0,-a)
  }
  const railMaterials=[matcap(0x683422,cap),matcap(0xffc670,cap)]
  for(const wall of plan.walls){
    const {r,a,gap,p,q}=wall
    if(r){
      for(const top of [0,1]){
        const geo=new T.TorusGeometry(r,top?rail*.85:rail,8,96,TAU-2*gap)
        geo.rotateZ(a+gap).rotateX(half).scale(1,top?.7:2.25,1)
        mesh(geo,railMaterials[top],0,top?.292:.143,0)
      }
      for(const sign of sides){
        const [x,z]=polar(r,a+sign*gap)
        cyl(b,x,.16,z,rail*1.1,.32,bronze)
        bead(b,x,.31,z,rail*1.11,gold)
      }
    }else{
      const mid=[(p[0]+q[0])*.5,(p[1]+q[1])*.5]
      box(b,mid[0],.143,mid[1],lane,.287,rail*2,bronze,metal,.035,0,-Math.atan2(mid[1],mid[0]))
      rod(b,[p[0],.292,p[1]],[q[0],.292,q[1]],rail*.84,gold)
    }
  }
  ring(b,0,.052,0,.486,.057,gold,metal,half,1,1,48)
  mesh(new T.CircleGeometry(.46,48).rotateX(-half),plain(0x0a080c),0,.025,0)
  const ball=mesh(new T.SphereGeometry(ballRadius,36,24),matcap(0xf5fbff,cap))
  const halo=w.halo(0,.31,0,1.22,0xffce63,0)
  const [x,z]=plan.start
  ball.position.set(x,ballRadius+.02,z)
  w.shadow(0,0,1.03,1.03,.93,.028)
  w.done()
  const shade=root.children.at(-1)
  shade.position.set(x+.054,0,z+.09)
  return {root,update(v,reduced){
    const {ball:b,sink}=v,tilt=reduced?.05:.142
    root.rotation.set(tilt*b.ty,0,-tilt*b.tx,'ZXY')
    ball.position.set(b.x,ballRadius+.022-sink*.58,b.y)
    ball.scale.setScalar(Math.max(.01,1-1.1*sink))
    shade.position.set(b.x+.055,0,b.y+.085)
    shade.visible=!sink
    halo.material.opacity=sin(sink*PI)
  }}
}
export function makeMazeStation(slot){
  const root=new T.Group(),w=workshop(root)
  root.name='Brass labyrinth'
  desk(w,2)
  for(const d of sides){
    w.box(w.b,.56*d,.98,0,.078,.26,.16,blue,metal,.023)
    w.cyl(w.b,.56*d,1.074,0,.043,.24,gold,metal,0,half)
  }
  w.done()
  const dial=makeBoard(root,slot,true)
  dial.root.scale.setScalar(.092);dial.root.position.y=1.08
  return {root,animate(s){dial.root.rotation.x=s.found?.[slot]?.12:.305}}
}
function mazeRoom(parent,seed){
  const w=workshop(parent),{plaque,b,cyl,box,ring,shadow}=w
  plaque(surface(1536,960,walnut),0,-1.18,0,25,16,-half)
  plaque(surface(610,545,leather),0,-1.15,0,16.4,15,-half)
  shadow(.15,.21,14.8,14.8,1,-1.12)
  for(const d of sides){
    cyl(b,5.64*d,-.35,0,.205,.81,brass,metal,0,half)
    box(b,5.96*d,-.7,0,.67,1,1.84,mahogany,wood,.18)
    box(b,5.96*d,-.38,0,.715,.15,1.87,brass,metal,.061)
    cyl(b,5.96*d,-.35,0,.37,.51,blue,metal,0,half)
    for(const k of sides)cyl(b,5.96*d+.225*k,-.35,0,.386,.056,brass,metal,0,half)
  }
  const paper=surface(375,490,labSheet)
  for(const d of sides){
    const page=plaque(paper,9.18*d,-1.11,-4.55*d,4.8,6.26,-half)
    page.rotation.z=-.265*d
    shadow(9.22*d,-4.5*d,6.34,8.8,.78,-1.135)
  }
  for(const d of sides){
    const pen=group(parent,8.5*d,-.92,3.6*d),parts=[]
    pen.rotation.y=-.39*d
    cyl(parts,0,0,0,.14,4.11,blue,metal,0,half,.14,24)
    for(const x of [-1.88,-1.55,.95,1.16,1.92])cyl(parts,x,0,0,.15,.073,gold,metal,0,half)
    box(parts,1.55,.164,0,.89,.062,.1,brass,metal,.025)
    cyl(parts,-2.3,0,0,.133,.51,gold,metal,0,half,.01)
    w.bake(parts,0,0,0,pen)
  }
  w.done()
  const dial=makeBoard(parent,seed)
  return (s,reduced)=>dial.update(s.clue,reduced)
}

function galleryFloor(c,rand){
  // Polished verde marble with a brass compass rose and sunlight cast
  // through three leaded windows. The markings stay below the light paths.
  const size=96
  for(let x=0;x<1920;x+=size)for(let y=0;y<1152;y+=size){
    const inside=x>=192&&x<1728&&y>=96&&y<1056
    rect(c,x,y,size,size,inside?(rand()<.5?'#195356':'#20565c'):(rand()<.5?'#aa8665':'#d7b890'))
    c.strokeStyle='#061e2580';c.lineWidth=2;c.strokeRect(x,y,size,size)
    c.strokeStyle='#fad79825';c.lineWidth=1;c.strokeRect(x+1,y+1,size-3,size-3)
  }
  for(let i=0;i<1100;i++){
    let x=rand()*2000,y=rand()*1220
    c.beginPath();c.moveTo(x,y)
    for(let j=0;j<16;j++){
      x+=rand()*13-4;y+=rand()*9-3
      c.lineTo(x,y)
    }
    c.strokeStyle=i%3?'#08141a15':'#ffecce12';c.lineWidth=.35+rand()*1.75;c.stroke()
  }
  for(const i of [0,7,20,25]){
    c.strokeStyle=i===7?'#512e21':'#be9e66';c.lineWidth=i===0?5:2
    c.strokeRect(192+i,96+i,1536-2*i,960-2*i)
  }
  c.save();c.translate(960,576)
  for(const r of [116,119,142,264,269,284,373,380])circle(c,0,0,r,null,'#d3aa6877',1.4)
  dial(c,269,276,120,'#edbe7777',2)
  star(c,0,0,254,'#e9bc6e36',16);star(c,0,0,178,'#0d2a3277')
  star(c,0,0,110,'#cbac6966',12);circle(c,0,0,34,'#b8915444')
  for(let i=0;i<32;i++){
    c.rotate(TAU/32)
    star(c,329,0,i%4?9:20,'#cfb1717a',4)
  }
  c.restore()
  c.save();c.transform(1,0,.5,1,-360,0)
  const light=c.createLinearGradient(0,0,0,1100)
  light.addColorStop(0,'#fff5b288');light.addColorStop(.55,'#ffeb9933');light.addColorStop(1,'#ffecc500')
  c.fillStyle=light
  for(let x=20;x<2200;x+=420)for(let i=0;i<3;i++)for(let j=0;j<7;j++)c.fillRect(x+i*108,j*176,96,162)
  c.restore()
  const shade=c.createRadialGradient(730,220,48,932,573,1100)
  shade.addColorStop(0,'#ffdd880c');shade.addColorStop(.56,'#000f1717');shade.addColorStop(1,'#04112bc4')
  rect(c,0,0,1920,1152,shade)
}
function sunWindows(c){
  const g=c.createLinearGradient(0,0,0,510)
  g.addColorStop(0,'#b5f4ff');g.addColorStop(.7,'#fffad8');g.addColorStop(1,'#ffa64d')
  rect(c,0,0,384,512,g)
  for(let x=0;x<384;x+=96)rect(c,x,0,8,512,'#ae7d44')
  for(let y=0;y<512;y+=158)rect(c,0,y,384,7,'#ae7d44')
  for(let x=0;x<=384;x+=96)for(let y=0;y<512;y+=158){
    circle(c,x,y,23,null,'#b79055',3);star(c,x,y,13,'#b79055',4)
  }
}
function glass(c){
  const g=c.createLinearGradient(0,0,256,256)
  for(const [i,col] of [[0,'#264a67'],[.28,'#7692b4'],[.36,'#e4faff'],[.5,'#96cae7'],[.72,'#305373'],[1,'#101d3b']])g.addColorStop(i,col)
  rect(c,0,0,256,256,g)
  c.save();c.transform(1,.15,-.35,1,14,-27)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)rect(c,45+i*54,j*106,45,98,'#fffce3ac')
  for(let i=0;i<3;i++)rect(c,190+i*12,0,7-i,256,'#edfaff80')
  c.restore()
  circle(c,128,128,121,null,'#d6f6ff',2)
}
function stand(w,parent,i,glassMap){
  const {box,cyl,ring,bead,turned,rod,bake,plaque}=w,b=[],p=[]
  const owner=i%2?0xff8b40:0x46eeee
  turned(b,0,0,0,[[0,0],[.81,0],[.86,.07],[.81,.15],[.69,.18],[.64,.24],[.38,.3],[0,.3]],blue,metal,48)
  for(const [r,y,t] of [[.82,.126,.033],[.69,.2,.025],[.54,.267,.019]])ring(b,0,y,0,r,t,brass,metal,half,1,1,48)
  ring(b,0,.163,0,.79,.028,owner,lit,half,1,1,48)
  for(let j=0;j<24;j++){
    const a=TAU*j/24
    box(b,.715*cos(a),.192,.715*sin(a),j%3?.053:.105,.012,.018,gold,metal,0,0,-a)
  }
  bake(b,0,0,0,parent)
  const pivot=group(parent)
  for(const d of sides){
    const x=d*.747
    cyl(p,x,.655,0,.037,.77,brass,metal,0,0,.052)
    cyl(p,x,.39,0,.071,.085,bronze)
    bead(p,x,1,0,.106,gold)
    rod(p,[d*.185,.268,0],[x,.325,0],.042,brass)
    rod(p,[d*.642,1,0],[x,1,0],.052,gold)
    const plate=w.mesh(new T.CircleGeometry(.615,44).scale(1,1.059,1),plain(0xffffff,{map:glassMap}),0,1,.029*d,pivot)
    if(d<0)plate.rotation.y=PI
    ring(p,0,1,d*.032,.601,.027,gold,metal,0,1,1.063,48)
  }
  ring(p,0,1,0,.648,.055,bronze,metal,0,1,1.06,48)
  ring(p,0,1,0,.69,.023,gold,metal,0,1,1.065,48)
  for(let j=-3;j<=3;j++){
    const a=j*.14,r=.78+.11*(1-Math.abs(j)/3)
    rod(p,[.69*sin(a),1+.73*cos(a),0],[r*sin(a),1+r*cos(a),0],.016,gold)
    bead(p,r*sin(a),1+r*cos(a),0,j?.027:.055,j?brass:owner,j?metal:lit)
  }
  bake(p,0,0,0,pivot)
  const bloom=w.halo(0,1.05,.16,2.16,0xffc268,.9,parent)
  return {pivot,bloom}
}
function gemstone(w,parent,color){
  const {cyl,bake,ring,bead,mesh}=w,b=[]
  for(const [y,r,h,col,r2] of [[.152,.86,.29,blue,.76],[.319,.77,.095,brass,.77],[.453,.655,.17,mahogany,.5],[.574,.45,.07,gold,.45]]){
    cyl(b,0,y,0,r,h,col,metal,0,0,r2,12)
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    bead(b,.64*cos(a),.405,.64*sin(a),.063,gold)
  }
  ring(b,0,.607,0,.43,.035,brass,metal,half)
  bake(b,0,0,0,parent)
  const gem=group(parent,0,1.16,0),cap=surface(256,256,studio)
  // Stagger the table, crown, girdle and pavilion to cut triangular facets.
  const material=matcap(0xc0d3de,cap),vertices=[]
  const cuts=[[.001,-.567,0],[.65,.076,0],[.65,.145,0],[.39,.444,.5],[.001,.49,.5]]
  const facet=(row,i)=>{
    const [r,y,offset]=cuts[row],a=(i+offset)*TAU/10
    return [r*sin(a),y,r*cos(a)]
  }
  for(let k=0;k<cuts.length-1;k++)for(let j=0;j<10;j++){
    const p=facet(k,j),q=facet(k,j+1),u=facet(k+1,j),v=facet(k+1,j+1)
    vertices.push(...p,...q,...u,...q,...v,...u)
  }
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals();mesh(geo,material,0,0,0,gem)
  const tint=new T.Color(color)
  const halo=w.halo(0,1.33,.23,3.8,tint,0,parent)
  const flash=w.halo(0,1.59,.61,1.42,0xfff9e5,0,parent)
  return (lit,time)=>{
    gem.rotation.y=.45+time*.29
    material.color.set(lit?color:0xadb9ca)
    halo.material.opacity=lit?1.25:0
    flash.material.opacity=lit?.42+.23*sin(time*3):.09
  }
}
function ray(w,parent,preview=false){
  const g=group(parent)
  const add=(r,col,opacity)=>{
    const material=plain(col,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity})
    const geometry=new T.CylinderGeometry(r,r,1,8).rotateZ(half).translate(.5,0,0)
    return w.mesh(geometry,material,0,0,0,g)
  }
  if(preview){
    const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(1,0,0)])
    const guide=new T.Line(geo,new T.LineDashedMaterial({color:0xd5f9ff,dashSize:.08,gapSize:.042}))
    guide.computeLineDistances();g.add(guide)
    add(.023,0xa7eaff,.47)
  }else{
    add(.034,0xfffbd3,.99)
    add(.079,0xffb632,.49)
    add(.165,0xffa018,.17)
    add(.31,0xff9d3c,.055)
  }
  const contact=w.halo(0,1,0,preview?.61:1.53,preview?0xbbeaff:0xffd064,.8,parent)
  return (visible,start,end)=>{
    g.visible=contact.visible=visible
    if(!visible)return
    const [x,z]=start,dx=end[0]-x,dz=end[1]-z,len=hypot(dx,dz)
    g.position.set(x,1,z);g.rotation.y=-Math.atan2(dz,dx);g.scale.x=len
    if(preview)g.children[0].material.scale=len*.45
    contact.position.set(end[0],1.03,end[1]+.07)
  }
}
function exitPoint([x,z],a,pts){
  const dx=cos(a),dz=sin(a)
  let travel=Math.min((Math.sign(dx)*9.02-x)/dx,dz?(Math.sign(dz)*5.46-z)/dz:Infinity)
  for(const [tx,tz] of pts){
    const distance=(tx-x)*dx+(tz-z)*dz
    if(distance>.1&&distance<travel&&Math.abs((tx-x)*dz-(tz-z)*dx)<.57)travel=distance
  }
  return [x+dx*travel,z+dz*travel]
}

function gallery(parent,s){
  const w=workshop(parent),{b,box,cyl,ring,bead,shadow,plaque,halo}=w,{pts,rays}=mirrorPlan(s.seed)
  plaque(surface(1920,1152,galleryFloor),0,0,0,20,12,-half)
  const windows=surface(384,512,sunWindows)
  box(b,0,1.88,-5.82,20,4,.43,0x734329,wood)
  for(let i=-2;i<=2;i++){
    const x=3.64*i
    plaque(windows,x,2.025,-5.58,3.16,3.51)
    box(b,x,.29,-5.45,3.46,.19,.41,brass,metal,.034)
    halo(x,1.67,-5.12,5.4,0xffc868,.62)
  }
  for(let i=-2;i<=3;i++){
    const x=3.64*i-1.82
    shadow(x,-4.78,1.51,2.67,.62,.021)
    cyl(b,x,1.84,-5.28,.352,3.36,0xd6b388,0,0,0,.265,12)
    for(const [y,r,h,col] of [[.14,.538,.28,0xd6b388],[.321,.476,.089,gold],[.453,.398,.178,bronze],[.596,.41,.11,gold],[2.01,.344,.066,gold]])cyl(b,x,y,-5.28,r,h,col)
  }
  for(const sign of sides){
    box(b,sign*9.37,.41,0,.49,.819,12,blue,wood)
    box(b,sign*9.37,.829,0,.55,.065,12,gold,metal)
    // A pair of laurel standards frames the near corners of the room.
    for(const z of [4.1,-3.93]){
      const x=8.42*sign
      if(pts.some(([xx,zz])=>hypot(x-xx,z-zz)<2.85))continue
      shadow(x,z,2.91,2.65,.88,.021)
      cyl(b,x,.54,z,.41,1.06,0x955027,metal,0,0,.635,12)
      ring(b,x,1.06,z,.59,.077,gold,metal,half)
      const rand=rng(13)
      for(let k=0;k<24;k++){
        const a=k*2.4,h=rand(),r=.34+.542*h
        const dx=cos(a)*r,dz=sin(a)*r
        w.rod(b,[x,.98,z],[x+dx,2.21-h,z+dz],.023,0x405538,0)
        bead(b,x+dx,2.21-h,z+dz,.262,[0x237152,0x427b41,0x75a051][k%3],0,1,1.46,1,7)
      }
    }
  }
  const [sx,sz]=pts[0]
  halo(sx,1,sz,4.9,0xffc252,.99)
  halo(sx,1,sz,1.88,0xffffbb,1)
  // Incoming skylight converges on a small gold prism at the aperture.
  cyl(b,sx,.42,sz,.42,.84,bronze,metal,0,0,.265,8)
  bead(b,sx,1,sz,.285,0xfff6be,lit)
  ring(b,sx,1,sz,.385,.044,gold,metal)
  for(const [r,alpha] of [[.19,.85],[.38,.41],[1.14,.16]]){
    const height=13,geo=new T.CylinderGeometry(r,r*.35,height,16).translate(0,height/2,0).rotateZ(-.17)
    w.mesh(geo,plain(0xffdb87,{transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}),sx,1,sz)
  }
  const glassMap=surface(256,256,glass)
  const mirrors=pts.slice(1,-1).map(([x,z],i)=>{
    shadow(x+.21,z+.32,2.59,2.51,.9,.019)
    shadow(x+.45,z+.68,1.73,2.27,.49,.022)
    return stand(w,group(parent,x,0,z),i,glassMap)
  })
  const [gx,gz]=pts[7],color=gemEvidence(s).color
  shadow(gx+.34,gz+.31,2.61,2.51,.91,.021)
  const gem=gemstone(w,group(parent,gx,0,gz),stones.find(([name])=>name===color)[1])
  const beams=Array.from({length:7},()=>ray(w,parent))
  const preview=[ray(w,parent,true),ray(w,parent,true)]
  const specks=[],rand=rng(84)
  for(let i=0;i<450;i++)specks.push(rand()*19-9.5,rand()*3,rand()*11-5.5)
  const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(specks,3)),
    new T.PointsMaterial({size:1.61,transparent:true,color:0xffefa3,opacity:.56,depthWrite:false,blending:T.AdditiveBlending}))
  parent.add(dust)
  w.done()
  return (state,reduced)=>{
    const v=state.clue,t=reduced?0:state.clock
    dust.position.x=.23*sin(t*.4);dust.position.y=.1*sin(t*.75)
    const stop=v.turns.findIndex(Boolean),count=stop<0?6:stop
    beams[0](true,pts[0],pts[1])
    for(const [i,m] of mirrors.entries()){
      const a=mirrorAim(v,i,rays)
      m.pivot.rotation.y=-(rays[i]+a)/2
      m.bloom.material.opacity=i<=count?.67+.097*sin(t*3.7+i):0
      beams[i+1](i<=count,pts[i+1],v.turns[i]?exitPoint(pts[i+1],a,pts):pts[i+2])
    }
    for(let i=0;i<2;i++){
      const j=v.turns.findIndex((d,k)=>d&&k%2===i)
      if(state.solo||j<=count)preview[i](false)
      else preview[i](true,pts[j+1],exitPoint(pts[j+1],mirrorAim(v,j,rays),pts))
    }
    gem(count===6,t)
  }
}
export function createMechanisms(){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,5.625,-5.625,.1,88)
  scene.background=new T.Color(0x362a23)
  const rooms=new Map()
  function update(s,reduced){
    const k=s.tasks[s.index],mirror=k===1
    if(!rooms.has(k)){
      const root=group(scene)
      rooms.set(k,{root,pose:mirror?gallery(root,s):mazeRoom(root,s.seed)})
    }
    for(const [key,{root}] of rooms)root.visible=key===k
    const halfWidth=(mirror?galleryWidth:21.4)/2
    camera.left=-halfWidth;camera.right=halfWidth
    camera.top=halfWidth*9/16;camera.bottom=-camera.top
    camera.position.set(0,mirror?13:18,mirror?10:4.85)
    camera.lookAt(0,mirror?1:0,0);camera.updateProjectionMatrix()
    rooms.get(k).pose(s,reduced)
  }
  return {scene,camera,update}
}
