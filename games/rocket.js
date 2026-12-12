import {circle,rect,line,label,clamp,mix,TAU,rng,glow} from '../lib/kit.js'
export const meta={
  id:'rocket',title:'Pocket Racers',genre:'Sports',color:'#ffbc53',
  goal:'Beat the rivals’ combined time over four laps of Red Rock Circuit.',
  controls:'Auto-accelerate. Steer left or right from the driver’s seat. Hold Space through a turn to drift. Shift boosts.',
  tip:'Follow your partner closely to charge both tanks. Stay off the sand for a full lap to earn 20 boost and 50 points.',
  target:3800
}
const colors=['#5ff5ff','#ff819b','#ffe352','#9cff66']
const shadows=['#058fc1','#c23565','#ec7927','#31955a']
const N=520,LAPS=4
let trackCache
// Resample a closed Catmull-Rom curve by distance for constant-speed wheels.
export function circuit(seed){
  if(trackCache?.seed===seed)return trackCache
  const random=rng(seed)
  const pts=[[640,589],[895,593],[1103,550],[1165,405],[1033,287],[1053,150],[890,121],[737,232],[584,211],[411,109],[186,140],[112,296],[210,405],[381,386],[442,542]]
  for(let k=1;k<pts.length;k++){pts[k][0]+=random()*34-17;pts[k][1]+=random()*20-10}
  const points=[];let len=0
  for(let i=0;i<=pts.length*72;i++){
    const a=Math.floor(i/72),t=i/72-a
    const val=j=>{
      const [p,q,r,s]=[-1,0,1,2].map(k=>pts[(a+k+pts.length)%pts.length][j])
      return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*q-3*r+s-p)))
    }
    const x=val(0),y=val(1)
    if(i)len+=Math.hypot(x-points[i-1].x,y-points[i-1].y)
    points.push({x,y,len})
  }
  const table=[]
  for(let k=0,j=1;k<N;k++){
    const d=len*k/N
    while(points[j].len<d)j++
    const p=points[j-1],q=points[j],v=(d-p.len)/(q.len-p.len)
    table.push({x:mix(p.x,q.x,v),y:mix(p.y,q.y,v)})
  }
  for(let k=0;k<N;k++){
    const a=table[(k+N-2)%N],b=table[(k+2)%N]
    table[k].ang=Math.atan2(b.y-a.y,b.x-a.x)
  }
  for(let k=0;k<N;k++){
    const f=table[(k+5)%N].ang-table[(k+N-5)%N].ang
    table[k].turn=clamp(Math.atan2(Math.sin(f),Math.cos(f))*N/len*13,-1.3,1.3)
  }
  return trackCache={seed,len,table}
}
export function at(tr,d,lane=0){
  const k=((d/tr.len%1)+1)%1*N,j=Math.floor(k),t=k-j
  const a=tr.table[j%N],b=tr.table[(j+1)%N],r=b.ang-a.ang
  const ang=a.ang+t*(r>Math.PI?r-TAU:r<-Math.PI?r+TAU:r)
  return {x:mix(a.x,b.x,t)-Math.sin(ang)*lane,y:mix(a.y,b.y,t)+Math.cos(ang)*lane,ang,turn:mix(a.turn,b.turn,t)}
}
function racer(i){
  return {d:-Math.floor(i/2)*51,lane:i%2?22:-22,side:0,speed:0,turn:0,look:0,tank:i<2?48:0,
    drift:0,boost:0,draft:0,wall:0,lap:0,finish:0,skid:[],glint:0,clean:true,cleanLap:false}
}
export function create(seed,solo){
  return {seed,solo,t:0,score:0,go:2.6,cars:[0,1,2,3].map(racer),draft:0,
    shout:'',banner:0,next:0}
}
function drive(tr,p,i){
  const bend=at(tr,p.d+Math.max(28,p.speed*.19)).turn
  const target=(i===1?10:i===2?-16:13)+bend*12
  const x=clamp(.82*bend+(target-p.lane)*.035-p.side*.003,-1,1)
  return {x,a:Math.abs(bend)>.42,bp:p.tank>=60&&Math.abs(bend)<.46}
}
function notice(s,msg){s.shout=msg;s.banner=1.15}
function step(s,tr,p,i,input,dt,fx){
  p.glint=Math.max(0,p.glint-dt)
  if(p.finish)return
  const human=i<2&&(!s.solo||!i)
  const u=human?input:drive(tr,p,i)
  const turn=at(tr,p.d).turn,steer=clamp(u.x||0,-1,1),steep=Math.abs(turn)
  p.turn=turn;p.look=at(tr,p.d+60).turn
  const drift=u.a&&steep>.21&&steer*turn>.08
  p.drift=drift?Math.min(1,p.drift+dt*4.5):Math.max(0,p.drift-dt*5)
  p.boost=Math.max(0,p.boost-dt)
  const other=s.cars[1-i]
  if(i<2){
    const gap=other.d-p.d
    const drafting=!other.finish&&gap>18&&gap<142&&Math.abs(other.lane-p.lane)<31
    p.draft=clamp(p.draft+(drafting?dt*3:-dt*4),0,1)
    const share=(drift?7:0)+(drafting?8:0)
    other.tank=Math.min(100,other.tank+share*dt)
    p.tank=Math.min(100,p.tank+((drift?24:0)+(drafting?19:0)+1.15)*dt)
    if(drafting)s.draft+=dt
    if(u.bp&&p.tank>=40&&!p.boost){
      p.boost=1.56;p.tank-=40
      fx('dash',i===0?1.15:1.38,.67)
    }
  }
  const onSand=Math.abs(p.lane)>41
  const top=i>=2 ? 209+i*2+Math.sin(s.t*1.1+i*5)*9 : human?234:201+clamp((s.cars[0].d-p.d)*.14,-26,70)
  const loss=steep*(i>=2?22:drift?7:46)
  const target=top-loss+(p.boost?(human?69:38):0)+(i<2?p.draft*15:0)
  p.speed=mix(p.speed,Math.max(83,target*(onSand?.51:1)),dt*(onSand?6:2.5))
  const slide=steer*(drift?755:686)-turn*Math.min(800,p.speed*2.9)-p.lane*3.9
  p.side+=dt*(slide-p.side*(drift?5.2:7.1))
  p.lane+=p.side*dt
  p.wall=Math.max(0,p.wall-dt)
  if(onSand||Math.abs(p.lane)>41)p.clean=false
  if(Math.abs(p.lane)>49){
    p.lane=Math.sign(p.lane)*49
    p.side=-p.side*.23
    if(p.wall===0 && i<2){
      p.wall=.7
      fx('hit',.72,.22)
    }
  }
  p.d+=p.speed*dt*clamp(1+p.lane*turn*.0042,.9,1.1)
  if(Math.floor((s.t-dt)*22)!==Math.floor(s.t*22)){
    if(p.drift>.16||onSand)p.skid.push([Math.round(p.d),Math.round(p.lane),Math.round(s.t*10),+onSand])
    while(p.skid.length>19||p.skid.length&&s.t-p.skid[0][2]/10>1.07)p.skid.shift()
  }
  if(p.d>=(p.lap+1)*tr.len){
    p.lap++;p.glint=1.1
    if(i<2){
      p.cleanLap=p.clean
      if(p.cleanLap)p.tank=Math.min(100,p.tank+20)
      s.score+=p.cleanLap?450:400
      p.clean=true
      fx('bell',i===1?1.5:1.18,.68)
      notice(s,(i?'P2':'P1')+(p.lap===LAPS?'  ·  FINISHED':'  ·  LAP '+(p.lap+1)))
    }
    if(p.lap>=LAPS)p.finish=s.t-2.6
  }
}
export function update(s,inputs,dt,fx){
  s.t+=dt;if(s.end)return
  if(s.go>0){
    const prev=Math.ceil(s.go)
    s.go=Math.max(0,s.go-dt)
    if(Math.ceil(s.go)!==prev)fx(s.go?'tick':'bell',s.go?.91:1.39,.68)
    return
  }
  const tr=circuit(s.seed)
  s.banner=Math.max(0,s.banner-dt)
  for(let i=0;i<4;i++)step(s,tr,s.cars[i],i,inputs[i],dt,fx)
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
    const p=s.cars[i],q=s.cars[j]
    if(p.finish||q.finish)continue
    const gap=Math.abs(p.d-q.d)%tr.len
    const along=Math.min(gap,tr.len-gap),a=p.lane-q.lane
    if(along<35&&Math.abs(a)<21){
      const push=(a<0?-1:1)*(21-Math.abs(a))*.42
      p.lane=clamp(p.lane+push,-49,49);q.lane=clamp(q.lane-push,-49,49)
    }
  }
  const [a,b,c,d]=s.cars
  const self=(a.finish||s.t-2.6)+(b.finish||s.t-2.6)
  const rival=(c.finish||s.t-2.6)+(d.finish||s.t-2.6)
  const win=a.finish&&b.finish&&self<rival
  if(win||c.finish&&d.finish&&rival<=self){
    const lead=Math.abs(rival-self)
    s.score+=Math.floor(s.draft)*20+(win?650:0)+Math.max(0,Math.round((125-self)*7))
    const done=s.cars.every(p=>p.finish)
    s.end={win:!!win,title:win?'Team champions!':'Rivals take the cup',
      detail:done?'The combined times were '+lead.toFixed(2)+' seconds apart.':
        (win?'Your team':'The rivals')+' clinched the race with a combined time of '+clock(win?self:rival)+'.'}
  }
}


function poly(c,v,col,edge,w=1){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=col;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
}
function rock(c,x,y,r,random){
  const shape=[]
  for(let j=0;j<9;j++){
    const a=TAU*j/9,f=.71+random()*.38
    shape.push(Math.cos(a)*r*f,Math.sin(a)*r*.77*f)
  }
  c.save();c.translate(x,y)
  const layer=(dy,z,col)=>{
    c.save();c.translate(0,dy);c.scale(z,z);poly(c,shape,col);c.restore()
  }
  layer(r*.35,1.05,'#8c462b5e')
  layer(.12*r,.99,'#773644')
  layer(0,1,'#a64139')
  layer(-.09*r,.97,'#d75339')
  layer(-.23*r,.86,'#963239')
  layer(-.33*r,.84,'#e06538')
  layer(-.44*r,.8,'#ff9853')
  layer(-.49*r,.68,'#f38046')
  poly(c,[r*-.39,-r*.44,r*-.06,-r*.49,r*-.15,-r*.36,r*.24,-r*.31,r*.06,-r*.11],'#ca563ba6')
  c.restore()
}
function cactus(c,x,y,z){
  c.save();c.translate(x,y);c.scale(z,z)
  oval(c,6,5,12,5,'#9c4e35a3')
  c.lineCap='round'
  for(const [dx,dy,col,w] of [[3,2,'#135548',9],[0,0,'#26865f',8],[-2,0,'#98ce68',2]]){
    line(c,dx,dy,dx,dy-31,col,w)
    line(c,dx-11,dy-11,dx+12,dy-16,col,w*.82)
    line(c,dx-11,dy-11,dx-11,dy-19,col,w*.82)
    line(c,dx+12,dy-16,dx+12,dy-27,col,w*.82)
  }
  circle(c,0,-35,3.9,'#f5524d');circle(c,-1,-36,1.8,'#ffe970')
  c.restore()
}
function palm(c,x,y,z){
  c.save();c.translate(x,y);c.scale(z,z)
  oval(c,13,5,26,10,'#9c542f70')
  line(c,1,1,-8,-21,'#653539',8)
  line(c,-1,0,-10,-23,'#b66037',4)
  c.translate(-8,-22)
  for(let j=0;j<8;j++){
    c.rotate(TAU/8)
    poly(c,[0,0,12,-9,23,-10,33,-6,42,6,28,0,32,5,13,5],'#286844')
    poly(c,[0,0,12,-9,23,-10,33,-6,42,6,24,-3],j%2?'#80b744':'#93c74d')
  }
  circle(c,-3,1,5,'#7e4129');circle(c,4,0,4,'#bb6933')
  c.restore()
}
function sand(c,tr){
  const random=rng(223484)
  rect(c,0,0,1280,720,'#eda457')
  for(let i=0;i<145;i++){
    const x=1280*random(),y=720*random(),w=23+random()*148
    poly(c,[x-w,y+10,x-w*.5,y-9,x-w*.25,y-10,x+w,y+1,x+w*.44,y+4],i%2?'#feba667e':'#e88d4a7c')
  }
  for(let i=0;i<2700;i++){
    const x=random()*1280,y=random()*720
    rect(c,x,y,1+random()*4,1+random()*1.5,i%2?'#aa4c365d':'#ffd38697')
  }
  for(const [x,y,w] of [[27,23,129],[55,500,94],[50,682,115],[257,601,75],[293,586,38],[197,649,53],
    [1260,109,137],[1144,72,53],[1205,258,51],[1204,652,132],[1090,667,58],
    [605,46,79],[700,12,55],[425,260,60],[348,256,41],[622,408,86],[534,355,47],[755,395,44]]){
    rock(c,x,y,w,random)
    for(let i=0;i<6;i++)rock(c,x+(random()-.5)*2.4*w,y+w*.28+random()*.28*w,w*(.04+.18*random()),random)
  }
  for(let i=0;i<76;i++){
    const x=random()*1280,y=random()*720
    for(let j=0;j<7;j++)line(c,x,y,x-10+random()*20,y-random()*15,j%3?'#bd6c35':'#ffc863',2)
    if(i%3===0)cactus(c,x,y,.66+random()*.6)
  }
  for(const pos of [[313,493,1.24],[81,608,1.5],[1117,637,1.09],[1029,682,.87],[966,335,1.23],[779,377,1.06],[241,314,.98],[445,334,1.26],[1210,300,1.33]])cactus(c,...pos)
  oval(c,895,410,144,83,'#e88b48')
  oval(c,895,407,137,80,'#ffcb79')
  oval(c,895,405,124,71,'#ffdd97')
  oval(c,892,403,116,64,'#46b7b9')
  oval(c,896,405,108,58,'#67ded2')
  oval(c,877,393,79,40,'#47c5c4')
  for(let i=0;i<29;i++){
    const x=821+random()*148,y=371+random()*58
    line(c,x,y,x+random()*26,y,'#e2fff49c',1.6)
  }
  for(const pos of [[812,362,.93],[771,425,.82],[975,464,1.27],[1022,433,.89],[894,474,.73]])palm(c,...pos)
  const t=tr.table
  // A continuous asphalt ribbon over graded sandy shoulders.
  c.lineJoin='round'
  for(const [w,dy,col] of [[145,7,'#9f4e35'],[145,0,'#ffcd76'],[135,0,'#a96b52'],[130,0,'#513e46'],[121,0,'#efe3b7'],[106,0,'#293042'],[99,0,'#424455'],[87,0,'#414859']]){
    c.beginPath();c.moveTo(t[0].x,t[0].y+dy)
    for(const a of t)c.lineTo(a.x,a.y+dy)
    c.closePath();c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  for(let k=0;k<N;k+=4){
    const a=t[k],d=tr.len*k/N
    if(k%8===0)for(const side of [-1,1]){
      const z=[]
      for(let j=0;j<=4;j++){const p=at(tr,d+tr.len*j/N,side*61);z.push(p.x,p.y)}
      for(let j=4;j>=0;j--){const p=at(tr,d+tr.len*j/N,side*53);z.push(p.x,p.y)}
      poly(c,z,'#ed4b45')
    }
    if(k%8===0){
      const b=t[(k+3)%N]
      line(c,a.x,a.y,b.x,b.y,'#e7e4b378',2.4)
    }
    if(k%40===12) {
      c.save();c.translate(a.x,a.y);c.rotate(a.ang)
      for(const x of [0,11])poly(c,[x-5,-11,x,-11,x+8,0,x,11,x-5,11,x+3,0],'#fff1af9e')
      c.restore()
    }
  }
  for(let i=0;i<3400;i++){
    const a=at(tr,random()*tr.len,random()*101-50)
    rect(c,a.x,a.y,.7+random()*2,.7+random(),i%2?'#a5b2b62d':'#14203445')
  }
  for(let j=0;j<24;j++){
    const k=tr.len*(j+random())/24,a=at(tr,k),l=(random()-.5)*44
    if(Math.abs(a.turn)<.61)continue
    for(const side of [-1,1]){
      c.beginPath()
      for(let i=0;i<32;i++){
        const p=at(tr,k-66+i*4,l+side*8+Math.sin(i*.11)*9)
        if(!i)c.moveTo(p.x,p.y)
        else c.lineTo(p.x,p.y)
      }
      c.strokeStyle='#181f336b';c.lineWidth=2;c.stroke()
    }
  }
  const a=at(tr,0)
  c.save();c.translate(a.x,a.y);c.rotate(a.ang)
  for(let j=0;j<13;j++)for(let k=0;k<3;k++)rect(c,k*8-11,j*8-52,8.3,8.3,(k+j)%2?'#fff7dc':'#161f35')
  c.restore()
  // Tiny pit stalls and sunshades on the inside of the home straight.
  for(let i=0;i<6;i++){
    const xx=546+i*44,yy=478+(i<2?-8:0)
    rect(c,xx+5,yy+9,43,36,'#953f33',3)
    rect(c,xx,yy,43,36,'#463e48',3)
    rect(c,xx+2,yy+2,39,29,'#fce5bb')
    for(let j=0;j<3;j++)rect(c,xx+4+j*13,yy+2,8,29,i%2?'#e34e48':'#159cac')
    rect(c,xx+1,yy+24,41,8,'#321d363d')
  }
}
let plate
function terrain(c,tr){
  if(plate?.seed!==tr.seed){
    const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1280,720):c.canvas?.ownerDocument?.createElement('canvas')
    if(a){a.width=1280;a.height=720;sand(a.getContext('2d'),tr);plate={seed:tr.seed,a}}
  }
  if(plate)c.drawImage(plate.a,0,0)
  else sand(c,tr)
}
function car(c,x,y,a,i,p,t){
  const color=colors[i],sh=shadows[i],ink='#131929'
  c.save();c.translate(x,y)
  oval(c,3,5,22,13,'#110d2582')
  c.rotate(a);c.lineJoin='round'
  if(p.draft>.3){
    for(const v of [-1,1]){
      const x=-48-(t*56)%17
      line(c,x,v*10,-21,v*9,color+'a0',1.5)
      line(c,x-8,v*6,-34,v*6,color+'a0',1)
    }
  }
  if(p.boost>0){
    glow(c,-22,0,33,color+'bc')
    for(const v of [-1,1]){
      const l=40+7*Math.sin(t*37+i+v)
      poly(c,[-17,v*10,-l,v*7,-34,v*4,-l-10,v*2,-17,0],color+'db')
      poly(c,[-17,v*8,-36,v*6,-17,v*2],'#fffada')
    }
  }
  if(p.wall>.38||p.drift>.13){
    for(let j=0;j<9;j++){
      const f=(t*2.5+j*.133)%1
      const side=j%2?1:-1
      circle(c,-15-f*35,side*(8+Math.sin(f*5)*6),f*4.3+.2,p.wall?'#ffcf88b1':'#dbefff70')
    }
  }
  for(const v of [-1,1])for(const u of [-1,1]){
    rect(c,u*12-5.5,v*11-3,11,6,'#0f1221',1.8)
    rect(c,u*12-4.5,v*11-1.5,9,3,'#322b3b',1)
  }
  poly(c,[-19,-9,-12,-12,-4,-10,13,-11,20,-7,21,7,13,11,-4,10,-12,12,-19,9],sh,ink,2)
  poly(c,[-18,-8,-11,-10,4,-8,17,-9,20,-5,19,6,16,8,2,8,-13,9,-18,7],color)
  rect(c,-17,-2,36,4,'#fff2c0')
  poly(c,[-9,-7,5,-8,11,-5,11,5,5,8,-9,7,-12,4,-12,-4],ink)
  poly(c,[3,-7,6,-7,10,-4,10,4,6,7,3,7],'#435f79')
  poly(c,[4,-7,6,-7,10,-4,10,-2,4,-4],'#b3e9f1')
  rect(c,-8,-6,11,12,sh,2);rect(c,-7,-5,9,10,color,2)
  for(const v of [-1,1]){
    rect(c,15,v*6-1.4,4,2.8,'#ffffd5',1)
    rect(c,-19,v*6-1.7,3,3.4,'#ff383f',1)
    line(c,4,v*8,3,v*11,ink,2)
    rect(c,-21,v*10-1.5,5,3,ink,1)
  }
  rect(c,-21,-10,4,20,ink,.9)
  rect(c,-20,-9,2,18,color,.6)
  c.restore()
}
function numbers(c,positions){
  // Keep both tags clear of the pack, especially on the starting grid.
  const occupied=positions.filter(Boolean)
  for(let i=0;i<2;i++){
    const p=positions[i]
    if(!p)continue
    let best=-Infinity,x=0,y=0
    for(const [dx,dy] of [[0,-35],[0,35],[34,-22],[-34,-22],[34,22],[-34,22],[43,0],[-43,0]]){
      const px=p.x+dx,py=p.y+dy
      let clearance=py<77||py>649||px<14||px>1266?-80:35
      for(const q of occupied)if(q!==p)clearance=Math.min(clearance,Math.hypot(q.x-px,q.y-py))
      if(clearance>best){best=clearance;x=px;y=py}
      if(best===35)break
    }
    occupied.push({x,y})
    line(c,p.x+(x-p.x)*.58,p.y+(y-p.y)*.58,x,y,colors[i],2)
    circle(c,x,y,11,'#131929',colors[i],2)
    label(c,''+(i+1),x,y+1,13,colors[i])
  }
}
function trail(c,tr,p){
  for(let k=1;k<p.skid.length;k++){
    const [d,l,,sand]=p.skid[k],prev=p.skid[k-1]
    if(d-prev[0]>19)continue
    for(const v of [-8,8]){
      const a=at(tr,d,l+v),b=at(tr,prev[0],prev[1]+v)
      line(c,a.x,a.y,b.x,b.y,sand?'#ffce87a5':'#16172485',2)
    }
  }
}
function clock(t){
  return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10%10)
}
function hud(c,s){
  const ink='#151b2df2'
  rect(c,17,8,221,40,ink,13)
  label(c,'RACE',66,28,15,'#ffdda2')
  label(c,clock(Math.max(0,s.t-2.6)),157,28,24)
  rect(c,859,8,241,40,ink,13)
  label(c,'ORDER',904,28,14,'#ffdda2')
  const order=[0,1,2,3].sort((i,j)=>{
    const a=s.cars[i],b=s.cars[j]
    if(a.finish||b.finish)return (a.finish||1e6)-(b.finish||1e6)
    return b.d-a.d
  })
  order.forEach((k,j)=>{
    const x=954+j*39
    rect(c,x-13,15,26,26,colors[k],6)
    label(c,k<2?''+(k+1):k===2?'A':'B',x,28,16,ink)
  })
  c.save();c.translate(0,9)
  for(let i=0;i<2;i++){
    const p=s.cars[i],x=i?803:18
    rect(c,x,657,458,46,ink,13)
    label(c,s.solo&&i?'CPU':'P'+(i+1),x+33,679,19,colors[i])
    label(c,p.finish?clock(p.finish):'LAP '+Math.min(p.lap+1,LAPS)+'/4',x+106,679,17)
    for(let j=0;j<10;j++)rect(c,x+166+j*13,675,10,13,p.tank>=10*(j+1)?colors[i]:'#535467',2)
    const text=p.glint&&p.cleanLap?'CLEAN!':p.finish?'FINISHED':p.boost?'BOOST':p.wall?'CURB':p.drift>.1?'DRIFT':p.draft>.5?'DRAFT':p.tank>=40?'READY':'CHARGE'
    label(c,text,x+342,680,15,colors[i])
    if(!p.finish&&Math.abs(p.look)>.32){
      const v=Math.sign(p.look),xx=x+419
      poly(c,[xx-10*v,669,xx-1*v,669,xx+10*v,680,xx-1*v,691,xx-10*v,691,xx,680],'#ffdc81')
    }
  }
  c.restore()
  if(s.go||s.t<3.32||s.banner){
    const start=s.go||s.t<3.32
    const w=start?142:224
    rect(c,640-w/2,316,w,68,ink,18)
    label(c,start?s.go?Math.ceil(s.go):'GO!':s.shout,640,350,start?39:20,'#ffed9a')
  }
}
export function draw(c,s,view){
  const tr=circuit(s.seed),t=view.time??s.t
  c.save()
  if(view.cover){
    const tr0=circuit(76)
    c.translate(640,360);c.rotate(.18);c.scale(4.12,4.12);c.translate(-1090,-544)
    terrain(c,tr0)
    for(const [i,k,l] of [[2,.204,-17],[3,.137,26],[1,.154,-23],[0,.178,19]]){
      const a=at(tr0,k*tr0.len,l)
      c.save();c.translate(a.x,a.y);c.scale(1.4,1.4)
      car(c,0,0,a.ang-(i<2?.21:0),i,{boost:i<2,drift:1,wall:0},t);c.restore()
    }
  }else{
    terrain(c,tr)
    hud(c,s)
    const positions=s.cars.map(p=>p.finish?null:at(tr,p.d,p.lane))
    for(const p of s.cars)if(!p.finish)trail(c,tr,p)
    for(let i=3;i>=0;i--){
      const p=s.cars[i]
      if(p.finish)continue
      const a=positions[i]
      car(c,a.x,a.y,a.ang+Math.atan2(p.side,Math.max(p.speed,75))*.52+p.turn*p.drift*.28,i,p,t)
    }
    numbers(c,positions)
  }
  c.restore()
}
