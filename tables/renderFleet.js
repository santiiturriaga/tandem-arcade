import * as T from 'three'
import {makeShip} from './pieces.js'
import {sculpt} from './piecesKit.js'
import {surface,noise,radial} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {spacing} from './ocean.js'
import {pi,tau,range,ease,material,mesh,group,cellGrid,highlights} from './renderKit.js'

// Keep the steamers' curved hulls, deckhouses and rigging. Extend the keel
// below sea level so it becomes visible as a ship rolls and goes down.
function steamer(root,n,length){
  const ship=makeShip(length),body=ship.children[0],rand=rng(79+n)
  const g=body.geometry.clone(),{position,color}=g.attributes,uv=[]
  const half=(spacing*length-.09)/2
  const paint=new T.Color([0xb93024,0xd05a29,0x9c3628,0xf0a132,0x09879a][n])
  const stack=new T.Color(length===4?0xb93024:length===3?0xd05a29:0xf0a132)
  const tint=new T.Color()
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    uv.push(.5+.49*x/half,.015+1.35*y+.038*z)
    tint.fromBufferAttribute(color,i)
    if(Math.abs(tint.r-stack.r)+Math.abs(tint.g-stack.g)+Math.abs(tint.b-stack.b)<.001)tint.copy(paint)
    tint.multiplyScalar(.81+rand()*.22).toArray(color.array,i*3)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const map=surface(1024,256,(c,w,h)=>{
    c.fillStyle='#fff'
    c.fillRect(0,0,w,h)
    for(let i=0;i<550;i++){
      const x=rand()*w,y=h*(rand()>.7?.55:.79)+rand()*8
      const d=rand()*rand()*57,gradient=c.createLinearGradient(x,y,x,y+d+.01)
      gradient.addColorStop(0,'rgba(101,51,27,'+rand()*.57+')')
      gradient.addColorStop(1,'rgba(110,60,28,0)')
      c.fillStyle=gradient
      c.fillRect(x,y,.35+rand()**3*6,d)
    }
    c.fillStyle='#39220e47'
    for(let x=0;x<w;x+=43)c.fillRect(x,h*.8,1,h*.19)
    for(let i=0;i<3;i++)c.fillRect(0,h*(.83+.063*i),w,.74)
    noise(c,w,h,rand,38)
  })
  body.geometry=g
  body.material=material(0xffffff,{vertexColors:true,map,roughness:.67,metalness:.08})
  const keel=sculpt()
  const contour=[[-1,.15],[-.96,.55],[-.86,.85],[-.68,.99],[-.48,1],[.389,1],[.571,.945],[.718,.79],[.834,.559],[.923,.275],[1,.017]]
  function row(y,w,l){
    const side=contour.map(([x,z])=>[x*half*l,y+.04*Math.max(0,x)**4,z*.24*w])
    return side.concat(side.slice().reverse().map(([x,y,z])=>[x,y,-z]))
  }
  keel.loft(0x6b2520,[row(-.17,.28,.76),row(-.11,.68,.92),row(.002,.843,.958)])
  mesh(ship,keel.geometry(),material(0xffffff,{vertexColors:true}))
  root.add(ship)
  return ship
}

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
  for(let i=0;i<8;i++)for(const letter of [true,false]){
    const m=symbol(c=>{
      c.font='bold 94px Arial'
      c.fillStyle='#efffff'
      c.strokeStyle='#002039'
      c.lineWidth=16
      const text=letter?'ABCDEFGH'[i]:String(i+1)
      c.strokeText(text,0,4)
      c.fillText(text,0,4)
    })
    for(const sign of [-1,1]){
      const p=(i-3.5)*spacing,q=sign*3.17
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
      for(const label of labels)label.scale.setScalar(compact?.35:.219)
    }
    const dot=dots[i]
    dot.visible=value>0
    if(!value)return
    dot.material=symbols[value-1]
    dot.position.y=onShip&&value===2?.16:.012
    dot.scale.setScalar((value===1?.214:.32)*(compact?1.2:1))
  }
}

// A single dynamic cloud handles funnels, drifting distress smoke, the light
// trail and the impact spray. Size is in world units for the close-up camera.
function particles(root){
  const count=460,points=new Float32Array(count*3),colors=new Float32Array(count*4),radii=new Float32Array(count)
  const g=new T.BufferGeometry()
  for(const [key,arr,size] of [['position',points,3],['shade',colors,4],['radius',radii,1]])
    g.setAttribute(key,new T.BufferAttribute(arr,size).setUsage(T.DynamicDrawUsage))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 shade;
      attribute float radius;
      varying vec4 tint;
      uniform float height;
      void main(){
        tint=shade;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(height*projectionMatrix[1][1]*radius/gl_Position.w,1.,240.);
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.1,1.,r)));
        #include <colorspace_fragment>
      }`,
    uniforms:{height:{value:800}}
  })
  const cloud=new T.Points(g,m),size=new T.Vector2()
  cloud.frustumCulled=false
  cloud.renderOrder=3
  cloud.onBeforeRender=renderer=>{m.uniforms.height.value=renderer.getDrawingBufferSize(size).y}
  root.add(cloud)
  let n=0
  return {
    dot(x,y,z,r,red,green,blue,alpha){
      points[n*3]=x;points[n*3+1]=y;points[n*3+2]=z
      radii[n]=r
      colors[n*4]=red;colors[n*4+1]=green;colors[n*4+2]=blue;colors[n*4+3]=alpha
      n++
    },
    end(){
      g.setDrawRange(0,n)
      for(const a of Object.values(g.attributes))a.needsUpdate=true
      n=0
    }
  }
}

function action(root,dot,impact){
  const glow=sprite(root,symbol(c=>radial(c,0,0,63,[[0,'#fffae4'],[.21,'#ffc348de'],[.54,'#ff602057'],[1,'#ff450000']])),0,0,0,1)
  glow.material.blending=T.AdditiveBlending
  const random=rng(182),spray=range(165).map(()=>[random()*tau,random(),random(),random()])
  return (p,t,land,hit,sinking)=>{
    const u=(t-land)/(1-land)
    impact.w=0
    if(p&&u>=0&&u<1)impact.set(p.x,p.z,.077+Math.sqrt(u)*(sinking?1.9:1.02),1-ease(u,.12,.94))
    glow.visible=!!p&&hit&&u>=0&&u<.33
    if(!p||t>=1)return
    if(u<0){
      for(let j=0;j<52;j++){
        const r=j/52,v=1-t/land+r*.35
        dot(p.x-5.4*v,.07+3.43*v+1.3*Math.sin(pi*v),p.z-v*3.4,
          .033+.058*r,1,.91-r*.49,.51+.47*(1-r),1-r)
      }
      return
    }
    if(glow.visible){
      glow.position.set(p.x,.17+u*.76,p.z)
      glow.material.opacity=1-ease(u,.105,.33)
      glow.scale.setScalar(.56+1.58*Math.sqrt(u*3))
    }
    for(const [angle,height,speed,delay] of spray){
      const f=(u*(sinking?1.75:1)-delay*.135)/(.59+speed*.29)
      if(f<0||f>1)continue
      const r=.058+(.17+speed*.59)*f,h=4*f*(1-f)*(.25+height**2*(hit?.94:.73))
      dot(p.x+r*Math.cos(angle),h+.01,p.z+r*Math.sin(angle),(.012+.086*delay**2)*(1-.55*f),.81,.96,1,.95-f*.48)
    }
    if(hit)for(let i=0;i<53;i++){
      const f=(u+i/53*.39)%1,r=.035+.26*f,angle=i*2.4
      dot(p.x+r*Math.cos(angle)-u*.26,.13+f*.98,p.z+r*Math.sin(angle),.085+.26*f,
        .06,.074,.082,(1-f)*(1-u)*.76)
    }
  }
}

export function fleet({world,root}){
  const {cells,pick}=cellGrid(8,8,spacing)
  const overlay=group(root)
  const mark=highlights(overlay,cells,spacing),status=chart(overlay,cells)
  const boats=[4,3,3,2,2].map((length,n)=>steamer(root,n,length))
  const cloud=particles(root),play=action(root,cloud.dot,world.userData.impact)
  const origin=new T.Vector3()
  function update(s,{own,seat=0,hover,animation:a,time,inspecting}){
    const shooter=own?1-seat:seat,grid=s.shots[shooter]
    const t=a&&a.before.turn===shooter?a.progress:1
    const sinking=grid[s.last]===3,land=sinking?.23:.36
    const cinematic=sinking&&t<1?ease(t,.015,.155)*(1-ease(t,.88,.995)):0
    overlay.visible=!inspecting&&cinematic<.51
    world.userData.gridOpacity.value=inspecting?.15:1-cinematic
    for(const [n,ship] of boats.entries()){
      const parts=s.fleets[1-shooter][n],first=parts[0],last=parts.at(-1),vertical=last-first>=8
      const sunk=grid[first]===3,going=sunk&&parts.includes(s.last)&&t<1
      ship.visible=sunk?going&&(own||t>.17):own
      const hull=world.userData.hulls[n]
      hull.set(0,0,0,0)
      if(!ship.visible)continue
      ship.position.lerpVectors(cells[first],cells[last],.5)
      const list=going?ease(t,.27,.78):0,sink=going?ease(t,.61,.99):0
      const bob=time*1.47+n*1.74
      const half=(parts.length*spacing-.09)*.5
      ship.position.y=-.043+.008*Math.sin(bob)-list*.091-sink*(.63+half*.82)
      ship.rotation.set(.042*Math.sin(bob*1.3)+.83*list,vertical?-pi/2:0,.012*Math.cos(bob)+.74*list,'YXZ')
      const shift=half*list*.55
      hull.set(ship.position.x+(vertical?0:shift),ship.position.z+(vertical?shift:0),
        (vertical?-1:1)*half*(1-.63*list),1-sink)
      if(going&&t>.41&&t<.93){
        for(let i=0;i<63;i++){
          const u=(i/63+time*1.8)%1,angle=i*2.4
          const along=half*(list*1.41-.74)+.27*Math.cos(angle),across=(.14+u*.23)*Math.sin(angle)
          cloud.dot(ship.position.x+(vertical?across:along),.019+u*(1-u)*(.35+.46*Math.sin(i)**2),
            ship.position.z+(vertical?along:across),.029+.079*u,.76,.94,1,(1-u)*(1-sink)*.82)
        }
      }
      if(sink>.01)continue
      for(let stack=0;stack<parts.length-1;stack++){
        const x=-(.113+(stack-(parts.length-2)*.5)*.097)*half*2-.027
        origin.set(x,parts.length===2?.447:.516,0).applyQuaternion(ship.quaternion).add(ship.position)
        for(let j=0;j<12;j++){
          const u=(time*.63+j/12+n*.17)%1
          cloud.dot(origin.x-u*(.48+.06*Math.sin(7*u+n)),origin.y+.31*u+.05*Math.sin(7*u),
            origin.z+.13*u+.023*Math.sin(8*u),.042+u*.132,.077,.097,.118,.42*(1-u)*(1-list))
        }
      }
    }
    for(let i=0;i<64;i++){
      const value=t<land&&i===s.last?0:grid[i]
      mark(i,i===hover&&!a&&!own&&!value?0xffdf75:null,.022)
      status(i,value,own)
    }
    play(cells[s.last],t,land,grid[s.last]>1,sinking)
    cloud.end()
  }
  return {pick,update}
}
