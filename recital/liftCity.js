import * as T from 'three'
import {liftTraffic} from './cityTraffic.js'
import {atelier,PI,sides,noise,path,radial,surface} from '../mystery/world/noirKit.js'

const iron=0x26313b,cap=0x938370,clay=0x885346,stone=0xb6a389
const half=PI/2

// Several octaves of wrapped noise. Only the wind offset and cloud lighting
// change during the trip, so the sky needs no per-frame canvas work.
function atmosphere(car,k,uniforms){
  const clouds=surface(512,512,c=>{
    const patch=document.createElement('canvas')
    c.fillStyle='#000'
    c.fillRect(0,0,512,512)
    c.globalCompositeOperation='lighter'
    for(let n=4;n<=256;n*=2){
      patch.width=patch.height=n+2
      const p=patch.getContext('2d')
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const g=Math.floor(k.rnd()*106*(4/n)**.58)
        p.fillStyle='rgb('+g+','+g+','+g+')'
        p.fillRect(i+1,j+1,1,1)
      }
      p.drawImage(patch,n,1,1,n,0,1,1,n)
      p.drawImage(patch,1,1,1,n,n+1,1,1,n)
      p.drawImage(patch,0,n,n+2,1,0,0,n+2,1)
      p.drawImage(patch,0,1,n+2,1,0,n+1,n+2,1)
      const a=512/n
      c.drawImage(patch,-a,-a,512+a*2,512+a*2)
    }
  },true)
  clouds.colorSpace=T.NoColorSpace
  const mat=new T.MeshBasicMaterial({map:clouds,side:T.BackSide,fog:false,depthWrite:false})
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='varying vec3 sight;\n'+s.vertexShader.replace('#include <project_vertex>',`
      sight=position;
      vec4 mvPosition=vec4(mat3(viewMatrix)*position,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_Position.z=gl_Position.w;`)
    s.fragmentShader='uniform float storm,flash,wind; varying vec3 sight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 ray=normalize(sight);
      vec2 pos=vec2(-ray.z,ray.y*1.72)+vec2(wind,.26);
      float n=texture2D(map,pos*.64).r+.48*texture2D(map,pos*1.77+vec2(.24*wind,.15)).r;
      n=.73*n+.38*texture2D(map,pos*2.81-vec2(.71*wind,.37)).r;
      float cover=smoothstep(.57,1.05,n+.097*storm);
      float altitude=smoothstep(.01,.6,ray.y);
      float r=distance(ray,normalize(vec3(-.82,.406,-.39)));
      vec3 clear=mix(vec3(1.5,.77,.34),vec3(.19,.43,.69),altitude);
      vec3 gold=mix(clear,vec3(.94,.67,.47)*(1.68-n),cover)
        +(1.-smoothstep(.25,.82,storm))*vec3(1.,.47,.14)*(.49*exp(-r*4.)+1.6*exp(-r*24.)+4.*(1.-smoothstep(.022,.024,r)));
      float light=exp(-3.1*distance(ray,normalize(vec3(-.83,.142,-.55))));
      vec3 rain=mix(vec3(.21,.36,.53),vec3(.012,.037,.081),smoothstep(-.11,.37,ray.y))
        *mix(1.22,.21,cover)+light*vec3(.035,.094,.18);
      diffuseColor.rgb=mix(gold,rain,storm)+flash*vec3(.39,.59,.91)*(.18+.79*light)*(1.2-.49*cover);
    `)
  }
  const sky=new T.Mesh(new T.SphereGeometry(196,26,16,-1.55,3.1),mat)
  sky.frustumCulled=false
  sky.name='Clouds over the avenue'
  sky.renderOrder=2
  car.add(sky)
}

function windows(k,near){
  const pitch=near?128:24,n=near?6:14
  return surface(n*pitch,n*pitch,(c,w,h)=>{
    const rect=(x,y,a,b,ink)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)}
    rect(0,0,w,h,'#5d4642')
    if(near)for(let j=0;j<h/4;j++)for(let x=-(j%2)*6;x<w;x+=12)
      rect(x,j*4,11.6,3.5,k.choose(['#824b3c','#945344','#865342','#9a5f48','#975f4f','#6f463c']))
    c.scale(pitch/128,pitch/128)
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      c.save()
      c.translate(i*128,j*128)
      const lit=k.rnd()<(near?.42:.34)
      if(!near){
        rect(0,0,128,128,k.choose(['#706766','#796e66','#797674']))
        rect(0,0,17,128,'#968b7c')
        rect(25,19,83,86,'#39333a')
        rect(29,23,79,82,lit?k.choose(['#e8bc87','#ffc872','#ffdfaf','#fdad4c','#bcd1cb']):k.choose(['#29323c','#3f4752','#343c46']))
        rect(29,64,78,5,'#44353995')
      }else{
        rect(22,13,84,102,'#462e29')
        rect(26,16,76,96,'#b49975')
        const g=c.createLinearGradient(0,19,0,108)
        g.addColorStop(0,lit?'#bd7742':'#5d7481')
        g.addColorStop(.55,lit?k.choose(['#ffe5aa','#ffb766','#ffe9ce']):'#334454')
        g.addColorStop(1,lit?'#c38454':'#1d262e')
        rect(29,18,70,91,g)
        for(const s of sides){
          const x=s===1?99:29,a=k.rnd()*21+4
          path(c,[[x,18],[x-s*a,18],[x-s*6,78],[x-s*11,109],[x,109]],lit?'#7d3e317d':'#9e91803d')
        }
        if(k.rnd()<.6){
          const l=7+k.rnd()*48
          rect(29,18,70,l,lit?'#bb7951':'#8b7c6b')
          for(let a=20;a<18+l;a+=3)rect(29,a,70,.9,'#3e312c88')
        }
        if(lit&&k.rnd()<.6){
          rect(73,91,2,18,'#643836')
          path(c,[[64,94],[69,82],[79,82],[85,94]],'#fff1b4')
          radial(c,74,89,25,[[0,'#fff6b8ba'],[1,'#ffcf6900']])
        }
        for(const x of [51,76])rect(x,18,1.75,91,'#382a26')
        for(const y of [39,63,86])rect(28,y,71,y===63?4:1.6,'#322828')
        rect(23,13,82,9,'#331b1b5d')
        rect(17,114,94,6,'#31171677')
      }
      c.restore()
    }
    if(near)noise(c,w,h,k.rnd,18)
  },true)
}

function storefront(k){
  const signs=['STERLING  •  PHARMACY','HART  &  SONS    BOOKS','C A F É    V I O L E T','MARTIN   •   TAILORS']
  return surface(1024,1280,(c,w)=>{
    for(let variant=0;variant<4;variant++){
      c.save()
      c.translate(0,320*variant)
      const enamel=['#1d302c','#40251f','#581f2a','#202b3c'][variant]
      const rect=(x,y,a,b,ink)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)}
      rect(0,0,w,320,enamel)
      for(const y of [6,67,81,278,310])rect(5,y,w-10,3,'#d9a563')
      c.fillStyle='#ffdd93';c.textAlign='center';c.font='bold 42px Georgia'
      c.fillText(signs[variant].split('').join(' '),512,52,924)
      for(let i=0;i<9;i++){
        const x=13+i*112,g=c.createLinearGradient(0,89,0,275)
        g.addColorStop(0,'#a57242');g.addColorStop(.45,'#ffe9af');g.addColorStop(1,'#9a5c35')
        rect(x,89,101,183,g)
        if(variant===2){
          rect(x+28,91,2,72,'#58402d')
          path(c,[[x+3,175],[x+17,152],[x+43,152],[x+55,175]],'#fff7bf')
          rect(x+6,237,84,7,'#3e3025')
          rect(x+22,212,4,56,'#5e3928')
          rect(x+69,212,4,56,'#5e3928')
          rect(x+22,209,51,6,'#5e3928')
        }else if(variant===3){
          rect(x+48,169,4,104,'#3b2122')
          path(c,[[x+10,170],[x+39,153],[x+62,153],[x+90,170],[x+95,225],[x+74,220],[x+76,243],[x+24,243],[x+26,220],[x+7,225]],k.choose(['#292333','#74342d','#387876']))
        }else for(let j=0;j<4;j++){
          for(let n=0;n<7;n++){
            const u=x+4+n*14,y=264-31*j,l=9+k.rnd()*13
            if(!variant)rect(u+3,y-l-4,5,7,'#563628')
            rect(u,y-l,variant?13:11,l,k.choose(['#3d4640','#793d2d','#966331','#375750']))
            rect(u+1,y-l+4,9,variant?1:l*.45,'#edd694')
          }
          rect(x,264-31*j,101,5,'#3b2c26')
        }
        rect(x,128,101,6,'#382b25')
        rect(x+48,89,5,182,'#272423')
        path(c,[[x,210],[x+74,90],[x+99,90],[x,253]],'#defaff44')
      }
      rect(451,76,119,244,'#162a25')
      rect(462,88,97,161,'#57473d')
      rect(475,144,71,31,'#202b27')
      c.fillStyle='#ffe7a2';c.font='bold 20px Georgia';c.fillText('OPEN',511,166)
      c.restore()
    }
  })
}

// City lighting is independent of the lamps inside the lift. The same
// atmospheric colour ties the receding blocks to the horizon.
function palette(k,uniforms){
  function material(map){
    const m=k.unlit(map,{fog:false})
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms)
      s.vertexShader='varying vec3 cityView,facadeNormal,site;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        cityView=mvPosition.xyz;facadeNormal=normal;site=position;
      `)
      s.fragmentShader='uniform float storm,flash,blackout; varying vec3 cityView,facadeNormal,site;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float d=length(cityView);
        vec3 n=normalize(facadeNormal);
        float sun=max(0.,dot(n,vec3(-.52,.64,.56)));
        float up=max(0.,n.y);
        float sky=.45+.55*smoothstep(0.,14.,site.y);
        vec3 base=outgoingLight;
        float lum=dot(base,vec3(.26,.64,.1));
        float glow=smoothstep(.49,.68,base.r)*smoothstep(.09,.35,base.g);
        #ifdef USE_MAP
          glow=max(glow,smoothstep(.25,.57,base.r)*smoothstep(.11,.32,base.g));
        #endif
        vec3 day=base*(vec3(.49,.53,.64)+vec3(2.,1.24,.59)*sun)*sky;
        vec3 night=(base*.32+vec3(lum*.68))*vec3(.075,.168,.32)*(.68+.57*up+.25*sun)*sky;
        // Tarpaper seams, paving and the pools of light beneath street globes.
        if(up>.95&&d<30.){
          vec2 ground=site.xz;
          float grain=fract(52.982*fract(dot(floor(ground*43.),vec2(.06711,.00584))));
          vec2 seam=fract(ground*vec2(.857,.49)+.16);
          float line=1.-smoothstep(.009,.03,min(seam.x,seam.y));
          float wear=.91+.13*grain-.28*line;
          if(site.y<.1){
            float lamp=min(length(ground-vec2(-12.95,-5.02)),length(ground-vec2(-9.88,-6.76)));
            day+=vec3(.22,.114,.046)*exp(-lamp*1.2);
            wear*=.76;
          }
          day*=wear;
          night*=wear;
        }
        // The nearest row of windows goes dark first. Keep a few distant
        // towers powered to silhouette the water tank after the flash.
        float radius=length(site.xz-vec2(-17.,-9.));
        float failure=smoothstep(radius*.009,radius*.009+.12,blackout);
        float power=1.-failure*(1.-smoothstep(41.,98.,radius));
        vec3 lit=mix(day,night,storm)+glow*power*base*vec3(1.21,1.03,.88)*(.4+.83*storm);
        lit+=flash*(.22+.92*up+.31*sun)*vec3(.69,1.1,1.73)*(base+.062);
        vec3 mist=mix(vec3(.98,.608,.36),vec3(.061,.152,.271),storm)+vec3(.41,.65,.94)*flash;
        float fog=1.-exp(-max(0.,d-7.)*(.0045+storm*.0021));
        outgoingLight=mix(lit,mist,fog*.87);
        #include <opaque_fragment>
      `)
    }
    return m
  }
  return {metal:material(),brick:material(windows(k,true)),offices:material(windows(k,false)),shop:material(storefront(k))}
}

function escape(k,m,x,floors){
  const {box,rod}=k
  for(let j=1;j<floors;j++){
    const y=3.4*j+.14
    box(x,y,.68,3.73,.097,1.34,iron,m)
    for(const v of sides){
      const u=x+v*1.83
      rod([u,y-.94,0],[u,y,1.29],.052,iron,m,5)
      for(const h of [.12,.93])box(u,y+h,.66,.049,.049,1.31,iron,m)
      for(let n=0;n<6;n++)box(u,y+.48,n*.215,.028,.89,.028,iron,m)
    }
    for(const h of [.118,.893,.968])box(x,y+h,1.33,3.72,.042,.043,iron,m)
    for(let n=-10;n<=10;n++)box(x+n*.183,y+.48,1.33,.029,.959,.029,iron,m)
    if(j===1)continue
    const s=j%2===0?1:-1
    for(const d of [.32,1.01]){
      for(const h of [0,.79])rod([x+s*1.5,y+h,d],[x-s*1.5,y+h-3.4,d],h?.024:.056,iron,m,5)
      for(let i=1;i<8;i++)box(x+s*(1.5-i*.375),y+.39-i*.425,d,.026,.795,.026,iron,m)
    }
    for(let i=1;i<15;i++)box(x+s*(1.5-i*.2),y-i*3.4/15,.66,.253,.049,.72,iron,m)
  }
}

function tenement(k,p,x,z,n,floors,yaw,tint,stairs,store){
  const {box,plane,at,cyl}=k,m=p.metal,w=n*2.32,h=3.4*floors
  at(x,0,z,yaw,()=>{
    box(0,h/2-.15,0,w,h+.3,w,clay,m)
    for(const [y,b,d,col] of [[3.36,.23,.25,cap],[3.54,.093,.29,stone],[h-.18,.16,.29,iron],[h,.21,.45,cap],[h+.19,.17,.68,iron],[h+.29,.05,.77,stone]])
      box(0,y,0,w+d,b,w+d,col,m)
    box(0,h+.335,0,w-.42,.055,w-.42,iron,m)
    for(const angle of [0,half,-half])at(0,0,0,angle,()=>at(0,0,w/2+.018,0,()=>{
      plane(0,(h+3.4)/2,0,w,h-3.4,tint,p.brick,null,n/6,(floors-1)/6)
      const variant=(store+(angle===0?0:1))%4
      const pane=new T.PlaneGeometry()
      const uv=pane.attributes.uv
      for(let i=0;i<4;i++)uv.setY(i,(3-variant+.004+uv.getY(i)*.992)/4)
      k.add(pane,k.matrix(0,1.671,.02,w-.18,3.24,1),0xffffff,p.shop)
      if(variant===2||variant===3)for(let i=0;i<24;i++){
        const shade=i%2===0?0xcbb694:variant===2?0x782533:0x24354a
        const u=(i-11.5)*(w-.22)/24
        box(u,2.365,.52,(w-.21)/24,.051,1.018,shade,m,[.37,0,0])
        box(u,2.087,.989,(w-.21)/24,.209,.054,shade,m)
      }
      for(const s of sides)box(s*w/2,1.67,.091,.19,3.33,.18,cap,m)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*2.32
        for(let j=1;j<floors;j++){
          box(u,j*3.4+.36,.067,1.68,.115,.235,cap,m)
          box(u,j*3.4+3.09,.061,1.64,.194,.189,cap,m)
          box(u,j*3.4+3.175,.109,1.75,.077,.211,stone,m)
        }
        for(let a=-1;a<=1;a++)box(u+a*.762,h-.178,.092,.13,.42,.215,cap,m)
      }
      for(const s of sides){
        box(s*(w/2-.12),h*.5,.031,.244,h,.091,clay,m)
        if(angle===0)cyl(s*(w/2-.164),h*.5,.132,.057,h,iron,m,6)
      }
      if(angle===0&&stairs)escape(k,m,stairs,floors)
    }))
    for(const s of sides){
      box(w*.15*s,h+.542,-w*.269,1.22,.37,1.36,iron,m)
      cyl(w*.15*s,h+.919,-w*.269,.304,.462,cap,m,12)
      cyl(w*.15*s,h+1.17,-w*.269,.455,.157,iron,m,12,.261)
    }
    for(const a of [-1,1]){
      const u=w*.36*a
      box(u,h+.99,-w*.27,.86,1.36,.95,clay,m)
      box(u,h+1.68,-w*.27,.99,.13,1.08,cap,m)
      for(const v of sides)cyl(u+v*.215,h+1.923,-w*.27,.143,.46,iron,m,8)
    }
  })
}

function waterTower(k,m,x,y,z){
  const {at,box,cyl,rod,ball}=k
  at(x,y,z,0,()=>{
    for(let i=0;i<4;i++)at(0,0,0,i*half,()=>{
      box(.93,.776,.93,.151,2.43,.151,iron,m)
      for(const s of sides)rod([-.93*s,.18,.94],[.93*s,1.91,.94],.044,iron,m,5)
      box(0,1.945,.94,2.64,.18,.18,iron,m)
    })
    cyl(0,.78,0,.132,2.44,iron,m)
    cyl(0,3.424,0,1.412,2.77,0x886345,m,36)
    for(let i=0;i<44;i++)at(0,0,0,i*PI/22,()=>{
      box(0,3.434,1.411,.189,2.73,.033,k.choose([0x8b5c40,0x77523a,0x76513e,0x926c50]),m)
      if(i%4===0)rod([0,4.87,1.56],[0,5.69,0],.022,iron,m,4)
    })
    for(const b of [2.11,2.34,2.72,3.16,3.68,4.22,4.69,4.825])cyl(0,b,0,1.45,.054,iron,m,36)
    cyl(0,4.85,0,1.61,.083,iron,m,36)
    cyl(0,5.28,0,1.604,.812,0x495057,m,36,.083)
    cyl(0,6.025,0,.041,.737,iron,m,8,.024)
    ball(0,6.391,0,.063,.063,.063,0xe89859,m,8)
    for(const s of sides)box(s*.224,3.41,1.56,.047,3.48,.057,iron,m)
    for(let i=0;i<13;i++)box(0,1.86+i*.271,1.56,.48,.033,.033,iron,m)
  })
}

function skyline(k,p){
  const {box,plane,at,cyl,rnd,choose}=k,m=p.metal
  function block(x,z,base,top,w,d,tint){
    const h=top-base,y=(top+base)/2
    box(x,y,z,w,h,d,0x625959,m)
    const pitch=Math.max(1.15,Math.hypot(x,z)*.014)
    for(const [a,b,l] of [[0,w,d],[half,d,w]]){
      at(x,0,z,a,()=>plane(0,y,l/2+.021,b,h,tint,p.offices,null,Math.round(b/pitch)/14,Math.round(h/(pitch*1.36))/14))
    }
    box(x,top,z,w+.22,.22,d+.22,iron,m)
  }
  // The gap down the avenue leaves sky behind the tank and its aerial.
  for(const [dist,width] of [[154,10],[99,8],[58,6],[34,5]]){
    for(let u=-.32;u<1.29;u+=width*1.24/dist){
      const r=dist+rnd()*width*.6,w=width*(.69+.54*rnd())
      const x=-r*Math.cos(u),z=2-r*Math.sin(u)
      const corridor=Math.abs(u-.59)<.15+width*.35/r
      const top=corridor?7+rnd()*8:9+rnd()*r*.163
      const tint=choose([0xb9ada7,0xded2b6,0xada8a5,0xc2c8c9,0xf6ede4])
      block(x,z,-2,top,w,w,tint)
      if(!corridor&&rnd()<.57)block(x,z,top,top+2+rnd()*4,w*.7,w*.73,tint)
      else box(x,top+.589,z,w*.36,1.22,w*.48,iron,m)
    }
  }
  // A limestone, setback office tower and a stainless steel sunburst crown.
  at(-103,0,-25,0,()=>{
    for(const [base,top,w] of [[0,23,17],[23,28,13],[28,41,9.9],[41,44,8.2],[44,46,6.6],[46,48,4.95]]){
      block(0,0,base,top,w,w,0xffeed8)
      for(const a of [0,half])at(0,0,0,a,()=>{
        for(let i=-3;i<=3;i++)box(w*i*.145,(base+top)/2,w*.5+.09,.216,top-base,.25,cap,m)
        box(0,top,w*.5+.12,w,.174,.25,0xffda86,m)
      })
    }
    for(const [y,r,h,c] of [[48.61,2.12,1.3,cap],[50.54,1.27,2.6,0xffd688],[52,.982,.322,iron],[53.4,.41,2.81,stone],[56.35,.112,3.14,iron]])
      cyl(0,y,0,r,h,c,m,10)
    cyl(0,57.95,0,.174,.277,0xff5121,m,7)
  })
  at(-83,0,-69,.74,()=>{
    block(0,0,0,31,12,12,0xf9efdf)
    block(0,0,31,36,8,8,0xfbede1)
    for(let j=0;j<6;j++){
      const r=4.83-.706*j,y=35.5+j*1.62
      cyl(0,y+1.38,0,r,2.88,cap,m,22,r*.33)
      cyl(0,y,0,r+.067,.186,0xffdd9a,m,22)
      for(let i=-4;i<=4;i++)at(0,0,0,i*.31,()=>{
        cyl(0,y+.573,r-.37,.329,1.13,0xffdc8e,m,3,.01,[.56,0,0])
      })
    }
    cyl(0,46.61,0,.66,4.97,stone,m,10,.043)
  })
}

export function buildLiftCity(car){
  const blocks=new T.Group(),target=new T.Vector3(-17,17.36,-9)
  blocks.name='West 38th Street'
  car.add(blocks)
  const uniforms={storm:{value:0},flash:{value:0},wind:{value:0},blackout:{value:-1}}
  const k=atelier(blocks,1936),p=palette(k,uniforms)
  atmosphere(car,k,uniforms)
  skyline(k,p)
  tenement(k,p,-19.74,-11.68,5,3,half,0xfff6e6,1.46,2)
  waterTower(k,p.metal,-17,10.97,-9)
  tenement(k,p,-11.7,7.59,5,4,half,0xddd4c9,2.41,3)
  tenement(k,p,-6.21,-11.28,3,4,0,0xfff3d0,.24,0)
  tenement(k,p,-25.3,1.82,5,4,half,0xcddde6,1.88,1)
  waterTower(k,p.metal,-24.5,13.94,2)
  k.box(-63,-.37,0,122.72,.27,150,0x3d4851,p.metal)
  k.box(-19.74,-.12,-11.68,14.53,.23,14.53,0x7c7976,p.metal)
  k.box(-25.3,-.121,1.82,14.53,.23,14.53,0x7c7976,p.metal)
  k.box(-6.21,-.122,-11.49,8.51,.23,10.37,0x7c7976,p.metal)
  k.box(-11.71,-.12,7.86,14.22,.23,14.28,0x7c7976,p.metal)
  for(const [x,z] of [[-12.95,-5.02],[-16.1,.98],[-9.88,-6.76]]){
    k.cyl(x,1.83,z,.068,3.67,iron,p.metal,10,.048)
    for(const [y,r,h] of [[.16,.2,.32],[.51,.132,.47],[.835,.156,.138],[3.51,.134,.154],[3.64,.208,.093],[4.14,.164,.063]])
      k.cyl(x,y,z,r,h,iron,p.metal)
    k.ball(x,3.882,z,.238,.297,.238,0xffe9ad,p.metal)
    k.cyl(x,4.239,z,.082,.193,iron,p.metal,8,.009)
    k.halo(x,3.884,z,1.852,1.852,0xffb64f,.53)
  }
  for(let i=0;i<7;i++){
    k.box(-4.24-i*1.65,-.232,-3.28,.825,.008,.088,0xb6ada0,p.metal)
    k.box(-12.94,-.002,-5.53-i*1.59,.926,.003,.029,iron,p.metal)
  }
  k.finish()
  const traffic=liftTraffic(k,blocks)
  function update(t,storm,lift,strike,sinceOutage=-1){
    traffic(t,storm,sinceOutage)
    uniforms.blackout.value=sinceOutage
    blocks.position.y=-3.43*lift
    target.y=17.36+blocks.position.y
    uniforms.storm.value=storm
    uniforms.flash.value=strike
    uniforms.wind.value=.004*t
  }
  return {update,target}
}
