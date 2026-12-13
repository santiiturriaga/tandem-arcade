import {PI,sides} from '../mystery/world/noirKit.js'

// The heel lifts first. A pale spat and the toe of a dress shoe catch the
// failing sconce as the trailing leg withdraws behind the near jamb.
export function landingGlimpse(make,k,plan){
  const {rod,ball,box,shade,matte,gold}=k
  const leather=0x481827,wool=0x181421,spat=0xe1d4b2
  const foot=make(()=>{
    ball(.071,.067,0,.209,.047,.079,0x110e15,matte,16)
    box(-.063,.047,0,.103,.052,.137,0x110e15,matte)
    ball(.166,.113,0,.12,.064,.077,leather,gold,16)
    ball(.004,.141,0,.138,.091,.078,leather,gold,14)
    rod([-.021,.158,0],[.068,.319,0],.088,spat,matte,12,.078)
    for(const s of sides)for(let i=0;i<3;i++)ball(.018+.022*i,.193+.044*i,s*.082,.012,.012,.008,0x54341d,gold)
  })
  const leg=make(()=>{
    rod([0,0,0],[.52,.48,.027],.109,wool,matte,12,.137)
    rod([.49,.46,.027],[1.27,.974,-.57],.138,wool,matte,12,.18)
    rod([-.015,-.017,0],[.067,.057,0],.123,0x312537,matte,12,.125)
    rod([.012,.041,.112],[.495,.486,.155],.009,0xad895e,gold)
  })
  const shadow=make(()=>shade(0,0,.84,.41,.029))
  const times=new Map()
  let last=-1
  return (s,floor,who,yaw,pitch=0,reduced,inCar)=>{
    foot.visible=leg.visible=shadow.visible=false
    if(s.cart<last-.2||s.cart<0)times.clear()
    last=s.cart
    if(floor!==5||s.tour||inCar||s.stage!==11||!(s.cart>=.62))return
    const p=s.p[who],z=plan.near+.58
    if(!times.has(who)){
      if(!p||p.map||s.scare||p.z<161||p.z>166.35||Math.abs(p.x)>1.69)return
      const dx=1.5-p.x,dz=160+z-p.z
      const alignment=(dx*Math.sin(yaw)-dz*Math.cos(yaw))/Math.hypot(dx,dz)
      if(!(alignment>.91)||Math.abs(pitch+Math.atan2(1.38,Math.hypot(dx,dz)))>.5)return
      times.set(who,s.cart)
    }
    const age=(s.cart-times.get(who))/(reduced?1.24:1)
    if(age<0||age>.82)return
    const t=Math.max(0,(age-.19)/.63),step=t*t*(3-2*t)
    const x=1.19+2*step,lift=Math.sin(PI*t)
    foot.visible=leg.visible=shadow.visible=true
    foot.position.set(x,.029+.29*lift,z+.24*step)
    foot.rotation.z=-.69*lift
    leg.position.set(x+.049+.18*lift,foot.position.y+.29-.086*lift,foot.position.z)
    shadow.position.set(x+.09,0,foot.position.z)
    shadow.scale.x=1+.31*lift
  }
}
