import {upstairs,wingName} from './study.js'
import {zone} from './floor.js'
import {colors as partyColors,player} from './group.js'
import {fileNumber} from './cases.js'
// Painted once per page size. Even the paper flecks are seeded so the pages
// stay still when the player leafs through the statements.
import {rng,rect,line,circle} from '../lib/kit.js'
import {portrait} from './people.js'
import {stations,facts,names,roles,tag,testimony,detail,caseLead,reasons,ready,objectName} from './game.js'

const ink='#322315',red='#8a3026',gray='#65523d',cream='#fff3d3',gold='#ffcd7c'
const pens=['#0b6073','#ae3524'],badges=['#72efe8','#ffb16b']
let pages
function letter(c,str,x,y,size=20,color=ink,weight=600,align='left',family='Outfit'){
  c.fillStyle=color;c.textBaseline='middle';c.textAlign=align
  c.font=weight+' '+size+'px '+family+',serif'
  c.fillText(str,x,y)
}
function type(c,str,x,y,size=16,color=gray,align='left'){
  letter(c,str,x,y,size,color,700,align,'Consolas, monospace')
}
function serif(c,str,x,y,size=30,color=ink,align='left'){
  letter(c,str,x,y,size,color,400,align,'Georgia')
}
function paragraph(c,str,x,y,width,size=19,color=ink,face='Georgia'){
  c.font='400 '+size+'px '+face+',serif'
  let words=''
  for(const word of str.split(' ')){
    const next=words?words+' '+word:word
    if(words&&c.measureText(next).width>width){
      letter(c,words,x,y,size,color,400,'left',face)
      y+=size*1.2;words=word
    }else words=next
  }
  letter(c,words,x,y,size,color,400,'left',face)
  return y+size*1.2
}
function folio(){
  const layer=document.createElement('canvas')
  layer.width=1536;layer.height=864
  const c=layer.getContext('2d')
  c.scale(1.2,1.2)
  c.shadowColor='#000c';c.shadowBlur=35;c.shadowOffsetY=16
  rect(c,60,55,1160,578,'#32201c',16)
  c.shadowBlur=c.shadowOffsetY=0;c.shadowColor='transparent'
  c.strokeStyle='#9f784e';c.lineWidth=1.4;c.setLineDash([3,4])
  c.beginPath();c.roundRect(68,63,1144,562,10);c.stroke();c.setLineDash([])
  for(let k=4;k>=0;k--){
    const x=84-k*2,y=71+k*3
    const g=c.createLinearGradient(84,0,1196,0)
    for(const [offset,col] of [[0,'#dbbd8d'],[.08,'#f6e6bf'],[.39,'#f2e7c9'],[.472,'#e9d5b0'],[.498,'#ae936e'],[.5,'#74583c'],[.515,'#d2b793'],[.546,'#f3e3c4'],[.927,'#eee1bd'],[1,'#d8c095']])g.addColorStop(offset,col)
    rect(c,x,y,1280-2*x,535,k?k%2?'#b69c72':'#dcc498':g,7)
  }
  const r=rng(421)
  for(let n=0;n<41000;n++){
    c.fillStyle=n%4?'#51391c0a':'#fffbe719'
    c.fillRect(86+r()*1108,73+r()*530,r()*2.3+.2,r()*1.55+.36)
  }
  for(const base of [110,674]){
    line(c,base,123,base+496,123,'#806648',1.4)
    line(c,base,128,base+496,128,'#a68455',.6)
  }
  for(const y of [127,157,511,541]){
    for(const x of [620,660])circle(c,x,y,5,'#4a3220')
    line(c,620,y,660,y,'#38261996',6)
    line(c,620,y-2,660,y-2,'#b28c48',5)
    line(c,621,y-3,659,y-3,'#ffe69d',1.15)
  }
  return layer
}
function photo(c,id,x,y,w,angle=0,frame='#fff7dd'){
  c.save();c.translate(x+w/2,y+w/2);c.rotate(angle)
  c.shadowColor='#36160c66';c.shadowBlur=9;c.shadowOffsetY=3
  rect(c,-w/2-5,-w/2-5,w+10,w+14,frame,1)
  c.shadowColor='transparent'
  portrait(c,id,-w/2,-w/2,w)
  c.restore()
}
function backdrop(c){
  rect(c,0,0,1280,720,'#040610b3')
  pages??=folio()
  c.drawImage(pages,0,0,1280,720)
}
function stamp(c,x,y,str,fg=red){
  c.save();c.translate(x,y);c.rotate(-.075)
  c.font='800 14px Outfit'
  const w=c.measureText(str).width+22
  c.lineWidth=1.6;c.strokeStyle=fg;c.strokeRect(-w,-15,w,29)
  letter(c,str,-w/2,0,14,fg,800,'center')
  c.restore()
}
function hint(c,str,y=665,color=cream){
  c.save();c.shadowColor='#070911';c.shadowBlur=5
  letter(c,str,640,y,19,color,600,'center')
  c.restore()
}
function quotes(c,s,i,x,y,w){
  const top=paragraph(c,'“'+testimony(s,i)+'”',x,y,w,20)
  if(s.pressed[i]){
    type(c,'FOLLOW-UP',x,top+13,14,red)
    paragraph(c,'“'+detail(s,i)+'”',x,top+41,w,18,gray)
  }else{
    letter(c,'Ask this guest for details with Shift during the interview.',x,top+20,16,gray,400)
  }
}
function traces(c,s,lead,file){
  serif(c,'Physical evidence',674,165,29)
  const [metal,shape]=tag(s.pins[s.killer]).split(' · ')
  const clues=[s.found[0]?metal:'—',s.found[1]?shape:'—',s.found.at(-1)?'EU '+s.printSize:'—']
  for(const [i,title] of ['METAL','EMBLEM','SHOE PRINT'].entries()){
    const x=675+167*i
    rect(c,x,197,156,68,'#754e2415',4)
    type(c,title,x+15,215,14,gray)
    letter(c,clues[i],x+15,243,23,ink,800)
  }
  const both=s.found[0]&&s.found[1]
  const fits=s.cast.map((id,i)=>s.talk[i]&&s.pins[i]===s.pins[s.killer]?names[id]:'').filter(Boolean)
  const msg=both?(fits.length?'Badge match    '+fits.join('  /  '):'Interview the guests to compare their badges.'):'Collect both badge fragments to compare guests.'
  letter(c,msg,675,289,17,both?red:gray,600)
  line(c,675,313,1169,313,'#a98c65')
  let y=342
  for(let n=2;n<s.found.length-1;n++){
    const text=[null,null,file.evidence,file.twist,file.record][n]
    const label=[null,null,lead.object,'Verified timeline','Supporting evidence'][n]
    type(c,'0'+(n+1)+'    '+(s.found[n]?label:stations[s.tasks[n]]).toUpperCase(),675,y,14,red)
    if(s.found[n])paragraph(c,text,675,y+23,485,s.found.length>5?16:19,ink)
    else letter(c,'Check '+(upstairs(s.benches[n][1])?wingName(...s.benches[n]):facts(s).venue.zones[zone(s.benches[n][0])])+'.',675,y+23,17,gray,400)
    y+=s.found.length>5?88:116
  }
}
function lostProperty(c,s,view){
  const {claims,returned,errors}=s.desk,claim=claims[returned]
  const left=s.talk.filter(t=>!t).length
  type(c,'GUEST REGISTER    /    CHECK-IN ORDER',110,100,16)
  type(c,'LOST & FOUND    /    OPTIONAL',674,100,16)
  type(c,returned+' OF 3',1169,100,16,red,'right')
  type(c,'NO.',113,157,14)
  type(c,'GUEST',206,157,14)
  type(c,'METAL / EMBLEM',348,157,14)
  type(c,'SHOES',598,157,14,gray,'right')
  for(const [i,id] of s.cast.entries()){
    const y=206+i*65,selected=s.focus===i&&claim
    if(selected){
      rect(c,107,y-29,499,59,'#0b6073',4)
      letter(c,'›',100,y,26,pens[0],800,'center')
    }
    const color=selected?cream:ink
    type(c,'#'+(i+1),116,y,17,color)
    photo(c,id,151,y-18,35,i%2?.04:-.03)
    letter(c,names[id],206,y,17,color)
    if(s.talk[i]){
      letter(c,tag(s.pins[i]),348,y,17,color)
      type(c,'EU '+s.sizes[i],598,y,16,color,'right')
    }else type(c,'INTERVIEW NEEDED',348,y,14,selected?cream:gray)
  }
  serif(c,claim?'Who left this behind?':'All items returned',675,162,30)
  // A perforated claim ticket sits over the casebook paper.
  rect(c,678,201,487,198,'#633a1e30',5)
  rect(c,675,196,487,198,'#fff8e0',5)
  for(let y=207;y<392;y+=15)circle(c,710,y,2,'#9c805b')
  c.save();c.translate(693,295);c.rotate(-Math.PI/2)
  type(c,claim?'CLAIM    0'+(returned+1):'FILED',0,0,15,red,'center')
  c.restore()
  if(claim){
    serif(c,claim.item,732,230,27,red)
    line(c,731,258,1141,258,'#bda988')
    const miss=s.flash?claim.clues.findIndex(note=>!note.fits.includes(s.focus)):-1
    for(const [i,note] of claim.clues.entries()){
      const y=288+i*40,color=miss===i?red:ink
      type(c,'AB'[i],733,y,16,color)
      letter(c,note.text,761,y,19,color)
    }
    const msg=left?'Interview '+left+' more guest'+(left===1?'':'s')+' to return items.':
      miss>=0?'Clue '+('AB'[miss])+' rules out this guest. Try again.':'Match both clues to one guest.'
    letter(c,msg,733,370,17,miss>=0?red:pens[0])
  }else{
    stamp(c,1126,240,errors?'COMPLETE':'PERFECT',pens[0])
    serif(c,errors?'Thank you, detectives.':'Three for three!',733,280,27)
    paragraph(c,errors?'Every item is back with its owner.':'All three returned on the first try.',733,329,393,19,gray)
  }
  type(c,'ITEM',675,428,14)
  type(c,'RETURNED TO',1166,428,14,gray,'right')
  for(const [i,item] of claims.entries()){
    const y=465+i*44,done=i<returned
    line(c,675,y-21,1167,y-21,'#ab916e')
    letter(c,item.item,675,y,18,done?pens[0]:ink)
    letter(c,done?'✓  '+names[s.cast[item.owner]]:i===returned?'Pending':'—',1166,y,18,done?pens[0]:gray,600,'right')
  }
  const choose=view.local?'A/D or ← →   Select      ·      Space or Enter   Return item':'← →   Select guest      ·      Space   Return item'
  hint(c,(claim&&!left?choose+'      ·      ':'')+'↑ ↓   Case notes      ·      Shift   Close')
}
function profiles(c,s){
  const {file,venue}=facts(s)
  const i=s.focus,id=s.cast[i],known=s.talk[i]
  type(c,'FILE '+String(fileNumber(s)).padStart(2,'0')+'   /   '+venue.name.toUpperCase(),110,100,15)
  type(c,s.page===1&&!ready(s)?'ASSIGNMENT':'FINDINGS',674,100,16)
  type(c,(s.study.solved?'STUDY ✓':'STUDY —')+'   /   '+s.found.filter(Boolean).length+' OF '+s.found.length,1169,100,15,red,'right')
  serif(c,file.title,110,164,30)
  const width=493/s.cast.length,size=Math.min(96,width-14)
  for(let j=0;j<s.cast.length;j++){
    const x=110+width*j+(width-size)*.5,top=256-size*.5
    photo(c,s.cast[j],x,top,size,j%2?.022:-.027,i===j?red:cream)
    if(!s.talk[j])rect(c,x-2,top-2,size+4,size+4,'#100b196b')
    if(i===j)rect(c,x+size/2-21,321,42,3,red)
    if(s.pressed[j]){
      circle(c,x+size-4,top+size-6,10,pens[0]);letter(c,'✓',x+size-4,top+size-6,15,cream,800,'center')
    }
  }
  serif(c,names[id],110,353,29)
  type(c,roles[id].toUpperCase(),603,353,15,gray,'right')
  if(known){
    type(c,objectName(s).toUpperCase()+'  /  '+tag(s.pins[i]).toUpperCase()+'  /  EU '+s.sizes[i],111,387,15,red)
    quotes(c,s,i,111,427,485)
  }else{
    stamp(c,597,399,'NOT INTERVIEWED')
    paragraph(c,'Find '+names[id]+' in '+venue.zones[zone(s.witnesses[i][0])]+' and ask where they were when '+file.victim+' died.',111,445,464,21)
  }
  if(s.page===1&&!ready(s)){
    type(c,'CASE SUMMARY',674,161,16,red)
    const y=paragraph(c,file.brief,675,205,484,22)
    type(c,'EXAMINER’S REPORT',674,y+26,15,red)
    paragraph(c,file.cause,675,y+64,484,20)
    paragraph(c,'Compare the two matching badges with the shoe print. Check the remaining guest’s story against the timeline.',675,490,482,18,gray)
  }else traces(c,s,caseLead(s),file)
  hint(c,'← →   Guests      ·      ↑ ↓   Lost & Found '+s.desk.returned+'/3      ·      Space   '+(ready(s)?'Make an accusation':s.page?'Findings':'Case summary')+'      ·      Shift   Return')
}
function choices(c,s,view,proof){
  const who=s.chosen[0]
  const {file}=facts(s)
  const candidate=proof?s.proof:s.chosen
  const colors=badges
  const count=s.solo?1:s.p.length,span=1080/s.cast.length
  rect(c,0,0,1280,720,'#06070dde')
  type(c,proof?'02    /    THE CONTRADICTION':'01    /    THE SUSPECT',640,65,16,gold,'center')
  serif(c,proof?'What gives the lie away?':'Which guest lied?',640,111,43,cream,'center')
  if(proof){
    rect(c,124,166,1032,172,'#f4e4c9',5)
    photo(c,s.cast[who],149,185,125,-.02)
    type(c,names[s.cast[who]].toUpperCase(),312,195,17,red)
    const y=paragraph(c,'“'+testimony(s,who)+'”',312,226,815,20)
    paragraph(c,file.twist,312,Math.max(277,y+5),805,18,gray,'Outfit')
    const options=reasons(s)
    options.forEach((str,i)=>{
      const y=360+73*i,active=candidate.slice(0,count).includes(i)
      rect(c,124,y,1032,63,active?'#393331':'#1b1c26',6)
      if(active){c.strokeStyle=gold;c.lineWidth=1.5;c.strokeRect(125,y+1,1030,61)}
      type(c,'ABC'[i],151,y+31,21,gold)
      letter(c,str,194,y+31,21,cream,600)
    })
  }else{
    for(let i=0;i<s.cast.length;i++){
      const x=100+i*span+7,w=span-14,y=180+(265-span)*.48
      const hit=s.pins[i]===s.pins[s.killer]
      rect(c,x,y,w,w+95,hit?'#f4e4c9':'#c6baa8',4)
      portrait(c,s.cast[i],x+9,y+9,w-18)
      if(!hit)rect(c,x+9,y+9,w-18,w-18,'#0b0d1a75')
      serif(c,names[s.cast[i]],x+w/2,y+w+11,span>200?22:18,ink,'center')
      type(c,tag(s.pins[i]),x+w/2,y+w+41,span>200?15:13,gray,'center')
      letter(c,'EU '+s.sizes[i]+(hit?'  ·  BADGE MATCH':'  ·  OTHER BADGE'),x+w/2,y+w+69,12,hit?red:gray,800,'center')
    }
    type(c,'PRINT AT THE SCENE    /    EU '+s.printSize,640,154,16,gold,'center')
    const focus=candidate[view.me]
    const current=names[s.cast[focus]]
    const words=current+'    “'+testimony(s,focus)+'”'
    letter(c,words,640,583,16,cream,400,'center','Georgia')
  }
  if(count>2){
    const width=1080/count
    for(let n=0;n<count;n++){
      const x=100+width*(n+.5)
      const text=proof?'ABC'[candidate[n]]:names[s.cast[candidate[n]]].split(' ')[0]
      rect(c,x-width/2+3,605,width-6,35,partyColors[n],5)
      letter(c,player(n)+'  '+text+(s.agree[n]?' ✓':''),x,623,16,ink,800,'center')
      if(view.me===n)rect(c,x-23,644,46,3,cream)
    }
    hint(c,s.flash?'Votes differed. Agree on one answer and confirm again.':
      'You are '+player(view.me)+'     ·     '+s.agree.filter(Boolean).length+' / '+count+' confirmed     ·     Everyone must agree',669,gold)
    hint(c,'← →   Choose     ·     Space   Confirm     ·     Shift   Review notes',698)
    return
  }
  for(let n=0;n<count;n++){
    const x=proof?979+n*79:100+span*(candidate[n]+.5)+(s.solo?-35:n?4:-74),y=proof?375+73*candidate[n]:180+(265-span)*.48+span+91
    rect(c,x,y,70,32,colors[n],5)
    letter(c,s.solo?'You':('P'+(n+1))+(s.agree[n]?'  ✓':''),x+35,y+16,16,'#161425',800,'center')
  }
  if(s.flash>0)hint(c,'You chose differently. Compare your notes, then confirm together.',622,'#ffbf8c')
  else if(!s.solo&&s.agree.some(Boolean))hint(c,'Waiting for Player '+(s.agree[0]?'2':'1')+' to confirm…',622,gold)
  hint(c,view.local?'A/D or arrows to choose     ·     Space and Enter to confirm     ·     Shift to review':'← →   Choose     ·     Space   Confirm     ·     Shift   Review notes')
}
export function dossier(c,s,view){
  if(s.view==='proof'||s.page===2){choices(c,s,view,s.view==='proof');return}
  backdrop(c)
  if(s.page===3)lostProperty(c,s,view)
  else profiles(c,s)
}
