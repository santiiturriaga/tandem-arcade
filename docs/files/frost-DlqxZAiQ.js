import{T as _,z as R,r as T,c as te,u as oe,A as Z,o as X,j as $,l as ie}from"./index-DzXrpkam.js";const{sin:x,cos:D,PI:L,abs:I,pow:ue,sqrt:ke,max:ee,min:ce,floor:J,exp:Se}=Math,re=24,je=174,fe=244,le=-240,xe=.5,ne=ke(.75),Me=["#59f4ff","#ff8496"],se="#0b193be8",Ce=e=>e*e;function me(e,t,o,a){const f=document.createElement("canvas");f.width=t,f.height=o,a(f.getContext("2d"),t,o);const r=new e.CanvasTexture(f);return r.wrapS=r.wrapT=e.RepeatWrapping,r}function Ae(e){return me(e,3072,408,t=>{t.scale(2.4,2.4);const o=T(524),a=t.createLinearGradient(0,0,0,150);for(const[c,s]of[[0,"#424983"],[.27,"#8d7eb4"],[.62,"#ffafb3"],[.87,"#ffcd9e"],[1,"#ffede0"]])a.addColorStop(c,s);t.fillStyle=a,t.fillRect(0,0,1280,170),X(t,912,99,355,"#ff978dc0"),X(t,912,99,202,"#ffda8db0"),X(t,912,99,105,"#ffeba3ca");for(let c=0;c<134;c++){const s=o()*1280,d=o()*82;oe(t,s,d,.22+o()*.75,"#fffcebbb"),c%9===0&&X(t,s,d,5,"#fff4f785")}const f=(c,s,d,m,b)=>{t.fillStyle=b,t.beginPath(),t.moveTo(c-d,s);for(let k=-24;k<=24;k++){const v=k/24;t.lineTo(c+v*d,s-m*(1-v*v)*(.65+x(v*8)*.11+o()*.24)+v*2)}t.quadraticCurveTo(c,s+m*.23,c-d,s),t.fill()};for(let c=0;c<46;c++){const s=o()*1360,d=11+o()*98,m=8+o()*124,b=o()*9;f(s,d+1.3,m,b,"#ffcbafb0"),f(s,d,m,b,"#b47ca961")}oe(t,912,100,38,"#fff5bd"),oe(t,912,100,36,"#fffbd9"),X(t,912,100,64,"#fff8c2af");for(let c=0;c<8;c++)f(912+o()*180-90,86+o()*35,12+o()*63,o()*2,"#fff2b57a");const r=(c,s,d,m)=>{t.beginPath(),t.moveTo(...c),t.lineTo(...s),t.lineTo(...d),t.closePath(),t.fillStyle=t.strokeStyle=m,t.lineWidth=.48,t.fill(),t.stroke()},n=[[[-30,76],[51,23],[87,56],[152,35],[244,107],[335,49],[364,77],[403,60],[498,85],[562,56],[639,105],[727,75],[785,93],[815,87],[881,120],[962,109],[1021,49],[1097,100],[1217,42],[1320,105]],[[-80,94],[88,46],[149,95],[222,75],[249,90],[291,51],[313,56],[373,93],[425,34],[439,50],[460,61],[513,99],[558,80],[610,119],[695,53],[732,80],[759,88],[791,118],[846,105],[931,134],[994,99],[1036,73],[1075,88],[1135,33],[1191,85],[1252,60],[1320,110]],[[-77,133],[44,89],[123,126],[225,107],[280,128],[376,74],[460,117],[535,126],[622,101],[710,132],[760,120],[843,132],[885,143],[972,140],[1050,111],[1083,123],[1163,97],[1194,106],[1262,70],[1345,128]]];for(const[c,s]of n.entries()){const b=2.9782608695652173,k=Array.from({length:461},(y,p)=>{const z=p*b-40;let g=1;for(;g<s.length-1&&s[g][0]<z;)g++;const M=s[g-1],j=s[g];return[z,R(M[1],j[1],(z-M[0])/(j[0]-M[0]))+x(p*.51)*2+x(p*1.8)*1.25+o()*3]});let v=k;for(let y=1;y<=28;y++){const p=y/28,z=k.map(([g,M],j)=>[g+(g<910?-1:1)*p*29+p*x(j*.19)*6+o()*.85,R(M,164,p)+x(.54*y+j*.29+x(y*.39)*.65)*1.9+o()*1.9]);for(let g=0;g<460;g++){const M=v[g],j=v[g+1],S=z[g],B=z[g+1],l=M[0]<910?1:-1,h=(k[ce(460,g+1)][1]-k[ee(0,g-1)][1])*.5*l+x(g*.55+y*.79)*1.35,w=te(.42+h*.145+(j[1]-M[1])*.08*l,0,1),u=te(.95-(M[1]-43)*.012+x(g*.47)*.14+w*.19+o()*.12,0,1),P=Se(-Ce((M[0]-912)/183)),N=te((M[1]-105)/58,0,.95),F=[50,70,129],V=[255,215,189],W="rgb("+F.map((O,C)=>{const A=R(O,[149,164,217][C],u*ke(u)),G=R(A,V[C],w*w*u),q=c===0?.53:c===1?.08:.03;return J(R(R(G,[255,170,155][C],ce(.91,q+P*.62)),[145,169,210][C],N*.53))}).join(",")+")";r(M,j,S,W),r(j,B,S,W)}v=z}}const i=t.createLinearGradient(0,106,0,149);i.addColorStop(0,"#ffdbde00"),i.addColorStop(.88,"#e0c1eb48"),i.addColorStop(1,"#ffe1ce95"),t.fillStyle=i,t.fillRect(0,106,1280,65),X(t,912,112,156,"#ffd698af")})}function Fe(e){const t=T(3389),o=256,a=new Uint8Array(o*o*4);for(let r=0;r<a.length;r++)a[r]=t()*256;const f=new e.DataTexture(a,o,o,e.RGBAFormat);return f.magFilter=e.LinearFilter,f.minFilter=e.LinearMipmapLinearFilter,f.generateMipmaps=!0,f.wrapS=f.wrapT=e.RepeatWrapping,f.needsUpdate=!0,f}function Ne(e){return me(e,1024,1024,t=>{const o=T(351);for(let a=0;a<16;a++){let r=function(c,s,d,m,b,k){const v=k?6:4,y=m/v,p=[];for(let z=0;z<v;z++){const g=d+(o()-.5)*1.37,M=c+D(g)*y,j=s+x(g)*y;p.push([c,s,M,j,b*(1-.55*z/v)]),k&&(z===2||z===4&&o()<.5)&&r(M,j,d+(o()>.5?1:-1)*(.53+o()),m*.47,b*.47,k-1),c=M,s=j}f.push(...p)};t.save(),t.translate((a%4+.5)*256,(J(a/4)+.5)*256),t.beginPath(),t.rect(-127,-127,254,254),t.clip(),t.rotate(o()*_);const f=[],n=o()*42-21,i=o()*39-19;for(const c of[0,1.8+o()*.4,3.7+o()*.8])r(n,i,c,168,7+o()*3,2);t.lineCap="round";for(const[c,s,d,m,b]of f)ie(t,c,s,d,m,"#ffffff",b+4);for(const[c,s,d,m,b]of f)ie(t,c,s,d,m,"#ff0000",b);t.restore()}})}function H(e){const t=[],o=[],a=[],f=[];function r(s,d,m,b=!1){const k=t.length/3;for(let v=0;v<=d;v++)for(let y=0;y<=s;y++){const[p,z,g,M,j=0]=m(y/s,v/d,y,v);if(t.push(p,z,g),a.push((M>>16)/255,(M>>8&255)/255,(M&255)/255),f.push(j),y<s&&v<d){const S=k+v*(s+1)+y;b?o.push(S,S+s+1,S+1,S+1,S+s+1,S+s+2):o.push(S,S+1,S+s+1,S+1,S+s+2,S+s+1)}}}function n(s,d,m,b,k,v,y,p=0,z=0,g=14,M=9,j){const S=x(z),B=D(z);r(g,M,(l,h)=>{const w=_*l-L*.5,u=L*h;let P=D(w)*x(u),N=D(u),F=x(w)*x(u);return j&&([P,N,F]=j(P,N,F,l,h)),[s+P*b*B-N*k*S,d+P*b*S+N*k*B,m+F*v,typeof y=="function"?y(P,N,F,l,h):y,p]})}function i(s,d,m,b,k,v,y,p=0,z=24){r(z,1,(g,M)=>[s+D(_*g)*R(k,b,M),d+v*(1-M),m+x(_*g)*R(k,b,M),y,p]),r(z,1,(g,M)=>[s+D(_*g)*k*M,d+v,m+x(_*g)*k*M,y,p])}function c(){const s=new e.BufferGeometry;for(const[d,m,b]of[["position",t,3],["paint",a,3],["finish",f,1]])s.setAttribute(d,new e.Float32BufferAttribute(m,b));return s.setIndex(o),s.computeVertexNormals(),s}return{patch:r,oval:n,tube:i,done:c}}const De=`
  attribute vec3 paint;
  attribute float finish;
  varying vec3 vPaint,vN,vP;
  varying float mat;
  void main(){
    vP=position;vPaint=paint;mat=finish;
    vN=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Ge=`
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
`;function de(e,t,o){const a=o<0,f=a?6648976:1055285,r=a?2437972:792110,n=a?16755999:o?16726100:1301221,i=a?13195026:o?11800638:484245,c=a?16772251:o?16759985:10420218,s=16776436,d=new e.Group,m=new e.Group;d.add(m),m.position.set(0,a?55:64,2);const b=H(e);b.oval(0,29,0,29,30,24,f,1,0,24,15,(l,h,w)=>[l*(1-h*.14),h,w*(1-h*.1)]),b.oval(0,27,9,22,25,17,a?13489890:s,1,0,20,12);const k=[];for(const l of[-1,1]){b.oval(l*13,4,8,12,5.6,14,16747545,0,0,14,8);for(let u=-1;u<=1;u++)b.oval(l*13+u*6,3.6,17-I(u),5.1,4.35,7,16755239,0,0,9,5);const h=H(e);h.oval(0,-12,0,8.9,21.5,9,f,1,0,14,9,(u,P,N)=>[u*(.94+P*.29),P,N*(1+P*.2)-P*.6]);const w=t(h,d);w.position.set(l*24,41,1),k.push(w)}b.oval(0,a?35:43,4,30.5,9,29,i,2,0,30,8),b.oval(0,a?37:45,5,31,8.1,29,n,2,0,30,9),b.oval(-21,a?32:41,19,10,7,9,n,2,-.18,14,8),t(b,d);const v=H(e);v.patch(12,5,(l,h)=>[-l*(a?24:36),3*x(6*l)-3*l-11*h,4*l+x(h*L)*2,I(l-.75)<.055||l>.93?c:n,2]);for(let l=0;l<5;l++)v.oval(a?-25:-37,-6-l*2.2,4,4,1.35,1.2,n,2,-.44,6,4);const y=t(v,d);y.position.set(-20,a?37:46,18);const p=H(e),z=a?37:34,g=a?33:31,M=31;p.oval(0,0,0,z,g,M,r,1,0,30,18),p.patch(38,14,(l,h)=>{const w=(l-.5)*2.43,u=.45+.202*x(I(w)*3.15)-.22*ue(I(w),3),P=R(u,-1.23+.37*w*w,h),N=D(P);return[x(w)*N*(z+.65),x(P)*(g+.63),D(w)*N*(M+.74),s,1]},!0);const j=H(e);for(const l of[-1,1]){const h=l*(a?14:13),w=a?6.1:5.65;j.oval(h,0,29.2,w,7.1,3.2,1118496,3,0,18,12),j.oval(h,1,31.5,4.2,4.4,1.4,2238019,3,0,13,8),j.oval(h+1.5,2.8,32.7,1.87,1.93,.79,16776952,3,0,10,6),j.oval(h-1.7,-2.4,32.58,.95,1.04,.55,10152959,3,0,8,5),p.oval(l*21,-6,24.1,5.7,2.5,1.5,16751243,0,l*.08,12,7)}const S=t(j,m);if(S.position.y=1.75,p.oval(0,-6,31.8,7.7,3.3,6.4,10371608,0,0,16,9),p.oval(0,-7.1,32.5,6.8,3,5.7,16746770,0,0,16,8),p.oval(0,-4.35,32.6,8.2,3.75,7.4,16758054,0,0,18,10,(l,h,w)=>[l*(1-w*.27),h-.3*w,w]),a)for(let l=-1;l<=1;l++)p.oval(l*7-2,32-I(l)*3,1,4.9,10.3-I(l)*1.2,5,r,1,.44-l*.37,10,7,(h,w,u)=>[h*(1-w*.5),w,u+w*.72]);else{p.oval(0,22,-1,33.8,21,30.8,n,2,0,30,14),p.oval(0,19,0,36.5,9.8,33.5,i,2,0,34,9),p.oval(0,21,0,36.7,10,34.1,n,2,0,34,10),p.patch(52,2,(l,h)=>{const w=l*_;return[D(w)*36.82,20+h*3.2,x(w)*34.27,c,2]},!0);for(let l=0;l<11;l++){const h=L*(l+.5)/11;p.oval(D(h)*30.9,31,x(h)*28.9,1.95,3.3,1.61,s,2,.28*D(h),7,5)}p.oval(-4,44,-5,10.7,10.4,10.4,s,1,0,15,10);for(let l=0;l<11;l++){const h=l/11*_;p.oval(-4+D(h)*8.35,44+x(h)*8.24,-2+2*x(h*3),3.3,3.3,3.9,s,1,0,8,5)}}t(p,m);function B(l,h,w,u,P,N,F,V,U){const W=l*(a?4.2:2.9)+u,O=x(W),C=(l+u*1.67)%4.8;d.visible=!0,d.position.set(N,F,V),d.rotation.set(-.103-.07*w,.14*h,.025*O-.12*w*U,"YXZ"),d.scale.set(P*(1-.069*w),P*(1+.018*O+.075*w),P),m.rotation.set(-.23+.029*x(W*.54)-.11*w,.21*h+.115*x(W*.65),.055*x(W*.75),"YXZ"),S.scale.y=te(I(C-.49)*10,.065,1),k[0].rotation.z=-.46-.1*O-w*1.19,k[1].rotation.z=.46+.09*O+w*1.19,y.rotation.z=.1+.17*x(W*2.3)-w*.54}return{root:d,pose:B}}function qe(e,t){const o=new e.Group,a=H(e),f=16317439;a.oval(0,1,0,57,57,53,7712468,5,0,30,14);const r=T(230);for(let n=0;n<5;n++){const i=[17,16,13,10,6][n];for(let c=0;c<i;c++){const s=_*(c+n%2*.5)/i,d=[f,14940159,12839420,16711423,13825023][J(r()*5)];a.patch(6,5,(m,b,k,v)=>{const y=s+(m*.94+.03)*_/i,p=(n+.016+b*.94)*.286,z=k===0||v===0||k===6||v===5?57.25:60.5;return[D(y)*z*D(p),x(p)*z,x(y)*z*D(p)*.94,d,5]},!0)}}a.oval(0,58,0,13,4,13,f,5),a.patch(32,5,(n,i)=>{const c=L*n;return[D(c)*26,8+x(c)*24,35+i*35,f,5]}),a.patch(32,5,(n,i)=>{const c=L*n;return[D(c)*26*i,8+x(c)*24*i,70.1,f,5]},!0);for(const n of[-1,1])a.oval(n*21,6,58,5.2,11,15,f,5);a.oval(0,9,70,18,18,2,9457753,0,0,28,12),a.oval(0,8,71.6,15.4,16.6,1.5,(n,i)=>i>.45?16745521:i>-.1?16758842:16772503,3,0,24,14);for(let n=0;n<9;n++){const i=L*(n+.5)/9;a.oval(D(i)*22,8+x(i)*21,70,4.9,4.6,4.6,f,5,i,9,6)}a.tube(-35,29,-6,1.55,1.45,52,7684180,0,12),a.oval(-35,82,-6,3,3,3,16764485,3),a.patch(18,5,(n,i)=>[-35+n*36,80-20*i-n*3+x(n*7)*2,-6+x(n*6)*3,16725057,0]),a.oval(-23,70,-2,4,4,2,f,3);for(let n=0;n<9;n++)a.oval(30+r()*28,3,19+r()*21,7,5,8,f,5,0,9,6);return t(a,o),o}function Be(e,t){const o=H(e),a=660779;o.oval(11,0,0,65,24,24,a,4,.04,32,16,(f,r,n)=>[f,r*(1+.39*f),n*(1+.39*f)]),o.oval(23,-8,1,53,17,21,15465215,4,0,26,14),o.oval(4,2,0,31,12,20,a,4,-.11);for(const f of[-1,1])o.oval(31,10,f*22.1,13,5.7,3.7,15989756,4,.29),o.oval(52,5,f*20,2.4,2.4,1.8,461336,3),o.oval(52.8,6,f*21,.9,.9,.98,15137791,3,0,7,4),o.oval(-7,-7,f*23,23,5,9,a,4,.39,14,8,(r,n,i)=>[r,n,i-r*f]),o.oval(-64,14,f*11,11,4.4,17,a,4,-.34,16,7,(r,n,i)=>[r-i*f,n,i]);return o.oval(-43,4,0,24,10,10,a,4,-.42),o.oval(-16,28,0,12,23,5,a,4,.43,14,10,(f,r,n)=>[f*(1-r*.67)-r*.37,r,n]),t(o)}function Re(e){const t=T(252),o=[],a=[],f=[];for(let n=0;n<28;n++){const i=11+J(t()*4),c=n===re?1.12:1,s=[],d=Array.from({length:i},(v,y)=>{const p=(y+.23*t())*_/i+n,z=D(p),g=x(p);return[Math.sign(z)*ue(I(z),.84)*(71+10*t())*c,Math.sign(g)*ue(I(g),.89)*(84+14*t())*c,t()]});for(let v=0;v<i;v++){const y=d[(v+i-1)%i],p=d[v],z=d[(v+1)%i];s.push([R(y[0],p[0],.83),R(y[1],p[1],.83),p[2]],p,[R(z[0],p[0],.83),R(z[1],p[1],.83),p[2]])}const m=[[-28,.92,0],[-15,.99,.07],[-7,1,.25],[-4,1.004,.6],[-1,.976,.88],[.5,.92,1],[.36,.84,1],[0,0,1]],b=s.length,k=o.length/3;for(let v=0;v<m.length;v++)for(let y=0;y<b;y++){const[p,z,g]=s[y],[M,j,S]=m[v],B=v===2||v===3?g*2.5:0,l=j+(v===5||v===6?(g-.5)*.028:0);o.push(p*l,M+B,z*l),a.push(n,S,j,g);const h=k+v*b+y,w=k+v*b+(y+1)%b;v<m.length-1&&f.push(h,h+b,w,w,h+b,w+b)}}const r=new e.BufferGeometry;return r.setAttribute("position",new e.Float32BufferAttribute(o,3)),r.setAttribute("info",new e.Float32BufferAttribute(a,4)),r.setIndex(f),r.computeVertexNormals(),r}const Le=`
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
`,_e=`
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
`,Ie=`
  varying vec3 world;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`,Ve=`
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
`;function We(e,t){const o=T(290),a=H(e);function f(i,c,s,d,m,b){const k=5+J(o()*4),v=o()*_,y=Array.from({length:k},(p,z)=>{const g=v+_*z/k;return[D(g)*s*(.84+o()*.23),x(g)*m*(.86+o()*.25),d*(.59+o()*.46)]});for(let p=0;p<k;p++){const z=y[p],g=y[(p+1)%k],M=[7455982,5674715,9756395,8177124][J(o()*4)];a.patch(1,3,(j,S,B,l)=>{const[h,w,u]=j?g:z,P=[1,.84,.8,0][l];return[i+h*P+b*ce(1,S*2),[-5,u-2,u,d*1.1][l],c+w*P,l<2?M:16776436,5]},!0)}}for(const[i,c,s,d,m]of[[-585,-402,83,47,42],[-484,-417,67,19,28],[490,-409,89,27,38],[570,-394,88,70,40],[651,-353,72,45,49],[-664,326,67,54,80],[662,132,52,36,68],[-588,739,120,33,55],[604,739,170,47,69]]){f(i,c,s,d,m,8);for(let b=0;b<5;b++)f(i+s*(o()-.5)*1.91,c+(o()-.2)*m,s*(.1+o()*.32),d*(.29+o()*.8),m*o()*.77,o()*9)}for(let i=0;i<72;i++){const c=o()*1330-665,s=o()*1140-423,d=Math.round((s-le)/fe)*fe+le;if(I(s-d)<92&&I(c)<606)continue;const m=4+o()*12;f(c,s,m,2+o()*4,m*.73,0)}const r=-426,n=-406;f(r,n,60,14,31,0);for(let i=0;i<5;i++)a.tube(r,10+i*9,n,11-i,10-i,9,i%2?14230850:16774888,0,14);a.tube(r,55,n,10,10,3,2175310,0,14),a.tube(r,58,n,6,6,8,16768889,3,12),a.tube(r,66,n,9,.3,7,12265017,0,14),a.tube(r,70,n,.9,.7,9,2503509,0,8);for(const i of[-1,1])a.tube(r+i*5,57,n+2,.8,.8,9,4930376,0,6);a.oval(r,37,n+8,1.9,3.1,1.2,2960711,0,0,8,5),t(a)}function ve(e,t,o,a){e.save(),e.translate(t,o),e.beginPath(),e.moveTo(0,-a);for(let f=0;f<4;f++)e.quadraticCurveTo(a*.08,-a*.08,a,0),e.rotate(L/2);e.fillStyle="#fffce2",e.fill(),e.restore()}function Ee(e,t,o,a){const f=t.t;e.save();for(let r=0;r<28;r++){const n=a[r],i=n.x+640,c=n.z*xe+360;if(n.y<0&&t.floes[r]>1&&(e.beginPath(),e.ellipse(i,c,47,24,0,-L/2,-L/2+_*(5.4-t.floes[r])/4.4),e.lineWidth=2.6,e.strokeStyle="#acfcff",e.stroke()),t.warn&&t.attack===r&&(e.beginPath(),e.ellipse(i,c-n.y*ne,79,46,0,-.8,L+.8),e.lineWidth=3+x(f*17),e.strokeStyle="#ff3348",e.stroke(),oe(e,i+54,c-62,15,"#dc253f","#fffcea",2),Z(e,"!",i+54,c-62,22)),t.chicks.includes(r)){const s=c-n.y*ne;X(e,i+32,s-54,13,"#ffbb35de"),ve(e,i+32,s-54,5.6+x(f*4+r)*2.7),ve(e,i-32,s-45,4.2+D(f*3+r)*2.3)}}X(e,214,103,19+x(f*2)*5,"#ffb849bb"),ve(e,214,103,3+x(f*2));for(let r=0;r<87;r++){const n=(r*473+f*(12+r%8))%1310-15,i=(r*143+f*(11+r%17))%740-10;oe(e,n,i,.4+r%4*.42,"#ffffff95")}if(!o.cover){$(e,22,17,349,43,se,21),Z(e,t.n+" / 10 HOME",91,39,18,"#ffdf8e"),ie(e,157,28,157,50,"#657995",1),Z(e,"FIELD "+t.stage+" / 2",219,39,16,"#eff9ff"),ie(e,282,28,282,50,"#657995",1),Z(e,Math.ceil(t.left)+"s",326,39,19,t.left<12?"#ff718d":"#ffffff");for(const[n,i]of t.p.entries()){const c=n?1005:24;$(e,c,662,251,39,se,19),Z(e,n?t.solo?"AI":"P2":"P1",c+26,682,16,Me[n]),Z(e,"FREEZE",c+85,682,15,"#deeaff"),$(e,c+129,678,103,8,"#37486e",4),$(e,c+129,678,103*(1-i.freeze/10),8,Me[n],4)}let r="";if(t.exit?r=t.stage===1?"Five safe!   Next ice field…":"Everyone is home!":t.sun?r="Frozen   •   "+t.sun.toFixed(1)+"s":t.warn?r="Orca!   Leave the red floe":f<7&&(r="Hop to a chick and lead it home"),r){const n=34+r.length*9;$(e,640-n/2,662,n,39,t.warn?"#c11f42":se,19),Z(e,r,640,682,17,"#fff8e8")}for(const n of t.events){const i=f-n.t,c=a[n.pos],s=640+c.x+(n.i?35:-35),d=360+c.z*xe-95-51*i;e.save(),e.globalAlpha=te(2-2*i,0,1),$(e,s-35,d-13,70,26,se,13),Z(e,n.points>0?"+"+n.points:"−3s",s,d,16,n.points>0?"#fff399":"#ff7889"),e.restore()}}e.restore()}function Oe(e,t){const o=new e.Scene;o.background=new e.Color(3700374);function a(u){const P=new e.OrthographicCamera(-640,640,360,-360,1,6e3);return P.position.set(0,u*3e3*xe,3e3*ne),P.lookAt(0,0,0),P}const f=a(1),r=a(-1),n=Array.from({length:28},()=>new e.Vector4),i=new e.WebGLRenderTarget(544,306,{depthBuffer:!0}),c={tiles:{value:n},noiseMap:{value:Fe(e)},fracture:{value:Ne(e)},t:{value:0},cold:{value:0},mirror:{value:i.texture}};function s(u,P){return new e.ShaderMaterial({uniforms:c,vertexShader:u,fragmentShader:P,side:e.DoubleSide})}const d=s(De,Ge);function m(u,P=o){const N=new e.Mesh(u.done(),d);return P.add(N),N}const b=Ae(e);b.colorSpace=e.SRGBColorSpace;const k=new e.Mesh(new e.PlaneGeometry(1280,170/ne),new e.MeshBasicMaterial({map:b,side:e.DoubleSide}));k.position.set(0,85/ne,-426),o.add(k);const v=new e.Mesh(new e.PlaneGeometry(1300,1170),s(Ie,Ve));v.rotation.x=-L/2,v.position.z=158,o.add(v);const y=new e.Mesh(Re(e),s(Le,_e));y.frustumCulled=!1,o.add(y),We(e,m);const p=Be(e,m),z=qe(e,m);o.add(z);const g=[de(e,m,0),de(e,m,1)],M=Array.from({length:5},()=>de(e,m,-1));for(const u of[...g,...M])o.add(u.root);f.layers.enable(1);for(const u of M)u.root.traverse(P=>P.layers.set(1));const j=me(e,128,128,u=>{const P=u.createRadialGradient(64,64,0,64,64,64);for(const[N,F]of[[0,"#0c2859e4"],[.5,"#13468097"],[.8,"#407eb349"],[1,"#5688ba00"]])P.addColorStop(N,F);u.fillStyle=P,u.fillRect(0,0,128,128)});j.colorSpace=e.SRGBColorSpace;const S=new e.InstancedMesh(new e.PlaneGeometry(2,2).rotateX(-L/2),new e.MeshBasicMaterial({map:j,transparent:!0,depthWrite:!1}),18);S.frustumCulled=!1,o.add(S);const B=new e.Object3D;function l(u,P,N,F,V){B.position.set(u,P+.9,N),B.scale.set(F,1,V),B.updateMatrix(),S.setMatrixAt(S.count++,B.matrix)}const h=new e.InstancedMesh(new e.IcosahedronGeometry(1,0),new e.MeshBasicMaterial({color:14678783}),39);h.frustumCulled=!1,o.add(h);function w(u,P,N){const F=u.t;c.t.value=F,c.cold.value=ce(1,u.sun*3.5);for(let C=0;C<28;C++){const A=u.floes[C],G=u.sun>0||A===0||A===1,q=(C%7-3)*je+x(C*3.7+F*.83)*5,E=J(C/7)*fe+le+x(C*4+F)*5.4,Y=G?18+1.6*x(C+1.74*F):-36,K=u.warn&&u.attack===C?2:A===1&&!u.sun?1:0;n[C].set(q,Y,E,K)}S.count=0;const V=n[re];z.position.set(V.x,V.y,V.z-16),l(V.x-9,V.y,V.z-11,74,71);let U=0;for(const C of u.chicks){const A=n[C],G=C%7<3?1:-1,q=ee(0,x(F*2.1+C*24.1))**22;M[U++].pose(F,G,q*.29,C,.78,A.x,A.y+3+q*4.5,A.z+13,0),l(A.x-8,A.y,A.z+11,39,32)}const W=u.p[0].pos===u.p[1].pos;for(const[C,A]of u.p.entries()){const G=n[A.from],q=n[A.pos],E=1-A.wait/A.span,Y=x(E*L),K=A.face,he=R(G.x,q.x,E)+(W?(C?38:-38)*E:0),be=R(G.z+(A.from===re?71:25),q.z+(A.pos===re?71:25),E),ge=R(ee(17,G.y),ee(15,q.y),E),ae=E<.5?G:q;ae.y>0&&l(he-8,ae.y,be-2,49-Y*10,35-Y*9);const Pe=I(A.pos-A.from)===2||I(A.pos-A.from)===14;g[C].pose(F,K,Y,3+C,1.04,he,ge+4+Y*(Pe?76:49),be,Math.sign(q.x-G.x));for(let Q=0;Q<A.bag.length&&U<5;Q++){const pe=ee(0,E-.18*(Q+1)*Y),we=x(pe*L),ye=R(G.x,q.x,pe)-K*(41+Q*29),ze=R(G.z,q.z,pe)+41+Q*5;M[U++].pose(F,K,we,Q,.45,ye,ge+3+we*32,ze,K),ae.y>0&&l(ye,ae.y,ze,16,14)}}for(;U<5;)M[U++].root.visible=!1;if(S.instanceMatrix.needsUpdate=!0,h.count=0,p.visible=!u.sun,u.splash&&u.attack>=0){const C=n[u.attack],A=1-u.splash/.87;p.position.set(C.x+(A-.5)*88,10+101*x(A*L),C.z),p.rotation.z=(.5-A)*2.1;for(let G=0;G<39;G++){const q=(A*1.12+G*.035)%1;B.position.set(C.x+110*q*D(G*7.4),x(L*q)*(27+G%10*6),C.z+85*q*x(G*7.4)),B.scale.setScalar((1-q)*(2+G%6)),B.updateMatrix(),h.setMatrixAt(h.count++,B.matrix)}h.instanceMatrix.needsUpdate=!0}else p.position.set((484+F*78)%1490-745,2+5*x(F*2.3),le+1.5*fe+6+x(F)*10),p.rotation.z=.12*x(F*2);const O=t.getRenderTarget();v.visible=!1,S.visible=!1,t.setRenderTarget(i),t.render(o,r),t.setRenderTarget(O),v.visible=!0,S.visible=!0,t.render(o,f),Ee(N,u,P,n)}return{scene:o,draw:w,dispose(){i.dispose()}}}export{Oe as createScene};
