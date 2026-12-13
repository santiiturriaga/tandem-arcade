import {pairLink} from './pairLink.js'
import {credentials,socket,bytes,random,hex,decoder,brokers} from './relay.js'

// One shared topic, one ordered stream per sender. A host packet carries the
// roster and acknowledgments for every guest, regardless of the party size.
const period=150, timeout=20000
const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)
function peer(base=0){
  return {seen:performance.now(),base,ack:base,next:1,buffer:new Map()}
}
export class GroupRoom{
  constructor(party,notify,receive,capacity=8){
    this.party=party;this.notify=notify;this.receive=receive
    this.capacity=Number.isInteger(capacity)?Math.max(2,Math.min(8,capacity)):8
    this.id=hex(random(12));this.arrived=Date.now()
    this.phase='opening';this.host=true;this.roster=[this.id];this.locked=false
    this.conn={relay:true};this.peers=new Map();this.departed=new Set()
    this.out=[];this.history=new Map();this.seq=0;this.version=0;this.epoch=0
    this.incoming=Promise.resolve();this.outgoing=Promise.resolve()
    this.brokerPulse=-Infinity;this.last=-Infinity;this.opened=0;this.deferUntil=0
    // Every visitor to the same link must meet on the same broker.
    this.broker=new URLSearchParams(location.hash.slice(1)).get('via')==='1'?1:0
    this.deadline=setTimeout(()=>this.fail('Could not open the party. Please reload.'),timeout)
    credentials('group-'+party).then(({key,topic})=>{
      this.key=key;this.topic=topic;this.connect()
    }).catch(()=>this.fail('Could not open the encrypted party.'))
  }
  get size(){return this.roster.length}
  get me(){return this.roster.indexOf(this.id)}
  get connected(){return !this.closed&&this.size>=2}
  get url(){
    const game=new URLSearchParams(location.hash.slice(1)).get('game')
    return location.href.split('#')[0]+'#party='+this.party+'&seats='+this.capacity+'&via='+this.broker+(game?'&game='+encodeURIComponent(game):'')
  }
  connect(){
    if(this.closed)return
    const link=this.link=socket(brokers[this.broker],this.topic,null,
      (sock,data)=>{
        this.incoming=this.incoming.then(async()=>{
          if(this.closed||sock!==this.link)return
          let msg
          try{
            const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},this.key,data.slice(12))
            msg=JSON.parse(decoder.decode(plain))
          }catch{return}
          if(!this.closed&&sock===this.link)this.handle(msg)
        }).catch(()=>this.fail('Could not read party data. Please reload.'))
      },
      sock=>{
        if(this.closed||sock!==this.link)return
        clearTimeout(this.connectionTimer);clearTimeout(this.deadline);this.deadline=null
        if(!this.opened){
          this.opened=performance.now()
          this.timer=setInterval(()=>this.poll(),75)
          this.phase='waiting';this.notify('waiting')
        }
        this.request()
      },
      sock=>{
        if(this.closed||sock!==this.link)return
        clearTimeout(this.connectionTimer)
        // Once subscribed, always rejoin the same broker. A mid-game switch
        // could strand the remaining players in a separate party.
        if(!this.deadline)this.deadline=setTimeout(()=>this.fail('The party relay disconnected. Please reload.'),timeout)
        this.retry=setTimeout(()=>this.connect(),1100)
      })
    this.connectionTimer=setTimeout(()=>link.close(),8500)
  }
  send(message){
    if(!this.connected)return
    const last=this.out.at(-1)
    if(message.type==='input'&&last?.type==='input'&&message.round===last.round&&
      message.key===last.key&&message.eye?.[2]===last.eye?.[2]){
      this.out[this.out.length-1]=message
    }else if(message.type==='ticks'&&last?.type==='ticks'&&message.round===last.round&&
      message.ticks.length+last.ticks.length<=13){
      last.ticks.push(...message.ticks)
    }else this.out.push(message)
    if(this.out.length>2048)return this.fail('Party messages are backing up. Please reload.')
    this.request()
  }
  request(){
    if(this.closed||this.wakeup||!this.link?.open&&!this.pair?.active)return
    this.wakeup=setTimeout(()=>{
      this.wakeup=null
      if(!this.closed&&(this.link.open||this.pair?.active))this.flush()
    },Math.max(0,Math.ceil(this.last+(this.pair?.active?16:period)-performance.now())))
  }
  post(message){
    const link=this.link,data=bytes(JSON.stringify({from:this.id,...message}))
    this.outgoing=this.outgoing.then(async()=>{
      if(!link.open)return
      const iv=random(12)
      const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,data)
      link.post([...iv,...new Uint8Array(encrypted)])
    }).catch(()=>this.fail('The party relay could not send data. Please reload.'))
  }
  flush(){
    const now=this.last=performance.now()
    this.ackPending=false
    const oldest=this.history.values().next().value
    if(this.pair?.active&&oldest&&now-oldest.created>1500)this.pair.stop()
    if(!this.connected&&!this.established){
      this.post({op:'join',arrived:this.arrived})
      return
    }
    const packets=[]
    if(this.out.length){
      // Keep each message intact, including short key presses and releases.
      const batch=[]
      let length=0
      while(this.out.length&&batch.length<128){
        const n=bytes(JSON.stringify(this.out[0])).length+1
        if(n>14000)return this.fail('A party message was too large.')
        if(length+n>14000)break
        length+=n;batch.push(this.out.shift())
      }
      const packet={seq:++this.seq,batch}
      this.history.set(this.seq,{packet,time:now,created:now})
      packets.push(packet)
      if(this.history.size>160)return this.fail('A player stopped responding. Please rejoin.')
      if(this.out.length)this.request()
    }
    for(const record of this.history.values()){
      if(now-record.time<650)continue
      packets.push(record.packet);record.time=now
      if(packets.length===3)break
    }
    if(this.host){
      const seats=this.roster.slice(1).map(id=>{
        const p=this.peers.get(id)
        return [id,p.base,p.next-1]
      })
      this.route({op:'host',arrived:this.arrived,seats,version:this.version,epoch:this.epoch,locked:this.locked,capacity:this.capacity,packets})
    }else{
      const to=this.roster[0]
      this.route({op:'guest',to,epoch:this.epoch,ack:this.peers.get(to).next-1,packets})
    }
  }
  route(m){
    if(!this.pair?.send(m))return this.post(m)
    // Keep the public roster discoverable for additional friends, while
    // game data uses only the direct channel. No duplicate game events.
    if(this.host&&this.link.open&&this.last-this.brokerPulse>=1800){
      this.brokerPulse=this.last
      this.post({...m,packets:[]})
    }
  }
  setPair(){
    this.pair?.close()
    this.pair=null
    this.conn.relay=true
    if(this.size!==2)return
    const partner=this.roster[1-this.me]
    const pair=this.pair=pairLink({
      host:this.host,
      signal:data=>this.send({type:'pair',partner,...data}),
      deliver:m=>{
        if(!this.closed&&this.pair===pair)this.handle({...m,from:partner})
      },
      changed:state=>{
        if(this.closed||pair!==this.pair)return
        this.conn.relay=state!=='direct'
        if(state==='relay'){
          // Re-send unconfirmed packets promptly after a failed handoff.
          for(const record of this.history.values())record.time=-Infinity
          this.request()
        }
        this.notify('link',state)
      }
    })
  }
  poll(){
    const now=performance.now()
    if(this.closed)return
    for(const [id,p] of this.peers)if(now-p.seen>timeout)this.remove(id)
    if(!this.established&&now-this.opened>1800&&now>this.deferUntil){
      this.established=true;this.request()
    }
    if(now-this.last>2000||this.ackPending&&now-this.last>360||!this.established&&now-this.last>650||
        now-this.last>600&&this.history.size)this.request()
  }
  update(roster){
    const connected=this.connected, lost=this.locked&&this.roster.some(id=>!roster.includes(id))
    this.roster=roster
    this.setPair()
    this.phase=this.connected?'connected':'waiting'
    if(lost){
      this.locked=false
      this.notify('left','A player left the party.')
    }else this.notify(connected?'roster':'connected')
  }
  reset(epoch){
    this.epoch=epoch;this.seq=0;this.out.length=0;this.history.clear()
    for(const id of this.peers.keys())this.peers.set(id,peer())
  }
  remove(id){
    if(!this.peers.has(id))return
    if(!this.host)return this.fail('The host left the party. Reopen the link to start again.')
    this.departed.add(id);this.peers.delete(id);this.version++
    if(this.locked)this.reset(this.epoch+1)
    this.prune()
    this.update(this.roster.filter(value=>value!==id))
    this.request()
  }
  prune(){
    const through=Math.min(this.seq,...Array.from(this.peers.values(),p=>p.ack))
    for(const seq of this.history.keys()){
      if(seq>through)break
      this.history.delete(seq)
    }
  }
  handle(m){
    if(!validId(m?.from)||m.from===this.id)return
    const id=m.from
    if(m.op==='join'){
      if(!this.host||this.departed.has(id)||!Number.isFinite(m.arrived))return
      // Concurrent first visitors use arrival time and a stable tie break.
      if(!this.established){
        if(m.arrived<this.arrived||m.arrived===this.arrived&&id<this.id)this.deferUntil=performance.now()+2500
        return
      }
      if(!this.locked&&this.size<this.capacity&&!this.peers.has(id)){
        this.peers.set(id,peer(this.seq));this.version++
        this.update([...this.roster,id])
      }
      this.request()
      return
    }
    if(m.op==='leave')return this.remove(id)
    let ack
    if(m.op==='host'){
      if(this.connected&&id!==this.roster[0])return
      if(!Array.isArray(m.seats)||!Number.isInteger(m.capacity)||m.capacity<2||m.capacity>8||
        m.seats.length>=m.capacity||!Number.isInteger(m.version)||!Number.isInteger(m.epoch)||
        this.connected&&(m.version<this.version||m.epoch<this.epoch))return
      const roster=[id,...m.seats.map(seat=>seat?.[0])]
      if(!roster.every(validId)||new Set(roster).size!==roster.length)return
      const seat=roster.indexOf(this.id)
      if(seat<0){
        if(this.connected)return this.fail('You lost your seat. Please rejoin.')
        if(m.locked)return this.fail('A game is already in progress. Try again when it ends.')
        if(roster.length===m.capacity)return this.fail('This party is full.')
        // A slow initial connection can outlast discovery. Resolve two
        // solo hosts deterministically, always preferring an existing group.
        if(!this.established||m.seats.length||m.arrived<this.arrived||m.arrived===this.arrived&&id<this.id){
          this.established=false;this.deferUntil=performance.now()+3000;this.request()
        }
        return
      }
      const [,base,confirmed]=m.seats[seat-1]
      if(!Number.isSafeInteger(base)||base<0)return
      const initial=!this.connected
      if(initial||m.epoch>this.epoch){
        this.reset(m.epoch)
        const host=peer();host.next=base+1
        this.peers.clear();this.peers.set(id,host)
      }
      this.established=true;this.host=false;this.capacity=m.capacity
      if(initial||m.version>this.version){
        this.version=m.version;this.update(roster);this.request()
      }
      ack=confirmed
    }else if(m.op==='guest'&&this.host&&m.to===this.id&&m.epoch===this.epoch)ack=m.ack
    else return
    const p=this.peers.get(id)
    if(!p||this.closed)return
    p.seen=performance.now()
    if(Number.isSafeInteger(ack)&&ack>p.ack&&ack<=this.seq){p.ack=ack;this.prune()}
    if(!Array.isArray(m.packets)||!m.packets.length)return
    for(const packet of m.packets){
      const n=packet?.seq
      if(Number.isSafeInteger(n)&&n>=p.next&&n<p.next+160&&Array.isArray(packet.batch))p.buffer.set(n,packet.batch)
    }
    while(p.buffer.has(p.next)){
      const batch=p.buffer.get(p.next);p.buffer.delete(p.next++)
      for(const msg of batch){
        if(this.closed||typeof msg?.type!=='string')continue
        if(msg.type==='pair'){
          if(msg.partner===this.id)this.pair?.receive(msg)
        }else this.receive(msg,this.roster.indexOf(id))
      }
    }
    // Idle guests can acknowledge several tick batches at once. Any input
    // sent in the meantime carries the same acknowledgment immediately.
    if(this.host)this.request()
    else this.ackPending=true
  }
  fail(message){
    if(this.closed)return
    this.close();this.notify('error',message)
  }
  close(){
    if(this.closed)return
    this.closed=true;this.pair?.close()
    clearTimeout(this.retry);clearTimeout(this.deadline);clearTimeout(this.wakeup)
    clearTimeout(this.connectionTimer);clearInterval(this.timer)
    if(this.link?.open)this.post({op:'leave'})
    this.outgoing.finally(()=>this.link?.close())
  }
}
