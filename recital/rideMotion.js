import {rideTimes as at} from './carRide.js'

const clamp=t=>Math.max(0,Math.min(1,t))
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const mix=(a,b,k)=>a+(b-a)*k

// Integrate a short acceleration and then climb steadily. The motor loses
// power just before the car stops, so it never eases to a scheduled arrival.
function ascent(t){
  const seconds=at.outage-at.start,accel=1.85,brake=.27
  const speed=4/(seconds-.5*accel+.5*brake)
  const age=Math.max(0,t-at.start)
  if(age<accel)return speed*.5*age*age/accel
  if(age<=seconds)return speed*(age-.5*accel)
  return 4-speed*brake*.5*(1-clamp((age-seconds)/brake))**2
}

export function rideMotion(t,reduced=false){
  const since=t-at.outage
  const opened=ramp(t,at.open,at.openEnd)*(1-ramp(t,at.close,at.shut))
  const lift=ascent(t)
  const storm=ramp(t,at.start+1.8,at.outage-1.17)
  const shake=reduced||since<0?0:Math.exp(-3.82*since)*Math.sin(since*24.9)
  const emergency=ramp(t,at.emergency,at.emergency+.7)
  // One distant sheet of light, followed by a single sustained strike at the
  // nearby roof. Reduced motion keeps the bolt but removes the light pulse.
  const cloud=ramp(t,at.distant-.32,at.distant)*(1-ramp(t,at.distant,at.distant+.71))
  const contact=ramp(t,at.bolt,at.bolt+.09)*(1-ramp(t,at.outage+.02,at.outage+.48))
  const strike=reduced?0:Math.max(cloud*.23,contact)
  const flash=contact*(reduced?.48:1)
  return {opened,lift,storm,shake,emergency,strike,flash}
}

// First-person boarding, an unhurried turn to face the closing leaves, and
// a view held on the skyline until the building goes dark.
export function rideCamera(camera,z0,t,reduced,shake,pry,exit){
  const step=ramp(t,at.enter,at.enterEnd)
  const turn=reduced?Number(t>5.2):ramp(t,4.34,7.78)
  const gaze=ramp(t,at.start+.25,at.start+5.2)
  const drawIn=ramp(t,15,at.bolt-.75)
  const focus=ramp(t,at.outage+.53,at.tool+.18)
  const sway=reduced?0:Math.sin(5.75*(t-at.enter))*Math.sin(Math.PI*step)*(1-ramp(t,3.55,4.3))
  const pace=reduced?0:Math.sin(exit*Math.PI)*Math.sin(27*exit)
  const idle=reduced?0:.003*Math.sin(t*1.47)
  const x=mix(.04-.14*step+.018*sway,.76-.66*pry-.1*exit,focus)+idle
  // Make the turn near the middle of the cabin. Back up once the rear
  // panel is behind the player so the entire dial and doors fit in view.
  const retreat=ramp(t,5.3,7.96)
  const z=mix(-4.06+5.57*step+1.01*retreat,1.887+.223*pry-3.84*exit,focus)
  const y=mix(1.618-.023*drawIn,1.53+.035*pry+.042*exit,focus)+.014*sway+.039*shake+.024*pace
  camera.position.set(x,y,z0+z)
  const destX=.857-.832*pry-.025*exit,destY=1.496-.01*pry+.1*exit,dz=z-.25+7.5*exit
  const yaw=mix(Math.PI,0,turn)+.883*gaze+.083*drawIn
  const pitch=-.03*(1-ramp(t,2.4,4.28))+.058*gaze+.078*drawIn
  camera.rotation.set(mix(pitch,Math.atan2(destY-y,Math.hypot(x-destX,dz)),focus)+shake*.028,
    mix(yaw,Math.atan2(x-destX,dz),focus),shake*.006,'YXZ')
  camera.fov=mix(62+11*step-6*drawIn,56+7*pry+5*exit,focus)
  camera.updateProjectionMatrix()
}

// Both public previews show the weather without starting the investigation.
// Stay at the window after the stop. Only the rain and sky continue moving.
export function previewLift(state,dt){
  state.clock+=dt
  state.storm=state.clock>=at.storm
  state.dark=state.clock>=at.outage
  state.power=Number(!state.dark)
}
