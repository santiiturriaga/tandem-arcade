import {tables} from '../tables/catalog.js'
// Games designed for two controls stay intact. Everyone runs the same small
// simulations, but only their own lane creates a renderer or plays sounds.
import {ports} from './ports.js'
export const shared=new Set(['recital','alibi','starhold','undertow','rollmate',...tables.map(game=>game.meta.id),...ports.map(game=>game.meta.id)])
export const isCup=(game,size)=>size>2&&!shared.has(game)
export function players(i,size){
  const n=2*i+1
  return n===size?'P'+n+' + AI':'P'+n+' + P'+(n+1)
}
const silent=()=>{}
export function cup(game,seed,me,size){
  const teams=Array.from({length:Math.ceil(size/2)},(_,i)=>game.create(seed,2*i+1===size))
  const own=me>>1,clock=180
  let elapsed=0,result=null
  return {
    state:teams[own],teams,own,
    update(inputs,dt,fx){
      if(result)return
      elapsed+=dt
      for(let i=0;i<teams.length;i++){
        const team=teams[i]
        if(team.end)continue
        game.update(team,[inputs[i*2],inputs[i*2+1]||{x:0,y:0}],dt,i===own?fx:silent)
      }
      if(elapsed<clock&&teams.some(t=>!t.end))return
      const best=Math.max(...teams.map(t=>Math.round(t.score)))
      const winners=teams.flatMap((t,i)=>Math.round(t.score)===best?[i]:[])
      result={win:winners.includes(own),title:winners.length===1?players(winners[0],size)+' win the cup!':'Tied at '+best,
        detail:teams.map((t,i)=>players(i,size)+'   '+Math.round(t.score)).join('   ·   ')}
    },
    get remaining(){return Math.max(0,Math.ceil(clock-elapsed))},
    get result(){return result}
  }
}

export function standings(round,size,scoreEl){
  let last=''
  return ()=>{
    const own=round.teams[round.own],time=round.remaining
    const str=round.teams.map((t,i)=>(i===round.own?'★ ':'')+players(i,size)+'   '+Math.round(t.score)+(t.end?' ✓':'')).join('     ')
    const label=str+'    '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
    if(label===last)return
    last=label
    scoreEl.textContent=label
    scoreEl.parentElement.querySelector('span').textContent=own.end?'Finished':'Cup'
  }
}
