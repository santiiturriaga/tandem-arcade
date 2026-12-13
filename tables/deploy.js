import {rng} from '../lib/kit.js'

export const seaSize = 10
export const lengths = [5,4,3,3,2]
export const fleetHits = lengths.reduce((sum,n)=>sum+n,0)
const sea = Array.from({length:seaSize**2},(_,i)=>i)
export const adjacent = sea.map(i=>sea.filter(j=>
  Math.abs(i%seaSize-j%seaSize)+Math.abs(Math.floor(i/seaSize)-Math.floor(j/seaSize))===1))

function span(length,cell,vertical,offset=0) {
  if (!Number.isInteger(cell) || cell<0 || cell>=sea.length ||
      !Number.isInteger(offset) || offset<0 || offset>=length) return []
  const start = (vertical ? Math.floor(cell/seaSize) : cell%seaSize)-offset
  if (start<0 || start+length>seaSize) return []
  return Array.from({length},(_,k)=>cell+(k-offset)*(vertical ? seaSize : 1))
}

// Keep the grabbed segment under the pointer. The caller can preview even
// conflicting spans, then check the whole proposed fleet before dropping.
export function proposeShip(fleet,selectedIndex,boardIndex,rotate=false,offset=0) {
  const ship = fleet?.[selectedIndex]
  if (!Number.isInteger(selectedIndex) || !Array.isArray(ship) ||
      ship.length!==lengths[selectedIndex]) return []
  const vertical = Math.abs(ship[1]-ship[0])===seaSize
  return span(ship.length,boardIndex,rotate ? !vertical : vertical,offset)
}

function block(blocked,ship) {
  const next = new Set(blocked)
  for (const i of ship) {
    next.add(i)
    for (const j of adjacent[i]) next.add(j)
  }
  return next
}

export function validFleet(fleet) {
  if (!Array.isArray(fleet) || fleet.length!==lengths.length) return false
  let blocked = new Set()
  for (const [index,length] of lengths.entries()) {
    const ship = fleet[index]
    if (!Array.isArray(ship) || ship.length!==length || !ship.every(Number.isInteger)) return false
    const line = proposeShip(fleet,index,ship[0])
    if (!line.length || line.some((i,k)=>ship[k]!==i || blocked.has(i))) return false
    blocked = block(blocked,ship)
  }
  return true
}

const placements = lengths.map(length=>sea.flatMap(i=>
  [span(length,i,false),span(length,i,true)].filter(ship=>ship.length)))

export function randomFleet(seed=1) {
  const random = rng(seed)
  function place(ships,blocked) {
    if (ships.length===lengths.length) return ships
    const allowed = placements[ships.length].filter(ship=>ship.every(i=>!blocked.has(i)))
    while (allowed.length) {
      const [ship] = allowed.splice(Math.floor(random()*allowed.length),1)
      const fleet = place([...ships,[...ship]],block(blocked,ship))
      if (fleet) return fleet
    }
  }
  return place([],new Set())
}
