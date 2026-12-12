import * as T from 'three'
import {Batch,TAU,PI,sin,cos,max,abs,mix,random,group} from './castKit.js'

const gilt='#ffc870',burnish='#c2813c',ivory='#fff1c8',ink='#241926'
const steel='#b2d6da'
function enamel(glass=false){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d'),r=random(4193)
  c.translate(256,256)
  function ring(radius,color,width,a=0,b=TAU){
    c.beginPath();c.arc(0,0,radius,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function stroke(x,y,a,b,color,width){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function blade(h,w,left,right){
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(0,0);c.lineTo(w*s,-h*.22);c.lineTo(0,-h)
      c.closePath();c.fillStyle=s===1?left:right;c.fill()
    }
  }
  if(glass){
    const shine=c.createLinearGradient(-213,-211,150,203)
    for(const [p,col] of [[0,'#c4edffb5'],[.29,'#d6edff22'],[.30,'#d6edff00'],[.65,'#ffffff00'],[1,'#88dbe82b']])shine.addColorStop(p,col)
    c.fillStyle=shine;c.fillRect(-256,-256,512,512)
    ring(243,'#ecfcff82',6,3.51,4.23)
    ring(243,'#fffed980',3,.33,.85)
    ring(236,'#c0fbff57',3,3.53,3.84)
  }else{
    const hue=c.createRadialGradient(-78,-90,1,0,0,254)
    hue.addColorStop(0,'#285561');hue.addColorStop(.84,'#142f3c');hue.addColorStop(.96,'#0e1a25');hue.addColorStop(1,'#050d14')
    c.fillStyle=hue;c.fillRect(-256,-256,512,512)
    for(let j=0;j<8500;j++){
      c.fillStyle=j%2?'#ffe9ae17':'#04091931'
      c.fillRect(r()*512-256,r()*512-256,.5+r()*2.3,1+r())
    }
    for(let j=0;j<120;j++){
      const main=j%5===0
      stroke(0,-242,0,main?-216:-230,main?ivory:'#cbac77',main?4.5:2.2)
      c.rotate(TAU/120)
    }
    for(const [radius,width,col] of [[246,4,gilt],[213,2.3,gilt],[152,2.3,'#c19159'],[145,1,gilt],[90,2,'#ae865e'],[39,3,gilt]])
      ring(radius,col,width)
    for(let j=0;j<32;j++){
      if(j%2)blade(99,13,'#845839','#c78b42')
      c.rotate(PI/16)
    }
    for(let j=0;j<16;j++){
      if(j%2)blade(115,18,'#b8783e','#764633')
      c.rotate(PI/8)
    }
    for(let j=0;j<8;j++){
      if(j%2)blade(147,21,'#b2753e',gilt)
      c.rotate(PI/4)
    }
    const letters=['N','E','S','W']
    for(let j=0;j<4;j++){
      blade(152,27,'#ffd691','#8e5832')
      c.save();c.translate(0,-181);c.rotate(-j*PI/2)
      c.textAlign='center';c.textBaseline='middle';c.font='bold 51px Georgia, serif'
      c.fillStyle=ivory;c.fillText(letters[j],0,2)
      c.restore()
      c.save();c.rotate(PI/4)
      c.beginPath();c.moveTo(0,-202);c.lineTo(11,-182);c.lineTo(0,-163);c.lineTo(-11,-182)
      c.closePath();c.fillStyle=gilt;c.fill()
      c.restore();c.rotate(PI/2)
    }
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const disk=new T.Mesh(new T.CircleGeometry(glass?23.65:23.9,72),
    new T.MeshBasicMaterial({map:tex,transparent:glass,depthWrite:!glass}))
  disk.position.z=glass?4.64:.12
  return disk
}

// Lathe the bezel in profile. The alternating cuts in the outer wall and the
// chisel facets on the top edge catch warm and cool bands of reflected light.
function bezel(m,profile,n=96,knurl=false){
  m.grid(n,profile.length-1,(u,v,k,j)=>{
    const [radius,z,col,gain=1]=profile[j],a=u*TAU
    const light=.62+.27*cos(2*a-1.9)+.24*sin(a*5-.81)+.82*max(0,cos(a*7+.6))**6
    const cut=knurl&&k%2?.4:0,r=radius-cut
    return [r*sin(a),r*cos(a),z,col,gain*(.32+.88*light)*(cut?.53:1)]
  },true)
}
function brasswork(){
  const b=new Batch()
  bezel(b,[[0,-10,burnish],[24,-10,'#734024'],[28,-9,burnish],[29,-7,gilt],
    [29,-5,'#9a5528'],[29,1,'#724222'],[29,3,gilt],[28,4.5,ivory],[27.4,4.85,gilt],
    [26.9,4.9,'#915725'],[26.6,5.04,burnish],[25.4,5.04,gilt],[25,5.07,'#64401c'],
    [24.55,5.08,ivory],[23.55,4.43,gilt],[23.48,2.9,'#c9894c'],[23.55,.03,'#29171a'],[0,0,ink]])
  bezel(b,[[29,-5.72,burnish],[29.52,-5.31,gilt],[29.52,.63,burnish],[29,1.04,gilt]],160,true)
  for(let j=0;j<72;j++){
    const a=TAU*j/72
    b.gem(26*sin(a),26*cos(a),5.1,.31,j%3===0?.73:.46,.17,j%3===0?ivory:'#69321b',5,3,-a)
  }
  // Winding crown and oval suspension bow.
  b.body([[27,3.4,3.4,-3],[31,3.4,3.4,-3],[31.4,4.5,4.5,-3],
    [35,4.5,4.5,-3],[35.8,3.7,3.7,-3],[36,1,1,-3]],burnish,28,(p,a,v,j)=>{
    p[4]=j===3||j===2?1+.67*cos(a*14):.94
    if(j===4||j===1)p[3]=gilt
    return p
  })
  const bow=[]
  for(let k=0;k<=28;k++){
    const a=k*TAU/28
    bow.push([8.66*sin(a),40+7.27*cos(a),-3-2*cos(a)])
  }
  b.cord(bow,1.26,gilt,8,28)
  for(const s of [-1,1])b.gem(s*4.4,33.7,-2.42,1.38,1.55,1.67,gilt)
  return b
}
function spindle(){
  const b=new Batch()
  for(const s of [-1,1]){
    const front=s===1
    b.grid(2,3,(u,v,j,k)=>{
      const r=[0,2.4,4.56,.06][k]
      const col=front?['#ff511d','#ff6d48','#ac0c1b']:['#6e95aa',ivory,'#7094b1']
      return [(u-.5)*2*r,s*[-1.7,1.3,6.1,20.1][k],1.25+(j===1?.97:0),col[j]]
    })
    for(const t of [-1,1])b.cord([[0,s*20.05,1.36,.22],[t*4.58,s*6.1,1.24],[t*2.1,s*1.39,1.26]],
      .22,front?'#ffe491':steel,4,6)
  }
  bezel(b,[[0,2.2,burnish],[3.39,2.2,ink],[3.41,2.75,gilt],[2.94,3.34,ivory],[1.5,3.52,burnish],[.1,3.7,gilt]],36)
  b.gem(0,0,3.72,1.32,1.32,.64,'#721e22',14,6)
  b.gem(-.47,.4,4.19,.43,.39,.16,'#fff7ce')
  return b
}


const hide='#55312a',welting='#895541',shadow='#25181f',thread='#d5a66e'
function leather(){
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x433234,shininess:13})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 glove;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glove=position;
    `)
    shader.fragmentShader='varying vec3 glove;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=fract(floor(glove*3.4)*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);
      diffuseColor.rgb*=.83+.37*fract((p.x+p.y)*p.z);
    `).replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*.29;
      #include <opaque_fragment>
    `)
  }
  return mat
}
function gauntlet(){
  const g=new Batch()
  // A cupped right palm behind the case, with curled distal finger joints
  // on the left and the thumb holding the opposite edge.
  g.body([[-56,21,15,-1,25],[-49,25,17,-2,21],[-41,29,17,-6,17],
    [-36,33,17,-10,12],[-24,36,13,-15,8],[-8,39,10,-20,3],
    [11,35,10,-21,2],[22,24,7,-24,6],[26,7,3,-23,5]],hide,24,(p,a,v,j)=>{
      p[4]=.57+.18*sin(5*a+v*5)+.08*cos(13*a)
      if(j===4||j===3)p[4]+=.19
      return p
    })
  for(let j=0;j<4;j++){
    const x=[-20.8,-29.5,-29.5,-22.5][j],y=[21.4,7.9,-7.4,-21.7][j]
    const w=[7.1,8.15,7.8,6.9][j],k=j===0?2.3:0
    const path=[[x+24,y-4,-23,.86],[x+8,y,-19,1.04],[x-2,y,-11,1.04],
      [x-3.7,y+k*.5,-3,.97],[x-3.7,y+k,3.4,.89],[x-2.6,y+k,6.8,.78],
      [x-1.5,y+k,8.7,.55],[x-.2,y+k,9.7,.1]]
    g.cord(path,w,mix(hide,welting,.07*(3-j)),12,14)
    g.gem(x-2.4,y+k,6.47,w*.74,w*.81,w*.76,mix(hide,welting,.08*(3-j)),10,6)
    g.cord([[x-8,y+.4,-9,.31],[x-10,y+k*.37,-2.5],[x-9.7,y+k*.72,4.1],
      [x-6,y+k,10.1],[x-.3,y+k,11.8,.24]],.32,welting,5,9)
    g.cord([[x-7,y-4,-5,.12],[x-9,y-1,-4],[x-9,y+2,-3],[x-7,y+4,-5,.12]],.39,shadow,4,7)
  }
  g.cord([[21,-47,-9,1.1],[29,-37,-5,1.31],[35,-23,-2,1.1],
    [37.6,-10,1,.97],[36,-1,3,.95],[33,8,4,.92],[29.46,13,4.3,.67],[26.8,15,5,.21]],
    10.4,hide,18,22)
  const seam=[[40,-32,2,.13],[44.3,-22,5],[44,-10,8],[42,-1,10.8],[38,8,11.6],
    [33,14,9.4],[27.5,15,6,.3]]
  g.cord(seam,.62,welting,5,17)
  for(let j=0;j<6;j++){
    const a=j/5
    const x=44-7*a*a,y=-13+a*21,z=8.85+2*a
    g.cord([[x,y,z],[x-.49*a,y+1.43,z+.14]],.27,thread,4,2)
  }
  for(let j=0;j<3;j++){
    const y=-13-j*2.46
    g.cord([[28,y,4,.16],[33,y+1.8,9.6],[37,y+1,10.3],[41,y-.8,8.3,.2]],j===0?.42:.27,shadow,4,7)
  }
  g.cord([[-6,-27,-3,.15],[1,-33,5.7],[13,-39,10.8],[23,-43,12],[34,-44,6,.3]],.79,shadow,5,11)
  g.cord([[-6,-29,-3,.15],[1,-35,5.7],[13,-41,10.8],[23,-45,12],[34,-46,6,.3]],.51,welting,5,11)
  return g
}
function coat(parent){
  const b=new Batch()
  const sleeve=group(parent,19,-39,-6)
  sleeve.rotation.z=.64
  b.body([[-148,54,46,12,0,.55],[-84,46,43,7,0,.82],[-61,42,40,5,0,.7],
    [-54,41,37,3,0,.5],[-47,44,40,3],[-41,41,36,3,0,.56],
    [-35,38,33,2,0,.8],[-21,38,32,0],[-13,38,31,0],[-11,37,30,0],[-10,32,25,0,0,.52]],
    '#ffffff',28,(p,a,v,j)=>{
      p[4]*=.83+.15*sin(6*a-v)
      return p
    })
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:8,specular:0x191516})
  b.mesh(sleeve,mat)
  const cuff=new Batch()
  cuff.body([[-16,32,26],[-8,33,26],[-4,32,25],[-3,27,22]],'#d9c7ab',28)
  cuff.body([[-37,39,34,2],[-34,40,35,2],[-23,40,34,1],[-21,39,33,1]],shadow,28)
  for(let j=0;j<14;j++){
    const a=(j-8)*.16
    cuff.cord([[40*sin(a),-24,34*cos(a)+1.7],[40*sin(a+.075),-24,34*cos(a+.075)+1.7]],.27,thread,4,2)
  }
  for(const y of [-13,-18])cuff.body([[y,38.5,31.6],[y+1.05,38.5,31.6]],burnish,28)
  cuff.gem(14,-28,33,6,6,2.3,burnish,14,6)
  cuff.gem(14,-28,34.3,4.6,4.6,1.8,gilt,14,6)
  cuff.gem(14,-28,36,2,2,.72,shadow)
  return {mat,cuff,sleeve}
}
export function makeCompass(){
  const root=new T.Group()
  root.scale.setScalar(.00093)
  const card=group(root),pointer=group(root)
  const brass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xd99a70,shininess:54})
  brass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(.26,.21,.17);
      #include <opaque_fragment>
    `)
  }
  const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  brasswork().mesh(root,brass)
  card.add(enamel())
  const cover=enamel(true)
  root.add(cover)
  spindle().mesh(pointer,lit)
  gauntlet().mesh(root,leather())
  const {mat,cuff,sleeve}=coat(root)
  cuff.mesh(sleeve,brass)
  const teal=new T.Color('#196172'),camel=new T.Color('#a65f32')
  function pose(i,bearing,step,speed,time){
    const swing=sin(step)*speed,bounce=cos(2*step)*speed
    const idle=sin(time*1.62)
    mat.color.copy(i===0?teal:camel)
    root.position.set(.199+.0035*swing,-.0937+.0014*idle+.0023*bounce,-.3+.001*idle)
    root.rotation.set(-.38-.032*bounce,-.36+.028*swing,-.089+.019*idle+.045*swing,'YXZ')
    // Invert the two local axes after perspective projection. A heading
    // straight ahead reads vertically even with the tilted, bobbing wrist.
    root.updateMatrix()
    const m=root.matrix.elements,x=-m[12]/m[14],y=-m[13]/m[14]
    const a=m[0]+x*m[2],b=m[1]+y*m[2],c=m[4]+x*m[6],d=m[5]+y*m[6]
    card.rotation.z=Math.atan2(c,a)
    pointer.rotation.z=Math.atan2(c*cos(bearing)-d*sin(bearing),a*cos(bearing)-b*sin(bearing))
    cover.rotation.z=.066*idle+.09*swing
  }
  pose(0,0,0,0,0)
  return {root,pose}
}
