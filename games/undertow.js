export const meta = {
  id:'undertow', title:'Undertow', genre:'Adventure', color:'#2ce5df',
  goal:'Touch gold chests and return all 12 to the salvage pod before you run out of air.',
  controls:'WASD to swim, Shift to dash, Space to drop sonar. Touch a stranded diver to rescue them.',
  tip:'Two sonar lures stun sharks. Touch the same pearl within 4s to protect the crew. Deliver two chests together for extra air.',
  target:1550
}

const tau = Math.PI*2, {cos,sin,abs,hypot,max,min} = Math
const aqua = '#5ff5ff', rose = '#ff819b', gold = '#ffdb62', white = '#ecffff'
const bell = {x:640,y:142}
export const suitColors=['#5ff5ff','#ff819b','#8aff90','#ffd75a','#c299ff','#ff9b60','#83acff','#ff8afb']
const vents=[334,946], teamVents=[214,495,785,1066]
const perDive=s=>s.divers.length*2
const currents=s=>s.divers.length>=5?teamVents:vents
function current(s,x,y){
  return s.n>=perDive(s) && y>205 && currents(s).some(cx=>abs(x-cx)<65)
}
function clamp(x,l,h){ return max(l,min(h,x)) }
function distance(p,q){ return hypot(p.x-q.x,p.y-q.y) }
function random(s) {
  s.seed = (Math.imul(s.seed,1664525) + 1013904223) >>> 0
  return s.seed/4294967296
}
function shark(x,y,d=-1) {
  return {x,y,d,vy:0,vx:d*86,mode:'sweep',wait:4.8,tx:640,ty:500,mark:0}
}
function spread(s) {
  const dive=s.n/perDive(s)
  s.pearl={x:640+((s.seed>>>8)%3-1)*126,y:390+65*dive,first:-1,until:0,inside:0}
  if(s.divers.length>2){
    // Distinct shelves on each side keep every chest reachable and visible.
    for(const side of [-1,1]){
      const shelves=[[120,321],[255,420],[406,345],[545,432],[123,521],[269,583],[415,515],[567,590]]
      for(let i=0;i<s.divers.length;i++){
        const [[x,y]]=shelves.splice(Math.floor(random(s)*shelves.length),1)
        s.loot.push({x:640+side*(640-x)+random(s)*48-24,y:y+random(s)*42-21})
      }
    }
    s.flare=s.t
    return
  }
  const spots = [[146,326],[205,560],[437,510],[841,522],[1072,559],[1134,310]]
  const wave = s.n/4
  for(let k=0;k<2;k++) {
    const a = wave===0 ? 1 : Math.floor(random(s)*3)
    for(let i=0;i<3;i++){
      if(i===a) continue
      const [x,y]=spots[i+k*3]
      s.loot.push({x:x+random(s)*112-56,y:y+random(s)*90-45})
    }
  }
  s.flare=s.t
}
export function create(seed,solo,size=2) {
  const s = {seed:seed>>>0, solo, t:0, score:0, n:0, air:75, flare:0, loot:[], lures:[],
    extra:0, pairs:0, last:null, combo:0, net:0, saves:0,
    divers:[0,1].map(i=>({x:556+168*i,y:213,d:i?1:-1,vx:0,vy:0,bag:false,dash:0,
      dx:0,dy:0,boost:0,sonar:0,down:0,safe:0,blink:0})),
    sharks:[shark(1170,450)]}
  if(!solo && size>2){
    s.divers=Array.from({length:size},(_,i)=>{
      const x=(i-(size-1)/2)*108
      return {...s.divers[0],x:640+x,y:246-abs(x)*.22,d:x<0?-1:1}
    })
  }
  spread(s)
  if(random(s)<.5) s.sharks[0]=shark(110,450,1)
  for(let j=1;j<Math.ceil((s.divers.length-1)/3);j++){
    const d=j===1?-s.sharks[0].d:s.sharks[0].d
    const h=shark(d>0?110:1170,j===1?326:580,d)
    h.wait+=j*1.25
    s.sharks.push(h)
  }
  return s
}
function pilot(s) {
  const [friend,p]=s.divers
  let q=bell, best=1e6
  if(friend.down) q=friend
  else if(!s.pearl.used&&s.pearl.first===0&&s.pearl.until>s.t)q=s.pearl
  else if(!p.bag){
    for(const l of s.loot){
      const d=distance(p,l)+(!friend.bag && distance(friend,l)<230?460:0)
      if(d<best){q=l;best=d}
    }
  }
  const d=distance(p,q), danger=s.sharks.some(h=>distance(h,p)<228 && h.mode!=='sweep')
  return {x:d>12?(q.x-p.x)/d:0,y:d>12?(q.y-p.y)/d:0,
    ap:!!s.lures.length || (danger && d>105), bp:danger && d>85}
}
function revive(p) { p.down=0; p.safe=2; p.blink=.45 }
function pearlRelay(s,fx){
  const o=s.pearl
  if(o.used)return
  if(s.t>=o.until)o.first=-1
  for(const [i,p] of s.divers.entries()){
    const bit=1<<i
    if(p.down||distance(p,o)>48){o.inside&=~bit;continue}
    if(o.inside&bit)continue
    o.inside|=bit
    if(o.first<0){o.first=i;o.until=s.t+4;fx('ping',1.21,.54)}
    else if(o.first!==i){
      o.used=true;o.until=s.t+3;s.score+=60
      for(const diver of s.divers)if(!diver.down)diver.safe=max(3,diver.safe)
      fx('tune',1.72,.72)
      return
    }
  }
}
function swim(s,p,u,i,dt,fx) {
  for(const f of ['boost','sonar','dash','safe','blink']) p[f]=max(0,p[f]-dt)
  if(p.down) {
    p.down=max(0,p.down-dt)
    if(!p.down) revive(p)
    return
  }
  const n=max(1,hypot(u.x,u.y)), x=u.x/n, y=u.y/n
  if(abs(x)>.08 && !p.dash) p.d=x>0?1:-1
  if(u.ap && !p.sonar) {
    s.lures.push({x:p.x,y:p.y,life:3.1,i})
    p.sonar=7.5
    if(s.lures.length%2===0){
      // A well-timed reply grants the same full window, even over a slow connection.
      const a=s.lures.at(-2), b=s.lures.at(-1)
      a.life=3.1
      s.net++
      if(s.divers.length>2)a.net=b.net=s.net
      fx('hum',1.52,.85)
    }else fx('pop',.66,.75)
  }
  if(u.bp && !p.boost){
    p.dash=.23; p.boost=2.7; p.dx=x||y?x:p.d; p.dy=y
    fx('dash',1.12,.55)
  }
  const speed=(p.bag?156:191)*(i && s.solo?.83:1)
  p.vx+=((p.dash?510*p.dx:speed*x)-p.vx)*min(1,dt*(p.dash?45:11))
  const ride=current(s,p.x,p.y) && y<0
  p.vy+=((p.dash?510*p.dy:speed*y*(ride?1.85:1))-p.vy)*min(1,dt*(p.dash?45:11))
  p.x=clamp(p.x+p.vx*dt,55,1225)
  p.y=clamp(p.y+p.vy*dt,89,626)
  if(p.bag && distance(p,bell)<78){
    p.bag=false; p.blink=.5; s.score+=100; s.n++; s.flare=s.t
    if(s.last && s.last.i!==i && s.t-s.last.at<=2.5){
      s.last=null; s.pairs++; s.score+=40; s.combo=1.7
      s.extra+=2; s.air=min(75,s.air+2)
      for(const diver of s.divers) diver.boost=0
      fx('gem',1.85)
    }else s.last={i,at:s.t}
    fx('gem',1+(s.n%4)*.13)
    if(s.n===perDive(s)*2) {
      const h=shark(s.sharks[0].x<640?1270:10,540,s.sharks[0].x<640?-1:1)
      h.wait=2.6; s.sharks.push(h)
    }
    if(s.n%perDive(s)===0 && s.n<perDive(s)*3) spread(s)
  }
  if(!p.bag) {
    const j=s.loot.findIndex(l=>distance(p,l)<43)
    if(j>=0) {
      s.loot.splice(j,1); p.bag=true; p.blink=.36
      fx('pop',1.32)
    }
  }
}
function hunt(s,h,dt,fx,j) {
  const tier=Math.floor(s.n/perDive(s))
  for(let i=0;i+1<s.lures.length;i+=2){
    const a=s.lures[i],b=s.lures[i+1],dx=b.x-a.x,dy=b.y-a.y
    const net=a.net??s.net
    if(h.net===net || h.mode==='stun')continue
    const frac=clamp(((h.x-a.x)*dx+(h.y-a.y)*dy)/max(1,dx*dx+dy*dy),0,1)
    if(hypot(h.x-a.x-frac*dx,h.y-a.y-frac*dy)<53){
      h.net=net; h.mode='stun'; h.wait=2.8; h.vx=h.vy=0
      s.score+=25; fx('splash',1.35,.8)
    }
  }
  h.wait-=dt
  if(h.mode==='stun'){
    if(h.wait<=0) { h.mode='sweep'; h.wait=1 }
    return
  }
  if(h.mode==='sweep' && h.wait<=0) h.mode='hunt'
  if(h.mode==='sweep'){
    h.vx=h.d*(96+tier*10)
    h.vy=cos(s.t*1.8+j)*36
  }else if(h.mode==='hunt'){
    let mark=s.lures[s.lures.length-1], best=1e5
    if(s.divers.length>2) {
      // A distant lure cannot pull every shark off the other side of the reef.
      mark=null
      for(const l of s.lures){
        const d=distance(h,l)
        if(d<430 && d<best){best=d;mark=l}
      }
    }
    if(!mark){
      for(const p of s.divers){
        if(p.down || p.safe || distance(p,bell)<84) continue
        let threat=distance(p,h)-(p.bag?116:0)
        if(threat<best){best=threat;mark=p}
      }
    }
    if(!mark) {
      h.mode='sweep'; h.wait=.5
    }else{
      const d=distance(h,mark)||1
      const v=(108+tier*19)/d
      h.vx=(mark.x-h.x)*v; h.vy=(mark.y-h.y)*v
      if(d<270+tier*16) {
        h.mode='lock'; h.wait=1.02-.13*tier
        h.tx=mark.x;h.ty=mark.y
        h.mark=mark.life?1:0
        fx('hum',.62,.68)
      }
    }
  }
  if(h.mode==='lock'){
    h.vx=0;h.vy=0
    h.d=h.tx>h.x?1:-1
    if(h.wait<=0){
      const v=438+36*tier, d=distance(h,{x:h.tx,y:h.ty})||1
      h.vx=(h.tx-h.x)*v/d; h.vy=(h.ty-h.y)*v/d
      h.mode='strike';h.wait=.95
      fx('splash',.71,.71)
    }
  } else if(h.mode==='strike' && h.wait<=0) {
    h.mode='sweep'; h.wait=1.38
  }
  if(abs(h.vx)>2)h.d=Math.sign(h.vx)
  h.x+=h.vx*dt;h.y+=h.vy*dt
  if(h.x<32 || h.x>1248) {
    h.x=clamp(h.x,32,1248);h.d=h.x<640?1:-1
    if(h.mode==='strike'){h.mode='sweep';h.wait=1}
  }
  h.y=clamp(h.y,95,619)
  if(h.mode!=='strike') return
  for(const p of s.divers) {
    if(p.down || p.safe || p.dash || distance(p,bell)<84 || distance(p,h)>47) continue
    if(p.bag) s.loot.push({x:p.x,y:p.y})
    p.bag=false; p.down=8; p.vx=0;p.vy=0
    fx('hit',.62,.8)
  }
}
export function update(s,inputs,dt,fx) {
  s.t+=dt
  if(s.end) return
  s.air=clamp(75+s.extra-s.t,0,75)
  s.combo=max(0,s.combo-dt)
  if(s.last && s.t-s.last.at>2.5) s.last=null
  s.lures=s.lures.filter(l=>(l.life-=dt)>0)
  swim(s,s.divers[0],inputs[0],0,dt,fx)
  // Let the player lead the first dive. The partner then swims independently.
  if(s.solo && (inputs[0].x || inputs[0].y || inputs[0].bp || inputs[0].ap)) s.started=true
  swim(s,s.divers[1],s.solo?(s.started?pilot(s):{x:0,y:0}):inputs[1],1,dt,fx)
  for(let i=2;i<s.divers.length;i++)swim(s,s.divers[i],inputs[i],i,dt,fx)
  pearlRelay(s,fx)
  for(const a of s.divers)if(a.down){
    const b=s.divers.find(p=>!p.down && distance(a,p)<56)
    if(!b)continue
    revive(a); s.saves++
    a.safe=b.safe=2; a.boost=b.boost=0
    fx('gem',1.3,.85)
  }
  for(let j=0;j<s.sharks.length;j++) hunt(s,s.sharks[j],dt,fx,j)
  const total=perDive(s)*3
  if(s.n===total) {
    const bonus=Math.ceil(s.air*10)
    s.score+=bonus
    const rescued=s.saves===1?'1 rescue':s.saves+' rescues'
    s.end={win:true,title:'Treasure recovered!',detail:'All '+total+' aboard with '+Math.ceil(s.air)+'s to spare. You earned '+s.pairs*2+'s of air and made '+rescued+'.'}
  }else if(!s.air) s.end={win:false,title:'Out of air',detail:'You recovered '+s.n+' of '+total+' chests before surfacing.'}
}

// The reef is painted once. The animals, water, beams and signals move over it.
const ink='#061c35', paths=new Map()
let reef
function paint(c,path,color,edge,width=2) {
  let p=paths.get(path)
  if(!p){p=new Path2D(path);paths.set(path,p)}
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
}
function spot(c,x,y,r,f,sy=r,edge,w=1) {
  c.beginPath(); c.ellipse(x,y,r,sy,0,0,tau)
  if(f){c.fillStyle=f;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function beam(c,x1,y1,x2,y2,color,w=1) {
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
}
function block(c,x,y,w,h,r,f) {
  c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function ramp(c,x,y,u,v,...cols){
  const g=c.createLinearGradient(x,y,u,v)
  cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g
}
function light(c,x,y,r,f){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function text(c,str,x,y,size,col=white,align='center') {
  c.font='800 '+size+'px Outfit, system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=col;c.fillText(str,x,y)
}
function place(c,x,y,w=1,h=w,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
}
function ship(c) {
  place(c,802,542,1,1,.18)
  const shade='#092e50',glint='#144761'
  paint(c,'M-218 -109 Q-197 -42 -141 0 L167 0 Q195 -27 219 -94 L151 -90 L138 -53 L-130 -53 L-151 -108 Z',shade)
  for(let i=-198;i<=200;i+=28){
    spot(c,i,-32,7,glint)
    if(abs(i)>145) beam(c,i,-116,i,-85,shade,4)
  }
  beam(c,-221,-117,-144,-117,shade,5);beam(c,144,-104,215,-104,shade,5)
  beam(c,190,-82,322,-144,shade,8)
  beam(c,-90,-43,-124,-313,shade,11);beam(c,-110,-256,-220,-106,shade,3)
  beam(c,-117,-281,137,-57,shade,2)
  beam(c,55,-49,93,-236,shade,9);beam(c,90,-225,250,-105,shade,2)
  beam(c,-192,-233,-37,-253,shade,8);beam(c,-16,-179,151,-213,shade,7)
  paint(c,'M-190 -231 L-45 -250 Q-71 -207 -45 -170 L-78 -183 L-84 -170 L-130 -182 L-119 -148 Q-151 -156 -189 -138 Q-216 -199 -190 -231 M-16 -179 L144 -210 Q139 -151 155 -122 L122 -125 L111 -147 L106 -125 L73 -119 Q56 -160 -16 -179',shade)
  for(let x=-165;x<120;x+=38){
    beam(c,x,-58,x,-74,shade,4)
  }
  beam(c,-130,-74,139,-74,shade,5)
  paint(c,'M-125 -313 Q-148 -322 -185 -297 Q-154 -305 -121 -286',shade)
  c.restore()
}
function coral(c,x,y,len,a,depth,col,R){
  const u=x+sin(a)*len,v=y-cos(a)*len
  beam(c,x,y,u,v,col,depth*1.65+1.5)
  if(!depth){spot(c,u,v,2.2,col);return}
  coral(c,u,v,len*(.65+.25*R()),a+.2+.55*R(),depth-1,col,R)
  coral(c,u,v,len*(.6+.26*R()),a-.18-.51*R(),depth-1,col,R)
  if(depth===3 && R()<.68) coral(c,u,v,len*.66,a-.1,depth-1,col,R)
}
function makeReef(){
  const layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):document.createElement('canvas')
  layer.width=1280;layer.height=720
  const c=layer.getContext('2d'), seed={seed:88089},R=()=>random(seed)
  c.lineCap='round';c.lineJoin='round'
  c.fillStyle=ramp(c,0,0,0,720,'#1dc7d1','#067f9f','#085284','#063466','#09183f')
  c.fillRect(0,0,1280,720)
  light(c,492,-65,635,'#72fff1aa')
  // Ripples in the water ceiling and long broken sun shafts.
  for(let i=0;i<78;i++){
    const x=R()*1450-100,w=R()**3*95+2
    c.fillStyle=ramp(c,0,0,0,220+R()*500,'rgba(155,255,255,'+(.02+R()*.107)+')','#63fff000')
    c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0)
    c.lineTo(x+w*2-385,710);c.lineTo(x-420,710);c.closePath();c.fill()
  }
  for(let i=0;i<450;i++){
    const x=R()*1280,y=R()**3*97
    c.globalAlpha=(1-y/98)*.37*R()
    spot(c,x,y,R()*65+3,R()>.24?'#abfff5':'#037b99',1+R()*3)
  }
  c.globalAlpha=1
  paint(c,'M0 164 L150 135 L162 250 L289 239 L335 412 L480 377 L544 568 L778 571 L810 402 L981 318 L1004 207 L1134 200 L1181 90 L1280 98 L1280 720 L0 720 Z','#063d6850')
  paint(c,'M0 210 Q96 231 177 312 L192 430 L288 423 L374 526 L472 565 L586 618 L982 584 L1092 408 L1119 261 L1280 174 L1280 720 L0 720Z','#01336272')
  c.globalAlpha=.63
  ship(c)
  c.globalAlpha=1
  for(let n=0;n<3;n++){
    const shade=['#0a3354','#0a2449','#071332'][n]
    for(let i=-2;i<50;i++){
      const x=i*28,y=588+n*52+R()*34-abs((x-640)/640)**5*172
      spot(c,x,y+85,56+R()*92,shade,109)
      if(R()<.42) coral(c,x,y,15+R()*26,R()-.5,4,shade,R)
    }
  }
  for(let i=0;i<670;i++){
    spot(c,R()*1280,R()*710,R()*1.5,'#c4fff929')
  }
  // Dense foreground edges frame the playable basin.
  for(const side of [1,-1]) {
    place(c,side===1?0:1280,0,side,1)
    paint(c,'M0 77 Q43 98 52 128 L39 209 L86 264 L60 278 L72 332 L32 408 L93 483 L107 557 L233 625 L251 720 L0 720Z','#071f41')
    for(let j=0;j<22;j++) {
      const x=R()*123,y=641-R()*230
      place(c,x,y,.55+R()*.75,.8+R()*1.35,R()*.9-.45)
      paint(c,'M-4 0 C22 -51 -24 -72 9 -118 C-3 -69 44 -50 -4 0',j<12?'#0d4963':'#126a79')
      c.restore()
    }
    coral(c,55,519,53,.31,5,side===1?'#ec517b':'#b058c3',R)
    coral(c,27,386,28,-.1,4,'#ae508f',R)
    coral(c,101,627,40,.2,5,side===1?'#f38b62':'#ff7274',R)
    coral(c,257,697,33,.15,5,'#436eab',R)
    coral(c,95,644,39,-.31,4,'#0ba59f',R)
    for(let j=0;j<25;j++) {
      const x=R()*284, y=659+x*.19-R()*35
      const hue=R()>.55
      place(c,x,y,.5+R()*.67,.43+R()*.89,R()-.54)
      const f=hue?'#683485':'#124559'
      block(c,-11,-56,22,72,10,f)
      spot(c,0,-53,12,f,6,hue?'#ff779a':'#44ddc6',4)
      c.restore()
    }
    for(let i=0;i<87;i++){
      const x=R()*647, y=711+R()*42-(1-x/650)**3*92
      spot(c,x,y,25+R()*66,i<35?'#101c3e':'#040e27',34+R()*46)
      if(i%4===0) {
        place(c,x,y,.24+R()*.5,.32+R(),R()*1.4-.7)
        paint(c,'M-4 0 C22 -51 -24 -72 9 -118 C-3 -69 44 -50 -4 0','#062039')
        c.restore()
      }
    }
    c.restore()
  }
  return layer
}
function water(c,t) {
  if(!reef) reef=makeReef()
  c.drawImage(reef,0,0)
  for(let i=0;i<35;i++) {
    const school=i%3, flip=school===1?-1:1
    let x=(((t*(22+school*8)+487*school+i*8+77*sin(13*i))%1740)-230)
    if(flip<0)x=1280-x
    const y=167+school*134+sin(6*i)*43+cos(t*1.4+i*.54)*8
    place(c,x,y,(.45+.23*cos(t*4+i))*flip,.54)
    paint(c,'M-9 0 L-18 -8 L-18 8 L-9 0 Q1 -10 14 0 Q1 9 -9 0','#062c4a88')
    c.restore()
  }
  for(let i=0;i<96;i++) {
    const y=728-((i*179+t*(9+i%13))%738),x=(i*233.8)%1280+sin(.7*t+i)*10
    spot(c,x,y,.5+(i%5)*.35,i%3?'#d7fff95a':'#89f7ff89')
  }
}
function sharkArt(c,x,y,d,scale,angle,t,rage) {
  place(c,x,y,scale*d,scale,angle)
  const blue='#132c51',deep='#091932',rim='#60cad5',gill='#0b2041'
  const sway=sin(t*(rage?12:6))
  place(c,-117,-2,1,1,sway*.17)
  paint(c,'M-7 -10 C-35 -19 -37 -52 -75 -66 Q-50 -23 -55 1 Q-57 27 -72 40 Q-42 39 -20 13 L22 7 L28 -7Z',blue,deep,2)
  paint(c,'M-11 -8 Q-35 -18 -48 -43 L-73 -64 Q-43 -49 -37 -31 Q-25 -16 -11 -8',rim)
  paint(c,'M-17 11 Q-37 30 -65 37 Q-50 33 -46 12','#224466')
  c.restore()
  paint(c,'M-57 9 L-103 53 Q-84 55 -28 24 L-18 11 M-102 -10 L-120 -27 L-90 -17',blue,deep,2)
  paint(c,'M-96 -15 C-74 -25 -75 -65 -80 -79 Q-49 -64 -28 -26 L-52 -5Z',blue,deep,2)
  paint(c,'M-79 -77 Q-45 -55 -33 -28 L-55 -35Z','#2e7e96')
  paint(c,'M-80 -79 Q-49 -64 -28 -26',null,rim,2)
  const skin=ramp(c,0,-39,0,34,'#3589a8','#1e507a','#173451','#081f3b')
  paint(c,'M-150 -7 Q-111 -6 -71 -26 C-37 -43 19 -36 53 -9 Q58 -2 45 3 L26 5 L38 24 Q34 36 6 38 C-52 39 -78 13 -111 10 L-151 8 Z',skin,deep,2)
  paint(c,'M-146 6 Q-98 3 -82 7 C-47 16 -32 6 -17 19 L-6 11 L16 6 L38 24 Q33 37 6 38 C-52 39 -78 13 -111 10Z',ramp(c,0,7,0,37,'#6395a9','#bbe7e9','#6bafc9'))
  paint(c,'M-138 -7 Q-95 -8 -69 -28 C-25 -46 25 -31 52 -9 Q4 -33 -32 -26 Q-79 -22 -99 -10 Z','#55c0cc')
  paint(c,'M-26 -34 Q8 -34 40 -16',null,'#bdf7ee',1.8)
  paint(c,'M-54 5 Q-60 37 -91 59 Q-49 52 -25 21Z','#163a5f',deep,1.5)
  paint(c,'M-91 59 Q-49 52 -25 21 Q-59 49 -91 59','#538aa5')
  for(let i=0;i<3;i++){
    place(c,-21-i*6,0,1,1-i*.12)
    paint(c,'M0 -10 Q-6 0 -2 12 Q-10 3 0 -10',gill)
    c.restore()
  }
  // High contrast jaws keep the bite legible even at thumbnail size.
  paint(c,'M-12 4 Q1 9 17 2 L47 1 L37 24 Q18 29 4 17 Z','#260e25',deep)
  paint(c,'M-2 10 Q14 20 37 13 L36 24 Q16 27 -2 10','#9e2944')
  paint(c,'M-7 6 L2 8 L5 13 L7 7 L13 14 L15 5 L22 13 L24 4 L30 11 L33 3 L38 12 L42 2 L46 2 L44 7 L48 0 Q16 0 9 5 Z M7 19 L7 14 L13 20 L16 15 L20 22 L24 16 L29 22 L33 15 L38 22 L38 25 Q19 29 7 19','#fff9dd')
  paint(c,'M-8 -18 L17 -12 L31 -16 L16 -7 L0 -6 Z',deep)
  light(c,7,-10,rage?24:12,rage?'#ff283ddb':'#ff724675')
  spot(c,7,-10,4.8,rage?'#ff4842':'#feb252',4.1)
  spot(c,8,-10,1.8,deep,3.5);spot(c,6,-11,1.3,white)
  paint(c,'M-8 -17 Q3 -15 14 -12 L26 -15',null,'#33778e',2.5)
  spot(c,41,-6,2,deep,1.3)
  beam(c,-47,-21,-53,-10,'#5d98ac',1.3);beam(c,-52,-20,-56,-13,'#5d98ac',1.25)
  c.restore()
}
function chest(c,x,y,k,t,shimmer=true) {
  place(c,x,y,k,k)
  if(shimmer) {
    light(c,0,0,80,'#ffb40070')
    for(let i=0;i<5;i++) {
      const u=sin(i*103)*33,v=-12-((t*18+i*11)%48)
      const w=1.3+sin(t*4+i*3)
      beam(c,u-w,v,u+w,v,'#fff5ae',1.8)
      beam(c,u,v-w*2,u,v+w*2,'#fff5ae',1.8)
    }
  }
  block(c,-28,-19,56,42,7,ink)
  block(c,-25,-16,50,36,5,'#d1802c')
  block(c,-23,-20,46,23,9,'#643324')
  block(c,-20,-17,40,15,4,'#b74a25')
  block(c,-22,4,44,12,2,'#713420')
  for(let x of [-20,14]){
    block(c,x,-19,6,37,3,gold)
    spot(c,x+3,12,1.45,'#7f431f')
  }
  block(c,-26,-4,52,7,3,'#faa632')
  block(c,-24,-3,48,3,1,'#fff6b2')
  block(c,-7,-5,14,15,3,'#ffe880')
  spot(c,0,1,2.7,'#693720');block(c,-1.4,2,3,4,1,'#693720')
  if(shimmer){
    light(c,0,-5,38,'#ffe85375')
    place(c,0,-38+sin(t*3)*3,1,1)
    paint(c,'M0 -9 L7 0 L0 9 L-7 0Z',gold,'#fff8b1')
    c.restore()
  }
  c.restore()
}
function divingBell(c,s) {
  place(c,bell.x,bell.y)
  const flash=max(0,1-(s.t-s.flare)*1.6)
  light(c,0,20,121,'#51ffe857')
  spot(c,0,0,83,'#53fff114',83,'#80fff86c',2)
  if(flash){c.globalAlpha=flash;spot(c,0,0,140-75*flash,null,140-75*flash,gold,3);c.globalAlpha=1}
  beam(c,0,-190,0,-55,ink,9);beam(c,-2,-190,-2,-55,'#447384',3)
  spot(c,0,-50,12,null,12,ink,7)
  block(c,-25,-50,50,23,8,ink)
  block(c,-20,-46,40,16,6,'#f19734')
  paint(c,'M-47 35 L-39 -12 Q-35 -40 0 -40 Q35 -40 39 -12 L47 35Z',ramp(c,-43,0,42,0,'#a24720','#ffb72d','#ffd964','#dc6030'),ink,4)
  block(c,-54,24,108,15,7,ink)
  block(c,-50,26,100,6,3,'#f8a735')
  spot(c,0,-4,25,ink)
  spot(c,0,-4,20,'#23607c',20,'#fff38b',2)
  spot(c,0,-4,17,'#083458')
  paint(c,'M0 -16 L12 -3 H5 V6 H-5 V-3 H-12 Z','#b7ffff')
  for(const sign of [-1,1]){
    spot(c,sign*35,13,4,white)
    light(c,sign*35,13,24,'#fffcb097')
  }
  paint(c,'M-33 38 L33 38 L69 135 L-69 135Z',ramp(c,0,38,0,124,'#ffe17857','#ffe17800'))
  c.restore()
}
function diver(c,p,i,t,k,cover,team=false) {
  const col=suitColors[i], dark=i>1?'#33446c':i?'#bc3657':'#068dba'
  const y=p.y+sin(t*3.6+i)*2,fin=sin(t*10+i*3)*7
  let rot=cover?(i?-.18:.12):clamp(p.vy*.0022,-.6,.6)*p.d
  if(p.down) rot=-1.02
  place(c,p.x,y,p.d*k,k,rot)
  for(let j=0;j<7;j++){
    const age=(t*1.45+j*.15)%1
    c.globalAlpha=1-age
    spot(c,-14-age*42+sin(t*6+j)*4,-17-age*47,1+age*3,'#c6fdff25',1+age*3,'#deffff',1)
  }
  c.globalAlpha=1
  if(p.bag) {
    beam(c,-16,7,-30,24,'#c8e8cc',2)
    chest(c,-32,26,.63,t,false)
  }
  if(!p.down){
    paint(c,'M22 -10 L192 -45 L192 48 L22 -3Z',ramp(c,23,0,183,0,'#d6fffb66','#c1fffe00'))
  }
  if(p.dash){
    for(let j=-1;j<=1;j++) beam(c,-33,j*13,-82+j*15,j*16,col,3)
  }
  for(let j of [-1,1]){
    place(c,-15,4*j,1,j,.23*j+fin*.026)
    beam(c,-1,0,-20,j*.5,ink,11);beam(c,-7,1,-18,0,'#344d6d',5)
    paint(c,'M-17 -5 Q-24 -9 -39 -4 L-40 4 L-20 6Z',j===1?col:dark,ink,2)
    c.restore()
  }
  block(c,-30,-12,36,27,12,ink)
  block(c,-23,-6,26,17,8,dark)
  block(c,-19,-6,5,17,2,ink)
  block(c,-33,-18,29,14,7,ink)
  block(c,-31,-16,25,9,5,'#e3ac45')
  beam(c,-27,-14,-12,-14,'#ffea99',2)
  beam(c,-23,-16,-23,-8,ink,4)
  paint(c,'M-28 -15 Q-12 -26 -12 -8',null,ink,3)
  spot(c,7,-3,25,ink)
  spot(c,7,-4,22,col)
  spot(c,7,-6,21,dark,19)
  spot(c,6,-9,20,col,16)
  spot(c,13,-5,19,ink,16)
  spot(c,14,-5,16,ramp(c,0,-18,0,7,'#1d6d89','#091e3a','#143c5c'),13)
  paint(c,'M2 -9 Q11 -19 23 -14 Q16 -14 10 -8Z','#a1edf4')
  spot(c,23,-8,2,'#e9ffff')
  block(c,-18,-4,8,11,3,ink)
  block(c,-16,-2,5,7,2,'#7b94a1')
  beam(c,-8,7,2,16,ink,11);beam(c,-7,8,1,15,col,6)
  spot(c,6,16,5,ink)
  block(c,13,-24,14,10,4,ink)
  block(c,22,-22,4,6,2,'#fffaab')
  light(c,25,-19,18,'#fffeac8f')
  if(p.blink>0 || p.safe>0){
    spot(c,0,0,36+sin(8*t)*3,null,36+sin(8*t)*3,p.safe?col:gold,2)
  }
  c.restore()
  if(!cover && !team){
    if(p.down){
      block(c,p.x-46,p.y-54,92,24,12,'#4b1432')
      text(c,'+ SAVE  '+Math.ceil(p.down),p.x,p.y-41,14,'#ffb5b9')
    }else{
      block(c,p.x-17,p.y-49,34,19,8,ink)
      text(c,i?'P2':'P1',p.x,p.y-39,13,col)
    }
  }
}
// Shared by the spatial scene and the canvas fallback.
export function diveSignals(c,s,view) {
  c.save()
  const t=s.t
  const o=s.pearl
  if(!o.used){
    const {x,y}=o,col=o.first<0?'#acfff1':suitColors[o.first]
    light(c,x,y,57,col+'88')
    spot(c,x,y,19,ramp(c,x-8,y-16,x+9,y+17,white,'#96fff5','#9e7aff'),19,white,2)
    spot(c,x-6,y-8,5,white)
    for(let j=0;j<6;j++){
      const a=t*1.5+j*tau/6
      spot(c,x+cos(a)*31,y+sin(a)*31,2+j%2,col)
    }
    if(o.first>=0){
      c.beginPath();c.arc(x,y,37,-tau/4,-tau/4+tau*(o.until-t)/4)
      c.strokeStyle=col;c.lineWidth=4;c.stroke()
    }
  }else if(o.until>t){
    for(const p of s.divers)if(p.safe&&!p.down){
      spot(c,p.x,p.y,44,'#a0faff1d',38,'#b2fff7bb',2)
      spot(c,p.x-23,p.y-29,5,white,2)
    }
  }
  if(s.n>=perDive(s)) for(const x of currents(s)){
    for(let j=0;j<26;j++){
      const f=(j*.381+t*(.24+.032*(j%4)))%1
      const u=x+sin(j*31)*53+cos(t*4+j)*5, v=637-f*444
      c.globalAlpha=sin(f*Math.PI)*.66
      spot(c,u,v,2+j%5,'#69faff19',2+j%5,'#a5fff3a0',1.5)
    }
    for(let j=0;j<5;j++){
      const f=(j*.2+t*.36)%1, y=630-f*425
      c.globalAlpha=sin(f*Math.PI)*.54
      for(const d of [-1,1])beam(c,x,y,x+d*18,y+10,'#71fbea',3)
    }
    c.globalAlpha=1
    spot(c,x,633,47,'#244e78bf',8,'#82fce1',2)
  }
  for(let i=0;i+1<s.lures.length;i+=2){
    const a=s.lures[i],b=s.lures[i+1],dx=b.x-a.x,dy=b.y-a.y
    const col=ramp(c,a.x,a.y,b.x,b.y,suitColors[a.i],white,suitColors[b.i])
    c.globalAlpha=min(1,a.life*3)
    c.save()
    c.translate(a.x,a.y); c.rotate(Math.atan2(dy,dx))
    const len=hypot(dx,dy)
    beam(c,0,0,len,0,'#63f4ff40',24)
    for(const d of [-1,1]){
      c.beginPath()
      for(let j=0;j<=66;j++){
        const f=j/66
        c.lineTo(len*f,d*sin(f*Math.PI)*(9+8*sin(f*36-t*9)))
      }
      c.strokeStyle=col;c.lineWidth=2;c.stroke()
    }
    beam(c,0,0,len,0,white,2)
    for(let j=0;j<9;j++)spot(c,len*((j/9+t*.65)%1),0,3,white)
    c.restore(); c.globalAlpha=1
  }
  for(const h of s.sharks)if(h.mode==='stun'){
    for(let j=0;j<5;j++){
      const a=t*4+j*tau/5,x=h.x+cos(a)*37,y=h.y-45+sin(a)*10
      beam(c,x-4,y,x+4,y,gold,2);beam(c,x,y-6,x,y+6,white,2)
    }
  }
  const last=s.last, lure=s.lures.at(-1), team=s.divers.length>2
  const next=team?view.me:lure?1-lure.i:0
  const partner=last && s.divers.some((p,i)=>i!==last.i && p.bag)
  const wave=perDive(s)
  const prompt=s.combo?'PAIRED DELIVERY   +2s AIR   •   +40':
    partner?'RETURN TO POD   •   +2s AIR':
    o.used&&o.until>t?'PEARL SHIELD   +60   •   '+Math.ceil(o.until-t)+'s':
    !o.used&&o.first>=0?'SECOND DIVER TO PEARL   •   '+Math.ceil(o.until-t)+'s':
    s.lures.length && s.lures.length%2===0?'SONAR NET   •   '+lure.life.toFixed(1)+'s':
    lure && next!==lure.i && !s.divers[next].sonar && !(s.solo&&next)?
      'P'+(next+1)+'   '+(view.local&&next?'ENTER':'SPACE')+' TO LINK SONAR':
    t<4 && !s.n?(s.divers.some(p=>p.bag)?'CARRY GOLD TO THE POD':'DIVE 1   •   SWIM TO A CHEST'):
    s.n>=wave&&s.n%wave===0&&t-s.flare<3.5?(s.n===wave?'DIVE 2   •   RIDE BUBBLES UP':team?'DIVE 3   •   '+s.sharks.length+' SHARKS':'DIVE 3   •   TWO SHARKS'):null
  if(prompt){
    const w=prompt.length*9+58
    block(c,640-w/2,665,w,38,16,'#041832e3')
    text(c,prompt,640,684,16,s.combo?gold:white)
    if(partner && !s.combo){
      const f=clamp(1-(t-last.at)/2.5,0,1)
      block(c,640-90*f,697,180*f,3,2,gold)
    }
  }
  c.restore()
}
export function teamHud(c,s,view){
  const me=view.me??0,size=s.divers.length
  for(let j=1;j<=size;j++){
    const i=(j+me)%size,p=s.divers[i],col=suitColors[i],mine=i===me
    const title=p.down?(mine?'YOU':'SAVE P'+(i+1))+'  '+Math.ceil(p.down):mine?'YOU':'P'+(i+1)
    const w=title.length*9+16,y=p.y<125?p.y+47:p.y-46
    if(mine)spot(c,p.x,p.y,40,null,40,'#ffffffcd',2)
    block(c,p.x-w/2,y-11,w,22,10,p.down?'#641636':mine?col:ink)
    text(c,title,p.x,y,14,p.down?white:mine?ink:col)
  }
  block(c,1010,666,248,38,17,'#041832dd')
  s.divers.forEach((p,i)=>{
    const x=1134+(i-(size-1)/2)*29
    text(c,p.down?'+':p.bag?'◆':String(i+1),x,684,17,p.down?rose:p.bag?gold:suitColors[i])
    if(!p.sonar)block(c,x-8,695,16,3,1,suitColors[i])
  })
}
function status(c,s,view) {
  const air=s.air<15?'#ff7189':aqua
  block(c,22,18,277,46,20,'#051833dc')
  chest(c,49,41,.6,s.t,false)
  text(c,s.n+' / '+perDive(s)*3,79,41,19,gold,'left')
  beam(c,153,29,153,53,'#568198',1)
  text(c,'AIR',171,34,12,white,'left')
  text(c,Math.ceil(s.air)+'s',277,35,16,air,'right')
  block(c,172,47,106,6,3,'#284565')
  if(s.air>0) block(c,172,47,106*s.air/75,6,3,air)
  const team=s.divers.length>2
  if(team)teamHud(c,s,view)
  for(let i=0;i<s.divers.length;i++) {
    if(team && i!==(view.me??0))continue
    const p=s.divers[i],col=suitColors[i]
    place(c,!team&&i?1022:22,666)
    block(c,0,0,236,38,17,'#041832dd')
    text(c,team?'P'+(i+1):i?(s.solo?'AI':'P2'):'P1',25,19,16,col)
    for(let j=0;j<2;j++) {
      const cd=j?p.boost:p.sonar,x=49+j*93
      text(c,j?'DASH':'SONAR',x,13,12,cd?'#9bbccc':white,'left')
      if(cd)text(c,Math.ceil(cd)+'s',x+75,13,12,col,'right')
      block(c,x,23,75,5,3,'#2b455c')
      block(c,x,23,75*(1-cd/(j?2.7:7.5)),5,3,col)
    }
    c.restore()
  }
}
export function draw(c,s,view) {
  const cover=view.cover,t=cover?1.86:s.t
  c.save()
  c.lineJoin='round';c.lineCap='round'
  water(c,t)
  if(cover){
    light(c,473,273,290,'#43fef658')
    chest(c,564,519,2.24,t)
    sharkArt(c,828,335,-1,3,-.18,t,true)
    diver(c,{x:244,y:436,d:1},1,t,2.19,true)
    diver(c,{x:449,y:287,d:1},0,t,2.6,true)
    c.restore()
    return
  }
  divingBell(c,s)
  diveSignals(c,s,view)
  for(const l of s.loot) chest(c,l.x,l.y+sin(2*t+l.x)*4,1,t)
  for(const l of s.lures){
    const col=suitColors[l.i]
    for(let k=0;k<3;k++){
      const a=(3.1-l.life+k/3)%1
      c.globalAlpha=(1-a)*.9
      spot(c,l.x,l.y,14+95*a,null,14+95*a,col,3)
    }
    c.globalAlpha=1
    spot(c,l.x,l.y,10,ink,10,col,2);spot(c,l.x,l.y,4,col)
  }
  for(const h of s.sharks){
    let a=Math.atan2(h.vy,abs(h.vx))*h.d
    if(h.mode==='lock'){
      const angle=Math.atan2(h.ty-h.y,h.tx-h.x), col=h.mark?'#fbd35f':'#ff4563'
      a=Math.atan2(h.ty-h.y,abs(h.tx-h.x))*h.d
      c.setLineDash([10,8])
      beam(c,h.x,h.y,h.x+cos(angle)*420,h.y+sin(angle)*420,col,3)
      c.setLineDash([])
      spot(c,h.tx,h.ty,35+10*h.wait,null,35+10*h.wait,col,3)
      spot(c,h.x,h.y-72,15,col)
      text(c,'!',h.x,h.y-71,21,white)
    }
    if(h.mode==='strike')light(c,h.x,h.y,96,'#ff283f93')
    sharkArt(c,h.x,h.y,h.d,.93,a,t,h.mode==='lock'||h.mode==='strike')
  }
  s.divers.forEach((p,i)=>diver(c,p,i,t,1,false,s.divers.length>2))
  status(c,s,view)
  c.restore()
}
