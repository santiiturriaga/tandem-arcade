import * as deepcut from '../trivia/game.js'
import * as recital from '../recital/game.js'
import * as alibi from '../mystery/game.js'
const modules=import.meta.glob('../games/*.js',{eager:true})
const order=["undertow","skyline","starhold","nightshift","hollow","galley","powder","volley","switchyard","fireflies","tempest","kiln","pinball","museum","orchard","rescue","rocket","bulwark","runes","bloom","drift","bounce","frost","haunt","gold","cosmos","sprint","beat","wreck","dragons"]
export const games=new Map([['alibi',alibi],['recital',recital],['rollmate',modules['../games/rollmate.js']]])
for(const id of order){
  if(id==='starhold')games.set('deepcut',deepcut)
  games.set(id,modules['../games/'+id+'.js'])
}
export const gameId=id=>id==='hotel'?'recital':id
export const covers=id=>'./shots/'+id+(id==='deepcut'?'.jpg':'.webp')+(id==='recital'?'?v=707':'')
export function scenes(id){
  const count=id==='recital'||id==='alibi'?6:id==='deepcut'?3:2
  return [covers(id),...Array.from({length:count},(_,i)=>'./shots/scenes/'+id+'-'+(i+1)+'.webp')]
}
const copy={
  alibi:'Investigate 70 cases across seven locations. Search for clues together and prove who lied.',
  recital:'Manhattan, 1938. A call from a room that doesn’t exist brings you to Hotel Meridian.',
  rollmate:'Push your friend over floating islands. Ride launchers, take flight and trade places.',
  undertow:'Dive for treasure, dodge hungry sharks, and bring your partner back alive.',
  skyline:'Leap between rooftops and catch your teammate before they fall.',
  starhold:'Fly together and protect the last station against six waves of invaders.',
  nightshift:'Keep the lights on. Something is stalking the motel, and you both need to get out.',
  hollow:'Follow the glow, mine crystals, and share your last breath in a flooded cavern.',
  deepcut:'A pop culture race through space. The rarer your answer, the farther you fly.'
}
export const features=[...games].map(([id,g])=>[id,copy[id]||g.meta.goal])
