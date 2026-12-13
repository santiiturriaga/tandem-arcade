import * as T from 'three'
import {atelier,PI,tau,sides,surface,noise,path,oval} from '../mystery/world/noirKit.js'
import {cart,palm} from './lobbyProps.js'

const {sin,cos}=Math
const flat=[-PI/2,0,0],front=[PI/2,0,0]
const brass=0xe5ae61,glint=0xffdb94,bronze=0x975325,ebony=0x211720,walnut=0x74351f
const garnet=0x6b1d31,black=0x191721,pearl=0xffe6b9

// A bookmatched marquetry panel, with a rising sun behind the stepped towers.
function marquetry(k){
  return k.phong(surface(1024,768,(c,w,h)=>{
    const gold='#efbc77',wine='#481623'
    c.fillStyle=wine;c.fillRect(0,0,w,h)
    c.translate(512,384)
    for(const s of sides){
      c.save();c.scale(s,1)
      for(let i=0;i<21;i++){
        const a=(i-.5)*PI/24,b=a+.129
        path(c,[[0,80],[810*sin(a),80-810*cos(a)],[810*sin(b),80-810*cos(b)]],i%2?'#782c23':'#5e211e')
      }
      for(let i=0;i<850;i++){
        const x=k.rnd()*520,y=k.rnd()*768-384
        path(c,[[x,y],[x*1.23,y*1.23-18]],null,i%2?'#de82361c':'#160b0e2f',k.rnd()*3)
      }
      c.restore()
    }
    for(const [r,col] of [[279,gold],[273,wine],[261,'#c98742'],[249,wine],[237,gold]])oval(c,0,68,r,r,col)
    for(const s of sides){
      c.save();c.scale(s,1)
      for(let i=0;i<8;i++){
        const x=58*i,y=[-190,-36,118,67,160,112,43,89][i]
        for(let j=0;j<3;j++){
          const a=11+j*10
          c.fillStyle='#291a21';c.fillRect(x-a,y+j*29,2*a,600)
          c.fillStyle='#cc8545';c.fillRect(x-a,y+j*29,3,506)
        }
        c.fillRect(x-1,y-58,3,58)
        for(let n=-1;n<=1;n++)for(let j=0;j<19;j++)if(k.rnd()>.34)c.fillRect(x+n*13-2,y+68+18*j,5,10)
      }
      for(let j=0;j<5;j++){
        const y=j*23
        path(c,[[0,231+y],[104,218+y],[462,96+y],[462,105+y],[104,227+y],[0,240+y]],j%2?gold:'#af6231')
        const p=j*14
        path(c,[[0,-351+p],[402-p,-351+p],[402-p,-302+p],[472-p,-302+p],[472-p,315]],null,gold,3)
      }
      c.restore()
    }
    for(const [r,col] of [[116,gold],[109,wine],[99,gold],[96,wine]])oval(c,0,203,r,r,col)
    c.fillStyle=gold;c.font='bold 132px Georgia';c.textAlign='center';c.fillText('M',0,246)
    noise(c,w,h,k.rnd,22,true)
  }),36,0x583524)
}

function rearWall(k){
  const {box,rod,ring,cyl,plane,wood,gold,marble}=k
  box(0,1.54,0,3.06,3.08,.112,walnut,wood)
  for(const y of [.094,.762,.842,2.533,2.615,3.012])box(0,y,.078,3.023,.028,.048,brass,gold)
  for(const s of sides){
    box(1.211*s,1.689,.063,.499,1.658,.041,black,marble)
    for(const x of [.919,.962,1.404,1.456])box(x*s,1.684,.09,.023,1.679,.036,brass,gold)
    for(let j=-2;j<=2;j++){
      const x=s*(1.187+j*.068),d=.198+.094*Math.abs(j)
      rod([x,.86+d,.089],[x,2.51-d,.089],.013,bronze,gold)
      for(const v of sides)rod([x,1.685+v*(.825-d),.091],[s*1.187,1.685+v*.809,.091],.009,glint,gold)
    }
  }
  box(0,1.687,.073,1.819,1.646,.055,ebony,wood)
  plane(0,1.687,.104,1.75,1.475,0xffffff,marquetry(k))
  for(const s of sides){
    box(.88*s,1.687,.116,.026,1.53,.037,glint,gold)
    box(0,1.687+.755*s,.116,1.786,.025,.037,glint,gold)
  }
  for(let i=-2;i<=2;i++){
    box(.539*i,.44,.068,.494,.515,.043,ebony,wood)
    box(.539*i,.44,.093,.449,.472,.033,walnut,wood)
  }
  for(const x of [-1.22,-.59,.59,1.22]){
    cyl(x,.911,.119,.077,.055,bronze,gold,16,.071,front)
    ring(x,.911,.149,.057,.009,glint,gold)
    rod([x,.91,.145],[x,.967,.211],.029,brass,gold,12)
    rod([x-.034,.967,.211],[x+.034,.967,.211],.052,bronze,gold,16)
    for(const s of sides)rod([x+s*.019,.967,.211],[x+s*.029,.967,.211],.053,glint,gold,16)
  }
  rod([-1.4,.967,.211],[1.4,.967,.211],.038,brass,gold,20)
  for(const s of sides)k.ball(s*1.399,.967,.211,.048,.048,.048,glint,gold,12)
}

function marbleTiles(k){
  return k.phong(surface(768,768,(c,w,h)=>{
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const dark=(i+j)%2
      c.save();c.translate(i*192,j*192)
      c.beginPath();c.rect(0,0,192,192);c.clip()
      c.fillStyle=dark?'#24222b':'#e2d6bf';c.fillRect(0,0,192,192)
      for(let n=0;n<20;n++){
        const points=[]
        let x=k.rnd()*344-106
        for(let y=0;y<=195;y+=5){
          x+=k.rnd()*13-4;points.push([x,y])
        }
        path(c,points,null,dark?'#aaa1b314':'#81675813',k.rnd()*13)
        path(c,points,null,dark?'#ded1bc40':'#81675834',k.rnd()*2)
      }
      c.strokeStyle='#130f17';c.lineWidth=2;c.strokeRect(0,0,192,192)
      c.strokeStyle='#ffebc761';c.lineWidth=1;c.strokeRect(2,2,188,188)
      for(const a of sides)for(const b of sides){
        const x=96+a*96,y=96+b*96
        path(c,[[x,y],[x-a*12,y],[x,y-b*12]],'#c29a5c')
      }
      c.restore()
    }
    noise(c,w,h,k.rnd,13)
  },true),57,0x857064)
}

function torch(k,x,y,z){
  const {box,cyl,ball,gold,basic,halo,pool}=k
  box(x,y-.094,z,.186,.776,.071,bronze,gold)
  box(x,y-.094,z+.037,.138,.732,.023,black,k.marble)
  for(const s of sides)box(x+s*.071,y-.094,z+.061,.012,.723,.023,glint,gold)
  box(x,y-.247,z+.088,.088,.09,.213,brass,gold)
  for(let i=-2;i<=2;i++){
    const a=x+i*.052,b=z+.192-i*i*.011,h=.55-.059*Math.abs(i)
    cyl(a,y-.178+h/2,b,.03,h,i%2?pearl:0xfff6dc,basic,10)
    ball(a,y-.178+h,b,.03,.036,.03,pearl,basic)
    cyl(a,y-.203,b,.035,.072,brass,gold,10)
  }
  for(const [v,r,h] of [[-.234,.151,.042],[-.282,.113,.061],[-.332,.071,.041],[-.393,.032,.093]])
    cyl(x,y+v,z+.171,r*.77,h,brass,gold,12,r)
  halo(x,y+.082,z+.239,1.53,2.182,0xffb85a,.55)
  pool(x,y+.05,z+.299,1.78,0xffb15b,2.84)
}

// The dial and lintel are fixed to the landing, clear of both door pockets.
function portal(k){
  const {box,cyl,plane,ring,rod,at,marble,wood,gold,basic,pool}=k
  const dial=k.unlit(surface(768,384,(c,w,h)=>{
    c.fillStyle='#1b1418';c.fillRect(0,0,w,h)
    for(const [r,col] of [[370,'#efbf7b'],[360,'#392121'],[349,'#ffdda0'],[230,'#733320'],[220,'#22131b']])oval(c,384,376,r,r,col)
    c.translate(384,376)
    for(let i=0;i<=60;i++){
      c.save();c.rotate((i-30)*.045)
      c.fillStyle='#351720';c.fillRect(-2,-251,4,i%10?10:21)
      if(i%10===0){
        c.font='bold 73px Georgia';c.textAlign='center';c.fillText(i?i/10+1:'L',0,-268)
      }
      c.restore()
    }
    c.fillStyle='#ffdb9c';c.font='bold 35px Georgia';c.textAlign='center';c.fillText('M E R I D I A N',0,-88)
    noise(c,w,h,k.rnd,12)
  }))
  box(0,3.16,.195,1.84,1.72,.17,garnet,wood)
  for(const s of sides){
    box(s*3.47,2,.195,5.1,4,.17,garnet,wood)
    box(1.117*s,1.572,.301,.405,3.144,.076,black,marble)
    for(let i=0;i<5;i++){
      const x=.944+i*.068
      box(x*s,1.163,.253,.063,2.326,.278-i*.017,i%2?bronze:brass,gold)
      box((x-.016)*s,1.163,.394-.0085*i,.009,2.326,.009,glint,gold)
    }
    for(const [y,h,w,c] of [[.105,.21,.371,black],[.227,.036,.368,brass],[2.281,.039,.371,brass],[2.324,.04,.403,bronze]])
      box(1.103*s,y,.304,w,h,.211,c,c===black?marble:gold)
    for(let i=0;i<6;i++){
      const w=.67-i*.078
      box(s*(.479+w/2),2.476+i*.075,.359,w,.026,.054,i%2?bronze:brass,gold)
    }
    box(s*1.639,1.566,.317,.603,3.13,.108,0x311c26,marble)
    box(s*1.639,1.512,.375,.469,2.472,.019,garnet,wood)
    for(const t of sides)for(const d of [.226,.271])box(s*1.639+t*d,1.531,.397,.016,2.534,.031,brass,gold)
    torch(k,1.639*s,1.952,.406)
    for(const [y,h,w,c] of [[.132,.26,.712,black],[.281,.041,.691,brass],[2.811,.073,.671,brass],[2.937,.182,.709,black],[3.056,.053,.772,brass]])
      box(1.639*s,y,.363,w,h,.203,c,c===black?marble:gold)
    for(let j=0;j<3;j++){
      const x=s*(2.641+j*1.28)
      box(x,1.997,.291,1.218,3.934,.02,0x932b3e,wood)
      for(const t of sides){
        box(x+t*.548,1.996,.315,.024,3.12,.042,brass,gold)
        box(x,1.996+t*1.561,.315,1.119,.024,.042,brass,gold)
      }
      for(const y of [.195,.904,3.098,3.242])box(x,y,.349,1.28,.039,.113,brass,gold)
    }
    at(s*2.669,0,1.01,.3*s,()=>palm(k))
  }
  box(0,2.656,.29,2.62,.728,.099,black,marble)
  for(const [y,w,h,d,c] of [[2.329,2.659,.057,.239,brass],[2.381,2.513,.042,.192,bronze],[2.417,2.41,.025,.161,glint],[2.965,2.54,.038,.221,brass],[3.023,2.674,.082,.31,black],[3.077,2.752,.039,.339,brass]])
    box(0,y,.313,w,h,d,c,c===black?marble:gold)
  plane(0,2.684,.351,.97,.485,0xffffff,dial)
  ring(0,2.447,.374,.472,.019,brass,gold,null,PI,48)
  rod([0,2.447,.392],[-.314,2.517,.392],.026,0xc33121,basic,6,.004)
  cyl(0,2.447,.395,.059,.058,glint,gold,20,.047,front)
  box(0,0,.219,1.827,.012,.344,black,marble)
  for(let i=0;i<4;i++)box(0,.008,.143+i*.067,1.827,.014,.052,i%2?bronze:brass,gold)
  const x=-1.64
  box(x,1.154,.412,.209,.466,.073,brass,gold)
  box(x,1.154,.452,.182,.443,.021,black,marble)
  for(const s of sides){
    const y=1.154+s*.094
    ring(x,y,.474,.062,.009,brass,gold,null,tau,20)
    cyl(x,y,.48,.049,.034,s>0?pearl:bronze,s>0?basic:gold,16,.042,front)
    for(const t of sides)rod([x,y+.018*s,.501],[x+.024*t,y-.013*s,.501],.005,black,k.matte)
  }
  pool(0,2.699,.623,2.257,0xffc482,2.29)
  k.light(.121,2.387,1.78,0xffdcac,4.71,4.13)
}

function gallery(k){
  const {at,box,plane,cyl,ring,wood,gold,marble,basic,halo,pool}=k
  const name=k.unlit(surface(1024,192,(c,w,h)=>{
    c.fillStyle='#24121e';c.fillRect(0,0,w,h)
    c.strokeStyle=c.fillStyle='#ffdd9f';c.lineWidth=3
    for(const d of [5,12])c.strokeRect(d,d,w-2*d,h-2*d)
    c.font='bold 31px Georgia';c.textAlign='center';c.fillText('H   O   T   E   L',512,59)
    c.font='95px Georgia';c.fillText('M E R I D I A N',512,149)
    for(const s of sides)for(let j=0;j<3;j++)c.fillRect(512+s*126,39+j*8,s*(237-j*52),2)
    noise(c,w,h,k.rnd,12)
  }))
  box(0,2,-8.11,12,4,.22,garnet,wood)
  for(const s of sides){
    box(6*s,2,-4,.15,4,8,0x441d29,wood)
    for(let i=0;i<5;i++){
      const x=s*(.61+1.18*i)
      box(x,2,-7.971,1.025,3.68,.085,0x351925,marble)
      for(const t of sides)box(x+t*.501,2,-7.923,.02,3.69,.034,brass,gold)
    }
    torch(k,s*2.095,2.197,-7.913)
    at(2.738*s,0,-6.91,.4*s,()=>palm(k))
    for(const z of [-3.4,-6.61])at(5.536*s,0,z,-s*PI/2,()=>torch(k,0,2,.091))
    for(const y of [.175,.922,3.03,3.249,3.798])box(5.873*s,y,-4,.117,.053,8,brass,gold)
    for(const x of [3.443,5.392]){
      box(s*x,2,-6,.539,4,.647,black,marble)
      for(let i=-3;i<=3;i++)box(s*x+i*.067,2,-5.651,.025,3.66,.061,brass,gold)
      for(const y of [.148,.366,3.575,3.74])box(s*x,y,-6,.69,.081,.781,brass,gold)
    }
  }
  for(const y of [.175,.922,3.03,3.249,3.798])box(0,y,-7.873,12,.053,.165,brass,gold)
  box(0,1.962,-7.832,3.621,.798,.203,ebony,wood)
  plane(0,1.962,-7.72,3.498,.656,0xffffff,name)
  for(const s of sides)box(0,1.962+s*.392,-7.716,3.719,.038,.048,brass,gold)
  at(-1.764,0,-5.234,.421,()=>cart(k))
  pool(0,1.48,-6,4.68,0xffcb87,1.86)

  plane(0,-.001,-4.048,12,7.904,0xffffff,marbleTiles(k),flat,6,3.952,54,38)
  pool(0,.308,-1.61,3.085,0xffd59f,1.23)
  for(const s of sides){
    for(const d of [1.244,1.497]){
      box(s*d,.003,-4,.064,.007,7.408,black,marble)
      box(s*d,.008,-4,.017,.006,7.408,brass,gold)
    }
  }
  box(0,4.02,-4,12,.05,8,0x9b6a53,marble)
  for(let i=-2;i<=2;i++)for(const z of [-1.38,-4,-6.62]){
    const x=i*2.39
    for(const s of sides){
      for(const [d,y,w,c] of [[1.136,3.864,.119,black],[1.064,3.892,.028,brass],[.993,3.934,.041,0xffc780]]){
        const m=c===black?marble:c===brass?gold:basic
        box(x+d*s,y,z,w,.107,d*2+.23+w,c,m)
        box(x,y,z+(d+.115)*s,2*d-w,.107,w,c,m)
      }
    }
  }
  // Tiered opaline prisms hang between the viewer and the far gallery.
  cyl(0,3.816,-4.61,.04,.363,brass,gold)
  for(let i=0;i<3;i++){
    const r=.723-i*.204,y=3.49-i*.231
    cyl(0,y,-4.61,r,.246,pearl,basic,32)
    for(const t of sides)ring(0,y+t*.115,-4.61,r,.025,brass,gold,flat,tau,36)
    for(let j=0;j<28;j++){
      const a=tau*j/28
      box(r*cos(a),y,-4.61+r*sin(a),.035,.267,.033,brass,gold,[0,-a,0])
    }
  }
  halo(0,3.21,-4.61,4.2,3.86,0xffbd64,.52)
  pool(0,3.413,-4.61,4.461,0xffba70,3.28)
}

export function buildLiftFoyer(car){
  const foyer=new T.Group(),k=atelier(foyer,193801)
  k.at(0,0,3.06,PI,()=>rearWall(k))
  k.finish()
  car.add(...foyer.children.slice())
  k.velvet=k.phong(null,12,0x151012,{side:T.DoubleSide})
  k.at(0,0,0,PI,()=>portal(k))
  gallery(k)
  k.finish()
  // The foyer and street are separate sets seen through two adjacent
  // openings. Once inside, clip the off-camera extension of the foyer along
  // the jamb, so its reverse wall cannot cover the view out of the glass.
  const masked=new Set()
  for(const part of foyer.children){
    const material=part.material
    if(!material||masked.has(material))continue
    masked.add(material)
    const patch=material.onBeforeCompile
    const cache=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>cache+'-foyer'
    material.onBeforeCompile=function(shader,renderer){
      patch.call(this,shader,renderer)
      shader.vertexShader='varying float galleryEdge;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        galleryEdge=cameraPosition.z>modelMatrix[3].z?position.x+1.62-.53*min(0.,position.z):1.;
      `)
      shader.fragmentShader='varying float galleryEdge;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(galleryEdge<0.)discard;
      `)
    }
  }
  car.add(foyer)
  return foyer
}
