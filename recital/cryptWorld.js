import * as T from 'three'
import {cryptKit,dust} from './cryptKit.js'
import {crawlers} from './cryptRelics.js'
import {library} from './cryptLibrary.js'
import {ossuary} from './cryptMaze.js'
import {breach} from './cryptRift.js'

export function buildCrypt(scene,levelIndex){
  const lower=levelIndex===10,k=cryptKit(scene,lower)
  scene.background=new T.Color(lower?0x060914:0x0c0b0e)
  scene.fog=new T.FogExp2(scene.background,lower?.088:.067)
  const sky=new T.HemisphereLight(0xabc5ea,0x8c6459,lower?.423:.614)
  const rim=new T.DirectionalLight(0x88b3cf,lower?.34:.47)
  rim.position.set(-2,4,-3)
  scene.add(sky,rim)
  const room=lower?ossuary(k):library(k)
  const abyss=lower?breach(k,scene):null
  const spiders=crawlers(scene,k,lower),motes=dust(scene,k,lower)
  const torch=new T.PointLight(lower?0xffae5b:0xffbc6b,1.86,5.83,1.66)
  torch.position.set(0,1.473,lower?405.86:355.59)
  scene.add(torch)
  return {update(s,fast=false,reduced=false){
    const t=s.t||0
    k.tick(t,reduced)
    room(s)
    abyss?.(s,fast,reduced)
    spiders(t,fast,reduced);motes(t,fast,reduced)
    torch.intensity=1.67+(reduced?0:.123*Math.sin(t*7.8)+.077*Math.cos(t*15.5))
  }}
}
