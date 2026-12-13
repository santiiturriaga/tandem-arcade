"""Render the two in-game Listening Room music excerpts with Chromium and FFmpeg.

Run from the repository root with python tools/render-hotel-music.py.
Only local game modules are used. Each take uses the normal sound mixer.
"""
import base64
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
output = root / 'public/hotel-sounds'


def local_module(route):
    path = route.request.url.split('http://hotel.test/', 1)[1]
    if not path:
        route.fulfill(content_type='text/html', body='<!doctype html>')
    else:
        route.fulfill(content_type='text/javascript', body=(root / path).read_text(encoding='utf-8'))


render = """async ([corridor, seconds, seed]) => {
  const {createSound}=await import('/recital/sound.js')
  const rate=48000, offline=new OfflineAudioContext(2,seconds*rate,rate)
  // Feed the transport a frame clock while scheduling the offline render.
  let t=0
  const ctx=new Proxy(offline,{get:(obj,k)=>k==='currentTime'?t:
    typeof obj[k]==='function'?obj[k].bind(obj):obj[k]})
  const master=offline.createGain()
  master.connect(offline.destination)
  master.gain.setValueAtTime(0,0)
  master.gain.linearRampToValueAtTime(1,.44)
  master.gain.setValueAtTime(1,seconds-2.6)
  master.gain.linearRampToValueAtTime(0,seconds)
  const mix=createSound(ctx,master)
  const player={x:0,z:corridor?160:400,step:0,yaw:0,lamp:true}
  const s={p:[player],seed,view:'walk',dark:true,storm:true,power:corridor?0:1,
    stage:corridor?11:19,scare:0,soundEvents:[],crypt:{seals:[0,0,0],emp:0,closed:0}}
  for(let i=0;i<seconds*30;i++){
    t=s.t=s.clock=i/30
    if(corridor){
      player.moving=t>.68&&t<8.6||t>13.6&&t<24.3
      if(player.moving)player.step+=Math.PI/(.59*30)
      if(i===12)s.soundEvents=[{id:1,kind:'lamp',who:0,t}]
    }else{
      if(t>=18)s.stage=20
      s.crypt.seals=[+(t>=23),+(t>=28),+(t>=33)]
      s.crypt.emp=t>=38?44.6-t:0
      if(i===38*30)s.soundEvents=[{id:1,kind:'emp',who:-1,t}]
    }
    mix.update(s,0)
  }
  const audio=await offline.startRendering()
  const data=new Int16Array(audio.length*2)
  for(let channel=0;channel<2;channel++){
    const samples=audio.getChannelData(channel)
    for(let i=0;i<audio.length;i++){
      if(!Number.isFinite(samples[i])||Math.abs(samples[i])>=1)throw Error('Invalid audio sample')
      data[2*i+channel]=samples[i]*32767
    }
  }
  const bytes=new Uint8Array(data.buffer)
  let encoded=''
  for(let i=0;i<bytes.length;i+=24576)
    encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
  return encoded
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('http://hotel.test/**', local_module)
    page.goto('http://hotel.test/')
    for name, seconds, seed in [('blackout', 30, 587), ('music', 44, 426)]:
        raw = base64.b64decode(page.evaluate(render, [name == 'blackout', seconds, seed]))
        assert len(raw) == seconds * 48000 * 4
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '48000',
                        '-ac', '2', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '96k',
                        output / (name + '.mp3')], input=raw, check=True)
        print(f'Rendered {name}.mp3 ({seconds}s)')
    browser.close()
