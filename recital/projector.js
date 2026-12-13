import * as T from 'three'
import {Batch,TAU,sin,cos,gold,edge,oxide,black,jade,
  turn,casework,plate,cameraGrip} from './gearKit.js'

const enamel='#133033',copper='#b86d38',light='#81ffed',teal='#138882'
const span=36,height=84

// The two flanges carry a strip of film between them. Its sprocket holes
// run along both edges and the luminous backing shows through the spokes.
function spool(){
  const b=new Batch()
  turn(b,0,0,[[-11,0,black],[-11,31,oxide],[-10,33,edge],[-8,33,gold],[-7,29,oxide],
    [-7,28,black],[7,28,jade],[7,29,oxide],[7,32,gold],[8,33,edge],[10,33,gold],
    [11,32,edge],[11,29,gold],[10,28,oxide],[8,28,oxide]],60)
  for(let i=0;i<40;i++){
    const a=i*TAU/40
    for(const z of [-5,5])b.grid(2,1,(u,v)=>[
      28.1*cos(a+.092*u),28.1*sin(a+.092*u),z+2.1*v-1,gold])
    if(i%4===0)b.cord([[28*cos(a),28*sin(a),-4],[28*cos(a),28*sin(a),4]],.46,copper,4,1)
  }
  turn(b,0,0,[[6,9,oxide],[10,11,gold],[11,10,edge],[11,8,gold],[12,7,black],
    [13,6,oxide],[14,5,edge],[14,0,gold]],30)
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    // The width flares out at both the hub and the rim.
    const cross=[[8,5.7],[13,4],[22,3.2],[26,4.2],[29,7]]
    b.grid(6,cross.length-1,(u,v,k,j)=>{
      const [r,w]=cross[j],d=[-w,-w,-w+.9,0,w-.9,w,w][k]
      return [r*cos(a)-d*sin(a),r*sin(a)+d*cos(a),[7,10,11,11.2,11,10,7][k],
        [oxide,copper,edge,gold,gold,copper,oxide][k]]
    })
    b.gem(30*cos(a),30*sin(a),10.9,1.15,1.15,.7,oxide)
  }
  turn(b,0,0,[[14,3.4,oxide],[14.5,2.8,oxide],[14.5,0,black]],5)
  return b
}

function etching(c){
  c.fillStyle=enamel;c.fillRect(-52,-32,104,64)
  c.strokeStyle='#c09254';c.lineWidth=.75
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(0,-30);c.lineTo(41,-30);c.lineTo(49,-22)
    c.lineTo(49,22);c.lineTo(41,30);c.lineTo(0,30);c.stroke()
    for(const y of [-1,1]){
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(5,6*y);c.lineTo(45-j*4,y*(6+j*4));c.stroke()
      }
      c.beginPath();c.moveTo(19,y*27);c.lineTo(36,y*27);c.lineTo(27,y*20);c.stroke()
    }
    c.fillStyle='#ffda8a'
    c.beginPath();c.moveTo(29,0);c.lineTo(39,1.5);c.lineTo(46,0);c.lineTo(39,-1.5);c.fill()
    c.restore()
  }
}

// Additive, depth-tested aureoles, batched into a single draw. The flares
// behind the objective are occluded by the rim nearest the photographer.
function radiance(root){
  const b=new Batch(),canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'),v=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [stop,a] of [[0,1],[.28,.52],[.6,.11],[1,0]])v.addColorStop(stop,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=v;ctx.fillRect(0,0,128,128)
  for(const [x,y,z,r,strength] of [[-span-10,height,26,51,.54],[span-10,height,26,51,.54],[-13,9,55,40,.84],[-19,3,-96,79,1.1]]){
    b.grid(1,1,(u,v)=>[x+(u-.5)*2*r,y+(v-.5)*2*r,z+r*(u-.5),light,strength,u,v])
  }
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),vertexColors:true,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  b.mesh(root,mat)
  return mat
}

export function projector(root,metal,leather,bolt){
  const b=new Batch(),hide=new Batch(),glow=new Batch()
  cameraGrip(hide,b)
  casework(b,0,0,0,127,82,59,7,oxide,2)
  casework(hide,0,0,-1,128,78,52,6,enamel,2)
  for(const z of [-27,27])casework(b,0,0,z,130,84,7,7,gold,1.7)
  casework(b,0,0,31,124,78,4,5,black)
  casework(b,-6,2,33,108,69,3,5,gold)
  plate(root,-6,2,34.6,103,64,etching)
  for(const s of [-1,1]){
    for(const y of [-32,32])bolt(b,s*56,y,34,2)
    const x=s*span
    b.cord([[s*24,39,-18],[x,height,-18]],6,oxide,8,1)
    turn(b,x,height,[[-20,0,oxide],[-20,9,gold],[-10,9,black]],16)
    turn(glow,x,height,[[7.1,0,teal],[7.1,10,jade],[7.1,14,teal],[7.1,16,light],
      [7.1,17,teal],[7.1,21,jade],[7.1,22,'#46ffe7'],[7.1,23,jade],[7.1,26,teal],[7.1,28,light]],40)
    // The escaping strip crosses the open space above the guide rollers.
    const path=(z,y,d=0)=>[s*(64-(height-y)*.145+d),y,z]
    b.grid(1,1,(u,v)=>[...path(14*u-7,40+v*44),black])
    for(const z of [-5,5])for(let y=42;y<82;y+=4.5)
      glow.grid(1,1,(u,v)=>[...path(z+2*u-1,y+2.1*v,.15),teal])
    turn(b,s*55,41,[[-9,0,oxide],[-9,5,gold],[8,5,gold],[9,4,edge],[9,0,oxide]],16)
  }
  // One cut spool is shared by both independently driven shafts.
  const wheel=spool().mesh(root,metal),takeup=wheel.clone()
  root.add(takeup)
  wheel.position.set(-span,height,0);takeup.position.set(span,height,0)
  // A short, flared projection lens, with two light leaks between the brass leaves.
  turn(b,-19,3,[[-96,0,teal],[-95,35,teal],[-94,37,gold],[-92,38,edge],[-89,38,gold],
    [-87,36,oxide],[-80,36,jade],[-79,37,gold],[-77,36,edge],[-72,30,jade],[-66,27,oxide],
    [-65,28,edge],[-61,28,gold],[-55,28,oxide],[-54,29,edge],[-52,29,gold],
    [-50,27,black],[-37,27,jade],[-35,30,gold],[-29,33,oxide]],48)
  turn(glow,-19,3,[[-89,37,teal],[-87,37,light],[-81,37,'#ecffff'],[-79,36,teal]],48)
  turn(glow,-19,3,[[-62,28,teal],[-61,28.2,light],[-55,28.2,light],[-54,28,teal]],48)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    b.cord([[-19+36*cos(a),3+36*sin(a),-77],[-19+27*cos(a),3+27*sin(a),-66]],.95,gold,5,1)
  }
  // Maker's dial surrounding the opaline eye, with alternating hour cuts.
  turn(b,-8,7,[[34,25,black],[35,27,oxide],[36,27,edge],[37,26,gold],[37,24,black],
    [38,23,jade],[38,19,jade],[39,19,edge],[40,18,gold],[40,16,oxide],[40,14,black]],48)
  for(let j=0;j<36;j++){
    const a=j*TAU/36,r=j%3?22:20
    b.cord([[-8+r*cos(a),7+r*sin(a),38.1],[-8+23.5*cos(a),7+23.5*sin(a),38.1]],j%3?.39:.82,edge,4,1)
  }
  turn(glow,-8,7,[[39,16,jade],[41,15,teal],[44,12,light],[46,7,'#f4fff4'],[47,0,light]],40)
  glow.grid(4,12,(u,v)=>{
    const y=(v-.5)*21,x=(2*u-1)*(1-y*y/111)*3.7
    return [-11+x+y*y*.018,7+y,47.6-(x*x+y*y)/39,'#03282b']
  })
  glow.gem(-13,13,45.9,2.5,1.15,.8,'#ffffff',10,6,.55)
  // Raised vent ribs and a knurled film speed selector on the left shoulder.
  for(let z=-17;z<=17;z+=6)b.cord([[-64,-22,z],[-65,20,z]],1.65,gold,6,1)
  turn(b,-46,15,[[38,9,oxide],[43,11,gold],[45,12,edge,1],[49,12,gold,1],
    [50,11,edge],[50,10,black],[51,8,jade],[51,3,oxide],[52,3,gold],[52,0,edge]],48,true,24)
  b.mesh(root,metal);hide.mesh(root,leather)
  const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),haze=radiance(root)
  glow.mesh(root,lit)
  return (t,pulse,focus,reduced)=>{
    const breath=reduced?0:sin(t*2.6),power=reduced?pulse*.18:pulse
    const angle=reduced?0:.36*t-TAU/5*pulse*pulse
    wheel.rotation.z=angle
    takeup.rotation.z=angle+.51
    lit.color.setScalar(.74+.08*breath+.2*focus+power*2.4)
    haze.opacity=.22+.045*breath+.09*focus+.53*power
  }
}
