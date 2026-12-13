import {clamp,rect,line,label,circle} from '../lib/kit.js'
import {conversation,outcome} from './files.js'
import {colors,per} from './game.js'

const paper='#fff4df',gold='#f8cd89',jade='#94f2d5',ink='#061116'
const fade=t=>clamp(t,0,1)

// The camera keeps the upper frame. Fade into an ink wash under the type.
function wash(c,y){
  const g=c.createLinearGradient(0,y-144,0,720)
  g.addColorStop(0,'#04090f00')
  g.addColorStop(144/(864-y),'#040b12ca')
  g.addColorStop(1,'#040b11fa')
  rect(c,0,y-144,1280,864-y,g)
}
function serif(c,t,x,y,size,col=paper,align='center',style='normal'){
  c.font=style+' '+size+'px Georgia,serif'
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=col
  c.fillText(t,x,y)
}
function caps(c,t,x,y,size=16,col=gold,align='center',tracking=3){
  c.save()
  c.letterSpacing=tracking+'px'
  label(c,t.toUpperCase(),x,y,size,col,align,600)
  c.restore()
}
function lozenge(c,x,y,d,col){
  c.save();c.translate(x,y);c.rotate(Math.PI/4)
  rect(c,-d/2,-d/2,d,d,col)
  c.restore()
}
function wings(c,x,y,gap,span){
  for(const dir of [-1,1]){
    const edge=x+dir*gap
    line(c,edge,y,edge+dir*span,y,gold,1.5)
    line(c,edge,y+5,edge+dir*span*.65,y+5,'#e7b974ad')
    lozenge(c,edge+dir*(span+8),y,5,gold)
  }
}
function next(c,action){
  c.save()
  c.font='600 18px Outfit,sans-serif'
  const x=1206-c.measureText(action).width
  rect(c,x-91,647,78,32,'#071117ca',4)
  c.strokeStyle='#ebcf9eb0';c.lineWidth=1
  c.strokeRect(x-91,647,78,32)
  caps(c,'Space',x-51,664,14,gold,'center',1.5)
  label(c,action,x,663,18,paper,'left',600)
  c.restore()
}

// Even line lengths keep the last words of a speech off a line of their own.
function wrap(c,t,size,w){
  c.font=size+'px Georgia,serif'
  const words=t.replaceAll('Room 707','Room\u00a0707').split(' '),rows=[]
  const width=c.measureText(t).width
  let row='',remaining=width,lines=Math.ceil(width/w)
  for(const word of words){
    const next=row?row+' '+word:word
    const n=c.measureText(next).width
    if(row&&(n>w||(lines>1&&n>remaining/lines&&c.measureText(row).width>2*remaining/lines-n))){
      rows.push(row)
      remaining-=c.measureText(row+' ').width;lines--
      row=word
    }else row=next
  }
  rows.push(row)
  return rows
}
function arrival(c,s){
  const t=s.clock
  c.save()
  if(t<4){
    c.globalAlpha*=fade(t*5)*fade((4-t)*5)
    wash(c,543)
    wings(c,640,550,91,66)
    caps(c,'Cab driver',640,551)
    serif(c,'“Alma sent for you, detectives. Never heard her scared before.”',640,604,30)
  }else{
    c.globalAlpha*=fade((t-4)*1.6)*fade((8.2-t)*1.9)
    const g=c.createRadialGradient(270,535,30,270,535,475)
    g.addColorStop(0,'#050a0ff0');g.addColorStop(.48,'#050a0fba');g.addColorStop(1,'#050a0f00')
    rect(c,0,60,750,660,g)
    wings(c,275,446,64,120)
    caps(c,'The',280,448,24,gold,'center',11)
    c.save();c.letterSpacing='7px'
    const foil=c.createLinearGradient(0,475,0,559)
    foil.addColorStop(0,'#ffebbe');foil.addColorStop(.37,'#fff9ea');foil.addColorStop(1,'#eac083')
    serif(c,'HOTEL',280,522,100,foil)
    c.restore()
    caps(c,'Manhattan    •    1938',277,596,17,paper,'center',4)
  }
  c.restore()
  if(t>.45&&t<8){
    const g=c.createRadialGradient(1142,663,30,1142,663,150)
    g.addColorStop(0,'#030912c0');g.addColorStop(1,'#03091200')
    rect(c,992,513,288,207,g)
    next(c,'Skip')
  }
}
function dialogue(c,s){
  const {name,role,lines}=conversation(s)
  const rows=wrap(c,lines[s.line],29,1040)
  const top=579-(rows.length-1)*19-56
  wash(c,top-5)
  serif(c,name,120,top,31,gold,'left')
  const edge=120+c.measureText(name).width
  lozenge(c,edge+21,top,6,gold)
  caps(c,role,edge+42,top+1,15,paper,'left',2)
  for(let i=0;i<lines.length;i++){
    lozenge(c,1154-(lines.length-1-i)*23,top,i===s.line?10:6,i<=s.line?gold:'#918579')
  }
  rows.forEach((r,i)=>serif(c,r,120,top+56+i*38,29,paper,'left'))
  next(c,s.line+1===lines.length?'Finish':'Next')
}
function storm(c,s){
  c.globalAlpha*=fade(s.clock*2.5)
  wash(c,460)
  wings(c,640,476,191,94)
  caps(c,'Lexington Avenue   •   10.12 PM',640,478)
  serif(c,'The river has crossed the avenue.',640,538,48)
  label(c,'The police have closed the street. You’re stranded at the hotel until dawn.',640,601,23,paper,'center',400)
  if(s.clock>1.2)next(c,'Take the spare key')
}
function controls(c,s,view,voting){
  let hint
  if(view.local&&!s.solo){
    hint=voting?'P1    A / D    Space to sign           P2    ← / →    Enter to sign':'P1    A / D to tune           P2    ← / → to tune'
  }else{
    const prefix=s.solo?'':'P'+(view.me+1)+'     ·     '
    hint=prefix+'A / D   or   ← / →    '+(voting?'Choose        Space    Sign':'Tune')
    if(voting&&s.signed[view.me])hint=prefix+'Signed. Waiting for the others.'
  }
  label(c,hint,640,670,19,paper,'center',600)
}
function choice(c,s,view){
  const key=s.trust===-1,n=per(s)
  const options=key?[['Irene March','She’ll open the piano lock.'],['Victor Crane','He’ll trace the call.']]:
    [['Go on the air','Broadcast the caller’s name to New York.'],['Keep it private','Let the caller finish in confidence.']]
  wash(c,354)
  wings(c,640,359,146,101)
  caps(c,key?'The spare key':'The last call',640,361)
  serif(c,key?'Who gets the key?':'Who should hear the truth?',640,412,42)
  options.forEach(([title,desc],side)=>{
    const x=368+544*side,voters=[]
    for(let i=0;i<n;i++)if(s.choices[i]===side)voters.push(i)
    const selected=voters.length>0
    const col=selected?gold:'#aa9d8a'
    rect(c,x-260,460,520,145,selected?'#392f21d9':'#091820d9')
    line(c,x-260,460,x+260,460,col,selected?2:1)
    line(c,x-260,605,x+260,605,col)
    lozenge(c,x,460,8,col)
    serif(c,title,x,494,32,selected?gold:paper)
    label(c,desc,x,535,20,paper,'center',400)
    voters.forEach((i,j)=>{
      const a=x+(j-(voters.length-1)/2)*60,done=s.signed[i]
      rect(c,a-27,559,54,30,done?colors[i]:ink,3)
      c.strokeStyle=colors[i];c.lineWidth=1;c.strokeRect(a-27,559,54,30)
      label(c,'P'+(i+1)+(done?' ✓':''),a,575,16,done?ink:colors[i],'center',600)
    })
  })
  if(n>1)label(c,'Everyone signs. The host breaks a tie.',640,632,17,gold,'center',400)
  controls(c,s,view,true)
}

function dial(c,s,i,x,y,w,active){
  const value=s.tuning[i],goal=s.frequencies[i],locked=value===goal
  const at=v=>x+82+v*(w-230)/8
  const color=locked?jade:gold
  rect(c,x,y-26,w,52,active?'#203337ef':'#09161de8')
  line(c,x,y+26,x+w,y+26,active?colors[i]:'#6e756e99')
  label(c,'P'+(i+1),x+33,y,19,colors[i])
  line(c,at(0),y,at(8),y,'#acbcba88')
  for(let k=0;k<=32;k++){
    const tick=at(k/4),h=k%4?4:11
    line(c,tick,y-h,tick,y+h,k%4?'#9fb7ae80':paper,k%4?1:1.6)
  }
  rect(c,at(goal)-11,y-18,22,36,'#66ffcc46')
  for(const d of [-1,1])line(c,at(goal)+11*d,y-18,at(goal)+11*d,y+18,jade,2)
  line(c,at(value),y-18,at(value),y+18,color,4)
  lozenge(c,at(value),y,11,color)
  circle(c,x+w-119,y,5,locked?jade:'#665b45',color)
  label(c,locked?'In tune':value+'   →   '+goal,x+w-60,y,19,color,'center',600)
}
function transmit(c,s,view){
  const n=per(s),cols=n>2?2:1,rows=Math.ceil(n/cols),w=cols===1?800:536
  const top=569-(rows-1)*60
  let matches=0
  for(let i=0;i<n;i++)if(s.tuning[i]===s.frequencies[i])matches++
  wash(c,top-124)
  caps(c,'Roof transmitter',640,top-115)
  wings(c,640,top-117,145,85)
  serif(c,matches===n?'Hold the signal steady':'Line up each needle with its green mark',640,top-65,34)
  for(let i=0;i<n;i++){
    const x=640-w/2+(i%cols-(cols-1)/2)*(w+18)
    dial(c,s,i,x,top+60*Math.floor(i/cols),w,s.solo||view.local||i===view.me)
  }
  const fill=clamp(s.beacon,0,1)
  rect(c,364,624,552,5,'#826f51')
  rect(c,364,624,552*fill,5,jade)
  controls(c,s,view,false)
}
function result(c,s){
  const {headline,text,after}=outcome(s)
  c.globalAlpha*=fade(s.clock*1.6)
  wash(c,370)
  wings(c,640,385,189,115)
  caps(c,'Hotel Meridian    •    Daybreak',640,387)
  serif(c,headline,640,451,55)
  const rows=wrap(c,text,27,968)
  rows.forEach((r,i)=>serif(c,r,640,541+(i-(rows.length-1)/2)*36,27))
  serif(c,after,640,621,23,gold,'center','italic')
  if(s.clock>1)next(c,'Check out')
}

const shots={intro:arrival,dialogue,storm,choice,transmit,result}
export function cinema(c,s,view){
  c.save()
  shots[s.view](c,s,view)
  c.restore()
}
