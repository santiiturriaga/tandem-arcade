import {entranceAngle} from './streetLayout.js'
import * as T from 'three'
import {PI,sides,surface,path,oval,radial,noise} from '../mystery/world/noirKit.js'
const {sin,cos}=Math,flat=[-PI/2,0,0]
const brass=0xc7985d,bronze=0x91603a,ink=0x101b26,cream=0xffeac1,ebony=0x171c24,green=0x103438

function letter(k,text,c1='#141b22',c2='#ffd993'){
  const w=text.length>10?1024:512
  return k.unlit(surface(w,128,(c,w,h)=>{
    c.fillStyle=c1;c.fillRect(0,0,w,h)
    c.strokeStyle=c2;c.fillStyle=c2;c.lineWidth=2
    for(const p of [4,9])c.strokeRect(p,p,w-2*p,h-2*p)
    c.shadowColor=c2;c.shadowBlur=8;c.textAlign='center';c.font='bold 72px Georgia'
    c.fillText(text,w*.5,88,w-52)
  }))
}

function star(c,x,y,r){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  for(let i=-12;i<=12;i++){
    const a=i*PI/12,l=i%3?82:99
    path(c,[[0,0],[59*sin(a-.095),59*cos(a-.095)],[l*sin(a),l*cos(a)],[59*sin(a+.095),59*cos(a+.095)]],'#e5ae56')
  }
  for(const [a,col] of [[57,'#ffe7a5'],[54,'#3f2618'],[50,'#ebc176'],[49,'#152727']])oval(c,0,0,a,a,col)
  c.font='bold 67px Georgia';c.fillStyle='#fbe3a8';c.textAlign='center';c.fillText('M',0,24);c.restore()
}

function hotelArt(k){
  const {unlit,rnd}=k
  const name=unlit(surface(1536,192,(c,w,h)=>{
    c.fillStyle='#111c20';c.fillRect(0,0,w,h)
    for(const s of sides){
      star(c,768+s*643,96,89)
      for(let j=0;j<3;j++){
        c.fillStyle='#d99c4e';c.fillRect(768+s*165,26+j*9,s*(304+j*41),2)
      }
    }
    c.shadowColor='#ffa64b';c.shadowBlur=13;c.fillStyle='#ffedb6';c.textAlign='center'
    c.font='bold 40px Georgia';c.fillText('H   O   T   E   L',768,52)
    c.font='122px Georgia';c.fillText('M E R I D I A N',768,165)
    noise(c,w,h,rnd,9)
  }))
  const pane=unlit(surface(384,640,(c,w,h)=>{
    c.fillStyle='#774628';c.fillRect(0,0,w,h)
    radial(c,184,286,351,[[0,'#fff7bd'],[.58,'#f4ab60'],[1,'#622e1c']])
    for(let i=0;i<380;i++){
      c.fillStyle=i%3?'#3b251921':'#ffefba24';c.fillRect(rnd()*w,0,rnd()*3,h)
    }
    for(let j=-9;j<=9;j++){
      const a=j*PI/18
      path(c,[[192,295],[192+360*sin(a),295-360*cos(a)]],null,'#351e15',5)
    }
    for(const r of [89,99,164,171,286,296]){
      c.strokeStyle='#31251e';c.lineWidth=5;c.beginPath();c.arc(192,295,r,-PI,0);c.stroke()
    }
    for(const s of sides)for(let j=0;j<7;j++){
      const x=192+s*(12+j*28)
      path(c,[[x,640],[x,435-j*14],[192,301]],null,'#331e1a',7)
      path(c,[[x+4,640],[x+4,435-j*14],[196,301]],null,'#ffe4a7',2)
    }
    for(const p of [6,14,22]){c.lineWidth=4;c.strokeStyle='#39231b';c.strokeRect(p,p,w-p*2,h-p*2)}
    star(c,192,301,83);noise(c,w,h,rnd,36)
  }))
  const doors=unlit(surface(512,896,(c,w,h)=>{
    const jade=c.createLinearGradient(0,0,w,h)
    for(const [v,col] of [[0,'#291b1c'],[.25,'#675036'],[.56,'#13191a'],[.72,'#463127'],[1,'#100f12']])jade.addColorStop(v,col)
    c.fillStyle=jade;c.fillRect(0,0,w,h)
    radial(c,246,401,280,[[0,'#ba7a378f'],[1,'#36170b00']])
    for(let i=0;i<21;i++){
      const x=16+i*24
      c.fillStyle='#f3c98718';c.fillRect(x,0,6,h)
    }
    for(const s of sides)for(let i=0;i<9;i++){
      const x=256+s*(44+22*i)
      const points=[[x,896],[x,675+i*18],[256+s*(28+i*7),431],[x,238-i*20],[x,0]]
      path(c,points,null,'#170e0b',9);path(c,points,null,i%2?'#f9d59a':'#c49352',3)
    }
    for(const d of [10,21,26]){c.strokeStyle='#ffd38a';c.lineWidth=d===10?6:2;c.strokeRect(d,d,w-2*d,h-2*d)}
    star(c,256,425,172)
    noise(c,w,h,rnd,18)
  }))
  const window=unlit(surface(192,320,(c,w,h)=>{
    c.fillStyle='#614337';c.fillRect(0,0,w,h)
    radial(c,87,199,236,[[0,'#ffdc94'],[.54,'#edaa63'],[1,'#4f3726']])
    for(let x=0;x<192;x+=4){
      c.fillStyle='rgba(49,22,12,'+(.06+.17*cos(x*.39)**2)+')';c.fillRect(x,0,4,h)
    }
    c.fillStyle='#2a2527'
    for(const x of [0,92,184])c.fillRect(x,0,8,h)
    for(const y of [0,98,311])c.fillRect(0,y,w,9)
    c.fillStyle='#2618115a';c.fillRect(0,0,192,64)
  }))
  return {name,pane,doors,window}
}

function lamp(k,x,y,z,scale){
  const {cyl,ball,halo,rod,basic,gold}=k
  cyl(x,y+scale*.13,z,scale*.191,scale*.24,bronze,gold,8,scale*.125)
  cyl(x,y+scale*.25,z,scale*.163,scale*.049,brass,gold,12)
  cyl(x,y+scale*.55,z,.13*scale,.56*scale,cream,basic,8,.185*scale)
  cyl(x,y+scale*.86,z,.234*scale,.119*scale,bronze,gold,8,.137*scale)
  cyl(x,y+scale*.95,z,.142*scale,.062*scale,brass,gold,8,.073*scale)
  ball(x,y+scale*1.04,z,.042*scale,.093*scale,.042*scale,brass,gold)
  for(let i=0;i<8;i++){
    const a=PI*i/4
    rod([x+.133*scale*sin(a),y+.26*scale,z+.133*scale*cos(a)],[x+.194*scale*sin(a),y+.83*scale,z+.194*scale*cos(a)],.012*scale,bronze,gold,4)
  }
  halo(x,y+scale*.52,z+.16*scale,2*scale,2.3*scale,0xffb64a,.56)
}

function stairs(k){
  const {box,plane,rod,marble,gold,basic,phong,rnd,cyl}=k
  const runner=phong(surface(256,128,(c,w,h)=>{
    c.fillStyle='#9f2031';c.fillRect(0,0,w,h)
    for(const s of sides){
      c.save();c.translate(128+s*106,0);c.scale(s,1)
      for(const x of [-13,-9,8,12]){c.fillStyle='#eeb868';c.fillRect(x,0,1.7,128)}
      for(let y=0;y<129;y+=16)path(c,[[0,y-8],[6,y],[0,y+8],[-6,y],[0,y-8]],null,'#ffc374',1.3)
      c.restore()
    }
    noise(c,w,h,rnd,36,true)
  },true),8,0x171010)
  const n=9,h=1.2/n,d=4/n
  for(let i=0;i<=n;i++){
    const top=i===n?1.2:(i+1)*h,z=-41-d*i,t=i===n?1.087:d
    box(0,(top-.041)*.5,z-t*.5,6.72,top-.041,t,0x827a71,marble)
    box(0,top-.038,z-t*.5,6.76,.077,i>=n-1?t:t+.012,0xb5ab96,marble)
    plane(0,top+.006,z-t*.5,2.71,i>=n-1?t:t+.011,0xffffff,runner,flat,1,t*2)
    if(i<n){
      plane(0,top-h*.5,z+.011,2.71,h,0xdbb7a2,runner)
      rod([-1.388,top+.013,z-t+.017],[1.388,top+.013,z-t+.017],.016,brass,gold)
      for(const s of sides)box(s*2.25,top-.082,z+.008,1.61,.013,.022,0xffc170,basic)
    }
  }
  for(const s of sides){
    const x=s*2.939
    for(let i=0;i<18;i++){
      const z=-41.125-i*.224,y=.108+.0672*i
      cyl(x,y+.426,z,.034,.855,bronze,gold)
      for(const dy of [.19,.7])cyl(x,y+dy,z,.057,.076,brass,gold,8,.037)
      if(i%2===0){
        for(const j of sides)rod([x,y+.42,z+.218],[x,y+.42+j*.203,z],.014,brass,gold,5)
      }
    }
    for(const [y,r] of [[.981,.062],[.865,.022],[.231,.024]])rod([x,y,-41.03],[x,y+1.24,-45.16],r,brass,gold,12)
    for(const j of [0,1]){
      const y=j*1.2,z=j?-45.12:-41.06
      box(x,y+.476,z,.45,.959,.45,green,marble)
      for(const dy of [.13,.843,.975])box(x,y+dy,z,.513,.062,.513,brass,gold)
      lamp(k,x,y+1,z,1.04)
    }
  }
}

export function meridian(k,scene,flush,count=2){
  const {box,plane,rod,basic,marble,gold,at,ring,ball,halo,rnd,choose,cyl}=k
  const {name,pane,doors,window}=hotelArt(k)
  // Build the moving leaves in hinge space before the static facade.
  // No backing slab across the opening. The axle is inset into the reveal.
  const leaves=[]
  for(const s of sides){
    const pivot=new T.Group()
    pivot.name=s<0?'West entrance leaf':'East entrance leaf'
    pivot.position.set(s*1.566,0,-46.037)
    at(-pivot.position.x,0,46.037,0,()=>{
      const x=s*.786
      box(x,2.675,-46.037,1.55,2.887,.126,green,marble)
      plane(x,2.878,-45.963,1.287,2.214,0xf6e1c6,doors)
      for(const side of sides){
        for(const [w,a,z,c] of [[.086,.722,-45.926,brass],[.04,.656,-45.913,bronze],[.019,.605,-45.911,brass]])box(x+a*side,2.688,z,w,2.91,.065,c,gold)
        box(x,1.47+side*.14,-45.936,1.228,.022,.094,brass,gold)
      }
      for(const y of [1.299,1.704,4.035])box(x,y,-45.91,1.507,.108,.085,brass,gold)
      for(const y of [2.087,2.945]){
        cyl(.296*s,y,-45.82,.069,.179,bronze,gold,12,.048,[PI/2,0,0])
        ball(.296*s,y,-45.703,.059,.058,.064,brass,gold)
      }
      rod([s*.296,1.978,-45.703],[s*.296,3.054,-45.703],.034,brass,gold,12)
      if(s>0)box(.014,2.675,-46.126,.074,2.89,.042,ebony,marble)
      box(x,2.623,-46.104,1.448,2.69,.028,ebony,marble)
      for(const y of [1.42,2.94,3.91])cyl(s*1.566,y,-46.037,.044,.261,bronze,gold)
    })
    flush(pivot);scene.add(pivot);leaves.push(pivot)
  }
  const vestibule=new T.Group()
  vestibule.name='Meridian • vestibule'
  anteroom(k,pane)
  flush(vestibule);scene.add(vestibule)
  box(0,18.062,-47,63,27.876,1.66,0x44434a,marble)
  for(const s of sides)box(s*16.566,2.062,-47,29.868,4.124,1.66,0x44434a,marble)
  for(let i=-9;i<=9;i++){
    const x=i*3.28
    for(let j=0;j<8;j++){
      const y=7.44+j*3.24
      box(x,y,-46.109,2.29,2.743,.15,0x151e29)
      for(const s of sides)plane(x+s*.506,y,-46.026,.954,2.423,rnd()>.61?choose([0xe3ab86,0xf4dca3,0xc4b6a2]):0x263952,window)
      box(x,y-1.379,-45.994,2.435,.15,.305,0x82786c,marble)
    }
    box(x+1.643,18.5,-46.025,.61,27,.62,0x938578,marble)
    for(let j=-1;j<=1;j++)box(x+1.643+j*.148,18.5,-45.68,.065,27,.083,0x604c41,marble)
    if(!i)continue
    const y=Math.abs(i)===1?3.13:2.99
    box(x,y,-46.078,2.318,4.31,.32,ink,marble)
    plane(x,y,-45.899,2.039,3.972,Math.abs(i)===1?0xffefde:0xa39292,pane)
    for(const s of sides)box(x+s*1.165,y,-45.838,.155,4.368,.193,brass,gold)
    for(let j=0;j<3;j++)box(x,.457+j*.203,-45.835,2.792,.18,.31,0x5d5350,marble)
    if(i===-1)continue
    box(x+1.651,2.86,-45.851,.839,5.72,.544,0x847363,marble)
    for(let j=-2;j<=2;j++)box(x+1.651+j*.126,2.9,-45.536,.071,5.38,.109,0x988570,marble)
  }
  for(const [y,h,d,c] of [[5.285,.21,.75,0x817263],[5.5,.22,1.13,0x363642],[5.68,.133,1.33,brass],[5.89,.33,.92,0xa0937d]])box(0,y,-46.1,63,h,d,c,marble)
  stairs(k)
  box(0,4.154,-45.98,3.33,.069,.248,brass,gold)
  box(0,4.746,-46.18,4.17,1.21,.251,ebony,marble)
  for(const s of sides){
    box(s*1.594,2.672,-45.914,.089,2.943,.211,bronze,gold)
    box(s*1.801,2.803,-45.958,.382,3.224,.377,0x313738,marble)
    for(let a=-1;a<=1;a++)box(s*1.801+a*.095,2.8,-45.745,.042,3.2,.062,brass,gold)
    box(s*2.205,2.01,-45.752,.24,.147,.636,bronze,gold)
    lamp(k,s*2.205,2.027,-45.523,1.24)
  }
  plane(0,4.361,-45.851,3.213,.414,0xffffff,letter(k,'T H E    M E R I D I A N'))
  // Cantilevered steel and glass canopy with three ranks of bulbs.
  at(0,.73,0,0,()=>{
    box(0,4.267,-44.219,7.023,.591,3.969,green,marble)
    for(let i=-4;i<=4;i++)box(.749*i,4.578,-44.226,.033,.048,3.67,bronze,gold)
    for(const z of [-42.463,-44.22,-45.757])box(0,4.581,z,6.92,.054,.043,bronze,gold)
    box(0,4.263,-42.209,7.329,.804,.149,bronze,gold)
    plane(0,4.264,-42.121,7.224,.758,0xffffff,name)
    for(const s of sides){
      box(s*3.502,4.292,-44.127,.131,.728,3.738,ink,marble)
      for(const y of [3.886,4.64]){
        if(s<0)box(0,y,-42.113,7.454,.065,.136,brass,gold)
        box(s*3.574,y,-44.06,.103,.066,3.956,brass,gold)
      }
      for(const z of [-42.45,-43.786])rod([s*3.184,4.588,z],[s*3.184,6.78,-45.839],.042,bronze,gold)
      for(let j=0;j<14;j++)ball(s*3.591,4.259,-42.395-j*.25,.032,.044,.044,0xffdd93,basic,6)
    }
    for(let j=-20;j<=20;j++){
      const x=j*.178
      for(const y of [3.825,4.696]){
        ball(x,y,-42.061,.037,.036,.036,cream,basic,6)
        if(j%2===0)halo(x,y,-42.023,.636,.436,0xffb248,.39)
      }
    }
    for(let i=-3;i<=3;i++){
      box(i*.896,3.939,-44.135,.035,.107,3.865,brass,gold)
      for(let j=0;j<5;j++){
        const z=-42.54-j*.739
        box(i*.896,3.874,z,.56,.049,.422,0xffd98c,basic)
        halo(i*.896,3.833,z,1.33,.758,0xffab4a,.22)
      }
    }
  })
  const blade=k.unlit(surface(128,768,(c,w,h)=>{
    c.fillStyle='#29131c';c.fillRect(0,0,w,h)
    c.textAlign='center';c.fillStyle='#ffc684';c.shadowColor='#ff4b1b';c.shadowBlur=13
    c.font='bold 108px Georgia'
    Array.from('HOTEL').forEach((v,i)=>c.fillText(v,64,121+133*i))
    star(c,64,711,53)
  }))
  at(6.331,7.4,-44.913,-.694,()=>{
    box(0,0,0,1.291,7.276,.519,ink,gold)
    for(const s of sides){
      plane(0,0,s*.261,1.157,7.151,0xffffff,blade,[0,s<0?PI:0,0])
      box(s*.608,0,.279,.034,7.226,.03,0xff733e,basic)
    }
    for(let j=-3;j<=3;j++)halo(0,j,.344,2.1,2.695,0xff5222,.32)
  })
  return t=>{
    vestibule.visible=t>24.7
    for(let i=0;i<2;i++){
      leaves[i].rotation.y=count===1&&i===1?0:entranceAngle(t,sides[i])
    }
  }
}

// A shallow continuation of the lobby behind the entrance gives the
// view through the swinging doors real parallax, including the far desk.
function anteroom(k,pane){
  const {box,plane,cyl,ring,rod,basic,marble,gold,wood,halo,pool}=k
  const teal=0x10363f,ivory=0xf8e7ce,gilt=0xe8bf7b
  const carpet=k.phong(surface(384,256,(c,w,h)=>{
    c.fillStyle='#892432';c.fillRect(0,0,w,h)
    for(const s of sides){
      for(const a of [140,145,173,179]){
        c.fillStyle='#ebba68';c.fillRect(192+s*a,0,2,h)
      }
      for(let i=0;i<9;i++){
        const x=192+s*159,y=i*32
        path(c,[[x,y-16],[x+10,y],[x,y+16],[x-10,y],[x,y-16]],null,'#f2c58e',2)
      }
    }
    noise(c,w,h,k.rnd,37,true)
  },true),8,0x1d1511)
  const crest=k.unlit(surface(512,512,(c,w,h)=>{
    c.fillStyle='#10363f';c.fillRect(0,0,w,h)
    radial(c,245,215,332,[[0,'#edca7d69'],[1,'#05131018']])
    star(c,256,256,238)
  }))
  box(0,1.13,-51.396,12,.14,10.618,teal,marble)
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    const x=(i+j)*.695,z=-51.362+(i-j)*.695
    if(Math.abs(x)<5.85&&Math.abs(z+51.36)<4.94)
      plane(x,1.205,z,.959,.959,(i+j)%2?0xd3bdac:ivory,marble,[-PI/2,PI/4,0])
  }
  plane(0,1.213,-50.351,2.71,8.53,0xffffff,carpet,flat,1,8)
  box(0,1.212,-46.068,3.157,.02,.087,gilt,gold)
  box(0,4.59,-56.198,12,7,.335,teal,marble)
  box(0,7.12,-51.31,12,.11,10.52,0x754832,wood)
  box(0,3.79,-55.82,3.89,5.35,.32,0x291919,wood)
  plane(0,4.09,-55.635,3.44,3.44,0xffffff,crest)
  box(0,1.782,-54.379,5.03,1.17,.857,0x522624,wood)
  for(const y of [1.36,2.189,2.317])box(0,y,-54.361,5.18,.083,1.034,gilt,gold)
  for(let j=-15;j<=15;j++)box(j*.16,1.764,-53.938,.021,.754,.056,bronze,gold)
  for(const s of sides){
    box(s*5.94,4.16,-51.546,.151,6.03,10.7,teal,marble)
    for(const z of [-48.114,-51.348,-54.812]){
      const x=s*(z<-53?2.259:2.14)
      cyl(x,3.989,z,.269,5.62,teal,marble,16)
      for(let i=0;i<12;i++){
        const a=i*PI/6
        cyl(x+.268*sin(a),3.78,z+.268*cos(a),.032,4.57,bronze,gold,5)
      }
      for(const y of [1.32,1.490,1.614,5.925,6.129,6.344])
        cyl(x,y,z,.38,.119,gilt,gold,16,.352)
      box(s*3.81,3.909,z-1.512,.264,4.681,3.3,bronze,gold)
      plane(s*3.659,3.914,z-1.515,3.111,4.51,0xffefcb,pane,[0,-s*PI/2,0])
      lamp(k,x*.856,2.84,z+.114,1.024)
      pool(x*.784,3.14,z+.24,3.56,0xffbc68,1.95)
    }
    for(let j=0;j<10;j++){
      const x=s*(3.45+j*.076),z=-51.29-.36*j
      box(x,1.28+j*.105,z,1.962,.177,.393,ivory,marble)
      rod([x-s*.94,1.343+j*.105,z],[x-s*.94,2.167+j*.105,z],.024,gilt,gold)
    }
    rod([s*2.49,2.167,-51.29],[s*3.211,3.141,-54.558],.053,gilt,gold)
    lamp(k,1.572*s,2.315,-54.122,.795)
    halo(s*1.572,2.729,-54.122,2.25,2.25,0xffaa43,.47)
  }
  rod([0,7.02,-51.634],[0,5.02,-51.634],.054,gilt,gold)
  for(let i=0;i<3;i++){
    const y=5.212-.352*i,r=1.21-.294*i
    cyl(0,y,-51.634,r,.362,0xffdd9f,basic,28)
    ring(0,y-.185,-51.634,r,.043,gilt,gold,flat)
    for(let j=0;j<24;j++){
      const a=PI*j/12
      box(r*sin(a),y,-51.634+r*cos(a),.103,.468,.093,j%2?gilt:cream,j%2?gold:basic,[0,a,0])
    }
  }
  halo(0,4.72,-51.33,6.09,3.14,0xffab52,.48)
  pool(0,4.12,-51.404,5.09,0xffca87,2.46)
}
