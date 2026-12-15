import{ay as A1}from"./index-BzPHJFG-.js";import{T as N,m as Y,r as V1,c as xe,b as De,e as L1,a as ze,l as l1}from"./exploration-BDvhLnDP.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./preload-helper-hSqX_L_R.js";import"./groupRoom-mwT51spL.js";import"./audio-C4iCwm0O.js";import"./fittings-DEzYtky0.js";const{sin:i,cos:x,abs:M,sqrt:R1,PI:u}=Math,Se=["#5ff5ff","#ff819b"],pe="#100f2d",C1="#ffdb67",J=[6683135,16744108],i1=(v,L)=>xe(v.y+L*92,268,634);function Y1(v,L,de){const y=new v.Scene,d=1520,A=165,U=295,K=new v.PerspectiveCamera(360/u*Math.atan(360/d),16/9,10,42e3);K.setViewOffset(1280,720,0,360-A,1280,720),K.position.set(640,U,d);const R={value:0},V={value:0},Ee=V1(22871),F=(e,t)=>e+(t-e)*Ee(),z=(e,t,o)=>new v.Vector3(e,t,o),B=(e,t,o)=>[Y(e[0],t[0],o),Y(e[1],t[1],o),Y(e[2],t[2],o)],P=e=>[(e>>16)/255,(e>>8&255)/255,(e&255)/255];function ae(e=y){const t=new v.Group;return e.add(t),t}function Q(e,t,o,c=0,a=1){const s=(d-c)/d;return e.position.set(640+(t-640)*s,U+(A-o)*s,c),e.scale.setScalar(s*a),e}function h(e,t,o=y){const c=new v.Mesh(e,t);return o.add(c),c}function ne(e,t,o={},c={}){return new v.ShaderMaterial({uniforms:{t:R,flash:V,...o},vertexShader:e,fragmentShader:t,side:v.DoubleSide,...c})}class S{constructor(){this.p=[],this.c=[],this.f=[],this.a=[]}vertex(t,o,c,a,s=0){this.p.push(t,o,c);const n=typeof a=="number"?P(a):a;this.c.push(...n),this.a.push(s)}grid(t,o,c,a=!0){const s=this.p.length/3,n=a?o:o+1;for(let l=0;l<=t;l++)for(let r=0;r<n;r++){if(c(l/t,r/o,l,r),l===0||!a&&!r)continue;const f=s+l*n+r,p=r?f-1:f+n-1;this.f.push(p-n,f-n,f,p-n,f,p)}}ball(t,o,c,a,s,n,l,r=8,f=5,p=0,b=.68){const w=typeof l=="number"?P(l):l,m=x(p),C=i(p);this.grid(f,r,(Z,H)=>{const E=u*(Z-.5),$=N*H,O=a*x(E)*x($),we=s*i(E);this.vertex(t+O*m-we*C,o+we*m+O*C,c+n*x(E)*i($),w.map(ke=>ke*(b+(1-b)*Z)))})}tube(t,o,c,a=7,s=8,n=0){const l=new v.CatmullRomCurve3(t.map(m=>z(...m)));let r,f,p,b,w;this.grid(s,a,(m,C,Z,H)=>{if(!H){r=l.getPoint(m);const O=l.getTangent(m);f=z(0,0,1).cross(O),f.lengthSq()<1e-4&&(f=z(1,0,0)),f.normalize(),p=O.clone().cross(f),b=typeof o=="function"?o(m):o,w=typeof c=="function"?c(m):c}const E=x(C*N)*b,$=i(C*N)*b;this.vertex(r.x+f.x*E+p.x*$,r.y+f.y*E+p.y*$,r.z+f.z*E+p.z*$,w,n*m)})}build(){const t=new v.BufferGeometry;return t.setAttribute("position",new v.Float32BufferAttribute(this.p,3)),t.setAttribute("paint",new v.Float32BufferAttribute(this.c,3)),t.setAttribute("sway",new v.Float32BufferAttribute(this.a,1)),t.setIndex(this.f),t.computeVertexNormals(),t}}const Pe=`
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
  `;function me(e,t,o,c=1){const a=U/(o-A);return e.position.set(640+(t-640)*a,0,d*(1-a)),e.scale.setScalar(a*c),e.rotation.y=Math.atan((640-t)/d),e}const Ye=`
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
    }`,r1=`
    varying vec3 vN,vCol,vPos,vLocal;
    varying float w;
    uniform float t,flash;
    ${Pe}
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
    }`,W=(e,t="",o={})=>ne(Ye.replace("DEFORM",t),r1.replace("SHADE",e),o),Ae=W("c*=1.11;"),f1=W(`
    c*=vec3(.54,.45,.59)+vec3(.5,.60,.58)*sun;
    c+=vec3(.28,.66,.97)*rim*.48+vec3(.31,.47,.86)*edge*.55;
    c+=vec3(.99,.89,.59)*(.67*pow(gloss,19.)+.42*pow(gloss,59.));
  `),le=W(`
    float f=billow(vLocal.xy*.094+vLocal.zz*.056);
    c*=vec3(.51,.42,.53)+vec3(.43,.75,1.)*sun;
    c*=.72+.64*f;
    c+=vec3(.19,.31,.56)*edge+vec3(.21,.43,.75)*rim*.76;
    c+=vec3(.62,.69,.88)*pow(gloss,34.)*.32;
    c=mix(c,vec3(.11,.13,.29),smoothstep(3900.,11200.,-vPos.z)*.58);
  `),Ve=W(`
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
  `),Be=W(`
    float grain=noise2(vec2(vLocal.x*.057,vLocal.y*1.27+vLocal.z*.047));
    c*=.82+.31*grain;
    c*=vec3(.51,.38,.56)+vec3(.59,.67,.57)*sun;
    c+=vec3(.31,.57,.77)*rim*.49+vec3(.39,.51,.81)*edge*.45;
    c+=vec3(1.,.4,.07)*.53*exp(-.033*length(vLocal-vec3(-80.,47.,31.)));
    c+=vec3(1.,.5,.11)*.39*exp(-.038*length(vLocal-vec3(78.,43.,20.)));
  `),qe=h(new v.PlaneGeometry(2,2),ne(`
    varying vec2 px;
    void main(){px=vec2(uv.x*1280.,(1.-uv.y)*720.);gl_Position=vec4(uv*2.-1.,.99999,1.);}
  `,`
    uniform float t,flash;
    varying vec2 px;
    ${Pe}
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
  `,{},{depthWrite:!1,depthTest:!1}));qe.frustumCulled=!1,qe.renderOrder=-10;const Ie={value:new v.Vector2},q={value:new v.Vector2},v1=h(new v.PlaneGeometry(2,2,196,109),ne(`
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
    ${Pe}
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
    }`,{boatPos:Ie,beastPos:q}));v1.frustumCulled=!1;function ue(e,t,o,c,a,s,n){e.grid(6,10,(l,r)=>{const f=r*N,p=(1-l**3.6)*a*(.93+.25*x(f*4+n)+.082*i(9*f+l));e.vertex(t+x(f)*p+.4*l*s*i(n),o+s*l+l*(1-l)*i(f*4)*s*.59,c+i(f)*p*.7,B(P(1384520),P(6708637),l*.87))})}const Oe=new S;for(let e=0;e<30;e++){const t=e*48-64,o=(23+74*Ee())*(.36+.68*M(x(t*.006)));M(t-333)>117&&ue(Oe,t,-8,F(-18,12),F(20,77),o,e)}Q(h(Oe.build(),le),0,194,-13700);const Ue=new S;for(let e=-3;e<=3;e++)ue(Ue,e*41,-14,F(-19,16),F(44,71),F(58,138),e);Q(h(Ue.build(),le),34,228,-5650);const We=new S;function Xe(e,t,o,c,a,s){const n=[];for(let l=0;l<=15;l++){const r=l/15;n.push([e+o*r+F(-9,9)*i(u*r),t-r*c,0]),(l===5||l===10)&&s&&Xe(n.at(-1)[0],t-r*c,F(-93,94),c*F(.19,.51),a*.52,s-1)}We.tube(n,l=>a*(1-.81*l),15006975,5,34)}Xe(0,0,-117,221,2.7,2);const Le=ae(),p1=ne(Ye.replace("DEFORM",""),`
    uniform float flash; void main(){gl_FragColor=vec4(.86,.965,1.,min(1.,flash*2.13));}
  `,{},{transparent:!0,depthWrite:!1});h(We.build(),p1,Le),Q(Le,705,-15,-16700);const be=W(`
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
  `);function x1(){const e=new S,t=new v.CatmullRomCurve3([z(0,-24,0),z(4,26,5),z(29,70,6),z(47,112,0),z(40,154,-1),z(11,175,4),z(-24,165,11),z(-36,141,17),z(-28,121,23),z(-7,120,27),z(1,134,26)]),o=z(0,0,1),c=s=>{const n=t.getPointAt(s),l=t.getTangentAt(s),r=z(0,0,0).crossVectors(l,o).normalize(),f=z(0,0,0).crossVectors(r,l).normalize(),p=1.1+34*(1-s)**.82;return{o:n,d:l,e:r,f,R:p}};let a;e.grid(66,18,(s,n,l,r)=>{r||(a=c(s));const{o:f,e:p,f:b,R:w}=a,m=n*N+.42*i(s*6),C=f.clone().addScaledVector(p,w*x(m)).addScaledVector(b,w*i(m)),Z=B(P(5514116),P(15420579),s**.7),H=B(P(12597363),P(16752267),s),E=xe((i(m-.43)-.54)*6,0,1);e.vertex(C.x,C.y,C.z,B(Z,H,E),s)});for(let s=0;s<15;s++){const n=.083+.865*(1-(1-s/15)**1.43),{o:l,d:r,e:f,f:p,R:b}=c(n);for(const w of[-1,1]){const m=u*.5+.43+w*.354,C=f.clone().multiplyScalar(x(m)).addScaledVector(p,i(m)),Z=f.clone().multiplyScalar(-i(m)).addScaledVector(p,x(m)),H=l.clone().addScaledVector(C,b*.948),E=[[.82,0,10692978],[1,.39,16742546],[.84,.73,16762006],[.54,.67,16750719],[.48,.21,8853078],[.001,.18,4657730]];e.grid(5,8,($,O,we)=>{const[ke,S1,P1]=E[we],_e=b*.29+.44,Ge=H.clone().addScaledVector(C,S1*_e).addScaledVector(Z,x(O*N)*ke*_e).addScaledVector(r,i(O*N)*ke*_e*.94);e.vertex(Ge.x,Ge.y,Ge.z,P1,n)})}}return e.build()}const Ze=x1(),Re=ae(),T=ae(Re),j=new S,ye=new S,He=new S;j.grid(27,48,(e,t)=>{const o=t*N,c=184*e-17,a=(85+15*x(e*6.8)+20*i(e*4.5))*R1(1-e**4.1)+1.7*i(o*8)*i(u*e),s=B(P(3741791),P(13647785),e);j.vertex(x(o)*a,c,i(o)*a*.85-14*e,s)});for(const e of[-1,1]){j.ball(56*e,38,31,49,42,38,7873910,20,12),j.ball(79*e,74,9,26,36,28,10367629,16,10,.19*e),j.tube([[e*78,74,7],[e*96,108,-4],[e*105,129,-18]],t=>17*(1-t)**.94,t=>B(P(9251713),P(16746926),t),12,11);for(let t=0;t<6;t++){const o=e*(22+t*9),c=124-t*3+9*x(t*.6),a=2.3+1.3*x(t*.95);j.ball(o,c,53-t*.79,a,a*.73,a*.9,16748206,7,5)}j.ball(e*40,59,68,36,20,14,3543103,22,12,e*.39),ye.ball(e*40,58,79,29.4,13.8,7.3,16747810,20,11,e*.39,.87),ye.ball(e*39,58.8,83,23,10.1,5.8,16768602,19,11,e*.39,.95),He.ball(e*35,57.8,89,4.6,11.3,2.1,2493751,14,8,0,.92),ye.ball(e*32,61,91.6,2.1,2.45,1.4,16777198,8,5),j.tube([[e*5,58,82],[e*27,76,79],[e*59,89,66],[e*86,92,42],[e*96,108,31]],t=>10.8*i(u*(.06+t*.94))**.48,t=>B(P(6494304),P(15094690),t),12,19),j.tube([[e*10,45,77],[e*31,38,81],[e*58,46,73],[e*72,59,63]],t=>6.4*i(u*t)**.52,7742311,10,12);for(let t=0;t<3;t++){const o=e*(12+t*21);j.tube([[o,36,75-t*3],[o+e*8,22,88-t*5],[o+e*24,7,91-t*6],[o+e*26,-18,94],[o+e*13,-28,91]],c=>15*(1-c*.88),c=>B(P(11876235),P(6429010),c),10,16,.52)}}for(let e=-2;e<=2;e++){const t=e*16;j.tube([[t,99,65-M(e)*3],[t*1.24,130,54-M(e)*4],[t*.98,155,29],[t*.51,166,-5]],o=>4.1*i(u*o)**.68,15290804,8,10)}h(j.build(),be,T),h(ye.build(),Ae,T),h(He.build(),Be,T);const $e=[];for(const e of[-1,1])for(let t=0;t<3;t++){const o=h(Ze,be,Re),c=[.98,.86,.71][t];o.scale.set(e*c,c,c),o.position.set(e*[112,181,70][t],0,[-24,-67,84][t]),$e.push({o,d:e,j:t})}function d1(e){const t=946+i(e*.51)*35,o=254+i(e*1.8)*4;q.value.set(t,o),me(Re,t,o,1.064),T.rotation.z=.035*x(e*1.64),T.position.y=5*i(e*1.42),T.rotation.y=.064*i(e*.85);for(const{o:c,d:a,j:s}of $e)c.rotation.z=a*([-.19,-.74,-1.03][s]+.1*i(e*1.6+.9*a+2*s)),c.rotation.y=a*(.12+.31*i(e*1.42+s+a*.32)),c.position.y=9*i(e*2+a+s)}const _=ae(),g=new S,G=new S,X=new S,ee=new S,D=16757824,te=8663843,Ce=10311213,Ne=3744567,ie=(e,t,o,c,a=1,s=6)=>e.tube(t,o,c,s,a);function I(e,t,o,c,a){ie(e,[t,o],c,a,1,8)}function oe(e,t,o,c,a,s,n,l){const r=a*.5,f=s*.5,p=n*.5;for(const b of[-1,1])e.grid(1,1,(w,m)=>e.vertex(t+b*r,o+(w*2-1)*f,c+(m*2-1)*p,l),!1),e.grid(1,1,(w,m)=>e.vertex(t+(w*2-1)*r,o+b*f,c+(m*2-1)*p,l),!1),e.grid(1,1,(w,m)=>e.vertex(t+(w*2-1)*r,o+(m*2-1)*f,c+b*p,l),!1)}function ce(e,t){const o=Y(-102,111,e),a=40+19*(M(e-.49)*2)**3+(e<.17?10*(1-e/.17):0),s=39*(.13+.87*i(u*e)**.59)*(1-.68*(1-t)**2);return[o*(.74+.26*t),Y(-19,a,t),s]}for(const e of[-1,1]){for(let o=0;o<8;o++){const c=[4527925,6169920,7812145,10569259,10109737,12014123,9255469,6562616][o];g.grid(3,28,(a,s)=>{const[n,l,r]=ce(s,(o+a)/8);g.vertex(n,l,e*(r+i(u*a)*.74),c)},!1)}for(const o of[.47,.86,1]){const c=Array.from({length:19},(a,s)=>{const[n,l,r]=ce(s/18,o);return[n,l,e*(r+1)]});ie(G,c,o===1?2.8:1.42,D,32)}for(let o=-2;o<=2;o++){const c=.5+o*.129,[a,s,n]=ce(c,.665);G.ball(a,s,n*e,6.5,6.7,3.6,D,12,7),g.ball(a,s,(n+2.8)*e,4.3,4.55,2.5,1642284,10,6),X.ball(a-1,s+1,(n+4.6)*e,1.77,1.15,1.3,16766579,6,5)}for(let o=0;o<=16;o++){const[c,a,s]=ce(o/16,1);I(g,[c,a,s*e],[c,a+8,s*e],1.1,Ce)}const t=Array.from({length:17},(o,c)=>{const[a,s,n]=ce(c/16,1);return[a,s+8,e*n]});ie(G,t,1.4,D,32)}for(let e=0;e<10;e++)g.grid(1,24,(t,o)=>{const[c,a,s]=ce(o,1);g.vertex(c,a-.1,s*((e+t)*.2-1),e%2?9584934:12810302)},!1);oe(g,-84,63,0,41,30,47,te),oe(G,-84,77,0,45,4,50,D),oe(g,-84,80,0,47,3,52,3940912);for(let e=0;e<4;e++){const t=-98+9*e;oe(X,t,65,24.6,6,11,2,16758089),oe(g,t,65,25.9,7,1.15,1.3,te),oe(g,t,65,25.9,1.14,12,1.3,te)}for(const[e,t,o]of[[-102,89,22],[82,66,16]])I(g,[e,t-18,o],[e,t+4,o],1.47,te),X.ball(e,t,o+2,4.25,6.36,4.65,16768619,8,5),G.ball(e,t+5,o+2,6.12,2.4,5.7,D),G.ball(e,t-5,o+2,5.3,1.94,5.3,D);I(g,[-15,39,0],[-28,238,0],4.25,Ce),I(g,[80,49,0],[154,94,0],3.45,Ce),ie(G,[[77,36,27],[102,44,15],[113,63,7],[118,77,3],[110,81,4],[107,74,6]],2.9,D,19,8);for(let e=0;e<4;e++)G.ball(50+e*10,33+e*3,30-e*4,2.1,2.1,2.1,D);for(const[e,t,o]of[[173,-23,81],[216,-27,59],[76,-16,69]]){I(g,[t-o,e,-7],[t+o,e,6],2.75,te);for(const c of[-1,1])G.ball(t+c*o,e,c*6,3.8,3.8,3.8,D)}g.tube([[-24,171,0],[-25,184,0]],e=>11+4.6*e,te,14,3),G.tube([[-25,183,0],[-25,186,0]],15.6,D,16,2);for(const e of[[[-102,80,2],[-70,136,-4],[-28,222,0]],[[-28,221,0],[52,152,-8],[151,92,0]],[[-24,174,-3],[46,125,1],[136,82,2]],[[-103,171,-6],[-95,140,-6],[-80,81,8]],[[57,172,7],[76,117,6],[79,57,9]],[[-79,80,6],[-41,69,30],[-16,43,33]],[[148,90,0],[122,59,1],[90,32,4]],[[-87,217,-7],[-98,188,-7],[-103,173,-7]],[[32,218,7],[48,199,9],[57,173,7]]])ie(g,e,1.13,Ne,8,5);for(let e=0;e<4;e++)I(g,[-107+e*8,80,23],[-65+e*4,176,16],.71,Ne);for(let e=0;e<10;e++)I(g,[-106+4.1*e,85+e*9,23-e*.63],[-84+3.1*e,85+e*9,23-e*.63],.65,Ne);const Je=new S;function Ke(e,t,o,c,a,s){e.grid(21,30,(n,l)=>{const r=2*l-1,f=i(u*n),p=c+r*a*(1-.085*n)+f*s*16-n*6,b=Y(t,o,n)-(1-n)*(1-r*r)*6,w=14+f*s*(17+11*i(u*l))+r*6+x(l*N*7)*1.23,C=l<.095||l>.905?14694713:n<.06||n>.966?15973731:16770474;e.vertex(p,b,w,C,(.12+f)*s)},!1)}Ke(Je,83,170,-20,69,1),Ke(ee,184,214,-24,48,.63),ee.grid(18,18,(e,t)=>{const o=(1-e)**.81,c=71*o,a=56+t*c+i(u*e)*15+e*.8,s=Y(68,160,e)+i(u*e)*3+17*t*o,n=i(t*u)*15*o+x(6*t*u)+9;ee.vertex(a,s,n,t>.87||e<.08?13578299:16768922,i(u*t)*o)},!1),ee.grid(7,19,(e,t)=>{const o=-28-73*t+(1-M(2*e-1))*20*t**5;ee.vertex(o,216+e*24+t*5+3*i(t*N),-1+i(t*9)*4,t<.075?D:15740232,t*2.36)},!1);const he=Ve.clone();he.uniforms=Ve.uniforms,he.fragmentShader=he.fragmentShader.replace("float wool=",`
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
    float wool=`);for(let e=0;e<2;e++){const t=e?60:-54,o=e?51:53;G.ball(t,o+5,28,8.7,10,6.4,J[e],12,7),g.ball(t,o+16,28,10.3,10.45,9.7,2365751,12,8),X.ball(t,o+19,29,11,8,10,J[e],12,6),g.ball(t,o+15,34,8.4,6.86,6.5,2432053);for(const c of[-1,1])X.ball(t+2.9+c*2.8,o+16,40,1.26,1.98,1.35,16775125,6,4);X.ball(t-9,o+23,24,4,3,3,J[e])}h(g.build(),Be,_),h(G.build(),f1,_),h(ee.build(),Ve,_),h(Je.build(),he,_),h(X.build(),Ae,_);const re=new v.InstancedBufferGeometry,Qe=new v.PlaneGeometry(2,2);re.setIndex(Qe.index),re.setAttribute("position",Qe.attributes.position);const Me=(e,t)=>{const o=new v.InstancedBufferAttribute(new Float32Array(1600*t),t);return o.setUsage(v.DynamicDrawUsage),re.setAttribute(e,o),o},Te=Me("centerSize",4),e1=Me("pigment",4),t1=Me("kind",3),o1=h(re,ne(`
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
    }`,{},{transparent:!0,depthWrite:!1}));o1.frustumCulled=!1,o1.renderOrder=6;let se=0;function k(e,t,o,c,a,s,n=1,l=0,r=1390){se>=1600||n<.008||c<=0||a<=0||t<-c-a||t>1280+c+a||o>720+c+a||o<-c-a||(Te.setXYZW(se,t,o,c,a),e1.setXYZW(se,(s>>16)/255,(s>>8&255)/255,(s&255)/255,n),t1.setXYZ(se++,e,l,r))}const Fe=ae(),fe=new S,c1=new S;fe.tube([[0,0,0],[0,56,0]],e=>8.2-4*e,e=>e>.5?14471889:9191511,12,6),fe.tube([[0,54,0],[0,58,0]],8.8,2367038,12,1),c1.tube([[0,58,0],[0,69,0]],5.8,16766074,10,1);for(let e=0;e<6;e++){const t=6*x(e*N/6),o=6*i(e*N/6);I(fe,[t,56,o],[t,71,o],.82,2626346)}fe.tube([[0,69,0],[0,77,0]],e=>9.2*(1-e),5446456,11,2),h(fe.build(),le,Fe),h(c1.build(),Ae,Fe),Q(Fe,106,173,-5740);const s1=new S;for(let e=0;e<5;e++)ue(s1,e*9-18,0,0,26,59-M(e-2)*8,0);Q(h(s1.build(),le),106,230,-5590);const ve=new S,a1=[[0,4,16760363],[18,4,16760100],[19,3,11950608],[21,4.4,14051601],[22,6,16768866],[25,6.4,16773794],[27,4,16764485],[27,-4,12412694],[24,-5,16297769],[0,-5,14378522]];ve.grid(a1.length-1,36,(e,t,o,c)=>{const[a,s,n]=a1[o],l=t*N;ve.vertex(a*x(l),a*i(l),s,c%2&&o===7?16764750:n)});for(let e=0;e<8;e++){const t=e*u/4,o=(e+1)*u/4,c=e%2?6:16.5,a=e%2?16.5:6;ve.grid(1,1,(s,n)=>{ve.vertex(s*Y(c*x(t),a*x(o),n),s*Y(c*i(t),a*i(o),n),9-s*4.65,e%2?16771194:13720077)},!1)}const m1=W(`
    c*=.83+.26*sun;
    float glint=1.-smoothstep(.01,.22,abs(sin(vLocal.x*.038+vLocal.y*.024+t*2.7)));
    c+=vec3(.62,.48,.22)*glint+.42*pow(gloss,17.)+rim*.28;
  `),u1=ve.build(),je=new S;for(let e=-2;e<=2;e++)ue(je,e*16,-13,8*i(e),21+6*x(e),e===0?76:F(32,59),e*.61);for(let e=0;e<9;e++){const t=e*2.4;je.ball(40*x(t),0,28*i(t),F(8,12),F(6,15),F(9,15),3745369,6,4)}const b1=je.build(),n1=Array.from({length:12},()=>({medal:h(u1,m1),stone:h(b1,le)}));function ge(e,t,o,c,a,s,n=!1){const l=d-(d-53)*U/(t-A);k(0,e,t,c*1.7,a*2.7,527922,.81,0,l);for(let r=0;r<s;r++){const f=(r*.319+o*1.05)%1,p=r*7.29+o*.15,b=e+x(p)*c*(.72+.44*f),w=t+i(p)*a*(.65+.6*f);k(4,b,w,5+13*f,1.7+i(u*f),n?9816831:11992319,i(u*f)*.85,.11*i(p),l)}}function y1(e,t){for(let o=0;o<n1.length;o++){const c=e.flotsam[o],{medal:a,stone:s}=n1[o];if(a.visible=!!c?.coin,s.visible=!!c&&!c.coin,!c)continue;const{x:n,y:l,coin:r}=c,f=4.7*i(t*3.62+n*.019),p=r?a:s;if(r){Q(p,n,l-18+f,d*(1-U/(l-A))),p.lookAt(K.position),p.rotateY(.79*i(t*4.3+n*.004)),p.rotateZ(.094*i(t*1.8)),k(0,n,l-19+f,69,69,16755993,.63,0,p.position.z-71*p.scale.x);const b=10+3*i(t*7);k(2,n+15,l-39+f,b,b*1.42,16776933,.99,.16),k(2,n-17,l-9+f,6,8,16772513,.83,-.08),ge(n,l+8,t+n*.03,37,7,13)}else me(p,n,l),p.position.y=M(f)*p.scale.x,ge(n,l+4,t+n*.035,54,9,21)}}const h1=[0,1].map(e=>{const t=be.clone();return t.uniforms=be.uniforms,t.fragmentShader=t.fragmentShader.replace("c+=flash*",`
      float lit=.47+.19*sin(t*8.+vLocal.y*.04);
      vec3 beacon=${e?"vec3(1.,.23,.39)":"vec3(.03,.89,1.)"};
      c=mix(c,beacon*(.61+.45*sun),lit*(.64+rim*.3));
      c+=beacon*(.46*rim+.27*pow(max(0.,sin(t*5.8-vLocal.y*.074)),8.));
      c+=flash*`),h(Ze,t)});function g1(e,t){for(let o=0;o<2;o++){const c=e.guard[o],a=o?1:-1,s=h1[o];if(s.visible=!!(c.arm||c.smash||c.flash>.52),s.visible){const n=c.smash?1:c.arm?(1-c.arm/c.span)*.57:0,l=e.x+243-142*n,r=i1(e,a),f=c.arm?xe((c.span-c.arm)*6.6,.04,1):c.smash?xe(c.smash*4,.03,1):xe((c.flash-.52)*2.33,.03,1);me(s,l,r,1.04),s.scale.x*=-1,s.rotation.z=.38+n*.71+.064*i(t*4.63),s.position.y-=s.scale.y*(1-f)*153,ge(l,r,t,66,12,32),k(0,l,r-60,125,142,J[o],.36+.15*i(t*9),0,s.position.z-125*s.scale.z),k(5,l,r,73,13,J[o],.95)}if(c.pulse){const n=1-c.pulse/.55;for(let l=0;l<3;l++)k(5,e.x+62+n*214,e.y-32+a*(n*89+l*21),21+n*63,13+n*36,J[o],1-n);for(let l=0;l<24;l++){const r=l*2.4;k(2,e.x+62+n*(205+x(r)*66),e.y-31+a*(n*94+i(r)*54),5,8,J[o],1-n,r)}}}}function w1(e,t){const{x:o,y:c}=e;for(let a=0;a<136;a++){const s=(a*.313+t*(a%3?1.9:1.18))%1,n=a%3!==0,l=o+(n?91:-78)-s*(n?62:166)+9*i(a*3.7),r=c+5+i(a*93.4)*(7+s*14)-i(s*u)*(8+23*M(x(a*3.82)))+s*9,f=(1-s*.72)*(1.2+3.4*M(i(a*49)));k(3,l,r,f,f*(n?1.4:.69),a%3?14023423:6410488,.91*(1-s**2),.73)}for(let a=0;a<74;a++){const s=(a*.219+t*1.86)%1,n=o+78-s*220,l=c+5+13*i(s*u)+i(a*6.49)*(5+s*9);k(4,n,l,6+14*s,1.4+2.3*M(x(a)),a%2?7854573:15597567,(1-s)*.87,-.069)}for(const a of[-1,1]){const s=o+(a<0?-103:81),n=c-(a<0?87:64)-a*_.rotation.z*91;k(0,s,n,29,29,16758596,.79)}e.hit&&k(0,o,c-27,170,114,16725048,e.hit*(.73+.27*i(t*33))),e.plank&&k(0,o,c-44,139,106,7536578,e.plank*.7)}function k1(e){for(let t=0;t<264;t++){const o=t*.389%1,c=(t*367+1480-e*(292+o*191)%1480)%1480-100,a=(t*51+e*(602+o*312))%816-54,s=5.6+o*14;k(4,c,a,s,.53+.5*o,10867199,.13+.24*o,-1.11)}}function z1(e,t,o){const c=R.value=t.time??e.t;se=0;const a=(c+1.7)%6.1;V.value=a<.61?(.33+.23*x(a*33))*(1-a/.61):0,Le.visible=V.value>.012,d1(c),Ie.value.set(e.x,e.y),me(_,e.x,e.y,1),_.rotation.z=-e.vy*48e-5+.043*i(c*3.8),_.rotation.y-=.099+.063*i(c*1.4),_.rotation.x=.043*i(c*2.02),_.position.y=(5+i(c*4.7)*3)*_.scale.y,ge(q.value.x,q.value.y+2,c,191,14,64,!0),k(0,106,110,44,44,16760920,.67);for(let s=0;s<90;s++){const n=(s*.247+c*1.29)%1,l=q.value.x+i(s*54.9)*(103+49*n),r=q.value.y+8*i(s*6.63)-i(u*n)*(10+16*M(i(s*8.491))),f=(.78+1.35*M(x(s)))*(1-n*.5);k(3,l,r,f,f*1.54,7788543,(1-n)*.85,.41*i(s))}for(const s of[-1,1])k(0,q.value.x+s*42,q.value.y-62,48,32,16747549,.43,-s*.39);y1(e,c),w1(e,c),g1(e,c),k1(c),re.instanceCount=se,Te.needsUpdate=e1.needsUpdate=t1.needsUpdate=!0,L.render(y,K),t.cover||N1(o,e,t)}return{scene:y,draw:z1}}function N1(v,L,de){v.save(),v.lineJoin="round",v.lineCap="round";for(const y of L.flotsam)if(!y.coin){const d=y.x,A=y.y;v.beginPath(),v.moveTo(d,A-43),v.lineTo(d+14,A-18),v.lineTo(d-14,A-18),v.closePath(),v.fillStyle="#ff6d7b",v.fill(),v.lineWidth=2,v.strokeStyle="#29122d",v.stroke(),De(v,d,A-35,d,A-28,pe,3),L1(v,d,A-23,1.7,pe)}for(let y=0;y<2;y++){const d=L.guard[y],A=y?1:-1,U=!de.local&&!L.solo&&y!==(de.me||0),K=y&&L.solo?"AI":U?"MATE":d.cd>0?d.cd.toFixed(1)+"s":y&&de.local?"ENTER":"SPACE";if(d.arm){const R=L.x+243-142*(1-d.arm/d.span)*.57,V=i1(L,A)-90;ze(v,R-91,V-22,182,48,pe,16),ze(v,R-87,V-18,174,29,Se[y],11),l1(v,"P"+(y+1)+"   "+K,R,V-3,18,pe),ze(v,R-74,V+15,148*d.arm/d.span,5,d.arm<.6?"#ff4555":C1,3),v.globalAlpha=.61+.35*i(L.t*11),De(v,R-91,V-8,R-104,V-12,Se[y],4),De(v,R+91,V-8,R+104,V-12,Se[y],4),v.globalAlpha=1}if(d.flash){const R=L.x+181,V=L.y-50+A*60-d.flash*22;ze(v,R-36,V-14,72,28,pe,12),l1(v,"+90",R,V,17,Se[y])}}A1(v,L),v.restore()}export{Y1 as createScene};
