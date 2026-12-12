import {bindInputs,unpack} from './input.js'
import {fx} from './audio.js'
import {diorama} from './spatial.js'
import {validLook} from './look.js'

const STEP=1/120
const limit=(x,max)=>Math.max(0,Math.min(x,max))
// Keep simulation deterministic at 120 Hz. Above that, blend only continuous
// render coordinates between ticks. Discrete modes and new objects snap.
const motionKeys=['x','y','z','height','cam','distance','scroll','spin','angle','t']
function poseBuffer(){
  const records=[]
  let count=0
  const seen=new Set()
  function keep(item){
    if(!item||typeof item!=='object'||seen.has(item))return
    seen.add(item)
    if(Array.isArray(item)){for(const el of item)keep(el);return}
    for(const key of motionKeys){
      if(typeof item[key]!=='number')continue
      const r=records[count]??=[]
      r[0]=item;r[1]=key;r[2]=item[key];count++
    }
    for(const key in item)if(typeof item[key]==='object')keep(item[key])
  }
  return {
    capture(state){count=0;seen.clear();keep(state)},
    blend(f){
      for(let i=0;i<count;i++){
        const r=records[i],obj=r[0],k=r[1],old=r[2],next=r[3]=obj[k]
        if(typeof next!=='number'||next===old||Math.abs(next-old)>24||
          Number.isInteger(old)&&Number.isInteger(next))continue
        obj[k]=old+(next-old)*f
      }
    },
    restore(){for(let i=0;i<count;i++){const r=records[i];if(r[3]!==undefined)r[0][r[1]]=r[3]}}
  }
}
export function runArcade({game,mode,seed,me,send,finish,canvas,touch,scoreEl,fpsEl,relay=false}){
  const online=mode==='online', local=mode==='local'
  const state=game.create(seed,mode==='solo')
  const poses=poseBuffer()
  let highHz=false,lastPanel='',fast=0
  const c=canvas.getContext('2d',{alpha:true})
  const spatial=diorama(game.meta.id,canvas,state)
  const firstPerson=game.meta.id==='alibi'||game.meta.firstPerson
  const controller=bindInputs(canvas,touch,local,()=>!paused&&!ended,firstPerson?()=>state.view==='walk':null)
  const view={me,local,time:0,cover:false,eye:null,locked:false}
  let remoteEye=[0,0],lastEye=null
  const queue=[],changes=[]
  let remote=0, previous=-1, paused=false, ended=false, prevTime, accum=0, fpsStart=0, frames=0, id, paintCost=0
  let lastScore=-1, lastChange=0, scale=1
  function resize(){
    lastPanel=''
    const width=canvas.clientWidth
    scale=limit(Math.max(.75,width*devicePixelRatio/1280),1.35)
    canvas.width=Math.round(1280*scale);canvas.height=Math.round(720*scale)
    spatial?.resize()
  }
  resize()
  window.addEventListener('resize',resize)
  function tick(pair){
    if(highHz)poses.capture(state)
    const bits=firstPerson?pair[0]:pair
    const keys=[unpack(bits&255),unpack(bits>>8)]
    if(firstPerson){
      keys[0].look=pair[1];keys[1].look=pair[2]
    }
    game.update(state,keys,STEP,fx)
    if(state.end&&!ended){
      ended=true
      controller.reset()
      finish(Math.max(0,Math.round(state.score)),state.end,state.t)
    }
  }
  function paint(now,delta){
    const start=performance.now()
    const panel=firstPerson&&state.view==='book'&&spatial?.ready?
      [state.page,state.focus,...state.chosen,...state.agree,Number(state.flash>0),canvas.width,canvas.height].join('/'):''
    if(!panel||panel!==lastPanel||state.clock<.6){
      c.save()
      c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
      view.time=state.t+accum
      if(firstPerson){
        view.eye=controller.look.sample(0,false)
        view.locked=controller.look.locked()
        view.failed=spatial?.failed
      }
      const blend=highHz&&!ended&&game.meta.id!=='beat'&&!panel
      if(blend)poses.blend(limit(accum/STEP,1))
      try{
        if(!spatial?.draw(state,view,c,delta))game.draw(c,state,view)
      }finally{
        if(blend)poses.restore()
        c.restore()
      }
      lastPanel=panel
    }
    const sc=Math.round(state.score)
    if(sc!==lastScore){scoreEl.textContent=sc.toLocaleString();lastScore=sc}
    paintCost=paintCost*.97+(performance.now()-start)*.03
    if(!firstPerson&&!ended&&now-lastChange>4000&&paintCost>(highHz?3.3:6)&&scale>.8){
      scale=Math.max(.78,scale-.18)
      lastPanel=''
      canvas.width=Math.round(1280*scale);canvas.height=Math.round(720*scale)
      spatial?.resize()
      lastChange=now
    }
    if(!fpsStart)fpsStart=now
    frames++
    if(now-fpsStart>=1000){
      fpsEl.textContent=Math.round(frames*1000/(now-fpsStart))+' FPS'
      fpsStart=now;frames=0
    }
  }
  function frame(now){
    if(ended||paused)return
    const delta=prevTime==null?0:limit((now-prevTime)/1000,.1)
    if(firstPerson&&!spatial?.ready){
      paint(now,0)
      if(!spatial?.failed)id=requestAnimationFrame(frame)
      else if(online)send({type:'stop'})
      return
    }
    controller.look?.frame(delta)
    spatial?.sound(state,me)
    if(delta>0&&delta<.0079&&++fast>=6)highHz=true
    prevTime=now;accum+=delta
    // Guests replay the host's packed input stream with a small jitter buffer.
    // Identical seeds and timesteps allow both to render at their own refresh rate.
    if(me){
      const [key]=controller.sample()
      const eye=controller.look?.sample(0)
      if(key!==previous||eye&&(!lastEye||eye[0]!==lastEye[0]||eye[1]!==lastEye[1]||eye[2]!==lastEye[2])){
        send({type:'input',key,eye});previous=key;lastEye=eye
      }
      // A relay delivery normally contains ~16 steps. Play them over the
      // next eighth of a second, not in a single frame on every delivery.
      const excess=queue.length-(relay?24:8)
      if(excess>0)accum+=Math.min(24,Math.ceil(excess/12))*STEP
      while(!ended&&queue.length&&accum+1e-8>=STEP){tick(queue.shift());accum-=STEP}
      if(!queue.length)accum=Math.min(STEP*.5,accum)
    }else{
      const ticks=[]
      while(!ended&&accum+1e-8>=STEP){
        const [a,b]=controller.sample()
        if(changes.length){
          const change=changes.shift()
          remote=change.key
          if(change.eye)remoteEye=change.eye
        }
        const bits=a|((online?remote:b)<<8)
        const pair=firstPerson?[bits,controller.look.sample(0),online?remoteEye:controller.look.sample(1)]:bits
        remote&=63
        tick(pair)
        if(online)ticks.push(pair)
        accum-=STEP
      }
      if(ticks.length)send({type:'ticks',ticks})
    }
    paint(now,delta)
    if(!ended)id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  return {
    get state(){return state},
    flush(){while(me&&queue.length&&!ended)tick(queue.shift())},
    receive(m){
      if(m.type==='input'&&!me&&Number.isInteger(m.key)){
        if(paused)return
        // A quick press AND its release can arrive in the same batch.
        // Replay distinct button states on successive simulation ticks.
        const key=m.key&255,eye=firstPerson&&validLook(m.eye)?m.eye:null
        const prior=changes.at(-1)
        if(prior&&prior.key===key&&prior.eye?.[2]===eye?.[2])prior.eye=eye
        else{
          if(changes.length>=64)changes.shift()
          changes.push({key,eye})
        }
      }
      if(m.type==='ticks'&&me&&Array.isArray(m.ticks)&&m.ticks.length<=13){
        for(const k of m.ticks){
          if(firstPerson){
            if(Array.isArray(k)&&k.length===3&&Number.isInteger(k[0])&&validLook(k[1])&&validLook(k[2]))queue.push(k)
          }else if(Number.isInteger(k))queue.push(k&65535)
        }
      }
    },
    pause(on){
      spatial?.pause(on)
      paused=on;controller.reset();remote=0;previous=-1;changes.length=0
      cancelAnimationFrame(id);prevTime=undefined
      if(!on&&!ended)id=requestAnimationFrame(frame)
    },
    graphics(mode){spatial?.graphics?.(mode);lastPanel=''},
    destroy(){
      ended=true;controller.dispose();window.removeEventListener('resize',resize);cancelAnimationFrame(id)
      spatial?.destroy()
    }
  }
}
