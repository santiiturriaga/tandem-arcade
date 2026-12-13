import {create,move,walkable} from '../game.js'
import {tickFittings,fittingAt,useFitting} from '../fittings.js'
import {floorAt} from '../routes.js'

// The list is the only way to change scenes. Never accept a stage, position
// or game state from the URL. No story update, encounters, audio or save loop.
export const stops=[
  ['lobby','Grand Lobby','Ground floor',-.12,8.85,.013,.091,'Walk with WASD. Drag to look around.'],
  ['desk','Reception','Front desk',-.48,4.18,-.19,-.235,'The night shift starts with a nap.'],
  ['property','Lost Property','East wing',7.7,4.9,1.56,-.025,'Walk past the counter to see the luggage shelves and coat racks.'],
  ['dining','Dining Room','West wing',-9.1,5,-1.57,.04,'Follow the aisle to the tall windows at the far end.'],
  ['windows','West Windows','Manhattan',-21.3,5,-1.57,.13,'Step up to the glass for a better look at the street.'],
  ['piano','Palm Ballroom','Ground floor',-1.9,-3.4,.43,.035,'Walk around the piano and look back toward reception.'],
  ['lift','Passenger Lift','Lobby express',0,0,0,0,'Watch the skyline on the way up. Drag to look around.','lift'],
  ['east','East Passage','Fifth floor',-.38,175.72,0,.015,'Try the flashlight. The long gallery branches off to the right.'],
  ['stairs','Grand Stair','Third floor',1.02,277.2,0,.095,'Walk up the right side, turn left on the landing and follow the stairs back.'],
  ['candles','Candlelight','West gallery',-2.5,157.525,-1.571,.015,'Try the flashlight or bring the house lights back up.'],
  ['baths','The Baths','Third floor',.22,449.33,-.095,.043,'Walk along the side of the pool to see the tilework.'],
  ['pump','Filter Room','Pool deck',-7.3,431.79,-.68,-.107,'Look closely at the gauges or dim the lights to try the flashlight.'],
  ['kitchen','Hotel Kitchens','Second floor',0,489.55,0,.03,'Walk between the islands to explore the range and cold store.'],
  ['arrival','Lexington Avenue','Arrival film',0,0,0,0,'Watch the taxi pull in, or skip straight back to the lobby.','intro']
].map(([id,name,area,x,z,yaw,pitch,tip,view='walk'])=>({id,name,area,x,z,yaw,pitch,tip,view}))

export function arrive(stop){
  const {x,z,yaw,pitch,view,id}=stop
  const s=create(1938,true)
  Object.assign(s,{tour:true,entered:true,checked:true,view,stage:0,t:10.5,clock:0,check:[]})
  s.signs.fill(0)
  Object.assign(s.p[0],{x,z,yaw,pitch,arrival:0})
  if(view==='walk'&&!walkable(x,z,s))throw Error('Invalid tour entrance')
  if(id==='candles'||id==='east'){s.power=0;s.dark=true}
  return s
}

export function doorAt(s){
  if(s.view!=='walk')return null
  const item=fittingAt(s.p[0],s)
  // Leave the contents of the claims drawer for the investigation.
  return item?.door!=null?item:null
}
export function openDoor(s){
  const door=doorAt(s)
  if(door)useFitting(s,door)
}
export function stroll(s,x,y,dt){
  if(s.view!=='walk')return
  const p=s.p[0],px=p.x,pz=p.z
  move(p,{x,y},dt,s)
  // The sixth floor carries story signage. Keep the playable switchbacks
  // between the second and fifth floors, including the top half-landing.
  if(floorAt(p)===6){p.x=px;p.z=pz;p.moving=false}
  tickFittings(s,dt)
}
