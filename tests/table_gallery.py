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
        function shot(yaw,pitch,zoom,progress,own=false,close=-1){
          game.reset()
          const options={time:6.3+views.length*2.1,dt:1/60,legal:targets(s),seat:0,own,
            animation:progress==null?null:{before,index,progress,sunk:id==='fleet'&&s.shots[before.turn][index]===3}}
          if(close>=0){
            game.draw(s,options)
            game.focus(close)
          }
          game.orbit(yaw,pitch)
          game.zoom(zoom)
          game.draw(s,options)
          views.push(game.canvas.toDataURL('image/webp',.92).split(',')[1])
        }
        if(id==='chess'){
          move(52,36,12,28,62,45,1,18,61,34,6,21)
          shot(-11,-6,-119)
          shot(80,0,-290,null,false,18)
          move(45,28)
          shot(-88,9,-603,.453)
        }
        if(id==='draughts'){
          move(42,35,17,26,35,17)
          shot(-13,-50,15)
          shot(-45,-87,-37,.55)
          shot(82,-55,-170)
        }
        if(id==='four'){
          move(3,3,3,3,4,2,5,6,3,3,2,4,4,5,6,5,4)
          shot(-27,21,37)
          move(1)
          shot(69,0,37,.27)
          shot(-75,29,-160)
        }
        if(id==='fleet'){
          shot(-13,-7,-197,null,true)
          shot(17,-21,64,null,true,s.fleets[0][0][0])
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
    for game in sys.argv[2:] or ['chess','four','words','draughts','cards','fleet','reversi']:
        for i,data in enumerate(page.evaluate('id=>shoot(id)',game)):
            path = output/(f'scenes/{game}-{i}.webp' if i else f'{game}.webp')
            path.write_bytes(base64.b64decode(data))
            print(path,flush=True)
    browser.close()
