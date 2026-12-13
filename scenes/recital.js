import {rideTimes} from '../recital/carRide.js'
import {createCat} from '../recital/meridianCat.js'
import {deskCat,arenaCat} from '../recital/nightWatch.js'
import {deskToken,pawTrail} from '../recital/ledgerArt.js'
import {makeKeeper} from '../recital/keeper.js'
import {buildLanding,createLift} from '../recital/liftWorld.js'
import {landingHeight} from '../recital/liftLayout.js'
import {floors} from '../recital/routes.js'
import {makeHaunting} from '../recital/haunting.js'
import {buildGenerator} from '../recital/generator.js'
import {buildAmenity} from '../recital/amenities.js'
import {buildCrypt} from '../recital/cryptWorld.js'
import {cryptHeight} from '../recital/cryptLayout.js'
import {buildBreach} from '../recital/breach.js'
import {conversationShot} from '../recital/coverage.js'
import {conversation,lineSpeaker} from '../recital/files.js'
import {makeGear} from '../recital/gear.js'
import {makeSecrets} from '../recital/secretWorld.js'
import {makeFinder} from '../recital/viewfinder.js'
import {createPossession} from '../recital/possession.js'
import {previousView} from '../recital/corridor.js'
import {buildArrival} from '../recital/arrival.js'
import {approachHeight} from '../recital/streetLayout.js'
import {prepareBasement,prepareRoof} from '../recital/service.js'
import {prepareCorridor} from '../recital/corridorWorld.js'
import {createFrights} from '../recital/frights.js'
import {cast,files} from '../recital/files.js'
import {prepareSuites} from '../recital/suites.js'
import {level,lockers,suites,suiteAt,upperClosets} from '../recital/hotel.js'
import * as T from 'three'
import {clamp} from '../lib/kit.js'
import {music} from '../lib/audio.js'
import {createActor} from '../mystery/world/cast.js'
import {bodyRig,group,tone} from '../mystery/world/castKit.js'
import {buildHouse} from '../recital/house.js'
import {createOtherGuest} from '../recital/otherGuests.js'
import {createVisitor} from '../recital/visitor.js'
import {createSound} from '../recital/sound.js'
import {drawWalk,overlay} from '../recital/hud.js'
import {dist,closets,roomAt,visible,colors,stations} from '../recital/game.js'

const {sin,cos}=Math
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function cut(cam,x,y,z,tx,ty,tz,fov){
  cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.fov=fov
}
// A single rigid-joint mesh per technician, including the cap and face.
// All seven remote players share a tiny cloth swatch and one shader.
function technician(i,swatch){
  const root=new T.Group(),rig=group(root),trunk=group(rig)
  rig.scale.set(.001,.00098+.000012*(i%5),.001)
  const dye=colors[i],cloth=tone(dye,.34),ink='#252432',trim='#ffdb91'
  const skin=['#e2a16f','#995433','#f4bc92','#b86a44'][i%4]
  const {batch:b,joint,finish}=bodyRig(rig,trunk,swatch,{cloth,skin})
  b.body([[815,156,116],[883,176,120],[1040,142,104],[1250,181,129],[1370,209,108],[1430,120,86],[1460,55,54]],cloth,14)
  b.body([[1010,150,114],[1052,152,116]],ink,14)
  b.body([[1300,197,133],[1325,202,133]],dye,14)
  b.gem(0,1440,0,70,116,65,skin)
  b.gem(0,1590,0,114,158,122,skin,14,10)
  b.gem(0,1616,-47,124,144,104,ink,12,8)
  b.gem(0,1701,-29,115,65,126,ink,14,7)
  b.gem(-48,1686,48,76,45,76,ink,14,6)
  b.gem(0,1588,122,16,28,14,skin)
  b.gem(0,1532,113,28,4,6,'#6b3530')
  const limbs=[]
  for(const side of [-1,1]){
    b.gem(43*side,1618,110,12,8,7,ink)
    b.gem(43*side,1641,108,27,5,7,ink)
    b.gem(110*side,1592,0,16,35,21,skin)
  }
  for(const side of [-1,1]){
    const arm=joint(trunk,side*205,1360,0)
    b.body([[-560,39,40,50],[-320,53,55,0],[-180,57,60],[0,64,77],[50,36,45],[58,4,5]],cloth,10)
    b.body([[-558,43,47,50],[-514,45,49,43]],dye,10)
    b.gem(0,-600,58,41,81,45,skin)
    const hip=joint(null,side*86,892,0)
    b.body([[-432,59,65],[-322,68,75],[-94,82,88],[33,73,80]],ink,10)
    const knee=joint(hip,0,-410,0)
    b.body([[-432,50,57],[-171,65,72],[22,60,68]],ink,10)
    b.gem(0,-426,49,66,56,130,'#15151e',10,5)
    limbs.push({arm,hip,knee,side})
  }
  const pose=finish()
  return {root,animate(t,phase,moving){
    const swing=moving?sin(phase):0
    trunk.position.y=3*sin(t*2+i)-22*swing*swing
    trunk.rotation.y=.085*swing+.03*sin(t+i)
    for(const {arm,hip,knee,side} of limbs){
      arm.rotation.set(side*.34*swing-.1,0,side*.08)
      knee.rotation.x=moving?.48*Math.max(0,side*cos(phase)):.03
      hip.rotation.x=-side*.37*swing-.5*knee.rotation.x
    }
    pose()
  }}
}
function switches(scene,circuit){
  if(!circuit)return []
  const box=new T.BoxGeometry(),brass=new T.MeshStandardMaterial({color:0xbd9051}),base=new T.MeshStandardMaterial({color:0x26212b})
  return circuit.slice(2).map((k,n)=>{
    const q=stations[k],root=group(scene,q.x,1.61,q.z)
    root.rotation.y=-q.side*Math.PI/2
    function part(w,h,d,y,z,material){
      const m=new T.Mesh(box,material)
      m.scale.set(w,h,d);m.position.set(0,y,z);root.add(m)
      return m
    }
    part(.4,.6,.17,0,-.12,brass)
    part(.35,.55,.1,0,-.025,base)
    const lamp=new T.MeshBasicMaterial({color:colors[n+2]})
    part(.23,.065,.05,.17,.035,lamp)
    const lever=part(.18,.086,.23,-.07,.126,brass)
    return s=>{
      root.visible=s.view==='walk'&&s.stage===3
      const on=s.p[n+2].hold>0
      lever.rotation.x=on?.63:-.63
      lamp.color.set(on?'#ffffff':colors[n+2])
    }
  })
}
export function createScene(_T,renderer,initial){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,16/9,.036,62)

  const street=new T.Scene(),annex=new T.Scene(),cellar=new T.Scene(),roof=new T.Scene(),loop=new T.Scene()
  const halls=new T.Scene()
  const spaces=[scene,annex,cellar,roof,halls,halls,halls,halls,halls,...Array.from({length:4},()=>new T.Scene())]
  const elevation=(f,x,z)=>f>=4&&f<=8?landingHeight(x,z):f===9?cryptHeight(x,z):0
  const extra=[],castmates=[],bystanders=[]
  let landing,lift,generator,breach,keeper
  const events=[]
  function ensureLanding(){
    if(!landing)landing=buildLanding(halls)
    return landing
  }
  function ensureExtra(f){
    if(!extra[f]){
      extra[f]=f<11?buildCrypt(spaces[f],f):buildAmenity(spaces[f],f)
      if(f===10){breach=buildBreach(spaces[f]);keeper=makeKeeper(spaces[f])}
      if(f>=11){
        const points=f===11?[[-8.6,444.2],[8.7,441.7]]:[[-9.86,481.6],[9.88,475.24]]
        bystanders[f]=points.map(([x,z],i)=>{
          const a=createActor((initial.file+f+i*5)%16,true)
          a.root.position.set(x,0,z)
          a.root.rotation.y=x<0?1.06:-1.1
          spaces[f].add(a.root)
          return a
        })
      }
    }
    return extra[f]
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const place=f=>f===-1?street:spaces[f]
  const tour=!!initial.tour
  let arrival=tour?null:buildArrival(street,initial.p.length)
  const hall=buildHouse(scene)
  const cat=createCat(),stamp=deskToken(scene,initial.cat.mark),tracks=tour?null:pawTrail(scene)
  scene.add(cat.root)
  const guestsAtNight=[]
  events[0]=makeHaunting(scene,0)
  const secret=tour?[]:[makeSecrets(scene,0)],finder=makeFinder()
  const motion=initial.p.map(()=>({stride:0,focus:0}))
  let possession,gear,borrowed=-1,lastTime=0
  const techs=[],guests=[],swatch=new T.DataTexture(new Uint8Array([204,204,204,255]),1,1)
  swatch.needsUpdate=true
  const panels=switches(scene,initial.circuit)
  const mapRegion=(n)=>n<0?4:initial.route[n]
  const actorLocation=j=>{
    if(j===3)return [0,0,33.7]
    if(!j)return [.08,0,1.56]
    const q=stations[mapRegion(j-1)]
    return [q.x+2.07,0,q.z+.52]
  }
  // Group construction is spread across idle frames. Arriving early advances
  // just the iterator needed for the next camera shot.
  function* people(){
    for(let j=0;j<(tour?1:4);j++){
      const actor=createActor(j<3?cast[j].actor:files[initial.file].actor)
      guests[j]=actor
      actor.root.position.set(...actorLocation(j))
      ;(j===3?annex:scene).add(actor.root)
      actor.root.visible=false
      yield
    }
    return true
  }
  const visitor=tour?{root:new T.Group()}:createVisitor(),frights=tour?null:createFrights(visitor)
  function* presets(){
    yield* people()
    if(tour)return true
    for(const j of initial.solo?[8]:[8,9]){
      const actor=createActor(j,true)
      scene.add(actor.root);actor.root.visible=false
      castmates.push(actor)
      yield
    }
    return true
  }
  const constructors=[presets(),prepareBasement(cellar),prepareSuites(annex),prepareCorridor(loop),prepareRoof(roof)]
  const ready=[],textures=new Set(),maps=[null,cellar,annex,loop,roof]
  let pending,disposed=false,warmError
  function advance(j){
    const next=constructors[j].next()
    if(!next.done)return
    ready[j]=next.value
    if(!tour&&(j===1||j===2))secret[3-j]=makeSecrets(maps[j],3-j)
    if(j===1)generator=buildGenerator(cellar)
    if(j===2)events[1]=makeHaunting(annex,1)
    maps[j]?.traverse(o=>{
      if(o.material?.map)textures.add(o.material.map)
      if(o.material?.envMap)textures.add(o.material.envMap)
    })
  }
  function load(j){
    if(warmError)throw warmError
    while(!ready[j])advance(j)
    return ready[j]
  }
  function schedule(){
    pending=window.requestIdleCallback?window.requestIdleCallback(prepare,{timeout:165}):setTimeout(prepare,56)
  }
  function prepare(){
    if(disposed)return
    try{
      // Reserve expensive geometry batches for still cameras and dialogue.
      if(initial.view==='walk'&&initial.p.some(p=>p.moving)){
        pending=window.setTimeout(prepare,200)
        return
      }
      const i=constructors.findIndex((_,n)=>!ready[n])
      if(textures.size){
        const t=textures.values().next().value
        textures.delete(t);renderer.initTexture(t)
      }else if(i>=0)advance(i)
      else return
      schedule()
    }catch(e){warmError=e}
  }
  const flash=new T.HemisphereLight(0xd6eaff,0x88aee8,0),blue=flash.clone()
  scene.add(flash);annex.add(blue)
  const torch=new T.SpotLight(0xffecd0,0,24,.51,.73,1.24)
  // One shared beam is sufficient to light the way for an engineer.
  const partner=initial.solo?null:new T.SpotLight(0xffe6bf,0,22,.49,.76,1.27)
  const fill=new T.PointLight(0xa3cada,0,5,1.5)
  const lamp=new T.PointLight(0xffdd92,1,3.35,1.67)
  lamp.position.set(-1.017,1.27,2.77)
  scene.add(lamp)
  const portrait=new T.PointLight(0xffddba,0,4,1.55)
  const door=door707()
  annex.add(door)
  const dir=new T.Vector3(),point=new T.Vector3()
  let fast=false,sound,started=false
  const extraWarm=[]
  function warmExtra(id){
    if(extra[id]||extraWarm.includes(id))return
    extraWarm.push(id)
    const next=()=>{
      if(disposed||extra[id])return
      if(initial.view==='walk'&&initial.p.some(p=>p.moving)){
        setTimeout(next,380)
        return
      }
      ensureExtra(id)
    }
    if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:1600})
    else setTimeout(next,300)
  }
  async function preload(){
    // Build and upload the actual camera cuts offscreen, before the first
    // simulation tick. This also warms the skin, rain and glass programs.
    if(tour)return
    const buffer=new T.WebGLRenderTarget(80,45,{depthBuffer:true})
    const prior=renderer.getRenderTarget()
    try{
      load(0)
      ensureLanding()
      lift=createLift(landing)
      gear=makeGear()
      scene.add(torch,torch.target,fill,portrait)
      if(partner)scene.add(partner,partner.target)
      arrival.update(0,'intro',reduced);arrival.film(cam,0,reduced)
      cam.updateProjectionMatrix()
      renderer.compile(street,cam)
      if(disposed)return
      renderer.setRenderTarget(buffer)
      for(const t of [0,10.76,16.47,24.6,27.2,0]){
        arrival.update(t,'intro',reduced);arrival.film(cam,t,reduced)
        cam.updateProjectionMatrix();renderer.render(street,cam)
      }
      cam.position.set(-.5,1.61,7.12);cam.rotation.set(0,0,0,'YXZ');cam.fov=66
      cam.updateProjectionMatrix()
      guests[0].root.visible=true
      guests[0].animate(0)
      renderer.render(scene,cam)
      for(let tool=0;tool<3;tool++){
        gear.pose(tool,initial.p[0],0,16/9,false,0,0,true)
        renderer.render(gear.scene,gear.camera)
      }
      for(const clock of [0,rideTimes.outage]){
        lift.update({...initial,clock},reduced)
        renderer.render(lift.scene,lift.camera)
      }
      frights.warm(renderer)
    }finally{
      if(!disposed)renderer.setRenderTarget(prior)
      buffer.dispose()
    }
  }
  function draw(s,view,c){
    const walk=s.view==='walk',split=view.local&&walk&&!s.scare,frames=split?2:1
    const W=renderer.domElement.width,H=renderer.domElement.height
    const dt=clamp(view.time-lastTime,0,.1)||0
    lastTime=view.time
    if(!tour&&!started&&s.view!=='intro'&&(s.view!=='walk'||s.stage!==0)){
      started=true
      schedule()
    }
    if(s.stage===6)warmExtra(11)
    if(s.stage===7)warmExtra(12)
    if(s.stage===17)warmExtra(9)
    if(s.stage===9)warmExtra(10)
    for(const a of castmates)a.root.visible=false
    if(s.view==='lift'){
      lift??=createLift(ensureLanding())
      lift.update(s,reduced)
      if(tour){
        lift.camera.aspect=W/H
        // Apply look offsets in world yaw and local pitch, preserving the horizon.
        lift.camera.rotation.y-=s.p[0].yaw
        lift.camera.rotation.x=clamp(lift.camera.rotation.x+s.p[0].pitch,-1.45,1.45)
        lift.camera.updateProjectionMatrix()
      }
      renderer.render(lift.scene,lift.camera)
      if(tour)return
      overlay(c,s,view,reduced);return
    }
    if(s.view==='possession'){
      load(0)
      possession??=createPossession()
      borrowed=s.trust+1
      possession.update(s,reduced,guests[borrowed],visitor)
      renderer.render(possession.scene,possession.camera)
      overlay(c,s,view,reduced)
      return
    }
    if(borrowed>=0){
      const {root}=guests[borrowed]
      scene.add(root)
      root.position.set(...actorLocation(borrowed))
      root.rotation.set(0,-.58,0)
      borrowed=-1
    }
    if(s.scare){
      frights.update(s,reduced)
      renderer.render(frights.scene,frights.camera)
      return
    }
    if(s.view==='intro'){
      arrival??=buildArrival(street,initial.p.length)
      cam.aspect=tour?W/H:16/9
      arrival.update(s.clock,'intro',reduced);arrival.film(cam,s.clock,reduced)
      cam.updateProjectionMatrix();renderer.render(street,cam)
      if(tour)return
      overlay(c,s,view,reduced);return
    }
    if(s.view==='corridor'){
      load(3).update(s,cam,view,reduced,fast)
      renderer.render(loop,cam)
      if(previousView(s.loop,view))finder(c,1280,s.t,reduced)
      overlay(c,s,view,reduced)
      return
    }
    const talk=s.view==='dialogue',speaker=s.reading<0?0:s.reading>=2?3:s.reading+1
    const area=i=>walk?level(s.p[i]):talk&&speaker===3?1:s.stage===9||s.view==='result'?3:0
    const here=area(view.me),needed=n=>here===n||split&&area(1)===n
    const dark=s.dark?s.power?.984-.125*smooth(s.backup/6):1:0
    const flicker=reduced||tour||!dark?0:(s.flicker>0?.55*Math.abs(sin(s.t*28)):0)+.18*Math.pow(Math.max(0,sin(s.t*1.9)),18)*Math.max(0,cos(s.t*.48))
    const bolt=reduced?0:s.bolt
    flash.intensity=blue.intensity=1.04*smooth(bolt/.69)*(1-s.dawn)
    if(needed(-1))arrival.update(s.street,'walk',reduced)
    if(needed(0)){
      const daylight=s.storm?Math.max(0,1-s.stormTime*.52)*.24:.56-.19*s.heard.filter(Boolean).length
      hall.update(s.t,dark,flicker,fast,s.dawn,bolt,daylight,s)
      events[0](s)
      stamp(s,reduced);tracks?.(s,reduced)
      const t=s.clock-2.53
      const faulty=!tour&&!reduced&&s.stage===0&&walk&&t>0&&(t<.21||t>.55&&t<.65||t>1.24&&t<1.67)
      lamp.intensity=s.power?(faulty?.08:s.dark?.71:1.19):.025
      hall.lamp?.(faulty)
      for(const panel of panels)panel(s)
    }
    if(needed(1)){
      load(2).update(s.t,dark*.89,flicker,fast,s.dawn,s.signs,bolt,s,reduced)
      events[1](s)
    }
    if(needed(2)){load(1).update(s,fast,reduced);generator(s,reduced)}
    for(let f=9;f<=12;f++)if(needed(f)){
      ensureExtra(f).update(s,fast,reduced)
      if(bystanders[f])for(const [i,a] of bystanders[f].entries()){
        a.root.rotation.y=(a.root.position.x<0?1.06:-1.1)+.16*sin(s.t*.36+i)
        a.animate(s.t*.72+i*.297,0,false,false)
      }
    }
    if(needed(3))load(4).update(s,fast,reduced)
    if(needed(0)||talk)load(0)
    door.visible=s.stage===7&&s.power===1&&!s.seal
    const catFloor=s.stage===20?10:s.stage===18?9:0
    cat.root.visible=needed(catFloor)&&s.stage!==19&&(walk||talk||s.view==='tag')
    if(cat.root.visible){
      if(cat.root.parent!==place(catFloor))place(catFloor).add(cat.root)
      if(catFloor===10)cat.root.position.set(arenaCat.x,.025,arenaCat.z)
      else if(catFloor===9)cat.root.position.set(-1.93,.025,355.49)
      else cat.root.position.set(deskCat.x,.912,deskCat.z)
      cat.root.rotation.y=catFloor===10?1.49:catFloor===9?.49:.08
      cat.animate(s.t,s.cat.hiss?'defend':s.cat.awake?(s.view==='tag'&&s.clock<.79?'wake':'watch'):'sleep',reduced)
    }
    const n=s.solo?1:s.p.length
    if(!s.solo)for(let i=0;i<n;i++){
      if(!split&&view.me===i)continue
      const p=s.p[i],f=level(p)
      if(!needed(f)){if(techs[i])techs[i].root.visible=false;continue}
      const body=techs[i]??=s.circuit&&i>=2?technician(i,swatch):createActor(i+8,true)
      const space=place(f)
      if(body.root.parent!==space)space.add(body.root)
      body.root.position.set(p.x,elevation(f,p.x,p.z),p.z)
      body.root.rotation.y=Math.PI-p.yaw
      if(walk&&!p.hidden)body.animate(s.t,p.step,p.moving,false)
    }
    for(const [i,a] of guests.entries()){
      const speaking=talk&&i===speaker&&s.reading!==3
      a.root.visible=speaking||walk&&i<3&&needed(0)&&(!i||s.slip)&&s.stage!==21
      if(!a.root.visible)continue
      if(i===0)a.root.rotation.y=.02
      else if(i===3)a.root.rotation.y=-.03
      else a.root.rotation.y=-.58
      const speaks=speaking&&!lineSpeaker(s).who
      a.animate(s.t*.74+i*.265,0,false,speaks&&s.clock<conversation(s).lines[s.line].length*.066,speaks&&s.line>0)
    }
    const g=s.ghost
    visitor.root.visible=false
    for(const guest of guestsAtNight)if(guest)guest.root.visible=false
    const stranger=walk&&g.mode!=='away'&&g.kind?
      (guestsAtNight[g.kind]??=createOtherGuest(g.kind)):visitor
    if(walk&&g.mode!=='away'){
      const where=place(level(g))
      if(stranger.root.parent!==where)where.add(stranger.root)
      stranger.root.position.set(g.x,0,g.z);stranger.root.rotation.set(0,g.angle,0)
      stranger.animate(s.t,s.danger**3*(g.kind===2?1:.64),g.moving?1:0,s.scares[s.scareNo%s.scares.length],reduced)
    }
    renderer.setScissorTest(split)
    for(let i=0;i<frames;i++){
      const who=split?i:view.me,p=s.p[who],w=1280/frames
      const [yaw,pitch]=who===view.me&&view.eye?[view.eye[0]+p.offset,view.eye[1]]:[p.yaw,p.pitch]
      const f=area(who),floor=place(f),panel=s.panels[who]
      if(f>=4&&f<=8)ensureLanding().update(s,floors[f],reduced,null,who,yaw,pitch)
      const lens=motion[who],camera=panel?(p.tool===1||s.solo)&&panel.view!=='breaker':p.slot===2&&(p.tool===1||s.solo)
      const aim=walk&&!panel&&!p.hidden&&p.focus
      lens.focus+=(Number(!!aim)-lens.focus)*(reduced?1:1-Math.exp(-dt*15))
      lens.stride+=(Number(walk&&!panel&&!p.hidden&&p.moving&&!reduced)-lens.stride)*(1-Math.exp(-dt*13))
      secret[f]?.(s,split?{me:who}:view)
      if(torch.parent!==floor){
        floor.add(torch,torch.target,fill,portrait)
        if(partner)floor.add(partner,partner.target)
      }
      cam.aspect=tour?W/H:w/720
      if(talk){
        conversationShot(cam,s,castmates,guests[speaker],actorLocation(speaker),floor,reduced)
      }else if(s.view==='choice'&&s.trust===-1){
        cut(cam,-3.64,1.67,7.78,.51,2.34,2,59)
      }else if(s.view==='result'||s.view==='choice'||s.view==='transmit'){
        const t=reduced?0:smooth(s.clock/6)
        cut(cam,-.48+t,1.61+t*.33,126.4-t*1.8,0,2.98,114,65)
      }else if(panel?.view==='survey'){
        const q=suites[panel.n]
        const dolly=reduced?0:.11*(1-smooth(panel.time*3))
        cut(cam,q.x,1.5,q.z+q.side*(.85+dolly),q.x,1.48,q.z-q.side*2.9,split?97:63)
      }else if(panel){
        const x=panel.view==='chart'?-7:7
        cut(cam,x,1.60,77.98,x,1.43,76,split?71:53)
      }else if(s.view==='tag'){
        const pull=reduced?0:1-smooth(s.clock/1.35)
        cut(cam,-.65,1.286,4.26+pull*.27,-.948,1.018,3.012,43)
      }else if(s.view==='ledger'){
        const pull=s.book?.read||reduced?0:1-smooth(s.clock/.82)
        cut(cam,-16.26+pull*.19,1.49,-5.03,-17.25,1.412,-5.03,46)
      }else if(s.view==='piano'){
        cut(cam,-.57,1.91,-5.28,.9,.92,-7.27,48)
      }else if(p.hidden&&f===1){
        const q=upperClosets[suiteAt(p)]
        cam.position.set(q.x-.93,1.43,q.z)
        cam.rotation.set(-.035,Math.PI/2+.34*sin(yaw),0,'YXZ');cam.fov=64
      }else if(p.hidden){
        const q=f===0?closets[roomAt(p)]:lockers[f-2]
        cam.position.set(q.x,1.43,q.z+(q===closets[1]?.76:-.76))
        cam.rotation.set(-.055,(q===closets[1]?Math.PI:0)+.42+.28*sin(yaw),0,'YXZ');cam.fov=67
      }else{
        const eye=who===view.me&&view.position||p
        const sway=lens.stride*(1-lens.focus*.72),side=.017*sway*sin(p.step)
        const bob=.013*sin(2*p.step)*sway+(reduced?0:.004*sin(s.t*1.67))
        cam.position.set(eye.x+side*cos(yaw),1.61+bob+elevation(f,eye.x,eye.z),eye.z+side*sin(yaw))
        const bump=reduced?0:(s.aftershock+p.stagger*.68+(f===4&&s.cart>=0?Math.max(0,.82-s.cart):0))
        cam.rotation.set(pitch+.0017*sway*cos(2*p.step)+bump*.029*sin(s.t*46),-yaw+bump*.027*cos(s.t*42),.003*sway*sin(p.step)+bump*.042*sin(s.t*33),'YXZ')
        cam.fov=(split?74:66)-(camera?14:5)*lens.focus
      }
      cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.getWorldDirection(dir)
      torch.position.copy(cam.position);torch.position.y-=.18
      torch.target.position.copy(cam.position).addScaledVector(dir,5)
      const matched=panel?.view==='survey'?s.panels.find((a,j)=>a?.n===panel.n&&!s.p[j].tool&&a.beam>0)?.beam||0:0
      const uv=matched||(!camera?lens.focus:0),strobe=reduced?0:p.flash
      torch.angle=.51-uv*.18;torch.color.set(uv>.08?0xb5a2ff:0xffe4b4)
      let nearbyLight=false
      if(partner){
        let other,nearest=19
        if(walk)for(const q of s.p){
          if(q===p||!q.lamp||q.hidden||level(q)!==f||!visible(p,q))continue
          const d=dist(p,q)
          if(d<nearest){nearest=d;other=q}
        }
        partner.intensity=other?19:0
        if(other){
          nearbyLight=nearest<5
          const {x,z,yaw:a,pitch:b}=other,y=1.42+elevation(f,x,z)
          partner.position.set(x,y,z)
          partner.target.position.set(x+sin(a)*cos(b),y+sin(b),z-cos(a)*cos(b))
        }
      }
      const beam=panel?4.2+(panel.view==='survey'?matched*11:0):p.lamp?21.8:p.slot===3?5.4:0
      torch.intensity=walk&&!p.hidden?(beam+uv*13+strobe*41)*(1-.29*flicker):0
      fill.position.copy(cam.position);fill.intensity=dark*(p.hidden?.09:nearbyLight?.36:s.power?.138:.038)
      portrait.position.copy(cam.position);portrait.position.y+=.35;portrait.position.x-=.34
      portrait.intensity=s.view==='ledger'?.94:s.view==='tag'?.66:talk?(speaker===3?2.02:1.24):0
      stranger.root.visible=!panel&&walk&&g.mode!=='away'&&visible(cam.position,g)
      for(const [j,body] of techs.entries())if(body)
        body.root.visible=!panel&&who!==j&&!s.p[j].hidden&&walk&&dist(p,s.p[j])>.46&&visible(cam.position,s.p[j])
      const start=Math.floor(i*W/frames),width=Math.floor((i+1)*W/frames)-start
      renderer.setViewport(start,0,width,H)
      if(split)renderer.setScissor(start,0,width,H)
      if(f===10){keeper(s,reduced);breach(s,{me:who,eye:[yaw,pitch],position:cam.position},reduced)}
      renderer.render(floor,cam)
      if(walk){
        if(s.entered&&p.slot>0&&!panel&&!p.hidden&&!p.map&&p.arrival<=0){
          gear??=makeGear()
          gear.pose(p.slot===3?2:camera?1:0,p,s.t,cam.aspect,!!p.focus,lens.focus,strobe,reduced)
          const clear=renderer.autoClear
          try{
            renderer.autoClear=false
            renderer.clearDepth()
            renderer.render(gear.scene,gear.camera)
          }finally{renderer.autoClear=clear}
        }
        if(tour)continue
        const project=(x,y,z)=>{
          point.set(x,y,z)
          if(!visible(cam.position,point))return null
          point.project(cam)
          return Math.abs(point.x)>.98||Math.abs(point.y)>.97||Math.abs(point.z)>1?null:[w*(point.x+1)/2,(1-point.y)*360]
        }
        c.save();c.beginPath();c.rect(i*w,0,w,720);c.clip();c.translate(i*w,0)
        if(camera&&(lens.focus>.33||panel)&&!p.map)finder(c,w,s.t,reduced,strobe)
        if(strobe>.01){c.fillStyle='rgba(247,252,255,'+(.29*strobe*strobe)+')';c.fillRect(0,0,w,720)}
        drawWalk(c,s,view,who,w,project)
        c.restore()
      }
    }
    if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)}
    if(!tour)overlay(c,s,view,reduced)
  }
  return {scene,foreground:frights?.scene,inspection:street,annex,get other(){return [cellar,roof,loop,halls,lift?.scene,...spaces.slice(9),gear?.scene,possession?.scene]},draw,preload,
    sound(s,me){sound??=music(createSound);sound?.update(s,me)},
    performance(on){fast=on},
    pause(on){sound?.pause(on)},
    dispose(){
      disposed=true
      if(window.requestIdleCallback)window.cancelIdleCallback(pending)
      else clearTimeout(pending)
      textures.clear();swatch.dispose();sound?.dispose()
    }
  }
}
function door707(){
  const root=new T.Group()
  root.position.set(-17.46,0,40);root.rotation.y=Math.PI/2
  const brass=new T.MeshPhongMaterial({color:0xc99854,specular:0xebbf87,shininess:31})
  const dark=new T.MeshPhongMaterial({color:0x39191a})
  function box(x,y,z,w,h,d,m){
    const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);root.add(a)
  }
  box(0,1.59,0,2.06,3.18,.18,dark)
  for(const side of [-1,1]){
    box(side*1.01,1.59,.126,.115,3.18,.14,brass)
    box(side*.86,1.59,.114,.025,2.99,.05,brass)
  }
  for(const y of [.14,1.35,3.04,3.18])box(0,y,.113,1.89,.052,.06,brass)
  const handle=new T.Mesh(new T.SphereGeometry(.082,14,9),brass)
  handle.position.set(.73,1.15,.18);root.add(handle)
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=166
  const c=canvas.getContext('2d')
  c.fillStyle='#161e1f';c.fillRect(0,0,384,166);c.strokeStyle='#cda76d';c.lineWidth=7;c.strokeRect(9,9,366,148)
  c.fillStyle='#ffdeb1';c.font='bold 111px Georgia';c.textAlign='center';c.fillText('707',192,120)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(.72,.31),new T.MeshBasicMaterial({map}))
  plaque.position.set(0,2.14,.14);root.add(plaque)
  return root
}
