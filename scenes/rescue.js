import {rng, TAU, circle, rect, glow, line, label, clamp} from '../lib/kit.js'
import {spot,hud} from '../games/rescue.js'
import {workshop} from './shared/workshop.js'

const {PI,sin,cos,abs,min,max,hypot}=Math
const ice='#58edff',pink='#ff7298',white='#fff7df',red='#f32e1c',amber='#ffad13'
const ink='#101429',steel='#526685',navy='#172741',rubber='#191723'
function gradient(c,y,y2,...colors){
  const g=c.createLinearGradient(0,y,0,y2)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function poly(c,color,...points) {
  c.beginPath()
  for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
  c.fillStyle=color;c.closePath();c.fill()
}
function skyline(c){
  const random=rng(5521)
  rect(c,0,0,1340,762,gradient(c,0,570,'#162553','#58407c','#b94d78','#f87a63','#ffb95b','#dc6079'))
  for(let i=0;i<154;i++)circle(c,random()*1340,random()*180,.3+random()*.8,'#ffecda6d')
  const sun=957
  glow(c,sun,260,417,'#ffa553bb')
  glow(c,sun,260,163,'#ffcf6ae3')
  circle(c,sun,260,91,'#fff5c3')
  for(let i=0;i<62;i++){
    const x=random()*1540-190,y=random()*283,w=random()*266+30,h=4+random()*17
    poly(c,i%4===0?'#f5aec02a':'#44366a26',x,y,x+w*.08,y-h*.35,x+w*.32,y-h*.43,
      x+w*.44,y-h,x+w*.56,y-h*.7,x+w*.77,y-h*.89,x+w*.82,y-h*.32,x+w,y,x+w*.28,y+3)
    line(c,x+w*.21,y+2,x+w*.72,y+1,'#ffbd8735',1+random()*2)
  }
  for(let j=0;j<2;j++){
    const pts=[]
    for(let x=0;x<1408;x+=26){
      const y=278+sin(x/110+2*j)*26+random()*22-abs(x-sun)*.06+42*j
      pts.push(x,y)
    }
    poly(c,j?'#ab4a6d':'#d65e6e',0,589,...pts,1370,589)
  }
  // Distinct, increasingly saturated layers of the city, ending at the harbor.
  for(let layer=0;layer<3;layer++){
    for(let x=-8;x<1350;){
      const w=14+random()*(22+12*layer)
      const y=345+layer*56-random()*(75+30*layer)-abs(sun-x)*.082
      const col=['#d35a73','#8f4775','#503c68'][layer]
      rect(c,x,y,w,481-y,col)
      rect(c,x+w*.19,y-7,w*.62,8,col)
      rect(c,x+w*.8,y,w*.2,482-y,'#24235539')
      if(random()<.52){
        line(c,x+w*.36,y,x+w*.36,y-27,col,2)
        circle(c,x+w*.36,y-27,1.2,'#ffae7f')
      }
      for(let yy=y+8;yy<476;yy+=9)for(let xx=x+3;xx<x+w-3;xx+=7){
        if(random()<.47)rect(c,xx,yy,3.8,3.3,random()<.7?'#ffe0a33d':'#ffe4a98e')
      }
      x+=w+random()*9
    }
  }
  glow(c,sun,284,281,'#ff883793')
  rect(c,0,477,1340,280,gradient(c,477,717,'#ca7482','#4a497f','#193258'))
  for(let i=0;i<886;i++){
    const x=random()*1340,y=478+random()*198
    rect(c,x,y,random()*45+2,random()*2+.65,abs(x-sun)<54+(y-477)*.42?'#ffbd7386':random()>.55?'#19194249':'#ffb0af49')
  }
  for(let j=0;j<3;j++){
    const x=210+j*402
    const y=382+27*j
    for(const d of [-1,1])rect(c,x+d*11,y,7,163,'#4e355d')
    for(let i=0;i<4;i++)rect(c,x-11,y+8+i*34,29,6,'#4e355d')
    circle(c,x-8,y,2,'#ffe599')
    for(let k=0;k<27;k++){
      const a=k/26,b=(k+1)/26
      const f=t=>y+13+29*t+70*sin(t*PI)
      const u=x+402*a
      if(k<26)line(c,u,f(a),x+402*b,f(b),'#43355b',3)
      line(c,u,f(a),u,525,'#48395d',1.4)
    }
  }
  rect(c,0,521,1340,15,'#3c3054')
  for(let x=0;x<1340;x+=14)rect(c,x,521,4,2,'#f7a874')
}

export function createScene(T,renderer,initialState){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1280,0,-720,1,2500)
  cam.position.z=1000
  const {Batch,prim,group,place,canvasTexture,panel,halo}=workshop(T,scene)
  const random=rng(310)
  const backdrop=panel(canvasTexture(1340,750,skyline),1340,750,640,367,-735)
  const city=group(scene,0,0,-473)
  const towers=new Batch()
  const glass=['#462d56','#30355c','#282c50','#2d375b','#382c54']
  // Recessed illuminated windows, stepped penthouses and rooftop beacons.
  function skyscraper(x,y,z,w,col,style){
    const h=780-y,depth=w*.51
    towers.box(col,x,y+h/2,z,w,h,depth,.03)
    towers.box('#2b2044',x+w*.31,y+h*.5,z+depth/2,w*.38,h,3)
    towers.box('#795479',x,y-2,z,w+3,5,depth+3,.16)
    towers.box(col,x-w*.08,y-9,z,w*.74,14,depth*.8)
    if(style===2||style===3){
      for(let j=0;j<3;j++)towers.box(col,x,y-j*13-15,z,w*(.65-.18*j),15,depth*.55)
      towers.cyl(style===2?'#964a5e':'#674462',x,y-66,z,1.7,65)
      towers.dot('#ff7e64',x,y-99,z,2.5,2.5,2.5,2)
    }
    for(let j=0;j<7;j++){
      const xx=x-w*.5+(j+.5)*w/7
      if(j%3===0)towers.box('#705076',xx-4,y+h/2,z+depth*.5+2,1.6,h-5,1)
      for(let v=y+9;v<689;v+=style===0?17:12){
        if(random()>.63)continue
        const color=random()<.17?'#e8a26c':random()<.6?'#7b5277':'#4e6793'
        towers.box(color,xx,v,z+depth*.5+3,w/10,style===0?8:5,1,2)
      }
    }
  }
  for(const [j,x] of [-19,93,185,257,328,397,493,604,693,786,863,951,1021,1110,1207,1296].entries()){
    const y=[235,372,331,228,411,394,451,390,391,325,460,449,365,386,235,348][j]
    skyscraper(x,y,random()*80-80,61+random()*48,glass[j%5],j%5)
  }
  // Gold upper decks and a setback spire distinguish the landmark on the west bank.
  for(const [u,h] of [[97,40],[77,28],[53,21],[34,17]]){
    const v=118+u
    towers.box('#543453',257,v,7,u,h,47,.16)
    towers.box('#f59c5b',257,v-h/2,8,u+1,2,49,2)
    for(let i=-2;i<=2;i++)towers.box('#de8060',257+i*u/6,v,32,2,h*.77,1,2)
  }
  towers.cyl('#4f325a',257,114,9,2,68)
  towers.dot('#ffbd7f',257,80,10,2.5,2.5,2.5,2)
  towers.mesh(city)
  halo(city,257,80,25,46,46,'#ff5a1c',.69)
  halo(city,885,328,90,753,454,'#b64555',.34)
  halo(city,497,464,111,1184,370,'#7244ab',.27)

  // Aircraft coordinates are measured from the hoist, to keep the eyelet
  // anchored as the fuselage pitches forward or banks away from the camera.
  const aircraft=group(scene,0,0,344),hull=new Batch(),rotor=new Batch(),tail=new Batch()
  aircraft.scale.set(1.1,1.04,1.05)
  const stations=[
    [-68,-15,5,6],[-58,-12,14,16],[-42,-11,25,24],[-26,-10,31,27],
    [-12,-10,33,30],[15,-9,34,31],[39,-8,31,28],[54,-7,27,24],
    [68,-5,20,19],[79,-2,13,12],[84,1,7,6],[85,1,1,1]
  ]
  const point=(i,j,offset=0)=>{
    const [x,y,h,w]=stations[i],a=j*TAU/32
    return [x,y-sin(a)*(h+offset),cos(a)*(w+offset)]
  }
  for(let i=0;i<stations.length-1;i++)for(let j=0;j<32;j++){
    const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
    const h=(a[1]+b[1])/2
    let color=h>12?'#b11d21':h>5?white:h< -28?'#ffcb2d':amber
    if(i<=2&&h<6)color=red
    if(i>=5&&h<2&&h>-37){
      color=h<-27?'#609abc':h<-14?'#2f6184':'#112b4a'
      if((i===7||i===8)&&h<-20)color='#98d5db'
      if(i===5&&j>=6&&j<=11)color=amber
    }
    if(i===10)color=amber
    hull.tri(a,b,d,color,.35);hull.tri(d,b,e,color,.35)
  }
  for(const i of [5,7,9]){
    for(let j=-1;j<10;j++){
      if(point(i,j)[1]>3)continue
      hull.link(ink,point(i,j,1.1),point(i,j+1,1.1),i===9?1.1:1.8)
    }
  }
  for(let j=5;j<10;j++){
    hull.link(ink,point(j,-1.65,1.25),point(j+1,-1.65,1.25),1.7)
    hull.link('#51718b',point(j,-1.7,1.4),point(j+1,-1.7,1.4),.57)
  }
  // Tapered boom, stabilizers and tail rotor.
  const cone=new T.CylinderGeometry(5,14,106,12)
  hull.add(cone,'#fd9822',-99,-21,0,1,1,1,.25,0,0,PI/2+.12)
  cone.dispose()
  for(const [j,x] of [-123,-107,-91].entries()){
    hull.cyl(j===1?white:red,x,-21+.125*(x+99),0,8.4+1.48*j,8,.35,0,0,PI/2+.12)
  }
  hull.soft(red,-149,-39,0,20,58,8,.33,0,0,.24)
  hull.box(white,-153,-57,0,21,7,9,.21,0,0,.24)
  hull.soft('#ff9911',-140,-15,0,23,5,56,.37,0,.12,-.07)
  for(const d of [-1,1])hull.soft(red,-140,-18,d*27,20,12,4,.35)
  hull.cyl(ink,-148,-36,8,8,14,.24,PI/2)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    tail.box(ink,cos(a)*15,sin(a)*15,0,29,4,2,.33,0,0,-a)
    tail.box(white,cos(a)*26,sin(a)*26,0,6,4,2.5,.31,0,0,-a)
  }
  tail.cyl(steel,0,0,1,5,5,.67,PI/2)
  tail.cyl(amber,0,0,4,2.8,3,.68,PI/2)
  const tailSpin=tail.mesh(aircraft,-148,-36,17)
  // Engine nacelles, intake louvers, swashplate and linkages.
  for(const d of [-1,1]){
    hull.soft(red,-11,-42,d*10,69,21,19,.31)
    hull.cyl('#283143',-47,-42,d*11,7,20,.46,0,0,PI/2)
    hull.cyl('#788397',-56,-42,d*11,7.4,3,.54,0,0,PI/2)
    hull.cyl(ink,-58,-42,d*11,5.5,2,.19,0,0,PI/2)
    hull.soft('#531c29',-17,-43,d*20,38,12,2)
    for(let j=0;j<7;j++)hull.box('#252438',-32+5*j,-43,21*d,3,9,2,.23,0,0,-.24)
    hull.link(steel,[-16,-48,d*6],[-13,-64,d*6],1.65)
  }
  hull.cyl(steel,-5,-56,0,5.5,21,.49)
  for(const y of [-53,-60,-66])hull.cyl(ink,-5,y,0,11.3,3.5,.37)
  hull.cyl('#8d98a5',-5,-65,0,9.4,4,.79)
  const mast=group(aircraft,-5,-69,0)
  for(let j=0;j<4;j++){
    const a=j*PI/2
    const part=(color,k,w,h,z)=>rotor.box(color,k*cos(a),0,k*sin(a),w,h,z,.32,0,-a)
    part(steel,12,25,4,5)
    part('#18203a',94,146,3.2,10.5)
    part(white,147,3,3.5,10.6)
    part(amber,160,15,3.5,10.9)
    rotor.cyl('#d4c9b2',cos(a)*11,-2,sin(a)*11,2,4,.57)
  }
  rotor.cyl(ink,0,-1,0,8,8,.37)
  rotor.cyl('#ff9724',0,-6,0,6,3,.41)
  const spin=rotor.mesh(mast)
  const rotorFilm=canvasTexture(344,344,c=>{
    for(let j=0;j<4;j++){
      for(let k=0;k<38;k++){
        const a=j*PI*.5-k*.028
        c.globalAlpha=.15*(1-k/38)
        poly(c,'#fdffff',172,172,172+167*cos(a),172+167*sin(a),172+167*cos(a+.032),172+167*sin(a+.032))
      }
    }
    c.globalAlpha=.36
    for(const r of [165,151])circle(c,172,172,r,null,white,2.2)
  })
  const disc=new T.Mesh(new T.PlaneGeometry(344,344),new T.MeshBasicMaterial({map:rotorFilm,transparent:true,depthWrite:false,side:T.DoubleSide}))
  disc.rotation.x=-PI/2;spin.add(disc)
  const rearFilm=disc.clone()
  rearFilm.rotation.x=0;rearFilm.scale.setScalar(.17);tailSpin.add(rearFilm)
  // Sliding cabin door and glazing. Small pilots share the team's two colors.
  hull.soft(ink,-10,-9,29,49,51,5,.21)
  hull.soft(amber,-10,-8,32,45,47,3,.18)
  hull.soft(ink,-10,-16,34,39,29,3)
  hull.soft('#205279',-10,-16,36,35,25,2,.15)
  hull.box(white,-10,9,34,44,7,2,.17)
  hull.soft(ink,4,2,36,8,2.6,1.6)
  hull.box('#ffdc67',-9,-34,26,52,2,3,.2)
  for(let j=0;j<5;j++)hull.dot('#762f21',-27+8*j,13,36,1.1,1.1,1,.46)
  for(const [x,y,z,color] of [[-8,-17,37,pink],[32,-17,26,ice]]){
    hull.ball(navy,x,y+10,z,9,6,3)
    hull.ball(color,x,y,z,8.4,8.6,4,.24)
    hull.soft('#101a31',x+2,y,z+4,13,7,3,.16)
    hull.soft('#afffff',x+3,y-1.4,z+5.5,7,1.6,1.6,.14)
    hull.cyl(steel,x-6,y+1,z+5,3,2,.14,PI/2)
    hull.link(ink,[x-5,y+1,z+6],[x,y+6,z+6],.87)
  }
  hull.tri([-27,-28,39],[-15,-28,39],[-27,-13,39],'#76c8de',.29)
  hull.tri([59,-23,21],[68,-16,20],[70,-7,18],'#c7fdff',.43)
  hull.cyl('#c12424',-45,-12,26,11,4,.16,PI/2)
  hull.cyl(white,-45,-12,29,9.7,3,.16,PI/2)
  for(let j=0;j<2;j++)hull.box(red,-45,-12,32,j?5:14,j?14:5,2,.08)
  hull.ball('#ffa41b',76,4,0,10.7,7,11,.31)
  hull.soft(ink,82,4,3,7,4,9,.22)
  hull.link('#acd8f2',[53,-25,17],[67,-14,17],.95)
  for(let j=0;j<3;j++)hull.dot('#fff3ac',57+j*6,6,21-j*1.7,1.1,1.1,1.1,.26)
  for(const d of [-1,1]){
    const z=d*21
    for(const x of [-23,34])hull.link(ink,[x,13,z*.7],[x-8,33,z],3)
    hull.link(steel,[-54,33,z],[46,33,z],2.7)
    hull.link(steel,[46,33,z],[60,28,z],2.7)
    hull.link(ink,[-42,34,z],[26,34,z],1.35)
  }
  hull.soft(ink,0,26,0,19,14,18,.35)
  hull.cyl('#798ea0',0,31,11,6,8,.39,PI/2)
  hull.cyl(ink,0,31,16,3,3,.27,PI/2)
  hull.soft(navy,52,17,5,17,11,14,.24)
  hull.ball('#fff8be',54,22,7,6,4,5,2)
  hull.dot('#ffa32b',-154,-68,0,3,3,2,2)
  hull.dot('#f52b1d',-142,-23,28,2.5,2.5,2.5,2)
  hull.mesh(aircraft)
  const beacon=halo(aircraft,-154,-68,5,51,46,'#ff411e',1)
  halo(aircraft,-142,-23,31,39,29,'#ff2d14',.66)
  halo(aircraft,54,23,28,60,51,'#ffce64',.91)
  const wash=halo(aircraft,-65,-42,10,55,26,'#ff992b',.34)

  const noiseData=new Uint8Array(256*256)
  for(let j=0;j<noiseData.length;j++)noiseData[j]=random()*256
  const noise=new T.DataTexture(noiseData,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true
  // The smoke and hot gas travel through the same wind field. Each plume
  // varies independently even when two neighbouring buildings are occupied.
  function fire(parent,x,y,scale,phase){
    const flame=new T.Mesh(new T.PlaneGeometry(224*scale,279*scale),new T.ShaderMaterial({
      uniforms:{t:{value:phase},noiseMap:{value:noise},wind:{value:0}},
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 v;
        void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        varying vec2 v;
        uniform float t;
        uniform float wind;
        uniform sampler2D noiseMap;
        float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
        void main(){
          float y=v.y*2.79-.07;
          vec2 f=vec2((v.x-.5)*2.24-(.18+wind)*y-.09*sin(4.*y-t*2.),y);
          vec2 q=vec2(f.x*3.4,f.y*1.48-1.25*t);
          float smoke=noise(q)*.57+.29*noise(q*2.45)+.14*noise(q*5.);
          float dist=abs(f.x+.26*(smoke-.5));
          float opacity=(1.-smoothstep(.18,.66,dist+.25*(.5-smoke)))*smoothstep(.08,.32,y);
          opacity*=1.-smoothstep(.37,2.63,y);
          opacity*=smoothstep(.17,.67,smoke)*.96*smoothstep(.0,.12,v.x)*(1.-smoothstep(.84,1.,v.x));
          vec3 ash=mix(vec3(.15,.11,.23),vec3(.36,.25,.34),smoke);
          ash+=vec3(.49,.14,.01)*max(0.,1.-y);
          float heat=0.;
          if(y<1.37){
            vec2 p=vec2(f.x*8.6,f.y*3.5-t*4.1);
            float a=noise(p)*.6+noise(p*2.12)*.27+noise(p*4.38)*.13;
            float b=abs(f.x+.13*(a-.5));
            heat=clamp(1.08-b*1.83-y*.93+.96*(a-.5),0.,1.);
          }
          float edge=smoothstep(.15,.24,heat);
          vec3 col=mix(vec3(1.,.16,.025),vec3(1.,.52,.023),smoothstep(.15,.48,heat));
          col=mix(col,vec3(1.,.9,.24),smoothstep(.48,.73,heat));
          col=mix(col,vec3(1.,1.,.91),smoothstep(.72,.9,heat));
          gl_FragColor=vec4(mix(ash,col,edge),max(opacity,edge)*smoothstep(-.07,.02,y));
        }`
    }))
    parent.add(flame);place(flame,x,y-131*scale,134)
    const orange=halo(parent,x,y-29*scale,135,191*scale,182*scale,'#ff5415',.73)
    const glow=halo(parent,x,y+10*scale,134,228*scale,96*scale,'#ff6323',.48)
    return {flame,orange,glow,phase}
  }
  const emberGeometry=new T.BufferGeometry(),seeds=[]
  for(let j=0;j<65;j++)seeds.push(random()*2-1,random(),random()*100)
  emberGeometry.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const emberShader=new T.ShaderMaterial({
    uniforms:{t:{value:0},gust:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t;
      uniform float gust;
      varying float opacity;
      void main(){
        float u=fract(position.y+t*(.54+.21*cos(position.z)));
        vec3 p=vec3(position.x*39.+u*(53.+gust)+sin(u*6.+position.z)*14.,u*167.+13.,141.);
        opacity=(1.-u)*(.7+.3*sin(t*14.+position.z));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=2.+2.7*opacity;
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){gl_FragColor=vec4(1.,.63,.17,(1.-smoothstep(.05,.5,length(gl_PointCoord-.5)))*opacity);}
    `
  })
  const facades=[
    ['#634359','#b47865','#392a49'],['#31385b','#7d7390','#1a2546'],['#7e464c','#ba7861','#372039'],
    ['#3c506b','#96a9bf','#273251'],['#532b45','#925753','#2c1c37']
  ]
  function tower(r,i){
    const root=group(scene,r.x,r.y,0),b=new Batch(),facing=i%2?.21:-.21
    const [brick,coping,shadow]=facades[i],H=365
    b.box(brick,0,H/2,0,193,H,110)
    b.box(shadow,0,H/2,-44,199,H,32)
    const modern=i%2
    const rows=5,cols=modern?6:4,dx=172/cols
    for(let j=0;j<rows;j++){
      const y=31+j*58
      b.box(shadow,0,y-17,56,197,6,5)
      b.box(coping,0,y-15,56,197,2,7)
      for(let k=0;k<cols;k++){
        const u=(k-(cols-1)*.5)*dx,w=dx-(modern?3:9)
        const col=random()<.38?random()<.52?'#ffc276':'#f3794c':random()<.5?'#33466b':'#425078'
        const lit=col[1]==='f'
        b.box(ink,u,y+10,56,w,39,7)
        b.box(col,u,y+10,60,w-5,35,1,lit?2:.07)
        b.box(shadow,u,y+8,62,2,37,2)
        b.box(shadow,u,y+3,62,w-2,2,2)
        if(random()<.54)b.box('#302840',u,y-4,62,w-2,6,2)
        if(!modern)b.box(coping,u,y+30,61,w+3,4,8,.14)
      }
      for(const d of [-1,1])for(let k=0;k<3;k++){
        b.box(ink,d*97,y+11,-26+k*30,3,38,20)
        b.box(k%2?'#43517a':'#97545e',d*99,y+10,-26+k*30,1,33,15,.04)
      }
    }
    for(const d of [-1,1])b.box(coping,d*94,H/2,55,6,H,8)
    b.box(shadow,0,10,0,210,16,126)
    b.box(coping,0,3,0,213,9,128,.16)
    b.box('#3f3751',0,-.6,0,199,4,117)
    for(let j=-4;j<=4;j++)b.box('#625263',j*20,-3,0,1,1,116)
    for(const z of [-58,58]){
      b.box('#4d4058',0,-3,z,206,7,8)
      b.box('#eda25d',0,-7,z,206,2,9,.23)
    }
    // Vents, exposed services and the hanging fire escapes on brick blocks.
    for(const x of [-66,67]){
      b.box('#3e3445',x,-12,-39,43,21,24)
      b.box('#736177',x,-24,-39,46,4,27)
      for(let j=0;j<4;j++)b.box('#211f33',x,-7-j*4,-26,36,2,3)
      b.box('#bb877e',x+8,-26,-39,12,3,12)
    }
    if(!modern){
      for(let j=0;j<4;j++){
        const y=65+j*58
        b.box('#1c2137',-51,y,74,78,5,31)
        b.box('#64475c',-51,y-24,89,78,3,3,.28)
        for(let k=0;k<9;k++)b.box('#29233b',-88+9*k,y-12,89,2,24,2)
        b.link('#211e34',[-82,y,94],[-39,y+56,94],4,5)
      }
      for(const x of [-89,-70])b.box('#33314b',x,42,73,3,94,3)
      for(let j=0;j<10;j++)b.box('#86576a',-80,6+8*j,73,20,2,2)
    }else for(let j=0;j<6;j++)b.box('#58708c',-88+j*35,173,66,3,320,8)
    const block=b.mesh(root)
    block.rotation.set(.21,facing,0)
    const burn=group(root)
    const blaze=fire(burn,0,-3,1.07,i*24)
    const window=fire(burn,0,90,.49,133+i*12)
    const sparks=new T.Points(emberGeometry,emberShader)
    sparks.frustumCulled=false
    burn.add(sparks)
    const pad=new Batch()
    const torus=new T.TorusGeometry(34,1.6,5,36)
    pad.add(torus,'#ffce45',0,0,0,1,1,1,2,PI/2-.22);torus.dispose()
    const target=pad.mesh(root,0,-4,125)
    const shadowPad=halo(root,0,-4,121,93,20,'#110d24',.83,false)
    const arrow=new Batch()
    for(const d of [-1,1]){
      arrow.link(ink,[d*13,-5,0],[0,6,0],5.8)
      arrow.link('#ffdb45',[d*13,-5,5],[0,6,5],3.4,0,2)
    }
    const pick=arrow.mesh(root,0,-75,180)
    const arrowGlow=halo(root,0,-77,171,77,45,'#ffa11b',.38)
    return {root,burn,blaze,window,target,shadowPad,pick,arrowGlow}
  }
  const buildings=initialState.roofs.map(tower)

  function resident(id){
    const root=group(),b=new Batch(),arms=[]
    const shirt=['#22e4c6','#ff5437','#ffbd08','#9272fa','#4ac7fe','#fa5497','#ff7132','#70d74a'][id]
    const skin=['#ffc37e','#df8057','#f9bd8f','#a55c3e'][id%4]
    const hair=['#5a2630','#20182b','#8b451b','#371932'][id%4]
    for(const d of [-1,1]){
      b.link(navy,[d*5,-18,0],[d*6,-5,1],4.4)
      b.soft(rubber,d*6,-3,2,10,6,13,.15)
      const arm=new Batch()
      arm.link(shirt,[0,0,0],[d*8,-4,0],4)
      arm.link(shirt,[d*8,-4,0],[d*11,-13,1],3.3)
      arm.dot(skin,d*11,-15,1,4,4,4)
      arms.push(arm.mesh(root,d*7,-22,0))
    }
    b.soft(shirt,0,-20,0,20,20,15,.09)
    b.box(white,0,-18,8,19,3,1,.08)
    b.ball(hair,0,-38,-2,14,14,12,.11)
    b.ball(skin,0,-36,1,12,12,10,.07)
    b.ball(hair,-4,-46,3,11,5.6,10,.16,0,0,.29)
    b.ball(hair,7,-46,2,6,5,9,.11,0,0,-.6)
    if(id%3===1)b.ball(hair,-9,-50,-2,7,7,6)
    if(id%3===2){
      b.ball(shirt,0,-46,0,14,8,13,.12)
      b.soft(shirt,3,-43,9,26,3,18,.12)
    }
    for(const d of [-1,1]){
      b.dot(skin,d*11,-35,2,3,3.4,3)
      b.dot(ink,d*4.5,-35,10,1.75,2.6,2)
      b.dot(white,d*4.5-.3,-36,11.7,.58,.62,.4,2)
    }
    b.dot('#7f2b24',0,-30,10,1.55,1.6,1.6)
    b.mesh(root)
    return {root,arms}
  }
  const residents=Array.from({length:8},(_,j)=>resident(j))
  const sling=group(scene,0,0,500),tray=new Batch(),wire=new Batch()
  for(const d of [-1,1]){
    tray.link(ink,[0,-32,0],[d*22,-15,1],3.2)
    tray.link(pink,[0,-32,3],[d*22,-15,4],1.7,0,2)
    tray.link(ink,[d*22,-16,0],[d*24,2,0],3.2)
    tray.link(pink,[d*22,-16,3],[d*24,2,3],1.7,0,2)
    tray.soft(ink,d*22,6,0,7,17,28,.34)
  }
  tray.cyl(ink,0,-32,0,7,10,.23,PI/2)
  tray.cyl(amber,0,-32,6,4,6,.47,PI/2)
  tray.soft(ink,0,8,0,55,16,31,.23)
  tray.soft(pink,0,6,15,54,16,4,.13)
  for(let j=0;j<4;j++)tray.box(navy,-19+12*j,7,18,6,12,2,.17,0,0,-.54)
  tray.soft(white,0,-2,15,59,6,8,.42)
  tray.soft(pink,0,-2,-16,58,6,6,.33)
  tray.mesh(sling)
  const basketGlow=halo(sling,0,-6,-40,107,88,pink,.49)
  wire.link(ink,[0,0,0],[0,100,0],2.8)
  wire.link('#ffe6a2',[0,0,2.4],[0,100,2.4],1.05,0,2)
  const cable=wire.mesh(scene)
  // Volumetric searchlight cut down to the distance to the suspended basket.
  const lightShape=new T.PlaneGeometry(1,1,1,20)
  const coords=lightShape.attributes.position
  const spotlight=new T.Mesh(lightShape,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 v;
      void main(){
        float a=(1.-smoothstep(.23,.5,abs(v.x-.5)))*(.11+.32*pow(v.y,3.));
        gl_FragColor=vec4(1.,.89,.55,a*smoothstep(.0,.15,v.y));
      }`
  }))
  scene.add(spotlight)
  spotlight.frustumCulled=false
  const focus=halo(scene,0,0,245,153,33,'#ffee99',.36)
  for(const geo of Object.values(prim))geo.dispose()
  function draw(s,view,c){
    const t=s.t
    backdrop.position.x=640-(s.x-640)*.013
    backdrop.position.y=-367+(s.y-177)*.016
    city.position.x=(640-s.x)*.034
    city.position.y=(s.y-177)*.053
    place(aircraft,s.x,s.y+.82*sin(t*22),344)
    aircraft.rotation.set(.145+.014*cos(6*t)+s.vy*.0001,-.19+.063*sin(t*1.7),-.026-s.vx*.00037)
    spin.rotation.y=-t*31
    tailSpin.rotation.z=t*39.8
    beacon.material.opacity=.12+.85*max(0,cos(t*7))**6
    wash.material.opacity=s.boost?.84:0
    emberShader.uniforms.t.value=t;emberShader.uniforms.gust.value=s.gust*.28
    for(const person of residents)person.root.visible=false
    for(let j=0;j<s.roofs.length;j++){
      const r=s.roofs[j],b=buildings[j],live=r.person>=0
      b.burn.visible=b.target.visible=b.pick.visible=b.arrowGlow.visible=b.shadowPad.visible=live
      if(!live)continue
      b.burn.position.x=-r.side*62
      const windowX=r.side*(j%2?7:19)
      for(const part of [b.window.orange,b.window.glow,b.window.flame])part.position.x=windowX
      b.target.position.x=b.shadowPad.position.x=b.pick.position.x=b.arrowGlow.position.x=r.side*26
      b.pick.position.y=b.arrowGlow.position.y=78+4*sin(t*5+j)
      for(const f of [b.blaze,b.window]){
        f.flame.material.uniforms.t.value=t+f.phase
        f.flame.material.uniforms.wind.value=s.gust*.00088
        f.orange.material.opacity=.52+.14*sin(11*t+f.phase)
      }
      const p=residents[r.person]
      p.root.visible=true
      p.root.scale.setScalar(1)
      place(p.root,spot(r),r.y-5,170)
      p.root.rotation.set(.07,.13*r.side,.046*sin(6*t+j))
      p.arms[0].rotation.z=.4+.53*sin(t*8+j)
      p.arms[1].rotation.z=-.27+.72*cos(t*6.6+j)
    }
    place(sling,s.bx,s.by,460)
    sling.rotation.set(.13,-.16,s.angle*.17)
    basketGlow.material.color.set(s.steady?ice:pink)
    basketGlow.material.opacity=.37+.18*sin(8*t)
    if(s.carrying>=0){
      const p=residents[s.carrying]
      p.root.visible=true
      place(p.root,s.bx,s.by+10,466)
      p.root.rotation.set(.06,-.21,.08*sin(t*5))
      p.root.scale.setScalar(.76)
      p.arms[0].rotation.z=.46;p.arms[1].rotation.z=-.41
    }
    const x0=s.x+2,y0=s.y+31,dx=s.bx+5*sin(s.angle)-x0,dy=s.by-31-y0
    place(cable,x0,y0,370)
    cable.rotation.z=Math.atan2(dx,dy)
    cable.scale.y=hypot(dx,dy)/100
    const ax=s.x+57,ay=s.y+25+s.vx*.022
    for(let k=0;k<=20;k++){
      const u=k/20,x=ax+(s.bx-ax)*u,y=ay+(s.by+22-ay)*u,w=6+u*64
      coords.setXYZ(k*2,x-w,-y,224);coords.setXYZ(k*2+1,x+w,-y,224)
    }
    coords.needsUpdate=true
    place(focus,s.bx,s.by+15,225)
    renderer.render(scene,cam)
    c.save()
    c.lineCap='round';c.lineJoin='round'
    for(const r of s.roofs)if(r.person<0){
      rect(c,r.x-19,r.y-32,38,24,ink,10)
      line(c,r.x-7,r.y-20,r.x-2,r.y-15,ice,3.6)
      line(c,r.x-2,r.y-15,r.x+8,r.y-25,ice,3.6)
    }
    if(s.carrying>=0&&s.len>148&&!s.solo&&(view.local||view.me===1)){
      const x=clamp(s.bx,93,1187)
      rect(c,x-73,s.by+22,146,27,ink,12)
      label(c,(view.local?'ENTER':'SPACE')+'  TO REEL',x,s.by+36,14,pink)
    }
    hud(c,s,view)
    c.restore()
  }
  return {scene,draw}
}
