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
export const crewGoal=(game,size)=>Math.ceil(game.meta.target*Math.ceil(size/2)*.75)
export function cup(game,seed,me,size,cooperate=false){
  const teams=Array.from({length:Math.ceil(size/2)},(_,i)=>game.create(seed,2*i+1===size))
  const own=me>>1,clock=180
  const goal=cooperate?crewGoal(game,size):null
  let elapsed=0,result=null
  return {
    state:teams[own],teams,own,goal,
    get total(){return teams.reduce((sum,t)=>sum+Math.round(t.score),0)},
    update(inputs,dt,fx){
      if(result)return
      elapsed+=dt
      for(let i=0;i<teams.length;i++){
        const team=teams[i]
        if(team.end)continue
        game.update(team,[inputs[i*2],inputs[i*2+1]||{x:0,y:0}],dt,i===own?fx:silent)
      }
      if(elapsed<clock&&teams.some(t=>!t.end))return
      const detail=teams.map((t,i)=>players(i,size)+'   '+Math.round(t.score)).join('   ·   ')
      if(cooperate){
        const total=this.total,win=total>=goal
        // Keep the saved score on the game's usual scale, even near a medal.
        result={win,score:Math.max(0,Math.floor(total/teams.length)),
          title:win?'Crew goal reached!':(goal-total)+(goal-total===1?' point short':' points short'),
          detail:total+' / '+goal+' together. '+detail}
        return
      }
      const best=Math.max(...teams.map(t=>Math.round(t.score)))
      const winners=teams.flatMap((t,i)=>Math.round(t.score)===best?[i]:[])
      result={win:winners.includes(own),title:winners.length===1?players(winners[0],size)+' win the cup!':'Tied at '+best,
        detail}
    },
    get remaining(){return Math.max(0,Math.ceil(clock-elapsed))},
    get result(){return result}
  }
}

export function standings(round,size,scoreEl){
  let last=''
  return ()=>{
    const own=round.teams[round.own],time=round.remaining
    const clock=Math.floor(time/60)+':'+String(time%60).padStart(2,'0')
    const crew=round.goal!=null
    const pairs=round.teams.map((t,i)=>(i===round.own?'★ ':'')+players(i,size)+(crew?'  ':'   ')+Math.round(t.score)+(t.end?' ✓':''))
    // The cup HUD preserves line breaks. Keep four pairs legible on phones.
    const narrow=crew&&pairs.length>2&&globalThis.innerWidth<480
    const contributions=narrow?pairs.slice(0,2).join('    ')+'\n'+pairs.slice(2).join('    '):pairs.join('    ')
    const label=crew?'Crew  '+round.total+' / '+round.goal+'    '+clock+' left\n'+contributions:pairs.join('     ')+'    '+clock
    if(label===last)return
    last=label
    scoreEl.textContent=label
    scoreEl.parentElement.querySelector('span').textContent=own.end?'Finished':crew?'Together':'Cup'
  }
}
