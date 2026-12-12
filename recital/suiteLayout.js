export const suitePositions = Array.from({length:6},(_,i)=>[(i%3-1)*12, i<3?34:46, i<3?1:-1])

// Centers and half extents. Local negative Z points toward the windows.
export const suiteObstacles = suitePositions.flatMap(([x,z,s])=>[
  [x+4.65,z,.66,1.13],                  // wardrobe
  [x-4.14,z+.38*s,1.67,1.28],          // bed
  [x-5.21,z+2.19*s,.55,.45],           // nightstands
  [x-5.21,z-1.43*s,.55,.45],
  [x+3.67,z+3.3*s,1.35,.55],           // writing desk
  [x-2.46*s,z-2.61*s,.67,.64],         // wing chair
  [x+1.74*s,z-2.82*s,.55,.33],         // suitcase
  [x,z-3.23*s,.36,.27]                 // window recess
])
