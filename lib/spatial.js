import {profile} from './profile.js'
// Three and each diorama are downloaded only when their game is selected.
const modules=typeof window==='undefined'?{}:import.meta.glob('../scenes/*.js')
const loaders=new Map()
const path=id=>'../scenes/'+id+'.js'
export const hasScene=id=>!!modules[path(id)]
export function prepare(id){
  if(!hasScene(id))return null
  if(!loaders.has(id)){
    loaders.set(id,Promise.all([import('three'),modules[path(id)]()]).catch(e=>{
      console.warn('Using the 2D renderer.',e)
      loaders.delete(id)
      return null
    }))
  }
  return loaders.get(id)
}
function free(model){
  if(!model)return
  const resources=new Set()
  for(const group of [model.scene,model.foreground,model.inspection,model.footwear,model.mechanisms,model.annex,...(model.other||[])])group?.traverse(obj=>{
    if(obj.isInstancedMesh)resources.add(obj)
    if(obj.geometry)resources.add(obj.geometry)
    for(const material of [obj.material].flat()){
      if(!material)continue
      resources.add(material)
      for(const value of Object.values(material))if(value?.isTexture)resources.add(value)
      for(const e of Object.values(material.uniforms||{}))if(e?.value?.isTexture)resources.add(e.value)
    }
  })
  if(model.scene?.background?.isTexture)resources.add(model.scene.background)
  if(model.scene?.environment?.isTexture)resources.add(model.scene.environment)
  for(const obj of resources)obj.dispose?.()
  model.dispose?.()
}
export function diorama(id,canvas,initial){
  const load=prepare(id)
  if(!load)return null
  const lower=document.createElement('canvas')
  lower.className='scene-layer'
  lower.setAttribute('aria-hidden','true')
  let dead=false,renderer,scene,ready=false,scale=1,late=0,steady=0,count=0
  const mystery=id==='alibi'||id==='recital',retina=window.devicePixelRatio>=1.5
  let fast=profile.graphics==='performance'
  const baseWidth=retina?(mystery?1280:1440):1550
  const resize=()=>{
    if(!renderer||dead)return
    const factor=Math.min(1,(fast?960:baseWidth)/canvas.width)*scale
    const w=Math.round(canvas.width*factor),h=Math.round(canvas.height*factor)
    if(lower.width!==w||lower.height!==h)renderer.setSize(w,h,false)
  }
  function graphics(mode){
    fast=mode==='performance';late=count=steady=0;scale=1
    scene?.performance?.(fast)
    resize()
  }
  function destroy(){
    if(dead)return
    ready=false;dead=true
    lower.remove()
    free(scene)
    renderer?.dispose()
    renderer?.forceContextLoss()
    renderer=scene=null
  }
  lower.addEventListener('webglcontextlost',destroy,{once:true})
  load.then(async parts=>{
    if(dead)return
    const options={alpha:false,antialias:!retina&&!fast,powerPreference:'high-performance'}
    if(!parts||!lower.getContext('webgl2',options))return destroy()
    const [T,mod]=parts
    const room=mod.loadVenue?await mod.loadVenue(initial):null
    if(dead)return
    renderer=new T.WebGLRenderer({canvas:lower,...options})
    resize()
    scene=mod.createScene(T,renderer,initial,room)
    scene.performance?.(fast)
    if(dead){free(scene);return}
    canvas.before(lower)
    ready=true
  }).catch(e=>{console.warn('3D unavailable, continuing in 2D.',e);destroy()})
  return {
    draw(s,view,c,delta){
      if(!ready)return false
      try{
        // Lower the 3D pass before compromising movement, sound or HUD clarity.
        if(delta>0){
          // Each device adapts independently. Ignore isolated shader compilation
          // and keep text sharp by changing only the underlying 3D surface.
          if(delta>.021)late++
          if(++count===40){
            if(late>=11&&scale>.68){
              scale=Math.max(.68,scale*.84);steady=0
              scene.performance?.(true);resize()
            }else if(late<=1&&scale<1){
              if(++steady>=10){
                scale=Math.min(1,scale+.08);steady=0
                scene.performance?.(fast||scale<.85);resize()
              }
            }else steady=0
            count=0;late=0
          }
        }
        c.clearRect(0,0,1280,720)
        scene.draw(s,view,c)
        return true
      }catch(e){
        console.warn('Scene switched to 2D.',e)
        destroy();return false
      }
    },destroy,resize,graphics,
    sound(s,i){scene?.sound?.(s,i)},
    pause(on){scene?.pause?.(on)},
    get ready(){return ready},
    get failed(){return dead}
  }
}
