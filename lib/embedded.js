import {installAlpine} from './alpineBridge.js'
import {installCrown} from './crownBridge.js'
import './embedded.css'

const local=['greymere','sunward','drivesim','chimpillion','fractle','tidefall']
const hosted={
  alpine:'https://santiiturriaga.github.io/alpine/?start=roundhouse',
}
const realmCode=/^[a-zA-Z0-9]{10}$/

// These games already have buttons in the corner used by the arcade HUD.
const insets={
  chimpillion:'#controls{right:max(90px,env(safe-area-inset-right))}',
  drivesim:'#top{right:max(90px,var(--pad))}',
  fractle:'@media(min-width:751px){#tools,.compact #tools{right:90px}} @media(max-width:750px){#tools,.compact #tools{top:50px}}',
}

export function runEmbedded({game,mode,me=0,size=2,root,send,seed,inviteFriend}){
  const {id,title}=game.meta
  if(!local.includes(id)&&!Object.hasOwn(hosted,id))throw new Error('Unknown game')
  const url=new URL(hosted[id]||'./ports/'+id+'/index.html',document.baseURI)
  const online=mode==='online',guest=online&&me!==0
  const drive=id==='drivesim',chimp=id==='chimpillion',crown=id==='greymere'
  const alpine=id==='alpine'
  const sameOrigin=url.origin===location.origin
  const state={score:null}
  const lifetime=new AbortController(),{signal}=lifetime
  const frame=document.createElement('iframe')
  frame.className='port-game'
  frame.title=title
  frame.referrerPolicy='no-referrer'
  frame.allow='autoplay; fullscreen; clipboard-write; gamepad'
  frame.sandbox='allow-scripts allow-same-origin allow-pointer-lock allow-downloads'+(chimp?' allow-forms':'')
  const status=document.createElement('div')
  status.className='port-status'
  status.setAttribute('role','status')
  // Alpine renders its own loading screen while the world streams in.
  status.hidden=id==='alpine'
  const name=document.createElement('strong'),detail=document.createElement('span')
  name.textContent=title
  status.append(name,detail)
  root.classList.add('embedded')
  root.replaceChildren(status)

  let started=false,loaded=false,paused=false,timer,bridge
  const queue=[]
  function note(text){
    status.classList.add('port-note')
    name.hidden=true
    detail.textContent=text
    status.hidden=false
    timer=setTimeout(()=>{status.hidden=true},12000)
  }
  function focus(){
    if(!loaded||paused||signal.aborted)return
    frame.contentWindow.focus()
    if(crown)frame.contentDocument?.getElementById('glcanvas')?.focus()
  }
  function post(message){
    if(loaded)frame.contentWindow.postMessage(message,url.origin)
    else if(queue.length<32)queue.push(message)
  }
  function transmit(data){
    if(signal.aborted||!online)return
    if(crown&&data.kind==='invite')status.hidden=true
    send({type:'port',seed,data})
  }
  function fromFrame(event){
    if(event.source!==frame.contentWindow||event.origin!==url.origin)return
    const msg=event.data
    if(drive&&msg?.type==='drivesim-net'&&msg.data&&typeof msg.data==='object')transmit(msg.data)
    if(!chimp)return
    if(msg?.type==='chimpillion-invite'&&!online){inviteFriend?.();return}
    if(msg?.type==='chimpillion-result'&&Number.isSafeInteger(msg.score)&&msg.score>=0)
      state.score=Math.max(state.score??0,msg.score)
    if(online&&msg?.type==='chimpillion'&&msg.data&&typeof msg.data==='object')
      transmit(msg.data)
  }
  function receive(m,from){
    if(signal.aborted||!online||m?.type!=='port'||m.seed!==seed||
      !Number.isInteger(from)||from<0||from>=size||(guest?from!==0:from===0))return
    if(!m.data||typeof m.data!=='object')return
    if(chimp||drive)post({type:chimp?'chimpillion':'drivesim-net',from,data:m.data})
    else if(crown&&guest&&!started&&m.data.kind==='invite'&&typeof m.data.code==='string'&&realmCode.test(m.data.code))
      launch('join='+m.data.code)
    else bridge?.receive(m.data,from)
  }

  function unavailable(){
    status.classList.add('port-error')
    status.hidden=false
    detail.textContent='Private play needs the latest game on Tandem’s GitHub Pages site. Return to the arcade and reload to try again.'
  }
  function prepareRealm(){
    const w=frame.contentWindow
    bridge=installCrown(frame,{me,size,send:transmit,signal})
    if(!bridge)return unavailable()
    // Wait for the WASM input loop. Leave the host's save selection to them.
    const canvas=w.document.getElementById('glcanvas')
    let touched=false
    for(const type of ['keydown','pointerdown'])
      w.addEventListener(type,e=>{if(e.isTrusted&&w.crestwoodReady)touched=true},{capture:true,signal})
    const deadline=performance.now()+90000
    function openLobby(){
      if(!paused&&!w.crestwoodReady&&performance.now()>deadline)return unavailable()
      if(touched||!canvas||signal.aborted)return
      if(paused||!w.crestwoodReady){
        timer=setTimeout(openLobby,150)
        return
      }
      timer=setTimeout(()=>{
        if(touched||paused)return
        focus()
        const key=guest?'Enter':'m',code=guest?'Enter':'KeyM'
        const tap=type=>canvas.dispatchEvent(new w.KeyboardEvent(type,{key,code,bubbles:true,cancelable:true}))
        tap('keydown')
        timer=setTimeout(()=>{
          tap('keyup')
          if(!guest)note('Choose a realm and press Enter to invite your partner.')
        },140)
      },180)
    }
    openLobby()
  }
  function launch(hash){
    if(started||signal.aborted)return
    started=true
    clearTimeout(timer)
    // Revalidate the small loader on every solo, host and guest launch.
    // Its fingerprinted WASM payload remains cached across sessions.
    if(crown)url.searchParams.set('launch',crypto.randomUUID())
    if(hash)url.hash=hash
    detail.textContent='Loading…'
    frame.addEventListener('load',()=>{
      loaded=true
      status.hidden=true
      if(insets[id]&&frame.contentDocument){
        const style=document.createElement('style')
        style.textContent=insets[id]
        frame.contentDocument.body?.append(style)
      }
      focus()
      if(alpine)bridge=installAlpine(frame,{me,size:online?size:1,send:transmit,signal})
      if(chimp||drive){
        if(chimp&&paused)post({type:'chimpillion-pause',value:true})
        for(const message of queue)post(message)
        queue.length=0
      }
      if(crown&&online)prepareRealm()
    },{once:true,signal})
    frame.src=url.href
    root.prepend(frame)
  }
  if(chimp||drive)window.addEventListener('message',fromFrame,{signal})
  document.addEventListener('fullscreenchange',focus,{signal})
  if((alpine||online&&crown)&&!sameOrigin)unavailable()
  else if(guest&&crown){
    detail.textContent='Waiting for the host to choose a realm…'
  }else{
    if(chimp&&online)url.search=new URLSearchParams({role:guest?'guest':'host',seat:me,size})
    // Fetch a current manifest for each new launch. The larger files it
    // references stay cached until their content-based version changes.
    if(chimp)url.searchParams.set('launch',String(seed))
    launch(drive&&online?'tandem=1&seat='+me+'&size='+size:'')
  }
  return {
    receive,
    get state(){return state},
    pause(on){
      if(signal.aborted||paused===on)return
      paused=on
      frame.inert=on
      if(chimp&&loaded)post({type:'chimpillion-pause',value:on})
      if(on){
        frame.contentDocument?.exitPointerLock?.()
        frame.blur()
      }else queueMicrotask(focus)
    },
    destroy(){
      if(signal.aborted)return
      lifetime.abort()
      clearTimeout(timer)
      queue.length=0
      frame.remove()
      status.remove()
      root.classList.remove('embedded')
    }
  }
}
