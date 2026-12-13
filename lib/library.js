import {games,covers,features,gameId,maxPlayers,playerLabel} from './catalog.js'
import {profile,save} from './profile.js'
import {icon} from './icons.js'
import {fx} from './audio.js'
import {hasScene} from './spatial.js'
import {preview} from './gallery.js'

const $=s=>document.querySelector(s)
const list=()=>[...games.values()].map(g=>g.meta)
const fav=id=>profile.favorites.includes(id)
const num=n=>n.toLocaleString()
const image=(id,lazy=false)=>`<img class="${id==='undertow'?'shark':''}" src="${covers(id)}" alt="" ${lazy?'loading="lazy"':''}>`
const heart=(id,hero=false)=>`<button class="${hero?'icon':'heart'} ${fav(id)?'in':''}" aria-pressed="${fav(id)}" aria-label="${fav(id)?'Remove':'Favorite'} ${games.get(id).meta.title}" data-fav="${id}">${icon('Heart')}</button>`
const dimension=id=>games.get(id).meta.dimension??(hasScene(id)?'3D':'2D')
const playerMode=id=>maxPlayers(id)===1?'Solo only':'Multiplayer'
const cardPlayers=id=>`<span aria-label="${playerLabel(id)}">${playerLabel(id).replace(' players','<span class="player-word"> players</span>')}</span>`
const genres=['All','Solo only','Multiplayer','3D','Classics','Action','Adventure','Puzzle','Survival','Sports','Party']
const stamp=id=>profile.games[id]
let tab='arcade',genre='All',slide=0
const num2=v=>String(v).padStart(2,'0')
const at=n=>(n+features.length)%features.length
function renderHero(){
  const [id,copy]=features[slide]
  const meta=games.get(id).meta
  const el=$('#hero')
  el.dataset.art=id
  el.style.setProperty('--tint',meta.color)
  const title=id==='alibi'?'Murder<br><span>Mystery</span>':id==='recital'?'<span>The</span> Hotel':meta.title
  el.innerHTML=`
    <div class="screen-window">
      <div class="banner">${preview(id)}</div>
      <div class="glass"></div>
      <div class="copy">
        <div class="marqueeline"><span class="lit-led"></span>${id==='alibi'?'First-person mystery':(dimension(id)==='3D'?'3D ':'')+meta.genre}<i></i>${playerLabel(id)}</div>
        <h1 class="${meta.title.length>12?'long':''}">${title}</h1>
        <p>${copy}</p>
        <div class="hero-actions">
          <button class="btn primary play" data-game="${id}">${icon('Play')} Play now</button>
          ${id==='alibi'?'<button class="case-choose" data-action="choosecase">Pick a case</button>':''}
          ${heart(id,true)}
        </div>
      </div>
      <div class="serial"><b>${num2(slide+1)}</b> / ${num2(features.length)}</div>
    </div>
    <div class="cartridges">
      <button class="previous" data-slide="${at(slide-1)}" aria-label="Previous game">${icon('ChevronLeft')}</button>
      <div class="strip">${Array.from({length:7},(_,i)=>{
        const n=at(slide+i),fid=features[n][0]
        return `<button class="cart ${i===0?'current':''}" data-slide="${n}" title="${games.get(fid).meta.title}" aria-label="Show ${games.get(fid).meta.title}">${image(fid)}<strong>${games.get(fid).meta.title}</strong></button>`
      }).join('')}</div>
      <button class="next" data-slide="${at(slide+1)}" aria-label="Next game">${icon('ChevronRight')}</button>
    </div>
    <div class="deck"><span class="vents"></span><span class="instructions-label">Scroll to browse</span><button data-tab="all">All ${games.size} games ${icon('ChevronRight')}</button><span class="vents"></span></div>`
}
function shift(step){
  slide=at(slide+step)
  renderHero()
  fx('tick',1.15+slide%5*.08,.48)
}
function cabinetActive(){return tab==='arcade'&&!$('#home').inert&&!$('dialog').open}
function bindCabinet(open){
  let timer=0,sum=0,touch,previous=0
  const el=$('#hero')
  document.addEventListener('wheel',e=>{
    if(!cabinetActive()||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX
    const now=performance.now()
    if(now<timer)return
    if(now-previous>200)sum=0
    previous=now;sum+=e.deltaMode?d*22:d
    if(Math.abs(sum)<42)return
    shift(Math.sign(sum));sum=0;timer=now+290
  },{passive:false})
  document.addEventListener('keydown',e=>{
    if(!cabinetActive()||e.altKey||e.ctrlKey||e.metaKey)return
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.code)){
      e.preventDefault()
      if(!e.repeat)shift(['ArrowRight','ArrowDown'].includes(e.code)?1:-1)
    }
    if(['Enter','Space'].includes(e.code)&&!e.target.closest('button, input, a')){
      e.preventDefault();if(!e.repeat)open(features[slide][0])
    }
  })
  el.addEventListener('touchstart',e=>{touch=e.changedTouches[0]},{passive:true})
  el.addEventListener('touchend',e=>{
    if(!touch||!cabinetActive())return
    const fin=e.changedTouches[0],x=touch.clientX-fin.clientX,y=touch.clientY-fin.clientY
    const d=Math.abs(x)>Math.abs(y)?x:y
    if(Math.abs(d)>44)shift(Math.sign(d))
    touch=null
  },{passive:true})
  document.addEventListener('keydown',()=>$('#home').classList.remove('boot'),{once:true})
  document.addEventListener('pointerdown',()=>$('#home').classList.remove('boot'),{once:true})
  setTimeout(()=>$('#home').classList.remove('boot'),2200)
}

function matching(){
  const q=$('#search').value.trim().toLowerCase()
  const filtered=list().filter(m=>(tab!=='favorites'||fav(m.id))&&(genre==='All'||m.genre===genre||dimension(m.id)===genre||playerMode(m.id)===genre)&&
    [m.title,m.genre,m.goal,m.id,dimension(m.id),playerMode(m.id),m.tags||'',m.tip,features.find(f=>f[0]===m.id)?.[1]||''].join(' ').toLowerCase().includes(q))
  return filtered
}
function cards(){
  const items=matching()
  $('#grid').innerHTML=items.map(({id,title,genre,target},i)=>`
    <article class="card">
      <div class="cover">${preview(id,i>7)}</div>
      <div class="card-name"><button class="name" data-game="${id}">${title}</button>${heart(id)}</div>
      <div class="info">${icon(maxPlayers(id)===1?'UserRound':'Users')} ${cardPlayers(id)} <i></i> ${genre}${dimension(id)!=='2D'?'<i></i> '+dimension(id):''}${target!=null&&stamp(id)?.cleared?`<em>★ ${num(stamp(id).best)}</em>`:''}</div>
    </article>`).join('')||`<div class="empty">${icon(tab==='favorites'?'Heart':'Search')}<h2>${tab==='favorites'&&!profile.favorites.length?'No favorites yet':'No matches'}</h2><p>${tab==='favorites'&&!profile.favorites.length?'Tap the heart next to a game to save it here.':'Try another title or genre.'}</p><button class="btn secondary" data-tab="all">Browse all games</button></div>`
  $('.shuffle').disabled=!items.length
}
function progress(){
  let rows=list().filter(m=>stamp(m.id)).sort((a,b)=>stamp(b.id).last-stamp(a.id).last)
  const sum=k=>rows.reduce((n,m)=>n+Number(k==='cleared'&&m.target==null?0:stamp(m.id)[k]||0),0)
  $('#progress').innerHTML=`<div class="row"><h2>Your progress</h2><span>On this browser</span></div>
    <div class="stats">${[['Games tried',rows.length+'/'+games.size],['Co-op runs',num(sum('duos'))],['Wins',num(sum('wins'))],['Medals',num(sum('cleared'))]].map(([name,v])=>`<div><strong>${v}</strong>${name}</div>`).join('')}</div>
    <h2>Recently played</h2>
    ${rows.map(({id,title,target})=>{
      const log=stamp(id)
      return `<button class="record" data-game="${id}"><div class="row">${image(id,true)} ${title}</div>
        ${target==null?'':`<span>${num(log.best)}<small>Best</small></span><span>${num(target)}<small>Medal</small></span>`}
        <span style="grid-column:4">${num(log.plays)}<small>Plays</small></span>${target!=null&&log.cleared?icon('Medal'):icon('ChevronRight')}</button>`
    }).join('')||'<div class="empty"><p>Play a game to start tracking your scores.</p><button class="btn primary" data-tab="all">Find a game</button></div>'}`
}
export function render(){
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('selected',b.dataset.tab===tab)
  $('#home').classList.toggle('cabinet',tab==='arcade')
  $('#hero').hidden=tab!=='arcade'
  $('#library').hidden=tab==='progress'||tab==='arcade'
  $('#progress').hidden=tab!=='progress'
  if(tab==='progress')return progress()
  if(tab==='arcade'){renderHero();return}
  $('#sectionTitle').textContent=tab==='all'?'All games':'Favorites'
  $('#pills').innerHTML=genres.map(name=>`<button data-genre="${name}" class="${name===genre?'selected':''}" aria-pressed="${name===genre}">${name}</button>`).join('')
  cards()
}
export function initLibrary(open){
  if(profile.favorites.some(id=>gameId(id)!==id)){
    profile.favorites=[...new Set(profile.favorites.map(gameId))]
    save()
  }
  $('#pills').setAttribute('aria-label','Filter games by players, dimension or genre')
  const entry=gameId(new URLSearchParams(location.hash.slice(1)).get('game'))
  const initial=features.findIndex(([id])=>id===entry)
  if(initial>=0)slide=initial
  bindCabinet(open)
  $('#search').oninput=cards
  $('.shuffle').onclick=()=>{const items=matching();if(items.length)open(items[Math.floor(Math.random()*items.length)].id)}
  $('.brand').onclick=e=>{e.preventDefault();$('nav button').click()}
  $('#home').addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if(d.game)return open(d.game)
    if(d.fav){
      const id=d.fav
      profile.favorites=fav(id)?profile.favorites.filter(x=>x!==id):[...profile.favorites,id]
      save();fx('pop',fav(id)?1.42:.75)
      for(const btn of document.querySelectorAll('[data-fav="'+id+'"]'))btn.outerHTML=heart(id,btn.classList.contains('icon'))
      if(tab==='favorites')cards()
      return
    }
    if(d.tab){
      tab=d.tab;genre='All';$('#search').value='';render();window.scrollTo(0,0)
    }
    if(d.slide!=null){if(slide===Number(d.slide))open(features[slide][0]);else shift(Number(d.slide)-slide)}
    if(d.genre){
      genre=d.genre
      for(const btn of document.querySelectorAll('[data-genre]')){
        btn.classList.toggle('selected',btn===b)
        btn.setAttribute('aria-pressed',String(btn===b))
      }
      cards()
    }
  })
  render()
}
