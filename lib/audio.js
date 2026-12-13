// A small synthesizer. Each patch uses [voice, start Hz, end Hz, length, level, offset].
const patches={
  sand:[['noise',1430,310,.29,.11,0],['noise',850,158,.18,.11,.13]],
  hoof:[['noise',1230,250,.068,.29,0],['sine',153,54,.12,.19,0],['noise',2280,173,.043,.095,.061]],
  swell:[['noise',260,2450,.24,.092,0],['noise',480,2140,.19,.044,.16]],
  breakers:[['noise',610,211,.98,.29,.03],['sine',64,29,1.15,.17,.04],['noise',2170,625,.87,.12,.35],['noise',1565,147,1.4,.12,.69]],
  tune:[['triangle',220,440,.24,.095,0],['sine',660,660,.39,.049,.11]],
  static:[['noise',1090,6300,.18,.121,0]],
  type:[['noise',4300,1220,.038,.19,0],['triangle',298,93,.071,.17,0],['noise',1970,600,.049,.11,.051]],
  leaf:[['noise',4200,570,.18,.056,0],['noise',700,3100,.12,.037,.065],['sine',133,68,.11,.058,.131]],
  ping:[['sine',523,523,.26,.17,0],['sine',784,784,.43,.12,.11]],
  foot:[['noise',510,113,.16,.16,0],['sine',101,47,.12,.1,.016]],
  kick:[['sine',168,43,.19,.38,0],['noise',1900,350,.018,.17,0]],
  snare:[['triangle',238,113,.122,.2,0],['noise',8000,1200,.144,.21,0]],
  hat:[['noise',12500,8500,.051,.085,0]],
  bass:[['sine',110,110,.25,.31,0],['triangle',220,220,.15,.066,0]],
  keys:[['sine',220,220,.34,.19,0],['triangle',442,440,.14,.071,0],['sine',659,660,.09,.042,.004]],
  lead:[['triangle',442,440,.28,.19,0],['sawtooth',438,440,.11,.03,0]],
  pop:[['sine',510,230,.105,.21,0]],
  gem:[['sine',784,792,.18,.16,0],['sine',1175,1188,.28,.11,.055]],
  hit:[['triangle',180,39,.16,.22,0],['noise',2360,290,.12,.11,0]],
  jump:[['triangle',240,720,.16,.13,0]],
  laser:[['sawtooth',930,150,.105,.04,0],['sine',700,80,.095,.12,0]],
  boom:[['noise',1250,86,.47,.24,0],['sine',125,26,.44,.26,0]],
  win:[...([523,659,784,1046].map((f,i)=>['triangle',f,f,.52,.14,i*.105]))],
  dash:[['noise',600,4100,.115,.08,0],['triangle',465,120,.12,.085,.03]],
  bell:[['sine',659,659,.64,.16,0],['sine',1319,1319,.5,.055,.005]],
  splash:[['noise',4800,520,.32,.13,0],['sine',317,800,.13,.057,.045],['sine',400,930,.1,.054,.1]],
  tick:[['sine',980,820,.056,.09,0]],hum:[['sine',88,110,.54,.15,0],['sine',132,165,.56,.07,0]]
}
let ctx,master,noise,muted=false
export function music(factory){
  return ctx&&master?factory(ctx,master):null
}
const prev=new Map()
export function unlock(){
  if(!ctx)try{
    ctx=new AudioContext({latencyHint:'interactive'})
    master=ctx.createGain();master.gain.value=muted?0:.69
    const limiter=ctx.createDynamicsCompressor()
    master.connect(limiter).connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }catch{return}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function silence(on){
  muted=on
  if(master)master.gain.setTargetAtTime(muted?0:.69,ctx.currentTime,.02)
}
export function fx(name='pop',pitch=1,level=1){
  if(!ctx||muted||ctx.state!=='running'||level<=0)return
  const now=ctx.currentTime
  if(now-(prev.get(name)??-1)<.024)return
  prev.set(name,now)
  pitch=Math.max(.2,Math.min(5,pitch||1))
  for(const [type,f0,f1,dur,vol,delta] of patches[name]||patches.pop){
    const t=now+delta,amp=ctx.createGain()
    let src,voice
    if(type==='noise'){
      src=ctx.createBufferSource();src.buffer=noise
      voice=ctx.createBiquadFilter();voice.type='lowpass';src.connect(voice)
    }else{
      src=voice=ctx.createOscillator();src.type=type
    }
    voice.frequency.setValueAtTime(f0*pitch,t)
    voice.frequency.exponentialRampToValueAtTime(f1*pitch,t+dur)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*Math.min(1.4,level)),t+.005)
    amp.gain.exponentialRampToValueAtTime(.0001,t+dur)
    voice.connect(amp).connect(master);src.start(t);src.stop(t+dur+.01)
  }
}
