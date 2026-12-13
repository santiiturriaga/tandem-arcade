import { rng,rand,clamp,mix,rect,line,glow,label } from '../lib/kit.js'

export const meta={
  id:'sprint',title:'Rain Check',genre:'Action',color:'#ffe56b',
  goal:'Collect the six ducklings on the island and carry them to the shops at the top.',
  controls:'A/D waddles. W/S hops one lane. Space jumps two. Shift slows cars for both ducks.',
  tip:'Leap onto a gold mark for another leap. Lily pads grow across both lanes so your partner can follow.',
  target:1990
}
// Coordinates are in logical pixels on a 640 × 360 street.
const floor=Math.floor,abs=Math.abs,sign=Math.sign
const rowY=r=>88+r*35
const river=r=>r===4||r===5
const road=r=>r===1||r===2||r===6
const speed=[0,-109,87,0,-46,42,73,0]
const pitch=[0,181,214,0,165,154,189,0]
const radius=[0,29,40,0,51,49,28,0]
const palette=['#52eeff','#ff799c'],night='#11102b',gold='#ffdd63'
const newDuck=i=>({x:i?464:176,face:i?-1:1,row:7,from:7,air:0,span:.28,step:0,lock:0,skip:0,
  slow:0,hold:0,bag:false,total:0,stun:0,home:7})
export function create(seed,solo) {
  const s={seed,solo,t:0,score:0,left:75,home:0,p:[newDuck(0),newDuck(1)],events:[],
    pads:[null,null],shift:0,phase:Array(8).fill(0),pair:-9,who:-1,awake:0,kids:[]}
  for(let r=1;r<7;r++)if(speed[r])s.phase[r]=pitch[r]*rand(s)
  s.phase[5]=132+rand(s)*17
  for(let j=0;j<6;j++)s.kids.push(56+104*j+floor(rand(s)*17)-8)
  return s
}
function velocity(s,r){
  if(river(r))return speed[r]
  return speed[r]*(s.shift>0?.16:1)*(1+.08*s.home)
}
function center(s,x,r,time=0){
  const start=s.phase[r]+velocity(s,r)*time
  return start+Math.round((x-start)/pitch[r])*pitch[r]
}
function pad(s,x,r,time=0,margin=0){
  return river(r)&&s.pads.some(p=>p&&p.until>s.t+time&&abs(p.x-x)<=33-margin)
}
function safe(s,x,r,time=0,margin=0){
  if(!speed[r]||pad(s,x,r,time,margin))return true
  const d=abs(x-center(s,x,r,time))
  return river(r)?d<=radius[r]+2-margin:d>=radius[r]+7+margin
}
function event(s,x,y,type,i,text=''){
  s.events.push({x,y,type,i,t:s.t,text})
  if(s.events.length>10)s.events.shift()
}
function partner(s){
  const p=s.p[1],q=s.p[0]
  if(!p.bag&&(p.total>=3||!s.kids.length||s.awake<s.t))
    return {x:0,y:0,bp:road(q.row)&&!s.shift&&!q.slow}
  if(p.stun||p.air)return {x:0,y:0}
  if(p.row===3&&!p.bag){
    let x=s.kids[0]
    for(const k of s.kids)if(abs(p.x-k)<abs(p.x-x))x=k
    return {x:sign(x-p.x),y:0}
  }
  const ready=(r,d)=>safe(s,p.x,r,d,6)&&safe(s,p.x,r,d+.22,4)
  if(!p.lock){
    if(p.row!==4&&p.row!==1&&!p.skip&&ready(p.row-2,.39))return {x:0,y:-1,ap:true}
    if(ready(p.row-1,.265))return {x:0,y:-1}
  }
  if(road(p.row)&&!safe(s,p.x,p.row,.22,6))
    return {x:sign(velocity(s,p.row)),y:0,bp:!s.shift}
  if(river(p.row))return {x:clamp((center(s,p.x,p.row)-p.x)/30,-.35,.35),y:0}
  return {x:0,y:0}
}
function reset(s,p,i,fx){
  const wet=river(p.row)
  event(s,p.x,rowY(p.row),wet?'splash':'bonk',i)
  p.row=p.from=p.home
  p.stun=.56;p.air=0;p.hold=0
  if(s.t>12)s.left=Math.max(0,s.left-1.5)
  fx(wet?'splash':'hit',wet?1.24:.9,.74)
}
function deliver(s,p,i,fx){
  const together=s.t-s.pair<2.7&&i!==s.who
  event(s,p.x,89,'heart',i,together?'+370':'+280')
  s.pair=s.t;s.who=i;s.home++;p.bag=false;p.total++
  s.score+=together?370:280
  s.left+=2
  p.home=p.row=p.from=7;p.x=i?464:176;p.stun=.56;p.hold=0
  fx('gem',together?1.78:1.44,1)
}
function move(s,u,i,dt,fx){
  const p=s.p[i]
  for(const k of ['skip','slow','lock','hold','stun'])p[k]=Math.max(0,p[k]-dt)
  if(!i&&(u.x||u.y||u.ap||u.bp))s.awake=s.t+5
  if(u.bp&&!p.slow&&!s.shift){
    s.shift=2.7;p.slow=8.5
    event(s,p.x,rowY(p.row),'slow',i,'SLOW!')
    fx('hum',1.65,.82)
  }
  if(p.stun)return
  if(u.ap)p.hold=.28
  if(u.x){p.face=sign(u.x);p.step+=dt*12}
  p.x=clamp(p.x+u.x*164*dt,18,622)
  if(p.air){
    p.air=Math.max(0,p.air-dt)
    if(p.air)return
    p.lock=.085
    event(s,p.x,rowY(p.row),'step',i)
    if(p.span>.3&&river(p.row)&&abs(p.x-center(s,p.x,p.row))<=14){
      p.skip=0
      s.pads[i]={x:p.x,until:s.t+3.5}
      event(s,p.x,rowY(p.row),'heart',i,'LEAP READY')
      fx('splash',1.75,.51)
      fx('gem',1.73,.51)
    }
  }else if(river(p.row)&&!pad(s,p.x,p.row))p.x+=dt*velocity(s,p.row)
  if(!safe(s,p.x,p.row)||p.x<17||p.x>623){reset(s,p,i,fx);return}
  if(p.row===3){
    p.home=3
    const idx=s.kids.findIndex(x=>abs(x-p.x)<=22)
    if(!p.bag&&idx>=0){
      p.bag=true;s.kids.splice(idx,1)
      event(s,p.x,rowY(p.row),'heart',i)
      fx('pop',1.61,.8)
    }
  }
  if(p.row===7)p.home=7
  if(p.row===0&&p.bag){deliver(s,p,i,fx);return}
  if(p.lock)return
  const big=p.hold>0&&!p.skip,d=sign(u.y)||(big?-1:0)
  if(!d)return
  const next=clamp(p.row+d*(big?2:1),p.bag?0:3,7)
  if(next===p.row)return
  p.from=p.row;p.row=next;p.hold=0
  p.air=p.span=big?.39:.265
  if(big)p.skip=1.65
  fx('jump',big?1.37:1+i*.15,.36)
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  s.left=Math.max(0,s.left-dt)
  s.shift=Math.max(0,s.shift-dt)
  for(let i=0;i<2;i++)if(s.pads[i]?.until<=s.t)s.pads[i]=null
  while(s.events.length&&s.t-s.events[0].t>.7)s.events.shift()
  for(let r=1;r<=6;r++)s.phase[r]+=velocity(s,r)*dt
  move(s,inputs[0],0,dt,fx)
  move(s,s.solo?partner(s):inputs[1],1,dt,fx)
  if(s.home===6){
    s.score+=floor(s.left*7)
    s.end={win:true,title:'High and dry!',detail:`Six ducklings reached the shops with ${floor(s.left)} seconds to spare.`}
  } else if(!s.left)s.end={win:false,title:'Last bus home',detail:`You got ${s.home} of six ducklings to shelter before curfew.`}
}

// All painted scenery, sprites and weather share the same 640 × 360 pixel grid.
const box=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
const pixelLine=(c,x,y,x2,y2,hue)=>{
  const n=Math.max(abs(x-x2),abs(y-y2),1)
  for(let j=0;j<=n;j++)box(c,mix(x,x2,j/n),mix(y,y2,j/n),1,1,hue)
}
function gradient(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function shine(c,x,y,r,hue){
  box(c,x-r,y,2*r+1,1,hue);box(c,x,y-r,1,2*r+1,hue)
}
function heart(c,x,y,hue){
  box(c,x-4,y-3,3,1,hue);box(c,x+1,y-3,3,1,hue)
  box(c,x-5,y-2,10,3,hue);box(c,x-4,y+1,8,1,hue)
  box(c,x-3,y+2,6,1,hue);box(c,x-2,y+3,4,1,hue);box(c,x-1,y+4,2,1,hue)
}
const letters={
  A:[14,17,17,31,17,17,17],E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
  L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],
  O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
  T:[31,4,4,4,4,4,4],V:[17,17,17,17,10,10,4],Y:[17,17,10,4,4,4,4],
  2:[14,17,1,2,4,8,31],4:[2,6,10,18,31,2,2]
}
function neon(c,msg,x,y,hue) {
  for(let j=0;j<msg.length;j++)
    for(let k=0;k<7;k++)
      for(let b=0;b<5;b++)
        if(letters[msg[j]][k]&(16>>b))box(c,x+j*12+2*b,y+k*2,2,2,hue)
}
const shops=[
  [0,114,'24H','#4cf5ff','#097dab','#ffd36d'],
  [114,113,'TEA','#ffa7d0','#cc316f','#ff9964'],
  [227,166,'RAMEN','#ffb354','#c94248','#ffe07b'],
  [393,119,'VINYL','#b4a0ff','#7f47b3','#ef7dd4'],
  [512,128,'OPEN','#68ffe3','#167f89','#a8eaff']
]
function shop(c,r,id){
  const [x,w,msg,hue,base,warm]=shops[id]
  c.save();c.translate(x,0)
  box(c,0,0,w,82,'#18142f')
  box(c,4,5,w-9,72,'#332044')
  for(let j=0;j<16;j++){
    const y=3+j*5
    box(c,5,y,w-10,1,'#160f2b')
    for(let u=8+(j%2)*8;u<w-8;u+=16)box(c,u,y+1,1,4,'#150e29')
  }
  for(let j=9;j<w-21;j+=25){
    box(c,j,0,22,23,night)
    box(c,j+2,0,18,20,r()>.44?'#724870':'#3b325a')
    box(c,j+4,0,7,17,r()>.54?'#df8584':'#493761')
    for(let k=0;k<4;k++)box(c,j+2,k*5,18,1,'#292047')
    box(c,j+8,0,2,20,night)
    box(c,j-1,19,24,2,'#696295')
  }
  box(c,6,49,w-12,31,night)
  for(let j=8;j<w-18;j+=15){
    box(c,j,51,13,23,gradient(c,53,22,warm,base,'#3e234d'))
    box(c,j,53,13,2,'#ffeebb')
    box(c,j,57,13,1,night)
    if((j-8)/15%3===1){
      box(c,j+2,58,9,14,'#462749');box(c,j+3,59,7,12,warm)
      box(c,j+9,64,2,2,night)
    }else{
      for(let a=0;a<5;a++)box(c,j+a*2+1,65-floor(r()*7),1+floor(r()*3),6,r()<.5?'#633657':'#bd5366')
      box(c,j,66,13,2,'#2b1635')
      box(c,j+1,68,11,2,'#ffdca5')
      box(c,j+1,58,2,7,'#fffac080')
    }
    box(c,j,73,13,1,'#fff4b8')
  }
  box(c,2,22,w-4,25,night)
  box(c,5,23,w-10,22,base)
  box(c,6,24,w-12,20,hue)
  box(c,7,25,w-14,18,'#241331')
  const tx=floor(w/2-msg.length*6)+9
  glow(c,w*.5,35,57,base+'ab')
  neon(c,msg,tx+1,29,base)
  neon(c,msg,tx,27,hue)
  const u=tx-16
  if(id===0){
    box(c,u-5,30,10,9,hue);box(c,u-3,31,6,7,base)
    box(c,u-7,27,14,2,warm);box(c,u-2,25,4,2,warm)
  }else if(id===1)heart(c,u,34,hue)
  else if(id===2){
    box(c,u-9,34,18,2,'#fffbd4');box(c,u-7,36,14,2,'#ffcb68')
    box(c,u-5,38,10,2,hue);box(c,u-4,40,8,1,'#fff')
    for(let j=-4;j<=4;j+=4)for(let k=0;k<6;k++)box(c,u+j+(k%4<2?1:0),27+k,1,1,'#ffecd4')
  }else if(id===3){
    box(c,u-5,28,10,12,hue);box(c,u-6,30,12,8,hue)
    box(c,u-4,30,8,8,night);box(c,u-2,32,4,4,warm)
  }else shine(c,u,34,6,'#e4ff99')
  for(let a=0;a<4;a++)box(c,4-a,45+a,w-8+2*a,1,a%2?base:hue)
  for(let a=3;a<w-6;a+=8){
    const even=(a-3)%16===0
    box(c,a,48,8,5,even?base:'#ffe4c1')
    box(c,a+1,53,6,1,even?base:hue)
    box(c,a,50,8,1,'#23113240')
  }
  box(c,3,76,w-6,3,'#2c1d43');box(c,3,76,w-6,1,warm)
  for(const u of [4,w-7]){
    box(c,u-2,52,6,26,night);box(c,u,52,1,22,hue)
    box(c,u-2,55,6,9,base);box(c,u-2,57,6,5,warm)
    box(c,u-1,56,2,6,'#fffade')
    glow(c,u,60,15,hue+'6b')
  }
  c.restore()
}
function puddles(c,r,y,h,n) {
  for(let j=0;j<n;j++){
    const u=floor(r()*640),v=y+floor(h*r())
    box(c,u,v,1+floor(13*r()),1,j%3?'#99cdff1a':'#08072970')
  }
}
function reflections(c,r,y,h,alpha){
  c.save();c.globalAlpha=alpha
  for(const [x,w,,hue,base,warm] of shops){
    for(let i=0;i<4;i++){
      const light=[hue,warm,base,base][i]
      const u=floor(x+w*(i+.47)/4)
      for(let j=0;j<h;j++){
        if(r()<.31)continue
        const q=1+floor(r()*16)
        box(c,u-q/2+floor(r()*14)-7,y+j,q,1,light)
      }
    }
  }
  c.restore()
}
function sidewalk(c,r,y,h,median) {
  box(c,0,y,640,h,gradient(c,y,h,'#45446f','#3c345a','#282747'))
  for(let j=0;j<h;j+=8){
    box(c,0,y+j,640,1,'#1d2140')
    for(let x=j%16;x<640;x+=19){
      box(c,x,y+j,1,8,'#1d2140')
      if(r()<.35)box(c,x+1,y+j+1,17,6,r()<.5?'#8371a322':'#050e2b2d')
    }
  }
  puddles(c,r,y,h,120)
  reflections(c,r,y,h,.18)
  box(c,0,y,640,2,median?'#f5a961':'#95cadf')
  box(c,0,y+h-4,640,4,'#171534')
  for(let x=0;x<640;x+=16){
    box(c,x,y+h-5,15,2,x%32?'#67639a':'#c1a8bd')
    if(x%32)box(c,x,y+h-3,15,1,'#4b4674')
  }
}
function scenery(c){
  const r=rng(915)
  box(c,0,0,640,360,'#171939')
  for(let j=0;j<shops.length;j++)shop(c,r,j)
  for(let i=0;i<3;i++)for(let x=0;x<640;x++){
    const y=4+i*3+floor(Math.sin(x*.018+i)*6)
    box(c,x,y,1,1,night)
    if(i===0&&x%14===0){box(c,x,y,1,3,night);box(c,x-1,y+3,3,2,'#fff4a8')}
  }
  for(const [y,h] of [[105,70],[280,36]]){
    box(c,0,y,640,h,gradient(c,y,h,'#18172e','#232645','#111630'))
    for(let j=0;j<1300;j++)box(c,r()*640,y+floor(r()*h),1+floor(r()*4),1,j%2?'#8b8fd119':'#090c293d')
    for(let j=0;j<4;j++){
      const x=46+174*j
      glow(c,x,y+14,68,shops[j][3]+'35')
      for(let k=0;k<4;k++)box(c,x+22*k,y+3,2,h-6,'#0c092134')
    }
    puddles(c,r,y,h,172)
    reflections(c,r,y,h,.28)
    for(const x of [67,548])for(let n=0;n<h-4;n+=8){
      box(c,x,y+3+n,26,5,'#a8b1d044')
      box(c,x,y+3+n,16,1,'#dde4f540')
    }
    if(h>38)for(let x=2;x<640;x+=33)box(c,x,y+34,19,2,'#ebd8ad8f')
    for(const yy of [y+1,y+h-2])box(c,0,yy,640,1,'#e8876966')
  }
  box(c,0,210,640,70,gradient(c,210,70,'#0c2449','#086184','#123056','#045771'))
  for(let j=0;j<370;j++){
    const x=r()*640,y=210+floor(r()*70)
    box(c,x,y,2+r()*18,1,j%2?'#1d9bb482':'#190b3f72')
  }
  reflections(c,r,212,66,.46)
  for(const y of [211,278])box(c,0,y,640,2,'#97e4ef80')
  sidewalk(c,r,79,26,false);sidewalk(c,r,175,35,true);sidewalk(c,r,316,44,false)
  for(const y of [188,333])for(const x of [12,628]){
    box(c,x-12,y,24,12,night);box(c,x-10,y+2,20,8,'#7d4764')
    box(c,x-11,y+2,22,2,'#f4a76f')
    for(let j=0;j<14;j++){
      const u=x+floor(r()*19)-10,v=y-floor(r()*8)-3
      box(c,u,v,4,6,'#09283d');box(c,u,v,3,2,j%2?'#24a896':'#61d489')
    }
  }
  for(const x of [110,320,530]){
    box(c,x-12,344,24,7,night)
    for(let j=-9;j<10;j+=3)box(c,x+j,345,1,5,'#525077')
  }
}

const paint=[
 ['#fac647','#fffdb4','#d9742e'],['#ee4466','#ffbd94','#992b58'],['#6c61db','#c3caff','#392f82'],
 ['#24cdb9','#affff9','#156693'],['#eb7a36','#ffe888','#b23858'],['#e75fb1','#ffb9dc','#993175']
]
function car(c,k,bus){
  const [hue,light,dark]=paint[k],w=bus?40:28
  const b=(x,y,l,h,col)=>box(c,x,y,l,h,col)
  b(-w+1,9,w*2,5,'#0d0a27b9')
  b(-w+5,13,w*2-7,2,dark+'9a')
  b(-w,-4,2*w,12,night);b(1-w,-6,2*w-3,17,night)
  if(bus){
    b(-w+1,-14,w*2-4,9,night);b(-w+4,-16,2*w-9,3,night)
    b(-w+3,-13,2*w-8,15,hue);b(-w+5,-15,2*w-12,2,light)
    for(let j=0;j<7;j++){
      const x=-w+5+j*10
      b(x,-12,9,10,night);b(x+1,-11,7,7,j%2?'#77b7d3':'#dec4a0')
      b(x+2,-10,5,1,'#ebffff')
      b(x+2,-5,5,2,'#485283')
    }
    b(-w+6,-17,14,2,'#e3d4bc');b(12,-17,11,2,'#e3d4bc')
  }else{
    for(let j=0;j<6;j++){
      b(-21+j,-5-j*2,40-j*2,3,night)
      if(j<5)b(-19+j,-5-j*2,36-j*2,2,hue)
    }
    b(-15,-14,27,2,light)
    b(-16,-11,30,7,night)
    b(-14,-10,11,5,'#485886');b(0,-10,12,5,'#4678a0')
    for(let j=0;j<5;j++){
      b(-12-j,-10+j,2,1,'#93a1d0')
      b(6-j,-10+j,3,1,'#afe7ef')
    }
    if(k===0){b(-7,-18,12,4,night);b(-6,-17,10,2,'#fff8b9')}
  }
  b(2-w,-4,w*2-4,12,hue);b(1-w,-2,w*2-2,7,hue)
  b(2-w,-4,2*w-5,1,light)
  b(1-w,5,w*2-3,3,dark)
  b(2-w,7,w*2-4,1,light)
  b(1-w,0,6,3,'#e52d58');b(1-w,0,5,2,'#ffb5a2')
  b(w-6,-2,5,4,'#ffd784');b(w-5,-1,5,2,'#ffffce')
  b(w-5,5,5,2,'#8793b2');b(-w,5,5,2,'#a1a3c0')
  if(bus){
    b(-w+10,0,40,3,light);b(w-22,-10,9,17,night)
    b(w-21,-9,3,13,'#3b5480');b(w-17,-9,3,13,'#7e94b8')
    b(-11,-13,10,3,'#ffc64e')
  }else if(k===0){
    for(let j=-10;j<=8;j+=4){b(j,0,2,2,night);b(j+2,2,2,2,night)}
  }else{
    b(-2,-3,1,9,dark);b(10,-3,1,7,dark);b(-8,-2,3,1,night);b(5,-2,3,1,night)
  }
  for(const x of [10-w,w-10]){
    b(x-5,3,10,10,night);b(x-6,5,12,6,night)
    b(x-3,5,6,6,'#76799d');b(x-2,6,4,4,'#2e2b5e');b(x-1,6,2,1,'#e1e2fa')
  }
  glow(c,w,0,12,'#fff1948f');glow(c,1-w,1,9,'#ff365585')
  for(let j=0;j<9;j++)b(w+j,1-floor(j/3),1,2+floor(j/2),'#fffad829')
}
function barge(c,w) {
  const b=(x,y,l,h,col)=>box(c,x,y,l,h,col)
  b(-w,7,2*w,7,'#112142');b(-w+5,12,2*w-10,4,'#e5fbffa6')
  b(-w,-11,2*w,21,'#18132c');b(-w+1,-10,2*w-2,17,'#93503d')
  for(let j=0;j<4;j++){
    const y=-10+j*4
    b(-w+2,y,w*2-4,3,j%2?'#db8350':'#c36741')
    b(-w+2,y,w*2-4,1,j%2?'#ffd686':'#ffab67')
    for(let x=5-w+(j%2)*14;x<w-5;x+=26){
      b(x,y,1,3,'#753957');b(x+2,y+1,1,1,'#60324a');b(x+4,y+1,7+j*2,1,'#f8c8838f')
    }
  }
  b(-w+1,7,w*2-2,3,'#784051')
  for(const x of [3-w,w-9]){
    b(x,-12,6,24,night);b(x+1,-11,4,21,'#ff974b')
    for(let j=-10;j<10;j+=5)b(x+1,j,4,2,'#fff2ac')
    b(x,-10,6,2,'#fff5c2')
  }
  for(const x of [15-w,w-21]){b(x,8,6,2,'#ffde83');glow(c,x+2,9,9,'#ffe27477')}
}
function duck(c,i,blink,step,young=false){
  const b=(x,y,w,h,hue)=>box(c,x,y,w,h,hue)
  const sun='#ffdf53',cream='#fff6a6',bill='#ff922f',accent=i?'#ff557d':'#19cfe6',dark=i?'#bd2857':'#146bb0',hue=palette[i]
  // Webbed feet, rounded tail, raincoat and the folded near wing.
  for(const d of [-1,1]){
    const y=d*step>0?-4:-2
    b(d*5-3,y-1,8,4,night);b(d*5-2,y,6,2,bill)
  }
  b(-13,-14,21,10,night);b(-10,-16,20,13,night);b(-7,-5,14,3,night)
  b(-16,-14,7,4,night);b(-14,-11,6,4,night)
  b(-14,-13,6,3,cream);b(-12,-11,5,3,sun)
  b(-10,-13,18,8,young?sun:accent);b(-7,-6,14,2,young?bill:dark)
  b(2,-12,5,7,young?cream:hue)
  b(-11,-12,10,5,young?bill:dark);b(-10,-12,9,4,sun);b(-9,-12,6,2,cream)
  if(!young)b(7,-10,2,2,'#fff5b8')
  // Head and beak.
  b(-8,-26,19,12,night);b(-10,-24,23,9,night);b(-6,-28,14,16,night)
  b(-6,-26,15,12,sun);b(-8,-24,19,8,sun);b(-6,-16,15,3,'#ffbb44')
  b(-3,-25,12,10,cream);b(-1,-20,10,6,'#fff3a4')
  if(young){b(-4,-30,3,4,night);b(-2,-29,3,4,night);b(-3,-28,3,3,sun)}
  if(blink)b(4,-20,4,1,night)
  else{b(4,-23,4,5,night);b(5,-23,2,2,'#fffefa')}
  b(-3,-18,5,2,'#ff9268')
  b(9,-20,7,6,night);b(14,-19,4,4,night)
  b(10,-19,6,4,bill);b(10,-19,6,1,'#ffbd36');b(11,-16,5,1,'#ea6039')
  if(young)return
  b(-9,-29,18,5,night);b(-6,-32,12,6,night)
  b(-7,-28,15,4,accent);b(-5,-30,10,4,accent)
  b(-5,-30,9,1,hue);b(-7,-28,3,2,hue);b(4,-29,2,4,dark)
  b(-12,-26,27,3,night);b(-11,-26,24,2,hue)
  b(-12,-24,4,5,night);b(-11,-24,2,4,accent)
  b(0,-29,3,3,'#fff9ae');b(1,-29,1,2,'#ffac4e')
}
function canvasFor(c,w,h){
  const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas?.ownerDocument?.createElement('canvas')
  if(a){a.width=w;a.height=h}
  return a
}
let painted,scene
function prepare(c){
  const bg=canvasFor(c,640,360)
  if(!bg)return
  scenery(bg.getContext('2d'))
  const sprite=(w,h,fn)=>{
    const a=canvasFor(c,w,h),g=a.getContext('2d')
    g.translate(w/2,h/2);fn(g)
    return a
  }
  const cars=Array.from({length:12},(_,i)=>sprite(106,40,g=>car(g,i%6,i>=6)))
  const boats=[49,51].map(w=>sprite(112,40,g=>barge(g,w)))
  const ducks=Array.from({length:12},(_,j)=>sprite(40,36,g=>{
    g.translate(0,14)
    duck(g,floor(j/4),j%4>1,j%2?1:-1,j>=8)
  }))
  painted={bg,cars,boats,ducks}
  scene=canvasFor(c,640,360)
}

function transport(c,s,r){
  const y=rowY(r),water=river(r),w=radius[r]
  const dir=sign(speed[r])
  const first=floor((-w-s.phase[r])/pitch[r])
  for(let n=first;;n++){
    const x=Math.round(s.phase[r]+n*pitch[r])
    if(x>640+w+14)break
    if(x< -w-14)continue
    let k=((n+r*2)%6+6)%6
    if(r===2)k+=6
    c.save();c.translate(x,y);c.scale(dir,1)
    if(water){
      if(painted)c.drawImage(painted.boats[r===4?1:0],-56,-20)
      else barge(c,w)
    } else {
      const [hue]=paint[k%6]
      for(let j=0;j<5;j++){
        box(c,-w+5+(j%2)*7,12+j,2*w-15-j*3,1,hue+'47')
        box(c,w-6+(j%2)*2,10+j,7,1,'#fff4c287')
      }
      if(painted)c.drawImage(painted.cars[k],-53,-20)
      else car(c,k%6,r===2)
    }
    for(let j=0;j<6;j++){
      const f=(s.t*(water?1.5:3)+j*.37)%1
      box(c,-w-12*f+1,9+Math.cos(j*3)*(water?7:2)-Math.sin(f*3.14)*4,water?4:2,1,'#bafaff9f')
    }
    c.restore()
  }
}
function bird(c,x,y,i,face,step,k,blink){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(k*face,k)
  const j=4*i+(blink?2:0)+(step>0?1:0)
  if(painted)c.drawImage(painted.ducks[j],-20,-32)
  else duck(c,i,blink,step,i===2)
  c.restore()
}
function lead(c,s,i,view){
  const p=s.p[i],u=1-p.air/p.span,t=s.t
  const tier=mix(p.from,p.row,u),y=rowY(tier),jump=Math.sin(Math.PI*u)*(p.span>.3?24:12)
  const other=s.p[1-i],overlap=abs(p.row-other.row)<1&&abs(p.x-other.x)<32
  const x=clamp(p.x+(overlap?(i?1:-1)*(32-abs(p.x-other.x))/2*(s.p[0].x>s.p[1].x?-1:1):0),17,623)
  const foot=y+13-jump-Math.sin(p.step)*1.7
  if(p.stun)c.globalAlpha=.52+.25*Math.sin(t*34)
  box(c,x-13,y+9,26,5,'#100b30a5')
  box(c,x-10,y+13,20,2,palette[i]+'7d')
  if(p.bag)bird(c,x-p.face*12,foot-15,2,p.face,1,.56,false)
  bird(c,x,foot,i,p.face,Math.sin(p.step),1,(t+i*.39)%3.25<.1)
  if(p.bag)heart(c,x-p.face*13,foot-36,'#ff7499')
  if(!view.cover){
    const hue=palette[i]
    for(let j=0;j<4;j++)box(c,x-4+j,foot-39+j,9-2*j,1,hue)
    if(!p.bag&&p.row===3&&!p.air&&s.kids.length){
      const nearest=s.kids.reduce((a,b)=>abs(a-x)<abs(b-x)?a:b)
      const d=sign(nearest-x)
      for(let j=-4;j<=4;j++)box(c,x+d*(27-abs(j)),foot-12+j,3,1,gold)
    }
  }
  c.globalAlpha=1
}
function frame(c,s,view){
  c.imageSmoothingEnabled=false
  if(painted)c.drawImage(painted.bg,0,0)
  else scenery(c)
  const t=s.t
  for(const [x,w,,hue] of shops){
    const sweep=floor((t*25+x)%(3*w))
    if(sweep<w-12)shine(c,x+6+sweep,24,2,'#fff5c5')
    for(let j=0;j<5;j++){
      const u=x+floor(w*(j+.5)/5)+Math.sin(t*3+j)*3
      const y=84+floor((t*24+j*59+x)%88)
      box(c,u,y,3+j%3,1,hue+'66')
    }
  }
  for(let j=0;j<38;j++){
    const v=j%2?1:-1
    box(c,(j*77+v*t*18+12800)%640,213+(j*43)%64,2+j%9,1,'#e4fffb7d')
  }
  for(const r of [1,2,4,5,6])transport(c,s,r)
  if(!view.cover)for(const r of [4,5]){
    const y=rowY(r)+8
    for(let x=center(s,0,r);x<660;x+=pitch[r]){
      box(c,x-14,y-1,28,4,night)
      box(c,x-13,y,26,2,gold)
      for(let j=0;j<4;j++)box(c,x-j,y-6+j,1+j*2,1,gold)
    }
  }
  for(const [i,p] of s.pads.entries())if(p){
    const left=p.until-t
    for(const r of [4,5]){
      const y=rowY(r)+2
      for(let j=-1;j<=1;j++){
        const x=p.x+j*21,v=y+Math.sin(t*5+j+r)*1.5
        box(c,x-11,v-7,23,17,night)
        box(c,x-13,v-4,27,11,night)
        box(c,x-10,v-6,21,13,'#168569')
        box(c,x-12,v-3,25,8,'#38bf78')
        box(c,x-8,v-5,17,6,'#94ed86')
        pixelLine(c,x,v,x+j*9,v+4,'#1b805e')
        if(j)shine(c,x,v-3,2,palette[i])
        else{box(c,x-4,v-5,9,3,'#ff98b6');box(c,x-2,v-7,5,6,'#fff6d1');box(c,x-1,v-4,3,2,gold)}
      }
      box(c,p.x-33,y+10,66,3,night)
      box(c,p.x-32,y+11,64*left/3.5,1,left<1?gold:palette[i])
    }
  }
  if(s.shift){
    for(const y of [105,174,280,315]){
      box(c,0,y,640,1,'#79ffcb')
      for(let x=0;x<640;x+=32)box(c,x+floor(t*13)%25,y,5,1,'#fbffcc')
    }
  }
  for(const x of s.kids){
    const y=rowY(3),a=t*4+x
    glow(c,x,y-2,23,'#ffc8428f')
    box(c,x-9,y+6,18,3,'#17122f99')
    bird(c,x,y+7+Math.sin(a)*1.5,2,x<320?1:-1,Math.cos(a),.65,(t+x*.014)%3.6<.1)
    shine(c,x+11,y-12,Math.sin(a)>.45?3:1,'#ffffbf')
    shine(c,x-9,y-16,1,'#fff')
  }
  for(let i=0;i<2;i++)lead(c,s,i,view)
  for(const e of s.events){
    const f=(s.t-e.t)/.7,wet=e.type==='splash',hue=wet?'#96f9ff':e.type==='bonk'?gold:palette[e.i]
    if(e.type==='heart'){
      heart(c,e.x,e.y-16-14*f,'#ff6f9a')
    }else{
      c.globalAlpha=1-f
      const size=e.type==='step'?10:25
      for(let j=0;j<10;j++){
        const x=e.x+Math.cos(j*2.4)*(7+f*size),y=e.y+9+Math.sin(j*2.4)*5-Math.sin(f*Math.PI)*size*(.33+j%3*.22)
        if(j%3===0)shine(c,x,y,2,hue)
        else box(c,x,y,2,3,hue)
      }
      c.globalAlpha=1
    }
  }
  // Fine rain above the signs and cars, with tiny expanding rings at street level.
  for(let j=0;j<214;j++){
    const h=j%5+4,x=(j*241+64000-t*(23+h*4))%640,y=(j*j*13+j*17+t*(85+h*27))%361
    box(c,x,y,1,h>>1,'#bdedff4f')
    box(c,x-1,y+(h>>1),1,h>>1,'#defbff75')
  }
  for(let j=0;j<37;j++){
    const f=(j*.742+t*1.75)%1,x=(j*171+13)%640,y=84+(j*139)%269
    box(c,x-5*f,y,10*f,1,'#bedcff65')
    box(c,x-3*f,y+2,6*f,1,'#bedcff38')
  }
}
function hud(c,s,view){
  rect(c,15,10,330,40,'#100e2be6',8)
  label(c,s.home+' / 6  SAFE',85,31,20,gold)
  line(c,156,18,156,42,'#5e547d',2)
  label(c,Math.ceil(s.left)+'s',198,31,20,s.left<=12?'#ff7895':'#fff')
  line(c,239,18,239,42,'#5e547d',2)
  label(c,s.shift?'SLOW '+s.shift.toFixed(1):s.kids.length+' WAITING',291,31,15,s.shift?'#92ffd0':'#b8ceff')
  if(s.pads.some(Boolean)){
    rect(c,389,10,370,40,'#100e2be6',8)
    label(c,'Cross on the lily pads before they sink',574,30,17,'#abffaf')
  }
  for(const [i,p] of s.p.entries()){
    const x=801+i*153,hue=palette[i],keys=view.local&&i?['Enter','/']:['Space','Shift']
    rect(c,x,10,145,40,'#100e2bea',8)
    label(c,i?(s.solo?'AI':'P2'):'P1',x+19,30,16,hue)
    for(let j=0;j<2;j++){
      const u=x+38+j*53,v=j?p.slow/8.5:p.skip/1.65
      label(c,i&&s.solo?(j?'Slow':'Leap'):keys[j],u+23,25,14,v?'#c4bed5':'#fff')
      rect(c,u,38,46,4,'#4b4067')
      rect(c,u,38,46*(1-v),4,hue)
    }
  }
  for(const e of s.events)if(e.text){
    const x=clamp(e.x*2,60,1220),y=2*e.y-49-(s.t-e.t)*30
    label(c,e.text,x,y+2,21,night);label(c,e.text,x,y,21,'#fff7aa')
  }
}
export function draw(c,s,view){
  c.save()
  if(!painted)prepare(c)
  if(scene){
    frame(scene.getContext('2d'),s,view)
    c.imageSmoothingEnabled=false
    c.drawImage(scene,0,0,1280,720)
  }else{
    c.save();c.scale(2,2);frame(c,s,view);c.restore()
  }
  if(!view.cover)hud(c,s,view)
  c.restore()
}
