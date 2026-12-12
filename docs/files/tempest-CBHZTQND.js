import{T as M,k as B,r as V1,b as ye,l as Ae,h as f1,d as Y,n as X}from"./index-BikiEjxO.js";const{sin:i,cos:d,abs:E,sqrt:C1,PI:y}=Math,ie=["#5ff5ff","#ff819b"],le="#100f2d",Re="#ffdb67",be="#d9fff9",T=[6683135,16744108],v1=(r,m)=>ye(r.y+m*92,268,634);function F1(r,m,re){const b=new r.Scene,p=1520,k=165,C=295,I=new r.PerspectiveCamera(360/y*Math.atan(360/p),16/9,10,42e3);I.setViewOffset(1280,720,0,360-k,1280,720),I.position.set(640,C,p);const A={value:0},V={value:0},Be=V1(22871),F=(e,t)=>e+(t-e)*Be(),P=(e,t,o)=>new r.Vector3(e,t,o),H=(e,t,o)=>[B(e[0],t[0],o),B(e[1],t[1],o),B(e[2],t[2],o)],R=e=>[(e>>16)/255,(e>>8&255)/255,(e&255)/255];function fe(e=b){const t=new r.Group;return e.add(t),t}function ee(e,t,o,c=0,s=1){const a=(p-c)/p;return e.position.set(640+(t-640)*a,C+(k-o)*a,c),e.scale.setScalar(a*s),e}function g(e,t,o=b){const c=new r.Mesh(e,t);return o.add(c),c}function ve(e,t,o={},c={}){return new r.ShaderMaterial({uniforms:{t:A,flash:V,...o},vertexShader:e,fragmentShader:t,side:r.DoubleSide,...c})}class L{constructor(){this.p=[],this.c=[],this.f=[],this.a=[]}vertex(t,o,c,s,a=0){this.p.push(t,o,c);const n=typeof s=="number"?R(s):s;this.c.push(...n),this.a.push(a)}grid(t,o,c,s=!0){const a=this.p.length/3,n=s?o:o+1;for(let l=0;l<=t;l++)for(let f=0;f<n;f++){if(c(l/t,f/o,l,f),l===0||!s&&!f)continue;const v=a+l*n+f,x=f?v-1:v+n-1;this.f.push(x-n,v-n,v,x-n,v,x)}}ball(t,o,c,s,a,n,l,f=8,v=5,x=0,h=.68){const z=typeof l=="number"?R(l):l,u=d(x),N=i(x);this.grid(v,f,(J,K)=>{const _=y*(J-.5),Q=M*K,W=s*d(_)*d(Q),Pe=a*i(_);this.vertex(t+W*u-Pe*N,o+Pe*u+W*N,c+n*d(_)*i(Q),z.map(Le=>Le*(h+(1-h)*J)))})}tube(t,o,c,s=7,a=8,n=0){const l=new r.CatmullRomCurve3(t.map(u=>P(...u)));let f,v,x,h,z;this.grid(a,s,(u,N,J,K)=>{if(!K){f=l.getPoint(u);const W=l.getTangent(u);v=P(0,0,1).cross(W),v.lengthSq()<1e-4&&(v=P(1,0,0)),v.normalize(),x=W.clone().cross(v),h=typeof o=="function"?o(u):o,z=typeof c=="function"?c(u):c}const _=d(N*M)*h,Q=i(N*M)*h;this.vertex(f.x+v.x*_+x.x*Q,f.y+v.y*_+x.y*Q,f.z+v.z*_+x.z*Q,z,n*u)})}build(){const t=new r.BufferGeometry;return t.setAttribute("position",new r.Float32BufferAttribute(this.p,3)),t.setAttribute("paint",new r.Float32BufferAttribute(this.c,3)),t.setAttribute("sway",new r.Float32BufferAttribute(this.a,1)),t.setIndex(this.f),t.computeVertexNormals(),t}}const Ve=`
    float hash(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise2(vec2 p) {
      vec2 f=fract(p);
      f=f*f*(3.-2.*f);
      vec2 i=floor(p);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float billow(vec2 p) {
      return noise2(p)*.55+noise2(p*2.11+12.)*.26+noise2(p*4.3)*.13+noise2(p*8.73)*.06;
    }
  `;function he(e,t,o,c=1){const s=C/(o-k);return e.position.set(640+(t-640)*s,0,p*(1-s)),e.scale.setScalar(s*c),e.rotation.y=Math.atan((640-t)/p),e}const Ie=`
    uniform float t;
    attribute vec3 paint;
    attribute float sway;
    varying vec3 vN,vCol,vPos,vLocal;
    varying float w;
    void main(){
      vec3 p=position;
      vec3 n=normal;
      w=sway;
      DEFORM
      vec4 vp=modelViewMatrix*vec4(p,1.);
      vPos=vp.xyz;vLocal=position;vN=normalMatrix*n;vCol=paint;
      gl_Position=projectionMatrix*vp;
    }`,p1=`
    varying vec3 vN,vCol,vPos,vLocal;
    varying float w;
    uniform float t,flash;
    ${Ve}
    void main(){
      vec3 V=normalize(-vPos);
      vec3 N=normalize(vN);
      if(dot(N,V)<0.)N=-N;
      vec3 L=normalize(vec3(-.61,.77,.37));
      vec3 B=normalize(vec3(.67,.31,-.76));
      float sun=max(0.,dot(N,L));
      float rim=pow(1.-max(dot(N,V),0.),2.1);
      float gloss=max(dot(normalize(L+V),N),0.);
      float edge=max(dot(B,N),0.);
      vec3 c=vCol;
      SHADE
      c+=flash*vec3(.36,.46,.63)*(.11+sun*.62+edge);
      gl_FragColor=vec4(c,1.);
    }`,Z=(e,t="",o={})=>ve(Ie.replace("DEFORM",t),p1.replace("SHADE",e),o),Ce=Z("c*=1.11;"),x1=Z(`
    c*=vec3(.54,.45,.59)+vec3(.5,.60,.58)*sun;
    c+=vec3(.28,.66,.97)*rim*.48+vec3(.31,.47,.86)*edge*.55;
    c+=vec3(.99,.89,.59)*(.67*pow(gloss,19.)+.42*pow(gloss,59.));
  `),pe=Z(`
    float f=billow(vLocal.xy*.094+vLocal.zz*.056);
    c*=vec3(.51,.42,.53)+vec3(.43,.75,1.)*sun;
    c*=.72+.64*f;
    c+=vec3(.19,.31,.56)*edge+vec3(.21,.43,.75)*rim*.76;
    c+=vec3(.62,.69,.88)*pow(gloss,34.)*.32;
    c=mix(c,vec3(.11,.13,.29),smoothstep(3900.,11200.,-vPos.z)*.58);
  `),Ne=Z(`
    float wool=noise2(vLocal.xy*1.2);
    c*=vec3(.69,.58,.54)+vec3(.43,.52,.53)*sun;
    c*=.92+wool*.11+.042*cos(vLocal.x*.42+vLocal.y*.08);
    c+=vec3(.37,.3,.24)*pow(gloss,8.)*.34;
    c+=vec3(.22,.36,.86)*rim*.42;
  `,`
    float a=t*4.2+p.x*.054+p.y*.065;
    p.x+=w*(sin(a)*1.2+.66*cos(a*.78));
    p.z+=w*sin(a)*3.3;
    p.y+=sin(a*1.21)*w*1.72;
    n.x+=w*.17*cos(a);
  `),He=Z(`
    float grain=noise2(vec2(vLocal.x*.057,vLocal.y*1.27+vLocal.z*.047));
    c*=.82+.31*grain;
    c*=vec3(.51,.38,.56)+vec3(.59,.67,.57)*sun;
    c+=vec3(.31,.57,.77)*rim*.49+vec3(.39,.51,.81)*edge*.45;
    c+=vec3(1.,.4,.07)*.53*exp(-.033*length(vLocal-vec3(-80.,47.,31.)));
    c+=vec3(1.,.5,.11)*.39*exp(-.038*length(vLocal-vec3(78.,43.,20.)));
  `),Oe=g(new r.PlaneGeometry(2,2),ve(`
    varying vec2 px;
    void main(){px=vec2(uv.x*1280.,(1.-uv.y)*720.);gl_Position=vec4(uv*2.-1.,.99999,1.);}
  `,`
    uniform float t,flash;
    varying vec2 px;
    ${Ve}
    void main(){
      vec2 p=px;
      vec2 moon=(p-vec2(356.,127.))/65.;
      float R=length(moon);
      float h=clamp(p.y/209.,0.,1.);
      vec3 c=mix(vec3(.047,.058,.184),vec3(.492,.306,.636),h);
      c+=vec3(.45,.26,.24)*pow(h,4.);
      c+=vec3(.35,.47,.64)*exp(-.63*R);
      c+=vec3(.19,.36,.61)*exp(-3.*abs(R-1.));
      c+=vec3(.21,.47,.88)*exp(-abs(p.x-651.)*.009)*h;
      float crater=billow(moon*3.1)+.14*noise2(moon*27.);
      vec3 lunar=vec3(1.05,1.01,.842)-smoothstep(.34,.83,crater)*vec3(.12,.072,.031);
      c=mix(c,lunar,1.-smoothstep(.981,1.,R));
      vec2 uv=vec2(p.x*.0053+t*.053,p.y*.016);
      float f=billow(uv+vec2(0.,billow(uv*.75)*1.8));
      float mist=billow(uv*vec2(1.38,3.64)+t*.07);
      float a=1.-smoothstep(.21,.73,h+(f-.51)*1.52);
      vec3 dark=mix(vec3(.033,.034,.14),vec3(.23,.198,.429),f);
      dark+=vec3(.41,.38,.56)*pow(1.-a,4.)*(.37+exp(-R*.49));
      c=mix(c,dark,a*.98);
      c=mix(c,vec3(.146,.147,.339)+.13*f,smoothstep(.56,.71,mist)*(.68-.43*exp(-R)));
      float sweep=.09+.18*sin(t*.64);
      float beam=1.-smoothstep(.15,1.3+.027*abs(p.x-106.),abs((p.y-110.)-(p.x-106.)*sweep));
      c+=vec3(.65,.49,.19)*beam*.59*step(106.,p.x)*exp(-abs(p.x-106.)*.008);
      float veils=pow(mist,2.)*smoothstep(75.,176.,p.y);
      c=mix(c,vec3(.41,.43,.69),veils*.78);
      c+=vec3(.47,.59,.93)*flash*(.31+.72*exp(-abs(p.x-651.)*.006)+f*.43);
      gl_FragColor=vec4(c,1.);
    }
  `,{},{depthWrite:!1,depthTest:!1}));Oe.frustumCulled=!1,Oe.renderOrder=-10;const qe={value:new r.Vector2},O={value:new r.Vector2},d1=g(new r.PlaneGeometry(2,2,196,109),ve(`
    varying vec3 world,normalSea;
    varying float crest;
    uniform float t;
    void main(){
      float sy=mix(810.,180.,uv.y),k=295./(sy-165.);
      vec3 p=vec3(640.+(uv.x-.5)*1510.*k,0.,1520.*(1.-k));
      float a=p.x*.020+p.z*.016+t*2.61;
      float b=p.x*.047-p.z*.022+t*3.57;
      float d=p.x*.0088-p.z*.013+t*2.12;
      float e=p.x*.071+p.z*.037+t*4.11;
      float h=8.1*sin(a)+3.65*sin(b)+7.1*sin(d)+1.74*sin(e);
      vec2 grad=vec2(.020,.016)*8.1*cos(a)+vec2(.047,-.022)*3.65*cos(b)+vec2(.0088,-.013)*7.1*cos(d)+vec2(.071,.037)*1.74*cos(e);
      p.y=h*1.14;
      p.x+=3.4*cos(a)+2.6*cos(b);
      normalSea=normalize(vec3(-grad.x,1.,-grad.y));
      world=p;crest=h;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,`
    varying vec3 world,normalSea;
    varying float crest;
    uniform vec2 boatPos,beastPos;
    uniform float t,flash;
    ${Ve}
    void main(){
      vec3 V=normalize(cameraPosition-world);
      float k=(1520.-world.z)/1520.;
      float sy=165.+295./k;
      float sx=640.+(world.x-640.)/k;
      float v=smoothstep(173.,728.,sy);
      vec2 uv=world.xz*vec2(.027,.031)+vec2(t*1.87,-t*.48);
      float f=billow(uv);
      vec2 rough=vec2(noise2(uv*1.9+t*.82),noise2(uv*1.42-9.+t*.49))-.5;
      vec3 N=normalize(normalSea+vec3(rough.x*.29,0.,rough.y*.33));
      vec3 R=reflect(-V,N);
      float fres=pow(1.-max(0.,dot(N,V)),3.);
      float slope=clamp(1.8*N.z+.51+crest*.023,0.,1.);
      vec3 c=mix(vec3(.135,.271,.514),vec3(.021,.024,.124),pow(v,.71));
      c+=mix(vec3(.016,.117,.197),vec3(.015,.347,.461),slope)*(.45+.52*f);
      c+=vec3(.041,.058,.114)*fres;
      float shine=pow(max(0.,dot(R,normalize(vec3(-.18,.21,-1.)))),49.);
      float stripe=exp(-abs(sx-356.)/(89.+v*192.));
      c+=vec3(.64,.57,.54)*stripe*(.18+1.55*shine+.31*fres)*exp(-v*1.9);
      float roll=crest*.035+.47*f+.67*N.z+.28*rough.y;
      float detail=noise2(uv*vec2(4.7,8.1)+f*2.);
      float foam=smoothstep(.73,1.24,roll+.19*(detail-.5));
      float lineFoam=smoothstep(.77,.98,roll)*smoothstep(.49,.76,detail+rough.y*.28);
      c+=vec3(.33,.59,.56)*lineFoam;
      c+=vec3(.22,.48,.49)*foam;
      c+=vec3(.38,.63,.89)*pow(max(0.,R.y),3.)*.25;
      c+=vec3(.35,.55,.83)*flash*(.19+shine*.59+.42*exp(-abs(sx-650.)*.008));
      float depth=smoothstep(184.,263.,sy);
      c=mix(vec3(.414,.448,.694)+flash*vec3(.28,.36,.57),c,.34+.66*depth);
      vec2 rel=vec2(sx,sy)-boatPos;
      float shadow=exp(-dot(rel/vec2(113.,23.),rel/vec2(113.,23.)));
      c=mix(c,vec3(.019,.022,.083),.83*shadow);
      float refl=exp(-abs(rel.x+(f-.5)*132.)*.019)*step(0.,rel.y)*exp(-rel.y*.027);
      c+=vec3(.47,.215,.085)*refl*(.19+1.4*shine);
      float trail=clamp((98.-rel.x)/349.,0.,1.);
      float width=8.+trail*44.;
      float dist=abs(abs(rel.y-6.)-width+14.*(f-.5));
      float wake=(1.-smoothstep(0.,17.,dist))*smoothstep(.0,.08,trail)*(1.-trail);
      c=mix(c,vec3(.49,.94,.99),wake*(.29+.87*f));
      vec2 kr=vec2(sx,sy)-beastPos;
      c=mix(c,vec3(.18,.046,.26),.77*exp(-dot(kr/vec2(195.,27.),kr/vec2(195.,27.))));
      c+=vec3(.45,.098,.18)*exp(-abs(kr.x+cos(f*9.)*32.)*.009)*exp(-abs(kr.y)*.026)*shine;
      gl_FragColor=vec4(c,1.);
    }`,{boatPos:qe,beastPos:O}));d1.frustumCulled=!1;function ge(e,t,o,c,s,a,n){e.grid(6,10,(l,f)=>{const v=f*M,x=(1-l**3.6)*s*(.93+.25*d(v*4+n)+.082*i(9*v+l));e.vertex(t+d(v)*x+.4*l*a*i(n),o+a*l+l*(1-l)*i(v*4)*a*.59,c+i(v)*x*.7,H(R(1384520),R(6708637),l*.87))})}const We=new L;for(let e=0;e<30;e++){const t=e*48-64,o=(23+74*Be())*(.36+.68*E(d(t*.006)));E(t-333)>117&&ge(We,t,-8,F(-18,12),F(20,77),o,e)}ee(g(We.build(),pe),0,194,-13700);const Xe=new L;for(let e=-3;e<=3;e++)ge(Xe,e*41,-14,F(-19,16),F(44,71),F(58,138),e);ee(g(Xe.build(),pe),34,228,-5650);const Ze=new L;function $e(e,t,o,c,s,a){const n=[];for(let l=0;l<=15;l++){const f=l/15;n.push([e+o*f+F(-9,9)*i(y*f),t-f*c,0]),(l===5||l===10)&&a&&$e(n.at(-1)[0],t-f*c,F(-93,94),c*F(.19,.51),s*.52,a-1)}Ze.tube(n,l=>s*(1-.81*l),15006975,5,34)}$e(0,0,-117,221,2.7,2);const Me=fe(),m1=ve(Ie.replace("DEFORM",""),`
    uniform float flash; void main(){gl_FragColor=vec4(.86,.965,1.,min(1.,flash*2.13));}
  `,{},{transparent:!0,depthWrite:!1});g(Ze.build(),m1,Me),ee(Me,705,-15,-16700);const we=Z(`
    vec2 uv=vLocal.xy*.079+vLocal.zz*vec2(.023,.061);
    float bumps=billow(uv);
    float marks=noise2(uv*1.35);
    c*=.82+.32*bumps;
    c+=vec3(.36,.14,.17)*smoothstep(.79,.86,marks)*sun;
    c*=vec3(.56,.33,.62)+vec3(.68,.69,.64)*sun;
    c+=vec3(.79,.39,.59)*pow(gloss,21.)*.61;
    c+=vec3(.93,.67,.98)*pow(gloss,75.)*.67;
    c+=vec3(.29,.73,1.)*rim*.65+vec3(.84,.17,.43)*edge*.59;
    c+=vec3(.12,.039,.098)*max(.0,-N.y);
  `,`
    p.x+=w*(5.*sin(t*2.05+position.y*.018)+3.*sin(t*3.2+position.x*.047));
    p.z+=w*5.*sin(t*3.+p.y*.023);
    p.y+=w*3.*cos(t*1.86+p.x*.059);
  `);function u1(){const e=new L,t=new r.CatmullRomCurve3([P(0,-24,0),P(4,26,5),P(29,70,6),P(47,112,0),P(40,154,-1),P(11,175,4),P(-24,165,11),P(-36,141,17),P(-28,121,23),P(-7,120,27),P(1,134,26)]),o=P(0,0,1),c=a=>{const n=t.getPointAt(a),l=t.getTangentAt(a),f=P(0,0,0).crossVectors(l,o).normalize(),v=P(0,0,0).crossVectors(f,l).normalize(),x=1.1+34*(1-a)**.82;return{o:n,d:l,e:f,f:v,R:x}};let s;e.grid(66,18,(a,n,l,f)=>{f||(s=c(a));const{o:v,e:x,f:h,R:z}=s,u=n*M+.42*i(a*6),N=v.clone().addScaledVector(x,z*d(u)).addScaledVector(h,z*i(u)),J=H(R(5514116),R(15420579),a**.7),K=H(R(12597363),R(16752267),a),_=ye((i(u-.43)-.54)*6,0,1);e.vertex(N.x,N.y,N.z,H(J,K,_),a)});for(let a=0;a<15;a++){const n=.083+.865*(1-(1-a/15)**1.43),{o:l,d:f,e:v,f:x,R:h}=c(n);for(const z of[-1,1]){const u=y*.5+.43+z*.354,N=v.clone().multiplyScalar(d(u)).addScaledVector(x,i(u)),J=v.clone().multiplyScalar(-i(u)).addScaledVector(x,d(u)),K=l.clone().addScaledVector(N,h*.948),_=[[.82,0,10692978],[1,.39,16742546],[.84,.73,16762006],[.54,.67,16750719],[.48,.21,8853078],[.001,.18,4657730]];e.grid(5,8,(Q,W,Pe)=>{const[Le,A1,R1]=_[Pe],_e=h*.29+.44,Ye=K.clone().addScaledVector(N,A1*_e).addScaledVector(J,d(W*M)*Le*_e).addScaledVector(f,i(W*M)*Le*_e*.94);e.vertex(Ye.x,Ye.y,Ye.z,R1,n)})}}return e.build()}const Je=u1(),Ee=fe(),te=fe(Ee),j=new L,ke=new L,Ke=new L;j.grid(27,48,(e,t)=>{const o=t*M,c=184*e-17,s=(85+15*d(e*6.8)+20*i(e*4.5))*C1(1-e**4.1)+1.7*i(o*8)*i(y*e),a=H(R(3741791),R(13647785),e);j.vertex(d(o)*s,c,i(o)*s*.85-14*e,a)});for(const e of[-1,1]){j.ball(56*e,38,31,49,42,38,7873910,20,12),j.ball(79*e,74,9,26,36,28,10367629,16,10,.19*e),j.tube([[e*78,74,7],[e*96,108,-4],[e*105,129,-18]],t=>17*(1-t)**.94,t=>H(R(9251713),R(16746926),t),12,11);for(let t=0;t<6;t++){const o=e*(22+t*9),c=124-t*3+9*d(t*.6),s=2.3+1.3*d(t*.95);j.ball(o,c,53-t*.79,s,s*.73,s*.9,16748206,7,5)}j.ball(e*40,59,68,36,20,14,3543103,22,12,e*.39),ke.ball(e*40,58,79,29.4,13.8,7.3,16747810,20,11,e*.39,.87),ke.ball(e*39,58.8,83,23,10.1,5.8,16768602,19,11,e*.39,.95),Ke.ball(e*35,57.8,89,4.6,11.3,2.1,2493751,14,8,0,.92),ke.ball(e*32,61,91.6,2.1,2.45,1.4,16777198,8,5),j.tube([[e*5,58,82],[e*27,76,79],[e*59,89,66],[e*86,92,42],[e*96,108,31]],t=>10.8*i(y*(.06+t*.94))**.48,t=>H(R(6494304),R(15094690),t),12,19),j.tube([[e*10,45,77],[e*31,38,81],[e*58,46,73],[e*72,59,63]],t=>6.4*i(y*t)**.52,7742311,10,12);for(let t=0;t<3;t++){const o=e*(12+t*21);j.tube([[o,36,75-t*3],[o+e*8,22,88-t*5],[o+e*24,7,91-t*6],[o+e*26,-18,94],[o+e*13,-28,91]],c=>15*(1-c*.88),c=>H(R(11876235),R(6429010),c),10,16,.52)}}for(let e=-2;e<=2;e++){const t=e*16;j.tube([[t,99,65-E(e)*3],[t*1.24,130,54-E(e)*4],[t*.98,155,29],[t*.51,166,-5]],o=>4.1*i(y*o)**.68,15290804,8,10)}g(j.build(),we,te),g(ke.build(),Ce,te),g(Ke.build(),He,te);const Qe=[];for(const e of[-1,1])for(let t=0;t<3;t++){const o=g(Je,we,Ee),c=[.98,.86,.71][t];o.scale.set(e*c,c,c),o.position.set(e*[112,181,70][t],0,[-24,-67,84][t]),Qe.push({o,d:e,j:t})}function b1(e){const t=946+i(e*.51)*35,o=254+i(e*1.8)*4;O.value.set(t,o),he(Ee,t,o,1.064),te.rotation.z=.035*d(e*1.64),te.position.y=5*i(e*1.42),te.rotation.y=.064*i(e*.85);for(const{o:c,d:s,j:a}of Qe)c.rotation.z=s*([-.19,-.74,-1.03][a]+.1*i(e*1.6+.9*s+2*a)),c.rotation.y=s*(.12+.31*i(e*1.42+a+s*.32)),c.position.y=9*i(e*2+s+a)}const D=fe(),w=new L,G=new L,$=new L,oe=new L,U=16757824,ce=8663843,Fe=10311213,je=3744567,xe=(e,t,o,c,s=1,a=6)=>e.tube(t,o,c,a,s);function q(e,t,o,c,s){xe(e,[t,o],c,s,1,8)}function ae(e,t,o,c,s,a,n,l){const f=s*.5,v=a*.5,x=n*.5;for(const h of[-1,1])e.grid(1,1,(z,u)=>e.vertex(t+h*f,o+(z*2-1)*v,c+(u*2-1)*x,l),!1),e.grid(1,1,(z,u)=>e.vertex(t+(z*2-1)*f,o+h*v,c+(u*2-1)*x,l),!1),e.grid(1,1,(z,u)=>e.vertex(t+(z*2-1)*f,o+(u*2-1)*v,c+h*x,l),!1)}function se(e,t){const o=B(-102,111,e),s=40+19*(E(e-.49)*2)**3+(e<.17?10*(1-e/.17):0),a=39*(.13+.87*i(y*e)**.59)*(1-.68*(1-t)**2);return[o*(.74+.26*t),B(-19,s,t),a]}for(const e of[-1,1]){for(let o=0;o<8;o++){const c=[4527925,6169920,7812145,10569259,10109737,12014123,9255469,6562616][o];w.grid(3,28,(s,a)=>{const[n,l,f]=se(a,(o+s)/8);w.vertex(n,l,e*(f+i(y*s)*.74),c)},!1)}for(const o of[.47,.86,1]){const c=Array.from({length:19},(s,a)=>{const[n,l,f]=se(a/18,o);return[n,l,e*(f+1)]});xe(G,c,o===1?2.8:1.42,U,32)}for(let o=-2;o<=2;o++){const c=.5+o*.129,[s,a,n]=se(c,.665);G.ball(s,a,n*e,6.5,6.7,3.6,U,12,7),w.ball(s,a,(n+2.8)*e,4.3,4.55,2.5,1642284,10,6),$.ball(s-1,a+1,(n+4.6)*e,1.77,1.15,1.3,16766579,6,5)}for(let o=0;o<=16;o++){const[c,s,a]=se(o/16,1);q(w,[c,s,a*e],[c,s+8,a*e],1.1,Fe)}const t=Array.from({length:17},(o,c)=>{const[s,a,n]=se(c/16,1);return[s,a+8,e*n]});xe(G,t,1.4,U,32)}for(let e=0;e<10;e++)w.grid(1,24,(t,o)=>{const[c,s,a]=se(o,1);w.vertex(c,s-.1,a*((e+t)*.2-1),e%2?9584934:12810302)},!1);ae(w,-84,63,0,41,30,47,ce),ae(G,-84,77,0,45,4,50,U),ae(w,-84,80,0,47,3,52,3940912);for(let e=0;e<4;e++){const t=-98+9*e;ae($,t,65,24.6,6,11,2,16758089),ae(w,t,65,25.9,7,1.15,1.3,ce),ae(w,t,65,25.9,1.14,12,1.3,ce)}for(const[e,t,o]of[[-102,89,22],[82,66,16]])q(w,[e,t-18,o],[e,t+4,o],1.47,ce),$.ball(e,t,o+2,4.25,6.36,4.65,16768619,8,5),G.ball(e,t+5,o+2,6.12,2.4,5.7,U),G.ball(e,t-5,o+2,5.3,1.94,5.3,U);q(w,[-15,39,0],[-28,238,0],4.25,Fe),q(w,[80,49,0],[154,94,0],3.45,Fe),xe(G,[[77,36,27],[102,44,15],[113,63,7],[118,77,3],[110,81,4],[107,74,6]],2.9,U,19,8);for(let e=0;e<4;e++)G.ball(50+e*10,33+e*3,30-e*4,2.1,2.1,2.1,U);for(const[e,t,o]of[[173,-23,81],[216,-27,59],[76,-16,69]]){q(w,[t-o,e,-7],[t+o,e,6],2.75,ce);for(const c of[-1,1])G.ball(t+c*o,e,c*6,3.8,3.8,3.8,U)}w.tube([[-24,171,0],[-25,184,0]],e=>11+4.6*e,ce,14,3),G.tube([[-25,183,0],[-25,186,0]],15.6,U,16,2);for(const e of[[[-102,80,2],[-70,136,-4],[-28,222,0]],[[-28,221,0],[52,152,-8],[151,92,0]],[[-24,174,-3],[46,125,1],[136,82,2]],[[-103,171,-6],[-95,140,-6],[-80,81,8]],[[57,172,7],[76,117,6],[79,57,9]],[[-79,80,6],[-41,69,30],[-16,43,33]],[[148,90,0],[122,59,1],[90,32,4]],[[-87,217,-7],[-98,188,-7],[-103,173,-7]],[[32,218,7],[48,199,9],[57,173,7]]])xe(w,e,1.13,je,8,5);for(let e=0;e<4;e++)q(w,[-107+e*8,80,23],[-65+e*4,176,16],.71,je);for(let e=0;e<10;e++)q(w,[-106+4.1*e,85+e*9,23-e*.63],[-84+3.1*e,85+e*9,23-e*.63],.65,je);const Te=new L;function e1(e,t,o,c,s,a){e.grid(21,30,(n,l)=>{const f=2*l-1,v=i(y*n),x=c+f*s*(1-.085*n)+v*a*16-n*6,h=B(t,o,n)-(1-n)*(1-f*f)*6,z=14+v*a*(17+11*i(y*l))+f*6+d(l*M*7)*1.23,N=l<.095||l>.905?14694713:n<.06||n>.966?15973731:16770474;e.vertex(x,h,z,N,(.12+v)*a)},!1)}e1(Te,83,170,-20,69,1),e1(oe,184,214,-24,48,.63),oe.grid(18,18,(e,t)=>{const o=(1-e)**.81,c=71*o,s=56+t*c+i(y*e)*15+e*.8,a=B(68,160,e)+i(y*e)*3+17*t*o,n=i(t*y)*15*o+d(6*t*y)+9;oe.vertex(s,a,n,t>.87||e<.08?13578299:16768922,i(y*t)*o)},!1),oe.grid(7,19,(e,t)=>{const o=-28-73*t+(1-E(2*e-1))*20*t**5;oe.vertex(o,216+e*24+t*5+3*i(t*M),-1+i(t*9)*4,t<.075?U:15740232,t*2.36)},!1);const ze=Ne.clone();ze.uniforms=Ne.uniforms,ze.fragmentShader=ze.fragmentShader.replace("float wool=",`
    vec2 p=(vLocal.xy-vec2(-7.,126.))*vec2(.91,1.);
    p.x-=.1*p.y;
    float d=length(p);
    float angle=atan(p.y,p.x);
    float star=abs(cos(angle*4.));
    vec3 dye=vec3(.133,.072,.164);
    if(d>27.&&d<29.5)c=vec3(.78,.27,.17);
    if(d<32.8*pow(star,6.)&&d>19.)c=dye;
    if(length((p-vec2(0.,3.))*vec2(1.,1.1))<16.||max(abs(p.x)*1.12,abs(p.y+9.)*1.46)<11.6)c=dye;
    if(length((abs(p-vec2(0.,5.))-vec2(6.1,0.))*vec2(.94,1.09))<4.3)c=vec3(1.,.85,.46);
    if(abs(p.x)<1.65&&p.y<1.&&p.y>-4.)c=vec3(.98,.75,.39);
    if(abs(abs(p.x)-3.6)<1.2&&p.y< -10.&&p.y> -17.)c=vec3(.97,.68,.4);
    float wool=`);for(let e=0;e<2;e++){const t=e?60:-54,o=e?51:53;G.ball(t,o+5,28,8.7,10,6.4,T[e],12,7),w.ball(t,o+16,28,10.3,10.45,9.7,2365751,12,8),$.ball(t,o+19,29,11,8,10,T[e],12,6),w.ball(t,o+15,34,8.4,6.86,6.5,2432053);for(const c of[-1,1])$.ball(t+2.9+c*2.8,o+16,40,1.26,1.98,1.35,16775125,6,4);$.ball(t-9,o+23,24,4,3,3,T[e])}g(w.build(),He,D),g(G.build(),x1,D),g(oe.build(),Ne,D),g(Te.build(),ze,D),g($.build(),Ce,D);const de=new r.InstancedBufferGeometry,t1=new r.PlaneGeometry(2,2);de.setIndex(t1.index),de.setAttribute("position",t1.attributes.position);const De=(e,t)=>{const o=new r.InstancedBufferAttribute(new Float32Array(1600*t),t);return o.setUsage(r.DynamicDrawUsage),de.setAttribute(e,o),o},o1=De("centerSize",4),c1=De("pigment",4),a1=De("kind",3),s1=g(de,ve(`
    attribute vec4 centerSize,pigment;
    attribute vec3 kind;
    varying vec2 uvp;
    varying vec4 tone;
    varying float type;
    void main(){
      float a=kind.y;
      vec2 xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*centerSize.zw);
      vec2 p=centerSize.xy+xy;
      vec4 clip=projectionMatrix*vec4(0.,0.,kind.z-1520.,1.);
      gl_Position=vec4((p/vec2(640.,-360.)+vec2(-1.,1.))*clip.w,clip.z,clip.w);
      type=kind.x;uvp=position.xy;tone=pigment;
    }`,`
    varying vec2 uvp;
    varying vec4 tone;
    varying float type;
    void main(){
      vec2 u=uvp;
      float l=length(u);
      if(l>1.)discard;
      float a=1.;
      vec3 c=tone.rgb;
      if(type<.5){
        a=pow(1.-l,2.2);
      }else if(type<1.5){
        a=.1+.86*smoothstep(.51,.89,l);
        float spark=1.-smoothstep(.10,.29,length(u+vec2(.36,.44)));
        c=mix(vec3(.15,.73,.89),c,clamp(l-u.y*.53,0.,1.));
        c+=vec3(.7)*spark;
        a=max(spark,a)*(1.-smoothstep(.82,1.,l));
      }else if(type<2.5){
        vec2 w=sqrt(abs(u));
        a=1.-smoothstep(.79,1.12,w.x+w.y);
        a+=.47*pow(1.-l,3.);
      }else if(type<3.5){
        a=1.-smoothstep(.73,1.,l);
        c=mix(c,vec3(1.),.31+.52*max(-u.y,0.)+.37*pow(l,4.));
      }else if(type<4.5){
        a=(1.-smoothstep(.22,1.,abs(u.y)))*(1.-l*l);
      }else{
        a=pow(l,3.)*.44+smoothstep(.90,.98,l)*.53;
        a*=1.-smoothstep(.981,1.,l);
        a+=.88*(1.-smoothstep(.016,.06,length((u+vec2(.48,.64))*vec2(.53,1.))));
      }
      gl_FragColor=vec4(c,a*tone.a);
    }`,{},{transparent:!0,depthWrite:!1}));s1.frustumCulled=!1,s1.renderOrder=6;let ne=0;function S(e,t,o,c,s,a,n=1,l=0,f=1390){ne>=1600||n<.008||c<=0||s<=0||t<-c-s||t>1280+c+s||o>720+c+s||o<-c-s||(o1.setXYZW(ne,t,o,c,s),c1.setXYZW(ne,(a>>16)/255,(a>>8&255)/255,(a&255)/255,n),a1.setXYZ(ne++,e,l,f))}const Ge=fe(),me=new L,n1=new L;me.tube([[0,0,0],[0,56,0]],e=>8.2-4*e,e=>e>.5?14471889:9191511,12,6),me.tube([[0,54,0],[0,58,0]],8.8,2367038,12,1),n1.tube([[0,58,0],[0,69,0]],5.8,16766074,10,1);for(let e=0;e<6;e++){const t=6*d(e*M/6),o=6*i(e*M/6);q(me,[t,56,o],[t,71,o],.82,2626346)}me.tube([[0,69,0],[0,77,0]],e=>9.2*(1-e),5446456,11,2),g(me.build(),pe,Ge),g(n1.build(),Ce,Ge),ee(Ge,106,173,-5740);const l1=new L;for(let e=0;e<5;e++)ge(l1,e*9-18,0,0,26,59-E(e-2)*8,0);ee(g(l1.build(),pe),106,230,-5590);const ue=new L,i1=[[0,4,16760363],[18,4,16760100],[19,3,11950608],[21,4.4,14051601],[22,6,16768866],[25,6.4,16773794],[27,4,16764485],[27,-4,12412694],[24,-5,16297769],[0,-5,14378522]];ue.grid(i1.length-1,36,(e,t,o,c)=>{const[s,a,n]=i1[o],l=t*M;ue.vertex(s*d(l),s*i(l),a,c%2&&o===7?16764750:n)});for(let e=0;e<8;e++){const t=e*y/4,o=(e+1)*y/4,c=e%2?6:16.5,s=e%2?16.5:6;ue.grid(1,1,(a,n)=>{ue.vertex(a*B(c*d(t),s*d(o),n),a*B(c*i(t),s*i(o),n),9-a*4.65,e%2?16771194:13720077)},!1)}const y1=Z(`
    c*=.83+.26*sun;
    float glint=1.-smoothstep(.01,.22,abs(sin(vLocal.x*.038+vLocal.y*.024+t*2.7)));
    c+=vec3(.62,.48,.22)*glint+.42*pow(gloss,17.)+rim*.28;
  `),h1=ue.build(),Ue=new L;for(let e=-2;e<=2;e++)ge(Ue,e*16,-13,8*i(e),21+6*d(e),e===0?76:F(32,59),e*.61);for(let e=0;e<9;e++){const t=e*2.4;Ue.ball(40*d(t),0,28*i(t),F(8,12),F(6,15),F(9,15),3745369,6,4)}const g1=Ue.build(),r1=Array.from({length:12},()=>({medal:g(h1,y1),stone:g(g1,pe)}));function Se(e,t,o,c,s,a,n=!1){const l=p-(p-53)*C/(t-k);S(0,e,t,c*1.7,s*2.7,527922,.81,0,l);for(let f=0;f<a;f++){const v=(f*.319+o*1.05)%1,x=f*7.29+o*.15,h=e+d(x)*c*(.72+.44*v),z=t+i(x)*s*(.65+.6*v);S(4,h,z,5+13*v,1.7+i(y*v),n?9816831:11992319,i(y*v)*.85,.11*i(x),l)}}function w1(e,t){for(let o=0;o<r1.length;o++){const c=e.flotsam[o],{medal:s,stone:a}=r1[o];if(s.visible=!!c?.coin,a.visible=!!c&&!c.coin,!c)continue;const{x:n,y:l,coin:f}=c,v=4.7*i(t*3.62+n*.019),x=f?s:a;if(f){ee(x,n,l-18+v,p*(1-C/(l-k))),x.lookAt(I.position),x.rotateY(.79*i(t*4.3+n*.004)),x.rotateZ(.094*i(t*1.8)),S(0,n,l-19+v,69,69,16755993,.63,0,x.position.z-71*x.scale.x);const h=10+3*i(t*7);S(2,n+15,l-39+v,h,h*1.42,16776933,.99,.16),S(2,n-17,l-9+v,6,8,16772513,.83,-.08),Se(n,l+8,t+n*.03,37,7,13)}else he(x,n,l),x.position.y=E(v)*x.scale.x,Se(n,l+4,t+n*.035,54,9,21)}}const k1=[0,1].map(e=>{const t=we.clone();return t.uniforms=we.uniforms,t.fragmentShader=t.fragmentShader.replace("c+=flash*",`
      float lit=.47+.19*sin(t*8.+vLocal.y*.04);
      vec3 beacon=${e?"vec3(1.,.23,.39)":"vec3(.03,.89,1.)"};
      c=mix(c,beacon*(.61+.45*sun),lit*(.64+rim*.3));
      c+=beacon*(.46*rim+.27*pow(max(0.,sin(t*5.8-vLocal.y*.074)),8.));
      c+=flash*`),g(Je,t)});function z1(e,t){for(let o=0;o<2;o++){const c=e.guard[o],s=o?1:-1,a=k1[o];if(a.visible=!!(c.arm||c.smash||c.flash>.52),a.visible){const n=c.smash?1:c.arm?(1-c.arm/c.span)*.57:0,l=e.x+243-142*n,f=v1(e,s),v=c.arm?ye((c.span-c.arm)*6.6,.04,1):c.smash?ye(c.smash*4,.03,1):ye((c.flash-.52)*2.33,.03,1);he(a,l,f,1.04),a.scale.x*=-1,a.rotation.z=.38+n*.71+.064*i(t*4.63),a.position.y-=a.scale.y*(1-v)*153,Se(l,f,t,66,12,32),S(0,l,f-60,125,142,T[o],.36+.15*i(t*9),0,a.position.z-125*a.scale.z),S(5,l,f,73,13,T[o],.95)}if(c.pulse){const n=1-c.pulse/.55;for(let l=0;l<3;l++)S(5,e.x+62+n*214,e.y-32+s*(n*89+l*21),21+n*63,13+n*36,T[o],1-n);for(let l=0;l<24;l++){const f=l*2.4;S(2,e.x+62+n*(205+d(f)*66),e.y-31+s*(n*94+i(f)*54),5,8,T[o],1-n,f)}}}}function S1(e,t){const{x:o,y:c}=e;for(let s=0;s<136;s++){const a=(s*.313+t*(s%3?1.9:1.18))%1,n=s%3!==0,l=o+(n?91:-78)-a*(n?62:166)+9*i(s*3.7),f=c+5+i(s*93.4)*(7+a*14)-i(a*y)*(8+23*E(d(s*3.82)))+a*9,v=(1-a*.72)*(1.2+3.4*E(i(s*49)));S(3,l,f,v,v*(n?1.4:.69),s%3?14023423:6410488,.91*(1-a**2),.73)}for(let s=0;s<74;s++){const a=(s*.219+t*1.86)%1,n=o+78-a*220,l=c+5+13*i(a*y)+i(s*6.49)*(5+a*9);S(4,n,l,6+14*a,1.4+2.3*E(d(s)),s%2?7854573:15597567,(1-a)*.87,-.069)}for(const s of[-1,1]){const a=o+(s<0?-103:81),n=c-(s<0?87:64)-s*D.rotation.z*91;S(0,a,n,29,29,16758596,.79)}e.hit&&S(0,o,c-27,170,114,16725048,e.hit*(.73+.27*i(t*33))),e.plank&&S(0,o,c-44,139,106,7536578,e.plank*.7)}function P1(e){for(let t=0;t<264;t++){const o=t*.389%1,c=(t*367+1480-e*(292+o*191)%1480)%1480-100,s=(t*51+e*(602+o*312))%816-54,a=5.6+o*14;S(4,c,s,a,.53+.5*o,10867199,.13+.24*o,-1.11)}}function L1(e,t,o){const c=A.value=t.time??e.t;ne=0;const s=(c+1.7)%6.1;V.value=s<.61?(.33+.23*d(s*33))*(1-s/.61):0,Me.visible=V.value>.012,b1(c),qe.value.set(e.x,e.y),he(D,e.x,e.y,1),D.rotation.z=-e.vy*48e-5+.043*i(c*3.8),D.rotation.y-=.099+.063*i(c*1.4),D.rotation.x=.043*i(c*2.02),D.position.y=(5+i(c*4.7)*3)*D.scale.y,Se(O.value.x,O.value.y+2,c,191,14,64,!0),S(0,106,110,44,44,16760920,.67);for(let a=0;a<90;a++){const n=(a*.247+c*1.29)%1,l=O.value.x+i(a*54.9)*(103+49*n),f=O.value.y+8*i(a*6.63)-i(y*n)*(10+16*E(i(a*8.491))),v=(.78+1.35*E(d(a)))*(1-n*.5);S(3,l,f,v,v*1.54,7788543,(1-n)*.85,.41*i(a))}for(const a of[-1,1])S(0,O.value.x+a*42,O.value.y-62,48,32,16747549,.43,-a*.39);w1(e,c),S1(e,c),z1(e,c),P1(c),de.instanceCount=ne,o1.needsUpdate=c1.needsUpdate=a1.needsUpdate=!0,m.render(b,I),t.cover||N1(o,e,t)}return{scene:b,draw:L1}}function N1(r,m,re){r.save(),r.lineJoin="round",r.lineCap="round";for(const b of m.flotsam)if(!b.coin){const p=b.x,k=b.y;r.beginPath(),r.moveTo(p,k-43),r.lineTo(p+14,k-18),r.lineTo(p-14,k-18),r.closePath(),r.fillStyle="#ff6d7b",r.fill(),r.lineWidth=2,r.strokeStyle="#29122d",r.stroke(),Ae(r,p,k-35,p,k-28,le,3),f1(r,p,k-23,1.7,le)}for(let b=0;b<2;b++){const p=m.guard[b],k=b?1:-1,C=!re.local&&!m.solo&&b!==(re.me||0),I=b&&m.solo?"AI":C?"MATE":p.cd>0?p.cd.toFixed(1)+"s":b&&re.local?"ENTER":"SPACE";if(p.arm){const A=m.x+243-142*(1-p.arm/p.span)*.57,V=v1(m,k)-90;Y(r,A-91,V-22,182,48,le,16),Y(r,A-87,V-18,174,29,ie[b],11),X(r,"P"+(b+1)+"   "+I,A,V-3,18,le),Y(r,A-74,V+15,148*p.arm/p.span,5,p.arm<.6?"#ff4555":Re,3),r.globalAlpha=.61+.35*i(m.t*11),Ae(r,A-91,V-8,A-104,V-12,ie[b],4),Ae(r,A+91,V-8,A+104,V-12,ie[b],4),r.globalAlpha=1}if(p.flash){const A=m.x+181,V=m.y-50+k*60-p.flash*22;Y(r,A-36,V-14,72,28,le,12),X(r,"+90",A,V,17,ie[b])}}M1(r,m),r.restore()}function M1(r,m,re){Y(r,18,16,348,53,"#0f1031ee",16),X(r,"HULL",38,43,16,be,"left");for(let p=0;p<6;p++)Y(r,97+p*19,33,15,20,p<m.hull?m.hull>2?"#67f1bf":"#ff546d":"#3e385c",4);f1(r,237,42,10,"#f8ad31",Re,3),X(r,m.coins,260,43,19,be),Ae(r,281,29,281,56,"#514875",2),X(r,Math.ceil(55-m.t)+"s",321,43,20,be);for(let p=0;p<2;p++){const k=p?997:22,C=m.guard[p],I=p&&m.solo?"AI":"P"+(p+1),A=C.cd?C.cd.toFixed(1)+"s":C.arm?"REPEL!":C.fix?"REPAIR":"READY";Y(r,k,657,261,46,"#0e0e32df",16),X(r,I+"   "+(p?"LOWER":"UPPER"),k+17,677,16,ie[p],"left"),X(r,A,k+240,677,16,C.arm?Re:be,"right"),Y(r,k+17,691,223*(1-C.cd/1.33),4,ie[p],2)}const b=m.heal>0;(b||m.plank||m.bonus)&&(Y(r,498,655,284,49,le,20),X(r,b?"PATCHING HULL":m.plank?"HULL +1":"DOUBLE REPEL   +60",640,677,18,Re),b&&Y(r,524,692,m.heal/.88*232,5,be,3))}export{F1 as createScene};
