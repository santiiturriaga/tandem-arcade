import * as T from 'three'
import {PI,tau,noise,radial,path,oval,surface,sides} from '../mystery/world/noirKit.js'

const {cos,sin}=Math
export function finishes(k) {
  const {phong,unlit,rnd,choose}=k
  // Each parquet board has its own grain and bevel, including the boards
  // crossing the texture boundary.
  const parquet=phong(surface(1024,1024,(c,w,h)=>{
    c.fillStyle='#29160f';c.fillRect(0,0,w,h)
    const colors=['#8c5136','#9a5d40','#82452b','#985536','#965335','#8c5132','#a6643d','#834326']
    for(let j=-4;j<21;j++)for(let i=-1;i<5;i++){
      for(const side of sides) {
        c.save();c.translate((8*i-j)*64,j*64)
        if(side>0){c.translate(4*64,0);c.rotate(PI/2);c.translate(0,-64)}
        c.fillStyle=choose(colors);c.fillRect(1,1,254,62)
        c.fillStyle='#ffc28166';c.fillRect(1,1,254,2);c.fillRect(1,1,2,62)
        c.fillStyle='#1c0f1077';c.fillRect(1,61,254,2);c.fillRect(253,1,2,62)
        for(let n=0;n<54;n++){
          const y=1+rnd()*61,x=rnd()*250
          oval(c,x,y,5+rnd()*97,.1+rnd()*.9,rnd()>.3?'#3b171224':'#ffbf7e25',rnd()*.017-.009)
        }
        c.restore()
      }
    }
    noise(c,w,h,rnd,16)
  },true),33,0x45352c)
  const paper=phong(surface(256,384,(c,w,h)=>{
    c.fillStyle='#c7c0ad';c.fillRect(0,0,w,h)
    for(let i=0;i<1000;i++)oval(c,rnd()*w,rnd()*h,3+rnd()*35,1+rnd()*20,rnd()>.5?'#22160904':'#fffbc906')
    for(let j=-1;j<=4;j++)for(let i=-1;i<=2;i++){
      c.save();c.translate(128*i+64*(j&1),96*j)
      for(let n=-5;n<=5;n++) {
        const a=n*.218
        path(c,[[0,52],[sin(a)*50,37-cos(a)*59],[sin(a)*60,29-cos(a)*66]],null,'#6e513a82',1.65)
        oval(c,sin(a)*60,29-cos(a)*66,3,7,'#fff5cf85',a)
      }
      path(c,[[-64,-45],[0,53],[64,-45]],null,'#fcdeb9a8',2.3)
      c.restore()
    }
    noise(c,w,h,rnd,23,true)
  },true),5,0x090605)
  const rug=phong(surface(768,1024,(c,w,h)=>{
    c.fillStyle='#822635';c.fillRect(0,0,w,h)
    function rosette(x,y,r,n){
      c.save();c.translate(x,y)
      for(let i=0;i<n;i++){
        c.rotate(tau/n)
        path(c,[[0,0],[r*.23,r*.59],[0,r],[-r*.23,r*.59]],'#532030','#ce985d',r*.026)
        oval(c,0,r*.56,r*.07,r*.13,'#b77d50')
      }
      oval(c,0,0,r*.3,r*.3,'#d5aa6d');oval(c,0,0,r*.21,r*.21,'#375055')
      c.restore()
    }
    for(let j=0;j<15;j++)for(let i=0;i<11;i++)rosette(64+i*64,64+j*64,(i+j)%2?14:28,4)
    for(const [p,l,a] of [[9,18,'#331b24'],[12,3,'#dea969'],[22,6,'#ca9052'],[47,40,'#253f3f'],[71,4,'#d1a865'],[79,3,'#feb763'],[89,4,'#bf7757']]){
      c.strokeStyle=a;c.lineWidth=l;c.strokeRect(p,p,w-2*p,h-2*p)
    }
    for(let y=48;y<=h-48;y+=32)for(const x of [48,w-48])rosette(x,y,18,6)
    for(let x=80;x<=w-80;x+=32)for(const y of [48,h-48])rosette(x,y,18,6)
    for(const s of sides)for(const t of sides)rosette(384+s*220,512+t*342,70,8)
    rosette(384,512,239,12);rosette(384,512,142,8)
    noise(c,w,h,rnd,42,true)
  }),4,0x080407)
  const score=phong(surface(512,640,(c,w,h)=>{
    c.fillStyle='#efddb4';c.fillRect(0,0,w,h)
    c.fillStyle='#352820';c.font='italic 36px Georgia';c.textAlign='center';c.fillText('Requiem',256,64)
    for(let j=0;j<9;j++){
      const y=112+56*j
      for(let i=0;i<5;i++)c.fillRect(42,y+5*i,424,1)
      for(let i=0;i<23;i++){
        const x=55+18*i,v=y+rnd()*25
        if(i%6===0)c.fillRect(x-6,y,1.5,21)
        oval(c,x,v,4,3,'#211b13',-.45);c.fillRect(x+3,v-18,1.5,18)
      }
    }
    noise(c,w,h,rnd,21)
  }),6)
  const signs=new Map()
  function sign(text,ratio=6,back='#102524',ink='#ffdd97',font='Georgia') {
    if(signs.has(text))return signs.get(text)
    const m=phong(surface(768,Math.ceil(768/ratio),(c,w,h)=>{
      c.fillStyle=back;c.fillRect(0,0,w,h)
      c.strokeStyle=ink;c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
      for(const n of [5,10])c.strokeRect(n,n,w-n*2,h-n*2)
      c.font='bold '+Math.round(h*.48)+'px '+font
      c.fillText(text,w/2,h*.54,w-53)
      noise(c,w,h,rnd,12)
    }),20)
    signs.set(text,m)
    return m
  }
  const pane=unlit(surface(768,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    ;['#1b2c47','#557b9d','#aeced8','#628499','#0a202d'].forEach((s,i)=>g.addColorStop([0,.38,.602,.616,1][i],s))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    radial(c,490,294,280,[[0,'#efffedbd'],[1,'#92b5ed00']]);oval(c,490,294,66,66,'#e4f4ef')
    for(let i=0;i<900;i++){
      const x=rnd()*w,y=rnd()*550
      oval(c,x,y,23+rnd()*164,rnd()*17,cos(y*.041+sin(x*.008))>0?'#13294011':'#a2d0e405',-.11)
    }
    for(let i=0;i<3;i++){
      const a=[[0,645+i*11]]
      let dy=0
      for(let x=0;x<=w;x+=4){
        dy=dy*.88+rnd()*12-6
        a.push([x,616+i*12-(1-x/w)*(100+i*15)+48*sin(x*.011+i)+dy])
      }
      path(c,[...a,[768,665],[0,665]],['#50748a','#2f5066','#1b3749'][i])
    }
    path(c,[[128,527],[137,404],[155,404],[171,527]],'#698392')
    path(c,[[141,403],[154,403],[170,523],[148,527]],'#344b5a')
    path(c,[[121,406],[121,397],[129,397],[129,375],[122,375],[146,352],[171,375],[163,375],[163,397],[171,397],[171,406]],'#172c40')
    c.fillStyle='#ffdc91';c.fillRect(136,378,21,17);radial(c,145,386,58,[[0,'#ffe5a2bc'],[1,'#fac37900']])
    for(let i=0;i<2600;i++){
      const x=rnd()*w,y=659+rnd()*370
      oval(c,x,y,rnd()*47,rnd()*3,Math.abs(490-x)<rnd()*183?'#c6e4ec44':rnd()<.6?'#06162f41':'#99bbc32d',-.05)
    }
    for(let i=0;i<2000;i++){
      const x=rnd()*w,y=rnd()*h,r=.6+rnd()**3*3
      oval(c,x,y,r,r*1.54,'#15243466');oval(c,x+.4,y+1,r*.62,r*.65,'#d8fafc77')
      if(i%5===0)path(c,[[x,y],[x-2,y-12],[x+2,y-23-rnd()*67]],null,'#f5fcff33',r*.5)
    }
    noise(c,w,h,rnd,14)
  }))
  const rain=unlit(surface(512,512,(c,w,h)=>{
    for(let i=0;i<210;i++){
      const x=rnd()*w,y=rnd()*h
      path(c,[[x,y],[x+5,y-7-rnd()*21]],null,'#b0dffc66',rnd()*1.6)
    }
  },true),{transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.65})
  const velvet=phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#e4d5d0';c.fillRect(0,0,w,h)
    noise(c,w,h,rnd,34,true)
  },true),13,0x1a090b,{side:T.DoubleSide})
  return {parquet,paper,rug,score,sign,pane,rain,velvet}
}

// The cloth narrows around the tieback, then falls back into deep pleats.
export function curtain(k,x,z,s,width,high,low,color){
  const {velvet,add,matrix,rod,gold,pipe}=k
  const nx=40,ny=16
  const geo=new T.PlaneGeometry(1,1,nx,ny),p=geo.attributes.position
  const point=(u,v)=>{
    const a=tau*(5*u+.13*sin(3*v+u)),b=Math.abs((v-.39)/.61)**.68
    return [x+s*width*(u+.52*(1-b)*(1-u)),low+v*(high-low)+.055*cos(a)*(1-v),z+.067*cos(a)+.091*sin(u*PI)+.03*sin(v*6)]
  }
  for(let i=0;i<p.count;i++)p.setXYZ(i,...point(i%(nx+1)/nx,1-Math.floor(i/(nx+1))/ny))
  geo.computeVertexNormals();add(geo,matrix(0,0,0,1,1,1),color,velvet,3,7)
  pipe(Array.from({length:14},(_,i)=>point(.02,i/13)),.014,0xe2a04a,gold,20)
  const y=low+.39*(high-low)
  for(const dy of [0,.045])rod([x+s*width*.48,y+dy,z+.13],[x+s*width,y+dy+.065,z+.13],.024,0xdca457,gold)
}


// Limited ink posters made for four of the academy's annual concert series.
export function playbills(k) {
  const variants=[
    ['#1b3b43','#f1cf9b','#c35136','#182631','D U E T','NELL  •  THE PIANO ROOM'],
    ['#542632','#eed296','#b37e49','#212626','F U G U E','THE NORTH PIER QUARTET'],
    ['#172741','#e3c79c','#9e4146','#1e4954','N O C T U R N E','MIDNIGHT CONCERT SERIES'],
    ['#c9a46a','#242d35','#923830','#163946','R A D I O','SUNDAY MATINÉE  •  810 KC']
  ]
  return variants.map(([bg,ink,accent,shadow,title,line],i)=>k.phong(surface(512,768,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle=ink
    for(const o of [13,17,25]){
      c.lineWidth=o===17?3:1;c.strokeRect(o,o,w-2*o,h-2*o)
    }
    c.fillStyle=ink;c.textAlign='center';c.font='bold 24px Georgia'
    c.fillText('H A R R O W   S O U N D',256,84,403)
    c.fillRect(52,108,408,2);c.fillRect(63,115,386,1)
    c.save();c.beginPath();c.rect(47,140,418,409);c.clip()
    for(let j=0;j<28;j++){
      const a=j*tau/28
      path(c,[[256,335],[256+501*cos(a),335+501*sin(a)],[256+501*cos(a+.067),335+501*sin(a+.067)]],i===3?'#9f6b38':'#edf0cf11')
    }
    oval(c,256,318,156,156,accent)
    if(i===0){
      for(const s of sides){
        c.save();c.translate(256,315);c.scale(s,1)
        path(c,[[-7,260],[173,260],[105,-165],[7,-165]],shadow)
        for(let j=0;j<17;j++){
          const y=-159+j*25,w=103+j*3.7
          path(c,[[9,y],[w,y],[w+3,y+22],[9,y+22]],ink)
          if(![1,4].includes(j%7))path(c,[[61,y+15],[w,y+15],[w+4,y+28],[61,y+28]],bg)
        }
        c.restore()
      }
      path(c,[[251,138],[271,138],[268,549],[236,549]],shadow)
    }else if(i===1){
      c.save();c.translate(256,352);c.rotate(.27)
      for(const s of sides){
        c.save();c.scale(s,1);c.fillStyle=ink
        c.beginPath();c.moveTo(-1,184);c.bezierCurveTo(90,189,164,81,77,35)
        c.bezierCurveTo(42,22,50,-49,79,-38);c.bezierCurveTo(113,-99,71,-149,-1,-148);c.fill()
        c.strokeStyle=shadow;c.lineWidth=8
        c.beginPath();c.moveTo(30,76);c.bezierCurveTo(71,77,14,-6,53,-9);c.stroke()
        c.restore()
      }
      path(c,[[-13,-242],[13,-242],[30,-34],[-30,-34]],shadow)
      path(c,[[-23,64],[23,64],[7,186],[-7,186]],shadow)
      for(let j=-1;j<=1;j++)path(c,[[j*7,-241],[j*8,176]],null,accent,2)
      c.restore()
    }else if(i===2){
      oval(c,256,321,123,123,ink)
      for(let j=0;j<62;j++){
        const x=j*8,y=350+25*cos(x*.025)+17*sin(x*.037)
        c.fillStyle=shadow;c.fillRect(x,y,8,267)
        if(j%2)path(c,[[x-21,y+10],[x,y-42-k.rnd()*59],[x+19,y+10]],shadow)
      }
      path(c,[[31,434],[171,415],[395,438],[466,403],[466,552],[31,552]],bg)
      for(let j=0;j<57;j++)oval(c,232+k.rnd()*127,453+k.rnd()*101,k.rnd()*43,2,accent)
      path(c,[[134,427],[172,389],[172,427]],ink)
    }else{
      for(const s of sides)for(let j=0;j<4;j++){
        c.strokeStyle=ink;c.lineWidth=7
        c.beginPath();c.arc(256,302,99+j*26,(s<0?PI:0)-.62,(s<0?PI:0)+.62);c.stroke()
      }
      c.fillStyle=shadow;c.fillRect(243,366,26,132)
      oval(c,256,502,84,11,ink)
      c.fillStyle=ink;c.beginPath();c.roundRect(185,188,142,239,64);c.fill()
      for(let j=0;j<10;j++)for(const s of sides){
        c.fillStyle=accent;c.fillRect(256+11*s,228+17*j,47*s,8)
      }
    }
    c.restore()
    c.fillStyle=ink;c.font='bold 65px Georgia';c.fillText(title,256,627,419)
    c.font='bold 22px Georgia';c.fillText(line,256,679,397)
    for(const s of sides)path(c,[[248+s*4,711],[256+s*17,704],[256+s*145,711],[256+s*17,718]],accent)
    noise(c,w,h,k.rnd,30,true)
  }),7,0x110e08))
}

export function stormCoast(k){
  const {rnd}=k
  return k.unlit(surface(768,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    ;['#1f2d44','#425872','#98b7c5','#527087','#0e2434'].forEach((s,i)=>g.addColorStop([0,.37,.609,.623,1][i],s))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<780;i++){
      const x=rnd()*w,y=rnd()*590
      oval(c,x,y,45+rnd()*172,4+rnd()*27,sin(y*.025+sin(x*.012))>0?'#09183113':'#8bbdca0c',-.116)
    }
    for(let i=0;i<3;i++){
      const p=[[0,662]]
      let d=0
      for(let x=0;x<=768;x+=5){
        d=d*.851+rnd()*17-8
        p.push([x,621+i*15-(x/w)**2*121+43*sin(x*.014+i*1.093)+d])
      }
      path(c,[...p,[768,665],[0,665]],['#557488','#365569','#213c4b'][i])
    }
    for(let j=0;j<27;j++){
      const x=349+rnd()*376
      oval(c,x,646+rnd()*13,1+rnd()*2,1+rnd(),j%2?'#f5c787':'#c7b19e')
    }
    for(let i=0;i<2200;i++){
      const x=rnd()*w,y=660+rnd()*380
      oval(c,x,y,rnd()*58,rnd()*4,rnd()<.66?'#04213641':'#b9d3da39',-.062)
    }
    for(let i=0;i<49;i++){
      const x=410+rnd()*400,y=941-rnd()*(x-312)*.557
      path(c,[[x-67,1024],[x-13,y],[x+83,1024]],'#071722')
      for(let j=0;j<13;j++){
        const b=y+j*13
        path(c,[[x-45-j*4,b+70],[x-12,b],[x+j*5+26,b+65]],'#071722')
      }
    }
    for(let i=0;i<1700;i++){
      const x=rnd()*w,y=rnd()*h,r=.6+rnd()**3*3
      oval(c,x,y,r,r*1.64,'#15243466');oval(c,x+.4,y+1,r*.64,r*.69,'#d8fafc77')
      if(i%7===0)path(c,[[x,y],[x-2,y-12],[x+2,y-23-rnd()*67]],null,'#f5fcff33',r*.5)
    }
    noise(c,w,h,rnd,18)
  }))
}
