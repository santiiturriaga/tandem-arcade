import * as T from 'three'
import {surface,path,oval,radial,noise,PI,sides} from '../mystery/world/noirKit.js'

const flat=[-PI/2,0,0],ink=0x0e1926,steel=0x334256,trim=0x687587
const stores=['THE ASTOR','WAVERLY • BOOKS','LA  LUNE','MERCER & CO.','ROXY  CINEMA','PARK FLORIST','DELANEY’S','LEXINGTON']
const colors=['#6b2435','#283c48','#164043','#704932','#6c2038','#2b4842','#662433','#28394e']

function shops(k){
  const {rnd,choose}=k
  return k.unlit(surface(2048,1024,c=>{
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    for(let i=0;i<8;i++){
      c.save();c.translate((i%2)*1024,Math.floor(i/2)*256)
      c.beginPath();c.rect(0,0,1024,256);c.clip()
      const paint=colors[i]
      rect(0,0,1024,256,'#0d1824')
      rect(7,4,1010,55,paint)
      for(const y of [6,54])rect(8,y,1008,2,'#f1c77d')
      c.textAlign='center';c.font='bold 37px Georgia';c.fillStyle='#ffe3a2'
      c.shadowColor='#ffb14b';c.shadowBlur=8
      c.fillText(stores[i].split('').join(' '),512,44,851)
      for(let n=0;n<24;n++)for(const x of [19,1005])oval(c,x+(x===19?1:-1)*n*4,30,1.39,1.39,'#fff1cb')
      c.shadowBlur=0
      for(let j=0;j<9;j++){
        const x=17+j*111
        const g=c.createLinearGradient(0,63,0,238)
        ;['#654235',i%3===2?'#dfcaae':'#ffc17d','#784433','#2d2830'].forEach((a,b)=>g.addColorStop(b/3,a))
        rect(x,66,101,169,g)
        if(j===4){
          rect(x+5,72,91,169,paint);rect(x+13,76,75,115,'#65463d');rect(x+83,142,3,34,'#ffd484')
          rect(x+23,110,57,22,'#172532');c.fillStyle='#ffe1ae';c.font='bold 14px Georgia';c.fillText('OPEN',x+51,126)
        }else{
          for(let a=0;a<5;a++){
            const xx=x+14+rnd()*71
            const y=141+rnd()*58,h=223-y
            if(i%3===0){
              rect(xx-1,y-15,2,h+15,'#402833');oval(c,xx,y-15,8,11,'#3e2526')
              path(c,[[xx-16,y],[xx-4,y-6],[xx+6,y-6],[xx+16,y],[xx+13,y+23],[xx+9,y+17],[xx+15,y+52],[xx-15,y+52],[xx-8,y+17]],choose(['#57363a','#a16e49','#253642']))
            }else if(i===5){
              for(let a=0;a<10;a++)oval(c,xx+rnd()*26-13,y+rnd()*14,6,14,choose(['#344436','#38503d','#753344','#87604a']),rnd()*3)
              rect(xx-9,y+8,18,212-y,'#543137')
            }else{
              for(let a=0;a<3;a++)rect(xx-9,y+a*17,17,rnd()*12+7,choose(['#804839','#643c38','#a58456','#41313b']))
            }
          }
          for(let q=0;q<7;q++)rect(x+4+q*14,67,2,37,'#39293272')
          rect(x,102,101,4,'#392735')
          path(c,[[x,170],[x+57,68],[x+92,68],[x+3,218]],'#d1f4ff24')
          rect(x+49,106,4,124,'#3a2a2a')
        }
        rect(x-5,64,3,173,'#927153')
        if(j%2===0){
          rect(x+51,64,1,28,'#443539')
          oval(c,x+51,93,12,6,'#fff4cc')
          radial(c,x+51,96,63,[[0,'#ffed9e90'],[1,'#ffa74100']])
        }
      }
      c.restore()
    }
    noise(c,2048,1024,rnd,8)
  }),{fog:false})
}

function wetRoad(k){
  const {rnd}=k
  return k.unlit(surface(512,512,(c,w,h)=>{
    c.fillStyle='#192b3e';c.fillRect(0,0,w,h)
    for(let i=0;i<780;i++){
      const x=rnd()*w,y=rnd()*h,r=2+rnd()*19
      oval(c,x,y,r,r*.31,'#809bbe0d')
      path(c,[[x-r,y],[x,y-1],[x+r*.93,y+2]],null,'#739aba23',rnd())
    }
    noise(c,w,h,rnd,22)
  },true),{fog:false})
}

export function streetscape(k,facade){
  const {unlit,box,cyl,at,plane,choose,rnd,rod,halo}=k
  const walls=unlit(null,{fog:false}),glass=shops(k),wet=wetRoad(k)
  const spill=unlit(surface(256,256,(c,w,h)=>{
    radial(c,128,128,128,[[0,'#ffffffcf'],[.34,'#fbdbaf5c'],[1,'#efd6a500']])
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<850;i++){
      c.fillStyle='rgba(0,0,0,'+rnd()*.69+')'
      c.fillRect(rnd()*w,rnd()*h,7+rnd()*78,1+rnd()*3)
    }
  }),{transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})
  // Air over the next block is blue even when the power goes out inside.
  for(const m of [walls,facade,glass,wet])m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 cityView;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      cityView=mvPosition.xyz;
    `)
    s.fragmentShader='varying vec3 cityView;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,vec3(.067,.111,.184),smoothstep(11.,59.,length(cityView))*.83);
      #include <opaque_fragment>
    `)
  }
  const sidesOfBlock=[[0,-10,0,44],[18,0,-PI/2,20],[0,10,PI,44],[-26,0,PI/2,20]]
  plane(-4,-.58,0,190,190,0xffffff,wet,flat,26,26)
  // One piece for the island prevents coplanar sidewalk strips at corners.
  box(-4,-.456,0,50.8,.248,26.8,0x414b59,walls)
  // The office is set back from the dining wing. Fill the resulting
  // court with wet pavers, cast-iron benches and the hotel's box hedges.
  const paving=unlit(surface(512,512,(c,w,h)=>{
    c.fillStyle='#1b2838';c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*128,y=j*128
      c.fillStyle=choose(['#3b4857','#394756','#3c4b5e','#364454'])
      c.fillRect(x+1,y+1,126,126)
      c.fillStyle='#687384';c.fillRect(x+1,y+1,125,1)
      for(let n=0;n<48;n++)oval(c,x+rnd()*128,y+rnd()*128,1+rnd()*7,.4+rnd()*2,'#a5c3df15')
    }
    noise(c,w,h,rnd,26)
  },true),{fog:false})
  plane(-4,-.329,0,50.78,26.78,0xffffff,paving,flat,10.16,5.36)
  function planter(x,z){
    at(x,0,z,0,()=>{
      box(0,-.074,0,2.44,.484,.89,0x423e41,walls)
      box(0,.155,0,2.502,.109,.929,0x81745e,walls)
      box(0,.216,0,2.263,.038,.772,ink,walls)
      for(let i=-4;i<=4;i++)for(const q of sides){
        const green=choose([0x143329,0x224532,0x224337,0x253b31])
        k.ball(i*.228,.406+rnd()*.091,q*.141,.319,.268+rnd()*.21,.268,green,walls,6)
        for(let j=0;j<3;j++)
          k.ball(i*.227+rnd()*.143,.688+rnd()*.139,q*(.169+rnd()*.171),.061,.045,.059,
            choose([0xab5563,0xe9b5a1,0x873645,0x7e9563]),walls,4)
      }
      k.shade(0,0,3.44,1.714,-.321)
    })
  }
  function bench(x,z,yaw){
    at(x,0,z,yaw,()=>{
      for(const q of sides){
        box(q*.812,-.087,0,.092,.476,.424,ink,walls)
        box(q*.812,.352,-.214,.067,.619,.066,ink,walls,[.147,0,0])
        box(q*.812,.337,0,.066,.072,.575,ink,walls)
        box(q*.812,.215,.227,.054,.234,.057,ink,walls)
      }
      for(let j=0;j<4;j++){
        box(0,.161,j*.124-.148,1.883,.061,.105,0x764328,walls)
        box(0,.294+j*.117,-.222-j*.017,1.891,.089,.053,0x6e4432,walls,[.147,0,0])
      }
      k.shade(0,0,2.988,1.432,-.32)
    })
  }
  for(const z of [-2.38,-8.54])planter(-22.097,z)
  bench(-20.32,-5.582,-PI/2)
  bench(-24.093,-5.582,PI/2)
  function lamp(x,z){
    cyl(x,1.376,z,.083,3.372,ink,walls,9,.042)
    for(const [y,r,h] of [[-.039,.158,.561],[.334,.108,.144],[2.92,.145,.107],[3.483,.272,.088],[3.612,.063,.109]])
      cyl(x,y,z,r,h,ink,walls,8)
    cyl(x,3.193,z,.127,.48,0xffecc0,walls,8,.217)
    cyl(x,3.541,z,.276,.129,ink,walls,8,.061)
    for(const a of sides)for(const b of sides)rod([x+.099*a,2.96,z+.098*b],[x+.164*a,3.436,z+.164*b],.016,ink,walls,4)
    halo(x,3.21,z,3.76,3.76,0xffc370,.64)
    plane(x,-.322,z,4.94,4.96,0xffc794,spill,flat)
    plane(x,-.561,z-3.83,2.34,8.39,0xffbb75,spill,flat)
  }
  lamp(-23.869,-8.402)
  lamp(-20.174,-2.139)
  function waterTower(x,h,z){
    at(x,h,z,0,()=>{
      for(const q of sides)for(const r of sides)box(.764*q,.824,.764*r,.102,1.7,.102,ink,walls)
      for(const q of sides)rod([-.751,.127,.775*q],[.751,1.51,.775*q],.043,steel,walls,4)
      cyl(0,2.546,0,1.19,2.125,0x302c30,walls,14)
      cyl(0,3.944,0,1.347,.753,ink,walls,14,.049)
      for(const y of [1.61,2.23,2.924,3.419])cyl(0,y,0,1.214,.058,trim,walls,14)
      for(let i=0;i<7;i++)box(-1.195,1.317+i*.31,.388,.034,.036,.49,steel,walls)
    })
  }
  function escape(x,z,n){
    at(x,0,z,0,()=>{
      for(let j=0;j<n;j++){
        const y=3.42+j*3.01,q=j%2?1:-1
        box(0,y,.538,3.37,.104,1.149,ink,walls)
        for(const dy of [.32,.878])box(0,y+dy,1.076,3.368,.04,.042,ink,walls)
        for(let a=-6;a<=6;a++)box(.273*a,y+.423,1.078,.032,.87,.033,ink,walls)
        for(const s of sides)box(1.642*s,y+.881,.539,.042,.044,1.113,ink,walls)
        if(j+1===n)break
        for(const f of [.34,.891])rod([q*1.26,y,f],[-q*1.26,y+3,f],.049,ink,walls,4)
        for(let r=1;r<12;r++)box(q*(1.26-r*.21),y+r*.25,.614,.255,.045,.647,ink,walls)
      }
    })
  }
  function storefront(w,index){
    const sign=new T.PlaneGeometry(1,1),uv=sign.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,((index%2)+.002+uv.getX(j)*.996)/2,(3-Math.floor(index/2)+.006+uv.getY(j)*.988)/4)
    k.add(sign,k.matrix(0,1.355,.051,w-.394,3.37,1),0xffffff,glass)
    const awning=[0x722432,0x234350,0x16434a,0x49332b][index%4]
    box(0,3.182,.59,w-.27,.16,1.38,awning,walls,[.213,0,0])
    box(0,2.943,1.234,w-.286,.147,.074,awning,walls)
    box(0,2.876,1.267,w-.292,.038,.039,0xe9a962,walls)
    for(const q of sides){
      const x=q*(w/2-.176)
      box(x,1.341,.17,.307,3.391,.379,steel,walls)
      box(x,.022,.291,.367,.655,.344,trim,walls)
      plane(q*w*.212,-.314,1.28,5.51,5.348,0xe6a668,spill,flat)
      plane(q*w*.22,-.565,5.731,3.549,9.421,0xe58c58,spill,flat)
    }
  }
  function building(x,z,w,floors,shop,d=8.72){
    const base=shop>=0?3.247:-.336,h=base+floors*3.01
    const tint=choose([0xeadad4,0xcfaf9a,0xc8d9ed,0xb9b3bf,0xfff3ed])
    at(x,0,z,0,()=>{
      box(0,(h-.34)*.5,-d/2-.025,w,h+.34,d,ink,walls)
      plane(0,(base+h)*.5,0,w,h-base,tint,facade,null,Math.round(w/1.81)/6,floors/4)
      for(const q of sides){
        plane(q*(w/2+.014),(h-.34)*.5,-d/2,d,h+.34,0x879ab1,facade,[0,q*PI/2,0],Math.round(d/1.874)/6,(floors+1)/4)
        box(q*(w/2-.147),(h-.34)*.5,.037,.27,h+.34,.265,steel,walls)
      }
      for(const [y,c,depth] of [[h+.029,trim,.51],[h-.24,steel,.384],[base,steel,.28]])
        box(0,y,-d*.5,w+depth,.172,d+depth*2,c,walls)
      if(shop>=0){
        storefront(w,shop)
        if(shop%2===0)escape(w*.223,.04,Math.min(floors,5))
      }
      if(rnd()<.39)waterTower(-w*.189,h,-2.476)
      else{
        box(w*.226,h+.641,-1.964,2.496,1.273,2.518,steel,walls)
        cyl(-w*.274,h+1.058,-2.61,.364,2.13,ink,walls,8)
      }
      if(floors>=7){
        const spike=w*.067
        box(0,h+1.581,-d*.5,w*.673,3.15,d*.739,steel,walls)
        for(let j=-3;j<=3;j++)box(j*spike,h+1.498,-d*.121,.124,2.72,.243,0xe8b46e,walls)
        box(0,h+3.941,-d*.5,w*.324,1.613,d*.41,ink,walls)
        cyl(0,h+7.168,-d*.5,.171,5.126,steel,walls,6,.023)
        cyl(0,h+9.739,-d*.5,.102,.182,0xff553b,walls,6)
      }
    })
  }
  for(const [j,[x,z,angle,length]] of sidesOfBlock.entries()){
    const half=length/2
    at(x+(j===0||j===2?-4:0),0,z,angle,()=>{
      for(let a=-half;a<=half;a+=1.999){
        box(a,-.324,-1.721,.022,.011,3.246,0x242e3b,walls)
        box(a,-.564,-7.28,1.14,.011,.082,0xb0a178,walls)
      }
      box(0,-.328,-3.293,length+.83,.054,.191,trim,walls)
      for(let a=-half+1.78;a<half;a+=9.647)lamp(a,-2.899)
      const gap=j%2?2.88:5.54,span=half+3.43-gap,n=j%2?1:2,w=span/n
      const walk=length+(j%2?22.54:29.32)
      box(0,-.456,-12.967,walk,.248,3.39,0x374253,walls)
      box(0,-.336,-11.327,walk,.069,.18,trim,walls)
      for(const q of sides){
        for(let a=0;a<n;a++){
          const xx=q*(gap+w*(a+.5))
          building(xx,-14.493-rnd()*.22,w-.072,1+(a?2:0)+((j+a+(q===1?2:0))%3),(j*2+a+4+(q<0?3:0))%8)
        }
        building(q*(gap+6.1),-25.36-rnd()*2,11.82,5+((j+(q>0?1:0))%5),-1)
        building(q*(half+8.196),-27.2,11.547,4+Math.round(5*rnd()),-1)
        if(j%2===0)building(q*(half+19.283),-15.28,10.09,4+Math.round(3*rnd()),-1)
        for(let a=0;a<6;a++)box(q*(gap-.19),-.56,-16.81-a*3.51,.105,.017,2.027,0x85909c,walls)
      }
      for(let i=-5;i<=5;i++)box(0,-.56,-7.28+i*.689,2.39,.019,.268,0x94a0ae,walls)
      building(.619,-39.26,13.16,3+j%3,-1)
    })
  }
  return light=>{
    for(const m of [walls,glass,facade,wet,paving])m.color.copy(light)
  }
}
