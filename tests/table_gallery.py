"""Capture the actual boards, moves and hand animations through the Vite renderer."""
import base64
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/'
output = Path('public/shots')
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--enable-gpu','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1440,'height':810})
    page.route_web_socket(base.replace('http','ws',1)+'**', lambda ws: None)
    page.goto(base)
    page.evaluate("""async()=>{
      const {createScene}=await import('./tables/scene.js')
      const {createTable,act,targets,computer}=await import('./tables/rules.js')
      const root=document.createElement('div')
      root.style='position:fixed;inset:0'
      document.body.replaceChildren(root)
      window.shoot=id=>{
        const game=createScene(root,id),s=createTable(id,87),views=[]
        let before,index
        function move(...moves){
          for(const i of moves){
            before=structuredClone(s);index=i
            if(!act(s,i))throw Error(id+' invalid move '+i)
          }
        }
        function shot(yaw,pitch,zoom,progress,own=false,close=-1,tilt=0){
          game.reset()
          const duration=id==='kalah'
            ? .84+Math.min(2.4,s.sow.length*.16)+((s.capture||s.result) ? .66 : 0)
            : undefined
          const options={time:6.3+views.length*2.1,dt:1/60,legal:targets(s),seat:0,own,
            animation:progress==null?null:{before,index,progress,duration,sunk:id==='fleet'&&s.shots[before.turn][index]===3}}
          if(close>=0){
            game.draw(s,options)
            game.focus(close)
          }
          game.orbit(yaw,pitch)
          game.zoom(zoom)
          game.look(0,tilt)
          game.draw(s,options)
          views.push(game.canvas.toDataURL('image/webp',.92).split(',')[1])
        }
        if(id==='kalah'){
          shot(-9,-60,-172,null,false,-1,-22)
          move(8,10,3)
          shot(42,-47,-475,.42)
          shot(-23,64,-195)
        }
        if(id==='chess'){
          move(52,36,12,28,62,45,1,18,61,34,6,21)
          shot(-14,-9,-386)
          shot(65,-7,-357,null,false,18)
          move(45,28)
          shot(115,-25,-1171,.616)
        }
        if(id==='draughts'){
          move(42,35,17,26)
          shot(-6,-54,-84)
          shot(-32,60,-131)
          shot(62,-46,-288,.42)
        }
        if(id==='four'){
          move(3,3,3,3,4,2,5,6,3,3,2,4,4,5,6,5,4)
          shot(-21,16,-65)
          shot(-85,40,-172)
          move(1)
          shot(68,5,-45,.344,false,-1,-18)
        }
        if(id==='fleet'){
          shot(-8,-25,-302,null,true,-1,-17)
          shot(-63,-9,16,null,true,s.fleets[0][0][0])
          const hits=s.fleets[1][0]
          for(const i of hits.slice(0,-1)){move(i);move(computer(s))}
          move(hits.at(-1))
          shot(0,0,0,.60)
        }
        if(id==='words'){
          for(let n=0;n<2;n++)move(computer(s))
          shot(-6,-81,-40)
          move(computer(s))
          shot(-39,-41,-128,.43)
          shot(39,-101,-85)
        }
        if(id==='reversi'){
          for(let i=0;i<18;i++)move(computer(s))
          shot(7,-42,-41)
          move(computer(s))
          shot(-22,-17,-55,.64)
          shot(53,-64,-34)
        }
        if(id==='cards'){
          const seen=new Set()
          for(const i of [2,6,10,8]){
            const n=s.board[i]
            if(!seen.has(n)){
              seen.add(n)
              move(i,s.board.findIndex((v,j)=>j!==i&&v===n))
            }
          }
          shot(-23,-75,-19)
          move(targets(s)[0])
          shot(12,-41,-60,.57)
          shot(-54,-107,-65)
        }
        game.destroy()
        return views
      }
    }""")
    for game in sys.argv[2:] or ['chess','four','words','draughts','cards','fleet','reversi','kalah']:
        for i,data in enumerate(page.evaluate('id=>shoot(id)',game)):
            path = output/(f'scenes/{game}-{i}.webp' if i else f'{game}.webp')
            path.write_bytes(base64.b64decode(data))
            print(path,flush=True)
    browser.close()
