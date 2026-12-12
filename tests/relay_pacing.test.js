import test from 'node:test'
import assert from 'node:assert/strict'
import {runArcade} from '../lib/engine.js'

const noop=()=>{}
function withRelay(me,game,check){
  const saved={window:globalThis.window,devicePixelRatio:globalThis.devicePixelRatio,
    requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame}
  let frame,engine
  globalThis.window=new EventTarget()
  globalThis.devicePixelRatio=1
  globalThis.requestAnimationFrame=fn=>{frame=fn;return 1}
  globalThis.cancelAnimationFrame=noop
  const canvas=Object.assign(new EventTarget(),{clientWidth:1280,
    getContext:()=>({setTransform:noop,save:noop,restore:noop})})
  const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
  try{
    engine=runArcade({game,mode:'online',me,relay:true,seed:1,send:noop,finish:noop,canvas,touch,scoreEl:{},fpsEl:{}})
    check(engine,now=>frame(now))
  }finally{
    engine?.destroy()
    Object.assign(globalThis,saved)
  }
}

for(const hz of [60,120])test(`relay guest spreads tick batches across ${hz} Hz frames`,()=>{
  const draws=[],taps=[],expected=[]
  const game={
    meta:{id:'test'},create:()=>({x:0,t:0,score:0}),
    update(s,[host,guest],dt){
      s.x+=host.x
      s.t+=dt
      if(guest.y||guest.ap)taps.push([s.x,guest.y,guest.ap])
    },
    draw(c,s){draws.push(s.x)}
  }
  withRelay(1,game,(engine,frame)=>{
    // The broker sends a batch every ~128 ms. Its several messages arrive
    // together, each carrying at most 13 ticks. Vary delivery by a few ms.
    const jitter=[0,8,-6,5,-2]
    let sent=0,packet=1
    for(let i=0;i<hz*10;i++){
      const now=i*1000/hz
      if(now>=packet*128+jitter[packet%jitter.length]){
        const end=Math.floor(packet++*128*120/1000)
        const ticks=[]
        while(sent<end){
          // A one-tick Down + action tap must survive replay at its exact index.
          const tap=++sent%37===0
          if(tap)expected.push([sent,1,true])
          ticks.push(2|((tap?(8|64):0)<<8))
        }
        while(ticks.length)engine.receive({type:'ticks',ticks:ticks.splice(0,12)})
      }
      frame(now)
    }
    // Ignore startup and allow occasional jitter correction.
    const steps=draws.slice(hz).map((x,i)=>x-draws[i+hz-1])
    const steady=steps.filter(n=>n===120/hz).length
    assert.ok(steady>=steps.length*.85,`only ${steady}/${steps.length} frames advanced at normal speed`)
    assert.ok(Math.max(...steps)<=120/hz+4,'a packet caused a visible jump')
    assert.ok(sent-engine.state.x<=40,'guest fell behind the stream')
    engine.flush()
    assert.equal(engine.state.x,sent)
    assert.deepEqual(taps,expected)
  })
})

test('host preserves a guest Down tap released before the next frame',()=>{
  const directions=[]
  const game={
    meta:{id:'test'},create:()=>({t:0,score:0}),
    update(s,[,guest]){directions.push(guest.y)},
    draw:noop
  }
  withRelay(0,game,(engine,frame)=>{
    frame(0)
    engine.receive({type:'input',key:8})
    engine.receive({type:'input',key:0})
    frame(1000/60)
    frame(2000/60)
    assert.deepEqual(directions,[1,0,0,0])
  })
})
