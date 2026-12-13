import * as T from 'three'
import {surface,noise} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {pi,sides,range,ease,material,ink,group,mesh,box,top,cylinder,cellGrid,highlights} from './renderKit.js'

const step=.74

function board(k){
  k.frame(8*step,8*step)
  k.coords(step)
  const map=surface(1280,1280,(c,w)=>{
    c.fillStyle='#062d32'
    c.fillRect(0,0,w,w)
    for(const i of range(64)){
      const x=i%8*160,y=(i>>3)*160
      const g=c.createLinearGradient(x,y,x+60,y+160)
      g.addColorStop(0,'#258a78')
      g.addColorStop(1,'#14685e')
      c.fillStyle=g
      c.fillRect(x+2,y+2,156,156)
      c.strokeStyle='#8edec783'
      c.strokeRect(x+4,y+4,152,152)
    }
    c.globalCompositeOperation='multiply'
    c.globalAlpha=.35
    c.drawImage(k.grain.image,0,0,w,w)
    c.globalAlpha=1
    c.globalCompositeOperation='source-over'
    for(const x of [320,960])for(const y of [320,960]){
      c.beginPath()
      c.arc(x,y,10,0,2*pi)
      c.fillStyle='#082d32'
      c.fill()
      c.strokeStyle='#e4c78a'
      c.lineWidth=2
      c.stroke()
    }
    noise(c,w,w,rng(961),10)
  })
  top(k.root,material(0xffffff,{map}),0,.005,0,8*step)

  // A matching pair of inlaid rails, each cut with six curling waves.
  const waves=surface(240,1440,(c,w,h)=>{
    c.fillStyle='#0b3646'
    c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=240){
      for(let j=0;j<4;j++){
        c.beginPath()
        c.moveTo(24+j*13,y+240)
        c.bezierCurveTo(24+j*13,y+120,207-j*9,y+165,180-j*10,y+62)
        c.bezierCurveTo(147-j*8,y+14,93,y+63,119,y+87)
        c.strokeStyle=j?'#51b1ad':'#ffd089'
        c.lineWidth=j?4:7
        c.stroke()
      }
      for(let j=0;j<3;j++){
        c.beginPath()
        c.arc(60+j*15,y+65-j*15,7-j,0,2*pi)
        c.fillStyle='#ffd89b'
        c.fill()
      }
    }
  })
  const inlay=material(0xffffff,{map:waves,roughness:.35})
  for(const side of sides){
    const x=3.87*side
    box(k.root,k.rim,x,-.105,0,1.03,.12,5.94,.05,true)
    box(k.root,k.gold,x,-.04,0,.965,.025,5.83,.012)
    const rail=top(k.root,inlay,x,-.025,0,.916,5.77)
    if(side>0)rail.rotateZ(pi)
  }
}

export function reversi(k){
  const {root,hands}=k,{cells,pick}=cellGrid(8,8,step)
  board(k)
  const mark=highlights(root,cells,step)
  const black=material(0x101421,{roughness:.29}),white=material(0xfff6dc,{roughness:.34})
  const bronze=material(0xd69950,{roughness:.26,metalness:.47})
  const profile=[[.302,.019],[.302,.038],[.295,.05],[.277,.058],[.244,.058],
    [.24,.052],[.231,.052],[.226,.058],[0,.058]]
  const face=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48)
  const band=new T.CylinderGeometry(.304,.304,.042,48)
  const dot=ink(0x92ffdc),edge=ink(0x063841)
  const slots=cells.map(({x,z})=>{
    const disc=group(root,x,.065,z)
    mesh(disc,band,bronze,0,0,0,true)
    mesh(disc,face,black,0,0,0,true)
    mesh(disc,face,white,0,0,0,true).rotation.x=pi
    const shadow=top(root,k.shade,x,.011,z,.87)
    const hint=group(root,x,.015,z)
    cylinder(hint,edge,0,0,0,.101,.008)
    cylinder(hint,dot,0,.006,0,.072,.008)
    return {disc,shadow,hint}
  })
  function update(s,{animation,hover,legal}){
    const t=animation?.progress??1,before=animation?.before
    for(const [i,{disc,shadow,hint}] of slots.entries()){
      const code=s.board[i],last=i===s.last
      hint.visible=t>.9&&legal.includes(i)
      mark(i,hint.visible&&hover===i?0xffffff:last?0xffd672:null)
      disc.visible=shadow.visible=!!code
      if(!code)continue
      const p=disc.position
      p.copy(cells[i])
      p.y=.065
      disc.rotation.set(code===1?0:pi,0,0)
      if(before&&last){
        const side=code-1,carry=1-ease(t,.01,.46)
        p.x+=(3.82*(side?-1:1)-p.x)*carry
        p.z+=((side?-2:2)-p.z)*carry
        p.y+=.49*carry+.32*Math.sin(pi*carry)
        hands.pose(side,p.x,p.y+.025,p.z,1-ease(t,.43,.56),1-ease(t,.47,.72))
      }else if(before&&before.board[i]&&before.board[i]!==code){
        const dx=i%8-s.last%8,dz=(i>>3)-(s.last>>3)
        const delay=.46+.042*(Math.max(Math.abs(dx),Math.abs(dz))-1)
        const u=ease(t,delay,delay+.32)
        p.y+=.35*Math.sin(pi*u)
        disc.rotateOnWorldAxis(new T.Vector3(dz,0,-dx).normalize(),(u-1)*pi)
      }
      shadow.position.set(p.x,.011,p.z)
      shadow.scale.setScalar(1-.55*p.y)
    }
  }
  return {update,pick}
}
