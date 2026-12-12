const key='tandem.profile.v1'
const blank=()=>({favorites:[],games:{},muted:false,showFPS:false})
function read(){
  try{return {...blank(),...JSON.parse(localStorage.getItem(key))}}
  catch{return blank()}
}
export const profile=read()
export function save(){
  try{localStorage.setItem(key,JSON.stringify(profile));return true}
  catch{return false}
}
export function noteGame(id,mode){
  const log=profile.games[id]??={plays:0,wins:0,best:0,duos:0,cleared:false}
  log.plays++;log.duos+=Number(mode!=='solo');log.last=Date.now()
  save()
}
export function record(meta,score,end){
  const log=profile.games[meta.id]
  const record=score>log.best
  if(end.win)log.wins++
  log.best=Math.max(log.best,score)
  log.cleared||=score>=meta.target
  return {record,saved:save(),best:log.best}
}
