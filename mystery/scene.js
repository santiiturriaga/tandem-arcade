import {names,roles,tag,testimony,facts,evidence,nearest,ready,stations,methods,benchX,witnessX,objectName} from './game.js'
import {portrait,actor,closeup,warmup} from './people.js'
import {clamp,glow,rect,circle,line,TAU} from '../lib/kit.js'
import {venues} from './cases.js'

const cream='#fff1d6',brass='#fac678',ice='#70f4ef',warm='#ffb16b',ink='#0e1119',faint='#bbbfcb',red='#ff857b'
const plates=new Map()
export const loaded=s=>!!plates.get(venues[s.venue].id)?.naturalWidth
let warmed=false
export function loadRoom(id){
  if(!warmed){warmed=true;setTimeout(warmup,60)}
  if(!plates.has(id)){
    const im=new Image()
    im.src='./case/'+id+'.webp'
    plates.set(id,im)
  }
  return plates.get(id)
}
function txt(c,str,x,y,size=20,col=cream,align='left',weight=600,serif=false){
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+size+'px '+(serif?'Georgia, serif':'Outfit, sans-serif')
  c.fillText(str,x,y)
}
function wrap(c,str,x,y,w,size=22,color=cream,serif=false){
  const lh=size*1.27
  c.font='400 '+size+'px '+(serif?'Georgia, serif':'Outfit, sans-serif')
  let row=''
  for(const word of str.split(' ')){
    const proposed=row?row+' '+word:word
    if(row&&c.measureText(proposed).width>w){txt(c,row,x,y,size,color,'left',400,serif);row=word;y+=lh}
    else row=proposed
  }
  txt(c,row,x,y,size,color,'left',400,serif)
  return y+lh
}
function small(c,str,x,y,col=brass,align='left'){
  c.save();c.letterSpacing='2.2px';txt(c,str.toUpperCase(),x,y,14,col,align,800);c.restore()
}
function diamond(c,x,y,r,col,solid=false){
  c.save();c.translate(x,y);c.rotate(Math.PI/4)
  if(solid)rect(c,-r,-r,2*r,2*r,col)
  else {c.lineWidth=1.7;c.strokeStyle=col;c.strokeRect(-r,-r,2*r,2*r)}
  c.restore()
}
function box(c,x,y,w,h,fill='#0b101af5',color='#ddb67796'){
  rect(c,x,y,w,h,fill,5)
  c.lineWidth=1;c.strokeStyle=color;c.strokeRect(x+3.5,y+3.5,w-7,h-7)
  for(const X of [x+4,x+w-4])for(const Y of [y+4,y+h-4])diamond(c,X,Y,2.6,brass,true)
}
function meter(c,x,y,w,value,col){
  rect(c,x,y,w,7,'#405064',4)
  rect(c,x,y,Math.max(0,w*value),7,col,4)
}
function pill(c,text,x,y,col=cream){
  c.font='800 16px Outfit'
  const w=c.measureText(text).width+28
  rect(c,x-w/2,y-15,w,30,'#050a13ed',7)
  txt(c,text,x,y,16,col,'center',800)
}
const smooth=t=>t*t*(3-2*t)
function backdrop(c,s,venue){
  const im=loadRoom(venue.id)
  const intro=s.view==='intro',t=s.clock
  let zoom=1,cam=s.cam,cy=360
  if(intro){
    if(t<1.04){cam=512+155*t;zoom=1.42-.12*t;cy=300}
    else if(t<1.97){cam=2675-129*(t-1.04);zoom=1.48-.1*(t-1.04);cy=338}
    else{const k=smooth(clamp((t-1.97)/1.18,0,1));zoom=1.25-.25*k;cy=298+62*k;cam=1600}
  }
  if(s.view==='witness')zoom=1+.08*smooth(Math.min(1,s.clock*2))
  c.save();c.translate(640,360);c.scale(zoom,zoom);c.translate(-cam,-cy)
  if(im.naturalWidth)c.drawImage(im,0,0,3200,720)
  else rect(c,0,0,3200,720,'#20212e')
  rect(c,0,0,3200,720,'#09102018')
  const gold=venue.id==='pool'||venue.id==='stadium'?ice:brass
  for(let i=0;i<3;i++){
    const x=benchX[i]
    if(Math.abs(x-cam)>750)continue
    const col=s.found[i]?ice:brass
    c.save();c.translate(x,504)
    c.fillStyle='#0509125c';c.beginPath();c.ellipse(0,4,43,9,0,0,TAU);c.fill()
    for(const dx of [-22,22]){
      line(c,dx,0,dx*.86,-56,'#20171a',6);line(c,dx-1,0,dx*.86-1,-56,'#b7894b',1)
    }
    rect(c,-31,-61,62,9,'#35252a',2);rect(c,-31,-62,62,3,'#d6ad70',1)
    if(i===1){
      c.beginPath();c.ellipse(0,-94,21,32,.18,0,TAU)
      const g=c.createLinearGradient(-20,-110,12,-73)
      g.addColorStop(0,'#4c99af');g.addColorStop(.5,'#f8f8d9');g.addColorStop(.55,'#99b9c0');g.addColorStop(1,'#3b4a56')
      c.fillStyle=g;c.fill();c.strokeStyle=brass;c.lineWidth=4;c.stroke()
    }else if(i===0){
      rect(c,-24,-92,48,30,'#412e21',5)
      for(let j=0;j<4;j++)rect(c,-22,-87+j*5,44,2,'#c78f55')
    }else{
      rect(c,-25,-74,50,12,'#601e1f',2);rect(c,-25,-72,48,6,'#f4d9ac',1)
      rect(c,-17,-80,38,5,'#314439')
    }
    if(s.view==='walk'){
      const y=-254+Math.sin(s.t*2.6+i)*4
      glow(c,0,y,49,col+'77');diamond(c,0,y,14,'#0a1017',true);diamond(c,0,y,14,col)
      txt(c,s.found[i]?'✓':String(i+1),0,y,18,col,'center',800)
      pill(c,stations[i],0,y-40,col)
    }
    c.restore()
  }
  const arr=[...s.cast.map((idx,i)=>({idx,i,x:witnessX[i],y:517+14*(i%2),dir:i>1?-1:1,step:0})),...s.p.map((p,i)=>({...p,i,idx:8+i}))]
  arr.sort((a,b)=>a.y-b.y)
  for(const p of arr){
    if(Math.abs(cam-p.x)>760)continue
    const h=155+(p.y-496)*.245
    const f=p.idx>=8
    const color=f?(p.i?warm:ice):s.talk[p.i]?faint:brass
    const step=p.moving?p.step:0
    // Low-contrast, foreshortened reflection in polished floors.
    c.save()
    c.translate(p.x,p.y);c.scale(1,-.46);c.globalAlpha=.125
    actor(c,p.idx,0,0,h,p.dir,step,p.moving)
    c.restore()
    if(f){
      c.beginPath();c.ellipse(p.x,p.y+1,37,8,0,0,TAU)
      c.lineWidth=2.2;c.strokeStyle=color;c.stroke()
      glow(c,p.x,p.y,62,color+'38')
    }
    actor(c,p.idx,p.x,p.y,h,p.dir,step,p.moving)
    if(s.view==='walk'){
      const y=p.y-h-22+Math.sin(s.t*2+p.idx)*2
      if(f)pill(c,s.solo&&p.i?'Partner':'P'+(p.i+1),p.x,y,color)
      else if(Math.abs(cam-p.x)<586&&!s.p.some(q=>Math.abs(q.x-p.x)<68))pill(c,(s.talk[p.i]?'✓  ':'')+names[p.idx].split(' ')[0],p.x,y,color)
    }
  }
  // Dust follows the air currents, sliding against the far wall with camera motion.
  for(let n=0;n<85;n++){
    const x=(n*1847.23+Math.sin(n+s.t*.28)*34)%1400-60+cam*1.14-855
    const y=(n*1257.23+s.t*(2+n%6))%680
    c.globalAlpha=.16+.14*Math.sin(s.t+n)
    circle(c,x,y,.65+n%4*.28,gold)
  }
  c.restore()
  const shade=c.createRadialGradient(640,326,240,640,326,757)
  shade.addColorStop(0,'#070c1300');shade.addColorStop(1,'#000617aa')
  rect(c,0,0,1280,720,shade)
  const sky=c.createLinearGradient(0,0,0,149)
  sky.addColorStop(0,'#020512cc');sky.addColorStop(1,'#02051200');rect(c,0,0,1280,149,sky)
}
function hud(c,s,venue,view){
  const num=s.talk.filter(Boolean).length,find=s.found.filter(Boolean).length
  const zone=venue.zones[s.cam<1130?0:s.cam>2070?2:1]
  rect(c,18,16,370,62,'#080c17d9',6)
  small(c,venue.name,35,34)
  txt(c,zone,35,56,19,cream,'left',600)
  txt(c,num+'/4 statements    '+find+'/3 clues',1100,34,18,cream,'right')
  const x0=440,span=400
  rect(c,x0-26,654,span+52,51,'#050916db',9)
  line(c,x0,678,x0+span,678,'#947452',2)
  const xx=x=>x0+x/3200*span
  for(const [k,x] of witnessX.entries())circle(c,xx(x),678,5,s.talk[k]?'#5d635e':cream)
  for(const [k,x] of benchX.entries())diamond(c,xx(x),678,5,s.found[k]?'#4f6f76':brass,true)
  s.p.forEach((p,i)=>{circle(c,xx(p.x),668+i*20,5,i?warm:ice,'#10101e',1)})
  pill(c,'Shift   Casebook',1090,680,brass)
  pill(c,'←   Explore   →',174,680)
  let prompt=''
  for(let i=0;i<(s.solo?1:2);i++){
    const a=nearest(s,i)
    if(a){
      const key=view.local&&i?'Enter':'Space'
      const k=a.index,label=s.solo?'':('P'+(i+1)+'   ')
      prompt=label+(a.person?key+'   Question '+names[s.cast[k]]:s.found[k]?key+'   Review clue':s.solo||s.p.every(p=>Math.abs(p.x-benchX[k])<205)?key+'   '+methods[k]:'Bring both detectives to '+stations[k].toLowerCase())
      break
    }
  }
  if(s.wait.some(t=>t>0))prompt='Waiting for your partner at the gold marker'
  else if(ready(s))prompt='All clues collected   ·   Shift to name the killer'
  else if(s.flash>0)prompt='Walk up to a guest or a gold marker'
  else if(!prompt&&s.talk.every(x=>!x)&&s.found.every(x=>!x))prompt='Move to a gold marker or guest, then press Space'
  if(prompt)pill(c,prompt,640,621,cream)
}
function title(c,t,x,y,size=47,col=cream,align='left'){
  txt(c,t,x,y,size,col,align,400,true)
}
function hint(c,text,y=596){txt(c,text,640,y,18,brass,'center',600)}
function cover(c,s,venue,file){
  const t=s.clock
  if(t>1.97){
    const k=smooth(clamp((t-1.97)/.49,0,1))
    c.save()
    c.globalAlpha=k
    const g=c.createLinearGradient(0,305,0,720)
    g.addColorStop(0,'#04061700');g.addColorStop(1,'#090616ff')
    rect(c,0,305,1280,415,g)
    glow(c,828,388,345,'#df884b96')
    glow(c,424,348,270,'#3abacf63')
    closeup(c,9,864+82*(1-k),318,601,-1)
    closeup(c,8,482-93*(1-k),369,689,1)
    for(let j=0;j<58;j++){
      const x=120+(j*341)%1000+Math.sin(t+j)*16,y=651-((j*231+t*36)%325)
      c.globalAlpha=k*(.32+.31*Math.sin(j+t*2))
      circle(c,x,y,1+j%3,'#ffcb82')
    }
    c.restore()
  }
  if(t<1.97){
    rect(c,0,0,1280,70,'#050709');rect(c,0,635,1280,85,'#050709')
    small(c,t<1.04?venue.name:'The case of '+file.victim,54,678)
    txt(c,'Space   Skip',1224,678,15,faint,'right')
  }else{
    c.save();c.globalAlpha=clamp((t-2.57)*5,0,1)
    const v=c.createLinearGradient(0,360,0,720)
    v.addColorStop(0,'#02041000');v.addColorStop(.78,'#020410eb');rect(c,0,360,1280,360,v)
    small(c,'A Tandem mystery',640,504,brass,'center')
    title(c,'Murder Mystery',640,574,83,cream,'center')
    small(c,venue.name,640,655,brass,'center');c.restore()
  }
}
function backdropPanel(c){
  rect(c,0,0,1280,720,'#02040d8a')
  box(c,144,93,992,535)
}
function brief(c,s,venue,file){
  backdropPanel(c)
  small(c,'Detective bureau    /    '+venue.name,204,152)
  title(c,file.title,204,215,48)
  line(c,204,256,1074,256,'#876f50')
  wrap(c,file.brief,204,294,857,24,cream,true)
  wrap(c,file.cause,204,399,855,21,faint)
  for(let i=0;i<4;i++){
    const x=204+217*i
    portrait(c,s.cast[i],x,478,65)
    txt(c,names[s.cast[i]],x+77,501,17,cream)
    txt(c,roles[s.cast[i]],x+77,523,15,brass)
  }
  hint(c,'Space   Begin the investigation',584)
}
function witness(c,s,file){
  const i=s.index,idx=s.cast[i],solved=s.view==='solved'
  const who=solved?s.cast[s.killer]:idx
  rect(c,0,0,1280,720,'#09051477')
  box(c,144,157,992,407)
  portrait(c,who,172,185,351)
  small(c,solved?'Case solved':roles[who]+'   /   Statement',565,223)
  title(c,names[who],565,276,42)
  if(!solved){
    txt(c,objectName(s).toUpperCase()+'     '+tag(s.pins[i]),565,324,18,brass)
    wrap(c,'“'+testimony(s,i)+'”',565,382,515,24,cream,true)
  }else{
    wrap(c,file.motive,565,336,508,23,cream,true)
    wrap(c,file.twist,565,424,500,18,faint)
  }
  txt(c,solved?'Space   Close the case':'Space   Continue',565,512,18,brass)
}
function reveal(c,s,file){
  box(c,201,198,878,324)
  small(c,'Evidence    /    0'+(s.index+1),250,245)
  title(c,stations[s.index],250,302,42)
  wrap(c,evidence(s,s.index),250,353,770,s.index===2?19:22,cream,true)
  txt(c,'Space   Return to the scene',250,480,17,brass)
}
function book(c,s){
  rect(c,0,0,1280,720,'#03060dc7')
  box(c,77,87,1126,562)
  const accuse=s.page===2
  title(c,accuse?'Who broke their alibi?':s.page?'Collected evidence':'The guest list',126,145,38)
  small(c,'Shift    Close',1142,146,brass,'right')
  if(s.page===1){
    for(let k=0;k<3;k++){
      const y=213+k*112
      small(c,'0'+(k+1)+'    '+stations[k],129,y)
      wrap(c,s.found[k]?evidence(s,k):'Investigate the diamond on the map.',129,y+32,980,20,s.found[k]?cream:faint)
    }
    wrap(c,facts(s).file.cause,129,562,970,18,faint)
  }else{
    s.cast.forEach((id,i)=>{
      const x=129+i*264, y=199
      portrait(c,id,x,y,224)
      txt(c,names[id],x,y+249,22,cream)
      txt(c,s.talk[i]?tag(s.pins[i]):'Not interviewed',x,y+278,17,brass)
      if(accuse)for(let p=0;p<(s.solo?1:2);p++){
        if(s.chosen[p]!==i)continue
        rect(c,x+p*114,y+301,109,33,p?warm:ice,3)
        txt(c,'P'+(p+1)+(s.agree[p]?'  ✓':''),x+p*114+54,y+317,17,ink,'center',800)
      }
      else if(s.talk[i])wrap(c,testimony(s,i),x,y+315,227,15,faint)
    })
    if(accuse){
      if(s.flash>0)hint(c,'You picked different suspects. Compare your evidence and agree.',561)
      else hint(c,'Match the metal and shape on the '+objectName(s)+'. Check the ledger against each alibi.',563)
    }
  }
  hint(c,accuse?'← →   Select     ·     Space   Confirm     ·     Shift   Back to the scene':ready(s)?'← →   Notes     ·     Space   Make an accusation':'← →   Switch between statements and evidence',613)
}
function puzzle(c,s){
  const k=s.index,v=s.clue
  backdropPanel(c)
  const b=s.solo?'Partner':s.local?'P2   Enter':'P2   Space'
  small(c,'Investigation   /   '+stations[k],204,144)
  title(c,methods[k],204,199,44)
  txt(c,'Shift   Cancel',1070,151,17,faint,'right')
  if(k===0){
    txt(c,'P1   Hold Space to raise the shutter.',204,260,23,ice)
    txt(c,s.solo?'Your partner catches the three latches. Keep the shutter up.':b+'   Tap as the needle crosses the gold band. Catch all three latches.',204,298,20,warm)
    rect(c,220,353,183,166,'#292d3c',5)
    const y=502-v.a*131
    for(let i=0;i<9;i++){
      const yy=355+i*17
      if(yy<y)rect(c,225,yy,173,14,'#93694c',2)
    }
    line(c,211,414,411,414,ice,4)
    txt(c,v.a>.68?'OPEN':'LIFT',311,481,18,ice,'center',800)
    for(let i=0;i<3;i++){
      const x=569+i*170
      diamond(c,x,395,25,v.n>i?brass:faint,v.n>i)
      txt(c,v.n>i?'✓':String(i+1),x,395,24,v.n>i?ink:cream,'center')
    }
    rect(c,482,460,522,19,'#3d4356',3)
    rect(c,482+522*(v.target-.18),460,522*.36,19,v.a>=.68?brass:'#827352',3)
    diamond(c,482+522*v.value,469,13,s.flash?red:cream,true)
  }else if(k===1){
    txt(c,'P1   Steer the blue light with left and right.',204,258,22,ice)
    txt(c,s.solo?'Your partner aims the amber beam. Keep both lights in the rings.':'P2   Use left and right to aim the amber light. Hold both lights in the rings.',204,295,20,warm)
    for(let i=0;i<2;i++){
      const x=235+i*438,y=398,t=i?1-v.target:v.target,q=i?v.b:v.a,col=i?warm:ice
      rect(c,x,y-6,370,12,'#3c4050',5)
      circle(c,x+t*370,y,32,'#10131f',brass,3)
      line(c,x+185,510,x+q*370,y,col+'35',19);line(c,x+185,510,x+q*370,y,col,3)
      diamond(c,x+185,510,15,col,true)
      glow(c,x+q*370,y,49,col);circle(c,x+q*370,y,9,cream)
    }
  }else{
    txt(c,s.solo?'P1   Hold Space during patrols. Release it to let your partner search.':'P1   Hold Space when the patrol is near to cover the search.',204,254,21,ice)
    txt(c,s.solo?'Keep watch through every red section.':b+'   Hold to search in green. Release when the patrol passes.',204,293,21,warm)
    const watch=v.value>2.15/3.6
    rect(c,220,374,500,19,'#69d9ac',4);rect(c,720,374,340,19,red,4)
    diamond(c,220+v.value*840,384,16,cream,true)
    txt(c,watch?'Patrol approaching   ·   Take cover':'All clear   ·   Search the records',640,441,27,watch?red:ice,'center')
    txt(c,'Suspicion',222,493,18,faint)
    meter(c,328,490,730,1-v.trust,red)
  }
  meter(c,207,553,865,v.hold,brass)
  hint(c,s.flash?'Try again, you’re close.':'Evidence recovered   ·   '+Math.round(v.hold*100)+'%',588)
}
export function draw(c,s,view){
  const {venue,file}=facts(s)
  backdrop(c,s,venue)
  if(s.view==='intro')cover(c,s,venue,file)
  if(s.view==='brief')brief(c,s,venue,file)
  if(s.view==='walk')hud(c,s,venue,view)
  if(s.view==='witness'||s.view==='solved')witness(c,s,file)
  if(s.view==='puzzle')puzzle(c,{...s,local:view.local})
  if(s.view==='book')book(c,s)
  if(s.view==='evidence')reveal(c,s,file)
  if(s.view==='wrong'){
    box(c,253,210,774,300);small(c,'Review your theory',304,266)
    title(c,'The evidence disagrees',304,328,43)
    wrap(c,'That guest could not have left both traces. Check your notes and compare the statements again.',304,387,644,22)
    hint(c,'Space   Reopen evidence',473)
  }
}
