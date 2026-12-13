'use strict';
/* Chimpillion • The hanging valley
   The landscape is painted once at native pixel resolution. Each plane has
   its own world-space palette and moves independently of the other two. */
(function () {
  'use strict';
  const {sin,cos,abs,min,max,sqrt,floor,ceil,round,pow,PI}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(x,b)), lerp=(a,b,t)=>a+(b-a)*t;
  function smooth(t){ t=clamp(t); return t*t*(3-2*t); }
  function color(hex){const c=parseInt(hex,16);return (0xff000000|(c>>16)|(c&65280)|((c&255)<<16))>>>0}
  const pal=s=>s.split(' ').map(color);
  function mix(a,b,t) {
    if(t<=0)return a;
    if(t>=1)return b;
    return (0xff000000|round(lerp(a&255,b&255,t))|round(lerp(a>>8&255,b>>8&255,t))<<8|round(lerp(a>>16&255,b>>16&255,t))<<16)>>>0;
  }
  function blend(a,b,t){return a.map((c,i)=>mix(c,b[i],t))}
  function ramp(a,v){ v=clamp(v,0,a.length-1); const i=floor(v); return mix(a[i],a[i+1],v-i); }
  let seed;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function R(a,b){return a+(b-a)*rnd()}
  function pick(a){return a[floor(rnd()*a.length)]}
  const PI2=PI*2;
  let W,H,S,WW,MOB,B,T,data,water,lights,skyPlate,clouds,foliage,blossoms,trail;
  function plane(h) {
    T=ceil(h)+2;
    B=new ImageData(W,T);
    data=new Uint32Array(B.data.buffer);
  }
  function bake(){
    const c=document.createElement('canvas');
    c.width=W; c.height=T;
    c.getContext('2d').putImageData(B,0,0);
    data=B=null;
    return c;
  }
  function dot(x,y,c) {
    x=round(x);y=round(y);
    if(x>=0&&x<W&&y>=0&&y<T)data[x+y*W]=c;
  }
  function row(x,y,r,c) {
    y=round(y); if(y<0||y>=T)return;
    x=max(0,round(x));r=min(W-1,round(r));
    if(r>=x) {
      if(r-x<16){
        let start=y*W+x,end=y*W+r;
        while(start<=end)data[start++]=c;
      } else data.fill(c,y*W+x,y*W+r+1);
    }
  }
  function box(x,y,w,h,c){
    let a=round(y),b=round(y+h);
    for(;a<b;a++)row(x,a,x+w-1,c);
  }
  function oval(x,y,a,b,c){
    a=abs(a);b=max(.55,abs(b));
    let j=ceil(y-b),k=floor(y+b);
    for(;j<=k;j++){const d=(j-y)/b,w=a*sqrt(max(0,1-d*d));row(x-w,j,x+w,c)}
  }
  // A continuous one-pixel staircase, including the endpoints.
  function line(x,y,u,v,c){
    const n=ceil(max(abs(x-u),abs(y-v)));
    for(let i=0;i<n;i++)dot(lerp(x,u,i/n),lerp(y,v,i/n),c);
    dot(u,v,c);
  }
  function poly(points,c) {
    let a=T,b=0;
    for(let i=1;i<points.length;i+=2){a=min(a,points[i]);b=max(b,points[i])}
    for(let y=max(0,ceil(a));y<=min(T-1,b);y++){
      let lo=W,hi=-1;
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        let u=points[i+1],v=points[j+1];
        if((u<=y&&v>y)||(u>y&&v<=y)){
          const x=lerp(points[i],points[j],(y-u)/(v-u));lo=min(lo,x);hi=max(hi,x);
        }
      }
      if(lo<=hi)row(lo,y,hi,c);
    }
  }
  const pine=pal('0c2436 0d3940 115443 10704a 219348 53b842 93d941 cbee52 f7fa92');
  const jade=pal('081d32 0b2e3c 0c4346 0b5e4a 09804b 1da354 49c84f 81e754 c5fa67');
  const shade=pal('08172c 0a2233 0b343b 094842 075b46 05794b 139551 45b651 87d853');
  const night=pal('100f2c 11183e 112350 122e5e 0d456a 09616f 087975 1ba87f 77e89b');
  const orchid=pal('100f2b 191338 27184b 322464 3c3580 4650a7 4b70ba 4e9ac5 6adbe1');
  const bark=pal('17182c 2a1e30 432434 612e35 7e4035 a75a38 d58a41 f9bb57');
  const coldBark=pal('100f29 191330 281838 342042 43294e 543762 6b4e83 9175a1');

  // Compact, overlapping tiers of canopy. The rims catch amber light,
  // while lower fans turn from green to blue in the reflected river light.
  function crown(x,y,r,p,k=5){
    let n=max(3,round(r*.52));
    oval(x,y,r*.85,r*.43,p[max(0,k-3)]);
    for(let tier=0;tier<3;tier++){
      const a=max(0,k-3+tier),b=min(8,a+1),c=min(8,b+1);
      for(let i=0;i<n;i++){
        const d=R(-1,1)*(1-tier*.15),m=R(.19,.45)*r;
        let u=x+d*r*.85,v=y+(abs(d)*.22+R(-.18,.14)+.16-tier*.23)*r;
        oval(u,v,m,.57*m,p[a]);
        for(let z=0;z<5;z++){
          let j=R(-.78,.78),t=R(.23,.56)*m;
          let xx=u+j*m,yy=v+m*(R(-.56,-.14)+abs(j)*.32);
          oval(xx,yy,t,t*.72,p[b]);
          if(t>1.4&&rnd()<.7) {
            row(xx-t*.7,yy-t*.5,xx+t*.45, p[c]);
            if(rnd()<.55)dot(xx+t*.25,yy-t*.5-1,p[c]);
          }
        }
      }
    }
  }
  function cloud(x,y,r,p){
    const z=min(.67*r,H*.095);
    const lumps=[[0,-.50,.39,.47],[-.32,-.32,.34,.36],[.35,-.32,.27,.34],[.52,-.2,.28,.2],[-.61,-.18,.24,.19],[-.81,-.1,.18,.09],[.79,-.09,.21,.09]];
    for(let i=0;i<5;i++)lumps.push([R(-.68,.68),R(-.32,-.08),R(.06,.27),R(.08,.25)]);
    for(let pass=0;pass<2;pass++)for(let [u,v,a,b] of lumps){
      oval(x+u*r+pass*2,y+z*v+pass*z*.14,r*a,z*b,p[pass]);
    }
    for(let i=0;i<7;i++) {
      const u=R(-.8,.8);
      oval(x+u*r,y-z*R(-.07,.12),r*R(.14,.4),z*R(.04,.17),p[2]);
    }
    for(let i=0;i<12;i++){
      let u=x+r*R(-1.3,1);
      box(u,y+R(-.12,.36)*z,R(.06,.38)*r,round(R(1,2)),pick(p));
    }
  }
  function isolatedTree(x,y,h,p){
    let a=R(-.2,.2)*h,t=h*R(.48,.9);
    poly([x-h*.07,y+1,x+a-.65,y-h,x+a+.65,y-h,x+h*.09,y+1],p[1]);
    for(let j=-1;j<=1;j++){
      let u=x+a+j*t*.48,v=y-h+abs(j)*h*R(.08,.22);
      line(x+a*.7,y-h*.64,u,v,p[1]);
      oval(u,v,t*.4,h*.18,p[1]);
      oval(u,v-1,t*.36,h*.13,p[2]);
      if(t>5)oval(u-t*.15,v-h*.13,t*.16,h*.1,p[3]);
    }
  }
  function mesa(x,y,r,bottom,p,falls){
    const z=R(0,80),a=R(-.08,.02);
    let facets=[],base=y,dh=bottom-y;
    for(let u=-1.55*r;u<1.75*r;){
      let w=R(2,.24*r)+1;
      facets.push([u,w,pick([0,0,1,1,1,2,2,3]),R(-.12,.42),R(.73,1.2)]);
      u+=w;
    }
    for(let j=0;j<dh;j++){
      let v=j/dh,tilt=j*a,sz=r*(.9+.12*v+.29*v*v),l=x+tilt-sz+2*sin(z+j*.12)+.6*sin(.29*j),q=x+tilt+sz+1.3*sin(j*.12-z)+.9*cos(.31*j);
      row(l,j+y,q,p[0]);
      for(let [u,w,k,s,e] of facets)if(v>s&&v<e){
        let f=x+u+tilt+sin(j*.074+z+u)*1.28+v*v*u*.26;
        row(max(l,f),y+j,min(q,f+w+.55),p[k]);
      }
    }
    for(let i=0;i<r*.64;i++){
      let u=x+R(-r,r)*.96,w=R(1,4);
      box(u,y,w,R(2,.3*dh),p[pick([0,1,4])]);
    }
    for(let i=0;i<r*.21;i++){
      if(rnd()<.66)isolatedTree(x+R(-r,r)*.73,y-2,R(4,13)*S,p.slice(4));
    }
    for(let i=0;i<r*.7;i++){
      let u=R(-1,1),m=R(.1,.34)*r,v=y+R(-.07,.09)*r+abs(u)*2;
      oval(x+u*r*.93,v,m,m*R(.35,.7),p[4]);
      oval(x+u*r*.93,v-m*.19,m*.92,m*R(.29,.56),p[5]);
      oval(x+u*r*.93,v-m*.38,m*.78,m*R(.26,.42),p[6]);
      if(m>4)oval(x+u*r*.93-1,v-m*.73,m*.4,m*.13,p[7]);
    }
    for(let i=0;i<r*.8;i++){
      let u=x+R(-1,1)*r,v=y+R(0,3),m=R(1,4);
      oval(u,v,m,m*.56,p[5]);
      box(u,v,m*.5,R(1,.23*dh),p[4]);
    }
    if(falls) for(let [offset,width] of falls){
      let u=round(x+r*offset),sy=round(y+1),dy=round(bottom),w=round(max(2,width*S));
      const colors=pal('52cada 82e1e2 a3f1e6 d5fae8 f8ffdf');
      const bands=Array.from({length:w},(_,i)=>pick(i<2?[0,1]:i>w-3?[1,2,3]:[1,2,2,3,3,3]));
      for(let j=sy;j<=dy;j++){
        let v=(j-sy)/(dy-sy),sp=round(v**4*w*.36+(1-v)**14*2);
        row(u-sp-1,j,u+w+sp,colors[0]);
        for(let i=0;i<w;i++){
          let k=bands[i]+(rnd()>.955?1:0);
          dot(u+i,j,colors[min(4,k)]);
        }
        if(v<.25)dot(u+w+sp,j,colors[3]);
      }
      row(u-2,sy-1,u+w+2,colors[4]);row(u-1,sy,u+w+1,colors[3]);
      for(let i=0;i<13;i++) {
        const m=R(.23,.86)*w;
        oval(u+R(-1.3,2.3)*w,dy+R(-3,2),m,m*.53,colors[pick([1,2,3])]);
      }
      water.push({x:u,y:sy,w,h:dy-sy});
    }
  }
  function makeValley(){
    seed=145416;water=[];
    plane(H+ceil(H*.5));
    const sky=pal('248fc2 37c3de 5adce3 94ebe0 d7f6d0 fff8c6');
    for(let y=0;y<T;y++){
      const c=ramp(sky,y/(.47*H)*5);
      for(let x=0;x<W;x++){
        const u=(x/W-.53)*(MOB?.78:1.5),v=y/H-.31;
        let light=.93*max(0,1-sqrt(u*u+v*v)*2.45)**2;
        data[y*W+x]=mix(c,sky[5],round(light*42)/42);
      }
    }
    skyPlate=bake(); clouds=[];
    const cp=pal('fffbd2 fff1c3 c3f1dc');
    for(const [x,y,r] of [[.23,.174,.142],[.7,.15,.078],[.81,.253,.125],[.29,.296,.082],[.115,.353,.13],[.55,.36,.079],[.91,.38,.15],[.44,.41,.13]]){
      const w=W,rad=min(W*r,H*.33),pad=ceil(rad*1.72+4),up=ceil(H*.12+4);
      W=pad*2;plane(up*2);
      cloud(pad,up,rad,cp);
      clouds.push({img:bake(),x:w*x,y:y*H-up,pad,speed:(.53+1.16*y)*S});
      W=w;
    }
    plane(H+ceil(H*.5));
    const pe=pal('7bced0 83d7d0 90ddd0 9fe4cc 83d7c4 97e4c0 aee9bc cdf4bf');
    const pf=pal('4cb2b7 5bbfba 6cc8bb 7ad4bf 54bba6 63c9a2 8edba4 b5f09d');
    const pg=pal('288c9d 309ba5 42ada9 59c2ae 1b8d84 28aa7d 58c574 94df65');
    const ph=pal('15637c 1a7988 1d8f94 2a9c98 0d655f 138557 29ab58 70d948');
    const land=(x,y,r,p,f,end=.82)=>mesa(x*W,y*H,r*W,end*H,p,f);
    for(let x=0;x<1.2;x+=.087)land(x,.46+R(-.069,.055)-abs(x-.5)*.16,R(.039,.085),pe);
    for(const [x,y,r] of [[.17,.39,.109],[.28,.398,.077],[.35,.461,.065],[.42,.51,.041],[.6,.48,.048],[.63,.434,.033],[.71,.342,.078],[.805,.403,.089],[.89,.411,.08]])land(x,y,r,pf);
    land(.485,.59,.058,pf);
    land(.39,.559,.052,pf,[[.18,3]]);
    land(.63,.565,.04,pf,[[-.23,2]]);
    // A haze of river spray softens the most distant spires.
    function mist(a,b,c,alpha){
      for(let y=floor(a*H);y<b*H;y++){
        let k=smooth((y/H-a)/(b-a));
        for(let i=y*W;i<(y+1)*W;i++)if(data[i])data[i]=mix(data[i],c,k*alpha);
      }
    }
    mist(.39,.82,color('ddffcb'),.82);
    land(.32,.485,.044,pg);
    land(.19,.32,.07,pg);
    land(.245,.444,.069,pg,[[.05,10],[.63,3]]);
    land(.682,.52,.045,pg);
    land(.79,.372,.074,pg,[[-.71,4],[-.41,14],[.25,3]]);
    land(.89,.33,.051,pg);
    mist(.46,.82,color('99f8ce'),.69);
    land(.08,.45,.122,ph);
    land(.941,.53,.135,ph);
    const pool=pal('83e8cb 41ccbd 18a9a7 137f92 145783');
    for(let y=round(.82*H);y<T;y++)row(0,y,W,ramp(pool,(y/H-.82)*17));
    for(let i=0;i<W*.82;i++){
      const d=rnd()**1.9,x=R(0,W),y=H*(.82+d*.19);
      row(x,y,x+R(1,14)*S,mix(pick([color('fffbcb'),color('b7ffda'),color('73eccd')]),ramp(pool,d*3.2),R(.2,.9)));
    }
    return bake();
  }

  // Leaves are built from a bowed midrib and two differently lit blades.
  // Flattening the serrated ends along their veins gives broad leaves the
  // split silhouette of a rain-torn banana plant.
  function blade(x,y,dx,dy,bend,width,p,k,split=false){
    const len=Math.hypot(dx,dy);
    if(!len)return;
    const ax=-dy/len,ay=dx/len;
    const side=(ax*.28+ay>0)?-1:1;
    const cuts=[R(.22,.39),R(.46,.71),R(.72,.88)];
    const phase=rnd(), n=ceil(len*1.14);
    const spot=(t,q=0)=>{
      let offset=bend*(4*t*(1-t))+q;
      return [x+dx*t+offset*ax,y+dy*t+offset*ay]
    };
    const stroke=(a,b,c)=>line(a[0],a[1],b[0],b[1],c);
    let ribs=[];
    for(let s of [-side,side]){
      let prev=[x,y],pr=[x,y];
      for(let i=0;i<=n;i++){
        const t=i/n, wave=(t*5+phase)%1;
        const br=sin(PI*t)**.78*(1.1-.25*t);
        let cut=1;
        if(split)for(let c of cuts){
          const d=t-(s===side?c:c+.071);
          if(d>=0&&d<.047)cut=min(cut,.25+d*15);
        }
        const scale=width*br*s*cut*(1-.13*wave);
        const u=spot(t), v=spot(t,scale), w=spot(t,scale*.57);
        const j=clamp(k-(s===side?0:2)+(t>.32&&t<.78?1:0)-(t<.13?1:0),1,7);
        poly([pr[0],pr[1],u[0],u[1],v[0],v[1],prev[0],prev[1]],p[j]);
        stroke(u,v,p[j]);
        if(width>3.8){
          stroke(w,v,p[clamp(j+((wave<.6&&s===side)?1:-1),1,8)]);
          if(wave<.16&&t>.16&&t<.92&&cut>.9)ribs.push([spot(t-.07),v,p[j+1]]);
        }
        if(s===side&&t>.24&&t<.66)stroke(prev,v,p[min(8,j+1)]);
        else stroke(prev,v,p[max(0,j-2)]);
        prev=v;pr=u;
      }
    }
    for(let a of ribs)stroke(...a);
    let a=[x,y];
    for(let i=1;i<=n;i++) {
      const t=i/n,b=spot(t);
      stroke(a,b,p[clamp(k+(t>.16&&t<.9?1:0),1,8)]);a=b;
    }
  }
  function spray(x,y,r,p,k=5,dir=1,count=8){
    for(let i=0;i<count;i++){
      const angle=lerp(-2.55,.48,i/(count-1))+R(-.21,.21);
      const l=r*R(.58,1.23), s=cos(angle);
      const dx=dir*l*s,dy=sin(angle)*l*.79;
      blade(x,y,dx,dy,-dir*s*l*R(.1,.32),l*R(.111,.204),p,k+pick([-1,0,0,0,1]),l>18);
    }
  }
  function fern(x,y,dx,dy,bend,p,k=5){
    let n=ceil(Math.hypot(dx,dy)/3.1),prev=[x,y],l=Math.hypot(dx,dy);
    function point(t){return [x+t*dx,y+t*dy+(t*t-t)*4*bend]}
    for(let i=1;i<=n;i++){
      let t=i/n,a=point(t);
      line(...prev,...a,p[k-1]);
      line(prev[0],prev[1]-1,a[0],a[1]-1,p[k+1]);
      prev=a;
      if(t<.11)continue;
      for(let s of [-1,1]){
        let m=(1-t)**.7,lx=dx,ly=dy+4*(2*t-1)*bend;
        let d=Math.hypot(lx,ly),wx=lx/d,wy=ly/d;
        let f=l*R(.147,.201)*(m+.11),fwd=.48+t*.78;
        const ox=f*(wx*fwd-s*wy),oy=f*(wy*fwd+s*wx);
        let ax=a[0],ay=a[1],bx=ax+ox,by=ay+oy;
        const j=k+(s*wx>0?-2:0);
        poly([ax,ay,bx,by,lerp(ax,bx,.47)-1.6*wx,lerp(ay,by,.47)-1.6*wy],p[j]);
        line(ax,ay,bx,by,p[j+1]);
        dot(bx,by,p[j+2]);
      }
    }
  }
  function flower(x,y,r,kind=0){
    const p=kind===0?pal('7b2941 bc293e ef4437 ff7831 ffd544 fff895'):
      kind===1?pal('5a1b42 ad2153 e72f59 ff6181 ffc67a fff091'):
      pal('6c206a b9379c f75aac ff93c6 ffb277 fff1a6');
    const shift=R(0,PI);
    for(let j=0;j<5;j++){
      const a=j*PI2/5+shift,dx=r*.65*cos(a),dy=r*.6*sin(a);
      oval(x+dx,y+dy+.7,r*.5,r*.48,p[0]);
      oval(x+dx,y+dy,r*.45,r*.43,p[2]);
      oval(x+dx*1.17,y+dy*1.17-.5,r*.38,r*.27,p[3]);
      line(x,y,x+dx,y+dy,p[1]);
      dot(x+dx*1.35,y+dy*1.35,p[4]);
    }
    oval(x,y,r*.29,r*.29,p[4]);
    line(x,y,x+.36*r,y-.68*r,p[4]);
    dot(x+.36*r,y-.68*r,p[5]); dot(x-1,y-1,p[5]);
  }
  function cluster(x,y,r,p,k,d,kind){
    spray(x,y,r*1.05,p,k,d,7);
    for(let i=0;i<3;i++){
      const dx=d*r*(i*.34-.13),dy=r*R(-.6,-.12);
      if(i===1)blossoms.push({x:x+dx,y:y+dy,d});
      line(x,y,x+dx,y+dy,p[k]);
      flower(x+dx,y+dy,r*(i===1?.36:.235),kind);
    }
  }
  function tendril(x,y,len,p,k=4,weight=1,leaves=true){
    const amp=R(.25,1.9),a=R(0,PI2),freq=R(.091,.23),tilt=R(-.07,.07);
    let lx=x,ly=y,v=R(3,9);
    for(let j=0;j<=len;j++) {
      const u=x+amp*(sin(a+j*freq)-sin(a))+j*tilt;
      if(weight>1)line(lx+1,ly,u+1,y+j,p[k-2]);
      line(lx,ly,u,y+j,p[k]);
      if(leaves&&j>=v) {
        v+=R(5,16)*S;
        const side=rnd()>.5?1:-1,r=R(2.6,6.4)*S;
        blade(u,y+j,r*side,.94*r,side*-.72,r*.42,p,k+1);
        if(rnd()<.49)blade(u,y+j,-r*.54*side,r*1.16,side*.56,r*.35,p,k);
      }
      lx=u;ly=y+j;
    }
  }
  function loop(x,y,dx,dy,sag,p,k){
    let px=x,py=y,n=ceil(abs(dx)+abs(sag));
    for(let j=1;j<=n;j++){
      const t=j/n,u=x+dx*t,v=y+dy*t+4*t*(1-t)*sag;
      line(px,py+1,u,v+1,p[k-2]);
      line(px,py,u,v,p[k]);
      if(j%11===4&&rnd()<.62) {
        blade(u,v,R(-4,4),R(3,7)*S,.4,1.6,p,k+1);
      }
      px=u;py=v;
    }
  }
  // Travelling down from the sunlit crown to the forest floor changes
  // which light reaches a particular branch. All colours live in world space.
  function leafPalette(y,speed,type=0) {
    const d=(y-.68*H)/speed;
    const base=[pine,jade,shade][type];
    return blend(blend(base,night,smooth((d-35)/373)),orchid,smooth((d-350)/340)*.69);
  }
  function woodPalette(y,speed){
    return blend(bark,coldBark,smooth(((y-.45*H)/speed-30)/390));
  }
  function mushroom(x,y,r,d,depth){
    const p=depth>.62?pal('251750 563489 8954ca cb84ff ffd2fd fff8ef'):pal('142448 185482 199aa7 48ead2 97ffde e7ffd2');
    const h=r*R(.78,1.64);
    const u=x+d*h*.24,v=y-h;
    poly([x-r*.23,y,x+r*.23,y,u+r*.13,v,u-r*.13,v],p[1]);
    line(x+d,y,u+d,v,p[3]);
    oval(u,v,r,r*.37,p[1]);
    oval(u,v-.14*r,r,.35*r,p[4]);
    oval(u,v-.38*r,r*.92,r*.48,p[3]);
    oval(u,v-.56*r,r*.77,r*.39,p[2]);
    row(u-.48*r,v-.78*r,u+.11*r,p[4]);
    dot(u+.51*r,v-.63*r,p[5]);dot(u-.29*r,v-.48*r,p[5]);dot(u,v-.41*r,p[5]);
    lights.push([u,v,r,depth>.62]);
  }
  const nearSpeed=3.35;
  function middle(speed) {
    seed=90813;
    plane(H+speed*704);
    const ground=H*.979;
    const gapAt=x=>H*.078*smooth(1-abs(x/W-.5)*4.3);
    const fog=pal('145645 155458 267779 175978 12375c 1c5383 283869 292755 422d6b 352558 272550');
    for(let y=round(ground);y<T;y++) {
      let z=(y-ground)/speed;
      const c=ramp(fog,z/73),light=mix(c,color('83f7dc'),.22);
      for(let x=0;x<W;x++){
        const d=abs(x/W-.49+sin(y*.018)*.08);
        data[y*W+x]=mix(c,light,clamp(.86-d*1.7));
      }
    }
    // Each row of trunks is painted as a silhouette first and then
    // submerged in the same colour of mist. Branches in the distance
    // recede, even if two limbs happen to meet at different heights.
    const mist=data;
    const back=color('071737');
    for(let layer=0;layer<3;layer++){
      data=new Uint32Array(mist.length);
      const gap=[26,49,84][layer],ink=color('071932');
      for(let x=R(-23,0);x<W+12;x+=R(.62,1.47)*gap*S){
        let w=R(.08,.23)*gap*S,phase=R(0,PI2),q=R(.012,.029),lean=R(-.04,.04);
        const trunkAt=j=>x+lean*(j-T*.5)+sin(j*q+phase)*9*S+sin(j*.051+phase)*1.6;
        for(let j=ceil(ground);j<T;j++) {
          const u=trunkAt(j);
          const r=w*(.57+.17*sin(phase+j*.027)+.1*sin(j*.071));
          row(u-r,j,u+r,ink);
        }
        for(let j=ground+R(37,141)*S;j<T+43;j+=R(74,183)*S){
          let u=trunkAt(j),d=pick([-1,1]),dx=d*R(13,44)*S*(1+layer*.29),dy=-R(8,41)*S;
          const tip=u+dx,v=j+dy;
          let bend=R(-11,9)*S;
          for(let i=0;i<=60;i++){
            const t=i/60,r=max(1,(1-t)*w*.56);
            oval(u+dx*t,j+dy*t+t*(1-t)*bend*4,r,r,ink);
          }
          const scale=max(6,min(25,w*1.47+R(3,9)))*S;
          for(let k=0;k<11;k++) {
            let offset=R(-1.14,1.14),tx=tip+offset*scale,ty=v+(R(-.53,.09)+abs(offset)*.27)*scale;
            let m=R(.21,.73)*scale;
            oval(tx,ty,m,m*R(.39,.82),ink);
            if(rnd()<.65) {
              const len=R(.4,3.8)*scale;
              for(let sy=0;sy<len;sy++) {
                dot(tx+sin(sy*.21)*.74,ty+sy,ink);
                if(rnd()<.15)oval(tx+pick([-1,1]),ty+sy,1,1.6,ink);
              }
            }
          }
        }
      }
      for(let y=ceil(ground);y<T;y++){
        let bg=ramp(fog,(y-ground)/speed/73),c=mix(bg,back,[.045,.25,.48][layer]);
        for(let i=y*W;i<(y+1)*W;i++)if(data[i])mist[i]=c;
      }
      data=mist;
    }
    // Narrow bands of light through gaps in the upper canopy.
    for(let i=0;i<14;i++){
      const x=R(.35,1.8)*W,size=R(4,35)*S;
      const c=color('82e6de');
      for(let y=ceil(ground);y<T;y++) {
        const u=x-(y-ground)*.53,a=max(0,floor(u-size*.69)),b=min(W-1,ceil(u+size*.69));
        for(let q=a;q<=b;q++){
          const idx=y*W+q;
          data[idx]=mix(data[idx],c,clamp(.68-abs((q-u)/size))*.066);
        }
      }
    }
    for(let y=ground+H*.16;y<T+70;y+=R(66,112)*S){
      const z=(y-ground)/speed;
      const p=leafPalette(y,speed,1);
      const bg=ramp(fog,z/73);
      let d=pick([-1,1]),x=d<0?W:0;
      let u=x+d*R(.2,.385)*W;
      poly([x,y+37,u,y, x,y-22],mix(p[0],bg,.55));
      for(let j=0;j<10;j++){
        let xx=lerp(x,u,R(.14,1)),v=y+R(-14,4);
        const secondary=p.map(c=>mix(c,bg,.46));
        if(rnd()<.58)tendril(xx,v,R(34,112),secondary,3,1);
        crown(xx,v,R(11,22)*S,secondary,6);
      }
    }
    for(let d of [1,-1]){
      const x=d<0?W:0;
      let u=x+d*W*(d===1?.162:.146);
      const p=pal('083548 0a4348 09574e 096e57 108961 21a85b 4aca52 91e456 d5fc79');
      for(let j=0;j<2;j++){
        const z=u+d*j*W*.048,y=H*(.68+.084*j+(d===1?.024:0));
        let r=min(19*S,W*.043);
        poly([z-r*.37,ground,z+r*.38,ground,z+r*.18,y,z-r*.21,y],p[1]);
        for(let k=0;k<8;k++){
          const t=R(-1.56,1.56),m=z+t*r,v=y+abs(t)*r*.51+R(-5,2)*S;
          line(z,y+r*1.35,m,v,p[2]);
          if(rnd()<.72)tendril(m,v,R(13,48),p,3);
          crown(m,v,r*R(.42,1.1),p,5);
        }
      }
      for(let i=0;i<9;i++){
        let z=x+d*R(.015,.18)*W,y=R(.31,.73)*H,r=R(11,25)*S;
        if(rnd()<.7)tendril(z,y,R(26,96),p,3);
        crown(z,y,r,p,5);
      }
    }
    for(let x=0;x<W;x++)
      for(let j=round(ground);j<round(ground+gapAt(x));j++)data[j*W+x]=0;
    for(let x=-10;x<=W+10;x+=R(8,18)*S) {
      const p=leafPalette(ground,speed,pick([0,1]));
      const v=ground+gapAt(x)+sin(x*.081)*4-pow(abs(x/W-.5)*2,2)*H*.18;
      let r=R(12,25)*S;
      box(x-r*.49,v,r*1.3,ground-v+12,p[2]);
      crown(x,v,r,p,6);
    }
    if(MOB){
      for(let x=-6;x<W+10;x+=R(6,14)*S){
        let v=H*.96+gapAt(x)+sin(x*.067)*3;
        crown(x,v,R(13,22)*S,jade,5);
      }
    }
    for(let x=-6;x<W+10;x+=R(6,17)*S){
      let v=H*.991+gapAt(x)+sin(x*.067)*6;
      crown(x,v,R(11,22)*S,jade,4);
    }
    return bake();
  }
  function trunk(x,d,phase,r) {
    const center=y=>x+d*r*(.24+.51*sin(y*.031/S+phase)+.15*cos(y*.078/S+phase));
    const radius=y=>r*(1+.18*sin(y*.043/S+phase)+.17*cos(y*.016/S));
    const knots=[];
    for(let y=R(.11,.22)*H;y<T;y+=R(48,114)*S)knots.push([R(-.25,.69),y,R(.12,.3),R(7,16)*S]);
    let grain=Array.from({length:74},()=>R(-.52,.62));
    let shade, moss;
    for(let j=0;j<T;j++) {
      if(j%5===0){shade=woodPalette(j,nearSpeed);moss=leafPalette(j,nearSpeed)}
      let u=center(j),w=radius(j),z=j/S;
      let ng=knots.find(a=>abs(a[1]-j)<a[3]*1.8);
      if(d===1)row(0,j,u-w+1,shade[0]);
      else row(u+w-1,j,W,shade[0]);
      for(let t=ceil(-w);t<=w;t++){
        let a=t/w;
        let q=a+.09*sin(z*.063+a*3+phase)+.046*cos(z*.147-a*4);
        let line=abs(q*8%1),g=grain[round(34+q*13)];
        let light=2+2.8*a+g+sin(q*24)*.69+cos(q*13+z*.078)*.51+.29*sin(z*.17+q*9);
        if(line<.13)light-=1.3;
        if(a>.86)light+=1.06;
        if(ng){
          const h=sqrt(((a-ng[0])/ng[2])**2+((j-ng[1])/ng[3])**2);
          if(h<1.78)light=h<.55?1:h<.81?2:h<1.1?(a>ng[0]?3:5):h<1.33?2:light;
        }
        if(a>.991)light=1;
        let c=shade[clamp(round(light),0,7)];
        if(a>.36&&sin(j*.084/S+phase)+.35*cos(q*12-z*.14)+.21*sin(z*.34+a*7)+a>1.76) {
          c=moss[clamp(round(2+3*a+sin(q*18-z*.19)),1,6)];
        }
        dot(u+d*t,j,c);
      }
    }
    for(let j=R(4,55)*S;j<T;j+=R(113,206)*S){
      const p=leafPalette(j,nearSpeed,1);
      let len=R(18,38)*S;
      let x0=center(j)-d*radius(j)*.89;
      let x1=center(j+len)+d*radius(j+len);
      for(let i=0;i<2;i++) {
        loop(x0,j+i*2,x1-x0,len,len*.16,p,i?2:0);
        loop(x0,j+i*2-1,x1-x0,len,len*.16,p,i?4:3);
      }
      if(rnd()<.69)tendril(x1,j+len,R(23,69)*S,p,3,2);
    }
    return [center,radius];
  }
  function bough(x,y,dx,dy,r,bend){
    const n=ceil(max(abs(dx),abs(dy))*1.29);
    const p=woodPalette(y,nearSpeed),m=leafPalette(y,nearSpeed);
    const point=t=>[x+dx*t,y+dy*t+4*bend*t*(1-t)];
    for(let k=0;k<7;k++) {
      const rr=[1,.89,.72,.45,.24,.1,.045][k],shift=[0,-.04,-.19,-.37,-.57,-.73,-.78][k];
      for(let i=0;i<=n;i++){
        const t=i/n,[u,v]=point(t);
        let w=(r*(1-t*.91)+.2)*(1+.08*sin(t*19+k));
        oval(u,v+shift*w,w*rr,w*rr,p[k]);
      }
    }
    for(let j=0;j<5;j++){
      let a=R(0,.4),b=R(.42,.93);
      for(let i=ceil(a*n);i<b*n;i++){
        const t=i/n,[u,v]=point(t);
        dot(u,v+r*(1-t)*(.5-j*.25+.09*sin(t*16+j)),p[j%2?2:3]);
      }
    }
    for(let j=0;j<abs(dx)*.42;j++){
      const t=R(.24,.99),[u,v]=point(t),w=r*(1-t*.9);
      let s=R(1.5,5)*S;
      oval(u,v-w*.86,s,s*.67,m[3]);
      row(u-s*.6,v-w*.86-s*.45,u+s*.28,m[pick([4,5,6])]);
      if(rnd()<.12)tendril(u,v-w*.8,R(7,25)*S,m,4,1,false);
    }
    // Tufts of moss soften the branch collar and overhang the bark.
    const saved=seed;
    for(let i=0;i<abs(dx)*.43;i++){
      const t=R(.03,.84),[u,v]=point(t),w=r*(1-t*.9);
      const s=R(1.3,4.25)*S,h=v-w*.9;
      oval(u,h,s*1.27,s,m[3]);
      oval(u+.4,h-s*.37,s,s*.69,m[5]);
      row(u-s*.59,h-s,u+s*.58,m[6]);
      if(i%5===1){
        const len=R(3,14)*S;
        box(u,h,1.6,len,m[3]);box(u,h,1,len*.65,m[4]);
      }
    }
    if(abs(dy)<abs(dx)*.67&&r>4) {
      let d=dx<0?-1:1;
      spray(x+dx*.14,y-r*.7,min(r*1.13,17*S),m,4,d,6);
      fern(x+d*r*.21,y-r*.45,d*r*1.68,-r*.59,r*.38,m,5);
    }
    seed=saved;
  }

  // At the last few metres the giant roots enclose a luminous spring.
  function floorPool(r,fs){
    seed=380978;
    const floorY=round(700*nearSpeed+H*.813),z=H*.187;
    const water=pal('0b2648 0d4461 0b6279 138a99 29b9ba 68e5c6 a8ffdf');
    const soil=pal('0f122f 17173b 1b2354 26367d 275c8c 3a90a1 5ac6bd 8beac7 b6ffcf');
    const leaf=pal('090f24 11163a 132453 173c73 185485 167187 16a591 3bd8a7 9bfcd1');
    for(let y=floorY;y<T;y++){
      const t=(y-floorY)/z;
      for(let x=0;x<W;x++) {
        let w=abs(x/W-.52)*2;
        let glint=1-abs(.4-t)*2.1-w*.84;
        data[y*W+x]=ramp(water,clamp(glint)*4.6);
      }
    }
    for(let i=0;i<W*.62;i++){
      let t=R(.08,.83),u=R(.16,.86),L=R(1.7,11)*S;
      let light=clamp(1-abs(t-.39)*1.78-abs(u-.52)*1.65);
      row(u*W,floorY+t*z,u*W+L,ramp(water,light*5+R(.1,1.7)));
    }
    for(let x=-12;x<W+17;x+=R(4,13)*S) {
      let v=floorY+sin(x*.063)*3,rad=R(8,17)*S;
      oval(x,v,rad,rad*.56,soil[1]);
      if(rnd()<.51)fern(x,v,R(-12,12)*S,-R(8,17)*S,R(1,6),leaf,5);
      crown(x,v,rad,soil,5);
    }
    for(let d of [1,-1]) {
      const x=d===1?0:W-1;
      for(let i=0;i<3;i++) {
        const dx=W*R(.18,.38)*d,dy=z*R(.77,1);
        bough(x,floorY+z*.35-dy,dx,dy,r*R(.87,1.43),z*R(.13,.27));
      }
      for(let i=0;i<13;i++){
        let u=x+d*W*R(.018,.32),v=floorY+z*R(.22,.53);
        crown(u,v,R(9,17)*S,leaf,pick([4,5,6]));
      }
      for(let i=0;i<6;i++) {
        let u=x+d*W*R(.145,.31),v=floorY+z*R(.23,.45);
        mushroom(u,v,R(3,8)*fs,d,i%3?.47:.8);
      }
      for(let i=0;i<7;i++){
        let u=x+d*W*R(.05,.32),v=floorY+z*R(.34,.58);
        spray(u,v,fs*R(11,25),leaf,4,d,6);
      }
    }
    for(let x=-9;x<W+9;x+=R(6,16)*S) {
      let y=floorY+z*(.98-.26*abs(x/W-.5)*2)+3*sin(x*.12);
      const rad=R(12,26)*S;
      box(x-rad*.64,y,rad*1.36,T-y+3,soil[0]);
      crown(x,y,rad,leaf,pick([3,4]));
      if(rnd()<.54)spray(x,y,R(7,15)*S,leaf,4,pick([1,-1]),7);
    }
    for(let d of [1,-1]){
      const x=d===1?0:W-1;
      const a=x+d*.107*W,b=floorY+z*.84;
      for(let i=0;i<4;i++)mushroom(a+i*fs*8*d,b+R(-5,5),R(4,11)*fs,d,.93);
      fern(a,b+4,d*43*fs,-10*fs,9*fs,leaf,5);
      spray(x+d*r*.59,b+6,36*fs,leaf,4,d);
    }
  }
  // Cache leaf fans separately. Anchoring each fan at its own stem keeps the
  // breeze local to the tips and leaves the bark and waterfall undisturbed.
  function fan(x,y,r,draw){
    const left=max(0,floor(x-r)),top=max(0,floor(y-r));
    const width=min(W,ceil(x+r))-left,height=min(T,ceil(y+r))-top;
    if(width<1||height<1){draw();return}
    const src=data;
    data=leafBuffer;
    draw();
    const tile=document.createElement('canvas');
    tile.width=width;tile.height=height;
    const ctx=tile.getContext('2d'),img=ctx.createImageData(width,height),buf=new Uint32Array(img.data.buffer);
    for(let j=0;j<height;j++){
      const start=(top+j)*W+left;
      buf.set(data.subarray(start,start+width),j*width);
      data.fill(0,start,start+width);
    }
    ctx.putImageData(img,0,0);
    foliage.push({tile,x,y,left,top});
    data=src;
  }
  let leafBuffer;
  function makeRim(){
    seed=7654;lights=[];foliage=[];blossoms=[];trail=null;
    plane(H+nearSpeed*704);
    leafBuffer=new Uint32Array(data.length);
    const r=max(8,min(WW*.23,W*(MOB?.055:.057))),fs=S*(MOB?.75:1);
    for(let d of [1,-1]) {
      const edge=d<0?W-1:0;
      let x=edge+d*r*(MOB?.09:.22),phase=d===1?1.35:3.69;
      const end=edge+d*W*(MOB?.28:.32);
      const reach=abs(end-x);
      const canopyY=H*(d===1?.302:.252);
      for(let j=0;j<8;j++){
        let u=edge+d*reach*R(.03,.95),v=R(-8,8)*S;
        tendril(u,v,R(.055,.35)*H,jade,4,pick([1,1,2]));
      }
      loop(x,canopyY*.65,d*reach*.89,-canopyY*.67,canopyY*.61,jade,4);
      loop(x,canopyY*.56,d*reach*.8,-canopyY*.65,canopyY*.44,jade,3);
      for(let j=0;j<10;j++){
        let u=edge+reach*d*R(0,.89);
        let v=canopyY*(1-abs(u-edge)/reach)**2+R(-8,4)*S;
        crown(u,v,R(11,26)*fs,jade,6);
      }
      bough(x-d*.35*r,canopyY+3,d*reach,-canopyY-r*.32,r*.86,-.057*canopyY);
      for(let q=0;q<3;q++){
        const anchor=R(.31,.73);
        const u=x+d*reach*anchor,v=canopyY*(1-anchor)-canopyY*.25*anchor*(1-anchor);
        bough(u,v,d*reach*.19,-R(19,38)*S,4.5*S,1);
      }
      const [center,radius]=trunk(x,d,phase,r);
      for(let j=0;j<15;j++){
        const f=R(-.1,1.18),u=edge+reach*d*f;
        let v=canopyY*.36*max(0,1-f*1.36)**2+R(-14,0)*fs;
        let z=R(9,24)*fs;
        fan(u,v,z*2.2,()=>{
          crown(u,v,z,rnd()>.45?pine:jade,pick([5,6,7]));
          if(rnd()<.36)spray(u,v+z*.3,z,R(0,1)<.5?pine:jade,5,d,6);
        });
      }
      let xx=edge+reach*d*(d>0?.69:.58);
      tendril(xx,3,H*(d>0?.22:.176),pine,4,2);
      const reset=seed;
      const armX=edge+d*reach*.29,armY=canopyY*.49;
      spray(armX,armY,22*fs,pine,5,d,7);
      for(let j=0;j<2;j++){
        let f=j*.44+.28;
        let u=edge+d*reach*f;
        blade(u,0,26*d*fs,14*fs,-8*fs*d,6.6*fs,jade,5,true);
        blade(u,0,13*d*fs,24*fs,-6*fs*d,5.6*fs,jade,5,true);
        blade(u,0,-5*d*fs,21*fs,3*fs*d,5*fs,pine,5);
      }
      seed=reset;
      let base=H*(d===1?.532:.462),count=0;
      for(let j=base;j<T+50;j+=R(123,210)*S,count++) {
        const u=center(j),v=radius(j);
        const z=count===0?W*(d===1?.168:.147):min(W*R(.124,.26),r*5.6);
        const dy=-min(z,H*.3)*R(.21,.52);
        const tip=edge+z*d,ty=j+dy;
        const p=leafPalette(j,nearSpeed,pick([0,1])),depth=(j-H*.45)/(nearSpeed*680);
        const radius0=min(v*.68,z*.24);
        bough(u,j,tip-u,dy,radius0,abs(dy)*.19);
        if(!count&&d===1)trail={u,j,tip,dy,radius0};
        const cap=R(12,21)*fs;
        for(let k=0;k<3;k++) {
          let wx=tip-d*cap*R(0,1.2),wy=ty+R(0,.51)*cap;
          tendril(wx,wy,R(.39,.87)*z,p,4,1,true);
          crown(wx,wy,cap*R(.39,.81),p,pick([5,6]));
        }
        fan(tip-d*cap*.44,ty,cap*2.1,()=>{
          fern(tip-d*cap*.53,ty,d*cap*1.32,cap*R(-.3,.61),cap*.31,p,5);
          spray(tip-d*cap*.44,ty,cap*1.3,p,5,d);
        });
        if(depth<.49)fan(tip-d*cap,ty,cap*2,()=>cluster(tip-d*cap,ty,cap,p,5,d,d===1?0:1));
        else for(let i=0;i<4;i++)mushroom(tip-d*i*cap*.44,ty,cap*R(.24,.58),d,depth);
        if(count>0&&rnd()<.65){
          const a=center(j-z*1.65);
          loop(a,j-z*1.65,tip-a,ty-j+z*1.65,z*1.36,p,4);
        }
      }
      for(let y=H*(d===1?.76:.65);y<T;y+=R(48,112)*S){
        const u=center(y)+d*radius(y)*.47;
        let z=R(18,36)*fs,p=leafPalette(y,nearSpeed,1);
        fan(u,y,z*2.1,()=>{
          spray(u,y,z,p,4,d);
          if(rnd()<.5)fern(u,y,d*z*R(.96,1.66),-z*R(-.3,.93),z*.4,p,5);
        });
      }
      for(let i=0;i<6;i++){
        let f=i/6,u=edge+d*f*W*.25,v=H*(.905+.135*f)+R(-8,6)*fs;
        let k=i<3?5:4;
        crown(u,v,R(16,28)*fs,shade,k);
      }
      const root=H*.968;
      for(let i=0;i<4;i++){
        const u=edge+d*W*(.018+i*.05),v=root+R(-8,12)*fs;
        const z=R(32,51)*fs;
        fan(u,v,z*1.9,()=>{
          fern(u,v,d*z*1.44,-z*.63,z*.52,i===0?pine:jade,5);
          spray(u,v,z,shade,i===1?5:4,d);
        });
      }
      const bloomX=edge+d*.109*W,bloomY=H*(d===1?.879:.925);
      fan(bloomX,bloomY,48*fs,()=>cluster(bloomX,bloomY,23*fs,jade,5,d,d===1?1:0));
      spray(edge+d*.02*W,H*.989,45*fs,shade,4,d);
      fern(edge+d*.11*W,H*1.024,d*62*fs,-27*fs,11*fs,jade,5);
      const saved=seed;
      const heel=edge+d*.033*W;
      blade(heel,H,d*46*fs,-21*fs,-10*d*fs,9*fs,jade,4,true);
      blade(heel,H,d*32*fs,-31*fs,-8*d*fs,7*fs,shade,5,true);
      blade(heel,H,d*54*fs,-7*fs,-6*d*fs,8*fs,shade,5,true);
      blade(heel,H,-d*8*fs,-37*fs,7*d*fs,7*fs,shade,5);
      seed=saved;
    }
    floorPool(r,fs);leafBuffer=null;
    return bake();
  }
  let cache;
  function glowSprite(tint){
    const c=document.createElement('canvas');
    c.width=c.height=51;
    const g=c.getContext('2d'),grad=g.createRadialGradient(25.5,25.5,0,25.5,25.5,25);
    grad.addColorStop(0,tint+'99');
    grad.addColorStop(.29,tint+'50');
    grad.addColorStop(.65,tint+'19');
    grad.addColorStop(1,tint+'00');
    g.fillStyle=grad;g.fillRect(0,0,51,51);
    return c;
  }
  function build(w,h) {
    W=w;H=h;
    MOB=W/H<.96;
    S=clamp(min(W/418,H/259),.68,1.27);
    WW=min(W*.24,H*.49);
    const speed=clamp(H/202,1.05,1.8);
    const valley=makeValley(),mid=middle(speed),rim=makeRim();
    cache={valley,mid,rim,speed,blue:glowSprite('#0dfadd'),purple:glowSprite('#af54ff')};
  }
  function drawForest(ctx,w,h,t=0,depth=0) {
    if(!cache||W!==w||H!==h)build(w,h);
    const {valley,mid,rim,speed}=cache;
    depth=clamp(depth,0,700);
    let by=round(min(depth*.38,H*.49)),my=round(depth*speed),fy=round(depth*nearSpeed);
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(my<h*1.08){
      ctx.drawImage(skyPlate,0,by,w,h,0,0,w,h);
      for(const c of clouds){
        const x=round((c.x+c.pad+t*c.speed)%(w+c.pad*2)-c.pad*2);
        ctx.drawImage(c.img,x,round(c.y)-by);
      }
      ctx.drawImage(valley,0,by,w,h,0,0,w,h);
      ctx.fillStyle='#e0fff7';ctx.globalAlpha=.58;
      for(let a of water){
        let n=round(a.w*1.46);
        for(let i=0;i<n;i++){
          const x=a.x+floor((i*.618%1)*a.w),y=a.y+floor((i*29+t*(i%3*14+39))%a.h)-by;
          ctx.fillRect(x,y,1,1+(i*3%7));
        }
        for(let i=0;i<a.w;i++){
          const q=(i*.397+t*.95)%1;
          const x=round(a.x+a.w*(.5+(i%2?1:-1)*q*(.5+i%3*.39)));
          const y=round(a.y+a.h-by-sin(q*PI)*a.w*.57);
          ctx.fillRect(x,y,1,1);
        }
      }
      ctx.globalAlpha=1;
    }
    ctx.drawImage(mid,0,my,w,h,0,0,w,h);
    const sway=(1-smooth(depth/205))*S*(1.22*sin(t*.77)+.46*sin(1.21*t));
    ctx.transform(1,0,-sway/h,1,sway,0);
    ctx.drawImage(rim,0,fy,w,h,0,0,w,h);
    for(const a of foliage){
      if(a.top+a.tile.height<fy-4||a.top>fy+h+4)continue;
      const phase=t*1.17+.027*a.x+.014*a.y;
      const gust=.033*sin(phase)+.011*sin(phase*1.83+.32);
      ctx.save();
      ctx.translate(round(a.x),round(a.y)-fy);
      ctx.rotate(gust);
      ctx.drawImage(a.tile,a.left-round(a.x),a.top-round(a.y));
      ctx.restore();
    }
    if(trail&&fy<trail.j+12){
      const {u,j,tip,dy,radius0}=trail;
      const step=t*.65,progress=.49-.26*cos(step+.08*sin(6*step));
      const bx=round(lerp(u,tip,progress)),by=round(j+dy*progress+abs(dy)*.76*progress*(1-progress)-radius0*(1-progress*.91)-fy-2);
      const dir=sin(step)>0?1:-1;
      ctx.save();ctx.translate(bx,by);ctx.scale(dir,1);
      ctx.fillStyle='#211a30';ctx.fillRect(-3,-2,6,4);ctx.fillRect(2,-1,2,3);
      ctx.fillRect(-2,-3,4,1);ctx.fillRect(-2,2,1,1);ctx.fillRect(1,2,1,1);
      ctx.fillStyle='#ff4831';ctx.fillRect(-2,-2,4,3);
      ctx.fillStyle='#ffecb9';ctx.fillRect(-1,-2,1,1);ctx.fillRect(3,0,1,1);
      ctx.fillStyle='#49162b';ctx.fillRect(0,-1,1,1);ctx.fillRect(-2,0,1,1);
      ctx.restore();
    }
    if(depth>210){
      ctx.globalCompositeOperation='lighter';
      for(let [x,y,r,isPurple] of lights){
        let size=round(r*3.7);
        if(y<fy-size||y>fy+h+size)continue;
        ctx.globalAlpha=.39+.09*sin(t*1.55+x*.26);
        ctx.drawImage(isPurple?cache.purple:cache.blue,round(x)-size,round(y-fy)-size,size*2+1,size*2+1);
      }
    }
    ctx.restore();
  }
  window.drawForest=drawForest;
  window.flowersAt=depth=>blossoms.map(a=>({x:a.x/W,y:(a.y-round(depth*nearSpeed))/H,d:a.d})).filter(a=>a.y>-.02&&a.y<1.1);
})();
