export function runTable(options){
  const {root}=options,queue=[]
  let game,closed=false,paused=false
  root.textContent='Setting the table…'
  root.classList.add('tabletop')
  Promise.all([import('./play.js'),options.game.meta.id==='words'?import('./rulesWords.js'):null]).then(([{play},words])=>{
    if(closed)return
    game=play(options,words)
    game.pause(paused)
    for(const args of queue)game.receive(...args)
    queue.length=0
  }).catch(error=>{
    if(closed)return
    console.error('Table unavailable',error)
    root.textContent='This table needs WebGL 2. Check hardware acceleration or reload the arcade.'
  })
  return {
    receive(...args){if(game)game.receive(...args);else if(queue.length<100)queue.push(args)},
    graphics(mode){game?.graphics(mode)},
    get state(){return game?.state},
    pause(on){paused=on;game?.pause(on)},
    destroy(){closed=true;game?.destroy();root.replaceChildren();root.classList.remove('tabletop')}
  }
}
