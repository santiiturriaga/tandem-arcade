import {makeCavalry} from './cavalry.js'
import * as T from 'three'
import { sculpt, tau } from './piecesKit.js'

const cache = new Map()
const enamel = new T.MeshStandardMaterial({vertexColors:true, roughness:.38,metalness:.18})
const sides = [-1,1]
const gold = 0xf8bd51, brass = 0xae6326, ink = 0x111729, pearl = 0xfff0cd
const ivory = {stone:0xfff2d3, shade:0xd6b088, flesh:0xedaf78, jewel:0x009990, deep:0x07465c, light:0x86faff}
const ebony = {stone:0x26263b, shade:0x0d1325, flesh:0x9f5034, jewel:0xc91e39, deep:0x651832, light:0xff7b5b}

function miniature(key,build) {
  if (!cache.has(key)) {
    const m = sculpt()
    build(m)
    cache.set(key,m.geometry())
  }
  const piece = new T.Group()
  const mesh = new T.Mesh(cache.get(key),enamel)
  mesh.castShadow = mesh.receiveShadow = true
  piece.name = key
  piece.add(mesh)
  return piece
}

// Kohl-lined, inlaid eyes, modeled cheek and chin planes, a broad usekh collar.
function face({form,ball,rod},p) {
  form(p.flesh,[[.515,.044,.043],[.62,.047,.042]])
  form(p.flesh,[[.578,.033,.031,.044],[.596,.057,.063,.023],[.64,.077,.08,.009],
    [.685,.078,.077,.003],[.722,.063,.063],[.742,.027,.028]])
  ball(p.flesh,0,.632,.087,.013,.025,.013,.21)
  ball(0x803326,0,.609,.086,.022,.004,.004)
  for(const s of sides) {
    ball(p.flesh,.077*s,.636,0,.013,.023,.015)
    ball(gold,.081*s,.614,0,.012,.018,.012)
    ball(ink,s*.033,.652,.081,.023,.007,.006,0,s*.09)
    ball(pearl,s*.033,.651,.084,.016,.005,.005,0,s*.08)
    ball(0x32191a,s*.033,.651,.088,.005,.005,.004)
    ball(pearl,s*.033-.002,.653,.091,.0015)
    rod(ink,[s*.043,.652,.082],[s*.066,.661,.058],.004,.001)
    ball(0x804328,s*.008,.619,.092,.004,.002,.003)
    rod(ink,[s*.012,.668,.086],[s*.057,.672,.062],.004,.003)
  }
  form(gold,[[.486,.105,.091],[.532,.155,.094],[.562,.077,.066],[.57,.056,.052]])
  form(p.jewel,[[.499,.125,.096],[.53,.156,.098],[.541,.137,.093]])
  ball(gold,0,.509,.1,.027,.034,.012)
  ball(p.light,0,.509,.11,.015,.02,.008)
}

function wig({form,ball},p) {
  form(ink,[[.663,.083,.09],[.691,.09,.091],[.728,.074,.076],[.75,.035,.038]])
  form(gold,[[.674,.092,.094],[.69,.093,.095]])
  ball(p.jewel,0,.682,.095,.017,.021,.01)
  for(let i=-4;i<=4;i++){
    const x=Math.sin(i*.39), z=-Math.cos(i*.39)
    ball(ink,.082*x,.622,.079*z,.021,.087,.024,0,.12*x,7)
    ball(gold,.088*x,.563,.083*z,.017,.009,.02,0,0,6)
  }
}

function person(m,p,role) {
  const {form,ball,box,rod,path} = m
  const queen = role==='Q', king=role==='K', pawn=role==='P', priest=role==='B'
  for(const s of sides) {
    const z=s*.033
    ball(p.flesh,s*.057,.143,z+.019,.036,.022,.074)
    ball(p.flesh,s*.057,.212,z-.016,.032,.044,.033)
    rod(p.deep,[s*.057,.156,z],[s*.057,.172,z],.036,.035)
    ball(brass,s*.057,.128,z+.019,.048,.013,.086)
    rod(p.flesh,[s*.057,.14,z],[s*.05,.331,0],.03,.05)
    rod(gold,[s*.057,.166,z],[s*.057,.187,z],.036)
  }
  if(!pawn) {
    form(p.stone,[[.135,.155,.118,-.022],[.163,.15,.113,-.02],[.29,.109,.084],
      [.342,.11,.09],[.402,.082,.067]])
    form(gold,[[.151,.156,.117,-.021],[.169,.152,.116,-.02]])
    for(let j=-6;j<=6;j++){
      const x=Math.sin(j*.36),z=Math.cos(j*.36)
      rod(p.stone,[.146*x,.174,.11*z-.018],[.098*x,.357,.081*z],.013,.005,6)
    }
  } else {
    form(p.stone,[[.253,.15,.113],[.31,.131,.103],[.385,.088,.073]])
    form(p.jewel,[[.257,.152,.115],[.275,.148,.114]])
  }
  form(queen?p.stone:p.flesh,[[.363,.086,.07],[.421,.088,.077],[.493,.13,.085],
    [.528,.14,.076],[.542,.106,.061]])
  form(gold,[[.361,.11,.091],[.399,.099,.082]])
  form(p.deep,[[.37,.11,.092],[.388,.104,.089]])
  const hem = pawn ? .234 : .164
  form(gold,[[hem,.073,.013,.108],[.384,.039,.013,.087]],8)
  form(p.jewel,[[hem+.015,.062,.014,.111],[.381,.029,.014,.094]],8)
  ball(gold,0,.381,.105,.028,.027,.01)
  for(const s of sides) {
    const elbow=[s*.155,.386,.048]
    const hand=priest&&s===1?[.21,.466,.104]:king?[s*-.073,.495,.135+s*.017]:
      queen&&s===-1?[-.169,.289,.1]:[s*.023,.407,.14]
    ball(p.flesh,s*.126,.508,0,.045,.041,.054)
    rod(p.flesh,[s*.128,.51,0],elbow,.042,.029)
    rod(gold,[s*.138,.474,.014],[s*.143,.451,.023],.043,.041)
    ball(p.flesh,...elbow,.03)
    rod(p.flesh,elbow,hand,.031,.022)
    rod(gold,elbow.map((v,i)=>v*.3+hand[i]*.7),hand,.032,.026)
    ball(p.flesh,...hand,.029,.031,.027)
  }
  // Woven mantle, shoulder seams and broad collar.
  for(let j=-6;j<=6;j++){
    const x=j*.009
    rod(j%2?gold:p.jewel,[x*.46,.384,.104],[x,hem+.007,.126],.003,.004,5)
  }
  for(let j=-6;j<=6;j++){
    const a=j*.224
    ball(j%2?p.jewel:p.light,.129*Math.sin(a),.51,.101*Math.cos(a),.006,.01,.006)
  }
  form(p.deep,[[.371,.105,.084],[.435,.112,.088],[.502,.139,.09],[.531,.118,.073]])
  for(const s of sides){
    ball(p.stone,s*.125,.512,-.005,.055,.038,.068)
    ball(p.jewel,s*.127,.517,-.003,.057,.024,.071)
    rod(gold,[s*.136,.479,.066],[s*.094,.389,.065],.008,.005)
  }
  const cape=[[.518,.118,-.036],[.496,.148,-.092],[.371,.13,-.126],[.28,.132,-.154],[hem,.14,-.188]]
  for(let j=-8;j<=8;j++)for(let k=1;k<cape.length;k++){
    const pos=([y,w,z])=>[j*w/8,y,z+.013*Math.sin(j*1.93)+.025*(j/8)**2]
    rod(Math.abs(j)===8?gold:j%3?p.jewel:p.deep,pos(cape[k-1]),pos(cape[k]),.014,.014,6)
  }
  if (!king) face(m,p)
  if (pawn || queen) wig(m,p)
  if(pawn) {
    for(let j=-4;j<=4;j++){
      const a=.31*j
      const x=.06*Math.sin(a),z=-.055*Math.cos(a)
      rod(p.jewel,[x,.755,z],[x*.67,.82,z-.039],.011,.006)
      rod(gold,[x*.67,.82,z-.039],[x*.57,.827,z-.047],.006,.002)
    }
    ball(gold,0,.427,.155,.047,.045,.029)
    ball(p.jewel,0,.427,.169,.033,.034,.025)
    form(p.stone,[[.696,.096,.097],[.726,.091,.09],[.766,.067,.066],[.779,.02,.021]])
    form(p.jewel,[[.695,.098,.099],[.716,.097,.097]])
    return
  }
  if(priest) jackal(m,p)
  if(queen) {
    form(p.jewel,[[.69,.091,.095],[.776,.105,.096,-.012],[.874,.137,.106,-.034]])
    form(gold,[[.776,.109,.099,-.012],[.799,.118,.102,-.018]])
    form(gold,[[.858,.137,.109,-.031],[.881,.142,.11,-.034]])
    ball(gold,0,.813,.086,.023,.075,.012,-.13)
    for (let i=0;i<9;i++) {
      const a=tau*i/9
      ball(gold,.112*Math.sin(a),.89,.081*Math.cos(a)-.034,.025,.045,.024,0,0,8)
      ball(p.light,.112*Math.sin(a),.926,.081*Math.cos(a)-.034,.014)
    }
    ball(gold,0,.909,-.034,.062,.062,.062)
    ball(p.jewel,0,.925,-.034,.052,.052,.052)
  }
  if(king) {
    // Layered striped nemes cloth, expanded over the shoulders, pleated at the nape.
    const profile=[[.478,.137,.089,-.012],[.533,.186,.111,-.015],[.648,.145,.111,-.022],
      [.706,.16,.127,-.025],[.746,.132,.115,-.02],[.792,.075,.077,-.02]]
    for(let k=1;k<profile.length;k++) {
      const a=profile[k-1],b=profile[k]
      const steps=Math.ceil((b[0]-a[0])/.029)
      const slice=t=>a.map((v,j)=>v+(b[j]-v)*t)
      for(let j=0;j<steps;j++) {
        form(p.deep,[slice(j/steps),slice((j+.67)/steps)],20)
        form(gold,[slice((j+.67)/steps),slice((j+1)/steps)],20)
      }
    }
    // A gold portrait mask sits proud of the pleats.
    m.local([0,0,.057],[1,1,1],0,()=>face(m,{...p,flesh:gold}))
    rod(gold,[0,.591,.128],[0,.51,.146],.018,.026)
    form(gold,[[.674,.108,.11,.044],[.696,.114,.111,.041],[.724,.107,.113,.028]])
    form(p.jewel,[[.694,.116,.113,.041],[.71,.113,.114,.035]])
    ball(gold,0,.735,.149,.021,.06,.021,-.19)
    ball(p.light,0,.764,.16,.012)
    form(p.stone,[[.762,.114,.107,-.02],[.802,.1,.095,-.02],[.819,.085,.082,-.02]])
    form(gold,[[.79,.11,.104,-.02],[.81,.104,.101,-.02]])
    rod(gold,[0,.805,0],[0,.955,0],.022,.016)
    box(gold,0,.891,0,.16,.036,.036)
    const loop = Array.from({length:19},(_,i)=>[.05*Math.sin(i*tau/18),.976+.056*Math.cos(i*tau/18),0])
    path(gold,loop,.016,8)
  }
}

function jackal({form,rod,ball,box,path},p) {
  form(p.stone,[[.543,.095,.077,-.02],[.59,.107,.112],[.659,.103,.111],[.721,.082,.087],[.75,.06,.052]])
  form(p.deep,[[.578,.046,.081,.082],[.603,.061,.115,.082],[.638,.073,.096,.062],[.68,.076,.059,.044]])
  ball(ink,0,.616,.189,.045,.026,.026)
  for(const s of sides) {
    const x=.073*s
    form(p.stone,[[.695,.045,.042,0,x],[.76,.043,.033,-.01,x],[.892,.006,.008,-.04,x*1.35]],9)
    rod(p.jewel,[x,.735,.019],[x*1.33,.864,-.024],.028,.004)
    ball(gold,s*.062,.665,.094,.025,.009,.011,0,s*.3)
  }
  rod(gold,[.21,.117,.104],[.21,.653,.104],.012)
  box(gold,.21,.615,.104,.109,.02,.022)
  path(gold,Array.from({length:17},(_,i)=>[.21+.034*Math.sin(i*tau/16),.671+.045*Math.cos(i*tau/16),.104]),.011)
}

function tower({box,local,ball,form,loft},p) {
  const sq = (y,r) => [[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]
  loft(p.stone,[sq(.113,.181),sq(.154,.181),sq(.475,.147)])
  loft(gold,[sq(.157,.184),sq(.179,.182)])
  loft(p.jewel,[sq(.451,.157),sq(.51,.179)])
  loft(gold,[sq(.504,.179),sq(.532,.2)])
  box(p.stone,0,.551,0,.399,.04,.399)
  box(p.deep,0,.572,0,.29,.01,.29)
  for(let i=0;i<4;i++)local([0,0,0],[1,1,1],i*tau/4,()=>{
    box(p.deep,0,.264,.173,.086,.178,.018,0,-.09)
    box(gold,0,.352,.168,.11,.018,.025)
    ball(gold,0,.405,.158,.041,.041,.015)
    for (const x of [-.16,0]){
      box(p.stone,x,.614,.16,.079,.09,.079)
      box(gold,x,.658,.16,.083,.012,.083)
    }
    for (const s of sides) box(gold,s*.105,.315,.166,.012,.252,.015,0,-.106)
  })
  form(gold,[[.578,.094],[.593,.084]])
  form(p.jewel,[[.593,.064],[.605,.049]])
}

// One animated mesh per person. The stored stride and lift offsets are
// shared by all copies of a costume, including the rear ranks.
function gait(g){
  if(g.morphAttributes.position)return
  const p=g.attributes.position
  const offsets=Array.from({length:4},()=>new Float32Array(p.count*3))
  const mix=T.MathUtils.smoothstep
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=i*3
    const low=1-mix(y,.02,.228),sign=Math.sign(x)
    const leg=low*(z<-.111?.25:1),hem=1-mix(y,.08,.35)
    const torso=mix(y,.22,.31),head=mix(y,.375,.439)
    offsets[0][k]=.004*torso
    offsets[0][k+2]=leg*sign*.111
    offsets[1][k+1]=x>0?.049*leg:0
    offsets[2][k+1]=x<0?.049*leg:0
    offsets[3][k+1]=.005*torso
    offsets[3][k+2]=.004*torso-.016*hem*mix(-z,.065,.115)
    offsets[3][k]=head*(.009+z*.061)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=offsets.map(a=>new T.BufferAttribute(a,3))
}
export function makeChess(code) {
  if(code[1]==='N')return makeCavalry(code)
  const p=code[0]==='w'?ivory:ebony, role=code[1]
  if(role==='R')return miniature(code,m=>{
    m.local([0,-.114,0],[1,1,1],0,()=>tower(m,p))
  })
  const body=miniature(code,m=>{
    const h={K:.83,Q:.81,B:.787,P:.748}[role]
    const w={K:.673,Q:.568,B:.611,P:.552}[role]
    m.local([0,-.113*h,0],[w,h,w],0,()=>person(m,p,role))
  })
  const mesh=body.children[0]
  gait(mesh.geometry)
  mesh.updateMorphTargets()
  body.userData.pose=(time,walk)=>{
    const r=Math.sin(time*13)
    const weights=mesh.morphTargetInfluences
    weights[0]=r*walk
    weights[1]=Math.max(0,Math.cos(time*13))*walk
    weights[2]=Math.max(0,-Math.cos(time*13))*walk
    weights[3]=Math.sin(time*2.25)
    mesh.position.y=.012*walk*Math.abs(r)
    mesh.rotation.y=.044*Math.sin(time*1.54)+.08*walk*r
    mesh.rotation.x=walk*.077
  }
  return body
}

// Three sizes of steamship. All hull sections share the same waterline plan,
// with a rounded transom and a fine, flared bow pointing along positive X.
export function makeShip(length) {
  return miniature('steamer-'+length,m=>{
    const {box,rod,ball,path,loft} = m
    const L=length*.74-.09, half=L/2, large=length===4, tug=length===2
    const hull=large?0x162a47:tug?0x12686c:0x354456
    const paint=large?0xb93024:tug?0xf0a132:0xd05a29
    const wood=0xc1854f, rail=0xe2cda4, cream=0xfff4da, glass=0x174259, stripe=0xffb54d
    const contour=[[-1,.15],[-.96,.55],[-.86,.85],[-.68,.99],[-.48,1],[.389,1],
      [.571,.945],[.718,.79],[.834,.559],[.923,.275],[1,.017]]
    const edge=(y,w=1,l=1,s=1)=>contour.map(([x,z])=>[x*half*l,y+.04*Math.max(0,x)**4,s*z*.24*w])
    const row=(...args)=>[...edge(...args),...edge(...args,-1).reverse()]
    loft(0x962c26,[row(0,.84,.957),row(.036,.915,.983)])
    loft(hull,[row(.035,.915,.983),row(.094,.968,.995),row(.148)])
    loft(stripe,[row(.137,1,.999),row(.15)])
    loft(wood,[row(.15),row(.158,.98,.997)])
    for (const s of sides) {
      const rim=edge(.191,.972,1-.007/half,s)
      path(rail,rim,.006,5)
      for(const [x,y,z] of rim) rod(cream,[x,y-.038,z],[x,y,z],.005,.005,5)
      for(let x=-.64*half;x<half*.4;x+=.087) ball(stripe,x,.097,s*.233,.014,.014,.007,0,0,6)
      for(const x of [-.12,.12])box(0x986944,x*L,.16,s*.182,.49*L,.005,.007)
    }
    function cabin(x,y,w,d,h) {
      box(cream,x,y+h/2,0,w,h,d)
      box(ink,x,y+h-.018,0,w+.018,.014,d+.019)
      box(rail,x,y+h-.004,0,w+.036,.014,d+.035)
      const n=Math.max(3,Math.floor(w/.075))
      for(const s of sides) {
        for(let i=0;i<n;i++) box(glass,x+((i+.5)/n-.5)*w,y+h*.46,s*d/2,.69*w/n,h*.44,.008)
        for(let i=-1;i<=1;i++)box(glass,x+s*w/2,y+h*.46,i*d*.302,.007,h*.44,d*.24)
      }
    }
    cabin(-.036*L,.159,.558*L,.295,.096)
    cabin(.135*L,.256,.14*L,.246,.095)
    box(hull,.135*L,.354,0,.149*L,.014,.284)
    if(!tug) cabin(-.103*L,.256,.324*L,.23,.072)
    const deck=tug?.256:.328
    for(let i=0;i<length-1;i++){
      const x=-(.113+(i-(length-2)*.5)*.097)*L
      const a=h=>[x-(h-deck)*.135,h,0]
      rod(hull,a(deck),a(deck+.035),.091,.078,16)
      rod(paint,a(deck+.035),a(deck+.16),.073,.069,16)
      rod(cream,a(deck+.094),a(deck+.113),.075,.074,16)
      rod(ink,a(deck+.154),a(deck+.192),.075,.075,16)
      rod(0x536072,a(deck+.192),a(deck+.196),.067,.067,16)
      rod(0x141927,a(deck+.196),a(deck+.198),.051,.051,16)
    }
    for (const s of sides) {
      if(tug && s<0) continue
      const x=(s<0?-.352:.275)*L, h=s>0?.565:.526
      rod(wood,[x,.16,0],[x,h,0],.018,.009)
      rod(brass,[x,h-.103,-.121],[x,h-.103,.121],.009)
      for(const z of sides) {
        path(ink,[[x,.18,z*.151],[x,h-.05,0],[x+s*.101*L,.191,0]],.004,5)
      }
      box(paint,x-.055,h-.031,0,.11,.056,.008)
      box(cream,x-.064,h-.031,0,.019,.057,.009)
      ball(stripe,x,h,0,.015)
    }
    for(const s of sides) {
      const count=length-1
      for(let i=0;i<count;i++){
        const x=L*(-.229+i*.298/count),z=s*.158
        ball(cream,x,.288,z,.116,.037,.041)
        ball(paint,x,.305,z,.098,.026,.036)
        for(const k of sides) {
          box(rail,x+.062*k,.326,z,.011,.01,.065)
          box(rail,x+.062*k,.292,s*.13,.011,.074,.011)
        }
      }
      box(wood,-L*.404,.189,s*.062,.086*L,.059,.105)
      box(rail,-L*.404,.218,s*.062,.088*L,.01,.107)
      rod(hull,[L*.359,.17,s*.049],[L*.359,.218,s*.049],.031,.031,10)
      rod(rail,[L*.359,.216,s*.049],[L*.359,.227,s*.049],.039,.039,10)
    }
  })
}
