import {validLook} from './look.js'
import {unpack} from './input.js'

// Fixed slots are scoped to one accepted match. Group traffic uses changes
// relative to the previous tick, with an independent input queue per seat.
export function partyInputs(size,firstPerson){
  const queues=Array.from({length:size},()=>[])
  const held=new Uint8Array(size)
  const eyes=Array.from({length:size},()=>[0,0])
  const last=new Uint8Array(size),angles=Array(size).fill(null)
  function receive(i,m){
    if(!Number.isInteger(i)||i<=0||i>=size||!Number.isInteger(m.key))return
    const queue=queues[i],prior=queue.at(-1),key=m.key&255
    const eye=firstPerson&&validLook(m.eye)?m.eye:null
    if(prior&&prior.key===key&&prior.eye?.[2]===eye?.[2])prior.eye=eye
    else if(queue.length<64)queue.push({key,eye})
  }
  function sample(key,eye){
    held[0]=key;eyes[0]=eye
    const changes=[]
    for(let i=0;i<size;i++){
      const event=queues[i].shift()
      if(event){
        held[i]=event.key
        if(event.eye)eyes[i]=event.eye
      }
      const a=eyes[i],b=angles[i]
      const turn=firstPerson&&(!b||a[0]!==b[0]||a[1]!==b[1]||a[2]!==b[2])
      if(turn||last[i]!==held[i]){
        changes.push(turn?[i,held[i],a]:[i,held[i]])
        last[i]=held[i];angles[i]=a
      }
      held[i]&=63
    }
    return changes
  }
  const keys=new Uint8Array(size),look=Array.from({length:size},()=>[0,0])
  function read(changes){
    for(const e of changes){
      keys[e[0]]=e[1]
      if(e.length===3)look[e[0]]=e[2]
    }
    return look.map((eye,i)=>{
      const k=unpack(keys[i])
      if(firstPerson)k.look=eye
      return k
    })
  }
  function valid(changes){
    return Array.isArray(changes)&&changes.length<=size&&changes.every(e=>Array.isArray(e)&&
      (e.length===2||firstPerson&&e.length===3&&validLook(e[2]))&&
      Number.isInteger(e[0])&&e[0]>=0&&e[0]<size&&Number.isInteger(e[1])&&e[1]>=0&&e[1]<=255)
  }
  function reset(){
    held.fill(0)
    for(const q of queues)q.length=0
    // Keep encoder and decoder histories aligned across pause. The first
    // resumed tick emits releases for keys that aren't held anymore.
  }
  return {receive,sample,read,valid,reset}
}
