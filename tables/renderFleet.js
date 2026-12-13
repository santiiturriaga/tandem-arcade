import {particles} from './oceanSpray.js'
import * as T from 'three'
import {makeShip} from './fleetVessels.js'
import {lengths,seaSize} from './deploy.js'
import {surface,radial} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {spacing} from './ocean.js'
import {pi,tau,range,ease,group,cellGrid,highlights} from './renderKit.js'

function symbol(draw){
  const map=surface(128,128,c=>{
    c.translate(64,64)
    c.lineCap='round'
    c.textAlign='center'
    c.textBaseline='middle'
    draw(c)
  })
  return new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false,fog:false})
}
function sprite(root,m,x,y,z,size){
  const obj=new T.Sprite(m)
  obj.position.set(x,y,z)
  obj.scale.setScalar(size)
  obj.renderOrder=4
  root.add(obj)
  return obj
}
function chart(root,cells){
  const labels=[],phone=matchMedia('(max-width: 680px)')
  let compact
  for(let i=0;i<seaSize;i++)for(const letter of [true,false]){
    const m=symbol(c=>{
      c.font='bold '+(i===9&&!letter?86:94)+'px Arial'
      c.fillStyle='#efffff'
      c.strokeStyle='#002039'
      c.lineWidth=16
      const text=letter?'ABCDEFGHIJ'[i]:String(i+1)
      c.strokeText(text,0,4)
      c.fillText(text,0,4)
    })
    for(const sign of [-1,1]){
      const p=(i-(seaSize-1)/2)*spacing,q=sign*3.17
      labels.push(sprite(root,m,letter?p:q,.025,letter?q:p,.219))
    }
  }
  const symbols=[1,2,3].map(value=>symbol(c=>{
    c.beginPath()
    if(value===1)c.arc(0,0,28,0,tau)
    else{
      c.moveTo(-28,-28);c.lineTo(28,28)
      c.moveTo(28,-28);c.lineTo(-28,28)
    }
    c.lineWidth=31
    c.strokeStyle='#001422'
    c.stroke()
    c.lineWidth=16
    c.strokeStyle=['','#daffff','#ffac51','#ff573d'][value]
    c.stroke()
  }))
  const dots=cells.map(p=>sprite(root,symbols[0],p.x,.046,p.z,.3))
  return (i,value,onShip)=>{
    if(i===0&&phone.matches!==compact){
      compact=phone.matches
      for(const label of labels)label.scale.setScalar(compact?.314:.219)
    }
    const dot=dots[i]
    dot.visible=value>0
    if(!value)return
    dot.material=symbols[value-1]
    dot.position.y=onShip&&value===2?.16:.012
    dot.scale.setScalar((value===1?.214:.32)*(compact?1.2:1))
  }
}

function action(root,dot,impact,beacon){
  const glow=sprite(root,symbol(c=>radial(c,0,0,63,[[0,'#fffae4'],[.21,'#ffc348de'],[.54,'#ff602057'],[1,'#ff450000']])),0,0,0,1)
  glow.material.blending=T.AdditiveBlending
  const random=rng(182),spray=range(328).map(()=>[random()*tau,random(),random(),random()])
  const start=new T.Vector3()
  return (p,t,land,hit,sinking)=>{
    const u=(t-land)/(1-land)
    impact.w=0
    if(p&&u>=0&&u<1)impact.set(p.x,p.z,.077+Math.sqrt(u)*(sinking?1.9:1.02),1-ease(u,.12,.94))
    glow.visible=!!p&&hit&&u>=0&&u<.33
    if(!p||t>=1)return
    // Trace a luminous signal between the offshore beacon and the chosen
    // square. The last curls of light dissolve into the spray on arrival.
    const progress=t/land
    if(progress<1.41){
      beacon.getWorldPosition(start)
      const flash=1-ease(progress,.04,.33)
      if(flash>0)dot(start.x,start.y,start.z,.29*flash,1,.66,.24,.94*flash)
      for(let j=0;j<110;j++){
        const r=j/110,v=progress-.41*r
        if(v<0||v>1)continue
        const arch=Math.sin(v*pi),stray=.036*arch*Math.sin(18*v)
        const x=start.x+(p.x-start.x)*v-.72*arch
        const y=start.y*(1-v)+.07*v+1.57*arch
        const z=start.z+(p.z-start.z)*v+stray
        dot(x,y,z,.027+.036*(1-r),1,.98-r*.74,.88-r*.78,(1-r)**2)
        dot(x,y,z,.094+.093*r,1,.36,.087,.24*(1-r)**2)
        if(!j)dot(x,y,z,.157,1,1,.87,1)
      }
    }
    if(u<0)return
    if(glow.visible){
      glow.position.set(p.x,.17+u*.76,p.z)
      glow.material.opacity=1-ease(u,.105,.33)
      glow.scale.setScalar(.46+1.26*Math.sqrt(u*3))
    }
    for(const [angle,height,speed,delay] of spray){
      const f=(u*(sinking?1.75:1)-delay*.135)/(.59+speed*.29)
      if(f<0||f>1)continue
      const r=.058+(.17+speed*.59)*f,h=4*f*(1-f)*(.25+height**2*(hit?.94:.73))
      dot(p.x+r*Math.cos(angle),h+.01,p.z+r*Math.sin(angle),(.005+.036*delay**4)*(1-.55*f),.81,.96,1,.95-f*.48)
    }
    if(hit)for(let i=0;i<53;i++){
      const f=(u+i/53*.39)%1,r=.035+.26*f,angle=i*2.4
      dot(p.x+r*Math.cos(angle)-u*.26,.13+f*.98,p.z+r*Math.sin(angle),.085+.26*f,
        .06,.074,.082,(1-f)*(1-u)*.76)
    }
  }
}

// One instanced draw for loose panels and cargo. After the initial arc
// each piece loses its spin, floats briefly, then slips below the wash.
function flotsam(root){
  const random=rng(127),count=41,pose=new T.Object3D()
  const debris=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88}),count)
  const tones=[0x344451,0x8296a4,0xf18938,0x48515a,0xc2cbd1,0xeff2ed]
  const pieces=range(count).map(i=>{
    debris.setColorAt(i,new T.Color(tones[i%tones.length]))
    return {angle:random()*tau,delay:random()*.207,drift:.31+random()*.81,
      rise:.11+random()**2*.46,spin:random()*16-8,width:.005+random()**1.55*.015}
  })
  debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
  debris.frustumCulled=false
  root.add(debris)
  return (p,t)=>{
    debris.visible=!!p&&t>.23&&t<1
    if(!debris.visible)return
    for(const [i,{angle,delay,drift,rise,spin,width}] of pieces.entries()){
      const u=(t-.23-delay)/(.195+.23*rise)
      const arc=Math.min(1,Math.max(0,u)),rest=Math.max(0,u-1)
      const d=.063+drift*(arc+.14*rest)
      const water=.011+.014*Math.sin(t*26+i)-.16*ease(t,.87,.996)
      pose.position.set(p.x+Math.cos(angle)*d,water+(1-arc)*(.17+4*rise*arc),p.z+Math.sin(angle)*d)
      pose.rotation.set(arc*spin/(1+rest*7),angle*3+spin*arc,arc*spin*.61/(1+rest*5))
      pose.scale.set(i%4===0?width*1.8:width*4.9,width,width*(i%4===0?1.7:.87)).multiplyScalar(u<0?0:1)
      pose.updateMatrix()
      debris.setMatrixAt(i,pose.matrix)
    }
    debris.instanceMatrix.needsUpdate=true
  }
}

function founder(root,dot,wreck){
  const scatter=flotsam(root),random=rng(226)
  const spray=range(448).map(()=>[random()*tau,random(),random(),random()])
  const center=new T.Vector3()
  return (ship,half,t,hit)=>{
    scatter(hit,t)
    wreck.w=0
    if(!ship||t<.29||t>=1)return
    // Resolve where the tipped deck cuts sea level in the hull's frame.
    const {x:roll,z:pitch}=ship.rotation
    const crossing=(-ship.position.y-.11*Math.cos(roll)*Math.cos(pitch))/Math.max(.045,Math.sin(pitch))
    center.set(T.MathUtils.clamp(crossing,-half*.83,half*.91),.11,0)
      .applyQuaternion(ship.quaternion).add(ship.position)
    const strength=ease(t,.29,.48)*(1-ease(t,.82,1))
    wreck.set(center.x,center.z,.16+1.08*ease(t,.55,.97),strength)
    for(const [angle,phase,reach,height] of spray){
      const u=(t*(3.3+reach*.9)+phase)%1
      const r=.092+(.18+.51*reach)*u
      const h=4*u*(1-u)*(.053+height**4*(.37+.21*ease(t,.62,.8)))
      const size=phase<.78?.004+.013*reach:.021+.058*reach
      dot(center.x+r*Math.cos(angle),.023+h,center.z+r*Math.sin(angle),size,
        .72,.91,.97,(1-u)*strength*(phase<.78?.95:.64))
    }
  }
}

function position(ship,parts,cells){
  const first=parts[0],last=parts.at(-1)
  ship.position.lerpVectors(cells[first],cells[last],.5)
  ship.rotation.set(0,Math.abs(last-first)>=seaSize?-pi/2:0,0,'YZX')
}

export function fleet({world,root}){
  const {cells,pick}=cellGrid(seaSize,seaSize,spacing)
  const overlay=group(root)
  const mark=highlights(overlay,cells,spacing),status=chart(overlay,cells)
  const boats=lengths.map((length,n)=>makeShip(length,n))
  const tint=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.49,roughness:.73})
  const ghost=new T.Mesh(boats[0].userData.model.geometry,tint)
  root.add(...boats,ghost)
  const cloud=particles(root),play=action(root,cloud.dot,world.userData.impact,world.userData.beacon)
  const wash=founder(root,cloud.dot,world.userData.wreck)
  function update(s,{own,seat=0,hover,animation:a,time,inspecting,deploy}){
    const shooter=own?1-seat:seat,grid=s.shots[shooter]
    const t=a&&a.before.turn===shooter?a.progress:1
    const sinking=grid[s.last]===3,land=sinking?.23:.36
    const cinematic=sinking&&t<1?ease(t,.015,.155)*(1-ease(t,.88,.995)):0
    overlay.visible=!inspecting&&cinematic<.51
    world.userData.gridOpacity.value=inspecting?.15:1-cinematic
    const selected=own?deploy?.selected:null
    const preview=deploy?.preview||[],highlight=deploy?.valid?0x62ffb6:0xff5247
    const chosen=s.fleets[1-shooter][selected]
    ghost.visible=!!chosen&&preview.length===lengths[selected]&&preview.every(i=>cells[i])&&
      !preview.every(i=>chosen.includes(i))
    if(ghost.visible){
      ghost.geometry=boats[selected].userData.model.geometry
      tint.color.setHex(highlight)
      tint.emissive.setHex(highlight).multiplyScalar(.18)
      tint.map=boats[selected].userData.model.material.map
      position(ghost,preview,cells)
      ghost.position.y=-.018
    }
    let foundering=null
    for(const [n,ship] of boats.entries()){
      const parts=s.fleets[1-shooter][n],first=parts[0]
      const sunk=grid[first]===3,going=sunk&&parts.includes(s.last)&&t<1
      ship.visible=sunk?going&&(own||t>.17):own
      const hull=world.userData.hulls[n]
      hull.set(0,0,0,0)
      if(!ship.visible)continue
      position(ship,parts,cells)
      const vertical=ship.rotation.y!==0
      ship.userData.model.material.emissive.setHex(n===selected?0x60501b:0)
      if(ship.userData.radar)ship.userData.radar.rotation.y=time*1.6+n
      const list=going?ease(t,.274,.807):0,sink=going?ease(t,.59,.965):0
      const bob=time*1.47+n*1.74
      const half=(parts.length*spacing-.09)*.5
      ship.position.y=-.047+.004*Math.sin(bob)-list*.135-sink*(.56+half*.91)
      ship.rotation.x=.014*Math.sin(bob*1.3)+1.14*list
      ship.rotation.z=.005*Math.cos(bob)+.927*list
      const shift=half*list*.55
      hull.set(ship.position.x+(vertical?0:shift),ship.position.z+(vertical?shift:0),
        (vertical?-1:1)*half*(1-.63*list),1-sink)
      if(going)foundering={ship,half}
    }
    for(let i=0;i<cells.length;i++){
      const value=t<land&&i===s.last?0:grid[i]
      const active=chosen&&preview.includes(i)
      const focused=chosen?.includes(i)||i===hover&&!a&&!own&&!value
      mark(i,active?highlight:focused?0xffdf75:null,.022)
      status(i,value,own)
    }
    play(cells[s.last],t,land,grid[s.last]>1,sinking)
    wash(foundering?.ship,foundering?.half,t,sinking?cells[s.last]:null)
    cloud.end()
  }
  return {pick,update}
}
