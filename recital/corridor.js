const items=['Poster','Clock','Portrait']
const ink='#ffe1a0',white='#fff6df',mint='#a0f1d1',red='#ffa48b'
const colors=[mint,ink,'#96cdff','#ff9a93','#d9afff','#cbef78','#ffabd8','#7be9f9']
export const stride=24
export const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
// A change persists on the next circuit. Compare adjacent passes, including
// when the same object changes back after an intervening change.
function next(l){
  l.rand=(Math.imul(l.rand,1664525)+1013904223)>>>0
  const n=Math.floor(l.rand/4294967296*(l.pass?2:3))
  l.answer=n>=l.answer&&l.pass?n+1:n
  l.before=l.now
  l.now^=1<<l.answer
  l.pass++
}
export function startCorridor(s){
  const n=s.solo?1:s.p.length
  s.loop={phase:'walk',time:0,d:0,speed:1.35,pass:0,answer:-1,before:0,now:0,misses:0,
    picks:Array(n).fill(1),held:Array(n).fill(0),photo:Array(n).fill(false),
    wrong:false,who:-1,rand:Math.imul(s.seed^0x741ac8b,2654435761)>>>0}
}
export function stepCorridor(s,inputs,dt,cue){
  const l=s.loop
  l.time+=dt
  const phase=p=>{l.phase=p;l.time=0}
  if(l.phase==='walk'){
    const quick=l.picks.some((_,i)=>inputs[i]?.y<0)
    l.speed+=(quick?4.3-l.speed:2-l.speed)*Math.min(1,dt*4)
    const old=l.d
    l.d=Math.min(stride,old+dt*l.speed)
    if(Math.floor(old/1.37)!==Math.floor(l.d/1.37))cue(s,'foot')
    if(old<3.7&&l.d>=3.7)cue(s,'stretch')
    if(old<13&&l.d>=13)cue(s,l.pass?'whisper':'breath')
    if(l.d===stride){
      phase('look')
      l.picks.fill(1);l.held.fill(0)
      if(!l.pass)cue(s,'camera')
    }
  }else if(l.phase==='look'){
    if(!l.pass){
      if(l.time>3.4)phase('turn')
      return false
    }
    let choice=-1
    for(let i=0;i<l.picks.length;i++){
      const key=inputs[i]||{},x=key.x||0
      if(x&&x!==l.held[i]){
        l.picks[i]=(l.picks[i]+x+3)%3
        cue(s,'tape',0,i)
      }
      if(key.b&&!l.photo[i])cue(s,'camera',0,i)
      l.held[i]=x;l.photo[i]=!!key.b
      if(key.ap&&!key.b&&(choice<0||l.picks[i]===l.answer))choice=i
    }
    if(choice>=0){
      l.photo.fill(false)
      l.who=choice
      l.wrong=l.picks[choice]!==l.answer
      if(l.wrong){s.miss=(s.miss||0)+1;l.misses++}
      cue(s,l.wrong?'error':'success')
      phase(!l.wrong&&l.pass===3?'escape':'turn')
    }
  }else{
    if(l.time-dt<.67&&l.time>=.67)cue(s,l.wrong?'bang':'door')
    if(l.phase==='escape')return l.time>2.3
    if(l.time>=1.94){
      if(!l.wrong){next(l);l.misses=0}
      l.wrong=false;l.d=0;l.speed=1.35;l.who=-1
      phase('walk')
    }
  }
  return false
}
export const previousView=(l,view)=>l.phase==='look'&&(view.local?l.photo.some(Boolean):l.photo[view.me||0])
export function drawCorridor(c,s,view){
  const l=s.loop,study=l.phase==='look',walk=l.phase==='walk',previous=previousView(l,view),win=l.phase==='escape'
  c.save()
  const vignette=c.createRadialGradient(640,346,230,640,346,758)
  vignette.addColorStop(0,'#02030900');vignette.addColorStop(.72,'#05040a38');vignette.addColorStop(1,'#030207dc')
  c.fillStyle=vignette;c.fillRect(0,0,1280,720)
  const wash=c.createLinearGradient(0,0,0,720)
  for(const [t,v] of [[0,'#03070bf7'],[.062,'#03070baa'],[.17,'#03070b00'],[.70,'#03070b00'],[1,'#03070bf5']])wash.addColorStop(t,v)
  c.fillStyle=wash;c.fillRect(0,0,1280,720)
  function text(t,x,y,size,color=white,font='600 '+size+'px Outfit, sans-serif',align='center'){
    c.textBaseline='middle';c.textAlign=align;c.font=font;c.fillStyle=color
    c.shadowColor='#000';c.shadowBlur=7;c.fillText(t,x,y);c.shadowBlur=0
  }
  function cap(t,x,y,color=ink,align='center'){
    c.letterSpacing='2px';text(t.toUpperCase(),x,y,16,color,'bold 16px Consolas, monospace',align);c.letterSpacing='0px'
  }
  if(previous){
    c.fillStyle='#8e735627';c.fillRect(0,0,1280,720)
    c.strokeStyle=ink;c.lineWidth=3
    for(const x of [-1,1])for(const y of [-1,1]){
      c.beginPath();c.moveTo(640+595*x,360+226*y);c.lineTo(640+595*x,360+266*y);c.lineTo(640+555*x,360+266*y);c.stroke()
    }
  }
  cap('ROOM 707   /   '+(!l.pass?'First sighting':'Pass 0'+l.pass),40,42,ink,'left')
  const solved=Math.max(0,l.pass-1)+Number(!!l.pass&&!walk&&!study&&!l.wrong)
  cap('Changes   '+solved+' / 3',1100,42,mint,'right')
  if(study&&l.pass){
    cap(previous?'Photograph   /   Last pass':'What changed since the last pass?',640,42,previous?ink:white)
    for(let i=0;i<3;i++){
      const x=640+(i-1)*390,selected=view.local?l.picks.includes(i):l.picks[view.me||0]===i
      const players=[]
      l.picks.forEach((p,j)=>{if(p===i)players.push(j)})
      c.fillStyle=selected?'#241e16e8':'#081316cb';c.fillRect(x-107,540,214,49)
      c.strokeStyle=selected?ink:'#9879548c';c.lineWidth=selected?2:1;c.strokeRect(x-107,540,214,49)
      text(items[i],x,565,26,selected?ink:white,'25px Georgia, serif')
      if(!s.solo)players.forEach((p,j)=>text('P'+(p+1),x+(j-(players.length-1)/2)*33,610,16,colors[p]))
    }
    if(l.misses||l.time>9)text('Hold '+(view.local?'Shift or /':'Shift')+' to compare. Release to see the hall again.',640,640,18,ink)
    text(view.local?'A / D  or  ← / →   Choose       Shift  or  /   Photo       Space  or  Enter   Confirm':
      'A / D   Choose          Hold Shift   Last pass          Space   Confirm',640,682,20)
  }else{
    const note=win?'The door opens.':l.wrong?items[l.picks[l.who]]+' stayed the same. Look again.':
      !walk&&l.pass?items[l.answer]+' changed.':!l.pass?'Remember the poster, the clock and the portrait.':
      l.misses?'The same change is still here.':'One thing at the exit has changed.'
    text(note,640,621,29,l.wrong?red:white,'29px Georgia, serif')
    if(walk)text(view.local?'Hold W or ↑ to walk faster':'Hold W to walk faster',640,668,18,ink)
    else if(!l.pass&&study)cap('Photograph taken',640,669)
  }
  c.globalAlpha=walk?1-ease(l.time/.55):study?0:ease((l.time-(win?1.22:1.05))/.8)
  c.fillStyle=win?'#fde5ba':'#010206';c.fillRect(0,0,1280,720)
  c.restore()
}
