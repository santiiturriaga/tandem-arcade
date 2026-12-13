import * as T from 'three'
import {projector} from './projector.js'
import {Batch,group,PI,TAU,sin,cos,gold,edge,oxide,chrome,black,jade,ivory,
  turn,casework,plate,finish,grasp,cameraGrip} from './gearKit.js'

function bolt(b,x,y,z,r=1.5){
  turn(b,x,y,[[z,r,oxide],[z+.6,r,chrome],[z+1,r*.7,edge],[z+1,0,gold]],12)
  b.cord([[x-.6*r,y-.25*r,z+1],[x+.6*r,y+.25*r,z+1]],r*.15,black,4,1)
}

function inspection(root,metal,leather){
  const b=new Batch(),g=new Batch(),glass=new Batch()
  grasp(g,b)
  // Cell casing, oxidised butt cap, concentric focus stop and flared hood.
  turn(b,0,0,[[-71,18,black],[-67,22,edge],[-64,22,gold],[-63,21,oxide],[-60,21,oxide],
    [-59,21,edge],[-56,21,gold],[-55,20,jade],[37,20,jade],[38,21,oxide],[39,22,edge],
    [43,22,gold],[44,21,oxide],[46,21,gold],[47,19,edge],[47,17,oxide],[47,0,jade]])
  turn(b,0,0,[[47,15,oxide],[47.8,15,gold],[47.8,13,oxide],[47.9,0,jade]],40)
  bolt(b,0,0,48,3.6)
  turn(b,0,0,[[-85,32,black],[-83,34,gold],[-82,35,edge],[-79,35,gold],
    [-78,34,oxide],[-77,32,gold],[-76,30,edge],[-71,26,gold],[-69,22,oxide],
    [-67,22,edge],[-67,19,gold]],64)
  turn(b,0,0,[[-86,33,oxide],[-85,35,edge],[-81,35,gold,1],[-80,34,oxide]],128,false,64)
  const lens=group(root),ring=new Batch()
  turn(ring,0,0,[[-119,0,black],[-119,35,black],[-120,37,edge],[-119,39,gold],
    [-117,40,edge],[-114,40,gold],[-113,39,oxide],[-112,39,jade],[-107,39,jade],
    [-106,39,oxide],[-105,40,edge],[-103,40,gold],[-102,39,oxide],[-101,38,oxide],
    [-97,38,gold],[-96,39,edge],[-87,38,gold],[-86,36,oxide],[-85,30,oxide]],72)
  turn(ring,0,0,[[-96,38,gold],[-95,39.7,edge,1.5],[-88,39,gold,1.5],[-87,38,oxide]],144,false,72)
  for(let i=0;i<48;i++){
    const a=i*TAU/48
    ring.cord([[39*cos(a),39*sin(a),-111.8],[39*cos(a),39*sin(a),i%4?-110:-107.4]],i%4?.38:.66,ivory,4,1)
  }
  turn(glass,0,0,[[-103,38,ivory],[-102,39.6,'#fff'],[-98.4,39.45,'#fff'],[-97,38,ivory]],64)
  const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  glass.mesh(lens,lit);ring.mesh(lens,metal)
  // Metal thumb slide on a ceramic channel tipped towards the thumb.
  const track=group(root,0,0,-38)
  track.rotation.z=.54
  const channel=new Batch(),slider=new Batch()
  casework(channel,0,19,0,21,9,38,3,oxide)
  casework(channel,0,21,0,20,7,37,3,gold)
  casework(channel,0,24,0,17,3,33,1.2,black)
  casework(channel,0,25,4,10,2,20,.8,oxide)
  casework(slider,0,27,0,15,5,10,2,edge)
  casework(slider,0,28,0,14,5,9,2,'#77332a')
  for(let j=-3;j<=3;j+=2)slider.cord([[-6.5,30.3,j],[6.5,30.3,j]],.63,gold,6,1)
  const uv=plate(track,0,25.75,-9,14,10,c=>{
    c.fillStyle='#141017';c.fillRect(-7,-5,14,10)
    c.fillStyle=ivory;c.font='bold 7px Georgia';c.fillText('UV',0,.38)
  })
  uv.rotation.x=-PI/2
  const switcher=slider.mesh(track,metal)
  channel.mesh(track,metal)
  // The shoulder has a row of focus detents, each cut independently.
  for(let j=0;j<24;j++){
    const a=TAU*j/24
    b.cord([[31*cos(a),31*sin(a),-76.5],[23*cos(a),23*sin(a),-68.5]],.81,gold,5,2)
  }
  b.mesh(root,metal);g.mesh(root,leather)
  return (on,focus)=>{
    lens.rotation.z=focus*.42
    switcher.position.z=on?1:9
    lit.color.set(on?0xa16cff:0xffcf7d)
    uv.material.emissive.set(on?0x513891:0x000000)
  }
}

function voltmeter(root,m){
  // Clip-on moving-coil meter on the engineer's camera, dial facing left.
  const gauge=plate(root,-66.2,11,0,33,31,c=>{
    c.fillStyle=gold;c.fillRect(-17,-16,34,32)
    c.fillStyle='#252627';c.fillRect(-15,-14,30,28)
    c.fillStyle=ivory;c.fillRect(-13,-12,26,19)
    for(let i=-5;i<=5;i++){
      c.save();c.translate(0,5);c.rotate(i*.17)
      c.fillStyle=i>3?'#b53424':black
      c.fillRect(-.56,-15,1.12,i%2?3.9:2.2)
      c.restore()
    }
    c.font='bold 7px Georgia';c.fillStyle=black;c.fillText('V',0,.4)
    c.strokeStyle='#a8200d';c.lineWidth=1.2;c.beginPath();c.moveTo(0,6);c.lineTo(-6,-7);c.stroke()
    for(const x of [-9,9]){
      c.beginPath();c.arc(x,10,2.2,0,TAU);c.fillStyle=x<0?'#d74724':chrome;c.fill()
    }
  })
  gauge.rotation.y=-PI/2
  casework(m,-65,11,0,2,32,32,1,oxide)
  for(const s of [-1,1])m.cord([[-66,1,s*9],[-69,-1,s*9],[-69,-18,s*8],[-67,-24,s*4],[-65,-26,s*4]],1.25,s<0?'#a63422':black,6,12)
}

function press(root,metal,leather){
  const m=new Batch(),b=new Batch(),knob=new Batch()
  cameraGrip(b,m)
  // Film holder with rolled nickel edges, leatherette door and brass rails.
  casework(m,0,0,0,128,87,58,7,black,2)
  casework(m,0,0,1,129,89,46,7,chrome,2)
  casework(b,0,0,-1,130,82,43,7,'#232524',2)
  voltmeter(root,m)
  casework(m,0,0,26,126,85,9,6,gold,1.4)
  casework(m,0,0,29,122,81,6,5,black)
  casework(b,0,0,31,111,73,5,3,'#292621')
  casework(m,0,2,34,99,59,2.5,3,oxide)
  casework(m,0,2,35,97,57,2,3,gold)
  casework(b,0,2,36,95,55,2,3,'#1c2223')
  for(const s of [-1,1]){
    for(const y of [-36,36])bolt(m,s*56,y,32,2.1)
    for(let j=0;j<3;j++)casework(m,s*(36+j),-4+j*2.6,37.2,19-j*2,.92,1,.38,gold)
    casework(m,s*54,1,34,4,46,3,1,chrome)
    for(const y of [-17,16])casework(m,s*54,y,35,5,6,4,1,oxide)
  }
  // Ruby frame counter and hand-lettered maker's plate.
  turn(m,0,-5,[[37,13,black],[38,12,oxide],[39,12,edge],[39,10,gold],[39,9,black],
    [39,8,'#731d17'],[39,0,'#310c10']],40)
  plate(root,0,-5,39.18,11,10,c=>{
    c.fillStyle='#641211';c.fillRect(-6,-5,12,10)
    c.fillStyle='#ffb27a';c.font='bold 9px Georgia';c.fillText('7',0,.5)
  })
  m.cord([[-6,-5,39.23,.4],[-5,-1,39.3],[-2,1.2,39.3,.1]],.6,'#ffd699',5,8)
  casework(m,0,19,37.1,58,14,2,2,gold)
  plate(root,0,19,38.2,55,11,c=>{
    c.fillStyle='#142121';c.fillRect(-28,-6,56,12)
    c.fillStyle=edge;c.font='bold 7.3px Georgia';c.fillText('A U R O R A',0,.3)
  })
  // Telescoping objective and black accordion folds in front of the box.
  for(let j=0;j<5;j++){
    const z=-31-j*7
    casework(b,0,-1,z,82-j*4,70-j*3,9,5,'#322c2b',4)
  }
  casework(m,0,-1,-64,67,62,6,6,chrome)
  // Nickel folding bed and struts on the exposed left face.
  casework(m,0,-37,-65,95,6,81,2,chrome)
  for(const s of [-1,1]){
    m.cord([[s*56,13,-26],[s*51,-32,-81]],2,chrome,6,1)
    m.cord([[s*49,-33,-31],[s*53,2,-66]],1.7,chrome,6,1)
    m.gem(s*53,-11,-54,3.1,3.1,3.1,gold)
  }
  turn(m,0,-1,[[-118,0,jade],[-118,25,black],[-117,27,edge],[-110,27,gold],[-109,24,black],[-101,24,black],[-100,26,chrome],[-92,27,gold],
    [-91,25,black],[-80,24,black],[-78,28,chrome],[-74,28,black],[-73,30,edge],
    [-68,30,gold],[-67,24,oxide]],56)
  // Roof viewfinder with glass eyepiece, glints and protective rubber lip.
  casework(m,-12,48,4,48,17,43,4,chrome,1.5)
  casework(m,-12,55,5,37,23,44,5,chrome,1.4)
  casework(m,-12,55,28,33,22,6,5,black,1.5)
  casework(m,-12,55,31,27,17,3,4,gold)
  casework(m,-12,55,32,25,15,3,4,black)
  const finder=plate(root,-12,55,33.65,21,11,c=>{
    const glass=c.createLinearGradient(-6,-6,-2,6)
    for(const [p,col] of [[0,'#8cacbb'],[.12,'#376279'],[.66,'#051525'],[1,'#39696b']])glass.addColorStop(p,col)
    c.fillStyle=glass;c.fillRect(-11,-6,22,12)
    c.strokeStyle='#d2faff';c.lineWidth=.6;c.beginPath();c.moveTo(-8,-1.5);c.lineTo(-6,-4);c.lineTo(-3,-4);c.stroke()
  })
  // Milled film advance, smaller release plunger and top exposure dial.
  for(const [x,z,r] of [[-47,4,12],[42,4,14],[18,-8,7]]){
    turn(m,x,z,[[43,r-2,black],[47,r-2,oxide],[48,r,chrome],[49,r,chrome,.7],
      [54,r,chrome,.7],[55,r-1,chrome],[55,r-2,black],[55.6,r-3,black],[56,0,jade]],64,true,32)
    for(let i=0;i<12;i++){
      const a=TAU*i/12
      m.cord([[x+(r-3)*sin(a),56,z+(r-3)*cos(a)],[x+(r-5)*sin(a),56,z+(r-5)*cos(a)]],.45,ivory,4,1)
    }
    turn(m,x,z,[[55,r*.34,oxide],[57,r*.34,gold],[57,0,edge]],16,true)
  }
  turn(knob,23,17,[[44,6,black],[53,6,gold],[54,8,chrome],[58,8,chrome],[59,7,'#ab1710'],[60,6,'#ff4223'],[60,0,'#be1611']],28,true)
  const shutter=knob.mesh(root,metal)

  // The spun flash reflector faces the scene. Its ribs converge around a
  // Bakelite socket on the back, with a coiled lead running to the body.
  const x=61,y=92
  turn(m,x,-8,[[0,10,black],[44,10,chrome],[46,9,black],[61,9,black],[62,9,gold],
    [64,8,chrome],[88,7,chrome],[90,0,chrome]],24,true)
  turn(m,x,y,[[-33,0,chrome],[-47,38,chrome],[-50,42,edge],[-49,43,chrome],[-46,43,chrome],
    [-45,42,black],[-44,42,chrome],[-37,39,chrome,1.1],[-28,33,chrome,1.3],[-21,23,chrome,.9],
    [-17,12,chrome],[-16,11,oxide],[-16,0,black]],96,false,16)
  turn(m,x,y,[[-17,13,edge],[-14,13,gold],[-13,11,black],[0,11,black],[1,12,chrome],
    [4,12,chrome],[5,10,black],[6,8,jade],[6,0,black]],32)
  bolt(m,x,y,6,4)
  m.cord([[58,85,0],[50,74,10],[38,69,11],[27,67,4],[20,52,5],[10,49,8]],1.5,black,7,22)
  m.mesh(root,metal);b.mesh(root,leather)
  return (on,flash)=>{
    shutter.position.y=-flash*5
    finder.material.emissive.set(on?0x16454c:0x000000)
    finder.material.emissiveIntensity=.53+flash*6
  }
}

export function makeGear(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,16/9,20,1200)
  const lamp=group(scene),box=group(scene),reels=group(scene),metal=finish(true),leather=finish(false)
  const aim=inspection(lamp,metal,leather),shoot=press(box,metal,leather)
  const project=projector(reels,metal,leather,bolt)
  const key=new T.DirectionalLight(0xffdeb0,1.52),rim=new T.DirectionalLight(0xb0dcff,1.77)
  key.position.set(-.8,1,.4);rim.position.set(.35,.8,-.9)
  scene.add(key,rim,new T.HemisphereLight(0xcde4ee,0x974f3b,.96))
  function pose(tool,p,t,aspect,on,focus=0,flash=0,reduced=false){
    lamp.visible=tool===0;box.visible=tool===1;reels.visible=tool===2
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    const item=lamp.visible?lamp:reels.visible?reels:box
    const split=Math.min(1,Math.max(0,(1.64-aspect)/.75)),k=.89-.345*split
    const walk=p.moving&&!reduced?1-.7*focus:0
    const sway=sin(p.step)*walk,up=cos(p.step*2)*walk,idle=reduced?0:sin(t*1.54)
    const pulse=reels.visible?p.pulse||0:0
    const snap=reduced||reels.visible?0:flash
    const half=535*Math.tan(camera.fov*PI/360)
    const right=(tool?97:80)+focus*(tool?15:8)-split*(tool?4:0)
    item.scale.setScalar(k)
    item.position.set(half*aspect-k*(right-3.6*sway),-half+k*((tool?34:44+split*17)+1.6*idle+2.6*up+focus*21+snap*4),-535+snap*7)
    item.rotation.set((tool?.1:.19)+.012*idle-.019*up+.067*snap,
      (tool?.32:.43)-.17*focus+.027*sway,(tool?-.076:.025)+.024*sway+.012*idle,'YXZ')
    key.color.set(!tool&&on?0xaaa0ff:0xffdeb0)
    rim.color.set(reels.visible?0x72ffeb:0xb0dcff)
    key.intensity=1.24+snap*3.8
    rim.intensity=1.56+snap*3+(reduced?0:1.8*pulse)
    if(reels.visible)project(t,pulse,focus,reduced)
    else if(tool)shoot(on,flash)
    else aim(on,focus)
  }
  pose(0,{step:0},0,16/9,false)
  return {scene,camera,pose}
}
