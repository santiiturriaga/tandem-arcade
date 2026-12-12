import {clamp,mix,rng,TAU,sky,line,label,circle,rect} from '../lib/kit.js'

export const meta={
  id:'rollmate',title:'Roll a Fat Friend',genre:'Adventure',color:'#ffad59',
  goal:'Push, steer and soar through three island courses with your round little friend.',
  controls:'W pushes, S brakes. Both steer with A/D. Space dashes as runner or hops as roller. Hold to glide. Shift swaps roles.',
  tip:'Collect the first five stars after each flag to refill your dash. Dash and hop together to attract stars. Aim for gold hoops off ramps.',
  target:6200
}
const {abs,min,max,sin,cos,floor}=Math
export const names=['Mango Bay','Lilac Falls','Starberry Summit']
export const LENGTH=400, colors=['#68f1ec','#ffb65e','#fe8fc7','#a6ec71','#bfacff','#fbe267','#86c5ff','#ff887b']
const laneSpan=9
const smooth=t=>t*t*(3-2*t)
const leg=d=>clamp(floor(d/100),0,3)
export function center(s,d){
  const i=leg(d),t=clamp((d-100*i)/100,0,1)
  return s.bends[i]*sin(t*Math.PI)**2*sin(t*TAU+.5)
}
export function surface(s,d){
  const i=leg(d),u=clamp(d-i*100,0,100)
  const hill=s.hills[i]*sin(Math.PI*clamp(u/57,0,1))**2
  const lip=u<58?0:u<68?2.3*((u-58)/10)**2:u<84?2.3*(84-u)/16:0
  return hill+lip
}
export function gap(d){return d>0&&d<LENGTH&&d%100>68&&d%100<84}
export function width(s,d){return s.lanes?s.lanes.length*laneSpan/2:6.6-.45*s.stage+.8*max(0,cos(d*TAU/100))-.55*sin(d*.126)**2}
export function offset(s,o){
  if(o.kind==='slider')return o.x+(s.lanes?2.15:3.7)*sin(s.t*1.7+o.d)
  if(o.kind==='ring'&&s.stage===2)return o.x+(s.lanes ? .74 : 1.35)*sin(s.t*1.54+o.d*.17)
  return o.x
}
function course(s){
  const random=rng(s.seed+3109*s.stage)
  s.bends=[];s.hills=[];s.items=[]
  for(let i=0;i<4;i++){
    const side=random()<.5?1:-1,b=i*100
    s.bends.push(side*(5.7+s.stage*2.1+random()*2.6))
    s.hills.push((i%2===0?-1:1)*(3.4+random()*3.2))
    const lane=side*(2.1+random()*.9)
    const add=(kind,d,x,h=1.3)=>s.items.push({kind,d:d+b,x,h,used:false})
    for(let k=0;k<5;k++)add('star',7+k*3.2,lane*smooth(k/4))
    add('pad',23,lane)
    add(i>0&&s.stage>0?'slider':'bumper',28,-lane*.65)
    if(s.stage===2)add('bumper',28,-4.3*Math.sign(lane))
    const hurdle=(i+s.stage)%2===1
    for(let k=0;k<5;k++)add('star',34+k*3.1,lane*cos(k*Math.PI/4),1.3+(hurdle?1.4*max(0,k/2-1):0))
    add(hurdle?'bar':i===0&&!s.stage?'bumper':'slider',48,hurdle?0:2*Math.sign(lane))
    for(let k=0;k<3;k++)add('star',54+k*3,-lane*(1-k*.32))
    add('ring',78,s.stage===0?0:side*(1.6+s.stage*.5),7.1)
    for(let k=0;k<3;k++)add('star',90+k*3,0)
  }
  s.check=0;s.trails=[0,0,0,0]
  spawn(s)
  if(s.lanes)buildLanes(s)
}
function spawn(s){
  Object.assign(s,{distance:s.check,x:0,y:0,v:0,vx:0,vy:0,on:true,boost:0,air:0,glide:false,
    hit:0,land:0,queue:0,dash:0,hop:0,magnet:0,fly:0,fall:0,lean:0,spin:0,travel:0})
}
export function create(seed,solo,size=2){
  const s={seed,solo,t:0,score:0,stage:0,runner:0,swap:0,stars:0,rings:0,saves:0,
    active:false,coast:0,elapsed:0,note:'',flash:0,points:0,pop:0,transition:0}
  if(!solo&&size>2){
    s.size=size;s.sweeps=0
    const count=Math.ceil(size/2)
    s.lanes=Array.from({length:count},(_,i)=>{
      const pilot=i*2+1===size
      return {id:i,start:(i-(count-1)/2)*laneSpan,pilot,runner:pilot?null:i*2,
        roller:pilot?i*2:i*2+1,swap:0,check:0,hoops:0}
    })
  }
  course(s)
  return s
}
function note(s,msg,duration=1){s.note=msg;s.flash=duration}
function helper(s){
  const future=s.distance+max(3,s.v*.39)
  const next=s.items.find(o=>!o.used&&o.d>future-2&&o.d<future+8&&['star','ring','pad'].includes(o.kind))
  const tx=center(s,future)+(next?offset(s,next)*.37:0)
  const x=clamp((tx-s.x-s.vx*.19)*.61,-1,1)
  const ahead=s.items.find(o=>!o.used&&o.d>s.distance&&o.d<s.distance+max(s.v*.39,3)&&
    (o.kind==='bar'||['slider','bumper'].includes(o.kind)&&abs(s.x-center(s,o.d)-offset(s,o))<2.9))
  return {x,y:s.runner===1?-1:0,ap:s.on&&(!!ahead||s.runner===1&&s.distance%100<4),a:false}
}
function blast(s,fx,time){
  s.boost=time;s.v=max(s.v,19.5)
  fx('dash',1.4,.68)
}
function collect(s,o,points,fx){
  o.used=true
  s.score+=points;s.points=points;s.pop=.34
  if(o.kind==='ring'){s.rings++;note(s,'PERFECT HOOP   +150');fx('tune',1.65,.92)}
  else {s.stars++;fx('gem',[.83,.93,1.05,1.25,1.4,1.66][s.stars%6],.44)}
}
function trailStar(s,b,o,fx){
  if(o.d%100>=20)return
  // The opening five stars are tracked per lane. Retrying a leg keeps spent pickups.
  const index=leg(o.d)
  if(++b.trails[index]===5){
    b.dash=0;s.score+=50
    note(s,(s.lanes?'LANE '+(b.id+1):'FIVE STARS')+'   +50   •   DASH READY',1.15)
    fx('tune',1.7,.62)
  }
}
function collisions(s,fx,b=s){
  for(const o of b.items){
    const dz=o.d-b.distance
    const reach=o.kind==='star'&&b.magnet?4.1:1.45
    if(o.used||abs(dz)>reach)continue
    const dx=b.x-center(s,o.d)-offset(s,o),dy=b.y-surface(s,o.d)
    if(o.kind==='star'){
      if(dx*dx+(dy+1.3-o.h)**2+dz*dz<(b.magnet?17:4.1)){
        collect(s,o,20,fx)
        trailStar(s,b,o,fx)
      }
    }else if(o.kind==='ring'){
      if(abs(dz)<.35&&dx*dx+(b.y+1.3-o.h)**2<(s.lanes?3.6:6.8)){
        collect(s,o,150,fx)
        if(s.lanes){
          b.hoops++;b.lastHoop=o.d
          if(s.lanes.every(l=>l.lastHoop===o.d)){
            const bonus=100*s.lanes.length
            s.score+=bonus;s.sweeps++;note(s,'ALL HOOPS   +'+bonus,1.2)
          }
        }
      }
    }else if(o.kind==='pad'){
      if(abs(dx)<2.5&&dy<.65){o.used=true;blast(b,fx,.93)}
    }else if(dy<(o.kind==='bar'?1:1.8)&&abs(dx)<(o.kind==='bar'?5.5:2.05)&&!b.hit){
      o.used=true
      if(b.boost){
        s.score+=45;fx('pop',1.54,.8);s.points=45;s.pop=.34
      }else{
        b.v*=.36;b.vx+=Math.sign(dx||1)*4.7;b.hit=.63
        fx('hit',1.21,.72);note(s,'DASH OR HOP OVER RED',1.15)
      }
    }
  }
}
export function update(s,inputs,dt,fx){
  if(s.end)return
  s.t+=dt
  for(const key of ['swap','boost','dash','hop','magnet','hit','land','queue','flash','pop'])s[key]=max(0,s[key]-dt)
  if(s.transition>0){
    s.transition-=dt
    if(s.transition<=0){s.stage++;course(s);note(s,names[s.stage].toUpperCase(),1.5)}
    return
  }
  if(s.lanes)return packUpdate(s,inputs,dt,fx)
  if(s.fall>0){
    s.y-=(s.fall*18+3)*dt;s.fall-=dt
    if(s.fall<=0){spawn(s);note(s,'BACK ON TRACK',.88);fx('jump',.88,.55)}
    return
  }
  const pads=s.solo?[inputs[0],helper(s)]:inputs
  if(!s.swap&&pads.some(u=>u.bp)){
    s.runner=1-s.runner;s.swap=2.4;fx('tune',1.26,.83);note(s,'ROLES SWAPPED',1.12)
  }
  const moving=inputs.some((u,i)=>(!s.solo||!i)&&(u.x||u.y||u.a||u.ap))
  if(!s.active&&!moving)return
  s.active=true;s.elapsed+=dt
  const run=pads[s.runner],roll=pads[1-s.runner]
  const pushing=s.solo?moving:run.y<0||run.ap
  s.coast=pushing?0:s.coast+dt
  if(run.ap&&!s.dash){s.dash=2.75;blast(s,fx,.87)}
  if(roll.ap)s.queue=.13
  if(s.queue&&s.on){
    s.vy=9.5;s.queue=0;s.on=false;s.air=0;s.hop=.21
    fx('jump',1.07,.67)
  }
  if(s.hop&&s.dash>2.54&&!s.magnet){
    s.magnet=1.45;note(s,'TEAM MAGNET!',1.32);fx('keys',2.15,.9)
  }
  const d=s.distance,ground=surface(s,d)
  const grade=(surface(s,d+.1)-ground)*10
  const assist=(inputs[0].x||inputs[0].y>0) ? .12 : .44
  const steer=(u,idx)=>u.x*(s.solo&&idx===1?assist:1)
  const drive=steer(run,s.runner),tilt=steer(roll,1-s.runner)
  const target=s.boost?21:!pushing&&s.on&&(s.coast>1.3||s.v<.35)?0:run.y>0?4:run.y<0?16:10.7
  s.v=clamp(s.v+((target-s.v)*(s.on?2.3:.24)-(s.on&&target?grade*12:0))*dt,0,23)
  const lateral=(s.on?drive*8+tilt*6:drive*3.7+tilt*10.5)
  // A gentle pull toward the trail leaves enough room for intentional shortcuts.
  const guide=clamp((center(s,d+s.v*.23)-s.x)*1.16,-5,5)
  s.vx+=((lateral+guide)-s.vx)*min(1,dt*(s.on?5.7:4))
  s.lean=mix(s.lean,clamp(s.vx*.08,-1,1),dt*7)
  s.distance+=s.v*dt;s.x+=s.vx*dt;s.spin+=s.v*dt/1.3;s.travel+=s.v*dt
  const n=s.distance,edge=abs(s.x-center(s,n))-width(s,n)
  flight(s,s,d,edge,roll.a,dt,fx)
  if(s.y<surface(s,n)-3.5||edge>5.2){
    s.fall=.68;s.saves++;fx('splash',.89,.75);note(s,'CHECKPOINT RESCUE',.78)
    return
  }
  collisions(s,fx)
  flag(s,fx)
}
function flight(track,s,d,edge,hold,dt,fx){
  const n=s.distance,loc=n%100,ground=surface(track,d)
  if(d%100<68&&loc>=68&&edge<=.8&&s.y>=ground-.6){
    s.on=false;s.vy=11.7;s.v=max(s.v,17.8);s.y=max(s.y,2.3)
    s.fly=1;s.air=0;fx('jump',.76,.78);fx('dash',1.19,.82)
  }
  if(s.on&&edge>.35){s.on=false;s.vy=0}
  const floorY=surface(track,n)
  s.glide=!s.on&&hold&&s.vy<0&&s.air<1.6
  if(s.on)s.y=floorY
  else{
    s.air+=dt
    s.vy-=(s.glide?6.4:23)*dt
    s.y+=s.vy*dt
    if(!gap(n)&&edge<=.4&&s.y>=floorY-.68&&s.y<=floorY&&s.vy<=0){
      s.y=floorY;s.on=true;s.vy=0;s.land=.22;s.fly=0;s.glide=false;fx('kick',1.3,.45)
    }
  }
}
function flag(s,fx){
  if(s.distance>=s.check+100&&s.on){
    s.check+=100;s.score+=120;fx('ping',1.3,.73)
    note(s,'CHECKPOINT   +120')
    if(s.check===LENGTH){
      if(s.stage<2){s.transition=1.12;note(s,'COURSE CLEAR!',1.1);fx('win',1.23,.64)}
      else{
        s.score+=max(0,Math.round(1800-s.elapsed*10-s.saves*50))
        s.end={win:true,title:'All three courses cleared!',detail:s.stars+' stars, '+s.rings+' of 12 hoops and '+s.saves+' rescues in '+Math.round(s.elapsed)+' seconds.'}
        if(s.lanes)s.end.detail=s.stars+' stars, '+s.rings+' of '+12*s.lanes.length+' hoops and '+s.sweeps+' full-team sweeps in '+Math.round(s.elapsed)+' seconds.'
      }
    }
  }
}

// One moving pack. Each lane has its own pickups, jumps, dash and swap clock.
function buildLanes(s){
  const base=s.items
  s.items=[]
  for(const b of s.lanes){
    spawn(b)
    b.x=b.start;b.lastHoop=-1;b.swap=0;b.trails=[0,0,0,0]
    b.items=base.map(o=>{
      const sign=b.id%2?-1:1
      let x=o.x*sign*.82,kind=o.kind
      if(kind==='slider')x=0
      if(kind==='ring')x=(floor(o.d/100)%2?-1:1)*(1.55+s.stage*.4)
      if(kind==='bar'&&b.id%2){kind='slider';x=0}
      else if(o.d%100===48&&b.id%2){kind='bar';x=0}
      return {...o,kind,x:b.start+clamp(x,-3.15,3.15)}
    })
    // Alternate the approach to each jump, giving larger teams more to dodge.
    for(let leg=0;leg<4;leg++){
      if((b.id+leg)%2||s.size>=7)b.items.push({kind:'bumper',x:b.start+((b.id+leg)%2?2.3:-2.3),d:leg*100+58,used:false})
    }
    s.items.push(...b.items)
  }
}
function packUpdate(s,inputs,dt,fx){
  const d=s.distance,count=s.lanes.length
  let push=0,brake=0,dash=0,hops=0,boosts=0
  for(const b of s.lanes){
    for(const key of ['swap','boost','dash','hop','hit','land','queue','fall'])b[key]=max(0,b[key]-dt)
    if(!b.pilot&&!b.swap&&(inputs[b.runner].bp||inputs[b.roller].bp)){
      const runner=b.runner
      b.runner=b.roller;b.roller=runner
      b.swap=2.4;fx('tune',1.26,.58)
    }
    const run=inputs[b.runner??b.roller],roll=inputs[b.roller]
    const fire=b.pilot?run.bp:run.ap
    if(run.y<0||fire)push++
    if(run.y>0)brake++
    if(fire&&!b.dash){
      b.dash=2.75;blast(b,fx,.87)
      s.v=max(s.v,b.v)
    }
    if(roll.ap)b.queue=.13
    if(b.queue&&b.on&&!b.fall){
      b.vy=9.5;b.queue=0;b.on=false;b.air=0;b.hop=.21
      fx('jump',1+b.id*.08,.46)
    }
    if(b.dash>2.54)dash++
    if(b.hop)hops++
    if(b.boost)boosts++
  }
  if(!s.active&&!inputs.some(u=>u.x||u.y||u.a||u.ap||u.bp))return
  s.active=true;s.elapsed+=dt;s.push=push
  if(dash&&hops&&!s.magnet){
    s.magnet=1.45;note(s,'TEAM MAGNET!',1.32);fx('keys',2.15,.9)
  }
  // One driver can get everyone moving. More drivers and pads add real speed.
  s.coast=push?0:s.coast+dt
  const target=boosts?min(22,18+boosts*2):push?10+(6*push-5*brake)/count:0
  const grade=(surface(s,d+.1)-surface(s,d))*10
  s.v=clamp(s.v+((target-s.v)*(s.on?2.3:.24)-(s.on&&target?grade*9:0))*dt,0,23)
  if(gap(d))s.v=max(s.v,17.8)
  s.distance+=s.v*dt
  const n=s.distance,trail=center(s,n),turn=trail-center(s,d),floorY=surface(s,n)
  let speed=s.v,loss=0
  for(const b of s.lanes){
    const run=inputs[b.runner??b.roller],roll=inputs[b.roller]
    const steering=b.pilot?roll.x*12:b.on?run.x*7+roll.x*6:run.x*3+roll.x*10
    const middle=trail+b.start
    const guide=clamp((middle-b.x)*1.25,-4,4)
    b.vx+=(steering+guide-b.vx)*min(1,dt*(b.on?6:4))
    b.lean=mix(b.lean,clamp(b.vx*.08,-1,1),dt*7)
    b.x=clamp(b.x+turn*.74+b.vx*dt,middle-(b.pilot?3.1:2.45),middle+3.1)
    b.v=s.v;b.distance=n;b.spin+=s.v*dt/1.3;b.travel+=s.v*dt
    b.magnet=s.magnet
    flight(s,b,d,-1,roll.a,dt,fx)
    if(b.y<floorY-3.5){
      b.fall=.78;s.saves++;note(s,'TEAM RESCUE',.78);fx('splash',.89,.55)
    }
    if(b.fall){
      // A missed landing costs this lane pickups while teammates tow it back.
      b.x=middle;b.y=floorY+2*b.fall;b.vy=0;b.on=false;b.fly=0
      if(b.fall<=dt){b.on=true;b.y=floorY}
      continue
    }
    collisions(s,fx,b)
    if(b.v<s.v)loss+=(s.v-b.v)/count
    else speed=max(speed,b.v)
  }
  s.v=max(0,speed-loss)
  s.on=s.lanes.some(b=>b.on)
  s.x=trail;s.y=floorY
  flag(s,fx)
}


const ink='#20254b',panel='#1c2146ed'
function star(c,x,y,r){
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=i*TAU/10,l=r*(i%2?.56:1)
    c.lineTo(x+l*sin(a),y-l*cos(a))
  }
  c.closePath();c.fillStyle='#ffda46';c.fill();c.strokeStyle='#fff7bc';c.lineWidth=r*.11;c.stroke()
}
function packHud(c,s,me){
  const b=s.lanes[floor(me/2)],run=me===b.runner
  const warning=b.on&&b.items.some(o=>!o.used&&o.d>s.distance&&o.d<s.distance+14&&
    (o.kind==='bar'||(o.kind==='slider'||o.kind==='bumper')&&abs(b.x-center(s,o.d)-offset(s,o))<2.5))
  const status=warning&&!b.boost?(run&&!b.dash?'Dash now!':run?'Roller, hop!':'Hop now!'):s.magnet?'Team magnet':
    s.distance%100>57&&s.distance%100<84?'Aim for your hoop':(s.push||0)+' / '+s.lanes.length+' pushing'
  rect(c,482,20,316,43,panel,20)
  label(c,status,640,42,20,warning&&!b.boost?'#ffae93':'#fff3bf')
  rect(c,22,630,1236,70,panel,20)
  const role=b.pilot?'PILOT':run?'RUNNER':'ROLLER'
  const action=run?'W push   S brake   '+(b.dash?'Dash in '+b.dash.toFixed(1)+'s':'Space dash'):(b.pilot?'W push   Shift dash   ':'')+'Space hop · hold to glide'
  rect(c,36,642,86,46,colors[me],12)
  label(c,'P'+(me+1)+'  YOU',79,666,17,ink)
  label(c,'LANE '+(b.id+1)+'   /   '+role,140,652,18,colors[me],'left')
  label(c,'A/D steer   '+action,140,677,17,'white','left')
  const ready=b.dash?'Dash in '+b.dash.toFixed(1)+'s':'Dash ready'
  label(c,b.pilot?ready:'P'+((run?b.roller:b.runner)+1)+'  '+(run?'hops':'pushes'),723,651,17,b.pilot?colors[me]:colors[run?b.roller:b.runner])
  label(c,b.pilot?'Solo lane':b.swap?'Swap in '+b.swap.toFixed(1)+'s':'Shift to swap',723,677,16)
  const w=400/s.lanes.length
  for(const l of s.lanes){
    const x=839+w*(l.id+.5)
    if(l===b)rect(c,x-w/2+3,637,w-6,54,'#464c73',11)
    if(!l.pilot)label(c,'P'+(l.runner+1),x-19,654,17,colors[l.runner])
    label(c,'P'+(l.roller+1),x+(l.pilot?0:19),654,17,colors[l.roller])
    rect(c,x-31,670,62,6,'#747ba1',3)
    const fill=1-l.dash/2.75
    if(fill)rect(c,x-31,670,62*fill,6,colors[l.runner??l.roller],3)
  }
  if(s.flash){
    const w=s.note.length*12+62
    rect(c,640-w/2,78,w,47,panel,23)
    label(c,s.note,640,102,20,'#ffe390')
  }
}
export function hud(c,s,v){
  if(v.cover)return
  rect(c,22,21,282,69,panel,20)
  circle(c,58,55,22,'#ffdb71')
  label(c,'0'+(s.stage+1),58,55,19,ink)
  label(c,names[s.stage],93,45,21,'white','left')
  for(let i=0;i<4;i++){
    const f=clamp(s.distance/100-i,0,1)
    rect(c,94+i*47,65,42,7,'#575e88',4)
    if(f)rect(c,94+i*47,65,42*f,7,'#75f6d6',4)
  }
  // Leave the far right clear for the cabinet's pause and fullscreen buttons.
  rect(c,870,21,222,56,panel,17)
  star(c,901,49,16);label(c,s.stars,944,50,22)
  line(c,978,36,978,62,'#62678c',2)
  circle(c,1008,49,11,null,'#ffba40',6)
  label(c,s.rings+'/'+(12*(s.lanes?.length||1)),1054,50,19)
  if(s.distance%100<24&&s.distance<LENGTH){
    const lane=s.lanes?.[floor((v.me??0)/2)]??s,n=lane.trails[leg(s.distance)]
    rect(c,22,97,282,35,panel,16)
    label(c,n===5?'REFILLED':'DASH REFILL',42,115,15,n===5?'#86fbd9':'#fff3d9','left')
    for(let j=0;j<5;j++){
      const x=163+j*29
      if(j<n)star(c,x,115,10+sin(s.t*5+j))
      else circle(c,x,115,6,null,'#acaed0',2)
    }
  }
  if(s.lanes)return packHud(c,s,v.me??0)
  for(let i=0;i<2;i++){
    const ai=s.solo&&i===1,runner=i===s.runner,x=i?954:22
    const name=ai?'AI':v.local?'P'+(i+1):i===v.me?'YOU':'PAL'
    const action=runner?'Dash':s.glide?'Gliding':s.on?'Hop':s.air<1.6?'Hold to glide':'Landing'
    const key=ai?'':v.local&&i===1?'Enter':'Space'
    rect(c,x,638,304,60,panel,18)
    rect(c,x+10,648,51,39,colors[i],12)
    label(c,name,x+35,668,16,ink)
    label(c,runner?'RUNNER':'ROLLER',x+76,660,17,colors[i],'left')
    rect(c,x+76,676,77,5,'#50567e',3)
    const fill=runner?1-s.dash/2.75:s.on?1:clamp(1-s.air/1.6,0,1)
    if(fill)rect(c,x+76,676,77*fill,5,colors[i],3)
    label(c,ai?'Auto':runner&&s.dash?'Dash  '+s.dash.toFixed(1)+'s':!runner&&!s.on?action:key+'  '+action,x+225,668,17)
  }
  const prompt=!s.active||s.coast>1.65||s.on&&s.v<.35
  const warning=s.on&&s.items.some(o=>!o.used&&o.d>s.distance+3&&o.d<s.distance+14&&
    (o.kind==='bar'||(o.kind==='slider'||o.kind==='bumper')&&abs(s.x-center(s,o.d)-offset(s,o))<2.5))
  const hint=prompt?(s.solo?'W / ↑   Push     •     A D / ← →   Steer':'P'+(s.runner+1)+' hold '+(v.local&&s.runner?'↑':'W')+' to push   ·   Both steer'):warning&&!s.boost?'Dash or hop!':s.swap?'Swap in '+s.swap.toFixed(1)+'s':(v.local?'Shift or /':'Shift')+'   Swap roles'
  const width=prompt?374:202
  rect(c,640-width/2,651,width,41,panel,21)
  label(c,hint,640,672,17,warning&&!s.boost?'#ffac9a':'#fff6d5')
  if(s.flash){
    const w=s.note.length*12+62
    rect(c,640-w/2,78,w,47,panel,23)
    label(c,s.note,640,102,20,'#ffe390')
  }
  if(s.pop&&s.points!==150){
    c.save();c.globalAlpha=min(1,s.pop*6)
    label(c,'+'+s.points,747,323+104*s.pop,25,ink)
    label(c,'+'+s.points,747,320+104*s.pop,25,'#fffbbb');c.restore()
  }
  if(s.transition>0||s.fall>0){
    c.save();c.globalAlpha=clamp(1-(s.transition>0?s.transition:s.fall)*2.6,0,1)
    rect(c,0,0,1280,720,'#fff3cd');c.restore()
  }
}

// Project the same trail samples, hazards and pickup heights onto the 2D fallback.
export function draw(c,s,v){
  sky(c,['#42c4ec','#b8a4fe','#5a518f'][s.stage],'#fff9dc')
  const d=s.distance,base=surface(s,d)+max(0,s.y-surface(s,d))*.65
  for(let i=0;i<16;i++){
    const x=(i*163+1800-s.t*7)%1500-100,y=115+cos(i*4)*71
    for(let j=-1;j<2;j++)circle(c,x+j*42,y+abs(j)*22,76-abs(j)*25,'#fffcf0')
    circle(c,x-59,500,149+sin(i*9)*128,i%2?'#5fdcb5':'#87e3c2')
  }
  const pull=s.lanes?9+s.lanes.length*4.9:10
  const scale=z=>835/(z-d+pull)
  const X=(z,x)=>(x+center(s,z)-s.x)*scale(z)+640
  const Y=(z,h=surface(s,z))=>216+((s.lanes?pull*.44:4.7)+base-h)*scale(z)
  for(let z=floor(d)+80;z>d-4;z--){
    const a=width(s,z),b=width(s,z-1)
    if(!gap(z-.5))for(const [l,r,col] of [[-1,1,'#fff4cd'],[-.93,.93,floor(z/3)%2?'#ffcc84':'#ffdb93'],[-1,-.94,'#ff6766'],[.94,1,'#ff6766']]){
      c.beginPath();c.moveTo(X(z,a*l),Y(z));c.lineTo(X(z,a*r),Y(z));c.lineTo(X(z-1,b*r),Y(z-1));c.lineTo(X(z-1,b*l),Y(z-1));c.closePath();c.fillStyle=z%100>59&&z%100<=68?'#40d6c3':col;c.fill()
    }
    if(s.lanes&&!gap(z-.5)&&z%3)for(let i=1;i<s.lanes.length;i++){
      const x=s.lanes[i].start-laneSpan/2
      line(c,X(z,x),Y(z),X(z-1,x),Y(z-1),'#fff7ce',scale(z)*.13)
    }
    for(const o of s.items){
      if(o.used||Math.ceil(o.d)!==z||o.d<d-1.4)continue
      const k=scale(o.d),x=X(o.d,offset(s,o)),y=Y(o.d)
      if(o.kind==='star')star(c,x,y-o.h*k,k*.54)
      else if(o.kind==='ring')circle(c,x,Y(o.d,o.h),3*k,null,'#ffb834',k*.39)
      else if(o.kind==='pad')rect(c,x-k*2,y-k*.26,k*4,k*.54,'#14bbae',7)
      else{
        const w=o.kind==='bar'?4.6:1,h=o.kind==='bar'?1:2.2
        rect(c,x-k*w,y-k*h,k*w*2,k*h,'#da3c56',k*.25)
        rect(c,x-k*w,y-k*h*.68,k*w*2,k*.27,'#fff4b3')
      }
    }
  }
  const y=Y(d,s.y)-108
  const pet=(x,y,r,i)=>{
    for(const j of [-1,1])circle(c,x+j*r*.67,y-r*.76,r*.26,colors[i])
    circle(c,x,y,r,colors[i],ink,4)
    circle(c,x,y+r*.12,r*.73,'#fff3d2')
    for(const j of [-1,1]){
      circle(c,x+j*r*.39,y-r*.03,r*.093,ink)
      circle(c,x+j*r*.48,y+r*.2,r*.097,'#ff9c92')
    }
    circle(c,x,y+r*.11,r*.079,ink)
  }
  if(s.lanes){
    const k=scale(d)
    for(const b of s.lanes){
      const x=640+(b.x-s.x)*k,h=Y(d,b.y)
      pet(x,h-1.3*k,1.3*k,b.roller)
      if(!b.pilot)pet(x-k*1.46,h-.32*k,.8*k,b.runner)
      if(b.id===floor(v.me/2)){
        const marker=x-(v.me===b.runner?k*1.46:0)
        rect(c,marker-34,h-3*k-32,68,27,panel,12)
        label(c,'YOU',marker,h-3*k-18,16,colors[v.me])
      }
    }
  }else{
    pet(640,y,108,1-s.runner)
    pet(533,y+90,62,s.runner)
  }
  hud(c,s,v)
}
