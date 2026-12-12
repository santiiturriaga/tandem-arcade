import * as T from 'three'
import {rng,TAU,rect,circle,line} from '../../lib/kit.js'

// The prints and stationery are made at twice their size on the desk.
// Preserve the original canvas so that a new case can reuse the GPU texture.
export function surface(w,h,paint,scale=1){
  const canvas=document.createElement('canvas')
  canvas.width=w*scale;canvas.height=h*scale
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  if(paint)paint(c,rng(3981))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function grain(c,r,amount){
  const {width:w,height:h}=c.canvas,p=c.getImageData(0,0,w,h),d=p.data
  for(let i=0;i<d.length;i+=4){
    const t=(r()-.5)*amount
    d[i]+=t;d[i+1]+=t;d[i+2]+=t
  }
  c.putImageData(p,0,0)
}
const ink='#36271f',wine='#8a2b20'
function lettering(c,text,x,y,font,color=ink,align='center',max=450){
  c.fillStyle=color;c.font=font;c.textAlign=align
  c.fillText(text,x,y,max)
}
function wash(c,w,h,base){
  rect(c,0,0,w,h,base)
  for(const [x,y] of [[0,h],[0,0],[w,0],[w,h]]){
    const g=c.createRadialGradient(x,y,0,x,y,h*.65)
    g.addColorStop(0,'#ac581a73');g.addColorStop(.16,'#9b511024');g.addColorStop(1,'#a76b3100')
    rect(c,0,0,w,h,g)
  }
}
export function walnut(c,r){
  for(let y=0;y<960;y+=240){
    rect(c,0,y,1536,240,['#844428','#793c24','#874326','#8e4828'][y/240])
    c.save();c.beginPath();c.rect(0,y,1536,240);c.clip()
    const drift=r()*8
    for(let j=0;j<1650;j++){
      const v=y-40+r()*320,x=r()*1900-500,w=180+r()*1000
      const warp=(x)=>Math.sin(v*.041+drift+Math.sin(x*.0072)*.54+x*.002)*14+6*Math.sin(.52*drift+v*.14-x*.0043)+2*Math.sin(drift+v*.036+x*.013)
      c.beginPath()
      for(let i=x;i<x+w;i+=17)c.lineTo(i,v+warp(i)+r()*.65)
      c.strokeStyle=r()<.48?'#2e110a30':'#f6b05c22';c.lineWidth=.2+r()**4*2.4;c.stroke()
    }
    for(let i=0;i<3500;i++){
      const x=r()*1536,k=y+r()*240
      line(c,x,k,x+2+r()*34,k+r()*1.4,i%2?'#f9cb9d23':'#2d0d071b',.56)
    }
    rect(c,0,y,1536,3,'#36180c');rect(c,0,y+3,1536,1.4,'#c9804b')
    c.restore()
  }
  grain(c,r,17)
}
export function leather(c,r){
  rect(c,0,0,610,545,'#164242')
  for(let j=0;j<31000;j++){
    const x=r()*610,y=r()*545
    line(c,x,y,x+r()*3-1.5,y+r()*3,j%2?'#32504b':'#0c302f',.65)
  }
  const gold='#d5a260'
  for(const i of [1,4,12,20,23]){
    c.strokeStyle=i<8?'#0e2526':gold;c.lineWidth=i===12?1.7:.7
    c.beginPath();c.roundRect(i,i,610-2*i,545-2*i,9);c.stroke()
  }
  c.setLineDash([5,3]);c.strokeStyle='#a98154';c.lineWidth=.7
  c.strokeRect(7,7,596,531);c.setLineDash([])
  for(const x of [0,610])for(const y of [0,545]){
    c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1)
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(24,102-i*15);c.lineTo(30+i*4,63-i*7)
      c.lineTo(63-i*7,30+i*4);c.lineTo(102-i*15,24);c.stroke()
    }
    c.translate(33,33);c.rotate(Math.PI/4)
    c.strokeRect(-6,-6,12,12);rect(c,-3,-3,6,6,gold)
    c.restore()
  }
  grain(c,r,23)
}
export function labSheet(c,r){
  wash(c,375,490,'#e4c897')
  lettering(c,'CENTRAL   RECORDS',187,51,'bold 23px Georgia')
  lettering(c,'D E P A R T M E N T    O F    I N Q U I R Y',187,69,'9px Georgia')
  c.strokeStyle=ink;c.strokeRect(21,82,333,373)
  line(c,24,84,351,84,ink)
  for(const x of [60,260,304])line(c,x,86,x,455,'#835541',.9)
  const words=['Filed','Registered','Logged','Entry','Exhibit']
  for(let i=0;i<18;i++){
    const y=100+i*20
    line(c,21,y+3,354,y+3,'#542c1f66',.8)
    lettering(c,String(90+i),42,y,'italic 13px Georgia')
    lettering(c,words[i%5],72,y,'italic 13px Georgia','#4a3326','left')
    lettering(c,(r()*120).toFixed(2),282,y,'italic 12px Georgia')
    lettering(c,'№ '+String((r()*50000|0)+3000),173,y,'italic 12px Georgia','#40343a','left')
  }
  grain(c,r,20)
}

// Falloff of the desk lamp and twilight through the slatted window. This
// layer sits between the table props and the object being held to the light.
export function twilight(c,r){
  const p=c.createImageData(512,320)
  for(let j=0;j<320;j++)for(let i=0;i<512;i++){
    const x=i*3-512,y=j*3-480
    const distance=Math.hypot(x*.85+137,y+181)
    const slat=Math.sin(.085*(y-.54*x)+.1)
    const light=Math.exp(-distance*distance/207000)
    const stripe=.17*Math.min(1,Math.max(0,slat*1.2+.13))
    const k=(i+j*512)*4
    p.data[k]=4+13*light
    p.data[k+1]=6+6*light
    p.data[k+2]=16
    p.data[k+3]=Math.min(232,244-218*light-255*stripe+(r()-.5)*4)
  }
  c.putImageData(p,0,0)
}

// Softbox, shutter slats and a cool window captured in a polished sphere.
// A matcap keeps all the chasing reflective without an environment render.
export function studio(c){
  const p=c.createImageData(256,256)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const x=(i-128)/128,y=(128-j)/128,z=Math.sqrt(Math.max(0,1-x*x-y*y))
    const u=2*x*z,v=2*y*z,h=v+.55*u
    const band=(a,k)=>Math.exp(-((a*a)*k))
    const lum=74+70*z+33*v+89*band(h-.16,56)-102*band(h+.18,48)
      +92*band(h+.47,190)-47*band(h+.62,125)+74*band(h-.88,130)
    const window=band(u+.56,24)*band(v-.46,7)*118+band(u-.89,76)*74
    const warmth=band(u+.75,11)*band(v+.28,28)*63
    const k=(i+j*256)*4
    p.data[k]=lum+window+warmth
    p.data[k+1]=lum+window*1.34+warmth*.47
    p.data[k+2]=lum*1.06+window*1.49+warmth*.12
    p.data[k+3]=255
  }
  c.putImageData(p,0,0)
}
export function tarnish(c,r){
  rect(c,0,0,512,512,'#ececec')
  for(let i=0;i<1200;i++){
    const x=r()*512,y=r()*512,h=r()**4*46+1
    const g=c.createRadialGradient(x,y,0,x,y,h)
    g.addColorStop(0,i%2?'#24241c22':'#ffffff66');g.addColorStop(1,'#4e3b2a00')
    rect(c,x-h,y-h,h*2,h*2,g)
  }
  for(let i=0;i<11000;i++){
    const x=r()*512,y=r()*512,a=i%6?-.19:r()*TAU,len=1+r()**4*28
    line(c,x,y,x+Math.cos(a)*len,y+Math.sin(a)*len,i%3?'#3d2a191f':'#fffdf899',.25+r()*.37)
  }
  grain(c,r,31)
}
export function print(c,r){
  wash(c,454,495,'#fff8e3')
  rect(c,16,16,422,420,'#10141a')
  c.save();c.translate(227,226)
  const g=c.createRadialGradient(-27,-34,15,0,0,219)
  g.addColorStop(0,'#535960');g.addColorStop(.84,'#25292e');g.addColorStop(.96,'#171b21')
  rect(c,-205,-205,410,410,g)
  for(let i=0;i<180;i++){
    c.rotate(TAU/180)
    line(c,0,192,0,i%5?195:200,'#e6ebeea6',1)
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    line(c,s*193,t*193,s*174,t*193,'#e9ebdf91',1)
    line(c,s*193,t*193,s*193,t*174,'#e9ebdf91',1)
  }
  for(let i=0;i<3200;i++){
    const x=r()*414-207,y=r()*414-207
    line(c,x,y,x+r(),y+r()*3,'#fffee445',r())
  }
  c.restore()
  lettering(c,'OPTICAL   SECTION',25,461,'bold 12px Georgia',ink,'left')
  lettering(c,'ENLARGEMENT   /   8×',25,478,'11px "Courier New"',ink,'left')
  lettering(c,'Plate  II',425,474,'italic 26px Georgia','#262f38','right')
  grain(c,r,23)
}

// These lines follow the relief in local coordinates, like an engraved plate.
export function hatching(c,r,oak){
  rect(c,0,0,460,460,'#f8f5e9')
  c.save();c.translate(230,230);c.scale(1,-1)
  const curve=(x,y,a,b,v,w,color,width)=>{
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,v,w)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  if(oak){
    for(const s of [-1,1]){
      for(const [x,y,k] of [[32,158,95],[72,99,45],[95,23,-31],[80,-56,-87],[50,-113,-119]]){
        for(let i=1;i<=15;i++){
          const f=i/19,dx=x*f,dy=k+(y-k)*(.58*f+.42*f*f)
          const bend=s*Math.sin(f*Math.PI)
          curve(dx*s,dy,dx*s+4*bend,dy+6,dx*s+13*bend,dy+22+10*r(),'#49443588',.95)
          curve(dx*s,dy,dx*s+19*bend,dy+1,dx*s+41*bend,dy+10*r(),'#524c42a1',.85)
        }
      }
    }
  }else{
    for(let i=0;i<52;i++){
      const t=i/52
      curve(57-76*t,25-21*t,16-35*t,119-75*t,-108+66*t,163-120*t,'#545761aa',.9)
      curve(60-71*t,-22-16*t,19-39*t,-101+38*t,-97+46*t,-149+79*t,'#363c4999',.9)
    }
    for(let i=0;i<22;i++){
      curve(30,-6-i*.43,-81,-21+i*.39,-166,33+i*.98,'#34334088',.8)
      curve(30,-18-i*.48,-79,-12-i*.44,-175,-58-i*1.11,'#34334088',.8)
    }
    for(let i=0;i<20;i++)curve(81-i,-27+i*1.2,99,8,134,4+i*.9,'#494c5588',.9)
  }
  c.restore()
  grain(c,r,31)
}
function medallion(c,x,y,index,color){
  c.save();c.translate(x,y)
  c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1.4
  for(let i=0;i<72;i++){
    c.rotate(TAU/72)
    line(c,0,24,0,i%3?27:30,color,1.1)
  }
  circle(c,0,0,22,null,color,1.8)
  // Engraved device for each venue.
  const motifs=[
    'M-15 10 H15 V-5 L10 -12 L6 -6 H2 L0 -10 L-6 -5 L-11 -13 L-15 -5 Z M-12 -4 h3 v5 h-3z M-3 10v-7q3-6 6 0v7z M9 -4h3v5h-3z',
    'M-16 -5 L0 -14 L16 -5 Z M-14 -3h28v2h-28z M-12 0h4v9h-4z M-5 0h3v9h-3z M2 0h3v9h-3z M8 0h4v9h-4z M-15 10h30v3h-30z',
    'M-14 -9 Q0 -6 14 -9 Q12 11 0 15 Q-12 11 -14 -9 M-10 -3q5-2 8 3q-6 2-8-3 M10 -3q-5-2-8 3q6 2 8-3 M-7 5q7 3 14 0q-7 11-14 0',
    'M-15 -2 q11-14 21-9 q-12-1-16 8 l10 4 q-1 4-6 3 Z M-16 6 Q-12 9-8 6 T0 6T8 6T16 6V9Q12 12 8 9T0 9T-8 9T-16 9Z M1 -4 a5 5 0 1 0 10 0 a5 5 0 1 0-10 0',
    'M-10 -12 H10 Q10 1 2 5 V10 H8 V13 H-8 V10 H-2 V5 Q-10 1 -10 -12 M-10 -10 H-16 Q-16 2 -7 1 L-8 -1 Q-14 -2 -14 -8 H-10 Z M10 -10 H16 Q16 2 7 1 L8 -1 Q14 -2 14 -8 H10Z',
    'M-17 -2h34l-7 11h-20z M-9 -4V-10H8V-4Z M-3 -12V-17h5v5z M-15 12h30v2h-30z',
    'M-15 11h30v3h-30z M-13 10v-8q0-12 12-12l2 6-5 6h6l5-8q6 4 6 10v6z M5 -12l8-5 2 3 -8 5z'
  ]
  c.fill(new Path2D(motifs[index]),'evenodd')
  c.restore()
}
export function casePaper(map,info){
  const c=map.image.getContext('2d'),r=rng(info.number+348)
  const v=info.venue,no=String(info.number).padStart(2,'0')
  const dye=['#733523','#335057','#823037','#23596a','#395340','#243f64','#20516a'][v]
  wash(c,506,398,'#f0ddb7')
  c.save()
  for(let i=0;i<410;i++){
    const y=r()*398
    line(c,r()*506,y,r()*506,y+r()*2,'#b26d2d0e',.7)
  }
  c.strokeStyle=dye
  for(const i of [13,17]){c.lineWidth=i===13?1.6:.6;c.strokeRect(i,i,506-i*2,398-i*2)}
  medallion(c,66,65,v===5?6:v===6?5:v,dye)
  lettering(c,'C R I M I N A L     I N Q U I R Y',111,50,'bold 11px Georgia',dye,'left')
  lettering(c,info.title,109,82,'italic 27px Georgia',dye,'left',267)
  lettering(c,'F I L E',427,46,'bold 10px Georgia',dye)
  lettering(c,'№ '+no,427,78,'bold 23px Georgia',wine)
  for(const y of [105,109,181,293])line(c,34,y,472,y,dye,y===109?.6:1.25)
  lettering(c,info.object,253,156,'bold 32px Georgia',ink,'center',424)
  c.font='italic 23px Georgia'
  // Balance the two lines so even the longest note fits without small type.
  const words=info.inscription.split(' ')
  let best=Infinity,rows
  for(let i=1;i<=words.length;i++){
    const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ')
    const length=Math.max(c.measureText(a).width,c.measureText(b).width)
    if(length<best){best=length;rows=[a,b]}
  }
  for(const [i,row] of rows.entries())lettering(c,row,253,228+i*32,'italic 23px Georgia','#17293a','center',427)
  const d=Math.min(c.measureText(rows[1]).width/2,210)
  c.beginPath();c.moveTo(242-d,270);c.quadraticCurveTo(257,264,269+d,269)
  c.lineWidth=1.5;c.strokeStyle='#ac2619c7';c.stroke()
  lettering(c,'D E C E A S E D',39,319,'bold 10px Georgia',dye,'left')
  lettering(c,info.victim,38,347,'22px Georgia',ink,'left',220)
  c.save();c.translate(324,332);c.rotate(-.126)
  c.strokeStyle='#9d2a1ac9';c.lineWidth=2.4;c.strokeRect(-56,-18,112,36)
  c.lineWidth=.8;c.strokeRect(-53,-15,106,30)
  lettering(c,'E X H I B I T',0,6,'bold 15px Georgia','#9d2a1ad4')
  c.restore()
  const crease=c.createLinearGradient(236,0,248,0)
  crease.addColorStop(0,'#f9edd100');crease.addColorStop(.6,'#fff3d67a')
  crease.addColorStop(.68,'#53332336');crease.addColorStop(1,'#8c572000')
  rect(c,236,0,12,398,crease)
  c.restore()
  grain(c,r,19)
  map.needsUpdate=true
}
