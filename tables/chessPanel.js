import {profile,save} from '../lib/profile.js'
import {MIN_ELO,MAX_ELO,ENGINE_MIN_ELO,STOCKFISH_NOTICE,createOpponent} from './stockfish.js'

export function chessPanel({root,node,on,s,refresh}){
  const panel=node(root,'details','table-strength')
  panel.open=true
  const caption=node(panel,'summary','')
  const slider=node(panel,'input','elo-slider')
  Object.assign(slider,{type:'range',min:MIN_ELO,max:MAX_ELO,step:10,value:profile.chessElo??850})
  slider.setAttribute('aria-label','Stockfish Elo')
  const level=node(panel,'div','strength-note')
  const link=node(panel,'a','','Stockfish 19 · License & source')
  link.href=STOCKFISH_NOTICE
  link.target='_blank'
  link.rel='noopener'
  const engine=createOpponent()
  let pending=false,pair,stopped=false,fallback=false
  function label(){
    const elo=slider.valueAsNumber,approx=elo<ENGINE_MIN_ELO
    caption.textContent='Stockfish · '+(approx?'≈ ':'')+elo+' Elo'
    slider.setAttribute('aria-valuetext',(approx?'Approximately ':'')+elo+' Elo')
    level.textContent=approx?'Beginner assist · estimated rating':'Engine strength · next reply'
  }
  label()
  on(slider,'input',()=>{label();profile.chessElo=slider.valueAsNumber;save()})
  function tick(apply,basic){
    if(fallback)return apply(basic(s))
    if(pending)return
    if(pair?.length){
      if(!apply(pair.shift()))fail()
      return
    }
    pending=true
    const fen=s.fen
    engine.choose(fen,slider.valueAsNumber).then(moves=>{
      if(!stopped&&fen===s.fen&&s.turn===1)pair=moves
    }).catch(()=>{if(!stopped)fail()}).finally(()=>{pending=false})
  }
  function fail(){
    fallback=true
    engine.destroy()
    caption.textContent='Basic AI'
    slider.hidden=true
    level.textContent='Stockfish unavailable on this device'
    refresh()
  }
  return {tick,get fallback(){return fallback},destroy(){stopped=true;engine.destroy()}}
}
