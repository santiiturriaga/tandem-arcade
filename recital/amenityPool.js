import * as T from 'three'
import {PI,tau,sides,surface,oval,path,noise,radial} from '../mystery/world/noirKit.js'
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
      halo(x,5.383,z,3.13,2.508,0xffcf86,.43)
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
      for(const t of sides)for(const b of sides)box(t*1.288,.271,b*.442,.088,.519,.083,bronze,gold)
      box(0,.469,0,3.32,.132,1.144,ink,k.wood)
      box(0,.588,0,3.18,.151,1.086,stone,marble)
      box(0,1.013,-.423,3.27,.794,.173,aqua,k.wood,[-.232,0,0])
      for(let i=0;i<3;i++)box(-.876,.719+i*.095,.043,.807,.094,.615,i%2?0xeeeece:0x9acebf,marble,[0,-.098*i,0])
    })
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
  const {at,box,cyl,ring,rod,pipe,gold,metal,marble,label,pool}=k
  const red=k.unlit(),uv=k.unlit()
  at(-8.8,0,-10.733,0,()=>{
    box(0,.141,0,3.35,.282,1.59,ink,marble)
    box(0,.853,0,3.142,1.17,1.382,aqua,metal)
    box(0,1.495,0,3.29,.139,1.508,brass,gold)
    for(const s of sides){
      const x=1.024*s
      cyl(x,1.836,.129,.327,2.273,bronze,metal,16)
      for(const y of [1.676,2.031,2.86])cyl(x,y,.129,.383,.075,brass,gold,16)
      pipe([[x,2.855,.129],[x,3.18,.129],[x,3.4,-.091],[x,3.4,-.95]],.172,aqua,metal,16,10)
      for(let i=-3;i<=3;i++)box(x,.938+.089*i,.711,.617,.042,.064,ink,marble)
    }
    box(0,1.394,.728,1.113,1.819,.198,ink,marble)
    label(0,2.068,.858,.971,.315,'PUMP')
    for(const s of sides){
      cyl(s*.242,1.637,.86,.176,.068,brass,gold,18,.176,front)
      cyl(s*.242,1.637,.907,.145,.039,stone,marble,16,.145,front)
      rod([s*.242,1.637,.93],[s*.174,1.727,.93],.012,ink,metal)
    }
    box(0,1.117,.866,.348,.431,.143,bronze,gold)
    box(0,1.117,.963,.239,.314,.063,0xffffff,red)
    pool(0,2.452,1.553,3.14,0xffd998,2.35)
  })
  at(6.119,0,-4.8,half,()=>{
    cyl(0,.592,0,.176,1.181,ink,metal,12)
    cyl(0,.083,0,.304,.161,bronze,gold,12)
    box(0,1.221,0,1.047,.982,.357,ink,marble)
    label(0,1.889,.079,1.199,.298,'DRAIN')
    ring(0,1.268,.319,.316,.042,0xb44031,metal,null,tau,22)
    for(let j=0;j<6;j++)rod([0,1.268,.321],[.294*sin(j*PI/3),1.268+.294*cos(j*PI/3),.321],.022,brass,gold)
    cyl(0,1.268,.278,.092,.267,brass,gold,10,.092,front)
    for(const s of sides)box(s*.463,1.238,.184,.021,.841,.014,0xffffff,uv)
    pool(0,1.86,.994,2.59,0x99e6ff,2.03)
  })
  return s=>{
    red.color.setHex(s.pool?.pump?0x5effb4:0xfa543d)
    uv.color.setHex(s.pool?.pump?0xcba6ff:0x375560)
  }
}

function water(root){
  // Analytic wave slopes perturb the reflected clerestory and brass lamps.
  // No reflection camera, scene copy or postprocessing pass is needed.
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0},current:{value:0},power:{value:1}},
    vertexShader:`
      varying vec3 p,sight;
      void main(){
        p=position;
        sight=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p,sight;
      uniform float time,current,power;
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
        gl_FragColor=vec4(color*power,.71+.22*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const surface=new T.Mesh(new T.PlaneGeometry(10.806,14.961).rotateX(-half),material)
  surface.position.z=-.5
  surface.name='Moving water • gravity drain'
  root.add(surface)
  return (s,t)=>{
    surface.position.y=-.086-1.477*(s.pool?.drain||0)
    material.uniforms.time.value=t
    material.uniforms.current.value=s.pool?.pump?1:0
    material.uniforms.power.value=s.power?.86:.49
  }
}

export function baths(k,root){
  const art=murals(k)
  arcade(k,art)
  deck(k)
  const controls=machinery(k),waves=water(root)
  return (s,t)=>{controls(s);waves(s,t)}
}
