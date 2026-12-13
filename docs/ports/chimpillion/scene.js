'use strict';
// Two drawing planes keep the forest pixel grid stable at any display size.
const forest=$('forest'),stars=$('stars'),bg=forest.getContext('2d',{alpha:false}),fg=stars.getContext('2d');
let W,H,tall,short,dpr,hero,depth=0,travel=null,lastDraw=-1e5,lastHud=-1,playful=-1e5;
let lift=null,treasureAt=null;
const sin=Math.sin,cos=Math.cos,round=Math.round,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function resize(){
  W=innerWidth;H=innerHeight;
  tall=W<=H||W<=850;short=W>H&&H<=600;
  const u=Math.min(H/100,11,W/48);
  const css=document.documentElement.style;
  css.setProperty('--a',H/100+'px');
  css.setProperty('--u',u+'px');
  css.setProperty('--p',clamp(round(Math.min(H/195,W/140)),3,5)+'px');
  css.setProperty('--size',clamp(round(Math.min(W/21,H/36)),short?15:17,25)+'px');
  dpr=Math.min(window.devicePixelRatio||1,2);
  stars.width=round(W*dpr);stars.height=round(H*dpr);
  fg.setTransform(dpr,0,0,dpr,0,0);fg.imageSmoothingEnabled=false;
  const pixel=Math.max(W/700,H/460,Math.min(W/480,H/270,4.6),1.7);
  forest.width=Math.max(165,round(W/pixel));
  forest.height=Math.max(136,round(H/pixel));
  lastHud=-1;fitKeyboard();
}
function fitKeyboard(){
  const v=window.visualViewport;
  if(!v)return;
  const typing=H-v.height>95&&v.scale<1.1;
  document.body.classList.toggle('typing',typing);
  document.body.classList.toggle('compact',typing&&v.height<350);
  if(typing){
    document.body.style.setProperty('--above-keys',round(v.offsetTop+v.height-15)+'px');
    document.body.style.setProperty('--available',Math.max(105,round(v.height-25))+'px');
  }
}
function zoneName(d){
  return d<80?'Treetops':d<175?'Hanging gardens':d<280?'Cloud forest':d<400?'Wild understory':d<520?'Fern hollow':d<650?'Twilight grove':d<700?'Moonlit roots':'Forest floor';
}
function resetScene(score){
  if(score!==700)treasureAt=null;
  depth=score;travel=null;lift=null;lastHud=-1;lastDraw=-1e5;playful=-1e5;
}
function beginReturn(){
  if(view!=='summary')return;
  if(reduced()){if(run.duel)startDuel();else start(false,true,run.topic);return}
  const from=total();
  lift={start:performance.now(),from,duration:780+Math.sqrt(from)*14,topic:run.topic,
    x:hero?hero.x/W:.5,y:hero?hero.y/H:.66,h:hero?hero.h:Math.min(H*.23,W*.42)};
  mode('returning');sfx('return');
}
function animateReward(n){
  const now=performance.now();
  if(!n||reduced()){resetScene(total());return}
  travel={start:now,from:total()-n,n,duration:800+7*n};
}
function hud(){
  const n=round(depth);
  if(n===lastHud)return;
  lastHud=n;
  $('score').textContent=n;
  $('meters').textContent=n+' m';
  if(run?.duel){
    const [a,b]=duelTotals();
    $('score').textContent='P1 '+a+'m';
    $('meters').textContent='P2 '+b+'m';
  }
  let ticks='';
  for(let k=Math.ceil((n-55)/10)*10;k<n+55;k+=10){
    if(k<0||k>700)continue;
    const major=k%50===0;
    ticks+='<span style="top:calc('+(50+(k-n)*.94)+'% - .5em)" class="'+(major?'major':'')+'">'+(major?k+' m':'')+'</span>';
  }
  $('gauge').innerHTML=ticks+'<span class="current" style="top:50%"></span>';
}
function rect(c,x,y,w,h){
  fg.fillStyle=c;fg.fillRect(round(x),round(y),Math.max(1,round(w)),Math.max(1,round(h)));
}
function sparkle(x,y,size,col='#fffbd3'){
  if(size<2)return;
  const u=Math.max(1,round(size/4));
  rect(col,x-u/2,y-size,u,size*2+u);
  rect(col,x-size,y-u/2,size*2+u,u);
  rect(col,x-u,y-u,2.5*u,2.5*u);
}
function vine(x,y,h,top,t){
  const p=Math.max(1,round(h/66));
  const px=round(x),py=round(y);
  function stem(v){return round(px+p*1.7*sin((v-py)/(p*12))+.2*p*sin(v*.2+t))}
  for(let k=py;k>=top;k-=p){
    const x=stem(k);
    rect('#213823',x-p*2,k,4*p,p);
    rect('#6e9d26',x-p,k,2*p,p);
    rect('#a1cd37',x-p,k,p,p);
    if(((py-k)/p|0)%9===3)rect('#476d29',x-p,k,p*2,p);
  }
  for(let y=py-p*10,index=0;y>=top-3*p;y-=p*24,index++){
    let side=index%2?1:-1;
    for(let k=0;k<2;k++){
      const s=k?-side:side;
      const a=stem(y)+p*s,b=y+p*(k?4:0);
      const rows=['..44444','.443343','4433334','4333224','332224.','22244..','44.....'];
      rows.forEach((row,i)=>[...row].forEach((v,j)=>{
        if(v!=='.')rect(['','','#4b9323','#94ca2c','#24492a'][v],a+s*p*j,b-i*p,p,p);
      }));
    }
  }
}
function speech(x,y,h,age){
  const scale=clamp(round(h/58),2,5),w=scale*32,ht=scale*14;
  let px=clamp(round(x+h*.11),6,W-w-6);
  let py=round(y-h*.53-ht*.52-(reduced()?0:scale*2*Math.min(1,age/.35)));
  if(py<Math.max(62,.12*H)) {
    px=clamp(round(x+h*.48),5,W-w-6);py=round(y-h*.35);
  }
  fg.save();
  fg.globalAlpha=reduced()?1:clamp((1.38-age)/.23,0,1);
  const s=scale;
  for(const [border,c] of [[0,'#271729'],[s,'#fffbd5']]){
    rect(c,px+2*s,py+border,w-4*s,ht-border*2);
    rect(c,px+border,py+2*s,w-border*2,ht-4*s);
    rect(c,px+s+border,py+s+border,w-2*s-2*border,ht-2*s-2*border);
    for(let i=0;i<4;i++)rect(c,px+(5-i)*s+border,py+ht+(i-1)*s-border,(6-i)*s-2*border,s);
  }
  fg.fillStyle='#422031';fg.textAlign='center';fg.textBaseline='middle';
  fg.font='700 '+(11*s)+'px Canopy,monospace';
  fg.fillText('Phew!',px+w/2,py+ht/2+s*.22,w-5*s);
  fg.restore();
}
function duelRace(t,now){
  const vertical=tall&&!short,summary=view==='summary';
  const box=$(summary?'summary':'stage').getBoundingClientRect();
  const top=vertical?Math.max(69,H*.105):H*.20;
  const bottom=vertical?box.top-16:H*.82;
  const room=bottom-top;
  if(room<65)return null;
  const size=Math.min(vertical?W*.275:box.left*.302,room*.55,H*.207,200);
  const labelSize=clamp(round(size/6),12,21);
  const rows=duelRows(),totals=duelTotals();
  const f=reduced()||view!=='result'?1:clamp((now-lastAction)/860,0,1);
  const eased=f*f*(3-2*f);
  const scores=rows.map((row,i)=>totals[i]-(row.at(-1)?.earned||0)*(1-eased));
  // Follow the midpoint of the race but keep both seats on the same scale.
  const range=Math.max(vertical?125:220,Math.abs(scores[0]-scores[1])+25);
  const span=Math.max(0,room-size-labelSize*1.45-8);
  const base=Math.max(0,(scores[0]+scores[1]-range)*.5);
  for(let k=0;k<2;k++){
    const x=(vertical?W*(k?.71:.29):box.left*(k?.752:.315))+sin(t*2+k)*size*.018;
    const y=top+size*.52+span*clamp((scores[k]-base)/range,0,1);
    const last=rows[k].at(-1);
    let pose='idle',elapsed=0;
    if(view==='result'){
      pose=last.earned?(f<.86?'drop':'cheer'):'miss';
      if(last.closeCall&&now-lastAction<1350){pose='phew';elapsed=(now-lastAction)/1000}
    }else if(summary)pose=totals[k]>=totals[1-k]?'cheer':'miss';
    else if(view==='play'&&!run.locks[k]&&(party.online||k===run.player)){
      const left=endAt-(pauseAt||performance.now());
      if(left>0&&left<=5000){pose='nervous';elapsed=reduced()?.32:(5000-left)/1000}
    }
    const grip=chimpGrip(x,y,size);
    vine(grip.x,grip.y,size,0,t);
    drawChimp(fg,x,y,size,t+k*.63,pose,elapsed,k);
    if(pose==='phew'&&!vertical&&size>=100)speech(x,y,size,elapsed);
    const tag='P'+(k+1)+' '+round(scores[k])+'m';
    fg.save();fg.font='700 '+labelSize+'px Canopy,monospace';fg.textAlign='center';fg.textBaseline='middle';
    const width=Math.ceil(fg.measureText(tag).width+labelSize*.85),cy=round(y+size*.54+labelSize*.6);
    const color=k?'#87f8ef':'#ffe269';
    rect('#081f23',x-width/2,cy-labelSize*.66,width,labelSize*1.3);
    rect(color,x-width/2,cy+labelSize*.61,width,2);
    fg.fillStyle=color;fg.fillText(tag,round(x),cy);
    fg.restore();
  }
  return null;
}
function place(t,now){
  const home=view==='home';
  if(run?.duel&&!lift&&view!=='returning')return duelRace(t,now);
  if(view==='summary'&&tall&&!short)return null;
  let x,y,h,pose='idle',elapsed=0;
  if(lift){
    const f=clamp((now-lift.start)/lift.duration,0,1);
    const rise=clamp((f-.12)/.61,0,1);
    const k=rise*rise*(3-2*rise);
    h=lift.h+(Math.min(H*.245,W*.41)-lift.h)*k;
    x=W*(lift.x+(.5-lift.x)*k);
    const stretch=sin(Math.min(1,f/.32)*Math.PI);
    const bounce=clamp((f-.71)/.29,0,1);
    y=H*(lift.y+(.31-lift.y)*k+stretch*.105+.075*sin(bounce*Math.PI*1.3)*sin(bounce*Math.PI));
    pose=f<.7?'rise':'cheer';
  }else if(home){
    h=Math.min(H*(short?.227:.255),W*.5,308);
    y=H*(short?.381:tall?.397:.402);
    x=W*.5;
  }else if(tall&&!short){
    const room=$('stage').getBoundingClientRect().top;
    const cap=Math.max(58,H*.115);
    if(room<cap+45)return null;
    h=clamp(room-cap-12,40,Math.min(H*.245,W*.405));
    x=W*.5;y=cap+(room-cap)*.49;
  }else{
    const panel=$(view==='summary'?'summary':'stage').getBoundingClientRect();
    const space=panel.left;
    h=Math.min(space*.54,H*.26);
    x=space*.65;y=H*(short?.52:.466);
  }
  let p=0;
  if(view==='play'&&!$('form').hidden){
    const left=endAt-(pauseAt||performance.now());
    if(left>0&&left<=5000){
      pose='nervous';elapsed=reduced()?.32:(5000-left)/1000;
    }
  }
  if(view==='result'){
    const response=run.duel?duelReaction():run.answers.at(-1);
    pose=response.earned?'cheer':'miss';
    if(travel){
      p=clamp((now-travel.start)/travel.duration,0,1);
      if(p<.8)pose='drop';
      const room=tall&&!short?Math.max(2,$('stage').getBoundingClientRect().top-y-h*.5):h*.58;
      const drop=Math.min(room,h*(.30+travel.n*.0025));
      y+=drop*(Math.sin(p*Math.PI*1.75)*Math.sin(p*Math.PI)**.7);
    }
    if(response.closeCall&&now-lastAction<1380){
      pose='phew';elapsed=Math.max(0,now-lastAction)/1000;
    }
  }
  if(view==='summary'&&total()===700)pose='cheer';
  if(pose==='idle'&&now-playful<950&&!reduced()){
    pose='cheer';y-=Math.sin((now-playful)/950*Math.PI)*h*.13;
  }
  if(!reduced())x+=sin(t*2.3-.3)*h*.034;
  const grip=chimpGrip(x,y,h,t,pose);
  vine(grip.x,grip.y,h,home?H*(tall?.205:.166):0,t);
  drawChimp(fg,x,y,h,t,pose,reduced()&&pose==='phew'?1:elapsed);
  if(travel){
    const count=Math.min(12,Math.ceil(travel.n/10)+2);
    const target=$('fruit').getBoundingClientRect();
    for(let j=0;j<count;j++){
      const f=(p*1.95-j/count*.83);
      if(f<=0||f>=1)continue;
      const ang=Math.PI*2*j/count;
      const sx=x+cos(ang)*h*.64,sy=y+sin(ang)*h*.52;
      const dx=target.left+target.width/2,dy=target.top+target.height/2;
      const k=f*f;
      const tx=sx+(dx-sx)*k+Math.sin(Math.PI*f)*cos(ang)*h*.28;
      const ty=sy+(dy-sy)*k-Math.sin(Math.PI*f)*h*.34;
      const size=Math.max(22,h*.22)*Math.min(1,f*5,(1-f)*7);
      drawBanana(fg,tx,ty,size,t);
      sparkle(tx+size*.37,ty-size*.3,size*.14);
    }
  }
  if(pose==='phew')speech(x,y,h,elapsed);
  return {x,y,h};
}
function moth(x,y,p,t,pink){
  const scale=clamp(round(p),1,4),spread=round(2.2+1.35*sin(t*12));
  const col=pink?'#ff6951':'#ffbe25',edge=pink?'#8f2634':'#ad5b1f';
  for(const d of [-1,1]){
    const v=d===1?0:-spread;
    rect(edge,x+v*scale,y-3*scale,spread*scale,4*scale);
    rect(col,x+v*scale,y-2*scale,spread*scale,2*scale);
    rect(pink?'#ffb187':'#ffe780',x+v*scale,y-scale,spread*scale,scale);
    rect(col,x+(d===1?0:-2)*scale,y+scale,2*scale,scale);
  }
  rect('#342535',x-scale/2,y-scale,scale,3*scale);
}
function ambiance(t){
  const unit=clamp(Math.min(W/480,H/270),1.2,4.6);
  const deep=depth>250;
  for(let i=0;i<(tall?22:50);i++){
    const x=((i*174.375+21*sin(.46*t+4*i))%491)/491*W;
    const y=((i*107.679-t*(4+i%4)-depth*.76+1e6)%310)/310*H;
    const glow=.5+.49*sin(t*(.74+i%3)+i*16);
    if(glow<.27)continue;
    fg.globalAlpha=glow*.84;
    if(i%6===0)sparkle(x,y,unit*glow*2.6,deep?'#a8fff2':'#ffffab');
    else rect(deep?'#cfff9b':'#ffffba',x,y,unit,unit);
  }
  fg.globalAlpha=1;
  if(depth<380){
    const flowers=flowersAt(depth);
    for(const d of [1,-1]){
      const targets=flowers.filter(f=>f.d===d).sort((a,b)=>a.y-b.y);
      if(!targets.length)continue;
      const phase=t*.55+(d>0?.28:2.97);
      const a=targets[0],b=targets.at(-1);
      const progress=clamp(.5-.68*cos(phase),0,1);
      const wings=sin(Math.PI*progress);
      const x=W*(a.x+(b.x-a.x)*progress+d*wings*(.103+.042*sin(phase*3)));
      const y=H*(a.y+(b.y-a.y)*progress-.011+wings*.053*cos(t*3.3));
      moth(x,y,unit*.92,t+(d===1?0:3),d<0);
    }
  }
}
// A brass-bound chest on a mossy outcrop. The hinge stays put while the
// curved lid swings open and the golden bananas rise above its rim.
function treasure(t,age){
  const phone=tall&&!short;
  const center=phone?W*.5:Math.min(W*.22,(view==='summary'?$('summary'):$('stage')).getBoundingClientRect().left*.62);
  const ground=phone?H*.966:H*.827;
  const s=phone?Math.max(1,Math.floor(Math.min(H/180,W/76))):clamp(round(Math.min(H/165,center/42)),2,9);
  const open=clamp((age-.25)/.39,0,1),k=open*(2-open);
  const shake=age<.23?round(sin(age*65)):0;
  const ink='#24172b',gold='#ffce32',edge='#ff8f17',white='#fff3a2';
  fg.save();fg.translate(round(center),round(ground));fg.scale(s,s);
  const r=(x,y,w,h,c)=>{fg.fillStyle=c;fg.fillRect(x,y,w,h)};
  const glow=fg.createRadialGradient(0,-13,1,0,-13,30);
  glow.addColorStop(0,'#ffe572aa');glow.addColorStop(1,'#ffd13d00');
  fg.globalAlpha=.55+.45*k;r(-30,-43,60,60,glow);fg.globalAlpha=1;
  r(-19,0,38,3,'#11213b');r(-15,3,30,2,'#172950');r(-17,-2,34,4,'#21666c');
  r(-16,-3,31,2,'#3dada0');r(-10,-2,18,2,'#152442');
  for(const x of [-18,-15,-12,10,13,16]){
    const h=2+Math.abs(x)%3;
    r(x,-h-1,3,h,'#218c87');r(x,-h-1,2,1,'#a6ee94');r(x,1,2,h,'#20445e');
  }
  fg.translate(shake,-2);
  const lid=-12-round(6*k);
  r(-14,lid-5,28,8,ink);r(-12,lid-7,24,4,ink);r(-9,lid-8,18,2,ink);
  r(-12,lid-4,24,5,'#c55b23');r(-11,lid-6,22,3,'#f1852c');r(-8,lid-7,16,1,'#ffbb48');
  for(const x of [-11,7]){r(x,lid-5,4,6,edge);r(x+1,lid-5,2,5,gold);r(x+1,lid-5,2,2,white)}
  r(-13,lid,26,2,gold);r(-12,lid,24,1,white);
  if(k>0){
    r(-13,lid+2,26,-10-lid,ink);
    r(-11,lid+2,22,-12-lid,'#702d2a');
    for(let i=0;i<16;i++){
      const x=(i*7)%22-11, y=-10-round((3+(i%5))*k);
      r(x,y,3,4,edge);r(x,y,3,2,gold);r(x,y,2,1,white);
    }
    for(let j=-1;j<=1;j++){
      fg.save();
      fg.translate(j*8,-10-round(k*(12-4*Math.abs(j)))+round(sin(t*3+j)));
      if(j<0)fg.scale(-1,1);
      drawBanana(fg,0,0,round((j?12:17)*k),t+j);
      fg.restore();
    }
  }
  r(-14,-12,28,12,ink);r(-12,-1,24,2,ink);r(-13,-10,26,9,'#743021');
  for(const y of [-9,-6,-3]){r(-12,y,24,2,'#ae4524');r(-11,y,19,1,'#d56224')}
  for(const x of [-12,8]){
    r(x,-10,4,9,edge);r(x+1,-10,2,8,gold);
    for(const y of [-8,-4])r(x+1,y,1,1,'#703120');
  }
  r(-14,-12,28,2,gold);r(-13,-12,26,1,white);r(-12,-2,24,1,edge);
  r(-4,-12,8,7,ink);r(-3,-12,6,6,gold);r(-3,-12,6,1,white);
  r(-1,-10,2,2,ink);r(0,-8,1,1,ink);
  if(k>.55)for(let i=0;i<12;i++){
    const f=(age*.52+i*.618)%1;
    const x=round((i%2?-1:1)*(7+(i%6)*2+f*5)),y=-12-round(f*21);
    if(f>.87)continue;
    r(x,y,1,1,white);
    if(f>.25&&f<.6){r(x-1,y,3,1,gold);r(x,y-1,1,3,white)}
  }
  fg.restore();
}
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  timer();
  if(now-lastDraw<(reduced()?150:1000/50)&&!travel&&!lift)return;
  lastDraw=now;
  const t=reduced()?.25:now/1000;
  if(lift){
    const u=clamp(((now-lift.start)/lift.duration-.12)/.64,0,1);
    depth=lift.from*(1-u*u*(3-2*u));
    if(now>=lift.start+lift.duration){
      if(run.duel)startDuel();else start(false,true,lift.topic);
    }
  }
  if(travel){
    const f=clamp((now-travel.start)/travel.duration,0,1);
    depth=travel.from+travel.n*(f*f*(3-2*f));
    if(f===1)travel=null;
  }
  drawForest(bg,forest.width,forest.height,t,depth);
  fg.clearRect(0,0,W,H);
  ambiance(t);
  if(view==='play'||view==='result')hud();
  hero=place(t,now);
  if(depth>=700&&(view==='summary'||view==='result')){
    if(treasureAt===null){treasureAt=now;sfx('treasure')}
    treasure(t,reduced()?3:(now-treasureAt)/1000);
  }
  if(view==='home'){
    const width=Math.min(W*(tall?.962:.756),H*(short?1.1:1.078),1260);
    const y=H*(short?.147:tall?.198:.164);
    drawLogo(fg,round(W/2),round(y+sin(t*1.8)*H*.003),round(width),t);
  }
}
function overChimp(e){
  return hero&&Math.abs(e.clientX-hero.x)<hero.h*.56&&Math.abs(e.clientY-hero.y)<hero.h*.5;
}
stars.onpointermove=e=>stars.style.cursor=overChimp(e)?'pointer':'default';
stars.onclick=e=>{
  if(overChimp(e)){sfx('chimp');playful=performance.now()}
  if(view==='play')$('answer').focus({preventScroll:true});
};
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
resize();home();requestAnimationFrame(frame);
trekRoom.init();
