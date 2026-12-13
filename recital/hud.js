import {cinema} from './cinema.js'
import {drawCorridor} from './corridor.js'
import {notebook} from './files.js'
import {timeName,upperClosets,lifts,anomalies,suiteAt,level,levelNames,lockers,fixes} from './hotel.js'
import {clamp,rect,circle,line} from '../lib/kit.js'
import {targetList,currentTask,goalName,assignment,roomAt,rooms,nearby,stations,dist,closets,waypoint,labels,colors,per} from './game.js'
const ivory='#fff2d4',mint='#9ef4d6',amber='#ffd28d',red='#ff9480',shade='#0a171a'
const mono='Consolas,"Courier New",monospace',serif='Georgia,serif'
function text(c,t,x,y,size=18,color=ivory,align='left',font='Outfit',bold=600){
  c.font=bold+' '+size+'px '+font;c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(t,x,y)
}
function cap(c,t,x,y,color=amber,size=15,align='left'){
  c.save();c.letterSpacing='1.7px';text(c,t.toUpperCase(),x,y,size,color,align,mono,700);c.restore()
}
function title(c,t,x,y,size=36,color=ivory,align='left'){text(c,t,x,y,size,color,align,serif,400)}
function para(c,t,x,y,w,size=21,color=ivory,font=serif){
  c.font='400 '+size+'px '+font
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
  c.font='600 '+size+'px Outfit'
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
  const i=s.solo?0:s.pin
  rect(c,0,0,1280,720,'#04081050')
  rect(c,705,121,498,473,'#0a171df5',6)
  cap(c,'Piano lock   /   Dial '+(s.pin+1)+' of '+s.code.length,742,168,mint)
  title(c,s.solo?'Open the lock':s.circuit&&view.me===i?'Your turn · P'+(i+1):'Player '+(i+1)+' sets this dial',742,221,31)
  para(c,'Count the piano notes. Set the dial to that number. The lamp lights once per note.',742,283,422,21)
  for(let j=1;j<=4;j++){
    const x=787+(j-1)*108,on=j===s.digit
    circle(c,x,415,39,on?amber:'#25363b',on?ivory:'#716554',2)
    title(c,String(j),x,414,36,on?shade:ivory,'center')
  }
  const bulb=s.blink>0
  circle(c,753,492,9,bulb?'#fff7cc':'#4b3b22',amber,1)
  text(c,bulb?'Playing':s.played===s.code[s.pin]?'Ready':'Listen',777,492,18,bulb?amber:ivory)
  const waiting=s.circuit&&view.me!==i
  text(c,waiting?'P'+(view.me+1)+'   ·   '+(view.me<i?'Your dial is set':'You set dial '+(view.me+1)):view.local?(i?'← →   Set     Enter   Confirm':'A / D   Set     Space   Confirm'):'← →   Set     Space   Confirm',742,548,18,mint)
  if(!waiting)tag(c,'Shift   Replay the notes',952,640)
  if(s.messageTime)tag(c,s.message,640,78,amber,16)
}
function gauge(c,v,x,y,w,col=mint){
  rect(c,x,y,w,6,'#102125',3)
  if(v>0)rect(c,x,y,w*Math.min(v,1),6,col,3)
}
function frame(c,x,y,w,h){
  rect(c,x,y,w,h,'#0a171cf7',6)
  c.strokeStyle='#b6965e';c.lineWidth=1;c.strokeRect(x+5.5,y+5.5,w-11,h-11)
}
function keyFor(view,i){return view.local&&i?['Enter','/','← / →']:['Space','Shift','A / D']}
function inspect(c,s,view,i,w,v){
  const mid=w/2,[go,back,left]=keyFor(view,i)
  if(v.view!=='survey'){
    const chart=v.view==='chart',open=s.panels.some(q=>q?.view==='chart'),available=s.solo?s.schematic:open
    rect(c,0,0,w,92,'#081119ee')
    cap(c,chart?'Boiler room   /   Diagram':'Boiler room   /   Power',26,27)
    const instruction=chart?s.solo?'Remember these switches. Close the chart and go to the panel.':'Keep this chart open. Call out the switches marked ON.':
      available?s.solo?'Match the panel to your notes.':'Ask your partner which switches should be on.':
      s.solo?'Check the chart across the room first.':'A partner needs to hold the chart open.'
    text(c,instruction,26,62,splitSize(w,20))
    const ww=Math.min(w-36,660),x=mid-ww/2,slot=(ww-32)/4
    frame(c,x,488,ww,156)
    for(let j=0;j<4;j++){
      const active=!chart&&s.breakerPick===j,on=chart?s.wiring[j]:s.breakers[j]
      const X=x+16+slot*j
      rect(c,X+4,510,slot-8,79,active?amber:'#223236',6)
      text(c,'ABCD'[j],X+slot/2,532,18,active?shade:ivory,'center')
      text(c,on?'ON':'OFF',X+slot/2,565,22,active?shade:on?mint:'#f1a383','center',mono,700)
    }
    text(c,chart?'Power plan    /    Service level':s.solo&&available?'Notes    '+s.wiring.map((item,j)=>'ABCD'[j]+' '+(item?'ON':'OFF')).join('     '):
      available?'Diagram connected':'Waiting for diagram',mid,614,17,available?mint:amber,'center')
    tag(c,chart?back+'    Close':left+'   Select     '+go+'   Switch     '+back+'   Back',mid,680)
    return
  }
  const {n,time,pick,options,error,identified,repair}=v
  const width=Math.min(w-52,814),y=557
  for(const x of [25,w-25])for(const yy of [95,492]){
    line(c,x,yy,x+(x===25?28:-28),yy,ivory,2)
    line(c,x,yy,x,yy+(yy===95?28:-28),ivory,2)
  }
  rect(c,0,0,w,78,'#041114ec')
  cap(c,'Meridian   /   Room '+(701+n),26,29,amber,15)
  text(c,identified?'Disturbance identified':'What’s wrong in this room?',27,55,17,ivory)
  rect(c,0,519,w,201,'#041014ec')
  if(identified){
    title(c,fixes[s.signs[n]],mid,561,31,ivory,'center')
    gauge(c,repair,mid-206,603,412)
    text(c,'Hold '+go+'    Set it right      '+back+'   Back',mid,661,20,amber,'center')
  }else{
    for(let j=0;j<4;j++){
      const x=mid-width/2+j%2*width/2,Y=y+Math.floor(j/2)*53,selected=j===pick
      rect(c,x+3,Y-23,width/2-7,46,selected?amber:'#1d3035',5)
      text(c,anomalies[options[j]],x+width/4,Y,view.local?16:19,selected?shade:ivory,'center')
    }
    text(c,error?'Look again. Watch for movement too.':left+'   Choose     '+go+'   Inspect     '+back+'   Back',mid,671,view.local?15:17,error?red:mint,'center')
  }
  if(time<.18)rect(c,0,0,w,720,'rgba(15,17,17,'+(.8-time*4)+')')
}
const splitSize=(w,size)=>w===640?size-3:size
function map(c,s,i,w){
  const f=level(s.p[i]),wide=w>800,m=w/2,x=wide?65:m-274,y=wide?177:133
  const targets=targetList(s,i).map(n=>stations[n])
  rect(c,0,0,w,720,'#07151af6')
  cap(c,'Meridian    /    '+(levelNames[f]||'Street'),x,53,amber,15)
  cap(c,timeName(s),x+540,53,mint,15,'right')
  text(c,currentTask(s,i),x,95,22)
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
        rect(c,X(site.x)-82,Z(site.z)-38,164,51,'#654d2e',5)
        text(c,labels[site.index],X(site.x),Z(site.z)-12,16,amber,'center')
      }
    }else title(c,'Hotel Meridian',m-(wide?304:0),y+24,23,amber,'center')
  }
  if(f>=0){
    const lift=lifts[f]
    tag(c,'Lift',X(lift.x)-(f===1?91:19),Z(lift.z),amber,14)
  }
  if(s.stage===7&&f===1)tag(c,'707',x+21,y+150,amber,15)
  if(f===0)for(const q of targets)if(!q.lift)tag(c,goalName(s,q.index),X(q.x),Z(q.z)+34,amber,14)
  if(f===1)for(const n of s.check)if(!s.fixed.includes(n))text(c,'Inspect',x+180*(n%3)+12,y+(n<3?57:229),15,amber)
  const marks=[]
  for(let j=0;j<per(s);j++){
    const k=(i+j+1)%per(s),p=s.p[k]
    if(f!==level(p))continue
    let xx=X(p.x),yy=Z(p.z)
    // Offset overlapping dots so a group arriving together can see each seat.
    for(let r=0;r<8&&marks.some(a=>Math.hypot(xx-a[0],yy-a[1])<25);r++){
      xx=X(p.x)+27*Math.cos(r*Math.PI/3)
      yy=Z(p.z)+27*Math.sin(r*Math.PI/3)
      if(r>=6)xx=X(p.x)-54
    }
    marks.push([xx,yy])
    circle(c,xx,yy,12,colors[k],shade,2)
    text(c,String(k+1),xx,yy,14,shade,'center')
    if(i===k)line(c,xx+13*Math.sin(p.yaw),yy-13*Math.cos(p.yaw),xx+22*Math.sin(p.yaw),yy-22*Math.cos(p.yaw),ivory,3)
  }
  cap(c,'P'+(i+1)+'   You      /      Gold marks your task',x,y+323,colors[i],13)
  if(wide){
    const noteX=678
    line(c,noteX-38,70,noteX-38,631,'#a68c5a88',1)
    cap(c,'Field notes',noteX,55)
    title(c,'Room 707',noteX,111,38)
    let yy=174
    for(const [n,line] of notebook(s).entries()){
      text(c,'0'+(n+1),noteX,yy,16,amber,'left',mono)
      yy=para(c,line,noteX+42,yy,466,19,ivory,'Outfit')+20
    }
    if(s.trust>=0)text(c,'Spare key   ·   '+(s.trust?'Victor Crane':'Irene March'),noteX,yy+6,18,mint)
    const mates=s.p.slice(0,per(s)).map((p,i)=>'P'+(i+1)+'  '+rooms[roomAt(p)])
    if(!s.solo)para(c,mates.join('     '),x,549,530,16,ivory,'Outfit')
  }else para(c,notebook(s).at(-1),x,496,532,18,ivory,'Outfit')
  text(c,'Walking quietly    ·    Release to close',m,676,16,mint,'center')
}
function guide(c,s,p,w,goals,i){
  const q=goals.map(n=>stations[n]).sort((a,b)=>dist(p,a)-dist(p,b))[0]
  if(!q||nearby(p,s)===q)return
  const via=waypoint(p,q.approach||q)
  const angle=Math.atan2(via.x-p.x,p.z-via.z)-p.yaw
  const dir=Math.atan2(Math.sin(angle),Math.cos(angle))
  const label=q.lift?'Elevator':q.index===23?'Entrance':q.index===28?'Room 707':q.side&&q.suite==null?'P'+(i+1)+' switch':rooms[q.room]
  tag(c,(dir<-.38?'‹   ':'')+label+'   '+Math.ceil(dist(p,q))+' m'+(dir>.38?'   ›':''),w/2,w===640?119:42,amber,16)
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
export function drawWalk(c,s,view,i,w,project){
  const p=s.p[i],site=nearby(p,s),goals=targetList(s,i),[key,shift]=keyFor(view,i)
  const r=roomAt(p),split=view.local,f=level(p),mid=w/2
  if(s.panels[i])return inspect(c,s,view,i,w,s.panels[i])
  if(p.hidden)shutters(c,w)
  margins(c)
  cap(c,(s.solo?'':'P'+(i+1)+'   /   ')+rooms[r]+'   ·   '+timeName(s),29,37,colors[i],14)
  text(c,currentTask(s,i),28,72,split?17:21)
  if(!split){
    cap(c,s.stage===6?'Repaired    '+s.fixed.length+' / '+s.check.length:s.stage<=0?'Meridian':s.stage===1?'Guests   '+s.heard.filter(Boolean).length+' / 2':s.stage===8?'Power outage':'Case  707',1106,39,ivory,14,'right')
  }
  if(!p.hidden){
    guide(c,s,p,w,goals,i)
    for(const k of goals){
      const q=stations[k]
      if(level(q)!==f||dist(q,p)>13||site===q||f===-1)continue
      const pt=project(q.x,q.lift||q===stations[28]?2.52:q.suite!=null?1.75:1.63,q.z)
      if(!pt||pt[1]<123||pt[1]>496)continue
      tag(c,q.lift?'Elevator':goalName(s,k),clamp(pt[0],97,w-97),pt[1]-19,amber,15)
      circle(c,pt[0],pt[1]+7,5,amber,shade,1.5)
    }
    if(s.storm&&r!==12&&f!==-1){
      const q=f>1?lockers[f-2]:f===1?upperClosets[suiteAt(p)]:closets[r]
      const at=project(q.x,1.96,q.z)
      if(at&&at[1]>109&&at[1]<526)tag(c,'Hide',at[0],at[1],ivory,13)
    }
    const placed=[]
    for(let j=0;j<per(s);j++){
      const other=s.p[j]
      if(i===j||other.hidden||dist(other,p)<.68||f!==level(other))continue
      const pt=project(other.x,f<0?2.03+clamp((-41-other.z)*.3,0,1.2):2.03,other.z)
      if(!pt)continue
      while(placed.some(([x,y])=>Math.abs(pt[0]-x)<48&&Math.abs(pt[1]-y)<35))pt[1]-=35
      if(pt[1]>96)tag(c,'P'+(j+1),pt[0],pt[1],colors[j],14)
      placed.push(pt)
    }
    circle(c,mid,360,site?4:2,ivory,'#051014',1.25)
  }
  if(p.hidden)tag(c,key+'    Come out',mid,572,mint)
  else if(site)tag(c,key+'    '+assignment(s,site,i),mid,572,site.hide?mint:ivory)
  if(p.hintTime>0)tag(c,p.hint,mid,524,amber,16)
  if(s.stage===3){
    const prompt=s.circuit?'Hold together   ·   '+s.p.filter(a=>a.hold>0).length+' / '+s.p.length:
      s.cable>0?(s.solo?'Power connected    ·    '+Math.ceil(s.cable)+'s   ·   Go to '+rooms[s.route[3]]:'Line open    ·    Hold at '+rooms[s.route[3]]):
      'Power at '+rooms[s.route[2]]+'    /    Trace at '+rooms[s.route[3]]
    tag(c,prompt,mid,split?168:108,s.cable>0?mint:ivory,16)
    if(s.cable>0||s.copy>0)gauge(c,s.copy,mid-110,607,220)
  }else if(s.messageTime>0){
    if(w===640&&s.message.length>53){
      rect(c,38,143,w-76,65,'#07151be3',6)
      para(c,s.message,55,163,w-106,16,amber,'Outfit')
    }else tag(c,s.message,mid,w===640?163:115,amber,w===640?15:18)
  }
  const keys=split&&i?'↑ ↓  Walk    ← →  Turn':'WASD  Walk    Drag or Q/E  Look'
  text(c,keys+'      '+shift+'  Sneak / map',mid,668,split?15:17,ivory,'center')
  if(!s.solo&&!split){
    const ready=s.p.filter(o=>level(o)===f).length
    const info=per(s)===2?'P'+(2-i)+'   '+rooms[roomAt(s.p[1-i])]:ready+' of '+per(s)+' on this floor'
    text(c,info,32,666,16,colors[(i+1)%per(s)])
  }
  if(p.map)map(c,s,i,w)
  if(p.arrival>0)arrival(c,p,w)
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
