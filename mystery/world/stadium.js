import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {π,τ,brass,bronze,steel,black,amber,frost,club,paint,grain,text} from './azureKit.js'

const ebony='#151624',ink='#222338',ruby='#8d2637',velvet='#572335',cream='#ede1b4'
const sides=[-1,1], Z=-74, turf=-6.14

function crown(c,x,y,size,color) {
  c.save();c.translate(x,y);c.scale(size/100,size/100)
  c.fillStyle=color;c.beginPath()
  for(const [u,v] of [[-46,-26],[-21,-4],[0,-36],[21,-4],[46,-26],[36,18],[-36,18]])c.lineTo(u,v)
  c.closePath();c.fill();c.fillRect(-36,22,72,6)
  for(const [u,v] of [[-46,-30],[0,-39],[46,-30]]){
    c.beginPath();c.arc(u,v,4,0,τ);c.fill()
  }
  c.restore()
}
function banner(c,w,h) {
  c.fillStyle='#15172c';c.fillRect(0,0,w,h)
  c.lineWidth=5;c.strokeStyle='#cfab71';c.strokeRect(8,8,w-16,h-16)
  text(c,'CROWN',w/2,h*.41,109,'#ffe6aa','bold Georgia',17)
  text(c,'S T A D I U M',w/2,h*.78,39,'#fff1d1','normal Arial',7)
  for(const x of [116,w-116])crown(c,x,h/2,118,'#e7b771')
}

function pitch(k) {
  const {rect,box,rod,rand}=k
  const map=paint(1536,960,(c,w,h)=>{
    c.save();c.scale(w/116,h/80)
    c.fillStyle='#1e5838';c.fillRect(0,0,116,80)
    c.translate(5.5,6)
    for(let i=-1;i<=20;i++){
      c.fillStyle=i%2?'#37804a':'#439352'
      c.fillRect(i*5.25,-3,5.3,74)
    }
    function line(...path){
      c.beginPath()
      for(const [x,y] of path)c.lineTo(x,y)
      c.stroke()
    }
    function circle(x,y,r,a=0,b=τ){c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
    c.strokeStyle='#effdec'; c.lineWidth=.22
    c.strokeRect(0,0,105,68)
    line([52.5,0],[52.5,68]);circle(52.5,34,9.15);circle(52.5,34,.24)
    for(let j=0;j<2;j++){
      c.save()
      if(j){c.translate(105,0);c.scale(-1,1)}
      c.strokeRect(0,13.84,16.5,40.32);c.strokeRect(0,24.84,5.5,18.32)
      circle(11,34,.23);circle(11,34,9.15,-.915,.915)
      circle(0,0,1,0,π/2);circle(0,68,1,-π/2,0)
      c.restore()
    }
    for(const x of [16,52.5,89])for(const y of [10,58]){
      const bloom=c.createRadialGradient(x,y,0,x,y,33)
      bloom.addColorStop(0,'#e6ffac34');bloom.addColorStop(1,'#d4ffad00')
      c.fillStyle=bloom;c.fillRect(-4,-5,114,79)
    }
    c.restore()
    grain(c,w,h,rand,30)
  })
  rect(0,turf,Z,116,80,new T.MeshBasicMaterial({map}),0,-π/2)
  box(0,turf-.23,Z,181,.36,141,'!17253a')
  for(const s of sides){
    const x=s*52.5
    for(const z of [Z-3.66,Z+3.66]) {
      rod([x,turf,z],[x,turf+2.44,z],.13,'!f5ffff')
      rod([x,turf+2.44,z],[x+s*1.71,turf,z],.059,'!e1f6ff')
    }
    rod([x,turf+2.44,Z-3.66],[x,turf+2.44,Z+3.66],.13,'!ffffff')
    for(let i=0;i<=15;i++) {
      const z=Z-3.66+i*.488
      rod([x,turf+2.44,z],[x+s*1.71,turf,z],.023,'!d8dddd',5)
    }
    for(const z of [Z-34,Z+34]) {
      rod([x,turf,z],[x,turf+1.55,z],.061,'!fffdd7')
      box(x+s*.31,turf+1.36,z,.6,.37,.042,'!ff7b4b')
    }
  }
  // Stadium boards, marked technical areas and the bench canopies.
  for(const x of [-15,15]){
    box(x,turf+.83,Z+38,12,1.67,.35,'!18244a')
    for(let n=-5;n<=5;n++){
      box(x+n,turf+.78,Z+38.19,.82,1.12,.12,'!45638b')
      box(x+n,turf+1.35,Z+38.19,.91,.062,.15,'!d3dae3')
    }
    box(x,turf+1.68,Z+37.25,12,.084,1.65,'!b5d6fb')
    for(let i=-5;i<=5;i++)box(x+i,turf+.62,Z+37.52,.84,1,.39,'!da4e5d')
  }
}

function bowl(k) {
  const {rect,box,rod,halo,rand,put}=k
  pitch(k)
  const audience=paint(1024,256,(c,w,h)=>{
    c.fillStyle='#1b2445';c.fillRect(0,0,w,h)
    const seats=['#233958','#415887','#35527d','#e1b274','#5077b5','#284c98','#25498e','#ac4551','#e8e8dd','#6678af']
    for(let j=0;j<16;j++){
      c.fillStyle='#10172b'; c.fillRect(0,j*16+13,w,3)
      for(let i=0;i<80;i++){
        const x=i*12.8+1,y=j*16+1
        if(i%20<2){
          c.fillStyle='#576481';c.fillRect(x,y,12,13)
          c.fillStyle='#aec0c7';c.fillRect(x,y+11,12,2);continue
        }
        c.fillStyle=seats[Math.floor(rand()*seats.length)]
        c.fillRect(x,y+2,10,11)
        c.fillStyle='#f7ffff5c';c.fillRect(x,y+2,10,2)
        c.fillStyle=rand()>.25?'#151827b5':'#fff4c54d'
        c.beginPath();c.arc(x+5,y+1,3.45,0,τ); c.fill()
        if(rand()>.984){
          c.fillStyle='#fffbe9';c.fillRect(x-1,y-2,6,6)
          c.fillStyle='#acdfff65';c.fillRect(x-4,y-5,12,12)
        }
      }
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#10182b';c.fillRect(243*i+7,159,46,94)
      c.fillStyle='#87add4';c.fillRect(243*i+7,156,46,4)
    }
  },true)
  const stands=new T.MeshBasicMaterial({map:audience,side:T.DoubleSide,vertexColors:true})
  const ribbon=new T.MeshBasicMaterial({map:paint(1024,64,(c,w,h)=>{
    c.fillStyle='#b6294c';c.fillRect(0,0,w,h)
    c.fillStyle='#2d5cac';c.fillRect(0,0,512,h)
    for(let i=0;i<4;i++) {
      crown(c,35+i*256,33,45,'#fff4b8')
      text(c,'C R O W N',143+i*256,34,32,'#ffffff','bold Arial')
    }
  },true),side:T.DoubleSide})
  const windows=new T.MeshBasicMaterial({map:paint(1024,64,(c,w,h)=>{
    c.fillStyle='#14192a';c.fillRect(0,0,w,h)
    for(let i=0;i<42;i++){
      c.fillStyle=['#835047','#364660','#f3c881','#99dfff','#917765','#8489aa'][Math.floor(rand()*6)]
      c.fillRect(24*i+2,8,22,42)
      c.fillStyle='#0c142b';c.fillRect(24*i+1,36,22,3)
      c.fillStyle='#ffefb6';c.fillRect(24*i+1,8,22,3)
    }
  },true),side:T.DoubleSide})
  // Faceted horseshoe. Adjacent terraces have a common edge at every change of radius.
  const nodes=[]
  for(let i=0;i<=12;i++)nodes.push([-45+i*7.5,-24,0,-1])
  for(let j=1;j<=7;j++)nodes.push([45,-24,Math.sin(j*π/14),-Math.cos(j*π/14)])
  for(let j=1;j<=6;j++)nodes.push([45,-24+8*j,1,0])
  for(let j=1;j<=7;j++)nodes.push([45,24,Math.cos(j*π/14),Math.sin(j*π/14)])
  for(let j=0;j<=7;j++)nodes.push([-45,24,-Math.sin(j*π/14),Math.cos(j*π/14)])
  for(let j=1;j<=6;j++)nodes.push([-45,24-8*j,-1,0])
  for(let j=1;j<=7;j++)nodes.push([-45,-24,-Math.cos(j*π/14),-Math.sin(j*π/14)])
  const pos=(i,r,y)=>{
    const [x,z,u,v]=nodes[i]
    return [x+r*u,turf+y,Z+z+r*v]
  }
  const quad=new T.PlaneGeometry()
  const patch=(i,r0,y0,r1,y1,mat,uv=1)=>{
    const ps=[pos(i,r1,y1),pos(i+1,r1,y1),pos(i,r0,y0),pos(i+1,r0,y0)]
    for(let j=0;j<4;j++)quad.attributes.position.setXYZ(j,...ps[j])
    quad.computeVertexNormals()
    put(quad,0,0,0,1,1,1,mat,0,0,0,uv,1)
  }
  const skyMat=new T.MeshBasicMaterial({map:paint(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#07081b');g.addColorStop(.32,'#0a142d');g.addColorStop(.46,'#384577');g.addColorStop(.51,'#654760');g.addColorStop(1,'#101526')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<450;i++){
      c.fillStyle='rgba(200,234,255,'+rand()*.7+')'
      c.fillRect(rand()*w,rand()*h,rand()+.5,1.3)
    }
    grain(c,w,h,rand,6)
  },true),side:T.DoubleSide,fog:false})
  put(new T.SphereGeometry(1,48,24),0,0,Z,203,203,203,skyMat,0,0,0,5,1)
  // The backplates are opaque from either side when viewed along the end of a tier.
  const structure=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const flat=c=>({m:structure,c})
  for(let i=0;i<nodes.length-1;i++){
    if(i===32)continue

    patch(i,15.3,0,15.3,1.09,ribbon,.34)
    patch(i,17,0,17,3.6,flat(0x111929))
    patch(i,17,1.28,17,1.52,flat(0x7aceff))
    for(let j=0;j<3;j++){
      const y=1.8+j*13.6,r=17+j*11.5
      patch(i,r,y,r+14,y+10.45,{m:stands,c:j===2?0x9392a8:j===1?0xf1ecec:0xc9d2e3},.25)
      for(let a=1;a<8;a++){
        const b=r+14*a/8, h=y+10.45*a/8
        patch(i,b-.21,h-.1,b-.21,h+.11,flat(0x223053))
      }
      patch(i,r+14,y+10.4,r+14,y+14.28,flat(0x10172a))
      patch(i,r+13.8,y+10.89,r+13.8,y+12.67,windows,.25)
      patch(i,r+11.46,y+11.95,r+11.46,y+13.68,ribbon,.25)
      patch(i,r+11.4,y+13.66,r+11.4,y+13.91,flat(j===1?0xffce86:0x80d9ff))
      patch(i,r+11.4,y+11.92,r+14,y+11.92,flat(0x29314b))
      rod(pos(i,r+12,y+13.92),pos(i,r+12,y+14.37),.056,'!8da5c7',5)
      rod(pos(i,r+12,y+14.37),pos(i+1,r+12,y+14.37),.054,'!8da5c7',5)
    }
    patch(i,54,41,54,48,flat(0x202540))
    patch(i,54,46,26,44.7,flat(i%2?0x252d43:0x1d2643))
    patch(i,26,44.2,26,45.12,flat(0x597092))
    patch(i,26,44.2,26,44.46,flat(0xb7e8ff))
    patch(i,54,43.4,54,44.3,flat(0xf58c73))
    for(const h of [45.4,48.8])rod(pos(i,26,h),pos(i+1,26,h),.11,'!7994b0',5)
    rod(pos(i,26,45.4),pos(i+1,26,48.8),.112,'!547696',5)
    rod(pos(i,26,48.8),pos(i+1,26,45.4),.09,'!526898',5)
    rod(pos(i,54,46),pos(i,26,44.5),.29,'!445573',5,.52)
    rod(pos(i,48,46),pos(i,46,56),.23,'!829cc0',5)
    rod(pos(i,46,56),pos(i,26,45.4),.095,'!7da6c4',5)
    if(i%2===0) {
      const [x,y,z]=pos(i,26,43.8)
      const ry=Math.atan2(-nodes[i][2],-nodes[i][3])
      box(x,y,z,6.55,1.95,.42,'!273049',ry)
      for(let j=-4;j<=4;j++)for(const h of [-.38,.38]){
        box(x+j*.68*Math.cos(ry)+.32*Math.sin(ry),y+h,z-j*.68*Math.sin(ry)+.38*Math.cos(ry),.59,.62,.21,'!ffffff',ry)
      }
      const X=x+.74*Math.sin(ry), ZZ=z+.74*Math.cos(ry)
      halo(X,y,ZZ,28,22,0x6987b9,ry)
      halo(X,y,ZZ,17,7,0xdaf2ff,ry)
      halo(X,y,ZZ,43,1.65,0xacdcff,ry)
    }
  }
  // The shallow home section runs beneath the private boxes. Its stepped terraces
  // keep the touchline visible from the front rail and mask the horseshoe's open ends.
  const seats=[0x3f71b7,0x4365b6,0x408aca,0x4162a4,0x6682c2,0x5369ac,0xe9a847,0x3577c3]
  const seat=new T.PlaneGeometry(1,1,4,2)
  for(let n=0;n<5;n++) {
    const a=n-2
    seat.attributes.position.setXYZ(n,a*.18,.338-.012*a*a,.008*a*a)
    seat.attributes.position.setXYZ(n+5,a*.192,.116,.004*a*a)
    seat.attributes.position.setXYZ(n+10,a*.179,-.32,.004*a*a)
  }
  const seatBack=new T.MeshBasicMaterial({map:paint(128,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,128)
    g.addColorStop(0,'#ffffff');g.addColorStop(.07,'#cedcee');g.addColorStop(.08,'#323953')
    g.addColorStop(.12,'#9faccc');g.addColorStop(.86,'#566885');g.addColorStop(1,'#283245')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#3b4354';c.fillRect(42,60,44,9)
    c.strokeStyle='#bdc4d9';c.strokeRect(42,60,44,9)
    grain(c,w,h,rand,12)
  }),vertexColors:true})
  for(let i=0;i<17;i++){
    const z=-29.73+1.218*i,y=-5.82+.222*i
    box(0,y-.13,z,95,.246,1.23,'!2d3853')
    box(0,y-.038,z+.54,95,.064,.126,'!747e93')
    for(let section=-6;section<=6;section++){
      const base=section*7.2
      for(let j=-3;j<=3;j++){
        const x=base+j*.84
        put(seat,x,y+.32,z+.24,1,1,1,{m:seatBack,c:seats[Math.floor(rand()*8)]},.098)
      }
      box(base+3.6,y+.023,z,1.29,.045,1.192,'!66738e')
      box(base+3.6,y+.062,z+.498,1.28,.024,.102,'!e4bd74')
    }
  }
  box(0,-3,-9.18,96,1.68,1.39,'!18253e')
  box(0,-2.136,-9.735,96,.083,.129,'!70bdf0')
  box(0,-2.031,-9.24,96,.055,.108,'!b88b5e')
  for(const s of sides){
    const x=s*32.56
    box(x,9.64,-6.65,28,26,3.08,'!101323')
    for(let i=0;i<5;i++){
      const y=-1.29+4.41*i
      rect(x,y,-8.221,29,2.27,windows,π,0,.73,1)
      box(x,y-1.31,-8.39,29,.45,.47,'!394872')
      box(x,y-1.61,-8.48,29,.091,.51,'!6ec6ff')
      box(x,y+1.34,-8.41,29,.055,.49,'!91714c')
      rect(x,y+1.959,-8.22,29,.873,ribbon,π)
    }
    // A dark return behind the final segment of each arc.
    box(s*45.2,12.4,-12,.56,39,23,'!152747')
    for(let j=0;j<4;j++)box(s*44.898,8.9,-12.2-j*3.33,.068,18,.37,'!6eb7ee')
  }
  for(const x of [-44,-31,-23,0,23,31,44]){
    const wide=x===0?17:6.98
    box(x,-5.445,-32.15,wide,1.34,.23,'!183b62')
    rect(x,-5.445,-32,wide,1.31,ribbon,0,0,wide/20,1)
  }
  // Broadcast display hangs in front of, and casts a dark border against, the north tier.
  const scoreboard=paint(1024,384,(c,w,h)=>{
    c.fillStyle='#060f25';c.fillRect(0,0,w,h)
    c.fillStyle='#9a1935';c.fillRect(12,9,1000,68)
    text(c,'CROWN STADIUM',512,47,44,'#fff6ca','bold Georgia',9)
    text(c,'HOME',194,288,39,'#fff3c5','bold Arial',6)
    text(c,'AWAY',826,288,39,'#c4e4ff','bold Arial',6)
    crown(c,194,177,152,'#f4ce73')
    c.fillStyle='#66cdff';c.beginPath()
    for(let j=0;j<10;j++){
      const r=j%2?32:77
      c.lineTo(826+r*Math.sin(j*π/5),170-r*Math.cos(j*π/5))
    }
    c.closePath();c.fill()
    text(c,'2  -  1',512,188,139,'#ffffff','bold Arial')
    text(c,'F U L L   T I M E',512,294,33,'#ffd8a7','bold Arial')
    c.fillStyle='#64ccea';c.fillRect(12,352,1000,14)
    for(let i=0;i<h;i+=4){c.fillStyle='#00163443';c.fillRect(0,i,w,1)}
  })
  box(0,16,-120,33,12.8,1.03,'!111425')
  rect(0,16,-119.45,32,12,new T.MeshBasicMaterial({map:scoreboard,fog:false}))
  for(const x of [-12,12])rod([x,22,-120],[x,38.4,-126],.19,'!536785')
  halo(0,16,-119.25,46,23,0x202734)
}

function lounge(k) {
  const {put,box,drum,rod,rect,rim,orb,halo,shadow,sconce,label,plant,wood,surface,rand}=k
  const linen=surface({map:paint(512,512,(c,w,h)=>{
    c.fillStyle='#4b202f';c.fillRect(0,0,w,h)
    c.lineWidth=2.6;c.strokeStyle='#9c655b'
    for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
      c.save();c.translate(i*128,j*128)
      c.rotate(π/4);c.strokeRect(-45,-45,90,90)
      c.strokeStyle='#7d4446';c.strokeRect(-38,-38,76,76)
      c.fillStyle='#be8c64';c.fillRect(-4,-4,8,8)
      c.restore()
    }
    grain(c,w,h,rand,40)
  },true),specular:0x080606})
  for(const x of [-12,0,12]){
    rect(x,.009,0,9.98,9.32,linen,0,-π/2,5,4.66)
    for(const s of sides)for(const [o,m,w] of [[0,bronze,.134],[.09,brass,.034],[.21,brass,.025],[.32,wood,.124]]){
      box(x+s*(5+o),.011,0,w,.012,9.35+2*o,m)
      box(x,.011,s*(4.67+o),10+o*2,.012,w,m)
    }
    // Recessed coffers and concentric bronze-and-opal chandeliers.
    box(x,7.45,0,12,.17,16,ink)
    for(const s of sides){
      for(const [h,o,w,m] of [[7.09,5.56,.64,wood],[6.95,5.28,.096,brass],[7.16,5.21,.084,amber],[7.27,4.97,.13,bronze]]){
        box(x+s*o,h,0,w,.29,12.72,m)
        box(x,h,s*(o+.76),2*o,.29,w,m)
      }
      box(x,6.82,6.84*s,12,.49,2.36,ebony)
      box(x,6.56,6.84*s,11.97,.034,1.61,wood)
      for(let j=-2;j<=2;j++){
        drum(x+j*1.92,6.494,s*6.74,.22,.111,brass)
        drum(x+j*1.92,6.437,s*6.74,.168,.036,amber)
        halo(x+j*1.92,6.36,s*6.74,2.3,1.46,0x92663f)
      }
    }
    const scale=x?.75:1
    drum(x,7.3,0,1.27,.14,wood,1,40)
    for(let i=0;i<6;i++){
      const a=i*π/3
      rod([x+.95*Math.cos(a),7.23,.95*Math.sin(a)],[x+1.96*scale*Math.cos(a),5.98,1.96*scale*Math.sin(a)],.022,brass,6)
    }
    for(const [r,y] of [[2,5.92],[1.51,5.69],[.97,5.47]]){
      rim(x,y,0,r*scale,.073,brass,π/2,0,0,τ,46)
      rim(x,y-.073,0,r*scale,.045,amber,π/2,0,0,τ,46)
      rim(x,y+.079,0,r*scale,.031,bronze,π/2,0,0,τ,46)
    }
    for(let i=0;i<16;i++){
      const a=τ*i/16
      drum(x+scale*1.972*Math.cos(a),5.84,scale*1.972*Math.sin(a),.045,.514,amber,1,7)
    }
    halo(x,5.67,0,6.47,1.85,0x96704a)
    halo(x,.021,0,11,11,0x51372b,0,-π/2)
  }
  // Floor-to-ceiling glass along the balcony. Keep the rail above the playing surface in perspective.
  box(0,6.09,-7.74,36,.98,.57,ebony)
  box(0,5.79,-7.42,36,.39,.27,wood)
  box(0,5.56,-7.39,36,.07,.36,brass)
  box(0,5.62,-7.225,36,.044,.036,amber)
  box(0,-.135,-7.905,36,.33,.19,ebony)
  box(0,.077,-7.9,36,.093,.24,brass)
  box(0,1.27,-7.91,36,.042,.072,steel)
  const glass=new T.MeshBasicMaterial({color:0x82c9fd,transparent:true,opacity:.053,depthWrite:false})
  rect(0,.703,-7.923,36,1.16,glass)
  for(let i=-6;i<=6;i++){
    if(i===0)continue
    const x=i*3
    box(x,.71,-7.916,.043,1.27,.085,steel)
    box(x,.159,-7.906,.116,.211,.128,brass)
    if(i%2===0) {
      box(x,2.84,-7.79,.158,5.68,.195,ebony)
      box(x,2.84,-7.677,.054,5.68,.034,brass)
    }
  }

  box(0,3.35,8.13,36,6.7,.26,ebony)
  for(const s of sides){
    box(s*18.12,3.51,0,.24,7.02,16,ink)
    for(const z of [-6.44,-3.2,0,3.2,6.44]){
      box(s*17.923,2.93,z,.142,5.76,3.12,wood)
      box(s*17.812,3.2,z,.116,3.99,2.84,ebony)
      box(s*17.747,3.2,z,.042,3.85,2.71,bronze)
      box(s*17.713,3.2,z,.046,3.78,2.642,ink)
      for(const a of [-1.39,1.39])box(s*17.67,3.13,z+a,.043,4.19,.031,brass)
      if(Math.abs(z)>4)sconce(s*17.62,2.81,z,-s*π/2,1.94)
      else {
        const number=z===0?(s===1?'10':'07'):(z>0?'19':'23')
        const jersey=paint(384,480,(c,w,h)=>{
          c.scale(.75,.75)
          c.fillStyle='#161829';c.fillRect(0,0,512,640)
          c.lineWidth=3;c.strokeStyle='#af8850';c.strokeRect(12,12,488,616)
          const j=c.createLinearGradient(72,88,450,380)
          j.addColorStop(0,s===1?'#c32940':'#204ea0');j.addColorStop(.63,s===1?'#991931':'#153376');j.addColorStop(1,s===1?'#7a152a':'#152653')
          c.fillStyle=j;c.beginPath()
          for(const [a,b] of [[45,162],[134,97],[208,81],[256,116],[304,81],[378,97],[467,162],[421,253],[368,223],[381,496],[131,496],[144,223],[91,253]])c.lineTo(a,b)
          c.closePath();c.fill();c.lineWidth=8;c.strokeStyle='#dec388';c.stroke()
          text(c,number,256,337,163,'#fef5e5','bold Arial')
          text(c,'C R O W N',256,195,29,'#fef0e4','bold Arial')
          crown(c,256,559,61,'#dcb775')
          grain(c,w,h,rand,12)
        })
        label(17.64*s,3.16,z,2.49,3.11,jersey,-s*π/2)
      }
      for(const h of [.33,1.02,5.51,5.72]){
        box(s*17.72,h,z,.18,.09,3.21,brass)
      }
    }
    // Paired monumental portals divide the three rooms while preserving the central aisle.
    const x=6*s
    for(const z of [-5.43,5.43]){
      shadow(x,z,2.6,3.72)
      box(x,3.54,z,.628,7.1,1.05,wood)
      for(const d of sides){
        box(x+d*.32,3.16,z,.034,6.31,.87,ink)
        for(const a of [-.35,.35])box(x+d*.336,3.16,z+a,.022,6.23,.046,brass)
      }
      for(const [y,h,m] of [[.14,.28,ebony],[.31,.069,brass],[.64,.53,ink],[.976,.094,brass],[4.98,.16,bronze],[5.24,.35,ebony],[5.48,.1,brass],[5.57,.042,amber]])
        box(x,y,z,.697,h,1.202,m)
      sconce(x,3.08,z-Math.sign(z)*.55,z<0?0:π,1.63)
      halo(x,.033,z,4.2,3.85,0x865734,0,-π/2)
      for(const d of sides)for(const h of [5.02,5.25]){
        rod([x+d*.32,h,z],[x+d*.32,6.47,z-Math.sign(z)*2.7],.073,brass,5,.135)
      }
    }
    box(x,6.89,0,.69,.91,12,wood)
    box(x,6.39,0,.7,.113,11.9,brass)
    box(x,6.31,0,.25,.052,11.9,amber)
  }

  // The leather seats have radiused arms and backrests, with contrast piping.
  const cushion=new RoundedBoxGeometry(1,1,1,2,.108)
  function pad(x,y,z,w,h,d,m,angle=0){
    put(cushion,x,y,z,w,h,d,m,.01,angle)
  }
  function armchair(x,z,side){
    shadow(x,z,2.42,2.34)
    for(const a of sides)for(const b of sides)drum(x+a*.36,.117,z+b*.34,.045,.235,brass,1,8)
    pad(x,.265,z,1.12,.225,1.041,velvet)
    pad(x,.443,z+.059*side,.902,.197,.819,ruby)
    pad(x,.779,z-side*.385,1.08,.953,.305,velvet)
    box(x,.93,z-side*.542,.317,.136,.028,brass)
    box(x,.93,z-side*.559,.291,.103,.023,ink)
    for(const off of [-.092,0,.092])box(x+off,.93,z-side*.573,.041,.041,.012,brass,0,0,π/4)
    pad(x,.83,z-side*.241,.877,.788,.165,ruby)
    for(const j of sides){
      pad(x+j*.477,.628,z,.199,.54,1.021,velvet)
      box(x+j*.477,.857,z,.206,.044,.974,brass)
      pad(x+j*.477,.915,z,.208,.083,1.02,ruby)
      for(const y of [.783,1.024])orb(x+j*.188,y,z-side*.151,.021,brass)
    }
  }
  function sideTable(x,z){
    shadow(x,z,1.91,1.32)
    drum(x,.043,z,.322,.086,bronze)
    drum(x,.39,z,.062,.732,brass)
    drum(x,.754,z,.423,.103,brass,1,24)
    drum(x,.811,z,.397,.04,ink,1,24)
    drum(x,.893,z,.147,.129,bronze)
    drum(x,1.041,z,.031,.31,brass)
    drum(x,1.28,z,.218,.29,amber,.77)
    halo(x,1.282,z+.233,1.4,1.57,0xbe7c3d)
  }
  for(const s of sides){
    for(const x of [8.12,10.91,13.62,15.35])armchair(x*s,-6.674,-1)
    for(const x of [9.52,12.24])sideTable(x*s,-6.55)
    for(const z of [-4.52,4.52])plant(s*16.96,z,1.152)
    for(const z of [-1.74,-.61,.6,1.73]){
      shadow(16.87*s,z,2.17,2.55)
      pad(17*s,.253,z,1.133,.411,1.131,velvet)
      pad(16.87*s,.53,z,.93,.264,1.108,ruby)
      pad(17.42*s,.813,z,.319,1.091,1.122,velvet)
      pad(17.24*s,.959,z,.239,.697,1.113,ruby)
      for(const off of [-.289,.289])orb(17.125*s,.968,z+off,.024,brass)
      box(s*16.423,.425,z,.04,.026,1.072,bronze)
    }
    for(const z of [-2.34,2.34])pad(s*17,.65,z,1.075,.75,.176,velvet)
    plant(s*16.88,6.62,1.08)
    plant(s*5.03,-6.943,1)
  }
}

function clubhouse(k) {
  const {box,drum,rim,orb,label,halo,shadow,sconce,wood,rand,plant}=k
  for(const [h,w,m] of [[.188,.376,wood],[.391,.041,brass],[1.145,.053,bronze],[5.18,.44,wood],[5.15,.041,brass],[5.45,.076,amber],[6.14,.31,wood]])box(0,h,7.818,36,w,.364,m)
  for(let j=-4;j<=4;j++){
    const x=j*4
    box(x,2.636,7.818,.536,5.18,.29,wood)
    for(const a of sides)box(x+.239*a,2.68,7.631,.028,5.21,.039,brass)
    if(j!==0&&Math.abs(j)!==3)sconce(x,2.745,7.49,π,1.344)
  }
  box(0,2.635,7.599,7.2,4.672,.398,ink)
  for(const i of sides){
    const x=i*1.247
    box(x,1.742,7.339,2.422,3.475,.17,wood)
    box(x,1.73,7.225,2.178,3.146,.093,ebony)
    box(x,1.73,7.166,2.076,3.024,.038,bronze)
    box(x,1.73,7.116,1.96,2.912,.085,wood)
    for(let j=-4;j<=4;j++)box(x+j*.195,1.73,7.053,.053,2.76,.054,bronze)
    drum(.26*i,1.39,6.911,.045,.856,brass)
    for(const y of [1.051,1.729])box(i*.256,y,6.998,.058,.062,.209,brass)
    sconce(i*3.061,2.144,7.237,π,1.706)
    plant(i*4.714,6.687,1.251)
  }
  label(0,4.12,7.341,5.35,1.338,paint(1024,256,banner),π)
  for(const i of sides) {
    const x=12*i
    box(x,2.566,7.701,7.34,4.8,.501,wood)
    box(x,2.647,7.42,7.093,4.411,.14,ebony)
    for(const off of [-3.482,-1.734,0,1.734,3.482]){
      box(x+off,2.85,7.218,.101,3.99,.47,wood)
      box(x+off,2.85,6.974,.042,3.99,.039,brass)
    }
    for(const h of [1.12,2.31,3.51,4.73]){
      box(x,h,7.233,7.222,.11,.53,wood)
      box(x,h-.076,7.116,7.114,.039,.066,amber)
      box(x,h,6.96,7.302,.028,.057,brass)
      halo(x,h-.098,6.89,11,.95,0x845435)
    }
    box(x,.59,6.8,7.44,1.166,1.277,wood)
    shadow(x,6.716,10.32,2.69)
    for(let j=-15;j<=15;j++)box(x+j*.233,.571,6.154,.176,.924,.063,ink)
    box(x,1.17,6.719,7.518,.144,1.46,ebony)
    for(const y of [.152,1.046,1.143])box(x,y,6.028,7.5,.059,.12,brass)
    box(x,1.053,6.12,7.435,.065,.12,amber)
  }
  // West bar of cut-glass decanters, bottles, metal caps and contrasting labels.
  for(let j=0;j<3;j++)for(let n=0;n<4;n++)for(let i=0;i<6;i++){
    const x=-15.126+n*1.74+i*.207+rand()*.054,y=1.215+j*1.191,z=7.192
    const col=['+457a61','+964226','+687e9c','+713245','+397d70'][Math.floor(rand()*5)]
    const h=.247+rand()*.206,r=.061+rand()*.022
    drum(x,y+h/2,z,r,h,col,1,7)
    drum(x,y+h*.56,z,r+.005,h*.438,i%2?cream:brass,1,7)
    drum(x,y+h+.051,z,r,.106,col,.414,7)
    drum(x,y+h+.136,z,r*.414,.112,col,1,7)
    drum(x,y+h+.21,z,r*.475,.046,brass,1,7)
  }
  for(const x of [-14.87,-9.2]) {
    drum(x,1.288,6.485,.345,.046,brass,1,24)
    for(let j=-1;j<2;j++) {
      const u=x+.168*j
      drum(u,1.337,6.464,.082,.051,steel)
      drum(u,1.399,6.464,.017,.131,brass)
      drum(u,1.549,6.464,.045,.18,steel,1.72)
    }
  }
  // East trophy cases with turned stems and swept handles.
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=9.386+i*1.74,y=1.24+j*1.183,z=7.135
    const m=(i+j)%3?brass:steel
    box(x,y+.081,z,.676,.141,.368,wood)
    box(x,y+.082,z-.192,.39,.097,.025,brass)
    drum(x,y+.209,z,.156,.168,m,.45)
    drum(x,y+.415,z,.055,.29,m,1.33)
    if((i+j)%4===0) {
      orb(x,y+.704,z,.267,m)
      rim(x,y+.694,z,.282,.018,bronze,0,.22)
    } else {
      drum(x,y+.681,z,.103,.391,m,2.63)
      drum(x,y+.892,z,.284,.048,m)
      drum(x,y+.923,z,.25,.021,bronze)
      for(const s of sides)rim(x+s*.264,y+.733,z,.126,.021,m,0,0,0,τ,14)
    }
  }
}

export function build(scene) {
  const k=club(scene,false)
  bowl(k); lounge(k); clubhouse(k)
  k.finish()
}
