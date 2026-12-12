import test from 'node:test'
import assert from 'node:assert/strict'
import {runArcade} from '../lib/engine.js'
import {roomCode} from '../lib/code.js'
import {bindInputs} from '../lib/input.js'

test('rapid menu directions separate repeated taps and release all keys',()=>{
  const saved={window:globalThis.window,document:globalThis.document}
  globalThis.window=new EventTarget()
  globalThis.document=new EventTarget()
  const input=bindInputs(new EventTarget(),Object.assign(new EventTarget(),{querySelectorAll:()=>[]}),false,()=>true,()=>false)
  const press=code=>{
    for(const name of ['keydown','keyup'])window.dispatchEvent(Object.assign(new Event(name),{code}))
  }
  try{
    press('KeyD')
    assert.equal(input.sample()[0],2)
    press('KeyD');press('KeyW');press('Space')
    assert.deepEqual([input.sample()[0],input.sample()[0],input.sample()[0]],[0,6|64,0])
    press('ShiftLeft')
    assert.equal(input.sample()[0],128)
    assert.equal(input.sample()[0],0)
  }finally{
    input.dispose()
    Object.assign(globalThis,saved)
  }
})

test('friend links and codes are interchangeable',()=>{
  assert.equal(roomCode('https://example.test/arcade/#room=P5KW7NU'),'P5KW7NU')
  assert.equal(roomCode(' p5kw-7nu '),'P5KW7NU')
  assert.equal(roomCode('<bad>'),'')
})

test('guest preserves delayed tick packets and interpolates on 240 Hz frames',()=>{
  const saved={window:globalThis.window,devicePixelRatio:globalThis.devicePixelRatio,
    requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame}
  const frames=[]
  const game={
    meta:{id:'test'},create:()=>({x:0,y:0,t:0,score:0}),
    update(s,[a,b],dt){s.x+=a.x*240.5*dt;s.y+=b.y*115.5*dt;s.t+=dt;s.score++},
    draw(c,s){frames.push(s.x)}
  }
  const noop=()=>{}
  let callback
  globalThis.window=new EventTarget()
  globalThis.devicePixelRatio=1
  globalThis.requestAnimationFrame=f=>{callback=f;return 42}
  globalThis.cancelAnimationFrame=noop
  const canvas=Object.assign(new EventTarget(),{clientWidth:1280,getContext:()=>({setTransform:noop,save:noop,restore:noop})})
  const touch=Object.assign(new EventTarget(),{querySelectorAll:()=>[]})
  let engine
  try{
    engine=runArcade({game,seed:120,mode:'online',me:1,send:noop,finish:noop,canvas,touch,scoreEl:{},fpsEl:{}})
    for(let i=0;i<40;i++)engine.receive({type:'ticks',ticks:new Array(10).fill(2|(8<<8))})
    for(let n=0;n<63;n++)callback(1000+n*1000/240)
    engine.flush()
    assert.equal(engine.state.score,400)
    for(let n=63;n<163;n++){
      if(n%2===0)engine.receive({type:'ticks',ticks:[2|(8<<8)]})
      callback(1000+n*1000/240)
    }
    engine.flush()
    assert.equal(engine.state.score,450)
    assert.ok(Math.abs(engine.state.x-450*240.5/120)<.00001)
    assert.ok(Math.abs(engine.state.y-450*115.5/120)<.00001)
    engine.destroy()
    frames.length=0
    engine=runArcade({game,seed:120,mode:'online',me:0,send:noop,finish:noop,canvas,touch,scoreEl:{},fpsEl:{}})
    window.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyD'}))
    for(let n=0;n<50;n++)callback(1000+n*1000/240)
    assert.equal(new Set(frames.slice(12)).size,38)
    assert.equal(engine.state.score,24)
  }finally{
    engine?.destroy();Object.assign(globalThis,saved)
  }
})
