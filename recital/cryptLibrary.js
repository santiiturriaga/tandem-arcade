import {PI,sides,surface,noise,path,oval} from '../mystery/world/noirKit.js'
import {basementCases} from './cryptLayout.js'
import {ease,flat,half,arch,ink,brass,iron,candles} from './cryptKit.js'
import {remains} from './cryptRelics.js'

const oak=0x603622,rose=0x311b18,gilt=0xf2c47a
function rows(k,center){
  const {box,wood,gold,rod,choose,rnd}=k
  const colors=[0x4b2831,0x264345,0x703b2b,0x703b2b,0x413743,0x232637,0x6e5232,0x423732]
  box(0,1.878,-.38,2.85,3.728,.087,0x190f13,wood)
  for(const s of sides){
    box(1.379*s,1.885,-.197,.143,3.75,.466,oak,wood)
    for(let i=-1;i<=1;i++)box(1.379*s+.034*i,1.889,.047,.014,3.59,.018,brass,gold)
    for(const y of [.194,.52,3.51,3.69])box(1.379*s,y,-.113,.223,.075,.399,0x926342,wood)
    box(s*.653,.357,-.163,1.29,.576,.37,rose,wood)
    box(s*.653,.357,.043,1.17,.435,.033,oak,wood)
    rod([s*.151,.28,.101],[s*.151,.433,.101],.021,brass,gold)
  }
  for(const y of [.087,.666,3.619,3.737,3.808]){
    box(0,y,-.199,2.973,.093,.552,oak,wood)
    box(0,y+.024,.086,2.966,.016,.019,brass,gold)
  }
  for(let j=0;j<6;j++){
    const y=.69+j*.481
    box(0,y,-.148,2.65,.046,.407,oak,wood)
    box(0,y,.063,2.61,.011,.022,brass,gold)
    for(let i=-11;i<=11;i++){
      if(center&&j===1&&!i)continue
      const w=.105,h=.316+rnd()*.133,x=i*.112,z=.018-rnd()*.058
      const color=choose(colors)
      box(x,y+.025+h/2,z-.166,w,h,.332,color)
      box(x,y+.025+h*.69,z+.004,w*.961,h*.208,.011,ink)
      for(const a of [.093,.583,.798,.914])box(x,y+.025+h*a,z+.011,w-.004,.008,.011,rnd()>.22?brass:rose,gold)
    }
  }
}

function crates(k){
  for(const [x,z,w,d] of basementCases){
    const n=w>d?3:1,m=d>w?3:1
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x-w+(i+.5)*2*w/n,b=z-d+(j+.5)*2*d/m
      const h=.71+.21*k.rnd(),width=2*w/n-.044,depth=2*d/m-.044
      for(let row=0;row<(i+j===1?2:1);row++){
        const y=(row+.5)*h
        k.box(a,y,b,width-.061,h-.066,depth-.059,0x694632,k.wood)
        for(const s of sides){
          k.box(a,y+s*(h/2-.042),b,width,.082,depth,0x956d41,k.wood)
          for(const v of sides)k.box(a+s*(width/2-.042),y,b+v*(depth/2-.042),.084,h-.168,.083,0x8a6343,k.wood)
          k.rod([a-width/2+.054,y-h/2+.079,b+s*(depth/2-.024)],
            [a+width/2-.054,y+h/2-.091,b+s*(depth/2-.024)],.047,0x906949,k.wood,4)
        }
        k.box(a+.089,y+.09,b+depth/2-.023,.208,.144,.011,0xc2ad8a,k.wood)
        for(let l=0;l<5;l++)k.box(a+.09,y+.12-l*.017,b+depth/2-.014,.151,.005,.006,0x29201b)
      }
    }
    k.shade(x,z,w*3.42,d*3.31,.011)
  }
}

export function library(k){
  const {box,plane,at,wall,rock,paving,wood,gold,rod,halo,basic,ring,cyl}=k
  const mark=k.unlit(surface(128,512,(c,w,h)=>{
    c.fillStyle='#841912';c.fillRect(0,0,w,h)
    for(const y of [23,31,83,312,323,460,470]){
      c.fillStyle='#f9c876';c.fillRect(0,y,w,5)
    }
    c.strokeStyle='#f0c967';c.strokeRect(9,0,110,h)
    c.font='bold 42px Georgia';c.textAlign='center';c.fillText('VII',64,168)
    path(c,[[19,241],[64,192],[109,241],[64,290],[19,241]],null,'#fad88f',6)
    oval(c,64,242,16,16,'#ffecba')
    path(c,[[0,329],[43,347],[62,333],[78,354],[101,345],[128,357]],null,'#31191b',15)
    path(c,[[0,334],[43,352],[62,338],[78,359],[101,350],[128,362]],null,'#edbb71',3)
    noise(c,w,h,k.rnd,14)
  }))
  box(0,.214,-.167,.107,.428,.341,0x942216,wood)
  plane(0,.214,.011,.108,.424,0xffffff,mark)
  halo(0,.215,.044,.774,.816,0xff661a,.51)
  const book=k.flush('VII - the register',0,1.194,354.508)
  rows(k,true)
  k.lightAt(0,1.77,355.51,3.35,0xffb859,2.38)
  const casework=k.flush('Sliding bookcase',0,0,354.493)
  // The moving case passes in front of the two recessed side units.
  for(const s of sides){
    at(s*3.045,0,353.932,0,()=>rows(k,false))
    box(4.08*s,2.17,353.33,5.53,4.48,.34,0x646057,rock)
    plane(4.08*s,2.165,353.516,5.53,4.45,0x84786e,wall,null,1.3,1,14,10)
    plane(6.98*s,2.2,360.08,13.989,4.4,0xa39183,wall,[0,-s*half,0],3.5,1,32,11)
    for(let j=0;j<4;j++){
      const z=355.55+3.443*j
      box(s*6.772,2.13,z,.414,4.26,.481,0x807466,rock)
      box(s*6.729,.306,z,.539,.61,.59,0x57473b,rock)
      box(s*6.704,3.84,z,.58,.206,.591,0x8a775c,wood)
      if(s>0)box(0,4.044,z,13.95,.34,.367,0x5f4430,wood)
      for(let i=0;i<2;i++){
        const x=s*(5.393+i*.33)
        rod([x,3.712,z-1.762],[x,3.712,z+1.716],.128-i*.054,0x4c392f,gold,10)
        cyl(x,3.71,z,.165-i*.054,.089,0x625449,gold,10,.165-i*.054,[half,0,0])
      }
    }
    box(1.483*s,1.936,354.143,.176,3.929,.384,rose,wood)
    box(1.483*s,1.322,354.665,.203,.081,.618,brass,gold)
    candles(k,1.483*s,1.364,354.744,2)
    plane(1.803*s,3.192,354.595,1.012,1.197,0xa29989,k.web,[0,s<0?0:PI,0])
    plane(1.34*s,.8,350.64,6.32,6.96,0x7b786b,wall,[0,-s*half,0],1.6,2,12,12)
    for(const y of [.43,.62]){
      rod([s*1.186,y,353.543],[s*1.186,y-2.52,349.043],.034,iron,gold)
    }
  }
  plane(0,2.165,367.05,14,4.49,0x8a7a69,wall,[0,PI,0],3.5,1,28,10)
  plane(0,4.29,360.245,14,13.79,0x746151,wall,[half,0,0],4,4)
  box(0,4.135,353.7,3.116,.584,.65,oak,wood)
  plane(0,0,360.315,14,13.63,0x827364,paving,flat,4,4,36,36)
  // The runner is a worn guide from the service lift to the hidden door.
  const runner=k.phong(surface(384,512,(c,w,h)=>{
    c.fillStyle='#72302a';c.fillRect(0,0,w,h)
    for(const s of sides){
      for(const i of [134,143,172,178]){c.fillStyle='#bc9265';c.fillRect(192+s*i,0,4,512)}
      for(let j=0;j<17;j++){
        const x=192+s*159,y=j*32
        path(c,[[x,y-16],[x-11,y],[x,y+16],[x+11,y],[x,y-16]],null,'#e3bc7c',3)
      }
    }
    for(let i=0;i<747;i++)oval(c,k.rnd()*384,k.rnd()*512,k.rnd()*26,k.rnd()*7,'#22192317')
    noise(c,w,h,k.rnd,56,true)
  },true),4,0x060504)
  plane(0,.005,359.885,2.127,10.47,0xffffff,runner,flat,1,4,8,35)
  for(const z of [356.147,360.058,363.857]){
    rod([0,4.29,z],[0,3.218,z],.022,ink)
    cyl(0,3.15,z,.349,.18,0x514634,gold,16,.116)
    cyl(0,3.063,z,.24,.039,0xffcf8e,basic,16)
    halo(0,3.01,z,2.6,2.1,0xff963f,.48)
    k.lightAt(0,2.281,z,4.42,0xffac61,2.56)
  }
  for(let i=0;i<14;i++){
    const y=-(i+1)*.18,z=353.5-(i+.5)*4.5/14
    box(0,y-.18,z,2.68,.36,4.5/14,0x928675,rock)
    box(0,y-.031,z+.147,2.696,.064,.045,0xb89f79,rock)
  }
  box(0,-2.659,348.11,2.729,.281,1.81,0x867768,rock)
  for(let j=0;j<3;j++)at(0,-.07-j*1.085,353.439-j*2.03,0,()=>arch(k,1.105,2.07,.284,.44))
  plane(0,2.749,350.387,2.734,6.94,0x615d52,wall,[half+.478,0,0],1,2)
  plane(0,-.169,347.344,2.82,5.2,0x29333a,wall)
  box(0,-1.244,347.43,1.884,2.6,.219,0x191b1f,wood)
  for(const s of sides)for(let j=0;j<5;j++)
    box(s*(.093+j*.18),-1.266,347.55,.172,2.448,.153,0x43322d,wood)
  for(const y of [-2.17,-1.68,-.557,-.276]){
    box(0,y,347.66,1.853,.081,.086,iron,gold)
    for(const s of sides)for(const x of [.21,.61,.806])k.ball(s*x,y,347.719,.023,.023,.016,brass,gold,6)
  }
  ring(0,-1.061,347.731,.159,.023,brass,gold)
  for(const j of [-1,0,1])box(j*.107,-1.042,347.703,.023,.148,.028,0x95e1ff,basic)
  k.lightAt(0,-1.158,348.308,2.5,0x54b7e4,1.45)
  for(const s of sides)candles(k,s*.875,-2.5,348.239,2)
  halo(0,-.934,347.7,3.6,4.2,0x61d0ff,.45)
  crates(k)
  remains(k,5.92,360.19,half)
  k.flush('The old ledger room')
  return s=>{
    const f=s.crypt.shelf||0
    const pull=ease(f/.309),slide=ease((f-.25)/.75)
    book.rotation.x=.407*pull
    book.position.z=354.508+.098*pull
    book.position.x=casework.position.x=3.024*slide
  }
}
