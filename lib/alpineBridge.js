const prefix='alpine-descent/santiiturriaga/v1/live/'
const broker='wss://broker.emqx.io:8084/mqtt'
const topics=['','name/','gear/','kit/','patrol/','winch/']
const limits=[560,100,11,152,72,200]
const encoder=new TextEncoder()

// A row belongs to one seat and one mountain. Leave pose decoding, interpolation,
// equipment and patrol interactions to Alpine's own multiplayer client.
function valid(row,size){
  return Array.isArray(row)&&row.length===9&&Number.isInteger(row[0])&&row[0]>=0&&row[0]<size&&
    typeof row[1]==='string'&&/^[a-z0-9-]{1,48}$/.test(row[1])&&
    typeof row[2]==='string'&&/^[a-f0-9]{16}$/.test(row[2])&&
    limits.every((limit,i)=>row[i+3]==null||typeof row[i+3]==='string'&&row[i+3].length<=limit)&&
    encoder.encode(JSON.stringify(row)).length<=1500
}

export function installAlpine(frame,{me,size,send,signal}){
  let local,listener,timer,stopped=false
  const pending=new Map(),members=new Map(),solo=size===1

  // Coalesce even during a busy descent. Guests can only report their own
  // seat. The host forwards updates to the other guests, including when
  // the host is on a different mountain or still loading.
  function queue(row){
    if(stopped)return
    const [seat,mountain,id]=row,prev=pending.get(seat)
    if(prev&&prev[1]===mountain&&prev[2]===id){
      for(let i=3;i<row.length;i++)if(row[i]!=null)prev[i]=row[i]
    }else pending.set(seat,row.slice())
    timer??=setTimeout(()=>{
      timer=null
      const rows=[...pending.values()]
      pending.clear()
      if(!stopped)send(rows)
    },170)
  }
  function receive(rows,from){
    if(stopped||!Array.isArray(rows)||rows.length>size||
      !Number.isInteger(from)||from<0||from>=size||(me?from!==0:!from||rows.length!==1))return
    const seen=new Set()
    for(const row of rows){
      if(!valid(row,size))continue
      const [seat,mountain,id,pose]=row
      if(seat===me||(!me&&seat!==from)||seen.has(seat)||local?.id===id)continue
      seen.add(seat)
      if([...members].some(([other,peer])=>other!==seat&&peer.id===id))continue
      const prev=members.get(seat)
      if(prev&&(prev.id!==id||prev.mountain!==mountain)&&local?.mountain===prev.mountain)
        listener?.(prefix+prev.mountain+'/'+prev.id,'')
      if(pose==='')members.delete(seat)
      else members.set(seat,{mountain,id})
      if(!me&&size>2)queue(row)
      if(local?.mountain!==mountain||!listener)continue
      for(let i=0;i<topics.length;i++)if(row[i+3]!=null)
        listener(prefix+mountain+'/'+topics[i]+id,row[i+3])
    }
  }
  function connect(mountain,id){
    const handlers={},root=prefix+mountain+'/'
    const session=local={mountain,id}
    const paths=topics.map(topic=>root+topic+id)
    const client={
      connected:true,
      on(type,fn){handlers[type]=fn;return client},
      subscribe(_,options,ready){listener=handlers.message;ready()},
      publish(path,value){
        const index=paths.indexOf(path)
        if(index<0||local!==session)return
        const row=[me,mountain,id,null,null,null,null,null,null]
        row[3+index]=value
        if(valid(row,size))queue(row)
      },
      end(){
        client.connected=false
        if(local===session)local=listener=null
      }
    }
    queueMicrotask(()=>{if(!stopped&&local===session)handlers.connect()})
    return client
  }
  function attach(){
    local=listener=null
    const doc=frame.contentDocument,w=frame.contentWindow
    if(!doc||w.location.origin!==location.origin||!w.location.pathname.startsWith('/alpine/'))return
    // Fail closed even if Alpine changes the vendor module or it fails to
    // load. This guard only affects the resort iframe's public ski broker.
    w.WebSocket=new Proxy(w.WebSocket,{
      construct(target,args){
        if(String(args[0])===broker)throw new Error('Public Alpine multiplayer is disabled in a Tandem party')
        return Reflect.construct(target,args)
      }
    })
    // A private session must not change the standalone game's solo setting.
    const storage=w.Storage.prototype,{getItem,setItem}=storage
    storage.getItem=function(key){return key==='alpine.multiplayer'?(solo?'off':'on'):getItem.call(this,key)}
    storage.setItem=function(key,value){if(key!=='alpine.multiplayer')setItem.call(this,key,value)}
    const invite=doc.getElementById('lobby-invite'),legend=doc.querySelector('#mountain-lobby legend')
    if(invite)invite.hidden=true
    if(legend)legend.textContent=solo?'Solo run':'Private Tandem party'
    if(solo){
      const toggle=doc.getElementById('lobby-toggle')
      if(toggle)toggle.disabled=true
      return
    }
    function unavailable(){
      if(legend)legend.textContent='Private multiplayer unavailable'
    }
    // Import in the iframe's module realm before the first drop-in. Alpine
    // lazily imports this same instance of MQTT.js for each new connection.
    doc.addEventListener('tandem-alpine',({detail:mqtt})=>{
      const original=mqtt.connect
      mqtt.default.connect=function(url,options){
        const topic=options?.will?.topic
        if(url!==broker||!topic?.startsWith(prefix))return original.apply(this,arguments)
        const [mountain,id]=topic.slice(prefix.length).split('/')
        return connect(mountain,id)
      }
      if(mqtt.connect===original)unavailable()
    },{once:true})
    const script=doc.createElement('script')
    script.type='module'
    script.textContent="import mqtt from '/alpine/vendor/mqtt.esm.js'; document.dispatchEvent(new CustomEvent('tandem-alpine',{detail:mqtt}))"
    script.onerror=unavailable
    doc.head.append(script)
  }
  function destroy(){
    stopped=true
    clearTimeout(timer)
    frame.removeEventListener('load',attach)
    pending.clear()
    members.clear()
    local=listener=null
  }
  frame.addEventListener('load',attach,{signal})
  signal.addEventListener('abort',destroy,{once:true})
  attach()
  return {receive,destroy}
}
