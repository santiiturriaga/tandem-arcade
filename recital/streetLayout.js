export const approachHeight=z=>Math.max(0,Math.min(1.2,(-41-z)*.3))
export const arrivalDuration=30.2

// The hands follow the same pivots as the door meshes.
export function entranceAngle(time,side){
  const u=Math.max(0,Math.min(1,(time-25.25-(side>0?.085:0))/1.235))
  return -side*1.515*u*u*(3-2*u)
}
