import * as T from 'three'
import {PI,tau,sides} from '../mystery/world/noirKit.js'

const brass=0xe4b56e,brassDark=0x976943,ivory=0xfff0d3,wine=0x862437,ink=0x183238,mahogany=0x522823
const flat=[-PI/2,0,0]
const {sin,cos}=Math

function chair(k){
  const {box,rod,wood,gold,velvet}=k
  const z=1.033
  for(const s of sides){
    for(const t of sides)rod([s*.193,.024,z+t*.192],[s*.16,.425,z+t*.166],.021,mahogany,wood,5,.032)
    rod([s*.184,.349,z+.16],[s*.204,.945,z+.243],.029,mahogany,wood,6)
    rod([s*.185,.437,z+.165],[s*.209,.92,z+.245],.013,brass,gold,5)
  }
  box(0,.425,z,.425,.073,.429,mahogany,wood)
  box(0,.49,z,.427,.082,.416,wine,velvet)
  box(0,.789,z+.222,.369,.327,.075,ink,velvet,[.14,0,0])
  box(0,.945,z+.248,.456,.061,.071,mahogany,wood)
  box(0,.988,z+.246,.39,.028,.055,brass,gold)
  for(const s of sides)rod([0,.667,z+.251],[s*.13,.915,z+.283],.009,brass,gold,4)
}

function service(k){
  const {box,cyl,rod,gold,marble,velvet}=k
  const z=.563
  cyl(0,.816,z,.193,.013,brass,gold,20)
  cyl(0,.83,z,.179,.022,ivory,marble,20,.188)
  cyl(0,.843,z,.142,.012,brassDark,gold,18)
  cyl(0,.852,z,.135,.011,ivory,marble,18)
  for(const s of sides){
    const x=.225*s
    box(x,.815,z+.055,.018,.011,.198,brass,gold)
    if(s>0)box(x,.816,z-.081,.028,.012,.133,ivory,gold)
    else for(let j=-1;j<=1;j++)box(x+j*.011,.817,z-.072,.005,.009,.09,ivory,gold)
  }
  box(.015,.875,z,.136,.035,.219,ink,velvet,[0,-.28,0])
  box(.015,.898,z,.141,.015,.042,brass,gold,[0,-.28,0])
  const x=.166,g=z-.184
  cyl(x,.816,g,.052,.008,brass,gold,9)
  rod([x,.82,g],[x,.917,g],.008,ivory,gold,5)
  cyl(x,.962,g,.02,.113,0xa8c9dd,k.glass,10,.057)
  cyl(x,.946,g,.016,.069,wine,k.lacquer,10,.043)
  cyl(x,1.019,g,.058,.005,ivory,gold,10)
}

// Cascading folds are a single strip, including the woven hem at the base.
function linen(k){
  const n=80,ys=[.804,.78,.281,.25,.211],g=new T.PlaneGeometry(1,1,n,ys.length-1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const a=i%(n+1)/n*tau,j=i/(n+1)|0
    const r=.829+.006*j+(j>1?.032:.004)*cos(16*a)
    p.setXYZ(i,r*sin(a),ys[j]+(j>1?.02*cos(a*8):0),r*cos(a))
  }
  g.computeVertexNormals()
  k.add(g,k.matrix(0,0,0,1,1,1),ivory,k.velvet,3,1)
  k.cyl(0,.79,0,.832,.028,ivory,k.velvet,40)
  k.ring(0,.266,0,.885,.012,brass,k.gold,flat,tau,40,4)
}

export function candle(k,x,y,z){
  const {cyl,ball,gold}=k
  cyl(x,y-.21,z,.044,.058,brass,gold,10,.061)
  cyl(x,y-.093,z,.023,.19,ivory,k.marble,9)
  ball(x,y+.039,z,.017,.044,.017,0xffdc7c,k.flame,7)
  for(const a of [0,PI/2,PI,PI*1.5])k.plane(x,y+.041,z,.41,.556,0xffaf4e,k.wax,[0,a,0])
  ball(x,y+.031,z,.011,.031,.012,0xfffbcb,k.flame,6)
}
export function supper(k){
  const {at,cyl,rod,ball,shade,gold,wood,velvet}=k
  shade(0,0,3.67,3.49,.021)
  cyl(0,.402,0,.11,.749,mahogany,wood,12,.081)
  cyl(0,.086,0,.39,.156,ink,wood,14,.156)
  linen(k)
  for(let i=0;i<6;i++)at(0,0,0,(i+.5)*PI/3,()=>{chair(k);service(k)})
  cyl(0,.848,0,.149,.077,brass,gold,16,.093)
  cyl(0,.987,0,.068,.221,ink,k.marble,12,.154)
  for(let j=0;j<9;j++){
    const a=j*2.4,d=.08+.064*(j%2),x=d*sin(a),z=d*cos(a)
    ball(x,1.144+.034*sin(a),z,.067,.086,.066,[wine,ivory,0xbc565a][j%3],velvet,6)
    ball(x*1.39,1.088,z*1.39,.074,.041,.061,0x355947,velvet,6)
  }
  for(let j=0;j<3;j++){
    const x=.191*sin(j*tau/3),z=.191*cos(j*tau/3)
    rod([0,.88,0],[x,1.169,z],.018,brass,gold,6)
    candle(k,x,1.391,z)
  }
  k.plane(0,.809,0,1.635,1.635,0xf59c4c,k.wax,flat)
  k.pool(0,1.32,0,1.74,0xffc175,1.89)
}
