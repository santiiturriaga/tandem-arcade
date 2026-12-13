import { Online } from './online.js'

// Tandem authenticates the sender seat and scopes messages to the running game.
// Retain DriveSim's native roster validation and its host-owned simulation.
const playerId = seat => 'LAAAAAAA' + String.fromCharCode(65 + seat)
const transmit = data => parent.postMessage({type:'drivesim-net',data}, location.origin)

export function createOnline(callbacks) {
  const args = new URLSearchParams(location.hash.slice(1))
  if (parent !== window && args.get('tandem') === '1') {
    const seat = Number(args.get('seat')), size = Number(args.get('size'))
    try {
      if (parent.location.origin === location.origin && args.has('seat') &&
          Number.isInteger(size) && size >= 2 && size <= 8 &&
          Number.isInteger(seat) && seat >= 0 && seat < size)
        return new Party(callbacks,seat,size,args.get('name'))
    } catch {}
  }
  return new Online(callbacks)
}

class Party extends Online {
  constructor(cb,seat,size,name) {
    super(cb)
    this.tandem = true
    this.seat = seat
    this.size = size
    this.driverName = name || 'Player ' + (seat+1)
    this.listen = event => {
      if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'drivesim-net') return
      const {from,data} = event.data
      if (!Number.isInteger(from) || from < 0 || from >= size || from === seat ||
          !data || typeof data !== 'object' || (data.to !== undefined && data.to !== seat)) return
      if (this.isHost) {
        const id = playerId(from)
        const known = this.players.has(id)
        this.receiveGuest(id,data,msg => transmit({...msg,to:from}))
        if (known && data.type === 'hello' && performance.now()-this.lastRoster > 150) this.shareRoom()
      } else if (from === 0) {
        if (data.type === 'ready') return this.hello()
        if (data.type === 'room' && Number.isSafeInteger(data.epoch)) {
          if (data.epoch < this.epoch) return
          if (data.epoch !== this.epoch) {
            // A reloaded host starts a new simulation, possibly back at generation zero.
            this.connected = false
            this.epoch = data.epoch
            this.gen = 0
            this.players.clear()
          }
          if (!Array.isArray(data.roster) || !data.roster.some(p => p?.id === this.id)) return this.hello()
          this.receiveHost({...data,id:this.id,slot:seat})
        } else if (data.type === 'pong' || data.type === 'cars' && data.epoch === this.epoch) {
          this.receiveHost(data)
        }
      }
    }
  }
  openParty() {
    this.epoch = this.isHost ? Date.now() : 0
    this.send = msg => transmit({...msg,to:0})
    addEventListener('message',this.listen)
    if (this.isHost) transmit({type:'ready'})
    else {
      this.id = playerId(this.seat)
      this.hello()
    }
  }
  hello() {
    // A single batch can contain several partial rosters when seven guests join.
    if (performance.now() < this.nextHello) return
    this.nextHello = performance.now()+500
    this.send({type:'hello',name:this.driverName})
  }
  pulse() {
    if (this.isHost) return super.pulse()
    if (!this.connected || performance.now()-this.lastSeen > 3000) this.hello()
    else this.send({type:'ping',at:performance.now()})
  }
  broadcast(msg) {
    // One copy for the whole party. Only positions are throttled. Race and
    // route changes leave immediately, including during a quiet simulation.
    if (msg.type === 'room') this.lastRoster = performance.now()
    if (msg.type === 'cars') {
      const time = performance.now()
      if (time < this.nextCars) return
      this.nextCars = time + 100
      for (const car of msg.cars) {
        for (const k of ['s','x','speed','heading','steer','brake','afterfire'])
          car[k] = Math.round(car[k] * 10000) / 10000
      }
    }
    transmit({...msg,epoch:this.epoch})
  }
  render() {
    const el = this.root
    if (!el) return
    if (!this.connected) {
      el.innerHTML = '<p role="status">Waiting for the Tandem host…</p>'
      return
    }
    super.render()
    el.querySelector('.fr-code')?.remove()
    el.querySelector('[data-action="leave"]')?.remove()
    el.querySelector('.fr-list > div').textContent = 'Drivers · ' + this.count + ' / ' + this.size
    el.querySelector('p').textContent = this.isHost
      ? 'Tandem party · Choose a route in Drive or start a race here.'
      : 'Tandem party · The host controls the route and race start.'
  }
  disconnect() {
    removeEventListener('message',this.listen)
    // The party owns session lifetime. Reloading a frame must not end a match.
    if (this.isHost) this.players.clear()
    super.disconnect()
  }
}
