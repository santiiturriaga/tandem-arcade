export const lobbyDoors=[[-6,-5],[6,-5],[-6,5],[6,5],[-12,0],[12,0]]
export const diningWest=-26
export const diningTables=[
  [-15.43,2.52],[-15.35,7.31],[-11.73,7.52],
  [-19.45,2.43],[-19.45,7.57],[-23.46,2.7],[-23.46,7.3]
]
export const propertyShelf={x:16.91,z:4.5,approach:{x:15.55,z:4.5}}
export const stairRise=3.42,stairFront=1.2,stairRun=5.13
export const stairRear=stairFront-stairRun
// Unpadded footprints. Both lanes between the reception cabinet and stairs
// are through routes into the ballroom.
export const lobbyObstacles=[
  ...[-1,1].flatMap(s=>[
    [s*3.402,.37,1.147,.91],
    [s*3.36,-1.19,1.096,.65],
    [s*3.46,-2.89,1.035,1.05],
    [s*3.39,1.33,1.066,.068]
  ]),
  [0,.841,1.381,.29],
  [17.322,propertyShelf.z,.444,3.172],
  [10.61,8.98,2.94,.488],
  ...diningTables.map(([x,z])=>[x,z,1.26,1.22]),
  [-5.49,8.72,.315,.765]
]
