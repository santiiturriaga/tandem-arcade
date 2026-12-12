import {Peer} from 'peerjs'

const prefix='tandem-coop-v1-'
import {newCode} from './code.js'
export {roomCode} from './code.js'
// One room equals one ordered, encrypted RTC data channel. Only input and
// game events cross the channel. No media streams or always-on account.
export class Room{
  constructor(code,notify,receive){
    this.host=!code
    this.code=code||newCode()
    this.phase='opening'
    this.notify=notify
    this.receive=receive
    const peer=this.peer=new Peer(this.host?prefix+this.code:undefined,{debug:0})
    this.timer=setTimeout(()=>this.fail('The room service took too long to answer. Check your connection and try again.'),17000)
    peer.on('error',e=>{
      if(this.connected)return
      this.fail(e.type==='peer-unavailable'?'Room not found. Check the code and make sure your friend is still hosting.':e.type==='unavailable-id'?'That room code is in use. Create another room.':'Room connection failed. Check your network and try again.')
    })
    peer.on('disconnected',()=>{
      if(this.closed||peer.destroyed)return
      try{peer.reconnect()}catch{if(!this.connected)this.fail('Lost the room service. Please make a new room.')}
    })
    peer.on('connection',link=>{
      if(!this.host||this.conn||this.pending){
        link.on('open',()=>{link.send({type:'full'});setTimeout(()=>link.close(),350)})
      }else this.attach(link)
    })
    peer.on('open',()=>{
      if(this.closed||this.phase!=='opening')return
      clearTimeout(this.timer)
      if(this.host){this.phase='waiting';notify('waiting')}
      else this.attach(peer.connect(prefix+this.code,{reliable:true,serialization:'json'}))
    })
  }
  get connected(){return this.phase==='connected'&&!this.closed}
  get url(){return location.href.split('#')[0]+'#room='+this.code}
  attach(link){
    this.pending=link
    const timeout=setTimeout(()=>{if(link===this.pending)this.drop(link,'Could not reach your friend. Check the room code or try another network.')},20000)
    link.on('open',()=>{
      if(this.closed||this.pending!==link)return link.close()
      if(!this.host)link.send({type:'hello',v:1})
    })
    link.on('data',m=>{
      if(this.closed||!m||typeof m.type!=='string')return
      if(this.pending===link){
        if(!this.host&&m.type==='full')return this.fail('This room already has two players.')
        if(m.type!==(this.host?'hello':'welcome')||m.v!==1)return this.drop(link,'Versions differ. Both players should reload.')
        clearTimeout(timeout)
        this.pending=null;this.conn=link
        this.phase='connected';this.last=performance.now()
        if(this.host)this.send({type:'welcome',v:1})
        this.beat=setInterval(()=>{
          if(performance.now()-this.last>24000)this.drop(link,'Your friend disconnected.')
          else this.send({type:'ping'})
        },3500)
        this.notify('connected')
      }else if(this.conn===link){
        this.last=performance.now()
        if(m.type!=='ping')this.receive(m)
      }
    })
    const gone=()=>{clearTimeout(timeout);this.drop(link,'Your friend left the room.')}
    link.on('error',gone);link.on('close',gone)
  }
  drop(link,message){
    if(this.closed||(this.conn!==link&&this.pending!==link))return
    const joined=!!this.conn
    this.pending=this.conn=null
    clearInterval(this.beat)
    link.close()
    if(!this.host)return this.fail(message)
    this.phase='waiting'
    if(joined)this.notify('left',message)
  }
  send(data){
    if(!this.conn?.open)return
    try{this.conn.send(data)}catch{this.drop(this.conn,'The connection dropped.')}
  }
  fail(msg){if(this.closed)return;this.close();this.notify('error',msg)}
  close(){
    this.closed=true;clearTimeout(this.timer);clearInterval(this.beat)
    this.peer.destroy()
  }
}
