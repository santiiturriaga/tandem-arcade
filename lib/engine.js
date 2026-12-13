import {cup,isCup,standings} from './cup.js'
import {partyInputs} from './partyInputs.js'
import {bindInputs,unpack} from './input.js'
import {fx} from './audio.js'
import {diorama} from './spatial.js'
import {validLook} from './look.js'
import {guestCamera} from './guestCamera.js'
import {lanePreview} from './lanePreview.js'
import {actionPreview} from './actionPreview.js'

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
export function runArcade({game,mode,seed,me,send,finish,canvas,touch,scoreEl,fpsEl,relay=false,size=2,cooperate=false}){
  const online=mode==='online', local=mode==='local'
  const round=isCup(game.meta.id,size)?cup(game,seed,me,size,cooperate):null
  const board=round?standings(round,size,scoreEl):null
  const state=round?.state||game.create(seed,mode==='solo',size)
  const poses=poseBuffer()
  let highHz=false,lastPanel='',fast=0
  const c=canvas.getContext('2d',{alpha:true})
  const spatial=diorama(game.meta.id,canvas,state)
  const firstPerson=game.meta.id==='alibi'||game.meta.firstPerson
  // Catch the first frame together even when the other device needs more
  // time to upload its street, cab and actor shaders.
  const waiting=online&&game.meta.id==='recital'?new Set():null
  let joined=false,loadSince=0
  const seats=size>2?partyInputs(size,!!firstPerson):null
  const follow=me&&firstPerson&&game.walkable?guestCamera(game.walkable,game.walkSpeed,me,game.meta.id==='alibi'?game.nearest:null):null
  const preview=me&&!round?actionPreview(game.meta.id,me):null
  const lane=me&&!firstPerson?lanePreview(game,state,me,relay):null
  let controls,renderLane
  const controller=bindInputs(canvas,touch,local,()=>!paused&&!ended,firstPerson?(i=0)=>state.view==='walk'&&!state.panels?.[local?i:me]:null,game.meta.id==='recital')
  const view={me:round?me%2:me,local,time:0,cover:false,eye:null,locked:false}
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
    if(highHz&&!lane)poses.capture(firstPerson?state.p:state)
    let keys
    if(seats)keys=seats.read(pair)
    else{
      const bits=firstPerson?pair[0]:pair
      keys=[unpack(bits&255),unpack(bits>>8)]
      if(firstPerson){
        keys[0].look=pair[1];keys[1].look=pair[2]
      }
    }
    lane?.confirm(keys)
    if(round)round.update(keys,STEP,fx)
    else game.update(state,keys,STEP,fx)
    const result=round?round.result:state.end
    if(result&&!ended){
      ended=true
      controller.reset()
      finish(round?.result?.score??Math.max(0,Math.round(state.score)),result,state.t)
    }
  }
  function paint(now,delta){
    const start=performance.now()
    let panel=''
    if(firstPerson&&spatial?.ready&&!state.scare&&!seats){
      if(state.view==='book'||state.view==='proof')
        panel=[state.view,state.page,state.focus,state.desk?.returned,state.desk?.errors,...state.chosen,...state.proof,...state.agree,Number(state.flash>0)].join('/')
      if(state.view==='brief')panel=state.view
    }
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
      if(blend)poses.blend(lane?lane.fraction:limit(accum/STEP,1))
      try{
        let rendered=renderLane??(preview&&controls?preview(state,controls,delta):state)
        if(view.position?.height!=null){
          const p=state.p.slice()
          p[me]={...p[me],height:view.position.height}
          rendered={...state,p}
        }
        if(!spatial?.draw(rendered,view,c,delta))game.draw(c,rendered,view)
      }finally{
        if(blend)poses.restore()
        c.restore()
      }
      lastPanel=panel
    }
    const sc=Math.round(state.score)
    if(board)board()
    else if(sc!==lastScore){scoreEl.textContent=sc.toLocaleString();lastScore=sc}
    paintCost=paintCost*.97+(performance.now()-start)*.03
    if(!spatial?.ready&&!firstPerson&&!ended&&now-lastChange>4000&&paintCost>(highHz?3.3:6)&&scale>.8){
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
  // A slow display mustn't set the clock for everyone in the room. Timer
  // and RAF callbacks share a cursor, so overlapping wakes never double-step.
  let hostTime,timer
  function advanceHost(now){
    if(hostTime==null)hostTime=now
    if(now<hostTime)return
    const elapsed=limit((now-hostTime)/1000,online?.25:.1)
    hostTime=now
    controller.look?.frame(elapsed)
    accum+=elapsed
    let ticks=[]
    while(!ended&&accum+1e-8>=STEP){
      const [a,b]=controller.sample()
      if(!seats&&changes.length){
        const change=changes.shift()
        remote=change.key
        if(change.eye)remoteEye=change.eye
      }
      const bits=a|((online?remote:b)<<8)
      const pair=seats?seats.sample(a,controller.look?.sample(0)):firstPerson?[bits,controller.look.sample(0),online?remoteEye:controller.look.sample(1)]:bits
      remote&=63
      tick(pair)
      accum-=STEP
      if(online&&ticks.push(pair)===12){send({type:'ticks',ticks});ticks=[]}
    }
    if(ticks.length)send({type:'ticks',ticks})
    if(ended)clearInterval(timer)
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
    if(waiting&&!joined){
      if(!waiting.has(me)){
        loadSince=now;waiting.add(me)
        if(me)send({type:'hotelReady',seed})
      }
      joined=me?queue.length>0:waiting.size>=size||now-loadSince>20000
      if(!joined){
        view.waiting=true
        c.save()
        c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0)
        game.draw(c,state,view)
        c.restore()
        id=requestAnimationFrame(frame)
        return
      }
      view.waiting=false
    }
    spatial?.sound(state,me)
    if(delta>0&&delta<.0079&&++fast>=6)highHz=true
    prevTime=now
    // Guests replay the host's packed input stream with a small jitter buffer.
    // Identical seeds and timesteps allow both to render at their own refresh rate.
    if(me){
      controller.look?.frame(delta)
      accum+=delta
      const [key]=controller.sample()
      if(preview)controls=unpack(key)
      const eye=controller.look?.sample(0)
      if(key!==previous||eye&&(!lastEye||eye[0]!==lastEye[0]||eye[1]!==lastEye[1]||eye[2]!==lastEye[2])){
        send({type:'input',key,eye});previous=key;lastEye=eye
      }
      // A relay delivery normally contains ~16 steps. Play them over the
      // next eighth of a second, not in a single frame on every delivery.
      const excess=queue.length-(relay?22:8)
      if(excess>0)accum+=excess>36?Math.min(24,Math.ceil(excess/8))*STEP:
        Math.min(.52,excess*.036)*delta
      while(!ended&&queue.length&&accum+1e-8>=STEP){tick(queue.shift());accum-=STEP}
      if(!queue.length)accum=Math.min(STEP*.5,accum)
      if(lane)renderLane=ended?state:lane.render(key,delta,highHz?poses:null)
      if(follow){
        const offset=state.p[me].offset
        view.position=follow(state,unpack(key),offset?[eye[0]+offset,eye[1],eye[2]]:eye,delta)
      }
    }else{
      advanceHost(now)
      if(online&&!ended&&timer==null){
        timer=setInterval(()=>{
          const time=performance.now()
          if(!paused&&!ended&&time-hostTime>=1000/60)advanceHost(time)
        },1000/60)
      }
    }
    paint(now,delta)
    if(!ended)id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  return {
    get state(){return state},
    get camera(){return view.position},
    flush(){while(me&&queue.length&&!ended)tick(queue.shift())},
    receive(m,from=1){
      if(waiting&&!me&&m.type==='hotelReady'&&m.seed===seed&&Number.isInteger(from)&&from>0&&from<size){
        waiting.add(from)
        return
      }
      if(m.type==='input'&&!me&&Number.isInteger(m.key)){
        if(paused)return
        if(seats)return seats.receive(from,m)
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
          if(seats){if(seats.valid(k))queue.push(k)}
          else if(firstPerson){
            if(Array.isArray(k)&&k.length===3&&Number.isInteger(k[0])&&validLook(k[1])&&validLook(k[2]))queue.push(k)
          }else if(Number.isInteger(k))queue.push(k&65535)
        }
      }
    },
    pause(on){
      spatial?.pause(on)
      lane?.reset();renderLane=null
      paused=on;controller.reset();seats?.reset();remote=0;previous=-1;changes.length=0
      clearInterval(timer);timer=hostTime=prevTime=undefined
      cancelAnimationFrame(id)
      if(!on&&!ended)id=requestAnimationFrame(frame)
    },
    graphics(mode){spatial?.graphics?.(mode);lastPanel=''},
    destroy(){
      clearInterval(timer)
      ended=true;controller.dispose();window.removeEventListener('resize',resize);cancelAnimationFrame(id)
      spatial?.destroy()
    }
  }
}
