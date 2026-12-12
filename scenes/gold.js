import {TAU, rng, circle, rect, line, label, glow} from '../lib/kit.js'
import {mark,rushTag} from '../games/gold.js'
import {workshop} from './shared/workshop.js'

const {sin, cos, abs, PI, max, min} = Math
const railY=213, sizes=[32,27,26,27,37,51], team=['#54f8ff','#ff8095']
const ivory='#fff3cc', ink='#211528', brass='#ffc155', dark='#29151c'
const palettes=[
  ['#ffe85a','#ed800a','#fcad0a','#ffd036','#fff3a0','#b94b07'],
  ['#90ffce','#098675','#08ea9a','#17ffb9','#ebfff4','#04786d'],
  ['#ffadba','#c20850','#ff225a','#ff5379','#fff0eb','#900543'],
  ['#aadfff','#447cce','#57adff','#85d5ff','#efffff','#214684']
]

function gradient(c,y,b,...colors) {
  const g=c.createLinearGradient(0,y,0,b)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function poly(c,color,pts) {
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath()
  c.fillStyle=color;c.fill()
}

// A painted cyclorama sits behind the timber, rocks and distant suspended ore lift.
function horizon(c,rand) {
  rect(c,0,0,1280,240,gradient(c,0,211,'#853764','#f7695f','#ff9d49','#ffdd77','#f8813f'))
  const sx=443,sy=122
  glow(c,sx,sy,267,'#ffbc33c5')
  glow(c,sx,sy,124,'#fffe7de3')
  circle(c,sx,sy,56,'#ffffc7')
  for(let j=0;j<50;j++){
    const x=rand()*1320-120,y=rand()*144,l=25+rand()*166,d=1+rand()*10
    poly(c,'#fff6b62e',[x,y,x+l*.15,y-d*.4,x+l*.4,y-d*.48,x+l*.6,y-d,x+l*.75,y-3,x+l,y,x+l*.8,y+2,x+l*.37,y+2])
  }
  for(let k=0;k<3;k++) {
    const base=178+k*16,col=['#f48c42','#d66842','#974346'][k]
    for(let x=-65;x<1440;){
      const w=16+rand()*72,h=(28+rand()*(k===1?98:70))*(abs(x-sx)<130?.33:1)
      const y=base-h
      poly(c,col,[x-w*1.9,base,x-w*.33,y+h*.65,x-w*.22,y+h*.37,x-w*.04,y+h*.32,x,y,
        x+w*.64,y-2,x+w*.75,y+4,x+w,y+3,x+w*1.07,y+h*.48,x+w*1.34,y+h*.5,x+w*1.52,y+h*.81,x+w*2.8,base])
      const a=x<sx?x+w:x,d=x<sx?-1:1
      poly(c,['#ffb14c','#ff8c49','#dd6443'][k],[a,y+3,a+w*.15*d,y+3,a+w*.07*d,y+h*.6,a+w*.24*d,base,a-w*.12*d,y+h*.64,a-w*.04*d,y+h*.42])
      x+=w+49+rand()*121
    }
    rect(c,0,base,1280,47,col)
  }
  glow(c,sx,162,164,'#ffd56378')
  for(let i=0;i<28;i++){
    const x=rand()*1290-25,y=84+rand()*97,w=rand()*122
    poly(c,'#ffe39747',[x,y,x+w*.3,y-1,x+w,y,x+w*.44,y+2,x+7,y+2])
  }
  glow(c,sx,sy-12,82,'#ffffb9a0')
  for(let j=0;j<5;j++) {
    const x=511+j*12,y=128+sin(j)*5+j*3
    c.beginPath();c.moveTo(x-6,y-2);c.quadraticCurveTo(x-3,y-3,x,y)
    c.quadraticCurveTo(x+1,y-4,x+6,y-4);c.strokeStyle='#8a3943';c.lineWidth=1.5;c.stroke()
  }
  // Telegraph line and distant settlement
  const wood='#59273b'
  for(let i=0;i<12;i++){
    const x=533+i*46,h=16+rand()*28
    rect(c,x,196-h,37,h+12,'#753142')
    poly(c,wood,[x-5,199-h,x+8,187-h,x+27,187-h,x+43,199-h])
    rect(c,x+3,188-h,4,12,wood)
    for(let j=0;j<3;j++)rect(c,x+5+j*10,203-h,4,6,rand()<.5?'#ffbd58':'#3e2438')
  }
  for(let j=0;j<5;j++){
    const x=23+j*139+(j>=2?590:0), y=128+(j%2)*14
    rect(c,x-2,y,4,80,wood)
    for(const dy of [7,18])rect(c,x-13,y+dy,26,3,wood)
    if(j===1)continue
    c.beginPath();c.moveTo(x,y+8);c.quadraticCurveTo(x+70,y+46,x+139,150-14*(j%2))
    c.lineWidth=1.4;c.strokeStyle=wood;c.stroke()
  }
  for(let x=0;x<1280;x+=8)poly(c,wood,[x,204,x+rand()*18,186+rand()*13,x+8,197+rand()*9,x+15,205])
}

function cavern(c,r) {
  rect(c,0,200,1280,520,gradient(c,220,740,'#321930','#502638','#212038','#12213c','#0c132c'))
  glow(c,642,420,384,'#326681')
  for(let i=0;i<4;i++){
    const y=462+i*80
    const col=['#2c4d65','#213752','#15243f','#17192e'][i]
    for(let x=0;x<1300;x+=31){
      const a=y+32*sin(x/100+i)+r()*67
      poly(c,col,[x-54,y+115,x-19,a+11,x-9,a-5,x+14,a,x+85,y+115])
    }
    rect(c,0,y+112,1280,315,col)
  }
  glow(c,632,351,175,'#69adbf6e')
  // Descending mine galleries in haze
  for(let k=0;k<2;k++){
    const col=k?'#1d263f':'#30455a',x=396+k*47,y=424+k*203
    const dy=k?-.24:.14
    for(let j=0;j<13;j++){
      const u=x+36*j,v=y+36*j*dy
      line(c,u,v-18,u,v+126,col,5)
      line(c,u,v-15,u+36,v-15+36*dy,col,2)
      line(c,u,v,u+36,v+36*dy,col,7)
      for(const d of [-1,1])line(c,u,v,u+d*36,v+45+36*dy*d,col,3)
      if(j%4===0){
        glow(c,u,v-20,20,'#ff995181')
        circle(c,u,v-20,2,'#ffcf78')
      }
    }
  }
  // Broken silhouette of the distant cut
  for(const d of [-1,1]) {
    for(let k=0;k<4;k++){
      const x=640+d*(95+k*80)
      const color=['#1a2338','#22192e','#22172d','#1b1828'][k]
      let a=[640+d*685,740,640+d*685,226]
      for(let y=221;y<=800;y+=34){
        const h=(45+60*sin(y/77+k)+r()*66)
        a.push(x+d*h,y,x+d*(h-6),y+29)
      }
      poly(c,color,a)
    }
  }
  for(let j=0;j<210;j++) {
    const x=r()*1280,y=238+r()*500
    poly(c,r()<.5?'#6c6b9a12':'#13122422',[x,y,x+16,y-4,x+21,y+1,x+4,y+3])
  }
  for(let j=0;j<7;j++){
    const x=520+r()*272,l=16+r()*44
    poly(c,gradient(c,220,545,'#ffd18224','#ffe39500'),[x,224,x+l,224,x+l+95,555,x+44,555])
  }
  for(const x of [55,469,811,1225])glow(c,x,282,206,'#f6752b89')
  rect(c,0,207,1280,115,gradient(c,219,324,'#090517f0','#0c051d00'))
}

export function createScene(T,renderer,initialState) {
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1280,0,-720,1,2500)
  cam.position.z=1000
  const rand=rng(5721)
  const {Batch,prim,place,group,canvasTexture,panel,halo}=workshop(T,scene)
  panel(canvasTexture(1280,720,c=>{horizon(c,rand);cavern(c,rand)}),1280,720,640,360,-500)
  const set=new Batch(),steel='#495167',iron='#282338',rust='#93512e'
  // Desert foreground, with a wind-powered pump and a slowly turning rotor.
  function saguaro(x,h,z){
    const col='#33404b', y=199-h
    set.link(col,[x,201,z],[x,y,z],5.5)
    set.dot(col,x,y,z,5.5,6,5.5)
    for(const d of [-1,1]){
      const yy=y+h*(d<0?.64:.45)
      set.link(col,[x,yy,z],[x+d*14,yy-6,z],4.4)
      set.link(col,[x+d*14,yy-4,z],[x+d*14,yy-19,z],4.4)
      set.dot(col,x+d*14,yy-19,z,4.3,4,4)
      set.dot(col,x+d*14,yy-6,z,4.3,5,4)
    }
  }
  for(const [x,h] of [[20,66],[127,46],[241,34],[376,48],[704,35],[886,67],[1048,37],[1186,78],[1251,47]])saguaro(x,h,-410)
  const millX=776,millY=101
  for(const d of [-1,1]){
    set.link(dark,[millX+d*5,millY,-390],[millX+d*23,204,-390],4,4)
    for(let j=0;j<3;j++)set.link(dark,[millX+d*(7+j*5),116+j*29,-392],[millX-d*(12+j*5),145+j*29,-392],2.5,3)
  }
  set.box(dark,millX,129,-380,41,5,5)
  set.link(dark,[millX,millY,-385],[millX+61,millY-8,-385],2)
  set.box('#ad3d35',millX+61,millY-8,-385,25,16,3,0,0,0,.16)
  const rotor=new Batch()
  for(let j=0;j<12;j++){
    const a=j*PI/6
    rotor.link(dark,[0,0,1],[37*cos(a),37*sin(a),1],1.5)
    rotor.box(j%2?'#f3b473':'#a4493a',26*cos(a),26*sin(a),2,21,10,3,.17,.35,0,-a-.12)
  }
  rotor.cyl(dark,0,0,3,5,7,0,PI/2)
  const fan=rotor.mesh(scene,millX,millY,-360)
  // A cool far wall of fractured, layered rock. Keep most of the relief in
  // the perimeter, preserving clean silhouettes for the small pickups.
  for(const d of [-1,1]){
    for(let k=0;k<5;k++){
      const base=640+d*(207+103*k)
      const tones=k<3?['#442539','#382035','#30304b','#21213c']:['#522c37','#442739','#242038','#2d2545']
      let xx=base+rand()*46
      for(let j=0;j<11;j++){
        const y=259+j*53
        const col=j===0?'#7a3d33':j<3?tones[0]:tones[1+(j+k)%3]
        const x=xx+30*sin(k+y/72)+rand()*47
        set.rock(col,x,y,-299+k*8,64+rand()*36,43+rand()*58,12+rand()*30,0,rand(),rand()*.27,.2*d)
        if(j>1)set.rock(col,x+d*36,y+26,-246,25+rand()*73,17+rand()*43,18,0,rand(),.07,.24*d)
      }
    }
    for(let j=0;j<20;j++){
      const y=236+j*26,x=d<0?rand()*25:1280-rand()*25
      set.rock(j<5?'#87432e':'#38304c',x,y,-83,24+rand()*39,20+rand()*46,27,0,rand(),rand(),rand())
    }
    for(let j=0;j<18;j++){
      const x=640+d*(j*38+rand()*19),y=729+rand()*18
      set.rock('#26203d',x,y,-56,35+rand()*43,42+rand()*20,27,0,rand(),rand(),rand())
      set.rock('#14192f',x+25,y+20,-24,34+rand()*44,42+rand()*18,29,0,.13,rand(),rand())
    }
  }
  // Narrow exposed mineral veins are embedded in the stone, away from the loot.
  for(const [x,y,h] of [[41,686,45],[206,725,32],[555,712,44],[746,721,49],[1084,708,29],[1250,700,64],[26,486,31],[1258,470,24]]) {
    for(let i=0;i<5;i++){
      const a=(i-2)*.39,l=h*(.6+rand()*.48),w=l*.115
      const b=[x+sin(a)*l*.83,y-cos(a)*l*.83,-12]
      const tip=[x+sin(a)*l,y-cos(a)*l,-14]
      const foot=[x+sin(a)*9,y,-15]
      const left=[b[0]-w,b[1],-11],right=[b[0]+w,b[1],-11],front=[b[0],b[1]-3,-4]
      set.tri(foot,left,front,'#7943b8',.32)
      set.tri(foot,front,right,'#624299',.16)
      set.tri(left,tip,front,'#c087ff',.46)
      set.tri(front,tip,right,'#9174ce',.3)
    }
    set.rock('#272344',x,y,-6,32,12,12,0,0,0,.05)
    halo(scene,x,y-12,-42,149,138,'#7034db',.35)
  }
  // Weathered timbers with scars, straps and steel bolts.
  function beam(x,y,x2,y2,z,w,col){
    const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)
    const pt=(t,a,b)=>[x+t*dx+dy*a/len,y+t*dy-dx*a/len,z+b]
    set.link(col,pt(0,0,0),pt(1,0,0),w,w*.73)
    for(let j=0;j<min(25,len/9);j++){
      const t=rand()*.87,a=(rand()-.5)*w*.84,h=1+rand()*1.7
      set.tri(pt(t,a,.375*w),pt(t+.02,a+h,.375*w),pt(t+.12,a+rand()*.9,.375*w),rand()<.7?'#542b25':'#c77539')
    }
  }
  for(const d of [-1,1]){
    const x=640+d*614
    beam(x,216,x,749,-39,36,'#944c2a')
    beam(x,357,x-d*133,223,-69,25,'#7c3a28')
    for(let i=0;i<4;i++){
      const y=253+i*139
      set.box(iron,x,y,-23,42,19,11,.36)
      set.box(steel,x,y-8,-16,42,2,3,.65)
      for(const a of [-1,1])set.cyl('#c09e80',x+11*a,y,-15,3.8,5,.26,PI/2)
    }
    beam(640+d*215,216,640+d*215,712,-346,21,'#44293a')
    beam(640+d*215,358,640+d*114,211,-344,20,'#582b32')
    for(let j=0;j<23;j++){
      const x=640+d*(j*30+rand()*17)
      set.rock(j%3===0?'#482031':'#633031',x,236,-112,31+rand()*38,14+rand()*26,26,0,.2,rand(),rand())
    }
  }
  // Service hoist, pulley, and an empty bucket far back in the opening.
  for(const x of [588,684]){
    set.cyl('#201b30',x,251,-360,16,6,.25,PI/2)
    set.cyl('#a65e3f',x,251,-351,10,6,.25,PI/2)
    set.cyl(ink,x,251,-345,6,4,.35,PI/2)
  }
  set.box('#1b1226',636,236,-347,100,3,4)
  set.box('#1b1226',573,322,-350,3,151,3)
  set.box('#1b1226',573,399,-350,15,21,9)
  for(const y of [392,405])set.box('#6b3c30',573,y,-345,17,4,4)
  const lift=new Batch()
  lift.box('#281a2d',0,-101,0,2.8,157,4)
  for(const d of [-1,1])lift.link('#21182a',[0,-24,0],[d*18,-7,0],1.7)
  lift.box('#472538',0,3,0,35,23,11)
  for(const z of [-8,10])lift.box('#21182a',0,z,5,40,4,9)
  for(const x of [-11,-4,4,11])lift.box('#30192a',x,3,6,2,18,5)
  const bucket=lift.mesh(scene,699,352,-342)
  // Rail bed and projecting wood ties.
  set.box('#331d26',640,225,-53,1320,38,64)
  for(let j=0;j<27;j++){
    set.box('#793922',j*50,205,-29,32,12,61,0,.26)
    set.box('#cd7339',j*50,204,1,31,4,1)
  }
  set.box('#302433',640,200,-26,1320,7,36,.43)
  set.box('#ffc17b',640,197,-9,1320,2,5,.24)
  for(let j=0;j<6;j++){
    const x=j*219
    beam(x,222,x+216,222,-7,28,j%2?'#c16b33':'#ae582b')
    for(const u of [x+9,x+206]){
      set.box('#663329',u,222,6,14,25,4)
      set.cyl('#a58255',u,221,11,4.5,5,.4,PI/2)
    }
    set.box('#ed9542',x+108,210,4,215,3,6,.07)
  }
  set.box('#3a1e21',640,238,-4,1290,4,20)
  const flames=[]
  function lantern(x,y,k){
    const b=new Batch()
    b.cyl(iron,0,-22,0,10,8,.34)
    for(const dy of [-16,15]){
      b.cyl('#211728',0,dy,0,17,6,.24)
      b.cyl('#b55a2a',0,dy-3,0,16,2,.27)
    }
    b.cyl('#ffac26',0,0,0,11,28,2)
    b.ball('#ffffae',0,0,9,6,14,4,2)
    for(const d of [-1,1]){
      b.box('#342034',d*12,0,4,3,34,8,.18)
      b.link(iron,[d*8,-24,0],[0,-35,0],1.8)
    }
    b.mesh(scene,x,y,-63).scale.setScalar(k)
    set.box('#331726',x,(y+212-31*k)/2,-63,3,y-212-31*k,3)
    flames.push(halo(scene,x,y,-35,180*k,168*k,'#ff811d',.68))
    halo(scene,x,y,-70,296*k,265*k,'#ff7128',.22)
  }
  lantern(473,299,.85);lantern(807,299,.85)
  lantern(66,396,.63);lantern(1214,396,.63)
  set.mesh()

  // Both prospectors ride little working ore carts. The faces pivot separately
  // from the shoulders, and the wheels roll as players shuttle along the rail.
  function prospector(index){
    const color=team[index],shirt=index?'#cf374b':'#0c99bd',skin=index?'#d98551':'#ffc077'
    const hair=index?'#442332':'#953b1b',felt=index?'#c75b25':'#be6730',sign=index?-1:1
    const main=group(scene,0,railY,80),body=new Batch(),face=new Batch(),hat=new Batch()
    body.ball(shirt,0,-51,-4,25,24,15)
    body.soft('#40243a',0,-49,11,42,29,10)
    for(const d of [-1,1]){
      body.link(shirt,[d*18,-62,-5],[d*33,-44,5],9)
      body.link('#ae5930',[d*8,-66,13],[d*14,-40,18],7,6)
      body.cyl(brass,d*12,-48,20,2.7,4,.54,PI/2)
    }
    body.tri([-24,-68,12],[23,-67,11],[-4,-46,21],color,.15)
    body.ball(color,0,-62,15,23,6,9,.17)
    body.tri([-18,-63,1],[-51,-57,2],[-31,-48,3],color)
    body.tri([-20,-63,-1],[-44,-45,-1],[-26,-46,0],shirt)
    body.ball(color,-22,-62,8,7,7,7)
    const wheels=[]
    for(const d of [-1,1]){
      const w=new Batch()
      w.cyl('#201629',0,0,0,11,10,.22,PI/2)
      w.cyl('#75717a',0,0,6,7.8,4,.51,PI/2)
      w.cyl(iron,0,0,9,5.2,3,.27,PI/2)
      w.box('#d4a85f',0,0,11,6,3.7,3,.63)
      wheels.push(w.mesh(main,30*d,-26,6))
    }
    body.soft(iron,0,-38,8,96,31,26,.32)
    body.soft('#9e4a26',0,-38,21,87,23,7)
    for(const y of [-49,-27])body.soft('#42313c',0,y,25,99,6,9,.4)
    body.soft(color,0,-38,25,89,8,4,.25)
    for(const d of [-1,1]){
      body.soft(steel,d*39,-38,27,9,28,7,.38)
      for(const y of [-47,-30])body.dot('#e0c58e',d*39,y,31,2.4,2.4,2,.72)
      body.ball('#ec9242',d*29,-53,26,8,7,7,.11)
      for(let j=-1;j<=1;j++)body.dot('#f8a852',d*29+j*3.6,-51,31,2.3,4,2.5)
    }
    body.cyl(iron,0,-35,29,14,9,.24,PI/2)
    body.cyl(color,0,-35,35,11,6,.34,PI/2)
    body.cyl('#322332',0,-35,39,7,5,.3,PI/2)
    body.cyl('#ffc471',0,-35,43,4,5,.3,PI/2)
    body.mesh(main)
    const head=group(main,0,-83,7)
    face.ball(hair,0,-2,-7,31,28,24)
    face.ball(skin,0,1,1,28,25,23,.058)
    if(index){
      for(let i=0;i<7;i++)face.ball(hair,25+i*1.1+sin(i*3)*2,i*5-2,-4,10-i*.65,8,8,.17)
      face.soft(color,32,32,-3,14,5,15,.14)
      face.ball(hair,33,37,-3,6,6,6)
      face.ball(hair,16,-14,16,15,5,6,.15,0,0,-.53)
      face.ball(hair,-13,-16,16,17,5,6,.15,0,0,.23)
      face.ball('#4e1528',0,12,21,6,4,2)
      face.ball('#fff5cf',0,11,22.7,4.6,1.6,1)
    }else{
      face.ball('#81331e',0,17,10,21,11,12)
    }
    const eyes=new Batch()
    for(const d of [-1,1]){
      face.ball(skin,d*27,4,-1,6,7,5)
      if(index)face.dot('#ffe164',d*28,10,2,3,3,3,.42)
      face.ball('#f07554',d*17,6.7,18,5.8,3,2)
      face.ball(hair,d*11,-9,21,6.2,2,2,.02,0,0,d*.15)
      eyes.ball('#271120',d*11,0,22,3.9,5.8,3.6,.06)
      eyes.dot('#fff9e1',d*11-1,-1.9,25,1.5,1.65,1,2)
      if(!index){
        face.ball(hair,d*10,13,22,13,6.2,6,.16,0,0,d*.13)
        face.link(hair,[d*17,13,23],[d*24,9,21],3.9)
      }
    }
    face.ball(index?'#e98b57':'#ff9454',0,6.5,24,index?4.7:6.8,4.4,5.7,.15)
    face.mesh(head)
    const look=eyes.mesh(head)
    // Upturned brim sculpted with a curved cross section.
    const brim=(a,k,dy)=>[44*cos(a)*k,dy-9*cos(a)**4*k,33*sin(a)*k]
    for(let j=0;j<32;j++){
      const a=j*PI/16,b=a+PI/16
      hat.tri([0,0,0],brim(a,1,0),brim(b,1,0),'#df883a')
      hat.tri([0,4,0],brim(a,1,4),brim(b,1,4),'#733215')
      const p=brim(a,1,0),q=brim(b,1,0)
      hat.tri(p,q,brim(a,1,4),'#ffb943')
      hat.tri(q,brim(b,1,4),brim(a,1,4),'#ffb943')
    }
    hat.add(prim.drum,felt,0,-11,0,26,22,23,.03)
    for(const d of [-1,1])hat.ball(felt,d*11,-21,0,15,7,22,.05,0,0,d*.19)
    hat.add(prim.drum,color,0,-7,0,27,9,24,.04)
    hat.add(prim.drum,'#5b2720',0,-12,0,26.5,2,24,.08)
    hat.cyl('#8f481d',0,-8,25,9,3,.45,PI/2)
    for(let j=0;j<10;j++){
      const pt=k=>[sin(k*PI/5)*(k%2?5:10),-8-cos(k*PI/5)*(k%2?5:10),28]
      hat.tri([0,-8,32],pt(j),pt(j+1),'#ffce4c',.68)
    }
    const cap=hat.mesh(head,0,-15,0)
    cap.rotation.set(.17,.05,-.06*sign)
    return {main,head,wheels,look,sign}
  }
  const miners=[prospector(0),prospector(1)]

  function loot(n) {
    const b=new Batch(),p=palettes[n]
    if(n===1||n===2){
      // Brilliant cut. The pavilion is a second set of split kites so deep
      // saturated facets alternate with the internal reflections of the table.
      const ring=(j,w,y,z=0)=>[w*sin(j*PI/4+PI/8),y,z+w*cos(j*PI/4+PI/8)]
      for(let j=0;j<8;j++){
        const a=ring(j,17,-20),u=ring(j+1,17,-20)
        const g=ring(j,31,-5),h=ring(j+1,31,-5)
        const v=ring(j,31,-2),w=ring(j+1,31,-2)
        const m=ring(j+.5,18,12),t=[0,28,0]
        b.tri(a,u,[0,-20,0],j%2?p[0]:p[3],2)
        b.tri(a,g,u,[p[0],p[3],p[2],p[0]][j%4],.65)
        b.tri(g,h,u,[p[3],p[1],p[3],p[2]][j%4],.58)
        b.tri(v,g,h,j%3?p[0]:p[4],2)
        b.tri(v,w,h,p[0],2)
        b.tri(v,m,w,j%2?p[2]:p[1],2)
        b.tri(m,ring(j-.5,18,12),v,j%2?p[1]:p[0],.61)
        b.tri(ring(j-.5,18,12),m,t,j%2?p[5]:p[3],2)
      }
    }else if(n===0){
      // Hammered gold with secondary nugget lobes and small inclusions.
      const lump=(x,y,z,r,a)=>{
        const geo=prim.orb.attributes.position
        const rot=new T.Euler(.18+a,.24+a,.36+a)
        for(let i=0;i<geo.count;i+=3){
          const facet=j=>{
            const v=new T.Vector3().fromBufferAttribute(geo,i+j).applyEuler(rot)
            const k=r*(1+.105*sin(2+v.x*8+v.y*7+v.z*4))
            return [x+v.x*k,y+v.y*k*.93,z+v.z*k*.84]
          }
          const A=facet(0),B=facet(1),C=facet(2)
          b.tri(A,B,C,(A[1]+B[1]+C[1])/3<y-6?'#ffe331':'#ffab08',.97)
        }
      }
      lump(1,0,-3,30,0);lump(-18,3,2,17,1.53);lump(13,-9,7,19,2.57);lump(17,11,6,15,.46)
      for(let j=0;j<7;j++)b.rock(j%2?'#ffce0d':'#dc8100',-13+j*4,sin(j*6.6)*8,17,4.3,3,3,.9,0,j,j)
    }else if(n===3){
      const s=new T.Shape()
      s.moveTo(-23,23);s.bezierCurveTo(-38,-17,-18,-28,0,-28);s.bezierCurveTo(18,-28,38,-17,23,23)
      s.lineTo(11,21);s.bezierCurveTo(19,-10,12,-16,0,-16)
      s.bezierCurveTo(-12,-16,-19,-10,-11,21);s.closePath()
      const geo=new T.ExtrudeGeometry(s,{depth:6,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:1.9,bevelThickness:2,curveSegments:12})
      b.add(geo,'#63baff',0,0,-4,1,1,1.15,.92)
      geo.dispose()
      for(const d of [-1,1]){
        b.soft('#9cdfff',d*17,-23,1,20,9,13,.88,0,0,-.17*d)
        for(const [x,y] of [[21,-10],[22,1],[19,12],[11,20]]){
          b.cyl('#b6faff',d*x,y+.6,4,3.1,2,.59,PI/2)
          b.cyl('#123462',d*x,y,5.2,2.35,2.2,.14,PI/2)
        }
      }
    }else if(n===4){
      b.add(prim.orb,'#7c7680',0,0,0,37,36,30,.04,.3,.4,.6)
      b.rock('#5b596a',-16,7,7,22,23,19,.02,.4,.33,.23)
      b.rock('#90848c',5,-14,8,22,16,21,0,.13,.67,.04)
      b.rock('#494454',15,12,8,23,20,23,.05,.75,.45,.2)
    }
    return b
  }
  function coffer(){
    const b=new Batch(),gold='#ffb81e',edge='#ffdf61',wood='#b54216'
    b.soft('#4c1d21',0,11,0,107,52,63,.03)
    for(let j=0;j<3;j++){
      b.soft(j===1?'#ce541a':wood,0,-2+j*14,1,109,12,64,.09)
      for(let i=0;i<12;i++){
        const x=rand()*99-50
        b.box(i%2?'#852911':'#f89029',x,-6+j*14+rand()*7,33,2+rand()*9,.85,.3)
      }
    }
    b.soft(edge,0,-11,0,113,6,69,.62)
    b.soft(gold,0,35,0,112,8,67,.77)
    b.soft('#e89318',0,-17,-4,101,9,56,.7)
    for(let j=0;j<38;j++){
      const x=rand()*94-47,z=rand()*41-16,y=-21-(1-abs(x)/49)*rand()*16
      b.cyl(j%2?'#ffcf21':'#fff16e',x,y,z,6.3,3,.86,rand()*.8,0,rand()*.9)
    }
    // Dome made from individually curved planks, tilted back against the hinges.
    for(let j=0;j<9;j++){
      const a=j*PI/9+.25
      const y=-35-21*sin(a),z=-17+31*cos(a)
      b.box(j%2?'#ce4b13':'#a32d0e',0,y,z,105,9,11,.18,a-PI/2)
      for(const d of [-1,1])b.box(gold,d*42,y-2,z,12,11,13,.64,a-PI/2)
    }
    b.soft('#ffd02b',0,-34,14,112,6,14,.65)
    for(const [x,y,z,a] of [[-31,-20,19,-.4],[25,-22,22,.49],[-17,-19,24,.2],[4,-24,22,-.32],[15,-16,30,.2],[-37,-15,31,.21]]){
      b.cyl('#ffb210',x,y,z,8,3.5,.62,1.05,0,a)
      b.cyl('#ffe458',x,y,z+2,6.8,1.7,.66,1.05,0,a)
    }
    b.rock('#fa164b',-9,-21,31,7,8,7,.97,.1,.21,.76)
    b.rock('#00cf8c',18,-22,25,8,7,6,.96,.2,.22,.14)
    for(const d of [-1,1]){
      b.soft(gold,43*d,12,1,11,51,70,.64)
      b.soft('#f19013',53*d,12,1,6,46,67,.58)
      b.soft('#ffb91e',d*40,37,0,22,8,69,.77)
      b.cyl('#66301d',d*55,9,1,8,12,.45,0,0,PI/2)
      for(const y of [-33,-5,12,30]){
        const z=y===-33?25:36
        b.cyl('#a3530c',d*43,y,z,3.6,3,.75,PI/2)
        b.dot('#fff18d',d*43,y,z+2,2.25,2.25,2,.93)
      }
    }
    b.soft('#663310',0,1,37,32,31,8,.25)
    b.soft(edge,0,0,41,28,27,9,.78)
    b.cyl('#411224',0,-3,46,5.7,4,.12,PI/2)
    b.tri([-5,9,49],[5,9,49],[0,-8,49],'#341321')
    return b
  }
  const models=Array.from({length:6},(_,n)=>(n<5?loot(n):coffer()).mesh())
  for(const m of models)m.visible=false
  function copy(n,parent){
    const m=models[n].clone()
    m.visible=true;parent.add(m);return m
  }
  function gemSlot(n){
    const root=group(),model=copy(n,root),chest=n===5,w=chest?193:97
    const shadow=halo(root,3,chest?27:14,-47,w,w*.9,'#050512',.92,false)
    const shine=n===4?null:halo(root,0,-2,-53,w*1.72,w*1.72,chest?'#ff9e06':palettes[n][2],chest?.65:.23)
    const goldLight=chest?halo(root,0,-24,24,168,35,'#ff940b',.83):null
    return {root,model,shadow,shine,goldLight,n}
  }
  const spots=initialState.items.map(b=>gemSlot(b.n))
  const orderX=[211,997],orderSlots=[]
  const plate=canvasTexture(248,74,c=>{
    rect(c,0,2,248,72,'#441e27',17);rect(c,1,0,246,70,'#f9b861',16)
    rect(c,3,2,242,66,gradient(c,0,66,'#633038','#271827'),15)
    rect(c,8,7,232,56,gradient(c,0,66,'#47202c','#371b2b'),11)
    rect(c,13,9,46,52,gradient(c,8,64,'#bc5d32','#75312e'),7)
    for(const x of [103,199]){
      circle(c,x,35,28,'#1f1527','#844534',1.3)
      circle(c,x,35,24,'#281a2c')
    }
    for(const x of [9,239])for(const y of [11,59])circle(c,x,y,2,'#efad5a')
    rect(c,143,33,16,4,ivory,2);rect(c,149,27,4,16,ivory,2)
  })
  for(let i=0;i<2;i++){
    const x=orderX[i]
    panel(plate,248,74,x,48,458,true)
    orderSlots.push([0,1].map(j=>{
      const m=copy(0,scene)
      m.scale.setScalar(.69)
      return place(m,x-21+j*96,46,510)
    }))
  }

  // Braided rope, tackle and a colored running loop. The straight section
  // stretches between the cart winch and the grip, including during a team haul.
  const ropes=team.map(color=>{
    const strand=new Batch(),loop=new Batch()
    strand.link('#5e3020',[0,0,0],[0,100,0],3.4)
    strand.link('#ef982c',[0,0,2],[0,100,2],2.4)
    for(let i=0;i<24;i++){
      const y=i*4.16
      strand.tri([-2,y,4],[2,y+2,4],[2,y+4,4],ivory,.36)
    }
    const ring=new T.TorusGeometry(17,2.65,7,32)
    loop.add(ring,'#7a3d1b',0,0,0,1,1.19,1,.25)
    loop.add(ring,color,0,0,2,1,1.19,.7,.21)
    ring.dispose()
    loop.soft('#683826',0,-21,0,14,11,10,.3)
    for(const y of [-25,-21,-17])loop.cyl(brass,0,y,0,7,2.2,.44)
    return {strand:strand.mesh(),loop:loop.mesh()}
  })
  const dust=new T.BufferGeometry(),grains=[]
  for(let i=0;i<177;i++)grains.push(rand()*1280,-239-rand()*486,rand()*160-145)
  dust.setAttribute('position',new T.Float32BufferAttribute(grains,3))
  const pollen=new T.Points(dust,new T.ShaderMaterial({
    uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t;
      varying float lum;
      void main(){
        vec3 p=position;
        p.x+=7.*sin(p.y+t*.7);
        p.y+=12.*cos(t*.5+p.z);
        lum=.23+.22*sin(p.x*.2+t*2.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=1.4+2.5*lum;
      }`,
    fragmentShader:`
      varying float lum;
      void main(){
        float a=1.-length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.73,.35,lum*max(a,0.));
      }`
  }))
  scene.add(pollen)
  for(const geo of Object.values(prim))geo.dispose()
  const star=new Batch()
  for(let j=0;j<8;j++){
    const ray=k=>[sin(k*PI/4)*(k%2?.18:.76),cos(k*PI/4)*(k%2?.18:1),0]
    star.tri(ray(j),ray(j+1),[0,0,.1],'#fffbe1',2)
  }
  const sparkle=star.mesh()
  sparkle.visible=false
  for(const slot of spots){
    if(slot.n===4)continue
    const glint=sparkle.clone()
    slot.root.add(glint);slot.glint=glint
    place(glint,slot.n===5?42:-14,slot.n===5?-35:-16,65)
  }
  function orient(o,n,t,i){
    const a=sin(t*1.52+i*3.75)
    o.rotation.set(n===5?.18:n===3?.28+.12*a:.27+.09*a,
      n===5?-.28+.084*a:n===3?.42*a:.53*sin(t*.95+i*7.47),n===5?.025:.128*a)
  }
  function status(c,s,chestY){
    for(let i=0;i<2;i++){
      const x=orderX[i],o=s.orders[i]
      rushTag(c,o,x,86)
      label(c,'#'+(i+1),x-88,46,23,ivory)
      for(let j=0;j<2;j++){
        const who=o.done[j]
        if(who<0)continue
        const v=x-21+96*j
        circle(c,v,46,27,'#09373168',team[who],3)
        circle(c,v+18,61,12,'#12775f',ivory,2)
        line(c,v+12,61,v+17,66,ivory,3)
        line(c,v+17,66,v+25,56,ivory,3)
      }
    }
    rect(c,517,77,246,40,'#542131',17)
    rect(c,518,76,244,38,'#feba5f',16)
    rect(c,520,78,240,34,'#311b29',15)
    label(c,s.n+' / 5  ORDERS',598,95,17,ivory)
    line(c,671,84,671,105,'#8b4b36',2)
    label(c,Math.ceil(s.left)+'s',715,95,20,s.left<=10?'#ff7890':'#ffda67')
    if(!s.haul && !s.items[18].gone){
      const y=chestY+72,w=s.waiting?170:124
      const col=s.waiting?team[s.riders[0].mode===3?1:0]:'#ffd067'
      rect(c,640-w/2,y-16,w,32,col,15)
      rect(c,642-w/2,y-14,w-4,28,'#281729',14)
      label(c,s.waiting?'2nd LASSO   '+Math.ceil(s.waiting)+'s':'×2    $500',640,y,17,col)
    }
    for(const b of s.bursts){
      const a=s.t-b.t,y=b.y-a*52
      c.globalAlpha=min(1,2-2*a)
      rect(c,b.x-43,y-16,86,32,ink,16)
      label(c,'+$'+b.value,b.x,y,19,'#ffe679')
      c.globalAlpha=1
    }
  }
  function guide(c,s,p,i,dx,dy){
    const {aim,len}=mark(s,p),b=s.items[aim],color=team[i]
    c.save()
    c.setLineDash([5,10]);c.lineDashOffset=-s.t*16
    for(const [col,w] of [['#0c061db0',5],[color,2.7]])
      line(c,p.x+dx*57,railY+dy*57,p.x+dx*len,railY+dy*len,col,w)
    c.restore()
    if(!b)return
    const r=b.n===5?68:sizes[b.n]+9
    const start=b.n===5?(i?-.48:.52)*PI:0,arc=b.n===5?.96*PI:TAU
    c.beginPath();c.arc(b.x,b.y,r,start,start+arc)
    c.strokeStyle='#1c1229c0';c.lineWidth=6;c.stroke()
    c.strokeStyle=b.n===4?'#ff7053':color;c.lineWidth=3.25;c.stroke()
  }
  function draw(s,view,c){
    const t=s.t,cy=s.haul?railY+16+(s.items[18].y-railY-16)*s.haul/1.22:s.items[18].y
    c.save();c.lineCap='round';c.lineJoin='round'
    fan.rotation.z=-t*1.2
    bucket.position.y=-341-31*sin(t*.62)
    pollen.material.uniforms.t.value=t
    for(let j=0;j<flames.length;j++)flames[j].material.opacity=.52+.12*sin(12*t+j)+.08*sin(7*t)
    for(let i=0;i<spots.length;i++){
      const b=s.items[i],slot=spots[i],n=b.n
      const live=b.gone<.3
      slot.root.visible=live
      if(!live)continue
      slot.root.scale.setScalar(max(.001,1-b.gone/.3))
      place(slot.root,b.x,n===5?cy:b.y,n===5&&s.haul?170:49)
      orient(slot.model,n,t,i)
      if(slot.shine){
        const wanted=n<4&&s.orders.some(o=>!o.flash&&((o.want[0]===n&&o.done[0]<0)||(o.want[1]===n&&o.done[1]<0)))
        slot.shine.material.opacity=(n===5?.69:wanted?.29:.085)+.04*cos(t*3+i)
        const u=max(0,sin(t*3.7+i*8.46))
        slot.glint.visible=u>.2
        slot.glint.scale.setScalar((n===5?14:9)*u**3)
        slot.glint.rotation.z=.2*sin(t*4+i)
        if(slot.goldLight)slot.goldLight.material.opacity=.66+.22*sin(t*4)
      }
    }
    for(let i=0;i<2;i++){
      const p=s.riders[i],driver=miners[i]
      driver.main.position.x=p.x
      driver.head.rotation.y=driver.sign*.23+sin(p.angle)*.22
      driver.head.rotation.z=driver.sign*.044+.036*sin(t*3+i)+p.angle*.06
      driver.head.position.y=84+1.5*sin(3*t+i)+min(4,p.mode?p.len/27:0)
      driver.look.scale.y=abs(sin(t*1.16+i))<.056?.1:1
      for(const wheel of driver.wheels)wheel.rotation.z=-p.x/11
      for(let j=0;j<2;j++){
        const icon=orderSlots[i][j],n=s.orders[i].want[j]
        icon.geometry=models[n].geometry
        orient(icon,n,t,2*i+j)
      }
      const dx=sin(p.angle),dy=cos(p.angle),len=p.mode?p.len:45
      const x=p.mode===3?640+(i?40:-40):p.x+dx*len
      const y=p.mode===3?cy-14:railY+dy*len
      const yy=railY-34,angle=Math.atan2(x-p.x,y-yy)
      const {strand,loop}=ropes[i]
      place(strand,p.x,yy,187)
      strand.scale.y=max(.01,(Math.hypot(x-p.x,y-yy)-20)/100)
      strand.rotation.z=angle
      place(loop,x,y,201);loop.rotation.z=angle
      if(!p.mode)guide(c,s,p,i,dx,dy)
      if(p.mode===2&&p.item>=0&&s.items[p.item].n!==5){
        const slot=spots[p.item]
        slot.root.visible=true
        slot.root.scale.setScalar(1)
        place(slot.root,x,y,255)
        orient(slot.model,slot.n,t,p.item)
        slot.model.rotation.z=.15*sin(t*7)
        if(slot.n===4){
          rect(c,x-45,y-63,90,25,ink,11)
          label(c,'RELEASE',x,y-50,14,ivory)
        }
      }
    }
    renderer.render(scene,cam)
    status(c,s,cy)
    c.restore()
  }
  return {scene,draw}
}
