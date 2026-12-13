import {PI,tau,surface,path,oval,radial,noise,sides} from '../mystery/world/noirKit.js'

function paint(c,color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function gradient(c,x,y,xx,yy,...bands){
  const g=c.createLinearGradient(x,y,xx,yy)
  bands.forEach((v,i)=>g.addColorStop(i/(bands.length-1),v))
  return g
}
function label(c,t,x,y,size,color,face='Georgia'){
  c.textAlign='center';c.textBaseline='middle';c.font=size+'px '+face;c.fillStyle=color;c.fillText(t,x,y)
}
const cream='#ffedbe',night='#101d2c',sea='#1b4c59',coral='#b83122'
// The first print is drawn in layers like an ocean liner lithograph.
// Both impressions come from one plate, with only the ship removed.
export function liner(rnd,missing){
  return surface(480,660,(c,w,h)=>{
    paint(c,'#efdbad',0,0,w,h)
    c.save();c.beginPath();c.rect(16,16,448,628);c.clip()
    paint(c,gradient(c,0,0,0,480,'#124259','#489496','#f8d599'),16,16,448,450)
    oval(c,288,261,184,184,'#ffa548')
    oval(c,288,261,173,173,'#ffcc72')
    for(let x=0;x<17;x++)paint(c,'#ef642f',55,245+x*11,445,2+x*.47)
    for(const [x,y,r] of [[84,112,85],[61,124,150],[412,194,110],[419,205,74],[404,226,47],[76,277,114]])
      path(c,[[x-r,y],[x+r,y-3],[x+r*.2,y+9],[x-r,y+5]],'#fbdeb2')
    for(const x of [360,393,376]){
      const y=91+(x-359)*.61
      path(c,[[x-13,y],[x-3,y+2],[x,y+6],[x+3,y-1],[x+14,y-5]],null,night,2)
    }
    paint(c,sea,0,394,w,152)
    for(let i=0;i<48;i++){
      const x=rnd()*480,y=396+rnd()*120
      path(c,[[x-70,y+6],[x+60,y],[x+14,y+7]],i%3?'#4e9793':'#ded1a1')
    }
    if(!missing){
      path(c,[[21,318],[277,234],[391,211],[341,457],[267,449],[31,408]],night)
      path(c,[[391,211],[363,277],[341,457],[399,389]],'#172232')
      path(c,[[37,393],[338,437],[369,373],[342,459],[31,414]],coral)
      path(c,[[324,251],[388,212],[345,420]],'#030d16')
      for(let i=0;i<10;i++)oval(c,66+29*i,333-i*5.5,3+i*.14,4,cream)
      for(let i=0;i<3;i++){
        const x=87+i*71,y=296-i*22
        path(c,[[x-40,y-98],[x+5,y-118],[x+39,y],[x,y+18]],coral)
        path(c,[[x-40,y-98],[x+5,y-118],[x+12,y-92],[x-33,y-72]],night)
        path(c,[[x-40,y-98],[x-29,y-103],[x+7,y+14],[x,y+18]],'#8d231e')
      }
      for(let i=0;i<3;i++){
        const x=62+i*18,y=303-i*19
        path(c,[[x,y],[293-i*15,y-80+i*10],[331-i*15,y-75+i*10],[327-i*16,y-56+i*9],[x,y+22]],cream)
        path(c,[[x,y+7],[294-i*15,y-73+i*10],[332-i*15,y-68+i*10]],null,night,5)
      }
      path(c,[[342,239],[315,69]],null,night,5)
      path(c,[[46,302],[315,69],[390,225]],null,night,2)
      path(c,[[315,71],[271,79],[312,87]],coral)
      for(const d of sides)for(let i=0;i<11;i++){
        const x=342+14*i*d,y=446-i*3
        path(c,[[x,y],[x+18*d,y-i*3-18],[x+40*d,y+1]],i%2?'#7ec2b1':cream)
      }
    }
    paint(c,night,0,517,w,153)
    label(c,'NEW YORK',240,562,75,cream,'Impact, sans-serif')
    c.letterSpacing='6px';label(c,'MERIDIAN  LINE',244,615,22,'#e5aa64','Arial')
    c.restore()
    noise(c,w,h,rnd,27,true)
  })
}
// A period profile with a marcel wave, opera gloves and a pearl drop.
// Her seat is empty on the other impression.
export function sitter(rnd,missing){
  return surface(480,660,(c,w,h)=>{
    paint(c,gradient(c,0,0,490,660,'#462228','#c0673a','#692726','#1b171c'),0,0,w,h)
    radial(c,207,182,277,[[0,'#ffdd92d9'],[.77,'#ffd6872d'],[1,'#ffc56200']])
    for(let i=0;i<34;i++){
      const a=-PI*.5+i*PI/17
      path(c,[[230,254],[230+350*Math.cos(a),254+350*Math.sin(a)]],null,'#ffcd7e4a',i%2?1:4)
    }
    for(const r of [181,187,203]){
      c.beginPath();c.arc(230,254,r,0,tau);c.strokeStyle='#ffde9477';c.lineWidth=1.8;c.stroke()
    }
    oval(c,280,626,211,292,'#2f191e')
    oval(c,280,626,199,280,'#cf935b')
    oval(c,280,626,193,275,'#192d2b')
    oval(c,280,626,178,256,'#28443e')
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=126+i*92+(j%2?46:0),y=407+j*87
      if((x-280)**2/178**2+(y-626)**2/256**2<.84){
        oval(c,x,y,11,12,'#1d3530');oval(c,x,y,5,5,'#bd8755')
      }
    }
    if(!missing){
      function shape(data,color){c.fillStyle=color;c.fill(new Path2D(data))}
      const dark='#21161e',skin=gradient(c,134,200,331,352,'#ffe5ba','#efbb81','#9c4937')
      shape('M181 302 Q208 390 162 429 L237 579 L369 455 Q271 400 307 246 Z',skin)
      shape('M193 304 L296 258 Q268 363 193 391 Z','#963d31')
      shape('M139 168 Q119 217 137 230 Q141 239 101 274 Q95 285 127 286 L122 303 L126 314 Q114 355 155 354 Q251 345 266 289 Q312 245 273 191 Q204 107 139 168',skin)
      shape('M126 253 Q131 269 154 281 L125 284 L110 280 Z','#c78a57')
      shape('M123 298 L138 296 L148 301 L164 299 L140 316 L124 310 L132 305 Z','#981f26')
      shape('M132 305 L157 302 L142 306 Z','#421521')
      shape('M125 208 Q156 178 201 216 Q151 200 125 208',dark)
      shape('M124 222 Q145 234 180 225 Q157 251 124 222',dark)
      shape('M249 261 Q224 205 242 142 C199 213 89 185 96 131 C99 87 152 60 218 61 C314 27 411 144 377 245 C438 323 348 369 297 339 Q265 327 264 281 Z',dark)
      for(let i=0;i<10;i++){
        c.beginPath();c.moveTo(115+i*3,148-i*6);c.bezierCurveTo(182,201-i*8,255,37+i*5,305,114+i*5)
        c.bezierCurveTo(338,162+i*3,299,253,378-i*3,292+i*4)
        c.lineWidth=i%3?2:5;c.strokeStyle=i%3?'#75433274':'#b578438c';c.stroke()
      }
      oval(c,263,258,22,32,'#e1a36c',.3)
      oval(c,265,259,11,21,'#ae6244',.3)
      oval(c,259,285,10,10,cream)
      path(c,[[258,297],[248,330],[257,347],[267,329]],'#8cd0ba','#ffde96',3)
      shape('M0 660 Q59 471 154 415 Q180 522 242 542 L336 421 C454 457 479 570 493 660 Z','#101b21')
      shape('M268 605 Q301 413 361 459 Q421 489 347 606 Z',skin)
      shape('M161 648 Q284 544 378 543 Q397 585 374 660 Z','#17282c')
      for(let i=0;i<25;i++){
        const t=i/24
        oval(c,166+t*145,413+76*Math.sin(t*PI)-15*t,4.1,5,'#f5d099')
      }
      path(c,[[0,621],[192,549],[281,627],[462,589]],null,'#e6b772',4)
    }
    radial(c,226,258,445,[[0,'#2a0d0900'],[.48,'#2a0d0900'],[1,'#1d0b14da']])
    noise(c,w,h,rnd,35,true)
  })
}
export function clockFace(rnd,changed){
  return surface(448,448,(c,w,h)=>{
    const v=w/2
    radial(c,v,v,v,[[0,'#ffeecf'],[.76,'#e9c78b'],[.95,'#bb9155'],[.99,'#744621'],[1,'#321e13']])
    c.save();c.translate(v,v)
    for(let i=0;i<60;i++){
      c.rotate(tau/60)
      const b=i%5===4
      paint(c,night,b?-4:-1,-204,b?8:2,b?21:9)
      paint(c,'#985a30',-1,-118,2,6)
    }
    for(let i=1;i<=12;i++)label(c,i,151*Math.sin(i*PI/6),-151*Math.cos(i*PI/6)+2,46,night)
    label(c,'MERIDIAN',0,-63,17,'#74351f')
    for(const [a,n] of (changed?[[PI,105],[PI*1.5,171]]:[[-PI/3,105],[PI/3,171]])){
      c.save();c.rotate(a)
      path(c,[[-6,31],[-7,-n*.65],[-14,-n*.73],[0,-n],[14,-n*.73],[7,-n*.65],[6,31]],night)
      c.restore()
    }
    oval(c,0,0,19,19,night);oval(c,0,0,9,9,'#be813f')
    c.restore();noise(c,w,h,rnd,16)
  })
}
