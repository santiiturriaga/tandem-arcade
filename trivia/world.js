// Sunward provides the distant scenery. The flight, lighting and local debris
// are rendered in perspective over it. Keep the horizon visible even when a
// browser cannot create a WebGL context.
const flight=name=>new URL('./flight/'+name+'.png',document.baseURI).href
const themes={Anime:4,Gaming:1,Movies:5,Music:6,TV:3,Wildcard:8}
const routes=[3,2,1,6,7,4,5,8,0]
function skyAt(theme,round){
  if(round<0)return themes[theme]??0
  return routes[((themes[theme]??0)+round*2)%routes.length]
}
function layer(parent,cls){
  const el=document.createElement('div')
  el.className='dc-'+cls
  parent.append(el)
  return el
}
export const pilotColors=['#62f3ff','#ff8496','#a0ffa4','#ffcc75','#c8a4ff','#ff9fe4','#9ebaff','#e3ff79']
export function createWorld(frame,seed,count){
  let dead=false,world,request=-1,backdrop=-1,sky,previous,launch=null
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const vista=layer(frame,'vista')
  function change(id){
    if(request===id)return
    request=id
    const next=new Image()
    next.alt='';next.draggable=false
    next.className='dc-sky dc-arrival'
    next.onload=()=>{
      if(dead||request!==id)return
      previous?.remove()
      previous=sky;sky=next
      vista.append(next)
      backdrop=id
      if(previous&&!reduced){
        next.addEventListener('animationend',()=>{if(sky===next){previous?.remove();previous=null}},{once:true})
      }else{next.classList.remove('dc-arrival');previous?.remove();previous=null}
    }
    next.src=flight('sky'+id)
  }
  change(0)
  const standby=layer(frame,'standby')
  const pilots=Array.from({length:count},(_,i)=>{
    const craft=layer(standby,'pixel-ship')
    craft.style.backgroundImage='url("'+flight('ship')+'")'
    const jet=layer(craft,'pixel-jet')
    if(i)craft.classList.add('dc-wingman')
    if(count>2){
      craft.style.filter='hue-rotate('+[0,-43,76,17,-97,-67,-141,43][i]+'deg)'
      craft.style.animationDelay=(-i*.45)+'s'
    }
    return {craft,jet}
  })
  const flames=Array.from({length:4},(_,i)=>'url("'+flight('plume'+i)+'")')
  let elapsed=0,frameNumber=-1
  function fallback(){
    frame.classList.add('dc-fallback')
    world?.destroy();world=null
  }
  import('three').then(T=>{
    if(dead)return
    world=build(T,frame,seed,count,reduced,fallback)
    if(launch)world.boost(...launch)
    frame.classList.add('dc-rendered')
  }).catch(fallback)
  return {
    update(dt,phase,round,theme){
      change(skyAt(theme,round))
      if(world){
        world.update(dt,phase,backdrop)
        return
      }
      elapsed+=reduced?0:dt
      const n=Math.floor(elapsed*14)%4
      if(n===frameNumber)return
      frameNumber=n
      for(const p of pilots)p.jet.style.backgroundImage=flames[n]
    },
    boost(...args){
      launch=args
      world?.boost(...args)
      pilots.forEach(({craft},i)=>{
        craft.classList.toggle('dc-firing',args[0][i]>0)
        craft.onanimationend=()=>craft.classList.remove('dc-firing')
      })
    },
    get ready(){return !!world},
    destroy(){dead=true;world?.destroy();vista.remove();standby.remove()}
  }
}

// Soft core with several small Mach diamonds down the exhaust. The plume is
// attached to the physical nozzle and the camera sees its full moving volume.
const flameVertex=`
  varying float v;
  varying vec3 eye;
  varying vec3 normalV;
  void main(){
    v=position.y+.5;
    vec4 p=modelViewMatrix*vec4(position,1.);
    normalV=normalMatrix*normal;
    eye=-p.xyz;
    gl_Position=projectionMatrix*p;
  }
`
const flameFragment=`
  uniform float clock;
  uniform vec3 tint;
  varying float v;
  varying vec3 eye;
  varying vec3 normalV;
  void main(){
    float axis=abs(dot(normalize(eye),normalize(normalV)));
    float shock=pow(.5+.5*cos(32.*v-clock*26.),3.);
    float mask=pow(max(0.,1.-v),1.28);
    vec3 col=mix(tint,vec3(.97,1.,1.),.72*mask+.18*shock);
    float intensity=(.19+axis*2.1+.29*shock)*mask;
    gl_FragColor=vec4(col,intensity);
  }
`
const cockpitVertex=`
  varying vec3 norm;
  varying vec3 eye;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    norm=normalMatrix*normal;eye=-p.xyz;
    gl_Position=projectionMatrix*p;
  }
`
const cockpitFragment=`
  varying vec3 norm;
  varying vec3 eye;
  uniform vec3 sun;
  void main(){
    vec3 n=normalize(norm),v=normalize(eye);
    vec3 r=reflect(-v,n);
    float edge=pow(1.-max(0.,dot(n,v)),2.);
    vec3 col=mix(vec3(.028,.044,.146),vec3(.095,.37,.57),.5+.5*r.y);
    col+=vec3(.16,.63,.85)*edge;
    col+=sun*.7*pow(max(0.,1.-abs(r.y+.12)*5.),2.);
    col+=vec3(.83,.99,1.)*smoothstep(.83,.99,dot(r,normalize(vec3(-.24,.8,.46))));
    gl_FragColor=vec4(col,1.);
  }
`
function build(T,frame,seed,count,reduced,lost){
  const duo=count>1, fleet=count>2
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
  if(!context)throw new Error('WebGL 2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
  renderer.setClearColor(0,0)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.12,170)
  const clock={value:0},sun={value:new T.Color(0xffd49d)}
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  function group(parent){
    const g=new T.Group()
    parent.add(g)
    return g
  }
  const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
  const paint=(color,gloss=26)=>new T.MeshPhongMaterial({color,flatShading:true,shininess:gloss,specular:0x8f8fbd})
  const tex=document.createElement('canvas')
  tex.width=tex.height=128
  const c=tex.getContext('2d'),gradient=c.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,1],[.1,.82],[.25,.48],[.48,.2],[.7,.071],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')')
  c.fillStyle=gradient;c.fillRect(0,0,128,128)
  const halo=new T.CanvasTexture(tex)
  function glow(parent,color,size,x,y,z,opacity=1){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
    sprite.scale.setScalar(size)
    sprite.position.set(x,y,z)
    parent.add(sprite)
    return sprite
  }
  const starsGeo=new T.BufferGeometry()
  const starCoords=[],starColors=[]
  for(let j=0;j<650;j++){
    starCoords.push(300*(random()-.5),103*(random()-.5),-85-random()*21)
    starColors.push(.45+random()*.5,.69+random()*.3,.84+random()*.16)
  }
  starsGeo.setAttribute('position',new T.Float32BufferAttribute(starCoords,3))
  starsGeo.setAttribute('color',new T.Float32BufferAttribute(starColors,3))
  const stars=new T.Points(starsGeo,new T.PointsMaterial({vertexColors:true,size:.22,transparent:true,opacity:.72,depthWrite:false}))
  scene.add(stars)
  const amb=new T.HemisphereLight(0xfff7ff,0x7e68b8,1.42)
  scene.add(amb)
  const key=new T.DirectionalLight(0xffefd7,2.1),edge=new T.DirectionalLight(0x92dfff,3.4)
  key.position.set(-4,5,2);edge.position.set(2,2,-6);scene.add(key,edge)
  const asteroid=new T.DodecahedronGeometry(1,1)
  const xyz=asteroid.getAttribute('position')
  for(let i=0;i<xyz.count;i++){
    const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i)
    const d=.89+.13*Math.sin(x*8+y*3)*Math.cos(y*7-z*5)
    xyz.setXYZ(i,x*d,y*d,z*d)
  }
  asteroid.computeVertexNormals()
  const rocks=new T.InstancedMesh(asteroid,paint(0x514563,5),96)
  rocks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const dummy=new T.Object3D()
  const boulders=Array.from({length:rocks.count},(_,i)=>({
    x:(i%2?1:-1)*(.24+random()*.56),y:(random()-.5)*1.37,z:5+random()*53,
    radius:.06+random()**3*.71,spin:random()*5
  }))
  rocks.frustumCulled=false;scene.add(rocks)
  const streakCount=420
  const streakData=Array.from({length:streakCount},()=>({x:(random()-.5)*44,y:(random()-.5)*26,z:2+random()*37}))
  const streaks=new T.BufferGeometry()
  const coord=new T.BufferAttribute(new Float32Array(streakCount*6),3).setUsage(T.DynamicDrawUsage)
  streaks.setAttribute('position',coord)
  const speedLight=new T.LineSegments(streaks,new T.LineBasicMaterial({color:0xe8eaff,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}))
  speedLight.frustumCulled=false;scene.add(speedLight)
  // Cross-sections run from the rounded nose back to the thruster housing.
  function hull(parent,sections,material){
    const points=[],indices=[]
    for(const [z,x,y,width,height] of sections){
      const start=points.length/3
      for(const [a,b] of [[-.58,1],[.58,1],[1,.12],[.7,-.8],[-.7,-.8],[-1,.12]])points.push(x+width*a,y+height*b,z)
      if(start)for(let i=0;i<6;i++){
        const a=start+i,b=start+(i+1)%6
        indices.push(a-6,a,b,b,b-6,a-6)
      }
    }
    for(let i=1;i<5;i++){
      const end=points.length/3-6
      indices.push(0,i,i+1,end,end+i+1,end+i)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return mesh(parent,geometry,material)
  }
  // Bake the frame, fins, running lights and fuselage into one buffer per
  // finish. The moving exhaust, glass and race effects keep independent draws.
  function joinPanels(root){
    const batches=new Map()
    for(const part of [...root.children]){
      if(!part.isMesh)continue
      if(!batches.has(part.material))batches.set(part.material,{pos:[],normal:[]})
      const batch=batches.get(part.material)
      part.updateMatrix()
      const src=part.geometry
      const data=src.index?src.toNonIndexed():src
      data.applyMatrix4(part.matrix)
      batch.pos.push(...data.attributes.position.array)
      batch.normal.push(...data.attributes.normal.array)
      if(src!==data)data.dispose()
      src.dispose()
      root.remove(part)
    }
    for(const [mat,batch] of batches){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3))
      mesh(root,geo,mat)
    }
  }
  function craft(i){
    const ship=group(scene),frame=group(ship)
    const tint=i>1?pilotColors[i]:i?0xff2857:0x02cfee,flare=i>1?tint:i?0xff645a:0x2adcff
    const white=paint(0xe1e3ed,38),accent=paint(tint),dark=paint(0x171932,29)
    const metal=paint(0x525e83,46),light=basic(flare),gold=paint(0xf8a942),hot=basic(0xfff8eb)
    const glass=new T.ShaderMaterial({uniforms:{sun},vertexShader:cockpitVertex,fragmentShader:cockpitFragment})
    const flame=new T.ShaderMaterial({
      uniforms:{clock,tint:{value:new T.Color(flare)}},vertexShader:flameVertex,fragmentShader:flameFragment,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    })
    function box(mat,x,y,z,w,h,d,angle=0){
      const block=mesh(frame,new T.BoxGeometry(w,h,d),mat,x,y,z)
      block.rotation.y=angle
    }
    function motor(x,y,z,r,scale){
      for(const [dz,len,m,r1,r2] of [[-.19,.28,metal,1.24,1.11],[.005,.22,dark,1.07,1.18],[.135,.08,metal,1.01,1.12],[.19,.045,dark,.98,1.01]]){
        const shell=mesh(frame,new T.CylinderGeometry(r*r1,r*r2,len,12),m,x,y,z+dz)
        shell.rotation.x=Math.PI/2
      }
      mesh(frame,new T.TorusGeometry(r*.76,r*.095,6,16),light,x,y,z+.216)
      mesh(frame,new T.CircleGeometry(r*.62,16),hot,x,y,z+.222)
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5
        const ridge=mesh(frame,new T.BoxGeometry(.026,.018,.18),j%3===1?gold:metal,x+r*1.1*Math.cos(a),y+r*1.1*Math.sin(a),z+.036)
        ridge.rotation.z=a
      }
      const plume=group(ship)
      plume.position.set(x,y,z+.22)
      const corona=glow(plume,flare,r*7.95,0,0,.045,.91)
      const torch=group(plume)
      for(const [size,len] of [[.75,2.6],[1.25,1.65],[.43,2.05]]){
        const jet=mesh(torch,new T.CylinderGeometry(r*.009,r*size,1,12),flame,0,0,len*scale*.5)
        jet.rotation.x=Math.PI/2;jet.scale.y=len*scale
      }
      trails.push({torch,corona})
    }
    const trails=[]
    const nose=i?-1.72:-1.84
    hull(frame,[[nose,0,0,.032,.025],[-.67,0,.02,.235,.2],[.33,0,0,.414,.26],[.82,0,-.025,.32,.2]],white)
    hull(frame,[[nose-.01,0,.024,.028,.018],[-.66,0,.214,.12,.032],[.62,0,.242,.14,.025]],accent)
    hull(frame,[[-.9,0,.2,.04,.02],[-.23,0,.26,.24,.14],[.46,0,.213,.189,.1]],dark)
    hull(frame,[[-.8,0,.22,.055,.04],[-.29,0,.302,.204,.165],[.059,0,.29,.21,.169],[.385,0,.237,.168,.076]],glass)
    hull(frame,[[.08,0,.426,.16,.023],[.29,0,.377,.162,.039],[.68,0,.26,.175,.05]],metal)
    box(accent,0,.244,.58,.246,.052,.26)
    for(let j=0;j<5;j++)box(dark,0,.425-j*.022,.177+j*.064,.19,.042,.026)
    for(const d of [-1,1]){
      const wingtip=i?1.49:1.56
      hull(frame,[[-.52,.22*d,-.035,.1,.08],[.02,.6*d,0,.4,.083],[.64,1.01*d,-.01,.515,.052],[.99,wingtip*d,.067,.067,.023]],dark)
      hull(frame,[[-.49,.24*d,.035,.075,.028],[.02,.6*d,.06,.375,.056],[.57,.99*d,.04,.5,.051],[.91,wingtip*d,.10,.084,.024]],accent)
      hull(frame,[[.044,.884*d,.066,.06,.062],[.485,1.26*d,.087,.146,.06],[.98,wingtip*d,.117,.082,.04]],white)
      hull(frame,[[.19,1.11*d,.127,.018,.024],[.59,1.42*d,.125,.042,.027],[.866,1.55*d,.142,.035,.022]],metal)
      hull(frame,[[-.35,.55*d,.055,.055,.04],[-.01,.65*d,.07,.154,.116],[.63,.7*d,.05,.206,.183]],white)
      hull(frame,[[-.23,.58*d,.108,.042,.024],[.31,.67*d,.245,.106,.087],[.7,.71*d,.205,.076,.053]],dark)
      hull(frame,[[.011,.645*d,.207,.029,.036],[.63,.75*d,.461,.067,.259],[.81,.76*d,.409,.032,.222]],accent)
      hull(frame,[[.39,.725*d,.512,.026,.034],[.63,.75*d,.667,.049,.047],[.81,.76*d,.617,.036,.034]],white)
      box(gold,1.36*d,.155,.65,.192,.024,.059,d*.54)
      box(metal,.436*d,.146,.33,.109,.089,.806,d*.21)
      box(dark,.458*d,.20,.37,.099,.035,.55,d*.21)
      for(let j=0;j<5;j++)box(j===4?gold:light,(.421+j*.02)*d,.224,.19+j*.09,.077,.012,.041,d*.21)
      for(let j=0;j<4;j++)box(metal,(.934+j*.046)*d,.105,.409+j*.058,.175,.026,.036,d*.33)
      box(light,d*wingtip,.102,.936,.104,.053,.113)
      glow(ship,flare,.54,wingtip*d,.115,.99,.91)
      motor(.694*d,.048,.752,.161,.85)
    }
    motor(0,-.007,.829,.229,1.14)
    joinPanels(frame)
    const wave=mesh(ship,new T.RingGeometry(.984,1,96),basic(flare,{
      side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }))
    wave.visible=false
    return {ship,trails,wave,surge:0,points:0}
  }
  const pilots=Array.from({length:count},(_,i)=>craft(i))
  let width=0,height=0,menu=1,boost=0,t=0,travel=0,impact=20,landscape=-2,reveal=0
  const span=2*Math.tan(camera.fov*Math.PI/360)
  function resize(){
    width=frame.clientWidth;height=frame.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2050000/(width*height))))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.updateProjectionMatrix()
  }
  resize()
  frame.append(canvas)
  const observer=new ResizeObserver(resize)
  observer.observe(frame)
  canvas.addEventListener('webglcontextlost',lost,{once:true})
  const temp=new T.Vector3()
  const darkSpace=[1,2,5,6,7]
  const suns=[0xffbe83,0xff6828,0x9dffb2,0x91ecff,0xa7bfff,0xb299ff,0xcc87fe,0xff6622,0xffdeb3]
  return {
    boost(values,scores,extra){
      impact=0;boost=reduced?0:Math.max(...values)/100+(extra?.12:0)
      pilots.forEach((p,i)=>{p.surge=reduced?0:values[i]/100;p.points=scores[i]})
    },
    update(dt,phase,destination){
      if(!width||!height)return
      if(reduced)dt=0
      t+=dt;impact+=dt;clock.value=t
      const setup=phase==='setup',mobile=width<=620||width<=850&&height>width,ratio=width/height,short=height<510
      if(landscape!==destination){
        landscape=destination
        const space=darkSpace.includes(landscape)
        stars.visible=space
        rocks.visible=space&&landscape!==5
        sun.value.setHex(suns[landscape]||suns[0])
        edge.color.copy(sun.value).lerp(new T.Color(0x95d1ff),.35)
        rocks.material.color.setHex(landscape===1||landscape===7?0x5d3442:0x463f65)
        key.color.setHex(space?0xe0eaff:0xfff1dd)
        speedLight.material.color.copy(sun.value).lerp(new T.Color(0xf2faff),.65)
      }
      const ease=reduced?1:1-Math.exp(-5*dt)
      menu+=((setup?1:0)-menu)*ease
      reveal+=((phase==='reveal'?1:0)-reveal)*ease
      const blast=boost*Math.sin(Math.min(1,impact*2.8)*Math.PI*.5)*Math.exp(-1.85*Math.max(impact-.34,0))
      travel+=dt*(.59+blast*8.7)
      const cx=.5+(mobile?0:.222)*menu
      const cy=.40+(mobile?.008:-.073)*menu+.008*Math.sin(t*.38)
      const screenX=(cx-.5)*span*ratio,screenY=(.5-cy)*span
      stars.rotation.z=.021*Math.sin(t*.14)
      if(rocks.visible){
        for(let i=0;i<rocks.count;i++){
          const r=boulders[i]
          r.z-=dt*(1.3+blast*32)
          if(r.z<3)r.z+=55
          const x=r.x*29*Math.max(.69,ratio),y=r.y*27
          dummy.position.set(x+screenX*r.z,y+screenY*r.z,-r.z)
          dummy.rotation.set(r.spin+t*.1,i+travel*.11,r.spin)
          dummy.scale.set(r.radius*1.2,r.radius*.76,r.radius)
          dummy.updateMatrix()
          rocks.setMatrixAt(i,dummy.matrix)
        }
        rocks.instanceMatrix.needsUpdate=true
      }
      speedLight.material.opacity=.15+.71*blast
      for(let i=0;i<streakData.length;i++){
        const s=streakData[i]
        s.z-=dt*(2.6+blast*72)
        if(s.z<1.1)s.z+=38
        for(let j=0;j<2;j++){
          const z=s.z+j*(.13+blast*6.3)
          coord.setXYZ(2*i+j,s.x+screenX*z,s.y+screenY*z,-z)
        }
      }
      coord.needsUpdate=true
      const average=pilots.reduce((sum,p)=>sum+p.points,0)/count
      const columns=count>4?Math.ceil(count/2):count
      pilots.forEach((p,i)=>{
        const lane=i%columns-((i<columns?columns:count-columns)-1)/2
        const sign=fleet?Math.sign(lane):i?1:-1
        const diff=fleet?(p.points-average)/800:duo?(p.points-pilots[1-i].points)/400:p.points/900
        const force=p.surge*Math.sin(Math.min(1,impact*2.3)*Math.PI*.5)*Math.exp(-1.36*Math.max(0,impact-.48))
        const away=diff*.26+force*.49
        const depth=8+away*8
        const horizontal=(mobile?.231:.226)-(mobile?.016:.101)*menu
        const side=fleet?lane*3.6/columns:duo?sign:mobile?-.43:-.69
        const x=cx+(1-away)*side*horizontal+.014*Math.sin(t*.75+2*i)
        const idleY=mobile?.522:short?.528:.562
        const menuY=mobile?(short?.411:.447):.641
        const y=idleY+(menuY-idleY)*menu+.019*Math.sin(t*1.42+1.8*i)+
          (fleet?(count>4?(i<columns?-1:1)*.068:0):(duo?sign:.4)*.045*menu)-away*.161-reveal*(mobile?.043:.056)
        p.ship.position.set((x-.5)*span*ratio*depth,(.5-y)*span*depth,-depth)
        const cap=(duo?.76:1.02)-(mobile?0:duo?.32:.43)*menu
        const size=Math.min((mobile?.67:.752)+menu*.12+(duo?0:.171),ratio*cap)
        p.ship.scale.setScalar(fleet?Math.min(.49,size*2.08/columns):size)
        temp.set(screenX*63,screenY*63+11,-63)
        p.ship.lookAt(temp)
        p.ship.rotateY(Math.PI)
        p.ship.rotateX(.16+force*.08)
        p.ship.rotateZ(sign*.21+.085*Math.sin(t*1.28+i)+sign*force*.68)
        p.wave.visible=p.surge>.22&&impact<.62
        if(p.wave.visible){
          const f=impact/.62
          p.wave.position.z=.4+f*2
          p.wave.scale.setScalar(.51+f*2.9)
          p.wave.material.opacity=(1-f)*p.surge
        }
        p.trails.forEach(({torch,corona},j)=>{
          torch.scale.z=(.94+.073*Math.sin(t*28+j)+.042*Math.cos(71*t+j*4))*(1+force*1.77)
          corona.material.opacity=.86+force*.5
        })
      })
      renderer.render(scene,camera)
    },
    destroy(){
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost',lost)
      const resources=new Set([halo])
      scene.traverse(obj=>{
        if(obj.geometry)resources.add(obj.geometry)
        if(obj.material)resources.add(obj.material)
        if(obj.isInstancedMesh)resources.add(obj)
      })
      resources.forEach(resource=>resource.dispose())
      renderer.dispose()
      canvas.remove()
    }
  }
}
