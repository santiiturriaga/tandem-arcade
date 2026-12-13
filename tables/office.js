import * as T from 'three'
import { PI, sides, noise, surface } from '../mystery/world/noirKit.js'

const flat=[-PI/2,0,0], brass=0xd3a65a
const {sin,cos}=Math

// A pair of inward-facing three-seat sofas. A darker welt traces the
// cushion profile, with smaller embroidered scatter pillows at the ends.
export function seating(k,round){
  const {at,box,cyl,ball,shade,rod,gold,wood}=k
  const upholstery=k.phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#fff9eb'
    c.fillRect(0,0,w,h)
    noise(c,w,h,k.rnd,23,true)
  },true),5,0x151311)
  const seam=0xc2aa89,ivory=0xfff1d8
  for(const s of sides)at(s*5.61,-2.9,.08,-s*PI/2,()=>{
    shade(0,0,10.8,4.93)
    shade(0,.22,8.65,3.7,.02)
    for(const end of sides)for(const front of sides){
      const x=end*3.12,z=front*1.1
      cyl(x,.23,z,.135,.45,0x582b20,wood,12,.17)
      cyl(x,.084,z,.145,.077,brass,gold)
    }
    round(0,.38,0,6.96,.23,2.76,.102,0x75452a,wood)
    round(0,.694,0,7.24,.64,2.89,.19,0xd8c19e,upholstery)
    round(0,1.63,-1.12,7.19,2.36,.72,.29,0xe6cea9,upholstery,[-.083,0,0])
    for(const j of [-1,0,1]){
      const x=j*2.073
      round(x,1.15,.4,2.067,.523,2.2,.193,ivory,upholstery)
      round(x,1.1,.4,2.08,.084,2.224,.042,seam)
      round(x,2.08,-.553,2.08,1.606,.739,.31,ivory,upholstery,[-.18,0,0])
      round(x,2.14,-.57,2.086,1.52,.112,.054,seam,upholstery,[-.18,0,0])
      for(const dx of [-.41,.41])ball(x+dx,2.1,-.182,.046,.046,.019,0xcdb28e)
    }
    for(const end of sides){
      round(end*3.39,1.19,.12,.68,1.56,2.768,.28,0xe6cfac,upholstery)
      round(end*3.39,1.886,.127,.747,.439,2.788,.211,ivory,upholstery)
      shade(end*2.54,.24,2.19,1.45,1.418)
      at(end*2.63,1.895,.373,-end*.25,()=>{
        round(0,0,0,1.244,1.225,.475,.227,0x253d5d,upholstery)
        for(const x of sides){
          rod([x*.491,-.487,.209],[x*.491,.487,.209],.021,brass,gold)
          rod([-.49,x*.482,.209],[.49,x*.482,.209],.021,brass,gold)
        }
        for(let i=0;i<8;i++){
          const a=i*PI/4
          ball(.164*sin(a),.164*cos(a),.24,.048,.135,.017,brass,gold,7,[0,0,-a])
        }
        ball(0,0,.241,.087,.087,.022,brass,gold)
      },-.23,-end*.247)
    }
  })
}

// The leaf midrib arches up from the crown. Pairs of tapering leaflets
// bend away from it, with different sunlit and shadowed sides.
export function palms(k){
  const {at,rnd,choose,shade,wood,gold,cyl,ring,rod}=k
  const foliage=k.phong(null,8,0x202915,{side:T.DoubleSide})
  const leaf=new T.PlaneGeometry(1,1,2,5)
  const p=leaf.attributes.position
  for(let i=0;i<p.count;i++){
    const v=p.getY(i)+.5,u=p.getX(i)
    p.setXYZ(i,u*(.015+sin(v*PI)**.71),v,.44*v*v+.083*Math.abs(u))
  }
  leaf.computeVertexNormals()
  for(const s of sides)at(s*7.62,-2.91,-5.27,0,()=>{
    shade(0,0,3.67,3.45)
    cyl(0,.67,0,.581,1.28,0x254364,undefined,26,.808)
    for(const [y,r] of [[.1,.63],[.215,.627],[1.143,.801],[1.31,.84]])ring(0,y,0,r,.048,brass,gold,flat)
    cyl(0,1.29,0,.789,.044,0x433129,wood,24)
    for(let i=0;i<21;i++){
      const h=1.08+rnd()*2.27,d=.38+(3.43-h)*.52+rnd()*.29
      const tan=.83+rnd()*.46
      at(0,1.29,0,i*2.4+s*.48,()=>{
        const stem=t=>[0,h*t+tan*sin(PI*t)*.69,.16+d*t**1.35]
        let a=stem(0)
        for(let j=1;j<=7;j++){
          const u=j/7,b=stem(u)
          rod(a,b,.027-.017*u,0x5c7733,undefined,5)
          a=b
          if(j<2)continue
          for(const side of sides){
            const w=.52+.48*sin(u*PI),length=(.81+rnd()*.18)*w
            const rot=[.25+.97*u+.37*(3.5-h),side*(1.32-.93*u),.19*side]
            k.add(leaf,k.matrix(...b,.256*w,length,length,rot),
              choose([0x37652f,0x53813b,0x649338,0x2f6638,0x275633,0x447635]),foliage)
          }
        }
      })
    }
  })
}

export function classified(k){
  const {at,plane,box}=k
  const stamp=k.unlit(surface(768,480,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#f1c36e');g.addColorStop(1,'#ffdc94')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#583821';c.font='bold 28px monospace'
    c.fillText('EXECUTIVE OFFICE',36,51)
    for(let i=0;i<36;i++)c.fillRect(549+5*i,26,i%3?2:5,31)
    c.textAlign='center'
    c.save();c.translate(w/2,223);c.rotate(-.045)
    c.strokeStyle=c.fillStyle='#ab1719'
    c.lineWidth=13;c.strokeRect(-354,-117,708,234)
    c.font='1000 158px Arial Black, Arial, sans-serif'
    c.scale(1,1.37);c.fillText('TOP SECRET',0,55,674)
    c.restore()
    c.fillStyle='#543220';c.font='bold 41px Courier New, monospace'
    c.fillText('OPERATION KING ME',384,414)
    for(const x of [32,627])c.fillRect(x,387,108,28)
    noise(c,w,h,k.rnd,26)
  }),{fog:false})
  at(-.127,2.568,.139,-.115,()=>{
    box(0,0,0,2.44,.035,1.66,0xc28a3f)
    box(-.744,.001,-.866,.794,.032,.201,0xe9b45f)
    box(.019,.047,-.039,2.359,.063,1.629,0xfff5ce,undefined,[0,-.036,0])
    box(0,.089,.038,2.456,.026,1.557,0xf4b85a)
    plane(0,.105,.038,2.456,1.557,0xffffff,stamp,flat)
  })
}
