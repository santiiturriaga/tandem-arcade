import * as T from 'three'
import {sculpt,tau} from './piecesKit.js'
import {surface,noise} from '../mystery/world/noirKit.js'
import {rng} from '../lib/kit.js'

const sides=[-1,1]
const cream=0xfff5da,rail=0xd4cdb6,steel=0x3d535d,rubber=0x172128,cable=0x272d2e
const timber=0xb27b44,brass=0xd89e50,vermilion=0xc54222
// Liner, container feeder, island ferry, harbour tug and fishing boat.
const fleet=[
  ['MERIDIAN',0x202f44,0xb53523,.212,.181],
  ['NORTH STAR',0x415d67,0xe48d3b,.227,.151],
  ['CALEDONIA',0x31576c,0xad3725,.235,.147],
  ['OTTER',0x244049,0xf5a62b,.233,.127],
  ['TIDELINE',0x19716f,0x22787a,.191,.139]
]

// One small atlas per design. Hull plates, scuppers and waterline stains
// share the upper strip. Horizontal deck surfaces sample the planking below.
function finish(m,n,half,deck,hull,random){
  const geo=m.geometry(),{position:p,color:c,normal}=geo.attributes
  const uv=new Float32Array(p.count*2),tone=new T.Color(),base=new T.Color(hull)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    tone.fromBufferAttribute(c,i)
    const plate=Math.abs(tone.b-base.b)<.0001&&y<=deck+.05
    const planks=!plate&&normal.getY(i)>.8
    uv[i*2]=.5+.49*x/half*(z<0&&plate?-1:1)
    uv[i*2+1]=planks?.18+.62*z:plate?.62+.32*(y-.08)/deck:.4+.26*y
    // A little occlusion below the promenade and along the keel.
    const shade=(.91+random()*.1)*(plate?.76+.23*Math.min(1,y/deck):planks?1:.89)
    tone.multiplyScalar(shade).toArray(c.array,i*3)
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  const map=surface(1024,384,(ctx,w,h)=>{
    ctx.fillStyle='#fffdf8'
    ctx.fillRect(0,0,w,h)
    for(let j=0;j<3;j++){
      const y=77+42*j
      ctx.fillStyle='#2d1e1840'
      ctx.fillRect(0,y,w,1.5)
      for(let x=19+(j%2)*23;x<w;x+=53){
        ctx.fillStyle='#37251d60'
        ctx.fillRect(x,y,1,42)
        ctx.fillStyle='#30221c12'
        if(random()>.5)ctx.fillRect(x,y,52,41)
      }
    }
    for(let i=0;i<580;i++){
      const x=random()*w,y=60+random()**2*84,d=3+random()**2*66
      const gradient=ctx.createLinearGradient(x,y,x,y+d)
      gradient.addColorStop(0,'rgba(138,57,22,'+random()*.85+')')
      gradient.addColorStop(1,'rgba(180,86,40,0)')
      ctx.fillStyle=gradient
      ctx.fillRect(x,y,.4+random()**4*8,d)
    }
    for(let y=255;y<h;y+=7){
      ctx.fillStyle='#42271360'
      ctx.fillRect(0,y,w,1)
      for(let x=-random()*110;x<w;x+=110){
        ctx.fillStyle='rgba(82,47,18,'+random()*.23+')'
        ctx.fillRect(x,y,109,7)
        ctx.fillStyle='#42271380'
        ctx.fillRect(x,y,1,7)
      }
    }
    noise(ctx,w,h,random,39)
  })
  return new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.68,metalness:.09}))
}

export function makeShip(length,n=length===4?0:length===3?1:3){
  const ship=new T.Group(),m=sculpt(),{box,rod,ball,path,loft}=m
  const [name,hull,paint,beam,deck]=fleet[n],half=(length*.74-.09)/2,random=rng(123+n)
  ship.name=name
  const stacks=ship.userData.stacks=[]
  const post=(color,x,y,z,h,r,r2=r,res=8)=>rod(color,[x,y,z],[x,y+h,z],r,r2,res)
  const wire=(a,b,r=.0016)=>rod(cable,a,b,r,r,4)
  const profile=[[-1,n===1?.6:.28],[-.979,.61],[-.91,.88],[-.79,.975],[-.56,1],[.35,1],[.53,.957],[.67,.837],[.79,.624],[.9,.309],[1,.012]]
  const line=(y,b=1,l=1,s=1)=>profile.map(([x,z])=>[x*l*half,y+.047*Math.max(0,x)**4+.009*Math.max(0,-x)**6,b*z*beam*s])
  const row=(y,w=1,l=1)=>[...line(y,w,l),...line(y,w,l,-1).reverse()]
  loft(0x802d25,[row(-.176,.21,.73),row(-.143,.57,.86),row(-.085,.77,.91),row(.054,.929,.97)])
  loft(0xf3dfb9,[row(.054,.929,.97),row(.061,.934,.972)],false)
  loft(hull,[row(.061,.934,.972),row(deck-.017,.99,.998),row(deck)],false)
  loft(n===0?brass:n===3?rubber:cream,[row(deck),row(deck+.008)],false)
  // Span the deck athwartships at every station, following the bow rise.
  loft(n===0?0xbe9261:0x857c69,line(deck+.011,1,1).map(([x,y,z])=>
    [[x,y,z],[x,y-.004,z],[x,y-.004,-z],[x,y,-z]]))
  const floor=deck+.011
  function railing(a,b,count,h=.033){
    const point=(u,y)=>a.map((x,i)=>x+(b[i]-x)*u+(i===1?y:0))
    for(const y of [h*.5,h])rod(rail,point(0,y),point(1,y),.0018,.0018,4)
    for(let j=0;j<count;j++)rod(rail,point(j/count,0),point(j/count,h),.0021,.0021,4)
  }
  for(const s of sides){
    const rim=line(floor,.979,.994,s)
    for(let i=1;i<rim.length;i++){
      const a=rim[i-1],b=rim[i]
      railing(a,b,Math.ceil((b[0]-a[0])/.086),length===2?.049:.034)
    }
    for(const x of [-.72,.62]){
      const z=s*beam*(x<0?.68:.52)
      box(steel,x*half,floor+.003,z,.078,.006,.034)
      for(const a of [-.021,.021])post(rubber,x*half+a,floor,z,.029,.009,.011)
    }
    if(n===0||n===2){
      for(let i=0;i<(n===0?21:13);i++){
        const x=half*(-.55+i*(n===0?.045:.074))
        if(i%7===6)continue
        const z=s*beam*.975
        ball(0xb29771,x,deck-.042,z,.008,.008,.005,0,0,6)
        ball(0x0b1826,x,deck-.042,z+s*.002,.006,.006,.005,0,0,6)
      }
    }
  }
  function house(x,y,width,depth,height,wall=cream,roof=rail){
    box(wall,x,y+height/2,0,width,height,depth)
    box(steel,x,y+height-.005,0,width+.017,.009,depth+.018)
    box(roof,x,y+height+.002,0,width+.034,.01,depth+.038)
    for(const s of sides)for(const front of [false,true]){
      const span=front?depth:width,panes=Math.max(3,Math.round(span/.055))
      for(let i=0;i<panes;i++){
        const a=span*((i+.5)/panes-.5),w=span/panes*.81
        const glass=random()<.09?0xe4ac61:random()<.5?0x193645:0x2d5261
        box(glass,x+(front?s*width/2:a),y+height*.55,front?a:s*depth/2,front?.006:w,height*.43,front?w:.006)
      }
    }
    return y+height+.007
  }
  function funnel(x,y,z,h,r,lean=.15){
    const at=t=>[x-lean*t*h,y+t*h,z]
    for(const [a,b,color,w] of [[0,.18,steel,1.1],[.18,.8,paint,1],[.55,.66,cream,1.016],[.8,1,rubber,1.015],[1,1.012,0x0b1014,.85]])
      rod(color,at(a),at(b),w*r,w*r,14)
    stacks.push(at(1))
  }
  function mast(x,y,h,shoal=false){
    const tip=[x,y+h,0]
    post(brass,x,y,0,h,.009,.0037)
    for(const s of sides){
      rod(rail,[x,y+h*.79,0],[x,y+h*.79,s*.083],.004,.002,5)
      wire([x,y+h*.9,0],[x,floor,s*beam*.68])
      if(!shoal)wire([x,y+h*.77,0],[x+Math.sign(x)*half*.163,floor+.03,s*.025])
    }
    for(let j=0;j<4;j++)box(j===1?cream:paint,x-.012-.023*j,y+h-.026,j%2*.005,.025,.044,.003,(j%2?1:-1)*.23)
    ball(cream,...tip,.008)
    return tip
  }
  function launch(x,y,z){
    const ring=(h,r)=>Array.from({length:12},(_,i)=>[x+.102*r*Math.sin(tau*i/12),y+h,z+.034*r*Math.cos(tau*i/12)])
    loft(cream,[ring(-.028,.56),ring(0,1)])
    loft(vermilion,[ring(0,1),ring(.015,.8)])
    for(const k of sides){
      const a=x+k*.066,b=z*.765
      path(rail,[[a,y-.053,b],[a,y+.038,b],[a,y+.044,z]],.0035,5)
      wire([a,y+.044,z],[a,y+.012,z])
    }
  }
  if(n===0){
    const mid=house(-.065,floor,1.94,.319,.074)
    const upper=house(-.054,mid,1.7,.267,.074)
    const top=house(-.113,upper,1.33,.213,.058)
    const bridge=house(.56,top,.245,.304,.081,cream,steel)
    for(const x of [-.511,-.082,.348])funnel(x,top,0,.211,.061)
    for(const s of sides){
      railing([-.923,mid,.165*s],[.864,mid,.165*s],23)
      for(let i=0;i<6;i++)launch(-.733+i*.233,upper+.034,.161*s)
      for(const x of [-.73,-.31,.125,.72]){
        post(cream,x,top,.073*s,.057,.013)
        ball(rail,x+.006,top+.056,.073*s,.021,.016,.017)
      }
      box(rail,.565,bridge+.008,s*.122,.205,.021,.008)
    }
    const fore=mast(.987,floor,.456),aft=mast(-1.12,floor,.428)
    wire(fore,aft,.0013)
    box(steel,-1.023,floor+.026,0,.126,.05,.211)
    box(timber,-1.023,floor+.054,0,.136,.009,.22)
  }else if(n===1){
    const roof=house(-.618,floor,.36,.32,.182)
    const top=house(-.577,roof,.254,.368,.083)
    funnel(-.768,roof,0,.18,.047)
    mast(-.579,top,.15,true)
    for(const s of sides)launch(-.617,roof-.077,s*.182)
    for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
      const layers=(i===3||i===1&&j===1)?1:2
      for(let k=0;k<layers;k++){
        const x=-.252+i*.277,y=floor+.055+k*.112,z=j*.118
        const color=[0xa65537,0x8e402a,0x48707d,0xc89742,0x4c7069][Math.floor(random()*5)]
        box(color,x,y,z,.271,.108,.112)
        for(let q=0;q<10;q++)box(color,x-.122+q*.027,y,z,.011,.111,.117)
        for(const a of sides)box(steel,x+.136,y,z+a*.024,.003,.096,.005)
      }
    }
    mast(.751,floor,.344)
  }else if(n===2){
    const mid=house(-.06,floor,1.52,.37,.113)
    const top=house(.107,mid,1.077,.291,.082)
    const cabin=house(.468,top,.314,.314,.076,cream,steel)
    mast(.486,cabin,.12,true)
    for(const s of sides){
      box(paint,-.531,mid+.047,s*.131,.189,.094,.091)
      funnel(-.53,mid+.094,s*.131,.15,.045,.29)
      launch(-.187,top+.036,s*.146)
      railing([-.767,mid,.191*s],[.696,mid,.191*s],19)
      railing([.01,top,.148*s],[.295,top,.148*s],5)
    }
    box(timber,.118,top+.007,0,.364,.012,.253)
  }else{
    const tug=n===3
    const roof=house(.057,floor,.57,.272,.104,tug?paint:cream)
    const top=house(.136,roof,.274,.303,.102,cream,tug?paint:steel)
    mast(.155,top,.159,true)
    if(tug){
      for(const s of sides){
        funnel(-.144,roof,s*.095,.172,.043,.22)
        box(rubber,-.036,deck-.01,s*beam,.778,.04,.024)
        for(let j=0;j<5;j++){
          const x=-.394+.168*j,z=s*(beam+.011)
          wire([x-.027,deck+.036,z],[x,deck-.017,z])
          for(let i=0;i<10;i++){
            const a=tau*i/10
            box(rubber,x+.043*Math.sin(a),deck-.022+.043*Math.cos(a),z,.03,.023,.032,0,0,-a)
          }
        }
      }
      post(steel,-.392,floor,0,.095,.064)
      post(brass,-.392,floor+.084,0,.02,.086)
    }else{
      funnel(-.129,roof,0,.139,.035)
      for(const s of sides){
        path(brass,[[-.481,floor,s*.13],[-.552,.379,s*.116],[-.552,.379,0]],.012)
        wire([-.552,.379,s*.116],[-.312,floor,s*.13])
        rod(steel,[-.397,floor+.074,s*.096],[-.397,floor+.074,s*.106],.091)
      }
      rod(0x6f9181,[-.397,floor+.074,-.096],[-.397,floor+.074,.096],.064)
      for(let i=0;i<5;i++)ball(0xdb7939,-.396,.289,i*.038-.076,.02)
      wire([-.552,.379,0],[.155,top+.12,0])
    }
  }
  ship.add(finish(m,n,half,deck,hull,random))
  return ship
}
