'use strict';
// The offline game needs no network code. Tandem supplies a room transport before the UI.
const party=typeof trekRoom==='undefined'?{sync(){},changed(){}}:trekRoom;
const $=id=>document.getElementById(id);
const icons={
 pair:'M3 1h4v5H3zM1 8h7v6H0V9h1zM10 3h4v4h-4zM10 9h5v1h1v4h-6z',
 menu:'M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z',
 chart:'M1 8h3v6H1zM6 2h4v12H6zM12 5h3v9h-3z',
 sound:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
 mute:'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h2v2h1V5h2v2h-1v2h1v2h-2V9h-1v2h-2V9h1V7h-1z',
 down:'M1 1h3v1h2v2h4V2h2V1h3v3h-2v2h-2v1H9v1H7V7H5V6H3V4H1zM1 8h3v1h2v2h4V9h2V8h3v3h-2v2h-2v1H9v1H7v-1H5v-1H3v-2H1z',
 drop:'M6 0h4v9h4v2h-2v2h-2v2H6v-2H4v-2H2V9h4z',
 infinite:'M0 5h2V3h4v2h2v1h1V5h1V3h4v2h2v6h-2v2h-4v-2H9v-1H8v1H6v2H2v-2H0zM2 6v4h3V9h1V7H5V6zM14 6h-3v1h-1v2h1v1h3z',
 help:'M4 0h8v1h2v2h1v1h1v8h-1v1h-1v2h-2v1H4v-1H2v-2H1v-1H0V4h1V3h1V1h2zM5 3v1H4v2h2V5h4v2H8v1H7v2h2V9h2V8h1V4h-1V3zM7 11v2h2v-2z',
 x:'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
 clock:'M4 0h8v1h2v2h1v1h1v8h-1v1h-1v2h-2v1H4v-1H2v-2H1v-1H0V4h1V3h1V1h2zM4 2v1H3v1H2v8h1v1h1v1h8v-1h1v-1h1V4h-1V3h-1V2zM7 4h2v4h3v2H7z',
 skip:'M1 2h2v1h2v2h2v1h2v1h2v2H9v1H7v1H5v2H3v1H1zM12 2h3v12h-3z',
 go:'M0 6h9V4H7V2h4v2h2v2h2v1h1v2h-1v1h-2v2h-2v2H7v-2h2v-2H0z',
 small:'M4 2h3v2h2v2h2v1h1v2h-1v1H9v2H7v2H4v-3h2V9h2V7H6V5H4z',
};
function icon(name){return '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" preserveAspectRatio="none"><path fill-rule="evenodd" d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function paintBanana(canvas){
  const s=canvas.width;
  drawBanana(canvas.getContext('2d'),s/2,s/2,s);
}
paintBanana($('fruit'));
const favicon=document.createElement('link');
favicon.rel='icon';favicon.href=$('fruit').toDataURL();document.head.appendChild(favicon);
const keyName='chimpillion.save.1';
let canSave=!party.online, toastHandle, lastDisk;
const playerTab=Math.random().toString(36).slice(2);
const emptyStats=()=>({played:0,best:0,bank:0,streak:0,last:0,max:0,perfects:0});
let store=(()=>{try{lastDisk=localStorage.getItem(keyName);return JSON.parse(lastDisk)||{}}catch{return {}}})();
// A new team starts its own trek. Solo saves and personal streaks stay private.
if(party.online)store={sound:store.sound,reduced:store.reduced};
store.stats||=emptyStats();
// Opening the same run in another tab passes ownership of its clock to that tab.
function syncSave(){
  if(!canSave)return;
  try{
    const disk=localStorage.getItem(keyName);
    if(disk===lastDisk)return;
    const newer=JSON.parse(disk)||{};
    newer.stats||=emptyStats();
    lastDisk=disk;
    const active=run&&!run.duel&&runSlot(run.daily,run.topic);
    if(active&&newer[active]?.owner===playerTab)newer[active]=run;
    store=newer;
    soundUI();
    if(active&&store[active]!==run){
      home();
      if($('modal').open)$('modal').close();
      toast('This trek is open in another tab.');
    }else if(view==='home')stamp();
  }catch{canSave=false}
}
window.addEventListener('storage',e=>{if(!e.key||e.key===keyName)syncSave()});
function save(){
  try{
    if(!canSave)return;
    if(localStorage.getItem(keyName)!==lastDisk){queueMicrotask(syncSave);return}
    const payload=JSON.stringify(store);
    if(payload!==lastDisk)localStorage.setItem(keyName,payload);
    lastDisk=payload;
  }
  catch{if(canSave)toast('Browser storage unavailable. Playing in memory.');canSave=false}
}
function toast(text){
  $('toast').textContent=text;
  $('toast').hidden=false;
  clearTimeout(toastHandle);
  toastHandle=setTimeout(()=>$('toast').hidden=true,2200);
}
function sfx(name,v){if(store.sound!==false)chime(name,v)}
function soundUI(){
  $('sound').innerHTML=icon(store.sound===false?'mute':'sound');
  $('sound').setAttribute('aria-pressed',String(store.sound!==false));
  $('sound').title=store.sound===false?'Turn sound on':'Mute sound';
}
$('sound').onclick=()=>{
  store.sound=store.sound===false;soundUI();save();
  chime(store.sound?'on':'off');
  resume();
};
soundUI();
let view='home', run, pauseAt=0, lastTick, endAt=0, lastAction=-1e5;
const reduced=()=>store.reduced??window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible=(id,b)=>{$(id).hidden=!b};
const total=()=>run.duel&&!party.online?Math.max(...duelTotals()):run.answers.reduce((s,r)=>s+r.earned,0);
function current(){return questions[run.deck[run.answers.length]]}
function suspend(){
  if(view==='play'&&!pauseAt&&!party.guest){pauseAt=performance.now();cacheClock()}
  party.sync();
}
function resume(){
  if(document.hidden||$('modal').open||party.blocked)return;
  if(view==='play'){
    if(pauseAt)endAt+=performance.now()-pauseAt;
    if(!$('form').hidden)$('answer').focus({preventScroll:true});
  }else if(view==='result')$('next').focus({preventScroll:true});
  pauseAt=0;
  party.sync();
}
function cacheClock(){
  if(view==='play'){run.remaining=Math.max(0,endAt-(pauseAt||performance.now()));run.draft=$('answer').value;save()}
}
function openDialog(title,html){
  suspend();sfx('tap');
  $('heading').textContent=title;
  $('contents').innerHTML=html;
  if(!$('modal').open)$('modal').showModal();
  party.sync();
  $('modal').scrollTop=0;
  $('close').focus({preventScroll:true});
}
function closeDialog(){if($('modal').open)$('modal').close();resume()}
$('close').onclick=()=>{sfx('tap');closeDialog()};
$('modal').addEventListener('close',resume);
$('modal').addEventListener('click',e=>{
  if(e.target!==$('modal'))return;
  const b=$('modal').getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog();
});
const menuButton=(id,label,gold=false)=>'<button id="'+id+'" class="btn wide '+(gold?'gold':'')+'">'+label+'</button>';
function guide(){
  openDialog('How to play',
    (run?.duel?duelRules():(party.online?'<p><strong>Team trek</strong> · The first valid answer scores for the team. For separate scores, choose Duel with two players.</p>':''))+
    '<p>Answer <strong>7 prompts</strong> in <strong>25 seconds each</strong>. Type a name and press Enter or tap the arrow. Your first accepted answer counts.</p>'+
    '<p>Rare picks earn more bananas. <strong>One banana takes you 1 m down.</strong> Reach 700 m to find the forest floor.</p>'+
    '<div class="tiers">'+ranks.map((name,i)=>'<div class="row"><b style="color:'+colors[i]+'">'+name+'</b><span>'+(run?.duel?duelPoints:points)[i]+'</span></div>').join('')+'</div>'+
    '<p>Try another answer if yours is missing. Tap a result after the trek to see its list and rarity scores.</p>'+
    '<p>The daily trek resets at midnight. Free play cycles through <strong>'+allIds().length.toLocaleString('en-US')+' prompts</strong>. For a themed round, use <strong>Menu → Pick a topic</strong>.</p>'+
    menuButton('got','GOT IT',true));
  $('got').onclick=closeDialog;
}
function stats(){
  const s=store.stats;
  const streak=s.last>=dayNumber()-1?s.streak:0;
  openDialog('Your stats','<div class="stats">'+[
    [s.played,'Treks finished'],[s.best+' m','Best depth'],[streak,'Daily streak'],[s.max,'Best streak'],
    [s.bank.toLocaleString('en-US'),'Bananas'],[s.perfects,'Top answers']
  ].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div><p>Saved in this browser. Streaks count completed daily treks.</p>');
}
function runSlot(daily,topic){
  return daily?'daily':topic?'topic_'+topic:'practice';
}
function chooseTopic(){
  const buttons=Object.entries(topicNames).map(([id,name])=>{
    const saved=store[runSlot(false,id)];
    const badge=saved&&!saved.completed?'Resume':topicPool(id).length;
    return '<button class="topicRow" data-topic="'+id+'"><span>'+esc(name)+'</span><small>'+badge+'</small>'+icon('small')+'</button>';
  }).join('');
  openDialog('Pick a topic','<div class="topics">'+buttons+'</div>');
  for(const button of $('contents').querySelectorAll('[data-topic]')){
    button.onclick=()=>{const id=button.dataset.topic;cacheClock();closeDialog();start(false,false,id)};
  }
}
function menu(){
  const play=view==='play'||view==='result'||view==='handoff';
  openDialog(play&&!party.guest?'Trek paused':'Menu','<div class="menuItems">'+
    menuButton('back',play?'RESUME':'CLOSE MENU',true)+
    (!party.guest&&view!=='home'?menuButton('homeGo','Main menu'):'')+
    (party.guest||run?.duel?'':menuButton('topics','Pick a topic'))+
    menuButton('directions','How to play')+(party.online?'':menuButton('numbers','Your stats'))+
    menuButton('less','Motion '+(reduced()?'– Reduced':'– Full'))+
    (document.fullscreenEnabled?menuButton('full',document.fullscreenElement?'Exit fullscreen':'Fullscreen'):'')+
    (play?'<div class="muted">'+(party.guest?'The host controls the timer.':run.duel?'Leaving ends this duel.':party.host?'Team progress lasts for this session.':'Your progress is saved automatically.')+'</div>':'')+'</div>');
  $('back').onclick=closeDialog;
  if($('topics'))$('topics').onclick=chooseTopic;
  if($('homeGo'))$('homeGo').onclick=()=>{cacheClock();closeDialog();home()};
  $('directions').onclick=guide;if($('numbers'))$('numbers').onclick=stats;
  $('less').onclick=()=>{store.reduced=!reduced();save();menu()};
  if($('full'))$('full').onclick=async()=>{
    try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());closeDialog()}catch{$('full').textContent='Fullscreen unavailable'}
  };
}
$('menu').onclick=menu;$('guide').onclick=guide;$('stats').onclick=stats;
$('daily').onclick=()=>start(true);
$('free').onclick=()=>start(false);
$('duel').onclick=chooseDuel;
function mode(v){
  view=v;
  $('game').className=v;
  $('game').classList.toggle('perfect',!!run&&run.answers.length===7&&total()===700);
  visible('controls',v!=='returning');
  visible('home',v==='home');
  const active=v==='play'||v==='result';
  for(const id of ['stage','hud','gauge'])visible(id,active);
  $('game').classList.toggle('dueling',!!run?.duel);
  visible('play',v==='play');visible('reveal',v==='result');visible('summary',v==='summary');
  if(!active)$('answer').blur();
  if(active)updateSteps();
}
function stamp(){
  if(party.guest){
    $('dailyTag').textContent='TEAM TREK';
    $('action').textContent='WAITING FOR HOST';
    return;
  }
  const day=dayNumber(), daily=store.daily?.day===day?store.daily:null;
  $('dailyTag').textContent=(party.host?'TEAM · DAILY #':'DAILY TREK #')+trekNo(day);
  $('action').textContent=daily?.completed?'VIEW RESULTS':daily?'RESUME TREK':'START DESCENT';
  $('free').innerHTML=icon('infinite')+(store.practice&&!store.practice.completed?'Resume':'Free play');
}
function home(){
  if(store.waitingPractice&&store.practice?.completed){
    store.practice=store.waitingPractice;delete store.waitingPractice;save();
  }
  pauseAt=0;run=null;mode('home');stamp();resetScene(0);party.changed();
}
function start(daily,fresh=false,topic=''){
  if(party.guest||party.blocked)return;
  syncSave();
  const day=dayNumber(),slot=runSlot(daily,topic);
  run=store[slot];
  if(slot==='practice'&&fresh&&run&&!run.completed&&!store.waitingPractice)store.waitingPractice=run;
  if(fresh||!run||(daily&&run.day!==day)||(!daily&&run.completed)||run.deck.some(id=>!questions[id])){
    store[slot]=run={day,daily,topic,deck:daily?dailyDeck(day):practiceDeck(topic),answers:[],phase:'play',remaining:25000};
  }
  run.owner=playerTab;
  save();
  resetScene(total());sfx('start');
  if(run.completed)summary();
  else if(run.phase==='result')reveal();
  else ask();
}
function updateSteps(){
  $('steps').innerHTML=run.deck.map((_,i)=>{
    const r=run.answers[i];
    return r?'<i class="done" style="background:'+(colors[r.tier]||'#e27867')+'"></i>':'<i class="'+(i===run.answers.length&&view==='play'?'on':'')+'"></i>';
  }).join('');
}
function ask(){
  run.phase='play';
  mode('play');
  $('round').textContent=(run.daily?'DAILY':run.topic?topicNames[run.topic].split(' ')[0].toUpperCase():'FREE PLAY')+'  ·  '+(run.answers.length+1)+' / 7';
  visible('form',true);visible('duelWait',false);
  $('skip').hidden=!!party.guest&&!run.duel;
  $('skip').disabled=false;
  $('answer').disabled=$('send').disabled=false;
  $('answer').placeholder='Type an answer…';
  $('prompt').textContent=current().title;
  $('answer').value=run.draft||'';
  hint();
  pauseAt=0;lastTick=null;
  endAt=performance.now()+(run.remaining??25000);
  if(run.duel)duelStatus();
  timer();
  if(view==='play')$('answer').focus({preventScroll:true});
  save();party.changed();
}
function hint(msg=run?.duel?'Lock in one answer.':party.online?'First match scores for all.':'Rare answers earn more.',bad=false){
  $('clue').textContent=msg;$('clue').className=bad?'bad':'';
}
function timer(){
  if(view!=='play'||pauseAt)return;
  const now=performance.now(),left=Math.max(0,endAt-now),sec=Math.ceil(left/1000);
  if(!left&&!party.guest){settle(null,'Time’s up');return}
  if(sec!==lastTick){
    $('seconds').textContent=sec+'s';
    $('play').classList.toggle('urgent',sec<=5);
    if(sec<=3)sfx('tick');
    lastTick=sec;
  }
  $('bar').style.transform='scaleX('+left/25000+')';
}
$('answer').oninput=()=>hint();
$('form').onsubmit=e=>{
  e.preventDefault();
  if(view!=='play'||pauseAt||$('form').hidden)return;
  const submittedAt=performance.now();
  if(submittedAt>=endAt){if(!party.guest)settle(null,'Time’s up');return}
  const input=$('answer'),raw=input.value.trim();
  const {found,suggestion}=judge(current(),raw);
  if(found){if(party.guest)party.answer(found);else settle(found,undefined,submittedAt);return}
  sfx('no');
  if(suggestion){
    input.value=suggestion.name;
    hint('Did you mean this? Submit again.',true);
  }else hint(raw?'Not listed. Try again!':'Type an answer first.',true);
  input.focus();input.select();
};
$('skip').onclick=()=>{
  if(view!=='play'||pauseAt||$('form').hidden)return;
  if(run.duel&&party.guest)party.pass();
  else settle(null,'Skipped');
};
function settle(item,reason,submittedAt=performance.now(),seat=0){
  if(party.guest)return;
  if(run.duel){duelLock(item,reason,submittedAt,seat);return}
  const earned=item?points[item.tier]:0;
  const left=endAt-submittedAt;
  const closeCall=!!item&&left>0&&left<=5000;
  run.answers.push({name:item?.name||reason,earned,tier:item?.tier??-1,closeCall});
  if(item&&party.host)run.answers.at(-1).seat=seat;
  run.phase='result';delete run.remaining;delete run.draft;
  $('answer').blur();lastAction=performance.now();
  if(run.answers.length===7)record();
  save();reveal();animateReward(earned);
  if(item){sfx('drop',item.tier);if(closeCall)sfx('phew')}
  else sfx('miss');
}
function reveal(){
  mode('result');
  if(run.duel){duelReveal();party.changed();return}
  const i=run.answers.length-1,r=run.answers[i],q=questions[run.deck[i]];
  const tier=r.tier<0?1:Math.min(r.tier+1,5);
  const list=q.lists[tier].filter(a=>a.name!==r.name);
  const example=list[(run.day+i)%list.length]||q.lists[3][0];
  const hintTier=example.tier;
  const exampleText=(r.tier<0?'One answer':r.tier===5?'Another pick':'A rarer pick')+' &nbsp;<b>'+esc(example.name)+'</b> &nbsp;+'+points[hintTier];
  $('reveal').innerHTML='<div class="kicker" style="color:'+(colors[r.tier]||'#ffb292')+'">'+(party.online&&r.earned?'P'+(r.seat+1)+' · ':'')+(ranks[r.tier]||'No bananas')+'</div>'+
    '<h2 class="answerText'+(r.name.length>21?' long':'')+'">'+esc(r.name)+'</h2><div class="prize"><canvas width="46" height="46"></canvas>+'+r.earned+'</div>'+
    '<div class="alt">'+exampleText+'</div>'+
    menuButton('next',i===6?'SEE RESULTS '+icon('go'):'NEXT QUESTION '+icon('down'),true);
  paintBanana($('reveal').querySelector('canvas'));
  $('next').onclick=advance;party.changed();
}
function advance(){
  if(view!=='result'||party.blocked)return;
  if(party.guest){party.advance();return}
  resetScene(total());
  if(run.answers.length===7){sfx('end');summary()}
  else{sfx('tap');run.remaining=25000;if(run.duel)duelRound();else ask()}
}
function record(){
  if(run.completed)return;
  run.completed=true;
  const s=store.stats;
  s.played++;s.best=Math.max(s.best,total());s.bank+=total();
  s.perfects+=run.answers.filter(a=>a.tier===5).length;
  if(run.daily&&s.last!==run.day){
    s.streak=s.last===run.day-1?s.streak+1:1;s.last=run.day;s.max=Math.max(s.streak,s.max);
  }
}
function summary(){
  mode('summary');const score=total();
  if(run.duel){duelSummary();party.changed();return}
  const caption=run.daily?'Daily trek #'+trekNo(run.day):run.topic?topicNames[run.topic]:'Free play';
  $('summary').innerHTML='<div class="kicker">'+(score===700?'Treasure found!':caption+' · Complete')+'</div><div class="prize"><canvas width="54" height="54"></canvas>'+score+' / 700</div>'+
    '<p class="recap">'+score+' m down</p>'+
    run.answers.map((a,i)=>'<button class="resultLine" data-answer="'+i+'"><small>'+(i+1)+'</small><em>'+esc(a.name)+'</em><b style="color:'+(colors[a.tier]||'#ffa99c')+'">+'+a.earned+'</b>'+icon('small')+'</button>').join('')+
    '<div class="row resultBtns">'+menuButton('copy','Copy score')+menuButton('again','Play again',true)+'</div>';
  paintBanana($('summary').querySelector('canvas'));
  $('summary').scrollTop=0;
  $('summary').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>breakdown(+b.dataset.answer));
  if(party.guest){$('again').disabled=true;$('again').textContent='Host picks next'}
  party.changed();
  $('again').onclick=()=>{if(!party.guest&&!party.blocked){beginReturn();if(view==='returning')party.changed()}};
  $('copy').onclick=async()=>{
    const line=run.answers.map(a=>['🟩','🟢','🟦','🟪','🟧','🍌'][a.tier]||'⬛').join('');
    const text='Chimpillion · '+caption+'\n'+line+'\n'+score+'/700 bananas · '+score+' m · '+zoneName(score);
    try{await navigator.clipboard.writeText(text);$('copy').textContent='Copied!';sfx('tap')}
    catch{openDialog('Copy score','<p style="white-space:pre-line;user-select:text">'+esc(text)+'</p>')}
  };
}
function breakdown(i){
  const q=questions[run.deck[i]],r=run.answers[i];
  openDialog('Question '+(i+1),'<p><strong>'+esc(q.title)+'</strong></p><p>'+esc(r.name)+' · +'+r.earned+' bananas</p>'+
    q.lists.map((list,k)=>'<details '+(k===(r.tier<0?0:r.tier)?'open':'')+'><summary style="color:'+colors[k]+'">'+ranks[k]+' · '+points[k]+'</summary><p>'+
      list.map(a=>a.name).sort((a,b)=>a.localeCompare(b)).map(s=>s===r.name?'<strong>'+esc(s)+'</strong>':esc(s)).join(', ')+'</p></details>').join(''));
}
document.addEventListener('keydown',e=>{
  if(view==='returning')return;
  if(e.repeat&&e.key==='Enter'){e.preventDefault();return}
  if(e.repeat||e.isComposing||$('modal').open)return;
  if(e.key==='Escape'){e.preventDefault();menu();return}
  if(e.target.tagName==='BUTTON'&&e.target.offsetWidth)return;
  if(e.key==='Enter'&&view==='result'){e.preventDefault();if(performance.now()-lastAction>=180)advance()}
  else if(e.key==='Enter'&&view==='home'){e.preventDefault();start(true)}
  else if(view==='play'&&document.activeElement!==$('answer')&&e.key.length===1&&!e.metaKey&&!e.ctrlKey&&!e.altKey)$('answer').focus();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)suspend();
  else{syncSave();resume();if(view==='home')stamp()}
});
window.addEventListener('pagehide',()=>{if(!pauseAt)cacheClock()});
window.addEventListener('pageshow',syncSave);
setInterval(()=>{if(view==='home')stamp();else if(view==='play'&&!pauseAt&&!document.hidden)cacheClock()},2500);
