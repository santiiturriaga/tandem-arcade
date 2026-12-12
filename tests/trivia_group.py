"""Play Deep Cut on a Vite server with an in-page host/guest transport."""
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4397/').rstrip('/')+'/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-webgl'])
    page = browser.new_page(viewport={'width':360,'height':800})
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.route(base+'test-trivia',lambda r:r.fulfill(content_type='text/html',body='<title>Deep Cut</title>'))
    page.goto(base+'test-trivia',wait_until='networkidle')
    page.evaluate("""async()=>{
      await import('./style.css')
      const {runTrivia}=await import('./trivia/game.js')
      const {topics}=await import('./trivia/bank.js')
      const assert=(value,reason)=>{if(!value)throw new Error(reason)}
      await Promise.all([...document.fonts].map(f=>f.load()))
      const frames=new Map()
      let id=0
      window.requestAnimationFrame=f=>{frames.set(++id,f);return id}
      window.cancelAnimationFrame=k=>frames.delete(k)
      window.testRound=(size,timed=false,mode='online')=>{
        let games=[],ends=[],roots=[]
        const sent=[]
        for(let me=0;me<(mode==='online'?size:1);me++){
          const root=document.createElement('div')
          document.body.append(root)
          roots.push(root)
          games.push(runTrivia({root,me,size,seed:5300,mode,fx(){},
            send(m){
              sent.push([me,m])
              if(me)games[0].receive(structuredClone(m),me)
              else games.slice(1).forEach(g=>g.receive(structuredClone(m),0))
            },
            finish(score,summary){ends.push([score,summary])}
          }))
        }
        const find=(i,s)=>roots[i].querySelector('.dc-'+s)
        const verify=phase=>{
          for(const [i,g] of games.entries()){
            assert(g.state.phase===phase,'expected '+phase+', got '+g.state.phase)
            const view=find(i,'view')
            assert(view.scrollWidth<=view.clientWidth+1,'overflow '+phase+' '+view.scrollWidth+' at '+view.clientWidth)
          }
        }
        verify('setup')
        if(!timed)find(0,'option:last-child').click()
        find(0,'primary').click()
        let total=0
        for(let n=0;n<5;n++){
          verify('question')
          const {prompt}=games[0].state
          assert(games.every(g=>g.state.timed===timed&&g.state.prompt===prompt),'settings')
          const {answers}=topics.find(t=>t.prompt===prompt)
          let picks=[]
          for(let j=0;j<size;j++){
            const i=mode==='online'?(j+n)%size:0
            if(timed&&j>=2)break
            if(mode==='local'&&j===1)find(0,'primary').click()
            const pick=n===0?0:n===1?answers.length-1:n===2&&j===0?-1:j
            picks.push(pick)
            if(pick<0)find(i,'skip').click()
            else{
              find(i,'input').value=answers[pick].split('|')[0]
              find(i,'form').requestSubmit()
            }
            if(mode==='online'&&j<size-1){
              assert(games.every(g=>g.state.locked.filter(Boolean).length===j+1),'lock state')
              assert(games.every(g=>g.state.phase!=='reveal'),'early reveal')
            }
          }
          if(timed){
            const callbacks=[...frames.values()]
            frames.clear()
            callbacks.forEach(f=>f(performance.now()+31000))
          }
          const bonus=Math.max(0,new Set(picks.filter(k=>k>=0)).size-1)*25
          total+=bonus+picks.reduce((sum,k)=>k<0?sum:sum+20+Math.round(k*80/(answers.length-1)),0)
          verify('reveal')
          for(const [i,g] of games.entries()){
            assert(g.state.score===total,'total '+g.state.score+' expected '+total)
            assert(roots[i].querySelectorAll('.dc-result').length===size,'reveal count')
            if(timed)assert([...roots[i].querySelectorAll('.dc-pick')].filter(el=>el.textContent==='Time’s up').length===size-2,'timeout')
          }
          find(0,'primary').click()
        }
        verify('recap')
        if(size>2){
          for(const item of roots[0].querySelectorAll('.dc-standing')){
            item.click()
            assert(find(0,'loghead').textContent.includes(item.firstChild.textContent),'review player')
          }
        }
        find(0,'primary').click()
        assert(ends.length===games.length&&ends.every(([s,r])=>s===total&&r.target===Math.max(240,size*120)&&r.win===(s>=r.target)),'finish')
        assert(sent.every(([from,m])=>from||m.event!=='lock'||!('pick' in m)),'early disclosure')
        games.forEach(g=>g.destroy())
        roots.forEach(root=>root.remove())
        return total
      }
    }""")
    for width in [360,1152]:
        page.set_viewport_size({'width':width,'height':800})
        print(width,page.evaluate("""()=>[testRound(1,false,'solo'),testRound(2,false,'local'),
          ...[2,3,4,5,6,7,8].map(n=>testRound(n)),testRound(8,true)]"""))
    assert not errors,errors
    browser.close()
