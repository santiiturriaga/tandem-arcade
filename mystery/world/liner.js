import * as T from 'three'
import {atelier, PI, tau, sides, surface, noise, path, oval, radial} from './noirKit.js'

const gilt=0xe2ab60, bronze=0x9a6135, navy=0x152b42, mahog=0x713326, ebony=0x2f1515
const silk=0xffe4b0, pearl=0xfff2c8, amber=0xffbf66, red=0x961b38, jade=0x166669
const flat=[-PI/2,0,0], up=[PI/2,0,0]

// A view-dependent horizon. Intersect each sightline with the sea nine metres
// below the promenade so the wakes move relative to the deck as you walk.
function atlantic(scene){
  const time={value:0}
  const m=new T.ShaderMaterial({
    uniforms:{time},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v;
      void main(){
        v=position-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 v;
      uniform float time;
      float rand(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(v);
        vec3 moon=normalize(vec3(-.18,.167,1.));
        float r=length(moon-d);
        vec3 col;
        if(d.y>-.004){
          vec2 p=d.xy/max(.25,abs(d.z));
          float haze=exp(-max(0.,d.y)*8.);
          col=mix(vec3(.003,.009,.036),vec3(.073,.27,.54),haze);
          vec2 cloud=p*vec2(4.,28.);
          float wisps=noise(cloud+noise(cloud*.41))+.48*noise(cloud*2.4)+.15*noise(cloud*8.);
          col*=1.-.55*smoothstep(.77,1.35,wisps)*exp(-d.y*2.5);
          vec2 s=p*85.;
          col+=max(0.,1.-6.*length(fract(s)-.5))*step(.91,rand(floor(s)))*smoothstep(.03,.34,d.y);
          col+=vec3(.47,.74,1.)*(.96*exp(-r*14.)+.24*exp(-r*4.));
          col+=vec3(.97,.99,1.)*(1.-smoothstep(.036,.037,r))*(.72+.28*noise(p*90.));
        }else{
          vec2 water=cameraPosition.xz-d.xz*(9.+cameraPosition.y)/d.y;
          vec2 p=water*vec2(.19,1.15);
          p.x+=time*.34;
          float swell=noise(p*.33+time*.18);
          float wave=noise(p+2.*swell-time*.21)+.54*noise(p*2.7+swell+time*.41)+.29*noise(p*6.7-time*.65);
          float atm=exp(d.y*14.);
          col=mix(vec3(.002,.026,.065),vec3(.018,.082,.172),atm*.9);
          col+=vec3(.012,.049,.098)*wave*wave;
          float scatter=abs(d.x+.177+.055*(wave-.87))+step(d.z,0.);
          float flash=exp(-scatter*21.)*smoothstep(.77,1.41,wave);
          col+=vec3(.69,.92,1.)*(3.*flash+.18*exp(-scatter*11.));
          col=mix(col,vec3(.055,.186,.35),.72*exp(d.y*80.));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const sky=new T.Mesh(new T.BoxGeometry(168,168,168),m)
  sky.name='Atlantic • silver passage'
  sky.renderOrder=1
  scene.add(sky)
  return t=>{time.value=t}
}

function inlay(k) {
  const {rnd,choose}=k
  const parquet=k.phong(surface(768,768,(c,w,h)=>{
    c.fillStyle='#321722';c.fillRect(0,0,w,h)
    for(let j=0;j<16;j++)for(let i=-1;i<2;i++){
      const x=i*384+j%2*192,y=j*48
      c.fillStyle=choose(['#ad6442','#a35b3a','#8d472e','#904f36','#9f5738'])
      c.fillRect(x+1,y+1,382,46)
      c.fillStyle='#e9c29280';c.fillRect(x,y+1,384,1)
      for(let n=0;n<63;n++){
        const b=rnd()*46+y
        c.beginPath();c.moveTo(x,b);c.bezierCurveTo(x+120,b+rnd()*9-4,x+248,b+rnd()*8-4,x+384,b)
        c.strokeStyle=choose(['#63240f4e','#fabe711d','#310d1328']);c.lineWidth=.45+rnd()*1.25;c.stroke()
      }
    }
    noise(c,w,h,rnd,16)
  },true),32,0x503c30)
  parquet.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 deck;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeck=position;')
    s.fragmentShader='varying vec3 deck;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=reflect(normalize(deck-cameraPosition),vec3(0.,1.,0.));
      float t=(sign(r.z)*7.9-deck.z)/(r.z+.00001);
      vec3 q=deck+r*t;
      float gap=abs(mod(q.x,4.)-2.);
      float mask=(1.-smoothstep(1.24,1.98,gap))*smoothstep(.18,1.1,q.y)*(1.-smoothstep(4.3,6.,q.y));
      mask*=smoothstep(4.,6.,abs(q.x)+step(0.,q.z)*7.)*(1.-smoothstep(16.,18.,abs(q.x)));
      outgoingLight+=vec3(.045,.13,.27)*mask*(.4+diffuseColor.r*2.);
      vec2 g=abs(abs(deck.xz+r.xz*2.7/max(.01,r.y))-vec2(6.,5.1));
      outgoingLight+=vec3(.53,.29,.11)/(1.+g.x*g.x*5.+g.y*g.y*.39);
      #include <opaque_fragment>
    `)
  }
  k.plane(0,0,0,36.1,16.1,0xffffff,parquet,flat,10,4.5,90,42)
  const rug=k.phong(surface(1024,1024,(c,w,h)=>{
    const ink='#0b2336',gold='#e7bc79',teal='#256069'
    c.fillStyle=ink;c.fillRect(0,0,w,h)
    for(let j=0;j<22;j++)for(let i=-1;i<20;i++){
      const x=i*56+(j%2)*28,y=j*53
      for(let n=0;n<4;n++)path(c,[[x-27,y-7*n],[x,y-22-7*n],[x+27,y-7*n]],null,n?'#214553':'#9e7548',n?2:2.4)
    }
    for(const [a,size,col] of [[5,9,gold],[16,6,teal],[30,12,ink],[47,18,'#8d3833'],[61,5,gold],[76,3,gold]]){
      c.strokeStyle=col;c.lineWidth=size;c.strokeRect(a,a,w-2*a,h-2*a)
    }
    for(let i=0;i<4;i++){
      c.translate(w,0);c.rotate(PI/2)
      for(let n=0;n<23;n++){
        const x=72+n*40
        path(c,[[x-18,45],[x,35],[x+18,45],[x,55]],teal,gold,1.8)
      }
      path(c,[[78,78],[287,78],[218,106],[165,106],[106,165],[106,218],[78,287]],teal,gold,4)
      for(let n=0;n<8;n++)path(c,[[82,82],[105+n*16,217-n*16]],null,gold,2)
    }
    c.translate(512,512)
    for(const [r,col] of [[329,ink],[320,gold],[314,teal],[290,ink],[281,gold],[276,ink],[209,teal],[206,ink]])oval(c,0,0,r,r,col)
    for(let i=0;i<120;i++){
      c.rotate(tau/120);c.fillStyle=gold;c.fillRect(-1.3,-311,2.6,i%5?9:19)
    }
    for(let i=0;i<16;i++){
      c.rotate(tau/16)
      const r=i%2?163:i%4?214:263
      path(c,[[0,-r],[36,-46],[0,0],[-36,-46]],i%2?teal:'#ce8243',gold,3)
      path(c,[[0,-r],[0,0],[-36,-46]],i%2?ink:gold)
    }
    for(const [r,col] of [[47,gold],[43,ink],[28,teal],[18,gold]])oval(c,0,0,r,r,col)
    noise(c,w,h,rnd,31,true)
  }),4,0x070609)
  for(const x of [-11.7,0,11.7])k.plane(x,.008,0,x?8.4:10.7,x?8.4:10.7,0xffffff,rug,flat,1,1,30,30)
  for(const s of sides){
    for(const z of [5.58,5.71])k.box(0,.003,z*s,36,.006,.034,gilt,k.gold)
    for(const x of [6,6.21,16.44])k.box(x*s,.003,0,.04,.006,16,gilt,k.gold)
  }
}

function plaque(k,x,y,z,w,h,label){
  const {box,wood,plane,unlit,gold}=k
  const art=surface(768,128,(c,W,H)=>{
    c.fillStyle='#0c202b';c.fillRect(0,0,W,H)
    c.strokeStyle='#dfb36c';c.lineWidth=3
    for(const n of [6,12])c.strokeRect(n,n,W-2*n,H-2*n)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe6ac'
    c.font='58px Georgia';c.letterSpacing='8px';c.fillText(label,W/2+4,H/2+5,650)
    for(const i of [43,725])path(c,[[i-11,64],[i,46],[i+11,64],[i,82]],'#f9b76d')
  })
  box(x,y,z,w+.16,h+.17,.14,ebony,wood)
  box(x,y,z+.045,w+.06,h+.055,.075,gilt,gold)
  plane(x,y,z+.086,w,h,0xffffff,unlit(art))
}

function lantern(k,x,y,z,tall=1) {
  const {at,cyl,halo,basic,gold,pool}=k
  at(x,y,z,0,()=>{
    cyl(0,0,0,.122,tall,pearl,basic)
    for(const s of sides){
      cyl(0,s*(tall*.5+.04),0,.17,.09,gilt,gold)
      cyl(0,s*(tall*.5+.13),0,.105,.11,bronze,gold)
      cyl(0,s*tall*.39,0,.127,.032,bronze,gold)
    }
    halo(0,0,0,1.46,2.6,amber,.65);pool(0,0,0,2.8,0xffaa54,1.97)
  })
}

function promenade(k){
  const {at,box,plane,ring,rod,pool,glass,wood,gold,basic,shade}=k
  for(const s of sides)at(0,0,8*s,s<0?0:PI,()=>{
    if(s>0)box(0,5.93,0,36,2.24,.3,mahog,wood)
    else for(const side of sides)box(12*side,5.93,0,12,2.24,.3,mahog,wood)
    for(const [y,h,d,col,m] of [[.18,.36,.28,mahog,wood],[.34,.04,.35,gilt,gold],[4.83,.15,.4,ebony,wood],[4.94,.04,.42,gilt,gold],[5.5,.16,.49,ebony,wood],[5.64,.055,.51,gilt,gold],[6.37,.25,.8,silk],[6.54,.05,.88,amber,basic]]){
      if(s>0||y>6)box(0,y,0,36,h,d,col,m)
      else for(const side of sides)box(12*side,y,0,12,h,d,col,m)
    }
    for(let i=-4;i<=4;i++){
      const x=i*4
      if(s<0&&Math.abs(x)<6)continue
      at(x,0,0,0,()=>{
        plane(0,2.52,0,3.97,4.7,0x83ccfa,glass)
        for(const a of sides){
          box(a*1.92,2.6,.02,.14,5,.24,bronze,gold)
          box(a*1.61,2.51,0,.044,4.88,.15,gilt,gold)
          box(a*1.89,2.66,.16,.04,4.85,.03,gilt,gold)
          for(let j=0;j<3;j++)box(a*(1.7-j*.105),4.26+j*.125,.02,.145,1.1-j*.25,.18,bronze,gold)
        }
        for(const y of [.66,3.93,4.1])box(0,y,0,4,.057,.17,gilt,gold)
        for(let n=0;n<5;n++){
          const a=(n-2)*.48
          rod([0,4.1,.04],[1.48*Math.sin(a),4.82,.04],.025,gilt,gold)
        }
        ring(0,4.11,.07,.48,.031,gilt,gold,null,PI,18)
        box(0,5.23,.173,3.82,.42,.075,ebony,wood)
        for(const a of sides)box(a*.95,5.23,.22,1.4,.025,.035,gilt,gold)
        box(0,5.23,.22,.19,.19,.04,gilt,gold,[0,0,PI/4])
        pool(0,2,.3,5.8,0x62b8ff,1.32)
        shade(0,.25,4,1.4)
      })
    }
    for(const x of [-14,-10,-6,-2,2,6,10,14]){
      if(s<0&&Math.abs(x)<6)continue
      box(x,2.5,.07,.37,5.03,.54,mahog,wood)
      for(const a of sides)box(x+a*.142,2.46,.34,.034,4.87,.04,gilt,gold)
      lantern(k,x,2.65,.48,.98)
    }
    // Steam-bent teak rail, painted stanchions and canvas lifebuoys.
    box(0,-.14,-1.22,46,.24,2.7,0x845639,wood)
    for(let n=0;n<14;n++)box(0,-.019,-n*.18,46,.004,.014,ebony)
    for(let i=-22;i<=22;i+=2){
      box(i,.52,-2.44,.048,1.04,.062,0xd8eaff)
      if(i%4===0)box(i,.096,-2.44,.16,.192,.15,0xb0bec4)
    }
    for(const y of [.24,.49,.74,.99])box(0,y,-2.44,46,.029,.04,0xc5e1ed)
    box(0,1.04,-2.44,46,.083,.089,0x81432b,wood)
    for(const x of [-16,-8,8,16]){
      ring(x,.71,-2.34,.375,.101,0xe33e22,undefined,null,tau,36,8)
      ring(x,.71,-2.34,.51,.011,0xe2dbbf)
      for(let j=0;j<4;j++)ring(x,.71,-2.34,.375,.105,0xf7edcf,undefined,[0,0,j*PI/2-.17],.34,5,8)
    }
    if(s>0){
      for(const a of sides){
        box(a*.04,2.1,.1,.075,3.55,.16,bronze,gold)
        box(a*.16,1.35,.23,.043,.58,.06,gilt,gold)
        for(const y of [1.07,1.63])box(.16*a,y,.16,.043,.055,.2,gilt,gold)
      }
      plaque(k,0,4.43,.19,3.15,.49,'PROMENADE')
    }
  })
}

function stairs(k){
  const {at,box,ball,plane,cyl,ring,rod,pipe,halo,pool,wood,marble,gold,basic,shade,rnd}=k
  // The landing and upper galleries continue outside the playable rectangle.
  box(0,3.5,-12.5,12,7.2,.34,mahog,wood)
  box(0,1.43,-11.38,12,2.86,2.2,ebony,wood)
  box(0,2.89,-11.4,12,.1,2.17,silk,marble)
  box(0,6.95,-10.2,12,.24,4.9,0xe5bc81,marble)
  for(const y of [6.44,6.67]){
    box(0,y,-12.22,12,.055,.12,gilt,gold)
    for(const s of sides)box(5.83*s,y,-10,.15,.055,4.53,gilt,gold)
  }
  for(const s of sides){
    box(s*5.96,3.5,-10,.2,7,5,mahog,wood)
    box(s*4.08,1.4,-9.61,3.8,2.87,3.6,mahog,wood)
    box(s*4.11,2.89,-9.34,3.8,.14,3.26,silk,marble)
    for(const [y,h,d,col,m] of [[.18,.36,.3,ebony,wood],[.34,.046,.37,gilt,gold],[2.55,.08,.43,bronze,gold],[2.74,.21,.49,ebony,wood],[2.86,.044,.51,gilt,gold],[3.04,.13,.46,ebony,wood],[4,.054,.38,gilt,gold],[4.09,.104,.39,mahog,wood]]){
      box(s*4.16,y,-7.83,3.7,h,d,col,m)
    }
    for(let i=0;i<16;i++){
      const x=s*(2.42+i*.224)
      cyl(x,3.54,-7.82,.023,.94,gilt,gold,6)
      if(i%2===0)box(x,3.52,-7.82,.156,.156,.059,gilt,gold,[0,0,PI/4])
    }
    for(const x of [2.39,4.15,5.87]){
      box(s*x,3.55,-7.82,.14,1.15,.15,mahog,wood)
      ball(s*x,4.18,-7.82,.11,.11,.11,gilt,gold)
    }
    for(const x of [2.72,5.4])lantern(k,s*x,1.69,-7.51,1.08)
    for(const [x,y,z] of [[4.08,1.49,-7.77],[4.13,4.32,-12.28]]){
      at(s*x,y,z,0,()=>{
        box(0,0,0,2.03,2.5,.185,ebony,wood)
        for(const a of sides){
          box(a*.45,0,.106,.87,2.44,.08,mahog,wood)
          for(const b of sides)box(.45*a+b*.37,-.46,.156,.028,1.14,.032,bronze,gold)
          for(const off of [-1.03,.11])box(.45*a,off,.156,.74,.028,.032,bronze,gold)
          cyl(.45*a,.53,.17,.28,.047,0x5995b4,basic,24,.28,up)
          ring(a*.45,.53,.19,.292,.053,gilt,gold,null,tau,24)
          ball(.124*a,-.21,.2,.067,.067,.067,gilt,gold)
        }
      })
    }
    for(let n=0;n<5;n++){
      const x=(1.21+.194*n)*s
      box(x,4.66,-12.19,.098,3.02-.43*n,.31,gilt,gold)
      box(x,4.66,-12,.035,2.87-.43*n,.08,amber,basic)
    }
    lantern(k,2.68*s,4.64,-11.99,1.85)
  }
  const watch=k.unlit(surface(512,512,(c,w,h)=>{
    c.fillStyle='#eaa75b';c.fillRect(0,0,w,h)
    radial(c,245,200,300,[[0,'#ffffed'],[.76,'#ffe9b9'],[1,'#dfa35e']])
    c.translate(256,256)
    for(let i=0;i<60;i++){
      c.fillStyle='#432014';c.fillRect(-2,-226,4,i%5?8:18)
      if(i%5===0){
        c.font='bold 40px Georgia';c.textAlign='center'
        c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-164)
      }
      c.rotate(tau/60)
    }
    for(const [a,r] of [[-1.01,122],[.76,180]]){
      c.save();c.rotate(a)
      path(c,[[-7,46],[-7,-r*.63],[-13,-r*.78],[0,-r],[13,-r*.78],[7,-r*.63],[7,46]],'#192535')
      c.restore()
    }
    oval(c,0,0,13,13,'#53251b');noise(c,w,h,rnd,22)
  }))
  cyl(0,4.63,-12.01,1,.28,ebony,wood,48,1,up)
  cyl(0,4.63,-11.84,.895,.04,0xffffff,watch,64,.895,up)
  for(const r of [.9,1.03,1.15])ring(0,4.63,-11.85,r,.046,gilt,gold)
  plaque(k,0,6.1,-11.93,4.48,.63,'THE MARINER')
  pool(0,4.72,-11.35,5,amber,2.7)
  const radius=i=>2.24+.67*Math.exp(-i*.37)
  for(let i=0;i<16;i++){
    const y=(i+1)*.1835,z=-5.99-i*.288,r=radius(i)
    box(0,y/2,z,2*r,y,.29,0xe4bb8a,marble)
    box(0,y-.021,z+.01,2*r+.05,.052,.312,0xffe4b5,marble)
    box(0,y-.083,z+.023,2*r-1.21,.195,.306,red)
    box(0,y-.009,z+.166,2*r-1.2,.021,.027,0xdb4350)
    for(const a of sides){
      for(const shift of [.71,.79])box(a*(r-shift),y-.079,z+.027,.036,.204,.312,gilt,gold)
      const x=a*(r-.21)
      cyl(x,y+.482,z,.033,.97,gilt,gold,8)
      cyl(x,y+.48,z,.063,.274,mahog,wood,8,.041)
      for(const h of [.3,.65])cyl(x,y+h,z,.067,.049,gilt,gold,8)
    }
  }
  for(const a of sides){
    for(const [h,r,col,m] of [[.22,.056,gilt,gold],[1.085,.053,gilt,gold],[1.145,.078,mahog,wood]]){
      pipe(Array.from({length:16},(_,i)=>[(radius(i)-.21)*a,i*.1835+h,-5.99-i*.288]),r,col,m,32,8)
    }
    for(const i of [0,6,15]){
      const x=(radius(i)-.21)*a,y=.1835*i,z=-5.99-.288*i
      box(x,y+.616,z,.29,1.23,.29,mahog,wood)
      for(const h of [.26,1.1,1.25])box(x,h+y,z,.346,.074,.346,gilt,gold)
      cyl(x,y+1.38,z,.087,.27,gilt,gold)
      ball(x,y+1.61,z,.189,.214,.189,pearl,basic,14)
      halo(x,y+1.61,z,1.88,1.88,amber,.74);pool(x,y+1.61,z,3.1,amber,1.26)
    }
  }
  shade(0,-5.99,8.2,1.64)
}

function salon(k){
  const {at,box,cyl,rod,ring,halo,pool,wood,marble,gold,basic,shade,plane,ball}=k
  box(0,7.11,0,36,.25,16.6,0xe2b883,marble)
  for(const a of sides){
    at(a*6,0,0,PI/2,()=>{
      box(0,6.34,0,16,1.44,.53,mahog,wood)
      for(const s of sides){
        const x=s*5.18
        box(6.6*s,2.8,0,2.78,5.65,.46,mahog,wood)
        box(6.65*s,2.87,0,2.04,4.86,.52,ebony,wood)
        for(const face of sides){
          box(6.65*s,2.87,face*.27,1.87,4.74,.035,navy)
          for(const t of sides){
            box(6.65*s+.89*t,2.87,face*.295,.032,4.68,.028,gilt,gold)
            box(6.65*s,2.87+t*2.32,face*.295,1.8,.032,.03,gilt,gold)
          }
          // Twin back-lit ship's wheels, set into the pilaster panels.
          at(6.65*s,3.16,face*.31,face<0?PI:0,()=>{
            ring(0,0,.03,.71,.023,gilt,gold,null,tau,24)
            ring(0,0,.055,.48,.05,mahog,wood,null,tau,24)
            ring(0,0,.109,.488,.018,gilt,gold,null,tau,24)
            cyl(0,0,.115,.134,.14,gilt,gold,14,.134,up)
            for(let i=0;i<8;i++)at(0,0,.067,0,()=>{
              box(0,.315,0,.042,.61,.042,bronze,gold)
              ball(0,.594,0,.039,.085,.04,gilt,gold,7)
              const len=i%4===0?1.15:i%2===0?.13:.38
              box(0,.74+len/2,0,.025,len,.029,gilt,gold)
            },0,i*PI/4)
          })
        }
        box(x,2.69,0,.62,5.48,.67,ebony,wood)
        for(const t of sides){
          box(x,2.72,t*.342,.46,5,.05,mahog,wood)
          for(const u of sides)box(x+u*.22,2.67,t*.37,.047,5.12,.049,gilt,gold)
          lantern(k,x,2.73,t*.5,1.46)
        }
        for(const [y,w,h,col,m] of [[.21,.75,.42,mahog,wood],[.46,.76,.072,gilt,gold],[.63,.71,.077,bronze,gold],[4.83,.74,.077,gilt,gold],[4.98,.74,.068,bronze,gold],[5.23,.88,.35,silk,marble],[5.45,.97,.073,gilt,gold]]){
          box(x,y,0,w,h,.79,col,m)
        }
        lantern(k,x-s*.415,2.73,0,1.5)
        shade(x,0,2.84,2.83)
        for(let i=0;i<4;i++){
          const w=.48+.31*i,h=.95-.206*i
          box(s*(4.91-w/2),5.65-h/2,0,w,h,.56,mahog,wood)
          box(s*(4.91-w/2),5.65-h,0,w,.052,.59,gilt,gold)
        }
      }
      for(const [y,w,h,col,m] of [[5.62,.71,.102,gilt,gold],[5.76,.74,.127,ebony,wood],[5.9,.78,.055,amber,basic],[6.58,1.26,.12,gilt,gold],[6.81,1.63,.36,0xdeaf7c,marble]]){
        box(0,y,0,16,h,w,col,m)
      }
      for(const s of sides)at(0,6.21,s*.32,s<0?PI:0,()=>{
        plaque(k,0,0,0,3.66,.55,s===a?a>0?'STARBOARD LOUNGE':'PORT LOUNGE':'GRAND SALON')
      })
    })
  }
  for(const x of [-12,0,12]){
    for(let j=0;j<4;j++){
      const d=.18*j,y=6.66+.079*j
      const col=[ebony,gilt,mahog,amber][j],m=[wood,gold,wood,basic][j]
      for(const a of sides){
        box(x+a*(5.42-d),y,0,.139,.22,12.41-d*2,col,m)
        box(x,y,a*(6.21-d),10.98-2*d,.22,.139,col,m)
      }
    }
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      box(x+i*1.86,6.944,j*2.16,1.79,.092,2.1,0xe9cba3,marble)
    }
    // Stepped glass and brass pendant, suspended clear of the high camera.
    at(x,0,0,0,()=>{
      for(const [r,h,col,m] of [[3.79,6.87,mahog,wood],[3.66,6.81,gilt,gold],[3.57,6.78,navy],[3.2,6.75,bronze,gold],[3.15,6.72,navy],[2.35,6.69,gilt,gold],[2.28,6.67,mahog,wood]]){
        cyl(0,h,0,r,.08,col,m,56)
      }
      for(let i=0;i<40;i++){
        const a=i*tau/40
        box(2.8*Math.sin(a),6.72,2.8*Math.cos(a),.046,.049,1.25,gilt,gold,[0,a,0])
        if(i%5===0)rod([1.35*Math.sin(a),5.66,1.35*Math.cos(a)],[.64*Math.sin(a),6.73,.64*Math.cos(a)],.032,gilt,gold)
      }
      cyl(0,5.89,0,.145,1.7,gilt,gold,16)
      for(let j=0;j<3;j++){
        const y=5.63-j*.39,r=1.62-.415*j,N=36-j*8
        cyl(0,y,0,r,.44,pearl,basic,N)
        cyl(0,y-.265,0,r-.043,.026,0xffdea0,basic,N)
        cyl(0,y-.283,0,r-.14,.022,bronze,gold,N)
        for(const a of sides)cyl(0,y+.207*a,0,r+.075,.094,gilt,gold,N)
        for(let i=0;i<N;i++){
          const a=i*tau/N
          box(r*Math.sin(a),y,r*Math.cos(a),.061,.46,.067,bronze,gold,[0,a,0])
        }
      }
      ball(0,4.58,0,.49,.184,.49,0xffde8d,basic,20)
      halo(0,4.97,0,6.8,4.7,amber,.53);pool(0,5.45,0,5.5,amber,1.96)
    })
  }
}

function piano(k){
  const {at,box,cyl,rod,face,wood,gold,shade,plane,ball,basic}=k
  const black=0x110f1b
  const body=[[-.75,-.33],[.75,-.33],[.75,.36],[.675,.61],[.47,.77],[.26,.88],[.09,1.13],[.02,1.58],[-.095,1.83],[-.24,1.94],[-.49,1.94],[-.67,1.86],[-.75,1.63]]
  at(-17.03,.185,1.21,0,()=>{
    shade(0,-.61,2.2,3.89,.008)
    for(const [x,z] of [[-.64,.31],[.64,.31],[-.372,-1.7]]){
      cyl(x,.37,z,.052,.66,black,wood,8,.084)
      for(const y of [.09,.59])cyl(x,y,z,.085,.071,gilt,gold)
      ball(x,.045,z,.053,.05,.05,bronze,gold)
    }
    at(0,.653,0,0,()=>face(body,.31,black,undefined,.014),-PI/2)
    at(0,.971,0,0,()=>face(body,.017,0xc5914c,gold),-PI/2)
    for(let i=0;i<31;i++){
      const x=-.647+.039*i
      rod([x,.995,.1],[x,.995,x<0?-1.64:-.69],.005,0xffd990,gold,4)
    }
    // The hinge runs down the left side of the case.
    at(-.75,1,0,0,()=>{
      at(.75,0,0,0,()=>face(body,.069,black,undefined,.015),-PI/2)
      at(.75,-.007,0,0,()=>face(body,.012,0x301e20,wood),-PI/2)
    },0,.61)
    rod([.6,.98,-.29],[.416,1.81,-.29],.018,gilt,gold)
    box(0,.706,.43,1.53,.109,.29,black)
    for(let i=0;i<52;i++){
      const x=(i-25.5)*.026
      box(x,.773,.45,.025,.047,.215,0xfff2da)
      if(![2,6].includes((i+5)%7))box(x+.013,.809,.412,.015,.044,.13,black)
    }
    box(0,.92,.345,1.49,.033,.026,gilt,gold)
    box(0,.387,.148,.23,.57,.097,black)
    for(let i=-1;i<=1;i++)box(.069*i,.117,.283,.04,.036,.29,gilt,gold)
    box(0,.492,1.061,.84,.14,.419,red)
    for(const a of sides)for(const b of sides)box(.34*a,.219,1.061+.14*b,.056,.436,.056,black)
  })
}

function bar(k){
  const {box,plane,cyl,wood,gold,marble,basic,choose,rnd,shade,pool}=k
  box(0,.52,1.22,7.16,1.04,.79,mahog,wood)
  box(0,1.074,1.22,7.27,.103,.96,silk,marble)
  for(const y of [.11,.96])box(0,y,1.64,7.2,.074,.084,gilt,gold)
  for(let i=-6;i<=6;i++){
    box(i*.54,.52,1.627,.477,.73,.039,ebony,wood)
    box(i*.54,.52,1.656,.376,.62,.04,mahog,wood)
    box(i*.54,.52,1.687,.14,.14,.039,gilt,gold,[0,0,PI/4])
  }
  for(let i=-2;i<=2;i++){
    box(i*1.27,2.18,.215,1.21,2.13,.122,navy)
    for(let j=0;j<3;j++){
      const y=1.24+.66*j
      box(i*1.27,y,.36,1.26,.068,.5,mahog,wood)
      box(i*1.27,y+.025,.6,1.22,.024,.031,amber,basic)
      for(let n=0;n<5;n++){
        const x=i*1.27+(n-2)*.214,h=.24+rnd()*.13,r=.058+rnd()*.022
        const col=choose([0x7a220e,0xb9511e,0x22524a,0x146877,0x762d25,0x284634])
        cyl(x,y+.045+h*.5,.4,r,h,col,undefined,8)
        cyl(x,y+.065+h,.4,r,.071,col,undefined,8,.029)
        cyl(x,y+.14+h,.4,.029,.105,col,undefined,8)
        cyl(x,y+.19+h,.4,.032,.042,gilt,gold,8)
        cyl(x,y+.177,.4,r+.002,.128,choose([silk,0xca8a44,navy]),undefined,8)
      }
    }
    pool(i*1.27,2,.67,2.3,0xffa04e,1.34)
  }
  for(let i=-3;i<3;i++)box((i+.5)*1.27,2.18,.43,.069,2.12,.42,bronze,gold)
  shade(0,1.54,9.62,1.6)
}

function ends(k){
  const porthole=k.unlit(surface(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,color] of [[0,'#091436'],[.39,'#326591'],[.54,'#75b9d6'],[.545,'#164663'],[1,'#0c1e40']])g.addColorStop(t,color)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    radial(c,308,216,156,[[0,'#c4f5ffff'],[1,'#7ecbff00']])
    path(c,[[117,274],[327,274],[293,298],[158,298]],'#14182e')
    path(c,[[225,267],[225,101],[146,263]],'#ffe7b7')
    path(c,[[235,267],[235,135],[312,267]],'#d9a966')
    path(c,[[230,81],[230,276]],null,'#311b2a',5)
    path(c,[[231,81],[166,97],[230,107]],'#b8302f')
    for(let n=0;n<750;n++){
      const x=k.rnd()*512,y=280+k.rnd()*230
      oval(c,x,y,k.rnd()*21,k.rnd()*2,Math.abs(x-308)<k.rnd()*65?'#c9efff99':'#70b7ed42')
    }
    for(let n=0;n<135;n++)oval(c,k.rnd()*w,k.rnd()*198,1,1,'#e7f4ff7d')
    radial(c,256,256,256,[[0,'#00000000'],[.76,'#11244500'],[1,'#03071eb0']])
  }))
  const {at,box,plane,cyl,ball,ring,rod,wood,gold,basic,marble,shade,pool}=k
  for(const s of sides){
    at(s*18,0,0,-s*PI/2,()=>{
      box(0,3.54,-.08,16,7.12,.24,mahog,wood)
      for(const [y,h,d,col,m] of [[.18,.36,.29,ebony,wood],[.38,.039,.31,gilt,gold],[3.5,.26,.41,ebony,wood],[3.62,.052,.46,gilt,gold],[5.92,.21,.69,ebony,wood],[6.04,.06,.73,amber,basic],[6.24,.31,.79,silk,marble]]){
        box(0,y,.11,16,h,d,col,m)
      }
      for(let i=-2;i<=2;i++){
        box(3*i,4.73,.092,2.81,1.93,.13,ebony,wood)
        box(3*i,4.73,.166,2.67,1.79,.055,navy)
        for(let j=-5;j<=5;j++)rod([3*i,3.91,.21],[3*i+j*.255,5.51,.21],.018,gilt,gold)
        ring(3*i,3.91,.234,.61,.047,gilt,gold,null,PI,24)
      }
      for(const a of sides){
        for(const x of [3.82,7.47]){
          box(a*x,3,.17,.42,5.94,.39,ebony,wood)
          lantern(k,a*x,2.34,.49,1.63)
        }
        box(a*5.65,1.81,.18,2.73,2.75,.24,ebony,wood)
        box(a*5.65,1.81,.312,2.51,2.53,.06,navy)
        for(const r of [.82,.98,1.08])ring(a*5.65,1.83,.4,r,.053,gilt,gold)
        k.add(new T.CircleGeometry(.826,48),k.matrix(a*5.65,1.83,.39,1,1,1),0xffffff,porthole)
        for(let i=0;i<16;i++){
          const b=i*tau/16
          ball(a*5.65+.9*Math.cos(b),1.83+.9*Math.sin(b),.426,.041,.041,.049,gilt,gold,6)
        }
      }
      if(s>0)bar(k)
      else {
        box(0,.082,.95,6.95,.191,1.94,ebony,wood)
        box(0,.126,1.92,6.97,.031,.035,gilt,gold)
        for(let i=-19;i<=19;i++){
          const h=1.53+1.52*Math.pow(Math.sin(i*.159),2)
          cyl(i*.172,.24+h/2,.195,.076,h,bronze,gold,9)
          cyl(i*.172,.24+h,.195,.083,.051,bronze,gold,9)
        }
        pool(0,2.12,.62,4.5,amber,.87)
      }
      plaque(k,0,3.59,.36,4.16,.66,s>0?'ATLANTIC BAR':'PIANO LOUNGE')
    })
    for(const a of sides)for(const x of [9.1,14.64]){
      at(a*x,0,s*7.05,s<0?0:PI,()=>{
        const color=a>0?jade:red
        shade(0,0,4.24,2.14)
        box(0,.196,0,3.34,.28,1.03,ebony,wood)
        box(0,.283,0,3.38,.045,1.08,gilt,gold)
        for(let j=-2;j<=2;j++){
          box(j*.584,.43,0,.573,.18,.926,color)
          ball(j*.584,.514,.02,.326,.072,.469,color,10)
        }
        for(let j=-7;j<=7;j++){
          cyl(j*.211,.876,-.395,.145,.96,color,undefined,9)
          ball(j*.211,1.34,-.395,.143,.114,.143,color,8)
          ball(j*.211,1.02,-.254,.022,.022,.022,gilt,gold,6)
        }
        for(const t of sides){
          box(t*1.58,.553,0,.24,.506,1.06,color)
          cyl(t*1.58,.774,0,.128,1.07,color,undefined,12,.128,up)
          ring(t*1.58,.774,.53,.106,.015,gilt,gold,null,tau,16)
        }
      })
    }
    for(const x of [-11.85,11.85,-3.88,3.88]){
      if(s<0&&Math.abs(x)<6)continue
      const z=s*6.82
      shade(x,z,2,1.8)
      cyl(x,.083,z,.33,.11,bronze,gold,18)
      cyl(x,.418,z,.089,.74,gilt,gold,12,.053)
      cyl(x,.796,z,.56,.072,gilt,gold,24)
      cyl(x,.846,z,.54,.041,silk,marble,24)
      cyl(x,1.18,z,.032,.65,gilt,gold)
      cyl(x,1.52,z,.24,.37,silk,basic,16,.184)
      k.halo(x,1.52,z,1.36,1.47,amber,.46)
      pool(x,1.52,z,2.47,amber,2.51)
    }
  }
  piano(k)
}

export function build(scene){
  scene.background=new T.Color(0x1d3653)
  scene.fog=new T.FogExp2(0x19304a,.012)
  scene.add(new T.HemisphereLight(0xffeedb,0x7e91bf,1.02))
  const key=new T.DirectionalLight(0xffe2bb,.92)
  key.position.set(4,9,3);scene.add(key)
  const animate=atlantic(scene)
  const k=atelier(scene,1936)
  k.gold.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float glint=.55*pow(max(0.,cos(8.*r.x+4.*r.z)),19.)+.89*pow(max(0.,1.-abs(r.y-.21)),13.);
      outgoingLight=outgoingLight*(.51+.39*smoothstep(-.28,.43,r.y))+glint*mix(diffuseColor.rgb,vec3(1.,.74,.38),.36);
      #include <opaque_fragment>
    `)
  }
  k.light(0,4,-4.2,0xffb46a,24,15)
  for(const a of sides)k.light(12.8*a,3.9,.3,0xffc37a,26,14)
  inlay(k);promenade(k);stairs(k);salon(k);ends(k);details(k)
  k.finish()
  return animate
}

function details(k){
  const {rnd,at,box,plane,cyl,wood,gold,shade,add,matrix,choose}=k
  const leaf=k.phong(null,16,0x253728,{side:T.DoubleSide})
  function palm(x,z,scale){
    at(x,0,z,0,()=>{
      shade(0,0,1.76,1.5)
      cyl(0,.365,0,.291,.73,navy,undefined,18,.385)
      for(const y of [.092,.58,.692])cyl(0,y,0,.31+.13*y,.048,gilt,gold,18)
      cyl(0,.736,0,.37,.033,ebony)
      for(let i=0;i<25;i++){
        const a=i*2.39996,r=.19+.68*rnd(),h=scale*(2.33-r*1.52+rnd()*.34)
        const w=.065+rnd()*.074
        const g=new T.PlaneGeometry(1,1,2,9),p=g.attributes.position
        for(let j=0;j<=9;j++){
          const t=j/9,d=r*(.56*t+.44*t*t),v=.724+h*t*(1.76-.76*t)-r*.61*t**5
          for(let u=-1;u<=1;u++){
            const b=w*u*Math.sin(PI*t)**.76
            p.setXYZ(j*3+u+1,b,v-Math.abs(b)*.48,d)
          }
        }
        g.computeVertexNormals()
        add(g,matrix(0,0,0,1,1,1,[0,a,0]),choose([0x33805d,0x336e5c,0x538848,0x356749,0x26644e]),leaf)
      }
    })
  }
  for(const s of sides){
    palm(4.91*s,-6.52,1.02);palm(5.02*s,6.61,.95)
    palm(16.95*s,4.02,1.07);palm(16.95*s,-4.02,.85)
  }
  const score=k.phong(surface(256,320,(c,w,h)=>{
    c.fillStyle='#ffedc3';c.fillRect(0,0,w,h)
    c.textAlign='center';c.font='italic 23px Georgia';c.fillStyle='#28161d'
    c.fillText('Valse Atlantique',128,34)
    for(let j=0;j<6;j++){
      const y=j*42+58
      c.fillStyle='#271315'
      for(let n=0;n<5;n++)c.fillRect(14,y+n*4,228,1)
      for(let i=0;i<17;i++){
        const x=22+i*13,v=y+4+Math.floor(rnd()*8)*2
        oval(c,x,v,3.3,2.5,'#271315',-.46);c.fillRect(x+2,v-14,1.4,14)
      }
    }
  }))
  at(-17.03,1.34,1.028,0,()=>{
    box(0,0,-.022,.644,.424,.045,ebony,wood)
    for(const s of sides)plane(.15*s,0,.004,.29,.376,0xffffff,score)
  },-.24)
  at(18,0,0,-PI/2,()=>{
    for(const s of sides){
      const x=2.26*s
      cyl(x,1.151,1.26,.4,.037,bronze,gold,24)
      for(let j=-1;j<2;j++){
        const dx=x+j*.178,z=1.23+.075*(j%2)
        cyl(dx,1.182,z,.067,.011,gilt,gold,10)
        cyl(dx,1.249,z,.009,.147,gilt,gold,8)
        cyl(dx,1.358,z,.012,.111,0xffd095,gold,12,.087)
        cyl(dx,1.414,z,.089,.009,0xe29049,gold,12)
      }
      for(let i=0;i<3;i++){
        const dx=s*(.93+i*.23)
        box(dx,1.14,1.19,.16,.027,.16,0xede2c8)
        cyl(dx,1.23,1.19,.057,.158,0x75361c,gold,12,.069)
        cyl(dx,1.316,1.19,.072,.016,gilt,gold)
      }
    }
  })
}
