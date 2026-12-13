// Crown exposes a small text transport to its WASM game. Keep its menu, save
// slots and simulation intact, and use the existing ordered two-player party.
const encoder=new TextEncoder()
const snapshotLimit=196608, inputLimit=8192
const packetLimit=12800
const roomCode=/^[A-Z0-9]{10}$/i

export function installCrown(frame,{me,size,send,signal}){
  const w=frame.contentWindow
  if(!frame.contentDocument||size!==2||(me!==0&&me!==1)||signal.aborted||
    !['twOpen','twClose','twSend','twEvent'].every(k=>typeof w[k]==='function'))return null

  const host=me===0, maxOut=host?snapshotLimit:inputLimit, maxIn=host?inputLimit:snapshotLimit
  const original={twOpen:w.twOpen,twSend:w.twSend,twClose:w.twClose}
  let code='',connected=false,timer,latest='',remaining='',partial=''
  function close(){
    clearTimeout(timer)
    timer=undefined
    latest=remaining=partial=code=''
    connected=false
  }
  w.twClose=()=>{
    if(code)send({kind:'closed',code})
    close()
  }
  w.twOpen=(hosting,value)=>{
    w.twClose()
    if(hosting!==host||typeof value!=='string'||!roomCode.test(value)){
      w.twEvent(host?'error:Host a realm for your Tandem party.':'error:Join the host’s realm from Tandem.')
      return
    }
    code=value.toUpperCase()
    if(host)w.twEvent('ready')
    send({kind:host?'invite':'join',code})
  }

  // Crown sends complete, already-compressed snapshots and current inputs.
  // Finish any split packet, then take only the newest pending game update.
  // Leave space in the relay's 14,000-byte batch for the party envelope.
  function flush(){
    timer=undefined
    if(!connected||(!remaining&&!latest))return
    if(!remaining){remaining=latest;latest=''}
    let part=remaining.slice(0,packetLimit)
    let bytes=encoder.encode(JSON.stringify(part)).length
    while(bytes>packetLimit+2){
      let end=Math.floor(part.length/2)
      if(/[\uD800-\uDBFF]/.test(part[end-1]))end--
      part=part.slice(0,end)
      bytes=encoder.encode(JSON.stringify(part)).length
    }
    remaining=remaining.slice(part.length)
    send({kind:'frame',code,part,more:!!remaining})
    // Budget at most two small snapshots or one large fragment per 150 ms.
    const delay=(remaining||bytes>6400)?160:host?80:Math.max(24,Math.ceil(bytes/80))
    timer=setTimeout(flush,delay)
  }
  w.twSend=value=>{
    if(!connected||typeof value!=='string'||!value||value.length>maxOut||encoder.encode(value).length>maxOut)return
    latest=value
    if(timer===undefined)flush()
  }
  signal.addEventListener('abort',()=>{
    close()
    if(frame.contentDocument)Object.assign(w,original)
  },{once:true})

  function receive(data,from){
    if(signal.aborted||from!==1-me||!code||data?.code!==code)return
    if(data.kind==='closed'){
      close()
      w.twEvent('closed')
    }else if(!connected&&data.kind===(host?'join':'accept')){
      connected=true
      if(host)send({kind:'accept',code})
      w.twEvent('connected')
    }else if(connected&&data.kind==='frame'){
      const {part,more}=data
      if(typeof part!=='string'||!part||part.length>packetLimit||typeof more!=='boolean'||
        partial.length+part.length>maxIn){
        w.twClose()
        w.twEvent('error:Invalid game message.')
        return
      }
      partial+=part
      if(!more){
        if(encoder.encode(partial).length<=maxIn)w.twEvent('data:'+partial)
        partial=''
      }
    }
  }
  return {receive}
}
