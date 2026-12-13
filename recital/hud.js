import {cinema} from './cinema.js'
import {drawCorridor} from './corridor.js'
import {notebook} from './files.js'
import {secrets,nearestSecret} from './secrets.js'
import {timeName,upperClosets,lifts,anomalies,suiteAt,level,levelNames,lockers,fixes} from './hotel.js'
import {clamp,rect,circle,line} from '../lib/kit.js'
import {targetList,currentTask,goalName,assignment,roomAt,rooms,nearby,stations,dist,closets,waypoint,labels,colors,per,gathered,role} from './game.js'
const ivory='#fff2d4',mint='#9ef4d6',amber='#ffd28d',red='#ff9480',shade='#0a171a'
const mono='Consolas,"Courier New",monospace',serif='Georgia,serif'
function text(c,t,x,y,size=18,color=ivory,align='left',font='Outfit',bold=600){
  c.font=bold+' '+size+'px '+font+',sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y)
}
function cap(c,t,x,y,color=amber,size=15,align='left'){
  c.save();c.letterSpacing='1.7px';text(c,t.toUpperCase(),x,y,size,color,align,mono,700);c.restore()
}
function title(c,t,x,y,size=36,color=ivory,align='left'){text(c,t,x,y,size,color,align,serif,400)}
function para(c,t,x,y,w,size=21,color=ivory,font=serif){
  c.font='400 '+size+'px '+font+',sans-serif'
  let row=''
  for(const word of t.split(' ')){
    const next=row?row+' '+word:word
    if(row&&c.measureText(next).width>w){text(c,row,x,y,size,color,'left',font,400);y+=size*1.25;row=word}
    else row=next
  }
  text(c,row,x,y,size,color,'left',font,400)
  return y+size*1.25
}
function tag(c,t,x,y,col=ivory,size=17){
  c.font='600 '+size+'px Outfit,sans-serif'
  const w=c.measureText(t).width+30
  rect(c,x-w/2,y-17,w,35,'#061318eb',5)
  text(c,t,x,y,size,col,'center')
}
function margins(c){
  const grad=c.createLinearGradient(0,0,0,720)
  for(const [y,col] of [[0,'#02080cc9'],[.21,'#00000000'],[.65,'#00000000'],[1,'#030812cc']])grad.addColorStop(y,col)
  rect(c,0,0,1280,720,grad)
}
function shutters(c,w){
  rect(c,0,0,w,720,'#1c0b041f')
  for(let i=-1;i<10;i++){
    const y=i*86
    const g=c.createLinearGradient(0,y,0,y+48)
    g.addColorStop(0,'#271810');g.addColorStop(.14,'#0c0a09');g.addColorStop(1,'#010407')
    rect(c,0,y,w,49,g);line(c,0,y,w,y,'#835838',2)
  }
  for(const x of [0,w-38])rect(c,x,0,38,720,'#050609')
}
function piano(c,s,view){
  const i=s.solo?0:s.pin,owner=s.solo?'You':'P'+(i+1)
  const [go,replay,turn]=keyFor(view,i),partner=s.p[i].tool?'UV lamp':'Camera'
  const listen=s.played<s.code[s.pin]||s.clock<=s.playAt-.39
  const local=view.local,me=view.me||0,myTurn=local||me===i
  const canStart=local||s.p[i].tool!==s.p[me].tool
  const other=local?'P'+(2-i)+'    '+keyFor(view,1-i)[0]:partner+'    Space'
  const start=canStart?other+'    Play the notes':'Waiting for the '+partner.toLowerCase()
  const command=myTurn?turn+'   Set      '+go+'   Confirm      '+replay+'   Replay':'Waiting for '+owner+' to set the dial'
  rect(c,0,0,1280,720,'#04081040')
  frame(c,714,152,495,416)
  cap(c,'Piano lock   /   Dial '+(s.pin+1)+' of '+s.code.length,750,196,amber)
  title(c,s.solo?'Count the notes':owner+' sets the dial',750,250,32)
  para(c,s.armed?'Set the dial to the number of notes. The lamp flashes once for each note.':
    'The '+partner.toLowerCase()+' starts the music. '+owner+' must count the notes.',750,304,413,20)
  for(let j=1;j<=4;j++){
    const x=798+(j-1)*109,on=j===s.digit&&s.armed
    circle(c,x,408,35,on?amber:'#25363b',on?ivory:'#716554',2)
    title(c,String(j),x,407,34,on?shade:ivory,'center')
  }
  const bulb=s.blink>0
  circle(c,759,476,9,bulb?'#fff7cc':'#4b3b22',amber,1)
  text(c,!s.armed?'Ready to play':listen?'Listen…':'Set the dial',781,476,18,bulb?amber:ivory)
  text(c,s.armed?command:start,750,525,18,mint)
  if(s.messageTime)tag(c,s.message,640,78,amber,17)
}
function gauge(c,v,x,y,w,col=mint){
  rect(c,x,y,w,6,'#102125',3)
  if(v>0)rect(c,x,y,w*Math.min(v,1),6,col,3)
}
function frame(c,x,y,w,h){
  rect(c,x,y,w,h,'#0a171cf7',6)
  c.strokeStyle='#b6965e';c.lineWidth=1;c.strokeRect(x+5.5,y+5.5,w-11,h-11)
}
function keyFor(view,i){
  return view.local&&i?['Enter','Slash','← →','Period']:['Space','Shift','A / D','F']
}
function inspect(c,s,view,i,w,v){
  const mid=w/2,[go,back,turn]=keyFor(view,i),small=w===640
  const chart=v.view==='chart',survey=v.view==='survey',lamp=survey&&!s.solo&&!s.p[i].tool
  const header=survey?'Room '+(701+v.n)+'   /   '+(lamp?'UV lamp':'Press camera'):
    'Boiler room   /   '+(chart?'Wiring photograph':'Breaker panel')
  margins(c)
  cap(c,header,27,36,amber,15)
  if(!survey){
    const available=s.solo?s.schematic:s.panels.some(q=>q?.view==='chart')
    const instruction=chart?s.solo?'Photo saved. Go to the breakers on the right.':'Keep the photo open. Read out the switches marked ON.':
      available?s.solo?'Match the switches to the photograph.':'Match the switches to your partner’s photograph.':
      s.solo?'Photograph the chart on the left first.':'A camera operator must keep the photograph open.'
    text(c,instruction,27,69,small?17:21)
    const ww=Math.min(w-64,620),x=mid-ww/2,slot=ww/4
    for(let j=0;j<4;j++){
      const active=!chart&&s.breakerPick===j,on=chart?s.wiring[j]:s.breakers[j]
      const X=x+slot*j
      rect(c,X+4,514,slot-8,70,active?amber:'#091317ec',3)
      text(c,'ABCD'[j],X+slot/2,534,18,active?shade:ivory,'center')
      text(c,on?'ON':'OFF',X+slot/2,564,22,active?shade:on?mint:'#f1a383','center',mono,700)
    }
    const status=chart?'Wiring chart':s.solo&&available?'Photo    '+s.wiring.map((item,j)=>'ABCD'[j]+' '+(item?'ON':'OFF')).join('     '):
      available?'Photo connected':'Waiting for photograph'
    text(c,status,mid,616,17,available?mint:amber,'center')
    text(c,chart?back+'   Close':turn+'   Select     '+go+'   Switch     '+back+'   Back',mid,672,19,ivory,'center')
    return
  }
  // A lamp operator sees the photographer’s progress in this room only.
  const sameRoom=s.panels.filter(q=>q?.view==='survey'&&q.n===v.n)
  const found=sameRoom.find(q=>q.identified)
  const beam=Math.max(...sameRoom.map(q=>q.beam||0)),ready=s.solo||beam>=.85
  const photographer=s.panels.some((q,j)=>q?.n===v.n&&s.p[j].tool)
  if(found){
    const prompt=s.solo||lamp?'Hold '+go+'   Keep the UV lamp steady':'Wait for the UV lamp to finish the repair'
    title(c,fixes[s.signs[v.n]],mid,557,30,ivory,'center')
    gauge(c,found.repair,mid-181,600,362)
    text(c,prompt+'       '+back+'   Back',mid,661,small?17:20,amber,'center')
  }else if(lamp){
    const status=!photographer?'Waiting for a camera in this room':ready?'Keep holding while the camera takes the photo':'Illuminate the disturbance'
    title(c,status,mid,558,small?25:31,ivory,'center')
    gauge(c,(v.beam||0)/.85,mid-181,600,362,ready?mint:amber)
    text(c,'Hold '+go+'   UV lamp       '+back+'   Back',mid,661,20,amber,'center')
  }else{
    const question=v.error?'Look again. Watch for movement.':!ready?'Wait for the UV lamp in this room.':'What’s wrong in this room?'
    text(c,question,27,69,small?18:21,v.error?red:ivory)
    const width=Math.min(w-52,814)
    for(let j=0;j<4;j++){
      const x=mid-width/2+j%2*width/2,y=548+Math.floor(j/2)*52,selected=j===v.pick
      rect(c,x+3,y-22,width/2-7,44,selected?amber:'#0a1c22e8',4)
      text(c,anomalies[v.options[j]],x+width/4,y,small?16:19,selected?shade:ivory,'center')
    }
    text(c,turn+'   Choose     '+(ready?go+'   Photograph':'Waiting for light')+'     '+back+'   Back',mid,664,small?17:19,ready?mint:amber,'center')
  }
  if(v.time<.18)rect(c,0,0,w,720,'rgba(15,17,17,'+(.8-v.time*4)+')')
}
function map(c,s,view,i,w){
  const p=s.p[i],f=level(p),wide=w>800,m=w/2,x=wide?65:m-270,y=wide?148:109
  const [go,back,,flash]=keyFor(view,i)
  const targets=targetList(s,i).map(n=>stations[n])
  rect(c,0,0,w,720,'#07151af6')
  cap(c,'Meridian    /    '+(levelNames[f]||'Street'),x,40,amber,15)
  cap(c,timeName(s),x+540,40,mint,15,'right')
  text(c,currentTask(s,i),x,79,22)
  const X=a=>x+270+a*(f===0||f===1?15:f===-1?35:18)
  const Z=b=>y+150+(b-f*40)*(f===-1?22:14)
  const goal=n=>targets.some(q=>q.room===n)
  if(f===0||f===1){
    for(let j=0;j<6;j++){
      const n=f*6+j,here=goal(n),seen=f===1?s.fixed.includes(j):s.heard[s.route.indexOf(j)]
      const xx=x+180*(j%3),yy=y+(j<3?0:f?172:153)
      rect(c,xx,yy,175,f?126:146,here?'#604829':seen?'#214b45':'#213439',4)
      text(c,rooms[n],xx+12,yy+26,16,here?amber:ivory)
      if(seen)text(c,'✓',xx+145,yy+26,17,mint)
      if(f===1&&seen)para(c,anomalies[s.observed[j]],xx+12,yy+58,144,15,mint,'Outfit')
      if(!f&&j%3!==2)rect(c,xx+172,yy+51,11,46,'#779384')
      rect(c,xx+73,j<3?yy+(f?121:141):yy-6,27,12,'#779384')
    }
  }else{
    rect(c,x+1,y,536,288,'#1a2a2d',4)
    if(f>=2){
      for(const j of [-1,1]){
        const site=stations[(f===2?24:26)+(j===1?1:0)]
        const mine=targets.includes(site)
        rect(c,X(site.x)-82,Z(site.z)-38,164,51,mine?'#654d2e':'#273f42',5)
        text(c,labels[site.index],X(site.x),Z(site.z)-12,16,mine?amber:ivory,'center')
      }
    }else title(c,'Hotel Meridian',x+270,y+24,23,amber,'center')
  }
  if(f>=0){
    const lift=lifts[f]
    tag(c,'Lift',X(lift.x)-(f===1?99:f===0?19:66),Z(lift.z),targets.includes(lift)?amber:ivory,14)
  }
  if(s.stage===7&&f===1)tag(c,'707',x+21,y+150,amber,15)
  if(f===0)for(const q of targets)if(!q.lift)tag(c,goalName(s,q.index),x+87+180*(q.room%3),Z(q.z)+34,amber,14)
  if(f===1)for(const n of s.check)if(!s.fixed.includes(n))text(c,'Inspect',x+180*(n%3)+12,y+(n<3?57:229),15,amber)
  const marks=[]
  for(let j=0;j<per(s);j++){
    const k=(i+j+1)%per(s),p=s.p[k]
    if(f!==level(p))continue
    let xx=X(p.x),yy=Z(p.z)
    // Offset overlapping dots so a group arriving together can see each seat.
    for(let r=0;r<12&&marks.some(a=>Math.hypot(xx-a[0],yy-a[1])<25);r++){
      const radius=r<6?27:54
      xx=clamp(X(p.x)+radius*Math.cos(r*Math.PI/3),x+9,x+531)
      yy=clamp(Z(p.z)+radius*Math.sin(r*Math.PI/3),y+9,y+292)
    }
    marks.push([xx,yy])
    circle(c,xx,yy,12,colors[k],shade,2)
    text(c,String(k+1),xx,yy,14,shade,'center')
    if(i===k)line(c,xx+13*Math.sin(p.yaw),yy-13*Math.cos(p.yaw),xx+22*Math.sin(p.yaw),yy-22*Math.cos(p.yaw),ivory,3)
  }
  const found=secrets.filter((_,j)=>s.secrets[j]),notes=s.stage>0?notebook(s):[]
  const roleName=s.solo?'UV lamp & press camera':p.tool?'Press camera':'UV lamp'
  const legend=(s.solo?'You':'P'+(i+1))+'   /   '+roleName+'    ·    Gold marks your task'
  cap(c,legend,x,y+320,colors[i],13)
  const noteX=wide?680:x,noteW=wide?518:540
  let yy=wide?109:459
  if(wide){
    line(c,noteX-40,42,noteX-40,624,'#a68c5a88',1)
    cap(c,'Field notes',noteX,40)
    if(s.stage>0)title(c,'Room 707',noteX,82,33)
    yy=136
    for(const [n,entry] of notes.entries()){
      text(c,'0'+(n+1),noteX,yy,16,amber,'left',mono)
      yy=para(c,entry,noteX+42,yy,noteW-42,17,ivory,'Outfit')+11
    }
    if(s.trust>=0){
      text(c,'Spare key   ·   '+(s.trust?'Victor Crane':'Irene March'),noteX,yy,17,mint)
      yy+=35
    }
    const directions=targets.map(q=>q.lift?'Lift':goalName(s,q.index))
    text(c,directions.join('    ·    '),x,505,19,amber)
    if(!s.solo){
      const mates=s.p.map((a,j)=>'P'+(j+1)+'  '+rooms[roomAt(a)])
      para(c,mates.join('     '),x,548,530,16,ivory,'Outfit')
    }
  }else if(notes.length)yy=para(c,notes.at(-1),noteX,yy,noteW,16,ivory,'Outfit')+8
  if(!notes.length)yy=para(c,f<0?'Walk straight up the steps to the hotel entrance.':'Alma Reed is waiting at the front desk.',noteX,yy,noteW,18,ivory,'Outfit')+14
  if(found.length){
    cap(c,'Discoveries   '+found.length+' / '+secrets.length,noteX,yy,amber,13)
    yy+=wide?29:23
    for(const clue of found)yy=para(c,clue.clue,noteX,yy,noteW,wide?17:15,mint,'Outfit')+(wide?10:4)
  }
  const control=s.stage>0?'Hold '+go+'   '+(p.tool?'Focus camera':'Focus UV')+'      ':go+'   Interact      '
  const light=s.entered?flash+'   Flashlight      ':''
  text(c,control+light+'Release '+back+'   Close',m,682,wide?18:16,ivory,'center')
}
function direction(s,p,q){
  const via=waypoint(p,q.approach||q)
  const angle=Math.atan2(via.x-p.x,p.z-via.z)-p.yaw
  const dir=Math.atan2(Math.sin(angle),Math.cos(angle))
  const label=q.lift?'Lift':s.stage===0?'Check in with Alma':s.stage===1?goalName(s,q.index)+'   ·   '+rooms[q.room]:
    s.stage===2?'Ballroom piano':q.index===28?'Room 707':q.index>=24?labels[q.index]:rooms[q.room]
  return (dir<-.38?'‹   ':'')+label+'   '+Math.ceil(dist(p,q))+' m'+(dir>.38?'   ›':'')
}
function arrival(c,p,w){
  const amount=Math.sin(Math.PI*p.arrival/.93)**.45,half=w*.501*amount
  for(const x of [0,w-half]){
    rect(c,x,0,half,720,'#101718')
    for(const side of [8,13,22])line(c,x===0?half-side:x+side,0,x===0?half-side:x+side,720,'#8e7340')
  }
  if(p.arrival>.18&&p.arrival<.78){
    rect(c,w/2-128,308,256,104,'#0c1212')
    cap(c,'Meridian',w/2,336,amber,14,'center')
    title(c,levelNames[level(p)],w/2,376,31,ivory,'center')
  }
}
function action(s,i,site,key,goals){
  const p=s.p[i],k=site.index
  if(s.stage===-1&&level(p)!==-1)return 'Waiting for everyone to come inside'
  if(site.hide)return key+'   Hide'
  if(s.stage===8&&(k===24||k===25)){
    if(!s.solo&&p.tool!==Number(k===24))return p.tool?'Take the camera to the wiring chart':'Take the lamp to the breakers'
    if(k===25&&!s.schematic&&s.solo)return 'Photograph the wiring chart first'
  }
  if(s.stage===3&&(s.circuit||s.route.slice(2)).includes(k)){
    if(!s.solo&&!goals.includes(k))return role(i)+'   ·   Go to '+rooms[stations[goals[0]].room]
    if(s.solo&&k===s.route[2])return s.cable?'Power connected   ·   Go to '+rooms[s.route[3]]:key+'   Connect power'
    if(s.solo&&!s.cable)return 'Connect power in '+rooms[s.route[2]]+' first'
    const task=s.solo?1:i
    return 'Hold '+key+'   '+['Supply power','Trace the call','Close the relay'][Math.min(2,task)]
  }
  if(!s.solo&&(s.stage===2&&k===1||s.stage===7&&k===28)){
    const count=s.p.filter(a=>gathered(a,site)).length
    if(count<per(s))return 'Gather here   ·   '+count+' / '+per(s)
  }
  if(s.stage===9&&!s.solo&&(k===26||k===27)&&!goals.includes(k))return 'Go to the '+labels[goals[0]].toLowerCase()
  return key+'   '+assignment(s,site,i)
}
function markers(c,s,i,w,project,target){
  const p=s.p[i],f=level(p),r=roomAt(p)
  if(target&&f>=0&&dist(p,target)<13){
    const at=project(target.x,target.lift||target.index===28?2.52:1.71,target.z)
    if(at&&at[1]>124&&at[1]<526){
      circle(c,...at,6,'#391c0866',amber,1.5)
      circle(c,...at,2,amber)
    }
  }
  if(s.danger>.18&&r!==12&&f>=0&&level(s.ghost)===f){
    const q=f>1?lockers[f-2]:f===1?upperClosets[suiteAt(p)]:closets[r]
    const at=project(q.x,1.96,q.z)
    if(at&&at[1]>109&&at[1]<526)tag(c,'Hide',clamp(at[0],40,w-40),at[1],ivory,14)
  }
  const placed=[]
  for(let j=0;j<per(s);j++){
    const other=s.p[j]
    if(i===j||other.hidden||dist(other,p)<.68||f!==level(other))continue
    const pt=project(other.x,f<0?2.03+clamp((-41-other.z)*.3,0,1.2):2.03,other.z)
    if(!pt)continue
    pt[0]=clamp(pt[0],27,w-27)
    while(placed.some(([x,y])=>Math.abs(pt[0]-x)<48&&Math.abs(pt[1]-y)<35))pt[1]-=35
    if(pt[1]>96&&pt[1]<546)tag(c,'P'+(j+1),pt[0],pt[1],colors[j],14)
    placed.push(pt)
  }
}
export function drawWalk(c,s,view,i,w,project){
  const p=s.p[i],mid=w/2,split=w===640,[key,back,,flash]=keyFor(view,i)
  if(s.panels[i])return inspect(c,s,view,i,w,s.panels[i])
  if(p.arrival>0)return arrival(c,p,w)
  if(p.map)return map(c,s,view,i,w)
  if(p.hidden)shutters(c,w)
  margins(c)
  const site=nearby(p,s),goals=targetList(s,i)
  const target=goals.map(k=>stations[k]).sort((a,b)=>dist(p,a)-dist(p,b))[0]
  const find=s.entered&&!site?nearestSecret(s,p):-1
  const active=s.stage===3&&(s.cable>0||s.copy>0||s.p.some(a=>a.hold))
  const street=level(p)===-1
  const location=(s.solo?'':'P'+(i+1)+'   /   ')+rooms[roomAt(p)]+'   ·   '+timeName(s)
  cap(c,location,29,36,colors[i],14)
  if(!p.hidden&&!p.focus){
    markers(c,s,i,w,project,site===target?null:target)
    if(!site&&find<0)circle(c,mid,360,1.8,ivory,'#051014',1.2)
  }
  let task=currentTask(s,i)
  if(active){
    if(s.solo&&s.cable>0)task+='   ·   '+Math.ceil(s.cable)+' s'
    else if(!s.solo)task+='   ·   '+s.p.filter(a=>a.hold>0).length+' / '+per(s)+' holding'
  }else if(s.stage===6&&level(p)===1)task+='   ·   '+s.fixed.length+' / '+s.check.length
  if(p.hidden)task=s.ghost.mode==='away'?'It’s quiet again.':'Stay quiet.'
  else if(p.hintTime>0)task=p.hint.replace('Shift',back)
  else if(s.messageTime>0&&s.stage!==3)task=s.message.replace('Shift',back)
  else if(target&&site!==target&&!street&&s.stage!==-1&&s.stage!==3&&s.stage!==6&&s.stage!==8)
    task=direction(s,p,target)
  if(!p.focus||active)para(c,task,29,70,w-67,split?17:20,ivory,'Outfit')
  if(p.notice>0){
    const note=secrets[p.secret]
    c.save();c.globalAlpha*=clamp(p.notice*2,0,1)
    const width=Math.min(w-56,700),x=mid-width/2
    rect(c,x,119,width,98,'#071219e6',4)
    cap(c,note.name+'    /    Added to notes',x+21,143,amber,13)
    para(c,note.clue,x+21,174,width-42,split?16:17,ivory,'Outfit')
    c.restore()
  }
  let prompt=''
  if(p.hidden)prompt=key+'   Come out'
  else if(site)prompt=action(s,i,site,key,goals)
  else if(find>=0)prompt=key+'   '+secrets[find].verb
  else if(street)prompt=(split&&i?'↑':'W')+'   Walk up the steps'
  else if(!p.focus&&target&&(s.stage===3||s.stage===6||s.stage===8))prompt=direction(s,p,target)
  if(prompt)tag(c,prompt,mid,608,find>=0?amber:ivory,split?18:20)
  if(active)gauge(c,s.copy,mid-116,635,232)
  if(!p.hidden&&!street&&!p.focus){
    const controls=split&&i?'↑ ↓   Walk     ← →   Look':'WASD   Walk     Drag or Q/E   Look'
    const tool=s.stage>0?'Hold '+key+'   '+(p.tool?'Focus press camera':'Focus UV lamp'):controls
    c.save();c.globalAlpha*=clamp(s.brief,0,1)
    text(c,tool+'      '+(s.entered?flash+'   Flashlight      ':'')+back+'   Map & notes',mid,673,split?16:18,ivory,'center')
    c.restore()
    c.save();c.globalAlpha*=clamp(1-s.brief,0,1)
    text(c,back+'   Map & notes',29,678,15,'#f2e4c9cc')
    c.restore()
  }
}
export function overlay(c,s,view){
  if(s.view==='walk'){if(view.local)line(c,640,0,640,720,shade,4);return}
  if(s.view==='corridor')drawCorridor(c,s,view)
  else if(s.view==='piano')piano(c,s,view)
  else cinema(c,s,view)
}
export function draw(c,s,view){
  rect(c,0,0,1280,720,'#0b1517')
  title(c,'The Hotel',640,315,61,ivory,'center')
  text(c,view.failed?'WebGL 2 is unavailable. Press Esc to exit.':'Lexington Avenue   ·   New York City',640,402,20,amber,'center')
}
