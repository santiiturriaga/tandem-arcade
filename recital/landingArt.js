import * as T from 'three'
import {surface,noise,path,oval,sides,PI} from '../mystery/world/noirKit.js'

// Boxwood printing blocks. Each landing has a house colour and a different
// exhibition poster. The signs share a single atlas and a single draw call.
const floors=[
  ['THE PALM COURT','#ad8066','#802d39','PALMS','M I A M I'],
  ['THE ASTOR GALLERY','#916c71','#562536','MOON','P A R I S'],
  ['THE EMPIRE CLUB','#ae8966','#354564','SPIRE','N E W   Y O R K'],
  ['THE EAST GALLERY','#777991','#8d2635','OCEAN','A T L A N T I C'],
  ['THE SKY LOUNGE','#867896','#59273d','ALPS','S T   M O R I T Z']
]
const {sin,cos}=Math
function wallpaper(c,w,h){
  c.fillStyle='#e2dbca';c.fillRect(0,0,w,h)
  for(let j=-1;j<=4;j++)for(let i=-1;i<=2;i++){
    c.save();c.translate(i*128+(j&1)*64,j*80)
    for(let n=0;n<4;n++){
      c.beginPath();c.arc(0,35,77-n*10,-2.45,-.69)
      c.strokeStyle=n===0?'#987c52':'#fff8df';c.lineWidth=n===0?3:1.3;c.stroke()
    }
    for(let m=-3;m<=3;m++){
      const a=m*.258
      path(c,[[0,37],[sin(a)*55,36-cos(a)*53]],null,'#856e52',1)
      oval(c,sin(a)*66,36-cos(a)*66,3,6,'#ac9672',a)
    }
    c.restore()
  }
}
function weave(c,w,h){
  c.fillStyle='#dfcac7';c.fillRect(0,0,w,h)
  for(const s of sides){
    c.save();c.translate(s>0?0:w,0);c.scale(s,1)
    for(const [x,l,ink] of [[0,5,'#101421'],[5,6,'#ffcd8a'],[16,49,'#473340'],[26,29,'#111725'],[61,7,'#ffd997'],[72,3,'#e3b874']]){
      c.fillStyle=ink;c.fillRect(x,0,l,h)
    }
    for(let j=0;j<=8;j++){
      const y=j*64
      path(c,[[40,y-31],[54,y],[40,y+31],[26,y]],'#e3be79')
      path(c,[[40,y-15],[48,y],[40,y+15],[32,y]],'#77413b')
      for(let i=0;i<4;i++)path(c,[[84+i*47,y],[103+i*47,y+26],[123+i*47,y]],null,'#aa877944',4)
    }
    c.restore()
  }
  c.translate(256,256)
  for(let i=0;i<8;i++){
    c.rotate(PI/4)
    path(c,[[0,0],[40,87],[0,172],[-40,87]],'#584344','#fed79a',4)
    path(c,[[0,15],[23,84],[0,148],[-23,84]],'#c99775')
    oval(c,0,87,8,35,'#665043')
  }
  oval(c,0,0,31,31,'#eaaf6f');oval(c,0,0,20,20,'#3f2f32')
}
function poster(c,n){
  const [,,tone,title,place]=floors[n]
  c.save();c.translate(512,0)
  c.fillStyle=tone;c.fillRect(0,0,256,384)
  c.fillStyle='#17222d';c.fillRect(8,8,240,368)
  c.fillStyle='#eac689';c.fillRect(13,13,230,358)
  c.fillStyle=tone;c.fillRect(18,18,220,283)
  for(let i=0;i<7;i++){
    c.fillStyle='#efc88529';c.fillRect(18,95+i*28,220,20-i*2)
  }
  oval(c,157,116,55,55,'#ffeab1')
  const dark='#192137',mid='#384266',lit='#ffc682'
  for(let i=0;i<4;i++){
    const x=18+i*44,y=193+sin(n+i)*40
    path(c,[[x,301],[x+36,y],[x+86,301]],i%2?dark:mid)
  }
  if(n===3){
    for(let i=0;i<3;i++){
      c.fillStyle=dark;c.fillRect(84+i*35,152+i*9,23,66)
      c.fillStyle='#d05a3f';c.fillRect(84+i*35,162+i*9,23,25)
    }
    path(c,[[30,196],[220,223],[184,279],[85,279]],'#12232c')
    path(c,[[30,196],[220,223],[216,230],[36,204]],lit)
    for(let i=0;i<10;i++)oval(c,72+i*13,219+i*1.9,3,3,lit)
    for(let j=0;j<4;j++)path(c,[[18,254+j*10],[78,268+j*8],[158,253+j*8],[238,262+j*9],[238,301],[18,301]],j%2?mid:dark)
  }else if(n===0){
    path(c,[[65,301],[75,207],[97,90],[98,196],[91,301]],dark)
    for(let i=-3;i<=3;i++){
      c.save();c.translate(96,110);c.rotate(.76*i)
      path(c,[[0,0],[-17,-55],[7,-91],[2,-44],[21,-37]],dark);c.restore()
    }
  }else if(n!==4){
    path(c,[[43,301],[76,172],[93,172],[105,37],[116,172],[134,172],[167,301]],dark)
    for(let j=0;j<4;j++)path(c,[[80+j*12,281],[100+j*6,152]],null,lit,3)
  }
  c.fillStyle=dark;c.textAlign='center';c.font='bold 22px Georgia';c.fillText(place,128,339,207)
  c.fillStyle='#fff2c7';c.font='bold 23px Georgia';c.fillText(title,128,53)
  c.restore()
}
export function landingArt(k){
  const texture=(w,h,pattern)=>surface(w,h,(c,w,h)=>{
    pattern(c,w,h);noise(c,w,h,k.rnd,23,true)
  },true)
  const paper=k.phong(texture(256,320,wallpaper),6,0x070606)
  const carpet=k.phong(texture(512,512,weave),5,0x080607)
  const atlas=surface(1024,3200,c=>{
    for(let n=0;n<5;n++){
      const f=n+2
      c.save();c.translate(0,n*640)
      function label(x,y,w,h,text,ink='#fce5b3',back='#151829'){
        c.fillStyle=back;c.fillRect(x,y,w,h)
        c.fillStyle=c.strokeStyle=ink;c.textAlign='center';c.textBaseline='middle'
        // Lining figures keep the floor numbers on the same baseline as the caps.
        c.font='bold '+h*.65+'px "Times New Roman", serif'
        c.lineWidth=2
        c.strokeRect(x+5,y+5,w-10,h-10)
        const metrics=c.measureText(text)
        const dy=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)*.5
        c.fillText(text,x+w/2,y+h*.5+dy,w-(w<80?12:31))
      }
      label(0,0,512,92,f+'    •    '+floors[n][0])
      label(0,92,256,86,f===2?'LOBBY':'DOWN   '+(f-1),'#fff1be','#531e2b')
      label(256,92,256,86,'UP   '+(f+1),'#fff1be','#531e2b')
      for(let i=0;i<6;i++)label(i%3*168,178+Math.floor(i/3)*80,168,80,String(f*100+i+1))
      for(let j=0;j<7;j++)label(768+j%4*64,512+32*Math.floor(j/4),64,32,String(f*100+j+7))
      label(0,338,512,82,'S T A I R S')
      label(0,420,512,88,['K I T C H E N','S W I M M I N G   P O O L','G E N E R A T O R   R O O M','‹  STAIRS      LIFT  ↑','E L E V A T O R'][n])
      label(768,0,256,252,String(f))
      label(768,252,256,109,'STAIRS   ›')
      label(768,361,256,90,'L I F T')
      label(512,384,256,117,'7   •   DANGER','#ffedc5','#851e1e')
      label(768,451,256,60,'‹   STAIRS')
      label(0,512,384,122,'‹   UP   '+(f+1))
      label(384,512,384,122,'DOWN   '+f+'   ›')
      poster(c,n)
      c.restore()
    }
  })
  const signs=k.unlit(atlas)
  const printer=kit=>(x,y,z,w,h,u,v,a,b)=>{
    const g=new T.PlaneGeometry(),uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(u+1+(a-2)*uv.getX(i))/1024,1-(v+1+(b-2)*(1-uv.getY(i)))/3200)
    kit.add(g,kit.matrix(x,y,z,w,h,1),0xffffff,signs)
    g.dispose()
  }
  // Each level uses its own slice of the print atlas so the signs stay
  // put while looking through the stairwell to another level.
  const levels=floors.map(([,tint,runner],n)=>{
    const map=atlas.clone()
    map.wrapT=T.RepeatWrapping
    map.offset.y=-n/5
    const ink=signs.clone(),wall=paper.clone(),rug=carpet.clone()
    ink.map=map;wall.color.set(tint);rug.color.set(runner)
    return new Map([[signs,ink],[paper,wall],[carpet,rug]])
  })
  function dress(group,f){
    const materials=levels[f-2]
    group.traverse(o=>{if(materials.has(o.material))o.material=materials.get(o.material)})
    return group
  }
  function exposure(power){
    for(const map of levels)map.get(signs).color.setScalar(.213+.597*power)
  }
  return {paper,carpet,printer,print:printer(k),dress,exposure}
}
