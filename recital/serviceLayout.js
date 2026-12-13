// World-space centers and half extents. Leave both cross aisles clear.
export const obstacles = [
  [2.86,76.7,1.13,.62],
  ...[80,120].flatMap(z=>[
    [-7,z-4.28,1.15,.57], [7,z-4.28,1.15,.57], // service stations
    [9,z+6,.71,.52],                           // tool locker
    [0,z+9,1.93,.38]                           // lift entrance
  ]),
  ...[-1,1].flatMap(s=>[
    [s*2.86,73.9,1.88,2.58],                   // fire-tube boilers
    [s*10.82,74.75,1.58,3.17],                 // feed tanks
    [s*11.72,84.86,1.54,1.57],                 // pumps
    [s*4.65,83.37,.37,.37],                    // stanchions
    [s*13.8,80,.42,8.9],                       // wall pipes
    [s*11.72,124.45,1.54,1.13],                // ventilation
    [s*4.86,127.34,.76,.78]                    // chimney stacks
  ]),
  [-7.94,113.33,1.95,1.95],                   // water tower
  [7.28,113.43,1.79,1.79],                    // transmitter mast
  [-12.08,116.06,.88,1.61], [12.08,116.06,.88,1.61]
]
