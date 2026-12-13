import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sculpt,tau} from './piecesKit.js'

// Sculpt in thousandths of a board unit. All the components of a horse and
// rider share one skin, including the reins between the two moving figures.
const sides=[-1,1], {sin,cos}=Math
const gold=0xe9ad41, lightGold=0xffdc83, leather=0x452426, hair=0x151419, linen=0xffedca
const white={coat:0x91462b,points:0x50271e,mane:0x23171a,lock:0x412724,muzzle:0x51302b,
  cloth:linen,band:0x008d87,trim:0x064555,skin:0xa9603b,shadow:0x71311c}
const black={coat:0xdad3c3,points:0x8b8179,mane:0x34303a,lock:0x544b53,muzzle:0x837977,
  cloth:0x192039,band:0xc22a35,trim:0x670e2b,skin:0x80412c,shadow:0x4b211a}
const designs=new Map()
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.62})
const v=(x,y,z)=>new T.Vector3(x,y,z)
const blend=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)

// Sections cut normal to a curved spine. The last two values are the radii
// across and perpendicular to the plane of the curve.
function sweep(m,c,rows,n=10) {
  const pts=rows.map(([x,y,z])=>v(x,y,z))
  const rings=rows.map(([x,y,z,w,h=w],i)=>{
    const axis=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
    const b=axis.clone().cross(Math.abs(axis.x)>.95?v(0,0,1):v(1,0,0)).normalize()
    const a=b.clone().cross(axis)
    return Array.from({length:n},(_,j)=>pts[i].clone()
      .addScaledVector(a,w*cos(tau*j/n)).addScaledVector(b,h*sin(tau*j/n)).toArray())
  })
  m.loft(c,rings)
}

function barrel(m,p) {
  // Rounded croup, shallow saddle dip, prominent withers and chest.
  m.loft(p.coat,[
    [-267,347,12,13],[-261,346,39,49],[-242,348,67,82],[-213,354,82,95],
    [-171,354,89,103],[-135,348,85,100],[-102,342,83,97],[-64,337,90,97],
    [-26,333,96,101],[10,333,96,105],[54,339,90,112],[86,351,87,115],
    [113,352,83,109],[141,344,74,94],[161,339,60,79],[178,337,39,59],
    [189,330,21,36],[191,331,6,13]
  ].map(([z,y,w,h])=>Array.from({length:24},(_,i)=>{
    const a=tau*i/24
    return [cos(a)*w*(1-.11*sin(a)), y+h*sin(a),z]
  })))
  m.form(p.coat,[[311,48,51,117],[361,77,85,107],[394,76,93,105],
    [427,66,88,117],[463,56,77,136],[496,48,71,157],[528,44,66,178],
    [553,40,60,196],[574,36,52,208],[587,32,44,218],[596,22,34,220],
    [601,11,21,221],[602,4,9,222]],20)
  // The mane lies along the crest and falls down one side.
  sweep(m,p.mane,[[0,448,37,13,18],[0,472,59,17,21],[0,504,88,17,19],
    [0,535,115,15,16],[0,566,149,15,18],[0,585,179,15,18],[0,593,220,13,16]],12)
  for(let i=0;i<18;i++){
    const t=i/17, y=440+161*sin(t*1.45), z=38+187*t**1.38
    const len=60-20*t+10*sin(i*3.4)
    sweep(m,i%4?p.mane:p.lock,[[0,y-16,z+22,13,16],[0,y+11,z-2,13,14],
      [10,y+8,z-15,12,14],[22,y-6,z-23,9,12],[32,y-len*.65,z-20,7,9],
      [38,y-len,z-23,1,1]],7)
  }
}

function face(m,p) {
  // The section axis runs from poll to lips, with a pronounced jaw, long
  // nasal bone, swelling nostrils, narrower chin and a soft, dark muzzle.
  sweep(m,p.coat,[[0,576,207,19,17],[0,572,220,37,34],[0,566,236,44,45],
    [0,555,249,44,47],[0,541,259,41,44],[0,528,271,35,38],
    [0,510,285,30,31],[0,496,295,29,28],[0,479,306,28,26],[0,470,314,26,24]],18)
  sweep(m,p.muzzle,[[0,486,302,28,25],[0,475,311,31,27],[0,462,320,31,27],
    [0,453,325,29,24],[0,446,327,21,18],[0,444,328,10,10]],16)
  m.ball(p.muzzle,0,444,310,22,14,17,-.5,0,12)
  // Tapered blaze and dark mouth seam.
  if(p===white)sweep(m,0xf6dcba,[[0,592,259,4,3],[0,585,274,13,3],[0,570,292,9,3],
    [0,549,301,6,3],[0,532,310,5,3],[0,509,322,7,3],[0,485,337,4,2]],8)
  for(const s of sides){
    m.ball(p.coat,27*s,544,230,16,34,36,-.41,0,14)
    m.ball(p.points,s*34,560,275,8,10,14,-.35,0,10)
    m.ball(0x150f16,s*38,559,278,6.5,6.5,10,-.35,0,12)
    m.ball(0xfff2da,s*43,561,282,1.9)
    sweep(m,p.coat,[[s*42,565,266,3],[s*39,569,276,5],[s*30,569,291,2]],7)
    m.ball(p.points,s*22,469,334,9,12,7,-.58,0,10)
    m.ball(hair,s*25,468,336,7,9,5,-.54,0,10)
    m.path(0x261b1e,[[s*27,462,310],[s*24,448,316],[s*18,440,322],[0,439,324]],1.9)
    m.form(p.coat,[[582,8,9,228,19*s],[598,13,14,228,23*s],[616,11,11,231,28*s],
      [633,6,7,235,33*s],[643,1,1,235,34*s]],10)
    sweep(m,p.points,[[s*24,598,240,5,3],[s*29,611,243,7,3],[s*34,636,239,1,1]],8)
    // Cheek pieces with gold studs and a bit ring.
    m.path(leather,[[s*33,592,225],[s*46,560,241],[s*44,531,249],[s*35,489,286],[s*29,463,308]],5)
    m.path(gold,[[s*37,592,224],[s*50,560,241],[s*48,531,249],[s*39,489,286],[s*33,463,308]],1.7)
    m.path(p.trim,[[s*46,555,238],[s*35,575,279],[s*18,582,280],[0,584,278]],6)
    m.path(gold,[[s*48,555,239],[s*37,576,280],[s*18,583,282],[0,585,280]],2.3)
    m.ball(gold,s*47,536,250,5,10,10)
    m.ball(p.band,s*51,536,250,3,6,6)
    m.path(gold,Array.from({length:13},(_,i)=>[s*33,462+9*cos(i*tau/12),307+9*sin(i*tau/12)]),2,5)
  }
  sweep(m,leather,[[0,492,299,31,30],[0,482,306,31,29]],18)
  sweep(m,gold,[[0,490,301,32,31],[0,487,303,32,31]],18)
  m.ball(gold,0,584,281,12,12,6)
  m.ball(p.band,0,585,285,8,8,5)
  for(let i=-1;i<2;i++)sweep(m,i?p.mane:p.lock,[[0,598,224,13,12],[i*8,609,248,9,11],
    [i*11,604,264,7,8],[i*12,588,278,1,1]],7)
}

function tail(m,p){
  for(let i=0;i<12;i++){
    const a=i*tau/12, x=sin(a), z=cos(a)
    sweep(m,i%4?p.mane:p.lock,[[x*9,410,-228,10],[x*14,408,-260+z*9,12],
      [x*15,388,-282+z*14,12],[x*16,344,-296+z*14,13],
      [x*21+6,294,-302+z*18,13],[x*26+7,227,-310+z*21,13],
      [x*25+4,176,-317+z*22,11],[x*23,125,-320+z*24,9],
      [x*16,82+17*x,-310+z*26,5],[x*17,61+16*sin(i*2.3),-317+z*26,1]],7)
  }
}

function leg(m,p,s,front) {
  const x=s*(front?46:48)
  // Each contour describes the full limb down to the coronet. The stifle
  // points forward and hock points back, opposite to the front carpus.
  const rows=front?[
    [422,14,16,82],[395,29,41,90],[359,38,58,107],[325,39,60,114],
    [293,36,53,104],[267,29,45,98],[245,24,36,106],[213,19,28,118],
    [182,14,20,125],[163,15,19,129],[151,15,18,129],[140,12,15,126],
    [126,10,13,123],[101,9,12,121],[70,10,12,119],[57,13,15,118],
    [48,13,15,119],[38,11,13,125],[24,14,16,131]
  ]:[
    [427,17,24,-171],[405,31,47,-172],[366,40,70,-176],[337,44,79,-178],
    [306,42,78,-175],[279,37,71,-171],[257,33,58,-157],[235,29,45,-144],
    [210,25,39,-165],[182,19,31,-190],[163,15,25,-206],[149,14,21,-216],
    [135,13,15,-216],[116,10,13,-213],[91,10,12,-211],[68,10,13,-210],
    [55,14,16,-211],[47,13,15,-210],[36,12,13,-204],[24,15,16,-198]
  ]
  const outline=rows.reverse().map(r=>[...r,x])
  const sock=p===white&&(front?s<0:s>0)
  if(sock){
    const end=front?4:5
    m.form(0xf1dbc4,outline.slice(0,end+1),14)
    m.form(p.coat,outline.slice(end),14)
  }else m.form(p.coat,outline,14)
  const z=front?132:-197
  m.form(0x332729,[[0,20,25,z+6,x],[4,20,25,z+6,x],[12,19,22,z+4,x],
    [23,17,18,z,x],[27,15,16,z-1,x]],12)
}

function tack(m,p) {
  // Woven cloth folds down over the flanks. The panels have a shallow
  // scallop, contrasting selvedge, diamond embroidery and individual fringe.
  for(const s of sides){
    const panel=(y,z,d=0)=>[s*(103+d+2*sin(z*.12)-.002*(y-327)**2),y,
      z+(y>370?Math.min(1,(y-370)/42)*.035*(-56-z):0)]
    for(let i=0;i<12;i++){
      const z=-153+16*i, low=279+11*((z+57)/96)**2
      const strip=(c,a,b,d=0)=>m.loft(c,[a,b].map(y=>[panel(y,z,d),panel(y,z+16,d),
        panel(y,z+16,d-5),panel(y,z,d-5)]).map(r=>s<0?r:r.reverse()))
      strip(p.cloth,low,low+7)
      strip(gold,low+7,low+12)
      strip(p.band,low+12,low+40)
      strip(gold,low+40,low+44)
      strip(p.trim,low+44,low+50)
      const fold=[low+50,387,413,434,447,454].map(y=>{
        const inset=y===454?-51:y===447?-22:y===434?-9:0
        const corners=[panel(y,z,inset),panel(y,z+16,inset),
          panel(y,z+16,inset-5),panel(y,z,inset-5)]
        return s<0?corners:corners.reverse()
      })
      m.loft(p.cloth,fold)
      const a=panel(low+26,z+8,4)
      m.ball(i%2?gold:p.cloth,...a,2,9,5,0,0,6)
      const b=panel(low,z+8)
      m.rod(i%2?gold:p.band,b,[b[0]+s*4,low-14,z+7],2,4,6)
    }
    for(const z of [-151,38])m.path(gold,[panel(291,z,2),panel(343,z,3),
      panel(387,z,4),panel(413,z,4),panel(434,z,-5),panel(447,z,-18),
      panel(454,z,-47),[0,454,z*.96-2]],3)
    const strap=[[s*46,443,49],[s*87,400,54],[s*97,330,55],[s*82,277,54],[s*48,246,54],[0,230,54]]
    m.path(leather,strap,8)
    m.path(gold,strap.map(([x,y,z])=>[x+s*6,y,z]),2)
    const chest=[[s*40,459,64],[s*76,422,112],[s*78,384,153],[s*55,355,178],[0,334,196]]
    m.path(p.trim,chest,10)
    m.path(gold,chest.map(([x,y,z])=>[x+s*5,y+3,z+6]),3)
    for(let i=1;i<4;i++){
      const [x,y,z]=chest[i]
      m.ball(gold,x+5*s,y-6,z+7,7,11,7)
    }
  }
  m.ball(gold,0,331,199,21,24,7,0,0,14)
  m.ball(p.band,0,331,205,14,17,5,0,0,12)
  m.ball(lightGold,0,332,209,7,9,3)
  m.form(p.cloth,[[431,66,94,-55],[445,51,97,-55],[454,29,95,-55]],24)
  m.ball(leather,0,443,-45,72,22,82,0,0,16)
}

function rider(m,p){
  const {form,rod,path,ball}=m
  for(const s of sides){
    const knee=[s*112,387,31],ankle=[s*113,274,-8]
    sweep(m,p.skin,[[s*108,398,25,17],[...knee,19],[s*114,357,20,19],
      [s*114,334,9,17],[s*113,296,-4,11],[...ankle,10]],12)
    rod(gold,[s*113,300,-2],[s*113,290,-5],12)
    ball(p.skin,113*s,268,6,13,11,32,.06,0,10)
    ball(leather,113*s,260,6,14,5,34,.06,0,10)
    ball(leather,113*s,268,18,14,11,6)
    sweep(m,p.cloth,[[s*18,477,-53,36,42],[s*49,469,-31,39,43],
      [s*76,447,-8,34,38],[s*98,417,17,27,31],[s*108,402,25,25,27]],14)
    sweep(m,p.band,[[s*101,414,18,28,32],[s*110,401,26,26,29]],12)
    sweep(m,gold,[[s*108,404,25,27,30],[s*110,400,27,26,29]],12)
  }
  form(p.cloth,[[456,46,45,-47],[480,57,54,-44],[516,43,38,-39],[541,43,35,-34],
    [575,59,40,-27],[594,63,36,-24],[604,50,26,-22]],18)
  form(p.band,[[489,56,52,-42],[512,48,42,-38]],18)
  form(gold,[[502,53,48,-40],[509,50,44,-39]],18)
  form(p.skin,[[586,20,20,-19],[642,18,20,-16]],12)
  for(const s of sides){
    const hand=[s*40,537,75]
    sweep(m,p.skin,[[s*47,594,-26,15],[s*61,588,-21,23],[s*68,572,-15,21],
      [s*76,551,-9,18],[s*79,523,-2,14],[s*78,515,1,12]],12)
    rod(gold,[s*68,573,-15],[s*72,562,-12],22,21,12)
    ball(p.skin,s*78,516,2,14,14,14)
    sweep(m,p.skin,[[s*78,516,0,13],[s*71,519,20,17],[s*58,526,43,14],
      [s*45,532,63,10],[...hand,10]],10)
    rod(gold,[s*52,529,52],[s*44,534,65],14,12,10)
    ball(p.skin,...hand,12,14,13)
    ball(p.skin,s*32,544,74,6,8,8)
    path(leather,[[s*34,462,307],[s*54,448,267],[s*72,445,227],[s*83,453,185],
      [s*82,468,148],[s*75,491,114],[s*56,518,91],hand],2.7)
  }
  // Concentric bands of a broad faience collar, falling to a point at front.
  const row=(w,d,y,drop)=>Array.from({length:24},(_,i)=>{
    const a=tau*i/24
    return [w*sin(a),y-drop*Math.max(0,cos(a))**2,d*cos(a)-22]
  })
  const rings=[row(70,49,594,29),row(69,48,598,29),row(61,44,604,25),
    row(55,41,607,22),row(46,36,610,17),row(41,33,611,14),row(29,27,614,7),row(22,23,614,2)]
  const bands=[gold,p.trim,gold,p.band,lightGold,p.trim,gold]
  bands.forEach((c,i)=>m.loft(c,rings.slice(i,i+2),false))
  ball(gold,0,566,27,11,14,4)
  ball(p.band,0,566,30,7,10,3)
  // Brow, cheekbones, chin and nose.
  form(p.skin,[[621,11,12,0],[626,18,21,-4],[637,23,26,-8],[649,26,29,-11],
    [663,26,29,-12],[677,23,26,-14],[687,16,20,-15],[691,6,10,-16]],16)
  form(p.skin,[[639,4,4,17],[642,6,6,18],[653,3,4,16]],8)
  ball(p.shadow,0,633,17,8,1.7,1.7)
  for(const s of sides){
    ball(p.skin,s*26,646,-11,5,9,6)
    ball(gold,s*28,637,-9,3,5,3)
    ball(hair,s*11,651,15,6,2,2,0,s*.12)
    rod(hair,[s*6,656,17],[s*18,657,10],1.6,1.1)
  }
  // Ribbed wig, headband and a swept pair of dyed ostrich plumes.
  for(let i=-5;i<=5;i++){
    const a=i*.32,x=sin(a),z=-cos(a)
    sweep(m,hair,[[x*21,681,z*23-15,7],[x*29,664,z*30-16,8],
      [x*30,640,z*29-18,8],[x*35,614,z*32-22,7]],7)
    rod(gold,[x*34,621,z*31-21],[x*35,616,z*32-22],7,7,7)
  }
  form(p.band,[[661,32,35,-15],[675,34,37,-16],[688,30,33,-18],[698,21,23,-22],[701,8,10,-25]])
  form(gold,[[661,34,37,-15],[668,35,39,-15]])
  form(p.cloth,[[670,35,39,-16],[680,34,37,-17],[688,31,34,-18]])
  ball(gold,0,672,23,9,12,5)
  ball(p.band,0,672,27,5,8,3)
  for(const s of sides){
    sweep(m,s===1?p.band:p.trim,[[s*6,695,-31,4,4],[s*8,716,-45,9,13],
      [s*10,728,-72,10,15],[s*13,729,-104,8,12],[s*17,716,-135,6,9],
      [s*18,694,-151,1,2]],9)
    path(gold,[[s*10,699,-34],[s*17,713,-47],[s*20,729,-75],[s*21,728,-104],
      [s*22,714,-136]],1.6,5)
  }
}

function build(p){
  const parts=[], joints=[], legs=[]
  function joint(name,y,z,parent,x=0){
    const j={name,index:joints.length,pos:v(x,y,z),parent}
    joints.push(j)
    return j
  }
  const body=joint('Barrel',340,-173), neck=joint('Crest',425,109,body)
  const head=joint('Poll',564,230,neck), dock=joint('Tail',403,-238,body)
  const seat=joint('Rider',472,-40,body)
  function part(draw,skin){
    const m=sculpt()
    draw(m,p)
    const g=m.geometry(),{position,color}=g.attributes
    const indices=[],weights=[]
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      const [a,b=a,t=0,tint=1]=skin(x,y,z)
      indices.push(a.index,b.index,0,0)
      weights.push(1-t,t,0,0)
      color.setXYZ(i,color.getX(i)*tint,color.getY(i)*tint,color.getZ(i)*tint)
    }
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
    parts.push(g)
  }
  // Shaded underside and subtle dapples along the neck and croup.
  part(barrel,(x,y,z)=>{
    const tint=.57+.43*blend(y,227,384)+.06*sin(z*.14+y*.11)*cos(x*.13)
    return [body,neck,blend(y,408,540)*blend(z,0,100),tint]
  })
  part(face,()=>[head])
  part(tail,(x,y,z)=>[body,dock,blend(-z,225,287)])
  part(tack,()=>[body])
  part(rider,(x,y,z)=>z>87?[seat,head,blend(z,87,307)]:[body,seat,blend(y,450,494)])
  for(const front of [true,false])for(const s of sides){
    const x=s*(front?46:48)
    const upper=joint(front?'Shoulder':'Hip',340,front?110:-173,null,x)
    const lower=joint(front?'Carpus':'Hock',front?155:149,front?129:-216,upper,x)
    const hoof=joint('Pastern',52,front?119:-211,lower,x)
    const angle=(a,b)=>Math.atan2(b.pos.z-a.pos.z,a.pos.y-b.pos.y)
    const length=(a,b)=>a.pos.distanceTo(b.pos)
    legs.push({s,front,upper,lower,hoof,a:angle(upper,lower),b:angle(lower,hoof),
      u:length(upper,lower),l:length(lower,hoof)})
    part(m=>leg(m,p,s,front),(x,y)=>{
      const tint=.62+.38*blend(y,87,237)
      if(y>212)return [upper,body,blend(y,277,400)]
      if(y>89)return [lower,upper,blend(y,127,182),tint]
      return [hoof,lower,blend(y,42,69),tint]
    })
  }
  const geometry=mergeGeometries(parts)
  return {geometry,joints,legs,body,head,neck,dock,seat}
}

let serial=0
export function makeCavalry(code) {
  const p=code[0]==='w'?white:black
  if(!designs.has(p))designs.set(p,build(p))
  const {geometry,joints,body,neck,head,dock,seat,legs}=designs.get(p)
  const root=new T.Group(), mesh=new T.SkinnedMesh(geometry,finish)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.boundingSphere=new T.Sphere(v(0,425,0),620)
  const bones=joints.map(j=>{
    const bone=new T.Bone()
    bone.name=j.name
    bone.position.copy(j.pos)
    if(j.parent)bone.position.sub(j.parent.pos)
    return bone
  })
  const bone=j=>bones[j.index]
  for(const j of joints)(j.parent?bone(j.parent):mesh).add(bone(j))
  mesh.bind(new T.Skeleton(bones))
  const rig=new T.Group()
  rig.scale.setScalar(.001)
  rig.add(mesh)
  root.add(rig)
  root.name=code
  const offset=serial++*2.41

  // Solve the fetlock path against the ground, then fold the carpus or hock
  // to reach it. Opposite diagonal pairs strike together in a working trot.
  root.userData.pose=(time,walk=0,rear=0)=>{
    const t=time+offset, phase=time*16.7+offset, trot=walk*(1-rear)
    const breath=sin(t*2.4), bounce=cos(phase*2)
    const pitch=-.77*rear+.012*trot*sin(phase)
    const y=338-18*rear-trot*(14-5*bounce),z=-173-40*rear
    bone(body).position.set(0,y,z)
    bone(body).rotation.x=pitch
    bone(body).scale.x=1+.011*breath
    bone(neck).rotation.set(.025*breath+.105*rear+.042*trot*bounce,.045*sin(t*1.27),0)
    bone(head).rotation.set(.028*sin(2.3*t)+.13*rear+.045*trot*sin(2*phase),.069*sin(t*.93),0)
    bone(dock).rotation.set(.032*sin(t*2.6)+.25*trot+.55*rear,.1*sin(t*1.9),
      .145*sin(t*2.2)+.09*sin(t*3.7)+.1*trot*sin(phase))
    bone(dock).scale.y=1-.25*rear
    bone(seat).rotation.x=.53*rear+.09*trot+.022*breath
    bone(seat).position.y=seat.pos.y-body.pos.y+1.6*breath+5*trot*bounce
    for(const {s,front,upper,lower,hoof,a,b,u,l} of legs){
      const sign=front?1:-1, swing=sin(phase)*sign*s, lift=Math.max(0,cos(phase)*sign*s)
      const start=bone(upper).position
      const dz=upper.pos.z-body.pos.z
      start.y=y-sin(pitch)*dz
      start.z=z+cos(pitch)*dz
      const fold=front?rear:0
      const targetY=52+(front?70:53)*lift*trot+fold*(357+21*s+18*sin(t*9+s))
      const targetZ=hoof.pos.z+sign*s*14*(1-walk)*(1-rear)+70*swing*trot+fold*(40+30*s)
      const dy=start.y-targetY, forward=targetZ-start.z
      const d=T.MathUtils.clamp(Math.hypot(dy,forward),u-l+.001,u+l-.001)
      const axis=Math.atan2(forward,dy)
      const top=axis+sign*Math.acos((u*u+d*d-l*l)/(2*u*d))
      const bottom=axis-sign*Math.acos((l*l+d*d-u*u)/(2*l*d))
      bone(upper).rotation.x=a-top
      bone(lower).rotation.x=b-bottom-bone(upper).rotation.x
      bone(hoof).rotation.x=bottom-b+.88*lift*trot+fold*(1.24+.14*s)
    }
  }
  root.userData.pose(0)
  return root
}
