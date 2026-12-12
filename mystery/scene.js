import {names,roles,tag,testimony,facts,evidence,nearest,ready,stations,methods,objectName} from './game.js'
import {targets,distance,paired,nextLead,zone} from './floor.js'
import {portrait} from './people.js'
import {clamp,glow,rect,circle,line,TAU} from '../lib/kit.js'

const cream='#fff1d6',brass='#fac678',ice='#70f4ef',warm='#ffb16b',ink='#0e1119',faint='#bbbfcb',red='#ff857b'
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

function book(c,s,view){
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
  hint(c,accuse?(view.local?'A/D or arrows    ·    Space and Enter to confirm    ·    Shift to explore':'← →   Select     ·     Space   Confirm     ·     Shift   Back to the scene'):ready(s)?'← →   Notes     ·     Space   Make an accusation':'← →   Switch between statements and evidence',613)
}

function title(c,t,x,y,size=44,col=cream,align='left'){
  txt(c,t,x,y,size,col,align,400,true)
}
function hint(c,text,y=596){txt(c,text,640,y,18,brass,'center',600)}
function fade(c,y,h,top,bottom){
  const g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,top);g.addColorStop(1,bottom);rect(c,0,y,1280,h,g)
}
const done=(s,q)=>q.person?s.talk[q.index]:s.found[q.index]
const name=(s,q)=>q.person?names[s.cast[q.index]]:stations[q.index]
function plan(c,s,i,w,yaw){
  const x=22,y=627,scale=5.1
  rect(c,x,y,184,73,'#090f19c9',7)
  c.strokeStyle='#d5ba8685';c.lineWidth=1;c.strokeRect(x+6,y+6,172,61)
  const X=a=>x+92+a*scale,Z=b=>y+36+b*scale
  for(const a of [-6,6]){
    line(c,X(a),y+6,X(a),y+20,'#d5ba8685')
    line(c,X(a),y+52,X(a),y+67,'#d5ba8685')
  }
  for(const q of targets){
    const col=done(s,q)?'#71737b':q.person?cream:brass
    if(q.person)circle(c,X(q.x),Z(q.z),3.25,col)
    else diamond(c,X(q.x),Z(q.z),3.5,col,true)
  }
  for(const j of [1-i,i]){
    const p=s.p[j]
    c.save();c.translate(X(p.x),Z(p.z));c.rotate(j===i?yaw:p.yaw)
    c.fillStyle=j?warm:ice;c.strokeStyle=ink;c.lineWidth=1.5
    c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,3);c.lineTo(-5,5);c.closePath();c.stroke();c.fill()
    c.restore()
  }
}
function compass(c,s,p,yaw,item,w){
  const mid=w/2,y=w===640?90:41
  if(!item)return
  const d=distance(p,item),a=Math.atan2(item.x-p.x,p.z-item.z)-yaw
  const offset=Math.atan2(Math.sin(a),Math.cos(a))
  const text=name(s,item)+'   ·   '+Math.ceil(d)+' m'
  pill(c,text,mid,y,brass)
  if(Math.abs(offset)>.36){
    const side=Math.sign(offset),x=mid+side*(c.measureText(text).width/2+30)
    for(const dy of [-1,1])line(c,x,y+dy*6,x+side*6,y,brass,2.5)
  }
}
export function paintView(c,s,view,i,w,project){
  const {venue}=facts(s),p=s.p[i],pal=s.p[1-i],split=view.local
  const item=nearest(s,i),guide=nextLead(s,i)
  const yaw=view.me===i&&view.eye?view.eye[0]:p.yaw
  const primary=split&&i?'Enter':'Space',secondary=split&&i?'/':'Shift'
  fade(c,0,117,'#03060caa','#03060c00')
  fade(c,610,110,'#05070b00','#070a1294')
  if(split){
    const offset=i?101:0
    txt(c,'P'+(i+1),offset+24,36,20,i?warm:ice,'left',800)
    txt(c,venue.zones[zone(p.x)],offset+66,36,20,cream)
  }else{
    small(c,venue.name,28,31)
    title(c,venue.zones[zone(p.x)],28,63,27)
    txt(c,s.talk.filter(Boolean).length+'/4 guests     '+s.found.filter(Boolean).length+'/3 clues',1108,37,18,cream,'right')
  }
  for(const q of targets){
    const d=distance(p,q)
    if(d>9.5)continue
    const at=project(q.x,q.person?2.01:2.05,q.z)
    if(!at||at[1]<104||at[1]>552)continue
    const [x,y]=at,col=done(s,q)?'#adaeae':q.person?cream:brass
    c.save()
    c.globalAlpha=clamp((10-d)/2,.22,1)
    if(x>80&&x<w-80&&d<7.6)pill(c,(done(s,q)?'✓   ':'')+name(s,q),x,y-21,col)
    if(q.person)circle(c,x,y+5,4,col,'#0c141d',1.7)
    else {diamond(c,x,y+6,7,'#13101d',true);diamond(c,x,y+6,5,col,true)}
    c.restore()
  }
  const above=project(pal.x,2.04,pal.z)
  if(above&&above[1]>96&&above[0]>60&&above[0]<w-60){
    pill(c,s.solo?'Partner':'P'+(2-i),above[0],above[1],i?ice:warm)
  }
  circle(c,w/2,360,item?5:2.8,item?brass:'#ffffffdc','#07091a95',1.6)
  if((!item||done(s,item))&&!ready(s))compass(c,s,p,yaw,guide,w)
  const mx=w/2
  let prompt=''
  if(ready(s))prompt=secondary+'    Compare clues and accuse'
  else if(s.wait[i]>0)prompt='Called your partner   ·   Stay here'
  else if(!s.solo&&s.wait[1-i]>0&&!item)prompt='Your partner needs you at the marked clue'
  else if(item){
    const k=item.index
    const verb=item.person?'Talk to '+name(s,item):s.found[k]?'Review '+name(s,item):paired(s,k)?methods[k]:'Call partner to '+stations[k].toLowerCase()
    prompt=primary+'    '+verb
  }else if(s.flash>0)prompt='Get closer to a guest or gold marker'
  if(prompt)pill(c,prompt,mx,572,cream)
  plan(c,s,i,w,yaw)
  if(split){
    txt(c,i?'↑ ↓  Walk    ← →  Turn':'WASD  Walk    Q E  Turn',311,663,15,cream,'center')
    txt(c,primary+'  Interact    '+secondary+'  Book',311,686,15,brass,'center')
  }else{
    if(!view.locked&&s.age<12)pill(c,'WASD   Walk     ·     Drag or Q / E   Look     ·     Click   Mouse look',640,643,faint)
    txt(c,'Space    Interact        Shift    Casebook',640,683,17,cream,'center')
  }
}
function letterbox(c,s,reduced){
  const {venue,file}=facts(s),t=s.clock
  rect(c,0,0,1280,63,'#08090b');rect(c,0,639,1280,81,'#08090b')
  small(c,venue.name,39,678)
  txt(c,'Space   Skip',1235,678,16,faint,'right')
  if(t>4.31||reduced){
    c.save()
    c.globalAlpha=reduced?1:clamp((t-4.31)*4,0,1)
    fade(c,350,289,'#03070a00','#030509d9')
    small(c,'Case file    /    '+String(1+s.venue*4+s.caseNo).padStart(2,'0'),640,488,brass,'center')
    title(c,file.title,640,550,57,cream,'center')
    c.restore()
  }
}
function briefing(c,s){
  const {venue,file}=facts(s)
  fade(c,0,720,'#080b1455','#050812dc')
  box(c,92,106,627,504,'#0c111bef')
  small(c,'Assignment   /   '+venue.name,136,154)
  title(c,file.title,136,212,39)
  line(c,136,253,676,253,'#a08a5c')
  const y=wrap(c,file.brief,136,293,535,22,cream,true)
  wrap(c,file.cause,136,Math.max(y+20,404),534,18,faint)
  txt(c,'Question four guests. Find three clues.',136,510,19,cream)
  txt(c,'Space    Start investigating',136,561,19,brass,'left',800)
}
function interview(c,s){
  const solved=s.view==='solved',k=solved?s.killer:s.index
  const id=s.cast[k],file=facts(s).file
  fade(c,334,386,'#04081200','#03050afa')
  const color=solved?ice:brass
  small(c,solved?'Case solved':roles[id],129,479,color)
  title(c,names[id],126,521,36)
  if(!solved){
    txt(c,objectName(s).toUpperCase()+'     '+tag(s.pins[k]),1151,519,18,brass,'right')
    wrap(c,'“'+testimony(s,k)+'”',128,578,1005,25,cream,true)
  }else{
    const y=wrap(c,file.motive,128,565,1014,22,cream,true)
    wrap(c,file.twist,128,y+6,999,17,faint)
  }
  txt(c,solved?'Space    Close the case':'Space    Continue',1150,673,17,color,'right')
}
function reveal(c,s){
  fade(c,308,412,'#04081200','#050812fe')
  const k=s.index
  small(c,'Evidence    /    0'+(k+1),117,478)
  title(c,stations[k],115,522,35)
  wrap(c,evidence(s,k),117,566,1025,21,cream,true)
  txt(c,'Space    Return to the scene',1153,674,17,brass,'right')
}
function puzzle(c,s,view){
  const k=s.index,v=s.clue,second=s.solo?'Partner':view.local?'P2   Enter':'P2   Space'
  fade(c,0,118,'#050815ed','#05081500')
  small(c,stations[k],34,31)
  title(c,methods[k],34,69,33)
  txt(c,'Shift   Cancel',1096,38,17,faint,'right')
  fade(c,439,281,'#04071100','#040711f8')
  const guide=(a,b)=>{
    txt(c,a,640,585,20,ice,'center')
    txt(c,b,640,616,20,warm,'center')
  }
  if(k===0){
    guide('P1    Hold Space to raise the shutter.',s.solo?'Keep it up while your partner catches the latches.':second+'    Tap when the needle crosses the gold band.')
    pill(c,v.a>=.68?'OPEN   ·   '+v.n+' / 3':'LIFT   ·   '+Math.round(v.a*100)+'%',640,493,v.a>=.68?ice:cream)
    rect(c,410,529,460,10,'#434458',5)
    rect(c,410+460*(v.target-.18),529,460*.36,10,v.a>=.68?brass:'#887658',5)
    diamond(c,410+460*v.value,534,10,s.flash?red:cream,true)
  }else if(k===1){
    guide('P1    Use A and D to guide the blue light into the center ring.',s.solo?'Your partner aims the amber light. Hold the beams together.':'P2    Steer the amber light with left and right. Hold the beams together.')
    for(let i=0;i<2;i++){
      const x=302+i*362,y=526,target=i?1-v.target:v.target,value=i?v.b:v.a,col=i?warm:ice
      rect(c,x,y-3,314,6,'#3e4051',5)
      circle(c,x+target*314,y,23,'#141628',brass,2)
      glow(c,x+value*314,y,31,col+'a8')
      circle(c,x+value*314,y,7,col)
    }
  }else{
    guide(s.solo?'Hold Space during patrols. Release it while the path is clear.':'P1    Hold Space when the patrol passes to cover the search.',
      s.solo?'Your partner searches during the green part.':second+'    Hold to search in green. Release during red.')
    const danger=v.value>2.15/3.6
    pill(c,danger?'Patrol approaching   ·   Take cover':'All clear   ·   Search the records',640,491,danger?red:ice)
    rect(c,354,528,342,12,'#69d9ac',5);rect(c,696,528,230,12,red,5)
    diamond(c,354+v.value*572,534,10,cream,true)
    if(v.trust<1)meter(c,353,550,572,1-v.trust,red)
  }
  meter(c,284,652,712,v.hold,brass)
  hint(c,s.flash?'Try again':'Evidence recovered    '+Math.round(v.hold*100)+'%',684)
}
export function paintOverlay(c,s,view,reduced){
  if(s.view==='walk'){
    if(view.local){
      line(c,640,0,640,720,'#09090d',5)
      pill(c,s.talk.filter(Boolean).length+'/4 guests      '+s.found.filter(Boolean).length+'/3 clues',640,38,cream)
    }
    return
  }
  if(s.view==='intro')letterbox(c,s,reduced)
  if(s.view==='brief')briefing(c,s)
  if(s.view==='witness'||s.view==='solved')interview(c,s)
  if(s.view==='puzzle')puzzle(c,s,view)
  if(s.view==='book')book(c,s,view)
  if(s.view==='evidence')reveal(c,s)
  if(s.view==='wrong'){
    fade(c,320,400,'#05081400','#070910fa')
    title(c,'The evidence disagrees',640,504,41,cream,'center')
    hint(c,'That guest could not have left both traces. Check the statements again.',565)
    hint(c,'Space    Reopen the casebook',645)
  }
}
// Shown only while WebGL initializes, never as a substitute for the scene.
export function draw(c,s,view){
  rect(c,0,0,1280,720,'#0a0c13')
  title(c,'Murder Mystery',640,306,54,cream,'center')
  hint(c,view.failed?'WebGL 2 is unavailable. Check graphics acceleration, then reopen the game.':'Entering '+facts(s).venue.name+'…',395)
  if(view.failed)hint(c,'Esc    Back to the pause menu',464)
}
