import * as T from 'three'
import {Batch,group,mix,tone,front,sample,random,fabric,bodyRig,PI,TAU,sin,cos,min,max,abs,sqrt,pow,exp,lerp,clamp} from './castKit.js'

// Celia, Omar, Mei, Elias, Anika, Santi, June, Laurent, the two partners,
// Lina, Vincent, Safiya, Ravi, Nina, Henry, Farah and Andre.
// Skin, shade, hair, glint, cloth, lining, silk, iris, stature, brow, asymmetry.
const wardrobe=[
  ['#f5b08a','#a95346','#92341f','#ec8650','#a1203d','#460f26','#ec5761','#639987',.992,1,-.035],
  ['#ad6241','#582827','#211d28','#73606a','#2e4267','#101831','#7d96b5','#9b6b42',1.044,-4,.018],
  ['#f1ad77','#a85644','#201c27','#746074','#08795e','#042f31','#4abb99','#804e35',.967,1,.03],
  ['#e8ac82','#9f5845','#9e9586','#ece3cf','#784e36','#351e23','#b68b5d','#608894',1.006,-4,-.032],
  ['#d78952','#853937','#201a28','#695564','#daa35c','#663322','#ffe6a5','#875530',.987,1,.023],
  ['#e39b68','#8b4130','#402626','#99573b','#626b42','#292a24','#a29d6d','#878547',1.015,-2,-.044],
  ['#bf7049','#702c28','#211c29','#6f5265','#936aa5','#392243','#d5add3','#845336',.979,3,-.027],
  ['#f0b58b','#a15847','#976037','#e9b263','#242836','#0d0e1b','#645d65','#4c919b',1.035,-3,.035],
  ['#efac7c','#934034','#492526','#b66239','#1d6470','#0f2939','#63b0ba','#73998a',.979,1,.02],
  ['#dc915c','#8b3e32','#402526','#995737','#a86739','#49261d','#f5bc73','#8e5f38',1.026,-3,-.034],
  ['#f2b188','#994438','#411e29','#aa5554','#263da2','#131740','#84b6ff','#639d8e',1.007,2,-.043],
  ['#e6a672','#995038','#191726','#675765','#f7edda','#242031','#b7392d','#785034',1.012,-2,.027],
  ['#935032','#4b2121','#aaa6aa','#fdf1d6','#ce5230','#482032','#ff9d60','#a96937',.979,-4,-.016],
  ['#b16b43','#673231','#27202c','#bcaaa2','#a76d36','#242339','#ffcf74','#785138',.958,1,.049],
  ['#f5bb99','#ae5a50','#d69b56','#fff6d7','#b12c75','#450f32','#ffa0b9','#598fba',1.02,4,.029],
  ['#e8b38c','#a45640','#944827','#f3be7b','#526d38','#26352d','#adc06a','#657843',1.057,0,-.024],
  ['#cc7848','#723232','#241b24','#896064','#193459','#0c192f','#f7c463','#845033',.995,-3,.016],
  ['#b87850','#653027','#342429','#a67c6e','#5c335f','#231934','#bf8aa1','#849b7b',1.031,-2,-.038]
]
const gold='#ffcc72',pearl='#fff4d8',ink='#1c101c',darkGold='#a7612d'
const axes=[-1,1]
function sitter(i){
  const [skin,shade,hair,glint,cloth,lining,silk,iris,height,brow,tilt]=wardrobe[i]
  const woman=i%2===0
  return {i,skin,shade,hair,glint,cloth,lining,silk,iris,height,brow,tilt,woman,hat:i===8||i===9,
    gown:i===0||i===2||i===4||i===10||i===14,old:i===3||i===12||i===13,seed:random(1778+i*751),
    nose:[.89,1.25,.87,1.06,1.01,1.09,1.13,.99,.92,1.11,.9,.94,1.22,1.09,.86,1.12,.98,1.2][i],
    eyes:[1,.82,.77,.72,.87,.96,1.01,.84,.93,.8,.85,.72,.82,.9,1.05,.78,.89,.85][i],
    smile:[3,-.8,1.75,-2.4,.4,3.6,4.1,.55,-.5,-1,.3,2.7,-1.4,1.6,4.8,2.3,-.7,1.2][i],
    cupid:[-60,-63,-61,-65,-62,-62,-61,-63,-62,-64,-62,-62,-63,-64,-58,-65,-61,-62][i],
    part:[62,71,40,80,69,64,60,67,64,70,68,70,65,81,66,91,67,77][i],
    chin:[.88,1.19,.94,1.14,1.01,.91,.95,1.11,.9,1.15,.87,1.12,1.06,.91,.88,1.2,.98,1.09][i],
    browArch:[7.8,3.4,4.8,3.1,6.4,6.6,7.1,2.8,5.2,3.7,7.9,3,4.2,5.5,8.9,4.6,4.2,6.2][i],
    cheek:[1.12,.85,1.2,.93,.93,.91,1.14,1.17,1,1.07,.97,1.15,1.17,.86,1.23,.94,1.06,1.12][i],
    jaw:[.94,1.1,.99,1.045,1.03,.99,.98,1.035,.94,1.08,.93,1.11,1.03,.99,.91,1.02,1.04,1.095][i],
    mouth:[1,1.08,.93,.99,.98,1.06,1.09,.96,.99,1.04,.95,1.08,1.11,.97,1.07,1.03,.94,1.05][i],
    width:[1,1.09,.96,1.02,1.04,.965,.98,1.02,.99,1.06,.97,1.11,1.02,.965,.96,1,1,1.07][i]}
}

// A small atlas per sitter. The face has an orthographic UV chart in local
// coordinates, the iris and hair have separate charts below the jaw.
function complexion(d){
  const {i,seed:r,skin,shade,iris,hair,old,woman}=d
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=832
  const c=canvas.getContext('2d')
  c.fillStyle='#ffffff';c.fillRect(0,0,512,832)
  c.save();c.translate(256,256);c.scale(2,2)
  function ellipse(x,y,a,b,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()
  }
  function wash(x,y,a,b,col,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(a,b)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(-1,-1,2,2)
    c.restore()
  }
  function arc(x,y,a,b,u,v,col,w=.7){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);c.stroke()
  }
  c.fillStyle=skin;c.fillRect(-128,-128,256,256)
  const rose=woman?'#b52f3f':'#8f3630'
  wash(0,23,97,103,'#ffddae3d')
  wash(-20,-53,55,28,'#ffe7b72d')
  wash(0,-d.part-12,114,33,hair+'af')
  wash(0,106,89,35,shade+'95')
  if(d.hat)wash(0,-40,117,79,'#39172c9e')
  for(const s of axes){
    c.save();c.scale(s,1)
    wash(73,-9,22,103,shade+'d8')
    wash(56,37,21,42,shade+'82',.6)
    wash(45,23,32,21,rose+(woman?'68':'36'),-.28)
    wash(41,15,25,8,'#ffe1be54',-.13)
    wash(31,-3,34,24,'#471629a4')
    wash(29,-4,22,14,'#3d122b94')
    wash(55,-d.part*.85,26,42,hair+'66',.4)
    wash(29,7,16,5,shade+'83')
    wash(30,11,16,3,'#ffe6be6d')
    wash(42,-15,14,5,'#ffd7ac55',-.16)
    arc(15,-4,31,-19,49,-6,'#501829af',.91)
    arc(19,-8,32,-17,44,-9,'#ffe1af68',.62)
    arc(17,5,30,14,47,4,shade+'91')
    arc(19,7,31,15,43,7,'#ffe6b958')
    wash(13,18,10,29,shade+'9e',-.24)
    wash(13,40,9,6,shade+'df')
    wash(7,49,3,9,'#ffe8c575',.18)
    wash(24,-d.cupid-d.smile,6,6,shade+'8d')
    if(i===1||old||i===4||i===9){
      arc(16,42,28,50,30,66,shade+(old?'d3':'7a'),.93)
      arc(18,43,29,52,32,64,'#ffe8c458',.86)
      arc(19,9,34,20,46,10,shade+'a6')
      for(let j=0;j<3;j++)arc(47,2,54,1+j*2,59-j*2,-3+j*6,shade+(old?'bf':'75'))
    }
    if(old){
      arc(29,71,31,84,25,88,shade+'c1')
      arc(46,43,44,55,41,57,shade+'a4')
      arc(48,26,45,31,36,34,shade+'86')
      arc(3,-34,7,-29,6,-21,shade+'bb',1.3)
    }
    c.restore()
  }
  if(old||i===1||i===4)for(let j=0;j<3;j++){
    arc(-34+j*7,-38-j*6,-10,-43-j*7,34-j*4,-38-j*5,shade+(old?'7b':'44'),.73)
    arc(-32+j*7,-37-j*6,-10,-42-j*7,32-j*4,-37-j*5,'#ffe2bd51',.62)
  }
  wash(0,37,22,11,rose+'67');wash(0,43,17,7,'#6b1722a3')
  wash(-2,31,10,5,'#ffd9b6a4');wash(0,50,4,8,shade+'8b')
  wash(0,11-d.cupid,22,6,'#53102c8b');wash(0,86,34,12,'#ffebcb57')
  wash(0,111,56,16,shade+'cc')
  if(!woman){
    const beard=i===1||i===5||i===9||i===15||i===17
    c.beginPath();c.moveTo(-76,-6);c.lineTo(-59,32)
    c.quadraticCurveTo(-37,68,-18,72);c.quadraticCurveTo(0,80,18,72)
    c.quadraticCurveTo(37,68,59,32);c.lineTo(76,-6);c.lineTo(82,126);c.lineTo(-82,126);c.closePath()
    c.save();c.clip()
    const stubble=c.createLinearGradient(0,26,0,102)
    stubble.addColorStop(0,hair+(beard?'22':'0c'))
    stubble.addColorStop(1,hair+(beard?'a8':'33'))
    c.fillStyle=stubble;c.fillRect(-86,0,175,116)
    for(let j=0;j<(beard?2600:900);j++){
      const x=r()*146-73,y=11+r()*103
      arc(x,y,x-.4,y+1,x-x*.026,y+(beard?2.4:1.3),r()<.16?'#fff2c233':hair+'93',.3+r()*.55)
    }
    c.restore()
  }
  for(let k=0;k<2600;k++){
    const x=148*r()-74,y=177*r()-73
    ellipse(x,y,.12+r()*.4,.11+r()*.3,r()<.42?'#3014281a':'#fff5d826')
  }
  if(i===0||i===8||i===15)for(let k=0;k<118;k++){
    const x=r()*108-54,y=14+10*r()+r()*6-abs(x)*.12
    ellipse(x,y,.24+r()*.58,.3+r()*.47,'#8b392d61')
  }
  if(i===14)ellipse(-36,49,1.9,1.96,ink)
  if(i===0||i===2)ellipse(-42,i===0?42:15,i===0?1.65:1.03,i===0?1.8:1.1,ink)
  c.restore()
  c.save();c.translate(256,576);c.scale(6,6)
  const sclera=c.createLinearGradient(0,-7,0,7)
  sclera.addColorStop(0,'#75484d');sclera.addColorStop(.56,'#e8dfd8');sclera.addColorStop(1,'#cc968a')
  c.fillStyle=sclera;c.fillRect(-40,-10.5,80,21)
  const diameter=woman?7.08:6.67
  ellipse(0,-.22,diameter,diameter,'#271c25')
  const lens=c.createLinearGradient(0,-6,0,6)
  lens.addColorStop(0,'#100d1d');lens.addColorStop(.68,iris);lens.addColorStop(1,iris)
  ellipse(0,-.22,diameter-.7,diameter-.7,lens)
  for(let j=0;j<32;j++){
    const a=j*TAU/32
    arc(3*cos(a),3*sin(a),5*cos(a-.09),5*sin(a-.09),5.5*cos(a),5.5*sin(a),j%2?'#2b1223a1':'#ffd39b76',.29)
  }
  wash(.3,3.6,5.1,2.8,'#fff9cc41')
  ellipse(0,-.28,3.61,3.78,'#100d17')
  wash(-2.25,-2.2,2.6,2.6,'#fffcdeb4')
  ellipse(-2.25,-2.2,1.23,1.11,'#fffef4')
  ellipse(-.32,-2.54,.45,.42,'#fff5da')
  ellipse(2.6,1.68,.65,.53,'#fff5da')
  c.restore()
  c.fillStyle='#d3d2d5';c.fillRect(0,650,512,165)
  for(let j=0;j<420;j++){
    const x=r()*512
    arc(x,652,x+4*r(),720,x-3,815,j%2?'#20142856':'#fff4cd9e',.32+r()*2.4)
  }
  for(let j=0;j<2;j++)wash(256,693+j*70,380,17,'#fff3dc88',.015)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}


// A continuous head surface from the chin to the crown. Denser rings around
// the alar cartilage and a denser fan of longitudes over the bridge.
function face(d,base,blink,speech){
  const {i,skin,shade,woman,hair,old,jaw,nose}=d
  const skull=[
    [-111,4,67,62],[-108,16*jaw,78,41],[-102,28*jaw,85,17],[-94,41*jaw,88,-2],
    [-84,51*jaw,87,-21],[-77,55*jaw,85,-36],[-71,58*jaw,86,-48],[-64,60*jaw,87,-57],
    [-57,62*jaw,87,-61],[-51,63*jaw,86,-70],[-46,65*jaw,85,-77],
    [-43,66*jaw,85,-83],[-40,67*jaw,85,-88],[-37,68*jaw,85,-92],
    [-33,69*jaw,85,-95],[-29,70*jaw,85,-98],[-23,72*jaw,85,-101],
    [-15,74,85,-104],[-9,74,84,-106],[-5,74,84,-108],[0,74,84,-109],
    [6,74,85,-110],[12,74,86,-110],[17,74,87,-109],[25,75,86,-108],
    [38,75,84,-105],[55,74,79,-99],[72,69,70,-90],[91,57,55,-75],
    [105,42,39,-57],[114,26,18,-43],[119,3,-10,-14]
  ]
  for(const row of skull){
    const t=clamp((-row[0]-23)/52)
    if(row[0]<=-23)row[1]*=lerp(1/jaw,1,t)*lerp(1,d.chin,clamp((-row[0]-79)/25))
  }
  const nasal=[[-46,0,10],[-43,4,8],[-40,15,9],[-37,22,10],[-33,24,10],
    [-29,22,9.2],[-23,18,8],[-15,14,7.5],[-9,11,7.3],[0,7,8],[12,3,10],[24,0,12]]
  const bell=(a,b)=>exp(-((a/b)**2))
  function zAt(x,y,row=sample(skull,y)){
    const [,w,f,b]=row,l=abs(x),cz=(f+b)/2
    let z=cz+(f-cz)*pow(max(0,1-(x/w)**2),.38+.11*(d.chin-1))
    if(y>65||y<-108)return z
    const [,height,breadth]=sample(nasal,y)
    const arch=bell(l-31,20)
    const dz=height*bell(l,breadth*nose)*(old?1.14:woman?.93:1.06)+
      9*bell(l-11*nose,5.9*nose)*bell(y+37,5.4)+
      arch*(-6.9*bell(y-1,11.5)+3.6*bell(y-14,9))+
      5.7*d.cheek*bell(l-41,18)*bell(y+20,17)-3.2*bell(l-45,15)*bell(y+47,16)+
      2.5*bell(x,26)*bell(y-d.cupid,13)+2.8*bell(x,18)*bell(y+93,11)
    z+=dz*clamp((w-l)/13)
    return z
  }
  const fan=[0,.036,.071,.109,.15,.192,.234,.279,.337,.403,.474,.549,.626,.701,.769,.834,.893,.944,.979,.995,1]
  const half=fan.length-1
  base.grid(half*2,skull.length-1,(u,v,k,j)=>{
    const row=skull[j],[y,w]=row
    const x=(k<half?-1:1)*w*fan[abs(k-half)]
    return [x,y,zAt(x,y,row),'#ffffff',1-.18*(x/w)**4,.5+x/256,(256+2*y)/832+320/832]
  })
  base.grid(14,skull.length-1,(u,v,k,j)=>{
    const [y,w,f,b]=skull[j],a=PI*u
    return [w*cos(a),y,(b+f)/2-(f-b)*.5*sin(a),mix(skin,shade,.48),.76]
  })
  for(const side of axes){
    const ax=side*9.7*nose
    base.gem(ax,-40.35,zAt(ax,-40.35)+.65,3.6*nose,1.12,1.35,'#441727',10,4,side*.18)
    base.gem(side*74,-13,-1,14.2,29,12,mix(skin,shade,.25),10,7,-side*.24)
    base.gem(side*78,-11,8,7.5,18.5,4,shade,9,5,-side*.27)
    base.cord([[side*76,-17,11,.55],[side*81,-4,12],[side*80,3,11],[side*75,1,12,.1]],2,skin)
    base.gem(side*75,-24,10,3.8,6,4,skin)
    if(woman||i===5){
      base.gem(side*79,-35,12,4.5,4.7,4.7,i===0?pearl:gold)
      if(i===4||i===0||i===6||i===10||i===14){
        for(const s of axes)base.cord([[side*79,-36,12],[side*79+4*s,-46,14],[side*79,-56,15]],.96,gold)
        base.gem(side*79,-59,15,5.1,7.1,5,i===4?gold:pearl)
        if(i===10||i===14)base.gem(side*79,-59,19,3.4,5,3,d.cloth)
        if(i===4)base.gem(side*79,-59,19,2.45,4,1.85,'#b0162b')
      }
    }
    // The eye is a convex patch trimmed to the lid contour. Cornea, upper
    // and lower rolls share an exact boundary and close on the same curve.
    const slant=(i===2?2.45:old?-1.1:woman?1.61:.3)+side*d.tilt*15
    const halfEye=(woman?17.4:16.55)*(i===2?1.04:1)
    function eye(t){
      const q=2*t-1,a=max(0,1-q*q),x=side*(31.8+halfEye*q)
      const y0=slant*q-.51
      const hi=y0+5.83*d.eyes*pow(a,.82)*(1-.16*q)
      const lo=y0-4.2*d.eyes*pow(a,.87)*(1+.09*q)
      const mid=y0-2.35*a
      const z=zAt(x,y0)+.68+6.55*a
      return {a,q,x,hi,lo,mid,z}
    }
    blink.grid(24,5,(u,v)=>{
      const {q,a,x,lo,hi,z,mid}=eye(u)
      const y=lerp(lo,hi,v),cz=z+a*1.27*sin(PI*v)
      const tint=mix('#ffffff','#ad5e63',.63*pow(abs(q),4))
      return [x,y,cz,tint,.69+.42*sin(v*PI),.5+side*(halfEye*q+.63)*6/512,(256+y*6)/832,[x,mid,z-.37]]
    })
    for(const upper of axes){
      const top=upper===1
      blink.grid(20,3,(u,v)=>{
        const {x,a,lo,hi,z,mid}=eye(u)
        const edge=top?hi:lo,outer=edge+upper*(top?5.6:3.4)*a
        const y=lerp(edge,outer,v),to=lerp(mid,outer,v)
        const h=lerp(z,zAt(x,outer)-.32,v)+a*1.22*sin(v*PI)
        return [x,y,h,top?mix(skin,shade,.53):mix(skin,shade,.17),top?.73+.22*v:1.09-.25*v,undefined,undefined,[x,to,h]]
      })
      blink.grid(24,1,(u,v)=>{
        const {x,a,lo,hi,z,mid}=eye(u)
        const y=top?hi:lo
        const w=(v-.2)*upper*(top?(woman?2.36:1.59):.69)*(.32+.73*sqrt(a))
        return [x,y+w,z+.54,top?ink:shade,1,undefined,undefined,[x,mid+w,z+.54]]
      })
    }
    if(woman){
      const end=eye(1)
      base.grid(3,1,(u,v)=>{
        const x=end.x+side*u*5.8,y=end.hi+3.6*u+2.2*v*(1-u)
        return [x,y,zAt(x,y)+1.12,ink]
      })
    }
    blink.grid(18,3,(u,v)=>{
      const x=side*(12+44*u+1.4*abs(2*v-1)*(1-u))
      const y=16+d.brow*(.88-u)+1.7*side*(1-u)+d.browArch*sin(PI*u*.86)-5*(u**4)+
        (v-.5)*(woman?5.05:7.8)*pow(1-u,.48)*(.44+.72*clamp(u*7))
      const z=zAt(x,y)+1.24+sin(PI*v)*1.12
      const lift=5.8*(1-.44*u),pinch=(1-u)**2
      const raised=[x,y+lift,z-.46*lift/5.8]
      const furrow=[x-side*2*pinch,y+5.5*pinch-u*2.9,z-.17]
      return [x,y,z,old?'#655147':mix(hair,ink,.36),.58+.47*v+.31*pow(1-u,6),
        undefined,undefined,undefined,side<0?raised:null,side>0?raised:null,furrow]
    })
  }
  const rose=woman?['#b42742',null,'#a72837',null,'#ae303c',null,'#a14459',null,'#ae2b3c',null,'#932237',null,'#842037',null,'#cb1a3b',null,'#a33939'][i]:mix(shade,'#a34f49',.3)
  const lipH=[1,1.12,.85,.72,.93,.96,1.19,.84,.87,1,.92,.92,1.13,.74,1.18,.92,.94,1.08][i]
  // Pursing changes the projected width as well as the depth. A separate
  // change to the corners lets the actor hold a feeling between syllables.
  function lips(x,y,z,t,col,gain,open){
    const a=1-t*t
    return [x,y,z,col,gain,undefined,undefined,open,
      [x*(.87+.085*t*t),y,z+2.6*a+1.1],
      [x,y-4.4*t*t+1.05*t,z+.5*t*t]]
  }
  function mouth(u){
    const t=2*u-1,x=25.5*t*d.mouth,a=1-t*t
    const y=d.cupid+d.smile*t*t+18*d.tilt*t-.61*bell(t,.21)+.38*bell(abs(t)-.3,.19)
    const z=zAt(x,y)+.65+3.2*a
    return {x,y,z,t,a}
  }
  for(const side of axes){
    speech.grid(24,4,(u,v)=>{
      const {x,y,z,t,a}=mouth(u)
      const h=lipH*(side<0?7.47*pow(a,1.41):(5.2-1.42*bell(t,.16)+1.42*bell(abs(t)-.25,.2))*a)
      const b=y+side*(.56*a+v*h),cz=lerp(z,zAt(x,b)+.13,v)+1.74*a*sin(PI*v)
      const gleam=side<0?bell(t+.2,.35)*sin(v*PI)**6:0
      const gain=(side<0?.67+.57*sin(v*PI):.61+.28*v)*(.71+.29*a)
      return lips(x,b,cz,t,mix(rose,'#ffe5c5',gleam*(woman?.13:.049)),gain,
        [x,b+side*pow(a,1.28)*(side<0?8.1:1.04),cz-.33*a])
    })
  }
  speech.grid(24,3,(u,v)=>{
    const {x,y,z,a,t}=mouth(u)
    return lips(x,y+(v-.5)*1.46*a,z-.18,t,'#2e0c18',.57+.46*abs(2*v-1),[x,y+(11*v-9)*pow(a,1.23),z-.22])
  })
  speech.grid(18,1,(u,v)=>{
    const {x,y,z,a,t}=mouth(.14+u*.72)
    return lips(x,y+.03*v,z-.38,t,pearl,.27+.36*a,[x,y+(-1.85+2.8*v)*a,z+.46])
  })
  if(i===4){
    base.gem(0,32,zAt(0,32)+.6,3.7,4.3,1.7,'#af1929')
    base.gem(-14,-35,zAt(-14,-35)+1,2,2,2,gold)
  }
  if(i===3||i===9||i===13||i===15||i===17)for(const side of axes){
    const w=i===3?1:i===17?.69:i===15?.97:.83
    const path=[[-1,-52,4],[9,-52,6.1],[20,-55,6.8],[29,-62,5.9],[34,-68,3.8],[40,-65,.2]]
    base.cord(path.map(([x,y,r])=>[x*w*side,y,zAt(x*w*side,y)+4,r*w]),1,i===3?'#c3b7a5':hair,10,15,true)
  }
  if(i===12||i===13||i===17){
    // Sculpt the frames around the eyes so the lids and gaze remain visible.
    const cat=i===12,mono=i===13,rim=cat?'#61162d':mono?gold:'#352033'
    for(const side of mono?[-1]:axes){
      const ring=[]
      for(let j=0;j<=24;j++){
        const a=TAU*j/24,x=sin(a),y=cos(a)
        const edge=t=>Math.sign(t)*pow(abs(t),.64)
        const u=mono?x:edge(x),v=mono?y:edge(y)
        ring.push([side*(32+25*u),-3+(mono?24:17)*v+(cat?6*u+7*max(0,u*v):0),99-7*u,cat&&v>0?1.48:1])
      }
      base.cord(ring,cat?2.86:mono?1.55:2.2,rim,6,32)
      if(!mono)base.cord([[side*57,cat?4:0,92],[side*69,3,61],[side*80,4,-1],[side*80,-8,-17]],2.2,rim)
      base.gem(side*57,cat?4:0,92,3.5,3,2.7,gold)
      if(cat)base.cord(Array.from({length:17},(_,k)=>[side*(81+11*sin(TAU*k/16)),-53+18*cos(TAU*k/16),15]),2.25,gold,5,20)
    }
    if(mono)base.cord([[-55,-9,92],[-70,-54,79],[-89,-67,44],[-89,-41,18],[-81,1,4]],1.05,gold,5,18)
    else base.cord([[-8,1,105],[0,5,107],[8,1,105]],2,rim)
  }
  if(i===15||i===17){
    const wide=i===15
    base.grid(24,6,(u,v)=>{
      const t=2*u-1,k=abs(t),x=t*(wide?65:32)*(1-.56*v)
      const y=lerp(-75+(wide?56:12)*k*k,wide?-124+21*k:-112+9*k,v)
      const z=y>=-91?zAt(x,y)+2:lerp(zAt(x,-91)+2,62-19*k,clamp((-91-y)/(wide?36:25)))
      return [x,y,z,hair,.75+.17*cos(20*PI*u),u,.035+.16*v]
    })
    for(const side of axes)for(let j=0;j<(wide?8:4);j++){
      const k=j/(wide?7:3),x=(wide?65:31)*k
      const y=-78+(wide?56:12)*k*k
      base.cord([[side*x,y,zAt(x,y)+2,.3],[side*x*.94,y-13,zAt(x,y)+3],
        [side*x*.75,-105+(wide?27:10)*k*k,80-44*k*k,1.17],
        [side*x*.43,wide?-127+19*k:-116+9*k,66-18*k,.09]],
        wide?8:6,mix(hair,d.glint,.15*d.seed()),6,9,true)
    }
  }
  if(i===3){
    for(const side of axes){
      const rim=[]
      for(let n=0;n<=24;n++){
        const a=TAU*n/24
        rim.push([side*(32.5+25.1*sin(a)),21.9*cos(a)-3,99-6*sin(a)])
      }
      base.cord(rim,1.58,darkGold,6,28)
      base.cord([[side*57,-1,93],[side*69,2,64],[side*80,3,-2],[side*80,-8,-17]],1.42,gold)
      base.gem(side*57,-1,93,3,2.5,2.3,gold)
    }
    base.cord([[-8,-1,105],[0,3,107],[8,-1,105]],1.39,gold)
  }
}


// Cut the cap to a different hairline for each silhouette and layer swept,
// tapered locks over it. The part, crown, and nape are modeled on all sides.
function coiffure(d,h){
  const {i,hair,glint,hat,seed:r}=d
  const wave=i===0||i===8,curly=i===5||i===6||i===12,bob=i===2
  const lock=(path,w=1,light=0,n=8,steps=11)=>h.cord(path,w,mix(hair,glint,light),n,steps,true)
  h.grid(40,12,(u,v)=>{
    const a=u*TAU,s=sin(a),c=cos(a)
    const hairline=d.part
    let low=c<0?-6+c*59:hairline*clamp((c-.24)*1.85)
    low+=c>0?5*sin(3*a+i)+2*cos(9*a):2*cos(7*a)
    const b=lerp(Math.asin(clamp((low-11)/120*.5+.5)*2-1),PI*.5,v)
    const w=cos(b)**.81*(1+.012*sin(a*14-v*3))*(1-.15*clamp(-c)*clamp(-sin(b)*1.7))
    return [82*s*w,11+121*sin(b),-12+108*c*w,hair,.68+.48*v,.022+.94*((u*4)%1),.03+.177*v]
  },true)
  for(const s of axes)if(!wave&&!bob){
    lock([[s*44,81,37,.14],[s*70,56,35],[s*74,24,29,.77],[s*73,-10,26,.2]],10,.06)
  }
  if(i===1){
    for(let j=0;j<8;j++){
      const f=j/7
      lock([[-60+15*f,57+40*f,42-f*56,.3],[-32,78+41*f,65-f*61],
        [17,80+46*f,69-68*f],[53,69+27*f,54-66*f],[73,38+12*f,19-75*f,.09]],
        10.8,.043+.078*r(),7,14)
    }
    for(const s of axes)lock([[s*51,70,53,.29],[s*67,51,48],[s*74,26,29],[s*76,14,23,.12]],5,.1)
  }
  if(i===0||i===7||i===3||i===14){
    const lift=i===3?14:i===7?6:0
    for(let k=0;k<7;k++){
      const v=k/6
      lock([[41,86+14*v,49-58*v,.29],[11-lift,78+36*v+lift,79-39*v],
        [-30,64+44*v+lift,85-45*v,1.27],[-66,56+38*v+lift*.5,54-56*v,.86],
        [-77,19+33*v,26-68*v,.24]],(i===0?15:11)+r()*5,.04+.32*r(),9,16)
    }
    for(let k=0;k<4;k++){
      const z=10*k
      lock([[23,91,55-z,.55],[49,92+3*k,58-z],[73,67,42-z],[76,28,18-z,.4]],14,.23*r())
    }
    lock([[33,92,79,.34],[10,70+lift,91],[-32,54+lift,92,.82],[-61,54+lift,67,.04]],3.7,.33)
    lock([[30,86+lift,74,.4],[3,62+lift,94],[-40,46+lift,90,.85],[-67,42+lift,51,.02]],1.46,.21,5,13)
    if(i===3)for(const s of axes)lock([[s*67,53,41,.4],[s*76,31,28],[s*77,1,20,.54],[s*75,-14,21,.09]],5,.69)
  }
  if(wave){
    const end=i===0?-159:-130
    h.body([[end+9,47,21,-69],[end+28,90,42,-77],[-74,98,57,-62],[12,99,70,-48],[79,74,65,-36],[113,43,45,-22]],hair,26)
    for(const s of axes)for(let k=0;k<7;k++){
      const f=k/6,a=PI*.48*f,x=s*(87*cos(a)+6),z=12-114*sin(a)
      const y=end+15*r()
      lock([[x*.56,hat?62:89,z*.52,.52],[x,hat?31:43,z],[x+s*8,-1,z+10,1.18],
        [x-s*4,-44,z+5,1.03],[x+s*9,-100,z-6],[x+s*3,y,z+14,.44],[x-s*17,y-3,z+15,.06]],
        21+r()*6,.01+r()*.25,8,15)
    }
    for(const s of axes){
      const k=s<0?1:.72
      lock([[s*60,57,53,.45],[s*79,35,52],[s*88,-3,41],[s*78,-43,49,.7],[s*90,-85,25,.03]],11*k,.17)
      lock([[s*79,21,53,.22],[s*81,1,53],[s*76,-32,53],[s*75,-45,55,.64],[s*85,-65,36,.04]],2.6*k,.27,5,13)
      lock([[s*89,-24,15,.4],[s*95,-59,25],[s*103,-98,27],[s*95,end+14,35,.65],
        [s*66,end+8,37,.36],[s*64,end+23,35,.06]],6.3,.27,6,16)
    }
  }
  if(bob){
    h.grid(36,10,(u,v)=>{
      const a=lerp(.85,TAU-.85,u),x=sin(a),z=cos(a)
      const y=lerp(-90+12*z+1.9*cos(a*12),114,v)
      const k=(1+.011*cos(a*32))*(1-.52*pow(v,6))
      return [x*96*k,y,z*114*k-9,hair,.75+.4*v,.03+.91*u,.03+.171*v]
    })
    for(let k=-6;k<=6;k++){
      const f=k/6
      lock([[f*24,124,9,.5],[f*46,105,58-13*f*f],[f*61,75,82-25*f*f],
        [f*62,46,86-30*f*f],[f*60,37+3*r()+3*f*f,84-30*f*f,.6]],
        8,.15*r(),7,10)
    }
    for(const s of axes){
      lock([[s*59,89,41,.35],[s*76,57,61],[s*78,1,61],[s*77,-75,64,.2]],9,.15)
      lock([[s*61,79,53,.3],[s*74,35,66],[s*73,-17,68],[s*71,-82,67,.04]],3.6,.18)
    }
  }
  if(i===4){
    h.gem(0,68,-105,65,62,54,hair,18,12)
    for(const s of axes)for(let k=0;k<5;k++){
      const f=k/4
      lock([[s*4,78+46*f,68-68*f,.35],[s*43,68+43*f,63-58*f],[s*74,46+38*f,10-41*f],
        [s*66,41+33*f,-54],[s*35,63,-95,.75]],11,.19*r())
    }
    h.cord([[-70,23,-111],[50,119,-115]],2.15,gold)
    h.gem(51,120,-115,7,7,7,gold)
    h.gem(0,74,87,4.1,5.4,3.4,gold)
  }
  if(curly){
    const afro=i===6
    if(afro)h.gem(0,35,-56,124,122,98,hair,20,12)
    const total=afro?130:i===12?166:99
    for(let n=0;n<total;n++){
      const a=n*2.39996,c=cos(a),s=sin(a),v=(n+.35)/total
      const low=afro?c<0?-1.29:lerp(-.85,.41,clamp(1.89*c)):c<0?-.72:.66*c
      const b=lerp(low,PI*.5,v),f=cos(b)
      const x=(afro?119:82)*s*f,y=(afro?36:12)+(afro?116:117)*sin(b),z=(afro?112:105)*c*f-(afro?36:12)
      const rad=(afro?26:i===12?16.6:17.1)*(.74+.46*r()),ink=mix(hair,glint,.045+.19*r())
      // Warp each coil and wind its strand chart diagonally around it.
      h.grid(i===12?6:7,i===12?4:5,(u,v)=>{
        const p=u*TAU,q=PI*(v-.5),f=rad*cos(q)*(1+.096*sin(3*p-5*v+a))
        return [x+f*sin(p)+rad*.22*sin(q+a),y+rad*sin(q),z+f*cos(p),ink,
          .78+.43*v+.15*sin(3*p-5*v+a),.1+.59*u+.24*v,.032+.17*v]
      },true,true)
    }
    if(i===5)lock([[41,85,68,.55],[46,62,76],[33,53,85,.85],[28,47,86,.6],[34,41,83,.03]],6.5,.24)
    if(afro)lock([[-26,98,63,.63],[-34,68,74],[-19,54,88],[-25,42,90,.46],[-30,46,85,.03]],7.8,.17)
  }
  if(i===10||i===16){
    // A coiled high knot for the violinist, a tucked nape for the pilot.
    const high=i===10,y=high?113:-48,z=high?-60:-104
    h.gem(0,y,z,high?62:49,high?57:41,48,hair,18,11)
    for(let j=0;j<7;j++){
      const a=TAU*j/7
      lock(Array.from({length:7},(_,k)=>{
        const t=PI*k/6,b=a+1.3*t,w=sin(t)*(high?53:42)
        return [w*sin(b),y+w*cos(b),z+43*cos(t),.28+.8*sin(t)]
      }),13,.09+r()*.25,7,15)
    }
    for(const side of axes)for(let j=0;j<6;j++){
      const f=j/5
      lock([[13,72+49*f,77-64*f,.4],[side*46,61+51*f,70-61*f],
        [side*74,27+48*f,31-49*f],[side*70,16+44*f,-54],[side*33,y,-93,.49]],10,.06+.22*r())
    }
    if(high){
      for(let j=-4;j<=4;j++)h.gem(10*j,121-1.15*j*j,34+abs(j)*2,5,6,5,pearl)
      lock([[54,62,58,.2],[73,32,47],[80,3,37],[73,-22,48,.51],[79,-37,45,.02]],5,.32)
    }
  }
  if(i===11){
    const cream='#ffeed5'
    h.body([[51,84,102,-9],[59,88,108,-9],[97,86,104,-10],[103,86,104,-10]],cream,40,
      (p,a,v,k)=>{if(k===1)p[3]=d.lining;return p})
    h.body([[97,85,103,-10],[113,101,119,-10],[151,109,114,-14],[173,89,99,-16],[181,54,60,-14],[180,0,0,-14]],
      cream,72,(p,a,v)=>{
        const fold=cos(18*a+v*.72)
        p[4]=.82+.18*fold
        p[0]+=4*fold*sin(a);p[2]+=4*fold*cos(a)
        p[1]+=v*(p[0]*.08+6*sin(3*a))
        return p
      })
  }
  if(i===13||i===15||i===17){
    const ginger=i===15
    for(let j=0;j<10;j++){
      const f=j/9,x=(f-.5)*(i===17?114:120)
      const wave=ginger?10*sin(j*2.4):i===17?-.7*j:3
      lock([[x,ginger?84:72,ginger?77-29*(x/62)**2:55-19*(x/62)**2,.51],
        [x+(i===17?12:-12),104+wave-29*(x/62)**2,56],[x+7,132+wave-37*(x/62)**2,4],
        [x+7,106-48*(x/62)**2,-56],[x*.72,52,-79,.18]],ginger?13:11.9,.07+.27*r(),7,14)
    }
    if(!ginger)for(const side of axes)for(let j=0;j<4;j++){
      const k=j*6
      lock([[side*(59-k),61+k,53,.1],[side*(75-k*.43),57+k,16],
        [side*(81-k*.59),31+k,-26],[side*62,12+k,-75,.05]],5.9,i===13?.7-.1*j:.39-.05*j,6,10)
    }
    if(ginger)lock([[-53,89,37],[-41,99,68],[-19,74,86],[9,72,81,.51],[17,83,71,.05]],8,.24)
  }
  if(i===14){
    h.body([[-90,56,23,-63],[-74,75,41,-56],[-25,78,48,-50],[50,78,58,-39],[98,51,52,-25]],hair,22)
    for(const side of axes)for(let j=0;j<7;j++){
      const a=1.51*j/6,x=side*88*cos(a),z=31-143*sin(a)
      lock([[x*.56,90,z*.54,.37],[x,55,z],[x+side*9,17,z+4],[x,-23,z-6],
        [x+side*10,-62,z+4],[x,-85,z+12],[x*.77,-72,z+23,.07]],22,.06+.45*r(),8,15)
    }
    for(let j=0;j<7;j++){
      const a=TAU*j/7
      h.gem(73+11*sin(a),40+11*cos(a),69,4,10,3,pearl,6,4,-a)
    }
    h.gem(73,40,74,7,7,5,d.cloth)
  }
  if(i===16){
    h.body([[47,85,103,-9],[57,89,107,-8],[76,91,111,-7],[105,107,118,-6],[125,99,109,-4],[130,67,74,-4],[133,0,0,-4]],
      d.cloth,36,(p,a,v,j)=>{p[1]+=12*cos(a)*v;if(j<3)p[3]=d.lining;return p})
    h.grid(28,3,(u,v)=>{
      const a=(u-.5)*2.6
      return [90*sin(a),56-14*v*cos(a),-5+(108+50*v)*cos(a),v===1?gold:ink]
    })
    h.cord([[-82,65,40],[-57,63,80],[0,61,106],[57,63,80],[82,65,40]],2.6,gold,6,18)
    for(const side of axes)h.cord([[0,88,111],[side*18,92,108],[side*36,100,105,.1]],5,gold)
    h.gem(0,91,112,9,10,5,gold)
  }
  if(hat){
    const felt=i===8?'#2d3a4d':'#b77c49'
    const brim=(p,a)=>{
      p[1]+=p[0]*.058-7*cos(a)+9*sin(a)**2
      return p
    }
    h.body([[54,86,106,-10,.1,.39],[58,151,163,-8,.1,.56],[64,152,164,-8],
      [67,92,112,-8],[138,83,97,-11],[153,77,89,-10],[158,68,80,-10],[146,48,62,-11],[142,1,2,-11]],
      felt,36,(p,a,v,k)=>{
        p=brim(p,a)
        if(k>=4)p[1]-=pow(abs(cos(a)),6)*14
        return p
      })
    h.body([[67,93,113,-8],[89,91,109,-9],[94,90,109,-9,0,.63]],'#25192a',36,brim)
    h.gem(-71,83,61,7,9,4,gold)
  }
}


// Cut each pattern on the bias of the garment, then let mipmapping take
// over at a distance. Linear middle grey is the undyed base of each tile.
function textile(d){
  const tile=document.createElement('canvas')
  tile.width=tile.height=192
  const c=tile.getContext('2d'),i=d.i
  c.fillStyle='#cccccc';c.fillRect(0,0,192,192)
  const line=(x,y,a,b,w,color)=>{
    c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  }
  if(i===2||i===6){
    const dye=i===2?'#ffeab6e8':'#fff2f9b3'
    for(let y=0;y<192;y+=48)for(let x=0;x<192;x+=96){
      c.save();c.translate(x+(y%96?24:72),y+24)
      if(i===2){
        c.strokeStyle=dye;c.lineWidth=2.4
        for(let p=0;p<5;p++){
          c.rotate(TAU/5);c.beginPath();c.ellipse(0,9,5,8,0,0,TAU);c.stroke()
        }
      }else{
        c.rotate(PI/4)
        c.fillStyle='#6b395142';c.fillRect(-8,-8,16,16)
        c.fillStyle=dye;c.fillRect(-5,-5,10,10)
      }
      c.restore()
    }
  }else if(d.gown){
    const dye=i===4?'#fff6b5e8':'#ffedcd97'
    for(let y=-1;y<=2;y++)for(let x=-1;x<=1;x++){
      c.save();c.translate(192*x+(y%2?96:0),y*96)
      c.lineWidth=3;c.strokeStyle='#40233640'
      c.beginPath();c.moveTo(0,94);c.quadraticCurveTo(20,21,95,0)
      c.quadraticCurveTo(0,-55,-95,0);c.quadraticCurveTo(-20,21,0,94);c.stroke()
      for(let n=-3;n<=3;n++){
        const q=n/3
        line(0,65,54*q,-14+24*q*q,2.4,dye)
      }
      c.fillStyle=dye;c.beginPath();c.ellipse(0,54,6,12,0,0,TAU);c.fill()
      if(i===4){
        c.beginPath();c.moveTo(0,6);c.quadraticCurveTo(30,18,0,45);c.quadraticCurveTo(-30,18,0,6)
        c.fillStyle='#ffecac81';c.fill()
      }
      c.restore()
    }
  }else if(i===3){
    for(let j=0;j<2;j++){
      for(const x of [20,28,36,44,116,124,132,140])line(x,0,x,192,4,'#4f324634')
      for(const x of [10,53,148])line(x,0,x,192,2,'#fff8dbd1')
      line(81,0,81,192,6,'#47233444')
      c.translate(192,0);c.rotate(PI/2)
    }
  }else{
    for(let x=0;x<192;x+=24){
      for(let y=-24;y<=192;y+=8){
        line(x,y,x+12,y+9,3,'#63496022')
        line(x+12,y+9,x+24,y,3,'#ffefe146')
      }
      if(i===1)line(x+10,0,x+10,192,2.1,'#fff8e3e8')
      if(i===5&&x%48===0)line(x+8,0,x+8,192,13,'#4c312321')
    }
  }
  const tex=new T.CanvasTexture(tile)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}

// A strip laid over the tailoring form. Rows list height and the left
// and right edges of the cut. Its outer seam can be rolled or piped.
function panel(batch,rows,surface,ink,lift=0,roll=0,trim=null){
  const pos=(u,v,k,j)=>{
    const [y,l,r]=rows[j],x=lerp(l,r,u)
    return [x,y,surface(x,y)+lift+roll*sin(u*PI),ink,.51+.51*sin(u*PI)+.066*sin(5*PI*u)]
  }
  batch.grid(9,rows.length-1,pos)
  if(trim)batch.cord(rows.map((row,j)=>pos(0,0,0,j).slice(0,3)),1.39,trim,5,rows.length+1)
}
function tailoring(d,body){
  const {i,woman,hat,skin,shade,gown,cloth,lining,silk}=d
  const form=woman?[
    [788,184,134,-4,0,.65],[819,182,130,-7],[893,177,125,-10],[966,161,113,-11],
    [1037,135,94,-10],[1093,128,91,-8],[1147,136,97,-7],[1210,151,109,-3],
    [1265,162,119,5],[1310,167,114,3],[1367,176,100,-6],[1405,180,88,-9],
    [1430,158,75,-11],[1454,95,58,-12],[1467,56,50,-12]
  ]:[
    [806,190,139,-6,0,.74],[838,188,134,-7],[927,181,123,-10],[1018,163,109,-9],
    [1095,156,109,-8],[1155,161,112,-6],[1218,174,122,-3],[1283,188,128,0],
    [1345,198,123,-6],[1391,209,110,-14],[1417,207,95,-14],[1440,181,78,-14],
    [1463,104,64,-14],[1474,65,57,-14]
  ]
  if(gown)form.splice(0,4)
  if(hat||i===3)for(let j=0;j<2;j++){
    form[j][1]+=17-7*j
    form[j][2]+=23-11*j
  }
  const surface=(x,y)=>front(form,x,y)
  const shirt=i===5?'#c3b09a':i===12?'#302036':i===17?'#2c1f34':hat?'#dfceaf':'#fff0d9'
  const open=i===0||i===4||i===10||i===14
  body.body(form,cloth,32,(p,a,v,k)=>{
    if(open&&p[1]>=1265){
      p[3]=skin
      const clavicle=max(0,cos(a))
      const hollow=exp(-(((abs(p[0])-57)/38)**2))
      p[4]=.91+.042*cos(4*a)-clavicle*(p[1]===1405?.19*hollow:p[1]>1430?.35:0)
      if(p[1]===1405)p[1]+=abs(p[0])*.086
      if(p[1]===1430)p[2]+=4*clavicle*hollow
    }else p[4]*=.79+.21*cos(4*a)+.105*sin(9*a+v*2)+.05*cos(16*a-v*3)
    if(v<.44)p[2]+=1.8*cos(a*12)
    return p
  })
  const w=woman?51:60
  body.body([[1384,w*1.87,67,-14],[1445,w*1.33,62,-12],[1482,w,52,-9,0,.68],
    [1529,w*.94,57,-11,0,.26],[1587,w,63,-7,0,.65]],skin,20,(p,a)=>{
      p[4]*=.84+.16*cos(5*a)
      return p
    })
  if(i===11){
    // A stand collar and two rows of black buttons on the overlapping jacket.
    body.body([[1414,89,82,-6],[1467,70,70,-9],[1492,68,67,-9],[1495,68,67,-9]],cloth,26,
      (p,a,v,j)=>{if(j===3)p[3]=lining;return p})
    const seam=[[68,811],[69,962],[71,1110],[75,1250],[82,1375],[48,1435],[0,1460]]
    body.cord(seam.map(([x,y])=>[x,y,surface(x,y)+6]),2.1,lining,5,22)
    for(const side of axes)for(let j=0;j<6;j++){
      const x=side*55,y=1355-j*78
      body.gem(x,y,surface(x,y)+5,8.2,8.2,5,lining)
    }
  }else if(!gown){
    // The shirt front, undercollar, tie, and bouffant folded lapels.
    const shirtRows=[[1104,-17,17],[1186,-58,58],[1263,-75,75],[1308,-79,79],
      [1347,-84,84],[1394,-78,78],[1424,-64,64],[1452,-59,59],[1469,-47,47]]
    panel(body,shirtRows,surface,shirt,6,1.8)
    const unbuttoned=i===5||i===6
    body.grid(28,3,(u,v)=>{
      const gap=unbuttoned?.46+.37*v:0,a=lerp(gap,TAU-gap,u),s=sin(a),c=cos(a)
      const y=1425+70*v-(unbuttoned?56:23)*max(0,c)**3
      return [w*lerp(1.42,1.12,v)*s,y,lerp(84,63,v)*c-3-4*v,shirt,.7+.26*v]
    })
    for(const s of axes){
      const edge=arr=>arr.map(([y,l,r])=>[y,s*l,s*r])
      const lapels=edge([[1091,10,5],[1147,50,19],[1208,91,40],[1265,128,58],[1310,152,66],
        [1338,107,67],[1348,139,66],[1389,119,56],[1416,95,47],[1442,75,49],[1458,65,51]])
      panel(body,lapels,surface,i===16?lining:mix(cloth,silk,i===7?.38:.18),8,6.5,silk)
      const collar=unbuttoned?[[1367,40,41],[1401,16,64],[1430,19,65],[1451,30,65],[1470,49,57]]:
        [[1367,40,41],[1401,18,64],[1430,9,65],[1451,30,65],[1470,54,57]]
      panel(body,edge(collar),surface,shirt,16,5)
      if(hat){
        panel(body,edge([[1315,68,67],[1370,115,72],[1413,147,68],[1434,132,60],[1452,89,54]]),
          surface,mix(cloth,silk,.32),18,9,silk)
        const edgeX=woman?158:179
        panel(body,edge([[1407,105,edgeX],[1420,96,edgeX-4],[1432,105,edgeX-10]]),
          surface,mix(cloth,silk,.1),8,3)
        body.gem(109*s,1420,surface(109*s,1420)+13,6,6,4,gold)
      }
      const px=s*114
      panel(body,[[947,px-36,px+36],[968,px-37,px+37],[973,px-36,px+36]],surface,mix(cloth,lining,.33),5,4)
      for(let j=0;j<3;j++){
        if(!hat&&s<0)continue
        const x=hat?s*52:4,y=1083-j*87,z=surface(x,y)
        body.gem(x,y,z+6,8,8,4,lining)
        body.gem(x,y,z+9,5,5,3,hat||i===3||i===6?gold:silk)
      }
    }
    if(i===12||i===16||i===17){
      if(i===12){
        body.cord([[-43,1417,surface(-43,1417)+27],[0,1365,surface(0,1365)+26],[43,1417,surface(43,1417)+27]],2.4,gold,5,13)
        body.gem(0,1352,surface(0,1352)+27,12,16,5,gold)
      }
      if(i===16){
        for(const side of axes){
          panel(body,[[1406,side*82,side*150],[1426,side*76,side*145]],surface,lining,14,4)
          for(let j=0;j<3;j++){
            const x=side*(115+j*12)
            body.cord([[x,1407,surface(x,1407)+20],[x-side*6,1426,surface(x-side*6,1426)+20]],3,gold)
          }
        }
        for(const side of axes)body.cord([[110,1301,surface(110,1301)+23],[110+side*16,1305,surface(110+side*16,1305)+22],
          [110+side*32,1315,surface(110+side*32,1315)+18,.08]],5,gold)
        body.gem(110,1302,surface(110,1302)+23,8,9,4,gold)
      }
    }else if(i===7||i===13||i===15){
      const bow=i===13?'#342740':i===15?'#963b22':'#211b29'
      for(const s of axes)body.grid(7,8,(u,v)=>{
        const x=s*(6+43*u),h=9+15*u,y=1396+(2*v-1)*h+2*sin(u*PI)
        const crease=cos(v*4*PI)
        return [x,y,surface(x,y)+30+3*crease+5*sin(u*PI),bow,.91+.25*crease]
      })
      body.gem(0,1396,surface(0,1396)+33,14,13,12,i===7?'#282130':bow)
    }else if(i===5||i===6){
      const chest=[[1392,1],[1412,12],[1449,27],[1466,38],[1474,43],[1485,39],[1499,32]]
      body.grid(12,chest.length-1,(u,v,k,j)=>{
        const [y,w]=chest[j],x=(2*u-1)*w
        const z=surface(x,y)+13-39*clamp((y-1468)/31)
        return [x,y,z,skin,.52+.25*sin(PI*u)-.26*v]
      })
      if(i===6){
        body.gem(-91,1342,surface(-91,1342)+19,14,14,8,gold)
        body.gem(-91,1342,surface(-91,1342)+26,10,10,6,pearl)
      }
    }else{
      const tie=i===8?'#24535d':i===9?'#681d29':i===3?'#7c3521':'#ac293d'
      panel(body,[[1108,-3,4],[1156,-19,19],[1214,-22,22],[1280,-19,19],[1337,-14,14],
        [1407,-10,10],[1436,-20,20],[1445,-19,19]],surface,tie,14,6.1)
      body.gem(0,1427,surface(0,1427)+19,18,16,8,tie)
      if(i===1||i===3){
        body.cord([[-18,1255,surface(0,1255)+21],[19,1258,surface(0,1258)+21]],2.3,gold)
        for(let j=0;j<6;j++){
          const y=1294+18*j
          body.cord([[-11,y-5,surface(-11,y-5)+17],[0,y,surface(0,y)+21],[11,y+5,surface(11,y+5)+17]],
            1.26,mix(tie,silk,.29),4,4)
        }
      }
    }
    if(i===13){
      // Argyle waistcoat and looped fob chain.
      const vest=[[1085,-26,26],[1147,-46,46],[1210,-63,63],[1275,-74,74],[1310,-78,78],[1355,-65,65]]
      panel(body,vest,surface,lining,18,4)
      for(let j=0;j<8;j++)for(let k=-1;k<=1;k++){
        const y=1102+j*32,x=37*k+(j%2?17:-1)
        if(abs(x)>sample(vest,y)[2]-14)continue
        panel(body,[[y-14,x,x],[y,x-15,x+15],[y+14,x,x]],surface,(j+k)%2?silk:cloth,24,1)
      }
      const chain=Array.from({length:16},(_,k)=>{
        const t=k/15,x=128*t,y=1190-77*sin(t*PI)
        return [x,y,surface(x,y)+28]
      })
      body.cord(chain,2.2,gold,5,18)
      body.gem(128,1185,surface(128,1185)+28,15,16,5,gold)
      body.gem(128,1185,surface(128,1185)+33,11,12,3,pearl)
    }
    if(i===15){
      for(let j=0;j<7;j++){
        const x=95+(j%2?9:-9)-j*3,y=1258+j*12
        body.gem(x,y,surface(x,y)+24,7,17,3,j%2?'#b3d05e':'#618b42',7,4,j%2?-.99:.56)
      }
      body.cord([[99,1242,surface(99,1242)+24],[88,1299,surface(88,1299)+29],[74,1345,surface(74,1345)+25]],2.2,gold)
    }
    if(i===1||i===7||i===17){
      panel(body,[[1251,101,162],[1264,99,158],[1289,106,118]],surface,i===17?gold:pearl,7)
      panel(body,[[1242,92,161],[1256,92,161]],surface,silk,11,2)
    }
    if(hat||i===3){
      const hem=hat?535:674
      body.grid(30,7,(u,v)=>{
        const y=lerp(hem,form[0][0]+10,v),k=clamp((form[0][0]-y)/220)
        const a=lerp(.23+.79*k,TAU-.23-.79*k,u)
        const [,w,r,z]=sample(form,y),fold=cos(10*a+v)
        return [(w-3+k*(49+5*fold))*sin(a),y-12*k*cos(a),z+(r-3+k*(75+7*fold))*cos(a),cloth,
          .72+.2*v+.07*fold,u*13,y/104]
      })
      body.body([1021,1032,1062].map(y=>{
        const [,w,r,z]=sample(form,y)
        return [y,w+6,r+7,z]
      }),mix(cloth,lining,.37),28)
      const buckle=surface(0,1042)+10
      body.gem(0,1042,buckle,36,20,6,darkGold)
      body.gem(0,1042,buckle+6,28,12,3,lining)
    }
    if(i===1){
      for(const s of axes)for(let k=0;k<6;k++){
        const f=.47+k*.125
        body.cord(form.slice(0,13).map(([y,w,r,z])=>[s*w*sin(f),y,z+r*cos(f)+2.5]),.71,mix(cloth,silk,.33),3,26)
      }
    }
  }else if(i===2){
    body.body([[1414,70,71,-8],[1437,65,68,-7],[1484,59,60,-8],[1488,59,60,-8]],cloth,26,(p,a,v,j)=>{
      p[1]-=12*cos(a)
      if(j===3)p[3]=gold
      return p
    })
    const trim=[[57,1442],[57,1408],[29,1370],[-8,1340],[-28,1298],[-28,1265],[-28,1205],[-28,1140]]
    body.cord(trim.map(([x,y])=>[x,y,surface(x,y)+5]),2,gold,5,16)
    for(let k=1;k<=4;k++){
      const [x,y]=trim[k],z=surface(x,y)+8
      body.gem(x,y,z,4,4,3,gold)
      for(const s of axes)body.cord([[x,y,z],[x+9*s,y+5,z],[x+13*s,y,z],[x+8*s,y-4,z],[x,y,z]],1.16,gold,4,8)
    }
  }else{
    const sari=i===4
    // Keep the neckline continuous around the back. Sample in body space
    // so the bias folds follow the shoulder even in an oblique view.
    body.grid(48,13,(u,v,k,j)=>{
      const a=TAU*u,s=sin(a),c=cos(a)
      const l=clamp((s-.08)*1.86),strap=l*l*(3-2*l)
      const edge=i===14?1317+37*abs(s)+78*abs(s)**3:sari?1318+99*abs(s)+39*max(0,-c):
        1306+37*abs(s)+70*strap*max(0,c+.25)
      const y=j===13?edge:lerp(1053,edge-3.8,j/12)
      const [,w,r,z]=sample(form,y)
      const g=.79+.15*cos(a*4)+.06*cos(a*13+v*3)+.09*sin(v*22-4*s)
      return [(w+6)*s,y,z+(r+7)*c,j===13?silk:cloth,g,u*11,y/104]
    },true)
    if(sari)body.grid(10,22,(u,v,k)=>{
      const x=lerp(-109,90,v)+(u-.5)*(73+23*sin(v*PI))
      const y=1444-v*392+20*(u-.5)
      const z=surface(x,y)+15+5*sin(u*PI)-15*clamp((1079-y)/19)
      const stripe=k===0||k===2||k===8||k===10
      return [x,y,z,stripe?gold:silk,.71+.33*sin(u*PI)+.1*cos(u*18+v)]
    })
    if(i===10||i===14){
      const accent=i===10?'#468df2':'#ff6382'
      const y=i===10?1350:1391
      body.gem(0,y,surface(0,y)+11,11,17,6,pearl)
      body.gem(0,y,surface(0,y)+16,7,12,5,accent)
    }
    const n=sari?22:26
    const chain=[]
    for(let k=0;k<=n;k++){
      const t=k/n,q=2*t-1,x=69*sin(q*PI*.5),y=1444-(i===10?78:i===14?38:74)*cos(q*PI*.5)
      const z=surface(x,y)+9
      chain.push([x,y,z])
      body.gem(x,y,z,5.05,5.15,5.2,sari?gold:pearl,7,4)
    }
    body.cord([[-57,1466,9],[-69,1455,23],...chain,[69,1455,23],[57,1466,9]],1.05,sari?gold:pearl,4,n+6)
    if(sari){
      body.gem(0,1359,surface(0,1359)+12,11,14,6,gold)
      body.gem(0,1359,surface(0,1359)+17,6,9,4,'#ac1c33')
    }
  }
  if(i===11||i===16||i===17){
    const scarf=i===17?'#e6ac47':i===11?'#ab3025':'#d82b3d'
    const x=i===16?-42:0
    body.body([[1408,81,85,4],[1433,88,90,4],[1455,82,87,0],[1470,77,79,-4]],scarf,26,
      (p,a,v)=>{p[1]+=10*sin(a+.25)+5*cos(4*a)+16*(1-cos(a));p[4]=.76+.23*sin(v*9);return p})
    for(const side of axes){
      const rows=[[1328+side*19,x+side*36,x+side*40],[1345+side*17,x+side*7,x+side*52],
        [1400,x,x+side*39],[1436,x-side*8,x+side*15]]
      panel(body,rows,surface,scarf,29,9,i===16?gold:null)
    }
    body.gem(x,1430,surface(x,1430)+38,23,19,15,scarf)
    if(i===17)body.gem(x,1430,surface(x,1430)+52,7,7,4,pearl)
  }
  if(gown){
    const h=i===2?307:i===0?151:114
    body.body([[h,230,200,-3],[h+7,228,198,-3],[h+18,224,196,-3],[h+40,222,194,-3],
      [456,194,174,-5],[683,180,150,-9],[806,178,129,-13],[894,181,129,-12],
      [986,159,110,-12],[1062,135,99,-10]],cloth,48,(p,a,v,k)=>{
      const fold=sin(13*a+.57*v)
      const f=(1-v)*fold
      p[0]+=f*14*sin(a);p[2]+=f*13*cos(a)
      p[1]+=f*4
      if(i===4&&(k===1||k===3))p[3]=silk
      p[4]=.77+.24*fold
      return p
    })
    body.body([[1034,144,105,-10],[1046,143,105,-10],[1078,137,101,-9]],lining,30)
    body.gem(0,1060,94,19,14,6,i===0?silk:gold)
  }
}


function arm(d,parent,{batch,joint},s){
  const {i,woman,skin,shade,hat,cloth,lining,silk}=d
  const bare=i===0||i===2||i===10||i===14
  const shoulder=joint(parent,s*(woman?169:204),1377,-7)
  const upper=batch
  const r=bare?45:woman?52:59,col=bare?skin:cloth
  upper.body([[-330,11,14,2,15*s,.58],[-316,r*.59,r*.71,2,15*s,.68],[-292,r*.75,r*.89,-1,15*s],
    [-280,r*.79,r*.91,-4,15*s],[-258,r*.74,r*.87,-4,15*s,.76],[-198,r*.85,r,-3,15*s],
    [-137,r*.93,r*1.11,3,13*s],[-60,r,r*1.21,0,9*s],[-6,r*1.03,r*1.21,2,3*s],
    [28,r*.89,r,0,-s*3],[50,r*.56,r*.65,0,-s*9],[58,r*.11,r*.14,0,-s*16]],col,14,(p,a,v,j)=>{
      if(i===2&&j>6)p[3]=cloth
      if(i===4&&j<2)p[3]=silk
      if(i===0&&j>=6)p[4]*=.93-.09*max(0,-s*sin(a))
      if(!bare){
        const gather=sin(a*3+v*7)*exp(-(((j-3)/1.8)**2))
        p[1]+=10*gather
        p[2]+=(3*gather+1.8*cos(6*a+v))*cos(a)
        p[4]*=.89+.1*s*sin(a)+.09*gather
      }
      return p
    })
  if(i===2)upper.body([[-144,r*1.04,r*1.23,3,13*s],[-137,r*1.04,r*1.23,3,13*s],
    [-113,r*1.08,r*1.27,2,12*s],[-66,r*1.08,r*1.27,0,9*s],[-43,r,r*1.18,0,9*s]],cloth,14,(p,a,v,j)=>{
      if(j===0)p[3]=gold
      return p
    })
  const elbow=joint(shoulder,s*15,-299,0)
  const lower=batch
  const rr=bare?28:woman?35:39
  lower.body([[-256,rr*.88,rr,-3,0,.59],[-245,rr,rr*1.12,-3],[-216,rr,rr*1.21,-4],
    [-194,rr*.95,rr*1.13,-4,0,.72],[-144,rr*1.05,rr*1.27,-1],[-72,rr*1.26,rr*1.46,3],
    [-39,rr*1.29,rr*1.43,1],[-16,rr*1.19,rr*1.36,0,0,.84],[17,rr*.96,rr*1.09,-5],[32,6,6]],
    col,14,(p,a,v,j)=>{
      if(!bare){
        const ease=sin(2*a+v*3)
        if(j===3||j===6||j===7)p[1]+=9*ease
        p[4]*=.94+.085*ease+.056*cos(6*a+v)
      }
      return p
    })
  if(i===16||i===11)for(let j=0;j<(i===16?3:1);j++){
    const y=-220+j*15
    lower.body([[y,rr*1.06,rr*1.26,-4],[y+7,rr*1.06,rr*1.26,-4]],i===16?gold:lining,14)
  }
  if(hat)lower.body([[-214,rr*1.14,rr*1.29,-4],[-187,rr*1.12,rr*1.26,-4]],lining,14)
  if(hat)lower.gem(s*rr*1.13,-201,-1,3,6,6,gold)
  lower.body([[-263,rr*.91,rr*1.02,-3],[-247,rr*.9,rr*1.01,-3]],bare||i===4?gold:pearl,14)
  if(!bare)for(let j=0;j<3;j++)lower.gem(rr*s,-237+j*15,1,3,5,5,i===4?gold:silk,6,4)
  // A cupped palm, separate, progressively bent fingers and an opposed thumb.
  const hand=woman?.9:1
  lower.body([[-344,15*hand,32*hand,4],[-326,20*hand,42*hand,4],[-306,21*hand,41*hand,4],
    [-282,19*hand,33*hand,2],[-243,24*hand,30*hand,-2]],skin,12)
  for(let j=0;j<4;j++){
    const z=(30-j*18)*hand,end=-337-hand*[61,67,60,47][j]
    lower.cord([[s*2,-325,z,.95],[s*6,-353,z],[0,end+12,z+3,.94],[-s*(11+j),end,z+4,.78],
      [-s*(16+j),end+1,z+4,.36]],9.1*hand,mix(skin,shade,j*.036),6,6)
  }
  lower.cord([[-s*4,-292,25],[-s*11,-311,43],[-s*19,-336,49,.96],[-s*24,-349,47,.74],[-s*26,-353,46,.32]],11*hand,skin,7,6)
  return {shoulder,elbow,s}
}
function leg(d,{batch,joint},s){
  const {i,woman,gown,shade,cloth}=d
  const hip=joint(null,s*(woman?79:87),900,0)
  const col=gown?tone(shade,.64):i===6||i===12||i===16?cloth:i===13||i===17?d.lining:i===5?'#343646':'#222736'
  const r=woman?64:72
  if(!gown)batch.body([[-449,27,31,3,0,.61],[-437,r*.71,r*.78,4],[-407,r*.83,r*.95,4],
    [-383,r*.87,r*.96,2,0,.75],[-352,r*.83,r*.98,-3],[-269,r*.89,r*1.13,-7],
    [-147,r*1.06,r*1.13,-5],[-98,r*.86,r*.81,-5],[-8,r*.72,r*.72,-9],[41,r*.62,r*.64,-7]],col,14)
  const knee=joint(hip,0,-410,0)
  const t=gown?33:woman?48:57
  const shin=[[-430,t,t*1.2,-2,0,.58],[-426,t*.96,t*1.21,-7],[-410,t*1.05,t*1.17,0,0,.79],
    [-369,t*.95,t*1.16,-4],[-327,t,t*1.12,-5],[-210,t*1.06,t*1.28,-9],[-138,t*1.24,t*1.44,-12],
    [-66,t*1.2,t*1.31,-6],[-42,t*1.09,t*1.24,-6,0,.75],[-21,t*1.08,t*1.21,-3],
    [12,t*1.06,t*1.17,2],[33,t*.74,t*.84]]
  batch.body(gown?shin.slice(0,i===2?7:6):shin,col,14)
  const foot=joint(knee,0,-415,0)
  const k=woman?.87:1,shoe=i===0?'#42152a':'#1e1923'
  batch.body([[-75,53*k,129*k,59*k,0,.42],[-63,55*k,131*k,59*k],[-57,55*k,130*k,59*k],
    [-43,54*k,128*k,59*k],[-29,51*k,118*k,54*k],[-17,45*k,91*k,31*k],
    [8,41*k,63*k,-1],[36,39*k,52*k,-3]],shoe,18,(p,a,v,j)=>{
      if(j<=1)p[3]='#100e16'
      p[0]*=1+.11*cos(a)
      return p
    })
  foot.rotation.y=s*.105
  return {hip,knee,foot,s}
}
function contact(root){
  const c=document.createElement('canvas')
  c.width=c.height=96
  const ctx=c.getContext('2d')
  const g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#090715c6');g.addColorStop(.45,'#09071578');g.addColorStop(1,'#09071500')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  for(const s of axes){
    ctx.save();ctx.translate(48+s*8,50);ctx.scale(.57,1.3)
    const foot=ctx.createRadialGradient(0,0,3,0,0,17)
    foot.addColorStop(0,'#060414ee');foot.addColorStop(1,'#06041400')
    ctx.fillStyle=foot;ctx.fillRect(-17,-17,34,34);ctx.restore()
  }
  const obj=new T.Mesh(new T.PlaneGeometry(1000,742),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  }))
  obj.rotation.x=-PI*.5
  obj.position.set(0,14,23)
  root.add(obj)
}
export function createActor(index,plain=false){
  const d=sitter(index)
  if(plain)d.hat=false
  const root=new T.Group()
  const rig=group(root)
  rig.scale.set(.001,.001*d.height,.001)
  contact(rig)
  const expression=new T.Vector3()
  const skin=fabric(complexion(d),0x100d0e,expression)
  const trunk=group(rig),neck=group(trunk,0,1609,13)
  neck.scale.set(d.width,d.woman?1:1.035,1)
  const base=new Batch(),blink=new Batch(),speech=new Batch()
  face(d,base,blink,speech)
  coiffure(d,base)
  base.mesh(neck,skin)
  const eyes=blink.mesh(neck,skin),mouth=speech.mesh(neck,skin)
  const limbs=bodyRig(rig,trunk,textile(d),d)
  tailoring(d,limbs.batch)
  const arms=axes.map(s=>arm(d,trunk,limbs,s)),legs=axes.map(s=>leg(d,limbs,s))
  const pose=limbs.finish()
  const delay=index*2.139
  // Offset the weight, the leading shoulder and a resting hand. The wrist
  // naturally follows the forearm instead of being pinned to the coat.
  const poseSide=[-1,1,1,-1,-1,1,1,-1,-1,1,1,-1,-1,1,-1,1,1,-1][index]
  const armFold=[1,.15,.57,.78,.23,.46,.96,.21,.33,.12,.69,.32,.91,.55,.96,.16,.27,.78][index]
  const poseYaw=[.27,-.18,-.24,.17,-.19,.26,-.22,.18,.08,-.1,-.21,.12,.23,-.14,.29,-.19,-.1,.21][index]
  const cadence=[1.02,.87,.93,.76,.89,1.13,1.05,.95,.98,.9,.94,1.08,.84,.82,1.12,.9,.99,.91][index]
  const emphasis=[.61,.5,.44,.65,.56,.84,.77,.42,.56,.68,.51,.78,.49,.66,.93,.72,.53,.62][index]
  const restPitch=[-.021,.037,-.032,.055,.007,.002,-.024,-.043,.012,.025,-.031,.022,-.026,.054,-.045,.028,-.016,.012][index]
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
  const lids=eyes.morphTargetInfluences,lips=mouth.morphTargetInfluences
  let motion=0,voice=0,pressure=0,lastTime=-1
  function animate(time,walkPhase=0,moving=false,talking=false,pressed=false){
    const dt=time-lastTime
    const flow=dt<=0?1:1-exp(-7.5*dt)
    motion+=((moving?1:0)-motion)*(dt<=0?1:1-exp(-14*dt))
    voice+=((talking?1:0)-voice)*flow
    pressure+=((pressed?1:0)-pressure)*flow
    lastTime=time
    const t=(time+delay)*cadence,step=motion*sin(walkPhase),phase=motion*cos(walkPhase)
    const sway=sin(t*1.19),breath=sin(t*1.92+.27*sin(t*.8))
    const dip=-(d.gown?11:32)*step*step
    // Hold on a word, swallow a syllable, take a breath. Speaking speed,
    // stress, gaze and the deliberate hand movement share a phrase clock.
    const beat=2.59*t+.57*sin(t*1.35),accent=clamp(.47+.52*sin(beat))
    const phrase=ease(1.48+1.67*sin(1.87*t+.45*cos(beat)))
    const word=talking?voice*phrase*clamp(.43+.34*sin(22*t)+.27*cos(14.8*t)+.23*cos(31*t)):0
    lips[0]=word
    lips[1]=talking?phrase*clamp(.34+.51*sin(11.2*t)+.28*sin(t*15.9)):0
    lips[2]=pressure*(.64+.16*sway)-.25*voice*accent

    // Quick changes of fixation separated by long holds. Eyes arrive
    // before the head and compensate for its tilt while listening.
    const cycle=3.18+.13*(index%5),blinkTime=(time+delay)%(cycle*2+.48)
    const shut=q=>ease((q+.083)/.073)*ease((.138-q)/.13)
    const blinkAmount=max(shut(blinkTime-1.53),shut(blinkTime-cycle-1.92),
      index%3===2?shut(blinkTime-1.81):0)
    const glanceTime=t%4.72,glance=ease((glanceTime-1.19)/.096)*ease((1.86-glanceTime)/.15)
    const follow=ease((glanceTime-1.3)/.34)*ease((2.18-glanceTime)/.44)
    const aside=poseSide*(.73-.34*voice+.87*pressure)
    const lift=voice*accent*(.66-.34*pressure)+.12*follow
    lids[0]=max(blinkAmount,.036+.087*pressure+.049*follow-.032*accent)
    lids[1]=lift*(poseSide<0?1:.54)+.09*sway
    lids[2]=lift*(poseSide>0?1:.54)-.09*sway
    lids[3]=pressure*(.73+.19*breath)
    const nod=voice*(.021*sin(2*beat)+.032*accent-.009)
    const pitch=restPitch+.019*sway+nod+pressure*(.042+.043*follow)
    const yaw=.041*sin(.92*t)+.026*sin(2.2*t)-.06*step+aside*.118*follow+.027*voice
    const lookX=-11*yaw+2.98*aside*glance+.51*sin(beat*.39)+.52*voice
    const lookY=9*(pitch+1.46*(1-d.height))-.37*glance-pressure*(.82+1.59*glance)
    expression.set(lookX*6/512,lookY*6/832,word)
    const turn=(poseYaw+pressure*.065*poseSide)*(1-motion)
    const lean=poseSide*(.023+.012*sway-.011*voice)*(1-motion)+.016*phase
    const forward=.018*voice-.032*pressure+.006*breath+.037*motion
    neck.rotation.set(pitch-forward,yaw-turn,d.tilt+.015*breath-.34*lean+pressure*poseSide*.045,'YXZ')
    trunk.rotation.set(forward,.092*step+.014*sway+turn,lean,'YXZ')
    trunk.position.set(13*phase+5*sway+(1-motion)*poseSide*10+945*lean,dip+2.6*breath,-945*forward)
    for(let j=0;j<2;j++){
      const {shoulder,elbow,s}=arms[j]
      const lead=s===poseSide
      const gesture=lead?0:voice*emphasis*(.19+.83*accent)*(.78+.22*phrase)*(1-.41*pressure)
      const fold=lead?(armFold+(1-armFold)*.6*pressure+.027*sway)*(1-motion):0
      shoulder.rotation.set(.132+.029*breath+s*step*.355-gesture*.59-.39*fold,
        -s*(.1+.15*gesture),s*(.086+.019*sway+gesture*.23+.047*fold+.017*pressure))
      elbow.rotation.set(-.29-.043*breath-.14*max(0,-s*step)-gesture*1.17-.84*fold,
        s*gesture*(.31+.29*sway),-s*(.055+1.07*fold+.34*gesture))
      const {hip,knee,foot}=legs[j]
      const z=s*step*(d.gown?98:214)+(1-motion)*(lead?-26:45)
      const rise=max(0,phase*s)*(d.gown?18:57)
      const y=823+dip-rise
      const bend=Math.acos(clamp(Math.hypot(z,y)/825))
      hip.position.y=900+dip
      hip.rotation.x=-Math.atan2(z,y)-bend
      hip.rotation.z=s*(1-motion)*(lead?.009:.054)
      knee.rotation.x=2*bend
      foot.rotation.x=-hip.rotation.x-knee.rotation.x
      foot.rotation.z=-hip.rotation.z
      foot.rotation.y=s*(.091+(lead?.04:.148)*(1-motion))
    }
    pose()
  }
  animate(0,0,false,false)
  return {root,animate}
}
