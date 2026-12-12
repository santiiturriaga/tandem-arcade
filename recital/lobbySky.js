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
  // Shift the view behind the wet glass independently of the local mullions.
  pane.addEventListener('dispose',()=>fork.dispose())
  pane.onBeforeCompile=s=>{
    s.uniforms.morning=morning
    s.uniforms.flash=flash
    s.uniforms.fork={value:fork}
    s.vertexShader='varying vec3 sight;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec3 ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
      sight=vec3(dot(ray,vec3(normal.z,0.,-normal.x)), ray.y, dot(normal,ray));
      #include <project_vertex>`)
    s.fragmentShader='varying vec3 sight; uniform float morning,flash; uniform sampler2D fork;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 d=vec2(atan(sight.x,max(.001,sight.z)),atan(sight.y,max(.01,length(sight.xz))));
      vec2 uvCity=vec2(.5,.394)+(vMapUv-.5)*vec2(.47,.51)-d*vec2(.23,.509);
      vec3 skyline=texture2D(map,uvCity).rgb*smoothstep(-.08,.065,uvCity.y);
      if(flash>0.) skyline+=flash*(texture2D(fork,uvCity).rgb*5.+vec3(.125,.216,.346)*smoothstep(.25,.69,uvCity.y));
      diffuseColor.rgb*=skyline+morning*vec3(.96,.52,.24)*smoothstep(.02,.56,uvCity.y);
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
