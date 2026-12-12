import {icon,initIcons} from './lib/icons.js'
import {games,covers} from './lib/catalog.js'
import {profile,noteGame,record,save} from './lib/profile.js'
import {initLibrary,render} from './lib/library.js'
import {unlock,silence,fx} from './lib/audio.js'
import {Room,roomCode} from './lib/room.js'
import {runArcade} from './lib/engine.js'
import {venues} from './mystery/cases.js'
import {picker} from './mystery/picker.js'
import {castSeed} from './mystery/game.js'
import {hasScene,prepare} from './lib/spatial.js'

const $=s=>document.querySelector(s)
const modal=$('#modal'),sheet=$('#sheet'),stage=$('#stage')
const safe=x=>String(x).replace(/[<>&"']/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[s]))
const number=n=>n.toLocaleString()
const art=id=>`<div class="modal-cover"><img class="${id==='undertow'?'shark':''}" alt="" src="${covers(id)}"></div>`
const btn=(cmd,label,symbol='',cls='secondary')=>`<button data-action="${cmd}" class="btn ${cls}">${symbol?icon(symbol):''}${label}</button>`
const textBtn=(cmd,label,cls='')=>`<button data-action="${cmd}" class="text ${cls}">${label}</button>`
const row=(...parts)=>'<div class="row">'+parts.join('')+'</div>'
const heading=name=>`<h2 id="modalTitle">${name}</h2>`
const closeBtn='<button data-action="close" class="icon close" aria-label="Close">'+icon('X')+'</button>'
const helpKeys='<small>Move with WASD, arrows or a mouse drag. Click or tap A for Space, right-click or tap B for Shift.</small>'
let selected,room,active,engine,paused=false,finished=false,locked=false,toastId,invited=false,request
const guest=()=>room?.connected&&!room.host
const send=m=>room?.send(m)
let venue=-1,caseIndex=-1,deal=null
const partyKey=()=>new URLSearchParams(location.hash.slice(1)).get('party')
const partyPanel=()=>room?.party
const rules=3
const firstPerson=id=>id==='alibi'||id==='recital'
function immersive(){
  if(!document.fullscreenElement&&document.fullscreenEnabled&&navigator.userActivation?.isActive)
    document.documentElement.requestFullscreen?.().catch(()=>{})
}
function toast(message){
  const el=$('#toast')
  el.textContent=message;el.classList.add('on')
  clearTimeout(toastId);toastId=setTimeout(()=>el.classList.remove('on'),3400)
}
function show(body,{cover='',lock=false}={}){
  modal.classList.remove('party-prompt')
  locked=lock
  sheet.innerHTML=(lock?'':closeBtn)+(cover?art(cover):'')+'<div class="panel">'+body+'</div>'
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  const focus=sheet.querySelector('input,.primary')||sheet.querySelector('button')
  focus?.focus({preventScroll:true})
}
function hide(){
  if(invited){send({type:'decline',deal});invited=false;request=null;deal=null}
  locked=false;modal.close();modal.classList.remove('party-prompt');document.title='Tandem — Co-op arcade'
}
function sound(){
  silence(profile.muted)
  for(const b of document.querySelectorAll('.sound')){
    b.innerHTML=icon(profile.muted?'VolumeX':'Volume2')
    b.setAttribute('aria-label',profile.muted?'Enable sound':'Mute')
    b.title=b.getAttribute('aria-label')
  }
}
function toggleSound(){profile.muted=!profile.muted;save();sound();fx('bell')}
function roomButtons(){
  $('#members').innerHTML=room?
    btn('room',room.phase==='opening'?'Connecting…':room.connected?'Party 2/2 <span class="wide">· P'+(room.host?'1':'2')+'</span>':'Party 1/2 <span class="wide">· Waiting</span>','Users','room'+(room.connected?' live':'')):
    btn('join','<span>Join<span class="wide"> room</span></span>','LogIn')+btn('host','<span>Create<span class="wide"> room</span></span>','Plus','primary')
}
function promptParty(game,receiving){
  const m=games.get(game).meta
  prepare(game)
  show('<div class="party-line"><img src="'+covers(game)+'" alt=""><div><small>PARTY 2/2 &nbsp; · &nbsp; '+(receiving?'GAME INVITE':'INVITE SENT')+'</small>'+heading(m.title)+'</div></div>'+
    (receiving?row(btn('close','Decline'),btn('accept','Join game','Play','primary')):row('<span>Waiting for your friend…</span>',btn('cancel','Cancel'))),{lock:true})
  modal.classList.add('party-prompt')
  if(receiving){fx('gem');document.title='Join '+m.title+' · Tandem'}
}
function openGame(id,invite=false,preserveVenue=false){
  if(!games.has(id)||active)return
  selected=id
  prepare(id)
  invited=invite
  if(!invite&&!preserveVenue){venue=-1;caseIndex=-1}
  const m=games.get(id).meta, best=profile.games[id]?.best
  const online=room?.connected
  if(invite)return promptParty(id,true)
  if(partyPanel()&&!online&&!preserveVenue)return roomDialog()
  if(partyPanel()&&online&&!preserveVenue){immersive();return offer()}
  const options=online?
    btn('invite','Play together','Users','primary')+
      textBtn('close','Keep browsing'):
    btn('together',room?'Show invite':'Invite a friend','UserPlus','primary')+
      row(btn('solo','Play solo','UserRound'),btn('local',id==='deepcut'?'Pass & play':firstPerson(id)?'Split screen':'One keyboard','Keyboard'))
  show(`<div class="quick"><span class="eyebrow">${online?(invite?'Your friend picked this':guest()?'Player 2 · Guest':'Player 1 · Host'):m.genre+(hasScene(id)||id==='deepcut'?' 3D':'')+' &nbsp; · &nbsp; 1–2 players'}</span>
    <span class="best">${icon('Trophy')} ${best?'Best '+number(best):'Medal at '+number(m.target)}</span></div>
    ${heading(m.title)}<p class="goal">${m.goal}</p>
    <div class="instructions"><p><strong>How to play</strong>${m.controls}</p><small>${m.tip}</small></div>
    ${id==='alibi'?'<div class="case-select"></div>':''}
    ${options}`,{cover:id})
  if(id==='alibi'){
    const choose=picker(venues,profile.solved||[],{venue,index:caseIndex},choice=>{
      venue=choice.venue;caseIndex=choice.index
    })
    $('.case-select').append(choose)
  }
}
function localGuide(){
  if(selected==='recital'){
    show(heading('Split screen')+'<p>Player 1 uses WASD, Q/E, Space and Shift. Player 2 uses the arrows, Enter and slash. Hold Shift or slash for your own map.</p><p>Meet at the piano. You can split up when the work order calls for two rooms.</p>'+btn('local-go','Start shift','Play','primary')+textBtn('back','Back'),{cover:selected})
    return
  }
  if(selected==='alibi'){
    show(heading('Split screen')+'<p>Explore separately, then meet at each clue. You share the same view for interviews, evidence and the casebook.</p><div class="instructions"><p><strong style="color:#67edff">Player 1 · Left</strong>WASD to walk, Q/E or mouse to turn. J jumps, Space interacts, Shift opens notes.</p><p><strong style="color:#ffbc7c">Player 2 · Right</strong>Up/down to walk, left/right to turn. K jumps, Enter interacts, slash opens notes.</p></div>'+btn('local-go','Start case','Play','primary')+textBtn('back','Back'),{cover:selected})
    return
  }
  show(heading('One keyboard')+`<p>${games.get(selected).meta.controls}</p><div class="instructions"><p><strong style="color:#67edff">Player 1</strong>WASD &nbsp;·&nbsp; Space &nbsp;·&nbsp; Left Shift</p><p><strong style="color:#ff8ba4">Player 2</strong>Arrows &nbsp;·&nbsp; Enter &nbsp;·&nbsp; /</p></div>`+btn('local-go','Start game','Play','primary')+textBtn('back','Back'),{cover:selected})
}
function joinForm(code=''){
  show(heading('Join a room')+'<p>Enter the code from your friend or paste their invite link.</p><input id="roomcode" class="field" aria-label="Room code" placeholder="Room code" maxlength="220" spellcheck="false" autocapitalize="characters" autocomplete="off" value="'+safe(code)+'"><div class="fine danger" id="warning" hidden></div>'+btn('connect','Join room','ArrowRight','primary')+privacy())
}
function privacy(){
  return '<p class="fine">Share only with a friend you trust. Direct play can reveal network addresses to your friend. If needed, encrypted game messages use a public relay.</p>'
}
function roomDialog(){
  if(!room)return
  if(partyPanel()){
    const live=room.connected
    show(heading(live?'Party 2/2':'Party 1/2')+'<p>'+(live?'You’re Player '+(room.host?'1':'2')+'. Both players are here. Pick a game to invite your friend.':'Send the same link to your friend. Keep this tab open and wait for Party 2/2.')+'</p>'+btn('copy','Copy party link','Link2','primary')+textBtn('close','Browse games')+textBtn('leave','Leave party','danger'))
    return
  }
  if(room.connected){
    show(heading('You’re connected')+`<p><span class="dot"></span> &nbsp;Room <strong>${room.code}</strong> &nbsp;·&nbsp; ${room.conn?.relay?'Relay':'Direct'} · You’re Player ${room.host?'1':'2'}.</p><p>Pick any game. Your friend can accept or suggest another. You’ll stay together between games.</p>`+btn('close','Browse games','Gamepad2','primary')+textBtn('leave','Leave room','danger'))
  }else if(room.phase==='waiting'){
    show(heading('Invite a friend')+'<p>Send the link or share this room code. Keep this tab open while your friend joins.</p>'+
      btn('copy-code',room.code,'Copy','code')+btn('copy','Copy invite link','Link2','primary')+
      '<div class="quick"><span class="wait">'+icon('Radio')+' Waiting for player 2…</span></div>'+privacy()+textBtn('leave','Close room','danger'))
  }else show(heading(room.host?'Creating your room…':'Connecting…')+'<p>Connecting you both. If direct play fails, the relay takes over.</p>'+textBtn('leave','Cancel'),{lock:true})
}
function connect(code,party=null){
  if(room)return
  try{
    room=new Room(code,(kind,msg)=>{
      if(kind==='waiting'){roomButtons();if(!party)roomDialog();else toast('Party 1/2 · Waiting for your friend…')}
      if(kind==='connected'){
        roomButtons();fx('gem')
        if(active)return
        if(party){hide();toast('Party 2/2 · Your friend joined. Press Play now.');return}
        if(selected&&room.host)openGame(selected,false,true)
        else roomDialog()
      }
      if(kind==='error'||kind==='left'){
        invited=false;request=null
        if(active?.mode==='online')stopGame(false)
        if(kind==='error')room=null
        roomButtons()
        if(party&&kind==='left'){hide();toast('Party 1/2 · Waiting for your friend to rejoin.');return}
        if(!active)show(heading(kind==='left'?'Friend disconnected':'Room unavailable')+
          '<p>'+safe(msg)+'</p>'+(kind==='left'?btn('room','Show invite','Users','primary'):row(btn('join','Join again','LogIn'),btn('host','New room','Plus','primary')))+textBtn('close','Back to arcade'))
      }
    },receive,party)
    roomButtons();if(!party)roomDialog()
  }catch{room=null;roomButtons();show(heading('Room unavailable')+'<p>This browser couldn’t open a direct connection. Try a browser with WebRTC enabled.</p>')}
}
function leave(){
  if(partyPanel())history.replaceState(null,'',location.pathname+location.search)
  room?.close();room=null;selected=null;invited=false;request=null
  roomButtons();hide()
}
async function copyInvite(code){
  if(!room)return
  const value=code?room.code:room.url
  try{
    await navigator.clipboard.writeText(value)
    const b=sheet.querySelector('[data-action="'+(code?'copy-code':'copy')+'"]')
    if(b)b.innerHTML=icon('Check')+(code?room.code:'Invite link copied')
  }catch{
    const el=document.createElement('input');el.className='field';el.value=value;el.readOnly=true
    sheet.querySelector('.panel').append(el);el.select()
  }
}
function offer(){
  if(!room?.connected)return
  invited=false
  request=selected
  deal=crypto.getRandomValues(new Uint32Array(2)).join('-')
  send({type:'invite',game:selected,venue,caseIndex,deal,rules})
  promptParty(selected,false)
}
function accept(){
  if(!invited||!room?.connected)return
  invited=false
  if(room.host)hostStart(selected)
  else{
    request=selected
    send({type:'accept',game:selected,deal,rules})
    show(heading('Starting…')+'<p>Waiting for the host.</p>'+textBtn('cancel','Cancel'),{lock:true})
  }
}
function randomSeed(){
  let n=crypto.getRandomValues(new Uint32Array(1))[0]
  if(selected==='recital'){
    const game=games.get(selected),done=new Set(profile.reports||[])
    for(let i=0;i<128;i++){
      const file=game.create(n,true).file
      if(done.size>=game.fileCount?file!==profile.lastFolder:
        !done.has(file)&&(file!==profile.lastFolder||done.size===game.fileCount-1))break
      n=(n+1)>>>0
    }
  }
  if(selected!=='alibi')return n
  const solved=new Set(profile.solved||[])
  const cases=venues.flatMap((v,i)=>v.cases.map((f,j)=>({i,j,title:f.title})))
    .filter(c=>(venue<0||c.i===venue)&&(caseIndex<0||c.j===caseIndex))
  const fresh=cases.filter(c=>!solved.has(c.title))
  const other=cases.filter(c=>c.title!==profile.lastCase)
  const pool=fresh.length?fresh:other.length?other:cases
  const {i,j}=pool[n%pool.length]
  return castSeed(n,i,j,profile.previousGuests)
}
function hostStart(id){
  const seed=randomSeed()
  send({type:'start',game:id,seed,deal,rules})
  startGame(id,'online',seed)
}
function receive(m){
  if(!room?.connected)return
  if((!active||finished)&&games.has(m.game)&&m.rules!==rules&&
    (m.type==='invite'||(m.type==='accept'||m.type==='start')&&m.deal===deal)){
    send({type:'decline',deal:m.deal})
    request=null;invited=false;deal=null
    if(active)stopGame(false)
    show(heading('Update needed')+'<p>You have different versions of this game. Both players should reload the arcade and open the same party link again.</p>'+btn('close','Got it','Check','primary'))
    return
  }
  switch(m.type){
    case 'invite':
      if(typeof m.deal!=='string'||m.deal.length>24)return
      if(active&&!finished&&guest())engine?.flush?.()
      if(!games.has(m.game)||active&&!finished||room.host&&request){send({type:'decline',deal:m.deal});return}
      if(active)stopGame(false)
      deal=m.deal
      venue=Number.isInteger(m.venue)&&venues[m.venue]?m.venue:-1
      caseIndex=Number.isInteger(m.caseIndex)&&venues[venue]?.cases[m.caseIndex]?m.caseIndex:-1
      request=null;openGame(m.game,true);return
    case 'accept':
      if(room.host&&request&&m.game===request&&m.deal===deal)hostStart(request)
      return
    case 'start':
      if(guest()&&m.deal===deal&&m.game===request&&games.has(request)&&Number.isInteger(m.seed))startGame(m.game,'online',m.seed>>>0)
      return
    case 'decline':
      if(!deal||deal!==m.deal)return
      if(active?.mode==='online'&&room.host){stopGame(false);toast('Your friend cancelled the game.');return}
      if(request||invited){request=null;invited=false;hide();toast('Pick another game together.')}
      return
    case 'stop':
      if(active?.mode==='online'){stopGame(false);toast('Your friend returned to the arcade.')}
      return
    case 'pause':
      if(active?.mode==='online'&&!finished)pause(!!m.value,false)
      return
    default:
      if(active?.mode==='online')engine?.receive(m)
  }
}
function startGame(id,mode,seed=randomSeed()){
  if(active)stopGame(false)
  selected=id;request=null;invited=false;hide();finished=false;paused=false
  const game=games.get(id)
  const bonus=id==='deepcut'
  const me=mode==='online'&&guest()?1:0
  active={id,mode,me,seed}
  if(mode!=='online')deal=null
  $('#home').inert=true
  stage.hidden=false
  stage.dataset.party=mode==='online'?'Party 2/2 · P'+(me+1):''
  stage.getAnimations().forEach(a=>a.cancel())
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    stage.animate([{opacity:.15,transform:'perspective(1600px) translateZ(-200px) rotateY(8deg)'},{opacity:1,transform:'none'}],{duration:410,easing:'cubic-bezier(.15,.68,.2,1)'})
  $('#game').hidden=bonus;$('#score').hidden=bonus||firstPerson(id);$('#bonus').hidden=!bonus
  $('#screen').classList.toggle('trivia',bonus)
  $('#points').textContent='0'
  $('#score span').textContent=mode==='solo'?'SCORE':'TEAM'
  $('#fps').hidden=!profile.showFPS||bonus
  $('#touch').hidden=bonus||mode==='local'
  engine=(bonus?game.runTrivia:runArcade)({game,mode,seed,me,relay:!!room?.conn?.relay,send:m=>{if(mode==='online')send(m)},finish,fx,
    root:$('#bonus'),canvas:$('#game'),touch:$('#touch'),scoreEl:$('#points'),fpsEl:$('#fps')})
  if(id==='alibi'){
    const {cast,tasks}=engine.state
    profile.previousGuests={cast,tasks}
  }
  if(id==='recital')profile.lastFolder=engine.state.file
  noteGame(id,mode)
  if(!bonus)$('#game').focus({preventScroll:true})
}
function stopGame(tell=true){
  if(tell&&active?.mode==='online')send({type:'stop'})
  engine?.destroy();engine=null;active=null;paused=false;finished=false;invited=false;selected=null;request=null;deal=null
  stage.hidden=true;$('#home').inert=false
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  hide();render()
}
function finish(score,end){
  if(finished||!active)return
  finished=true
  const m=games.get(active.id).meta
  if(m.id==='alibi'&&end.win){
    const title=games.get(m.id).facts(engine.state).file.title
    profile.lastCase=title
    profile.solved=[...new Set([...(profile.solved||[]),title])]
  }
  if(m.id==='recital'&&end.win)profile.reports=[...new Set([...(profile.reports||[]),engine.state.file])]
  const outcome=record(m,score,end)
  fx(end.win?'win':'bell',end.win?1:.56)
  show(`<div class="kicker">${icon(end.win?'Trophy':'Star')}${safe(m.title)}</div>
    ${heading(safe(end.title))}<p>${safe(end.detail)}</p>
    <div class="quick"><span class="best">${icon('Trophy')} ${number(score)} points</span>
    <span>${outcome.record?'New best!':'Best '+number(outcome.best)}</span></div>
    <p class="fine">${!outcome.saved?'Browser storage unavailable. This result could not be saved.':score>=m.target?'★ Medal earned':'Medal at '+number(m.target)+' points'}</p>`+
    (m.id==='recital'?'<p class="fine">'+(profile.reports?.length||0)+' of '+games.get('recital').fileCount+' reports filed on this device</p>':'')+
    btn('again',m.id==='alibi'?'Next case':m.id==='recital'?'Next shift':'Play again','RotateCcw','primary')+btn('exit','Back to arcade','House'),{lock:true})
}
function pause(on,tell=true){
  if(!active||finished||paused===on)return
  paused=on;engine?.pause(on)
  if(active.mode==='online'&&tell)send({type:'pause',value:on})
  if(!on){hide();return}
  const m=games.get(active.id).meta
  show(heading('Paused')+`<p>${m.goal}</p><div class="instructions"><p>${m.controls}</p>
    ${firstPerson(active.id)?'<small>Click for mouse look. L releases the mouse. T/G tilts up and down. In split screen, Player 2 uses ↑ ↓ to walk, ← → to turn, Enter to interact and / for notes.</small>':active.mode==='local'&&active.id!=='deepcut'?'<small>Player 2 uses arrows, Enter and /.</small>':active.id==='deepcut'?'':helpKeys}</div>`+
    btn('resume','Resume','Play','primary')+row(btn('mute',profile.muted?'Sound off':'Sound on',profile.muted?'VolumeX':'Volume2','soundlabel secondary'),
    active.id==='deepcut'?'':btn('fps',profile.showFPS?'Hide FPS':'Show FPS','Zap'))+
    (firstPerson(active.id)?btn('graphics','Graphics · '+(profile.graphics==='performance'?'Performance':'Auto'),'SlidersHorizontal','secondary graphics'):'')+
    textBtn('exit','Back to arcade'),{lock:true})
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().catch(()=>toast('Fullscreen is unavailable.'))
}
const actions={
  host(){selected=null;connect()},join(){selected=null;joinForm()},
  connect(){
    const code=roomCode($('#roomcode').value)
    if(code)connect(code)
    else{$('#warning').hidden=false;$('#warning').textContent='Enter the seven characters of your room code.'}
  },
  room:roomDialog,leave,copy:()=>copyInvite(false),'copy-code':()=>copyInvite(true),close:hide,
  together:()=>room?roomDialog():connect(),back:()=>openGame(selected,false,true),
  solo:()=>startGame(selected,'solo'),local:()=>selected==='deepcut'?startGame(selected,'local'):localGuide(),'local-go':()=>startGame(selected,'local'),
  invite:offer,accept,cancel(){send({type:'decline',deal});request=null;invited=false;deal=null;hide()},
  choosecase(){venue=-1;caseIndex=-1;openGame('alibi',false,true)},
  again(){
    caseIndex=-1
    const {id,mode}=active
    if(mode==='online'){stopGame(false);selected=id;offer()}
    else startGame(id,mode)
  },
  exit:()=>stopGame(),resume:()=>pause(false),
  graphics(){
    profile.graphics=profile.graphics==='performance'?'auto':'performance'
    engine?.graphics(profile.graphics)
    save()
    $('.graphics').innerHTML=icon('SlidersHorizontal')+'Graphics · '+(profile.graphics==='performance'?'Performance':'Auto')
  },
  mute(){toggleSound();$('.soundlabel').innerHTML=icon(profile.muted?'VolumeX':'Volume2')+(profile.muted?'Sound off':'Sound on')},
  fps(){profile.showFPS=!profile.showFPS;save();$('#fps').hidden=!profile.showFPS;sheet.querySelector('[data-action=fps]').innerHTML=icon('Zap')+(profile.showFPS?'Hide FPS':'Show FPS')}
}
initIcons();initLibrary(openGame);roomButtons();sound()
document.addEventListener('pointerdown',unlock,{passive:true})
document.addEventListener('keydown',e=>{
  unlock()
  if(e.key==='Enter'&&e.target.id==='roomcode'){e.preventDefault();actions.connect();return}
  if(!active||e.repeat)return
  if(e.key==='Escape'&&!modal.open){e.preventDefault();pause(true)}
  if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&active.id!=='deepcut'&&!modal.open)fullscreen()
})
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]')
  if(b&&['solo','local-go','invite','accept','again'].includes(b.dataset.action))immersive()
  if(b)actions[b.dataset.action]?.()
})
$('.sound').onclick=toggleSound
$('#pause').onclick=()=>pause(true)
$('#expand').onclick=fullscreen
$('#help').onclick=()=>show(heading('Playing together')+
  '<p><strong>Online</strong> &nbsp;Create a room, share the link and pick a game. Both players need to keep Tandem open.</p><p><strong>One keyboard</strong> &nbsp;Use WASD, Space and Shift for the first player. Your partner uses the arrow keys, Enter and slash.</p><p><strong>Solo</strong> &nbsp;Play on your own with a helper or a challenge tuned for one.</p><div class="instructions">'+helpKeys+'<small>Press Esc to pause or F for fullscreen. On touchscreens turn sideways for more space.</small></div><p class="fine">Progress and favorites stay on this browser. There are no accounts or ads.</p>'+btn('close','Got it','Check','primary'))
modal.oncancel=e=>{e.preventDefault();if(paused)pause(false);else if(!locked)hide()}
modal.onclick=e=>{if(e.target===modal&&!locked&&e.target===document.elementFromPoint(e.clientX,e.clientY))hide()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!finished)pause(true)})
window.addEventListener('pagehide',()=>room?.close())
window.addEventListener('pageshow',e=>{
  if(e.persisted&&room){
    if(active?.mode==='online')stopGame(false)
    leave()
    toast('Room closed while you were away. You can reconnect now.')
  }
})
if(/^[A-Za-z0-9_-]{22,48}$/.test(partyKey()||'')){
  prepare(new URLSearchParams(location.hash.slice(1)).get('game')||'alibi')
  connect(null,partyKey())
}else if(location.hash.startsWith('#room=')){
  const code=roomCode(location.hash)
  history.replaceState(null,'',location.pathname+location.search)
  joinForm(code)
}
if(location.hash.startsWith('#game=')&&!partyKey()){
  const id=new URLSearchParams(location.hash.slice(1)).get('game')
  if(games.has(id))openGame(id)
}
if(import.meta.env.DEV)window.tandem=()=>({active,paused,finished,state:engine?.state,room:room?.phase,games:[...games.keys()]})
