import * as T from 'three'
import {cryptKit,dust,ease} from './cryptKit.js'
import {crawlers} from './cryptRelics.js'
import {library} from './cryptLibrary.js'
import {ossuary} from './cryptMaze.js'
import {createStand} from './empStand.js'
import {breach} from './cryptRift.js'

export function buildCrypt(scene,levelIndex){
  const lower=levelIndex===10,k=cryptKit(scene,lower)
  scene.background=new T.Color(lower?0x040510:0x08070b)
  scene.fog=new T.FogExp2(scene.background,lower?.088:.067)
  const sky=new T.HemisphereLight(0xabc5ea,0x8c6459,lower?.126:.223)
  const rim=new T.DirectionalLight(0x88b3cf,lower?.108:.196)
  rim.position.set(-2,4,-3)
  scene.add(sky,rim)
  const room=lower?ossuary(k):library(k)
  const stand=lower?createStand(scene):null
  const abyss=lower?breach(k,scene):null
  const spiders=crawlers(scene,k,lower),motes=dust(scene,k,lower)
  const torch=new T.PointLight(lower?0xffae5b:0xffbc6b,1.86,5.83,1.66)
  torch.position.set(0,1.473,lower?405.86:355.59)
  scene.add(torch)
  return {update(s,fast=false,reduced=false){
    const t=s.t||0
    k.tick(t,reduced)
    room(s)
    if(lower){
      let nave=0
      for(const player of s.p||[])nave=Math.max(nave,ease((398-player.z)/3))
      sky.intensity=.126+nave*.138
    }
    stand?.(s,reduced)
    abyss?.(s,fast,reduced)
    spiders(t,fast,reduced);motes(t,fast,reduced)
    torch.intensity=.81+(reduced?0:.123*Math.sin(t*7.8)+.077*Math.cos(t*15.5))
  }}
}
