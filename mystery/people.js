// Painted character plates for the casebook, and the same cast on the room floor.
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,max,min}=Math
const skin={
  alabaster:['#281724','#592833','#91453e','#bd6754','#de896b','#f4b691','#ffdeb0'],
  mahogany:['#120f18','#321a22','#512423','#753c2d','#935036','#b9744c','#f4b27c'],
  honey:['#271724','#542632','#844138','#b9634c','#d9865d','#f3b07c','#ffe1ae'],
  ivory:['#291b24','#533034','#834642','#b16b55','#cb8f6c','#e8b28a','#f9d7aa'],
  umber:['#201323','#47202a','#75332d','#9a4933','#bc6742','#da925c','#ffc88c'],
  bronze:['#231621','#4e242a','#78352e','#a65438','#c87449','#e59d66','#ffcd93'],
  sienna:['#1b101d','#3b1822','#5e2627','#86402f','#a85a3e','#ca7c55','#f4b380']
}
const hair={
  copper:['#180f1a','#3d161c','#69251d','#a83e20','#ee7b3b'],
  ink:['#0a0c14','#13131c','#24212b','#423741','#907265'],
  sable:['#100e14','#21141a','#3c2525','#6c4331','#bf8450'],
  silver:['#191923','#39333b','#625853','#9a9182','#eee1c3'],
  wheat:['#1a151a','#382424','#65422c','#a16d43','#eabb7b']
}
// Each entry carries both the wardrobe and the proportions of the sitter.
const cast=[
  ['alabaster','copper','#3a171f','#821f38','#d54c50','#739e8c',1,.99,.99,-.055,1],
  ['mahogany','ink','#101528','#253353','#697f9b','#896449',0,1.08,1.04,.038,-1],
  ['honey','ink','#072423','#08664f','#4bb08b','#664a37',1,.97,.975,.065,-1],
  ['ivory','silver','#2a1719','#65442d','#b08053','#638192',0,1.01,1.07,-.032,1],
  ['umber','ink','#503027','#b58646','#fbe3a6','#6f4e39',1,1.05,1.01,.018,1],
  ['bronze','sable','#22231c','#505735','#95905d','#7e703e',0,.97,1.015,-.079,-1],
  ['sienna','ink','#301f3c','#806193','#dcb4dd','#704533',1,.98,1.015,-.044,1],
  ['ivory','wheat','#0c101a','#191d28','#55505a','#5c8b90',0,1.015,1.045,.063,1],
  ['honey','sable','#0a1b28','#15505a','#5bb2b6','#6d8d82',1,.98,.99,.02,-1],
  ['bronze','sable','#3c2019','#9a5a28','#f2b85e','#694530',0,1.06,1.02,-.047,1]
].map(([tone,locks,dark,cloth,light,iris,female,sx,sy,tilt,facing],i)=>({
  i,S:skin[tone],H:hair[locks],dark,cloth,light,iris,female,sx,sy,tilt,facing,hat:i>=8
}))

const cache=new Map()
function image(c,key,w,h,paint){
  if(!cache.has(key)){
    const tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):c.canvas.ownerDocument.createElement('canvas')
    tile.width=w;tile.height=h
    const b=tile.getContext('2d')
    b.lineCap='round';b.lineJoin='round'
    paint(b);cache.set(key,tile)
  }
  return cache.get(key)
}
function noise(seed){
  let z=seed
  return ()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296)
}
function stops(g,colors){
  colors.forEach((v,k)=>g.addColorStop(k/(colors.length-1),v))
  return g
}
const grad=(c,x,y,X,Y,...colors)=>stops(c.createLinearGradient(x,y,X,Y),colors)
const glow=(c,x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
const shade=(c,x,y,r,col)=>glow(c,x,y,r,col,col.slice(0,7)+'00')
const path=d=>new Path2D(d)
function mark(c,d,fill,stroke,w=1){
  const p=typeof d==='string'?path(d):d
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
const brush=(c,d,col,w=1)=>mark(c,d,null,col,w)
function spot(c,x,y,a,b,color,ang=0){
  c.beginPath();c.ellipse(x,y,a,b,ang,0,TAU)
  c.fillStyle=color;c.fill()
}
function wash(c,x,y,w,h,color,a=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(w,h)
  c.fillStyle=shade(c,0,0,1,color);c.fillRect(-1,-1,2,2);c.restore()
}
function curve(c,x,y,u,v,m,n,col,w){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,m,n)
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
const brass=['#5a321f','#d5843a','#fff1a2','#be672d','#815332']
const gold=(c,x,y,r)=>grad(c,x-r,y-r,x+r,y+r,...brass)
function stud(c,x,y,r,pearl=false){
  spot(c,x+1,y+2,r*1.14,r*1.16,'#1b1114bb')
  spot(c,x,y,r,r,pearl?glow(c,x-r*.34,y-r*.44,r*1.5,'#fff4cd','#d9c1a6','#765e59'):gold(c,x,y,r*.7))
  spot(c,x-r*.33,y-r*.45,r*.28,r*.19,'#fffae6')
}
function roomLight(c,d){
  const r=noise(4741+d.i*701)
  c.fillStyle=grad(c,0,120,415,350,'#0b121f','#274849','#654536','#301b24','#0d101b')
  c.fillRect(0,0,480,480)
  const warm=d.i%2?d.light:'#e9a05b'
  wash(c,92,150,231,308,warm+'8a')
  wash(c,400,231,163,252,'#5fc1c376')
  for(let k=0;k<7;k++){
    const x=36+71*k
    c.fillStyle=grad(c,x-15,0,x+18,0,'#30222100','#25132396','#21142186','#090f1900')
    c.fillRect(x-15,0,33,480)
    c.fillStyle='#fac48626';c.fillRect(x+5,0,2,480)
  }
  for(let j=0;j<12;j++){
    const y=j*38-62
    mark(c,'M-8 '+y+'l504 100v12L-8 '+(y+12)+'Z','#04081026')
  }
  for(let i=0;i<26;i++){
    const x=480*r(),y=455*r(),s=2+r()**2*17
    const col=x<285?'#ffcf7c':'#86d4cb'
    wash(c,x,y,s*3,s*3,col+'38')
    spot(c,x,y,s,s,col+'28')
    spot(c,x,y,s*.72,s*.72,col+'16')
  }
  for(let i=0;i<220;i++){
    const x=480*r(),y=480*r()
    spot(c,x,y,.5+r(),.4+r(),i%2?'#c0f0df3a':'#ffdb944a')
  }
}

function ear(c,d){
  const {S,i,female}=d
  mark(c,'M-83 -11C-102 -37 -110 -10 -101 8Q-97 23 -91 38Q-88 48 -74 40L-69 11Z',
    grad(c,-104,-8,-75,23,S[5],S[3],S[2],S[1]),S[1],1.7)
  mark(c,'M-82 -5Q-99 -26 -99 2Q-96 -7 -91 -2L-91 9Q-84 17 -90 24L-82 33L-78 8Z',S[1]+'bd')
  brush(c,'M-100 0Q-103 -20 -94 -16Q-87 -14 -83 -3M-96 9L-92 19M-90 30Q-89 42 -84 40',S[5]+'ca',2)
  if(female||i===5){
    stud(c,-85,38,i===5?2.7:4.8,i===0)
    if(i===0||i===4||i===6){
      brush(c,'M-86 39Q-95 56 -87 66Q-79 58 -85 39',gold(c,-86,52,12),2.5)
      stud(c,-87,67,i===4?7:5,i===0)
      if(i===4){
        stud(c,-87,68,4)
        for(const x of [-93,-87,-81])stud(c,x,76,2.4,true)
      }
    }
  }
}

function eye(c,d,far){
  const {i,S,H,female,iris}=d
  const hood=[.98,.79,.78,.69,.83,1.02,1.05,.87,.89,.84][i]
  const arch=[2,-4,0,-4,0,-3,3,-3,1,-2][i]
  c.save();c.translate(far?56:-26,far?-8:-6)
  c.scale(far?-.79:1,1)
  c.rotate((far?-.032:.032)+(i===2?.088:i===6?.045:i===3?-.045:0))
  // Brow ridge, reflected light under the eye, and the crease of the upper lid.
  wash(c,0,-5,40,25,S[0]+'ba')
  wash(c,-3,12,28,10,S[6]+'45')
  mark(c,'M-27 -7Q-15 -21 3 -16L21 -5Q10 -10 -6 -8Z',S[1]+'79')
  c.save();c.scale(i===2?1.10:1,hood)
  const almond=female?'M-21 -2Q-9 -10 2 -8Q11 -7 20 2Q-1 12 -21 -2Z':
    'M-21 -2Q-11 -10 0 -8Q11 -7 20 2Q-3 11 -21 -2Z'
  mark(c,almond,grad(c,-5,-8,1,8,'#6f514c',far?'#b59a81':'#e7cfaf','#d2a58c'))
  c.save();c.clip(path(almond))
  const gx=(far?-1:1)*([-2,1,-2,-1,1,3,-2,-3,0,0][i]-1)
  c.scale(1,1/hood)
  spot(c,gx,-1,8.2,8.3,'#20171a')
  spot(c,gx,-1,7.1,7.3,grad(c,0,-6,0,7,'#120f17',iris,iris))
  for(let k=0;k<19;k++){
    const a=TAU*k/19
    curve(c,gx+4.5*cos(a),-1+4.5*sin(a),gx+6*cos(a),-1+6*sin(a),gx+7*cos(a),-1+7*sin(a),k%2?'#eac2834a':'#26130f83',.72)
  }
  spot(c,gx,-1,4.7,5.1,'#0b0b12')
  spot(c,gx+(far?2:-2),-3.2,1.9,1.5,far?'#d8c8ae':'#fff6d5')
  spot(c,gx+(far?-3:3),1.7,.8,.73,'#f7deaa')
  c.restore()
  brush(c,'M-20 -2Q-2 11 20 2',S[1]+'d4',1.2)
  brush(c,'M-12 3Q-3 6 4 5',S[6]+'b8',1)
  mark(c,'M-25 -5Q-19 -4 -15 -7Q2 -17 20 2Q2 -12 -18 0Z',female?'#23121d':S[0])
  brush(c,'M-21 -2Q0 -18 20 2',S[0],female?2.2:1.65)
  if(female)for(let k=0;k<6;k++)curve(c,-18+2.8*k,-3-k*.86,-22+3.5*k,-5-k,-24+3.7*k,-8-k,'#1e1019',1.35-k*.09)
  c.restore()
  brush(c,'M-22 -8Q-12 -16 3 -13Q10 -12 17 -7',S[1]+'b3',1.3)
  brush(c,'M-17 -8Q-7 -13 3 -11',S[5]+'82',1.15)
  if(i===1||i===3||i===4||i===9){
    brush(c,'M-21 4Q-1 20 14 7M-19 11Q-7 18 1 15',S[1]+'72',1.2)
    brush(c,'M-13 12Q-4 17 4 14',S[6]+'5c',1)
  }
  c.translate(0,far?-1:1)
  c.rotate((far?-.55:1)*arch*.04)
  c.scale(1,female?.88:1)
  mark(c,'M-31 -20Q-21 -31 -12 -31Q-4 -31 13 -26L22 -26L20 -20Q17 -18 12 -19Q-10 -28 -18 -25Z',
    grad(c,-2,-32,0,-18,H[2],H[0],H[1]))
  for(let k=0;k<16;k++){
    const u=-11+k*2
    curve(c,u,-26+k*.42,u-3,-30+k*.29,u-6,-31+k*.28,k%4?H[1]+'af':H[3]+'92',1.1)
  }
  c.restore()
}

function nose(c,d){
  const {i,S}=d
  const wide=[.92,1.25,.85,1.06,1.04,1.08,1.18,1,.94,1.08][i]
  c.save();c.translate(19,-6);c.scale(wide,[1,1,.89,1.1,.98,1.04,.94,1.02,1,1.01][i])
  wash(c,5,60,21,12,S[1]+'ac',-.2)
  mark(c,'M5 -15L14 10L20 30L30 44L26 51L13 60L1 60L-10 53L6 46Z',
    grad(c,1,13,28,47,S[1]+'00',S[2]+'de',S[1]))
  mark(c,'M1 -8Q5 14 -3 33Q-8 39 -5 46Q-2 52 10 53L23 49Q26 46 18 38L9 1Z',
    grad(c,-3,25,19,21,S[4],S[5],S[4],S[3]))
  mark(c,'M-6 38C-22 32 -26 50 -12 54L-3 52Z',
    grad(c,-8,36,-13,54,S[3]+'00',S[4],S[2]))
  mark(c,'M-17 50Q-12 45 -3 52Q-10 51 -12 54Z',S[0]+'e5')
  mark(c,'M16 52Q23 45 25 48L24 51Z',S[0]+'c4')
  brush(c,'M-19 49Q-24 43 -16 39',S[2]+'bb',1.55)
  brush(c,'M-18 44Q-15 40 -11 41',S[5]+'ad',1.7)
  wash(c,6,44,11,7,S[6]+'bf')
  brush(c,'M2 45Q5 43 9 44',S[6]+'ba',2)
  mark(c,'M1 -1Q1 18 -4 33L2 28L5 1Z',S[6]+'56')
  c.restore()
}
function lips(c,d){
  const {S,i,female}=d
  c.save();c.translate(22,[80,80,78,87,81,82,79,82,81,81][i])
  c.scale([1,1.09,1,1,.98,1.07,1.09,.95,.96,1.02][i],[.95,1.12,.93,.76,.98,.97,1.15,.85,.9,1][i])
  c.rotate([-.038,-.046,.013,-.02,-.022,.04,-.06,-.019,.014,-.043][i])
  wash(c,-2,14,24,13,S[1]+'b5')
  mark(c,'M-10 -20L-8 -5L3 -5L0 -17L-3 -12L-6 -13Z',S[2]+'6c')
  const red=female?(i===6?'#963d48':'#ae313a'):S[3]
  const shade=female?'#4a1021':S[1]
  const smirk=[-4,0,-1,2,0,-5,-7,-2,1,3][i]
  const m='M-35 '+smirk+' Q-30 -1 -25 -2 C-14 -5 -9 -13 -2 -9 L2 -7 Q8 -12 14 -7 L28 0 Q21 2 15 2 L-17 3 Z'
  mark(c,m,grad(c,-8,-10,-6,4,red,shade))
  mark(c,'M-32 0Q-21 4 -16 9C-10 15 7 15 16 9L26 0Q2 4 -7 2Z',
    grad(c,-3,0,-2,13,shade,red,female?'#b95050':S[4],shade))
  brush(c,'M-34 '+smirk+' Q-21 2 -8 0 Q-3 3 3 2 Q14 -1 26 0',S[0],1.9)
  brush(c,'M-16 6Q-11 9 -4 8M-2 8L2 7',female?'#ffb090b0':S[6]+'66',1.45)
  brush(c,'M-17 -7Q-10 -12 -4 -10L1 -8',S[6]+'83',1.35)
  wash(c,-35,smirk,7,5,S[1]+'bd')
  c.restore()
}
const faceShape=[
  'Q-56 90 -7 126Q6 135 26 132Q46 126 65 92L83 44',
  'L-67 80Q-58 98 -19 123Q-4 136 28 133Q50 131 69 103L86 37',
  'Q-63 89 -11 123Q3 133 23 129C42 126 72 95 83 40',
  'L-67 74L-40 111L-4 132Q16 142 34 136L65 105L82 43',
  'Q-70 97 -15 126Q15 141 37 130Q65 112 84 42',
  'L-64 77L-20 120Q5 137 29 133L57 112L82 39',
  'Q-69 79 -15 123Q7 139 28 132Q59 121 85 41',
  'L-62 83L-12 123Q14 138 35 132L64 105L85 37',
  'L-65 75Q-26 121 4 130Q17 135 33 129Q72 101 83 41',
  'L-68 82Q-56 102 -16 123L11 135L34 133L65 104L85 38'
]
function face(c,d,r){
  const {i,S,H,female}=d
  const shape=path('M-82 19'+faceShape[i]+'Q94 -12 85 -61C73 -129 21 -147 -39 -126Q-100 -103 -82 19Z')
  mark(c,shape,grad(c,-88,10,87,-14,S[2],S[4],S[4],S[3],S[2],S[1]),S[0],2)
  c.save();c.clip(shape)
  wash(c,-28,-54,98,91,S[6]+'c5')
  wash(c,-39,23,64,44,S[6]+'bd',-.3)
  wash(c,13,74,56,58,S[5]+'bd')
  wash(c,-45,39,43,30,'#bc3a335c',-.36)
  // Broad planes of temple, cheekbone and jaw in the key light.
  mark(c,'M-81 -62L-73 -18L-56 7L-24 -40L10 -66L-39 -96Z',S[6]+'2d')
  mark(c,'M-83 -49L-65 -26L-71 8L-50 38L-58 63L-68 57L-85 32Z',
    grad(c,-80,0,-49,-4,S[0]+'bb',S[2]+'21'))
  mark(c,'M-68 19L-46 13L-12 16L-30 26L-61 34Z',S[6]+'39')
  mark(c,'M-75 20L-42 54L-23 59L-31 74L-10 109L-11 119L-62 90Z',
    grad(c,-69,65,-23,50,S[1]+'ab',S[1]+'49',S[2]+'00'))
  mark(c,'M-65 64Q-46 89 -16 101L9 125L44 105L73 60L80 78L60 127L13 146L-20 134L-66 96Z',S[1]+'82')
  wash(c,12,111,33,20,S[6]+'9d',.1)
  // The far cheek falls away into a cool reflected shadow.
  mark(c,'M30 -113Q12 -69 17 -26L33 -10L43 17L42 46L54 72L44 110L30 137L98 106L107 -102Z',
    grad(c,14,15,86,8,S[1]+'11',S[0]+'73','#15202cd6'))
  mark(c,'M46 11L71 4L85 14L76 30L52 38L40 20Z',
    grad(c,46,27,74,8,S[5]+'59',S[3]+'13'))
  wash(c,69,33,29,41,'#b753364c')
  mark(c,'M90 -61L78 -11L85 4L77 32L63 87L50 122L91 91L110 -40Z','#61b2bb55')
  brush(c,'M84 -53Q87 -40 84 -21M84 10L81 35L70 74M66 82L60 99','#9fdec88a',1.7)
  if(!female){
    const bearded=i===1||i===5||i===9
    mark(c,'M-87 -8L-70 -4L-64 23L-45 56L-12 84L1 100L27 102L49 91L82 23L89 74L61 128L11 150L-59 121Z',
      grad(c,-50,36,-27,107,H[0]+'00',H[0]+(bearded?'33':'15'),H[0]+(bearded?'92':'50')))
    for(let j=0;j<(bearded?730:280);j++){
      const x=-85+r()*168,y=32+r()*112
      if(y<106-abs(x-18)*.78+(r()-.5)*16)continue
      const dir=(x-13)/54
      curve(c,x,y,x+dir*.5,y+1,x+dir,y+(bearded?2.9:1.6),j%6===0?S[6]+'3d':H[0]+'6f',.5+r()*.67)
    }
  }
  if(i===3||i===4||i===1){
    const col=S[1]+(i===3?'91':'60')
    brush(c,'M-49 -52Q-22 -59 -8 -55T25 -54M-28 -65Q-17 -69 6 -65M12 -49Q7 -44 11 -33M17 -46L18 -38',col,1.3)
    brush(c,'M-45 -51Q-26 -56 -9 -53M-23 -64Q-16 -65 0 -64',S[6]+'6c',1.2)
    brush(c,'M-3 43Q-27 61 -20 87M47 53Q56 65 55 83M-51 -6L-61 -12M-50 1L-60 5',col,1.55)
    brush(c,'M-3 49Q-20 65 -17 77M-47 2L-54 5',S[6]+'82',1.15)
  }
  if(i===0||i===8){
    for(let k=0;k<56;k++){
      const x=-63+82*r(),y=15+15*r()+6*sin(k)
      spot(c,x,y,.4+r()*.9,.4+r()*.7,S[1]+'3b')
    }
  }
  eye(c,d,false);eye(c,d,true)
  nose(c,d);lips(c,d)
  if(i===0)spot(c,-39,49,1.9,2.3,S[0])
  if(i===2)spot(c,-43,12,1.2,1.3,S[1])
  if(i===4){
    spot(c,16,-44,4.7,5.5,'#9c1d29');spot(c,15,-46,1.5,1.6,'#eb6a48')
    stud(c,1,40,2.1)
  }
  if(i===3||i===9){
    const small=i===9
    c.save();c.translate(21,small?70:74);c.scale(small?.88:1,small?.58:1)
    mark(c,'M-1 -8Q-34 -8 -49 17Q-48 27 -53 32Q-37 30 -27 19Q-17 16 -5 9L0 5L7 11Q20 17 32 27Q42 30 45 22Q36 26 35 16Q24 -7 2 -8Z',
      grad(c,0,-10,0,29,H[1],H[3],H[1],H[0]))
    for(let j=0;j<100;j++){
      const q=r(),x=(j%2?-1:1)*(2+q*28),y=-8+q*q*12+9*r()
      curve(c,x,y,x*1.18,y+10+r()*4,x*1.34,y+9+8*r(),j%3?H[0]+'99':H[4]+'a2',.6+r()*.93)
    }
    c.restore()
  }
  if(i===3){
    brush(c,'M-62 -41Q-32 -47 -13 -46M-52 38Q-50 45 -33 52M-55 52L-40 64M-45 63L-29 75M-17 94L-25 112M24 114L41 109M-43 91L-28 102',S[1]+'83',1.3)
    brush(c,'M-11 124L12 128M-50 45L-36 53M-18 98L-22 108',S[6]+'67',1)
    for(const [x,w] of [[-26,31],[56,26]]){
      spot(c,x,-5,w,26,grad(c,x-10,-28,x+11,15,'#ddd6b041','#588e8f14','#2f535c24'))
      c.beginPath();c.ellipse(x,-5,w,26,-.044,0,TAU)
      c.strokeStyle='#261f22';c.lineWidth=4;c.stroke()
      c.strokeStyle=gold(c,x,-4,29);c.lineWidth=1.6;c.stroke()
      curve(c,x-w+5,-10,x-w+10,-25,x-3,-26,'#fff2c3a6',2)
    }
    brush(c,'M5 -9Q17 -19 30 -10M-57 -11L-82 -14','#21191c',4)
    brush(c,'M5 -10Q17 -20 30 -11M-57 -12L-82 -15','#ebbd82',1.5)
  }
  c.restore()
}

const crop='M-85 9Q-113 -75 -85 -116Q-53 -171 11 -160C80 -159 112 -111 88 -29L79 -55Q70 -101 39 -104Q6 -101 -16 -112Q-47 -108 -57 -73L-68 -43L-74 6Z'
const dos=[
  'M-80 5C-65 -41 -12 -42 -1 -70C12 -78 24 -93 25 -117Q58 -113 72 -85Q91 -64 85 -15C112 -35 114 -68 96 -98Q81 -150 38 -151C-17 -197 -104 -145 -110 -92Q-133 -38 -80 5Z',
  'M-83 -1L-94 -44Q-103 -101 -64 -131Q-21 -168 43 -142Q98 -124 90 -55L85 -39L73 -80L52 -100Q19 -91 -30 -101L-60 -80L-65 -43L-74 -30L-76 7Z',
  'M-121 73Q-122 -17 -111 -81C-93 -161 -37 -173 28 -162C101 -152 114 -104 107 -23L111 71L79 98Q102 2 77 -54L59 -42L31 -47L22 -67L22 -43L-11 -44L-5 -63L-20 -43L-52 -45L-71 1L-73 98L-110 84Z',
  'M-81 20Q-77 2 -69 -43L-67 -81Q-64 -111 -36 -114Q13 -122 36 -119Q67 -118 78 -77L88 -44Q113 -65 93 -113Q79 -157 42 -158Q-7 -184 -52 -156L-91 -131Q-115 -93 -101 -57L-101 -26Z',
  'M-82 -3Q-116 -39 -96 -102Q-70 -160 -12 -153Q67 -163 91 -99Q103 -73 90 -32L75 -62Q31 -94 9 -119Q-11 -90 -65 -69L-78 -11Z',
  crop,
  'M-81 -1L-97 -34Q-127 -122 -44 -151Q69 -188 100 -89L91 -27Q71 -98 38 -86L6 -101L-21 -84L-58 -66L-72 -2Z',
  'M-81 12L-100 -51Q-115 -104 -66 -142Q-18 -172 51 -156L88 -127Q110 -90 86 -32Q83 -77 65 -94L49 -110C28 -104 -14 -70 -50 -78L-68 -54L-74 9Z',
  'M-80 14Q-120 -38 -104 -103L89 -119L92 11Q79 -33 66 -65L48 -85Q2 -59 -51 -55L-68 -40Z',
  crop
]
function curls(c,d,r,x,y,w,h,n,sz){
  const {H}=d
  for(let k=0;k<n;k++){
    const a=k*2.4,q=Math.sqrt(r()),xx=x+w*q*cos(a),yy=y+h*q*sin(a),u=(.45+.7*r())*sz
    spot(c,xx,yy,u,u*.88,grad(c,xx-u*.5,yy-u,xx+u,yy+u*.6,H[2],H[1],H[0]))
    if(k%2===0)curve(c,xx-u*.84,yy,xx-u*.53,yy-u*1.42,xx+u*.56,yy-u*.6,xx<0?H[4]+'77':'#6da8b95c',.65+r()*1.7)
  }
}
function rearHair(c,d,r){
  const {i,H}=d
  if(i===6){
    spot(c,-6,-51,153,145,grad(c,-126,-139,101,41,H[2],H[0],H[1]))
    curls(c,d,r,-11,-60,145,126,410,21)
    return
  }
  if(i===4){
    spot(c,-64,-127,57,49,grad(c,-114,-155,-50,-115,H[3],H[1],H[0]))
    for(let k=0;k<24;k++)curve(c,-113+r()*23,-118,-115,-177+r()*21,-60,-168+r()*34,H[4]+'5c',1)
    brush(c,'M-100 -104L-8 -168',gold(c,-40,-150,42),4)
    stud(c,-8,-168,6)
  }
  if(i===0||i===8){
    const shape=i===0?
      'M-102 171Q-147 148 -122 101C-158 62 -113 37 -134 -3Q-143 -44 -111 -100L65 -102Q120 -78 107 -29Q137 5 113 50Q101 74 121 91Q150 143 86 170L52 138L-58 181Z':
      'M-135 141Q-86 100 -112 54Q-134 -9 -95 -83L70 -86Q118 -40 98 42Q91 94 115 117L63 163L-17 114Z'
    mark(c,shape,grad(c,-138,44,116,38,H[3],H[1],H[0],H[1]))
    c.save();c.clip(path(shape))
    for(let k=0;k<48;k++){
      const x=-148+r()*86
      brush(c,'M'+x+' -66q-27 59 3 93t6 70t-15 73',k%3?H[4]+'49':H[1]+'b1',.7+r()*3)
    }
    brush(c,'M97 -40Q115 -17 110 57T119 146','#93ced384',3)
    c.restore()
  }
  spot(c,0,-39,95,104,H[0])
}
function coiffure(c,d,r){
  const {i,H}=d,shape=path(dos[i])
  mark(c,shape,grad(c,-95,-122,66,-21,H[3],H[2],H[1],H[0]),H[0],2)
  c.save();c.clip(shape)
  if(i===0||i===7||i===8){
    for(let j=0;j<110;j++){
      const x=round(15+36*r()),y=round(40*r()-153),n=round(r()*47)
      brush(c,'M'+x+' '+y+'C-13 '+(y-27)+' -18 '+(-110+n)+' -68 '+(-102+n)+'Q-103 '+(-109+n)+' -100 -1',
        j%4===0?H[4]+'7b':j%3?H[3]+'77':H[0]+'8f',.7+r()**3*4)
    }
    for(let k=0;k<36;k++)curve(c,43+r()*16,-122-r()*32,85+r()*22,-109,91+r()*9,-23,H[k%4]+'a6',r()*2)
    wash(c,-41,-101,59,29,H[4]+'7e',-.55)
  }else if(i===2){
    for(let j=0;j<150;j++){
      const x=-124+245*r(),s=x>0?1:-1
      curve(c,6+r()*38,-174,x+s*17,-168,x,95,kColor(r,H),.73+r()**2*2.5)
    }
    mark(c,'M-122 -80Q-36 -121 86 -101L101 -76Q-4 -100 -125 -55Z','#c9afa825')
    brush(c,'M-112 31L-100 -67Q-95 -104 -72 -124','#e0905757',3)
  }else if(i===4||i===3){
    for(let k=0;k<103;k++){
      const x=-90+r()*170
      if(i===3)curve(c,x,-87+r()*13,x*1.6-30,-167-r()*19,x*.8+43,-176,kColor(r,H),.68+r()**2*3)
      else curve(c,11,-118-r()*43,x*.6,-81-r()*68,x*1.6,-26-r()*90,kColor(r,H),.65+r()**2*2)
    }
    if(i===4)brush(c,'M9 -117Q5 -130 2 -148','#c174527e',2)
  }else if(i===1){
    for(let k=0;k<850;k++)spot(c,r()*190-95,-155+r()*141,1+r(),1,k%4?H[0]+'94':H[3]+'a6')
    brush(c,'M-76 -3L-79 -54Q-74 -76 -57 -87','#c6b69881',4)
  }
  c.restore()
  if(i===5){
    curls(c,d,r,-6,-121,79,43,83,20)
    curls(c,d,r,-73,-72,20,42,37,14)
    brush(c,'M47 -112C63 -55 17 -86 29 -57Q34 -48 39 -49',H[1],6)
  }
  if(i===6){
    curls(c,d,r,2,-119,81,30,58,16)
    curls(c,d,r,-77,-59,15,44,30,13)
  }
  if(i===0||i===7)brush(c,'M33 -120Q-11 -43 -46 -75Q-61 -85 -69 -60',H[2],2)
  if(i===4)stud(c,9,-113,4)
  if(i===2)brush(c,'M-66 -98Q-57 -62 -73 12',H[2],3)
}
const round=Math.round,kColor=(r,H)=>r()>.18?H[1]+'a6':H[4]+'85'
function hat(c,d){
  const base=d.i===8?'#1b2938':'#9c6d46',edge=d.i===8?'#4c6276':'#e8bb80'
  mark(c,'M-120 -61Q-103 -143 -93 -171Q-89 -184 -65 -188L-8 -171L56 -178Q79 -177 88 -115L104 -68Z',
    grad(c,-103,-164,71,-62,edge,base,d.dark,'#110f1a'),d.dark,2)
  brush(c,'M-94 -156L-89 -173Q-78 -195 -8 -172L53 -177',edge,3)
  mark(c,'M-101 -99Q-26 -110 93 -114L100 -78L-112 -64Z','#120f19')
  mark(c,'M-177 -61Q-102 -98 44 -94Q137 -94 166 -67L158 -59Q69 -74 -22 -52Q-144 -24 -177 -61Z',
    grad(c,-145,-82,124,-65,base,d.dark,'#100e16',base),'#191321',2)
  brush(c,'M-175 -62Q-82 -105 102 -89Q139 -87 166 -67',edge,2)
  brush(c,'M-152 -46Q-119 -28 -38 -50','#bd93685a',1.8)
}
function head(c,d){
  const r=noise(773+d.i*373)
  rearHair(c,d,r)
  ear(c,d)
  face(c,d,r)
  coiffure(c,d,r)
  if(d.hat)hat(c,d)
}
function paintedHead(c,d){
  return image(c,'h'+d.i,416,448,b=>{
    b.translate(208,227);b.scale(d.sx,d.sy);head(b,d)
  })
}

// Neck, clavicles and tailored wardrobe. Head coordinates remain local to the eyes.
function wardrobe(c,d){
  const {i,S,dark,light,cloth}=d
  const couture=i===0||i===2||i===4
  const body='M-259 310Q-247 225 -203 203L-114 171L-70 139L-49 85L53 88L66 149L121 182Q199 200 223 241L251 310Z'
  const neck=couture?
    'M-60 43L51 70L52 135Q48 166 90 185L138 200L87 264L37 298L-102 272L-165 191L-87 167Q-46 148 -60 43Z':
    'M-70 23L55 77L65 155L37 213L-73 150Z'
  mark(c,body,grad(c,-208,205,133,261,light,cloth,dark,cloth,dark),'#170f18',2)
  c.save();c.clip(path(body))
  for(let k=-264;k<264;k+=i===1?11:31){
    curve(c,k*.87,138,k,179,k*1.4,308,i===1?'#a0b8bf57':light+'26',i===1?1:3)
  }
  wash(c,-162,204,109,27,light+'c9',-.38)
  mark(c,neck,grad(c,-90,177,76,107,S[3],S[5],S[3],S[2],S[0]))
  c.save();c.clip(path(neck))
  mark(c,'M-78 33L57 53L56 157L35 195L18 168L-48 121Z',S[0]+'a0')
  wash(c,-19,122,85,41,S[0]+'ec',.39)
  brush(c,'M-58 99L-44 127Q-50 160 -3 200',S[6]+'75',6)
  mark(c,'M-117 179Q-68 174 -10 206L18 221L-42 198Z',S[5]+'93')
  mark(c,'M-102 183Q-58 185 -23 209L-78 198Z',S[2]+'6a')
  c.restore()
  if(couture){
    if(i===0){
      mark(c,'M-205 189Q-129 198 -81 225L-4 268Q65 240 100 165L163 182L183 322L-200 320Z',
        grad(c,-125,202,110,277,light,cloth,dark,'#351623',cloth,dark))
      brush(c,'M-208 193Q-114 202 5 275M-176 218L-58 260M29 260Q81 221 99 181','#e05f6699',3)
      for(let j=0;j<=27;j++){
        const f=j/27
        stud(c,-62+117*f,164+54*sin(f*PI)-6*f,3.9+sin(f*PI),true)
      }
    }else if(i===2){
      mark(c,'M-180 164L-84 148L-72 116Q-45 172 65 138L66 167Q81 176 184 203L155 314L-182 310Z',
        grad(c,-98,116,81,285,cloth,light,cloth,dark,cloth))
      brush(c,'M-72 119Q-45 172 63 140L64 165L-16 210Q-45 227 -34 288',gold(c,3,199,118),3)
      for(let j=0;j<3;j++){
        const x=57-j*29,y=171+j*17
        brush(c,'M'+(x-9)+' '+(y-4)+'q1 -12 11 1q13 -2 7 5q-2 4 -9 -3q-12 5 -9 -3',gold(c,x,y,10),2.4)
        stud(c,x,y,3)
      }
    }else{
      mark(c,'M-118 141Q-98 177 95 292L-103 260L-181 196Z',grad(c,-145,160,22,256,light,'#fff0bf',cloth,light))
      mark(c,'M98 170Q76 246 -66 297L133 321L181 216Z',grad(c,30,215,108,270,'#fff2bf',cloth,light,dark))
      for(let n=0;n<3;n++)curve(c,-115+n*8,173,-94,205,13+n*4,270,gold(c,-53,194,63),n===1?6:2)
      for(let n=0;n<18;n++){
        const f=n/17
        stud(c,-55+112*f,158+46*sin(PI*f),5)
      }
      stud(c,7,214,10);spot(c,7,214,5,7,'#aa2335')
    }
  }else{
    const shirt=i===5?'#6e665a':i>=8?'#aea581':'#eddec4'
    mark(c,'M-79 144L11 168L53 149L80 169L51 308L-16 303Z',
      grad(c,-53,158,37,276,shirt,'#928678',shirt,'#584746'))
    if(i===7){
      mark(c,'M-27 159L17 172L58 155L55 198L21 188L-21 206Z',grad(c,-18,151,51,203,'#090910','#322c36','#080b11'))
      mark(c,'M11 168L30 168L31 190L14 190Z','#15131a')
    }else if(i!==5&&i!==6){
      const tie=i===3?'#743427':i===8?'#2a4c52':i===9?'#522621':'#972a34'
      mark(c,'M-7 157L39 164L27 197L51 278L17 299L6 196Z',grad(c,2,155,44,247,tie,'#2d1b23',tie,'#24151c'))
      brush(c,'M7 191L21 182L34 177','#f4b06886',2)
    }
    mark(c,'M-74 110L16 159L-20 212L-72 165Z',grad(c,-68,109,-26,204,shirt,'#f8e8cd','#8a7965'))
    mark(c,'M56 127L32 158L57 189L68 165Z',grad(c,43,131,51,194,shirt,'#81705c'))
    // Folded lapels, the near shoulder catching the window.
    mark(c,'M-89 116L-145 170L-108 180L-131 193L16 294L-17 235Z',
      grad(c,-134,166,9,229,cloth,light,cloth,dark),'#100f1d96',2.5)
    mark(c,'M65 127L104 168L85 181L117 188L43 302L57 214Z',
      grad(c,55,214,99,226,dark,cloth,dark),'#131019',2)
    brush(c,'M-86 119L-142 169L-110 178M-128 195L-36 256M88 186L112 190',light+'cd',2.5)
    brush(c,'M-218 221Q-176 192 -134 183M-211 233Q-188 222 -161 296',light+'82',3.4)
    if(i===6)stud(c,-93,188,8,true)
    if(i>=8){
      mark(c,'M-58 161L-173 108L-129 182L-37 220Z',grad(c,-159,102,-44,207,light,cloth,dark),'#191621',2)
      brush(c,'M-174 111L-57 163',light,2)
      stud(c,-81,226,6)
    }
  }
  c.restore()
}
function plate(c,d){
  roomLight(c,d)
  c.save();c.translate(d.facing>0?224:256,d.i===6||d.hat?217:205)
  c.scale(d.facing,1)
  wardrobe(c,d)
  c.save();c.rotate(d.tilt);c.drawImage(paintedHead(c,d),-208,-227);c.restore()
  c.restore()
  c.fillStyle=glow(c,240,192,321,'#0c0b1500','#0b0c1200','#0b0b1463','#050611dc')
  c.fillRect(0,0,480,480)
  c.fillStyle=grad(c,0,317,0,480,'#100b1600','#0c0c165c')
  c.fillRect(0,317,480,163)
  // The thin scumble unifies the differently lit materials at casebook size.
  const texture=image(c,'grain',480,480,b=>{
    const r=noise(13736)
    for(let n=0;n<26000;n++){
      const size=r()**2*2.1+.45
      b.fillStyle=n%2?'#ffddac17':'#150b191a'
      b.fillRect(480*r(),480*r(),size*.77,size)
    }
  })
  c.drawImage(texture,0,0)
}
export function portrait(c,index,x,y,size){
  const d=cast[index]
  const tile=image(c,'p'+index,480,480,b=>plate(b,d))
  c.drawImage(tile,x,y,size,size)
}

const gown=i=>i===0||i===2||i===4
const clothLight=(c,d,l,r)=>grad(c,l,-10,r,24,d.dark,d.cloth,d.cloth,d.dark,d.dark)
// Limbs rotate about a joint. The two bones share an endpoint, so cuffs and
// trouser hems follow the swing without exposing a gap at the elbow or knee.
function segment(c,x,y,u,v,a,b,shade,mid,lit,folds=true){
  c.save();c.translate(x,y);c.rotate(Math.atan2(x-u,v-y))
  const length=Math.hypot(x-u,v-y)
  c.scale(1,length/100)
  const g=grad(c,-a,0,a,0,shade,mid,mid,shade,shade)
  mark(c,'M-'+a+' 3 Q-'+a+' -19 0 -19 Q'+a+' -19 '+a+' 2 Q'+(a+3)+' 41 '+b+' 78 L'+(b+2)+' 88 L'+b+' 96 Q'+b+' 105 0 104 L-'+b+' 102 L-'+(b+.5)+' 89 L-'+(b-2)+' 83 Q-'+(a+5)+' 42 -'+a+' 3Z',g,shade,1.35)
  mark(c,'M-'+a+' 17L-'+(a*.49)+' 54L-'+(b*.86)+' 96Z',shade+'70')
  mark(c,'M-'+(a*.82)+' 6Q-'+(a*.47)+' -17 '+(a*.18)+' -13L-'+(a*.28)+' -3L-'+(a*.46)+' 58Z',lit+'76')
  if(folds){
    mark(c,'M-'+(b*.94)+' 70L'+(b*.84)+' 61L-'+(b*.58)+' 78L'+b+' 92L-'+(b*.92)+' 86Z',shade+'9d')
    brush(c,'M-'+(b*.86)+' 84L'+(b*.34)+' 90M-'+(b*.86)+' 70L'+(b*.24)+' 65M-'+(a*.55)+' 14L-'+(b*.36)+' 56',lit+'a1',2.65)
    brush(c,'M-'+(a*.75)+' 2L-'+(b*.74)+' 65',lit+'5f',1.45)
  }
  c.restore()
}
function leg(c,d,side,walk,lift){
  const {i,female,S}=d,stockings=gown(i)
  const pants=i===6?[d.dark,d.cloth,d.light]:i===5?['#141625','#323542','#5e6370']:
    ['#0b111b','#202332','#474755']
  const colors=stockings?[S[1],S[2],S[4]]:pants
  const hip=side*22,knee=hip+walk*.48+lift*.89+8,ankle=side*29+walk
  const floor=703-lift,cy=533-lift*.72
  c.save()
  segment(c,hip,343,knee,cy,female?29:35,female?22:29,...colors)
  segment(c,knee,cy-6,ankle,floor-13,stockings?20:27,stockings?11:female?21:25,...colors,!stockings)
  c.translate(ankle,floor)
  c.rotate(lift*.009)
  const shoe=female?'M-15 -24L1 -25Q11 -8 33 0Q48 5 44 14L16 16L-5 3L-9 17L-17 17Z':
    'M-23 -19L17 -18L26 -6L48 1Q57 6 55 16L0 16L-6 13L-25 15Z'
  mark(c,shoe,grad(c,-10,-25,5,17,'#433336','#181622','#0d0d14'),'#08080d',3)
  brush(c,'M-11 -21L-16 -10M14 0L37 6','#e5b77975',3)
  c.restore()
}
function arm(c,d,near,phase){
  const {i,S,dark,cloth,light}=d,bare=i===0||i===2
  const colors=bare?[S[1],S[3],S[5]]:[dark,cloth,light]
  const x=(near?-1:1)*(d.female?51:62),elbow=x-12+phase*.48,end=x+15+phase
  const handY=354-phase*.13-abs(phase)*.12
  c.save()
  c.translate(end,handY);c.rotate(-phase*.003)
  mark(c,'M-12 -5Q-18 14 -12 32L2 45Q13 48 12 36L15 19L21 26Q27 20 19 11L12 -5Z',
    grad(c,-15,10,16,12,S[1],S[4],S[3],S[1]),S[1],1.5)
  brush(c,'M-6 31L4 41M2 28L11 37M11 12L17 20',S[1],1.7)
  c.restore()
  segment(c,x,154,elbow,257,bare?19:d.female?23:28,bare?13:20,...colors,!bare)
  segment(c,elbow,253,end,handY,bare?15:21,bare?11:17,...colors,!bare)
  if(bare){
    curve(c,end-12,handY-9,end,handY-4,end+13,handY-12,gold(c,end,handY,14),6)
    if(i===2)segment(c,x,151,elbow+9,187,23,20,dark,cloth,light,false)
  }else{
    curve(c,end-17,handY-7,end,handY,end+16,handY-7,i===4?'#ffdf98':'#83796e',5)
    stud(c,end-8,handY-14,3.2)
    if(d.hat)curve(c,end-17,handY-23,end-4,handY-14,end+19,handY-21,dark,8)
  }
}
function skirt(c,d,phase){
  const {i,cloth,light,dark}=d
  const bottom=i===2?606:657
  c.save();c.translate(0,308)
  c.scale(1,(bottom-308)/350)
  const sweep=phase*.11
  const cut='M-51 -5Q-78 54 -70 111Q-70 247 '+(-103+sweep)+' 349Q-8 370 '+(87+sweep)+' 345Q68 101 56 10Z'
  mark(c,cut,clothLight(c,d,-106,99),dark,2.3)
  c.save();c.clip(path(cut))
  for(let k=-4;k<=4;k++){
    const x=k*16
    mark(c,'M'+x+' 33Q'+(x*.9)+' 204 '+(x*1.5+sweep)+' 354L'+(x*1.5+16+sweep)+' 368Q'+(x+9)+' 229 '+x+' 33',k%2?dark+'90':light+'64')
  }
  if(i===4){
    for(const y of [318,329,335,347])curve(c,-122,y,-10,y+23,100,y-6,gold(c,0,y,90),y===318?8:4)
  }
  if(i===2){
    mark(c,'M31 175Q47 286 20 371L56 366Z','#15141e')
    brush(c,'M31 175Q47 286 20 371','#ba9e63',3.5)
  }
  c.restore();c.restore()
}
function torso(c,d,phase){
  const {i,S,female,dark,light,cloth}=d
  const wide=!female,lapels=!gown(i)
  if(gown(i))skirt(c,d,phase)
  const bodice=wide?'M-34 106L-73 130Q-83 159 -74 220L-65 285L-84 397L-8 402L9 363L21 399L74 393L63 274Q75 210 78 156L65 131L30 112Z':
    'M-26 111L-61 131Q-77 153 -58 204Q-39 242 -45 272L-66 352L-2 361L12 325L18 358L66 350L43 265Q47 232 66 212Q76 196 66 180L59 139L24 112Z'
  if(d.hat||i===3){
    const bottom=i===3?476:576
    const sweep=-21-abs(phase)*.25
    const tail='M-60 221L-80 381L'+(-94+sweep)+' '+bottom+'Q-15 '+(bottom+31)+' 13 '+(bottom-21)+'L26 358L46 '+(bottom-11)+'L85 '+(bottom-29)+'L55 240Z'
    mark(c,tail,clothLight(c,d,-119,73),dark,3)
    mark(c,'M-64 277L-48 354L-74 '+(bottom-5)+'L-109 '+bottom+'Z',dark+'76')
    brush(c,'M-65 380L-80 '+(bottom-17)+'M10 339L-7 '+(bottom-28),light+'85',3)
  }
  mark(c,bodice,clothLight(c,d,-80,81),dark,3)
  c.save();c.clip(path(bodice))
  wash(c,-39,166,52,96,light+'75',.53)
  mark(c,'M-63 197Q-18 217 5 206L-45 232L-13 253L-46 242L-43 286L-70 254Z',dark+'78')
  mark(c,'M-47 267L-34 315L-21 284L-28 360L-61 368Z',light+'3d')
  mark(c,'M31 249Q44 209 67 194L58 231Z',light+'41')
  if(i===1)for(let x=-72;x<76;x+=11)curve(c,x,127,x-17,260,x,405,'#bfbbc277',1.6)
  mark(c,'M-38 121L-45 217L-9 261L-26 342L-68 394L-75 112Z',dark+'92')
  brush(c,'M-42 128L-74 145M47 232L58 216M-34 324L-15 295',light+'ae',4)
  if(d.hat||i===3){
    mark(c,'M-75 257L76 257L73 277L-72 280Z',dark)
    mark(c,'M-6 261L20 260L20 274L-5 276Z',null,gold(c,7,267,15),3)
  }
  c.restore()
  mark(c,'M-22 79L24 79L27 119L45 135L25 153L-14 139L-28 123Z',
    grad(c,-12,115,28,97,S[2],S[3],S[0]))
  if(lapels){
    mark(c,'M-32 113L14 138L42 113L22 222Z',
      grad(c,-26,116,39,129,'#a19584','#ffffda','#a79a8e'))
    mark(c,'M-32 109L-56 148L-37 155L-47 168L21 238L-11 165Z',grad(c,-42,131,12,201,light,cloth,dark),dark,2)
    mark(c,'M34 114L60 144L45 151L56 165L20 234L28 163Z',grad(c,20,169,56,152,dark,cloth,light),dark,2)
    if(i===7)mark(c,'M-1 128L15 136L32 128L33 149L14 143L-2 150Z','#14111c')
    else if(i!==6&&i!==5)mark(c,'M7 138L22 136L18 150L26 191L21 216L10 154Z',i===1?'#912f3b':'#392327')
    if(d.hat)mark(c,'M-59 103L-6 135L-13 164L-43 145Z',grad(c,-63,99,-19,156,light,cloth,dark),dark,2)
    for(let j=0;j<3;j++)stud(c,14,236+j*30,3.7)
    if(i===6)stud(c,-26,171,6,true)
  }else{
    if(i===0){
      mark(c,'M-54 135L-19 115L37 127L60 142L14 176Z',grad(c,-55,125,36,162,S[3],S[5],S[2]))
      curve(c,-26,124,6,172,36,128,'#f5deaa',3)
      stud(c,9,149,5,true)
    }
    if(i===2){
      mark(c,'M-29 104L32 114L40 140L17 176L-26 135Z',cloth)
      curve(c,-25,110,33,110,36,141,'#fcce82',3)
      for(let j=0;j<4;j++)stud(c,37-5*j,143+j*12,3)
    }
    if(i===4){
      mark(c,'M-73 129L-37 111L64 266L53 338Q-44 258 -73 129Z',grad(c,-46,151,55,313,light,'#fdefb5',cloth,light),gold(c,-33,179,84),5)
      curve(c,-55,126,-25,213,56,299,'#9f6534',5)
      curve(c,-16,116,15,170,33,125,'#f8be5e',6)
    }
    if(i===0)curve(c,-46,270,4,281,44,266,dark,10)
  }
}
function figure(c,index,step,moving){
  const d=cast[index],q=moving?sin(step):0,bob=moving?abs(cos(step))*8:0
  const tile=paintedHead(c,d)
  c.save()
  wash(c,-24,-1,186,32,'#090717af')
  spot(c,-3,-1,91+abs(q)*43,10,'#0e0a155d')
  c.translate(0,-720)
  const stride=q*(gown(index)?43:80)
  c.save();c.globalAlpha*=.93
  leg(c,d,1,stride,moving?max(0,-cos(step))*32:0)
  c.restore()
  leg(c,d,-1,-stride,moving?max(0,cos(step))*32:0)
  c.translate(0,-bob)
  arm(c,d,false,-q*64)
  torso(c,d,stride)
  c.save();c.translate(5,57);c.rotate(d.tilt+q*.025);c.scale(.93,1)
  c.drawImage(tile,-71,-75,142,154);c.restore()
  arm(c,d,true,q*64)
  c.restore()
}
export function actor(c,index,x,y,h,dir,step,moving){
  c.save();c.translate(x,y);c.scale((dir<0?-1:1)*h/720,h/720)
  if(moving){
    const frame=Math.floor((step/TAU%1)*24)
    const walking=image(c,'walk'+index+'/'+frame,208,394,b=>{
      b.translate(104,375);b.scale(.5,.5)
      figure(b,index,TAU*frame/24,true)
    })
    c.drawImage(walking,-208,-750,416,788)
  }
  else{
    const still=image(c,'still'+index,208,394,b=>{
      b.translate(104,375);b.scale(.5,.5)
      figure(b,index,0,false)
    })
    c.drawImage(still,-208,-750,416,788)
  }
  c.restore()
}
// The opening camera tracks past the same two detectives used on the floor.
export function closeup(c,index,x,y,width,facing){
  const d=cast[index]
  const tile=image(c,'face'+index,560,560,b=>{
    b.translate(280,233)
    wardrobe(b,d)
    b.rotate(d.tilt);b.drawImage(paintedHead(b,d),-208,-227)
    b.resetTransform();b.globalCompositeOperation='destination-in'
    b.fillStyle=grad(b,0,439,0,548,'#000','#000b','#0000')
    b.fillRect(0,0,560,560)
  })
  c.save();c.translate(x,y);c.scale(facing,1);c.drawImage(tile,-width/2,-width*.416,width,width);c.restore()
}
export function warmup(){
  // Bake expensive portrait and body details while the player picks a mode.
  const c=document.createElement('canvas').getContext('2d')
  let i=0
  function next(){
    if(i>=10)return
    actor(c,i,0,0,180,1,0,false)
    portrait(c,i,0,0,20)
    i++
    if(i<10)setTimeout(next,30)
  }
  next()
}
