import * as T from 'three'
import {manhattan} from './lobbySky.js'
import {PI,tau,noise,radial,path,oval,surface,sides} from '../mystery/world/noirKit.js'

const {cos,sin}=Math
export function finishes(k) {
  const {phong,rnd,choose}=k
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
    c.fillStyle='#352820';c.font='italic 36px Georgia';c.textAlign='center';c.fillText('After Midnight',256,64)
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
  const velvet=phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#e4d5d0';c.fillRect(0,0,w,h)
    noise(c,w,h,rnd,34,true)
  },true),13,0x1a090b,{side:T.DoubleSide})
  return {parquet,paper,rug,score,sign,velvet,...manhattan(k),...decor(k)}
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



function decor(k){
  const {phong,unlit,rnd}=k
  const border=(c,w,h,col)=>{
    c.strokeStyle=col
    for(const a of [6,13,16]){
      c.lineWidth=a===6?5:1
      c.strokeRect(a,a,w-2*a,h-2*a)
    }
  }
  function crown(c,x,y,r,ink,field){
    c.save();c.translate(x,y);c.scale(r/100,r/100)
    for(let j=-10;j<=10;j++){
      const a=j*PI/20
      path(c,[[0,0],[98*sin(a-.046),-98*cos(a-.046)],[98*sin(a+.046),-98*cos(a+.046)]],ink)
    }
    oval(c,0,0,63,63,field)
    for(const r of [54,62]){
      c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    c.textAlign='center';c.fillStyle=ink;c.font='68px Georgia';c.fillText('M',0,23)
    c.restore()
  }
  const tile=phong(surface(768,768,(c,w,h)=>{
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*192,y=j*192
      c.fillStyle=(i+j)%2?'#203840':'#d2c6ac';c.fillRect(x,y,192,192)
      c.strokeStyle='#151b1e';c.strokeRect(x,y,192,192)
      c.strokeStyle='#efccb35a';c.strokeRect(x+3,y+3,186,186)
      for(const s of sides)for(const t of sides){
        const u=x+96+s*96,v=y+96+t*96
        path(c,[[u,v],[u-s*13,v],[u,v-t*13]],'#b69b6d')
      }
      for(let a=0;a<22;a++){
        let x0=x+rnd()*192,points=[]
        for(let yy=y;yy<=y+192;yy+=4){
          x0+=(rnd()-.31)*11
          points.push([Math.min(x+192,Math.max(x,x0)),yy])
        }
        path(c,points,null,a%2?'#fcf3cc2b':'#1d1c1b21',rnd()*2.3)
      }
    }
    noise(c,w,h,rnd,16)
  },true),68,0x807064)
  const seal=phong(surface(768,768,(c,w,h)=>{
    c.translate(384,384)
    const gold='#f4d193',black='#162c35'
    for(const [r,ink] of [[384,black],[377,gold],[371,black],[357,gold],[350,black],[302,gold],[298,black],[234,'#21505a']])oval(c,0,0,r,r,ink)
    for(let j=0;j<32;j++){
      c.rotate(tau/32)
      path(c,[[-31,-313],[0,-344],[31,-313],[0,-324]],gold)
      path(c,[[0,0],[-31,-83],[0,j%4===0?-297:j%2?-194:-245],[28,-88]],gold)
      path(c,[[0,0],[0,j%4===0?-297:j%2?-194:-245],[28,-88]],'#966032')
    }
    oval(c,0,0,94,94,gold);oval(c,0,0,89,89,black)
    crown(c,0,14,84,gold,black);noise(c,w,h,rnd,21)
  }),45,0x534638)
  const marquee=unlit(surface(1536,256,(c,w,h)=>{
    const ink='#ffda90',bg='#112225'
    c.fillStyle=bg;c.fillRect(0,0,w,h);border(c,w,h,'#c89050')
    c.textAlign='center';c.fillStyle=ink;c.shadowColor='#fa9039';c.shadowBlur=16
    c.font='bold 38px Georgia';c.fillText('H   O   T   E   L',768,74)
    c.font='128px Georgia';c.fillText('M E R I D I A N',768,205,1120)
    for(const x of [141,1395])crown(c,x,145,90,ink,bg)
    for(const s of sides)for(let j=0;j<3;j++)c.fillRect(768+s*146,46+j*8,s*(295-j*57),2)
    noise(c,w,h,rnd,12)
  }))
  const murals=['#18464a','#6a2326','#142e47'].map((field,i)=>phong(surface(512,832,(c,w,h)=>{
    const ink=['#f9ca75','#fed383','#ffdfa3'][i]
    c.fillStyle=field;c.fillRect(0,0,w,h);border(c,w,h,ink)
    c.save();c.beginPath();c.rect(26,26,460,780);c.clip()
    for(let j=-15;j<15;j++){
      const a=j*.128
      path(c,[[256,390],[256+640*sin(a),390-640*cos(a)],[256+640*sin(a+.055),390-640*cos(a+.055)]],'#ecb75738')
    }
    oval(c,256,367,175,175,ink)
    for(let a=-5;a<=5;a++){
      const x=256+a*50,y=a===0?214:322+rnd()*187
      for(let m=0;m<3;m++){
        const t=12+m*11
        c.fillStyle='#152029';c.fillRect(x-t,y+m*40,t*2,500)
        c.fillStyle='#b88952';c.fillRect(x-t,y+m*40,4,500)
      }
      c.fillRect(x-2,y-61,4,65)
      for(let b=0;b<10;b++)for(let m=-1;m<=1;m++)if(rnd()>.32)c.fillRect(x+m*13,y+49+b*21,5,10)
    }
    for(const s of sides){
      c.save();c.translate(256,630);c.scale(s,1)
      for(let j=0;j<10;j++)path(c,[[0,24+j*12],[46+j*5+12,2+j*9],[245,-152+j*17],[245,-171+j*17]],j%2?ink:'#9f6f3d')
      c.restore()
    }
    crown(c,256,636,116,ink,field)
    c.fillStyle=ink;c.textAlign='center';c.font='bold 25px Georgia';c.fillText(['M A N H A T T A N','P A R K   A V E N U E','N E W   Y O R K'][i],256,774)
    c.restore();noise(c,w,h,rnd,42)
  }),22))
  const lift=phong(surface(512,832,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    ;['#6b3c1d','#d19a49','#92612f','#e0ad62','#8f5522'].forEach((v,i)=>g.addColorStop(i/4,v))
    c.fillStyle=g;c.fillRect(0,0,w,h);border(c,w,h,'#321e19')
    for(let i=0;i<760;i++){
      c.fillStyle=i%2?'#ffefc31f':'#33170919';c.fillRect(rnd()*w,0,1,h)
    }
    for(const s of sides){
      c.save();c.translate(256,0);c.scale(s,1)
      for(let i=0;i<9;i++){
        const x=25+i*24
        path(c,[[x,793],[x,598+i*16],[10,413],[x,213-i*18],[x,32]],null,'#4d2f1e',5)
        path(c,[[x+4,793],[x+4,598+i*16],[14,413],[x+4,213-i*18],[x+4,32]],null,'#ffd88a',2)
      }
      c.restore()
    }
    crown(c,256,443,152,'#ffde96','#513222')
    c.fillStyle='#100d0a';c.fillRect(254,0,4,h);noise(c,w,h,rnd,18)
  }),54,0xa7783c)
  const dial=unlit(surface(512,256,(c,w,h)=>{
    c.fillStyle='#201719';c.fillRect(0,0,w,h)
    for(const [r,ink] of [[235,'#e2b572'],[229,'#36241d'],[222,'#eed094'],[141,'#4f3425'],[132,'#241c19']])oval(c,256,252,r,r,ink)
    c.textAlign='center';c.font='bold 36px Georgia'
    for(let i=0;i<9;i++){
      const a=(i-4)*.337
      c.fillStyle='#261c1a';c.fillText(i===0?'L':String(i+1),256+182*sin(a),264-182*cos(a))
    }
    path(c,[[251,245],[77,208],[261,227]],'#b51618','#401010',3)
    oval(c,256,243,22,22,'#a87531')
  }))
  return {tile,seal,marquee,murals,lift,dial}
}
