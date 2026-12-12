import {rng} from '../lib/kit.js'
import {shuffle} from './layout.js'

const property=[
  ['Ivory chess knight','Silk cravat','Pocket watch','Lace glove','Fountain pen'],
  ['Sketchbook','Fossil replica','Field journal','Camera strap','Canvas satchel'],
  ['Opera glasses','Velvet scarf','Signed playbill','Satin mask','Dance shoes'],
  ['Striped towel','Swim goggles','Sun hat','Diving watch','Shell necklace'],
  ['Team scarf','Signed jersey','Season pass','Foam finger','Lucky pennant'],
  ['Star atlas','Red torch','Lens case','Tripod bag','Moon chart'],
  ['Deck blanket','Cabin key','Travel diary','Sailor cap','Compass']
]

// Ticket numbers follow the already shuffled portrait order. Each note
// must fit at least two guests, but exactly one must fit both notes.
export function returnsDesk(s){
  const random=rng(s.seed^0x6cab14)
  const guests=s.cast.map((_,i)=>i),notes=[]
  function add(text,kind,match){
    const fits=guests.filter(match)
    if(fits.length>=2&&fits.length<guests.length)notes.push({text,kind,fits})
  }
  for(const bit of [0,1]){
    add('The guest number was '+(bit?'odd.':'even.'),'ticket',i=>(i+1)%2===bit)
    add('The metal was '+(bit?'brass.':'silver.'),'metal',i=>s.pins[i]%2===bit)
    add('The emblem was '+(bit?'a swallow.':'an oak leaf.'),'emblem',i=>s.pins[i]>>1===bit)
  }
  for(const i of guests){
    const other='guest #'+(i+1)+'.'
    add('Checked in before '+other,'order',j=>j<i)
    add('Checked in after '+other,'order',j=>j>i)
    add('Wore larger shoes than '+other,'size',j=>s.sizes[j]>s.sizes[i])
    add('Wore smaller shoes than '+other,'size',j=>s.sizes[j]<s.sizes[i])
  }
  const pairs=guests.map(()=>[])
  for(const [i,a] of notes.entries())for(const b of notes.slice(i+1)){
    if(a.kind===b.kind)continue
    const owners=a.fits.filter(n=>b.fits.includes(n))
    if(owners.length===1)pairs[owners[0]].push([a,b])
  }
  // Even/odd plus before/after always distinguishes the first two and
  // last two tickets. Prefer claims that use the actual interview notes.
  const items=shuffle([...property[s.venue]],random)
  const claims=shuffle(guests.filter(i=>pairs[i].length),random).slice(0,3).map((owner,index)=>{
    const options=shuffle(pairs[owner],random)
    const clues=options.find(pair=>pair.every(n=>n.kind!=='ticket'))||options[0]
    return {item:items[index],owner,clues}
  })
  return {claims,returned:0,errors:0}
}

export function deskInput(s,panel,key,dir,fx){
  if(dir&&key.y&&!key.x){
    panel.page=panel.page===3?0:3
    panel.flash=0
    fx('leaf')
    return true
  }
  if(panel.page!==3)return false
  if(dir){
    panel.focus=(panel.focus+dir+s.cast.length)%s.cast.length
    panel.flash=0
    fx('tick')
  }
  const desk=s.desk,claim=desk.claims[desk.returned]
  if(key.ap&&claim&&s.talk.every(Boolean)&&s.t>=(desk.nextTap||0)){
    // Don't let two detectives confirming together submit the next claim.
    desk.nextTap=s.t+.3
    if(panel.focus===claim.owner){
      desk.returned++
      // Invalidate the cached book page even if the cursor hasn't moved.
      panel.clock=0
      panel.flash=0
      for(const p of s.panels||[])if(p?.view==='book'&&p.page===3)p.flash=0
      fx('gem',.82+.15*desk.returned)
    }else{
      desk.errors++
      panel.flash=2.5
      fx('hit',.75,.4)
    }
  }
  return true
}

export function returnsResult(s){
  const {returned,errors}=s.desk
  if(!returned)return ''
  if(returned===3&&!errors)return 'Lost & Found • All three returned on the first try.'
  return 'Lost & Found • '+returned+'/3 items returned.'
}
