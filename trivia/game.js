import './deepcut.css'
import {topics} from './bank.js'
import {icon} from '../lib/icons.js'
import {createWorld,pilotColors} from './world.js'

export const meta = {
  id:'deepcut', title:'Deep Cut', genre:'Party', target:240,
  goal:'Race through five pop culture questions. The rarer your answer, the farther you fly.',
  controls:'Type one answer and press Enter to lock it in. Play with a 30-second clock or take your time. Pass the keyboard between turns, or answer together online.',
  tip:'Earn 20–100 points per answer. Each different answer after the first adds 25 team points. Rarity is hand-ranked.',
  tags:'trivia quiz pop culture music movies anime answers party'
}

const seconds=30, length=5, bonus=25
export const targetForSize=size=>meta.target*Math.max(1,size/2)
const themes=[...new Set(topics.map(t=>t.theme))].sort()
const byTheme=themes.map(name=>topics.filter(t=>t.theme===name))
function makeDeck(seed,theme){
  // Alternate topics in mixed mode, and sample questions without replacement.
  const random=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const take=items=>items.splice(Math.floor(random()*items.length),1)[0]
  const pools=theme<0?byTheme.map(group=>[...group]):[[...byTheme[theme]]]
  let cycle=[]
  const deck=[]
  while(deck.length<length){
    if(!cycle.length)cycle=pools.filter(group=>group.length)
    if(!cycle.length)break
    deck.push(take(take(cycle)))
  }
  return deck
}
function normalize(value){
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/&/g,'and').replace(/^\s*the\s+/, '').replace(/[^\p{L}\p{N}]/gu,'')
}
// Allow a missing character, a substitution, or transposed letters.
// Short strings and numbers need an exact match. Never guess between ties.
function typo(a,b){
  if(Math.min(a.length,b.length)<5 || Math.abs(a.length-b.length)>1 ||
     a.replace(/\D/g,'')!==b.replace(/\D/g,''))return false
  let i=0
  while(a[i]===b[i] && i<a.length)i++
  if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i)
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
}
export function matchAnswer(input,answers){
  const key=normalize(input)
  if(!key)return -1
  const possible=new Set()
  for(const [i,answer] of answers.entries()){
    for(const variant of answer.split('|')){
      const name=normalize(variant)
      if(key===name)return i
      if(typo(key,name))possible.add(i)
    }
  }
  return possible.size===1?[...possible][0]:-1
}

const rank=score=>score>=90?'Deep cut':score>=70?'Rare':score>=45?'Uncommon':'Classic'
const pointValue=(i,t)=>i<0?0:20+Math.round(80*i/Math.max(1,t.answers.length-1))
const answerName=(i,t)=>t.answers[i].split('|')[0]
const el=(tag,cls='',value)=>{
  const node=document.createElement(tag)
  node.className=cls?'dc-'+cls:''
  if(value!==undefined)node.textContent=value
  return node
}
const row=(cls,...children)=>{
  const node=el('div',cls)
  node.append(...children)
  return node
}
const mark=id=>{
  const node=el('span','icon')
  node.innerHTML=icon(id) // local Lucide icon names only
  node.setAttribute('aria-hidden','true')
  return node
}
const label=(text,cls='label')=>el('span',cls,text)
const player=i=>{
  const badge=label('P'+(i+1),'p'+i)
  badge.classList.add('dc-player')
  badge.style.backgroundColor=pilotColors[i]
  return badge
}
const pickName=(p,t)=>p===-2?'Time’s up':p===-1?'Skipped':answerName(p,t)

export function runTrivia({root,mode,me,seed,send,finish,fx,size=2}){
  const online=mode==='online',host=me===0,local=mode==='local'
  const count=online?size:local?2:1, multi=count>1, group=count>2, target=targetForSize(count)
  const shell=el('section','shell')
  if(group){
    shell.classList.add('dc-group')
    shell.style.setProperty('--dc-columns',count<=3?3:count<=4?4:Math.ceil(count/2))
  }
  const scene=el('div','scene'), view=el('div','view')
  scene.setAttribute('aria-hidden','true')
  shell.append(scene,view)
  root.append(shell)
  const world=createWorld(scene,seed,count)
  let phase='setup',theme=-1,timed=true,deck=[],index=-1,active=me,picks=[],remaining=seconds
  let paused=false,dead=false,focusTarget,clock,meter,remoteStatus,lastSync=0,summary
  const scores=Array(count).fill(0),results=[]
  const extras=()=>results.reduce((a,b)=>a+b.extra,0)
  const total=()=>scores.reduce((a,b)=>a+b,extras())
  const topic=()=>deck[index]
  const signal=(event,data={})=>{if(online)send({type:'dc',seed,event,index,...data})}
  const validPick=i=>Number.isInteger(i)&&i>=-2&&i<topic().answers.length
  const button=(text,action,cls='primary',symbol='ArrowRight')=>{
    const b=el('button',cls,text)
    b.type='button'
    if(symbol)b.append(mark(symbol))
    b.onclick=()=>{if(!dead&&!paused)action()}
    return b
  }
  function focus(){
    if(!paused&&!dead)focusTarget?.focus({preventScroll:true})
  }
  function fitKeyboard(){
    const viewport=window.visualViewport
    const small=phase==='question'&&viewport&&viewport.height<shell.clientHeight*.82&&viewport.scale===1
    view.style.height=small?viewport.height+'px':''
    view.style.top=small?viewport.offsetTop+'px':''
    if(small)view.scrollTop=view.scrollHeight
  }
  window.visualViewport?.addEventListener('resize',fitKeyboard)
  window.visualViewport?.addEventListener('scroll',fitKeyboard)
  function show(name,body,target){
    phase=name
    shell.dataset.phase=name
    view.replaceChildren(body)
    view.scrollTop=0
    focusTarget=target
    fitKeyboard()
    focus()
  }
  function setup(){
    const description=el('p','desc','Name the rarest answer you know.')
    const title=el('h1','logo','Deep ')
    title.append(el('span','cut','Cut'))
    const rounds=Math.min(length,theme<0?topics.length:byTheme[theme].length)
    const radio=el('img','radio')
    radio.src='./flight/radio.png'
    radio.alt=''
    const modeLabel=group?count+' players · P'+(me+1):online?'Online duo':local?'Pass & play':'Solo'
    const info=row('kicker',radio,label(modeLabel+'   /   '+rounds+' rounds'))
    const menu=el('select','theme')
    menu.setAttribute('aria-label','Theme')
    menu.add(new Option('All themes',-1))
    themes.forEach((t,i)=>menu.add(new Option(t,i)))
    menu.value=theme
    menu.disabled=!host
    menu.onchange=()=>{
      theme=Number(menu.value)
      signal('options',{theme,timed})
      fx('pop')
      setup()
      view.querySelector('select')?.focus({preventScroll:true})
    }
    const choose=row('select',mark('Shuffle'),menu,mark('ChevronDown'))
    const timer=row('toggle')
    timer.setAttribute('role','group')
    timer.setAttribute('aria-label','Round timer')
    for(const value of [true,false]){
      const b=button(value?'30 seconds':'Relaxed',()=>{
        timed=value
        signal('options',{theme,timed})
        fx('pop')
        for(const [i,item] of [...timer.children].entries())item.setAttribute('aria-pressed',String(timed===(i===0)))
      },'option','')
      b.disabled=!host
      b.setAttribute('aria-pressed',String(timed===value))
      timer.append(b)
    }
    const start=host?button('Start game',()=>{signal('start',{theme,timed});begin()}):row('waiting',mark('Radio'),'Waiting for the host…')
    const rules=el('p','rules','20–100 points per answer.'+(group?' Each distinct pick after the first adds 25 team points.':multi?' Different answers earn +25 for the team.':'')+' Rarity is hand-ranked.')
    show('setup',row('intro',info,title,description,row('settings',choose,timer,start,rules)),host?start:null)
  }
  function begin(){
    deck=makeDeck(seed,theme)
    fx('dash')
    next()
  }
  function next(){
    index++
    picks=Array(count).fill(null)
    active=me
    remaining=seconds
    lastSync=0
    ask()
  }
  function hud(){
    const head=row('hud')
    if(multi)scores.forEach((score,i)=>{
      const seat=row('score',player(i),label(score,'value'))
      if(group&&i===me)seat.classList.add('dc-me')
      head.append(seat)
    })
    head.append(row('score',label(multi?'Team':'Score'),label(total(),'value'),mark('Medal'),label(target,'target')))
    return head
  }
  function updateLocks(){
    if(group){
      remoteStatus.textContent=picks.filter(p=>p!=null).length+' / '+count+' locked in'
      view.querySelectorAll('.dc-hud .dc-score').forEach((item,i)=>{
        item.classList.toggle('dc-ready',picks[i]!=null)
      })
    }else if(phase==='question')remoteStatus.textContent=picks[1-me]==null?'Partner is thinking…':'Partner locked in'
  }
  function challenge(){
    const t=topic()
    const question=el('h2','question',t.prompt)
    question.id='dc-question'
    question.classList.toggle('dc-long',t.prompt.length>75)
    return row('challenge',row('kicker',label('Round '+(index+1)+' / '+deck.length),el('i','dot'),label(t.theme)),question)
  }
  function updateClock(){
    if(!timed||!clock)return
    const n=Math.ceil(remaining)
    if(clock.textContent!==n+'s'){
      clock.textContent=n+'s'
      clock.classList.toggle('dc-urgent',n<=5)
      if(n<=5&&n>0&&!paused)fx('tick',1.2,.48)
    }
    meter.style.transform='scaleX('+(remaining/seconds)+')'
  }
  function ask(){
    const form=el('form','form')
    const input=el('input','input')
    input.type='text'
    input.maxLength=120
    input.autocomplete='off'
    input.autocapitalize='off'
    input.spellcheck=false
    input.enterKeyHint='send'
    input.placeholder='Type an answer…'
    input.setAttribute('aria-label','Your answer')
    const message=el('p','message')
    message.setAttribute('role','status')
    message.id='dc-feedback'
    input.setAttribute('aria-describedby','dc-question '+message.id)
    input.oninput=()=>{message.textContent=''}
    const lock=el('button','primary','Lock in')
    lock.type='submit'
    lock.append(mark('Check'))
    const skip=button('Skip',()=>submit(-1),'skip','')
    form.onsubmit=e=>{
      e.preventDefault()
      if(paused||dead||phase!=='question')return
      const pick=matchAnswer(input.value,topic().answers)
      if(pick<0){
        message.textContent=input.value.trim()?'That answer isn’t in this set. Try another or skip.':'Type an answer or choose Skip.'
        input.focus()
        input.select()
        fx('hit',.7,.42)
        return
      }
      submit(pick)
    }
    clock=label(timed?seconds+'s':'Relaxed','clock')
    clock.setAttribute('role','timer')
    meter=el('div','meter')
    const status=row('status',multi?player(active):mark('UserRound'),local?'Your turn':'Your answer')
    if(online){
      remoteStatus=label('','remote')
      remoteStatus.setAttribute('role','status')
      status.append(remoteStatus)
    }
    status.append(clock)
    form.append(status,row('entry',input,lock),row('under',message,skip))
    if(timed)form.append(row('track',meter))
    show('question',row('play',hud(),challenge(),form),input)
    if(online)updateLocks()
    last=performance.now()
    updateClock()
  }
  function submit(pick){
    if(phase!=='question'||picks[active]!=null)return
    picks[active]=pick
    fx(pick>=0?'gem':'pop',pick>=0?1:.6,.76)
    if(local&&picks.includes(null)){
      active=1-active
      const ready=button('I’m ready',()=>{remaining=seconds;ask()})
      show('handoff',row('play',hud(),row('handoff',player(active),el('h2','question','Pass to Player '+(active+1)),el('p','desc','Your turn starts when you’re ready.'),ready)),ready)
      return
    }
    if(host&&!picks.includes(null)){reveal();return}
    const wait=row('waiting',mark('CircleCheck'),group?remoteStatus:picks[1-me]==null?'Waiting for your partner…':'Checking both answers…')
    if(group&&timed)wait.append(clock)
    show('locked',row('play',hud(),challenge(),row('locked',label(pick>=0?'Answer locked':pick===-1?'Skipped':'Time’s up'),wait)),null)
    if(group)updateLocks()
    signal('lock',host?{seat:me}:{pick})
  }
  function reveal(){
    if(host)signal('reveal',{picks})
    const t=topic()
    const distinct=new Set(picks.filter(i=>i>=0)).size
    const extra=Math.max(0,distinct-1)*bonus
    const values=picks.map(i=>pointValue(i,t))
    values.forEach((v,i)=>{scores[i]+=v})
    results.push({picks:[...picks],values,extra})
    world.boost(values,scores,extra)
    fx(extra?'win':values.some(Boolean)?'bell':'hit',1,.8)
    const board=row('board')
    for(let i=0;i<count;i++){
      const p=picks[i],value=values[i]
      const name=pickName(p,t)
      const verdict=row('verdict',multi?player(i):mark('Disc3'),label(value?rank(value):'No answer'),el('strong','gain','+'+value))
      const result=row('result',verdict,el('h3','pick',name))
      if(group){
        result.style.setProperty('--pilot',pilotColors[i])
        result.classList.toggle('dc-me',i===me)
      }
      result.classList.toggle('dc-best',value>=90)
      result.classList.toggle('dc-scored',value>0)
      result.style.setProperty('--dc-flight',value+'%')
      board.append(result)
    }
    const notes=row('notes')
    if(extra)notes.append(row('extra',mark('Zap'),'+'+extra+' team bonus'+(group?' · '+distinct+' distinct picks':'')))
    else if(multi&&picks.filter(i=>i>=0).length>1)notes.append(label('Same pick · no bonus','same'))
    let rare=t.answers.length-1
    while(picks.includes(rare)&&rare>0)rare--
    notes.append(row('example',label('Another pick','hint'),el('strong','exampleName',answerName(rare,t)),'+'+pointValue(rare,t)))
    const last=index+1===deck.length
    const advance=host?button(last?'See results':'Next round',()=>{
      signal('next')
      if(last)recap()
      else next()
    }):row('waiting',mark('Radio'),'Waiting for the host…')
    const bottom=row('reveal',board,row('more',notes,advance))
    show('reveal',row('play',hud(),challenge(),bottom),host?advance:null)
  }
  function recap(){
    const won=total()>=target
    const order=scores.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a])
    const winners=order.filter(i=>scores[i]===scores[order[0]])
    const title=multi?winners.length>1?'It’s a tie!':'Player '+(order[0]+1)+' wins!':won?'Medal earned!':'Run complete'
    const score=row('summaryScore',mark(won?'Medal':'Star'),total()+(multi?' team':'')+' points')
    const log=row('log')
    const standings=row('standings')
    function review(seat){
      const top=row('loghead',label('Round'),multi?player(seat):label('Your answer'))
      if(count===2)top.append(player(1))
      if(group){
        top.lastChild.append(seat===me?' · Your answers':' · Answers')
        order.forEach((id,n)=>standings.children[n].setAttribute('aria-pressed',String(id===seat)))
      }
      log.replaceChildren(top)
      results.forEach(({picks,values,extra},n)=>{
        const t=deck[n]
        const line=row('logline',row('logtheme',label(n+1),t.theme))
        line.title=t.prompt
        for(const i of count===2?[0,1]:[seat]){
          line.append(row('logpick',label(pickName(picks[i],t),'logname'),el('b','logpoints',values[i])))
        }
        if(extra)line.firstChild.title='+'+extra+' team bonus'
        log.append(line)
      })
    }
    if(group){
      standings.setAttribute('role','group')
      standings.setAttribute('aria-label','Review answers by player')
      order.forEach(i=>{
        const item=button('',()=>review(i),'standing','')
        item.append(player(i),String(scores[i]))
        item.classList.toggle('dc-leader',winners.includes(i))
        item.setAttribute('aria-label','Review Player '+(i+1)+' · '+scores[i]+' points')
        standings.append(item)
      })
    }
    review(group?me:0)
    const detail=group?'Top score: '+scores[order[0]]+' · '+winners.map(i=>'P'+(i+1)).join(', ')+'. Team bonuses added '+extras()+' points.':
      multi?'Player 1 earned '+scores[0]+' points and Player 2 earned '+scores[1]+'. Team bonuses added '+extras()+' points.':
      results.filter(r=>r.picks[0]>=0).length+' of '+deck.length+' answered. '+results.filter(r=>r.values[0]>=90).length+' deep cuts.'
    summary={win:won,title,detail,target}
    const end=host?button('Finish',()=>{signal('finish');complete()},'primary','Check'):row('waiting',mark('Radio'),'Waiting for the host…')
    const recap=row('recap',score,el('h2','question',title),log,el('p','rules',detail),end)
    if(group)log.before(standings)
    show('recap',row('play',hud(),recap),host?end:null)
    fx(won?'win':'bell')
  }
  function complete(){
    phase='done'
    finish(total(),summary)
  }
  function receive(m,from=count===2?1-me:null){
    if(dead||!online||m?.type!=='dc'||m.seed!==seed||m.index!==index)return
    if(!Number.isInteger(from)||from<0||from>=count||from===me||(!host&&from!==0))return
    if(!host&&phase==='setup'&&['options','start'].includes(m.event)){
      if(!Number.isInteger(m.theme)||m.theme< -1||m.theme>=themes.length||typeof m.timed!=='boolean')return
      theme=m.theme;timed=m.timed
      if(m.event==='start')begin()
      else setup()
      return
    }
    if(phase==='question'||phase==='locked'){
      if(m.event==='lock'){
        // Only the host receives answers. Guests get the seat number until reveal.
        const seat=host?from:m.seat??0
        if(!Number.isInteger(seat)||seat<0||seat>=count||seat===me||picks[seat]!=null)return
        if(host&&(!validPick(m.pick)||m.pick===-2))return
        picks[seat]=host?m.pick:-1
        if(host&&!picks.includes(null)){reveal();return}
        if(host&&group)signal('lock',{seat})
        updateLocks()
      }else if(!host&&m.event==='reveal'&&Array.isArray(m.picks)&&m.picks.length===count&&m.picks.every(validPick)){
        picks=[...m.picks]
        reveal()
      }else if(!host&&m.event==='clock'&&Number.isFinite(m.remaining)&&m.remaining>=0&&m.remaining<=seconds){
        remaining=m.remaining
        updateClock()
      }
    }else if(!host&&phase==='reveal'&&m.event==='next'){
      if(index+1===deck.length)recap()
      else next()
    }else if(!host&&phase==='recap'&&m.event==='finish'){
      complete()
    }
  }
  let frame,last=performance.now()
  function animate(now){
    if(dead||paused)return
    const dt=Math.max(0,(now-last)/1000)
    last=now
    if(timed&&(phase==='question'||phase==='locked')){
      remaining=Math.max(0,remaining-dt)
      if(phase==='question'||group)updateClock()
      if(host&&online&&now-lastSync>500){lastSync=now;signal('clock',{remaining})}
      if(remaining<=0&&host){
        if(online)for(let i=1;i<count;i++)picks[i]??=-2
        if(phase==='question')submit(-2)
        else reveal()
      }
    }
    world.update(Math.min(dt,.075),phase,index,themes[theme])
    frame=requestAnimationFrame(animate)
  }
  setup()
  frame=requestAnimationFrame(animate)
  return {
    receive,
    pause(on){
      if(dead||paused===on)return
      paused=on
      shell.inert=on
      if(on)cancelAnimationFrame(frame)
      else{last=performance.now();frame=requestAnimationFrame(animate);queueMicrotask(focus)}
    },
    destroy(){
      dead=true
      cancelAnimationFrame(frame)
      window.visualViewport?.removeEventListener('resize',fitKeyboard)
      window.visualViewport?.removeEventListener('scroll',fitKeyboard)
      world.destroy()
      shell.remove()
    },
    get state(){
      return {phase,index,round:index+1,theme:themes[theme]??'All themes',timed,remaining,active,
        prompt:topic()?.prompt,scores:[...scores],score:total(),locked:picks.map(i=>i!=null),renderer:world.ready}
    }
  }
}
