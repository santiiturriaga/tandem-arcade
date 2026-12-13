import * as T from 'three'
import {surface, path, radial, noise, oval, sides, PI, tau} from '../mystery/world/noirKit.js'

const {sin,cos}=Math
function gradient(c,w,h,colors) {
  const g=c.createLinearGradient(0,0,0,h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  c.fillStyle=g
  c.fillRect(0,0,w,h)
}

// A long painted skyline sits well behind the rain, so the towers move
// past the mullions as one walks through a suite.
function* manhattan({rnd,choose}){
  const map=surface(2048,1024,()=>{},true)
  const {width:w,height:h}=map.image,c=map.image.getContext('2d')
  gradient(c,w,h,['#09111d','#233952','#92b0bb','#556d80','#1e2939'])
  radial(c,953,397,377,[[0,'#e2f7ffcd'],[.52,'#87bcde46'],[1,'#678aac00']])
  for(let j=0;j<1400;j++){
    const y=140+370*rnd(),x=w*rnd()
    oval(c,x,y,30+rnd()*216,4+rnd()*18,sin(x*.011+y*.035)>-.2?'#111c3111':'#ffffef09',-.075)
  }
  yield
  function tower(x,y,b,level,spire=false) {
    const col=['#556b7e','#384e64','#20334a','#111e2e'][level]
    function section(x,y,b,h){
      c.fillStyle=col;c.fillRect(x,y,b,h)
      c.fillStyle='#050b1680';c.fillRect(x+b*.71,y,b*.29,h)
      c.fillStyle='#9bb9cd7a';c.fillRect(x,y,b,1)
      const s=4+level*1.6
      for(let i=x+4;i<x+b-3;i+=s){
        c.fillStyle='#00061322';c.fillRect(i,y+2,s*.61,h-2)
        for(let j=y+6;j<y+h-3;j+=s*1.26){
          if(rnd()>.61)continue
          c.fillStyle=choose(['#fddb947e','#899eb34a','#f6fbff37','#e2ab6080','#f6d68fc9','#f9bd676c'])
          c.fillRect(i,j,s*.43,s*.62)
        }
      }
    }
    if(spire){
      const m=x+b*.5
      section(m-b*.28,y-62,b*.56,65)
      section(m-b*.19,y-114,b*.38,54)
      section(m-b*.11,y-119,b*.22,18)
      path(c,[[m-6,y-119],[m-2,y-157],[m,y-194],[m+2,y-157],[m+6,y-119]],col)
      c.fillStyle='#ffe3ae';c.fillRect(m-1,y-162,2,41)
      for(let i=-3;i<=3;i++)c.fillRect(m+4*i-1,y-111,2,21)
      radial(c,m,y-104,50,[[0,'#ffcb765c'],[1,'#ffd77a00']])
      oval(c,m,y-184,1.6,1.6,'#ff5838')
    }else if(rnd()<.6){
      section(x+b*.2,y-10,b*.6,11)
      c.fillStyle=col;c.fillRect(x+4,y-34,1,35)
    }else if(rnd()<.67){
      c.fillStyle=col;c.fillRect(x+4,y-23,14,18)
      path(c,[[x+2,y-23],[x+11,y-29],[x+20,y-23]],col)
      for(const i of [6,16])c.fillRect(x+i,y-8,1.7,11)
    }
    section(x,y,b,h-y)
  }
  for(let l=0;l<4;l++){
    let x=-23,n=0
    while(x<w){
      const b=21+l*13+rnd()*37,y=485+58*l-rnd()*(100+29*l)
      tower(x,y,b,l);x+=b+rnd()*13-8
      if(++n%9===0)yield
    }
    if(l===1)for(const [x,y,b] of [[102,466,93],[919,420,113],[1661,469,87]])tower(x,y,b,2,true)
    yield
  }
  gradient(c,w,h,['#44678819','#94ccf116','#27364600','#07101b79','#060b13'])
  yield
  for(let y=0;y<h;y+=128){
    const strip=c.getImageData(0,y,w,128),p=strip.data
    for(let j=0;j<p.length;j+=4){
      const d=(rnd()-.5)*11
      p[j]+=d;p[j+1]+=d;p[j+2]+=d
    }
    c.putImageData(strip,0,y)
    if(y+128<h)yield
  }
  return map
}

function carpet({rnd}){
  return surface(768,768,(c,w,h)=>{
    c.fillStyle='#811d2c';c.fillRect(0,0,w,h)
    function motif(x,y,r){
      c.save();c.translate(x,y);c.scale(r,r)
      for(let n=0;n<8;n++){
        c.rotate(PI/4)
        path(c,[[0,.05],[-.19,.53],[0,.85],[.19,.53],[0,.05]],n%2?'#612132':'#472232','#d69b5b',.023)
        path(c,[[-.09,.52],[0,.72],[.09,.52],[0,.32]],'#bc7245')
      }
      oval(c,0,0,.22,.22,'#c68b52');oval(c,0,0,.15,.15,'#372935')
      c.restore()
    }
    for(let i=-1;i<13;i++)for(let j=0;j<12;j++){
      const x=i*64,y=j*64+32
      path(c,[[x-64,y],[x,y-64],[x+64,y],[x,y+64],[x-64,y]],null,'#ca7b5355',3)
      motif(x,y,(i+j)%2?11:25)
    }
    for(let i=0;i<2;i++){
      const x=192+384*i,y=384
      for(const [r,color] of [[172,'#311e29'],[164,'#d09556'],[159,'#5f2535'],[151,'#a9583a'],[148,'#402631']]){
        path(c,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],color)
      }
      motif(x,y,139)
      for(const s of sides)for(const t of sides)motif(x+s*131,y+t*122,47)
    }
    for(const s of sides){
      c.save();if(s<0){c.translate(0,h);c.scale(1,-1)}
      for(const [y,a,color] of [[0,120,'#2c1820'],[5,110,'#d4894e'],[10,101,'#51222c'],[17,81,'#18272a'],[23,69,'#aa6841'],[26,63,'#292831'],[102,3,'#f39e58']]){
        c.fillStyle=color;c.fillRect(0,y,w,a)
      }
      for(let j=0;j<12;j++)motif(32+j*64,57,35)
      c.restore()
    }
    noise(c,w,h,rnd,45,true)
  },true)
}

function clockFace({rnd}){
  return surface(512,512,(c,w,h)=>{
    c.fillStyle='#221818';c.fillRect(0,0,w,h)
    radial(c,256,256,253,[[0,'#fff7d9'],[.72,'#e4cc9e'],[.95,'#c19a64'],[1,'#432b24']])
    c.translate(256,256)
    for(let i=0;i<60;i++){
      c.fillStyle='#281a17';c.fillRect(-1.5,-227,3,i%5?8:14)
      if(i%5===0){
        c.font='bold 44px Georgia';c.textAlign='center'
        c.fillText(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5],0,-161)
      }
      c.rotate(tau/60)
    }
    c.font='bold 17px Georgia';c.fillText('M E R I D I A N',0,-70)
    c.font='italic 15px Georgia';c.fillText('New York',0,88)
    noise(c,w,h,rnd,18)
  })
}

function warning({rnd}){
  return surface(768,480,(c,w,h)=>{
    const glyphs={
      G:[[.95,.16],[.66,.01],[.18,.13],[0,.66],[.21,.93],[.88,1],[.94,.58],[.5,.61]],
      O:[[.48,.02],[.09,.15],[0,.67],[.21,.96],[.71,1],[.94,.68],[.89,.21],[.61,0],[.33,.06]],
      B:[[0,1],[.05,.01],[.68,.08],[.86,.24],[.75,.39],[.14,.48],[.87,.55],[.99,.8],[.61,.97],[0,.94]],
      A:[[0,1],[.49,0],[.96,.99],null,[.17,.65],[.93,.69]],
      C:[[.91,.17],[.68,.01],[.21,.13],[.04,.54],[.08,.89],[.64,.99],[1,.8]],
      K:[[0,.01],[.06,.99],null,[.96,0],[.12,.54],[.94,.99]]
    }
    c.lineCap='round';c.lineJoin='round'
    for(const [word,x,y] of [['GO',220,38],['BACK',65,241]]){
      for(let i=0;i<word.length;i++){
        c.save();c.translate(x+i*160,y+rnd()*20);c.rotate(rnd()*.24-.12)
        let prev
        for(const p of glyphs[word[i]]){
          if(p&&prev){
            for(let j=0;j<13;j++)path(c,[[prev[0]*119+rnd()*11,prev[1]*140+rnd()*7],[p[0]*119+rnd()*13,p[1]*140+rnd()*10]],null,j?'#5205078a':'#3e0809',j?rnd()*7:10)
            if(rnd()<.68)path(c,[[p[0]*119+5,p[1]*140],[p[0]*119+6,p[1]*140+rnd()*71]],null,'#700707c9',2+rnd()*3)
          }
          prev=p
        }
        c.restore()
      }
    }
  })
}

function prints({rnd}){
  return surface(1024,512,c=>{
    for(const [x,y,s,a] of [[157,291,.87,-.34],[290,199,-.71,.19],[695,302,1,.22],[849,241,-.84,-.2],[596,131,.48,.41]]){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,Math.abs(s))
      c.shadowBlur=7;c.shadowColor='#d7edf8'
      const ink='#d8e6e4e0'
      oval(c,0,1,40,50,ink,-.03)
      oval(c,-39,-5,14,43,ink,-.67)
      for(let j=0;j<4;j++){
        const t=[-37,-14,10,33][j]
        oval(c,t,-66,9.8,[36,49,45,31][j],ink,t*.007)
        oval(c,t*1.3,-[107,121,118,98][j],9.5,14,ink,t*.007)
      }
      c.shadowBlur=0
      for(let j=0;j<12;j++){
        const x=rnd()*68-34
        path(c,[[x,12],[x+2,40+rnd()*117]],null,'#d3f1ffa3',rnd()*4)
      }
      c.globalCompositeOperation='destination-out'
      for(let j=0;j<560;j++)oval(c,rnd()*155-77,rnd()*200-140,rnd()*2,rnd()*4,'#000000ac')
      c.restore()
    }
  })
}

export function* suiteFinishes(k){
  const {rnd,phong,unlit}=k
  const skyline=unlit(yield* manhattan(k),{fog:false})
  skyline.map.wrapT=T.ClampToEdgeWrapping
  yield
  const rain=unlit(surface(512,512,c=>{
    for(let i=0;i<310;i++){
      const x=rnd()*512,y=rnd()*512
      path(c,[[x,y],[x+4,y-8-rnd()*28]],null,'#c3e3fa77',.3+rnd())
    }
  },true),{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  yield
  const drops=unlit(surface(512,512,c=>{
    for(let j=0;j<1100;j++){
      const x=rnd()*512,y=rnd()*512,r=.4+rnd()**4*2.7
      oval(c,x,y,r,r*1.47,'#05162b6b')
      oval(c,x,y+r*.58,r*.8,r*.52,'#e0fbff8a')
      if(j%8===0)path(c,[[x,y],[x+.5,y-17],[x-1,y-rnd()*93]],null,'#a4d8ef36',.85)
    }
  },true),{transparent:true,depthWrite:false})
  yield
  const textile=phong(surface(128,128,(c,w,h)=>{
    c.fillStyle='#f3e7d9';c.fillRect(0,0,w,h);noise(c,w,h,rnd,32,true)
  },true),11,0x180e10,{side:T.DoubleSide})
  const paper=phong(surface(256,384,(c,w,h)=>{
    c.fillStyle='#decfba';c.fillRect(0,0,w,h)
    for(let i=-1;i<=2;i++)for(let j=0;j<=4;j++){
      const x=i*128+(j%2)*64,y=j*96
      for(let n=-5;n<=5;n++){
        const a=n*.21
        path(c,[[x,y+53],[x+sin(a)*64,y+37-cos(a)*84]],null,'#75583b96',2)
        oval(c,x+sin(a)*64,y+37-cos(a)*84,3.6,6,'#ffe5a4bf',a)
      }
      path(c,[[x-64,y-42],[x,y+54],[x+64,y-42]],null,'#62483782',2.3)
    }
    noise(c,w,h,rnd,26,true)
  },true),6,0x090706)
  yield
  const parquet=phong(surface(512,512,(c,w,h)=>{
    c.fillStyle='#1d110e';c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++)for(let j=-1;j<3;j++){
      const x=256*j+i%3*85,y=i*32
      c.fillStyle=k.choose(['#8b5038','#7f4126','#995e39','#995335','#7f4a36']);c.fillRect(x,y,255,31)
      for(let a=0;a<31;a++)oval(c,x+rnd()*255,y+rnd()*31,rnd()*56,rnd()*.8,rnd()<.45?'#39190437':'#ffd39f22')
    }
    noise(c,w,h,rnd,17)
  },true),28,0x443023)
  yield
  const runner=phong(carpet(k),4,0x0a0304)
  yield
  const face=phong(clockFace(k),10,0x111111,{emissive:0x32281e})
  const message=phong(warning(k),10,0x1a0906,{transparent:true,depthWrite:false})
  yield
  const palms=unlit(prints(k),{transparent:true,depthWrite:false})
  const glow=unlit(surface(128,128,c=>radial(c,64,64,64,[[0,'#fff1cebb'],[.41,'#fcb76a75'],[.81,'#f77e361a'],[1,'#fa964200']])),
    {transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const candlelight=glow.clone(),flame=unlit()
  candlelight.side=T.DoubleSide
  return {candlelight,flame,skyline,rain,drops,textile,paper,parquet,runner,face,message,palms,glow,velvet:textile}
}
export function curtain(k,x,z,s,width,high,low,color){
  const nx=28,ny=10,g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position
  function fold(u,v){
    const wave=cos(tau*(u*4+.094*sin(v*3.9+u)))
    const pinch=Math.exp(-11*(v-.41)**2)
    return [x+s*width*(u+.52*pinch*(1-u)),low+(high-low)*v+.039*wave*(1-v),z+.091*wave+.074*sin(u*PI)]
  }
  for(let j=0;j<p.count;j++)p.setXYZ(j,...fold(j%(nx+1)/nx,1-Math.floor(j/(nx+1))/ny))
  g.computeVertexNormals();k.add(g,k.matrix(0,0,0,1,1,1),color,k.textile,4,8)
  k.pipe(Array.from({length:13},(_,i)=>fold(0,i/12)),.018,0xdfaa5f,k.gold,18)
  for(const d of [0,.047])k.rod([x+s*.49*width,1.49+d,z+.149],[x+s*width,1.564+d,z+.151],.022,0xe1b359,k.gold)
}
