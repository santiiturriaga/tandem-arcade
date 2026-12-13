import {randomFleet,validFleet,proposeShip} from './deploy.js'

const names=['Meridian','Kestrel','Aurora','Manta','Swift']
const fresh=()=>randomFleet(crypto.getRandomValues(new Uint32Array(1))[0])

// Fleets are edited locally. Peers only exchange their final layouts once.
export function harbor({s,me,local,online,send,button,bar,node,refresh,tip,scene,passTo,begin}){
  let seat=me,offset=0,pivot=0,rotated=false
  const ready=[false,!online&&!local]
  if(online)s.fleets[seat]=fresh()
  const ships=()=>s.fleets[seat]
  const model={selected:0,preview:[],valid:false}
  const editing=()=>!ready[seat]
  let shared=false,received=!online
  const active=()=>!ready.every(Boolean)||!received
  const setup=node(bar,'div','table-actions fleet-tools')
  const cycle=button(setup,'',()=>select((model.selected+1)%5))
  cycle.title='Select next ship'
  const rotate=button(setup,'Rotate',turn)
  const shuffle=button(setup,'Shuffle',()=>{
    if(!editing())return
    s.fleets[seat]=fresh()
    select(0)
  })
  const lock=button(setup,'Ready',()=>{
    if(!editing()||!validFleet(ships()))return
    ready[seat]=true
    if(online)send({type:'table',seed:s.seed,fleetReady:true})
    if(local){
      seat=1-seat
      passTo(seat)
      if(editing())select(0)
    }
    check()
  },'strong fleet-ready')
  function check(){
    model.preview=[]
    if(online&&!shared&&ready.every(Boolean)){
      shared=true
      send({type:'table',seed:s.seed,fleet:ships().map(p=>p.slice())})
    }
    if(!active()){
      setup.hidden=true
      begin()
    }
    refresh()
  }
  function receive(m,from){
    if(!online||from!==1-me||received)return
    if(m.fleetReady===true&&!ready[from])ready[from]=true
    else if(shared&&validFleet(m.fleet)){
      received=true
      s.fleets[from]=m.fleet.map(p=>p.slice())
    }else return
    check()
  }
  function select(i,at=ships()[i][0]){
    if(!editing())return
    model.selected=i
    pivot=at
    offset=ships()[i].indexOf(at)
    rotated=false
    clear()
    refresh()
  }
  function clear(){model.preview=[];model.valid=false}
  function preview(at){
    const i=model.selected
    const proposal=proposeShip(ships(),i,at,rotated,offset)
    model.preview=proposal
    model.valid=validFleet(ships().map((line,j)=>i===j?proposal:line))
    return model.valid
  }
  function commit(at){
    if(!editing())return
    if(!preview(at)){
      tip('No room there · Leave a gap between ships')
      return
    }
    ships()[model.selected]=model.preview
    select(model.selected,at)
  }
  function turn(){
    if(!editing())return
    rotated=!rotated
    const line=ships()[model.selected]
    // Prefer the selected segment. Near the rim try rotating at a different joint.
    const held=offset
    for(const n of new Set([held,...line.keys()])){
      offset=n
      if(preview(line[n]))return commit(line[n])
    }
    offset=held
    preview(pivot)
    tip('Turned · Tap an open square to place')
  }
  function start(at){
    const i=ships().findIndex(p=>p.includes(at))
    if(i<0)return false
    select(i,at)
    return true
  }
  function update(){
    cycle.textContent=names[model.selected]+' · '+ships()[model.selected].length
    for(const b of [cycle,rotate,shuffle,lock])b.disabled=!editing()
    lock.textContent=editing()?'Ready':'Ready ✓'
  }
  scene.overhead()
  return {active,editing,ready,model,get seat(){return seat},clear,receive,preview,start,commit,turn,update}
}
