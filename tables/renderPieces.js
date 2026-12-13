import * as T from 'three'
import {makeChess} from './pieces.js'
import {surface,noise,radial} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {pi,sides,range,mix,ease,material,ink,group,mesh,box,top,cylinder,ring,badge,cellGrid,highlights} from './renderKit.js'

const step=.74, size=step*8

function checker(k,code){
  const p=group(k.root),white=code%2,king=code>2
  const base=material(white?0xffdfac:0xb51e29,{roughness:.28})
  const seal=material(white?0x343450:0xffc571)
  const h=king?.26:.146
  const profile=[[0,0],[.25,0],[.28,.009],[.3,.026],[.3,.052],[.286,.061],[.286,h-.054],
    [.301,h-.041],[.299,h-.018],[.283,h],[.238,h],[.229,h-.015],[0,h-.015]]
  mesh(p,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),48),base,0,0,0,true)
  ring(p,k.gold,0,.065,0,.286,.012)
  ring(p,k.gold,0,h-.011,0,.216,.009)
  const stamp=surface(128,128,c=>{
    if(!king)badge(c,64,64,59,5,.45,'#fff')
    else {
      c.fillStyle='white'
      c.beginPath()
      for(const [x,y] of [[8,38],[37,61],[64,20],[91,61],[120,38],[104,87],[24,87]])c.lineTo(x,y)
      c.fill()
      c.fillRect(24,95,80,10)
    }
  })
  seal.map=stamp
  seal.alphaTest=.35
  top(p,seal,0,h-.013,0,.359)
  return p
}

function parquet(k,chess) {
  const rand=rng(466)
  k.frame(size,size)
  k.coords(step)
  const map=surface(1280,1280,(c,w)=>{
    const d=w/8
    c.fillStyle='#291920'
    c.fillRect(0,0,w,w)
    for(const i of range(64)){
      const x=i%8,y=i>>3,dark=(x+y)%2
      c.save()
      c.translate((x+.5)*d,(y+.5)*d)
      c.rotate((i%4)*pi/2)
      const palette=chess ? ['#ffe1a2','#175965']:['#ecc58b','#59312a']
      c.fillStyle=palette[dark]
      c.fillRect(-d/2+1,-d/2+1,d-2,d-2)
      c.globalCompositeOperation='multiply'
      c.globalAlpha=chess?.41:.76
      c.drawImage(k.grain.image,rand()*900,rand()*600,450,325,-d/2,-d/2,d,d)
      c.globalCompositeOperation='source-over'
      c.globalAlpha=1
      c.strokeStyle=dark?'#f6d59946':'#fff5d1a1'
      c.lineWidth=1.5
      c.strokeRect(-d/2+2,-d/2+2,d-4,d-4)
      if(chess)for(const a of sides)for(const b of sides)
        badge(c,68*a,68*b,5,4,.62,dark?'#dfb372a6':'#8f4d2661')
      c.restore()
    }
    noise(c,w,w,rand,chess?12:6)
  })
  top(k.root,material(0xffffff,{map,roughness:.45}),0,.004,0,size)
  for(const side of sides) {
    const x=side*3.86
    box(k.root,k.rim,x,-.103,0,1.08,.128,5.64,.056,true)
    box(k.root,k.gold,x,-.048,0,1,.028,5.52,.013)
    box(k.root,k.enamel,x,-.047,0,.969,.044,5.47,.02)
    box(k.root,k.gold,x,-.024,0,.011,.007,4.55)
    for(const j of sides) {
      const z=j*2.49
      ring(k.root,k.gold,x,-.019,z,.135,.012)
      box(k.root,k.gold,x,-.018,z,.132,.012,.132).rotation.y=pi/4
    }
  }
}

function dustTrail(root){
  const grain=surface(64,64,c=>radial(c,32,32,32,[[0,'#fff'],[.4,'#ffffff99'],[1,'#ffffff00']]))
  const material=new T.PointsMaterial({size:.14,map:grain,transparent:true,depthWrite:false,opacity:.45,color:0xffbf70})
  const geo=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(56*3),3)
  geo.setAttribute('position',dots)
  const puffs=new T.Points(geo,material)
  puffs.frustumCulled=false
  root.add(puffs)
  return (from,to,t,clash)=>{
    puffs.visible=!!from&&t>.1&&t<.98
    if(!puffs.visible)return
    material.opacity=.43*Math.sin(t*pi)
    for(let i=0;i<56;i++){
      const f=(i*.381966)%1,age=(t*2.45+f)%1
      const scatter=(.03+.16*age)*(clash?1.54:1)
      const u=ease(t-.18*age,.08,clash?.66:.87)
      dots.setXYZ(i,mix(from.x,to.x,u)+scatter*Math.sin(i*7),.007+age*(.064+.145*f),
        mix(from.z,to.z,u)+scatter*Math.cos(i*6.7))
    }
    dots.needsUpdate=true
  }
}

// A soft ambient footprint and tighter contacts share one decal. The tiny
// soles and hooves are narrower than the sun's filtered shadow map.
function footprint(role){
  const horse=role==='N',rook=role==='R'
  const map=surface(192,192,(c,w)=>{
    c.translate(w/2,w/2)
    c.scale(w/820,w/820)
    const patch=(x,z,rx,rz,alpha)=>{
      c.save()
      c.translate(x,z)
      c.scale(rx,rz)
      c.globalAlpha=alpha
      radial(c,0,0,1,[[0,'#fff'],[.34,'#ffffffb0'],[1,'#ffffff00']])
      c.restore()
    }
    if(rook){
      c.shadowColor='white'
      c.shadowBlur=9
      c.fillStyle='white'
      c.fillRect(-181,-181,362,362)
      return
    }
    patch(0,0,horse?203:161,horse?360:190,.53)
    for(const s of sides){
      if(horse){
        for(const front of sides){
          const x=s*(front>0?46:48),z=(front>0?138:-191)+s*front*14
          patch(x,z,68,76,.63)
          patch(x,z,34,43,1)
        }
      }else{
        patch(46*s,34*s+21,49,81,.75)
        patch(46*s,34*s+21,24,55,1)
      }
    }
  })
  return ink(0x201415,{transparent:true,depthWrite:false,map,opacity:.91})
}

export function pieceGame(k){
  const {root,hands}=k, chess=k.id==='chess'
  const {cells,pick}=cellGrid(8,8,step)
  const mark=highlights(root,cells,step)
  if(!chess)parquet(k,false)
  const shade=chess?ink(0x382018,{transparent:true,opacity:.5,depthWrite:false,
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#fff'],[.32,'#ffffffcc'],[1,'#ffffff00']]))}):k.shade
  const sand=chess?dustTrail(root):null
  const legalMat=ink(0x60ffe7),outline=ink(0x10373d)
  const dots=range(32).map(()=>{
    const g=group(root)
    cylinder(g,outline,0,0,0,.105,.009)
    cylinder(g,legalMat,0,.008,0,.078,.01)
    return g
  })
  const pools=new Map(),targets=[]
  const contacts=new Map()
  const glint=ink(0xffdb76)
  const sparks=range(14).map(()=>mesh(root,new T.OctahedronGeometry(.054),glint))
  const sideOf=code=>chess ? +(code[0]==='b') : (code-1)%2
  // Identical pieces share the same design even across captures and rematches.
  function take(code,pos,scale=1,i=-1){
    if(!pools.has(code))pools.set(code,{items:[],count:0})
    const pool=pools.get(code)
    const n=pool.count++
    if(n===pool.items.length){
      const obj=chess?makeChess(code):checker(k,code)
      root.add(obj)
      const role=chess?code[1]:null
      if(chess&&!contacts.has(role))contacts.set(role,footprint(role))
      const shadow=top(root,shade,0,0,0,chess?.82:.88)
      pool.items.push({obj,shadow})
    }
    const {obj,shadow}=pool.items[n]
    obj.visible=true
    obj.position.copy(pos)
    obj.rotation.set(0,chess&&code[0]==='w'?pi:0,0)
    obj.scale.setScalar(scale)
    shadow.visible=pos.y<.65
    shadow.scale.setScalar(scale*(obj.userData.footprintScale??1))
    if(chess){
      shadow.material=pos.y>.025?shade:contacts.get(code[1])
      shadow.rotation.z=obj.rotation.y
      obj.userData.contact=shadow
    }
    shadow.position.set(pos.x,Math.abs(pos.x)>3.35?-.018:chess?.001:.01,pos.z)
    if(i>=0) {
      obj.userData.cell=i
      targets.push(obj)
    }
    return obj
  }

  function update(s,o){
    const {animation:a,hover,legal,drag,point}=o
    const b=a?.before,t=a?.progress??1
    const from=b?.selected,to=s.last
    const moving=from>=0&&to>=0&&from!==to&&b.board[from]&&!s.board[from]&&s.board[to]
    const placed=moving&&a.placed===true
    const duel=moving&&!placed&&chess&&s.captured.length>b.captured.length
    const axis=moving?cells[to].clone().sub(cells[from]).normalize():null
    sand?.(moving&&!placed?cells[from]:null,moving?cells[to]:null,t,duel)
    const castle=moving&&chess&&b.board[from][1]==='K'&&Math.abs(to-from)===2
    const rookTo=castle?(from+to)/2:-1
    const rookFrom=castle?(from>>3)*8+(from<to?7:0):-1
    for(const p of pools.values())p.count=0
    targets.length=0
    let d=0
    for(const [i,cell] of cells.entries()){
      const code=s.board[i],selected=s.selected===i,can=legal.includes(i)
      const dest=s.selected>=0&&can
      mark(i,i===hover&&can?0xffffff:selected?0xffc63c:dest?(code?0xff6041:0x60ffe7):
        i===to&&s.moves>0?0xf6d68a:null)
      if(dest&&!code&&d<dots.length) {
        const dot=dots[d++]
        dot.position.set(cell.x,.022,cell.z)
        dot.visible=true
      }
      if(!code)continue
      const p=cell.clone()
      p.y=chess?.0004:.005
      let display=code
      const held=drag===i&&point
      if(held){
        p.copy(point)
        p.y=.4
        p.x=T.MathUtils.clamp(p.x,-3.4,3.4)
        p.z=T.MathUtils.clamp(p.z,-3.4,3.4)
      }else if(placed&&i===to){
        // Continue from the last drag pose. Keep castling's rook and captures
        // independent of the moving piece so they still leave their squares.
        const drop=a.dropPoint, settle=ease(t,0,.64)
        if(drop){
          p.x=mix(T.MathUtils.clamp(drop.x,-3.4,3.4),cell.x,settle)
          p.z=mix(T.MathUtils.clamp(drop.z,-3.4,3.4),cell.z,settle)
        }
        p.y=mix(.4,p.y,settle)
        if(t<.59)display=b.board[from]
      }else if(moving&&i===to){
        const v=chess?ease(t,.09,.87):ease(t,.22,.77)
        p.lerpVectors(cells[from],cell,v)
        p.y=chess?.0004:.005+.52*Math.sin(pi*ease(t,.18,.82))
        if(duel){
          const u=ease(t,.06,.46),strike=ease(t,.52,.84)
          p.lerpVectors(cells[from],cell,u).addScaledVector(axis,-.52*u*(1-strike))
        }
        if(chess&&code[1]==='N')p.y+=.23*Math.sin(pi*(duel?ease(t,.11,.39):ease(t,.22,.73)))
        if(v<.84)display=b.board[from]
      }else if(i===rookTo){
        p.lerpVectors(cells[rookFrom],cell,ease(t,.45,.92))
        p.y=.005+.32*Math.sin(pi*ease(t,.45,.92))
      }else if(!chess&&(selected||i===hover&&can))p.y+=selected?.074:.035
      if(held||moving&&i===to&&(!chess||placed)){
        const h=chess?({K:.55,Q:.53,N:.44,P:.38,R:.41,B:.46})[display[1]]:display>2?.196:.1
        const reach=held?1:placed?1-ease(t,.64,1):ease(t,0,.206)*(1-ease(t,.786,1))
        const grip=held?1:placed?1-ease(t,.48,.78):ease(t,.105,.24)*(1-ease(t,.74,.87))
        hands.pose(sideOf(display),p.x,p.y+h,p.z,grip,reach)
      }
      const piece=take(display,p,1,held?-1:i)
      if(chess){
        if(code[1]==='N')piece.rotation.y+=Math.sign(p.x)*(code[0]==='w'?1:-1)*.105
        const going=moving&&!placed&&i===to
        const stride=going?ease(t,.04,.18)*(1-ease(t,.74,.94)):0
        const rear=going&&duel?Math.sin(pi*ease(t,.31,.61)):0
        const phase=o.time>0?o.time+i*1.731:0
        const yaw=piece.rotation.y
        if(going){
          const angle=Math.atan2(axis.x,axis.z)-yaw
          piece.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*stride
          if(duel&&code[1]!=='N'){
            piece.rotation.x=-.14*rear+.17*Math.sin(pi*ease(t,.55,.79))
          }
        }
        piece.userData.pose?.(phase,stride,rear)
        const contact=piece.userData.contact
        contact.rotation.z=piece.rotation.y
        if(stride>.1)contact.material=shade
      }
    }
    while(d<dots.length)dots[d++].visible=false
    for(const [i,spark] of sparks.entries()){
      spark.visible=!!duel&&t>.523&&t<.881
      if(!spark.visible)continue
      const u=ease(t,.523,.881),r=(.3+i%4*.21)*u,ang=i*2.4
      spark.position.copy(cells[to])
      spark.position.x+=Math.cos(ang)*r
      spark.position.z+=Math.sin(ang)*r
      spark.position.y=.249+Math.sin(pi*u)*(.38+i%5*.15)
      spark.scale.set(1-u,2*(1-u),1-u)
      spark.rotation.z=ang-u*2
    }
    const counts=[0,0]
    for(const [j,code] of (s.captured||[]).entries()){
      const side=sideOf(code),sign=side?1:-1,n=counts[side]++
      const p=new T.Vector3(sign*(3.63+.455*(n%2)),-.024,sign*(1.94-.553*(n>>1)))
      let scale=.702,tilt=0
      if(moving&&j>=(b.captured?.length??0)){
        const origin=b.board[to]?to:b.board.findIndex((v,i)=>v===code&&!s.board[i]&&i!==from)
        if(origin>=0){
          const v=placed?ease(t,0,.83):duel?ease(t,.527,.965):ease(t,.275,.85)
          p.lerp(cells[origin],1-v)
          p.y+=(duel?.25:.812)*Math.sin(pi*v)+.005
          scale=mix(1,scale,v)
          if(duel)tilt=Math.sin(pi*ease(t,.521,.926))*1.23
        }
      }
      const piece=take(code,p,scale)
      piece.userData.pose?.(o.time,0,0)
      if(tilt)piece.rotateOnWorldAxis(new T.Vector3(axis.z,0,-axis.x),tilt)
    }
    for(const {count,items} of pools.values())for(let i=count;i<items.length;i++)
      items[i].obj.visible=items[i].shadow.visible=false
  }
  function select(ray,raycaster){
    const i=pick(ray)
    const hit=raycaster.intersectObjects(targets,true)[0]
    if(!hit)return i
    let obj=hit.object
    while(obj&&obj.userData.cell==null)obj=obj.parent
    return obj?.userData.cell??i
  }
  return {update,pick:select}
}
