import {circle,line,rect} from '../lib/kit.js'

const gold='#ffda92',bone='#fff2d5',ink='#172226',brass='#bb8e54'
function shape(c,path,fill,stroke,width=1.4){
  const p=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function hands(c){
  // Open palm, with fingers separated even on a half-width screen.
  shape(c,'M-6 11 L-6 8 Q-11 3 -13 -2 Q-13 -6 -10 -4 L-6 0 V-9 Q-5 -12 -3 -10 L-2 -3 V-13 Q0 -16 2 -13 V-4 L3 -11 Q5 -14 7 -11 L6 -3 L8 -8 Q11 -10 11 -6 L10 2 L7 8 V11 Z','#b57b4344',bone,1.65)
  line(c,-6,8,7,8,gold,1.7)
  shape(c,'M-6 0 Q-1 0 0 5',null,gold,1.3)
}
function camera(c){
  rect(c,-14,-8,28,19,brass,2)
  rect(c,-13,-5,26,14,ink,1)
  rect(c,-12,-11,6,3,bone,1)
  shape(c,'M-6 -8 L-4 -13 H4 L6 -8 Z',ink,gold)
  rect(c,7,-4,4,3,bone)
  circle(c,-1,2,8,ink,bone,2)
  circle(c,-1,2,5,'#5b847f',brass,1.4)
  circle(c,-2,1,3,ink)
  circle(c,0,0,1.6,bone)
}
function torch(c,on){
  c.rotate(.7)
  shape(c,'M-4 14 V-3 L-8 -8 V-13 H8 V-8 L4 -3 V14 Z',brass,bone)
  rect(c,-3,-2,6,14,ink)
  rect(c,-7,-12,14,3,on?'#ffffde':gold)
  rect(c,-1.5,0,3,5,on?bone:brass,1)
  line(c,-4,10,4,10,gold,1)
  if(on)for(const x of [-6,0,6])line(c,x,-15,1.35*x,-19,bone,1.5)
}
function uv(c){
  shape(c,'M-10 -11 H10 V4 H4 V13 H-4 V4 H-10 Z',ink,bone)
  rect(c,-8,-9,16,11,'#726293')
  for(const y of [-7,-4,-1])line(c,-7,y,7,y,'#efe5ff',1.8)
  rect(c,-2,6,4,5,brass,1)
  shape(c,'M-7 -12 L-4 -15 H4 L7 -12',null,gold)
}
function projector(c){
  for(const x of [-6,6]){
    circle(c,x,-8,5,ink,gold,1.6)
    circle(c,x,-8,1.7,bone)
  }
  shape(c,'M-11 -2 H5 V9 H-11 Z M6 1 L13 -2 V9 L6 6 Z',ink,bone)
  line(c,-3,9,-9,14,gold,2);line(c,-3,9,4,14,gold,2)
  circle(c,-3,3,2,'#bde7ce')
}
export function drawKeys(c,s,x,y){
  let i=0
  for(const key of s.keys||[])if(key){
    c.save();c.translate(x-19*i++,y)
    circle(c,0,-8,5.5,ink,gold,2.6)
    line(c,0,-3,0,12,gold,3)
    for(const b of [6,11])line(c,0,b,6,b,gold,2.5)
    c.restore()
  }
}
export function inventory(c,s,p,mid){
  const count=4,slot=p.slot??0
  c.save()
  c.lineJoin='round';c.lineCap='round'
  c.globalAlpha*=Math.min(1,p.inventory/.65)
  drawKeys(c,s,mid+157,679)
  if(s.crypt?.stone&&!s.crypt.thrown){
    c.save();c.translate(mid-135,679)
    shape(c,'M-12 3 L-8 -7 L-1 -10 L8 -8 L13 3 L6 10 L-8 10 Z','#706452',bone)
    shape(c,'M-12 3 L0 -2 L8 -8 L13 3 L6 10 L5 4 Z','#998972',brass)
    c.restore()
  }
  for(let k=0;k<count;k++){
    c.save()
    const active=slot===k,owned=k===0||(k===1?s.checked&&(s.solo||!p.tool):k===2?s.kit:s.projector)
    c.translate(mid+(k-(count-1)/2)*53,679)
    if(!owned)c.globalAlpha*=.49
    rect(c,-23,-23,46,46,active?'#211d16ba':'#0a1216a6',3)
    c.strokeStyle=active?gold:'#dec591aa';c.lineWidth=active?1.6:1
    c.strokeRect(-22.5,-22.5,45,45)
    if(active){
      for(const sign of [-1,1]){
        line(c,sign*19,-13,sign*19,13,brass,1)
        line(c,-11,sign*19,11,sign*19,brass,1)
      }
      shape(c,'M-5 23 L0 19 L5 23 L0 27 Z',gold)
    }
    if(owned){
      c.save();c.translate(2,1)
      if(k===0)hands(c)
      else if(k===1)torch(c,p.lamp)
      else if(k===3)projector(c)
      else if(s.solo||p.tool)camera(c)
      else uv(c)
      c.restore()
    }else shape(c,'M-3 0 L0 -3 L3 0 L0 3 Z',null,brass)
    c.font='bold 11px Consolas,monospace';c.textBaseline='middle';c.textAlign='center'
    c.fillStyle=active?gold:bone;c.fillText(String(k+1),-15,-14)
    c.restore()
  }
  c.restore()
}
