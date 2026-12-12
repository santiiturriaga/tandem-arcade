import {Peer} from 'peerjs'
import {newCode} from './code.js'
import {bridge} from './relay.js'
export {roomCode} from './code.js'
const prefix='tandem-coop-v2-'
export class Room{
  constructor(code,notify,receive,party=null){
    this.party=party
    this.host=!code;this.code=code||newCode()
    this.phase='opening';this.notify=notify;this.receive=receive
    this.timer=setTimeout(()=>this.fail(this.host?'Could not open a room. Please retry.':'Room not found. Ask the host to refresh and send a new invite.'),24000)
    this.forced=!!party||new URLSearchParams(location.search).has('relay')
    if(this.forced||!window.RTCPeerConnection){this.fallback();return}
    this.backup=setTimeout(()=>this.fallback(),this.host?550:3200)
    try{
      const peer=this.peer=new Peer(this.host?prefix+this.code:undefined,{debug:0})
      peer.on('error',()=>{if(!this.connected)this.fallback()})
      peer.on('disconnected',()=>{
        if(this.closed||peer.destroyed)return
        try{peer.reconnect()}catch{this.fallback()}
      })
      peer.on('connection',link=>{
        if(!this.host||this.conn||this.pending){
          link.on('open',()=>{link.send({type:'full'});setTimeout(()=>link.close(),350)})
        }else this.attach(link)
      })
      peer.on('open',()=>{
        if(this.closed||this.connected)return
        if(this.host)this.waiting()
        else if(!this.bridge&&!this.pending)this.attach(peer.connect(prefix+this.code,{reliable:true,serialization:'json'}))
      })
    }catch{this.fallback()}
  }
  waiting(){
    if(this.closed||!this.host||this.phase!=='opening')return
    clearTimeout(this.timer);this.phase='waiting';this.notify('waiting')
  }
  fallback(){
    if(this.closed||this.connected||this.bridge)return
    if(!this.host&&this.pending){
      const link=this.pending
      this.pending=null;link.close()
    }
    this.bridge=bridge(this)
  }
  get connected(){return this.phase==='connected'&&!this.closed}
  get url(){
    const base=location.href.split('#')[0]
    if(!this.party)return base+'#room='+this.code
    const game=new URLSearchParams(location.hash.slice(1)).get('game')
    return base+'#party='+this.party+(game?'&game='+encodeURIComponent(game):'')
  }
  attach(link){
    this.pending=link
    const timer=setTimeout(()=>{if(this.pending===link)this.drop(link,'Connection timed out.')},15500)
    link.on('open',()=>{
      if(this.closed||this.pending!==link)return link.close()
      if(!this.host)link.send({type:'hello',v:1})
    })
    link.on('data',m=>{
      if(this.closed||!m||typeof m.type!=='string')return
      if(this.pending===link){
        if(!this.host&&m.type==='full')return this.fail('This room already has two players.')
        if(m.type!==(this.host?'hello':'welcome')||m.v!==1)return this.drop(link,'Versions differ. Both players should reload.')
        clearTimeout(timer)
        this.admit(link)
      }else if(this.conn===link){
        this.last=performance.now()
        if(m.type!=='ping')this.receive(m)
      }
    })
    const gone=()=>{clearTimeout(timer);this.drop(link,'Your friend left the room.')}
    link.on('error',gone);link.on('close',gone)
  }
  admit(link){
    if(this.closed||this.connected)return
    clearTimeout(this.timer);clearTimeout(this.backup)
    const pending=this.pending
    this.pending=null;this.conn=link;this.phase='connected'
    if(pending&&pending!==link)pending.close()
    if(!link.relay){
      this.bridge?.close();this.bridge=null
      if(this.host)this.send({type:'welcome',v:1})
    }
    this.last=performance.now()
    this.beat=setInterval(()=>{
      if(performance.now()-this.last>24000)this.drop(link,'Your friend disconnected.')
      else this.send({type:'ping'})
    },3500)
    this.notify('connected')
  }
  drop(link,message){
    if(this.closed||(this.conn!==link&&this.pending!==link))return
    const joined=!!this.conn
    this.pending=this.conn=null
    clearInterval(this.beat)
    link.close()
    if(!joined){this.fallback();return}
    if(this.party)this.host=true
    if(!this.host)return this.fail(message)
    this.bridge=null;this.phase='waiting';this.fallback()
    this.notify('left',message)
  }
  send(data){
    if(!this.conn?.open)return
    try{this.conn.send(data)}catch{this.drop(this.conn,'The connection dropped.')}
  }
  fail(msg){if(this.closed)return;this.close();this.notify('error',msg)}
  close(){
    this.closed=true;clearTimeout(this.timer);clearTimeout(this.backup);clearInterval(this.beat)
    if(this.conn?.relay)this.conn.close()
    else this.bridge?.close()
    this.peer?.destroy()
  }
}
