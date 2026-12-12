// A two-seat fallback for networks that cannot establish a WebRTC channel.
// The shared brokers only see a derived topic, random IVs and sealed packets.
const brokers=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
const encoder=new TextEncoder(),decoder=new TextDecoder()
const bytes=s=>encoder.encode(s)
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')
const word=n=>[n>>8,n&255]
export {credentials,socket,bytes,random,hex,decoder,brokers}
const field=s=>{const data=bytes(s);return [...word(data.length),...data]}
function packet(type,body=[]){
  const head=[type]
  let n=body.length
  do{head.push(n%128+(n>=128?128:0));n=Math.floor(n/128)}while(n)
  return Uint8Array.of(...head,...body)
}
async function credentials(code){
  const pass=await crypto.subtle.importKey('raw',bytes(code),'PBKDF2',false,['deriveBits'])
  const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes('tandem-live-1'),iterations:110000,hash:'SHA-256'},pass,384))
  return {topic:'tandem/1/'+hex(b.slice(0,16)),key:await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])}
}
function socket(url,topic,host,received,opened,lost){
  const ws=new WebSocket(url,'mqtt')
  ws.binaryType='arraybuffer'
  const tx=topic+(host==null?'/party':host?'/a':'/b'),rx=topic+(host==null?'/party':host?'/b':'/a')
  const write=(type,payload)=>{if(ws.readyState===1)ws.send(packet(type,payload))}
  let rest=new Uint8Array(),ping,ready=false
  const link={
    get open(){return ready&&ws.readyState===1},
    post(b){if(link.open)write(48,[...field(tx),...b])},
    close(){ready=false;clearInterval(ping);ws.close()}
  }
  ws.onopen=()=>write(16,[...field('MQTT'),4,2,0,40,...field('ta-'+hex(random(9)))])
  ws.onclose=()=>{ready=false;clearInterval(ping);lost(link)}
  ws.onmessage=e=>{
    const add=new Uint8Array(e.data)
    if(!add.length||add.length+rest.length>131072)return link.close()
    let buf=add
    if(rest.length){buf=new Uint8Array(rest.length+add.length);buf.set(rest);buf.set(add,rest.length)}
    let i=0
    while(i<buf.length){
      const at=i,type=buf[i++];let n=0,m=1,d
      do{
        if(i===buf.length){rest=buf.slice(at);return}
        d=buf[i++];n+=(d&127)*m;m*=128
        if(m>268435456)return link.close()
      }while(d&128)
      if(i+n>buf.length){rest=buf.slice(at);return}
      const p=buf.subarray(i,i+n);i+=n
      if(type===32&&p[1]===0)write(130,[0,1,...field(rx),0])
      else if(type===144&&p[2]===0){
        ready=true;ping=setInterval(()=>write(192),18000)
        opened(link)
      }else if(type===48&&p.length>31&&p.length<50000){
        const off=2+p[0]*256+p[1]
        if(decoder.decode(p.subarray(2,off))===rx)received(link,p.slice(off))
      }
    }
    rest=new Uint8Array()
  }
  return link
}
export function bridge(room){
  const host=room.host,me=hex(random(12)),party=room.party,arrived=Date.now()
  let dead=false,other,selected,key,timer,seq=0,next=1,sendQ=[],chain=Promise.resolve(),incoming=Promise.resolve()
  const sockets=[],sent=new Map(),buffer=new Map()
  function post(link,msg,to=other){
    const data=bytes(JSON.stringify({from:me,to,...msg}))
    chain=chain.then(async()=>{
      if(dead||!link.open)return
      const iv=random(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data)
      link.post([...iv,...new Uint8Array(cipher)])
    }).catch(()=>{})
  }
  let lastFlush=0,lastRetry=0,lastAck=0,wakeup
  const remote={
    relay:true,get open(){return !!selected?.open&&!dead},
    send(m){
      sendQ.push(m)
      if(!wakeup)flush()
    },
    close(){stop(true)}
  }
  function flush(){
    if(!selected||dead||!sendQ.length)return
    const now=performance.now()
    const delay=125-(now-lastFlush)
    if(delay>0){
      wakeup=setTimeout(()=>{wakeup=null;flush()},Math.ceil(delay))
      return
    }
    lastFlush=now
    // Keep under the shared broker's publish budget. Coalesce simulation
    // steps, preserving their order and all button edges across slow frames.
    const batch=[]
    for(const value of sendQ.splice(0,96)){
      const prev=batch.at(-1)
      if(value.type==='ticks'&&prev?.type==='ticks'&&prev.ticks.length+value.ticks.length<=13){
        prev.ticks.push(...value.ticks)
      }else if(value.type==='input'&&prev?.type==='input'&&value.key===prev.key&&value.eye?.[2]===prev.eye?.[2]){
        batch[batch.length-1]=value
      }else batch.push(value)
    }
    const msg={op:'data',seq:++seq,batch,ack:next-1}
    const oldest=sent.values().next().value
    sent.set(seq,msg)
    // A rolling duplicate covers single packet loss. After a delay, include
    // the oldest unconfirmed packet so a longer gap can repair itself.
    const prior=oldest&&seq-oldest.seq>10?oldest:sent.get(seq-1)
    post(selected,prior?{...msg,prior}:msg)
    if(sent.size>350)room.drop(remote,'The relay stopped responding. Please rejoin.')
    else if(sendQ.length)flush()
  }
  function stop(tell=false){
    if(dead)return
    clearInterval(timer);clearTimeout(wakeup)
    if(tell&&selected?.open){
      post(selected,{op:'leave'})
      chain.finally(()=>sockets.forEach(sock=>sock.close()))
    }else sockets.forEach(sock=>sock.close())
    if(tell)setTimeout(()=>{dead=true},100)
    else dead=true
  }
  function choose(sock,id){
    selected=sock;other=id
    for(const candidate of sockets)if(candidate!==sock)candidate.close()
  }
  function handle(sock,m){
    if(dead||room.closed||!m||m.from===me||typeof m.from!=='string'||m.from.length!==24||m.to&&m.to!==me)return
    if(party&&m.op==='knock'){
      if(selected){
        if(m.from!==other)post(sock,{op:'full'},m.from)
        else if(room.host)post(sock,{op:'welcome'})
        return
      }
      if(m.time< arrived||m.time===arrived&&m.from<me){
        // Let the earlier visitor host even when they only just subscribed.
        if(!m.reply)post(sock,{op:'knock',time:arrived,reply:true},m.from)
        return
      }
      room.host=true
      choose(sock,m.from)
      post(sock,{op:'welcome'})
      room.admit(remote)
      return
    }
    if(m.op==='knock'&&host){
      if(!selected&&!room.connected){
        choose(sock,m.from)
        post(sock,{op:'welcome'})
        room.admit(remote)
      }else if(m.from===other&&sock===selected)post(sock,{op:'welcome'})
      else post(sock,{op:'full'},m.from)
      return
    }
    if(m.op==='full'&&(!host||party)&&!selected)return room.fail('This room already has two players.')
    if(m.op==='welcome'&&(!host||party)&&!selected&&!room.connected){
      room.host=false
      choose(sock,m.from);room.admit(remote);return
    }
    if(m.from!==other||selected!==sock||room.conn!==remote)return
    if(m.op==='leave')return room.drop(remote,'Your friend left the room.')
    if(Number.isInteger(m.ack))for(const id of sent.keys())if(id<=m.ack)sent.delete(id)
    if(m.op==='retry'&&sent.has(m.want)&&performance.now()-lastRetry>300){lastRetry=performance.now();post(sock,sent.get(m.want))}
    if(m.op!=='data'||!Array.isArray(m.batch)||!Number.isInteger(m.seq)||m.seq<next||m.seq>next+350)return
    buffer.set(m.seq,m.batch)
    if(m.prior?.seq===next&&Array.isArray(m.prior.batch))buffer.set(next,m.prior.batch)
    if(m.seq>next&&!buffer.has(next)&&performance.now()-lastRetry>330){
      lastRetry=performance.now();post(sock,{op:'retry',want:next,ack:next-1})
    }
    while(buffer.has(next)){
      const batch=buffer.get(next);buffer.delete(next++)
      room.last=performance.now()
      for(const msg of batch)if(msg&&typeof msg.type==='string'&&msg.type!=='ping')room.receive(msg)
    }
  }
  const receive=(sock,data)=>{
    incoming=incoming.then(async()=>{
      if(dead)return
      const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
      handle(sock,JSON.parse(decoder.decode(decoded)))
    }).catch(()=>{})
  }
  credentials(party||room.code).then(creds=>{
    if(dead)return
    key=creds.key
    const connect=i=>{
      if(dead||selected||room.closed)return
      const sock=socket(brokers[i],creds.topic,party?null:host,receive,
        link=>{if(host||party)room.waiting();if(!host||party)post(link,{op:'knock',time:arrived})},
        link=>{
          if(dead||room.closed)return
          if(link===selected)room.drop(remote,'The relay disconnected. Please rejoin.')
          else if(!selected)setTimeout(()=>connect(i),2800)
        })
      sockets.push(sock)
    }
    connect(0);setTimeout(()=>connect(1),1400)
    let last=0
    timer=setInterval(()=>{
      if(dead)return
      const t=performance.now()
      if(t-last>850){
        last=t
        if((!host||party)&&!selected)for(const sock of sockets)if(sock.open)post(sock,{op:'knock',time:arrived})
        if(selected&&room.conn===remote&&t-lastFlush>420&&next>1){
          const latest=sent.get(seq)
          if(latest&&t-lastFlush>1500)post(selected,{...latest,ack:next-1})
          else if(lastAck!==next-1){lastAck=next-1;post(selected,{op:'ack',ack:lastAck})}
        }
      }
    },180)
  }).catch(()=>{})
  return {close:()=>stop(false)}
}
