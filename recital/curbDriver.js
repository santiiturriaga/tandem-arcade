import * as T from 'three'
import {sides,PI} from '../mystery/world/noirKit.js'

const ink=0x171724,cloth=0x25304b,lapel=0x3c4962,skin=0xd78b5a,shade=0x95533a
const hair=0x392326,cream=0xf2dfbe,brass=0xeab362,chrome=0xc0cbce

// The cab faces -X. The driver's hips bear on the bench, with knees under
// the dash and both hands around the tilted wheel at ten and two.
export function chauffeur(k,cab,flush,steel){
  const {ball,rod,cyl,at,ring,pipe,wood}=k
  const z=.397
  at(0,0,z,0,()=>{
    ball(-.193,.784,0,.15,.109,.174,ink)
    ball(-.19,.973,0,.139,.238,.193,cloth,undefined,16,[0,0,.112])
    ball(-.208,1.112,0,.121,.094,.221,cloth,undefined,14)
    ball(-.306,1.094,0,.033,.114,.086,cream)
    ball(-.334,1.073,0,.013,.091,.037,0x8e3331)
    cyl(-.222,1.213,0,.066,.177,shade,undefined,12,.064)
    cyl(-.217,1.178,0,.093,.066,cream,undefined,14,.08)
    ring(-.634,1.03,0,.204,.016,ink,wood,[.414,PI/2,0])
    ring(-.632,1.03,0,.173,.005,chrome,steel,[.414,PI/2,0])
    rod([-.828,.941,0],[-.617,1.023,0],.027,chrome,steel)
    ball(-.624,1.03,0,.035,.046,.046,ink,steel)
    for(const s of sides){
      rod([-.629,1.03,0],[-.645,1.058,s*.194],.01,chrome,steel)
      rod([-.186,.782,s*.087],[-.556,.761,s*.115],.079,ink,undefined,10,.067)
      rod([-.556,.761,s*.115],[-.691,.602,s*.115],.064,ink,undefined,9,.047)
      ball(-.726,.601,s*.118,.116,.041,.05,ink)
      ball(-.298,1.076,s*.089,.033,.134,.058,lapel,undefined,10,[s*.56,0,.143])
      ball(-.208,1.089,s*.178,.083,.093,.076,cloth)
      const elbow=[-.361,.94,s*.232],wrist=[-.601,1.107,s*.182]
      rod([-.202,1.1,s*.174],elbow,.079,cloth,undefined,10,.066)
      ball(...elbow,.066,.068,.065,cloth)
      rod(elbow,wrist,.067,cloth,undefined,10,.049)
      rod([-.584,1.095,s*.187],[-.619,1.119,s*.18],.048,cream,undefined,10,.041)
      ball(-.565,1.09,s*.231,.011,.011,.007,brass)
      ball(-.654,1.131,s*.174,.064,.043,.038,skin,undefined,12,[0,0,-.41])
      for(let j=-1;j<=2;j++){
        const y=1.127+j*.015,x=-.684-(y-1.127)*.47,d=s*(.176-j*.01)
        rod([x,y,d+s*.022],[x-.018,y+.004,d-s*.015],.011,skin,undefined,7,.008)
      }
      ball(-.652,1.162,s*.148,.038,.016,.016,skin)
    }
  })
  flush(cab)
  const head=new T.Group()
  head.name='Chauffeur';head.position.set(-.222,1.348,z)
  ball(.002,-.006,0,.108,.139,.099,skin,undefined,18)
  ball(-.036,-.066,0,.082,.079,.086,skin,undefined,16)
  ball(-.082,-.112,0,.037,.031,.045,skin,undefined,12)
  ball(.05,.022,0,.087,.14,.111,hair,undefined,16)
  ball(-.102,-.014,0,.021,.043,.018,skin,undefined,10,[0,0,-.4])
  ball(-.124,-.035,0,.021,.015,.019,skin,undefined,12)
  ball(-.114,-.088,0,.005,.004,.031,0x7a3330)
  for(const s of sides){
    ball(.001,-.015,s*.097,.022,.036,.015,skin,undefined,12)
    ball(-.002,-.014,s*.109,.013,.023,.006,shade)
    ball(-.027,.026,s*.093,.018,.04,.008,hair)
    ball(-.093,.011,s*.042,.011,.009,.018,cream)
    ball(-.102,.01,s*.043,.006,.008,.008,ink)
    ball(-.096,.031,s*.043,.011,.006,.025,hair,undefined,10,[s*.12,0,0])
    ball(-.118,-.065,s*.018,.009,.009,.028,hair,undefined,10,[s*.18,0,0])
    ball(-.119,-.043,s*.013,.008,.005,.008,shade)
  }
  // A banded wool cap and a nickel badge catch the light through the glass.
  cyl(.006,.076,0,.124,.036,ink,undefined,18)
  ball(-.004,.118,0,.158,.069,.144,lapel,undefined,18)
  ball(-.116,.065,0,.09,.012,.109,ink,undefined,16,[0,0,.12])
  pipe([[-.063,.08,-.111],[-.127,.08,0],[-.063,.08,.111]],.004,brass)
  ball(-.145,.118,0,.014,.025,.022,brass)
  ball(-.156,.118,0,.006,.016,.013,ink)
  flush(head);cab.add(head)
}

export function checkMirror(head,t,reduced){
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const glance=ease((t-8.37)/1.1)-ease((t-11.64)/.93)
  const nod=ease((t-14.12)/.79)-ease((t-16.49)/.68)
  head.rotation.set(0,-.91*glance-1.13*nod-.08*Math.sin(t*1.78),
    reduced?0:.025*Math.sin(t*2.1)+.144*nod*Math.sin((t-14.72)*4.5),'YXZ')
}
