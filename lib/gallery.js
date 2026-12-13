import {scenes} from './catalog.js'
import {icon} from './icons.js'
import './gallery.css'

const motion=matchMedia('(prefers-reduced-motion: reduce)')
const network=navigator.connection
const home=document.querySelector('#home'),modal=document.querySelector('#modal')
const still=()=>motion.matches||network?.saveData||['slow-2g','2g'].includes(network?.effectiveType)
const refresh=()=>document.querySelectorAll('game-preview').forEach(el=>el.schedule())
const changes=new MutationObserver(refresh)
changes.observe(home,{attributes:true,attributeFilter:['inert']})
changes.observe(modal,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',refresh)
motion.addEventListener('change',refresh)
network?.addEventListener('change',refresh)

const visible=new IntersectionObserver(entries=>{
  for(const {target,intersectionRatio} of entries){
    target.visible=intersectionRatio>=.25
    target.schedule()
  }
},{threshold:.25})

export const preview=(id,lazy=false)=>`<game-preview data-id="${id}" ${lazy?'lazy':''}></game-preview>`

class GamePreview extends HTMLElement {
  connectedCallback(){
    this.frames=scenes(this.dataset.id)
    this.dialog=!!this.closest('dialog')
    this.thumbnail=!!this.closest('.cover')
    // Enter the arcade on the familiar cover. Open the detail sheet on another view.
    this.index=this.dialog&&!still()?1+Math.floor(Math.random()*(this.frames.length-1)):0
    this.remaining=this.frames.map((_,i)=>i).filter(i=>i!==this.index)
    this.current=this.image(this.index,this.hasAttribute('lazy'))
    if(this.index)this.current.onerror=event=>{
      if(event.target!==this.current)return
      this.index=0
      this.remaining=this.frames.map((_,i)=>i).slice(1)
      this.current.onerror=null
      this.current.src=this.frames[0]
      this.schedule()
    }
    this.replaceChildren(this.current)
    if(!this.thumbnail){
      this.controls=document.createElement('div')
      this.controls.className='scene-controls'
      this.controls.innerHTML=`<button type="button"></button><button type="button" aria-label="Next scene" title="Next scene">${this.frames.map(()=>'<i></i>').join('')}${icon('ChevronRight')}</button>`
      this.closest('.screen-window,.modal-cover').append(this.controls)
      this.toggle=this.controls.firstElementChild
      this.toggle.onclick=()=>{
        this.paused=!this.stopped()
        this.schedule()
      }
      this.controls.lastElementChild.onclick=()=>this.advance(true)
    }
    visible.observe(this)
    this.schedule()
  }
  disconnectedCallback(){
    visible.unobserve(this)
    this.controls?.remove()
    clearTimeout(this.timer)
  }
  image(index,lazy=false){
    const img=new Image()
    img.alt=''
    img.decoding='async'
    if(lazy)img.loading='lazy'
    img.src=this.frames[index]
    if(this.dataset.id==='undertow')img.className='shark'
    return img
  }
  stopped(){return this.paused??still()}
  active(){
    return this.isConnected&&this.visible&&!document.hidden&&!home.inert&&modal.open===this.dialog
  }
  schedule(){
    clearTimeout(this.timer)
    if(this.controls){
      const label=this.stopped()?'Play slideshow':'Pause slideshow'
      if(this.toggle.title!==label){
        this.toggle.title=label
        this.toggle.setAttribute('aria-label',label)
        this.toggle.innerHTML=icon(this.stopped()?'Play':'Pause')
      }
      this.controls.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('current',i===this.index))
    }
    // Stagger the visible library tiles, and leave offscreen images untouched.
    if(this.active()&&!this.stopped()&&!this.loading)
      this.timer=setTimeout(()=>this.advance(),this.thumbnail?7000+Math.random()*8000:5200)
  }
  async advance(manual=false){
    if(this.loading||!this.isConnected)return
    clearTimeout(this.timer)
    this.loading=true
    // Draw without replacement. The last frame of a cycle cannot start the next.
    if(!this.remaining.length)this.remaining=this.frames.map((_,i)=>i)
    const pool=this.remaining.filter(i=>i!==this.index)
    const index=pool[Math.floor(Math.random()*pool.length)]
    const next=this.image(index)
    try{
      // A dropped request should never replace the last good frame.
      try{await next.decode()}catch{return}
      if(!this.isConnected||(!manual&&(!this.active()||this.stopped())))return
      this.remaining.splice(this.remaining.indexOf(index),1)
      const previous=this.current
      this.index=index
      this.current=next
      this.append(next)
      if(!motion.matches){
        const fade=next.animate([{opacity:0},{opacity:1}],{duration:manual?260:700,easing:'ease-in-out'})
        await fade.finished.catch(()=>{})
      }
      previous.remove()
    }finally{
      this.loading=false
      this.schedule()
    }
  }
}
customElements.define('game-preview',GamePreview)
