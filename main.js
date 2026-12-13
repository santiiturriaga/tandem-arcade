import {runEmbedded} from './lib/embedded.js'
import {runTable} from './tables/runner.js'
import {GroupRoom} from './lib/groupRoom.js'
import {crewGoal,isCup,players} from './lib/cup.js'
import {icon,initIcons} from './lib/icons.js'
import {games,covers,gameId,maxPlayers,playerLabel} from './lib/catalog.js'
import {profile,noteGame,record,save} from './lib/profile.js'
import {initLibrary,render} from './lib/library.js'
import {preview} from './lib/gallery.js'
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
const art=id=>`<div class="modal-cover">${preview(id)}</div>`
const btn=(cmd,label,symbol='',cls='secondary')=>`<button data-action="${cmd}" class="btn ${cls}">${symbol?icon(symbol):''}${label}</button>`
const textBtn=(cmd,label,cls='')=>`<button data-action="${cmd}" class="text ${cls}">${label}</button>`
const row=(...parts)=>'<div class="row">'+parts.join('')+'</div>'
const heading=name=>`<h2 id="modalTitle">${name}</h2>`
const closeBtn='<button data-action="close" class="icon close" aria-label="Close">'+icon('X')+'</button>'
const helpKeys='<small>Move with WASD, arrows or a mouse drag. Click or tap A for Space, right-click or tap B for Shift.</small>'
let selected,room,active,engine,paused=false,finished=false,locked=false,toastId,invited=false,request
const guest=()=>room?.connected&&!room.host
const send=m=>{
  if(group()&&active&&['input','ticks','stop','pause','dc','port','table','hotelReady'].includes(m.type))m.round=deal
  room?.send(m)
}
let venue=-1,caseIndex=-1,deal=null
const partyKey=()=>new URLSearchParams(location.hash.slice(1)).get('party')
const partyPanel=()=>room?.party
const rules=11
const group=()=>room instanceof GroupRoom
const seat=()=>group()?room.me:Number(guest())
const partySize=()=>group()?room.size:room?.connected?2:1
const seats=()=>partySize()+'/'+(room?.capacity||2)
const groupButton=()=>btn('group','Start an 8-player party','Users','secondary')
let votes=null,cooperate=false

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
  if(group()&&votes){cancelGroup();return}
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
    btn('room',room.phase==='opening'?'Connecting…':room.connected?'Party '+seats()+' <span class="wide">· P'+(seat()+1)+'</span>':'Party '+seats()+' <span class="wide">· Waiting</span>','Users','room'+(room.connected?' live':'')):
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
  const limit=maxPlayers(id)
  if(limit===1&&room){
    return show(heading(m.title)+'<p>This game is for one player. Your party is still open. Leave it to play solo or keep browsing together.</p>'+btn('close','Keep browsing','Users','primary')+btn('leave-solo','Leave party and play solo','UserRound'),{cover:id})
  }
  if(online&&partySize()>limit){
    return show(heading(m.title)+'<p>This game seats two. Your party has '+partySize()+' players. Pick another game to stay together.</p>'+btn('close','Back to games','Gamepad2','primary'),{cover:id})
  }
  if(invite)return promptParty(id,true)
  if(partyPanel()&&!online)return roomDialog()
  if(partyPanel()&&online&&!preserveVenue){immersive();return offer()}
  const solo=btn('solo',m.table?'Play computer':'Play solo','UserRound',limit===1?'primary':'secondary')
  const options=limit===1?solo:online?
    btn('invite','Play together','Users','primary')+textBtn('close','Keep browsing'):
    btn('together',room?'Show invite':'Invite a friend','UserPlus','primary')+
      row(solo,m.embedded?'':btn('local',m.table?'Pass & play':firstPerson(id)?'Split screen':'One keyboard','Keyboard'))
  const intro=online?'Player '+(seat()+1)+(guest()?' · Guest':' · Host'):(m.place||m.genre+(hasScene(id)||m.dimension==='3D'?' 3D':''))
  show(`<div class="quick"><span class="eyebrow">${intro} &nbsp; · &nbsp; ${playerLabel(id)}</span>
    ${m.target==null?'':'<span class="best">'+icon('Trophy')+' '+(best?'Best '+number(best):'Medal at '+number(m.target))+'</span>'}</div>
    ${heading(m.title)}<p class="goal">${m.goal}</p>
    <div class="instructions"><p><strong>How to play</strong>${m.controls}</p><small>${m.tip}</small>${m.notice?'<small>'+m.notice+'</small>':''}</div>
    ${id==='alibi'?'<div class="case-select"></div>':''}
    ${options}${!room&&id==='recital'?'<a class="tour-link" href="./tour.html">Explore the hotel without scares →</a>':''}${!room&&limit>2?groupButton():''}`,{cover:id})
  if(id==='alibi'){
    const choose=picker(venues,profile.solved||[],{venue,index:caseIndex},choice=>{
      venue=choice.venue;caseIndex=choice.index
    })
    $('.case-select').append(choose)
  }
}
function localGuide(){
  if(selected==='recital'){
    show(heading('Split screen')+'<p>Player 1 handles the light. Use WASD, Q/E, Space and Shift. Player 2 handles repairs and the camera. Use arrows, Enter and slash. Scroll or press 1–4 (numpad for Player 2). Hold Shift or slash for your compass.</p><p>Each of you can enter the hotel and ride the elevator independently. You’ll share the camera during conversations.</p>'+btn('local-go','Start the ride','Play','primary')+textBtn('back','Back'),{cover:selected})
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
function linkChoice(){
  const pair=room?.pair
  if(!pair?.supported)return ''
  const title={
    relay:'Try direct play',invited:'Accept direct play',waiting:'Direct play requested · Cancel',
    connecting:'Connecting directly · Cancel',direct:'Direct play on · Use relay'
  }[pair.state]
  return '<div class="pair-options">'+btn('pair',title,'Radio')+
    '<p class="fine">Both players must agree. Direct play can reduce delay and may reveal your network address to anyone with this invitation. Share only with people you trust.</p></div>'
}
function crewChoice(){
  if(!room.host||room.size<3)return ''
  const option=(name,on)=>'<button data-action="'+name+'" aria-pressed="'+on+'">'+(name==='crew'?'One goal':'Team Cup')+'</button>'
  return '<div class="crew-options"><strong>Pair games</strong><div role="group" aria-label="Pair games">'+
    option('crew',cooperate)+option('cup',!cooperate)+'</div><p class="fine">'+
    (cooperate?'Pool points from every pair to win together.':'Pairs compete for the highest score.')+
    ' Shared worlds keep their usual rules.</p></div>'
}
function roomDialog(){
  if(!room)return
  if(group()){
    const n=room.size
    const spots=Array.from({length:room.capacity},(_,i)=>'<span class="'+(i<n?'taken':'')+(i===room.me?' mine':'')+'">P'+(i+1)+' <b>'+(i===room.me?'You':i===0?'Host':i<n?'Here':'Open')+'</b></span>').join('')
    show(heading('Party '+seats())+'<div class="seat-grid">'+spots+'</div><p>Share the link with up to seven friends. '+(n>1?'You can start with this group. Pick a game, then everyone here accepts.':'Keep this page open while they join.')+'</p>'+btn('copy','Copy party link','Link2','primary')+linkChoice()+crewChoice()+textBtn('close','Browse games')+textBtn('leave','Leave party','danger'))
    return
  }
  if(partyPanel()){
    const live=room.connected
    show(heading(live?'Party 2/2':'Party 1/2')+'<p>'+(live?'You’re Player '+(room.host?'1':'2')+'. Both players are here. Pick a game to invite your friend.':'Send the same link to your friend. Keep this tab open and wait for Party 2/2.')+'</p>'+btn('copy','Copy party link','Link2','primary')+textBtn('close','Browse games')+(live?'':groupButton())+textBtn('leave','Leave party','danger'))
    return
  }
  if(room.connected){
    show(heading('You’re connected')+`<p><span class="dot"></span> &nbsp;Room <strong>${room.code}</strong> &nbsp;·&nbsp; ${room.conn?.relay?'Relay':'Direct'} · You’re Player ${room.host?'1':'2'}.</p><p>Pick any game. Your friend can accept or suggest another. You’ll stay together between games.</p>`+btn('close','Browse games','Gamepad2','primary')+textBtn('leave','Leave room','danger'))
  }else if(room.phase==='waiting'){
    show(heading('Invite a friend')+'<p>Send the link or share this room code. Keep this tab open while your friend joins.</p>'+
      btn('copy-code',room.code,'Copy','code')+btn('copy','Copy invite link','Link2','primary')+
      '<div class="quick"><span class="wait">'+icon('Radio')+' Waiting for player 2…</span></div>'+groupButton()+privacy()+textBtn('leave','Close room','danger'))
  }else show(heading(room.host?'Creating your room…':'Connecting…')+'<p>Connecting you both. If direct play fails, the relay takes over.</p>'+textBtn('leave','Cancel'),{lock:true})
}
function joinGroup(key,showPanel=false,via=new URLSearchParams(location.hash.slice(1)).get('via')==='1'?1:0){
  const featured=selected||$('#hero').dataset.art
  if(room?.connected||active)return
  room?.close();room=null;hide()
  const link=new URL(location.href)
  link.hash=new URLSearchParams({party:key,seats:8,via,game:featured}).toString()
  history.replaceState(null,'',link)
  cooperate=true
  room=new GroupRoom(key,(kind,msg)=>{
    if(kind==='link'){
      if(modal.open&&$('.seat-grid'))roomDialog()
      if(msg==='invited')toast('Your friend requested direct play. Open Party to accept.')
      if(msg==='direct')toast('Direct play connected.')
      if(msg==='relay')toast('Playing through the relay.')
      return
    }
    if(kind==='error'||kind==='left'){
      votes=null;invited=false;request=null
      if(active?.mode==='online')stopGame(false)
      if(kind==='error'){
        room=null;hide();roomButtons()
        show(heading('Party unavailable')+'<p>'+safe(msg)+'</p>'+btn('reload','Rejoin party','RotateCcw','primary')+
          (/relay|encrypted|open the party/i.test(msg)?btn('alternate','New link on the other relay','Users')+'<small>Everyone must open the new link.</small>':'')+
          textBtn('close','Back to arcade'))
        return
      }
      hide();toast('A player left. Pick a new game with the remaining party.')
    }
    roomButtons()
    if(active)return
    if(modal.open&&$('.seat-grid'))roomDialog()
    else if(kind==='connected'&&modal.open&&!votes)hide()
    else if(kind==='connected'||kind==='roster')toast('Party '+seats()+' · You’re P'+(seat()+1)+'.')
    else if(kind==='waiting'&&!showPanel)toast('Party 1/8 · Waiting for friends…')
  },receive,8)
  roomButtons()
  if(showPanel)roomDialog()
}
function groupCaption(id,count){
  const m=games.get(id).meta
  if(count<=2||m.embedded)return m.goal
  if(isCup(id,count)&&cooperate)return 'One goal · '+players(Math.floor(seat()/2),count)+
    ' · Earn '+number(crewGoal(games.get(id),count))+' points across all pairs within three minutes. Everyone wins together.'
  if(isCup(id,count))return 'Team cup · '+players(Math.floor(seat()/2),count)+' · Same course for every pair. Highest score wins in up to three minutes.'
  if(id==='undertow')return 'Bring back '+6*count+' chests together. Swim into a stranded diver to rescue them.'
  if(id==='starhold')return 'Defend the reactor together. Shift links your ship to another pilot.'
  if(id==='rollmate')return 'One lane for each pair. Follow your controls and collect hoops together.'
  if(id==='alibi')return 'Split up to interview guests. The two closest detectives work each table. Everyone votes.'
  return 'Investigate the hotel together. Hold Shift to see your map and notes.'
}
function showVotes(){
  if(!votes)return
  const n=votes.filter(Boolean).length,yes=votes[seat()],m=games.get(selected).meta
  const controls=yes?row('<span>Waiting for the party…</span>',btn('cancel','Cancel')):
    row(btn('close','Decline'),btn('accept','Join game','Play','primary'))
  const marks=votes.map((ok,i)=>'<b class="'+(ok?'voted':'')+'">P'+(i+1)+'</b>').join('')
  show('<div class="party-line"><img src="'+covers(selected)+'" alt=""><div><small>PARTY '+seats()+'   ·   '+n+' READY</small>'+heading(m.title)+'</div></div>'+
     '<div class="group-ready">'+marks+'</div><p class="group-goal">'+safe(groupCaption(selected,votes.length))+'</p>'+controls,{lock:true})
  modal.classList.add('party-prompt')
}
function clearVotes(){
  votes=null;request=null;invited=false;deal=null
  room.locked=false;hide()
}
function cancelGroup(){
  send({type:'groupCancel',deal})
  clearVotes()
}
function announce(){
  if(!votes||!room.host)return
  if(votes.every(Boolean)){
    votes=null;hostStart(selected);return
  }
  send({type:'groupVotes',game:selected,deal,venue,caseIndex,votes:[...votes],rules,cooperate})
  showVotes()
}
function nominate(id,proposer,idTag){
  if(!room.connected||!games.has(id)||room.size>maxPlayers(id))return
  selected=request=id;deal=idTag;room.locked=true
  votes=Array.from({length:room.size},(_,i)=>i===proposer)
  prepare(id)
  if(room.host){
    if(proposer)fx('gem')
    announce()
  }else{
    send({type:'groupOffer',game:id,deal,venue,caseIndex,rules})
    showVotes()
  }
}
function groupMessage(m,from){
  if(m.type==='groupVotes'&&!room.host&&active&&!finished)engine?.flush?.()
  const proposal=room.host?(m.type==='groupOffer'&&!votes||m.type==='groupReady'&&votes&&m.deal===deal):m.type==='groupVotes'
  if(proposal&&(!active||finished)&&m.rules!==rules&&typeof m.deal==='string'){
    send({type:'groupCancel',deal:m.deal})
    if(active)stopGame(false)
    clearVotes()
    show(heading('Update needed')+'<p>Someone is using an older version. Everyone should refresh the arcade and reopen the party link.</p>'+btn('close','Got it','Check','primary'))
    return
  }
  if(proposal&&games.has(m.game)&&room.size>maxPlayers(m.game)){
    send({type:'groupCancel',deal:m.deal})
    return
  }
  if(m.type==='groupOffer'&&room.host&&(!active||finished)&&!votes&&games.has(m.game)&&typeof m.deal==='string'){
    if(active){
      stopGame(false)
      if(rematch)rematch.deal=m.deal
    }
    venue=Number.isInteger(m.venue)&&venues[m.venue]?m.venue:-1
    caseIndex=Number.isInteger(m.caseIndex)&&venues[venue]?.cases[m.caseIndex]?m.caseIndex:-1
    nominate(m.game,from,m.deal)
  }else if(m.type==='groupVotes'&&!room.host&&(!active||finished)&&games.has(m.game)&&Array.isArray(m.votes)&&m.votes.length===room.size){
    if(active){
      stopGame(false)
      if(rematch)rematch.deal=m.deal
    }
    const fresh=!votes||deal!==m.deal
    if(fresh){fx('gem');document.title='Join '+games.get(m.game).meta.title+' · Tandem'}
    selected=request=m.game;deal=m.deal;room.locked=true;cooperate=m.cooperate===true
    venue=m.venue;caseIndex=m.caseIndex
    const accepted=!fresh&&votes[seat()]
    votes=m.votes.map(Boolean);votes[seat()]||=accepted
    prepare(selected);showVotes()
  }else if(m.type==='groupReady'&&room.host&&votes&&deal===m.deal){
    votes[from]=true;announce()
  }else if(m.type==='groupCancel'&&m.deal===deal){
    if(room.host)send(m)
    if(active)stopGame(false)
    clearVotes();toast('Invitation cancelled. Choose a game together.')
  }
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
  if(partySize()>maxPlayers(selected))return openGame(selected)
  if(group())return nominate(selected,seat(),crypto.getRandomValues(new Uint32Array(2)).join('-'))
  invited=false
  request=selected
  deal=crypto.getRandomValues(new Uint32Array(2)).join('-')
  send({type:'invite',game:selected,venue,caseIndex,deal,rules})
  promptParty(selected,false)
}
function accept(){
  if(group()&&votes){
    votes[seat()]=true
    if(room.host)announce()
    else{send({type:'groupReady',deal,rules});showVotes()}
    return
  }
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
    const game=games.get(selected),done=new Set(profile.hotelReports||[])
    for(let i=0;i<128;i++){
      const file=game.create(n,true).file
      if(done.size>=game.fileCount?file!==profile.lastHotelFile:
        !done.has(file)&&(file!==profile.lastHotelFile||done.size===game.fileCount-1))break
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
  send({type:'start',game:id,seed,deal,rules,cooperate:group()&&cooperate})
  startGame(id,'online',seed)
}
function receive(m,from=guest()?0:1){
  if(!room?.connected)return
  if(group()){
    if(m.type.startsWith('group'))return groupMessage(m,from)
    if(room.host&&!['input','pause','stop','dc','port','table','hotelReady'].includes(m.type))return
    if(!['start','input','ticks','pause','stop','dc','port','table','hotelReady'].includes(m.type))return
    if(m.type!=='start'&&m.round!==deal)return
    if(room.host&&(m.type==='pause'||m.type==='stop'))send(m)
    if(m.type==='start'&&request===m.game&&deal===m.deal){votes=null;cooperate=m.cooperate===true}
  }
  if((!active||finished)&&games.has(m.game)&&m.rules!==rules&&
    (m.type==='invite'||(m.type==='accept'||m.type==='start')&&m.deal===deal)){
    send({type:'decline',deal:m.deal})
    request=null;invited=false;deal=null
    if(active)stopGame(false)
    show(heading('Update needed')+'<p>You have different versions of this game. Players should reload the arcade and open the same party link again.</p>'+btn('close','Got it','Check','primary'))
    return
  }
  switch(m.type){
    case 'invite':
      if(typeof m.deal!=='string'||m.deal.length>24)return
      if(active&&!finished&&guest())engine?.flush?.()
      if(!games.has(m.game)||maxPlayers(m.game)<partySize()||active&&!finished||room.host&&request){send({type:'decline',deal:m.deal});return}
      if(active){
        stopGame(false)
        if(rematch)rematch.deal=m.deal
      }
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
      if(active?.mode==='online')engine?.receive(m,from)
  }
}
let rematch
function startGame(id,mode,seed=randomSeed()){
  if(mode==='online'&&partySize()>maxPlayers(id))return
  if(active)stopGame(false)
  const previousFour=id==='four'&&rematch?.mode===mode&&rematch.room===room&&
    (mode!=='online'||rematch.deal===deal)?rematch.board:null
  selected=id;request=null;invited=false;hide();finished=false;paused=false
  const game=games.get(id)
  const bonus=!!(game.meta.embedded||game.meta.table)
  const me=mode==='online'?seat():0,size=mode==='online'?partySize():2
  if(group()&&mode==='online')room.locked=true
  $('#score').classList.toggle('cup',isCup(id,size))
  const crew=mode==='online'&&isCup(id,size)&&cooperate
  active={id,mode,me,seed}
  if(isCup(id,size))active.crew=crew
  if(mode!=='online')deal=null
  $('#home').inert=true
  clearTimeout(toastId);$('#toast').classList.remove('on')
  stage.hidden=false
  stage.dataset.game=id
  $('#expand').title=id==='recital'||bonus?'Fullscreen':'Fullscreen (F)'
  stage.dataset.party=mode==='online'?'Party '+seats()+' · P'+(me+1):''
  stage.getAnimations().forEach(a=>a.cancel())
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    stage.animate([{opacity:.15,transform:'perspective(1600px) translateZ(-200px) rotateY(8deg)'},{opacity:1,transform:'none'}],{duration:410,easing:'cubic-bezier(.15,.68,.2,1)'})
  $('#game').hidden=bonus;$('#score').hidden=bonus||firstPerson(id);$('#bonus').hidden=!bonus
  $('#screen').classList.toggle('trivia',bonus)
  $('#points').textContent='0'
  $('#score span').textContent=mode==='solo'?'SCORE':'TEAM'
  $('#fps').textContent=''
  $('#fps').hidden=!profile.showFPS||!!game.meta.embedded
  $('#touch').hidden=bonus||mode==='local'
  engine=(game.meta.embedded?runEmbedded:game.meta.table?runTable:runArcade)({game,mode,seed,me,size,previousFour,cooperate:crew,relay:!!room?.conn?.relay,send:m=>{if(mode==='online')send(m)},finish,fx,
    inviteFriend:()=>{if(active?.id==='chimpillion'&&active.mode==='solo'){stopGame();selected='chimpillion';actions.together()}},
    root:$('#bonus'),canvas:$('#game'),touch:$('#touch'),scoreEl:$('#points'),fpsEl:$('#fps')})
  if(id==='alibi'){
    const {cast,tasks}=engine.state
    profile.previousGuests={cast,tasks}
  }
  if(id==='recital')profile.lastHotelFile=engine.state.file
  rematch=null
  noteGame(id,mode)
  if(!bonus)$('#game').focus({preventScroll:true})
}
function stopGame(tell=true){
  if(group())room.locked=false
  if(tell&&active?.mode==='online')send({type:'stop'})
  if(active?.id==='chimpillion'&&engine?.state?.score!=null){
    const meta=games.get(active.id).meta,score=engine.state.score
    record(meta,score,{win:score>=meta.target})
  }
  rematch=!tell&&active?.id==='four'&&engine?.state?.result?
    {board:structuredClone(engine.state),mode:active.mode,room,deal:null}:null
  engine?.destroy();engine=null;active=null;paused=false;finished=false;invited=false;selected=null;request=null;deal=null
  stage.hidden=true;$('#home').inert=false
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  hide();render()
}
function finish(score,end){
  if(finished||!active)return
  finished=true
  const meta=games.get(active.id).meta,m=end.target?{...meta,target:end.target}:meta
  if(m.id==='alibi'&&end.win){
    const title=games.get(m.id).facts(engine.state).file.title
    profile.lastCase=title
    profile.solved=[...new Set([...(profile.solved||[]),title])]
  }
  if(m.id==='recital'&&end.win){
    profile.hotelReports=[...new Set([...(profile.hotelReports||[]),engine.state.file])]
    const {file,trust,verdict}=engine.state
    profile.hotelEndings=[...new Set([...(profile.hotelEndings||[]),[file,trust,verdict].join('.')])]
  }
  const outcome=record(m,score,end)
  fx(end.win?'win':'bell',end.win?1:.56)
  show(`<div class="kicker">${icon(end.win?'Trophy':'Star')}${safe(m.title)}</div>
    ${heading(safe(end.title))}<p>${safe(end.detail)}</p>
    <div class="quick"><span class="best">${icon('Trophy')} ${number(score)} points</span>
    <span>${outcome.record?'New best!':'Best '+number(outcome.best)}</span></div>
    <p class="fine">${!outcome.saved?'Browser storage unavailable. This result could not be saved.':score>=m.target?'★ Medal earned':'Medal at '+number(m.target)+' points'}</p>`+
    (m.id==='recital'?'<p class="fine">'+(profile.hotelReports?.length||0)+' of '+games.get('recital').fileCount+' files closed   ·   '+(profile.hotelEndings?.length||0)+' paths explored on this device</p>':'')+
    btn('again',m.id==='alibi'?'Next case':m.id==='recital'?'Next night':'Play again','RotateCcw','primary')+btn('exit','Back to arcade','House'),{lock:true})
}
function pause(on,tell=true){
  if(!active||finished||paused===on)return
  paused=on;engine?.pause(on)
  if(active.mode==='online'&&tell)send({type:'pause',value:on})
  if(!on){hide();return}
  const m=games.get(active.id).meta
  show(heading(m.embedded&&m.id!=='chimpillion'?'Arcade menu':'Paused')+`<p>${m.goal}</p><div class="instructions"><p>${m.controls}</p>
    ${firstPerson(active.id)?'<small>Click for mouse look. L releases the mouse. T/G tilts up and down. In split screen, Player 2 uses ↑ ↓ to walk, ← → to turn, Enter to interact and / for notes.</small>':m.embedded?'<small>Use the game’s own pause and audio controls. Your game may keep running while this menu is open.</small>':m.table?'<small>Drag the background to orbit, scroll to zoom and press R to reset your view.</small>':active.mode==='local'?'<small>Player 2 uses arrows, Enter and /.</small>':helpKeys}</div>`+
    btn('resume','Resume','Play','primary')+(m.embedded?'':row(btn('mute',profile.muted?'Sound off':'Sound on',profile.muted?'VolumeX':'Volume2','soundlabel secondary'),
    btn('fps',profile.showFPS?'Hide FPS':'Show FPS','Zap')))+
    (hasScene(active.id)||m.table?btn('graphics','Graphics · '+(profile.graphics==='performance'?'Performance':'Auto'),'SlidersHorizontal','secondary graphics'):'')+
    (active.mode==='online'&&room?.pair?'<p class="fine">'+(room.conn.relay?'Party relay':'Direct play')+' · '+seats()+'</p>':'')+
    textBtn('exit','Back to arcade'),{lock:true})
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().catch(()=>toast('Fullscreen is unavailable.'))
}
const actions={
  crew(){if(group()&&room.host&&!votes&&!active){cooperate=true;roomDialog()}},
  cup(){if(group()&&room.host&&!votes&&!active){cooperate=false;roomDialog()}},
  pair(){
    const link=room?.pair
    if(!link)return
    if(['relay','invited'].includes(link.state))link.enable()
    else link.stop()
  },
  group(via=0){joinGroup(Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),true,via)},
  alternate(){actions.group(new URLSearchParams(location.hash.slice(1)).get('via')==='1'?0:1)},
  reload(){location.reload()},
  host(){selected=null;connect()},join(){selected=null;joinForm()},
  connect(){
    const raw=$('#roomcode').value.trim()
    const params=new URLSearchParams(raw.split('#')[1]||'')
    if(validParty(params.get('party'))&&params.get('seats')==='8')return joinGroup(params.get('party'),false,params.get('via')==='1'?1:0)
    const code=roomCode(raw)
    if(code)connect(code)
    else{$('#warning').hidden=false;$('#warning').textContent='Enter the seven characters of your room code.'}
  },
  room:roomDialog,leave,copy:()=>copyInvite(false),'copy-code':()=>copyInvite(true),close:hide,
  together:()=>room?roomDialog():connect(),back:()=>openGame(selected,false,true),
  solo:()=>startGame(selected,'solo'),'leave-solo':()=>{const id=selected;leave();startGame(id,'solo')},local:()=>games.get(selected).meta.table?startGame(selected,'local'):localGuide(),'local-go':()=>startGame(selected,'local'),
  invite:offer,accept,cancel(){if(group())return cancelGroup();send({type:'decline',deal});request=null;invited=false;deal=null;hide()},
  choosecase(){venue=-1;caseIndex=-1;openGame('alibi',false,true)},
  again(){
    caseIndex=-1
    const {id,mode}=active
    if(mode==='online'){stopGame(false);selected=id;offer();if(rematch)rematch.deal=deal}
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
  if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&active.id!=='recital'&&!games.get(active.id).meta.embedded&&!modal.open)fullscreen()
})
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]')
  if(b&&['solo','leave-solo','local-go','invite','accept','again'].includes(b.dataset.action))immersive()
  if(b)actions[b.dataset.action]?.()
})
$('.sound').onclick=toggleSound
$('#pause').onclick=()=>pause(true)
$('#expand').onclick=fullscreen
$('#help').onclick=()=>show(heading('Playing together')+
  '<p><strong>Online</strong> &nbsp;Create a room, share the link and pick a game. Each game shows its player limit. Start an 8-player party to invite a group. For two players, both can open Party and choose direct play. For three or more, the host can choose One goal or Team Cup for pair games.</p><p><strong>One keyboard</strong> &nbsp;Use WASD, Space and Shift for the first player. Your partner uses the arrow keys, Enter and slash.</p><p><strong>Solo</strong> &nbsp;Play on your own with a helper or a challenge tuned for one.</p><div class="instructions">'+helpKeys+'<small>Use the top right controls to pause or go fullscreen. In The Hotel, F toggles the lamp after check-in. Scroll to select an item. On touchscreens turn sideways for more space.</small></div><p class="fine">Progress and favorites stay on this browser. There are no accounts or ads.</p>'+btn('close','Got it','Check','primary'))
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
function validParty(value){return /^[A-Za-z0-9_-]{22,48}$/.test(value||'')}
if(validParty(partyKey())){
  prepare(gameId(new URLSearchParams(location.hash.slice(1)).get('game'))||'alibi')
  if(new URLSearchParams(location.hash.slice(1)).get('seats')==='8')joinGroup(partyKey())
  else connect(null,partyKey())
}else if(location.hash.startsWith('#room=')){
  const code=roomCode(location.hash)
  history.replaceState(null,'',location.pathname+location.search)
  joinForm(code)
}
if(location.hash.startsWith('#game=')&&!partyKey()){
  const id=gameId(new URLSearchParams(location.hash.slice(1)).get('game'))
  if(games.has(id))openGame(id)
}
if(import.meta.env.DEV)window.tandem=()=>({active,paused,finished,state:engine?.state,camera:engine?.camera,room:room?.phase,size:partySize(),seat:seat(),games:[...games.keys()]})
