import * as T from 'three'
import {sculpt,tau} from './piecesKit.js'
import {surface,noise} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {seaSize} from './deploy.js'

const sides=[-1,1]
const pale=0xe1e9ea,steel=0x869aa7,slate=0x42586a,ink=0x182636,glass=0x113847
const amber=0xffb533,rescue=0xff5628,white=0xf4f5ee,chrome=0xb4c4ca
export const spacing=5.92/seaSize
const fleet=[
  ['MERIDIAN',17,.215,.198,'#8e9fac','#535f6e','#fdc351'],
  ['KESTREL',26,.182,.166,'#9cb1c1','#637480','#ffce63'],
  ['AURORA',32,.193,.158,'#ed5626','#437275','#ffaf3a'],
  ['MANTA',44,.137,.122,'#354859','#344556','#49e2d5'],
  ['SWIFT',58,.174,.127,'#027692','#658795','#fce34e']
]

// The two tag colors pick out surfaces that share a wraparound sheet of
// stencils and deck markings. All the smaller fittings use the plain margin.
const plating=0xfafefd,walkway=0xfdfffa
function finish(m,n,half,rand){
  const [name,number,beam,deck,paint,nonSlip,accent]=fleet[n]
  const geo=m.geometry(),{position:p,color:c}=geo.attributes
  const uv=new Float32Array(p.count*2),tone=new T.Color()
  const blueTag=color=>Math.fround(new T.Color(color).b)
  const skin=blueTag(plating),floor=blueTag(walkway),glazing=blueTag(glass)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    tone.fromBufferAttribute(c,i)
    if(tone.b===skin){
      uv[2*i]=.5+.48*x/half*Math.sign(z)
      uv[2*i+1]=1-(.34-.28*(y-.05)/(deck-.05))
    }else if(tone.b===floor){
      uv[2*i]=.5+.48*x/half
      uv[2*i+1]=.32-.30*z/.28
    }else{
      uv[2*i]=.5
      uv[2*i+1]=.612
      if(tone.b===glazing)tone.multiplyScalar(1.72+.93*Math.sin(x*15+y*58))
    }
    const ao=.68+.3*T.MathUtils.smoothstep(y,-.02,deck+.066)
    tone.multiplyScalar(ao*(.98+rand()*.04)).toArray(c.array,3*i)
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  const map=surface(n<2?1536:1024,384,(c,w,h)=>{
    c.scale(w/1536,1)
    c.fillStyle='#fff'
    c.fillRect(0,0,1536,h)
    function rect(color,x,y,width,height){
      c.fillStyle=color
      c.fillRect(x,y,width,height)
    }
    function label(s,x,y,size,color='#fff'){
      c.fillStyle=color
      c.font='900 '+size+'px Arial'
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillText(s,x,y)
    }
    rect(paint,0,0,1536,140)
    for(let j=0;j<3;j++)for(let x=-(j%2)*44;x<1536;x+=88){
      const y=j*42
      rect('rgba(12,27,36,'+rand()*.093+')',x,y,87,41)
      rect('#26374760',x,y,1,42)
      rect('#29425750',x,y,88,1.4)
    }
    for(let j=0;j<240;j++){
      const x=rand()*1536,y=58+rand()*58
      const stain=c.createLinearGradient(x,y,x,y+29)
      stain.addColorStop(0,'rgba(44,32,14,'+rand()*.33+')')
      stain.addColorStop(1,'#382b1a00')
      c.fillStyle=stain
      c.fillRect(x,y,.5+rand()*4,29)
    }
    if(n!==3){
      for(let i=188;i<1220;i+=31){
        rect('#243345',i,33,15,10)
        rect('#efede782',i,33,15,2)
      }
      c.save()
      c.transform(1,0,-.46,1,0,0)
      rect(accent,288,0,153,140)
      rect('#fffcf5',404,0,14,140)
      rect('#273746',427,0,14,140)
      c.restore()
    }
    label(name,710,76,24)
    label(number,1283,69,57)
    rect('#19212c',0,117,1536,23)
    rect('#fffbec',0,113,1536,4)

    c.save()
    c.beginPath()
    c.rect(0,159,1536,225)
    c.clip()
    rect(nonSlip,0,159,1536,225)
    for(let x=0;x<1536;x+=59)for(let y=159;y<384;y+=36){
      rect('rgba(38,39,40,'+rand()*.13+')',x,y,58,35)
      rect('#101c2730',x,y,59,1)
      rect('#101c274a',x,y,1,36)
      rect('#c3d4d633',x+2,y+2,2,2)
    }
    if(n===0){
      for(const z of [185,353])rect('#fffbdf',32,z,1466,4)
      for(let x=72;x<1410;x+=49)rect(accent,x,301,30,5)
      for(const z of [254,344])rect('#e0e7df',24,z,1430,4)
      c.save()
      c.translate(35,302)
      c.rotate(-.111)
      for(const y of [-33,33])rect('#fffbdf',0,y,1220,3)
      for(let x=15;x<1200;x+=49)rect(accent,x,0,30,4)
      c.restore()
      for(let x=89;x<162;x+=12)rect('#eeeeda',x,277,7,50)
      for(let x=240;x<1000;x+=20)rect('#121e2a70',x,260,15,7)
      for(const x of [109,1272])label('17',x,220,44)
    }else if(n!==3){
      c.translate(768,261)
      c.scale(737/half,411)
      c.strokeStyle='#f7f9ef'
      c.lineWidth=.006
      if(n===1||n===2){
        const x=-half*.689,r=n===1?.128:.113
        c.beginPath();c.arc(x,0,r,0,tau);c.stroke()
        rect(accent,x-.061,-.045,.122,.017)
        rect(accent,x-.061,.028,.122,.017)
        rect(accent,x-.009,-.043,.018,.085)
      }
      for(const s of sides){
        rect('#ede7d5',-half*.9,s*beam*.83,half*1.28,.004)
        for(let j=0;j<18;j++)rect(accent,half*(-.9+j*.074),s*beam*.78,.029,.004)
      }
    }else{
      rect(accent,160,259,1200,5)
      label(number,1090,237,38)
    }
    c.restore()
    // Soft contact shading underneath the larger cabin footprints.
    const [cx,cz,rx,rz]=[[-.03,-.143,.675,.12],[.015,0,.83,.208],
      [.07,0,.496,.194],[.116,0,.29,.108],[-.048,0,.471,.188]][n]
    c.save()
    c.translate(768+737*cx/half,261+411*cz)
    c.scale(737*rx/half,411*rz)
    const shade=c.createRadialGradient(0,0,.52,0,0,1)
    shade.addColorStop(0,'#071522a1')
    shade.addColorStop(1,'#07152200')
    rect(shade,-1,-1,2,2)
    c.restore()
    noise(c,w,h,rand,14)
  })
  return new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.59,metalness:.105}))
}

// A clipped rectangle is a useful section for both the swept windows of a
// wheelhouse and the narrower tiers of its antenna tower.
function section(x,y,z,w,d,cut=.17){
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=Math.min(w,d)*cut
  return [[l,y,b-t],[l+t,y,b],[r-t,y,b],[r,y,b-t],[r,y,a+t],[r-t,y,a],[l+t,y,a],[l,y,a+t]]
}
function radar(ship,x,y,z){
  const m=sculpt()
  m.box(slate,0,0,0,.023,.035,.149)
  m.box(pale,.008,.004,0,.012,.029,.145)
  m.box(chrome,0,.017,0,.028,.006,.15)
  for(let j=-3;j<=3;j++)m.box(steel,.015,.004,j*.02,.002,.028,.002)
  const unit=new T.Mesh(m.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.46}))
  unit.position.set(x,y,z)
  ship.userData.radar=unit
  ship.add(unit)
}

export function makeShip(length,n=length===5?0:length===4?1:length===3?2:4){
  const ship=new T.Group(),m=sculpt(),{box,rod,ball,path,loft,local}=m
  const [name,,beam,deck]=fleet[n],half=(length*spacing-.09)/2,rand=rng(123+n)
  ship.name=name
  const post=(color,x,y,z,h,r,r2=r,res=8)=>rod(color,[x,y,z],[x,y+h,z],r,r2,res)
  const tier=(color,x,y,z,w,d,h,k=1,dx=0)=>{
    loft(color,[section(x,y,z,w,d),section(x+dx,y+h,z,w*k,d*k)])
    return y+h
  }
  const rail=(a,b,count,h=.029)=>{
    const pt=(u,y)=>a.map((x,i)=>x+(b[i]-x)*u+(i===1?y:0))
    for(const y of [h*.47,h])rod(chrome,pt(0,y),pt(1,y),.0016,.0016,4)
    for(let i=0;i<=count;i++)rod(pale,pt(i/count,0),pt(i/count,h),.0019,.0019,4)
  }
  function dome(x,y,z,size){
    post(slate,x,y,z,size*.91,size*.89,size*.74)
    ball(white,x,y+size,z,size,size*.96,size,0,0,12)
    post(chrome,x,y+size,z,.003,size*1.01,size*1.01,12)
  }
  function mast(x,y,z,h){
    const tip=y+h
    tier(slate,x,y,z,.086,.08,h*.57,.51,-.018)
    for(const s of sides){
      rod(steel,[x,y,z],[x-.019,y+h*.53,z+s*.099],.006,.004,5)
      box(chrome,x-.016,y+h*.54,z+s*.051,.028,.008,.112)
      post(ink,x-.016,y+h*.54,z+s*.093,h*(s>0?.39:.7),.003,.0019)
      ball(s>0?0xff3d28:0x68ffc7,x-.016,y+h*.54+.007,z+s*.105,.006)
    }
    post(ink,x-.019,y+h*.55,z,h*.45,.01,.006)
    box(pale,x-.019,y+h*.77,z,.023,.006,.118)
    radar(ship,x-.019,tip+.012,z)
  }
  function bridge(x,y,z,w,d,h){
    y=tier(chrome,x,y,z,w,d,h,.84,-.018)
    x-=.018
    for(const s of sides){
      const zFace=z+s*d*.461
      box(steel,x-w*.178,y-h*.51,zFace,w*.162,h*.86,.005,0,s*.08*d/h)
      box(glass,x-w*.178,y-h*.35,z+s*d*.452,w*.096,h*.192,.009)
      box(slate,x+w*.141,y-h*.495,zFace,w*.227,h*.34,.006,0,s*.08*d/h)
      for(let i=-1;i<=1;i++)box(steel,x+w*.141,y-h*(.49+i*.112),zFace+s*.003,w*.227,.003,.006)
    }
    y=tier(slate,x,y,z,w*.94,d,.012)
    y=tier(glass,x,y,z,w*.9,d*.96,.043,1.086,.006)
    for(const s of sides){
      for(let i=-2;i<=2;i++)rod(steel,[x+i*w*.128,y-.044,z+s*d*.48],[x+.006+i*w*.139,y,z+s*d*.522],.003,.003,4)
      for(let i=-2;i<=2;i++)rod(steel,[x+s*w*.45,y-.044,z+i*d*.132],[x+s*w*.49+.006,y,z+i*d*.143],.003,.003,4)
    }
    return tier(pale,x+.006,y,z,w*1.04,d*1.121,.012)
  }
  function vents(x,y,z,w,d,count){
    box(ink,x,y+.004,z,w,.008,d)
    for(let j=0;j<count;j++)box(steel,x+((j+.5)/count-.5)*w,y+.011,z,w/count*.43,.01,d,-.03,0,-.24)
  }
  function launch(x,y,z){
    const ring=(h,r)=>Array.from({length:12},(_,j)=>[x+.129*r*Math.sin(tau*j/12),y+h,z+.043*r*Math.cos(tau*j/12)])
    loft(ink,[ring(-.025,.68),ring(.002,1)])
    loft(rescue,[ring(.002,1),ring(.025,.89)])
    loft(slate,[ring(.025,.66),ring(.026,.66)])
    box(chrome,x+.017,y+.038,z,.035,.025,.044)
    box(glass,x+.033,y+.053,z,.009,.02,.042,0,0,.39)
    box(ink,x-.123,y+.019,z,.049,.047,.032)
  }

  if(n===3){
    // Streamlined hull with a shallow crown. The brass hatch rims and
    // shoulder stripe keep this dark silhouette visible against deep water.
    const stations=[[-1,.018],[-.91,.37],[-.77,.82],[-.57,1],[.53,1],[.75,.92],[.89,.71],[.97,.38],[1,.019]]
    const rings=stations.map(([x,r])=>Array.from({length:22},(_,j)=>{
      const a=tau*j/22
      return [x*half,.013+.115*r*Math.cos(a),beam*r*Math.sin(a)]
    }))
    loft(plating,rings)
    tier(walkway,0,.115,0,half*1.52,.111,.014,.96)
    for(const s of sides){
      path(0x78c6c8,[[-.627,.082,s*.088],[-.469,.089,s*.104],[.427,.089,s*.104],[.616,.08,s*.09]],.005)
      box(slate,-.657,.057,s*.099,.145,.015,.203,s*.26)
      box(slate,.108,.184,s*.097,.105,.014,.122,s*.18)
      for(let j=0;j<8;j++)box(ink,-.429+j*.041,.121,s*.053,.027,.004,.013)
    }
    tier(ink,.106,.124,0,.381,.107,.048,.78,.018)
    tier(slate,.124,.172,0,.297,.086,.109,.83,.013)
    tier(ink,.137,.281,0,.25,.08,.017)
    for(const [i,x] of [.073,.141,.203].entries()){
      const h=[.08,.132,.103][i]
      post(chrome,x,.293,0,h,.008,.006)
      post(ink,x,.294+h,0,.026,.011,.01)
      if(i===1)box(chrome,x+.009,.317+h,0,.032,.009,.017)
    }
    for(const x of [-.45,.407]){
      post(amber,x,.129,0,.004,.044,.044,16)
      post(slate,x,.133,0,.006,.037,.036,16)
      box(pale,x,.142,0,.028,.004,.004)
    }
    tier(ink,-.662,.064,0,.197,.027,.13,.5,-.051)
  }else{
    const profile=[[-1,.71],[-.985,.86],[-.89,.971],[-.63,1],[.38,1],[.54,.95],[.7,.785],[.87,.428],[1,.012]]
    const line=(y,b=1,l=1,s=1)=>profile.map(([x,z])=>[x*l*half,y,b*z*beam*s])
    const row=(y,b=1,l=1)=>[...line(y,b,l),...line(y,b,l,-1).reverse()]
    loft(0x992f26,[row(-.142,.26,.79),row(-.104,.63,.91),row(.041,.905,.963)])
    loft(ink,[row(.041,.905,.963),row(.059,.918,.972)],false)
    loft(plating,[row(.059,.918,.972),row(deck-.018,.998,.997),row(deck)],false)
    loft(chrome,[row(deck),row(deck+.008)],false)
    loft(walkway,[row(deck+.007),row(deck+.01)])
    for(const s of sides){
      const rim=line(deck+.01,.988,.996,s)
      if(n!==0)for(let i=1;i<rim.length;i++){
        const a=rim[i-1],b=rim[i]
        rail(a,b,Math.ceil((b[0]-a[0])/.078),n===4?.024:.032)
      }
      for(const x of [-.91,.7]){
        const z=s*beam*(x<0?.65:.52)
        box(slate,x*half,deck+.013,z,.057,.006,.023)
        for(const a of [-.016,.016])post(ink,x*half+a,deck+.014,z,.021,.006,.008)
      }
    }
  }

  if(n===0){
    // A flared flight deck over recessed hangars, with two offset islands.
    const edge=[[-1,.84],[-.924,.955],[-.421,1],[-.269,.907],[.54,.926],[.822,.827],[1,.72]]
    const outline=(y,f)=>[...edge.map(([x,z])=>[x*half,y,z*f]),
      ...edge.map(([x,z])=>[x*half,y,-z*f]).reverse()]
    loft(slate,[outline(.213,.201),outline(.272,.243)])
    loft(chrome,[outline(.272,.243),outline(.287,.251)])
    loft(walkway,[outline(.287,.251),outline(.29,.251)])
    for(const s of sides){
      for(let i=0;i<8;i++){
        const x=-1.135+i*.27,z=s*(.212+.011*Math.cos(3*x))
        box(ink,x,.213,z,.242,.063,.016)
        box(chrome,x,.188,z,.239,.007,.038)
        box(amber,x,.239,z,.142,.004,.019)
        for(let j=0;j<3;j++)box(steel,x-.071+j*.071,.215,z,.01,.06,.021)
        if(i<6)rail([x-.122,.193,z+s*.019],[x+.122,.193,z+s*.019],4,.019)
      }
      for(let i=0;i<12;i++)box(i%3?white:amber,-1.21+.192*i,.283,s*(.245-.011*(i>3)),.027,.009,.013)
      for(const x of [-.99,.71]){
        box(steel,x,.246,s*.219,.231,.038,.078)
        vents(x,.265,s*.221,.193,.062,7)
      }
    }
    const z=-.155
    tier(slate,-.036,.29,z,.957,.147,.037,.96)
    const fore=bridge(.146,.327,z,.356,.165,.124)
    const aft=bridge(-.348,.327,z,.24,.14,.078)
    mast(.089,fore,z,.211)
    dome(.247,fore,z,.043)
    dome(-.356,aft,z,.062)
    for(const s of sides){
      post(ink,-.404,aft,z+s*.063,.181,.003,.002)
      box(amber,-.077,.359,z+s*.074,.073,.042,.005)
      box(chrome,-.143,.361,z+s*.044,.117,.066,.041)
      vents(-.143,.395,z+s*.044,.096,.038,5)
      rail([-.473,.327,z+s*.081],[.327,.327,z+s*.081],17,.031)
    }
    // Small twin-duct survey shuttles parked clear of the landing stripe.
    for(const x of [-1.04,-.794,-.548,.665,.913])local([x,.293,x<0?.152:-.126],[1,1,1],x<0?.55:-.42,()=>{
      ball(ink,0,.003,0,.095,.005,.066)
      ball(pale,0,.027,0,.094,.021,.024)
      ball(glass,.047,.043,0,.032,.013,.017)
      box(chrome,-.012,.029,0,.059,.01,.177)
      for(const s of sides){
        post(slate,-.012,.019,s*.073,.021,.032,.032,10)
        post(ink,-.012,.04,s*.073,.002,.024,.024,10)
        box(amber,-.069,.045,s*.021,.031,.043,.008,0,s*.39,.36)
      }
    })
    ship.userData.signal=[.089,fore+.227,z]
  }else if(n===1){
    tier(slate,-.063,.174,0,1.203,.315,.066,.856)
    tier(steel,.067,.24,0,.834,.269,.085,.811)
    const roof=bridge(.218,.325,0,.345,.261,.058)
    mast(.158,roof,0,.222)
    dome(.309,roof,0,.036)
    for(const s of sides){
      launch(-.104,.259,s*.136)
      tier(chrome,-.24,.313,s*.062,.182,.103,.105,.89,-.04)
      vents(-.28,.418,s*.062,.136,.077,6)
      for(let i=0;i<7;i++)box(ink,.039+i*.057,.269,s*.127,.032,.025,.005)
      box(amber,.29,.208,s*.154,.117,.025,.008)
    }
    tier(steel,-.478,.224,0,.209,.197,.083,.87)
    dome(-.475,.307,0,.052)
    post(steel,.713,.177,0,.018,.102,.095,14)
    post(slate,.713,.195,0,.009,.079,.079,14)
    dome(.713,.204,0,.057)
    for(const x of [.536,.908])vents(x,.176,0,.095,.098,5)
  }else if(n===2){
    tier(pale,.054,.167,0,.772,.3,.105,.967)
    tier(rescue,.126,.272,0,.419,.269,.033)
    const roof=bridge(.155,.305,0,.341,.285,.077)
    mast(.094,roof,0,.156)
    dome(.226,roof,0,.043)
    for(const s of sides){
      launch(-.166,.302,s*.117)
      for(let j=0;j<8;j++)box(glass,-.232+j*.081,.232,s*.148,.05,.037,.006)
      post(rescue,-.307,.17,s*.15,.245,.021,.015)
      rod(amber,[-.307,.407,s*.15],[-.509,.453,s*.125],.015,.015,6)
      rod(steel,[-.307,.311,s*.15],[-.493,.441,s*.129],.006,.006,5)
      rod(ink,[-.509,.453,s*.125],[-.509,.313,s*.125],.0017,.0017,4)
    }
    rod(amber,[-.507,.45,-.148],[-.507,.45,.148],.018)
    post(chrome,.537,.166,0,.039,.091,.091)
    vents(.537,.206,0,.137,.113,6)
  }else if(n===4){
    tier(slate,-.042,.136,0,.72,.283,.059,.82,.032)
    tier(glass,-.032,.195,0,.523,.232,.095,.719,-.041)
    tier(pale,-.073,.29,0,.427,.191,.022,.9)
    for(const s of sides){
      box(amber,-.092,.171,s*.139,.601,.02,.01)
      for(let j=0;j<3;j++)rod(chrome,[-.197+j*.123,.194,s*.117],[-.197+j*.089,.291,s*.086],.006,.006,4)
      post(ink,-.163,.312,s*.061,.126,.003,.002)
      post(amber,-.276,.19,s*.09,.078,.022,.019)
    }
    dome(-.011,.31,0,.036)
    post(slate,-.117,.31,0,.089,.014,.008)
    radar(ship,-.117,.407,0)
    vents(.312,.137,0,.126,.122,5)
  }
  const model=finish(m,n,half,rand)
  ship.userData.model=model
  ship.add(model)
  return ship
}
