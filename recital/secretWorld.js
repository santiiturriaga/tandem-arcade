import * as T from 'three'
import {binding} from './ledgerArt.js'
import {atelier,noise,oval,path,PI,radial,sides,surface} from '../mystery/world/noirKit.js'
import {secrets,facingSecret} from './secrets.js'

const brass=0xe2ac5a,bronze=0x99572b,walnut=0x683721,rose=0x441e18,ink=0x12191e
const ivory=0xffdd9a,teal=0x1d5154,red=0x9f2630,iron=0x536066
const front=[PI/2,0,0]
function ease(t){
  t=Math.min(1,Math.max(0,t))
  return t*t*(3-2*t)
}

// Reuse the hotel's material batches, splitting them only at moving joints.
function build(root){
  const parts=new T.Group(),k=atelier(parts,707)
  k.joint=(x=0,y=0,z=0)=>{
    k.finish()
    const g=new T.Group()
    g.position.set(x,y,z)
    g.add(...parts.children.slice())
    root.add(g)
    return g
  }
  k.print=(w,h,draw,lit=false)=>{
    const tex=surface(w,h,(c,w,h)=>{
      c.textAlign='center'
      draw(c,w,h)
      noise(c,w,h,k.rnd,20)
    })
    return lit?k.unlit(tex):k.phong(tex,13,0x29211b)
  }
  k.bolt=(x,y,z,r=.023)=>{
    k.cyl(x,y,z,r,.019,brass,k.gold,10,r,front)
    k.box(x,y,z+.01,r*1.41,r*.25,.003,rose,k.matte,[0,0,k.rnd()*PI])
  }
  return k
}

function slip(k,x,y,z,width,angle,title,lines,stamp){
  const paper=k.print(512,344,(c,w,h)=>{
    c.fillStyle='#e5c996';c.fillRect(0,0,w,h)
    radial(c,255,140,310,[[0,'#fff3d4cc'],[.78,'#fffade22'],[1,'#5d301562']])
    for(let i=0;i<38;i++)oval(c,k.rnd()*w,k.rnd()*h,3+k.rnd()*10,k.rnd()*13,'#7743140b')
    c.strokeStyle='#583b28';c.lineWidth=2
    for(const a of [11,16])c.strokeRect(a,a,w-2*a,h-2*a)
    c.fillStyle='#482c22';c.font='bold 32px Georgia';c.fillText(title,w/2,67,437)
    c.fillRect(38,84,436,3)
    for(const [i,line] of lines.entries()){
      const y=145+i*60
      c.fillStyle='#936d50';c.fillRect(36,y+10,440,1)
      c.fillStyle='#172f38';c.font='italic 43px Georgia';c.fillText(line,w/2,y,416)
    }
    c.translate(410,288);c.rotate(-.17)
    c.fillStyle=c.strokeStyle='#8d2419';c.lineWidth=4;c.strokeRect(-69,-27,138,54)
    c.font='bold 37px Georgia';c.fillText(stamp,0,13,128)
    path(c,[[104,0],[109,h],[115,h],[109,0]],'#3b210d12')
  },true)
  k.at(x,y,z,0,()=>{
    k.box(0,0,-.008,width,width*.672,.012,0xaa774d)
    k.plane(0,0,0,width,width*.672,0xffffff,paper)
    k.bolt(0,width*.299,.011,.014)
  },0,angle)
}

function office(k){
  const {box,plane,wood,gold,rod,bolt,at,joint}=k
  const leather=[0x4d3336,0x953e2f,0x2e4a49,0x91512c,0x334052,0x2b3432]
  function book(x,y,z,w,h,color,style,depth){
    box(x,y+h*.5,z-depth/2,w-.003,h,depth,color)
    box(x,y+h*.5,z+.002,w*.85,h*.955,.009,color)
    box(x,y+h*.625,z+.009,w*.84,h*.235,.005,style===2?rose:ink)
    for(const a of style===1?[.085,.51,.74,.893,.936]:[.057,.105,.51,.74,.91]){
      box(x,y+h*a,z+.014,w-.006,.008,.01,brass,gold)
    }
    if(style===1)box(x,y+h*.312,z+.014,.029,.029,.008,bronze,gold,[0,0,PI*.25])
    if(style===2)for(const s of sides)box(x+s*w*.329,y+h*.311,z+.011,.005,h*.322,.005,bronze,gold)
    for(let i=0;i<3;i++)box(x,y+h*(.574+i*.05),z+.014,w*(i===1?.42:.65),.006,.005,ivory,gold)
  }
  function row(start,n,y,dz=0,depth=.135){
    for(let j=0;j<n;j++)book(start+j*.113,y,dz-k.rnd()*.026,.111,.35+.093*k.rnd(),k.choose(leather),j%3,depth)
  }
  // The lower doors hide a weighted false row of spines. Pulling the
  // protruding register releases it into the plinth below the shelf.
  book(0,0,0,.155,.465,red,0,.146)
  const date=k.print(128,118,(c,w,h)=>{
    c.fillStyle='#51191c';c.fillRect(0,0,w,h)
    c.fillStyle='#ffe1a1';c.font='bold 48px Georgia'
    c.fillText('19',64,52);c.fillText('25',64,101)
  })
  plane(0,.292,.021,.136,.114,0xffffff,date)
  box(0,.442,.023,.065,.012,.081,brass,gold)
  box(0,.399,.06,.056,.086,.007,0xe8c593)
  box(0,.367,.062,.036,.036,.009,red,k.matte,[0,0,PI*.25])
  const loose=joint(-.52,1.216,.02)
  const volumes=['#511722','#143533','#19283b'].map((paint,i)=>{
    const x=(i-1)*.264+.03
    box(0,.205,-.051,.24,.412,.121,[red,teal,ink][i],wood)
    plane(0,.205,.012,.236,.409,0xffffff,binding(k,i,paint))
    for(const y of [.022,.389])box(0,y,.012,.239,.006,.009,brass,gold)
    return joint(x,1.216,-.017)
  })
  box(.03,1.451,-.109,.9,.468,.011,rose,wood)
  const panel=joint()

  box(0,.89,-.285,3.37,1.69,.066,0x251619,wood)
  for(const [y,w,h,c] of [[.097,3.52,.172,rose],[.207,3.48,.048,bronze],[.641,3.425,.044,walnut],
    [1.178,3.46,.072,walnut],[1.725,3.432,.065,walnut],[1.79,3.495,.06,brass],[1.855,3.57,.081,rose]]){
    box(0,y,-.128,w,h,.445,c,c===brass?gold:wood)
    box(0,y-h*.25,.099,w-.023,.01,.014,brass,gold)
  }
  for(const s of sides){
    box(s*1.649,.921,-.129,.119,1.597,.427,walnut,wood)
    for(let j=-1;j<=1;j++)box(s*1.65+j*.033,.949,.092,.012,1.438,.024,j?bronze:brass,gold)
    for(const y of [.28,1.635])bolt(s*1.65,y,.112)
    for(const x of [.398,1.19]){
      box(s*x,.423,-.116,.774,.388,.352,walnut,wood)
      box(s*x,.423,.066,.701,.333,.025,brass,gold)
      box(s*x,.423,.081,.679,.309,.02,rose,wood)
      box(s*x,.423,.095,.624,.264,.016,walnut,wood)
      rod([s*x-.085,.434,.135],[s*x+.085,.434,.135],.014,brass,gold)
      for(const t of sides)rod([s*x+t*.077,.434,.104],[s*x+t*.077,.434,.135],.014,bronze,gold)
    }
  }
  row(-1.509,27,.665,.028,.099)
  box(.03,.91,-.105,.94,.493,.01,rose,wood)
  row(-1.508,8,1.216)
  row(.545,9,1.216)
  box(.027,1.45,-.243,.929,.474,.009,teal)
  slip(k,.033,1.45,-.23,.625,.036,'N I G H T   S T A F F',['Alma Reed','Signed in by 707'],'1925')
  for(const s of sides)box(.026+s*.412,1.455,-.208,.026,.462,.05,bronze,gold)
  for(let j=0;j<3;j++)at(1.074,1.921+j*.065,-.116,.17-j*.142,()=>{
    box(0,0,0,.466,.056,.305,0xd3b78d)
    for(const s of sides)box(0,.029*s,0,.477,.009,.322,leather[j])
    box(0,0,.153,.479,.066,.017,leather[j])
  })
  k.shade(0,-.048,5.11,1.384,.023)
  joint()
  return {pin:[-.52,1.61,.137],move(t,s){
    volumes.forEach((part,i)=>{
      const selected=s.view==='ledger'&&s.book.pick===i
      part.position.z=-.017+(selected?.131:0)-.118*ease((t-.11)/.22)
      part.position.y=1.216-.531*ease((t-.32)/.68)
    })
    loose.rotation.x=.11+.22*ease(t*3.8)
    panel.position.z=-.103*ease((t-.11)/.22)
    panel.position.y=-.531*ease((t-.32)/.68)
  }}
}

function basement(k){
  const {box,rod,cyl,ring,pipe,bolt,gold,matte,joint}=k
  const w=.729,h=.498
  for(const s of sides){
    box(s*w,-h,0,.057,1.045,.085,iron,gold)
    box(0,-h+s*h,0,1.437,.059,.081,iron,gold)
    for(const t of sides)bolt(s*w,-h+t*h,.052)
    box(s*.329,-h,.002,.031,1.003,.049,iron,gold)
  }
  for(let j=-5;j<=5;j++){
    const y=-h+j*.081
    box(0,y,-.015,1.413,.052,.064,0x435358,matte,[.33,0,0])
    box(0,y-.029,.015,1.428,.009,.016,0x827869,gold)
  }
  rod([-.165,-.979,.083],[.165,-.979,.083],.022,bronze,gold)
  for(const s of sides)rod([s*.15,-.979,.018],[s*.15,-.979,.083],.018,brass,gold)
  box(.237,-.93,.036,.053,.147,.02,0xe0b469,gold,[0,0,-.12])
  const cover=joint(0,1.747,0)
  box(0,1.245,-.268,1.741,1.287,.034,ink)
  for(const s of sides){
    box(s*.821,1.245,-.158,.122,1.258,.291,iron)
    box(0,1.245+s*.58,-.158,1.612,.106,.291,iron)
    for(const t of sides)bolt(.816*s,1.245+t*.565,-.006,.036)
    cyl(s*.488,1.75,.006,.059,.281,bronze,gold,10,.059,[0,0,PI/2])
    for(const t of sides)cyl(s*.488+t*.121,1.75,.006,.068,.028,iron,gold,10,.068,[0,0,PI/2])
  }
  for(let i=0;i<6;i++)box(0,.659+i*.016,-.125,1.58,.011,.245,i%2?bronze:ink)
  // A copper speaking tube emerges from the masonry beside a pinned note.
  pipe([[-.41,.691,-.185],[-.41,1.15,-.185],[-.41,1.28,-.142],[-.41,1.28,-.096]],.099,bronze,gold,14,14)
  cyl(-.41,1.28,-.142,.223,.091,bronze,gold,32,.231,front)
  cyl(-.41,1.28,-.089,.177,.029,ink,matte,32,.177,front)
  for(const r of [.093,.174,.224])ring(-.41,1.28,-.082,r,.014,brass,gold)
  for(let j=-3;j<=3;j++)box(-.41+j*.038,1.28,-.069,.009,.316-Math.abs(j)*.036,.009,0xa17844,gold)
  for(const y of [.79,.942,1.034])cyl(-.41,y,-.179,.116,.031,brass,gold,18)
  slip(k,.267,1.274,-.155,.778,-.095,'S P E A K I N G   T U B E',['Tap twice if you','can hear me.  — A.'],'707')
  joint()
  return {pin:[.237,.805,.059],move(t){
    cover.rotation.x=-1.98*ease(t)+.043*Math.sin(t*PI*4)*Math.sin(t*PI)
  }}
}

function hall(k){
  const {box,plane,rod,bolt,wood,gold,joint}=k
  const sign=k.print(512,448,(c,w,h)=>{
    c.fillStyle='#112e30';c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='#ecc47e'
    for(const n of [9,16])c.strokeRect(n,n,w-2*n,h-2*n)
    c.font='bold 32px Georgia';c.fillText('F L O O R    S E V E N',256,69)
    for(let j=0;j<3;j++){
      c.fillRect(39,91+j*101,434,2)
      c.font='bold 67px Georgia'
      c.fillText(String(701+j),137,167+j*101)
      c.fillText(String(704+j),375,167+j*101)
    }
    c.fillRect(255,91,2,304)
    c.fillRect(39,394,434,2)
  })
  box(0,0,-.023,.793,.707,.041,rose,wood)
  plane(0,0,.002,.78,.686,0xffffff,sign)
  box(0,-.36,.024,.34,.035,.103,brass,gold)
  for(const s of sides)bolt(.128*s,-.361,.078,.011)
  const slider=joint(0,1.627,.019)
  box(0,1.991,-.146,1.019,1.74,.147,rose,wood)
  box(0,2.01,-.071,.806,1.54,.012,ink)
  for(const s of sides){
    for(let j=0;j<3;j++)box(s*(.411+j*.031),2.003,-.033,.027,1.669,.145-j*.025,j===1?bronze:brass,gold)
    for(const y of [1.189,2.789]){
      box(0,y,-.054,.983,.086,.198,walnut,wood)
      box(0,y+.034,-.004,1.057,.021,.121,brass,gold)
      bolt(s*.455,y,.051)
    }
    for(let i=0;i<4;i++)rod([s*.054,2.483,-.046],[s*(.13+.071*i),2.69-i*.071,-.046],.009,brass,gold)
  }
  const crest=k.print(320,320,(c,w,h)=>{
    c.fillStyle='#101d21';c.fillRect(0,0,w,h)
    for(const r of [153,146,117,108]){c.lineWidth=3;c.strokeStyle='#e3ac59';c.beginPath();c.arc(160,160,r,0,2*PI);c.stroke()}
    c.fillStyle='#ffde90';c.font='170px Georgia';c.fillText('M',160,214)
  })
  plane(0,2.346,-.033,.492,.492,0xffffff,crest)
  slip(k,0,1.635,-.048,.717,.055,'M E R I D I A N   C A B S',['A. Reed  •  707','Send a detective.'],'1925')
  joint()
  return {pin:[0,1.267,.112],move(t){
    slider.position.y=1.627+.745*ease(t)
  }}
}

export function makeSecrets(scene,level){
  const i=secrets.findIndex(q=>q.level===level)
  if(i<0)return ()=>{}
  const q=secrets[i],root=new T.Group()
  root.name=q.name
  root.position.set(q.x,0,q.z)
  root.rotation.y=Math.atan2(q.approach.x-q.x,q.approach.z-q.z)
  scene.add(root)
  const k=build(root),{pin,move}=[office,basement,hall][i](k)
  const glint=new T.Sprite(new T.SpriteMaterial({
    map:surface(128,128,c=>{
      radial(c,64,64,64,[[0,'#ffffff'],[.09,'#fff3c991'],[.4,'#ffefc931'],[1,'#ffe7bf00']])
      for(const a of [0,PI/2]){
        c.save();c.translate(64,64);c.rotate(a)
        path(c,[[-41,0],[0,-2],[41,0],[0,2]],'#fff8d6aa')
        c.restore()
      }
    }),blending:T.AdditiveBlending,depthWrite:false,transparent:true
  }))
  root.add(glint)
  glint.position.set(...pin)
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (s,view)=>{
    const t=s.secrets?.[i]||0
    move(t,s)
    glint.visible=false
    if(t||s.view!=='walk'||!s.kit||i===0)return
    const p=s.p[view.me]
    if(!p||p.hidden||!facingSecret(p,q,6,.6))return
    const focus=p.focus&&facingSecret(p,q,6,.89)
    const pulse=reduced?.54:((1+Math.cos(s.t*2.35+i))*.5)**5
    glint.visible=true
    glint.scale.setScalar((focus?.42:.19)+.15*pulse)
    glint.material.color.setHex(p.tool?0x9adfff:0xffcd73)
    glint.material.opacity=(focus?.79:.23)+pulse*.21
  }
}
