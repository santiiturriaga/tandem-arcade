import * as T from 'three'
import {bodyRig,group,tone} from '../mystery/world/castKit.js'
import {surface,radial,sides} from '../mystery/world/noirKit.js'

const {PI,sin,cos,acos,atan2,hypot,min,max}=Math
const ink='#1c202a',ivory='#f3e5c6',brass='#e9b665'
const skinTones=['#e2a16f','#995433','#f4bc92','#b86a44','#c47851']
const hairTones=['#342527','#221d27','#963f2a','#c48b52','#5c5148']

// A shared swatch and a single rigid-joint mesh apiece. At street distances
// even the hat, umbrella and shoes travel with the coat in the same draw.
export function streetWardrobe(){
  const weave=surface(16,16,(c,w,h)=>{
    c.fillStyle='#e6dfd6';c.fillRect(0,0,w,h)
    c.fillStyle='#c6bfb6';for(let i=0;i<w;i+=2)c.fillRect(i,0,1,h)
  },true)
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.77,
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#090715ff'],[.53,'#0907157f'],[1,'#09071500']]))})
  const shadowPlane=new T.PlaneGeometry(1150,790)
  return function figure(i,cloth,accent,umbrella=false,crew=false){
    const root=new T.Group(),rig=group(root),trunk=group(rig)
    const slim=i%2===0,skin=skinTones[i%5],hair=hairTones[(i*3+1)%5]
    const coat=tone(cloth,.6),lapel=tone(cloth,1.17),pants=tone(cloth,.29)
    rig.scale.set(.001,.001*(.934+.019*(i%7)),.001)
    const shadow=new T.Mesh(shadowPlane,shade)
    shadow.rotation.x=-PI/2;shadow.position.y=5;shadow.renderOrder=1;rig.add(shadow)
    const {batch:b,joint,finish}=bodyRig(rig,trunk,weave,{cloth,skin})
    const width=slim?169:204
    b.body([[crew?786:665,193,149],[888,190,143],[1041,146,109],[1250,176,126],
      [1357,width+8,112],[1393,width+2,100],[1411,width-25,95],[1450,68,71]],cloth,16)
    b.body([[1007,157,114],[1042,153,112]],coat,12)
    b.body([[1410,63,58],[1538,54,49]],skin,10)
    b.body([[1393,87,94],[1453,81,79]],accent,12)
    b.gem(0,1327,113,34,105,12,ivory)
    for(const s of sides){
      b.gem(s*57,1309,116,27,130,16,lapel,7,4,-s*.31)
      b.gem(s*46,1436,67,40,28,32,accent)
      b.gem(s*30,1141,112,9,10,9,brass,5,3)
    }
    if(crew){
      b.body([[1411,116,102],[1454,82,82],[1474,71,72]],lapel,14)
      b.cord([[0,790,-151],[0,888,-144],[0,1041,-111],[0,1250,-127],[0,1395,-103]],2,coat,4,9)
      for(const s of sides){
        b.cord([[s*41,1018,-111],[s*101,1020,-88],[s*159,1021,0]],13,lapel,5,6)
        b.gem(s*41,1019,-115,9,9,4,brass,6,4)
        b.cord([[s*66,1407,-93],[s*148,1403,-65],[s*(width-7),1389,-8]],11,lapel,5,5)
        b.gem(s*85,1415,-91,9,7,9,brass,5,3)
      }
    }
    b.gem(0,1590,7,101,135,111,skin,12,8)
    b.gem(0,1612,-39,110,126,98,hair,10,7)
    b.gem(0,1557,114,15,23,17,skin)
    b.gem(0,1524,103,22,5,8,'#793931')
    for(const s of sides){
      b.gem(s*94,1577,4,17,31,19,skin)
      b.gem(s*38,1594,110,11,7,6,ink,6,4)
      b.gem(s*39,1614,105,22,5,8,hair,6,4)
      if(slim)b.gem(s*87,1557,-23,41,86,70,hair)
    }
    if(crew){
      for(let j=-3;j<=3;j++){
        const x=j*26
        b.gem(x,slim?1549:1586,-106+x*x*.006,34,slim?72:60,37,hair,8,6,.08*j)
      }
    }
    const hat=crew?(i===4||i===7?coat:ink):i%3===2?accent:coat
    if(crew&&(i===4||i===5)){
      b.gem(0,1670,1,111,79,119,hair,12,7)
      for(let j=-3;j<=3;j++)b.gem(26*j,1694-j*6,20,42,57,101,hair,8,6,-.35)
      if(slim)b.gem(0,1554,-133,71,64,58,hair,10,6)
    }else if(crew&&i===6){
      b.gem(0,1652,-7,123,100,136,coat,14,7)
      b.body([[1635,122,136],[1654,124,140]],accent,14)
      b.gem(0,1746,0,22,13,22,accent)
    }else if(i%4!==2||crew){
      b.body([[1642,117,132],[1651,slim?158:176,176],[1661,115,131],[1718,103,117],[1745,73,82],[1749,0,0]],hat,14)
      b.body([[1661,119,134],[1682,114,131]],accent,14)
    }else b.gem(0,1680,1,118,61,121,hair,10,6)
    if(umbrella){
      // Twelve bowed panels, with piping at the seams and a scalloped hem.
      const pole=width+41
      b.cord([[pole,1017,270],[pole,1730,270],[pole,2249,270]],10,ink,5,3)
      b.grid(36,4,(u,v,j)=>{
        const a=u*PI*2,r=642*(1-v),seam=j%3===0
        return [pole+r*sin(a),1878+304*(1-(1-v)**2)-(!seam?28*(1-v):0),
          270+r*cos(a),seam?coat:accent,.63+.31*v]
      },true)
      b.gem(pole,2186,270,23,31,23,brass)
    }
    const arms=[],legs=[]
    for(const s of sides){
      const upper=joint(trunk,width*s,1377,-7)
      b.body([[-323,55,64],[-113,67,76],[2,74,77],[49,40,45],[56,0,0]],cloth,8)
      const lower=joint(upper,s*15,-299,0)
      b.body([[-263,47,49],[-106,55,67],[12,56,62]],cloth,8)
      b.body([[-259,49,51],[-230,51,55]],accent,8)
      b.gem(0,-295,0,37,68,44,skin)
      arms.push({s,upper,lower})
    }
    for(const s of sides){
      const hip=joint(null,s*(slim?79:87),900,0)
      b.body([[-433,56,66],[-330,65,79],[9,88,104]],pants,9)
      const knee=joint(hip,0,-410,0)
      b.body([[-423,48,51],[-177,64,72],[23,56,69]],pants,9)
      const foot=joint(knee,0,-415,0)
      b.gem(0,-19,49,63,53,133,ink,9,5)
      b.gem(0,-50,56,65,22,140,'#12131b',9,4)
      legs.push({s,hip,knee,foot})
    }
    const pose=finish()
    function stride(t,phase,span){
      const wave=sin(phase),lift=cos(phase),dip=-32*wave*wave
      trunk.position.set(14*wave,dip+3*sin(2*t+i),0)
      trunk.rotation.set(.058+.018*sin(t+i),.114*wave,.025*lift)
      for(const {s,upper,lower} of arms){
        const hold=umbrella&&s===1
        upper.rotation.set(hold?.06:.1+s*.36*wave,0,s*.094)
        lower.rotation.set(hold?-1.64:-.28-.12*max(0,-s*wave),0,-s*.06)
      }
      for(const {s,hip,knee,foot} of legs){
        const d=s*wave*span,h=822+dip-87*max(0,s*lift)
        const bend=acos(min(1,hypot(d,h)/825))
        hip.position.y=900+dip
        hip.rotation.x=-atan2(d,h)-bend;knee.rotation.x=2*bend
        foot.rotation.set(-hip.rotation.x-2*bend,s*.079,0)
      }
      pose()
    }
    return {root,stride}
  }
}

export function pedestrians(scene,figure){
  // Two footways and two passing lanes. The near-side walkers finish their
  // crossing before the investigators step onto the landing at the curb.
  const people=[
    [-7.7,1.25,-40.17,'#39495a','#a34338',true],
    [4.4,1.08,-39.24,'#963f45','#e5b56b'],
    [5.22,1.08,-40.25,'#303e47','#468178',true],
    [28.65,-1.21,-39.11,'#765339','#d8b27b'],
    [20.8,-.76,-40.04,'#23494d','#375070',true],
    [-3.37,-1.32,-38.9,'#bf7340','#d7a16c'],
    [-28.15,1.02,-39.38,'#2f434b','#732a37',true],
    [31.8,-1.14,-39.01,'#3d485c','#ac854b'],
    [-18.6,1.29,-23.83,'#74402f','#daab57',true],
    [21.32,-1.14,-22.79,'#ab7345','#f0cb87'],
    [-7.31,1.18,-23.75,'#205568','#286668',true],
    [8.95,-1.16,-22.71,'#752f42','#c9884b'],
    [24.3,-1.1,-22.76,'#263c47','#c2a379',true],
    [-21.85,1.11,-23.82,'#384958','#ca8e57'],
    [-.78,1.28,-23.68,'#845133','#662d45',true],
  ].map(([x,v,z,coat,trim,umbrella],i)=>{
    const {root,stride}=figure(i,coat,trim,umbrella)
    root.name='Avenue pedestrian';scene.add(root)
    root.rotation.y=Math.sign(v)*PI/2
    const span=230+12*(i%5),rate=1000*Math.abs(v)/(span*2)*PI
    return t=>{
      const a=x+v*t
      root.visible=Math.abs(a)<30
      if(!root.visible)return
      const pass=i===4?1.56*max(0,min(1,(12.4-t)/2.7)):0
      root.position.set(a,z> -30?.013:0,z+pass+.055*sin(t+i))
      stride(t,rate*t+i*2.38,span)
    }
  })
  return t=>{for(const walk of people)walk(t)}
}
