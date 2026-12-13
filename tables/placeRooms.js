import { seating, palms, classified } from './office.js'
import { limestone, brasserie, lawn, cloudBank } from './roomDecor.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { PI, tau, sides, surface, noise, path, oval as ellipse, landscape, pictureFrame } from '../mystery/world/noirKit.js'

const {sin,cos}=Math, flat=[-PI/2,0,0]
const brass=0xd3a65a, linen=0xfff2d6, ink=0x242432

function cushion(k) {
  const shapes=new Map()
  return(x,y,z,w,h,d,r,color,mat=k.matte,rot)=>{
    const key=[w,h,d,r].join()
    if(!shapes.has(key))shapes.set(key,new RoundedBoxGeometry(w,h,d,2,r))
    k.add(shapes.get(key),k.matrix(x,y,z,1,1,1,rot),color,mat)
  }
}

export function cabin(k){
  const {rnd,at,box,cyl,plane,ring,shade,wood,gold,basic,halo}=k
  const round=cushion(k), cream=0xe9d3b3, brown=0x723827
  const carpet=k.phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#24324b';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)
      path(c,[[32*i,32*j+16],[32*i+16,32*j],[32*i+32,32*j+16],[32*i+16,32*j+32],[32*i,32*j+16]],null,'#637181',1)
    noise(c,w,h,rnd,31,true)
  },true))
  plane(0,-2.66,.365,32,14.17,0xffffff,carpet,flat,10,3.5)
  shade(0,0,13,10,-2.64)
  // A curved fuselage with open, stepped portholes and walnut sill cabinets.
  function windowShape(w,h) {
    const s=new T.Shape()
    const r=w*.44,x=w/2,z=h/2
    s.moveTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z)
    s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r)
    s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z)
    s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r)
    s.closePath()
    return s
  }
  function rim(w,h,u,v){
    const frame=windowShape(w,h)
    frame.holes.push(windowShape(u,v))
    return new T.ShapeGeometry(frame,10)
  }
  const panel=new T.Shape()
  panel.moveTo(-1.92,-2.35);panel.lineTo(1.92,-2.35);panel.lineTo(1.92,2.35);panel.lineTo(-1.92,2.35)
  panel.closePath();panel.holes.push(windowShape(2.26,3.16))
  const outer=new T.ShapeGeometry(panel,10)
  const rims=[[rim(2.85,3.9,2.63,3.66),.04,0xbca58c],[rim(2.66,3.7,2.42,3.4),.07,linen],
    [rim(2.44,3.44,2.23,3.13),.083,0x87776b],[rim(2.26,3.16,2.13,3.01),.05,0x403e41]]
  // The opposite bank of windows becomes visible when circling the table.
  for(const side of sides)at(0,0,side<0?-6.72:7.45,side<0?0:PI,()=>{
    for(let i=-3;i<=3;i++)at(i*3.84,.82,0,0,()=>{
      k.add(outer,k.matrix(0,0,0,1,1,1),cream)
      for(const [geo,z,color] of rims)k.add(geo,k.matrix(0,0,z,1,1,1),color)
      // Recessed blind rails and individual reading controls.
      for(const s of sides)box(s*1.51,0,.024,.032,3.94,.029,0xcbb79e)
      box(0,2.135,.035,2.54,.27,.05,0xb59d85)
      for(let j=-6;j<=6;j++)box(j*.162,2.135,.072,.089,.098,.026,0x6f625c)
      for(const s of sides){
        cyl(s*1.16,2.135,.09,.09,.033,brass,gold,14,.09,[PI/2,0,0])
        cyl(s*1.16,2.135,.115,.068,.033,linen,basic,14,.068,[PI/2,0,0])
      }
      box(1.909,0,.021,.022,4.7,.02,0xae9780)
      round(0,1.57,.13,.55,.064,.09,.032,0x988473)
      box(0,-2.94,.2,3.82,1.35,.55,brown,wood)
      box(0,-2.7,.494,3.78,.04,.02,brass,gold)
      box(0,-2.51,.51,.52,.05,.08,brass,gold)
    })
    for(const end of sides){
      box(end*14.87,.82,0,2.86,4.7,.04,cream)
      box(end*14.87,-2.12,.19,2.86,1.35,.55,brown,wood)
    }
    for(const [y,d,h,color,mat] of [[-1.47,.8,.18,0x593224,wood],[-1.35,.86,.07,brass,gold],[-1.27,.9,.1,0xab6540,wood],[-1.18,.68,.05,0xffedb9,basic],[3.19,.41,.08,0xfdf9df,basic]]){
      box(0,y,d/2-.06,42,h,d,color,mat)
    }
    for(let i=0;i<=16;i++){
      const a=i*PI/32
      box(0,3.23+6.7*sin(a),6.7-6.7*cos(a),42,.22,.77,cream,k.matte,[a-PI/2,0,0])
    }
    for(let i=-3;i<=3;i++)halo(i*3.84,-1.19,.42,4,.38,0xffd889,.51)
  })
  // A swept wing with inset control surfaces and a raised tip.
  at(0,-2.78,-7.2,0,()=>{
    at(0,0,0,0,()=>{
      k.face([[-4,0],[2.8,0],[11,24],[9,24]],.18,0xd9e2e5,undefined,.028)
      for(let i=1;i<5;i++){
        const y=i*4
        k.rod([-4+.54*y,y,.215],[2.8+.34*y,y,.215],.023,0x69808b)
      }
      k.rod([1.6,.4,.215],[10.2,23,.215],.045,0x66717f)
    },-PI/2+.095)
    k.at(8.97,2,-23.5,0,()=>k.face([[0,0],[1.8,0],[2.35,2.82],[1.92,2.86]],.13,0x364988))
    halo(11.1,4.82,-23.4,.77,.78,0xff7266)
  })
  // Drifting cumulus banks seen through the actual openings.
  cloudBank(k)
  for(const s of sides){
    at(6.8*s,-2.66,-.76,-s*PI/2,()=>{
      shade(0,0,5,5)
      box(0,.5,0,2.8,1,2.8,brown,wood)
      round(0,1.1,0,3.14,.52,2.92,.22,cream)
      round(0,2.52,-1.26,3.16,3.25,.82,.35,0xb69574,undefined,[-.11,0,0])
      for(let i=-2;i<=2;i++)round(i*.5,2.5,-.806,.49,2.65,.38,.155,cream,undefined,[-.11,0,0])
      round(0,3.79,-.766,2.65,.93,.63,.25,0xf2e1c4)
      for(const a of sides){
        round(a*1.66,1.2,0,.48,1.77,2.87,.15,brown,wood)
        round(a*1.66,2.13,0,.52,.16,2.89,.064,brass,gold)
        round(a*1.66,2.25,0,.54,.2,2.9,.095,cream)
        cyl(a*1.66,2.35,.89,.195,.018,ink)
        ring(a*1.66,2.367,.89,.2,.014,brass,gold,flat)
      }
    })
    at(s*16,0,0,-s*PI/2,()=>{
      box(0,3.66,0,15.3,12.9,.34,brown,wood)
      round(0,1,.24,4,7.76,.26,.13,brass,gold)
      round(0,1,.42,3.86,7.61,.27,.13,0x6a3f2d,wood)
      for(const j of sides){
        box(j*2.22,1,.27,.062,7.72,.096,brass,gold)
        for(const y of [.2,2.52,4.84]){
          box(j*4.49,y,.218,3.95,2.16,.19,0x4e2b25,wood)
          box(j*4.49,y,.322,3.82,2.02,.048,0x82533b,wood)
          box(j*4.49,y-.86,.385,3.73,.047,.058,brass,gold)
          box(j*4.49,y+.66,.399,.7,.085,.1,brass,gold)
        }
        box(j*4.52,-1.05,.54,4.03,.12,.98,brass,gold)
        box(j*4.52,-1.87,.49,4.03,1.5,.92,0x563129,wood)
        box(j*2.36,1.1,.36,.046,7.2,.074,0xffddb0,basic)
      }
      box(1.45,.3,.63,.08,.92,.1,brass,gold)
    })
  }
  k.light(-3,3,-4,0xc2e6ff,19,9)
}




function eiffel(k) {
  const {box,rod,at,pipe,basic,halo}=k
  const iron=0x4e3541,light=0xffc36b
  const levels=[[0,1.3,.44],[1.22,.74,.32],[2.12,.43,.22],[3.5,.22,.12],[5.62,.095,.076]]
  for(let f=0;f<4;f++)at(0,0,0,f*PI/2,()=>{
    for(let j=0;j<levels.length-1;j++){
      const [y0,x0,w0]=levels[j],[y1,x1,w1]=levels[j+1]
      const pt=(u,s)=>[x0+(x1-x0)*u+s*(w0+(w1-w0)*u)*.5,y0+u*(y1-y0),x0+(x1-x0)*u+(w0+(w1-w0)*u)*.5]
      for(const a of sides)rod(pt(0,a),pt(1,a),.036-j*.006,iron,undefined,5)
      for(let i=0;i<5;i++){
        const t=i/5
        for(const a of sides)rod(pt(t,a),pt(t+.2,-a),.015,iron,undefined,4)
        const [x,y,z]=pt(t,1)
        box(x,y,z,.037,.037,.037,light,basic)
      }
      const inner=(u,s)=>{const p=pt(u,s);return [p[2],p[1],p[0]]}
      for(const a of sides)rod(inner(0,a),inner(1,a),.026,iron,undefined,5)
      if(j>0){
        const a=pt(0,-1),b=pt(1,-1)
        rod(a,[-b[0],b[1],b[2]],.018,iron,undefined,5)
        rod(b,[-a[0],a[1],a[2]],.018,iron,undefined,5)
      }
    }
    const arc=[]
    for(let i=-10;i<=10;i++){
      const t=i/10,y=1.06*Math.sqrt(1-t*t)
      arc.push([t*1.14,y,1.46-y*.48])
    }
    pipe(arc,.053,iron,undefined,26)
  })
  for(const [y,w] of [[1.23,2.01],[2.13,1.26],[5.55,.55]]){
    box(0,y,0,w,.15,w,iron)
    box(0,y+.045,0,w+.025,.03,w+.025,light,basic)
  }
  box(0,5.71,0,.29,.27,.29,iron)
  rod([0,5.82,0],[0,6.47,0],.04,iron,undefined,7,.017)
  halo(0,6.45,0,.48,.48,0xff9251,2)
}

function patron(k,coat,hair,skin,beret){
  const {ball,cyl,rod,ring,wood}=k
  const chair=0x834833
  cyl(0,.89,0,.52,.17,chair,wood,18)
  for(const s of sides){
    for(const j of sides)rod([s*.32,.92,j*.32],[s*.41,0,j*.41],.048,chair,wood)
    rod([s*.42,.91,-.31],[s*.42,1.77,-.4],.049,chair,wood)
    rod([s*.24,1.12,.28],[s*.24,1,.78],.17,ink)
    rod([s*.24,1,.78],[s*.24,.2,.72],.14,ink)
    ball(s*.24,.13,.83,.16,.12,.26,hair)
    rod([s*.38,1.93,0],[s*.5,1.51,.35],.17,coat)
    rod([s*.5,1.51,.35],[s*.29,1.68,.84],.135,coat)
    ball(s*.28,1.7,.86,.145,.13,.15,skin)
  }
  k.pipe([[-.42,1.52,-.4],[-.4,1.92,-.42],[0,2.05,-.5],[.4,1.92,-.42],[.42,1.52,-.4]],.055,chair,wood)
  for(let j=-2;j<=2;j++)rod([j*.127,.97,-.34],[j*.132,1.97,-.45],.032,chair,wood)
  ball(0,1.57,0,.483,.638,.33,coat,undefined,14)
  cyl(0,2.145,0,.159,.39,skin)
  cyl(0,2.103,0,.218,.155,linen,undefined,14,.202)
  for(const s of sides){
    rod([s*.2,2.091,.17],[0,1.69,.325],.055,coat,undefined,6,.035)
    ball(s*.49,1.51,.352,.146,.153,.147,coat)
  }
  for(let j=0;j<3;j++)ball(0,1.68-j*.163,.332,.024,.024,.018,brass,k.gold,6)
  // Leave the seated bodies in the architecture batch. Each head pivots at
  // its collar so the patrons can nod and turn independently in conversation.
  const head=k.matte.clone()
  const pivot=new T.Vector3().setFromMatrixPosition(k.matrix(0,2.11,0,1,1,1))
  const rotation=new T.Matrix3(),m=new T.Matrix4(),euler=new T.Euler()
  const phase=pivot.x+2*pivot.z
  head.onBeforeCompile=shader=>{
    shader.uniforms.collar={value:pivot}
    shader.uniforms.nod={value:rotation}
    shader.vertexShader='uniform mat3 nod; uniform vec3 collar;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=nod*objectNormal;')
      .replace('#include <begin_vertex>','vec3 transformed=collar+nod*(position-collar);')
  }
  k.animate(t=>{
    const a=t+phase,b=.064*sin(a*4.28)*Math.max(0,sin(a*.93))
    euler.set(b,.21*sin(a*1.47)+.07*cos(a*3),.05*cos(a*.84))
    rotation.setFromMatrix4(m.makeRotationFromEuler(euler))
  })
  const feature=(x,y,z,w,h,d,col,n,rot)=>ball(x,y,z,w,h,d,col,head,n,rot)
  // Narrow jaw, cheek planes, inset lids and individual hair silhouettes.
  feature(0,2.582,.014,.321,.406,.344,skin,18)
  feature(0,2.411,.12,.262,.249,.253,skin,16)
  feature(0,2.689,-.059,.353,.35,.37,hair,16)
  feature(-.065,2.892,.192,.299,.108,.167,hair,14,[0,.17,.19])
  for(const s of sides){
    feature(s*.315,2.503,.02,.055,.093,.053,skin)
    feature(s*.285,2.675,.108,.048,.14,.087,hair)
    feature(s*.131,2.557,.333,.059,.017,.015,0xffeed6,8,[0,s*.32,0])
    feature(s*.125,2.557,.346,.021,.022,.012,ink,8)
    feature(s*.136,2.613,.324,.073,.016,.021,hair,9,[0,s*.32,-s*.09])
  }
  feature(0,2.498,.367,.043,.1,.049,skin,10,[-.27,0,0])
  feature(0,2.433,.391,.053,.044,.047,skin,9)
  k.pipe([[-.077,2.35,.353],[0,2.338,.365],[.077,2.35,.353]],.011,0x8b483b,head,6)
  if(beret){
    feature(-.049,2.991,.005,.404,.138,.366,beret,16,[0,0,.16])
    cyl(-.11,3.122,0,.023,.068,beret,head)
  }else{
    feature(0,2.504,-.238,.32,.34,.16,hair,12)
    feature(0,2.69,-.411,.174,.165,.161,hair,12)
  }
}

export function paris(k){
  const {rnd,choose,at,box,cyl,ball,rod,plane,shade,ring,basic,wood,gold,halo}=k
  at(0,-5.8,-14.2,-.21,()=>eiffel(k))
  // Mansard roofs, lit apartments and chimney pots around the terrace.
  const walls=['#e7ae8d','#ffd7ac','#d59e83'].map(t=>limestone(k,t))
  const glass=brasserie(k,false),sign=brasserie(k,true)
  for(let i=0;i<66;i++){
    const a=i*2.4,r=16+rnd()*19,h=-6+rnd()*5,x=sin(a)*r,z=cos(a)*r
    if(Math.abs(x)<4&&z<0)continue
    at(x,h,z,a+PI,()=>{
      box(0,-5.5,0,4.55,11,4,0xffffff,choose(walls))
      box(0,0,0,4.69,.18,4.25,linen)
      cyl(0,.61,0,3.17,1.17,0x42506a,undefined,4,2.06,[0,PI/4,0])
      box(.94,1.31,.13,.61,.92,.38,0xb26650)
      for(let k=-1;k<2;k++)cyl(.94+k*.19,1.86,.13,.071,.32,0x713835)
      for(const j of [-1,0,1]){
        box(j*1.41,.415,1.897,.66,.79,.48,0xd2aa8b)
        box(j*1.41,.422,2.146,.492,.595,.036,0x453b48)
        box(j*1.41,.422,2.171,.398,.505,.023,choose([0xffc976,0x66657a]),basic)
        box(j*1.41,.838,1.925,.79,.089,.63,0x3e3b50)
      }
      for(const y of [-.04,-3.65,-7.29])box(0,y,2.073,4.73,.091,.32,linen)
    })
  }
  plane(0,-10.2,0,100,100,0x95665d,undefined,flat)
  for(let i=0;i<72;i++){
    const x=rnd()*70-35,z=-19-rnd()*20
    if(Math.abs(x)<2.1&&z>-27)continue
    box(x,-8,z,3.1,8.2,3.7,choose([0xd9957e,0xe7a786,0xf1ba93,0xb97970]))
    cyl(x,-3.6,z,2.46,1.14,0x64576a,undefined,4,1.18,[0,PI/4,0])
    for(let j=-1;j<=1;j++)for(let m=0;m<3;m++){
      box(x+j*.77,-4.6-m*1.32,z+1.872,.414,.72,.057,(i+j+m)%3?0x6e5260:0xffcb77,basic)
    }
  }
  const tile=k.phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#e1b896';c.fillRect(0,0,w,h)
    path(c,[[0,0],[23,0],[0,23]],'#3c454b')
    path(c,[[128,0],[128,23],[105,0]],'#3c454b')
    path(c,[[0,128],[0,105],[23,128]],'#3c454b')
    path(c,[[128,128],[105,128],[128,105]],'#3c454b')
    c.strokeStyle='#674e42';c.strokeRect(1,1,126,126)
    noise(c,w,h,rnd,29)
  },true))
  plane(0,-2.63,1.85,23,18,0xffffff,tile,flat,28,22)
  shade(0,0,12,10,-2.617)
  for(const s of sides){
    at(s*6.83,-2.62,-4.5,0,()=>{
      shade(0,0,4.6,4.6)
      cyl(0,1.58,0,1.08,.19,brass,gold,36)
      cyl(0,1.69,0,1.04,.04,linen,k.marble,36)
      cyl(0,.82,0,.104,1.52,ink)
      cyl(0,.08,0,.57,.12,ink,undefined,20,.4)
      cyl(0,1.87,-.392,.124,.324,0x426460,undefined,12,.081)
      for(let j=-2;j<=2;j++){
        rod([0,2,-.392],[j*.093,2.28+.057*cos(j),-.39+.085*sin(j)],.013,0x406435)
        ball(j*.093,2.28+.057*cos(j),-.39+.085*sin(j),.082,.065,.08,j%2?0xa72e3b:linen)
      }
      for(const a of sides){
        const b=(a*.78-.5*s)*1.91
        at(sin(b)*1.71,0,cos(b)*1.71,PI+b,()=>{
          patron(k,choose([0x264157,0x79352f,0x304c47,0xa07148]),choose([0x21182a,0x653e36,0xb4753a]),choose([0xffc18d,0x9e624a,0xf7b683]),a===s?0:s===1?0x762936:0x283e60)
        })
        cyl(a*.56,1.75,.12,.28,.039,linen)
        cyl(a*.56,1.873,.12,.154,.22,linen,undefined,14,.19)
        cyl(a*.56,1.99,.12,.16,.01,0x673729)
        ring(a*.56+.191,1.888,.12,.073,.027,linen)
      }
    })
    at(s*5.07,-2.63,-6.74,0,()=>{
      cyl(0,1.76,0,.077,3.52,ink)
      cyl(0,.53,0,.2,1.06,ink,undefined,12,.105)
      for(const y of [1.04,3.32,3.47])cyl(0,y,0,.162,.073,brass,gold)
      cyl(0,3.88,0,.24,.73,0xffedb7,basic,6,.346)
      for(let i=0;i<6;i++)at(0,0,0,i*PI/3,()=>rod([0,3.5,.24],[0,4.26,.35],.022,ink))
      cyl(0,4.37,0,.464,.26,ink,undefined,6,.092)
      ball(0,4.58,0,.077,.1,.077,brass,gold)
      halo(0,3.94,0,2.6,2.6,0xffb044,1.45)
    })
    // Café walls and striped awnings on each side of the roof.
    at(s*10.9,-2.63,0,-s*PI/2,()=>{
      box(0,3,0,14,6,.28,0x184c4b,wood)
      for(let j=-2;j<=2;j++){
        box(j*2.74,3.2,.16,2.42,4,.13,brass,gold)
        plane(j*2.74,3.2,.301,2.29,3.88,0xffffff,j===0?sign:glass)
        box(j*2.74,1.18,.38,2.47,.103,.41,0x482a22,wood)
        box(j*2.74,.641,.17,2.29,.84,.075,0x092e30,wood)
        box(j*2.74,.64,.221,2.12,.67,.052,0x245451,wood)
        for(const y of [2.11,4.27])box(j*2.74,y,.34,2.33,.052,.084,0x183632)
        if(!j)continue
        for(let i=-1;i<=1;i++)box(j*2.74+i*.72,3.2,.32,.07,3.88,.11,0x1a3a3a)
      }
      for(let j=-11;j<=11;j++){
        const c=j%2?0xaf2936:linen
        box(j*.61,5.48,1.84,.615,.12,3.57,c,undefined,[.29,0,0])
        box(j*.61,4.79,3.54,.615,.44,.12,c)
        ball(j*.61,4.54,3.54,.31,.198,.064,c)
      }
    })
    for(let j=-1;j<=1;j++)at(s*(3.7+1.59*j),-2.61,-6.79,0,()=>{
      box(0,.28,0,1.57,.52,.58,0x1a5551,wood)
      box(0,.56,0,1.59,.065,.63,brass,gold)
      for(let i=0;i<19;i++){
        const x=rnd()*1.48-.74,y=.64+rnd()*.31,z=rnd()*.59-.29
        ball(x,y,z,.19,.22,.17,choose([0x266446,0x50894f,0x738338]),undefined,7)
        ball(x,y+.18,z,.106,.107,.109,choose([0xf34045,0xff9476,0xde2341,0xf9e5ab]),undefined,7)
      }
    })
  }
  // Finish the terrace behind the player with a second balustrade and
  // strings of tungsten bulbs hung from wrought iron posts.
  at(0,-2.63,10.5,PI,()=>{
    for(const y of [.17,1,1.32])box(0,y,0,22,.069,.068,ink)
    for(let i=-29;i<=29;i++)box(i*.377,.65,0,.049,1.32,.049,ink)
    for(let i=-2;i<=2;i++){
      cyl(i*5.45,2.4,0,.06,4.8,ink)
      ball(i*5.45,4.84,0,.094,.123,.094,brass,gold)
      if(i===2)break
      const cord=[]
      for(let j=0;j<=10;j++){
        const x=(i+j*.1)*5.45,y=4.62-.7*sin(j*PI*.1)
        cord.push([x,y,0])
        if(j%2){
          cyl(x,y-.073,0,.042,.152,ink)
          ball(x,y-.2,0,.091,.114,.091,0xffde93,basic)
          halo(x,y-.19,.033,1.25,1.25,0xffbb5b,1.2)
        }
      }
      k.pipe(cord,.022,ink,undefined,16,4)
    }
    for(const s of sides){
      for(const y of [.18,1.32])box(s*10.9,y,1.8,.079,.079,3.6,ink)
      for(let i=1;i<10;i++)box(s*10.9,.65,i*.377,.049,1.32,.049,ink)
      at(s*6.5,0,2.08,0,()=>{
        shade(0,0,4.5,3.8)
        cyl(0,.81,0,.115,1.62,ink)
        cyl(0,.083,0,.53,.12,ink,undefined,18,.4)
        cyl(0,1.62,0,1.04,.124,brass,gold,24)
        cyl(0,1.705,0,.99,.065,linen,k.marble,24)
        for(const j of sides){
          cyl(j*1.38,.92,0,.46,.14,0x74362c,wood)
          for(const a of sides)for(const b of sides)
            rod([j*1.38+a*.27,.92,.27*b],[j*1.38+a*.36,0,.36*b],.045,ink)
          k.pipe([[j*1.69,.89,-.31],[j*1.76,1.91,-.34],[j*1.85,2.04,0],[j*1.76,1.91,.34],[j*1.69,.89,.31]],.052,0x74362c,wood)
        }
        cyl(0,1.959,0,.139,.42,0xffdea2,basic)
        halo(0,2.11,0,1.6,1.6,0xffae54,.72)
      })
    }
  })
  for(let i=-14;i<=14;i++){
    ring(i*.754,-1.786,-7,.313,.023,ink,undefined,undefined,tau,14,4)
    box(i*.754,-1.387,-7,.1,.125,.106,brass,gold)
  }
  box(0,-2.135,-7,22,.054,.076,ink)
  rod([-11,-1.38,-7],[11,-1.38,-7],.065,ink)
  for(let i=-29;i<=29;i++)rod([i*.377,-2.64,-7],[i*.377,-1.37,-7],.024,ink)
  k.swarm(60,new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xffb0a7}),()=>{
    const x=rnd()*18-9,y=rnd()*9,z=-rnd()*7-3.8
    return(t,o)=>{
      o.position.set(x+sin(t+y),6-(y+t*.72)%9,z+.3*cos(y+t))
      o.rotation.set(t*1.8+x,0,y+t*2)
      o.scale.set(.054,.017,.091)
    }
  })
}





function star(c,x,y,r,col) {
  const pts=Array.from({length:10},(_,i)=>{
    const a=PI*i/5,s=i%2?r*.42:r
    return [x+sin(a)*s,y-cos(a)*s]
  })
  path(c,pts,col)
}

// A custom embroidered eagle and shield for the carpet and standard.
function eagle(c) {
  for(const s of sides){
    c.save();c.scale(s,1)
    for(let i=0;i<9;i++){
      const w=139-i*8,y=-74+i*17
      path(c,[[20,3],[w-16,y-5],[w,y],[w-23,y+7],[21,28]],i%2?'#b47535':'#d89e52','#784322',1.5)
    }
    path(c,[[10,32],[62,76],[40,68],[26,80],[25,67],[1,59]],'#e9b444')
    c.restore()
  }
  path(c,[[-34,1],[-27,-50],[-48,-56],[-56,-46],[-53,-70],[-21,-80],[4,-74],[25,-26],[34,22]],'#fff8df')
  path(c,[[-45,-67],[-68,-55],[-49,-54]],'#e6a327')
  ellipse(c,-36,-67,3,3,'#151e2a')
  path(c,[[-43,-22],[43,-22],[38,34],[0,65],[-38,34]],'#faf4e1','#dda13f',4)
  c.fillStyle='#af2336'
  for(let i=-2;i<=2;i++)c.fillRect(i*14-4,1,8,53-Math.abs(i)*11)
  c.fillStyle='#2d4377';c.fillRect(-41,-21,82,23)
  for(let i=-2;i<=2;i++)star(c,i*15,-10,5,'#fff5e1')
}

function banner(k,x,z,american){
  const {cyl,ball,gold,shade,rnd}=k
  const h=5.68,y=-2.88
  shade(x,z,1.9,1.8,y+.02)
  cyl(x,y+.09,z,.5,.18,brass,gold,24,.42)
  cyl(x,y+h/2,z,.048,h,brass,gold)
  ball(x,y+h+.12,z,.116,.147,.116,brass,gold)
  const map=surface(416,672,(c,w,h)=>{
    c.fillStyle='#162d57';c.fillRect(0,0,w,h)
    if(american){
      for(let i=0;i<13;i++){
        c.fillStyle=i%2?'#fff4df':'#b81536';c.fillRect(i*32,0,32,h)
      }
      c.fillStyle='#142b57';c.fillRect(0,0,224,282)
      for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)star(c,19+i*37+(j%2)*18,20+j*30,12,'#fffdf6')
    }else{
      c.save()
      c.translate(208,326)
      c.scale(1.2,1.2)
      ellipse(c,0,0,157,157,'#dca859')
      ellipse(c,0,0,150,150,'#1e3966')
      for(let i=0;i<32;i++)star(c,sin(tau*i/32)*139,cos(tau*i/32)*139,7,'#fff6d4')
      c.scale(.89,.89);eagle(c)
      c.restore()
    }
    c.fillStyle='#e9b552';c.fillRect(0,h-18,w,18)
    noise(c,w,h,rnd,25,true)
  })
  const g=new T.PlaneGeometry(2.42,4.74,45,18)
  const p=g.attributes.position,uv=g.attributes.uv
  const mesh=k.mesh(g,new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0x241d19,shininess:14}),x,0,z)
  mesh.frustumCulled=false
  k.animate(t=>{
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i),a=u*17+sin(v*4+t)*.5
      const dx=(american?1:-1)*(.06+u*(1.18+.96*v))
      p.setXYZ(i,dx,y+h-.1-v*4.62-.42*u+.063*sin(a),.14+.29*sin(a)+.1*v*sin(t+u*4)+.24*v)
    }
    p.needsUpdate=true
    g.computeVertexNormals()
  })
}

export function oval(k) {
  const {rnd,choose,at,box,cyl,rod,ball,plane,shade,gold,wood,basic,halo}=k
  const round=cushion(k),caramel=0x8a4529,mahogany=0x522621
  plane(0,-2.97,0,34,33,0xc88e5e,wood,flat,4,16)
  const rug=k.phong(surface(1024,1024,(c,w,h)=>{
    c.translate(512,512)
    for(const [r,col] of [[510,'#e1ba73'],[501,'#183357'],[493,'#d6b266'],[489,'#1f3a5c'],[429,'#d3ad5d'],[421,'#31547b'],[418,'#d8b976'],[412,'#ead6af']])ellipse(c,0,0,r,r,col)
    for(let i=0;i<66;i++){
      c.rotate(tau/66)
      star(c,0,-459,17,'#f2ce88')
      if(i%2)path(c,[[0,0],[-19,-411],[19,-411]],'#eeddbd')
    }
    ellipse(c,0,0,205,205,'#b88944')
    ellipse(c,0,0,195,195,'#234666')
    eagle(c)
    noise(c,w,h,rnd,33,true)
  }),6,0x18110d,{transparent:true,alphaTest:.25})
  plane(0,-2.922,0,21,15.8,0xffffff,rug,flat)
  shade(0,0,13,10,-2.9)
  lawn(k)
  // Oval wall bays, garden doors and gold drapes.
  const picture=k.phong(landscape(rnd,true)),sunset=k.phong(landscape(rnd,false)),radius=11.16
  // Single-sided plaster is invisible from above the ceiling on steep orbits.
  plane(0,5.88,0,24,24,0xffedcf,k.matte,[PI/2,0,0])
  for(let i=-9;i<=9;i++){
    const a=i*tau/18
    if(i===9)continue
    at(sin(a)*radius,-2.98,-cos(a)*radius,-a,()=>{
      const window=Math.abs(i)<=1
      if(window){
        for(const s of sides)box(s*1.83,3.5,-.053,.123,7.1,.28,linen)
        box(0,8.55,0,4,3.28,.22,0xf4debe)
        box(0,7,.575,3.79,.239,.379,brass,gold)
        for(let j=-2;j<=2;j++)box(j*.88,3.48,.14,.069,6.93,.146,linen)
        for(let j=0;j<7;j++)box(0,j*1.15,.135,3.88,.064,.12,linen)
        box(0,.48,.04,3.86,.94,.19,linen)
        for(const s of sides){
          // Gather the pleats at each tieback, then fan them toward the hem.
          const fabric=new T.PlaneGeometry(1,1,36,16)
          const pos=fabric.attributes.position
          for(let j=0;j<pos.count;j++){
            const u=pos.getX(j)+.5,v=pos.getY(j)+.5,y=v*6.89
            const gather=Math.abs(y-2.59)/(y<2.59?2.59:4.3)
            const x=1.98-(.46+.49*gather**1.52)*(.5-s*(u-.5))
            const wave=cos(12*PI*u+gather*.6)
            pos.setXYZ(j,s*x,.07+y+.049*wave,.423+(.071+gather*.055)*wave)
          }
          fabric.computeVertexNormals()
          k.add(fabric,k.matrix(0,0,0,1,1,1),0xe2a042)
          box(s*1.74,2.59,.43,.566,.166,.355,brass,gold)
          k.pipe([[s*1.56,2.6,.624],[s*1.49,2.46,.638],[s*1.51,2.21,.619]],.023,brass,gold,8)
          cyl(s*1.51,2.12,.619,.074,.229,brass,gold,9,.026)
          for(let j=0;j<5;j++){
            const h=6.89-j*.078
            k.pipe([[0,h,.63],[s*.8,h-.266,.69],[s*1.42,h-.144,.69],[s*1.92,6.94,.67]],.069,j===4?brass:0xeab052,j===4?gold:k.matte,16,6)
          }
        }
      }else{
        box(0,3.38,0,4,12,.23,0xf6e1bd)
        for(let j=-3;j<=3;j++)box(j*.534,3.4,.126,.05,9,.014,0xead3ae)
        if(Math.abs(i)===4||Math.abs(i)===8){
          // Walnut library bays with individual leather spines and gilt tooling.
          box(0,2.59,.21,3.26,5.18,.25,mahogany,wood)
          for(const s of sides)box(s*1.59,2.59,.49,.135,5.18,.62,caramel,wood)
          for(let row=0;row<5;row++){
            const y=.98+row*1.015
            box(0,y,.51,3.29,.11,.68,caramel,wood)
            box(0,y,.858,3.26,.026,.019,brass,gold)
            if(row===4)break
            for(let j=0;j<15;j++){
              const x=(j-7)*.198,h=.601+rnd()*.29,z=.591+rnd()*.059
              box(x,y+.061+h*.5,z,.186,h,.31,choose([0x21344a,0x6d2a21,0x33443a,0x8a5332,0x492c29]))
              for(const dy of [.15,h-.066,h-.165])box(x,y+dy,z+.16,.161,.023,.009,brass,gold)
            }
          }
          for(const s of sides){
            box(s*.756,.51,.604,1.45,.84,.31,caramel,wood)
            ball(s*.137,.61,.814,.058,.058,.058,brass,gold)
          }
        }else if(i===-9){
          box(0,1.26,.26,3.25,2.52,.31,linen,k.marble)
          box(0,1.06,.426,2.46,1.94,.04,0x332422)
          box(0,.94,.468,2.17,1.68,.056,0x161319)
          for(const y of [.11,2.33,2.55])box(0,y,.451,3.57,.162,.91,linen,k.marble)
          for(const s of sides){
            cyl(s*1.432,1.27,.629,.132,2.24,linen,k.marble)
            cyl(s*1.32,2.978,.51,.056,.719,brass,gold)
            cyl(s*1.32,3.456,.51,.226,.45,0xffedbc,basic,12,.135)
            halo(s*1.32,3.38,.67,1.5,1.5,0xffcf84,.69)
            rod([s*.89,.323,.59],[-s*.83,.521,.711],.126,mahogany,wood)
          }
          at(0,4.22,.244,0,()=>pictureFrame(k,1.79,2.2,picture))
        }else if(Math.abs(i)%2===0)at(0,3.88,.18,0,()=>pictureFrame(k,2.47,1.8,i<0?picture:sunset))
        else{
          box(0,2.36,.2,2.54,4.79,.15,linen)
          for(const y of [1.26,3.55])for(const s of sides){
            box(s*.55,y,.29,.97,2.04,.13,0xdfc8a3)
            box(s*.55,y,.358,.82,1.88,.06,linen)
          }
          ball(.89,2.23,.5,.093,.093,.114,brass,gold)
        }
      }
      for(const y of [.18,1.16,6.96,7.24])box(0,y,.19,4,.158,.28,linen)
      box(-1.903,3.57,.18,.22,7.2,.29,linen)
    })
  }
  seating(k,round)
  palms(k)
  banner(k,-6.1,-7.18,true)
  banner(k,6.1,-7.18,false)
  at(0,-2.89,-7.22,0,()=>{
    shade(0,0,10.5,5.4)
    round(0,2.72,-1.85,2.21,2.81,.58,.28,0x433232)
    for(let i=-2;i<=2;i++)round(i*.366,3.04,-1.56,.36,1.84,.26,.124,0x604035)
    box(0,1.12,0,6.75,2.25,2.32,caramel,wood)
    for(const s of sides){
      for(const x of [1.47,3.22]){
        box(s*x,1.17,1.22,.24,2.17,.25,mahogany,wood)
        for(let j=-1;j<=1;j++)cyl(s*x+j*.075,1.19,1.36,.039,1.89,caramel,wood,7)
      }
      for(let i=0;i<3;i++){
        box(s*2.35,.5+i*.679,1.19,1.41,.586,.142,mahogany,wood)
        box(s*2.35,.5+i*.679,1.274,1.25,.417,.07,caramel,wood)
        ball(s*2.35,.5+i*.679,1.36,.117,.08,.078,brass,gold)
      }
    }
    for(const [y,w,c] of [[.12,7.04,mahogany],[2.24,7.09,mahogany],[2.41,7.27,caramel]])box(0,y,0,w,.19,2.76,c,wood)
    box(0,1.18,1.193,2.64,1.84,.115,mahogany,wood)
    box(0,1.18,1.263,2.4,1.62,.077,caramel,wood)
    for(let j=-2;j<=2;j++)box(j*.419,1.18,1.319,.05,1.39,.051,mahogany,wood)
    const escutcheon=k.phong(surface(384,384,(c,w,h)=>{
      c.translate(w/2,h/2)
      ellipse(c,0,0,191,191,'#40221b')
      ellipse(c,0,0,181,181,'#bd8240')
      ellipse(c,0,0,175,175,'#59311e')
      for(let i=0;i<40;i++)star(c,155*sin(i*tau/40),155*cos(i*tau/40),6,'#e6b876')
      eagle(c)
      noise(c,w,h,rnd,25)
    }),26,0x704429,{alphaTest:.5})
    cyl(0,1.18,1.365,.677,.114,mahogany,wood,48,.693,[PI/2,0,0])
    plane(0,1.18,1.426,1.35,1.35,0xffffff,escutcheon)
    k.ring(0,1.18,1.437,.684,.024,brass,gold)
    for(const s of sides){
      box(s*1.7,2.56,-.86,.79,.086,.68,0x433029,wood)
      box(s*1.7,2.65,-.86,.742,.087,.632,0x263f4d)
      box(s*1.7,2.701,-.86,.696,.017,.569,brass,gold)
    }
    box(0,2.522,.04,3.45,.039,1.82,0x1e413d)
    for(const s of sides){
      box(0,2.544,.04+s*.84,3.31,.005,.016,brass,gold)
      box(s*1.647,2.544,.04,.016,.005,1.68,brass,gold)
    }
    classified(k)
    box(1.409,2.585,0,.052,.055,.96,brass,gold,[0,-.19,0])
    cyl(-2.52,2.58,-.15,.38,.12,brass,gold,24)
    cyl(-2.52,3.09,-.15,.047,1.09,brass,gold)
    cyl(-2.52,3.78,-.15,.51,.64,0xffefc9,basic,26,.336)
    halo(-2.52,3.68,.28,1.96,1.96,0xffce78,.71)
    round(2.48,2.68,-.18,1.14,.27,.74,.093,ink)
    round(2.48,2.89,-.31,1.15,.23,.26,.101,0x121823)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)box(2.48+i*.132,2.83,-.11+.093*j,.094,.02,.071,linen)
    cyl(2.5,2.61,.68,.244,.13,brass,gold,24)
    cyl(2.5,2.72,.68,.196,.16,0xc42829,undefined,22)
  })
  k.light(-2.52,.78,-7,0xffcd76,7,4.2)
}
