import * as T from 'three'
import {PI,surface,sides,noise,oval,path} from '../mystery/world/noirKit.js'
import {investigators} from './curbCast.js'
import {chauffeur,checkMirror} from './curbDriver.js'
import {hotelButler} from './curbButler.js'

const ink=0x12131a,canary=0xffab12,chrome=0xc0cbce,hide=0x542929
const half=PI/2
export function yellowCab(k,cab,flush,scene,count,figure,roll){
  const {at,box,ball,rod,ring,plane,cyl,face,basic,gold,wood,unlit,phong,pipe,halo,rnd}=k
  const paint=phong(null,65,0x96938e,{emissive:0x411c00}),steel=phong(null,96,0xc9e8fc)
  Object.assign(paint,{envMap:gold.envMap,combine:T.AddOperation,reflectivity:.18})
  Object.assign(steel,{envMap:gold.envMap,combine:T.AddOperation,reflectivity:.63})
  const glass=unlit(surface(512,512,(c,w,h)=>{
    const fade=c.createLinearGradient(0,0,0,h)
    fade.addColorStop(0,'#566f8d4a');fade.addColorStop(.35,'#1429411b');fade.addColorStop(1,'#44638f51')
    c.fillStyle=fade;c.fillRect(0,0,w,h)
    for(let i=0;i<492;i++){
      const x=rnd()*w,y=rnd()*h,r=.48+rnd()**4*2.38
      oval(c,x,y,r,r*1.8,'#0b172d7d',.19);oval(c,x,y+r,r*.79,r*.56,'#daedfca8')
      oval(c,x-r*.3,y-r,r*.31,r*.31,'#ffedadc7')
      if(i%22===0)path(c,[[x,y],[x+4,y-23],[x+3,y-45],[x+11,y-76-rnd()*30]],null,'#a8caeb42',r*.6)
    }
  },true),{transparent:true,depthWrite:false,side:T.DoubleSide})
  const stripe=unlit(surface(96,48,c=>{
    c.fillStyle='#141319';c.fillRect(0,0,96,48)
    for(let j=0;j<4;j++){
      c.fillStyle='#edba4e';c.fillRect(j*24,24*(j%2),24,24)
    }
  },true))
  const sign=(txt,bg,fg,worn=true)=>unlit(surface(512,128,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=fg;c.textAlign='center';c.font='bold 99px Georgia'
    c.fillText(txt,w*.5,98,461)
    c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)
    if(worn)noise(c,w,h,rnd,15)
  }))
  const roof=sign('T A X I','#ffdc86','#231d14')
  const numbers=['5T93','4B61','8C42','3P17']
  const plateFor=id=>sign('N.Y.  •  38   '+id,'#281f1b','#efbf63',id===numbers[0])
  const plate=plateFor(numbers[0])
  const badgeFor=id=>phong(surface(512,256,(c,w,h)=>{
    c.fillStyle='#ffb51f';c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle='#201d1a'
    c.font='bold 86px Georgia';c.fillText('FIFTH AVE.',256,91,475)
    c.font='bold 34px Georgia';c.fillText('C A B   C O M P A N Y',256,146)
    c.font='48px Georgia';c.fillText('•  '+id+'  •',256,218)
  }))
  const emblem=badgeFor(numbers[0])
  const side=(x,y,z,w,h,m,repeat=1)=>plane(x,y,z,w,h,0xffffff,m,[0,z<0?PI:0,0],repeat)
  // A separate hinged, glazed coach door closes into the rear quarter.
  function door(s,back){
    const x=back?.602:-.475,w=back?1.16:.958,z=s*.844
    box(x,.746,z,w,.562,.071,canary,paint)
    for(const d of sides)box(x+d*(w*.5-.005),.725,s*.881,.008,.498,.008,0x57331f)
    box(x,.516,s*.883,w,.014,.012,0x924f1d)
    box(x,.539,s*.883,w,.008,.012,0xffdc72)
    box(x,.727,s*.804,w,.554,.036,hide,wood)
    box(x,1.002,z,w,.056,.111,ink,steel)
    box(x,1.61,z,w,.044,.071,ink,steel)
    box(x,.438,z,w,.055,.111,chrome,steel)
    box(x,1.037,z,w,.018,.119,chrome,steel)
    side(x,.966,s*.881,w,.069,stripe,w*4.7)
    side(x,1.353,s*.853,w,.629,glass)
    for(const dx of [-1,1])box(x+dx*(w*.5-.023),1.347,z,.047,.681,.074,canary,paint)
    for(const dy of [.525,.902])box(x,dy,s*.782,w,.021,.026,0xbaa572,steel)
    box(x,.78,s*.773,.254,.051,.065,0x351717,wood)
    // Nickel interior pull with two standoffs and a pleated door card.
    for(let i=-5;i<=5;i++)box(x+i*w*.083,.664,s*.784,.01,.209,.017,0x713622,wood)
    for(const d of [-.3,-.105])ball(x+d,.837,s*.762,.031,.031,.041,chrome,steel)
    rod([x-.30,.837,s*.731],[x-.105,.837,s*.731],.013,chrome,steel)
    const grip=x+(back?-.375:.294)
    rod([grip-.07,.855,s*.922],[grip+.07,.855,s*.922],.016,chrome,steel)
    ball(grip+.066,.855,s*.897,.026,.026,.034,chrome,steel)
    if(!back){
      side(x,.682,s*.883,.521,.262,emblem)
      for(const d of sides){
        box(x,.682+d*.141,s*.887,.561,.009,.012,0x854822)
        box(x+d*.284,.682,s*.887,.009,.29,.012,0x854822)
        ball(x+d*.252,.682,s*.892,.011,.011,.006,chrome,steel)
      }
      rod([x-.307,1.048,s*.86],[x-.263,1.589,s*.86],.009,chrome,steel)
    }
  }
  const hinge=new T.Group()
  hinge.position.set(1.177,0,-.85);cab.add(hinge)
  at(-1.177,0,.85,0,()=>door(-1,true))
  flush(hinge)
  door(-1,false);door(1,true);door(1,false)
  box(.1,.41,0,3.61,.142,1.715,ink,steel)
  box(.3,.513,0,2.67,.17,1.592,ink)
  // The cloth headliner also masks the under-surface of the lacquered roof.
  box(.27,1.59,0,2.234,.031,1.597,0x211d22)
  // The roof's shallow crown rolls down over the rear window.
  at(0,0,-.765,0,()=>face([[-.842,1.695],[-.608,1.753],[.829,1.762],[1.18,1.734],[1.378,1.68],[1.452,1.642],[-.856,1.642]],1.53,ink,steel,.058))
  for(const s of sides){
    at(0,0,s*.784-.047,0,()=>face([[1.18,.56],[1.18,1.65],[1.414,1.645],[1.84,1.14],[1.89,.57]],.10,canary,paint,.025))
    rod([-.96,1.008,s*.819],[-.816,1.676,s*.8],.058,canary,paint)
    rod([-.965,1.018,s*.779],[-.812,1.665,s*.757],.023,chrome,steel)
    pipe([[-.94,1.653,s*.811],[-.68,1.716,s*.83],[.64,1.721,s*.844],[1.34,1.665,s*.827],[1.691,1.283,s*.807]],.021,chrome,steel,23)
    box(0,.344,s*.911,2.46,.077,.212,ink,steel)
    box(0,.373,s*1.024,2.46,.025,.023,chrome,steel)
    for(const x of [-1.58,1.55]){
      const z=s*.85
      cyl(x,.399,z,.384,.218,0x0f1116,undefined,32,.384,[half,0,0])
      cyl(x,.399,s*.966,.301,.015,0xc8bfa7,undefined,32,.301,[half,0,0])
      cyl(x,.399,s*.98,.245,.03,ink,steel,32,.245,[half,0,0])
      ring(x,.399,s*.998,.218,.015,chrome,steel)
      ball(x,.399,s*1.004,.156,.156,.048,chrome,steel,16)
      // Long flared fenders over each whitewall.
      at(x,0,z-.134,0,()=>{
        const curve=[]
        for(let i=0;i<=18;i++)curve.push([.546*Math.cos(i*PI/18),.343+.546*Math.sin(i*PI/18)])
        for(let i=18;i>=0;i--)curve.push([.449*Math.cos(i*PI/18),.343+.449*Math.sin(i*PI/18)])
        face(curve,.268,ink,steel,.031)
      })
      ring(x,.346,s*1.014,.453,.017,chrome,steel,null,PI)
    }
    box(-1.581,.76,s*.603,1.113,.41,.103,canary,paint)
    for(let i=0;i<13;i++)box(-1.686+i*.04,.924,s*.585,.018,.138,.029,ink,steel,[0,0,.156])
    ball(-2.065,.782,s*.702,.187,.142,.146,canary,paint,16)
    cyl(-2.214,.788,s*.704,.124,.049,chrome,steel,24,.124,[0,0,half])
    cyl(-2.244,.788,s*.704,.105,.022,0xfff1cb,basic,24,.105,[0,0,half])
    halo(-2.3,.785,s*.704,2.2,2.2,0xffdf99,.77)
    ball(2.005,.75,s*.768,.109,.089,.107,ink,steel)
    ball(2.079,.766,s*.768,.048,.068,.071,0xff351d,basic)
    halo(2.116,.762,s*.784,1.18,1.18,0xff2d16,1.69)
    pipe([[-.802,1.027,s*.824],[-.85,1.18,s*.963],[-.81,1.212,s*1.017]],.016,chrome,steel)
    ball(-.796,1.228,s*1.031,.034,.088,.088,chrome,steel,12)
  }
  at(0,0,-.54,0,()=>face([[-2.2,.487],[-2.177,1.011],[-1.96,1.084],[-1.066,1.104],[-.99,1.064],[-.948,.49]],1.08,canary,paint,.061))
  at(0,0,-.74,0,()=>face([[1.22,.483],[1.22,1.015],[1.815,1.10],[2.062,.882],[2.13,.482]],1.48,canary,paint,.062))
  plane(1.618,1.356,0,1.51,.712,0xffffff,glass,[-.579,half,0])
  for(const x of [-2.23,2.186]){
    box(x,.391,0,.129,.089,1.872,chrome,steel)
    for(const s of sides)box(x,.403,s*.57,.153,.256,.068,chrome,steel)
  }
  box(-2.271,.753,0,.051,.581,.806,ink)
  box(-2.329,.753,0,.028,.586,.026,chrome,steel)
  for(const y of [.471,1.037])box(-2.314,y,0,.044,.026,.838,chrome,steel)
  for(const s of sides)box(-2.314,.752,s*.407,.044,.589,.029,chrome,steel)
  ball(-2.333,.978,0,.021,.063,.055,0x722728,paint,12)
  ball(-2.35,.983,0,.012,.039,.033,0xffd678,gold)
  rod([-2.179,1.054,0],[-2.222,1.149,0],.014,chrome,steel)
  for(const s of sides)rod([-2.222,1.149,0],[-2.14,1.163,s*.105],.022,chrome,steel,8,.006)
  for(let j=-10;j<=10;j++)box(-2.306,.766,j*.038,.011,.529,.012,chrome,steel)
  // Covered spare and the pressed metal luggage rack.
  cyl(2.184,.843,0,.369,.218,ink,steel,32,.369,[0,0,half])
  cyl(2.309,.843,0,.307,.032,canary,paint,32,.307,[0,0,half])
  ring(2.332,.843,0,.235,.014,chrome,steel,[0,half,0])
  ring(2.332,.843,0,.301,.019,chrome,steel,[0,half,0])
  ball(2.327,.843,0,.091,.112,.112,chrome,steel,16)
  box(2.337,.465,0,.058,.147,.512,ink)
  plane(2.371,.469,0,.473,.123,0xffffff,plate,[0,half,0])
  for(const side of sides){
    rod([1.784,1.112,side*.703],[1.429,1.632,side*.703],.023,chrome,steel)
    rod([1.831,1.113,side*.71],[1.831,1.113,0],.024,chrome,steel)
    pipe([[1.202,.976,.876*side],[1.44,.981,.865*side],[1.899,.941,.814*side],[2.06,.87,.675*side]],.015,chrome,steel,12)
  }
  box(-.318,1.845,0,.353,.095,.751,ink,steel)
  box(-.318,1.977,0,.262,.252,.698,ink,steel)
  for(const s of sides)plane(-.318+s*.133,1.978,0,.683,.236,0xffffff,roof,[0,s*half,0])
  for(const s of sides){
    plane(-.318,1.977,s*.352,.252,.205,0xffffff,roof,[0,s<0?PI:0,0])
    box(-.318,2.102,s*.351,.257,.015,.018,chrome,steel)
    box(-.318,1.865,s*.351,.268,.015,.018,chrome,steel)
    for(const x of [-.451,-.185])box(x,1.98,s*.351,.014,.245,.014,chrome,steel)
    // Twin coach lines follow the raised centre ridge down the bonnet.
    rod([-2.104,1.105,s*.169],[-1.012,1.143,s*.267],.009,chrome,steel)
    rod([-2.043,1.142,s*.434],[-1.103,1.163,s*.434],.008,ink,steel)
    rod([-2.043,1.15,s*.434],[-1.103,1.171,s*.434],.006,chrome,steel)
  }
  // Pleated leather, walnut fascia, a metered fare and the split windshield.
  for(const x of [.038,1.29]){
    box(x,.781,0,.118,.543,1.519,hide,wood,[0,0,-.09])
    for(let i=-10;i<=10;i++)ball(x,1.004,i*.072,.079,.077,.049,hide,undefined,10)
    for(const s of sides)box(x+s*.063,.872,0,.025,.02,1.493,0xb99964,gold)
    box(x-.272,.637,0,.532,.118,1.50,hide)
  }
  plane(-.88,1.349,0,1.634,.659,0xffffff,glass,[-.223,-half,0],1.7)
  rod([-.969,1.029,0],[-.824,1.689,0],.023,ink,steel)
  box(-.942,.92,0,.175,.257,1.64,0x965033,wood)
  box(-.854,1.049,0,.067,.031,1.64,chrome,steel)
  for(const z of [-.13,0,.13]){
    cyl(-.837,.939,z,.058,.025,chrome,steel,18,.058,[0,0,half])
    cyl(-.82,.939,z,.047,.018,0xe0b55e,basic,18,.047,[0,0,half])
    for(let j=-5;j<=5;j++){
      const a=j*.414
      rod([-.804,.939+.035*Math.cos(a),z+.035*Math.sin(a)],[-.804,.939+.041*Math.cos(a),z+.041*Math.sin(a)],.002,ink,undefined,4)
    }
    rod([-.802,.939,z],[-.802,.966,z-.009+z*.131],.003,ink)
    ball(-.799,.939,z,.005,.006,.006,ink)
  }
  const meter=sign('FARE   1.35','#180e07','#ffaa44')
  box(-.792,1.126,-.181,.139,.119,.295,ink,steel)
  plane(-.72,1.127,-.181,.266,.092,0xffffff,meter,[0,half,0])
  box(-.736,1.568,0,.063,.101,.304,ink,steel)
  box(-.705,1.572,0,.013,.083,.273,0x465966,steel)
  rod([-.795,1.664,0],[-.733,1.573,0],.014,chrome,steel)
  chauffeur(k,cab,flush,steel)
  // Radial bolts and hub faces give the whitewalls a readable roll.
  const hubs=[]
  for(const x of [-1.58,1.55]){
    const pair=new T.Group()
    for(const s of sides)for(let j=0;j<6;j++){
      const a=j*PI/3
      ball(.113*Math.cos(a),.113*Math.sin(a),1.037*s,.012,.012,.014,ink,steel,6)
      box(.185*Math.cos(a),.185*Math.sin(a),.999*s,.042,.015,.01,chrome,steel,[0,0,a])
    }
    flush(pair)
    pair.position.set(x,.399,0)
    cab.add(pair);hubs.push(pair)
  }
  const wiper=new T.Group()
  wiper.position.set(-.963,1.043,-.296)
  rod([0,0,0],[0,.315,0],.009,chrome,steel)
  box(0,.338,0,.017,.278,.018,0x15161d)
  flush(wiper);cab.add(wiper)
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)}
  // Reuse the coachwork, textures and glass, but give every car its own
  // hinges, axle rotations, mirror glance, braking point and passenger list.
  const stops=[-.565,4.73,-7.48,10.12],delays=[0,.13,-1.29,.28]
  const greet=hotelButler(scene,hinge,stops[0],count===1)
  const fleet=[]
  const shadow=new T.Group()
  if(count>2){
    k.shade(0,0,6.15,3.69,.014)
    for(const x of [-1.58,1.55])for(const s of sides)k.shade(x,s*.87,.87,.62,.015)
    flush(shadow)
  }
  for(let i=0;i<Math.ceil(count/2);i++){
    const car=i?cab.clone():cab,stop=stops[i],delay=delays[i]
    const part=source=>car.children[cab.children.indexOf(source)]
    const door=part(hinge),blade=part(wiper),axles=hubs.map(part)
    const driver=car.getObjectByName('Chauffeur')
    const passengers=investigators(scene,car,door,figure,i,count,stop,delay)
    if(i){
      car.name=numbers[i]+' • Fifth Avenue Cab Co.'
      car.add(shadow.clone())
      for(const mesh of car.children){
        if(mesh.material===plate)mesh.material=plateFor(numbers[i])
        if(mesh.material===emblem)mesh.material=badgeFor(numbers[i])
      }
      scene.add(car)
    }
    fleet.push((time,cinematic,reduced)=>{
      const t=time-delay
      roll(car,t,reduced,stop)
      checkMirror(driver,t,reduced)
      blade.rotation.set(.29+.94*Math.cos(t*4.72+i),0,-.224,'ZXY')
      for(const hub of axles)hub.rotation.z=-car.position.x/.384
      const shut=Math.max(0,Math.min(1,(t-15.5)/.85))
      const open=ease((t-8.65)/.95)-shut*shut*(1.62-.62*shut)
      door.rotation.y=-1.426*open
      if(!i)greet(t,cinematic,reduced)
      passengers(t,cinematic)
    })
  }
  return (t,cinematic,reduced)=>{for(const ride of fleet)ride(t,cinematic,reduced)}
}
