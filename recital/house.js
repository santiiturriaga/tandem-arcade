import * as T from 'three'
import {atelier,PI,tau,sides,surface,landscape,pictureFrame,noise,radial,path} from '../mystery/world/noirKit.js'
import {finishes,curtain,playbills,stormCoast} from './houseKit.js'

const {sin,cos}=Math
const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const brass=0xd19a50,pale=0xffdc99,bronze=0x8f572e,walnut=0x814629,oak=0x995733,rose=0x552a1d,ebony=0x2b1715
const black=0x15181c,ivory=0xffe9be,blue=0x23474a,ruby=0x812134
const names=['ARCHIVE','RECITAL HALL','RADIO BOOTH','GREEN ROOM','RECEPTION','WORKSHOP']
const paints=[0x607c7a,0x436570,0x52666f,0x537668,0x41797a,0x7e7264]

function chandelier(k,id){
  const {cyl,ring,rod,ball,gold,basic,halo,pool}=k
  const scale=id===1||id===4?1:.76
  const y=4.03
  cyl(0,4.81,0,.42,.1,bronze,gold,36,.52)
  cyl(0,4.55,0,.044,.58,brass,gold)
  for(const [h,r] of [[.52,.11],[.36,.17],[.24,.11],[.14,.22]])cyl(0,y+h,0,r,.12,brass,gold,12,r*.78)
  for(let j=0;j<3;j++){
    const r=(.77-j*.225)*scale,ht=y-j*.215,n=24-j*6
    cyl(0,ht-.12,0,r,.26,0xffdb94,basic,n,r)
    for(const dy of [-.245,.015])ring(0,ht+dy,0,r,.027,brass,gold,flat,tau,n)
    for(let i=0;i<n;i++){
      const a=tau*i/n,x=r*cos(a),z=r*sin(a)
      rod([x,ht+.014,z],[x,ht-.245,z],.014,bronze,gold,5)
      if(j===0&&i%3===0){
        rod([x,ht,z],[0,4.51,0],.015,brass,gold)
        ball(x,ht-.26,z,.038,.08,.038,pale,gold,6)
      }
    }
  }
  ball(0,y-.69,0,.21,.103,.21,0xffebbc,basic,16)
  cyl(0,y-.8,0,.041,.18,brass,gold,10,.097)
  halo(0,y-.38,0,4.8,3.7,0xffbc60,.48)
  pool(0,3.6,0,4.9,0xffb458,2.2)
  pool(0,1.25,0,4.65,0xffc286,1.93)
}

function wardrobe(k){
  const {box,ball,cyl,wood,gold,shade,rod,ring}=k
  shade(0,.02,3.4,2.35)
  k.contact(0,0,2.38,1.63)
  for(const s of sides)for(const t of sides)cyl(.8*s,.105,.45*t,.08,.21,ebony,wood,8,.115)
  box(0,1.34,0,1.84,2.35,1.06,rose,wood)
  for(const [h,w,d,a,c] of [[.2,1.95,1.19,.13,ebony],[.3,1.91,1.15,.065,oak],[2.52,1.93,1.19,.13,walnut],[2.58,1.98,1.21,.055,brass],[2.65,2.02,1.22,.1,ebony],[2.71,1.9,1.13,.045,oak]])
    box(0,h,0,w,a,d,c,c===brass?gold:wood)
  for(const s of sides){
    const x=s*.437
    box(x,1.394,.542,.846,2.101,.07,walnut,wood)
    box(x,1.67,.583,.68,1.33,.021,black)
    for(let i=0;i<17;i++)box(x,1.059+.074*i,.601,.68,.06,.048,i%2?rose:0x6b3925,wood,[-.43,0,0])
    for(const y of [.459,.89,.996,2.34])box(x,y,.604,.73,.04,.045,oak,wood)
    for(const t of sides)box(x+t*.353,1.407,.604,.037,1.906,.042,oak,wood)
    box(x,.673,.581,.638,.347,.034,rose,wood)
    box(s*.097,1.158,.616,.072,.298,.029,bronze,gold)
    ring(s*.097,1.158,.65,.035,.01,pale,gold,null,tau,14)
    ball(s*.097,1.167,.649,.034,.034,.049,brass,gold)
    for(const y of [.62,1.34,2.23])box(s*.843,y,.602,.05,.134,.031,bronze,gold)
    for(const t of sides)rod([s*.437,.538,.614],[s*.437+t*.21,.673,.614],.008,brass,gold)
  }
}

function doorway(k,label,closed){
  const {box,plane,wood,gold,rod,sign,ring,cyl,pool}=k
  // Fluted jambs and a stepped lintel around a clear 3.2 m passage.
  for(const s of sides){
    const x=s*1.802
    box(x,1.593,.135,.404,3.185,.25,rose,wood)
    box(x,1.58,.265,.287,3.1,.042,walnut,wood)
    for(let i=-2;i<=2;i++)box(x+.05*i,1.639,.303,.025,2.623,.037,i%2?oak:bronze,i%2?wood:gold)
    for(const [y,w,h,c] of [[.15,.468,.30,ebony],[.32,.44,.065,brass],[2.961,.444,.058,brass],[3.052,.449,.126,walnut],[3.173,.487,.103,bronze]])
      box(x,y,.175,w,h,.334,c,c===brass?gold:wood)
    box(s*1.606,1.582,.235,.027,3.164,.069,brass,gold)
  }
  for(const [h,w,d,c] of [[3.177,4.16,.11,rose],[3.247,4.28,.045,brass],[3.473,4.02,.401,ebony],[3.706,4.19,.085,walnut],[3.783,4.33,.068,brass],[3.848,4.42,.09,ebony]])
    box(0,h,.16,w,d,.307,c,c===brass?gold:wood)
  plane(0,3.469,.324,2.514,.361,0xffffff,sign(label,7))
  for(const s of sides)for(let j=-1;j<=1;j++){
    const x=s*(1.528+.151*j)
    box(x,3.47,.334,.105,.105,.025,j?bronze:brass,gold,[0,0,PI*.25])
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const w=1.419-i*.289
    box(s*(.294+w/2),4.093-i*.052,.107,w,.015,.017,brass,gold)
  }
  ring(0,4.069,.126,.196,.015,brass,gold,null,tau,24)
  for(let j=-3;j<=3;j++){
    const a=j*.318
    rod([0,3.941,.123],[.168*sin(a),4.068+.164*cos(a),.123],.008,brass,gold,4)
  }
  pool(0,3.31,.51,2.85,0xffbd6b,2.55)
  if(!closed)return
  for(const s of sides){
    const x=.799*s
    box(x,1.559,.063,1.584,3.123,.132,rose,wood)
    for(const y of [.28,1.121,2.91])box(x,y,.166,1.416,.086,.135,oak,wood)
    for(const z of sides)box(x+.68*z,1.558,.175,.078,2.712,.125,walnut,wood)
    box(x,.687,.167,1.202,.629,.11,walnut,wood)
    box(x,2.015,.147,1.246,1.685,.07,blue)
    plane(x,2.017,.188,1.248,1.681,0xa2becf,s<0?k.pane:k.storm)
    plane(x,2.017,.192,1.248,1.681,0xc2eaff,k.rain)
    for(let n=-2;n<=2;n++){
      const m=n*.253
      box(x+m,2.017,.211,.021,1.68,.034,brass,gold)
      for(const t of sides)rod([x+m,1.851,.217],[x+t*.577,2.8,.217],.012,brass,gold)
    }
    box(s*.225,1.161,.236,.145,.574,.064,bronze,gold)
    for(const y of [1.01,1.3])cyl(s*.225,y,.314,.046,.152,brass,gold,12,.031,front)
    cyl(s*.225,1.155,.38,.028,.313,pale,gold)
  }
  box(0,.016,0,3.24,.032,.45,bronze,gold)
}

function sconce(k,x){
  const {at,box,cyl,gold,basic,halo,pool}=k
  at(x,2.377,.169,0,()=>{
    box(0,0,0,.159,.637,.077,bronze,gold)
    box(0,-.156,.159,.062,.051,.366,brass,gold)
    cyl(0,-.134,.286,.043,.141,brass,gold,10,.174)
    cyl(0,.127,.286,.111,.415,0xffdc99,basic,10,.171)
    for(const y of [-.07,.306,.347])cyl(0,y,.286,y<0?.139:.174,.025,brass,gold)
    halo(0,.123,.291,1.659,2.157,0xffa641,.6)
    pool(0,.139,.397,2.42,0xffac5d,5.29)
  })
}

function moonWindow(k){
  const {add,matrix,pane,rain,ring,rod,box,cyl,wood,gold,halo,pool}=k
  const y=2.683
  add(new T.CircleGeometry(1.588,64),matrix(0,y,.159,1,1,1),0xffffff,pane)
  add(new T.CircleGeometry(1.58,64),matrix(0,y,.168,1,1,1),0xffffff,rain,2,2)
  for(const [r,w,z,c] of [[1.652,.11,.182,rose],[1.727,.032,.241,brass],[1.54,.048,.252,brass],[1.438,.018,.247,ebony],[.509,.036,.266,bronze],[.446,.015,.264,brass]])
    ring(0,y,z,r,w,c,c===rose||c===ebony?wood:gold,null,tau,72,7)
  for(let j=0;j<24;j++){
    const a=j*tau/24,d=a+PI/24
    const p=(angle,r)=>[r*cos(angle),y+r*sin(angle),.234]
    rod(p(a,.5),p(a,1.55),j%3?.014:.026,ebony,wood)
    for(const t of sides)rod(p(d,1.16),p(d+t*PI/24,1.47),.011,brass,gold)
  }
  halo(0,y,.175,5.18,5.18,0x83cfff,.17)
  pool(0,y,1.3,5.4,0x77bce9,3.54)
  for(const s of sides){
    for(let j=0;j<11;j++){
      const x=s*(1.89+j*.219),h=1.28+.094*j+.45*cos(j*.516)
      cyl(x,1.31+h*.5,.26,.097,h,0xad7e4b,gold,10)
      box(x,1.72,.353,.112,.119,.016,ebony)
      for(const dy of [-.019,-.081])cyl(x,1.31+h+dy,.26,.108,.024,pale,gold)
    }
    curtain(k,s*3.25,.456,s,1.58,4.46,.112,ruby)
  }
}

function windowBay(k,left){
  const {plane,box,gold,wood,pane,rain,pool,marble}=k
  box(0,2.55,.111,2.832,3.43,.171,ebony,wood)
  plane(0,2.528,.203,2.51,3.128,0xc1dae5,left?pane:k.storm)
  plane(0,2.528,.209,2.51,3.128,0xffffff,rain,undefined,1.35,1.58)
  for(let j=-2;j<=2;j++)box(j*.63,2.54,.235,j%2?.035:.078,3.24,.075,rose,wood)
  for(const y of [.99,1.875,2.757,3.575,4.077])box(0,y,.235,2.62,.065,.079,rose,wood)
  for(const s of sides){
    box(s*1.321,2.53,.232,.03,3.29,.083,brass,gold)
    curtain(k,s*.909,.376,s,.763,4.271,.234,0x742338)
  }
  box(0,.912,.225,2.923,.127,.446,0xc8ac84,marble)
  pool(0,2.7,1.1,4.83,0x79bcff,2.8)
}

function wall(k,length,id,neighbor,style){
  const {at,box,plane,wood,gold,paper,art}=k
  const open=neighbor>=0
  const span=open?(length-3.2)/2:length
  const slices=open?[-length/2+span/2,length/2-span/2]:[0]
  for(const x of slices){
    box(x,2.445,.012,span,4.89,.12,0x4a3328,wood)
    plane(x,2.872,.078,span,3.462,paints[id],paper,null,span*1.5,3.462,Math.ceil(span*3),12)
    box(x,.651,.087,span,1.247,.068,rose,wood)
    const n=Math.round(span/.867),d=span/n
    for(let j=0;j<n;j++){
      const px=x-span/2+(j+.5)*d
      box(px,.662,.13,d-.093,.851,.055,walnut,wood)
      box(px,.662,.163,d-.167,.755,.037,0x603123,wood)
      box(px,.662,.185,d-.234,.674,.026,0x74412b,wood)
    }
    for(const [y,h,w,c] of [[.069,.138,.224,ebony],[.151,.041,.204,oak],[1.125,.106,.209,walnut],[1.21,.072,.244,ebony],[1.259,.027,.218,brass]])
      box(x,y,w*.5,span,h,w,c,c===brass?gold:wood)
  }
  if(open){
    box(0,4.007,.006,3.201,1.792,.14,rose,wood)
    plane(0,4.21,.078,3.2,.74,paints[id],paper,null,4.8,.74,9,3)
  }
  for(const [y,h,w,c] of [[4.374,.026,.172,brass],[4.483,.129,.223,rose],[4.582,.058,.318,brass],[4.692,.167,.438,walnut],[4.804,.105,.662,ebony]])
    box(0,y,w*.5,length,h,w,c,c===brass?gold:wood)
  if(open||style==='exit'){
    doorway(k,open?names[neighbor]:'H A R R O W   •   E X I T',!open)
    for(const s of sides){
      const short=length===10
      sconce(k,s*(short?2.402:2.572))
      if((s===1&&style==='cabinet')||(s===-1&&(style==='south'||style==='exit')))continue
      const px=s*(short?3.635:4.189)
      if(style==='exit'||id===4||id===1||id===3){
        const poster=short||(id===3&&s===1)
        if(poster){
          const index=(id+(style==='cabinet'?2:0)+(s>0?1:0))%4
          at(px,2.662,.079,0,()=>pictureFrame(k,1.003,1.5,k.bills[index],0xb58043))
        }else at(px,2.463,.079,0,()=>pictureFrame(k,1.57,1.15,art[(id+(s>0?1:0))%2]))
        if(id!==1&&!short)at(px,0,.057,0,()=>bench(k,2.24))
      }else at(px,0,.064,0,()=>shelf(k,id,short?1.738:2.149))
    }
  }else if(style==='moon')moonWindow(k)
  else{
    const side=length===10
    for(const s of sides){
      at(s*(side?2.476:3.368),0,0,0,()=>windowBay(k,s<0))
      if(!side)sconce(k,1.562*s)
    }
    if(!side)at(0,2.984,.088,0,()=>pictureFrame(k,1.055,1.569,k.bills[id%4]))
    else at(0,0,.058,0,()=>shelf(k,id,1.651))
  }
}

function bench(k,w){
  const {box,ball,wood,velvet,shade,gold}=k
  shade(0,.354,w*1.5,1.245)
  k.contact(0,.243,w*1.26,1.247)
  box(0,.301,.312,w,.147,.541,rose,wood)
  box(0,.453,.326,w-.175,.178,.518,ruby,velvet)
  box(0,.684,.21,w-.158,.59,.153,0x6c2032,velvet,[-.147,0,0])
  for(const s of sides) {
    box(s*(w/2-.064),.331,.322,.104,.652,.508,walnut,wood)
    box(s*(w/2-.064),.69,.334,.123,.08,.573,oak,wood)
  }
  for(let i=-3;i<=3;i++)ball(i*.228,.79,.293,.017,.017,.017,brass,gold,6)
}

function shelf(k,id,w){
  const {box,wood,gold,rnd,choose,shade}=k
  shade(0,.24,w*1.56,1.257)
  k.contact(0,.26,w*1.27,1.211)
  box(0,1.333,.213,w,2.658,.41,ebony,wood)
  for(const s of sides)box(s*(w-.091)/2,1.38,.287,.109,2.57,.515,walnut,wood)
  for(let i=0;i<=5;i++){
    const y=.318+i*.458
    box(0,y,.305,w+.055,.067,.557,walnut,wood)
    if(i===5)break
    if((id===0||id===3)&&rnd()>.18){
      for(let x=-w/2+.13;x<w/2-.158;){
        const thick=.051+rnd()*.061,h=.188+rnd()*.182
        box(x+thick/2,y+.04+h/2,.413,thick-.005,h,.254,choose([0x88453d,0x473639,0x2a5150,0x846143,0x344556,0x93442d,0xc7975e]),wood)
        if(rnd()>.25)box(x+thick/2,y+.098,.542,thick*.891,.013,.008,brass,gold)
        x+=thick
      }
    }else{
      for(const s of sides){
        const x=s*(w-.222)/4
        box(x,y+.212,.36,(w-.254)/2,.321,.412,choose([0x806d50,0x50584d,0x634733]),wood)
        box(x,y+.226,.574,.277,.11,.028,bronze,gold)
        box(x,y+.226,.59,.212,.067,.011,ivory)
      }
    }
  }
  box(0,2.71,.295,w+.135,.145,.591,rose,wood)
}

function desk(k,w=2.36,h=.88,d=1.035){
  const {box,wood,gold,shade,rod}=k
  shade(0,.067,w*1.641,d*2.15,.023)
  k.contact(0,-.32,w*1.24,d*1.87)
  for(const s of sides)k.contact(s*(w/2-.334),0,.823,d*1.217)
  for(const s of sides){
    const x=s*(w/2-.334)
    box(x,h*.492,0,.529,h*.876,d-.138,rose,wood)
    box(x,.079,0,.575,.105,d-.089,ebony,wood)
    for(let i=0;i<3;i++){
      const y=.131+(h-.266)*(i+.5)/3
      box(x,y,d/2-.043,.437,(h-.29)/3,.092,walnut,wood)
      box(x,y,d/2+.008,.359,(h-.447)/3,.029,oak,wood)
      rod([x-.056,y,d/2+.066],[x+.056,y,d/2+.066],.014,brass,gold)
      for(const t of sides)rod([x+t*.05,y,d/2+.025],[x+t*.05,y,d/2+.066],.012,brass,gold)
    }
  }
  box(0,h-.236,-d*.35,w-.34,.336,.077,rose,wood)
  box(0,h-.119,0,w-.083,.104,d-.075,ebony,wood)
  box(0,h-.069,0,w+.013,.021,d+.013,brass,gold)
  box(0,h-.029,0,w,.058,d,walnut,wood)
}

function lamp(k,x,y,z){
  const {cyl,rod,ball,basic,gold,halo,pool}=k
  cyl(x,y+.024,z,.126,.047,bronze,gold,20,.101)
  cyl(x,y+.109,z,.048,.149,brass,gold,12,.022)
  rod([x,y+.11,z],[x,y+.415,z],.017,brass,gold)
  for(const s of sides){
    rod([x,y+.395,z],[x+s*.192,y+.452,z],.013,brass,gold)
    ball(x+s*.159,y+.48,z,.035,.043,.044,brass,gold)
  }
  const enamel=k.phong(null,74,0x98cfbd,{emissive:0x144435})
  k.enamel=enamel
  cyl(x,y+.466,z,.094,.307,0x236952,enamel,28,.094,[0,0,half])
  for(const s of sides){
    cyl(x+s*.153,y+.466,z,.094,.009,bronze,gold,20,.094,[0,0,half])
    cyl(x+s*.159,y+.466,z,.069,.012,0x255943,enamel,20,.068,[0,0,half])
    ball(x+s*.172,y+.466,z,.017,.017,.017,bronze,gold)
  }
  for(let j=0;j<14;j++)ball(x+.116,y+.381-j*.012,z+.036,.005,.007,.005,brass,gold,5)
  ball(x+.116,y+.213,z+.036,.013,.016,.013,brass,gold,8)
  for(const h of [.047,.144,.325,.376])cyl(x,y+h,z,.031,.013,bronze,gold,14)
  k.shade(x,z,.484,.345,y+.005)
  cyl(x,y+.41,z,.057,.29,0xffdf8a,basic,12,.057,[0,0,half])
  halo(x,y+.36,z,.9,.57,0xffb657,.29)
  pool(x,y+.33,z,1.65,0xffd395,1.349)
}

function register(k){
  desk(k,2.753,.91,1.137)
  const {at,box,plane,wood,rod,sign,gold,cyl,ring}=k
  box(0,.919,.028,1.504,.017,.815,0x243c33)
  for(const t of sides) {
    box(t*.733,.931,.028,.006,.005,.786,brass,gold)
    box(0,.931,.028+t*.386,1.471,.005,.006,brass,gold)
  }
  lamp(k,-1.017,.911,-.074)
  k.shade(.942,-.067,.776,.449,.915)
  box(.942,.951,-.067,.374,.081,.288,ebony,wood)
  for(const s of sides){
    cyl(.942+s*.102,1.009,-.095,.068,.024,brass,gold)
    cyl(.942+s*.102,1.07,-.095,.056,.105,black,gold,8,.041)
    cyl(.942+s*.102,1.138,-.095,.044,.039,brass,gold,8)
    rod([.942+s*.102,1.15,-.095],[.942+s*.191,1.371,-.154],.007,black)
  }
  const ledger=k.phong(surface(512,640,(c,w,h)=>{
    c.fillStyle='#c7b595';c.fillRect(0,0,w,h)
    c.fillStyle='#4d372b';c.font='italic 36px Georgia';c.textAlign='center';c.fillText('Admissions',256,64)
    c.fillRect(42,81,w-84,1)
    for(let j=0;j<16;j++){
      const y=127+j*30
      c.fillStyle='#53422c';c.fillRect(38,y,w-76,1)
      if(j>12)continue
      for(let m=0;m<2;m++){
        const xx=51+260*m,n=13+Math.floor(k.rnd()*15)
        const p=[]
        for(let i=0;i<n;i++)p.push([xx+i*(m?5:8)+k.rnd()*8,y-3-k.rnd()*17])
        path(c,p,null,'#241811',2.4)
      }
    }
    c.fillRect(273,82,1,h-111);noise(c,w,h,k.rnd,17)
  }))
  k.shade(.01,.143,1.39,.778,.933)
  at(0,.992,.153,-.11,()=>{
    for(const s of sides)at(s*.213,0,0,0,()=>{
      box(0,0,0,.439,.051,.547,rose,wood)
      box(0,.049,0,.415,.062,.524,ivory)
      plane(0,.081,0,.414,.522,0xffffff,ledger,flat)
    },0,-s*.089)
    for(let i=-3;i<=3;i++)ring(0,.074,.064*i,.028,.006,brass,gold,null,tau,12)
    rod([.223,.088,.206],[.419,.069,-.091],.011,bronze,gold)
  },.122)
  box(0,1.007,-.391,.842,.191,.064,bronze,gold)
  plane(0,1.007,-.356,.804,.162,0xffffff,sign('S I G N   I N',5))
  box(0,.736,.573,.985,.193,.034,rose,wood)
  plane(0,.736,.592,.948,.16,0xffffff,sign('H A R R O W   S O U N D',6))
}

function filing(k){
  const {box,wood,plane,sign,gold,shade,rod}=k
  shade(0,.086,3.712,2.086,.023)
  k.contact(0,-.236,2.86,1.875)
  box(0,.924,-.039,2.256,1.674,.807,rose,wood)
  for(const y of [.11,1.773]){
    box(0,y,-.015,2.358,.123,.923,walnut,wood)
    box(0,y+.077,-.015,2.392,.036,.938,bronze,gold)
  }
  for(let i=0;i<5;i++) for(let j=0;j<6;j++){
    const x=.431*(i-2),y=.339+.248*j,pull=i===3&&j===3?.283:0
    box(x,y,.383+pull/2,.401,.222,.107+pull,j%2?oak:walnut,wood)
    if(pull)for(let n=0;n<8;n++)box(x,y+.134,.424+n*.037,.337,.152+k.rnd()*.036,.021,n%2?ivory:0xc1a573)
    box(x,y+.021,.448+pull,.208,.104,.031,bronze,gold)
    box(x,y+.027,.469+pull,.157,.061,.014,0xdbc294)
    for(let n=-1;n<=1;n++)box(x,y+.027+.01*n,.478+pull,.075+.03*k.rnd(),.004,.003,ebony)
    rod([x-.074,y-.047,.492+pull],[x+.074,y-.047,.492+pull],.012,brass,gold)
    for(const s of sides)rod([x+s*.072,y-.046,.443+pull],[x+s*.072,y-.046,.492+pull],.009,brass,gold)
  }
  for(const s of sides)for(let j=0;j<4;j++)
    box(s*.757,1.877+j*.049,0,.424,.047,.32,j%2?0x973936:blue,wood,[0,k.rnd()*.35,0])
  box(0,1.986,0,.908,.245,.102,ebony,wood)
  plane(0,1.986,.054,.863,.202,0xffffff,sign('S C O R E S',4.3))
}

function piano(k){
  const {box,cyl,rod,ball,plane,shade,at,face,gold,wood,score,sign,velvet}=k
  const lacquer=k.lacquer,ink=0x151418
  const contour=[[-1.015,.373],[-1.015,-1.361],[-.996,-1.526],[-.916,-1.678],[-.791,-1.767],[-.594,-1.813],[-.315,-1.792],[-.125,-1.725],[.029,-1.562],[.145,-1.327],[.316,-1.026],[.55,-.83],[.792,-.72],[.921,-.606],[1.015,-.448],[1.015,.373]]
  function shell(y,h,c,m,outline=contour) {
    at(0,y,0,0,()=>face(outline,h,c,m,.009),half)
  }
  shade(0,-.328,3.942,3.803,.022)
  k.contact(-.127,-.701,2.962,3.079)
  for(const [x,z] of [[-.884,.443],[.884,.443],[-.55,-1.513]]){
    shade(x,z,.519,.396,.023)
    cyl(x,.439,z,.062,.674,ink,lacquer,8,.111)
    cyl(x,.781,z,.115,.134,ink,lacquer,8,.155)
    for(const [y,r,h] of [[.125,.071,.086],[.212,.071,.029],[.726,.116,.026]])cyl(x,y,z,r,h,brass,gold,8)
    ball(x,.065,z,.062,.064,.048,bronze,gold,10)
  }
  shell(.936,.167,ink,lacquer)
  shell(.966,.024,brass,gold)
  shell(1.005,.033,0xa96424,wood)
  for(let j=0;j<contour.length-1;j++){
    const [x,z]=contour[j],[u,v]=contour[j+1]
    const a=-Math.atan2(v-z,u-x),w=Math.hypot(u-x,v-z)+.025
    box((x+u)/2,1.026,(z+v)/2,w,.271,.062,ink,lacquer,[0,a,0])
    box((x+u)/2,1.165,(z+v)/2,w,.011,.053,brass,gold,[0,a,0])
  }
  for(let i=0;i<56;i++){
    const x=(i-27.5)*.031
    const z=x<-.2?-1.58:Math.min(-.46,-1.39+1.38*x)
    rod([x,1.051,.171],[x-.095,1.051,z],.004,0xffd699,gold,4)
  }
  for(const x of [-.744,-.29,.239,.722])rod([x,1.075,.192],[x-.113,1.075,x<0?-1.52:-.534],.025,brass,gold)
  // Rotate the entire lid around the long bass hinge, including the leather edge.
  at(-1.012,1.166,0,0,()=>{
    at(1.012,0,0,0,()=>{
      shell(.015,.055,ink,lacquer)
      for(let i=0;i<contour.length-1;i++){
        const [x,z]=contour[i],[u,v]=contour[i+1]
        rod([x,-.044,z],[u,-.044,v],.012,bronze,gold)
      }
      for(let i=0;i<3;i++)box(-.99,-.037,-.15-i*.5,.057,.051,.152,brass,gold)
    })
  },0,.629)
  rod([.853,1.13,-.163],[.446,2.18,-.185],.023,ebony,wood)
  box(0,.825,.467,2.09,.121,.567,ink,lacquer)
  box(0,.843,.759,2.092,.017,.021,brass,gold)
  for(const s of sides)box(s*.973,.935,.508,.136,.181,.473,ink,lacquer)
  box(0,1.032,.304,1.945,.301,.161,ink,lacquer)
  plane(0,1.041,.386,.406,.075,0xffffff,sign('H A R R O W',5.4,'#131418'))
  for(let j=0;j<52;j++){
    const x=(j-25.5)*.0346
    box(x,.915,.554,.0329,.068,.337,0xccbc9c)
    if(j!==51&&![1,4].includes(j%7))box(x+.0173,.969,.479,.022,.054,.211,black,lacquer)
  }
  for(const s of sides){
    rod([s*.137,.779,.326],[s*.125,.132,.429],.036,ink,lacquer)
    rod([s*.124,.171,.43],[s*.188,.811,-.071],.012,brass,gold)
  }
  box(0,.135,.439,.357,.112,.111,ink,lacquer)
  for(let i=-1;i<=1;i++)box(.071*i,.094,.532,.042,.031,.171,brass,gold,[-.086,0,0])
  at(0,1.393,.192,0,()=>{
    box(0,0,0,.873,.451,.047,ink,lacquer)
    for(const s of sides)plane(s*.164,.009,.046,.318,.402,0xffffff,score,[0,-s*.093,0])
    box(0,-.227,.027,.884,.042,.146,ebony,wood)
  },-.233)
  shade(0,1.103,1.884,.968,.023)
  k.contact(0,1.137,1.4,.648)
  for(const s of sides)for(const t of sides)box(s*.415,.263,1.155+t*.158,.058,.481,.06,ink,lacquer)
  box(0,.502,1.155,1.033,.104,.448,ink,lacquer)
  box(0,.584,1.155,1.042,.086,.452,0x57202b,velvet)
  for(const t of sides)for(let j=-2;j<=2;j++)ball(j*.186,.628,1.155+.097*t,.016,.009,.016,brass,gold,6)
}

function cello(k){
  const {at,rod,pipe,box,cyl,ball,gold,wood,face,shade,score,plane}=k
  shade(0,.035,1.785,1.33,.022)
  k.contact(0,-.147,1.152,.919)
  shade(-.838,-.043,.866,.723,.021)
  for(const s of sides){
    rod([.385*s,.035,.145],[.168*s,.706,-.144],.029,ebony,wood)
    rod([.156*s,.707,-.151],[.271*s,.047,-.44],.027,ebony,wood)
    rod([.225*s,.314,-.252],[.225*s,.314,.15],.028,ebony,wood)
    rod([.225*s,.314,.15],[.225*s,.404,.172],.024,brass,gold)
  }
  rod([0,.056,-.183],[0,1.56,-.24],.032,ebony,wood)
  at(-.064,.251,.018,0,()=>{
    const curve=[[0,0],[.118,.006],[.213,.034],[.285,.105],[.314,.193],[.314,.292],[.278,.376],[.213,.429],[.219,.458],[.169,.471],[.133,.527],[.129,.599],[.153,.657],[.213,.687],[.19,.722],[.242,.781],[.256,.873],[.225,.958],[.163,1.019],[.065,1.049],[0,1.05]]
    const outline=[...curve,...curve.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
    at(0,0,-.131,0,()=>face(outline,.211,0x7b3318,wood,.013))
    at(0,0,.081,0,()=>face(outline,.026,0xca6324,wood,.009))
    pipe([[.053,.386,.121],[.048,.367,.121],[.057,.351,.121],[.045,.326,.121],[.051,.305,.121]],.0027,0x492513,k.matte,8,4)
    pipe(outline.map(([x,y])=>[x*.966,.525+(y-.525)*.981,.114]),.007,0x562815,wood,86,5,true)
    rod([0,-.245,.033],[0,.088,.041],.013,brass,gold)
    box(0,1.197,.016,.086,.625,.105,walnut,wood)
    at(0,0,.121,0,()=>face([[-.071,.677],[.071,.677],[.04,1.513],[-.04,1.513]],.031,black))
    box(0,1.602,.039,.082,.281,.113,0x964214,wood)
    ball(0,1.77,.048,.069,.082,.082,0xb94f18,wood,16)
    for(const s of sides){
      const p=[[.146,.38],[.177,.4],[.14,.485],[.126,.57],[.097,.598],[.085,.578]]
      pipe(p.map(([x,y])=>[x*s,y,.121]),.011,black,k.matte,14,6)
      for(const [x,y] of [p[0],p.at(-1)])ball(x*s,y,.122,.018,.018,.005,black)
      for(const y of [1.53,1.639]){
        const h=y+s*.025
        rod([0,h,.04],[s*.119,h,.038],.011,black)
        ball(s*.119,h,.038,.029,.03,.017,black)
      }
    }
    at(0,0,.135,0,()=>face([[-.023,.011],[-.068,.242],[.068,.242],[.023,.011]],.028,black))
    box(0,.44,.161,.182,.023,.105,0xe9ae60,wood)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.024
      rod([x,.174,.171],[x,.453,.216],.0027,pale,gold,5)
      rod([x,.453,.216],[x*.619,1.512,.155],.0024,ivory,gold,5)
    }
  },-.091,-.074)
  rod([.403,.113,.258],[.593,1.411,.089],.012,rose,wood)
  rod([.362,.121,.258],[.563,1.425,.088],.007,ivory)
  box(.383,.142,.25,.054,.07,.035,ebony)
  // A brass conductor's stand and open part book.
  at(-.819,0,-.03,.283,()=>{
    cyl(0,.625,0,.017,1.2,bronze,gold)
    for(let i=0;i<3;i++)rod([0,.225,0],[.289*cos(i*tau/3),.033,.289*sin(i*tau/3)],.016,black)
    at(0,1.372,0,0,()=>{
      box(0,0,0,.703,.48,.033,black)
      for(const s of sides)plane(s*.157,0,.022,.303,.412,0xffffff,score)
      box(0,-.234,.039,.733,.036,.124,bronze,gold)
    },-.358)
  })
}

function machine(k,tape){
  const {box,plane,rod,ball,sign,wood,gold,cyl,ring,basic,rnd}=k
  desk(k)
  box(0,1.343,-.134,1.781,.913,.441,rose,wood)
  box(0,1.35,.095,1.697,.816,.041,bronze,gold)
  box(0,1.35,.123,1.662,.793,.039,tape?0x697b74:0x21393c)
  for(const s of sides){
    const x=s*.414
    if(tape){
      cyl(x,1.414,.205,.314,.097,ebony,wood,40,.314,front)
      cyl(x,1.414,.266,.32,.031,0x3f4343,gold,40,.32,front)
      ring(x,1.414,.288,.308,.016,pale,gold,null,tau,48)
      for(let j=0;j<5;j++){
        const a=j*tau/5+s*.37
        box(x+cos(a)*.163,1.414+sin(a)*.163,.288,.277,.084,.027,0xc0b698,gold,[0,0,a])
      }
      cyl(x,1.414,.304,.099,.049,bronze,gold,20,.099,front)
      cyl(x,1.414,.337,.052,.03,black,gold,16,.052,front)
      rod([x+s*.275,1.278,.238],[s*.197,1.036,.237],.009,ebony)
      cyl(s*.201,1.046,.241,.05,.088,brass,gold,14,.05,front)
    }else{
      box(x,1.505,.164,.643,.292,.036,black)
      box(x,1.505,.187,.607,.259,.016,0xffd996,basic)
      for(let j=-8;j<=8;j++){
        const a=j*.114
        rod([x+.277*sin(a),1.305+.265*cos(a),.201],[x+.306*sin(a),1.305+.295*cos(a),.201],.006,j>5?ruby:ebony)
      }
      rod([x,1.387,.221],[x+s*.064,1.535,.222],.007,ruby)
      for(let j=0;j<6;j++){
        const dx=x+(j-2.5)*.111
        cyl(dx,1.197,.205,.046,.107,black,gold,12,.046,front)
        box(dx,1.221,.262,.008,.029,.005,ivory)
      }
    }
  }
  box(0,.976,.314,1.82,.121,.392,walnut,wood)
  box(0,1.048,.314,1.768,.025,.372,black)
  for(let i=-6;i<=6;i++){
    const x=i*.124
    if(tape)box(x,1.086,.321,.106,.067,.182,i===4?ruby:i%3?0x353d39:ivory)
    else{
      box(x,1.066,.336,.025,.01,.274,0x77817d)
      box(x,1.087,.232+rnd()*.189,.086,.045,.055,i%4?ivory:ruby)
    }
    ball(x,1.018,.148,.018,.018,.019,i%5?0xec963b:0x90ffb4,basic,6)
  }
  if(!tape)for(const s of sides){
    box(s*.614,1.837,-.12,.32,.048,.204,black)
    rod([s*.592,1.851,-.14],[s*.955,2.589,-.244],.01,brass,gold)
    ball(s*.955,2.589,-.244,.023,.023,.023,brass,gold)
  }
  box(0,1.914,-.127,.786,.191,.115,ebony,wood)
  plane(0,1.914,-.066,.737,.156,0xffffff,sign(tape?'R E C O R D':'O N   A I R',4.7,'#7e1c1a','#ffe2ad'))
}

function room(k,id){
  const {box,at,plane,parquet,wood,marble,rug,pool,gold,ring}=k
  const grand=id===1||id===4
  plane(0,0,0,12,10,0xffffff,parquet,flat,3.75,3.125,53,45)
  // Continuous inlaid borders and dark contact strips ground the skirting.
  for(const s of sides){
    for(const [d,w,c] of [[.412,.104,rose],[.513,.029,brass],[.616,.037,ebony]]){
      box(s*(6-d),.001,0,w,.002,10-2*d,c,c===brass?gold:wood)
      box(0,.001,s*(5-d),12-2*d+w,.002,w,c,c===brass?gold:wood)
    }
  }
  const rw=grand?5.34:4.73,rh=grand?7.329:5.954
  plane(0,.009,-.436,rw,rh,0xffffff,rug,flat,1,1,29,35)
  for(const s of sides){
    for(let j=0;j<76;j++)box((j/75-.5)*rw,.006,-.436+s*(rh/2+.048),.034,.005,.095,0xbd9469)
  }
  plane(0,4.88,0,12,10,0x947760,marble,front,4,3,21,19)
  for(const s of sides){
    for(const q of [1.503,4.497]){
      box(s*q,4.815,0,.151,.166,10,rose,wood)
      box(s*q,4.724,0,.081,.024,10,bronze,gold)
    }
    for(const q of [1.488,3.772]){
      box(0,4.811,s*q,12,.173,.15,rose,wood)
      box(0,4.722,s*q,12,.027,.08,bronze,gold)
    }
  }
  for(const r of [1.014,1.119,1.395])ring(0,4.848,0,r,.027,r===1.119?brass:walnut,gold,flat,tau,56)
  chandelier(k,id)
  at(0,0,-5,0,()=>wall(k,12,id,id<3?-1:id-3,id===1?'moon':''))
  at(0,0,5,PI,()=>wall(k,12,id,id<3?id+3:-1,id===4?'exit':'south'))
  at(-6,0,0,half,()=>wall(k,10,id,id%3?id-1:-1,''))
  at(6,0,0,-half,()=>wall(k,10,id,id%3<2?id+1:-1,'cabinet'))
  at(3.9,0,3.9,PI,()=>wardrobe(k))
  at(0,0,-2.45,0,()=>{
    const setup=[filing,piano,()=>machine(k,false),cello,register,()=>machine(k,true)]
    setup[id](k)
    pool(0,1.832,.97,3.13,0xffd099,1.368)
  })
}

export function buildHouse(scene){
  const house=new T.Group()
  house.name='Harrow Sound Academy'
  const k=atelier(house,1928)
  Object.assign(k,finishes(k))
  const softRect=k.unlit(surface(256,256,(c,w,h)=>{
    c.filter='blur(15px)';c.fillStyle='#120806d6';c.fillRect(27,31,202,194)
  }),{transparent:true,opacity:.696,depthWrite:false})
  k.contact=(x,z,w,d)=>k.plane(x,.015,z,w,d,0xffffff,softRect,flat)
  k.lacquer=k.phong(null,85,0x696e74)
  k.bills=playbills(k)
  k.storm=stormCoast(k)
  k.art=[k.phong(landscape(k.rnd),9),k.phong(landscape(k.rnd,true),9)]
  for(let i=0;i<6;i++)k.at((i%3-1)*12,0,i<3?-5:5,0,()=>room(k,i))
  k.finish()
  const glints=polish(k,house)
  trimBatches(house)
  const dust=motes(k,house)
  scene.add(house)
  const hemi=new T.HemisphereLight(0xffe4cb,0xc6a294,1.5)
  const key=new T.DirectionalLight(0xffdfb9,.77)
  key.position.set(-4,6,3)
  scene.add(hemi,key)
  scene.fog=new T.FogExp2(0x553935,.033)
  scene.background=new T.Color(0x1a2734)
  const halos=house.children.find(m=>m.geometry?.getAttribute('haloSize'))?.material
  const warm=new T.Color(0xffe6d0),cold=new T.Color(0x6cbbdc)
  const day=new T.Color(0x553935),night=new T.Color(0x112330)
  function update(t,dark=0,flicker=0,performance=false){
    const live=(1-dark*.957)*(1-flicker*.968)
    hemi.intensity=.118+.942*live
    key.intensity=.169+.504*live
    hemi.color.copy(warm).lerp(cold,dark)
    key.color.copy(warm).lerp(cold,dark)
    scene.fog.color.copy(day).lerp(night,dark)
    scene.fog.density=.031+.039*dark
    k.enamel.emissiveIntensity=live
    k.basic.color.setRGB(.038+live,.021+live*.987,.015+live*.947)
    if(halos)halos.opacity=live
    k.pane.color.setScalar(1-.284*dark)
    k.storm.color.copy(k.pane.color)
    k.rain.map.offset.set(-t*.186%1,t*.724%1)
    k.rain.opacity=.695-.358*dark
    dust.visible=!performance
    dust.position.set(.104*sin(t*.19),.16*sin(t*.317),.183*cos(t*.18))
    dust.material.opacity=.253+.147*live
    for(const [m,r] of glints)m.reflectivity=r*(.076+.924*live)
  }
  update(0)
  return {update}
}

// A blurred cubemap supplies broad amber lamp and moonlit window reflections
// on the lacquer and brass. All six faces are drawn once at construction.
function polish(k,house){
  const faces=Array.from({length:6},(_,i)=>surface(128,128,(c,w,h)=>{
    c.fillStyle='#070608';c.fillRect(0,0,w,h)
    if(i===3)return
    if(i===2){
      radial(c,64,64,59,[[0,'#ffddb9'],[.18,'#d49c62'],[.32,'#6a3a1a'],[1,'#170e0800']])
      return
    }
    c.filter='blur(5px)'
    c.fillStyle=i===5?'#accee8':'#a9c9e3'
    for(const x of [18,35])c.fillRect(x,28,12,49)
    c.fillStyle='#ffd892';c.fillRect(92,34,11,19)
    c.fillStyle='#b67532';c.fillRect(4,19,119,3)
    c.filter='none'
    radial(c,98,51,39,[[0,'#ffbd65db'],[1,'#ef921000']])
  }).image)
  const env=new T.CubeTexture(faces)
  env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
  const glints=[[k.gold,.193],[k.lacquer,.215],[k.parquet,.068],[k.wood,.016],[k.enamel,.24]]
  for(const [m,r] of glints){
    m.envMap=env;m.combine=T.AddOperation;m.reflectivity=r
  }
  // Wall contact, gentle falloff in the corners and softer light under ledges.
  for(const mesh of house.children){
    if(mesh.material.isMeshBasicMaterial)continue
    const {position:p,color:c,normal:n}=mesh.geometry.attributes
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=p.getZ(j),y=p.getY(j)
      const dx=6-Math.abs(x-Math.round(x/12)*12)
      const dz=5-Math.abs(Math.abs(z)-5)
      const edge=Math.min(dx,dz),corner=Math.max(dx,dz)
      const lower=Math.max(0,1-y*2.85)
      const floor=n.getY(j)>.8&&y<.034
      let a=1
      if(floor){
        const door=dx>4.42&&Math.abs(z)<1||dz>3.4&&Math.abs(Math.abs(x)-6)<1
        a=door?.774:.36+.64*Math.min(1,edge*.835)
      }else{
        a*=1-.39*lower
        if(n.getY(j)<-.5)a*=.69
        if(y>3.81)a*=1-.29*Math.min(1,(y-3.81))
        if(y<1.23&&edge<.321)a*=.79
      }
      a*=.52+.48*Math.min(1,corner*.35)
      if(edge<.8&&y>1.24&&y<1.637)a*=.74+.26*(y-1.24)/.397
      c.setXYZ(j,c.getX(j)*a,c.getY(j)*a,c.getZ(j)*a)
    }
  }
  return glints
}

// Each material's indices follow the order in which rooms were built.
// Trim off-screen blocks from either end without splitting draw calls,
// reordering triangles or uploading new geometry for each camera.
function trimBatches(house){
  const projection=new T.Matrix4(),frustum=new T.Frustum(),v=new T.Vector3()
  const block=3*512
  for(const mesh of house.children){
    const g=mesh.geometry
    if(mesh.material.transparent||g.index.count<3*10000)continue
    const indices=g.index.array,position=g.attributes.position,boxes=[]
    for(let i=0;i<indices.length;i+=block){
      const box=new T.Box3(),end=Math.min(i+block,indices.length)
      for(let j=i;j<end;j++)box.expandByPoint(v.fromBufferAttribute(position,indices[j]))
      boxes.push(box.expandByScalar(.001))
    }
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
      frustum.setFromProjectionMatrix(projection)
      let start=0,end=boxes.length
      while(start<end&&!frustum.intersectsBox(boxes[start]))start++
      while(end>start&&!frustum.intersectsBox(boxes[end-1]))end--
      const first=Math.min(indices.length,start*block)
      g.setDrawRange(first,Math.min(indices.length,end*block)-first)
    }
  }
}

function motes(k,house){
  const xyz=[]
  for(let i=0;i<914;i++)xyz.push(35*k.rnd()-17.5,.24+k.rnd()*4.02,19*k.rnd()-9.5)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const map=surface(32,32,c=>radial(c,16,16,16,[[0,'#ffffffff'],[.37,'#fffde097'],[1,'#ffdb9200']]))
  const dust=new T.Points(geo,new T.PointsMaterial({
    map,size:.026,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending
  }))
  dust.name='Dust in the footlights'
  house.add(dust)
  return dust
}
