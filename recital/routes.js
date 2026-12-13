import {stair,centerZ,landingSpawn} from './liftLayout.js'

// Physical floors are independent of the render bands. Rooms that already
// have case data retain their original station IDs and coordinates.
export const floors=[1,7,4,8,5,6,2,3,4,0,-1,3,2]
export const floorAt=p=>floors[Math.floor((p.z+20)/40)]
export const fromFloor=n=>n===4?8:floors.indexOf(n)
const access=(floor,dir,x,z,i,room,approach)=>({
  x,z,index:i,room,stairs:true,floor,dir,approach:approach||{x,z}
})
export const lobbyDown=access(1,-1,-3.18,1.2,29,4,{x:-3.18,z:2.06})
export const lobbyUp=access(1,1,3.18,1.2,30,4,{x:3.18,z:2.06})
export const seventhDown=access(7,-1,15.05,41.93,31,12,{x:15.05,z:41.28})
export const equipment={x:-3.51,z:88.42,index:32,room:13,approach:{x:-3.51,z:87.44},label:'Pick up the engineer’s case'}
export const starter={x:2.86,z:77.05,room:13,index:33,approach:{x:2.86,z:78.58}}
export const accessPoints=[lobbyDown,lobbyUp,seventhDown,equipment,starter]
for(let floor=2;floor<=6;floor++)for(const dir of [-1,1]){
  const {x,z}=stair(floor,dir)
  accessPoints.push(access(floor,dir,x,z,accessPoints.length+29,12+fromFloor(floor)))
}
export const steps=(floor,dir)=>accessPoints.find(a=>a.floor===floor&&a.dir===dir)
export const stairLabel=q=>q.floor+q.dir===0?'Down to the archives':
  (q.dir===1?'Up to ':'Down to ')+(q.floor+q.dir===1?'the lobby':'floor '+(q.floor+q.dir))
export const stairsNear=(p,floor)=>accessPoints.find(q=>q.stairs&&q.floor===floor&&
  Math.hypot(q.x-p.x,q.z-p.z)<(floor===1?1.48:floor===7?1.32:floor===0?1.67:1.42))
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function position(p,x,z,yaw=0,arrival=.69){
  p.offset=wrap((p.offset||0)+yaw-p.yaw)
  Object.assign(p,{x,z,yaw,arrival,hidden:false,moving:false,step:0,hold:0,spot:-1,hintTime:0,map:false,focus:false})
}
export function takeStairs(s,p,q){
  const dest=q.floor+q.dir
  if(dest===7)position(p,14.87,40,-Math.PI/2)
  else if(dest===1)position(p,q.dir>0?-3.13:3.13,2.35,Math.PI)
  else if(dest===0)position(p,0,365)
  else if(dest===5&&s.stage===11&&s.cart<0){
    const a=landingSpawn(5)
    position(p,a.x,a.z)
  }else{
    // Stand on the level part of each half landing, looking at the next flight.
    position(p,q.dir*.62,centerZ(dest)-4.26)
  }
}
