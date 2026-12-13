import {unpack} from './input.js'

// Only these duo games keep all simulation state in cloneable lane data.
// Rhythm judgments stay on the audio clock. Shared worlds have their own
// camera or steering previews and never enter this simulation.
const duos=new Set(('bloom bounce bulwark cosmos dragons drift fireflies frost galley gold haunt hollow kiln museum nightshift orchard pinball powder rescue rocket runes skyline sprint switchyard tempest volley wreck').split(' '))
const silent=()=>{}
const STEP=1/120,MAX=36
const pack=k=>(k.x<0?1:k.x>0?2:0)|(k.y<0?4:k.y>0?8:0)|(k.a?16:0)|(k.b?32:0)|(k.ap?64:0)|(k.bp?128:0)

export function lanePreview(game,state,me,relay){
  if(!duos.has(game.meta.id))return null
  const seat=me%2,partner=me^1
  let confirmed=0,cursor=0,clock=0,copy=null,held=0,other=0,last=0
  let lead=relay?20:5
  const pending=[],history=[]
  const actors=['p','frogs','cats','riders','team','members','hands'].find(k=>Number.isFinite(state[k]?.[seat]?.x)&&Number.isFinite(state[k][seat].y))
  let correction=false,dx=0,dy=0
  function confirm(keys){
    confirmed++
    const actual=pack(keys[me]),mate=keys[partner]?pack(keys[partner]):0
    held=actual&63
    other=mate&63
    const expected=history.shift()
    if(expected!==(actual|(mate<<8)))correction=true
    // The host consumes distinct changes in order, one per fixed step.
    // Match action edges too, even a tap released within one video frame.
    if(pending.length&&pending[0].key===actual){
      const event=pending.shift()
      lead+=.25*(Math.min(MAX-2,Math.max(2,clock-event.sent+2))-lead)
    }
    for(let i=0;i<pending.length&&pending[i].at<=confirmed+i;i++)pending[i].at=confirmed+i+1
  }
  function render(key,dt,poses){
    if(state.end)return state
    // Keep the visual clock moving through packet gaps. Approach measured
    // round-trip delay gradually, without running away on a disconnected link.
    const rate=1+Math.max(-.12,Math.min(.12,(confirmed+lead-clock)*.025))
    clock=Math.min(confirmed+MAX,Math.max(confirmed,clock+dt/STEP*rate))
    const end=Math.max(confirmed+1,Math.floor(clock))
    key=pack(unpack(key))
    if(key!==last){
      if(pending.length<64)pending.push({key,at:Math.max(cursor,confirmed,pending.at(-1)?.at||0)+1,sent:clock})
      last=key
    }
    // Usually advance the existing prediction once or twice. Rebuild only
    // when an input differs, and only the guest's lane, never the whole Cup.
    // Compare both simulations at the same tick. Ease small position
    // corrections on the local actor only. Large teleports snap.
    const old=correction&&actors&&copy?.[actors]?.[seat],oldTick=cursor
    if(!copy||correction||cursor<confirmed){
      correction=false
      copy=structuredClone(state)
      cursor=confirmed
      history.length=0
    }
    let index=0,local=held
    while(index<pending.length&&pending[index].at<=cursor)local=pending[index++].key&63
    while(cursor<end&&!copy.end){
      cursor++
      if(index<pending.length&&pending[index].at<=cursor)local=pending[index++].key
      const inputs=[unpack(other),unpack(other)]
      inputs[seat]=unpack(local)
      history.push(local|(other<<8))
      if(cursor===end)poses?.capture(copy)
      game.update(copy,inputs,STEP,silent)
      if(old&&cursor===oldTick){
        const actor=copy[actors]?.[seat]
        if(actor&&Math.hypot(dx+old.x-actor.x,dy+old.y-actor.y)<80){
          dx+=old.x-actor.x;dy+=old.y-actor.y
        }else dx=dy=0
      }
      local&=63
    }
    // Scores, finish events, and sound always come from committed ticks.
    const frame={...copy,score:state.score,end:state.end}
    if(actors&&Math.hypot(dx,dy)>.05&&copy[actors]?.[seat]){
      const decay=Math.exp(-dt*22)
      dx*=decay;dy*=decay
      const p=copy[actors][seat]
      frame[actors]=copy[actors].slice()
      frame[actors][seat]={...p,x:p.x+dx,y:p.y+dy}
    }
    return frame
  }
  function reset(){
    history.length=pending.length=0
    copy=null
    clock=cursor=confirmed
    held=other=last=dx=dy=0
    correction=false
  }
  return {confirm,render,reset,get fraction(){return clock%1}}
}
