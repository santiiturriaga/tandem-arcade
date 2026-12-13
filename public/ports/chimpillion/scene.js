'use strict';
// Two drawing planes keep the forest pixel grid stable at any display size.
const forest=$('forest'),stars=$('stars'),bg=forest.getContext('2d',{alpha:false}),fg=stars.getContext('2d');
let W,H,tall,short,dpr,hero,depth=0,travel=null,lastDraw=-1e5,lastHud=-1,playful=-1e5;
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
  return d<80?'Sunlit canopy':d<175?'Hanging gardens':d<280?'Cloud forest':d<400?'Wild understory':d<520?'Fern hollow':d<650?'Twilight grove':d<700?'Moonlit roots':'Forest floor';
}
function resetScene(score){depth=score;travel=null;lastHud=-1;lastDraw=-1e5;playful=-1e5}
function animateReward(n){
  const now=performance.now();
  if(!n||reduced()){resetScene(total());return}
  travel={start:now,from:total()-n,n,duration:830+7*n};
}
function hud(){
  const n=round(depth);
  if(n===lastHud)return;
  lastHud=n;
  $('score').textContent=n;
  $('meters').textContent=n+' m';
  $('zone').textContent=zoneName(n);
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
function place(t,now){
  const home=view==='home';
  if(view==='summary'&&tall)return null;
  let x,y,h;
  if(home){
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
  let pose='idle';
  let p=0;
  if(view==='result'){
    pose=run.answers.at(-1).earned?'cheer':'miss';
    if(travel){
      p=clamp((now-travel.start)/travel.duration,0,1);
      if(p<.8)pose='drop';
      y+=sin(p*Math.PI*2)*h*.09;
    }
  }
  if(now-playful<950&&!reduced()){
    pose='cheer';y-=Math.sin((now-playful)/950*Math.PI)*h*.13;
  }
  if(!reduced())x+=sin(t*2.3-.3)*h*.034;
  const grip=chimpGrip(x,y,h,t,pose);
  vine(grip.x,grip.y,h,home?H*(tall?.205:.166):0,t);
  drawChimp(fg,x,y,h,t,pose);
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
  if(depth<145){
    for(let i=0;i<(tall?2:4);i++){
      const s=i%2?-1:1;
      const x=(.5+s*(.228+.063*sin(t*.48+4.3*i)))*W;
      const y=(.49+sin(2*i+t*.8)*.08+cos(i*4+t*2)*.026+.16*(i-1))*H-depth*unit;
      moth(x,y,unit*.88,t+i,i===1||i===2);
    }
  }
}
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  timer();
  if(now-lastDraw<(reduced()?150:1000/50)&&!travel)return;
  lastDraw=now;
  const t=reduced()?.25:now/1000;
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
