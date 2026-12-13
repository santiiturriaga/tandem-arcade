import * as T from 'three'
import {candle} from './lobbyDining.js'
import {PI,tau,sides} from '../mystery/world/noirKit.js'

const {sin,cos}=Math
const flat=[-PI/2,0,0],front=[PI/2,0,0]
const brass=0xe4b973,light=0xffdb8c,bronze=0x9b6035,walnut=0x764127,rose=0x421f19,ebony=0x261819
const black=0x11151b,ivory=0xffe9be,ruby=0x842233,blue=0x183d48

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

function suitcase(k,w,h,d,c){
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
  const {ring,cyl,rod,pipe,gold,lacquer,at}=k
  cyl(0,.052,0,.185,.084,black,lacquer,18,.16)
  at(0,.131,.064,0,()=>{
    cyl(0,0,0,.124,.131,black,lacquer,24,.13)
    cyl(0,.07,0,.103,.02,brass,gold,24)
    ring(0,.081,0,.051,.005,black,lacquer,flat,tau,24)
    for(let i=0;i<10;i++){
      const a=i*.558
      cyl(.077*cos(a),.082,.077*sin(a),.016,.009,black,lacquer,9)
    }
    cyl(0,.083,0,.042,.009,ivory,k.matte,16)
  },.67)
  for(const s of sides){
    rod([s*.066,.086,-.064],[s*.103,.244,-.064],.03,black,lacquer)
    cyl(.164*s,.241,-.064,.069,.09,black,lacquer,12,.046)
    cyl(.164*s,.198,-.064,.072,.019,bronze,gold,12)
  }
  pipe([[-.169,.246,-.064],[-.121,.298,-.064],[0,.304,-.064],[.121,.298,-.064],[.169,.246,-.064]],.04,black,lacquer,16,8)
  pipe([[.154,.245,-.047],[.242,.156,-.062],[.29,.022,-.05],[.24,.013,.11],[.161,.029,.098]],.009,black,k.matte,18)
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
export function keys(k,clock){
  const {box,plane,sign,gold,wood,rnd}=k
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
      box(x,y+.01,.533,.102,.05,.01,0xe4c68b,gold)
      if(rnd()>.28)key(k,x,y+.201,.48)
      else if(rnd()<.5)box(x,y+.101,.431,.21,.14,.02,ivory,k.matte,[-.26,0,.14])
    }
  }
  for(const y of [.837,2.974])box(0,y,.36,2.74,.122,.442,rose,wood)
  for(const y of [.922,3.052])box(0,y,.369,2.761,.036,.452,brass,gold)
  plane(0,.838,.592,1.308,.161,0xffffff,sign(clock?'R O O M   K E Y S':'M A I L    &    P A R C E L S',8))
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
export function property(k){
  const {at,box,plane,sign,wood,gold}=k
  k.shade(0,0,3.9,2.1,.022)
  for(const s of sides)box(1.191*s,.939,-.26,.099,1.865,.401,walnut,wood)
  for(let j=0;j<3;j++){
    const y=.217+.621*j
    box(0,y,-.031,2.512,.074,.881,walnut,wood)
    box(0,y,.411,2.514,.02,.023,brass,gold)
    for(const s of sides)at(s*.542,y+.047,.037,k.rnd()*.125-.059,()=>suitcase(k,.97,.411,.574,[blue,ruby,walnut,0x9c603b][(j+(s>0?2:0))%4]))
  }
  box(0,1.694,.374,1.695,.383,.076,rose,wood)
  for(let j=-6;j<=6;j++)key(k,.114*j,1.765,.434)
  plane(0,1.933,.425,1.532,.271,0xffffff,sign('L O S T   P R O P E R T Y',5.6))
}
export function counter(k){
  const {at,box,rod,ring,plane,sign,gold,wood,marble}=k
  k.shade(0,0,4.492,2.472,.022)
  k.contact(0,0,3.437,1.62)
  box(0,.449,0,3.003,.837,1.113,rose,wood)
  for(const [y,w,h,d,c,m] of [[.095,3.166,.136,1.237,black,marble],[.19,3.135,.053,1.171,brass,gold],[.756,3.14,.038,1.181,brass,gold],[.797,3.214,.061,1.221,ebony,wood],[.851,3.275,.018,1.271,brass,gold],[.887,3.29,.047,1.288,0xcab28d,marble]])box(0,y,0,w,h,d,c,m)
  box(0,.479,.565,2.868,.525,.031,blue,marble)
  for(const s of sides){
    for(let j=0;j<6;j++)box(s*(1.237+j*.046),.474,.595,.026,.524,.079,j%2?brass:bronze,gold)
    for(let j=0;j<10;j++)rod([s*.208,.268,.598],[s*(.326+.094*j),.707,.598],.009,brass,gold,4)
    for(const t of sides)box(1.478*s,.474,.527*t,.115,.554,.11,bronze,gold)
  }
  ring(0,.49,.621,.222,.016,brass,gold,null,tau,36)
  plane(0,.487,.625,.334,.304,0xffffff,sign('M',1.11))
  at(1.214,.913,.145,-.32,()=>telephone(k))
}
