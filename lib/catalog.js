import {tables} from '../tables/catalog.js'
import {ports} from './ports.js'
import * as recital from '../recital/game.js'
import * as alibi from '../mystery/game.js'
const modules=import.meta.glob(['../games/*.js','!../games/powder.js','!../games/haunt.js'],{eager:true})
const order=[
  'alibi','recital','drivesim','sunward','chimpillion','greymere','alpine',
  'chess','four','words','cards','fleet','draughts','reversi','kalah',
  'rollmate','undertow','fractle','skyline','starhold','tidefall','nightshift',
  'hollow','galley','volley','switchyard','fireflies',
  'tempest','kiln','pinball','museum','orchard','rescue','rocket','bulwark',
  'runes','bloom','drift','bounce','frost','gold','cosmos','sprint','beat','wreck','dragons'
]
const available=new Map([alibi,recital,...ports,...tables,...Object.values(modules)].map(game=>[game.meta.id,game]))
export const games=new Map(order.map(id=>[id,available.get(id)]))
export const gameId=id=>id==='hotel'?'recital':id==='deepcut'?'chimpillion':id
export const maxPlayers=id=>games.get(id).meta.maxPlayers??8
export const playerLabel=id=>maxPlayers(id)===1?'Solo':'1–'+maxPlayers(id)+' players'
const revision=id=>id==='recital'?'?v=afterdark':games.get(id)?.meta.table?'?v=meridian16':''
export const covers=id=>'./shots/'+id+'.webp'+revision(id)
export function scenes(id){
  const count=id==='recital'||id==='alibi'?6:2
  return [covers(id),...Array.from({length:count},(_,i)=>'./shots/scenes/'+id+'-'+(i+1)+'.webp'+revision(id))]
}
const copy={
  alibi:'Investigate 70 cases across seven locations. Search for clues together and prove who lied.',
  recital:'Manhattan, 1938. A call from a room that doesn’t exist brings you to Hotel Meridian.',
  rollmate:'Push your friend over floating islands. Ride launchers, take flight and trade places.',
  undertow:'Dive for treasure, dodge hungry sharks, and bring your partner back alive.',
  skyline:'Leap between rooftops and catch your teammate before they fall.',
  starhold:'Fly together and protect the last station against six waves of invaders.',
  nightshift:'Keep the lights on. Something is stalking the motel, and you both need to get out.',
  hollow:'Follow the glow, mine crystals, and share your last breath in a flooded cavern.'
}
export const features=[...games].map(([id,g])=>[id,copy[id]||g.meta.goal])
