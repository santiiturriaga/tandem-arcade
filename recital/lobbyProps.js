import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {candle} from './lobbyDining.js'
import {PI,tau,sides,surface,oval,noise} from '../mystery/world/noirKit.js'

const {sin,cos}=Math
const flat=[-PI/2,0,0],front=[PI/2,0,0]
const brass=0xe4b973,light=0xffdb8c,bronze=0x9b6035,walnut=0x764127,rose=0x421f19,ebony=0x261819
const black=0x11151b,ivory=0xffe9be,ruby=0x842233,blue=0x24243a

export function palm(k){
  const {cyl,shade,rod,gold,add,matrix,rnd,choose}=k
  shade(0,0,1.59,1.41,.022)
  cyl(0,.39,0,.24,.66,blue,k.marble,16,.36)
  for(const [r,y,h] of [[.285,.09,.14],[.372,.68,.064],[.371,.735,.025],[.359,.61,.024]])cyl(0,y,0,r,h,brass,gold,16)
  cyl(0,.747,0,.34,.019,ebony,k.wood,16)
  for(let i=0;i<22;i++){
    const a=i*2.4,L=.56+rnd()*.48,H=.73+rnd()*1.47
    const p=(u,v)=>{
      const x=L*u*u,y=.68+H*u*(1.95-u)-.54*u**4-.051*Math.abs(v)
      const z=.174*v*sin(PI*u)
      return [x*cos(a)+z*sin(a),y,x*sin(a)-z*cos(a)]
    }
    const g=new T.PlaneGeometry(1,1,2,12),attr=g.attributes.position
    for(let j=0;j<attr.count;j++){
      const t=j/3|0,u=.15+.85*t/12,v=j%3-1
      attr.setXYZ(j,...p(u-(t%2?.063:0)*Math.abs(v),v*(t%2?.46:1)))
    }
    g.computeVertexNormals()
    add(g,matrix(0,0,0,1,1,1),choose([0x2a633d,0x567949,0x224737,0x527034]),k.velvet)
    rod(p(0,0),p(.51,0),.016,0x677030,k.matte,5,.005)
  }
}

export function suitcase(k,w,h,d,c){
  const {box,rod,pipe,wood,gold}=k
  box(0,h*.5,0,w,h,d,c,wood)
  for(const s of sides){
    box(s*w*.327,h*.5,0,.057,h+.011,d+.012,ebony,wood)
    box(s*w*.327,h*.622,d/2+.014,.074,.08,.022,bronze,gold)
    box(s*w*.327,h*.622,d/2+.029,.042,.047,.008,light,gold)
    for(const t of sides)box(s*(w/2-.04),h/2+t*(h/2-.031),0,.091,.065,d+.014,brass,gold)
  }
  for(const y of [.027,h-.026])rod([-w/2,y,d*.5],[w/2,y,d*.5],.01,bronze,gold,5)
  pipe([[-.102,h,0],[-.09,h+.064,0],[.09,h+.064,0],[.102,h,0]],.018,ebony,wood,10)
  box(.035,h*.55,d*.504,.136,.102,.01,ivory,k.matte,[0,0,.31])
  box(.035,h*.55,d*.52,.094,.057,.01,ruby,k.matte,[0,0,.31])
}
export function cart(k){
  const {box,cyl,ball,pipe,rod,at,gold}=k
  k.shade(0,0,2.17,1.21,.023)
  box(0,.28,0,1.52,.104,.586,bronze,gold)
  box(0,.337,0,1.467,.068,.568,ruby,k.velvet)
  for(const s of sides){
    for(const t of sides){
      cyl(s*.599,.123,t*.209,.119,.062,black,k.matte,12,.119,front)
      cyl(s*.599,.123,t*.241,.062,.035,brass,gold,8,.062,front)
    }
    pipe([[-.707,.337,.235*s],[-.707,1.54,.235*s],[-.545,1.89,.235*s],[0,2.062,.235*s],[.545,1.89,.235*s],[.707,1.54,.235*s],[.707,.337,.235*s]],.033,brass,gold,32,8)
    rod([.707*s,.86,-.235],[.707*s,.86,.235],.029,brass,gold)
  }
  rod([0,2.062,-.235],[0,2.062,.235],.038,brass,gold)
  ball(0,2.153,0,.088,.086,.088,light,gold)
  at(-.21,.372,0,0,()=>suitcase(k,.918,.43,.493,walnut))
  at(-.183,.883,-.009,-.09,()=>suitcase(k,.768,.356,.452,blue))
  at(.46,.372,0,.01,()=>suitcase(k,.328,.777,.403,0xac6038))
}

function telephone(k){
  const {ring,cyl,rod,pipe,ball,gold,lacquer,at,add,matrix}=k
  const color=0x13111a
  // Enamel number plate under the finger wheel. Angles match the holes
  // in the brass ring, leaving a gap for the return stop.
  const angle=i=>-.54-i*.512
  k.numberPlate??=k.phong(surface(512,512,(c,w,h)=>{
    oval(c,256,256,256,256,'#ead7af')
    for(const [r,col] of [[189,'#312126'],[181,'#aa7944'],[107,'#2c2024'],[93,'#d6a05d'],[84,'#f6e1b4']])oval(c,256,256,r,r,col)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#32191c'
    c.font='bold 44px Georgia'
    for(let i=0;i<10;i++)c.fillText(String((i+1)%10),256+218*cos(angle(i)),256+218*sin(angle(i)))
    c.font='bold 22px Georgia';c.fillText('MERIDIAN',256,229)
    c.fillRect(198,248,116,3);c.font='bold 27px Georgia';c.fillText('PL 3-707',256,274)
    c.font='bold 14px Georgia';c.fillText('NEW YORK',256,306)
    noise(c,w,h,k.rnd,17)
  }),25)
  k.shade(0,.023,.682,.567,.002)
  add(new RoundedBoxGeometry(.356,.064,.325,2,.031),matrix(0,.037,.009,1,1,1),color,lacquer)
  add(new RoundedBoxGeometry(.337,.079,.302,2,.038),matrix(0,.072,.003,1,1,1),color,lacquer)
  add(new RoundedBoxGeometry(.265,.141,.179,2,.051),matrix(0,.136,-.059,1,1,1),color,lacquer)
  for(const [y,r,h,t] of [[.014,.175,.011,.177],[.056,.169,.008,.166]])
    cyl(0,y,.008,r,h,bronze,gold,32,t)
  at(0,.127,.065,0,()=>{
    cyl(0,0,0,.146,.107,color,lacquer,32,.129)
    cyl(0,.058,0,.129,.017,bronze,gold,32,.117)
    ring(0,.067,0,.119,.006,brass,gold,flat,tau,32)
    add(new T.CircleGeometry(.114,40),matrix(0,.069,0,1,1,1,flat),0xffffff,k.numberPlate)
    for(const r of [.084,.043])ring(0,.071,0,r,.003,brass,gold,flat,tau,28)
    for(let i=0;i<10;i++){
      const a=angle(i),x=.065*cos(a),z=.065*sin(a)
      cyl(x,.071,z,.014,.003,color,lacquer,12)
      ring(x,.073,z,.014,.002,brass,gold,flat,tau,10,4)
    }
    rod([.121,.044,.014],[.097,.091,.015],.006,brass,gold)
    rod([.097,.091,.015],[.057,.09,.024],.007,brass,gold)
  },.728)
  for(const s of sides){
    for(const t of sides)rod([s*.088,.178,-.08+t*.037],[s*.112,.284,-.08+t*.036],.013,color,lacquer,8,.023)
    at(s*.175,.237,-.08,0,()=>{
      for(const [y,r,h,t,c] of [[-.049,.066,.014,.073,color],[-.032,.073,.019,.069,bronze],[-.013,.071,.021,.064,color],[.024,.064,.056,.042,color]]){
        cyl(0,y,0,r,h,c,c===bronze?gold:lacquer,20,t)
      }
      ball(0,.044,0,.046,.038,.046,color,lacquer,12)
    },0,-s*.28)
  }
  pipe([[-.171,.275,-.08],[-.103,.313,-.08],[0,.316,-.08],[.103,.313,-.08],[.171,.275,-.08]],.033,color,lacquer,20,11)
  pipe([[.195,.252,-.085],[.249,.194,-.089],[.27,.037,-.059],[.283,.012,.072],[.22,.011,.116],[.158,.039,.074]],.009,color,k.matte,24,7)
  for(let i=0;i<6;i++)ball(.199+i*.005,.247-i*.004,-.087,.012,.012,.012,color,lacquer,6)
}
export function switchboard(k){
  const {at,box,cyl,ring,ball,pipe,wood,gold,plane,sign,rnd}=k
  box(0,1.511,-.16,2.343,1.27,.505,rose,wood)
  for(let j=-1;j<=1;j++){
    const x=.751*j
    box(x,1.51,.108,.693,1.057,.059,black,k.lacquer)
    for(let row=0;row<7;row++){
      const y=1.165+.116*row
      box(x,y+.05,.141,.65,.022,.014,row%2?bronze:0xc99c5d,gold)
      for(let col=0;col<8;col++){
        const xx=x+(col-3.5)*.079
        ring(xx,y,.152,.022,.006,brass,gold,null,tau,7,3)
        if(rnd()>.84)ball(xx,y,.159,.015,.016,.015,rnd()>.55?0xff5233:0xffd389,k.basic,5)
      }
    }
    for(let i=0;i<4;i++){
      const xx=x+(i-1.5)*.116,y=1.165+((i*2+3+j)%7)*.116,x2=x+(i-1.5)*.158
      cyl(x2,y,.198,.021,.104,bronze,gold,7,.021,front)
      pipe([[x2,y,.23],[x2+.025,y-.078,.285],[xx+.083,.996,.4],[xx,.942,.331]],.012,[0x912c26,black,brass,blue][i],k.matte,16)
      cyl(xx,.91,.331,.033,.067,bronze,gold,8)
    }
    for(let i=0;i<7;i++)cyl(x+(i-3)*.096,.91,.473,.027,.068,i%3?black:ruby,k.lacquer,8)
  }
  box(0,2.163,-.144,2.43,.088,.574,walnut,wood)
  plane(0,2.017,.152,1.37,.169,0xffffff,sign('M E R I D I A N    •    E X C H A N G E',8))
  at(-1.015,.884,.25,-.28,()=>telephone(k))
}

function key(k,x,y,z){
  const {ring,rod,box,gold}=k
  ring(x,y,z,.032,.007,light,gold,null,tau,9,4)
  rod([x,y-.024,z],[x,y-.141,z],.008,brass,gold,5)
  box(x+.012,y-.133,z,.034,.022,.015,brass,gold)
  box(x-.03,y-.067,z-.008,.044,.082,.011,0xd99542,gold,[0,0,-.372])
}
export function keys(k){
  const {box,plane,sign,gold,wood,rnd}=k
  // One atlas for all forty-eight brass labels, including the seventh floor.
  const labels=k.phong(surface(1024,384,(c,w,h)=>{
    c.fillStyle='#e8ca95';c.fillRect(0,0,w,h)
    c.fillStyle='#38201b';c.font='bold 43px Georgia';c.textAlign='center'
    for(let j=0;j<6;j++)for(let i=0;i<8;i++)c.fillText(String((7-j)*100+i+1),64+128*i,48+j*64)
    noise(c,w,h,rnd,14)
  }),22)
  k.contact(0,.29,3.242,1.245)
  box(0,.407,.292,2.591,.804,.498,rose,wood)
  box(0,.096,.294,2.734,.167,.557,ebony,wood)
  box(0,.188,.295,2.703,.025,.537,brass,gold)
  for(const s of sides){
    box(s*1.279,1.638,.289,.111,2.833,.497,rose,wood)
    box(s*1.28,1.784,.546,.038,2.071,.03,bronze,gold)
    box(s*.619,1.579,.016,1.183,2.331,.044,walnut,wood)
    box(s*.619,1.579,-.017,1.095,2.226,.03,bronze,gold)
    box(s*.619,1.579,-.035,1.061,2.194,.016,rose,wood)
  }
  box(0,1.86,.202,2.573,2.266,.349,ebony,wood)
  box(0,1.989,.38,2.395,1.81,.011,0x100d10)
  for(let i=-4;i<=4;i++)box(i*.294,1.993,.423,.029,1.81,.177,walnut,wood)
  for(let j=0;j<=6;j++){
    const y=1.105+j*.292
    box(0,y,.43,2.385,.037,.18,walnut,wood)
    box(0,y,.524,2.385,.014,.013,brass,gold)
    if(j===6)continue
    for(let n=0;n<8;n++){
      const x=(n-3.5)*.294
      box(x,y+.01,.533,.129,.057,.01,bronze,gold)
      const plate=new T.PlaneGeometry(.115,.049),uv=plate.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+n)/8,(uv.getY(i)+j)/6)
      k.add(plate,k.matrix(x,y+.01,.541,1,1,1),0xffffff,labels)
      if(rnd()>.28)key(k,x,y+.201,.48)
      else if(rnd()<.5)box(x,y+.101,.431,.21,.14,.02,ivory,k.matte,[-.26,0,.14])
    }
  }
  for(const y of [.837,2.974])box(0,y,.36,2.74,.122,.442,rose,wood)
  for(const y of [.922,3.052])box(0,y,.369,2.761,.036,.452,brass,gold)
  plane(0,2.981,.592,1.521,.176,0xffffff,sign('R E C E P T I O N',8.6))
  box(0,2.857,.587,2.527,.039,.078,0xffdfa8,k.basic)
  k.pool(0,2.447,.843,1.849,0xffd79d,1.46)
  plane(0,.838,.592,1.308,.161,0xffffff,sign('R O O M    K E Y S',8))
}

export function clockFace(k,clock){
  const {box,plane,sign,cyl,rod,ring,gold,wood}=k
  const y=3.614
  cyl(0,y,.24,.488,.22,ebony,wood,40,.488,front)
  cyl(0,y,.369,.441,.044,ivory,k.marble,40,.441,front)
  ring(0,y,.392,.436,.039,brass,gold,null,tau,40)
  for(let j=0;j<12;j++){
    const a=j*PI/6
    rod([.313*sin(a),y+.313*cos(a),.398],[.39*sin(a),y+.39*cos(a),.398],.015,black,k.matte,4)
  }
  rod([0,y,.408],[-.16,y+.254,.408],.012,black)
  rod([0,y,.414],[clock?-.058:.16,y+.172,.414],.024,black)
  box(0,3.034,.242,1.167,.208,.301,rose,wood)
  plane(0,3.034,.397,1.106,.174,0xffffff,sign(clock?'N E W   Y O R K':'L O N D O N',6.35))
}

export function banquet(k){
  const {cyl,box,ball,ring,rod,shade,at,gold,wood}=k
  shade(0,0,4.4,2.486,.022)
  for(const s of sides){
    cyl(s*.851,.451,0,.122,.85,walnut,wood,12,.094)
    cyl(s*.851,.091,0,.367,.175,rose,wood,16,.138)
  }
  box(0,.799,0,2.675,.114,1.259,rose,wood)
  box(0,.874,0,2.751,.069,1.376,ivory,k.velvet)
  for(const s of sides){
    box(1.35*s,.632,0,.046,.514,1.381,ivory,k.velvet)
    box(0,.63,.667*s,2.692,.515,.04,ivory,k.velvet)
    box(0,.435,.693*s,2.69,.039,.016,brass,gold)
  }
  box(0,.909,0,.546,.023,1.417,blue,k.velvet)
  for(const x of [-.231,.231])box(x,.926,0,.016,.008,1.43,brass,gold)
  k.plane(0,.935,0,2.13,1.358,0xffb768,k.wax,flat)
  for(const s of sides){
    for(const t of sides){
      const x=.819*s,z=.369*t
      for(const [y,r] of [[.925,.217],[.945,.178]]){
        cyl(x,y,z,r,.022,ivory,k.marble,24)
        ring(x,y+.012,z,r-.017,.004,brass,gold,flat,tau,24)
      }
      for(const v of sides)box(x+.257*v,.926,z,.025,.011,.361,light,gold)
      at(x+.221*t,.918,z-.233*t,0,()=>{
        cyl(0,.009,0,.055,.017,light,gold);cyl(0,.073,0,.008,.136,brass,gold)
        cyl(0,.169,0,.014,.107,0xb1ced5,k.glass,12,.064)
        cyl(0,.152,0,.016,.061,ruby,k.lacquer,12,.043)
        ring(0,.221,0,.065,.004,light,gold,flat,tau,14)
      })
      if(t===s){
        ball(x,.956,z,.196,.147,.196,light,gold,20)
        ball(x,1.12,z,.035,.029,.035,bronze,gold)
      }
    }
  }
  cyl(0,.961,0,.193,.081,bronze,gold,16,.074)
  for(let i=-2;i<=2;i++){
    const x=i*.161,y=1.614-Math.abs(i)*.101
    rod([0,.971,0],[x,y-.221,0],.021,brass,gold)
    candle(k,x,y,0)
  }
}
export function counter(k){
  const {at,box,rod,ring,gold,wood,marble}=k
  k.shade(0,0,4.492,2.472,.022)
  k.contact(0,0,3.437,1.62)
  box(0,.449,0,3.003,.837,1.113,rose,wood)
  for(const [y,w,h,d,c,m] of [[.095,3.166,.136,1.237,black,marble],[.19,3.135,.053,1.171,brass,gold],[.756,3.14,.038,1.181,brass,gold],[.797,3.214,.061,1.221,ebony,wood],[.851,3.275,.018,1.271,brass,gold]])box(0,y,0,w,h,d,c,m)
  k.add(new RoundedBoxGeometry(3.29,.052,1.288,2,.024),k.matrix(0,.885,0,1,1,1),0xd5bd99,marble)
  box(0,.479,.565,2.868,.525,.031,blue,marble)
  for(const s of sides){
    box(s*1.511,.476,0,.022,.484,.943,bronze,gold)
    box(s*1.528,.476,0,.019,.441,.893,walnut,wood)
    for(let j=-3;j<=3;j++)box(s*1.543,.48,.113*j,.019,.396,.041,j%2?rose:ebony,wood)
    for(const y of [.235,.727])box(.705*s,y,.592,1.392,.012,.017,brass,gold)
    for(const y of [.241,.713])for(const x of [1.227,1.46])k.ball(s*x,y,.636,.018,.018,.018,light,gold,6)
  }
  k.cyl(0,.49,.611,.224,.038,ebony,k.lacquer,32,.224,front)
  for(const s of sides){
    for(let j=0;j<6;j++)box(s*(1.237+j*.046),.474,.595,.026,.524,.079,j%2?brass:bronze,gold)
    for(let j=0;j<10;j++)rod([s*.208,.268,.598],[s*(.326+.094*j),.707,.598],.009,brass,gold,4)
    for(const t of sides)box(1.478*s,.474,.527*t,.115,.554,.11,bronze,gold)
  }
  ring(0,.49,.621,.222,.016,brass,gold,null,tau,36)
  ring(0,.49,.635,.189,.005,bronze,gold,null,tau,32)
  for(const s of sides){
    rod([s*.113,.401,.642],[s*.108,.579,.642],.014,brass,gold,6)
    rod([0,.423,.642],[s*.108,.579,.642],.014,brass,gold,6)
    for(const y of [.401,.579])box(s*.109,y,.642,.063,.013,.019,brass,gold)
  }
  at(1.245,.913,.27,-.32,()=>telephone(k))
}
