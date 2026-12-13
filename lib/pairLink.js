// A group starts on its existing encrypted transport. When the same two
// players both opt in, use that ordered stream to negotiate a data channel.
// The GroupRoom sequence numbers survive the switch in either direction.
export function pairLink({host,signal,deliver,changed}){
  let peer,channel,timeout,local=false,remote=false,state='relay',closed=false
  const supported=typeof RTCPeerConnection==='function'&&!new URLSearchParams(location.search).has('relay')
  function status(next){
    if(state===next)return
    state=next
    changed(next)
  }
  function clear(){
    const pc=peer
    peer=channel=null
    clearTimeout(timeout)
    pc?.close()
  }
  function stop(notify=true){
    if(closed)return
    clear()
    const tell=remote||local
    local=remote=false
    if(notify&&tell)signal({kind:'cancel'})
    status('relay')
  }
  function attach(dc,pc){
    if(peer!==pc||channel||dc.label!=='tandem')return dc.close()
    channel=dc
    dc.onopen=()=>{
      if(pc!==peer)return
      clearTimeout(timeout)
      status('direct')
    }
    dc.onclose=dc.onerror=()=>{if(peer===pc)stop()}
    dc.onmessage=e=>{
      if(pc!==peer||typeof e.data!=='string'||e.data.length>50000)return
      let m
      try{m=JSON.parse(e.data)}catch{return}
      if(m?.op===(host?'guest':'host'))deliver(m)
    }
  }
  async function start(){
    if(peer||!local||!remote||closed)return
    status('connecting')
    let pc
    try{
      pc=peer=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
      timeout=setTimeout(()=>{if(peer===pc)stop()},12000)
      pc.onconnectionstatechange=()=>{
        if(peer===pc&&['disconnected','closed','failed'].includes(pc.connectionState))stop()
      }
      // Send the whole description through the same reliable broker path.
      // One exchange also keeps candidate bursts out of the game stream.
      pc.onicegatheringstatechange=()=>{
        if(peer!==pc||pc.iceGatheringState!=='complete')return
        const {type,sdp}=pc.localDescription
        if(!sdp||sdp.length>10500)return stop()
        signal({kind:type,sdp})
      }
      if(host){
        attach(pc.createDataChannel('tandem',{ordered:true}),pc)
        await pc.setLocalDescription(await pc.createOffer())
      }else pc.ondatachannel=e=>attach(e.channel,pc)
    }catch{if(!pc||peer===pc)stop()}
  }
  async function receive(m){
    if(closed||!supported)return
    if(m.kind==='cancel'){stop(false);return}
    if(m.kind==='ready'){
      remote=true
      if(local)start()
      else status('invited')
      return
    }
    const pc=peer
    if(!pc||!local||!remote||m.kind!==(host?'answer':'offer')||
       typeof m.sdp!=='string'||m.sdp.length>10500||pc.remoteDescription)return
    try{
      await pc.setRemoteDescription({type:m.kind,sdp:m.sdp})
      if(!host&&pc===peer)await pc.setLocalDescription(await pc.createAnswer())
    }catch{if(pc===peer)stop()}
  }
  return {
    get state(){return state},
    get supported(){return supported},
    get active(){return state==='direct'&&channel?.readyState==='open'},
    enable(){
      if(closed||local||!supported)return
      local=true
      signal({kind:'ready'})
      if(remote)start()
      else status('waiting')
    },
    send(m){
      if(!this.active)return false
      try{
        if(channel.bufferedAmount<128000){
          channel.send(JSON.stringify(m))
          return true
        }
      }catch{/* Resume on the broker using the same sequence numbers. */}
      stop()
      return false
    },
    receive,stop,
    close(){closed=true;clear()}
  }
}
