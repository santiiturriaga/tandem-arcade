import{T as _,m as R,r as tt,c as ot,e as nt,l as O,g as X,a as $,b as ct}from"./exploration-CZFeiYUK.js";import{K as St,L as Ct}from"./index-b78FLCk5.js";import"./fittings-TN-3EG52.js";import"./preload-helper-hSqX_L_R.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./groupRoom-mwT51spL.js";import"./audio-C4iCwm0O.js";const{sin:x,cos:F,PI:L,abs:I,pow:xt,sqrt:Pt,max:et,min:ft,floor:K,exp:jt}=Math,rt=24,At=174,lt=244,pt=-240,it=.5,T=Pt(.75),Mt=["#59f4ff","#ff8496"],st="#0b193be8",Nt=t=>t*t;function mt(t,o,e,a){const f=document.createElement("canvas");f.width=o,f.height=e,a(f.getContext("2d"),o,e);const r=new t.CanvasTexture(f);return r.wrapS=r.wrapT=t.RepeatWrapping,r}function Dt(t){return mt(t,3072,408,o=>{o.scale(2.4,2.4);const e=tt(524),a=o.createLinearGradient(0,0,0,150);for(const[c,s]of[[0,"#424983"],[.27,"#8d7eb4"],[.62,"#ffafb3"],[.87,"#ffcd9e"],[1,"#ffede0"]])a.addColorStop(c,s);o.fillStyle=a,o.fillRect(0,0,1280,170),X(o,912,99,355,"#ff978dc0"),X(o,912,99,202,"#ffda8db0"),X(o,912,99,105,"#ffeba3ca");for(let c=0;c<134;c++){const s=e()*1280,d=e()*82;nt(o,s,d,.22+e()*.75,"#fffcebbb"),c%9===0&&X(o,s,d,5,"#fff4f785")}const f=(c,s,d,m,g)=>{o.fillStyle=g,o.beginPath(),o.moveTo(c-d,s);for(let P=-24;P<=24;P++){const v=P/24;o.lineTo(c+v*d,s-m*(1-v*v)*(.65+x(v*8)*.11+e()*.24)+v*2)}o.quadraticCurveTo(c,s+m*.23,c-d,s),o.fill()};for(let c=0;c<46;c++){const s=e()*1360,d=11+e()*98,m=8+e()*124,g=e()*9;f(s,d+1.3,m,g,"#ffcbafb0"),f(s,d,m,g,"#b47ca961")}nt(o,912,100,38,"#fff5bd"),nt(o,912,100,36,"#fffbd9"),X(o,912,100,64,"#fff8c2af");for(let c=0;c<8;c++)f(912+e()*180-90,86+e()*35,12+e()*63,e()*2,"#fff2b57a");const r=(c,s,d,m)=>{o.beginPath(),o.moveTo(...c),o.lineTo(...s),o.lineTo(...d),o.closePath(),o.fillStyle=o.strokeStyle=m,o.lineWidth=.48,o.fill(),o.stroke()},n=[[[-30,76],[51,23],[87,56],[152,35],[244,107],[335,49],[364,77],[403,60],[498,85],[562,56],[639,105],[727,75],[785,93],[815,87],[881,120],[962,109],[1021,49],[1097,100],[1217,42],[1320,105]],[[-80,94],[88,46],[149,95],[222,75],[249,90],[291,51],[313,56],[373,93],[425,34],[439,50],[460,61],[513,99],[558,80],[610,119],[695,53],[732,80],[759,88],[791,118],[846,105],[931,134],[994,99],[1036,73],[1075,88],[1135,33],[1191,85],[1252,60],[1320,110]],[[-77,133],[44,89],[123,126],[225,107],[280,128],[376,74],[460,117],[535,126],[622,101],[710,132],[760,120],[843,132],[885,143],[972,140],[1050,111],[1083,123],[1163,97],[1194,106],[1262,70],[1345,128]]];for(const[c,s]of n.entries()){const g=2.9782608695652173,P=Array.from({length:461},(y,p)=>{const z=p*g-40;let h=1;for(;h<s.length-1&&s[h][0]<z;)h++;const M=s[h-1],C=s[h];return[z,R(M[1],C[1],(z-M[0])/(C[0]-M[0]))+x(p*.51)*2+x(p*1.8)*1.25+e()*3]});let v=P;for(let y=1;y<=28;y++){const p=y/28,z=P.map(([h,M],C)=>[h+(h<910?-1:1)*p*29+p*x(C*.19)*6+e()*.85,R(M,164,p)+x(.54*y+C*.29+x(y*.39)*.65)*1.9+e()*1.9]);for(let h=0;h<460;h++){const M=v[h],C=v[h+1],S=z[h],B=z[h+1],l=M[0]<910?1:-1,b=(P[ft(460,h+1)][1]-P[et(0,h-1)][1])*.5*l+x(h*.55+y*.79)*1.35,w=ot(.42+b*.145+(C[1]-M[1])*.08*l,0,1),u=ot(.95-(M[1]-43)*.012+x(h*.47)*.14+w*.19+e()*.12,0,1),k=jt(-Nt((M[0]-912)/183)),D=ot((M[1]-105)/58,0,.95),N=[50,70,129],V=[255,215,189],W="rgb("+N.map((Z,j)=>{const A=R(Z,[149,164,217][j],u*Pt(u)),G=R(A,V[j],w*w*u),q=c===0?.53:c===1?.08:.03;return K(R(R(G,[255,170,155][j],ft(.91,q+k*.62)),[145,169,210][j],D*.53))}).join(",")+")";r(M,C,S,W),r(C,B,S,W)}v=z}}const i=o.createLinearGradient(0,106,0,149);i.addColorStop(0,"#ffdbde00"),i.addColorStop(.88,"#e0c1eb48"),i.addColorStop(1,"#ffe1ce95"),o.fillStyle=i,o.fillRect(0,106,1280,65),X(o,912,112,156,"#ffd698af")})}function Ft(t){const o=tt(3389),e=256,a=new Uint8Array(e*e*4);for(let r=0;r<a.length;r++)a[r]=o()*256;const f=new t.DataTexture(a,e,e,t.RGBAFormat);return f.magFilter=t.LinearFilter,f.minFilter=t.LinearMipmapLinearFilter,f.generateMipmaps=!0,f.wrapS=f.wrapT=t.RepeatWrapping,f.needsUpdate=!0,f}function Gt(t){return mt(t,1024,1024,o=>{const e=tt(351);for(let a=0;a<16;a++){let r=function(c,s,d,m,g,P){const v=P?6:4,y=m/v,p=[];for(let z=0;z<v;z++){const h=d+(e()-.5)*1.37,M=c+F(h)*y,C=s+x(h)*y;p.push([c,s,M,C,g*(1-.55*z/v)]),P&&(z===2||z===4&&e()<.5)&&r(M,C,d+(e()>.5?1:-1)*(.53+e()),m*.47,g*.47,P-1),c=M,s=C}f.push(...p)};o.save(),o.translate((a%4+.5)*256,(K(a/4)+.5)*256),o.beginPath(),o.rect(-127,-127,254,254),o.clip(),o.rotate(e()*_);const f=[],n=e()*42-21,i=e()*39-19;for(const c of[0,1.8+e()*.4,3.7+e()*.8])r(n,i,c,168,7+e()*3,2);o.lineCap="round";for(const[c,s,d,m,g]of f)ct(o,c,s,d,m,"#ffffff",g+4);for(const[c,s,d,m,g]of f)ct(o,c,s,d,m,"#ff0000",g);o.restore()}})}function Y(t){const o=[],e=[],a=[],f=[];function r(s,d,m,g=!1){const P=o.length/3;for(let v=0;v<=d;v++)for(let y=0;y<=s;y++){const[p,z,h,M,C=0]=m(y/s,v/d,y,v);if(o.push(p,z,h),a.push((M>>16)/255,(M>>8&255)/255,(M&255)/255),f.push(C),y<s&&v<d){const S=P+v*(s+1)+y;g?e.push(S,S+s+1,S+1,S+1,S+s+1,S+s+2):e.push(S,S+1,S+s+1,S+1,S+s+2,S+s+1)}}}function n(s,d,m,g,P,v,y,p=0,z=0,h=14,M=9,C){const S=x(z),B=F(z);r(h,M,(l,b)=>{const w=_*l-L*.5,u=L*b;let k=F(w)*x(u),D=F(u),N=x(w)*x(u);return C&&([k,D,N]=C(k,D,N,l,b)),[s+k*g*B-D*P*S,d+k*g*S+D*P*B,m+N*v,typeof y=="function"?y(k,D,N,l,b):y,p]})}function i(s,d,m,g,P,v,y,p=0,z=24){r(z,1,(h,M)=>[s+F(_*h)*R(P,g,M),d+v*(1-M),m+x(_*h)*R(P,g,M),y,p]),r(z,1,(h,M)=>[s+F(_*h)*P*M,d+v,m+x(_*h)*P*M,y,p])}function c(){const s=new t.BufferGeometry;for(const[d,m,g]of[["position",o,3],["paint",a,3],["finish",f,1]])s.setAttribute(d,new t.Float32BufferAttribute(m,g));return s.setIndex(e),s.computeVertexNormals(),s}return{patch:r,oval:n,tube:i,done:c}}const qt=`
  attribute vec3 paint;
  attribute float finish;
  varying vec3 vPaint,vN,vP;
  varying float mat;
  void main(){
    vP=position;vPaint=paint;mat=finish;
    vN=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Bt=`
  uniform sampler2D noiseMap;
  varying vec3 vPaint,vN,vP;
  varying float mat;
  void main(){
    vec3 N=normalize(vN);
    float z=abs(N.z);
    vec3 L=normalize(vec3(.83,.81,.3));
    float sun=max(0.,dot(N,L));
    float edge=pow(1.-z,2.0);
    float bounce=max(0.,dot(N,vec3(-.29,-.91,.2)));
    float radiance=max(0.,dot(N,normalize(vec3(.93,.67,-.4))));
    vec3 albedo=vPaint;
    vec2 st=(vP.xy+vP.z*vec2(.45,.2));
    vec3 grain=texture2D(noiseMap,st*.0037).rgb;
    if(mat>.5&&mat<1.5){  // fine down and contour feathers
      vec2 q=vec2(st.x+.13*st.y,st.y)*vec2(1.0,.36);
      vec2 p=texture2D(noiseMap,q*.0055).gb;
      albedo+=(p.x-.5)*.095+(p.y-.5)*.048;
    }
    if(mat>1.5&&mat<2.5){  // knitted wool
      float loop=sin((st.x+sin(st.y*2.4)*.54)*2.22);
      albedo*=1.+loop*.08+(grain.x-.5)*.12;
    }
    vec3 dim=vec3(.60,.71,.91)+N.y*.12;
    vec3 light=dim+sun*vec3(.44,.34,.18)+bounce*vec3(.04,.12,.15);
    vec3 col=albedo*light;
    col+=edge*vec3(.07,.14,.21)+pow(radiance,2.)*vec3(.64,.34,.13);
    col+=vec3(.06,.065,.1)*pow(max(0.,dot(N,normalize(vec3(-.33,.5,.86)))),6.);
    if(mat>2.5&&mat<3.5)col=vPaint;
    if(mat>3.5&&mat<4.5){
      col+=pow(max(0.,dot(N,normalize(vec3(.27,.5,.87)))),35.)*.25;
      col+=pow(max(0.,dot(N,normalize(vec3(-.5,.64,.62)))),8.)*vec3(.08,.15,.19);
    }
    if(mat>4.5)col+=(grain.b-.5)*.057;
    gl_FragColor=vec4(col,1.);
  }
`;function vt(t,o,e){const a=e<0,f=a?6648976:1055285,r=a?2437972:792110,n=a?16755999:e?16726100:1301221,i=a?13195026:e?11800638:484245,c=a?16772251:e?16759985:10420218,s=16776436,d=new t.Group,m=new t.Group;d.add(m),m.position.set(0,a?55:64,2);const g=Y(t);g.oval(0,29,0,29,30,24,f,1,0,24,15,(l,b,w)=>[l*(1-b*.14),b,w*(1-b*.1)]),g.oval(0,27,9,22,25,17,a?13489890:s,1,0,20,12);const P=[];for(const l of[-1,1]){g.oval(l*13,4,8,12,5.6,14,16747545,0,0,14,8);for(let u=-1;u<=1;u++)g.oval(l*13+u*6,3.6,17-I(u),5.1,4.35,7,16755239,0,0,9,5);const b=Y(t);b.oval(0,-12,0,8.9,21.5,9,f,1,0,14,9,(u,k,D)=>[u*(.94+k*.29),k,D*(1+k*.2)-k*.6]);const w=o(b,d);w.position.set(l*24,41,1),P.push(w)}g.oval(0,a?35:43,4,30.5,9,29,i,2,0,30,8),g.oval(0,a?37:45,5,31,8.1,29,n,2,0,30,9),g.oval(-21,a?32:41,19,10,7,9,n,2,-.18,14,8),o(g,d);const v=Y(t);v.patch(12,5,(l,b)=>[-l*(a?24:36),3*x(6*l)-3*l-11*b,4*l+x(b*L)*2,I(l-.75)<.055||l>.93?c:n,2]);for(let l=0;l<5;l++)v.oval(a?-25:-37,-6-l*2.2,4,4,1.35,1.2,n,2,-.44,6,4);const y=o(v,d);y.position.set(-20,a?37:46,18);const p=Y(t),z=a?37:34,h=a?33:31,M=31;p.oval(0,0,0,z,h,M,r,1,0,30,18),p.patch(38,14,(l,b)=>{const w=(l-.5)*2.43,u=.45+.202*x(I(w)*3.15)-.22*xt(I(w),3),k=R(u,-1.23+.37*w*w,b),D=F(k);return[x(w)*D*(z+.65),x(k)*(h+.63),F(w)*D*(M+.74),s,1]},!0);const C=Y(t);for(const l of[-1,1]){const b=l*(a?14:13),w=a?6.1:5.65;C.oval(b,0,29.2,w,7.1,3.2,1118496,3,0,18,12),C.oval(b,1,31.5,4.2,4.4,1.4,2238019,3,0,13,8),C.oval(b+1.5,2.8,32.7,1.87,1.93,.79,16776952,3,0,10,6),C.oval(b-1.7,-2.4,32.58,.95,1.04,.55,10152959,3,0,8,5),p.oval(l*21,-6,24.1,5.7,2.5,1.5,16751243,0,l*.08,12,7)}const S=o(C,m);if(S.position.y=1.75,p.oval(0,-6,31.8,7.7,3.3,6.4,10371608,0,0,16,9),p.oval(0,-7.1,32.5,6.8,3,5.7,16746770,0,0,16,8),p.oval(0,-4.35,32.6,8.2,3.75,7.4,16758054,0,0,18,10,(l,b,w)=>[l*(1-w*.27),b-.3*w,w]),a)for(let l=-1;l<=1;l++)p.oval(l*7-2,32-I(l)*3,1,4.9,10.3-I(l)*1.2,5,r,1,.44-l*.37,10,7,(b,w,u)=>[b*(1-w*.5),w,u+w*.72]);else{p.oval(0,22,-1,33.8,21,30.8,n,2,0,30,14),p.oval(0,19,0,36.5,9.8,33.5,i,2,0,34,9),p.oval(0,21,0,36.7,10,34.1,n,2,0,34,10),p.patch(52,2,(l,b)=>{const w=l*_;return[F(w)*36.82,20+b*3.2,x(w)*34.27,c,2]},!0);for(let l=0;l<11;l++){const b=L*(l+.5)/11;p.oval(F(b)*30.9,31,x(b)*28.9,1.95,3.3,1.61,s,2,.28*F(b),7,5)}p.oval(-4,44,-5,10.7,10.4,10.4,s,1,0,15,10);for(let l=0;l<11;l++){const b=l/11*_;p.oval(-4+F(b)*8.35,44+x(b)*8.24,-2+2*x(b*3),3.3,3.3,3.9,s,1,0,8,5)}}o(p,m);function B(l,b,w,u,k,D,N,V,U){const W=l*(a?4.2:2.9)+u,Z=x(W),j=(l+u*1.67)%4.8;d.visible=!0,d.position.set(D,N,V),d.rotation.set(-.103-.07*w,.14*b,.025*Z-.12*w*U,"YXZ"),d.scale.set(k*(1-.069*w),k*(1+.018*Z+.075*w),k),m.rotation.set(-.23+.029*x(W*.54)-.11*w,.21*b+.115*x(W*.65),.055*x(W*.75),"YXZ"),S.scale.y=ot(I(j-.49)*10,.065,1),P[0].rotation.z=-.46-.1*Z-w*1.19,P[1].rotation.z=.46+.09*Z+w*1.19,y.rotation.z=.1+.17*x(W*2.3)-w*.54}return{root:d,pose:B}}function Rt(t,o){const e=new t.Group,a=Y(t),f=16317439;a.oval(0,1,0,57,57,53,7712468,5,0,30,14);const r=tt(230);for(let n=0;n<5;n++){const i=[17,16,13,10,6][n];for(let c=0;c<i;c++){const s=_*(c+n%2*.5)/i,d=[f,14940159,12839420,16711423,13825023][K(r()*5)];a.patch(6,5,(m,g,P,v)=>{const y=s+(m*.94+.03)*_/i,p=(n+.016+g*.94)*.286,z=P===0||v===0||P===6||v===5?57.25:60.5;return[F(y)*z*F(p),x(p)*z,x(y)*z*F(p)*.94,d,5]},!0)}}a.oval(0,58,0,13,4,13,f,5),a.patch(32,5,(n,i)=>{const c=L*n;return[F(c)*26,8+x(c)*24,35+i*35,f,5]}),a.patch(32,5,(n,i)=>{const c=L*n;return[F(c)*26*i,8+x(c)*24*i,70.1,f,5]},!0);for(const n of[-1,1])a.oval(n*21,6,58,5.2,11,15,f,5);a.oval(0,9,70,18,18,2,9457753,0,0,28,12),a.oval(0,8,71.6,15.4,16.6,1.5,(n,i)=>i>.45?16745521:i>-.1?16758842:16772503,3,0,24,14);for(let n=0;n<9;n++){const i=L*(n+.5)/9;a.oval(F(i)*22,8+x(i)*21,70,4.9,4.6,4.6,f,5,i,9,6)}a.tube(-35,29,-6,1.55,1.45,52,7684180,0,12),a.oval(-35,82,-6,3,3,3,16764485,3),a.patch(18,5,(n,i)=>[-35+n*36,80-20*i-n*3+x(n*7)*2,-6+x(n*6)*3,16725057,0]),a.oval(-23,70,-2,4,4,2,f,3);for(let n=0;n<9;n++)a.oval(30+r()*28,3,19+r()*21,7,5,8,f,5,0,9,6);return o(a,e),e}function Lt(t,o){const e=Y(t),a=660779;e.oval(11,0,0,65,24,24,a,4,.04,32,16,(f,r,n)=>[f,r*(1+.39*f),n*(1+.39*f)]),e.oval(23,-8,1,53,17,21,15465215,4,0,26,14),e.oval(4,2,0,31,12,20,a,4,-.11);for(const f of[-1,1])e.oval(31,10,f*22.1,13,5.7,3.7,15989756,4,.29),e.oval(52,5,f*20,2.4,2.4,1.8,461336,3),e.oval(52.8,6,f*21,.9,.9,.98,15137791,3,0,7,4),e.oval(-7,-7,f*23,23,5,9,a,4,.39,14,8,(r,n,i)=>[r,n,i-r*f]),e.oval(-64,14,f*11,11,4.4,17,a,4,-.34,16,7,(r,n,i)=>[r-i*f,n,i]);return e.oval(-43,4,0,24,10,10,a,4,-.42),e.oval(-16,28,0,12,23,5,a,4,.43,14,10,(f,r,n)=>[f*(1-r*.67)-r*.37,r,n]),o(e)}function _t(t){const o=tt(252),e=[],a=[],f=[];for(let n=0;n<28;n++){const i=11+K(o()*4),c=n===rt?1.12:1,s=[],d=Array.from({length:i},(v,y)=>{const p=(y+.23*o())*_/i+n,z=F(p),h=x(p);return[Math.sign(z)*xt(I(z),.84)*(71+10*o())*c,Math.sign(h)*xt(I(h),.89)*(84+14*o())*c,o()]});for(let v=0;v<i;v++){const y=d[(v+i-1)%i],p=d[v],z=d[(v+1)%i];s.push([R(y[0],p[0],.83),R(y[1],p[1],.83),p[2]],p,[R(z[0],p[0],.83),R(z[1],p[1],.83),p[2]])}const m=[[-28,.92,0],[-15,.99,.07],[-7,1,.25],[-4,1.004,.6],[-1,.976,.88],[.5,.92,1],[.36,.84,1],[0,0,1]],g=s.length,P=e.length/3;for(let v=0;v<m.length;v++)for(let y=0;y<g;y++){const[p,z,h]=s[y],[M,C,S]=m[v],B=v===2||v===3?h*2.5:0,l=C+(v===5||v===6?(h-.5)*.028:0);e.push(p*l,M+B,z*l),a.push(n,S,C,h);const b=P+v*g+y,w=P+v*g+(y+1)%g;v<m.length-1&&f.push(b,b+g,w,w,b+g,w+g)}}const r=new t.BufferGeometry;return r.setAttribute("position",new t.Float32BufferAttribute(e,3)),r.setAttribute("info",new t.Float32BufferAttribute(a,4)),r.setIndex(f),r.computeVertexNormals(),r}const It=`
  uniform vec4 tiles[28];
  attribute vec4 info;
  varying vec4 detail;
  varying vec3 N,P;
  varying float mode;
  void main(){
    vec4 f=tiles[int(info.x+.5)];
    P=position;N=normal;
    if(f.y<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    mode=f.w;detail=info;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(P+f.xyz,1.);
  }
`,Vt=`
  uniform sampler2D noiseMap,fracture;
  uniform float cold,t;
  varying vec4 detail;
  varying vec3 N,P;
  varying float mode;
  void main(){
    float i=floor(detail.x+.5),snow=detail.y;
    vec2 coord=P.xz+vec2(782.,463.)*i;
    vec3 n=texture2D(noiseMap,coord*.00019).rgb;
    vec3 grain=texture2D(noiseMap,coord*.0031).rgb;
    float flurry=n.r*.37+n.g*.26+grain.b*.2+grain.r*.17;
    vec3 norm=normalize(N);
    float edge=detail.z;
    float light=clamp(dot(norm,vec3(.62,.58,-.48)),0.,1.);
    vec3 color=mix(vec3(.09,.45,.75),vec3(.30,.92,1.),snow+.28*light);
    float lines=texture2D(noiseMap,(P.xz+.19*P.y)*.0019).r;
    color+=(lines-.5)*.10+detail.w*vec3(.036,.072,.077);
    color+=vec3(.04,.09,.15)*smoothstep(.67,.8,lines);
    color+=vec3(.22,.12,.06)*light*light;
    vec3 top=mix(vec3(.58,.82,.96),vec3(.93,1.,1.),smoothstep(.24,.83,flurry));
    top+=vec3(.08,.035,.01)*(clamp((P.x-P.z+120.)/230.,0.,1.));
    top+=smoothstep(.80,.96,grain.x)*.075;
    top=mix(top,vec3(1.,.99,.97),smoothstep(.73,.94,edge)*.92);
    if(mode>.5&&mode<1.5){
      vec2 uv=P.xz/vec2(184.,213.)+.5;
      vec2 q=(uv+vec2(mod(i,4.),mod(floor(i/4.),4.)))*.25;
      vec4 crack=texture2D(fracture,q);
      top=mix(top,vec3(.055,.37,.60),max(0.,crack.r-crack.g));
      top+=crack.g*vec3(.23,.28,.3);
    }
    color=mix(color,top,smoothstep(.65,.965,snow));
    if(cold>.0)color=mix(color,vec3(.36,.98,.94),.34+.18*sin(length(coord*.03)-t*3.));
    if(mode>1.5)color=mix(color,vec3(1.,.11,.2),.35+.09*sin(t*18.)+smoothstep(.72,.95,edge)*.47);
    gl_FragColor=vec4(color,1.);
  }
`,Wt=`
  varying vec3 world;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`,Et=`
  varying vec3 world;
  uniform vec4 tiles[28];
  uniform sampler2D noiseMap,mirror;
  uniform float t,cold;
  void main(){
    vec2 p=world.xz;
    vec2 uv=vec2(.5+p.x/1280.,.5+p.y/1440.);
    vec2 q=p*vec2(.00017,.00039);
    vec3 n=texture2D(noiseMap,q+vec2(t*.015,t*.012)).rgb;
    vec3 k=texture2D(noiseMap,vec2(-q.x,q.y*1.6)*.58-t*.009).rgb;
    vec3 r=texture2D(noiseMap,q*2.75-t*.023+.007*n.rb).rgb;
    vec2 wave=(n.gb-.5)*.76+(k.gr-.5)*.62+(r.bg-.5)*.27;
    float depth=clamp((p.y+426.)*.00094,0.,1.);
    vec2 distortion=wave*vec2(.017,.049)*(depth+.56);
    vec3 refl=texture2D(mirror,clamp(uv+distortion,.002,.998)).rgb;
    vec3 col=mix(vec3(.13,.67,.81),vec3(.018,.14,.34),sqrt(depth));
    col+=vec3(.015,.18,.21)*(n.r*.29+k.r*.4+r.r*.21-.48);
    float fresnel=.18+.55*exp(-depth*9.);
    col=mix(col,refl*vec3(.72,.91,1.),fresnel);
    float path=exp(-pow(abs((p.x-272.)/(115.+depth*173.)),2.));
    vec3 sparkle=vec3(1.,.64,.28)*path*exp(-depth*4.);
    col+=sparkle*(.94+wave.x*.39);
    col+=sparkle*smoothstep(.30,.58,wave.y)*1.35;
    float glint=smoothstep(.46,.73,wave.y+.12*(r.r-.4));
    col+=glint*vec3(.33,.55,.73)*(.36+.6*path);
    float x=clamp(floor((p.x+522.)/174.+.5),0.,6.);
    float z=clamp(floor((p.y+240.)/244.+.5),0.,3.);
    int i=int(z*7.+x+.5);
    vec4 tile=tiles[i];
    vec2 dst=p-vec2(tile.x,tile.z);
    float dist=length(dst/vec2(77.,93.))*(i==24?.885:1.);
    if(tile.y>0.){
      float coast=dist+.11*wave.x+.045*sin(7.*atan(dst.y,dst.x)+float(i));
      float shadow=length((dst-vec2(-11.,19.))/vec2(86.,99.));
      col*=1.-.47*(1.-smoothstep(.82,1.11,shadow));
      col+=vec3(.03,.29,.37)*(1.-smoothstep(.85,1.32,coast));
      col+=vec3(.44,.73,.72)*smoothstep(.34,.78,n.g)*exp(-abs(coast-1.025)*29.);
      col+=vec3(.15,.32,.32)*smoothstep(.2,.72,r.r)*exp(-abs(coast-1.135)*54.);
    }else{
      col*=.62+.38*smoothstep(.63,1.07,dist);
      col+=vec3(.35,.77,.92)*exp(-abs(dist-.78-wave.x*.05)*40.)*(.16+.7*r.r);
    }
    col+=vec3(.005,.16,.15)*cold;
    gl_FragColor=vec4(col,1.);
  }
`;function Ut(t,o){const e=tt(290),a=Y(t);function f(i,c,s,d,m,g){const P=5+K(e()*4),v=e()*_,y=Array.from({length:P},(p,z)=>{const h=v+_*z/P;return[F(h)*s*(.84+e()*.23),x(h)*m*(.86+e()*.25),d*(.59+e()*.46)]});for(let p=0;p<P;p++){const z=y[p],h=y[(p+1)%P],M=[7455982,5674715,9756395,8177124][K(e()*4)];a.patch(1,3,(C,S,B,l)=>{const[b,w,u]=C?h:z,k=[1,.84,.8,0][l];return[i+b*k+g*ft(1,S*2),[-5,u-2,u,d*1.1][l],c+w*k,l<2?M:16776436,5]},!0)}}for(const[i,c,s,d,m]of[[-585,-402,83,47,42],[-484,-417,67,19,28],[490,-409,89,27,38],[570,-394,88,70,40],[651,-353,72,45,49],[-664,326,67,54,80],[662,132,52,36,68],[-588,739,120,33,55],[604,739,170,47,69]]){f(i,c,s,d,m,8);for(let g=0;g<5;g++)f(i+s*(e()-.5)*1.91,c+(e()-.2)*m,s*(.1+e()*.32),d*(.29+e()*.8),m*e()*.77,e()*9)}for(let i=0;i<72;i++){const c=e()*1330-665,s=e()*1140-423,d=Math.round((s-pt)/lt)*lt+pt;if(I(s-d)<92&&I(c)<606)continue;const m=4+e()*12;f(c,s,m,2+e()*4,m*.73,0)}const r=-426,n=-406;f(r,n,60,14,31,0);for(let i=0;i<5;i++)a.tube(r,10+i*9,n,11-i,10-i,9,i%2?14230850:16774888,0,14);a.tube(r,55,n,10,10,3,2175310,0,14),a.tube(r,58,n,6,6,8,16768889,3,12),a.tube(r,66,n,9,.3,7,12265017,0,14),a.tube(r,70,n,.9,.7,9,2503509,0,8);for(const i of[-1,1])a.tube(r+i*5,57,n+2,.8,.8,9,4930376,0,6);a.oval(r,37,n+8,1.9,3.1,1.2,2960711,0,0,8,5),o(a)}function ut(t,o,e,a){t.save(),t.translate(o,e),t.beginPath(),t.moveTo(0,-a);for(let f=0;f<4;f++)t.quadraticCurveTo(a*.08,-a*.08,a,0),t.rotate(L/2);t.fillStyle="#fffce2",t.fill(),t.restore()}function Zt(t,o,e,a){const f=o.t;t.save(),St(t,o,r=>[640+a[r].x,360+a[r].z*it-a[r].y*T]);for(let r=0;r<28;r++){const n=a[r],i=n.x+640,c=n.z*it+360;if(n.y<0&&o.floes[r]>1&&(t.beginPath(),t.ellipse(i,c,47,24,0,-L/2,-L/2+_*(5.4-o.floes[r])/4.4),t.lineWidth=2.6,t.strokeStyle="#acfcff",t.stroke()),o.warn&&o.attack===r&&(t.beginPath(),t.ellipse(i,c-n.y*T,79,46,0,-.8,L+.8),t.lineWidth=3+x(f*17),t.strokeStyle="#ff3348",t.stroke(),nt(t,i+54,c-62,15,"#dc253f","#fffcea",2),O(t,"!",i+54,c-62,22)),o.chicks.includes(r)){const s=c-n.y*T;X(t,i+32,s-54,13,"#ffbb35de"),ut(t,i+32,s-54,5.6+x(f*4+r)*2.7),ut(t,i-32,s-45,4.2+F(f*3+r)*2.3)}}X(t,214,103,19+x(f*2)*5,"#ffb849bb"),ut(t,214,103,3+x(f*2));for(let r=0;r<87;r++){const n=(r*473+f*(12+r%8))%1310-15,i=(r*143+f*(11+r%17))%740-10;nt(t,n,i,.4+r%4*.42,"#ffffff95")}if(!e.cover){$(t,22,17,349,43,st,21),O(t,o.n+" / 10 HOME",91,39,18,"#ffdf8e"),ct(t,157,28,157,50,"#657995",1),O(t,"FIELD "+o.stage+" / 2",219,39,16,"#eff9ff"),ct(t,282,28,282,50,"#657995",1),O(t,Math.ceil(o.left)+"s",326,39,19,o.left<12?"#ff718d":"#ffffff");for(const[n,i]of o.p.entries()){const c=n?1005:24;$(t,c,662,251,39,st,19),O(t,n?o.solo?"AI":"P2":"P1",c+26,682,16,Mt[n]),O(t,"FREEZE",c+85,682,15,"#deeaff"),$(t,c+129,678,103,8,"#37486e",4),$(t,c+129,678,103*(1-i.freeze/10),8,Mt[n],4)}const r=Ct(o);if(r){const n=34+r.length*9;$(t,640-n/2,662,n,39,o.warn?"#c11f42":st,19),O(t,r,640,682,17,"#fff8e8")}for(const n of o.events){const i=f-n.t,c=a[n.pos],s=640+c.x+(n.i?35:-35),d=360+c.z*it-95-51*i;t.save(),t.globalAlpha=ot(2-2*i,0,1),$(t,s-35,d-13,70,26,st,13),O(t,n.points>0?"+"+n.points:"−3s",s,d,16,n.points>0?"#fff399":"#ff7889"),t.restore()}}t.restore()}function $t(t,o){const e=new t.Scene;e.background=new t.Color(3700374);function a(u){const k=new t.OrthographicCamera(-640,640,360,-360,1,6e3);return k.position.set(0,u*3e3*it,3e3*T),k.lookAt(0,0,0),k}const f=a(1),r=a(-1),n=Array.from({length:28},()=>new t.Vector4),i=new t.WebGLRenderTarget(544,306,{depthBuffer:!0}),c={tiles:{value:n},noiseMap:{value:Ft(t)},fracture:{value:Gt(t)},t:{value:0},cold:{value:0},mirror:{value:i.texture}};function s(u,k){return new t.ShaderMaterial({uniforms:c,vertexShader:u,fragmentShader:k,side:t.DoubleSide})}const d=s(qt,Bt);function m(u,k=e){const D=new t.Mesh(u.done(),d);return k.add(D),D}const g=Dt(t);g.colorSpace=t.SRGBColorSpace;const P=new t.Mesh(new t.PlaneGeometry(1280,170/T),new t.MeshBasicMaterial({map:g,side:t.DoubleSide}));P.position.set(0,85/T,-426),e.add(P);const v=new t.Mesh(new t.PlaneGeometry(1300,1170),s(Wt,Et));v.rotation.x=-L/2,v.position.z=158,e.add(v);const y=new t.Mesh(_t(t),s(It,Vt));y.frustumCulled=!1,e.add(y),Ut(t,m);const p=Lt(t,m),z=Rt(t,m);e.add(z);const h=[vt(t,m,0),vt(t,m,1)],M=Array.from({length:5},()=>vt(t,m,-1));for(const u of[...h,...M])e.add(u.root);f.layers.enable(1);for(const u of M)u.root.traverse(k=>k.layers.set(1));const C=mt(t,128,128,u=>{const k=u.createRadialGradient(64,64,0,64,64,64);for(const[D,N]of[[0,"#0c2859e4"],[.5,"#13468097"],[.8,"#407eb349"],[1,"#5688ba00"]])k.addColorStop(D,N);u.fillStyle=k,u.fillRect(0,0,128,128)});C.colorSpace=t.SRGBColorSpace;const S=new t.InstancedMesh(new t.PlaneGeometry(2,2).rotateX(-L/2),new t.MeshBasicMaterial({map:C,transparent:!0,depthWrite:!1}),18);S.frustumCulled=!1,e.add(S);const B=new t.Object3D;function l(u,k,D,N,V){B.position.set(u,k+.9,D),B.scale.set(N,1,V),B.updateMatrix(),S.setMatrixAt(S.count++,B.matrix)}const b=new t.InstancedMesh(new t.IcosahedronGeometry(1,0),new t.MeshBasicMaterial({color:14678783}),39);b.frustumCulled=!1,e.add(b);function w(u,k,D){const N=u.t;c.t.value=N,c.cold.value=ft(1,u.sun*3.5);for(let j=0;j<28;j++){const A=u.floes[j],G=u.sun>0||A===0||A===1,q=(j%7-3)*At+x(j*3.7+N*.83)*5,E=K(j/7)*lt+pt+x(j*4+N)*5.4,H=G?18+1.6*x(j+1.74*N):-36,J=u.warn&&u.attack===j?2:A===1&&!u.sun?1:0;n[j].set(q,H,E,J)}S.count=0;const V=n[rt];z.position.set(V.x,V.y,V.z-16),l(V.x-9,V.y,V.z-11,74,71);let U=0;for(const j of u.chicks){const A=n[j],G=j%7<3?1:-1,q=et(0,x(N*2.1+j*24.1))**22;M[U++].pose(N,G,q*.29,j,.78,A.x,A.y+3+q*4.5,A.z+13,0),l(A.x-8,A.y,A.z+11,39,32)}const W=u.p[0].pos===u.p[1].pos;for(const[j,A]of u.p.entries()){const G=n[A.from],q=n[A.pos],E=1-A.wait/A.span,H=x(E*L),J=A.face,bt=R(G.x,q.x,E)+(W?(j?38:-38)*E:0),gt=R(G.z+(A.from===rt?71:25),q.z+(A.pos===rt?71:25),E),ht=R(et(17,G.y),et(15,q.y),E),at=E<.5?G:q;at.y>0&&l(bt-8,at.y,gt-2,49-H*10,35-H*9);const kt=I(A.pos-A.from)===2||I(A.pos-A.from)===14;h[j].pose(N,J,H,3+j,1.04,bt,ht+4+H*(kt?76:49),gt,Math.sign(q.x-G.x));for(let Q=0;Q<A.bag.length&&U<5;Q++){const dt=et(0,E-.18*(Q+1)*H),wt=x(dt*L),yt=R(G.x,q.x,dt)-J*(41+Q*29),zt=R(G.z,q.z,dt)+41+Q*5;M[U++].pose(N,J,wt,Q,.45,yt,ht+3+wt*32,zt,J),at.y>0&&l(yt,at.y,zt,16,14)}}for(;U<5;)M[U++].root.visible=!1;if(S.instanceMatrix.needsUpdate=!0,b.count=0,p.visible=!u.sun,u.splash&&u.attack>=0){const j=n[u.attack],A=1-u.splash/.87;p.position.set(j.x+(A-.5)*88,10+101*x(A*L),j.z),p.rotation.z=(.5-A)*2.1;for(let G=0;G<39;G++){const q=(A*1.12+G*.035)%1;B.position.set(j.x+110*q*F(G*7.4),x(L*q)*(27+G%10*6),j.z+85*q*x(G*7.4)),B.scale.setScalar((1-q)*(2+G%6)),B.updateMatrix(),b.setMatrixAt(b.count++,B.matrix)}b.instanceMatrix.needsUpdate=!0}else p.position.set((484+N*78)%1490-745,2+5*x(N*2.3),pt+1.5*lt+6+x(N)*10),p.rotation.z=.12*x(N*2);const Z=o.getRenderTarget();v.visible=!1,S.visible=!1,o.setRenderTarget(i),o.render(e,r),o.setRenderTarget(Z),v.visible=!0,S.visible=!0,o.render(e,f),Zt(D,u,k,n)}return{scene:e,draw:w,dispose(){i.dispose()}}}export{$t as createScene};
