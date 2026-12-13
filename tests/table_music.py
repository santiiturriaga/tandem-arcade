"""Check all seven original scores and optionally render an MP3 sampler with FFmpeg."""
from pathlib import Path
import base64, subprocess, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route_web_socket("ws://127.0.0.1:4397/**", lambda _: None)
    page.goto("http://127.0.0.1:4397/")
    soundtrack = bytearray()
    for game in ('chess','fleet','words','four','cards','draughts','reversi'):
        data = page.evaluate("""async id=>{
          const {tableMusic}=await import('./tables/music.js')
          const rate=32000, seconds=15
          const ctx=new OfflineAudioContext(2,rate*seconds,rate)
          // Run the real-time scheduler at each simulated tick, including suspended render checkpoints.
          Object.defineProperty(ctx,'state',{value:'running'})
          const bus=ctx.createGain()
          bus.gain.value=.69
          bus.connect(ctx.destination)
          let pump
          const scheduler=window.setInterval
          window.setInterval=callback=>{pump=callback;return -1}
          const music=tableMusic(id)(ctx,bus)
          window.setInterval=scheduler
          const s={moves:0,points:[0,0]}
          for(let i=1;i<seconds*10;i++)ctx.suspend(i/10).then(()=>{
            if(i%20===0){
              s.moves++
              if(s.moves%2)s.points[0]++
              music.update(s)
            }
            if(i===131)music.pause(true)
            if(i===142)music.dispose()
            pump()
            ctx.resume()
          })
          const result=await ctx.startRendering(),a=result.getChannelData(0),b=result.getChannelData(1)
          let peak=0,tail=0,str=''
          const pcm=new Int16Array(rate*13*2)
          for(let i=0;i<a.length;i++){
            peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
            if(i>rate*13.9)tail=Math.max(tail,Math.abs(a[i]),Math.abs(b[i]))
            if(i>=rate*13)continue
            const gain=32767*8*Math.min(1,i/1280,(13-i/rate)*.92)
            pcm[i*2]=gain*a[i];pcm[i*2+1]=gain*b[i]
          }
          const raw=new Uint8Array(pcm.buffer)
          for(let i=0;i<raw.length;i+=16384)str+=String.fromCharCode(...raw.subarray(i,i+16384))
          return {peak,tail,encoded:btoa(str)}
        }""",game)
        print(game, 'peak',round(data['peak'],4),'tail',round(data['tail'],8))
        assert .001<data['peak']<.125 and data['tail']<.00001
        soundtrack.extend(base64.b64decode(data['encoded']))
    browser.close()
    if '--capture' in sys.argv:
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','32000','-ac','2',
                        '-i','pipe:0','-codec:a','libmp3lame','-b:a','144k',
                        '-metadata','title=Tandem • Seven places','public/classics.mp3'],
                       input=soundtrack, check=True)
