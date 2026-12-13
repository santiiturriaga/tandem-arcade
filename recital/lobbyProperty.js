import * as T from 'three'
import {PI,tau,sides} from '../mystery/world/noirKit.js'
import {suitcase} from './lobbyProps.js'
import {propertyShelf} from './lobbyLayout.js'

const {sin,cos}=Math
const gold=0xe4bc83,bronze=0xa36a43,walnut=0x774029,rose=0x47231e,ink=0x171520,ebony=0x23151a
const ivory=0xf6dfb6,navy=0x273451,wine=0x79203b,plum=0x512534,camel=0xbd7750
const flat=[-PI/2,0,0],front=[PI/2,0,0],fabrics=[wine,navy,camel,ink,0xa79286,plum,0x674133,0x536583]

function hat(k,color,band){
  const {ball,cyl,velvet}=k
  ball(0,.03,0,.252,.032,.207,color,velvet,14)
  cyl(0,.11,0,.147,.146,color,velvet,16,.125)
  ball(0,.18,0,.126,.025,.125,color,velvet,12)
  cyl(0,.083,0,.15,.047,band,velvet,16,.144)
  for(const s of sides)ball(.053+s*.032,.083,.137,.036,.025,.018,band,velvet,7)
}

function parcel(k,color,r){
  const {cyl,ring,velvet}=k
  cyl(0,.155,0,r,.31,color,velvet,20)
  cyl(0,.291,0,r+.009,.063,ivory,velvet,20)
  for(const y of [.02,.258,.312])ring(0,y,0,r+.007,.006,gold,k.gold,flat,tau,20,4)
  k.box(0,.15,r,.151,.093,.009,ivory)
  for(const y of [.129,.145,.163])k.box(0,y,r+.006,.092,.005,.005,walnut)
}

function camera(k){
  const {box,cyl,pipe,lacquer}=k
  box(0,.115,0,.35,.23,.162,ink,lacquer)
  for(const y of [.022,.216])box(0,y,0,.357,.034,.169,bronze,k.gold)
  for(const [z,r,h,c] of [[.093,.097,.042,bronze],[.14,.083,.061,ink],[.177,.082,.014,gold],[.187,.061,.008,0x27324b]])
    cyl(0,.116,z,r,h,c,c===gold?k.gold:lacquer,14,r,front)
  box(.085,.249,0,.102,.054,.104,ink,lacquer)
  box(.085,.25,.058,.069,.032,.014,ivory,k.glass)
  cyl(-.119,.249,0,.033,.025,gold,k.gold,9)
  pipe([[-.17,.165,0],[-.238,.085,.061],[-.186,.009,.219],[.021,.008,.249],[.213,.021,.15],[.171,.154,0]],.012,rose,k.wood,16)
}

function violin(k){
  const {ball,box,rod}=k
  k.at(-.348,.164,0,0,()=>{
    for(const [x,r] of [[0,.148],[.182,.111]]){
      ball(x,0,0,r,.061,r,0xac5025,k.wood,12)
      ball(x,.012,0,r*.94,.056,r*.94,camel,k.wood,12)
    }
    box(.451,.036,0,.571,.047,.061,walnut,k.wood)
    box(.38,.069,0,.51,.022,.058,ink)
    for(const z of [-.018,0,.018])rod([-.066,.082,z],[.701,.082,z],.003,gold,k.gold,4)
    for(const s of sides)for(const x of [.651,.711])ball(x,.057,s*.043,.018,.024,.024,ink,k.lacquer,6)
    box(.043,.089,0,.012,.032,.113,ivory)
    ball(.756,.058,0,.041,.043,.023,walnut,k.wood,7)
    rod([-.043,.188,-.104],[.743,.24,.132],.009,walnut,k.wood,6)
  },.92,0)
}

function letters(k,n){
  for(let j=0;j<n;j++){
    const a=.16*sin(j*4.4)
    k.at(.012*sin(j),j*.049+.021,0,a,()=>{
      k.box(0,0,0,.39,.047,.285,fabrics[(j+1)%8],k.wood)
      k.box(.008,0,.008,.387,.035,.281,ivory)
      for(const v of sides)k.box(.141*v,0,.15,.027,.049,.021,bronze,k.gold)
    })
  }
}

function bags(k){
  const {box,pipe,ball}=k
  box(0,.125,0,.408,.232,.186,wine,k.velvet)
  ball(0,.24,0,.205,.041,.094,wine,k.velvet,10)
  for(const s of sides)pipe([[-.116,.256,s*.033],[0,.381,s*.033],[.116,.256,s*.033]],.016,rose,k.wood,10)
  box(0,.157,.096,.331,.134,.018,plum,k.velvet)
  box(0,.102,.112,.075,.057,.023,gold,k.gold)
}

function bottles(k){
  for(let j=0;j<4;j++){
    const x=.145*(j-1.5),z=.087*sin(j*4),h=.149+.11*cos(j*4)**2
    k.cyl(x,h/2,z,.066,h,[wine,navy,camel,plum][j],k.lacquer,8,.064)
    k.cyl(x,h+.029,z,.065,.059,bronze,k.gold,8,.025)
    k.ball(x,h+.085,z,.035,.032,.037,ivory,k.marble,7)
    k.box(x,h*.52,z+.061,.077,.076,.01,ivory)
    k.box(x,h*.52,z+.069,.049,.016,.004,rose)
  }
}

function operaGlasses(k){
  for(const s of sides){
    const x=s*.082
    k.cyl(x,.083,0,.044,.156,ink,k.lacquer,12,.076,front)
    for(const [z,r] of [[-.082,.051],[.074,.078]])k.cyl(x,.083,z,r,.027,gold,k.gold,12,r,front)
    k.cyl(x,.083,.092,.064,.018,0x293048,k.lacquer,14,.061,front)
    k.rod([0,.104,.028],[x,.104,.028],.017,bronze,k.gold)
  }
  k.rod([.123,.083,0],[.301,.021,.103],.012,gold,k.gold)
}

function drawerFront(k,active){
  const {box,rod,ball,wood}=k
  box(0,1.024,.38,1.113,.373,.063,active?camel:walnut,wood)
  box(0,1.024,.418,1.029,.307,.019,rose,wood)
  box(0,1.024,.431,.983,.269,.013,active?0x924d29:walnut,wood)
  box(0,1.073,.444,.28,.108,.014,bronze,k.gold)
  box(0,1.073,.454,.242,.076,.009,ivory)
  if(active)k.plane(0,1.073,.461,.233,.071,0xffffff,k.sign('CLAIMS',3.3,'#ffe0a8','#43251a'))
  else for(let j=-1;j<=1;j++)box(0,1.073+j*.015,.46,.098+.022*j,.006,.006,ink)
  for(const s of sides){
    ball(s*.124,.964,.459,.031,.031,.036,gold,k.gold,7)
    rod([s*.124,.964,.459],[s*.124,.964,.509],.012,bronze,k.gold,6)
  }
  rod([-.125,.964,.509],[.125,.964,.509],.017,gold,k.gold,8)
}

// Only the center drawer is split from the room's static material batches.
export function claimDrawer(k){
  k.at(propertyShelf.x+.41,0,propertyShelf.z,-PI/2,()=>{
    drawerFront(k,true)
    k.box(0,.856,.03,1.071,.036,.641,walnut,k.wood)
    for(const s of sides)k.box(s*.523,.96,.027,.036,.208,.653,walnut,k.wood)
    k.box(0,.958,-.277,1.061,.206,.028,rose,k.wood)
    // A shallow velvet insert keeps the three clues within sight above
    // the drawer front when standing in the aisle.
    k.box(0,.976,.044,.999,.192,.592,plum,k.velvet)
    for(const s of sides)k.box(s*.513,1.065,.041,.03,.07,.592,walnut,k.wood)
    for(const side of sides)k.at(-.299+.07*side,1.095+.021*side,.029,side*.316,()=>{
      k.ball(0,.013,0,.081,.021,.115,ivory,k.velvet,10)
      k.box(0,.013,.119,.138,.031,.127,ivory,k.velvet)
      k.box(0,.022,.179,.153,.031,.027,camel,k.velvet)
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.036,l=.162+.013*(2-Math.abs(i-1))
        k.ball(x,.018,-.129,.018,.016,l*.5,ivory,k.velvet,7,[0,.051*(i-1.5),0])
      }
      k.ball(.077*side,.016,-.037,.021,.018,.074,ivory,k.velvet,8,[0,-side*.607,0])
      k.ball(.049*side,.04,.141,.011,.007,.011,gold,k.gold,7)
    })
    k.at(.287,1.123,-.064,-.142,()=>{
      for(const side of sides){
        const x=side*.098
        k.ring(x,0,0,.085,.006,gold,k.gold,flat,tau,24)
        k.cyl(x,0,0,.084,.003,0x9eb1d1,k.glass,20)
        k.rod([x*1.857,0,0],[-x*.556,-.014,-.052],.006,bronze,k.gold,6)
        k.rod([-x*.556,-.014,-.052],[-x*1.157,-.033,-.059],.009,ebony,k.lacquer,6)
      }
      k.pipe([[-.024,0,-.015],[0,.014,-.023],[.024,0,-.015]],.005,gold,k.gold,8)
    },.36)
    k.at(-.043,1.134,-.011,.114,()=>{
      k.box(0,0,0,.276,.011,.144,camel,k.wood)
      k.plane(.019,.007,0,.213,.115,0xffffff,k.sign('Nº  707',1.85,'#f9e3bb','#47291e'),flat)
      k.ring(-.106,.007,0,.017,.006,gold,k.gold,flat,tau,12)
      k.pipe([[-.106,.016,0],[-.143,.028,.075],[-.199,.011,.061],[-.106,.016,0]],.005,rose,k.wood,12)
    },.631)
  })
}

function archive(k){
  const {box,at,wood,plane,sign,pool}=k
  k.contact(0,0,6.69,1.42)
  box(0,1.63,-.338,6.14,3.16,.111,ebony,wood)
  for(const y of [.143,.787,1.254,1.888,2.524,3.15]){
    box(0,y,0,6.249,.076,.799,walnut,wood)
    box(0,y,.409,6.263,.025,.02,bronze,k.gold)
  }
  for(const [y,h,w,c] of [[.069,.136,6.32,ebony],[3.204,.062,6.32,gold],[3.303,.15,6.287,rose],[3.4,.058,6.433,walnut]]){
    box(0,y,0,w,h,.841,c,c===gold?k.gold:wood)
  }
  for(let i=0;i<=5;i++){
    const x=(i-2.5)*1.22
    box(x,1.646,0,.081,3.094,.855,rose,wood)
    for(const s of sides)box(x+s*.025,1.662,.431,.009,3.056,.012,gold,k.gold)
  }
  plane(0,3.303,.427,1.779,.144,0xffffff,sign('P E R S O N A L    E F F E C T S',12))
  for(let i=0;i<5;i++){
    const x=(i-2)*1.22
    at(x,0,0,0,()=>{
      if(i!==2)drawerFront(k,false)
      at(0,.184,.056,.09*sin(i*2),()=>suitcase(k,.891,.448,.502,fabrics[i]))
      for(let j=0;j<3;j++){
        const y=1.296+.636*j,n=(i+2*j)%5
        k.shade(0,.051,1.31,.729,y)
        if(i===0&&j===1){
          at(-.221,y,.073,.12,()=>bags(k))
          at(.206,y,.157,-.32,()=>operaGlasses(k))
        }else if(i===1&&j===2){
          at(-.192,y,.088,.101,()=>bottles(k))
          at(.326,y,.047,-.36,()=>parcel(k,plum,.152))
        }else if(i===2&&j===0){
          at(-.196,y,.027,-.193,()=>letters(k,3))
          at(-.199,y+.148,.026,.162,()=>hat(k,0xa27f70,plum))
          at(.276,y,.121,.109,()=>operaGlasses(k))
        }else if(i===4&&j===1){
          at(.103,y,.012,-.252,()=>bottles(k))
        }else if(n===0)at(0,y,.079,.04,()=>violin(k))
        else if(n===1){
          at(-.243,y,.015,.141,()=>parcel(k,navy,.228))
          at(.257,y,.068,-.157,()=>hat(k,camel,ink))
        }else if(n===2){
          at(-.241,y,.045,.202,()=>camera(k))
          at(.241,y,.042,-.13,()=>letters(k,5+j))
        }else if(n===3){
          at(-.222,y,.118,-.04,()=>bags(k))
          at(.257,y,.013,-.117,()=>parcel(k,wine,.195))
          at(.246,y+.324,.013,.456,()=>hat(k,ink,camel))
        }else at(0,y,.029,.015,()=>suitcase(k,.768,.375,.483,j?camel:walnut))
      }
      if(i%2===0){
        box(0,3.164,.444,.493,.042,.12,bronze,k.gold)
        box(0,3.136,.451,.445,.021,.084,0xffdfb1,k.basic)
        pool(0,2.363,.769,2.14,0xffcd8a,1.36)
      }
    })
  }
}

// A shaped, pleated shell with a shoulder yoke, two lapels and hanging sleeves.
function coat(k,c,long){
  const {box,rod,ball,velvet}=k
  const n=14,rows=[[0,.274,.148],[.08,.251,.131],[.54,.198,.114],[.79,.217,.121],[.927,.269,.11],[1,.079,.074]]
  const h=long?1.284:.953,base=1.77-h
  const geo=new T.PlaneGeometry(1,1,n,rows.length-1),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const a=i%(n+1)*tau/n,[v,w,d]=rows[Math.floor(i/(n+1))]
    p.setXYZ(i,w*sin(a),base+v*h+.021*cos(a*4)*(1-v),d*cos(a)+.012*cos(5*a)*(1-v))
  }
  geo.computeVertexNormals()
  k.add(geo,k.matrix(0,0,0,1,1,1),c,velvet)
  k.pipe([[0,1.76,0],[0,1.883,0],[.035,1.932,0],[0,1.983,0],[-.047,1.939,0]],.009,gold,k.gold,10)
  for(const s of sides){
    rod([0,1.834,0],[.244*s,1.689,0],.017,walnut,k.wood,6)
    rod([s*.196,1.637,0],[s*.266,.924,.061],.089,c,velvet,8,.067)
    rod([s*.265,.972,.058],[s*.271,.919,.061],.07,ebony,velvet,8)
    box(.074*s,1.594,.119,.094,.328,.031,ebony,velvet,[.126,0,-.391*s])
  }
  for(let i=0;i<4;i++)ball(.018,1.384-i*.129,.128,.013,.013,.012,bronze,k.gold,5)
}

function rail(k,j){
  const {at,cyl,rod,box}=k
  k.contact(0,0,3.072,1.083)
  for(const s of sides){
    cyl(1.303*s,1.046,0,.027,1.997,bronze,k.gold,10)
    for(const y of [.178,1.913,2.02])cyl(1.303*s,y,0,.052,.066,gold,k.gold,10)
    box(1.303*s,.087,0,.108,.143,.721,rose,k.wood)
  }
  rod([-1.303,1.944,0],[1.303,1.944,0],.029,gold,k.gold,10)
  box(0,.179,0,2.713,.068,.664,walnut,k.wood)
  for(let i=0;i<8;i++)at((i-3.5)*.303,0,.028*sin(i),1.094+.093*cos(i*5),()=>coat(k,fabrics[(j*4+i*3)%8],(i+j)%3!==0))
}

export function propertyRoom(k){
  // Local to room five: west doorway, east archive, south cloak rails.
  k.at(propertyShelf.x+.41-12,0,propertyShelf.z-5,-PI/2,()=>archive(k))
  for(let j=0;j<2;j++)k.at(-2.863+j*2.946,0,3.98,PI,()=>rail(k,j))
}

export function propertyDesk(k){
  const {at,box,plane,sign,wood}=k
  at(-.973,.889,-.023,.327,()=>hat(k,navy,bronze))
  at(.956,.888,-.073,-.177,()=>letters(k,5))
  at(-.338,.89,-.042,.145,()=>camera(k))
  for(let j=0;j<3;j++)box(.219,.89+.004*j,.164,.439,.005,.29,ivory,k.matte,[0,.158-j*.113,0])
  for(let j=0;j<4;j++)box(.225,.902,.112+j*.039,.266,.003,.006,walnut)
  box(0,1.062,-.338,1.509,.282,.069,rose,wood)
  plane(0,1.063,-.299,1.453,.238,0xffffff,sign('L O S T   P R O P E R T Y',6.12))
  box(0,.499,.431,1.643,.687,.093,rose,wood)
  box(0,.498,.485,1.453,.527,.028,bronze,k.gold)
  box(0,.498,.508,1.407,.486,.019,plum,k.velvet)
  plane(0,.498,.521,1.019,.166,0xffffff,sign('C L A I M S',6))
  k.pool(-.19,1.419,.298,1.941,0xffcf96,1.175)
}
