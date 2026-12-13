import {rng,clamp,rect,line,label} from '../lib/kit.js'

export const meta={
  id:'beat',title:'Beat Street',genre:'Party',color:'#ff62ac',
  goal:'Land 70% of the notes together to win the rooftop crowd.',
  controls:'Tap Space for the left pad or Shift for the right as a note hits the line. Hold notes with tails.',
  tip:'Hold both star tails to earn a harmony. It saves one missed note if your partner hits the same beat.',
  target:11500
}

const {floor,round,max,min,sin,cos,abs}=Math
const colors=['#5ff5ff','#ff819b'],gold='#ffdb62',ink='#100c29'
// 112.5 BPM. Sixteen simulation steps per sixteenth note, including the pickup.
const pulse=16/120, eighth=pulse*2, beat=pulse*4, bars=16, start=beat*2
const due=i=>start+i*eighth
const sustain=.32
const tailed=j=>j>=8&&j%8===0
const perfectEarly=.075,perfectLate=[.084,.115]
const key=(n)=>2**(n/12)
const roots=[0,0,-5,-5,-3,-3,-5,-2,0,0,-5,-5,-3,-3,-5,-2]
const hooks=['a..ba.b.','a.b.a..b','a.ba..b.','a..bb.a.','a.a.b..b','a.ba.b..']
const fills=['a.b.ab.b','a.ba.b.a','a.b.ba.b','a..bab.b']
const flip=row=>[...row].map(n=>n==='.'?n:n==='a'?'b':'a').join('')
function player(notes){
  return {notes,idx:0,hits:0,perfect:0,combo:0,best:0,made:-1,last:-4,pad:'a',tag:'',exact:false,err:0,hold:-1,sung:-1}
}
export function create(seed,solo) {
  const pick=rng(seed)
  const hook=()=>hooks[floor(pick()*hooks.length)]
  const call=hook(),reply=hook(),lift=hook(),fill=fills[floor(pick()*fills.length)]
  const tracks=[0,1].map(i=>{
    // Introduce the pads, trade two phrases, leave space for the bass, then play the fill together.
    const a=i?'a.b.b.a.':call,b=i?reply:'b.a.a.b.'
    return [
      'a.a.a.a.','a.b.a.b.','b.a.b.b.','b.b.a.b.',
      a,i?call:'a.b.b.a.',b,i?'b.a.a.b.':reply,
      'a...b.a.','b...a.b.',i?lift:flip(lift),i?flip(lift):lift,
      i?'b.a.b.a.':'a.b.a.b.',fill,flip(fill),'a.b.b.a.'
    ].join('')
  })
  return {seed,solo,t:0,score:0,p:tracks.map(player),sub:-1,duos:0,duet:-2,bonus:0,hit:0,seen:0,harmony:-3,chords:0,cover:false,saved:-3}
}
function groove(s,step,fx){
  if(step<8){
    if(step%2===0)fx('hat',1.18,step%4?.72:1.16)
    if(step===0||step===4)fx('kick',.96,.75)
    return
  }
  const j=step-8,bar=floor(j/16),v=j%16
  if(bar>=bars){
    if(j===bars*16){
      fx('kick',.92,1.1);fx('bass',.5,1.06);fx('keys',1,.88);fx('lead',1,.58)
    }
    return
  }
  const root=roots[bar],fill=bar%4===3,breakdown=bar===8||bar===9
  if(v===0||!breakdown&&(v===6||v===10||v===8&&bar%2===0||v===14&&fill))fx('kick',1,.94)
  if(breakdown?v===8:v===4||v===12||fill&&v===15)fx('snare',v===15?1.17:1,v===15?.52:.84)
  if(v%(breakdown?4:2)===0||fill&&v>=13||bar>=12&&v%4===3)fx('hat',v%4===2?1.12:.92,v%4===2?.74:.39)
  const bass=[0,null,null,12,null,null,7,null,0,null,10,null,null,7,null,12][v]
  if(bass!==null&&!(v===15&&bar%2===0))fx('bass',key(root+bass-12),.92)
  if(!breakdown&&(v===3||v===11||bar%2&&v===7))fx('keys',key(root+7),.46)
  if(bar>=12&&v%4===1)fx('lead',key(root+[0,3,7,10][floor(v/4)]),.27)
}
function advance(p){
  do p.idx++;while(p.notes[p.idx]==='.')
}
// Resolve only after both judgments so either player can cover an early or late miss.
function cover(s,fx){
  if(!s.cover)return
  for(const [i,p] of s.p.entries()){
    if(p.missed==null||p.missed!==s.p[1-i].made)continue
    s.cover=false;s.saved=s.t;s.hit++
    p.hits++;p.tag='SAVED';p.last=s.t;p.missed=null
    fx('keys',key(roots[floor(s.p[1-i].made/8)]+12),.74)
    return
  }
}
function judge(s,i,u,fx) {
  const p=s.p[i],ai=i&&s.solo
  if(p.idx>=p.notes.length)return
  const late=i?.19:.165
  let err=s.t-due(p.idx)
  const press=ai?err>=-1e-6:u.ap||u.bp
  if(err<-.14||!press&&err<=late)return
  // In overlapping eighth-note windows, a tap for the next pad must survive a missed note.
  if(press&&err>eighth/2&&p.notes[p.idx+1]===(u.ap?'a':'b')&&!!u.ap!==!!u.bp){
    p.missed=p.idx
    advance(p);s.seen++;p.combo=0
    err=s.t-due(p.idx)
  }
  const idx=p.idx,n=p.notes[idx]
  const good=err<=late&&(ai||!!u.ap!==!!u.bp&&(u.ap?'a':'b')===n)
  p.last=s.t;p.pad=n;p.err=err
  if(!ai)s.seen++
  if(good){
    const exact=err>=-perfectEarly&&err<=perfectLate[i]
    p.exact=exact
    p.hits++
    p.made=idx
    if(tailed(idx))p.hold=idx
    p.combo++
    p.best=max(p.best,p.combo)
    if(exact)p.perfect++
    if(!ai)s.hit++
    p.tag=ai?'GROOVE':exact?'PERFECT':err<0?'EARLY':'LATE'
    s.score+=(exact?85:58)+min(15,p.combo)
    const bar=floor(idx/8),root=roots[bar]
    const note=(n==='a'?[0,3,7,10]:[7,10,12,15])[(bar+floor(idx%8/2))%4]
    fx(i?'keys':'lead',key(root+note-(i?0:5)),exact?.91:.66)
    if(idx%8===0&&s.p[1-i].made===idx){
      s.bonus=exact&&s.p[1-i].exact?180:135
      s.duos++;s.duet=s.t;s.score+=s.bonus
      fx('bass',key(root),.76)
    }
  }else{
    p.missed=idx
    p.tag=err>late?'MISS':'WRONG'
    p.combo=0
  }
  advance(p)
}
// Let go early and keep the tap. Only the optional harmony needs both tails.
function sing(s,i,u,fx){
  const p=s.p[i],j=p.hold
  if(j<0)return
  if(!(s.solo&&i)&&!u[p.notes[j]]){p.hold=-1;return}
  if(s.t+1e-7<due(j)+sustain)return
  p.hold=-1;p.sung=j
  if(s.p[1-i].sung!==j)return
  s.harmony=s.t;s.chords++;s.score+=60;s.cover=true
  const root=roots[j/8]
  fx('keys',key(root+12),.59);fx('lead',key(root+7),.42)
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  const sub=floor((s.t+1e-7)/pulse)
  while(s.sub<sub)groove(s,++s.sub,fx)
  judge(s,0,inputs[0],fx)
  judge(s,1,inputs[1],fx)
  cover(s,fx)
  sing(s,0,inputs[0],fx);sing(s,1,inputs[1],fx)
  if(s.t>=due(bars*8)+.8) {
    const win=s.hit>=s.seen*.7
    const perfect=s.p[0].perfect+(s.solo?0:s.p[1].perfect)
    s.end={win,title:win?'Standing ovation!':'One more take',detail:s.hit+' of '+s.seen+' notes landed. '+perfect+' perfect hits, '+s.duos+' duets and '+s.chords+' harmonies.'}
  }
}

// The stage is a 320x180 pixel painting. Notes and labels render separately at full resolution.
const night='#0b0925'
function px(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),w,h)}
function beam(c,x,y,u,v,color,w=1) {
  const steps=max(abs(x-u),abs(y-v),1)
  for(let j=0;j<=steps;j++)px(c,x+(u-x)*j/steps,y+(v-y)*j/steps,w,w,color)
}
function disk(c,x,y,r,color){
  c.fillStyle=color
  for(let h=-r;h<=r;h++){
    const w=round(Math.sqrt(r*r-h*h))
    c.fillRect(round(x)-w,round(y)+h,2*w+1,1)
  }
}
function pixStar(c,x,y,k,color){
  px(c,x-k,y,2*k+1,1,color);px(c,x,y-k,1,k*2+1,color)
  px(c,x-1,y-1,3,3,color);px(c,x,y,1,1,'white')
}
function backglow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  px(c,x-r,y-r,r*2,r*2,g)
}
function canvas(){
  const panel=typeof OffscreenCanvas==='function'?new OffscreenCanvas(320,180):document.createElement('canvas')
  panel.width=320;panel.height=180
  return panel
}
function texture(c){
  const rand=rng(1246)
  const sky=c.createLinearGradient(0,0,0,111)
  ;['#09081f','#3d165e','#942b8c','#ff536f','#ffb165'].forEach((q,i)=>sky.addColorStop(i/4,q))
  px(c,0,0,320,180,sky)
  for(let j=0;j<1800;j++){
    const x=floor(rand()*320),y=floor(rand()*125)
    px(c,x,y,1,1,j%2?'#fc9db015':'#32116721')
  }
  for(let i=0;i<99;i++)px(c,rand()*320,rand()*71,1,1,i%2?'#feddd5':'#b779eb')
  // Broken stripes of the setting sun, neon reflections, antennae and lit apartments.
  disk(c,159,81,32,'#ffce79')
  for(let j=0;j<6;j++)px(c,124,68+j*6,72,j<3?1:3,'#e24584')
  for(let l=0;l<3;l++){
    let x=-3
    while(x<320){
      const w=6+floor(rand()*11)
      const h=13+floor(rand()*(l===0?53:28))+floor(abs(160-x)*.062)
      const y=107+l*8-h
      px(c,x,y,w,h,['#723379','#362069','#170f42'][l])
      px(c,x,y,2,h,['#ae3c8a','#572883','#2a1855'][l])
      if(rand()<.42){
        px(c,x+2,y-4,w-4,4,l===0?'#733379':'#29144e')
        px(c,x+3,y-11,1,8,'#35104c')
        px(c,x+3,y-12,1,2,'#ffa8a2')
      }
      const light=['#ff977e','#ff57bd','#28dcef','#8c68ff'][floor(rand()*4)]
      if(rand()>.6)px(c,x+w-2,y,1,round(h*.7),light)
      for(let iy=3;iy<h-1;iy+=4)for(let ix=2;ix<w-2;ix+=3){
        const q=rand()
        if(q<.76)px(c,x+ix,y+iy,2,q>.3?1:2,q>.32?'#58519a':light)
      }
      x+=w+1
    }
  }
  px(c,0,117,320,63,'#191043')
  for(let y=119;y<171;y++){
    px(c,0,y,320,1,y<132?'#62247e':'#3a1760')
    if(y%4===0)px(c,0,y,320,1,'#b3409a')
  }
  for(let j=0;j<23;j++)beam(c,j*16-16,117,j*24-104,162,'#cb41a9')
  for(let i=0;i<400;i++)px(c,rand()*320,118+rand()*44,1+floor(rand()*4),1,'#12073370')
  for(let i=0;i<22;i++){
    const x=i*16
    px(c,x,100,2,18,'#1d0f41')
    px(c,x,100,1,16,'#5c518a')
  }
  for(const y of [99,114]){
    px(c,0,y,320,3,'#100b2e');px(c,0,y,320,1,'#ec74c9')
  }
  // Overhead lighting truss and diamond braces.
  px(c,0,3,320,3,night)
  px(c,0,14,320,4,night)
  px(c,0,15,320,1,'#7436a0')
  for(let j=0;j<27;j++)beam(c,j*12,j%2?4:14,j*12+12,j%2?14:4,night,2)
  for(const x of [4,75,238,308]){
    px(c,x,0,7,150,'#151036');px(c,x+2,0,3,141,'#553064')
    for(let j=0;j<12;j++) {
      beam(c,x,j*12,x+6,j*12+6,night,2)
      beam(c,x+6,j*12+6,x,j*12+12,night,2)
    }
  }
  for(const x of [88,112,205,229]){
    px(c,x-2,16,4,6,night)
    px(c,x-5,21,11,8,'#161130')
    px(c,x-3,23,7,3,'#6f428c')
    px(c,x-4,28,9,2,x<160?'#8dfbff':'#ff98d3')
  }
}
let city,frame
function lamp(c,x,u,tone) {
  c.save();c.globalCompositeOperation='lighter'
  c.globalAlpha=.16
  for(let y=30;y<=132;y++){
    const k=(y-30)/102,w=round(3+k*19)
    px(c,x+(u-x)*k-w,y,2*w,1,tone)
  }
  c.globalAlpha=.65
  backglow(c,x,29,18,tone+'c5')
  c.restore()
}
function mirror(c,t,energy) {
  const x=160,y=37
  px(c,x-1,0,2,25,night)
  backglow(c,x,y,34,'#ff9df59c')
  disk(c,x,y,15,'#201149')
  disk(c,x,y,14,'#6847b3')
  const tile=['#fd92d8','#ffc9df','#fffdf0','#79f6fc','#5596ea','#9092fc','#9357c1','#552c88']
  for(let j=-4;j<5;j++){
    const v=j*3,rad=floor(Math.sqrt(179-v*v))
    for(let u=-rad;u<rad;u+=3) {
      const k=floor(t*6+j*.67+u/3+16)%8
      px(c,x+u,y+v-1,2,2,tile[k])
    }
  }
  pixStar(c,154,31,3+round(energy*2),'#f4ffff')
  pixStar(c,170,43,3,'#fff0bc')
}
function stack(c,x,i,z){
  px(c,x,83,20,50,night)
  px(c,x+1,84,18,47,'#3b2061')
  for(const y of [94,108,122]){
    disk(c,x+10,y,8,'#120a2e')
    disk(c,x+10,y,6,i?'#d44b92':'#2489ac')
    disk(c,x+10,y,5,'#1c1340')
    disk(c,x+10,y,2+round(z),colors[i])
    px(c,x+9,y-1,2,1,'#fff')
  }
  for(const u of [2,16])for(const v of [85,129])px(c,x+u,v,1,1,'#977ac2')
}
function stage(c,t,z) {
  if(!city){city=canvas();texture(city.getContext('2d'))}
  c.drawImage(city,0,0)
  for(let j=0;j<19;j++) {
    const x=82+(j*79)%155,y=21+(j*47)%54
    if(sin(j+t*4)>.83)pixStar(c,x,y,2,j%2?'#ff9dff':'#bffaff')
  }
  for(let j=0;j<4;j++)lamp(c,[88,112,205,229][j],160+70*sin(.87*t+j*1.85),['#5df8ff','#a18cff','#ff87e0','#ff4781'][j])
  mirror(c,t,z)
  for(let i=0;i<33;i++){
    const h=2+floor(3*(1+cos(t*5+i*.41))+z*3)
    for(let j=0;j<h;j++)px(c,96+i*4,114-3*j,3,2,j>7?'#ffde81':j>4?'#ff6fb2':'#8052b7')
  }
  stack(c,80,0,z);stack(c,221,1,z)
  for(const x of [113,205]){
    backglow(c,x,126,36,x<160?'#60cfff98':'#ff6fd3ab')
    for(let j=0;j<6;j++)px(c,x-20+j*2,134+j,41-j*4,1,'#231047')
  }
}

function reactions(c,s) {
  // Notes leave the instruments on successful taps, even between beats.
  for(const [i,p] of s.p.entries()){
    const f=(s.t-p.last)/.46
    if(!p.combo||f>=1)continue
    const x=round((i?191:129)+(i?-1:1)*(8+9*sin(f*3))),y=round(102-28*f)
    const tone=p.pad==='b'?gold:colors[i]
    c.globalAlpha=min(1,(1-f)*3)
    disk(c,x,y,3,night);px(c,x+1,y-10,3,11,night);px(c,x+2,y-10,6,4,night)
    disk(c,x,y,2,tone);px(c,x+2,y-9,1,10,tone);px(c,x+3,y-9,4,2,tone)
    if(p.exact)pixStar(c,x-5,y-6,2,'#fffed7')
  }
  c.globalAlpha=1
  const lift=(s.t-s.duet)/.84
  if(lift>=1)return
  c.globalAlpha=min(1,(1-lift)*3)
  for(let j=0;j<36;j++){
    const side=j%2?1:-1,f=lift*(.81+.19*cos(j*5)),x=160+side*(70-f*(38+28*sin(j*14)))
    const y=83-f*(80+46*cos(j*3))+f*f*113
    const col=j%3===0&&s.bonus===180?gold:colors[j%2]
    if(j%4===0)pixStar(c,x,y,2,col)
    else px(c,x,y,j%3?2:1,j%3?1:3,col)
  }
  c.globalAlpha=1
}

const hair=[
  '..d......dd....dddd...d....',
  '..dd...ddvvddddbbbbddbbd...',
  '..dbdddvvbbbbbbaaaaaabbd...',
  '...dbbaaaaaaaawwwaaaabbdd..',
  '.ddbbbbbaaaawwwaaabbbbaadd.',
  '..dbbaawwaaaaaabbbaawwaadd.',
  '...daaaaaabbbbbaaaaaabbbbdd',
  '..dbbbbbaaaaaaabbbaaaabbbd.',
  '.dbbaaaabbbbbbbvvvbbaabbbd.',
  '.dbabbbvvvddbvvdddddbaabbdd',
  '..dbbbvvdsssdvvdssssddbbbd.',
  '..dbvvddshhssddsshhssddbd..',
  '..dvvdsshssssssssshhhssd...',
  '..dvvdsssssssssssssssssd...',
  '..dvdsvvvvvvvvvvvvvvvvvvd..',
  '..ddssdwaavvvwdaadvvvwwvd..',
  '..dsstdvwwvvvvdssdvvwwwvd..',
  '..dsttdvvvvvvvdssdvvvvvvd..',
  '...dddtrdddddtssttdddddd...',
  '.....dttrrrsssssssssrtd....',
  '......dttsssdwwwwwdsstd....',
  '.......dttsssddddssstd.....',
  '........ddttsssssstdd......',
  '..........dddddddd.........'
]
const puffs=[
  '.....dddd...........dddd....',
  '...ddbbbvdd.......ddbbavdd..',
  '..dbbaabbvvdddddddvbaaaabvd.',
  '.dbbaabbvbbabbbbbaavbaabbvd.',
  '.dbbwwbbaawwbbaawwwabvvvbbd.',
  '.dbabvbaabbbbbbbbbbbabvvvbd.',
  '.dbvvbavvvbaavvbbaavvabvvbd.',
  '..dvvbvvbbvvvbbvvvbbvbavvd..',
  '..dddvbvvddvvvbbvvvddvvdd...',
  '....dwvddssdddvddddssddwd...',
  '...dawvdshhsssddsshsssdwad..',
  '...dawdsssssssssssshhssdwd..',
  '..dadvdssssssssssssssssdvad.',
  '..davdsvvvvvvvvvvvvvvvvdvad.',
  '..dvwdsvawwvvvaddavvwwvdwvd.',
  '..dvwdsvvabbvvvssvvbbbvdwvd.',
  '..davdsvvvvvvvvssvvvvvvdvad.',
  '...dvdtdddddddssttddddddvd..',
  '....ddtrrrssssssssssrrtd....',
  '.....dttsssdwwwwwwdssstd....',
  '......dttssdddddddsstd......',
  '.......dttssrrrrssssdd......',
  '........ddttsssssddd........',
  '..........ddddddd...........'
]
const body=[
  '......ddddddddddd....',
  '....ddaaawasswaabdd..',
  '...dawwwwbaaaawwwaad.',
  '..dwwaawbbdadbaawaabd',
  '.dwaabbwbbdadbbaabbvd',
  '.daabbvwbbdwdvbbabvvd',
  'dwaabbvbbbdwdvvbabbvd',
  'dwaabbvbbvdddvvaaabvd',
  'dabbbvvbbvdwdvvbaabvd',
  '.dbbvvvbbvdwdvvbabbvd',
  '..ddvvbbvvdbdvvbaavd.',
  '...ddbbaavdddvvaabvd.',
  '....dbbbaabbbbaaabvd.',
  '....ddddddddddddddd..'
]
const axe=[
  '....dddd.....ddd......',
  '...dffffdd..dggd......',
  '..dffgggggddgggd......',
  '..dfggwwwwgggwgd......',
  '..dfgwwwwwwwwggdd.....',
  '...dggwwddddwwgggddd..',
  '..dggwwwddddwwgggggd..',
  '.dgggwwwwwwwwwggggd...',
  'dfggwwwddddwwwgggd....',
  'dfggwwwddddwwggd......',
  'dfgggwwwwwwggggd......',
  '.dfggggwwggdggggd.....',
  '..dffgggggd.dgggd.....',
  '...ddddddd...ddd......'
]
const tones=[
  {d:'#110c2e',v:'#292154',b:'#3561a7',a:'#41f2ee',w:'#e1ffff',s:'#ffb077',t:'#df7053',r:'#f56a66',h:'#ffdb8c',f:'#ffda60',g:'#ff5a56'},
  {d:'#110c2e',v:'#3d1f52',b:'#942c71',a:'#ff68a2',w:'#fff9cf',s:'#cb7259',t:'#914157',r:'#ff8b81',h:'#ffad73',f:'#ffda60',g:'#ff5a56'}
]
const sprites=new Map()
function sprite(c,rows,n,x,y){
  const id=(rows===body?'b':rows===axe?'a':'h')+n
  let panel=sprites.get(id)
  if(!panel){
    const w=max(...rows.map(row=>row.length))
    panel=canvas();panel.width=w;panel.height=rows.length
    const b=panel.getContext('2d')
    rows.forEach((row,v)=>[...row].forEach((ch,u)=>{if(ch!=='.')px(b,u,v,1,1,tones[n][ch])}))
    sprites.set(id,panel)
  }
  c.drawImage(panel,round(x),round(y))
}
function artist(c,i,t,p,z) {
  const a=tones[i],v=round(cos(t*Math.PI/beat)*2),h=round(z*2)
  const hit=p.combo?max(0,1-(t-p.last)*4.5):0,swing=round(sin(t*7+i)*2+hit*3)
  c.save()
  c.translate(i?200:120,136)
  if(i)c.scale(-1,1)
  for(const d of [-1,1]){
    const bend=v+5*d
    beam(c,-3+3*d,-20,bend-3,-12+h,night,8)
    beam(c,bend-3,-12+h,9*d-3,-6,night,8)
    beam(c,-2+3*d,-20,bend-2,-12+h,a.v,5)
    beam(c,bend-2,-12+h,9*d-2,-6,a.v,5)
    beam(c,-2+3*d,-17,bend-2,-11+h,a.b,1)
    px(c,9*d-5,-4,13,6,night)
    px(c,9*d-4,-3,10,3,a.a)
    px(c,9*d-3,0,11,1,a.w)
    px(c,9*d+3,-2,3,2,'#fdf8d2')
  }
  c.translate(v,-17+h)
  sprite(c,body,i,-11,-14)
  sprite(c,i?puffs:hair,i,-14+round(swing*.36),-36+h)
  px(c,-14,-23+h,3,7,a.a)
  px(c,-15,-22+h,2,5,a.w)
  px(c,-14,-21+h,3,2,a.b)
  beam(c,5,-12,-5,2,'#ffe078',2)
  if(!i){
    sprite(c,axe,i,-11,-6)
    beam(c,4,-2,27,-14,night,5)
    beam(c,5,-1,28,-13,'#be6345',3)
    beam(c,5,-1,28,-13,'#ffe8ac')
    for(let j=0;j<6;j++)px(c,7+j*3,-2-j*1.61,1,3,night)
    px(c,27,-16,9,6,night);px(c,28,-15,7,4,'#fa8943')
    for(let j=0;j<3;j++)px(c,27+j*3,-17,2,2,'#ffd3ad')
    beam(c,8,-6,16,-5+swing*.3,night,6)
    beam(c,9,-6,16,-5+swing*.3,a.a,4)
    px(c,15,-9,6,5,night);px(c,16,-9,4,4,a.s)
    beam(c,-11,-7,-3,-4+swing,night,6)
    beam(c,-11,-6,-3,-3+swing,a.a,4)
    px(c,-4,-3+swing,5,4,a.s)
  }else{
    beam(c,-15,4,13,19,night,3)
    beam(c,16,4,-12,19,night,3)
    px(c,-21,-3,45,9,night)
    px(c,-19,-2,41,4,'#df69a7')
    px(c,-18,-1,33,4,'#fff4bb')
    for(let j=0;j<15;j++)px(c,-17+j*2,-1,1,j%4?3:1,night)
    px(c,16,-1,4,3,'#6dfaff')
    for(const d of [-1,1]){
      const dx=round(d*(9+swing*.8))
      beam(c,d*10-1,-9,dx-2,-5+hit*2,night,6)
      beam(c,d*10,-9,dx-1,-5+hit*2,a.a,4)
      px(c,dx-1,-4+hit*2,6,4,a.s)
      px(c,dx+1,-3+hit*2,2,4,a.h)
    }
  }
  c.restore()
}
function crowd(c,t,z) {
  for(let row=0;row<2;row++)for(let j=0;j<23;j++){
    const x=j*15+row*5+round(2*sin(4*t+j)),y=round(151+row*12+4*sin(j*9)-z*(j%4))
    const dark=row?'#0b0922':'#251238',lit=j%3?'#8040a9':'#197dbc'
    disk(c,x,y,6+row,lit)
    disk(c,x,y+1,6+row,dark)
    disk(c,x,y+12,11,dark)
    if(j%3===1){
      const u=x+9+2*sin(t*4),v=y-7-z*4
      beam(c,x+5,y+6,u,v,dark,4)
      px(c,u,v+3,4,2,j%2?'#ff6bb8':'#5ff5ff')
      px(c,u,v-3,1,4,dark);px(c,u+3,v-3,1,4,dark)
    }
  }
}
function box(c,x,y,w,h,b,f,inset=4) {
  rect(c,x+6,y,w-12,h,b);rect(c,x,y+6,w,h-12,b)
  rect(c,x+inset+3,y+inset,w-inset*2-6,h-inset*2,f)
  rect(c,x+inset,y+inset+3,w-inset*2,h-inset*2-6,f)
}
function badge(c,x,y,color,star) {
  if(star){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,r=i%2?7:16
      c.lineTo(x+cos(a)*r,y+sin(a)*r)
    }
    c.fill()
  }else{
    rect(c,x-14,y-3,28,6,color)
    rect(c,x-9,y-7,18,14,color)
  }
}
function track(c,s,i,view) {
  const p=s.p[i],x=i?996:24,accent=colors[i],auto=s.solo&&i===1,local=i&&view.local
  const hit=clamp(1-(s.t-p.last)/.29,0,1)
  const top=77,target=539
  const who=auto?'AUTO':!view.local&&!s.solo&&view.me===i?'YOU':'P'+(i+1)
  box(c,x-4,top-4,268,612,'#080818','#37214b')
  box(c,x,top,260,604,accent,'#100d27')
  rect(c,x+7,top+7,246,42,i?'#512244':'#113e57')
  label(c,who,x+21,top+29,18,accent,'left')
  label(c,p.combo+' STREAK',x+239,top+29,16,'#fffbe9','right')
  rect(c,x+8,130,119,487,i?'#271329':'#111a34')
  rect(c,x+133,130,119,487,'#21172d')
  c.save()
  c.beginPath();c.rect(x+6,130,248,438);c.clip()
  for(let j=0;j<=bars*4;j++){
    const y=target-(due(j*2)-s.t)*110/beat
    if(y<130||y>637)continue
    rect(c,x+8,y,244,j%4?1:3,j%4?'#413557':'#72638b')
  }
  rect(c,x+128,130,4,510,'#423051')
  for(let j=0;j<2;j++) {
    const a=x+68+j*124,col=j?gold:accent
    const active=p.pad===(j?'b':'a')&&hit>.47&&p.combo
    box(c,a-55,target-25,110,50,col,active?col:'#251d40')
    if(!active)badge(c,a,target,col,false)
  }
  line(c,x+6,target,x+254,target,'#fffdeb95',2)
  // Tail and cap travel at the same speed as the head.
  const tail=(j,a,y,col,held)=>{
    const tip=round(target-(due(j)+sustain-s.t)*110/beat)
    if(tip>=y)return
    rect(c,a-17,tip,34,y-tip,'#100b27')
    rect(c,a-13,tip,26,y-tip,col)
    rect(c,a-6,tip,12,y-tip,held?'#ffffff':'#170f3e88')
    box(c,a-23,tip-5,46,12,ink,'#fff4b6',3)
    if(held)badge(c,a,target,'#fff',true)
  }
  if(p.hold>=0)tail(p.hold,x+(p.pad==='a'?68:192),target,p.pad==='a'?accent:gold,true)
  for(let j=p.idx;j<p.notes.length;j++){
    const note=p.notes[j]
    if(note==='.')continue
    const y=round(target-(due(j)-s.t)*110/beat)
    if(y<104)break
    const a=x+(note==='a'?68:192),col=note==='a'?accent:gold
    const star=j%8===0
    if(tailed(j))tail(j,a,y,col,false)
    box(c,a-53,y-20,106,42,star?'#fffcd0':ink,col)
    rect(c,a-43,y-14,86,4,'#ffffffa8')
    rect(c,a-43,y+12,86,4,'#5f28564a')
    badge(c,a,y,ink,star)
  }
  c.restore()
  // Keep judgement outside the falling notes. The pip shows how early or late the tap was.
  const success=p.combo>0
  const col=p.tag==='SAVED'?'#8dffce':success?(p.exact?'#7dffce':gold):'#ff7697'
  rect(c,x+8,569,244,41,'#17112f')
  const visible=s.t-p.last<beat*1.6
  if(p.hold>=0)label(c,'HOLD',x+72,590,17,'#fff3a0')
  else if(visible)label(c,p.tag,x+72,590,17,col)
  else label(c,'TIMING',x+72,590,15,'#ac9fc8')
  const marker=err=>x+round(186+clamp(err/.19,-1,1)*46)
  rect(c,x+137,587,98,5,'#66507a')
  rect(c,marker(-perfectEarly),587,marker(perfectLate[i])-marker(-perfectEarly),5,'#35b590')
  rect(c,x+185,583,2,13,'#e2f9ff')
  if(visible&&p.tag!=='MISS'){
    rect(c,marker(p.err)-4,582,8,15,col)
  }
  if(hit>0){
    c.save()
    c.globalAlpha=min(1,2*hit)
    const u=x+(p.pad==='a'?68:192)
    if(success)for(let k=0;k<9;k++){
      const a=k*2.47,r=28+63*(1-hit)
      const y=target+sin(a)*r
      if(y<565)rect(c,u+cos(a)*r,y,5,5,k%2?col:gold)
    }
    c.restore()
  }
  for(let j=0;j<2;j++){
    const key=auto?(j?'HIGH':'LOW'):local?(j?'/':'ENTER'):(j?'SHIFT':'SPACE')
    const a=x+68+j*124
    box(c,a-55,610,110,48,'#312341',j?gold:accent)
    label(c,key,a,634,j&&local?23:18,ink,'center',900)
  }
}
function hud(c,s) {
  const percent=s.seen?floor(100*s.hit/s.seen):0
  box(c,379,616,522,84,'#08071c','#1e1239')
  label(c,'HITS',420,645,15,'#baa6d5')
  label(c,s.seen?percent+'%':'—',483,645,22,percent>=70?'#70ffbf':'#ffdf7d')
  label(c,'DUETS',564,645,15,'#baa6d5')
  label(c,s.duos,616,645,22,gold)
  label(c,'HARMONIES',695,645,15,'#baa6d5')
  label(c,s.chords,769,645,22,'#92faff')
  const barsLeft=max(0,Math.ceil(due(bars*8)-s.t))
  label(c,barsLeft+'s',848,645,22,'#fff9ec')
  const frac=clamp((s.t-start)/(bars*beat*4),0,1)
  for(let j=0;j<bars;j++)rect(c,404+j*30,670,26,9,j<=frac*bars?colors[j%2]:'#513366')
  if(s.cover||s.t-s.saved<.65){
    const saved=!s.cover,z=saved?(s.t-s.saved)/.65:0
    for(let j=0;j<21;j++){
      const x=317+j*32,h=4+round((1+sin(j*.9-s.t*12))*7+z*16)
      rect(c,x-4,586-h,8,h,j%2?colors[0]:colors[1])
    }
    box(c,475,551,330,44,ink,saved?gold:'#8dffce')
    label(c,saved?'PARTNER SAVED THE NOTE':'HIT TO COVER YOUR PARTNER',640,573,18,ink)
  }
  if(s.t-s.harmony<.62){
    const k=(s.t-s.harmony)/.62
    for(let j=0;j<32;j++){
      const a=j*2.4,r=90+k*(100+j%4*21)
      rect(c,640+cos(a)*r,250+sin(a)*r*.53,6,6,j%3?colors[j%2]:gold)
    }
    box(c,513,229,254,44,ink,'#8dffce')
    label(c,'HARMONY  +60',640,251,21,ink,'center',900)
  }else if(s.t>due(8)-1.5&&s.t<due(8)-.19){
    box(c,485,229,310,44,ink,'#fff9c4')
    label(c,'HOLD THE STAR TAILS',640,251,20,ink)
  }else if(s.t<start||s.t-s.duet<.65){
    const ready=s.t<start
    const msg=ready?'TAP ON THE LINE':s.bonus===180?'PERFECT DUET  +180':'DUET  +135'
    const w=!ready&&s.bonus===180?272:228
    box(c,640-w/2,229,w,44,ink,ready?'#f7f2dc':s.bonus===180?gold:'#e4edff')
    label(c,msg,640,251,21,ink,'center',900)
    if(ready)for(let j=0;j<4;j++)rect(c,536+53*j,279,49,7,s.t>=eighth*j?gold:'#503451')
  }
}
export function draw(c,s,view) {
  if(!frame)frame=canvas()
  const b=frame.getContext('2d')
  const t=s.t,z=(1-(t/beat)%1)**3
  stage(b,t,z)
  reactions(b,s)
  artist(b,0,t,s.p[0],z)
  artist(b,1,t,s.p[1],z)
  crowd(b,t,z+max(0,1-(t-s.duet)*2)*1.8)
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(frame,0,0,1280,720)
  track(c,s,0,view);track(c,s,1,view)
  hud(c,s)
  c.restore()
}
