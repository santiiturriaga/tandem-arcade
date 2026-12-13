import * as T from 'three'
import {surface,noise,oval,path,radial} from '../mystery/world/noirKit.js'

// A continuous night panorama with its own atmospheric depth, seen through
// several independent windows. All the lights are painted into a single atlas.
export function manhattan(k){
  const {rnd,choose}=k
  const map=surface(2048,1024,(c,w,h)=>{
    const rect=(x,y,a,b,ink)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)}
    const line=(p,col='#111e29',thick=2)=>path(c,p,null,col,thick)
    const sky=c.createLinearGradient(0,0,0,h)
    for(const [v,col] of [[0,'#070d20'],[.25,'#182c49'],[.55,'#6182a2'],[.72,'#bfbbac'],[.73,'#374e69'],[1,'#0d1c2f']])sky.addColorStop(v,col)
    rect(0,0,w,h,sky)
    radial(c,823,396,484,[[0,'#cee9ffe0'],[1,'#6b9cc600']])
    for(let i=0;i<1300;i++){
      const x=rnd()*w,y=rnd()*590
      oval(c,x,y,34+rnd()*238,2+rnd()*33,Math.sin(y*.038+Math.cos(x*.02))>0?'#0a163815':'#c2dffd09',-.08)
    }
    // Setback offices, lit facades and rooftop plant.
    function tower(x,y,width,base,ink,edge,pitch,prob){
      const side=width*.32
      rect(x,y,width,base-y,ink);rect(x,y,side,base-y,edge)
      rect(x+side*.41,y-pitch,width*.71,pitch,ink)
      rect(x-1,y-1,width+2,2,'#a0c8e756')
      for(let a=3;a<width-3;a+=pitch*.83){
        if(a>side&&a<side+pitch*.57)continue
        rect(x+a,y+2,1,base-y-2,'#a6bac51d')
        for(let b=y+5;b<base-4;b+=pitch){
          if(rnd()>prob)continue
          rect(x+a,b,pitch*.39,pitch*.49,choose(['#eadcaa','#edb568','#d9ecff','#7fa4bd','#df9f48','#f9daa1']))
        }
      }
    }
    for(let layer=0;layer<3;layer++){
      for(let x=-27;x<w;){
        const width=13+layer*11+rnd()*40,y=669-rnd()*(122+layer*21)-35*Math.cos(x*.007)
        tower(x,y,width,745,['#617790','#374b64','#23354a'][layer],['#4b6176','#273950','#1a2739'][layer],5+layer,.09+.083*layer)
        x+=width*.85
      }
    }
    function landmark(x,y,spire){
      const ink='#142738',lit='#eace93'
      radial(c,x,y+44,194,[[0,'#88c1ef7f'],[1,'#8aaaea00']])
      tower(x-57,y+182,114,746,ink,'#0a182a',9,.55)
      tower(x-40,y+73,80,y+194,ink,'#091629',8,.55)
      for(let i=-4;i<=4;i++)rect(x+i*9,y+77,2,163,'#8aa1af6f')
      if(spire){
        for(let i=0;i<6;i++){
          const r=42-i*6,b=y+118-i*23
          oval(c,x,b,r,r*1.38,lit);oval(c,x,b+2,r-2,r*1.38-1,ink)
          for(let j=-3;j<=3;j++){
            const a=j*.37
            path(c,[[x+Math.sin(a-.154)*r*.65,b-Math.cos(a-.154)*r],[x+Math.sin(a)*r*.92,b-Math.cos(a)*r*1.21],[x+Math.sin(a+.154)*r*.65,b-Math.cos(a+.154)*r]],'#fce8b2')
          }
        }
        path(c,[[x-4,y],[x,y-73],[x+4,y]],lit)
      }else{
        for(const [r,b,ht] of [[33,63,17],[28,40,24],[21,28,14],[14,13,15],[8,-31,46],[12,-36,5],[7,-56,22],[4,-85,32]]){
          rect(x-r,y+b,r*2,ht,ink)
          for(let j=-r+1;j<r;j+=5)rect(x+j,y+b,2,ht-2,lit)
          rect(x-r,y+b,r*2,2,'#fffadc')
        }
      }
      oval(c,x,y-86,2,2,'#ff7154')
      radial(c,x,y-86,19,[[0,'#f78a65aa'],[1,'#ff510000']])
    }
    landmark(657,294,false);landmark(1336,358,true)
    for(let x=0;x<w;){
      const v=rnd()*72+45
      tower(x,581+rnd()*109,v,751,'#0c1728','#152537',10,.29)
      x+=v*.92
    }
    // Broken reflections on the East River.
    for(let i=0;i<77;i++){
      const x=rnd()*w
      rect(x,746,2+rnd()*5,3,'#ffcb81')
      for(let j=0;j<37;j++)rect(x+rnd()*18-9,753+rnd()*206,rnd()*19,1+rnd()*2,i%2?'#eda4613a':'#acd5f13c')
    }
    for(let i=0;i<2600;i++)rect(rnd()*w,755+rnd()*270,rnd()*49,rnd()*3,'#0c142540')
    // Twin stone bridge towers, gothic arches, suspension and diagonal stays.
    const iron='#091422'
    for(const x of [213,1038,1863]){
      for(let j=-1;j<=1;j++)rect(x+j*27-6,557,12,263,iron)
      rect(x-35,553,70,28,iron);rect(x-39,789,78,38,iron)
      for(const m of [-1,1]){
        path(c,[[x+6*m,608],[x+6*m,580],[x+22*m,580],[x+22*m,608],[x+14*m,594]],iron)
        for(let j=0;j<7;j++)line([[x+28*m,565],[x+m*(60+j*21),730]],iron,1.2)
        oval(c,x+26*m,551,2,3,'#ff8253')
      }
      for(let j=-53;j<=53;j++){
        const u=j/53,xx=x+u*412.5,yy=565+144*(2*Math.abs(u)-u*u)
        line([[xx,yy],[xx,730]],iron,1)
        line([[xx-4,yy-(j<0?-1:1)*(1-Math.abs(u))*2.8],[xx+4,yy+(j<0?-1:1)*(1-Math.abs(u))*2.8]],iron,3)
        if(j%3===0)oval(c,xx,yy,1.8,1.8,'#ffe5ac')
      }
    }
    rect(0,730,w,13,iron)
    for(let i=0;i<170;i++)oval(c,i*12,728,1.5,1.5,i%2?'#f0ba75':'#fff3c4')
    for(let x=-20;x<w;x+=100+rnd()*135){
      const y=854+rnd()*142
      tower(x,y,251,1024,'#08121e','#101e2a',15,.14)
      rect(x-4,y-3,255,7,'#061017')
    }
    for(const x of [266,769,1630,1970]){
      const y=665+rnd()*110
      for(let j=-1;j<=1;j+=2){
        rect(x+27*j,y,5,189,iron);line([[x+28*j,y+65],[x-27*j,y+120]],iron,3)
      }
      rect(x-34,y-14,68,76,iron)
      path(c,[[x-40,y-14],[x,y-39],[x+40,y-14]],iron)
      for(let j=-3;j<=3;j++)rect(x+j*8,y-14,2,76,'#203040')
      for(let j=0;j<=3;j++)rect(x-37,y+21*j-10,74,3,'#030911')
    }
    noise(c,w,h,rnd,11)
  })
  map.wrapS=T.RepeatWrapping
  const pane=k.unlit(map,{fog:false})
  const morning={value:0},flash={value:0}
  const fork=surface(1024,512,(c,w,h)=>{
    c.fillStyle='#000';c.fillRect(0,0,w,h)
    function branch(x,y,dx,length,depth){
      const points=[[x,y]]
      for(let i=0;i<length;i++){
        x+=dx+(rnd()-.5)*12;y+=1+rnd()*4
        points.push([x,y])
        if(depth>0&&rnd()<.061)branch(x,y,dx+(rnd()-.5)*8,Math.round(rnd()*27),depth-1)
      }
      c.shadowColor='#8bd3ff';c.shadowBlur=depth?7:2
      path(c,points,null,depth?'#f9ffff':'#7eb8f2',depth*.57+.37)
    }
    branch(477,15,.38,88,2)
  })
  // A distant skyline stays fixed when walking past a sash. The street,
  // masonry and lamps below are real geometry and move in perspective.
  pane.addEventListener('dispose',()=>fork.dispose())
  pane.onBeforeCompile=s=>{
    s.uniforms.morning=morning
    s.uniforms.flash=flash
    s.uniforms.fork={value:fork}
    s.vertexShader='varying vec3 sight;\n'+s.vertexShader.replace('#include <project_vertex>',`
      sight=position;
      vec4 mvPosition=vec4(mat3(viewMatrix)*position,1.);
      gl_Position=projectionMatrix*mvPosition;
      gl_Position.z=gl_Position.w;`)
    s.fragmentShader='varying vec3 sight; uniform float morning,flash; uniform sampler2D fork;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 dir=normalize(sight);
      vec2 uvCity=vec2(.477+atan(dir.x,-dir.z)*.477465,.374+.726*asin(dir.y));
      vec3 skyline=texture2D(map,uvCity).rgb;
      vec3 dusk=vec3(.83,.44,.215)*smoothstep(.35,.55,uvCity.y)*smoothstep(.031,.148,skyline.b);
      if(flash>0.) skyline+=flash*(texture2D(fork,uvCity).rgb*5.+vec3(.125,.216,.346)*smoothstep(.25,.69,uvCity.y));
      diffuseColor.rgb*=skyline+morning*dusk;
    `)
  }
  const rain=k.unlit(surface(512,512,(c,w,h)=>{
    for(let i=0;i<236;i++){
      const x=rnd()*w,y=rnd()*h,a=rnd()
      path(c,[[x,y],[x+3+a*9,y-12-a*32]],null,'#cceeff57',.3+a*.95)
    }
  },true),{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const drops=k.unlit(surface(512,512,(c,w,h)=>{
    for(let i=0;i<1600;i++){
      const x=rnd()*w,y=rnd()*h,r=.52+rnd()**4*3.2
      oval(c,x,y,r,r*1.47,'#0b142887',.135)
      oval(c,x-r*.16,y+r*.81,r*.67,r*.52,'#d4f6ff9c')
      if(i%11===0)path(c,[[x,y],[x+1,y-9],[x,y-17],[x+3,y-36-rnd()*94]],null,'#c6eeff44',r*.62)
    }
  },true),{transparent:true,depthWrite:false,opacity:.66})
  return {pane,rain,drops,morning,flash}
}

// One atlas, repeated by storey. Recessed windows, warm apartment interiors
// and the shapes of half-drawn blinds remain legible from the nearest sill.
export function cityBlocks(k,house){
  const {pane,rnd,choose,unlit,box,cyl,at,plane}=k
  pane.side=T.BackSide
  pane.vertexColors=false
  pane.depthWrite=false
  const sphere=new T.Mesh(new T.SphereGeometry(32,40,18),pane)
  sphere.frustumCulled=false
  sphere.name='Evening above Lexington Avenue'
  sphere.renderOrder=2
  house.add(sphere)
  const blocks=unlit(null,{fog:false})
  const facade=unlit(surface(768,768,(c,w,h)=>{
    const rect=(x,y,a,b,ink)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)}
    rect(0,0,w,h,'#293748')
    for(let y=0;y<h;y+=6)for(let x=-18;x<w;x+=21){
      rect(x+(y%12?10:0),y,20,5,rnd()>.4?'#c4a08c14':'#12102330')
    }
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const x=i*128+25,y=j*192+28
      const lit=rnd()<.56
      const a=choose(['#facb93','#feb762','#d0c1a2','#b9d2dc'])
      rect(x-6,y-9,94,15,'#4b5261');rect(x-4,y-2,90,134,'#0e1925')
      rect(x+7,y+6,71,119,lit?a:'#25364b')
      for(let r=0;r<7;r++)rect(x+7,y+6+r*5,71,2,'#0b101932')
      if(rnd()>.35)rect(x+6,y+4,73,rnd()*78,'#14253294')
      for(let r=0;r<4;r++)rect(x+8+r*16,y+112-rnd()*34,16,45,'#14253286')
      for(const dx of [5,38,75])rect(x+dx,y+1,5,128,'#101a2a')
      for(const dy of [59,114])rect(x+4,y+dy,76,6,'#172231')
      rect(x-6,y+130,96,8,'#657180');rect(x-2,y+138,89,9,'#15202c')
      rect(x-25,y-28,6,192,'#172333');rect(x-19,y-28,3,192,'#627184')
      if(lit)radial(c,x+42,y+59,97,[[0,'#ffcd863c'],[1,'#ffb56900']])
    }
    noise(c,w,h,rnd,13)
  },true),{fog:false})
  const flat=[-Math.PI/2,0,0],ink=0x111d2a
  const wet=unlit(surface(512,512,(c,w,h)=>{
    c.fillStyle='#152434';c.fillRect(0,0,w,h)
    for(let i=0;i<180;i++){
      const x=rnd()*w,y=rnd()*h,r=3+rnd()*23
      oval(c,x,y,r,r*.39,'#7290b210')
      path(c,[[x-r,y],[x,y-1],[x+r*.93,y+2]],null,'#739aba33',rnd())
    }
    noise(c,w,h,rnd,19)
  },true),{fog:false})
  plane(0,-.58,0,98,98,0xffffff,wet,flat,13,13)
  function cab(x,z,color){
    at(x,-.577,z,0,()=>{
      box(0,.061,0,4.2,.08,1.76,0x101923,blocks)
      box(0,.641,0,4.12,.668,1.548,color,blocks)
      box(-.391,1.166,0,2.131,.503,1.337,0x24364c,blocks)
      box(-.384,1.469,0,2.078,.12,1.39,color,blocks)
      for(const dx of [-1.421,-.407,.633])box(dx,1.203,0,.058,.479,1.361,color,blocks)
      for(const s of [-1,1]){
        box(0,.698,.784*s,3.975,.043,.028,0xd8c2a1,blocks)
        box(1.96,.695,s*.608,.244,.187,.114,0xffdb91,blocks)
        for(const dx of [-1.3,1.296]){
          cyl(dx,.377,s*.763,.371,.191,0x0d141d,blocks,12,.371,flat)
          cyl(dx,.377,s*.861,.18,.025,0x9d9b89,blocks,10,.18,flat)
        }
      }
      box(-.38,1.591,0,.448,.132,.354,0xffce79,blocks)
    })
  }
  function block(x,z,w,n){
    const h=n*2.78
    box(x,h/2-.58,z-2.42,w,h,4.83,ink,blocks)
    plane(x,h/2-.58,z,w,h,0xf4f3fb,facade,null,w/10,n/4)
    for(const s of [-1,1]){
      plane(x+s*w/2+s*.013,h/2-.58,z-2.42,4.8,h,0x858fa0,facade,[0,s*Math.PI/2,0],.5,n/4)
      box(x+s*(w/2-.107),h/2-.58,z+.069,.21,h,.217,0x3b4857,blocks)
    }
    for(const y of [h-.58,h-.86,2.17])box(x,y,z-2.41,w+.47,.16,5.41,0x455468,blocks)
    for(let i=0;i<w-2;i+=3.74){
      const xx=x-w/2+1.775+i
      box(xx,1.821,z+.347,3.31,.117,1.13,choose([0x334552,0x6d3540,0x203640]),blocks,[.23,0,0])
      box(xx,1.631,z+.877,3.32,.154,.062,ink,blocks)
      box(xx,1.612,z+.912,2.95,.033,.027,0xf8c385,blocks)
    }
    if(rnd()<.54){
      for(const s of [-1,1])box(x+s*.61,h+.02,z-1.6,.096,1.37,.097,ink,blocks)
      cyl(x,h+1.04,z-1.6,1.03,1.59,0x1b2833,blocks,10)
      cyl(x,h+2.139,z-1.6,1.17,.69,ink,blocks,10,.076)
      for(const y of [.492,1.458])cyl(x,h+y,z-1.6,1.054,.059,0x46515a,blocks,10)
    }
  }
  for(let j=0;j<4;j++){
    const length=j%2?20:36
    at(0,0,0,j*Math.PI/2,()=>{
      const edge=j%2?18:10
      box(0,-.471,-edge-12.36,length+19,.22,2.94,0x3a4656,blocks)
      cab(j%2?-6.7:3.62,-edge-9.26,j%2?0x77372d:0xb57a2a)
      cab(j%2?4.6:-9.09,-edge-4.21,0x253848)
      for(let i=-4;i<=4;i++)box(-1.97,-.557,-edge-6.911+i*.785,2.1,.015,.308,0x7c8491,blocks)
      box(0,-.438,-edge-1.47,length+5.6,.28,3.02,0x344354,blocks)
      for(let i=-length*.5;i<length*.5;i+=1.63)box(i,-.294,-edge-1.46,.015,.012,2.94,0x172431,blocks)
      for(let i=-length;i<length;i+=2.65)box(i,-.565,-edge-7.04,1.63,.012,.083,0xa2a698,blocks)
      for(const s of [-1,1]){
        block(s*12.62,-edge-13.04,10.23,3+((j+(s<0?2:0))%4))
        block(s*24.2,-edge-12.65,12.64,2+((j+(s<0?1:0))%3))
        const x=s*(j%2?3.67:5.3),z=-edge-2.52
        cyl(x,1.377,z,.081,3.312,ink,blocks,9,.046)
        for(const [y,r,h] of [[-.008,.155,.574],[.33,.102,.146],[2.92,.14,.117],[3.445,.247,.088],[3.532,.069,.118]])
          cyl(x,y,z,r,h,ink,blocks,8)
        cyl(x,3.181,z,.126,.437,0xffe5a2,blocks,8,.213)
        for(const a of [-1,1])k.rod([x+.108*a,2.96,z+.06],[x+.182*a,3.41,z+.109],.016,ink,blocks,5)
        if(j%2===0)block(s*18.3,-edge-19.77,9.53,7)
      }
    })
  }
  return (day,flash,dark)=>{
    const light=.89+.27*day+.69*flash-.38*dark
    blocks.color.setRGB(light*(1+.39*day),light,light)
    facade.color.copy(blocks.color)
    wet.color.copy(blocks.color)
  }
}
