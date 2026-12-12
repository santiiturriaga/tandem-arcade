import {timeName,upper,upperClosets,lifts,suites,anomalies,onRounds,suiteAt} from './hotel.js'
import {clamp,rect,circle,line} from '../lib/kit.js'
import {profile} from '../lib/profile.js'
import {jobs,objective,assignment,folder,roomAt,rooms,nearby,stations,dist,closets,cx,cz,waypoint,labels,colors,role,spares,gathered} from './game.js'
const ivory='#fff2d4',mint='#9ef4d6',amber='#ffd28d',red='#ff9480',shade='#0a171a',brown='#382a1c'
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
function flash(c,s,w=1280){
  if(s.messageTime<=0)return
  rect(c,0,0,w,720,'#00000010')
  tag(c,s.message,w/2,122,amber,w===640?14:18)
}
function sheet(c,x,y,w,h){
  c.save()
  c.shadowColor='#000b';c.shadowBlur=32;c.shadowOffsetY=16
  const g=c.createLinearGradient(x,y,x+w*.75,y+h)
  g.addColorStop(0,'#f6e9ce');g.addColorStop(.46,'#ecdeba');g.addColorStop(1,'#d5bc92')
  rect(c,x,y,w,h,g,3)
  c.restore()
  for(let i=1;i<3;i++){c.strokeStyle=i===1?'#795a3659':'#795a3688';c.strokeRect(x+i*5+5,y+i*5+5,w-i*10-10,h-i*10-10)}
  for(let i=0;i<40;i++)line(c,x+16,y+18+i*(h-36)/40,x+w-16,y+18+i*(h-36)/40,'#7a481009')
}
function stamp(c,t,x,y){
  c.save();c.translate(x,y);c.rotate(-.098)
  c.strokeStyle='#933c31';c.lineWidth=1.6;c.strokeRect(-62,-18,124,36)
  cap(c,t,0,1,'#8a322b',15,'center')
  c.restore()
}
function margins(c){
  const grad=c.createLinearGradient(0,0,0,720)
  for(const [y,col] of [[0,'#02080cc9'],[.21,'#00000000'],[.65,'#00000000'],[1,'#030812cc']])grad.addColorStop(y,col)
  rect(c,0,0,1280,720,grad)
}
function task(s,i){
  if(upper(s.p[i])&&!onRounds(s))return 'Ride down to the lobby'
  if(!upper(s.p[i])&&onRounds(s))return 'Take the elevator to floor 7'
  if(s.stage!==3||!s.circuit)return objective(s)
  return role(i)+' at '+rooms[stations[s.circuit[i]].room]+(i>1?' · Wall switch':'')
}
function floorMap(c,s,i,w){
  const x=w/2-270,dx=180,goals=jobs(s)
  rect(c,0,0,w,720,'#0b1319f3')
  cap(c,'Meridian    /    Floor 7',x,64,amber)
  cap(c,timeName(s),x+540,64,mint,16,'right')
  text(c,task(s,i),x,104,22)
  for(let n=0;n<6;n++){
    const X=x+(n%3)*dx,Y=n<3?150:354
    const seen=s.observed[n]!=null,job=goals.includes(15+n)
    rect(c,X,Y,dx-6,136,job?'#674f32':seen?'#214b45':'#1b3039',3)
    cap(c,String(701+n),X+16,Y+23,job?amber:ivory,18)
    if(seen)text(c,'✓',X+140,Y+21,17,mint)
    if(job)text(c,s.stage===7?'Compare':'Check',X+16,Y+51,16,amber)
    if(seen)para(c,anomalies[s.observed[n]],X+16,Y+80,142,15,ivory,'Outfit')
    rect(c,X+74,Y+(n<3?132:-3),27,8,'#ad9272')
    text(c,'H',X+155,Y+64,12,'#8ec9b7','center',mono)
  }
  text(c,'Elevator   ›',x+532,130,15,amber,'right')
  for(let n=0;n<(s.solo?1:s.p.length);n++){
    const j=s.solo?0:(i+1+n)%s.p.length,a=s.p[j]
    if(!upper(a))continue
    const px=x+270+a.x*15,py=320+(a.z-40)*16.6
    circle(c,px,py,12,colors[j],shade,2)
    text(c,String(j+1),px,py,14,shade,'center')
  }
  cap(c,'P'+(i+1)+'   You     H   Wardrobe',x,532,colors[i],13)
  para(c,s.stage===7?'One room looks different. Check the marked rooms against your notes from midnight.':onRounds(s)?'Step into each marked room. Inspect the scene and record what you see. Some complaints have ordinary explanations.':'Take the elevator at the east end of the hall. Meet the others downstairs.',x,575,526,19)
  text(c,'Release to close',w/2,669,16,mint,'center')
}
function map(c,s,i,w){
  if(upper(s.p[i]))return floorMap(c,s,i,w)
  const x=w/2-264,y=136,dx=176,dy=114
  rect(c,0,0,w,720,'#04111ce5')
  cap(c,'Meridian   /   Lobby level',x,64,amber)
  cap(c,timeName(s),x+528,64,mint,16,'right')
  text(c,task(s,i),x,100,20)
  const goals=jobs(s)
  rooms.slice(0,6).forEach((name,n)=>{
    const X=x+(n%3)*dx,Y=y+Math.floor(n/3)*dy
    const relay=s.circuit&&s.stage===3,here=relay?s.circuit.indexOf(n+7):-1
    const target=relay?stations[s.circuit[i]].room===n:goals.includes(n)||n===4&&(s.stage===5||onRounds(s))
    rect(c,X,Y,dx-6,dy-6,target?'#624c31':'#213439',2)
    if(n%3!==2)rect(c,X+dx-8,Y+40,11,27,'#7d9088')
    if(n<3)rect(c,X+dx*.5-15,Y+dy-8,24,10,'#7d9088')
    text(c,name,X+12,Y+20,16,goals.includes(n)?amber:ivory)
    if(relay){
      const operator=s.circuit.indexOf(n)
      if(operator!==-1)text(c,'P'+(operator+1)+' '+role(operator),X+85,Y+39,15,colors[operator],'center',mono)
      if(here!==-1){
        const side=stations[n+7].side
        text(c,side<0?'‹ P'+(here+1):'P'+(here+1)+' ›',X+(side<0?8:162),Y+62,13,colors[here],side<0?'left':'right',mono)
      }
    }else if(goals.includes(n))text(c,s.stage===3?n===s.route[2]?'POWER':'TRACE':'●',X+dx/2-3,Y+46,15,amber,'center',mono)
    if(n===4&&s.storm)text(c,'Lift ›',X+163,Y+28,14,amber,'right')
    if(s.collected.includes(n))text(c,'✓',X+dx-30,Y+22,18,mint)
    rect(c,X+133,Y+82,23,17,'#94ab9c')
    text(c,'H',X+144,Y+91,13,'#102421','center',mono)
    for(let order=0;order<s.p.length;order++){
      // Draw your own marker last when the group gathers in one spot.
      const j=s.circuit?(i+order+1)%s.p.length:order,p=s.p[j]
      if(s.solo&&j||roomAt(p)!==n)continue
      const px=X+85+(p.x-cx(n))*13,py=Y+54+(p.z-cz(n))*10
      if(s.circuit&&i===j)circle(c,px,py,12,shade,ivory,1.5)
      c.save();c.translate(px,py);c.rotate(p.yaw);c.fillStyle=colors[j];c.strokeStyle=shade;c.lineWidth=2
      c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore()
    }
  })
  cap(c,'P'+(i+1)+'   You     H   Wardrobe     '+(s.circuit&&s.stage===3?'‹ ›   Wall switch':'●   Task'),x,391,colors[i],13)
  if(!s.collected.length)para(c,folder(s).job,x,450,528,20)
  for(let k=0;k<s.collected.length;k++){
    cap(c,'0'+(k+1),x,429+k*76,amber)
    para(c,folder(s).notes[k],x+39,429+k*76,486,17,ivory,'Outfit')
  }
  text(c,'Release to close   ·   You can still move',w/2,672,16,mint,'center')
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
function guide(c,s,p,w,goals,i){
  let list=goals.map(k=>stations[k])
  if(s.circuit&&goals.length>1)list=[list[i%list.length]]
  else if(!s.solo&&goals.length>1){
    const other=s.p[1-i]
    const busy=list.find(q=>dist(q,other)<2.8&&dist(q,p)>3.25)
    if(busy)list=list.filter(q=>q!==busy)
  }
  let q=list.sort((a,b)=>dist(p,a)-dist(p,b))[0]
  if(!q||dist(q,p)<(q.side?2.08:2.6))return
  const via=waypoint(p,q.approach||q),dx=via.x-p.x,dz=via.z-p.z
  const a=Math.atan2(dx,-dz)-p.yaw,ang=Math.atan2(Math.sin(a),Math.cos(a))
  const side=ang>.45?'  ›':ang<-.45?'‹  ':''
  const t=(q.lift?labels[q.index]:s.stage===5?'Front doors':rooms[q.room])+'   '+Math.ceil(dist(q,p))+' m'
  tag(c,ang<0?side+t:t+side,w/2,w===640?126:50,amber,16)
}
function team(c,s,i){
  const circuit=s.stage===3,meeting=s.stage===2||s.stage===5
  const q=stations[s.stage===2?1:6],h=s.p.length*23
  rect(c,20,642-h,214,h+12,'#061318cd',5)
  s.p.forEach((p,j)=>{
    const y=659-h+j*23,ready=circuit?p.hold>0:meeting&&gathered(p,q)
    text(c,'P'+(j+1),32,y,15,colors[j],'left',mono)
    const name=rooms[circuit?stations[s.circuit[j]].room:roomAt(p)]
    text(c,(j===i?'You · ':'')+name,62,y,14,ivory)
    if(p.hidden||ready)text(c,p.hidden?'H':'✓',216,y,15,p.hidden?amber:mint,'center')
  })
}
function inspection(c,s,view,i,w,panel){
  const {n,time,pick,options,error}=panel,mid=w/2
  const left=view.local&&i?'← / →':'A / D',accept=view.local&&i?'Enter':'Space',back=view.local&&i?'/':'Shift'
  const rectWidth=Math.min(w-52,814),y=557
  for(const x of [25,w-25])for(const yy of [95,492]){
    line(c,x,yy,x+(x===25?28:-28),yy,ivory,2)
    line(c,x,yy,x,yy+(yy===95?28:-28),ivory,2)
  }
  rect(c,0,0,w,78,'#041114ec')
  cap(c,'Meridian   /   Room '+(701+n),26,29,amber,15)
  text(c,s.stage===7?'At midnight    '+anomalies[s.observed[n]]:'Record what you see',27,55,17,ivory)
  rect(c,0,519,w,201,'#041014ec')
  for(let j=0;j<4;j++){
    const x=mid-rectWidth/2+j%2*rectWidth/2,Y=y+Math.floor(j/2)*53,selected=j===pick
    rect(c,x+3,Y-23,rectWidth/2-7,46,selected?amber:'#1d3035',5)
    text(c,anomalies[options[j]],x+rectWidth/4,Y,view.local?16:19,selected?shade:ivory,'center')
  }
  text(c,error?'Take another look. Check the clock and window too.':left+'   Choose     '+accept+'   Log     '+back+'   Back',mid,671,view.local?15:17,error?red:mint,'center')
  if(time<.18)rect(c,0,0,w,720,'rgba(15,17,17,'+(.8-time*4)+')')
}
function arrival(c,s,p,w){
  const f=p.arrival,amount=Math.sin(Math.PI*f/.93)**.45
  const half=w*.501*amount
  for(const x of [0,w-half]){
    rect(c,x,0,half,720,'#101718')
    for(const side of [8,13,22])line(c,x===0?half-side:x+side,0,x===0?half-side:x+side,720,'#8e7340',1)
  }
  if(f>.24&&f<.78){
    rect(c,w/2-110,308,220,104,'#0c1212')
    cap(c,'Meridian',w/2,336,amber,14,'center')
    title(c,upper(p)?'Floor 7':'Lobby',w/2,376,36,ivory,'center')
  }
}
export function drawWalk(c,s,view,i,w,project){
  if(s.panels[i])return inspection(c,s,view,i,w,s.panels[i])
  const p=s.p[i],site=nearby(p,s),goals=jobs(s),key=view.local&&i?'Enter':'Space',shift=view.local&&i?'/':'Shift'
  const r=roomAt(p),split=view.local,circuit=s.circuit&&s.stage===3
  if(p.hidden)shutters(c,w)
  margins(c)
  if(s.danger>.34&&!p.hidden){
    const g=c.createRadialGradient(w/2,360,207,w/2,360,w*.74)
    g.addColorStop(0,'#54100800');g.addColorStop(1,'#941d20')
    c.save();c.globalAlpha=(s.danger-.34)*(.48+.15*Math.sin(s.t*7));rect(c,0,0,w,720,g);c.restore()
  }
  cap(c,(s.solo?'':'P'+(i+1)+'   /   ')+rooms[r]+'   ·   '+timeName(s),29,37,colors[i],14)
  text(c,task(s,i),28,72,split?17:21)
  if(!split){
    cap(c,onRounds(s)?'Room checks   '+(s.check.length-goals.length)+' / '+s.check.length:'Clues   '+s.collected.length+' / 3',1105,38,ivory,14,'right')
    if(s.dark&&s.stage!==5)text(c,spares(s)+(spares(s)===1?' chance left':' chances left'),1106,68,16,spares(s)<2?red:ivory,'right')
  }
  if(!p.hidden){
    guide(c,s,p,w,goals,i)
    const points=upper(p)!==onRounds(s)?[upper(p)?14:13]:goals
    for(const k of points){
      const q=stations[k]
      if(r!==q.room)continue
      const pt=project(q.x,k===1?1.83:1.61,q.z)
      if(!pt||pt[1]<138||pt[1]>491)continue
      const owner=circuit?s.circuit.indexOf(k):-1
      const name=q.lift?labels[k]:q.suite!=null?'Inspect '+(701+q.suite):circuit?'P'+(owner+1)+' · '+role(owner):s.stage===3?k===s.route[2]?'Power':'Trace':labels[k]
      tag(c,name,clamp(pt[0],100,w-100),pt[1]-20,colors[owner]||amber,15)
      circle(c,pt[0],pt[1]+9,5,amber,shade,1.6)
    }
    if(s.dark&&r!==12){
      const q=upper(p)?upperClosets[suiteAt(p)]:closets[r],pt=project(q.x,1.97,q.z)
      if(pt&&pt[1]>100&&pt[1]<532)tag(c,'Wardrobe',clamp(pt[0],66,w-66),pt[1],ivory,14)
    }
    const placed=[]
    if(!s.solo)for(const [j,other] of s.p.entries()){
      if(i===j||other.hidden||dist(other,p)<=.7)continue
      const pt=project(other.x,2.04,other.z)
      if(!pt)continue
      if(s.circuit){
        pt[0]=clamp(pt[0],28,w-28)
        while(placed.some(([x,y])=>Math.abs(pt[0]-x)<54&&Math.abs(pt[1]-y)<38))pt[1]-=38
        if(pt[1]<156)continue
        placed.push(pt)
      }
      if(pt[1]>106)tag(c,'P'+(j+1),pt[0],pt[1],colors[j],14)
    }
    circle(c,w/2,360,site?4:2,ivory,'#051014',1.25)
  }
  if(p.hidden)tag(c,key+'    Leave wardrobe',w/2,572,mint)
  else if(site){
    const prompt=assignment(s,site,i)
    const passive=s.circuit&&!site.hide&&(circuit&&s.circuit.includes(site.index)?s.circuit[i]!==site.index:s.collected.includes(site.index))
    tag(c,(passive?'':key+'    ')+prompt,w/2,572,site.hide?mint:ivory)
  }
  else if(s.dark&&s.danger>.58)tag(c,'Find a wardrobe',w/2,572,red)
  if(p.hold>0||s.stage===3&&s.copy>0){
    const amount=s.stage===3?s.copy:Math.min(1,p.hold/1.28)
    rect(c,w/2-114,604,228,5,'#081921');rect(c,w/2-114,604,228*amount,5,mint)
  }
  if(p.hintTime>0)tag(c,p.hint,w/2,517,amber,16)
  if(circuit){
    const held=s.p.filter(p=>p.hold>0).length
    tag(c,'Hold Space together   ·   '+held+' / '+s.p.length+' stations   ·   '+Math.floor(100*s.copy)+'%',w/2,106,held===s.p.length?mint:ivory,16)
  }else if(s.stage===3)tag(c,s.cable>0?'Tracing call   ·   '+Math.floor(100*s.copy)+'%':'Power at '+rooms[s.route[2]]+'    /    Trace at '+rooms[s.route[3]],w/2,split?175:106,s.cable>0?mint:ivory,15)
  const keys=split&&i?'↑ ↓   Walk     ← →   Turn':'WASD   Walk     Q/E or drag   Look'
  text(c,keys+'      '+shift+'   Hold for map',w/2,668,split?15:17,ivory,'center')
  if(s.circuit)team(c,s,i)
  else if(!s.solo&&!split){
    const other=s.p[1-i]
    text(c,'P'+(2-i)+'   '+(other.hidden?'Hiding in ':'')+rooms[roomAt(other)],32,666,16,i?mint:amber)
  }
  if(s.messageTime>0&&s.stage!==3)flash(c,s,w)
  if(p.map)map(c,s,i,w)
  if(p.arrival>0)arrival(c,s,p,w)
}
function report(c,s,view){
  const f=folder(s),entry=s.questions[s.question]
  rect(c,0,0,1280,720,'#071016ad')
  sheet(c,84,84,534,556)
  cap(c,'03    /    Witness file',126,132,brown,14)
  title(c,f.title,126,183,31,brown)
  for(const [i,n] of f.notes.entries()){
    cap(c,rooms[s.collected[i]],126,241+i*119,'#893929',14)
    para(c,n,126,272+i*119,446,19,brown)
  }
  rect(c,639,85,550,554,'#09161af5',4)
  cap(c,'Field report     '+(s.question+1)+' / 2',675,137,mint)
  para(c,entry.q,675,201,470,28)
  entry.options.forEach((t,n)=>{
    const y=281+n*81
    rect(c,671,y,484,69,'#243339',4)
    text(c,t,691,y+(s.circuit?19:34),18)
    for(let i=0;i<(s.solo?1:s.p.length);i++)if(s.choices[i]===n){
      if(s.circuit){
        const x=691+i*56
        rect(c,x,y+35,50,26,s.signed[i]?colors[i]:shade,4)
        text(c,'P'+(i+1)+(s.signed[i]?' ✓':''),x+25,y+48,14,s.signed[i]?shade:colors[i],'center')
        continue
      }
      const x=1052+i*48
      rect(c,x,y+18,42,34,i?amber:mint,4)
      text(c,s.signed[i]?'✓':'P'+(i+1),x+21,y+35,15,shade,'center')
    }
  })
  const status=s.circuit?'You are P'+(view.me+1)+'   ·   '+s.signed.filter(Boolean).length+' / '+s.p.length+' signed. Agree on one answer.':s.solo?'Choose an answer and sign the report.':'Pick the same answer and sign the report.'
  para(c,s.messageTime?s.message:status,673,565,477,17,s.messageTime?amber:mint,'Outfit')
  tag(c,view.local?'P1   A / D and Space      ·      P2   Arrows and Enter      ·      Shift   Back':'← →   Choose      Space   Sign       Shift   Back',640,677)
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
function fadeStorm(c,s){
  const g=c.createLinearGradient(0,327,0,720)
  g.addColorStop(0,'#040b1100');g.addColorStop(.45,'#09141ddd');g.addColorStop(1,'#050e17fc')
  rect(c,0,327,1280,393,g)
  cap(c,'Weather bulletin     ·     10:12 PM',640,473,amber,16,'center')
  title(c,'The streets are flooded.',640,526,46,ivory,'center')
  text(c,'The police have closed Lexington Avenue. Nobody leaves the hotel before dawn.',640,581,21,ivory,'center')
  text(c,'The night clerk has a key for you. Something is happening on the seventh floor.',640,617,19,ivory,'center')
  if(s.clock>1.2)tag(c,'Space    Take the key',640,674,amber)
}
export function overlay(c,s,view){
  if(s.scare){
    const a=1.65-s.scare
    if(a<.083||a>1.18)rect(c,0,0,1280,720,'rgba(1,2,3,'+(a>1.18?clamp((1.65-a)*5,0,1):.96)+')')
    return
  }
  if(s.view==='walk'){if(view.local)line(c,640,0,640,720,shade,4);return}
  margins(c)
  const f=folder(s)
  if(s.view==='piano')return piano(c,s,view)
  if(s.view==='report')return report(c,s,view)
  if(s.view==='intro'){
    const g=c.createLinearGradient(0,0,814,0)
    g.addColorStop(0,'#0d0b0af7');g.addColorStop(.54,'#100f0de6');g.addColorStop(1,'#120f0c00')
    rect(c,0,0,1280,720,g)
    for(const [x,w] of [[66,420],[80,392]]){
      line(c,x,119,x+w,119,'#e2be77',1)
      line(c,x,x===66?302:307,x+w,x===66?302:307,'#c99a57',1)
    }
    cap(c,'Manhattan   /   New York City   /   1938',66,91,amber,14)
    c.save();c.letterSpacing='12px'
    title(c,'THE',276,163,32,amber,'center')
    c.letterSpacing='1px'
    title(c,'HOTEL',276,236,109,ivory,'center')
    c.restore()
    cap(c,'Case '+String(s.file+1).padStart(2,'0')+'     ·     8:17 PM',68,356,amber)
    title(c,f.title,66,405,34)
    para(c,f.job,68,462,446,21,ivory)
    rect(c,67,571,242,55,amber,4)
    text(c,'Space     Check in',188,597,20,shade,'center')
    text(c,profile.muted?'Muted   ·   Pause to turn on sound':'Keep sound at a comfortable volume',69,659,16,ivory)
    return
  }
  if(s.view==='storm'){
    fadeStorm(c,s)
    return
  }
  const result=s.view==='result'
  rect(c,0,0,1280,720,'#02101870')
  c.save();c.translate(643,364);c.rotate(result?-.017:.012);c.translate(-643,-364)
  sheet(c,290,138,700,444)
  cap(c,result?'Meridian    /    6:08 AM':'Record   /   0'+(s.reading+1),343,198,brown)
  stamp(c,result?'CLOSED':'MERIDIAN',876,203)
  title(c,result?'Daybreak':rooms[s.collected[s.reading]],340,278,46,brown)
  line(c,343,324,933,324,'#947142')
  para(c,result?f.ending:f.notes[s.reading],343,369,584,25,brown)
  text(c,result?'Space   Check out':'Space   File evidence',343,521,20,'#77301b')
  c.restore()
}
export function draw(c,s,view){
  rect(c,0,0,1280,720,'#07191c')
  title(c,'The Hotel',640,315,61,ivory,'center')
  text(c,view.failed?'WebGL 2 is unavailable. Press Esc to exit.':'Arriving at Hotel Meridian…',640,402,20,mint,'center')
}
