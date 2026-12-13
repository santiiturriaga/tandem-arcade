import {music} from '../lib/audio.js'
import {profile,save} from '../lib/profile.js'
import {tableMusic} from './music.js'
import {createTable,act,targets,computer,installWords} from './base.js'
import {createScene} from './scene.js'
import {harbor} from './harbor.js'
import {fleetHits} from './deploy.js'
import {chessPanel} from './chessPanel.js'
import './table.css'

export function play({root,game,mode,seed,me,send,finish,fx,fpsEl,previousFour},words){
  if(words)installWords(words)
  const {id,place,title,color}=game.meta,s=createTable(id,seed)
  const online=mode==='online',local=mode==='local',solo=mode==='solo'
  const chess=id==='chess',piece=chess||id==='draughts',fleet=id==='fleet'
  const four=id==='four',kalah=id==='kalah'
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const lifetime=new AbortController(),{signal}=lifetime
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal})
  const other=who=>solo&&who===1?'Computer':'Player '+(who+1)
  const name=who=>local?other(who):me===who?'You':other(who)
  const players=kalah?['Gold','Turquoise']:id==='reversi'?['Black','White']:chess?['White','Black']:id==='four'?['Coral','Teal']:id==='draughts'?['Ivory','Red']:['','']
  const label=who=>name(who)+(players[who]?' · '+players[who]:'')
  root.replaceChildren()
  const scene=createScene(root,id),{canvas}=scene
  const soundtrack=music(tableMusic(id))
  soundtrack?.pause(!!profile.noTableMusic)
  root.style.setProperty('--accent',color)
  const node=(parent,tag,cls,text='')=>{
    const el=document.createElement(tag)
    el.className=cls
    el.textContent=text
    parent.append(el)
    return el
  }
  canvas.tabIndex=0
  canvas.setAttribute('aria-label',title+' board')
  const info=node(root,'div','table-caption')
  node(info,'div','table-place',place)
  node(info,'h2','table-name',title)
  const match=node(root,'div','table-match')
  const seats=[0,1].map(i=>node(match,'span','seat',label(i)))
  const bar=node(root,'div','table-bar')
  const readout=node(bar,'div','move-text')
  const turn=node(readout,'b','')
  const message=node(readout,'span','')
  message.setAttribute('role','status')
  const actions=node(bar,'div','table-actions')
  const help=node(root,'div','table-hint',chess||fleet?'Drag to orbit   ·   Right-drag to look   ·   Scroll to zoom':'Drag to orbit   ·   Scroll to zoom')
  let release=four&&previousFour&&!reduced?{before:previousFour,progress:0}:null
  let keyboard=false,fourHeld=false,port,opponent
  const setup=()=>port?.active()??false
  let inspected=false
  const button=(parent,text,fn,cls='')=>{
    const el=node(parent,'button',cls,text)
    on(el,'click',()=>{fn();if(pass.hidden)canvas.focus({preventScroll:true})})
    return el
  }
  const pass=node(root,'div','table-pass')
  pass.hidden=true
  const next=node(pass,'strong','')
  const reveal=button(pass,'Show my board',()=>{
    pass.hidden=true
    bar.inert=canvas.inert=false
    refresh()
    draw(0)
  })
  const waiting=[],pointer=[-1,-1]
  let seq=0,own=false,hover=-1,drag=-1,press,legal=targets(s),hint=[],paused=false,closed=false
  let animation=null,frame,time=0,prev=0,computerAt=0,conclude=0,delayed=null
  let statusUntil=0,readyAt=0,frames=0,meter=0
  let viewButton,submit,clear,suggest
  function passTo(seat){
    pass.hidden=false
    next.textContent='Pass to '+other(seat)
    bar.inert=canvas.inert=true
    hover=-1
    reveal.focus({preventScroll:true})
  }
  if(chess&&solo)opponent=chessPanel({root,node,on,s,refresh})
  if(fleet){
    own=true
    port=harbor({s,me,local,online,send,button,bar,node,refresh,tip,scene,passTo,
      begin(){own=false;hover=-1;scene.reset()}})
  }
  if(fleet)viewButton=button(actions,'My fleet',()=>{
    if(!animation){
      own=!own
      if(inspected){scene.reset();inspected=false}
      refresh()
    }
  })
  if(words){
    clear=button(actions,'Clear',()=>input(-2))
    suggest=button(actions,'Hint',()=>{
      hint=words.wordHint(s)
      if(hint.length)tip('Start with '+hint.map(i=>s.board[i]).join(' → '))
    })
    submit=button(actions,'Pass',()=>input(-1),'strong')
  }
  function resetView(){
    inspected=false;scene.reset()
  }
  if(chess||fleet)button(actions,'Close-up',()=>{
    if(inspected){resetView();return}
    const target=fleet&&own?s.fleets[local?s.turn:me][0][0]:s.selected>=0?s.selected:s.last>=0?s.last:chess?57:35
    scene.focus(target)
    inspected=true
    tip('Drag to orbit · R to return')
  },'inspect')
  if(fleet||chess)button(actions,'Overhead',()=>{
    inspected=false
    scene.overhead()
  })
  const reset=button(actions,'Recenter',resetView,'recenter')
  reset.title='Reset view (R)'
  const canMove=()=>!paused&&!closed&&!animation&&!release&&!setup()&&pass.hidden&&!s.result&&(local||s.turn===me)
  const pos=i=>'ABCDEFGHIJ'[i%s.cols]+(piece?8-Math.floor(i/s.cols):1+Math.floor(i/s.cols))
  function tip(text){
    message.textContent=text
    statusUntil=time+1.8
  }
  const soundToggle=button(root,'',()=>{
    profile.noTableMusic=!profile.noTableMusic
    save()
    soundtrack?.pause(profile.noTableMusic)
    scoreLabel()
  },'table-music')
  function scoreLabel(){
    soundToggle.textContent=profile.noTableMusic?'Music off':'Music on'
    soundToggle.setAttribute('aria-pressed',String(!profile.noTableMusic))
  }
  scoreLabel()
  function refresh(){
    statusUntil=0
    bar.hidden=!!release
    if(four)help.hidden=true
    const side=setup()?port.seat:animation?.before.turn??s.turn
    for(const [i,el] of seats.entries()){
      el.classList.toggle('moving',side===i)
      const score=words||fleet||kalah||id==='reversi'||id==='cards'||piece&&s.points[i]
      const player=opponent&&i===1?(opponent.fallback?'Basic AI':'Stockfish'):label(i)
      el.textContent=player+(setup()?port.ready[i]?' ✓':'':score?'  '+s.points[i]+(fleet?'/'+fleetHits:''):'')
    }
    let line=s.status
    if(piece&&s.selected>=0)line=pos(s.selected)+'   ·   '+(s.forced>=0?'Jump again':'Choose a lit square')
    if(fleet&&own&&!animation)line='Your fleet · Switch to search to play'
    if(four&&!s.result&&!animation&&(local||side===me))
      line=release?'Refilling the trays…':fourHeld?'Drop it over a column':'Grab a '+players[s.turn].toLowerCase()+' disc from the '+(s.turn?'right':'left')
    if(setup())line=port.editing()?'Drag ships · R to rotate':'Waiting for the other fleet'
    turn.textContent=setup()?(local?other(side)+' · ':'')+'Arrange your fleet':s.result?'Game over':local?other(side)+' to move':side===me?'Your turn':other(side)+'’s turn'
    message.textContent=line
    if(words){
      submit.textContent=s.path.length?'Submit':'Pass'
      clear.disabled=!canMove()||!s.path.length
      suggest.disabled=submit.disabled=!canMove()
    }
    if(fleet){
      actions.hidden=setup()
      if(setup())port.update()
      viewButton.textContent=own?'Search grid':'My fleet'
      viewButton.disabled=!!animation
    }
    canvas.dataset.phase=setup()?port.editing()?'setup':'waiting':'play'
    canvas.dataset.turn=side
    canvas.dataset.step=seq
    canvas.dataset.busy=animation||release||setup()||!pass.hidden?'1':'0'
  }

  // Each side immediately plays its own legal action. A remote action can
  // only advance the same numbered step on the other player's turn.
  function apply(i,placed=false){
    const before=structuredClone(s)
    if(!act(s,i))return false
    seq++
    fourHeld=false
    soundtrack?.update(s)
    hint=[]
    legal=targets(s)
    const moved=piece?before.board[i]!==s.board[i]:!words
    const sunk=fleet&&s.shots[before.turn][i]===3
    const clash=chess&&s.captured.length>before.captured.length
    const sowTime=kalah?.84+Math.min(2.4,before.board[i]*.16)+((s.capture||s.result)?.66:0):0
    const duration=reduced?.09:kalah?sowTime:placed?(four?.6:.25):words?.15:fleet?(sunk?2.8:1.35):id==='four'?1.03:id==='reversi'?1.16:chess?(clash?1.54:1.1):.86
    if(moved||words&&i>=0){
      animation={before,index:i,progress:0,start:time,duration,landed:false,sunk,placed,dropPoint:placed&&piece?scene.groundPoint(pointer):null,bead:0}
      if(fleet)own=before.turn!==me&&!local
      if(words)fx('tick',.85+s.path.length*.073,.56)
      else if(chess)fx('sand',.83,.48)
      else if(fleet)fx('swell',1,.66)
      else fx(id==='cards'?'leaf':'type',.81,.48)
    }else fx(words&&before.moves!==s.moves?'gem':'tick',.84,.57)
    if(words&&i<0&&before.moves!==s.moves)readyAt=time+.35
    if(s.result)conclude=time+(animation?duration:0)+1.25
    if(solo&&s.turn===1)computerAt=time+(animation?duration:0)+(words?.26:piece&&s.selected>=0?.39:.7)
    refresh()
    return true
  }
  function input(i,placed=false){
    if(!canMove()||own||!Number.isInteger(i))return
    if(apply(i,placed)){
      if(online)send({type:'table',seed,i,seq})
    }else if(i>=0){
      fx('tick',.56,.34)
      if(piece)tip(s.forced>=0?'Continue the jump':s.selected<0?'Pick one of your pieces':'Pick a highlighted square')
      if(words)tip('Choose an adjacent letter you haven’t used')
    }
  }
  function receive(m,from){
    if(!online||closed||m.type!=='table'||m.seed!==seed||from!==1-me)return
    if(setup())return port.receive(m,from)
    if(
      !Number.isInteger(m.i)||m.i>=s.board.length||m.i<(words?-2:0)||
      m.seq!==seq+waiting.length+1||waiting.length>=36||s.turn!==from)return
    waiting.push({i:m.i,from,seq:m.seq})
  }
  function land(a){
    a.landed=true
    if(words||kalah)return
    const side=a.before.turn
    if(fleet){
      fx(s.shots[side][a.index]>1?'boom':'splash',1,.63)
      if(a.sunk)fx('breakers',.94,.9)
    }
    else if(id==='cards')fx(s.points[side]>a.before.points[side]?'gem':'leaf',1,.62)
    else fx('hit',id==='four'?1.67:1.25,.51)
  }
  function settle(){
    const a=animation
    animation=null
    if(fleet){
      own=false
      if(local&&!s.result){
        passTo(s.turn)
        scene.reset()
      }
    }
    if(piece&&a.before.points[a.before.turn]<s.points[a.before.turn])fx('keys',1.08,.6)
    refresh()
  }
  function end(){
    closed=true
    const {winner,detail}=s.result,draw=winner<0,win=!draw&&(local||me===winner)
    const title=draw?'A draw':local?other(winner)+' wins':win?'You win':other(winner)+' wins'
    finish(win?1000:draw?500:100,{title,detail:detail+' · '+place,win})
  }
  function loop(now){
    if(closed||paused)return
    const dt=prev?Math.min(.1,(now-prev)/1000):0
    time+=dt;prev=now
    if(fpsEl&&!fpsEl.hidden&&pass.hidden){
      if(!meter)meter=now
      if(now-meter>=1000){
        fpsEl.textContent=Math.round(frames*1000/(now-meter))+' FPS'
        frames=0;meter=now
      }
      frames++
    }else frames=meter=0
    if(release){
      release.progress=time/2.4
      const beat=Math.floor(release.progress*15)
      if(beat!==release.beat&&beat>1&&beat<13)fx('hit',.94+(beat%4)*.15,.27)
      release.beat=beat
      if(release.progress>=1){release=null;refresh()}
    }
    if(animation){
      const a=animation
      a.progress=Math.min(1,(time-a.start)/a.duration)
      if(kalah&&!reduced){
        const step=Math.min(.16,2.4/s.sow.length)
        while(a.bead<s.sow.length&&time-a.start>=.68+(a.bead+1)*step){
          fx('tick',s.sow[a.bead]>=12?1.73:1+(a.bead%6)*.081,.43)
          a.bead++
        }
      }
      if(chess&&!a.placed&&a.before.selected>=0&&a.before.board[a.before.selected]?.[1]==='N'){
        const step=Math.floor(a.progress*6)
        if(a.beat!==step&&step>=1&&step<5)fx('hoof',step%2?.93:1.14,.64)
        a.beat=step
      }
      if(a.progress>(fleet?a.sunk?.23:.36:four?a.placed?.76:.79:.64)&&!a.landed)land(a)
      if(a.progress>=1)settle()
    }
    if(!release&&!setup()&&!animation&&time>=readyAt){
      if(s.result&&time>=conclude)return end()
      if(waiting.length){
        const a=waiting.shift()
        if(a.from===s.turn&&a.seq===seq+1)apply(a.i)
      }else if(solo&&s.turn===1&&!s.result&&time>=computerAt){
        if(opponent)opponent.tick(apply,computer)
        else apply(computer(s))
      }
      else if(delayed?.length&&canMove())input(delayed.shift())
    }
    if(statusUntil&&time>=statusUntil)refresh()
    if(time>5&&!help.hidden)help.hidden=true
    if(pass.hidden)draw(dt)
    frame=requestAnimationFrame(loop)
  }
  function draw(dt){
    scene.draw(s,{time,dt,reduced,hover,legal:canMove()&&!own?legal:[],own,fourHeld,release,
      deploy:setup()&&port.editing()?port.model:null,
      seat:setup()?port.seat:local?(animation?.before.turn??s.turn):me,animation,drag:press?.moved?drag:-1,pointer:keyboard?null:pointer,hint})
  }
  function pick(e){
    keyboard=false
    pointer[0]=e.clientX;pointer[1]=e.clientY
    hover=scene.pick(...pointer)
    canvas.style.cursor=hover<0?'grab':canMove()&&!own||setup()&&port.editing()?'pointer':'default'
  }
  on(canvas,'contextmenu',e=>e.preventDefault())
  on(canvas,'wheel',e=>{e.preventDefault();scene.zoom(e.deltaY*(e.deltaMode?18:1))})
  on(canvas,'pointerdown',e=>{
    if(press||paused||!pass.hidden)return
    pick(e)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    const at=hover
    press={id:e.pointerId,at,x:e.clientX,y:e.clientY,moved:false,
      look:e.button===2,rotate:e.button!==0||at<0||!canMove()||own,path:[at]}
    if(setup()&&port.editing()&&e.button===0&&at>=0){
      press.ship=port.start(at)
      press.rotate=false
    }
    if(four&&!press.rotate&&at===42+s.turn){
      fourHeld=true
      refresh()
    }
    if(!press.rotate&&piece&&s.board[at]&&
       (chess?s.board[at][0]===(s.turn?'b':'w'):(s.board[at]-1)%2===s.turn))drag=at
  })
  on(canvas,'pointermove',e=>{
    if(!press){if(time>=1.9||reduced)pick(e);return}
    if(press.id!==e.pointerId)return
    const dx=e.clientX-press.x,dy=e.clientY-press.y
    if(!press.moved&&Math.hypot(dx,dy)<5)return
    press.moved=true
    if(press.rotate||drag<0&&!words&&!four&&!press.ship){
      press.rotate=true;if(press.look)scene.look(dx,dy);else scene.orbit(dx,dy)
    }
    press.x=e.clientX;press.y=e.clientY
    pick(e)
    if(setup()&&press.ship)port.preview(hover)
    if(words&&!press.rotate&&hover>=0&&!press.path.includes(hover))press.path.push(hover)
  })
  const cancel=()=>{
    if(press&&fourHeld){fourHeld=false;refresh()}
    if(press?.ship)port.clear()
    press=null;drag=-1
  }
  on(canvas,'pointercancel',cancel)
  on(canvas,'lostpointercapture',cancel)
  on(canvas,'pointerleave',()=>{if(!press)hover=-1})
  on(canvas,'pointerup',e=>{
    if(press?.id!==e.pointerId)return
    const p=press,dragged=drag>=0&&p.moved
    pick(e);press=null;drag=-1
    if(setup()){
      if(port.editing()&&!p.rotate&&hover>=0&&(!p.ship||p.moved))port.commit(hover)
      else port.clear()
      return
    }
    if(four&&!p.rotate&&canMove()){
      if(hover<0||hover>=42){
        if(hover!==42+s.turn){fourHeld=false;refresh()}
      }else if(fourHeld)input(hover,true)
      else tip('Grab a disc from your stack first')
      return
    }
    if(p.rotate||!canMove()||hover<0)return
    if(words&&p.path.length>1){
      delayed=p.path
      input(delayed.shift())
    }else if(piece&&p.at!==hover){
      if(s.selected!==p.at)input(p.at)
      if(s.selected===p.at)input(hover,dragged)
    }else input(hover)
  })
  on(window,'keydown',e=>{
    if(paused||closed||e.ctrlKey||e.altKey||e.metaKey||['BUTTON','INPUT','SUMMARY','A'].includes(e.target.tagName)||!pass.hidden)return
    keyboard=true
    if(setup()){
      if(!port.editing()||e.repeat)return
      if(e.code==='KeyR')port.turn()
      else if(e.key.startsWith('Arrow')){
        const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:s.cols,ArrowUp:-s.cols}[e.key]
        hover=hover<0?0:(hover+delta+s.board.length)%s.board.length
        port.preview(hover)
        tip('Place at '+pos(hover))
      }else if((e.code==='Space'||e.code==='Enter')&&hover>=0){
        if(!port.start(hover))port.commit(hover)
      }else return
      e.preventDefault()
      return
    }
    if(e.key==='r'||e.key==='R')resetView()
    else if((chess||fleet)&&e.code==='KeyO'){inspected=false;scene.overhead()}
    else if(e.key.startsWith('Arrow')){
      const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:s.cols,ArrowUp:-s.cols}[e.key]
      hover=hover<0?(legal[0]??0):(hover+delta+s.board.length)%s.board.length
      tip(id==='four'?'Column '+(hover%7+1):pos(hover)+(words?'  ·  '+s.board[hover]:''))
    }else if(e.code==='Space'||e.code==='Enter'){
      if(!e.repeat&&canMove()){
        if(words&&e.code==='Enter')input(-1)
        else input(hover<0||hover>=s.board.length?legal[0]:hover)
      }
    }else if(words&&e.key==='Backspace'&&s.path.length)input(s.path.at(-1))
    else return
    e.preventDefault()
  })
  canvas.focus({preventScroll:true})
  refresh()
  frame=requestAnimationFrame(loop)
  return {state:s,receive,graphics:scene.graphics,
    pause(on){
      if(paused===on||closed)return
      paused=on;meter=frames=0;cancel();soundtrack?.pause(on||!!profile.noTableMusic)
      if(on)cancelAnimationFrame(frame)
      else {prev=0;frame=requestAnimationFrame(loop);queueMicrotask(()=>(pass.hidden?canvas:reveal).focus({preventScroll:true}))}
    },
    destroy(){closed=true;lifetime.abort();opponent?.destroy();soundtrack?.dispose();cancelAnimationFrame(frame);scene.destroy()}
  }
}
