import {fittingAt} from './fittings.js'
import {inventory,drawKeys} from './inventory.js'
import {accessPoints,stairLabel} from './routes.js'
import {cinema} from './cinema.js'
import {drawCorridor} from './corridor.js'
import {catSigns} from './nightWatch.js'
import {notebook} from './files.js'
import {secrets,nearestSecret} from './secrets.js'
import {timeName,lifts,anomalies,level,levelNames,fixes} from './hotel.js'
import {clamp,rect,circle,line} from '../lib/kit.js'
import {targetList,currentTask,goalName,assignment,roomAt,rooms,nearby,stations,dist,walkable,waypoint,labels,colors,per,gathered} from './game.js'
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
    'Generator room   /   '+(chart?'Wiring chart':'Breaker panel')
  margins(c)
  cap(c,header,27,36,amber,15)
  if(!survey){
    const available=s.solo?s.schematic:s.panels.some(q=>q?.view==='chart')
    const instruction=chart?s.solo?'Photo saved. Go to the breakers on the right.':'Keep the chart lit. Read out the switches marked ON.':
      available?s.solo?'Match the switches to the photograph.':'Match the switches to your partner’s chart.':
      s.solo?'Photograph the chart on the left first.':'The lamp operator must keep the chart lit.'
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
      available?'Chart connected':'Waiting for chart'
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
const floorPlans=new Map()
// Cache a scale drawing of the actual collision floor, including the narrow
// crossing behind the cart. The cart changes just one plan during play.
function plan(c,s,f,x,y,scale,ox,oz){
  const key=f+':'+(f===4&&s.cart>=0)+':'+(f===9||f===10?[s.crypt.shelf,s.crypt.thrown,s.crypt.gate].map(t=>Number(t>=.92)).join(''):'')
  let tile=floorPlans.get(key)
  if(!tile){
    tile=document.createElement('canvas')
    tile.width=550;tile.height=292
    const ctx=tile.getContext('2d')
    rect(ctx,0,0,550,292,'#0c1c20')
    for(let v=0;v<292;v+=2){
      let start=-1
      for(let u=0;u<=550;u+=2){
        const free=u<550&&walkable((u+1-275)/scale+ox,(v+1-146)/scale+oz,s)
        if(free&&start<0)start=u
        if(!free&&start>=0){rect(ctx,start,v,u-start,2,'#2a4749');start=-1}
      }
    }
    for(let a=0;a<550;a+=24)line(ctx,a,0,a,292,'#ceebde0b')
    for(let b=0;b<292;b+=24)line(ctx,0,b,550,b,'#ceebde0b')
    floorPlans.set(key,tile)
  }
  c.drawImage(tile,x,y)
  c.strokeStyle='#a38b5c88';c.lineWidth=1;c.strokeRect(x+.5,y+.5,549,291)
}
function needle(c,x,y,angle,size,color){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  c.beginPath();c.moveTo(0,-1);c.lineTo(.51,.75);c.lineTo(0,.42);c.lineTo(-.51,.75);c.closePath()
  c.fillStyle=color;c.fill();c.lineWidth=.09;c.strokeStyle=shade;c.stroke();c.restore()
}
function compass(c,x,y,angle){
  circle(c,x,y,43,'#10262a',amber)
  circle(c,x,y,39,null,'#c6b38059')
  for(let n=0;n<32;n++){
    const sin=Math.sin(n*Math.PI/16),cos=Math.cos(n*Math.PI/16),r=n%8?36:31
    line(c,x+r*sin,y+r*cos,x+39*sin,y+39*cos,n%8?'#c6b3808a':ivory,n%8?1:2)
  }
  if(angle!=null)needle(c,x,y,angle,28,amber)
  else circle(c,x,y,6,mint)
}
function destination(s,q){
  if(q.stairs)return q.index===43?'Try the door to seven':stairLabel(q)
  if(q.lift)return q.index===21?'Return to the landing':'Elevator'
  if(q.index===4&&s.stage===21)return 'Front desk'
  if(q.index===68)return 'Hotel office'
  if(q.index===4&&(s.stage===0||s.stage===15))return 'Alma Reed'
  if(q.index===28&&s.stage===14)return 'Ringing telephone'
  if(q.index===33)return 'Generator starter'
  return q.label||goalName(s,q.index)||rooms[q.room]
}
function map(c,s,view,i,w){
  const p=s.p[i],f=level(p),wide=w>800,x=45,y=128
  const [go,back,,flash]=keyFor(view,i)
  const targets=targetList(s,i).map(n=>typeof n==='object'?n:stations[n]?.index===n?stations[n]:
    stations.find(q=>q?.index===n)||accessPoints.find(q=>q.index===n)).filter(q=>q&&level(q)===f)
    .sort((a,b)=>dist(p,a)-dist(p,b))
  const target=targets[0],site=nearby(p,s),arrived=target&&!site?.hide&&site?.index===target.index
  const via=target&&!arrived?waypoint(p,target.approach||target,s):null
  const angle=via&&dist(p,via)>.03?Math.atan2(via.x-p.x,p.z-via.z):null
  const landing=f>=4&&f<=8
  const scale=f<0?30:f===0?11.95:landing?9.2:f===2||f===3?15:f>=9?8:14.5
  const ox=f===0?-4:landing?4:0,oz=f<0?-41.6:f*40+(landing?2.75:0)
  const X=a=>x+275+(a-ox)*scale,Z=b=>y+146+(b-oz)*scale
  const floor=levelNames[f]||'Street',room=rooms[roomAt(p)]
  rect(c,0,0,w,720,'#07151afa')
  cap(c,(s.solo?'':'P'+(i+1)+'  /  ')+floor+(room&&room!==floor?'   /   '+room:''),x,37,amber,14)
  cap(c,timeName(s),x+550,37,mint,15,'right')
  line(c,x,57,x+550,57,'#b4986580')
  para(c,currentTask(s,i),x,83,550,21,ivory,'Outfit')
  plan(c,s,f,x,y,scale,ox,oz)
  const name=(t,a,b,on=false)=>tag(c,t,X(a),Z(b),on?amber:ivory,14)
  if(f===0||f===1){
    for(let j=0;j<6;j++){
      const n=f*6+j,goal=targets.some(q=>q.room===n&&!q.stairs&&!q.lift)
      const seen=f===1?s.fixed.includes(j):s.heard[s.route.indexOf(j)]
      const xx=X((j%3-1)*12),yy=Z(f*40+(j<3?(f?-8:-3):8))
      text(c,rooms[n],xx,yy,15,goal?amber:seen?mint:ivory,'center')
    }
    if(f===1&&s.stage===7)name('707',-16,40,true)
  }else if(f===2||f===3){
    for(const q of stations.slice(f===2?24:26,f===2?26:28))name(labels[q.index],q.x,q.z-2,targets.includes(q))
    if(f===2&&s.stage===13)name('Starter',2.86,74,true)
  }else if(f>=4&&f<=8){
    const wing=f*40+(f===4?10:5.2)
    name('Gallery',7.7,wing)
    line(c,X(4.1),Z(wing),X(2.6),Z(wing),'#bdcbb788')
    if(f===4&&s.cart>=0){
      rect(c,X(-1.69),Z(159),scale*4.07,scale*2,'#7c4432')
      text(c,'Cart',X(.2),Z(160),13,ivory,'center')
    }
  }else if(f<0)name('Hotel entrance',0,-43.9,true)
  else for(const q of targets)if(q.label)name(q.label,clamp(q.x,-22,22),q.z+(q.z>oz?-4:4),true)
  if(lifts[f])name('Lift',f===0?6.8:f===1?16:0,lifts[f].z-(f===1?1.7:1.2),target===lifts[f])
  for(const q of accessPoints)if(q.stairs&&level(q)===f){
    const a=X(q.x),b=Z(q.z),side=q.dir>0?1:-1
    const xx=f>=4&&f<=8?a+side*47:a,yy=f>=4&&f<=8?b:b+(f===2?-34:33)
    line(c,a,b,xx,yy,'#dec89998')
    text(c,q.dir>0?'UP':'DN',xx,yy,14,targets.includes(q)?amber:ivory,'center',mono)
  }
  for(const q of targets){
    if(q.index===68)continue
    const a=X(q.x),b=Z(q.z)
    c.save();c.translate(a,b);c.rotate(Math.PI/4)
    rect(c,-6,-6,12,12,amber)
    rect(c,-3,-3,6,6,'#452919')
    c.restore()
  }
  const marks=[[X(p.x),Z(p.z)]]
  for(let k=0;k<per(s);k++){
    const mate=s.p[k]
    if(i===k||f!==level(mate))continue
    let xx=X(mate.x),yy=Z(mate.z)
    for(let r=0;r<18&&marks.some(([a,b])=>Math.hypot(xx-a,yy-b)<24);r++){
      const radius=r<6?26:52
      xx=clamp(X(mate.x)+radius*Math.cos(r*Math.PI/3),x+11,x+539)
      yy=clamp(Z(mate.z)+radius*Math.sin(r*Math.PI/3),y+11,y+281)
    }
    marks.push([xx,yy])
    circle(c,xx,yy,11,colors[k],shade,2)
    text(c,String(k+1),xx,yy,14,shade,'center')
  }
  if(angle!=null){
    c.save();c.setLineDash([4,4]);line(c,X(p.x),Z(p.z),X(via.x),Z(via.z),amber,2);c.restore()
    needle(c,X(via.x),Z(via.z),angle,11,amber)
  }
  needle(c,X(p.x),Z(p.z),p.yaw,17,colors[i])
  compass(c,x+46,481,angle==null?null:angle-p.yaw)
  cap(c,arrived?'Within reach':angle==null?'Here':'Next turn',x+111,457,amber,13)
  let next=target?destination(s,target):s.stage===20&&s.crypt.emp>0?'EMP active':'Wait for your party'
  if(target&&s.stage===1&&!target.stairs&&!target.lift)next+='   ·   '+rooms[target.room]
  if(s.stage===6)next+='   ·   '+s.fixed.length+' / '+s.check.length+' secured'
  c.font='400 25px '+serif
  title(c,next,x+111,491,Math.min(25,25*357/Math.max(1,c.measureText(next).width)))
  const found=secrets.filter((_,j)=>s.secrets[j]),notes=s.kit&&![8,11,12,13,14].includes(s.stage)?notebook(s):[]
  if(s.stage===21&&s.cat.awake)notes.unshift('A brass tag hangs from the counter where the cat sleeps.')
  if(s.book?.read)notes.unshift('The old night ledger mentions volume VII in the basement.')
  if(s.trust>=0)notes.push('Spare key   ·   '+(s.trust?'Victor Crane':'Irene March'))
  if(wide){
    line(c,640,33,640,626,'#a68c5a88')
    cap(c,'Hotel Meridian    /    Field notes',688,37)
    line(c,688,57,1234,57,'#b4986580')
    let yy=90
    for(const [n,entry] of notes.entries()){
      text(c,'0'+(n+1),688,yy,16,amber,'left',mono)
      yy=para(c,entry,731,yy,502,16,ivory,'Outfit')+12
    }
    if(!notes.length)yy=para(c,'Gold diamonds mark destinations. The needle points toward your next turn.',688,yy,526,18,ivory,'Outfit')+22
    if(found.length){
      cap(c,'Discoveries   '+found.length+' / '+secrets.length,688,yy,amber,13)
      yy+=26
      for(const clue of found)yy=para(c,clue.clue,688,yy,540,16,mint,'Outfit')+6
    }
    if(!s.solo)s.p.forEach((a,j)=>{
      const xx=x+j%4*139,yy=553+Math.floor(j/4)*26
      text(c,'P'+(j+1),xx,yy,14,colors[j])
      text(c,rooms[roomAt(a)]||levelNames[level(a)],xx+25,yy,14,ivory)
    })
  }else{
    const entry=found.find(q=>q.level===f)?.clue||notes.at(-1)
    if(entry)para(c,entry,x,546,550,15,mint,'Outfit')
  }
  const second=view.local&&i,keys=second?'Numpad ':'',tool=s.solo?'Camera + UV':p.tool?'Camera + kit':'UV lamp'
  const light=s.checked&&(s.solo||!p.tool)
  const kit=keys+'1  Free hands'+(light?'      2  Flashlight':'')+(s.kit?'      3  '+tool:'')+(s.projector?'     4  Projector':'')
  drawKeys(c,s,x+519,483)
  line(c,x,616,w-x,616,'#b4986580')
  text(c,kit,w/2,641,16,amber,'center')
  text(c,go+'  Interact'+(s.kit?' / Focus':'')+(light?'     '+flash+'  Light':'')+'      Release '+back+'  Close',w/2,678,17,ivory,'center')
}
function arrival(c,p,w){
  const t=clamp(p.arrival/.66,0,1)
  c.save();c.globalAlpha*=t*t*(3-2*t);rect(c,0,0,w,720,'#05090a');c.restore()
}
function action(s,i,site,key){
  const p=s.p[i],k=site.index
  if(site.hide&&(!s.kit||(!s.danger&&s.ghost.mode==='away')))return ''
  if(site.stairs){
    if(k===40&&s.stage===11)return 'The stairs to seven are on the right'
    if(k===43&&s.stage!==11)return 'The way up is blocked'
    return key+'   '+assignment(s,site,i)
  }
  if(k===69){
    if(s.crypt.emp>0)return s.solo?'Move to the patch':s.crypt.operator===i?'Field active   ·   Your partner can patch':'Patch the breach'
    return 'Hold '+key+'   Charge the EMP'
  }
  if(k===67){
    if(s.crypt.closed>=1)return ''
    if(!s.crypt.emp)return s.solo?'Power the EMP first':'Waiting for the EMP'
    if(!s.solo&&s.crypt.operator===i)return 'A partner must fit the patch'
    return 'Hold '+key+'   Patch the breach'
  }
  if(k>=64&&k<=66)return 'Hold '+key+'   '+site.label
  if(site.lift){
    if(site.index!==21&&s.stage!==10&&!targetList(s,i).includes(site.index))return ''
    if(s.stage===10&&!s.solo){
      const here=s.p.filter(q=>gathered(q,site)).length
      if(here<per(s))return 'Waiting at the lift   ·   '+here+' / '+per(s)
    }
    return key+'   '+assignment(s,site,i)
  }
  if(site.hide)return key+'   Hide'
  if(k===32&&!s.solo&&!p.tool)return 'Your partner can take the engineer’s case'
  if(k===33&&!s.solo&&!p.tool)return 'Your partner can start the engine'
  if(k===24&&s.stage===8&&!s.solo&&p.tool)return 'The engineer’s panel is on the right'
  if(k===25&&s.stage===8&&!s.solo&&!p.tool)return 'Illuminate the chart on the left'
  if(s.stage===0&&k===4)return key+'   Check in'
  if(s.stage===13&&k===33)return 'Hold '+key+'   Start generator'
  if(s.stage===3&&(s.circuit||s.route.slice(2)).includes(k)){
    if(!targetList(s,i).includes(k))return ''
    if(s.solo&&k===s.route[2])return key+'   Connect power'
    return 'Hold '+key+'   '+['Supply power','Trace the call','Close the relay'][Math.min(2,s.solo?1:i)]
  }
  if(!s.solo&&(s.stage===2&&k===1||s.stage===7&&k===28)){
    const count=s.p.filter(a=>gathered(a,site)).length
    if(count<per(s))return 'Gather here   ·   '+count+' / '+per(s)
  }
  if([0,10].includes(s.stage)&&k!==4)return ''
  if(s.stage===21&&k!==4&&k!==68)return ''
  if(s.stage===10&&k===4)return ''
  if(!s.solo&&s.stage===14&&k===28&&!s.p.every(q=>gathered(q,site)))return 'Meet at the telephone'
  if(s.stage===19&&k===61&&!s.crypt.stone)return 'A loose stone could hold the plate down'
  const task=site.label||assignment(s,site,i)
  return task?key+'   '+task:''
}
export function drawWalk(c,s,view,i,w){
  const p=s.p[i],mid=w/2,[key,back,,flash]=keyFor(view,i)
  if(s.scare||s.view!=='walk')return
  if(s.panels[i])return inspect(c,s,view,i,w,s.panels[i])
  if(p.arrival>0)return arrival(c,p,w)
  if(p.map)return map(c,s,view,i,w)
  if(p.hidden)shutters(c,w)
  const site=nearby(p,s),find=s.entered&&s.kit&&!site?nearestSecret(s,p):-1
  const item=!site?fittingAt(p,s):null
  const starter=s.stage===13&&site?.index===33
  let prompt=''
  if(p.stagger>0)prompt='Interrupted   ·   Tap '+key+' to repel the guard'
  else if(p.hidden)prompt=key+'   Come out'
  else if(p.notice>0)prompt=secrets[p.secret].name+'   ·   Added to notes'
  else if(p.hintTime>0)prompt=p.hint
  else if(starter)prompt=action(s,i,site,key)
  else if(s.stage===20&&site?.index>=67)prompt=action(s,i,site,key)
  else if(s.messageTime>0)prompt=s.message
  else if(site)prompt=action(s,i,site,key)
  else if(item)prompt=key+'   '+item.label
  else if(find>=0)prompt=key+'   '+secrets[find].verb
  else if(s.stage===11&&s.checked&&!p.tool&&!p.lamp&&level(p)===4&&p.z>165)prompt=flash+'   Flashlight'
  else if(s.stage===11&&s.checked&&p.tool&&!s.solo&&level(p)===4&&p.z>165)prompt='Follow your partner’s light'
  if(prompt){
    prompt=prompt.replaceAll('Shift',back).replace(/\bF\b/g,flash).replaceAll('Space',key)
    c.save()
    const size=w===640?16:18
    c.font='600 '+size+'px Outfit,sans-serif'
    tag(c,prompt,mid,609,ivory,Math.min(size,size*(w-52)/Math.max(1,c.measureText(prompt).width)))
    c.restore()
  }
  if(s.stage===20&&site?.index===69&&s.crypt.emp<=0)gauge(c,s.crypt.charge,mid-103,634,206,'#b9a4fc')
  if(s.stage===20&&site?.index>=64&&site.index<=67){
    const fill=site.index===67?s.crypt.closed:s.crypt.seals[site.index-64]
    gauge(c,fill,mid-103,634,206,amber)
  }
  if(starter&&s.starter>0)gauge(c,s.starter,mid-103,634,206,amber)
  if(s.stage===3&&p.hold)gauge(c,s.copy,mid-103,634,206)
  if(s.stage===20&&s.crypt.closed<1){
    if(s.crypt.emp>0){
      const seconds=s.crypt.emp
      gauge(c,seconds/(s.solo?6.6:4.75),mid-103,539,206,'#d8b0ff')
      tag(c,'EMP  ·  '+seconds.toFixed(1)+' s',mid,512,'#edd9ff',16)
    }
    for(let j=0;j<3;j++)circle(c,mid-18+18*j,577,4,s.crypt.seals[j]>=1?amber:'#1e2935',amber,1)
    if(p.slot===3&&!site)circle(c,mid,360,4,'#10202288','#91e9dccb',1.4)
  }
  if(!p.hidden&&!p.focus&&p.inventory>0)inventory(c,s,p,mid)
}
function ledgerView(c,s,view){
  c.save()
  margins(c)
  const go=view.local?'Space or Enter':'Space'
  if(s.view==='tag'){
    cap(c,'The front desk',54,49)
    if(s.clock>.66)tag(c,go+'   Step back',1080,655)
  }else if(!s.book.read){
    cap(c,'Night staff    /    Hotel office',54,49)
    const choice=catSigns[s.book.pick]
    tag(c,s.book.wrong?'A list of wages. Nothing about the basement.':'The '+choice+' register',640,591,s.book.wrong?'#ffd2b0':ivory,21)
    tag(c,(view.local?'A / D or ← / →':'A / D')+'   Choose      '+go+'   Read      '+(view.local?'Shift or /':'Shift')+'   Step back',640,654,amber,20)
  }else{
    rect(c,0,0,1280,720,'#11080573')
    c.translate(640,351)
    c.rotate(-.021)
    c.shadowColor='#0b0505';c.shadowBlur=42
    rect(c,-370,-263,740,526,'#56231e',7)
    c.shadowBlur=0
    const paper=c.createLinearGradient(-348,0,348,0)
    for(const [t,col] of [[0,'#95704a'],[.05,'#e3bd84'],[.27,'#f1dbac'],[.89,'#f7e6c7'],[1,'#c39767']])paper.addColorStop(t,col)
    rect(c,-350,-245,700,490,paper,3)
    for(let j=0;j<9;j++)line(c,-313,-96+j*40,316,-96+j*40,'#4b5d6240')
    line(c,-273,-226,-273,225,'#98393260')
    cap(c,'Hotel Meridian     /     Night register',-245,-192,'#632e1b',16)
    title(c,'October 7, 1925',-244,-149,25,'#402b1e')
    const lines=['I found the cat behind the shelves in the','basement. She was batting at volume VII.','I pulled on it and the whole wall moved.','','Something followed me up. She opened her','green eyes and it went right back down.']
    c.font='italic 26px Georgia';c.fillStyle='#263141';c.textBaseline='middle';c.textAlign='left'
    lines.forEach((t,i)=>c.fillText(t,-246,-72+i*40,547))
    c.font='italic 31px Georgia';c.fillText('Alma Reed',119,191)
    c.rotate(.021);c.translate(-640,-351)
    tag(c,go+'   Put the ledger away',640,656,amber,19)
  }
  c.restore()
}
export function overlay(c,s,view){
  if(s.view==='walk'){if(view.local)line(c,640,0,640,720,shade,4);return}
  if(s.view==='tag'||s.view==='ledger')ledgerView(c,s,view)
  else if(s.view==='corridor')drawCorridor(c,s,view)
  else if(s.view==='piano')piano(c,s,view)
  else cinema(c,s,view)
}
export function draw(c,s,view){
  rect(c,0,0,1280,720,'#0b1517')
  cap(c,'M E R I D I A N',640,252,amber,17,'center')
  title(c,'The Hotel',640,319,60,ivory,'center')
  line(c,537,372,743,372,'#b6986177')
  if(!view.failed)circle(c,640,372,4,amber)
  text(c,view.failed?'WebGL 2 is unavailable. Press Esc to exit.':view.waiting?'Waiting for the party…':'Preparing Lexington Avenue…',640,416,20,amber,'center')
}
