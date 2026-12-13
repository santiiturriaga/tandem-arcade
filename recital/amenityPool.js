import * as T from 'three'
import {PI,tau,sides,surface,oval,path,noise,radial} from '../mystery/world/noirKit.js'
import {manometer,handwheel} from './amenityFittings.js'
import {palm} from './lobbyProps.js'
const half=PI/2,flat=[-half,0,0],front=[half,0,0]
const {sin,cos}=Math
const aqua=0x358890,stone=0xede2c8,ink=0x10363e,brass=0xe8b873,bronze=0x936c4b,glow=0xffedbd

function murals(k){
  const mosaic=k.phong(surface(768,768,(c,w,h)=>{
    c.fillStyle='#16434b';c.fillRect(0,0,w,h)
    const metal='#efc987'
    c.translate(384,388)
    for(let j=0;j<50;j++){
      c.rotate(tau/50)
      path(c,[[-6,0],[0,-367],[24,-350]],j%2?metal:'#46888c')
    }
    for(const [r,ink] of [[286,'#0a2936'],[279,metal],[269,'#1b464e'],[239,metal],[233,'#c67843'],[223,'#e6b677']])
      oval(c,0,0,r,r,ink)
    for(let j=0;j<11;j++){
      c.beginPath();c.moveTo(-312,60+j*22)
      for(let i=0;i<6;i++)c.quadraticCurveTo(-260+i*104,7+j*22,-208+i*104,60+j*22)
      c.lineTo(312,315);c.lineTo(-312,315);c.closePath()
      c.fillStyle=j%2?'#245d6b':'#327981';c.fill()
      c.strokeStyle='#8ed2bc';c.lineWidth=3;c.stroke()
    }
    c.fillStyle='#123341';c.textAlign='center';c.font='italic 193px Georgia';c.fillText('M',-7,2)
    c.fillStyle=metal;c.font='bold 39px Georgia';c.fillText('M E R I D I A N',0,154)
    c.font='27px Georgia';c.fillText('S W I M M I N G   C L U B',0,219)
    for(let i=-380;i<=384;i+=8){
      c.fillStyle='#102a3244';c.fillRect(-384,i,w,1);c.fillRect(i,-388,1,h)
    }
    noise(c,w,h,k.rnd,21)
  }),24)
  const window=k.unlit(surface(384,512,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    for(const [p,ink] of [[0,'#203f63'],[.58,'#8ac9c8'],[1,'#255661']])sky.addColorStop(p,ink)
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    radial(c,194,315,239,[[0,'#ffe7bf9f'],[1,'#a7efec00']])
    for(let j=0;j<2000;j++){
      c.fillStyle=k.rnd()>.4?'#acedfe19':'#143a4b0e'
      c.fillRect(k.rnd()*w,k.rnd()*h,k.rnd()*52,k.rnd()*12)
    }
    for(let j=-4;j<=4;j++){
      const a=j*PI/9
      path(c,[[192,262],[192+171*sin(a),262-185*cos(a)],[192+179*sin(a+.02),262-198*cos(a+.02)]],'#e0bc7d')
    }
    for(let i=0;i<8;i++)path(c,[[0,408+i*15],[96,341+i*15],[192,408+i*15],[288,341+i*15],[384,408+i*15]],null,'#194554',5)
    noise(c,w,h,k.rnd,11)
  }))
  return {mosaic,window}
}
function arcade(k,art){
  const {at,box,cyl,plane,rod,ring,marble,gold,basic,tiles,pool,halo}=k
  const H=8.19
  for(const side of sides){
    at(side*13.82,0,0,-side*half,()=>{
      plane(0,H/2,0,23.8,H,0xd7e2d8,tiles,null,10,3.43,64,24)
      for(let i=-2;i<=2;i++)at(i*4.61,0,0,0,()=>{
        box(0,3.447,.12,3.779,5.31,.18,ink,marble)
        plane(0,3.534,.222,3.479,4.975,0xb6dce5,art.window)
        ring(0,4.176,.318,1.776,.064,brass,gold,null,PI,24)
        for(let j=-2;j<=2;j++)box(j*.581,3.533,.279,.049,4.94,.095,ink,marble)
        for(const y of [1.039,2.821,4.164,6.045])box(0,y,.273,3.54,.077,.13,brass,gold)
        pool(0,3.54,1.75,5.53,0x67dfff,1.61)
      })
      for(let i=0;i<6;i++)at((i-2.5)*4.61,0,.604,0,()=>{
        cyl(0,3.598,0,.343,7.17,stone,marble,14,.274)
        for(const [y,h,r,c] of [[.224,.448,.514,ink],[.483,.074,.494,brass],[.609,.189,.405,aqua],[.739,.071,.436,brass],[5.752,.09,.347,brass],[6.241,.839,.341,ink],[6.72,.105,.451,brass],[6.95,.347,.554,aqua]])
          cyl(0,y,0,r,h,c,c===brass?gold:marble,12)
        for(const s of sides)rod([s*.185,.746,.312],[s*.185,5.72,.241],.019,brass,gold,5)
        box(0,3.828,.336,.275,1.529,.177,bronze,gold)
        cyl(0,3.833,.502,.135,1.274,glow,basic,10)
        for(const y of [3.177,4.484])cyl(0,y,.502,.162,.092,brass,gold)
        halo(0,3.848,.598,1.89,3.33,0xffd38a,.51)
        pool(0,3.841,.821,3.44,0xffc57b,2.41)
      })
    })
    at(0,0,side*11.71,side<0?0:PI,()=>{
      plane(0,H/2,0,28,H,0xd4e4df,tiles,null,12,3.49,72,24)
      for(const s of sides)for(let j=0;j<4;j++){
        const x=s*(4.69+2.367*j)
        box(x,3.886,.097,2.304,5.211,.174,ink,marble)
        plane(x,3.881,.19,2.061,4.976,0x9acbcc,art.window)
        for(let d=-1;d<=1;d++)box(x+d*.462,3.88,.228,.046,5,.066,brass,gold)
        for(const y of [2.05,3.996,5.28])box(x,y,.239,2.164,.043,.059,bronze,gold)
      }
      for(const [y,d,h,c] of [[.366,.143,.732,ink],[.776,.193,.061,brass],[6.539,.266,.158,brass],[6.883,.333,.517,aqua],[7.221,.52,.149,brass]])
        box(0,y,.146,27.69,h,d,c,c===brass?gold:marble)
      box(0,3.664,.189,7.195,6.162,.152,ink,marble)
      plane(0,3.896,.278,5.81,5.81,0xffffff,art.mosaic)
      for(const t of sides)for(const x of [2.986,3.162,3.326,3.49])box(t*x,3.645,.287,.086,6.08,.131,brass,gold)
      pool(0,4.86,1.73,5.361,0xffda88,2.72)
    })
  }
  plane(0,H,0,28,23.6,0x1d4655,marble,front,9,7,36,29)
  for(let i=-2;i<=2;i++){
    const z=i*4.61
    for(const x of [-10,-5,0,5,10]){
      box(x,H-.157,z,4.881,.28,4.516,ink,marble)
      box(x,H-.319,z,4.357,.053,3.988,brass,gold)
      box(x,H-.345,z,4.24,.075,3.865,0x285565,marble)
    }
    for(const x of [-7.91,7.91]){
      rod([x,7.963,z],[x,5.811,z],.042,brass,gold)
      for(const [y,r,h,c] of [[5.786,.775,.117,brass],[5.553,.65,.342,glow],[5.339,.632,.066,brass],[5.248,.44,.158,glow],[5.146,.378,.065,brass]])
        cyl(x,y,z,r,h,c,c===glow?basic:gold,20)
      halo(x,5.055,z,3.13,2.508,0xffcf86,.43)
      k.spill(x,z,4.66,5.78,0xffbb6d)
      pool(x,4.382,z,5.73,0xffd392,1.684)
    }
  }
}

function deck(k){
  const {box,plane,marble,tiles,gold,cyl,rod,at}=k
  // A lowered mosaic basin, continuous rim and dry walkways on all four sides.
  for(const s of sides){
    plane(9.666*s,0,0,8.53,23.48,0xe3e3ce,tiles,flat,3.62,9.92,24,64)
    const z=s<0?-9.856:9.357
    plane(0,0,z,10.801,s<0?3.785:4.785,0xedefdb,tiles,flat,4.57,s<0?1.6:2.026,32,12)
    plane(5.405*s,-.888,-.5,14.96,1.804,0x50a2ae,tiles,[0,-s*half,0],6.31,.77,38,5)
    plane(0,-.888,-.5+7.478*s,10.82,1.804,0x50a2ae,tiles,[0,s<0?0:PI,0],4.59,.77,28,5)
    for(const [t,w,h,c] of [[.14,.37,.123,stone],[.398,.137,.041,ink],[.512,.039,.036,brass],[.627,.105,.026,aqua]]){
      const m=c===brass?gold:marble
      box((5.405+t)*s,h/2,-.5,w,h,14.96+2*t+w,c,m)
      box(0,h/2,-.5+s*(7.478+t),10.808+2*t-w,h,w,c,m)
    }
    for(let j=-1;j<=1;j++)at(s*12.011,0,j*5.33,-s*half,()=>{
      k.shade(0,.019,4.8,2.19)
      for(const t of sides){
        box(1.519*t,.817,-.023,.075,.087,1.027,brass,gold)
        box(1.519*t,.68,.382,.075,.286,.081,bronze,gold)
      }
      for(const t of sides)for(const b of sides)box(t*1.288,.271,b*.442,.088,.519,.083,bronze,gold)
      box(0,.469,0,3.32,.132,1.144,ink,k.wood)
      k.cast(0,.588,0,3.18,.151,1.086,.071,stone,marble)
      k.cast(0,1.013,-.423,3.27,.794,.173,.079,aqua,k.wood,[-.232,0,0])
      for(let i=-6;i<=6;i++)box(i*.224,1.019,-.336,.013,.693,.011,ink,k.wood,[-.232,0,0])
      const stack=j===s?.731:-.748
      for(let i=0;i<3;i++)at(stack,.716+i*.095,.061,-.098*i,()=>{
        k.cast(0,0,0,.807,.099,.616,.047,i%2?0xeeeece:0x9acebf,k.matte)
        for(const t of sides)box(t*.299,0,.309,.024,.052,.004,ink,k.matte)
      })
      if(j!==0)return
      // A cork float with four canvas bindings and a laced perimeter rope.
      at(0,2.248,-1.247,0,()=>{
        k.ring(0,0,0,.459,.126,0xb83f25,k.matte,null,tau,48,12)
        const rope=[]
        for(let i=0;i<4;i++){
          const a=i*half
          k.ring(0,0,0,.459,.131,stone,k.matte,[0,0,a-.19],.38,6,12)
          rope.push([.604*cos(a),.604*sin(a),0],[.711*cos(a+PI/4),.711*sin(a+PI/4),0])
        }
        k.pipe(rope,.021,stone,k.matte,48,6,true)
        for(const t of sides)rod([t*.248,.44,-.231],[t*.248,.44,.013],.041,brass,gold)
      })
    })
    for(const z of [-6.209,-.5,5.217])at(s*5.93,.047,z,s*half,()=>{
      k.label(0,0,0,.849,.245,'1.75  M')
    },-half)
    for(const z of [-5.238,4.44]){
      const x=s*5.256
      if(s>0&&z<0)continue
      for(const t of sides)k.pipe([[s*5.806,.103,z+t*.344],[s*5.794,.714,z+t*.344],[s*5.554,.89,z+t*.344],[x,.81,z+t*.344],[x,.382,z+t*.344],[x,-1.47,z+t*.344]],.037,brass,gold,21,6)
      for(let j=0;j<5;j++)rod([x,-.19-j*.275,z-.351],[x,-.19-j*.275,z+.351],.037,brass,gold,7)
    }
    at(s*8.81,0,10.132,0,()=>palm({...k,velvet:k.matte}))
  }
  plane(0,-1.753,-.5,10.86,15,0x3f94a0,tiles,flat,6,8,30,45)
  for(let j=-2;j<=2;j++){
    box(j*2,-1.741,-.5,.144,.026,13.869,ink,marble)
    for(const s of sides)box(j*2,-1.74,-.5+s*6.93,.884,.021,.135,ink,marble)
  }
  // The key rests on a ledge slightly below the initial water level.
  box(0,-1.037,-7.452,2.06,1.402,1.09,stone,marble)
  for(let j=-6;j<=6;j++)box(j*.144,-.322,-7.421,.08,.036,.897,ink,marble)
  for(const z of [-7.842,-6.987])box(0,-.296,z,1.991,.047,.056,brass,gold)
}

function machinery(k){
  const {at,box,ball,cyl,ring,rod,pipe,gold,metal,cast,label,pool}=k
  const status=k.unlit(),uv=k.unlit(),gauge=manometer(k)
  const enamel=0x25615d,iron=0x1a3136,copper=0xb96332
  const bolt=(x,y,z,r=.022)=>cyl(x,y,z,r,.026,brass,gold,6,r,front)
  const X=-8.8,Z=-10.733
  at(X,0,Z,0,()=>{
    k.shade(0,.1,5.18,2.71)
    cast(0,.127,0,3.32,.246,1.591,.068,ink)
    cast(0,.834,0,3.15,1.194,1.382,.101,enamel)
    cast(0,1.43,0,3.24,.134,1.472,.043,iron)
    box(0,1.374,.694,3.115,.024,.059,brass,gold)
    for(const s of sides){
      const x=1.066*s
      // Ribbed filter housings and flanged supply lines through the wall.
      for(const [y,h,r,c] of [[1.54,.139,.399,iron],[1.676,.171,.329,copper],[1.799,.084,.374,brass],[2.127,.617,.338,enamel],[2.474,.09,.366,brass]]){
        cyl(x,y,-.103,r,h,c,c===brass?gold:metal,32)
      }
      ball(x,2.51,-.103,.337,.218,.337,copper,metal,26)
      for(let j=0;j<16;j++){
        const a=j*tau/16
        cyl(x+.338*sin(a),2.127,-.103+.338*cos(a),.016,.582,bronze,gold,6)
        if(j%2===0)cyl(x+.356*sin(a),1.63,-.103+.356*cos(a),.026,.05,brass,gold,6)
      }
      pipe([[x,2.639,-.103],[x,2.957,-.103],[x,3.126,-.158],[x,3.224,-.291],[x,3.252,-.529],[x,3.252,-.975]],.137,copper,metal,24,20)
      for(const y of [2.718,2.903])cyl(x,y,-.103,.175,.061,brass,gold,24)
      cyl(x,3.252,-.807,.274,.139,iron,metal,28,.274,front)
      pipe([[x,2.552,.115],[x,2.552,.423],[x-.128*s,2.552,.531],[s*.355,2.552,.531],[s*.29,2.451,.531],[s*.29,2.19,.531]],.048,copper,metal,23,10)
      for(const y of [2.301,2.416])cyl(s*.29,y,.531,.074,.063,brass,gold,10)
      // Louvered inspection doors, each with a brass pull and screw heads.
      cast(x,.808,.688,.817,.971,.085,.042,iron)
      box(x,.809,.735,.699,.822,.024,bronze,gold)
      box(x,.808,.752,.656,.784,.018,0x091417,metal)
      for(let i=-3;i<=3;i++)box(x,.811+i*.103,.777,.635,.065,.059,enamel,metal,[.553,0,0])
      for(const p of sides)for(const q of sides)bolt(x+p*.369,.81+q*.437,.738)
    }
    cast(0,1.325,.574,1.318,1.836,.452,.105,iron)
    cast(0,1.327,.802,1.248,1.761,.082,.041,brass,gold)
    cast(0,1.327,.846,1.193,1.711,.049,.024,0x132b30)
    for(const s of sides){
      for(const t of sides)bolt(s*.533,1.327+t*.788,.877,.025)
      gauge(s*.266,1.585,.889)
      box(s*.435,.992,.88,.021,.462,.016,bronze,gold)
    }
    label(0,2.015,.884,.94,.209,'P U M P')
    label(0,.611,.886,.857,.159,'FILTER   Nº  2')
    cast(0,1.013,.885,.486,.532,.057,.028,bronze,gold)
    cast(0,1.013,.92,.431,.478,.04,.02,iron)
    box(0,1.018,.944,.142,.379,.013,0x090d0e,metal)
    for(const s of sides){
      cyl(.335*s,1.046,.894,.069,.063,brass,gold,20,.069,front)
      ball(.335*s,1.046,.927,.051,.051,.032,0xffffff,status,16)
    }
    cast(0,2.284,.774,1.107,.083,.508,.039,enamel)
    box(0,2.238,.942,.853,.034,.139,glow,k.basic)
    k.halo(0,2.213,1.02,1.31,.464,0xffcb79,.48)
    pool(0,2.438,1.09,1.856,0xffbd75,.44)
  })
  at(6.119,0,-4.8,half,()=>{
    k.shade(0,0,1.06,1.75)
    cyl(0,.592,0,.163,1.181,ink,metal,24)
    for(const [y,r,h] of [[.074,.319,.138],[.184,.246,.084],[.643,.223,.062]])cyl(0,y,0,r,h,brass,gold,24)
    cast(0,1.23,0,1.024,1.074,.367,.086,iron)
    cast(0,1.23,.178,.923,.961,.063,.031,brass,gold)
    box(0,1.23,.214,.864,.905,.038,ink,metal)
    for(let i=-4;i<=4;i++)box(i*.093,1.23,.247,.032,.873,.039,enamel,metal)
    cyl(0,1.243,.295,.121,.135,bronze,metal,20,.121,front)
    label(0,1.87,.073,1.111,.281,'DRAIN')
    for(const s of sides){
      box(s*.462,1.238,.217,.022,.762,.022,0xffffff,uv)
      for(const t of sides)bolt(s*.443,1.23+t*.43,.226,.026)
    }
    pool(0,1.86,.994,2.59,0x99e6ff,.89)
  })
  const needles=sides.map(sign=>{
    const needle=k.part(()=>k.face([[-.011,-.038],[.011,-.038],[0,.141]],.004,0x7b160a,k.matte))
    needle.position.set(X+sign*.266,1.585,Z+.98)
    return needle
  })
  const lever=k.part(()=>{
    for(const s of sides)rod([s*.096,0,0],[s*.096,0,.19],.016,brass,gold,9)
    rod([-.153,0,.19],[.153,0,.19],.049,0xbe3021,metal,20)
    rod([-.107,0,0],[.107,0,0],.037,bronze,gold,12)
  })
  lever.position.set(X,1.019,Z+.962)
  const wheel=k.part(()=>handwheel(k,.309))
  wheel.position.set(6.119+.436,1.243,-4.8)
  wheel.rotation.order='YXZ';wheel.rotation.y=half
  return (s,t)=>{
    const live=s.pool?.pump,drain=s.pool?.drain||0
    status.color.setHex(live?0x5effb4:0xff5036)
    uv.color.setHex(live?0xcba6ff:0x375560)
    lever.rotation.x=live?-.855:.855
    wheel.rotation.z=-drain*2.31*PI
    for(const [i,needle] of needles.entries())needle.rotation.z=live?-.93+i*.651+drain*1.33+.035*sin(t*13+i):2.29
  }
}

function water(root){
  // Analytic wave slopes perturb the reflected clerestory and brass lamps.
  // No reflection camera, scene copy or postprocessing pass is needed.
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{
      time:{value:0},current:{value:0},power:{value:1},
      beam:{value:new T.Color(0)},edge:{value:.87}
    },
    vertexShader:`
      varying vec3 p,sight;
      void main(){
        p=position;
        sight=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p,sight;
      uniform float time,current,power,edge;
      uniform vec3 beam;
      void main(){
        vec2 q=p.xz;
        float a=sin(3.3*q.x+1.7*q.y+time)+cos(q.y*6.-time*.68);
        float b=cos(2.7*q.y-1.4*q.x+time*.67)+sin(q.x*4.8+time*.81);
        vec2 ripple=vec2(a,b)*(.038+.019*current)+.014*vec2(cos(q.x*26.+a*3.),sin(q.y*22.+b*2.));
        vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
        vec3 v=normalize(sight);
        vec3 r=reflect(-v,n);
        vec2 wall=(vec2(13.6,11.55)-sign(r.xz)*q)/max(abs(r.xz),vec2(.01));
        vec3 hit=p+min(wall.x,wall.y)*r;
        float x=wall.x<wall.y?hit.z:hit.x;
        float pane=smoothstep(.328,.38,abs(fract(x/4.61)-.5));
        float y=hit.y;
        float band=smoothstep(1.,1.2,y)*(1.-smoothstep(5.9,6.4,y));
        float lamp=pow(max(0.,cos((x-2.305)*1.363)),15.)*exp(-abs(y-3.8)*1.5);
        float f=pow(1.-max(dot(n,v),0.),2.);
        float net=sin(q.x*4.6+a*1.18)+cos(q.y*5.1+b*1.27);
        vec3 sea=vec3(.016,.274,.302)+.03*net+.14*pow(abs(net*.5),8.);
        vec3 windows=mix(vec3(.081,.21,.25),vec3(.29,.64,.72),band*(1.-pane));
        vec3 color=mix(sea,windows,.17+.75*f)+vec3(1.,.68,.27)*lamp;
        // Scattered light in the water follows the active viewport's torch.
        float cone=smoothstep(edge,.997,(mat3(viewMatrix)*v).z);
        float scatter=cone*(.48+.16*net+pow(max(0.,net*.5),6.))/(3.+dot(sight,sight));
        gl_FragColor=vec4(color*power+beam*vec3(.28,.88,1.)*scatter,.71+.22*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const surface=new T.Mesh(new T.PlaneGeometry(10.806,14.961).rotateX(-half),material)
  surface.position.z=-.5
  surface.name='Moving water • gravity drain'
  // The flashlight moves between scenes for split-screen play. Read its
  // actual color and intensity after each player's camera has been set.
  surface.onBeforeRender=(_,scene)=>{
    const torch=scene.children.find(o=>o.isSpotLight)
    const {beam,edge}=material.uniforms
    if(!torch){beam.value.setScalar(0);return}
    beam.value.copy(torch.color).multiplyScalar(torch.intensity)
    edge.value=cos(torch.angle)
  }
  root.add(surface)
  return (s,t,exposure)=>{
    surface.position.y=-.086-1.477*(s.pool?.drain||0)
    material.uniforms.time.value=t
    material.uniforms.current.value=s.pool?.pump?1:0
    material.uniforms.power.value=.88*exposure
  }
}

export function baths(k,root){
  const art=murals(k)
  arcade(k,art)
  deck(k)
  const controls=machinery(k),waves=water(root)
  return (s,t,fast,exposure)=>{
    art.window.color.setScalar(exposure)
    controls(s,t);waves(s,t,exposure)
  }
}
