import {clamp, rng, rand, TAU, rect, line} from '../lib/kit.js'

export const meta={
  id:'cosmos',title:'Gravity Well',genre:'Puzzle',color:'#99a2ff',
  goal:'Dock both ships at their matching stations in six planetary systems.',
  controls:'W/S aims. A/D changes speed. Space launches. Steer in flight or tap Shift to retry.',
  tip:'Aim for LOCK. Once docked, tap Space as your partner approaches to widen their target for one second. Two stars restore a retry.',
  target:4050
}
const {cos,sin,sqrt,abs,round,floor,min,max,hypot}=Math
const DEG=Math.PI/180,STEP=1/120,PORT=1128,START=146
const AQUA='#5bffff',PINK='#ff86a3',GOLD='#ffda6d',ICE='#ebf9ff'
const team=[AQUA,PINK]
// Each row holds the launch and dock heights, planet positions, radii and GM,
// then two calibrated orbits. The solo pilot flies a real orbit with no teleporting.
const maps=[
  ['HALO',226,506,250,482,[[630,366,126,5.4]],[[320,-11.5],[320,11.5]]],
  ['KESTREL',184,456,387,580,[[518,384,113,5.7],[842,247,50,1.55]],[[320,0],[340,24.5]]],
  ['GEMINI',286,539,155,475,[[437,310,89,3.8],[808,463,105,4.9]],[[320,-30.5],[320,14.75]]],
  ['PARALLAX',178,568,557,185,[[519,402,72,3.2],[774,318,70,3.2]],[[320,15.25],[320,-.25]]],
  ['SUNDIAL',247,489,527,215,[[414,180,80,2.65],[631,401,93,4.3],[879,556,69,2.35]],[[270,12.5],[310,-25]]],
  ['ECLIPSE',211,514,219,515,[[420,477,76,3.3],[641,300,97,5.2],[900,481,94,3.75]],[[360,-17],[390,22.5]]]
]

function motion(wells,p,dt){
  for(const w of wells){
    const x=w.x-p.x,y=w.y-p.y,d2=x*x+y*y,d=sqrt(d2)
    if(d<w.r+14)return false
    const g=w.g*dt/(d*d2)
    p.vx+=x*g;p.vy+=y*g
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt
  return p.x>34&&p.x<1246&&p.y>79&&p.y<632
}
function reset(p){
  p.x=START;p.y=p.start;p.vx=0;p.vy=0;p.mode=0;p.clock=0;p.tank=1;p.gem=false
  p.beam=0;p.used=false
  p.trail=[];p.wait=false;p.turn=0;p.thrust=0
}
function ignite(p){
  p.mode=1;p.wait=true;p.clock=0
  p.vx=cos(p.a*DEG)*p.v;p.vy=sin(p.a*DEG)*p.v
}
function load(s){
  const m=maps[s.level]
  const flip=s.level&&rand(s)<.5?-1:1, shift=round(rand(s)*10)-5
  const height=y=>355+(y-355)*flip+shift
  s.planets=m[5].map(([x,y,r,g])=>({x,y:height(y),r,g:g*1e6}))
  s.sync=false;s.transition=0;s.auto=0;s.refund=false
  s.p=[0,1].map(i=>{
    const [v,a]=m[6][i]
    const p={start:height(m[i+1]),goal:height(m[i+3]),v,a:a*flip,misses:0,at:0}
    reset(p)
    const ref={...p}
    ignite(ref)
    const offset=i?203:117
    for(let j=0;j<offset;j++)motion(s.planets,ref,STEP)
    p.star=[round(ref.x),round(ref.y)]
    if(s.level&&(!s.solo||i===0)){
      p.a=round((p.a+(rand(s)<.5?1:-1)*(7+rand(s)*10))*.5)*2
      p.v=clamp(v+(round(rand(s)*2)-1)*30,245,425)
    }
    return p
  })
}
export function create(seed,solo){
  const s={seed,solo,t:0,score:0,level:0,retries:18,stars:0,tick:0}
  load(s)
  return s
}
const reach=(s,i,delay=0)=>s.p[i].beam>delay?112:s.p[1-i].mode===2?66:39
function caught(s,p,i,delay=0){return hypot(p.x-PORT,p.y-p.goal)<reach(s,i,delay)}
function miss(s,p,fx){
  p.mode=3;p.clock=.72;p.misses++
  s.retries--;fx('boom',.82,.72)
  if(s.retries<0)s.end={win:false,title:'Out of fuel',detail:'You reached system '+(s.level+1)+' with '+s.stars+' of 12 stars.'}
}
function fly(s,p,i,u,dt,fx){
  if(p.mode===2)return
  if(p.mode===3){
    p.clock-=dt
    if(p.clock<=0){
      reset(p)
      // Recover an approachable heading after multiple attempts at the same orbit.
      if(p.misses%3===0){
        const map=maps[s.level],ref=map[6][i]
        const polarity=Math.sign((s.p[1].start-s.p[0].start)/(map[2]-map[1]))
        p.v=ref[0];p.a=ref[1]*polarity
      }
    }
    return
  }
  if(p.mode===0){
    p.turn=u.y?p.turn+dt:0
    p.a=clamp(p.a+u.y*dt*(p.turn<.23?12:27),-62,62)
    p.v=clamp(p.v+u.x*dt*74,220,450)
    if(u.ap){
      ignite(p)
      if(s.solo&&i===0&&s.p[1].mode===0)s.auto=.31
      fx('dash',i?.91:1.16,.75)
    }
    return
  }
  p.clock+=dt
  if(u.bp){miss(s,p,fx);return}
  if(!u.x&&!u.y)p.wait=false
  const push=hypot(u.x,u.y)
  p.thrust=0
  if(!p.wait&&push&&p.tank>0){
    const force=94*dt/max(1,push)
    p.vx+=u.x*force;p.vy+=u.y*force
    p.thrust=1;p.tank=max(0,p.tank-dt*.95)
  }
  if(s.tick%3===0){
    p.trail.push(round(p.x),round(p.y))
    if(p.trail.length>56)p.trail.splice(0,2)
  }
  if(!motion(s.planets,p,dt)||p.clock>6.5){miss(s,p,fx);return}
  if(!p.gem&&hypot(p.x-p.star[0],p.y-p.star[1])<32){
    p.gem=true;fx('gem',1.35+i*.25,.62)
  }
  if(caught(s,p,i)){
    p.mode=2;p.x=PORT;p.y=p.goal;p.at=s.t
    if(p.gem)s.stars++
    s.score+=200+(p.gem?85:0)+max(0,50-p.misses*20)
    fx('bell',1.18+i*.32,.8)
  }
}
export function update(s,inputs,dt,fx){
  s.t+=dt
  if(s.end)return
  s.tick++
  if(s.transition){
    s.transition-=dt
    if(s.transition<=0){
      if(s.level===maps.length-1){
        s.score+=max(0,s.retries)*15
        s.end={win:true,title:'Home among the stars',detail:'Both ships docked in all six systems with '+s.stars+' of 12 stars.'}
      }else{s.level++;load(s)}
    }
    return
  }
  // Use the state at the start of the tick for both pilots. A retry re-arms the station.
  for(const [i,p] of s.p.entries()){
    p.beam=max(0,p.beam-dt)
    if(p.mode!==1||p.used||s.p[1-i].mode!==2)continue
    const help=s.solo&&i===0?p.x>PORT-232:inputs[1-i].ap
    if(help){
      p.beam=1;p.used=true
      fx('hum',1.8,.81);fx('keys',1.33,.61)
    }
  }
  fly(s,s.p[0],0,inputs[0],dt,fx)
  if(s.end)return
  const release=s.auto>0&&s.auto<=dt
  s.auto=max(0,s.auto-dt)
  fly(s,s.p[1],1,s.solo?{x:0,y:0,ap:release}:inputs[1],dt,fx)
  if(s.p.every(p=>p.mode===2)){
    s.sync=abs(s.p[0].at-s.p[1].at)<.82
    if(s.sync)s.score+=100
    s.refund=s.retries<18&&s.p.every(p=>p.gem)
    if(s.refund)s.retries++
    s.transition=1.52
    fx('win',1+s.level*.065,.67)
  }
}

// The preview integrates the very same fixed steps as an unpowered flight.
export function preview(s,p,i){
  let star=false
  const q={x:p.x,y:p.y,vx:p.vx,vy:p.vy,v:p.v,a:p.a,goal:p.goal},points=[]
  if(!p.mode)ignite(q)
  for(let n=1;n<=(6.5-p.clock)*120;n++){
    if(!motion(s.planets,q,STEP))break
    if(!p.gem&&!star&&hypot(q.x-p.star[0],q.y-p.star[1])<32)star=true
    if(n%6===0)points.push(round(q.x),round(q.y))
    if(caught(s,q,i,(n-1)*STEP))return {points,star,lock:true,x:q.x,y:q.y}
  }
  return {points,star,lock:false,x:q.x,y:q.y}
}

// The sky is painted once at half scale. Integer pixels keep the broken edges of
// the dust lanes and the contrast of distant, much smaller stars.
function surface(c,w,h){
  const v=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas.ownerDocument.createElement('canvas')
  v.width=w;v.height=h
  return v
}
function noiseField(seed){
  const r=rng(seed),grid=new Float32Array(256*256)
  for(let j=0;j<grid.length;j++)grid[j]=r()*2-1
  return (x,y)=>{
    const j=floor(x),i=floor(y),a=j&255,b=(j+1)&255,m=(i&255)<<8,n=((i+1)&255)<<8
    let u=x-j,v=y-i
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    const p=grid[m+a]+(grid[m+b]-grid[m+a])*u
    return p+(grid[n+a]+(grid[n+b]-grid[n+a])*u-p)*v
  }
}
function flash(c,x,y,r,col){
  rect(c,x-r,y,2*r+1,1,col)
  rect(c,x,y-r-1,1,2*r+3,col)
  if(r>3)rect(c,x-1,y-1,3,3,col)
  rect(c,x,y,1,1,'#fff')
}
function halo(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'ae');g.addColorStop(.27,col+'57');g.addColorStop(1,col+'00')
  rect(c,x-r,y-r,r*2,r*2,g)
}
function nebula(c){
  const random=rng(1707),noise=noiseField(821),w=640,h=360
  const buffer=c.createImageData(w,h),data=buffer.data
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x*.014,b=y*.018
    const fog=noise(a*.49+21,b*.55)*.62+noise(a,b)*.32+noise(a*2.03,b*2.2)*.19
    const k=a+fog*.5,l=b+fog*.79
    const wisp=noise(k*2,l*2.4)*.53+noise(k*5.1,l*5.8)*.29+
      noise(k*13.1,l*12)*.17+noise(k*31,l*30)*.11+random()*.048
    const curve=(y-335+x*.52-42*sin(.012*x)+fog*93+wisp*37)/87
    const core=1/(1+curve*curve*2.7)
    const fold=abs(curve+wisp*.53+.14)
    const detail=max(0,.76+wisp*.75+fog*.37)
    const hot=core*detail*max(0,1-abs(.004*x-1.55))
    const cloud=core*detail*(.74+min(1,fold*4)*.45)
    const haze=1/(1+((y+x*.61-201+51*fog+wisp*40)/100)**2)
    const cyan=1/(1+((y+x*.38-492+89*fog+wisp*42)/82)**2)
    const dust=(.4+max(0,fog)*.98)*haze
    const dust2=detail*cyan
    const q=.78+random()*.17
    const lit=hot*max(0,1.22-fold*2.8)
    const idx=(x+w*y)*4
    data[idx]=floor((5+cloud*49+hot*137+lit*76+dust*13+dust2*8+fog*5)*q/3)*3
    data[idx+1]=floor((8+cloud*26+hot*29+lit*108+dust*32+dust2*51+fog*6)*q/3)*3
    data[idx+2]=floor((24+cloud*97+hot*31+lit*64+dust*106+dust2*97+fog*12)*q/4)*4
    data[idx+3]=255
  }
  c.putImageData(buffer,0,0)
  for(let k=0;k<3050;k++){
    const x=floor(random()*w),y=floor(random()*h),r=random()
    if(r>.992){
      const col=k%2?'#9fc3ff':'#ffb7bd'
      halo(c,x,y,10+random()*13,col)
      flash(c,x,y,2+floor(random()*3),k%2?'#efffff':'#fff4db')
    }else if(r>.962){
      rect(c,x,y,2,1,k%2?'#aaceff':'#ffe7d0')
      rect(c,x,y+1,1,1,'#dcf4ff9a')
    }else rect(c,x,y,1,1,r>.89?'#dfe5ff':r>.67?'#aacaffac':'#cfaeff60')
  }
  for(let k=0;k<19;k++){
    const x=random()*640,y=random()*360
    for(let t=0;t<64;t++){
      const angle=random()*TAU,rad=random()**1.7*41
      rect(c,round(x+cos(angle)*rad),round(y+sin(angle)*rad*.64),1,1,t%6?'#dfdcff67':'#ecedffcb')
    }
  }
}

const ramps=[
  [[29,17,64],[83,34,97],[157,59,103],[230,101,95],[255,148,94],[255,193,128],[255,223,164],[255,247,209]],
  [[10,15,53],[29,36,105],[24,65,142],[24,112,172],[28,168,193],[99,219,210],[174,242,225],[239,252,238]],
  [[24,10,57],[62,29,105],[89,55,154],[132,77,191],[174,118,219],[231,165,242],[250,205,252],[255,245,250]],
  [[33,15,48],[74,25,61],[139,40,57],[194,57,58],[233,77,58],[252,131,68],[255,186,88],[255,233,150]],
  [[11,19,64],[32,41,97],[47,67,124],[84,104,158],[129,147,190],[164,191,214],[211,223,235],[255,248,243]]
]
function planet(c,p,index,style,ring){
  const x=round(p.x/2),y=round(p.y/2),r=round(p.r/2)
  const n=ceilRadius(r,ring),span=n*2+1,buf=c.getImageData(x-n,y-n,span,span)
  const field=noiseField(818+index*418+style),palette=ramps[style]
  const tilt=ring?-.32:.28-index*.43,ct=cos(tilt),st=sin(tilt)
  const light=style===1?[117,245,255]:style===2?[247,174,255]:[255,189,105]
  const bandColors=[[86,64,121],[149,88,128],[225,135,131],[255,191,146],[255,225,172],[255,246,207]]
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
    const u=i/r,v=j/r,rr=sqrt(u*u+v*v),lon=u*ct+v*st,lat=v*ct-u*st
    const k=((j+n)*span+i+n)*4,bs=buf.data
    const dith=((i+j)&1)?.68:.28
    const side=(-.58*u-.77*v)/max(.01,rr)
    if(rr<=1){
      const z=sqrt(max(0,1-rr*rr)),shade=clamp(-.53*u-.78*v+.37*z+.12,0,1)
      const xx=lon*6+z*.49,yy=lat*7+z*1.84
      const f=field(xx,yy)+.5*field(xx*2.2,yy*2.4)+.23*field(xx*5,yy*5)
      let mass
      if(style===0||style===2){
        // Flatten the noise along lines of latitude and curl it into a storm.
        const storm=(lon+.25)**2*14+(lat+.03)**2*110
        const axis=yy+.26*f+.64/(1+storm*5)
        mass=.5+.22*sin(axis*3)+.28*field(xx*.34,axis*3.7)+.12*sin(axis*8.3)+.073*f
        if(storm<.77)mass+=.18*cos(storm*16)-.23
      }else{
        mass=.28+.35*f+.4*field(xx*.49,yy*.52)+.25*field(xx*2,yy*1.7)
        if(style===1&&mass>.44)mass=.87+field(xx*3,yy*8)*.13
        if(style===4)for(const [cx,cy,cr] of [[-.24,-.32,.29],[.12,.21,.14],[.41,-.54,.16],[-.43,.49,.12]]){
          const d=hypot(lon-cx,lat-cy)/cr
          if(d<1.23)mass+=d<.82?-.4:.4
        }
      }
      let key=clamp(floor(.27+shade*(3.47+3.9*mass)+.62*mass+dith),0,7)
      if(style===3&&abs(f-.19)<.085)key=6
      const rim=max(0,1-z*2.95)
      if(rr>.977&&side>.03)key=7
      for(let ch=0;ch<3;ch++){
        let color=palette[key][ch]
        if(rr>.94&&side<0)color+=rim*[80,95,174][ch]
        if(ring&&lat>.18&&lat<.39&&z>.75)color*=.72
        bs[k+ch]=color+rim*max(0,side)*light[ch]*.57
      }
    }else if(rr<1.48){
      const edge=rr-1
      const power=(.68+.34*side)*(.67/(1+edge*edge*1360)+.31/(1+edge*edge*50))
      for(let ch=0;ch<3;ch++)bs[k+ch]+=power*(side>0?light[ch]:[47,97,255][ch])
    }
    if(!ring)continue
    const radius=hypot(lon,lat/.319)
    if(radius>1.27&&radius<1.99&&(rr>1||lat>0)){
      if((radius>1.64&&radius<1.71)||(radius>1.82&&radius<1.86))continue
      const noise=field(lon*37,lat*42)
      const strip=sin(radius*134)+.38*sin(radius*512)+.22*noise
      const intensity=clamp(floor((radius<1.43?2.1:radius<1.64?3.85:2.7)+strip+dith),0,5)
      const lit=lon>.65?clamp(.78+lat*2.6,.42,1):1
      for(let ch=0;ch<3;ch++)bs[k+ch]=bandColors[intensity][ch]*lit
    }
  }
  c.putImageData(buf,x-n,y-n)
}
const ceilRadius=(r,ring)=>Math.ceil(r*(ring?2.04:1.51))
let skyPlate,scene
function backdrop(c,s){
  if(!skyPlate){
    skyPlate=surface(c,640,360)
    nebula(skyPlate.getContext('2d'))
  }
  const key=s.level*2048+s.planets[0].y
  if(scene?.key!==key){
    const art=surface(c,640,360),g=art.getContext('2d',{willReadFrequently:true})
    g.drawImage(skyPlate,0,0)
    const styles=[[0],[1,4],[4,2],[3,1],[4,0,3],[2,1,4]][s.level]
    s.planets.forEach((w,i)=>planet(g,w,i,styles[i],s.level===0||s.level===2&&i===1))
    scene={key,art}
  }
  c.imageSmoothingEnabled=false
  c.drawImage(scene.art,0,0,1280,720)
}

// Pixel hulls are indexed so that the glass, lit nacelles and the reflected
// running lights inherit the pilot's color without tinting the whole ship.
const scout=[
  '   KKKKKKK',
  '   KCCLLWWKK',
  '   KDAACCWLLKK',
  '   KKDDHHCSWWLKK',
  ' KKKKDBBSSCAAACCKKKK',
  ' KLWWMMMMWWHHHKKLLLLKK',
  ' KAAASDFDLWWSKCLWWCCCAKK',
  'KKDDDKBBDSSSKAACAACAAADKKKKK',
  'KCYKYKLMSSSSKKDDDDDDDSSSSLLLKK',
  'KLWKWKWWWWWWWWCCCCCCCCCCCCCCWWKK',
  'KCYKYKLLMMMMWWWWWWWWWWWWWWWMMKK',
  'KKDDDKGDGGSSDDSSSSSHHHHHHKKKK',
  ' KAAASKBBDDSSSAAAAACCWKKKK',
  ' KLLCCWHHHWMMMMMMKKKKK',
  ' KKKKDBBDACCCCMK',
  '    KDAACWLWKK',
  '   KAACWWLKK',
  '  KCCCMMKK',
  '  KDDDHK',
  '  KKKKK'
]
const shuttle=[
  '     KKKKK',
  '     KCLLLKK',
  '   KKKACCCWLKK',
  '  KCCLWDLHHMWLKK',
  '  KAAAADDAAACSWLLKK',
  '  KSSSSDWBBAAACCCCKKK',
  'KKKKKKDKWMMSSKKKKLLLLKK',
  'KYLKAKBBWWWHKACLWWWCLAKKK',
  'KCCKASKMMSSKACCCAAACAAASKKK',
  'KLWKWKSSSWSKKDDDDDDDDDDDLLLKK',
  'KCCKCKWMMWWWWWWCCCCCCCCCWWWWKK',
  'KYLKAKBBSWMMWWWWWWMMMMMMMMKKK',
  'KKKKKKDKDDSSSSSSSSSSGGGGKK',
  '  KAAACDDBBAAACCCCKKKKKK',
  '  KCCLWHHAAACSWLLKK',
  '  KMMMMLMMWWLLKK',
  '  KDAACCCWWKKK',
  '  KCCCWLKKK',
  '  KAAAKK',
  '  KKKK'
]
const sparkle=[
  '      W      ',
  '     WYQ     ',
  '     WYQ     ',
  '    WWYYQ    ',
  '   WWWYYOQ   ',
  ' WWLLWYYOOQQ ',
  'WLLLYLLYYOOOQ',
  ' OYYYYLLYOOQ ',
  '   OYYYYOQ   ',
  '    OYYOQ    ',
  '     OYQ     ',
  '     OYQ     ',
  '      Q      '
]
const sprites=new Map()
function bitmap(c,id,rows,palette){
  if(sprites.has(id))return sprites.get(id)
  const v=surface(c,max(...rows.map(row=>row.length)),rows.length),ctx=v.getContext('2d')
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++)if(palette[row[x]])rect(ctx,x,y,1,1,palette[row[x]])
  })
  sprites.set(id,v)
  return v
}
function hull(c,i){
  return bitmap(c,'ship'+i,i?shuttle:scout,{
    K:'#090d28',B:'#21204b',S:'#4b4a75',H:'#777da8',M:'#abbdd9',W:'#fff9ea',
    G:'#e58a43',Y:'#ffdf82',L:i?'#ffdfd3':'#d4ffff',C:i?'#ff758e':'#32eeff',
    A:i?'#d9356d':'#079bcc',D:i?'#742051':'#164680',F:'#f8af53'
  })
}
const starArt=c=>bitmap(c,'star',sparkle,{W:'#fffed2',L:'#fff9a4',Y:'#ffd545',O:'#ff8b2e',Q:'#b13a55'})
function crystal(c,p,t,i){
  const [x,y]=p.star
  if(p.gem)return
  const art=starArt(c)
  const hh=sin(t*4+i)
  halo(c,x,y,46+hh*5,'#ef7e1d')
  c.drawImage(art,x-18,y-18+hh*3,36,36)
  for(let j=0;j<3;j++){
    const a=TAU*j/3+t*1.4
    flash(c,round(x+cos(a)*26),round(y+sin(a)*19),2,'#fff29d')
  }
}
function ship(c,p,i,t){
  const color=team[i],a=p.mode===1?Math.atan2(p.vy,p.vx):p.mode?0:p.a*DEG
  const size=p.mode===2?2.03:2.87
  c.save();c.translate(p.x,p.y);c.rotate(a)
  const body=hull(c,i),left=-body.width*size*.5
  if(p.mode!==2){
    const pulse=floor(t*22)%5
    const burn=p.mode===1?(p.thrust?68:43):14
    halo(c,left-8,0,68,color)
    c.save();c.translate(left+4,0)
    for(let k=-3;k<=3;k++){
      const len=burn*(1-abs(k)*.2)+2*((k+31*pulse)**2%7)
      rect(c,-len,k*3,len,3,i?'#ed306e':'#0c87ef')
      rect(c,-len*.76,k*3,len*.76,3,i?'#ff9176':'#56f6ff')
      if(abs(k)<2)rect(c,-len*.62,k*3,len*.62,3,ICE)
    }
    c.restore()
  }
  c.drawImage(body,left,-body.height*size*.5,body.width*size,body.height*size)
  if(floor(t*3+i)%4===0)flash(c,-27,-22,4,'#fffed8')
  c.restore()
}

function panel(c,x,y,w,h,color){
  rect(c,x+6,y,w-12,h,color)
  rect(c,x+3,y+3,w-6,h-6,color)
  rect(c,x,y+6,w,h-12,color)
}
function station(c,i){
  if(sprites.has('port'+i))return sprites.get('port'+i)
  const img=surface(c,89,94),g=img.getContext('2d'),color=team[i]
  const low=i?'#912c63':'#235492',mid=i?'#ed5178':'#2cbbdc'
  g.translate(38,47)
  // Solar wings, antenna lattice, pipes, gantries and opposing mooring claws.
  for(const d of [-1,1]){
    g.save();g.scale(1,d)
    rect(g,20,12,6,28,'#11132c')
    rect(g,21,12,2,28,'#aaaad3')
    rect(g,23,20,2,20,'#676890')
    rect(g,11,21,2,18,'#c9c3e7')
    rect(g,10,36,4,2,'#fff2a5')
    for(let j=0;j<3;j++){
      const x=2+j*15
      rect(g,x,25,14,11,'#0e162e')
      rect(g,x+1,26,12,9,'#8a84bf')
      for(let n=0;n<4;n++)for(let k=0;k<2;k++){
        rect(g,x+1+n*3,26+k*5,2,4,(n+k+j)%3?'#383d8f':'#555fad')
        rect(g,x+1+n*3,26+k*5,2,1,'#6a8ce8')
      }
      rect(g,x+1,35,12,1,'#d89068')
    }
    rect(g,18,20,11,9,'#161936');rect(g,19,21,9,6,'#938ab4')
    rect(g,20,22,7,3,low);rect(g,21,23,5,1,color)
    rect(g,19,38,7,3,'#ccd9ed');rect(g,21,41,3,4,mid)
    rect(g,22,43,1,2,'#ffe7c5')
    g.restore()
  }
  panel(g,10,-24,23,48,'#0c112b')
  panel(g,11,-22,21,44,'#545378')
  panel(g,12,-21,19,40,'#a2adca')
  rect(g,17,-18,5,35,'#f9ece2')
  rect(g,24,-18,6,36,'#373960')
  for(let j=0;j<8;j++)rect(g,24,-16+j*4,5,2,j%3?'#777fa9':'#ffda70')
  rect(g,32,-15,6,30,'#151d42')
  rect(g,33,-14,4,28,low)
  for(let j=0;j<5;j++)rect(g,34,-11+5*j,2,3,mid)
  for(const d of [-1,1]){
    g.save();g.scale(1,d)
    rect(g,-14,14,34,8,'#12132d')
    rect(g,-12,16,29,5,'#aebedf')
    rect(g,-10,19,22,2,'#5d638e')
    rect(g,-11,16,17,2,ICE);rect(g,8,16,7,2,'#687094')
    rect(g,-17,11,9,9,'#182040');rect(g,-16,12,7,6,mid)
    rect(g,-15,12,5,2,color)
    for(let x=-6;x<8;x+=4)rect(g,x,17,2,3,low)
    g.restore()
  }
  for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
    const d=hypot(x,y)
    if(d>16)continue
    const col=d>14.6?'#0c142b':d>13?y<1?'#edf6ff':'#8991b7':
      d>11.8?low:d>10.3?color:d>9.2?mid:d>7?'#181b48':'#0b1432'
    rect(g,x,y,1,1,col)
  }
  for(let j=0;j<8;j++){
    const x=round(14*cos(j*TAU/8)),y=round(14*sin(j*TAU/8))
    rect(g,x-1,y-1,3,3,'#293351');rect(g,x,y,1,1,'#fff4cd')
  }
  sprites.set('port'+i,img)
  return img
}
function port(c,s,p,i,t){
  const color=team[i],r=reach(s,i),x=PORT,y=p.goal
  const lit=p.mode===2,wide=r>40&&!lit
  halo(c,x,y,wide?125:89,color)
  if(p.beam&&wide){
    for(let j=0;j<60;j++){
      const a=j*TAU/60+t*.38,d=r-((t*143+j*13)%55)
      line(c,x+d*cos(a),y+d*sin(a),x+(d+12)*cos(a),y+(d+12)*sin(a),j%3?color+'88':GOLD,2)
    }
    rect(c,x-51,y-78,102,6,'#061439')
    rect(c,x-50,y-77,p.beam*100,4,GOLD)
  }
  if(wide){
    for(let j=0;j<40;j++){
      const a=j/40*TAU-t*.48
      rect(c,round(x+r*cos(a))-2,round(y+r*sin(a))-2,4,4,color)
    }
  }
  const scale=min(2.52,abs(p.goal-s.p[1-i].goal)/91)
  c.drawImage(station(c,i),x-38*scale,y-47*scale,89*scale,94*scale)
  if(!lit){
    for(let j=0;j<3;j++){
      const xx=x-89+j*11+floor(t*16)%8
      c.globalAlpha=.42+j*.27
      for(let k=-3;k<=3;k++)rect(c,xx-abs(k)*2,y+k*3,5,3,color)
    }
    c.globalAlpha=1
    for(let j=0;j<4;j++){
      const a=t*2+j*TAU/4
      rect(c,x+round(cos(a)*13)-2,y+round(sin(a)*13)-2,4,4,color)
    }
    rect(c,x-6,y-1,12,2,ICE);rect(c,x-1,y-6,2,12,ICE)
  }
  for(const d of [-1,1]){
    const blink=sin(t*5+d+i)>-.42
    if(blink)halo(c,x+22*scale,y+d*43*scale,14,lit?'#5cffa3':'#ff7845')
  }
}
function guidance(c,p,i,route,t){
  const color=team[i],points=route.points
  for(let j=0;j<points.length;j+=2){
    const x=points[j],y=points[j+1],flare=(floor(t*9)-j/2)%7===0
    const r=flare?4:2
    rect(c,x-r-1,y-r-1,2*r+2,2*r+2,'#070b219c')
    rect(c,x-r,y-r,2*r,2*r,flare?ICE:color)
  }
  if(route.star){
    const [x,y]=p.star
    for(let j=0;j<16;j++){
      const a=t*1.4+j*TAU/16
      rect(c,round(x+32*cos(a))-2,round(y+32*sin(a))-2,4,4,GOLD)
    }
  }
  if(!route.lock){
    const x=route.x,y=route.y
    for(let k=-3;k<=3;k++){
      rect(c,x+k*3-1,y+k*3-1,4,4,GOLD)
      rect(c,x+k*3-1,y-k*3-1,4,4,GOLD)
    }
  }
}
function tail(c,p,i){
  const tr=p.trail
  c.save();c.lineCap='round'
  for(let j=2;j<tr.length;j+=2){
    const k=j/tr.length
    c.globalAlpha=k*.28
    line(c,tr[j-2],tr[j-1],tr[j],tr[j+1],team[i],27*k+2)
    c.globalAlpha=k*.82
    line(c,tr[j-2],tr[j-1],tr[j],tr[j+1],team[i],12*k+1)
    line(c,tr[j-2],tr[j-1],tr[j],tr[j+1],ICE,5*k)
    if(j%6===0)flash(c,tr[j],tr[j+1]+sin(j)*18,2,team[i])
  }
  c.restore()
}
function shards(c,p,i){
  const f=1-p.clock/.72
  c.save();c.globalAlpha=1-f
  halo(c,p.x,p.y,91,'#ff972f')
  for(let k=0;k<28;k++){
    const a=k*2.399,r=(42+k%5*14)*f
    const x=p.x+cos(a)*r,y=p.y+sin(a)*r
    rect(c,x,y,3+k%6,4+k%5,[team[i],ICE,GOLD,'#ff667a'][k%4])
  }
  c.restore()
}

const alphabet={
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
  G:[15,16,16,19,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
  J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
  3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14],'/':[1,1,2,4,8,16,16],'+':[0,4,4,31,4,4,0],
  '-':[0,0,0,31,0,0,0],'.':[0,0,0,0,0,6,6],'°':[6,9,6,0,0,0,0]
}
function words(c,text,x,y,z,color,center=false){
  const string=String(text).toUpperCase()
  const key='type'+color
  if(!sprites.has(key)){
    const img=surface(c,96*6,7),g=img.getContext('2d')
    for(const [ch,rows] of Object.entries(alphabet)){
      const bx=ch==='°'?95*6:(ch.charCodeAt(0)-32)*6
      for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(rows[j]&(16>>k))rect(g,bx+k,j,1,1,color)
    }
    sprites.set(key,img)
  }
  if(center)x-=round((string.length*6-1)*z/2)
  for(const ch of string){
    if(ch!==' ')c.drawImage(sprites.get(key),ch==='°'?95*6:(ch.charCodeAt(0)-32)*6,0,5,7,x,y,z*5,z*7)
    x+=6*z
  }
}
function readouts(c,s,view,paths){
  const muted='#9daed7',mint='#8fffb6'
  const name=maps[s.level][0]
  panel(c,20,18,143+name.length*18,48,'#070d25ec')
  words(c,'0'+(s.level+1)+'/06',38,31,3,muted)
  words(c,name,143,31,3,ICE)
  panel(c,851,18,238,48,'#070d25ec')
  words(c,'RETRIES',873,35,2,muted)
  words(c,max(0,s.retries),972,31,3,s.retries<4?PINK:ICE)
  c.drawImage(starArt(c),1019,29,26,26);words(c,s.stars,1052,35,2,GOLD)
  let flying=false
  for(let i=0;i<2;i++){
    const p=s.p[i],x=i?834:22,col=team[i]
    const tag=s.solo&&i?'CPU':'P'+(i+1)
    const status=p.mode===3?'RETRY':p.mode===2?'DOCKED':p.mode===1?'FLIGHT':paths[i].lock?'LOCK':'AIM'
    if(p.mode===1)flying=true
    panel(c,x,649,424,52,'#080c26ee')
    rect(c,x+8,661,4,28,col)
    words(c,tag,x+26,665,3,col)
    const a=p.mode===1?Math.atan2(p.vy,p.vx)/DEG:p.a
    words(c,(a>=0?'+':'')+a.toFixed(1)+'°',x+140,668,2,ICE,true)
    const speed=p.mode===1?hypot(p.vx,p.vy):p.v
    words(c,round(speed)+' M/S',x+248,668,2,ICE,true)
    const lit=status==='LOCK'||status==='DOCKED'
    words(c,status,x+362,668,2,lit?mint:p.mode===3?GOLD:col,true)
    if(p.mode===1)rect(c,x+27,693,372*p.tank,2,col)
  }
  const first=s.p[0].mode,second=s.p[1].mode
  const helper=s.p.findIndex(p=>p.mode===2)
  if(helper>=0&&s.p[1-helper].mode===1){
    const p=s.p[1-helper]
    const who=helper?(s.solo?'CPU':'P2'):'P1'
    const button=view.local&&helper?'ENTER':'SPACE'
    if(!p.used||p.beam){
      panel(c,374,18,464,48,'#070d25ec')
      const text=p.beam?'WIDE TARGET':helper&&s.solo?'CPU READY TO HELP':who+' PRESS '+button+' NEAR DOCK TO HELP'
      words(c,text,606,35,2,p.beam?GOLD:team[helper],true)
    }
  }
  let hint
  if(s.transition)hint=s.refund?(s.sync?'SYNC +100 / ':'')+'RETRY +1':s.sync?'IN SYNC +100':'BOTH DOCKED'
  else if(flying){
    if(view.local&&second===1)hint=first===1?'RETRY P1 SHIFT P2 SLASH':'P2 ARROWS / SLASH RETRY'
    else hint='STEER / SHIFT RETRY'
  }else if(view.local&&second===0&&!paths[1].lock){
    hint=first===0&&!paths[0].lock?'P1 WASD / P2 ARROWS':'P2 UP/DOWN AIM L/R SPEED'
  }else if(first===0&&!paths[0].lock)hint='W/S AIM   A/D SPEED'
  else if(view.local&&second===0)hint=first===0?'SPACE / ENTER LAUNCH':'P2 ENTER LAUNCH'
  else hint='SPACE LAUNCH'
  panel(c,481,650,318,50,'#080c26de')
  words(c,hint,640,668,2,s.transition?GOLD:ICE,true)
}
export function draw(c,s,view){
  const t=view.time??s.t
  c.save()
  backdrop(c,s)
  for(let j=0;j<33;j++){
    const x=j*401%1257+10,y=j*463%697+12
    flash(c,x,y,round(2+1.85*sin(3*t+j)),j%2?'#9eacdf':'#ffe6b9')
  }
  const paths=s.p.map((p,i)=>p.mode<2?preview(s,p,i):null)
  for(let i=0;i<2;i++){
    const p=s.p[i]
    if(paths[i])guidance(c,p,i,paths[i],t)
    crystal(c,p,t,i)
    port(c,s,p,i,t)
  }
  for(let i=0;i<2;i++){
    const p=s.p[i]
    if(p.mode===1)tail(c,p,i)
    if(p.mode===3)shards(c,p,i)
    else ship(c,p,i,t)
  }
  readouts(c,s,view,paths)
  c.restore()
}
