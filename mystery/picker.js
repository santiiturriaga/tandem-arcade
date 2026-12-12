import {createElement, MapPin, FolderOpen, ChevronDown, Shuffle} from 'lucide'
import './picker.css'

function field(root, name, label, symbol){
  const wrap=document.createElement('div')
  wrap.className='case-field'
  const select=document.createElement('select')
  select.className=name
  select.setAttribute('aria-label',label)
  wrap.append(createElement(symbol),select,createElement(ChevronDown))
  root.append(wrap)
  return select
}

export function picker(venues,solved,choice,change){
  const done=new Set(solved)
  const groups=venues.map((v,venue)=>v.cases.map(({title},index)=>({
    venue,index,title,solved:done.has(title)
  })))
  const all=groups.flat()
  const count=files=>files.filter(f=>f.solved).length
  const root=document.createElement('div')
  root.className='case-picker'
  const location=field(root,'venue','Case location',MapPin)
  const file=field(root,'case-file','Case file',FolderOpen)
  location.add(new Option('Any location',-1))
  venues.forEach((v,i)=>location.add(new Option(`${v.name} · ${count(groups[i])}/${groups[i].length} solved`,i)))

  const status=document.createElement('div')
  status.className='case-progress'
  const total=document.createElement('span')
  total.setAttribute('aria-live','polite')
  const marks=document.createElement('div')
  marks.setAttribute('aria-hidden','true')
  const shuffle=document.createElement('button')
  shuffle.type='button'
  const action=document.createElement('span')
  shuffle.append(createElement(Shuffle),action)
  status.append(total,marks,shuffle)
  root.append(status)

  function display(venue,index){
    const pool=groups[venue]||all
    const open=pool.filter(f=>!f.solved)
    location.value=String(venue)
    // The progress row already shows the selected location's count.
    for(const option of location.options)option.removeAttribute('label')
    if(venue!==-1)location.selectedOptions[0].label=venues[venue].name
    file.replaceChildren(new Option(open.length?'Random unsolved case':'Random replay',-1))
    groups.forEach((files,i)=>{
      if(venue!==-1&&venue!==i)return
      const parent=venue===-1?document.createElement('optgroup'):file
      if(parent!==file){
        parent.label=venues[i].name
        file.append(parent)
      }
      for(const f of files){
        const option=new Option(`${f.title} · ${f.solved?'Solved':'Unsolved'}`,f.index)
        if(f.index===index)option.label=(f.solved?'✓ ':'')+f.title
        option.dataset.venue=i
        parent.append(option)
      }
    })
    file.value=String(index)
    file.title=file.selectedOptions[0].text
    total.textContent=`${count(pool)}/${pool.length} solved`
    // Each tab represents a location, or one file inside the chosen location.
    const tabs=venue===-1?groups:pool.map(f=>[f])
    marks.replaceChildren(...tabs.map((files,i)=>{
      const mark=document.createElement('i')
      mark.style.setProperty('--solved',100*count(files)/files.length+'%')
      if(i===index)mark.className='current'
      return mark
    }))
    const others=files=>files.filter(f=>f.venue!==venue||f.index!==index)
    let candidates=others(open)
    action.textContent='Pick unsolved'
    if(!candidates.length){
      candidates=others(all.filter(f=>!f.solved))
      if(candidates.length)action.textContent='Try elsewhere'
      else{
        candidates=others(pool)
        action.textContent='Pick replay'
      }
    }
    shuffle.disabled=!candidates.length
    shuffle.onclick=()=>{
      const f=candidates[Math.floor(Math.random()*candidates.length)]
      select(f.venue,f.index)
    }
  }

  function select(venue,index){
    display(venue,index)
    change({venue,index})
  }
  location.onchange=()=>select(Number(location.value),-1)
  file.onchange=()=>select(Number(file.selectedOptions[0].dataset.venue??location.value),Number(file.value))
  const venue=groups[choice.venue]?choice.venue:-1
  display(venue,groups[venue]?.[choice.index]?choice.index:-1)
  return root
}
