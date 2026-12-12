import {drawMechanism} from './mechanisms.js'
import {upstairs,wingName,markers,lift,lobby,guard,shelf,instruction,books,bookTitles,hiddenFile} from './study.js'
import {names,roles,tag,testimony,detail,exhibit,facts,evidence,nearest,ready,stations,methods,objectName} from './game.js'
import {colors,player,pairName} from './group.js'
import {distance,paired,nextLead,zone,followUps,waitingForHelp} from './floor.js'
import {dossier} from './dossier.js'
import {returnsResult} from './returns.js'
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

function title(c,t,x,y,size=44,col=cream,align='left'){
  txt(c,t,x,y,size,col,align,400,true)
}
function hint(c,text,y=596){txt(c,text,640,y,18,brass,'center',600)}
function fade(c,y,h,top,bottom){
  const g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,top);g.addColorStop(1,bottom);rect(c,0,y,1280,h,g)
}
const done=(s,q)=>q.kind?(q===guard||q===shelf)&&s.study.solved:q.person?s.talk[q.index]:s.found[q.index]
const name=(s,q)=>q.label|| (q.person?names[s.cast[q.index]]:stations[s.tasks[q.index]])
function plan(c,s,i,w,yaw){
  const up=upstairs(s.p[i].z),x=22,y=627,scale=5.1
  rect(c,x,y,184,73,'#090f19c9',7)
  c.strokeStyle='#d5ba8685';c.lineWidth=1;c.strokeRect(x+6,y+6,172,61)
  const X=a=>x+92+a*scale,Z=b=>up?y+6+(b-24)*2.7:y+36+b*scale
  for(const a of [-6,6]){
    line(c,X(a),y+6,X(a),y+20,'#d5ba8685')
    line(c,X(a),y+52,X(a),y+67,'#d5ba8685')
  }
  for(const q of [...s.targets,...markers(s.p[i])]){
    if(upstairs(q.z)!==upstairs(s.p[i].z))continue
    const col=done(s,q)?'#71737b':q.person?cream:brass
    if(q.person)circle(c,X(q.x),Z(q.z),3.25,col)
    else diamond(c,X(q.x),Z(q.z),3.5,col,true)
  }
  for(const j of [...s.p.keys()].filter(j=>j!==i).concat(i)){
    const p=s.p[j]
    if(upstairs(p.z)!==up)continue
    c.save();c.translate(X(p.x),Z(p.z));c.rotate(j===i?yaw:p.yaw)
    c.fillStyle=colors[j];c.strokeStyle=ink;c.lineWidth=1.5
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
  const {venue}=facts(s),p=s.p[i],split=view.local,group=!!s.panels,caller=waitingForHelp(s,i)
  const item=nearest(s,i),guide=nextLead(s,i),area=upstairs(p.z)?wingName(p.x,p.z):venue.zones[zone(p.x)]
  const yaw=view.me===i&&view.eye?view.eye[0]:p.yaw
  const primary=split&&i?'Enter':'Space',secondary=split&&i?'/':'Shift'
  fade(c,0,117,'#03060caa','#03060c00')
  fade(c,610,110,'#05070b00','#070a1294')
  if(split){
    const offset=i?101:0
    txt(c,'P'+(i+1),offset+24,36,20,i?warm:ice,'left',800)
    txt(c,area,offset+66,36,20,cream)
  }else{
    small(c,venue.name,28,31)
    title(c,area,28,63,27)
    txt(c,s.talk.filter(Boolean).length+'/'+s.cast.length+' guests     '+s.found.filter(Boolean).length+'/'+s.found.length+' clues',1108,37,18,cream,'right')
  }
  if(s.talk.every(Boolean)&&!followUps(s)){
    const n=s.desk.returned
    const msg=n===3?'✓ Lost & Found  3/3':secondary+'   Lost & Found  '+n+'/3'
    pill(c,msg,split?511:1007,67,n===3?ice:brass)
  }
  for(const q of [...s.targets,...markers(s.p[i])]){
    if(upstairs(q.z)!==upstairs(s.p[i].z))continue
    const d=distance(p,q)
    if(d>9.5)continue
    const at=project(q.x,q.person?2.01:s.tasks[q.index]===6?.92:2.05,q.z)
    if(!at||at[1]<104||at[1]>552)continue
    const [x,y]=at,col=done(s,q)?'#adaeae':q.person?cream:brass
    c.save()
    c.globalAlpha=clamp((10-d)/2,.22,1)
    if(x>80&&x<w-80&&d<7.6)pill(c,(done(s,q)?'✓   ':'')+name(s,q),x,y-21,col)
    if(q.person)circle(c,x,y+5,4,col,'#0c141d',1.7)
    else {diamond(c,x,y+6,7,'#13101d',true);diamond(c,x,y+6,5,col,true)}
    c.restore()
  }
  for(const [j,pal] of s.p.entries()){
    if(j===i||distance(pal,p)<.59)continue
    const above=project(pal.x,2.04+pal.height,pal.z)
    if(above&&above[1]>96&&above[0]>60&&above[0]<w-60){
      pill(c,s.solo?'Partner':player(j),above[0],above[1],colors[j])
    }
  }
  if(group){
    pill(c,player(i)+'  ·  You',74,594,colors[i])
    const need=followUps(s)
    if(need)txt(c,need+' more follow-up'+(need===1?'':'s')+'   ·   Shift in interviews',1108,66,16,brass,'right')
    let y=111
    for(const table of Object.values(s.tables)){
      pill(c,pairName(table.pair)+'   ·   '+stations[s.tasks[table.index]],1080,y,faint)
      y+=35
    }
    if(s.study.guard>=0){
      const guard=s.study.guard,reader=s.panels[guard]?.owner
      pill(c,player(guard)+' on guard   ·   '+(reader==null?'Reader needed':player(reader)+' searching'),1080,y,brass)
    }
  }
  circle(c,w/2,360,item?5:2.8,item?brass:'#ffffffdc','#07091a95',1.6)
  if((!item||done(s,item))&&!ready(s))compass(c,s,p,yaw,guide,w)
  const mx=w/2
  let prompt=''
  const v=s.study
  if(v.caught>0)prompt='The guard turned back. Try again together.'
  else if(v.ask>0)prompt='Check the sun gallery and the ball maze first.'
  else if(v.time>0&&(!group||!item||item===guard||item===shelf)){
    const talking=!s.solo&&i===v.guard
    if(talking)prompt='Keep holding '+primary+'. Tell your partner to pull the '+books[v.target].toLowerCase()+' book.'
    else if(item===shelf)prompt=primary+'   Search the books'
    else prompt=s.solo?'Enter the study. Find the '+books[v.target].toLowerCase()+' book.':'Go past the guard to the bookcase.'
    pill(c,'Study open    '+Math.ceil(v.time)+'s',mx,516,v.time<6?red:ice)
  }
  else if(ready(s))prompt=secondary+'    Compare clues and accuse'
  else if(s.wait[i]>0)prompt=group?'Called for help   ·   Stay here':'Called your partner   ·   Stay here'
  else if(!s.solo&&caller>=0&&!item)prompt=group?player(caller)+' needs help at the marked clue':'Your partner needs you at the marked clue'
  else if(item){
    const k=item.index
    const verb=s.tables?.[k]&&!item.person?'Watch '+pairName(s.tables[k].pair):item.kind?instruction(s,item,i):item.person?'Talk to '+name(s,item):s.found[k]?'Review '+name(s,item):paired(s,k)?methods[s.tasks[k]]:'Call partner to '+stations[s.tasks[k]].toLowerCase()
    prompt=primary+'    '+verb
  }else if(s.flash>0)prompt='Get closer to a guest or gold marker'
  if(group&&item?.person&&followUps(s)&&!s.pressed[item.index])prompt+='   ·   Shift to follow up'
  if(prompt)pill(c,prompt,mx,572,cream)
  plan(c,s,i,w,yaw)
  if(p.arrival>0)rect(c,0,0,w,720,"rgba(5,9,17,"+clamp(p.arrival*2,0,1)+")")
  if(split){
    txt(c,i?'↑ ↓  Walk    ← →  Turn':'WASD  Walk    Q E  Turn',311,663,15,cream,'center')
    txt(c,primary+'  Interact    '+(i?'K':'J')+'  Jump    '+secondary+'  Book',349,686,15,brass,'center')
  }else{
    if(!view.locked&&s.age<12)pill(c,'WASD   Walk     ·     Drag or Q / E   Look     ·     Click   Mouse look',640,643,faint)
    txt(c,(item?'Space    Interact        J    Jump':'Space or J    Jump')+'        Shift    Casebook',640,683,17,cream,'center')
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
    small(c,'Case file    /    '+String(1+s.venue*10+s.caseNo).padStart(2,'0'),640,488,brass,'center')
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
  txt(c,s.cast.length+' guests. '+s.found.length+' clues. One alibi to disprove.',136,510,19,cream)
  if(s.panels)txt(c,'Ask '+followUps(s)+' guests for details. Solve tables in pairs. Vote together.',136,542,17,ice)
  else txt(c,'Optional    Match lost items to guests in your casebook.',136,542,17,ice)
  txt(c,'Space    Start investigating',136,579,19,brass,'left',800)
}
function interview(c,s){
  const solved=s.view==='solved',k=solved?s.killer:s.index
  const id=s.cast[k],file=facts(s).file
  fade(c,334,386,'#04081200','#03050afa')
  const color=solved?ice:brass
  small(c,solved?'Case solved':roles[id]+(s.press?'   /   Follow-up':'   /   Statement'),129,479,color)
  title(c,names[id],126,521,36)
  if(!solved){
    txt(c,objectName(s).toUpperCase()+'     '+tag(s.pins[k])+'     /     Shoes  EU '+s.sizes[k],1151,519,18,brass,'right')
    wrap(c,'“'+(s.press?detail(s,k):testimony(s,k))+'”',128,578,1005,25,cream,true)
    txt(c,s.press?'Shift    Original statement':'Shift    Ask for details',128,673,17,ice)
  }else{
    const y=wrap(c,file.motive,128,565,1014,22,cream,true)
    wrap(c,file.twist,128,y+6,999,17,faint)
    if(s.desk.returned)txt(c,returnsResult(s),128,673,17,ice)
  }
  txt(c,solved?'Space    Close the case':'Space    Continue',1150,673,17,color,'right')
}
function reveal(c,s,file){
  const k=s.index,record=exhibit(s)
  const print=s.tasks[k]===6
  const header=print?'Shoe print   ·   EU '+s.printSize:[record.metal+' fragment',record.emblem+' emblem',record.object,'Verified timeline','Supporting evidence'][k]
  const fade=c.createLinearGradient(634,0,1280,0)
  fade.addColorStop(0,'#080b1300');fade.addColorStop(.21,'#090b12ed');fade.addColorStop(1,'#060811f7')
  rect(c,634,0,646,720,fade)
  small(c,'Exhibit 0'+(k+1)+'    /    '+stations[s.tasks[k]],769,144)
  title(c,header,768,202,33)
  line(c,769,236,1212,236,'#cdb281a6')
  const after=wrap(c,evidence(s,k),769,279,438,k===4?20:23,cream,true)
  const note=print?'Two guests wear this size. Which one also wore the right badge?':[
    'The metal rules out some of the guests. Check the emblem too.',
    'Look for this shape on the guest badges in your notes.',
    'What does this suggest the killer had to lose?',
    'Compare this record with the statements of the two matching guests.',
    'Which detail in the interviews does this confirm?'
  ][k]
  const next=Math.max(451,after+25)
  small(c,'Detective’s note',769,next)
  wrap(c,note,769,next+38,425,19,faint)
  txt(c,'Space    File evidence',769,642,19,brass)
  pill(c,'WASD or arrows    Inspect',383,661,cream)
}
function puzzle(c,s,view){
  const first=player(s.pair?.[0]??0),other=player(s.pair?.[1]??1)
  const k=s.tasks[s.index],v=s.clue,second=s.solo?'Partner':other+(view.local?'   Enter':'   Space')
  if(k===1||k===7){drawMechanism(c,s,view);return}
  if(k===6){
    fade(c,0,90,'#050815dc','#05081500')
    box(c,741,112,472,494,'#0c101cf5')
    small(c,'Forensics    /    Footprints',781,158)
    title(c,'Measure the print',780,213,38)
    line(c,781,249,1174,249,'#cdb281a6')
    wrap(c,'Read the EU size on the gauge, then record the matching shoe size.',781,291,380,22,cream,true)
    rect(c,785,368,380,85,'#222431',7)
    title(c,'EU  '+v.size,975,409,43,brass,'center')
    txt(c,'‹',821,402,46,cream,'center');txt(c,'›',1131,402,46,cream,'center')
    txt(c,s.flash?'Check the gauge and try again.':'←  →    Change size',975,488,19,s.flash?red:faint,'center')
    pill(c,'Space   Record size',975,549,brass)
    if(view.me>=0)txt(c,'Shift    Cancel',977,657,17,cream,'center')
    return
  }
  fade(c,0,118,'#050815ed','#05081500')
  small(c,stations[k],34,31)
  title(c,methods[k],34,69,33)
  if(view.me>=0)txt(c,'Shift   Cancel',1096,38,17,faint,'right')
  fade(c,439,281,'#04071100','#040711f8')
  const guide=(a,b)=>{
    txt(c,a,640,585,20,ice,'center')
    txt(c,b,640,616,20,warm,'center')
  }
  if(k===0){
    guide(first+'    Hold Space to raise the shutter.',s.solo?'Keep it up while your partner catches the latches.':second+'    Tap when the needle crosses the gold band.')
    pill(c,v.a>=.68?'OPEN   ·   '+v.n+' / 3':'LIFT   ·   '+Math.round(v.a*100)+'%',640,493,v.a>=.68?ice:cream)
    rect(c,410,529,460,10,'#434458',5)
    rect(c,410+460*(v.target-.18),529,460*.36,10,v.a>=.68?brass:'#887658',5)
    diamond(c,410+460*v.value,534,10,s.flash?red:cream,true)
  }else if(k===3){
    guide(first+'    Tune the blue frequency with A and D.',s.solo?'Hold the station when the signal turns green.':other+'    Tune amber with left and right. Hold both signals in green.')
    for(let i=0;i<2;i++){
      const x=261+402*i,f=v.frequency[i],y=524,val=i?v.b:v.a
      const ratio=Math.max(0,1-Math.abs(f-val)*.65)
      rect(c,x-14,y-32,383,71,'#080b12d9',8)
      txt(c,(i?'AMBER':'BLUE')+'   '+Math.floor(100*ratio)+'%',x+4,y-11,16,i?warm:ice)
      line(c,x+6,y+14,x+342,y+14,'#707483',4)
      line(c,x+174+168*f-25,y+14,x+174+168*f+25,y+14,'#68ebad',7)
      diamond(c,x+174+168*val,y+14,8,i?warm:ice,true)
    }
  }else if(k===4){
    const dial=v.dials[v.n]
    const digit=i=>s.solo||view.local||view.me>=0&&view.me!==i?dial[i]:'?'
    pill(c,'Combination    '+(v.n+1)+' / 3',640,475,brass)
    for(let i=0;i<2;i++){
      const x=440+i*400
      rect(c,x-168,501,336,53,'#060918e0',8)
      txt(c,(i?other:first)+'    '+(v.ready[i]?'✓ LOCKED':(i?v.b:v.a)+'    /    Target '+digit(i)),x,528,21,v.ready[i]?'#89f1bd':i?warm:ice,'center',800)
    }
    guide(view.me<0?'Each investigator can only see the other’s digit.':s.solo?'A / D to change your digit. Space to lock it.':view.local?'Set each wheel to its target with A/D and arrows.':'Read out the target for your partner. Your own target is hidden.',
      s.solo?'Your partner sets the second wheel.':'Tap left or right to change a digit. '+(view.local?'Space and Enter':'Both press Space')+' to lock.')
  }else if(k===5){
    const active=s.solo?0:v.n%2,writer=s.solo||view.local||active===view.me
    const arrow=d=>d<0?'←':'→'
    for(let n=0;n<6;n++){
      const x=460+n*72
      rect(c,x-29,491,58,62,n===v.n?'#ffe09b':'#0a1020ec',7)
      const visible=n<v.n||n===v.n&&(s.solo||view.local||view.me>=0&&!writer)
      txt(c,visible?arrow(v.code[n]):n===v.n?'?':'·',x,519,30,n===v.n?ink:n<v.n?ice:faint,'center',800)
    }
    guide(view.me<0?player(s.pair[active])+' types the arrow.':s.solo?'Tap A or D to type each arrow.':view.local?'P'+(active+1)+' types the gold arrow with '+(active?'← / →':'A / D')+'.':writer?'Your turn. Ask your partner which arrow to type.':'Call out the gold arrow to your partner.',
      s.solo?'A mistake erases the last keystroke.':'Take turns typing. Only the reader can see the next arrow online.')
  }else{
    guide(s.solo?'Hold Space during patrols. Release it while the path is clear.':first+'    Hold Space when the patrol passes to cover the search.',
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
function library(c,s,view){
  const v=s.study,i=s.owner,see=s.solo||view.local||view.me===v.guard
  fade(c,0,153,'#040810fe','#04081000')
  fade(c,491,229,'#03051000','#040812f8')
  small(c,'Private study    /    '+(s.view==='secret'?'Hidden compartment':'Bookcase'),48,46)
  if(s.view==='secret'){
    if(s.clock<1.34)return
    box(c,65,330,529,297,'#080e18f7')
    small(c,'Recovered letter',103,377)
    title(c,'A second story',102,427,35)
    wrap(c,hiddenFile(s),103,479,450,21,cream,true)
    txt(c,'Space    File letter',103,584,18,brass)
    return
  }
  const time=Math.ceil(v.time)
  pill(c,time+'s   ·   '+(s.solo?'Your partner is on watch':'P'+(v.guard+1)+'   Keep holding '+(view.local&&v.guard?'Enter':'Space')),640,85,time<=6?red:ice)
  const msg='The guard says “'+books[v.target]+'”.'
  pill(c,see?msg:'Ask your partner which color the guard mentioned.',640,148,cream)
  for(let j=0;j<5;j++){
    const x=640+(j-2)*155
    const hit=j===v.pick
    if(hit){c.strokeStyle=ice;c.lineWidth=3;c.strokeRect(x-71,200,142,298)}
    pill(c,(j+1)+'   '+books[j],x,536,hit?ice:cream)
  }
  title(c,s.flash?'Wrong book. Try another.':bookTitles[v.pick],640,594,33,s.flash?red:cream,'center')
  hint(c,(s.solo?'':'P'+(i+1)+'     ')+(view.local&&i?'← →    Browse      Enter    Pull':'A / D    Browse      Space    Pull'),661)
}
export function paintOverlay(c,s,view,reduced){
  if(s.view==='books'||s.view==='secret'){library(c,s,view);return}
  if(s.view==='walk'){
    if(view.local){
      line(c,640,0,640,720,'#09090d',5)
      pill(c,s.talk.filter(Boolean).length+'/'+s.cast.length+' guests      '+s.found.filter(Boolean).length+'/'+s.found.length+' clues',640,38,cream)
    }
    return
  }
  if(s.view==='intro')letterbox(c,s,reduced)
  if(s.view==='brief')briefing(c,s)
  if(s.view==='witness'||s.view==='solved')interview(c,s)
  if(s.view==='puzzle'){
    if(s.pair){
      const seat=s.pair.indexOf(view.me)
      puzzle(c,s,{...view,me:seat})
      pill(c,(seat<0?'Watching   ·   ':'')+pairName(s.pair)+(seat<0?'    ·    Shift to return':'    ·    You are '+player(view.me)),640,89,seat<0?cream:seat?warm:ice)
    }else puzzle(c,s,view)
  }
  if(s.view==='book'||s.view==='proof')dossier(c,s,view)
  if(s.view==='evidence')reveal(c,s)
  if(s.view==='wrong'){
    fade(c,320,400,'#05081400','#070910fa')
    title(c,'The evidence disagrees',640,504,41,cream,'center')
    wrap(c,s.failure,252,560,785,20,cream)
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
