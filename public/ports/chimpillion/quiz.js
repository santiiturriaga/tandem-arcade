'use strict';
// Answer banks use a compact, human-readable syntax. The first form is the display name.
const questions=[], points=[10,20,35,55,75,100];
const ranks=['Common','Uncommon','Rare','Epic','Legendary','Chimpillion'];
const colors=['#d9ecd5','#abed72','#79e7ff','#d7a6ff','#ffae68','#ffe047'];
const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/\+/g,'plus').replace(/#/g,'sharp').replace(/ø/g,'o').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
// Keep the entire catalog in the HTML. Only index names when a prompt comes up.
function add(cat,title,groups){
  const entry={id:questions.length,cat,title};
  let data;
  for(const field of ['lists','forms','index']){
    Object.defineProperty(entry,field,{enumerable:true,get(){
      if(!data)data=indexAnswers(groups);
      return data[field];
    }});
  }
  questions.push(entry);
}
function indexAnswers(groups){
  const index=new Map(), forms=[];
  const lists=groups.map((group,tier)=>group.split(',').map(s=>{
    const [name,...aliases]=s.trim().split('|');
    const item={name,tier};
    for(const word of [name,...aliases]){
      const key=normalize(word);
      if(!key) continue;
      index.set(key,item);
      forms.push([key,item]);
    }
    return item;
  }));
  return {lists,index,forms};
}
// Small edit distance with adjacent transpositions, used only for an explicit suggestion.
function distance(a,b){
  let older,prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const row=[i];
    for(let j=1;j<=b.length;j++){
      row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])row[j]=Math.min(row[j],1+older[j-2]);
    }
    older=prev;prev=row;
  }
  return prev[b.length];
}
function judge(q,raw){
  const key=normalize(raw);
  if(!key)return {};
  if(q.cat==='logic'){
    const text=raw.trim();
    if(!/^(?:[0-9]+|[1-9][0-9]{0,2}(?:,[0-9]{3})+|[A-Za-z -]+)$/.test(text))return {};
    return {found:q.index.get(key)};
  }
  let found=q.index.get(key);
  if(!found&&!['words','rhymes','names'].includes(q.cat)&&key.length>=4){
    const base=normalize(raw.replace(/^\s*(the|a|an)\s+/i,''));
    found=q.index.get(base)||q.index.get('the'+base);
    if(!found) {
      const variants=[base.replace(/s$/,''),base.replace(/ies$/,'y'),base.replace(/(sh|ch|x|z|s)es$/,'$1')];
      for(const word of variants)if(q.index.has(word)){found=q.index.get(word);break}
    }
  }
  if(found)return {found};
  let limit=key.length<4?0:key.length<8?1:2, best=limit+1, suggestion;
  if(limit)for(const [form,item] of q.forms){
    if(Math.abs(form.length-key.length)>limit||form.length<4)continue;
    const d=distance(key,form);
    if(d<best){best=d;suggestion=item}
    else if(d===best&&item!==suggestion)suggestion=undefined;
  }
  return {suggestion};
}
function randomFrom(seed){
  return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let v=Math.imul(seed^seed>>>15,1|seed);v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296};
}
function shuffle(arr,rng){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function dayNumber(){
  const d=new Date();
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
}
const epoch=Date.UTC(2026,0,1)/86400000;
function trekNo(day){return day-epoch+1}
// Interleave shuffled subject lists at roughly even intervals. This avoids runs
// of the same topic while giving every question the same number of appearances.

const archived=new Set();
const allIds=()=>questions.filter(q=>!archived.has(q.id)).map(q=>q.id);
const topicNames={
  places:'Countries & flags',travel:'Cities & travel',nature:'Animals & nature',
  food:'Food & drink',stuff:'Everyday things',people:'People & places',
  sports:'Sports & games',media:'Movies & music',school:'School & science',words:'Words & names'
};
function topicOf(q){
  const {cat,title,id}=q;
  if(cat==='passport'){
    if(/is known for|national flag/.test(title))return 'places';
    if(/restaurant|food|menu|diner|tea|bakery/.test(title))return 'food';
    return 'travel';
  }
  if(id===375||id===388||/\b(country|nation|flag|countries|continent|national capital|capital city|island nation)\b/i.test(title))return 'places';
  if(['earth','world','sights','journeys'].includes(cat))return 'travel';
  if(['rhymes','names','words','sayings'].includes(cat))return 'words';
  if(['food','bites','pantry'].includes(cat)||[0,11,12,13].includes(id)||/\b(fruit|vegetable|food|kitchen|candy|restaurant|herb|spice)\b/i.test(title))return 'food';
  if(['outdoors','critters','nature','orchard'].includes(cat)||/\b(bird|animal|flower|plant|dog breed|insect|tree)\b/i.test(title))return 'nature';
  if(['arena','sports','arcade'].includes(cat)||[32,33,43,45].includes(id))return 'sports';
  if(['cinema','culture','music','commons'].includes(cat))return 'media';
  if(['science','classroom','general','simple'].includes(cat))return 'school';
  if(['living','shops','heritage'].includes(cat))return 'people';
  return 'stuff';
}
function topicPool(topic){
  return allIds().filter(id=>topicOf(questions[id])===topic);
}
function mixedOrder(ids,rng){
  const subjects=new Map();
  for(const id of ids){
    const key=questions[id].cat;
    if(!subjects.has(key))subjects.set(key,[]);
    subjects.get(key).push(id);
  }
  const sequence=[];
  for(const subject of subjects.values()){
    const phase=rng();
    shuffle(subject,rng).forEach((id,i)=>{
      sequence.push({id,when:(i+phase)/subject.length});
    });
  }
  return sequence.sort((a,b)=>a.when-b.when).map(x=>x.id);
}
const dailyTours=new Map();
function tour(number,seed){
  const key=seed+'-'+number;
  if(dailyTours.has(key))return dailyTours.get(key);
  // Keep each quarter's pool fixed, then vary its sequence on each pass.
  // Adjacent tours therefore can't end and start on the same question.
  const base=mixedOrder(allIds(),randomFrom(seed ^ 0xC41A));
  const result=[];
  const rng=randomFrom((0x81927+number*1013)^seed);
  for(let i=0;i<4;i++){
    const part=base.slice(Math.floor(i*base.length/4),Math.floor((i+1)*base.length/4));
    result.push(...mixedOrder(part,rng));
  }
  if(dailyTours.size>=4)dailyTours.delete(dailyTours.keys().next().value);
  dailyTours.set(key,result);
  return result;
}
function dailyDeck(day){
  // A fresh browser gets a fresh random sequence. Midnight advances seven places.
  const seed=store.dailySeed??=crypto.getRandomValues(new Uint32Array(1))[0];
  const index=(day-Date.UTC(2026,11,12)/86400000)*7;
  const len=questions.length-archived.size;
  return Array.from({length:7},(_,k)=>{
    const n=Math.floor((index+k)/len);
    return tour(n,seed)[index+k-n*len];
  });
}
function practiceDeck(topic=''){
  const ids=topic?topicPool(topic):allIds();
  const bag=topic?(store['order_'+topic]||={}):store;
  const pool=new Set(ids);
  const seen=new Set((bag.freeSeen||[]).filter(id=>pool.has(id)));
  let queue=bag.freeQueue||[];
  const combined=new Set([...seen,...queue]);
  // A save from the original version contains only freeSeen.
  if(queue.length+seen.size!==ids.length||!ids.every(id=>combined.has(id))){
    queue=mixedOrder(ids.filter(id=>!seen.has(id)),Math.random);
  }
  const deck=[];
  function postpone(recent){
    const start=Math.min(28,Math.floor(queue.length/2));
    for(let i=0;i<start;i++){
      if(!recent.has(queue[i]))continue;
      const j=queue.findIndex((id,pos)=>pos>=start&&!recent.has(id)&&questions[id].cat===questions[queue[i]].cat);
      if(j>=0)[queue[i],queue[j]]=[queue[j],queue[i]];
    }
  }
  if(!seen.size)postpone(new Set(store.daily?.deck||[]));
  while(deck.length<7){
    if(!queue.length){
      const recent=new Set([...Array.from(seen).slice(-28),...deck,...(store.daily?.deck||[])]);
      queue=mixedOrder(ids,Math.random);
      postpone(recent);
      seen.clear();
    }
    const index=queue.findIndex(id=>!deck.includes(id));
    const [id]=queue.splice(index,1);
    deck.push(id);seen.add(id);
  }
  bag.freeSeen=Array.from(seen);
  bag.freeQueue=queue;
  // A boundary round must show the old pool's last cards first.
  return deck;
}
