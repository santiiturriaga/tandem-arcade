import * as T from 'three'
import {surface,noise,path} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'
import {pi,tau,sides,range,ease,material,ink,group,box,top,ring,badge,cellGrid,highlights} from './renderKit.js'

function cloth(k,w,d) {
  k.frame(w,d)
  const rand=rng(47)
  const map=surface(1024,1024,(c,n)=>{
    const g=c.createRadialGradient(512,480,30,512,512,710)
    g.addColorStop(0,'#236965')
    g.addColorStop(1,'#0e383a')
    c.fillStyle=g
    c.fillRect(0,0,n,n)
    noise(c,n,n,rand,17,true)
    c.setLineDash([6,6])
    c.strokeStyle='#aad9b275'
    c.lineWidth=2
    c.strokeRect(10,10,1004,1004)
  })
  top(k.root,material(0xffffff,{map,roughness:.97}),0,.004,0,w,d)
  for(const a of sides)for(const b of sides){
    const x=w*.5*a,z=d*.5*b
    ring(k.root,k.gold,x,.016,z,.148,.012)
    ring(k.root,k.gold,x,.016,z,.196,.009)
  }
}

function cardPrint(number){
  const palette=['#1c4473','#b63330','#27638e','#246f5a','#91345d','#88532c',
    '#564798','#c44e28','#00808d','#344475','#a4335c']
  const color=palette[number],gold='#ffc978',ivory='#ffefcf'
  return material(0xffffff,{roughness:.5,transparent:false,alphaTest:.6,map:surface(288,368,(c,w,h)=>{
    c.translate(w/2,h/2)
    function frame(d,col,width){
      c.beginPath()
      c.roundRect(-w/2+d,-h/2+d,w-2*d,h-2*d,Math.max(20-d,6))
      if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
      else{c.fillStyle=col;c.fill()}
    }
    frame(0,ivory)
    frame(9,color,number?4:0)
    frame(17,number?color:gold,2)
    c.textAlign='center'
    c.textBaseline='middle'
    if(number){
      for(const a of sides){
        c.fillStyle=color
        c.font='bold 45px Georgia'
        c.fillText(number,-90*a,-127*a)
        badge(c,90*a,-127*a,19,4,.42,color)
      }
      badge(c,0,0,120,16,.83,color)
      c.beginPath()
      c.arc(0,0,89,0,tau)
      c.strokeStyle=gold
      c.lineWidth=4
      c.stroke()
      c.fillStyle=ivory
      c.font='bold '+(number===10?116:143)+'px Georgia'
      c.fillText(number,0,-2)
    }else{
      for(const i of range(6)){
        const a=i*12
        for(const d of sides){
          path(c,[[-124,(-60-a)*d],[0,(-154+a*.23)*d],[124,(-60-a)*d]],null,'#f8c88589',2)
          path(c,[[-124,(-32+a)*d],[0,(-133+a)*d],[124,(-32+a)*d]],null,'#87ceeb7c',2)
        }
      }
      for(const a of sides)for(const b of sides)badge(c,a*97,b*135,15,4,.37,gold)
      c.beginPath()
      c.arc(0,0,79,0,tau)
      c.fillStyle='#102644'
      c.fill()
      c.strokeStyle=gold
      c.lineWidth=4
      c.stroke()
      // Polished wing insignia on the back of each ticket.
      for(const a of sides){
        for(const i of range(4)) {
          const d=i*11
          path(c,[[a*26,d-14],[a*(113-d),d-33],[a*(106-d),d-24],[a*26,d-6]],gold)
        }
      }
      badge(c,0,0,55,4,.33,ivory)
      badge(c,0,0,30,4,.48,gold,pi/4)
      for(const a of sides)badge(c,0,a*125,22,4,.37,gold)
    }
  })})
}
export function cards(k) {
  const w=1.248,d=1.36
  cloth(k,6.45,5.65)
  const {cells,pick}=cellGrid(5,4,w,d,.04)
  const mark=highlights(k.root,cells,1.165,1.38)
  const paper=material(0xe4bd85),prints=range(11).map(cardPrint)
  const deck=cells.map(p=>{
    const g=group(k.root,p.x,.029,p.z)
    box(g,paper,0,0,0,.971,.034,1.221,.016,true)
    const face=top(g,prints[1],0,.018,0,.981,1.235)
    const back=top(g,prints[0],0,-.018,0,.981,1.235)
    back.rotation.x=pi/2
    const shadow=top(k.root,k.shade,p.x,.011,p.z,1.53,1.92)
    return {g,face,shadow}
  })
  const open=(s,i)=>!!s.matched[i]||s.open.includes(i)
  function update(s,{animation:a,hover}){
    const t=a?.progress??1
    for(const [i,{g,face,shadow}] of deck.entries()){
      const up=open(s,i),flip=a&&up!==open(a.before,i)
      const f=flip?ease(t,up?.2:.03,up?.72:.51):1
      const h=flip?Math.sin(pi*f):0
      face.material=prints[s.board[i]]
      g.rotation.z=pi*(up?1-f:f)
      g.position.y=.027+.566*h+(i===hover&&!up?.046:0)
      g.position.x=cells[i].x+.065*h
      shadow.scale.setScalar(1-.2*h)
      if(flip&&up)k.hands.pose(a.before.turn,g.position.x,g.position.y+.021,g.position.z,
        ease(t,.11,.25)*(1-ease(t,.63,.79)),ease(t,0,.2)*(1-ease(t,.72,1)))
      mark(i,s.matched[i]?(s.matched[i]===1?0x74ffe1:0xffb361):i===hover?0xffffff:
        i===s.selected?0xffc83d:null,.026)
    }
  }
  return {pick,update}
}

export function words(k){
  const step=1.295
  cloth(k,5.35,5.35)
  const {cells,pick}=cellGrid(4,4,step,step,.23)
  const mark=highlights(k.root,cells,1.288)
  const line=ink(0xfcac26)
  const links=range(15).map(()=>box(k.root,line,0,.177,0,.146,.07,1,.03))
  const faces=new Map()
  function letter(value){
    if(!faces.has(value)){
      const map=surface(256,256,c=>{
        c.textAlign='center'
        c.textBaseline='middle'
        c.fillStyle='#fff'
        c.font='bold 182px Georgia'
        c.fillText(value,128,124,204)
        for(const a of sides)for(const b of sides)badge(c,128+a*108,128+b*108,7,4,.44,'#ffffffb8')
      })
      faces.set(value,material(0x352326,{map,transparent:true,depthWrite:false}))
    }
    return faces.get(value)
  }
  const tiles=cells.map((p,i)=>{
    const g=group(k.root,p.x,0,p.z)
    const tile=material(0xffdda5,{map:k.grain,roughness:.43})
    const block=box(g,tile,0,.133,0,1.167,.243,1.167,.09,true)
    const uv=block.geometry.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+i%4)/4,(uv.getY(j)+(i>>2))/4)
    const label=top(g,letter('A'),0,.257,0,1.086)
    top(k.root,k.shade,p.x,.011,p.z,1.74)
    return {g,tile,label}
  })
  function update(s,{animation:a,hover,legal,hint=[]}){
    const t=a?.progress??1
    for(const [i,{g,tile,label}] of tiles.entries()){
      const chosen=s.path.includes(i),on=hover===i&&(legal.includes(i)||i===s.selected)
      const tapped=a&&a.index===i
      const h=tapped?Math.sin(pi*ease(t,.12,.82)):0
      g.position.y=(chosen?.07:on?.047:0)-h*.048
      tile.color.set(chosen?0xffbc3c:hint.includes(i)?0x6bfde2:on?0xfff9d5:0xffe4b7)
      label.material=letter(s.board[i])
      mark(i,hint.includes(i)?0x53ffdf:on?0xffffff:i===s.selected?0xffdd64:null,g.position.y+.27)
      if(tapped)k.hands.pose(a.before.turn,g.position.x,g.position.y+.38,g.position.z+.18,h*.63,
        ease(t,0,.32)*(1-ease(t,.5,.97)))
    }
    for(const [i,link] of links.entries()){
      link.visible=i+1<s.path.length
      if(!link.visible)continue
      const a=cells[s.path[i]],b=cells[s.path[i+1]]
      link.position.lerpVectors(a,b,.5)
      link.position.y=.217
      link.scale.z=a.distanceTo(b)
      link.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
    }
  }
  return {pick,update}
}
