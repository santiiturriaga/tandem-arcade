import {PI,sides,surface,noise} from '../mystery/world/noirKit.js'

const brass=0xb78346,ink=0x1b1621,cream=0xe3cea7,half=PI/2

export function envelope(k,x,z,angle){
  k.at(x,.016,z,angle,()=>{
    k.shade(0,0,.4,.27,-.008)
    k.box(0,0,0,.23,.006,.134,cream)
    for(const s of sides)k.rod([s*.113,.004,-.064],[0,.004,.024],.0016,0x875f43)
    k.cyl(0,.006,.019,.014,.005,0x932735,k.wood)
  })
}

// An abandoned breakfast service. Rolled napkin, a cup of cold tea and a
// half-eaten slice of toast on the saucer, just outside the guest's door.
export function tray(k,x,z,yaw){
  const {at,box,rod,cyl,ring,ball,wood,gold,shade}=k
  at(x,0,z,yaw,()=>{
    shade(0,0,.92,.63,.02)
    box(0,.042,0,.548,.05,.347,0x6f3926,wood)
    box(0,.069,0,.503,.008,.309,cream)
    for(const s of sides){
      box(0,.075,s*.172,.55,.03,.016,brass,gold)
      box(.267*s,.075,0,.016,.03,.347,brass,gold)
      rod([.28*s,.105,-.08],[.28*s,.105,.08],.01,brass,gold)
      for(const d of sides)rod([.267*s,.088,.08*d],[.28*s,.105,.08*d],.009,brass,gold)
    }
    cyl(-.145,.08,-.045,.077,.014,cream,k.matte,18,.09)
    cyl(-.145,.13,-.045,.033,.087,cream,k.matte,18,.059)
    cyl(-.145,.174,-.045,.052,.004,0x321316)
    ring(-.201,.134,-.045,.025,.006,cream,k.matte)
    cyl(.073,.083,0,.094,.015,cream,k.matte,20,.117)
    ring(.073,.093,0,.104,.004,brass,gold,[half,0,0])
    box(.075,.103,.015,.101,.023,.071,0xc38c47,wood,[0,.31,0])
    for(let j=0;j<7;j++)ball(.104+.024*Math.sin(j),.095,-.043+j*.003,.005,.004,.004,brass)
    cyl(-.137,.099,.106,.024,.155,cream,k.matte,9,.024,[0,0,half])
    cyl(-.137,.099,.106,.027,.035,brass,gold,9,.027,[0,0,half])
  })
}

export function windowBay(k,x,z,yaw){
  const {box,at,plane,wood,gold,rnd}=k
  k.rainGlass??=k.unlit(surface(384,448,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#102035');g.addColorStop(.52,'#4c6380');g.addColorStop(1,'#12172e')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<10;j++){
      const u=j*42-6,v=147+rnd()*174
      c.fillStyle='#10172b';c.fillRect(u,v,45,h)
      c.fillRect(u+12,v-12,18,18);c.fillRect(u+22,v-33,2,34)
      for(let i=0;i<3;i++)for(let a=v+8;a<h;a+=11)if(rnd()<.24){
        c.fillStyle=rnd()<.6?'#c0a471':'#415567';c.fillRect(u+7+i*11,a,5,7)
      }
    }
    for(let i=0;i<800;i++){
      c.fillStyle='#c5deff31';c.fillRect(rnd()*w,rnd()*h,.5+rnd(),rnd()**4*61+2)
    }
    noise(c,w,h,rnd,13)
  }))
  at(x,0,z,yaw,()=>{
    box(0,1.947,.079,1.92,2.014,.153,ink,wood)
    plane(0,1.947,.158,1.728,1.862,0xffffff,k.rainGlass)
    for(const u of [-.875,-.443,0,.443,.875])box(u,1.947,.18,.043,1.878,.043,0x483038,wood)
    for(const v of [1.08,1.91,2.54,2.888])box(0,v,.19,1.78,.041,.041,brass,gold)
    for(const s of sides)for(let j=0;j<6;j++){
      const a=s*(.77+.043*j),y=2.016+j*.014
      box(a,y,.227+.029*(j%2),.07,2.06,.064,j%2?0x4a1426:0x81243a,wood)
      box(a,y-.283,.266+.029*(j%2),.071,.07,.039,brass,gold)
    }
    box(0,1,.168,2.13,.078,.29,0x7c5131,wood)
    box(0,2.993,.124,2.14,.123,.288,brass,gold)
    k.pool(0,1.66,.61,3.6,0x6c9aff,4.8)
  })
}
