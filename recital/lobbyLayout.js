export const lobbyDoors=[[-6,-5],[6,-5],[-6,5],[6,5],[-12,0],[12,0]]
export const diningTables=[[-15.43,2.52],[-15.35,7.31],[-11.73,7.52]]
export const stairRise=3.42,stairFront=1.2,stairRun=5.13
export const stairRear=stairFront-stairRun
// Unpadded footprints. Leave the center of the old ballroom wall open.
export const lobbyObstacles=[
  ...[-1,1].flatMap(s=>[
    [s*3.402,.37,1.147,.91],
    [s*3.36,-1.19,1.096,.65],
    [s*3.46,-2.89,1.035,1.05],
    [s*3.31,1.315,.68,.09]
  ]),
  ...diningTables.map(([x,z])=>[x,z,1.26,1.22]),
  [-5.49,8.72,.315,.765]
]
