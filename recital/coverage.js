import {conversation,lineSpeaker} from './files.js'

// Keep both faces on opposite sides of the line of action. The camera
// crosses the desk on a reply, without crossing that line.
export function conversationShot(cam,s,actors,guest,location,room,reduced){
  const phone=s.reading===3,turn=lineSpeaker(s).who||0
  const x=phone?-17.35:location[0],z=phone?40:location[2]
  const a=phone?Math.PI/2:guest.root.rotation.y,co=Math.cos(a),sn=Math.sin(a)
  const at=(u,v)=>[x+u*co+v*sn,z+v*co-u*sn]
  const depth=phone?1.37:s.reading<0?2.69:1.82
  const t=reduced?.5:Math.min(1,s.clock*.18)
  for(let j=0;j<(s.solo?1:2);j++){
    const actor=actors[j]
    if(actor.root.parent!==room)room.add(actor.root)
    const [px,pz]=at(s.solo?-.28:j===0?-.445:.445,depth+(j===0?-.051:.086))
    actor.root.visible=true
    actor.root.position.set(px,0,pz)
    actor.root.rotation.set(0,a+Math.PI+(j?1:-1)*.18,0)
    actor.animate(s.t*.76+.14*j,0,false,turn===j+1&&s.clock<conversation(s).lines[s.line].length*.072)
  }
  const sign=turn===2?-1:1
  let from,to
  if(turn){
    from=at(sign*(phone?.9:.624),phone?.244:-.62+.076*t)
    to=at(s.solo?-.12:-sign*.206,depth)
    cam.fov=phone?57:s.reading<0?35:43
  }else{
    from=at((phone?-1.39:-.956)+.042*t,depth+.884-.117*t)
    to=at(-.03,0)
    cam.fov=phone?46:s.reading<0?34:39
  }
  cam.position.set(from[0],turn?1.64:1.72,from[1])
  cam.lookAt(to[0],phone&&!turn?1.276:1.438,to[1])
}
