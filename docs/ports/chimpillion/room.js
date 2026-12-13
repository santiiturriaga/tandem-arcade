'use strict';

// Tandem supplies the transport. The host owns the clock and accepts just one
// answer per prompt. Only answer-bank positions cross the wire, never drafts.
const trekRoom=(()=>{
  const params=new URLSearchParams(location.search);
  const embedded=window.parent!==window;
  const role=embedded?params.get('role'):null;
  const host=role==='host',guest=role==='guest';
  const size=Math.min(8,Math.max(2,Number(params.get('size'))||2));
  let turn=0,serial=0,received=0,paused=false,hostPaused=false;
  const reported=new WeakSet();
  const post=message=>{if(embedded)parent.postMessage(message,location.origin)};
  const send=data=>post({type:'chimpillion',data});
  const action=(kind,extra={})=>send({kind,turn,...extra});

  function sync(){
    if(!host)return;
    const state={kind:'state',serial:++serial,turn,view,paused:!!pauseAt||paused||$('modal').open};
    if(run){
      state.deck=run.deck;
      state.daily=run.daily;
      state.day=run.day;
      state.topic=run.topic;
      state.answers=run.answers.map((a,i)=>{
        if(a.tier<0)return [a.name==='Skipped'?-1:-2];
        const entries=questions[run.deck[i]].lists[a.tier];
        return [a.tier,entries.findIndex(x=>x.name===a.name),a.seat,!!a.closeCall];
      });
      if(view==='play')state.remaining=Math.max(0,endAt-(pauseAt||performance.now()));
    }
    send(state);
  }

  function changed(){
    if(host){turn++;sync()}
    if(view==='summary'&&!reported.has(run)){
      reported.add(run);
      post({type:'chimpillion-result',score:total()});
    }
  }

  function restore(s){
    if(!Number.isInteger(s.day)||typeof s.daily!=='boolean'||
       !(s.topic===''||Object.hasOwn(topicNames,s.topic))||
       !Array.isArray(s.deck)||s.deck.length!==7||
       !s.deck.every(id=>Number.isInteger(id)&&questions[id])||
       !Array.isArray(s.answers)||s.answers.length>7)return;
    const n=s.answers.length;
    if(s.view==='play'&&(n===7||!Number.isFinite(s.remaining)||s.remaining<0||s.remaining>25000))return;
    if(s.view==='result'&&!n||(s.view==='summary'||s.view==='returning')&&n!==7)return;
    const answers=[];
    for(const tuple of s.answers){
      if(!Array.isArray(tuple))return;
      const [tier,index,seat,closeCall]=tuple;
      if(tier===-1||tier===-2){
        answers.push({name:tier===-1?'Skipped':'Time’s up',earned:0,tier:-1});
        continue;
      }
      if(![tier,index,seat].every(Number.isInteger)||seat<0||seat>=size)return;
      const item=questions[s.deck[answers.length]].lists[tier]?.[index];
      if(!item)return;
      answers.push({name:item.name,earned:points[tier],tier,seat,closeCall:closeCall===true});
    }
    return {deck:s.deck,day:s.day,daily:s.daily,topic:s.topic,answers,remaining:s.remaining};
  }

  function receive(s){
    if(s.kind!=='state'||!Number.isSafeInteger(s.serial)||s.serial<=serial||
       !Number.isSafeInteger(s.turn)||s.turn<turn||!['home','play','result','summary','returning'].includes(s.view))return;
    const next=s.view==='home'?null:restore(s);
    if(s.view!=='home'&&!next)return;
    const redraw=turn!==s.turn||view!==s.view;
    serial=s.serial;turn=s.turn;received=Date.now();
    const wasPaused=hostPaused;
    hostPaused=!!s.paused;
    if(redraw){
      if($('modal').open)$('modal').close();
      run=next;
      if(!run)home();
      else if(s.view==='play'){
        resetScene(total());ask();sfx(run.answers.length?'tap':'start');
      }else if(s.view==='result'){
        const a=run.answers.at(-1);
        lastAction=performance.now();
        reveal();animateReward(a.earned);
        if(a.earned){sfx('drop',a.tier);if(a.closeCall)sfx('phew')}else sfx('miss');
      }else if(s.view==='returning'){
        // The host sends the next deck when the ascent finishes.
        resetScene(total());
        mode('summary');
        if(reduced()){mode('returning');resetScene(0)}
        else beginReturn();
      }else{resetScene(total());summary();sfx('end')}
    }
    if(view==='play'){
      pauseAt=hostPaused||paused?performance.now():0;
      endAt=performance.now()+s.remaining;
      $('answer').disabled=$('send').disabled=hostPaused;
      $('answer').placeholder=hostPaused?'Host paused the trek':'Type an answer…';
      if(hostPaused)hint('Waiting for the host…');
      else if(wasPaused){hint();resume()}
    }
    if(view==='result')$('next').disabled=hostPaused;
  }

  function command(data,from){
    if(!Number.isInteger(from)||from<=0||from>=size)return;
    if(data.kind==='sync'){sync();return}
    if(data.turn!==turn||paused||pauseAt||$('modal').open||document.hidden)return;
    if(data.kind==='next'&&view==='result'){advance();return}
    if(data.kind!=='answer'||view!=='play'||performance.now()>=endAt)return;
    const {tier,index}=data;
    if(!Number.isInteger(tier)||!Number.isInteger(index))return;
    const item=current().lists[tier]?.[index];
    if(item)settle(item,null,performance.now(),from);
  }

  function onMessage(e){
    if(!embedded||e.source!==parent||e.origin!==location.origin||!e.data)return;
    const {type,data,from,value}=e.data;
    if(type==='chimpillion-pause'){
      paused=!!value;
      if(paused)suspend();
      else{resume();if(guest)action('sync')}
      sync();
    }
    if(type!=='chimpillion'||!data)return;
    if(host)command(data,from);
    if(guest&&from===0)receive(data);
  }

  function init(){
    window.addEventListener('message',onMessage);
    if(!host&&!guest)return;
    $('stats').hidden=true;
    if(guest){
      $('daily').disabled=true;
      $('free').hidden=$('skip').hidden=true;
      $('guide').style.gridColumn='1 / -1';
      action('sync');
      setInterval(()=>{if(Date.now()-received>6500)action('sync')},1500);
    }else setInterval(sync,4000);
  }

  return {host,guest,online:host||guest,init,sync,changed,
    get blocked(){return paused||hostPaused},
    answer(item){
      action('answer',{tier:item.tier,index:current().lists[item.tier].indexOf(item)});
      hint('Answer sent…');
    },
    advance(){action('next')}
  };
})();
