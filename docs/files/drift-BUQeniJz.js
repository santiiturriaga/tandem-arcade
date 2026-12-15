import{T as M,r as He,m as ue,c as le,a as ae,l as J,b as bt,e as yt}from"./exploration-BDvhLnDP.js";import{I as gt,J as wt}from"./index-Bp6RWnVi.js";import"./fittings-DEzYtky0.js";import"./preload-helper-hSqX_L_R.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./groupRoom-mwT51spL.js";import"./audio-C4iCwm0O.js";const{sin:r,cos:d,pow:de,abs:Y,max:oe,min:ze,sqrt:We,PI:I}=Math,fe=["#66f9ff","#ff86aa"],Je=[3,3,4,4,5],ce=240;function Nt(w,A,Pe){const Z=new w.Scene,K=1420,Q=162,G=new w.PerspectiveCamera(360/I*Math.atan(360/K),16/9,8,14e3);G.position.set(640,720-Q,K),G.setViewOffset(1280,720,0,360-Q,1280,720);const T={value:0},C={value:0},F=He(26391),b=(e,o)=>e+(o-e)*F(),O=(e,o,n)=>new w.Vector3(e,o,n),L=(e,o,n)=>[ue(e[0],o[0],n),ue(e[1],o[1],n),ue(e[2],o[2],n)],P=e=>[(e>>16)/255,(e>>8&255)/255,(e&255)/255];function je(e=Z){const o=new w.Group;return e.add(o),o}function B(e,o,n,c=0,s=1){const t=(K-c)/K;return e.position.set(640+(o-640)*t,720-Q+(Q-n)*t,c),e.scale.setScalar(t*s),e}function R(e,o,n=Z){const c=new w.Mesh(e,o);return n.add(c),c}function se(e,o,n={},c={}){return new w.ShaderMaterial({uniforms:{t:T,travel:C,...n},vertexShader:e,fragmentShader:o,side:w.DoubleSide,...c})}class X{constructor(){this.p=[],this.c=[],this.f=[],this.a=[]}vertex(o,n,c,s,t=0){this.p.push(o,n,c);const a=typeof s=="number"?P(s):s;this.c.push(...a),this.a.push(t)}grid(o,n,c,s=!0){const t=this.p.length/3,a=s?n:n+1;for(let f=0;f<=o;f++)for(let l=0;l<a;l++){if(c(f/o,l/n,f,l),f===0||!s&&!l)continue;const i=t+f*a+l,x=l?i-1:i+a-1;this.f.push(x-a,i-a,i,x-a,i,x)}}ball(o,n,c,s,t,a,f,l=8,i=5,x=0,u=.68){const h=typeof f=="number"?P(f):f,y=d(x),g=r(x);this.grid(i,l,(S,m)=>{const v=I*(S-.5),p=M*m,k=s*d(v)*d(p),z=t*r(v);this.vertex(o+k*y-z*g,n+z*y+k*g,c+a*d(v)*r(p),h.map(j=>j*(u+(1-u)*S)))})}tube(o,n,c,s=7,t=8,a=0){const f=new w.CatmullRomCurve3(o.map(y=>O(...y)));let l,i,x,u,h;this.grid(t,s,(y,g,S,m)=>{if(!m){l=f.getPoint(y);const k=f.getTangent(y);i=O(0,0,1).cross(k),i.lengthSq()<1e-4&&(i=O(1,0,0)),i.normalize(),x=k.clone().cross(i),u=typeof n=="function"?n(y):n,h=typeof c=="function"?c(y):c}const v=d(g*M)*u,p=r(g*M)*u;this.vertex(l.x+i.x*v+x.x*p,l.y+i.y*v+x.y*p,l.z+i.z*v+x.z*p,h,a*y)})}build(){const o=new w.BufferGeometry;return o.setAttribute("position",new w.Float32BufferAttribute(this.p,3)),o.setAttribute("paint",new w.Float32BufferAttribute(this.c,3)),o.setAttribute("sway",new w.Float32BufferAttribute(this.a,1)),o.setIndex(this.f),o.computeVertexNormals(),o}}const me=`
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
    float caustic(vec2 p,float time){
      p+=.27*vec2(sin(p.y*2.2+time),cos(p.x*1.5-.8*time));
      float a=noise2(p+time*.28);
      float b=noise2(p*1.35+vec2(-time*.1,time*.21)+41.5);
      float d=abs(a-b);
      return .48*exp(-16.*d)+.52*exp(-60.*d);
    }
  `,Ce=R(new w.PlaneGeometry(2,2),se(`
    varying vec2 px;
    void main(){
      px=vec2(uv.x*1280.,(1.-uv.y)*720.);
      gl_Position=vec4(uv*2.-1.,.99999,1.);
    }`,`
    varying vec2 px;
    uniform float t,travel;
    ${me}
    void main(){
      vec2 p=px;
      vec3 c;
      if(p.y<213.){
        float f=clamp(p.y/191.,0.,1.);
        c=mix(vec3(.075,.52,.91),vec3(.32,.86,1.),f);
        c=mix(c,vec3(1.,.945,.752),pow(f,4.));
        vec2 cloud=vec2((p.x+travel*.013)/112.,p.y/40.);
        float mist=billow(cloud+vec2(t*.019,0.));
        c=mix(c,vec3(1.,.99,.923),smoothstep(.52,.80,mist)*(.18+.6*f));
        vec2 sun=p-vec2(823.,101.);
        float d=length(sun);
        c+=vec3(.64,.33,.035)*exp(-d*.012)+vec3(.39,.19,.09)*exp(-d*.025);
        c=mix(c,vec3(1.,1.,.91),1.-smoothstep(32.3,34.,d));
      }else{
        float h=max(0.,(p.y-240.)/480.);
        float x=p.x+travel*.072;
        float w=.5+.5*sin(x*.009+h*3.);
        float ray=(p.x-835.)/(1.+h*.81)+travel*.037;
        float a=noise2(vec2(ray*.019+sin(t*.36)*.4,t*.14));
        float b=noise2(vec2(ray*.061-t*.22,t*.2));
        float q=noise2(vec2(ray*.0053,t*.128));
        float light=pow(a*.42+b*.19+q*.39,2.4);
        c=mix(vec3(.025,.68,.77),vec3(.008,.369,.68),smoothstep(0.,.58,h));
        c=mix(c,vec3(.016,.090,.308),smoothstep(.39,1.,h));
        c+=vec3(.012,.097,.116)*(w-.4);
        c+=vec3(.365,.77,.72)*light*(1.-smoothstep(.23,1.12,h));
        c+=vec3(.073,.11,.075)*exp(-abs(ray)*.0045)*(1.-h);
        vec2 uv=vec2(x*.017,3.9*log(.027+h));
        c+=vec3(.35,.51,.43)*caustic(uv,t*.65)*exp(-13.*h);
        c+=vec3(.08,.18,.11)*exp(-18.*h)*billow(uv*.55);
        c+=vec3(.03,.075,.12)*billow(vec2(x*.006,p.y*.021)+t*.024);
      }
      gl_FragColor=vec4(c,1.);
    }`,{},{depthWrite:!1,depthTest:!1}));Ce.frustumCulled=!1,Ce.renderOrder=-10;const Ke=`
    uniform float t,travel;
    attribute vec3 paint;
    attribute float sway;
    varying vec3 vN,vCol,vPos,vLocal;
    void main(){
      vec3 p=position;
      vec3 n=normal;
      DEFORM
      vec4 vp=modelViewMatrix*vec4(p,1.);
      vPos=vp.xyz;vLocal=position;vN=normalMatrix*n;vCol=paint;
      gl_Position=projectionMatrix*vp;
    }`,Qe=`
    varying vec3 vN,vCol,vPos,vLocal;
    uniform float t,travel;
    ${me}
    void main(){
      vec3 V=normalize(-vPos);
      vec3 N=normalize(vN);
      if(dot(N,V)<0.)N=-N;
      vec3 L=normalize(vec3(.39,.85,.34));
      vec3 H=normalize(L+V);
      float sun=max(0.,dot(N,L));
      float rim=pow(1.-max(dot(N,V),0.),2.5);
      float spec=max(dot(H,N),0.);
      vec2 screen=vec2(640.,162.)+vec2(vPos.x,-vPos.y)*1420./(-vPos.z);
      vec3 c=vCol;
      SHADE
      gl_FragColor=vec4(c,1.);
    }`;function $(e,o="",n={}){return se(Ke.replace("DEFORM",o),Qe.replace("SHADE",e),n)}const Te=$(`
    float detail=billow(vLocal.xy*.078+vLocal.zz*.041);
    c*=vec3(.61,.76,.85)+vec3(.65,.53,.32)*sun;
    c*=.82+.34*detail;
    c+=vec3(.1,.16,.09)*rim;
    c=mix(c,vec3(.50,.83,.87),smoothstep(2800.,7000.,-vPos.z)*.64);
  `),et=$(`
    c*=.92+.11*sun;
    c+=vec3(.025,.023,.02)*billow(vLocal.xy*.09);
    c=mix(c,vec3(.96,.975,1.),.18+rim*.3);
  `),tt=$(`
    float wet=caustic(vLocal.xy*.035+vLocal.zz*.018,t*.64);
    c*=vec3(.44,.49,.72)+vec3(.79,.84,.62)*sun+vec3(.10,.12,.055)*N.y;
    c+=vec3(.134,.32,.35)*wet*(.44+.56*sun)+vec3(.25,.34,.32)*pow(spec,14.)*.37;
    c+=vec3(.032,.12,.146)*rim;
    c=mix(c,vec3(.025,.43,.64),smoothstep(1430.,2550.,-vPos.z)*.87);
    c*=1.-.39*smoothstep(647.,735.,screen.y);
  `,`
    p.x+=sway*sin(position.y*.036+position.x*.028+t*1.56);
    p.z+=sway*.38*cos(position.x*.036+t*1.8);
  `),Se=[];function Ae(e,o,n,c,s,t=1){B(e,o,n,c,t),Se.push({o:e,x:o,y:n,z:c,speed:s,scale:t})}function ie(e,o,n,c,s,t,a=!1){const f=new X,l=He(t);function i(x,u,h,y){const g=(l()-.5)*h*.42,S=l()*6;f.grid(10,35,(m,v)=>{const p=v*M,k=r(p*6+S)*.072+d(p*13-S)*.047+r(p*3+S)*.13,z=de(1-m,.34)*(.93+.05*d(m*6)+k*(.57+.4*m)+.043*d(p*7-m*4)),j=x+g*m+h*z*d(p),_=y*(m+.024*r(p*5+m*7)*r(I*m))-8,q=u+h*.62*z*r(p),V=le((m-.55+k*1.2+.17*r(9*p))*5,0,1),D=L(L(P(2190455),P(8164993),m),L(P(1341014),P(11786579),m),V);f.vertex(j,_,q,D)});for(let m=0;m<19;m++){const v=M*l(),p=.7+.26*l(),k=de(1-p,.34)*.9,z=(.03+.08*l())*h;f.ball(x+g*p+h*k*d(v),y*p-6,u+h*.59*k*r(v),z,z*.94,z,l()<.48?8632891:4822081,5,3)}}i(-c*.23,-c*.19,c*.49,s*.75),i(c*.17,-c*.3,c*.48,s),i(c*.49,-c*.02,c*.33,s*.5),f.ball(0,-3,4,c,24,c*.5,16771504,25,7),f.ball(0,-3,6,c*.82,22,c*.31,4431954,20,6);for(let x=0;x<49;x++){const u=M*l(),h=c*(.03+.064*l());f.ball(.78*c*d(u),10,c*.275*r(u),h,h*.75,h*.83,[1603146,5876539,9488694][x%3],6,4)}if(a)for(let x=0;x<6;x++){const u=c*(.12+x*.119)*(e>640?-1:1),h=7,y=c*.32,g=38+l()*56,S=(l()-.37)*g*.68*(e>640?-1:1);f.tube([[u,h,y],[u+S*.24,g*.56,y],[u+S,g,y]],m=>3.6-2.22*m,m=>L(P(5584690),P(12549954),m),6,6);for(let m=0;m<10;m++){const v=m*2.4,p=g*(.38+l()*.27),k=.47+l()*.36,z=l()*.74-.5;f.grid(8,2,(j,_,q)=>{const V=p*j,D=(_-.5)*p*.37*de(r(I*j),.58)*(q%2?.76:1),U=L(P(544579),P(m%2?9227313:4828987),.27+j*.63);f.vertex(u+S+V*d(v)-D*r(v),g+p*(r(I*j)*k*.64+z*j)-Y(D)*.52,y+V*r(v)+D*d(v),U)},!1)}}Ae(R(f.build(),Te),e,o,n,a?.015:.007)}ie(364,181,-5080,173,78,16),ie(1021,180,-5360,194,94,88),ie(53,205,-1490,214,146,65,!0),ie(1255,205,-1370,201,143,11,!0);const he=new X;for(const[e,o,n]of[[166,91,117],[369,128,98],[510,117,91],[685,138,61],[970,110,103],[1158,73,138]]){for(let c=0;c<15;c++){const s=b(-1,1),t=n*b(.11,.3)*(1-.5*Y(s));he.ball(e+s*n,162-o+b(0,24)*(1-Y(s)),b(-6,9),t*1.55,t*.88,t,16777206,7,5,0,.78)}he.ball(e,162-o-7,0,n*1.17,9,23,16776170,18,6,0,.86)}Ae(R(he.build(),et),0,162,-8200,.006);const ot=`
    float swell(float x,float t){
      return 3.8*sin(x*.025+t*2.5)+2.1*cos(x*.051+t*3.13)+3.2*sin(x*.011-t*1.6)+.9*cos(x*.092+t*3.8);
    }`;function Me(e){const o=R(new w.PlaneGeometry(2,2,210,e?1:15),se(`
      uniform float t,travel;
      varying vec2 path;
      ${ot}
      void main(){
        float x=uv.x*1290.-5.;
        float v=uv.y;
        float wave=swell(x+travel*.34,t);
        float y=${e?"240.+wave+mix(11.,-3.,v)":"mix(240.+wave,172.,v)+sin(v*94.+x*.037+t*1.96)*1.4*sin(v*3.14159)"};
        float z=${e?"68.":"-9.-6750.*v/(5.7-4.7*v)"};
        float k=1.-z/1420.;
        path=vec2(x,v);
        gl_Position=projectionMatrix*viewMatrix*vec4(640.+(x-640.)*k,558.+(162.-y)*k,z,1.);
      }`,`
      varying vec2 path;
      uniform float t,travel;
      ${me}
      void main(){
        float v=path.y,x=path.x;
        ${e?`
          float w=billow(vec2((x+travel*.42)*.046,v*.8+t*.83));
          vec3 c=mix(vec3(.017,.63,.71),vec3(.37,1.,.9),smoothstep(.16,.82,v));
          c=mix(c,vec3(1.,1.,.95),smoothstep(.85,1.08,v+.39*w));
          float a=smoothstep(.0,.43,v+.29*w-.11);
          gl_FragColor=vec4(c,a);
        `:`
          vec2 p=vec2((x+travel*.35)*.031,44.*log(1.25-v)+t*1.35);
          float rough=billow(p);
          float n=noise2(p*1.8+rough*1.6);
          float shine=pow(1.-min(1.,abs(x-823.)/330.),3.);
          float edge=smoothstep(.52,.89,n*.5+.55*rough+shine*.23);
          vec3 c=mix(vec3(.028,.83,.79),vec3(.033,.45,.78),v);
          c+=vec3(.26,.25,.17)*(rough-.46)*2.;
          c=mix(c,vec3(.41,.93,.97),smoothstep(.7,1.,v)*.63);
          c+=vec3(.91,.83,.54)*(shine*(.34+.36*rough)+edge);
          c+=.4*smoothstep(.71,.8,n)*smoothstep(.56,.72,rough);
          gl_FragColor=vec4(c,1.);
        `}
      }`,{},e?{transparent:!0,depthWrite:!1}:{}));o.frustumCulled=!1,e&&(o.renderOrder=5)}Me(!1),Me(!0);const ct=[[1402570,2153980,7929842,412048],[14427760,16742030,16763542,9511263],[6699724,10983167,16767743,4335003]],Le=`
    float ca=caustic(vLocal.xy*.064+vLocal.z*.034,t*.96);
    float wet=smoothstep(226.,251.,screen.y);
    vec3 R=reflect(-V,N);
    float sky=smoothstep(.47,.66,R.y);
    c*=vec3(.63,.69,.87)+vec3(.47,.4,.30)*sun+.085*N.y;
    c+=vec3(.07,.1,.095)*sky;
    c+=vec3(.7,.89,.96)*(.5*pow(spec,35.)+.6*pow(spec,124.));
    c+=vec3(.45,.93,.94)*rim*(.41+.4*max(N.y,0.));
    c+=vec3(.28,.51,.47)*ca*wet*max(.0,N.y+.19);
    c+=vec3(.07,.09,.09)*max(.0,-N.y);
  `,st=`
    float w=smoothstep(5.,96.,-position.x);
    float phase=t*8.6+position.x*.041+offset;
    float bend=amplitude*w;
    p.y+=bend*sin(phase)-w*.39*position.z;
    p.z+=bend*.31*cos(phase);
    p.y+=sway*sin(phase+.5);
    n.x+=bend*(.017*sin(phase)-.04*cos(phase))*normal.y;
  `;function nt(e){const[o,n,c,s]=ct[e].map(P),t=new X,a=new X,f=P(16775398),l=[[-83,-5,1,2],[-74,-5,5.6,4.6],[-59,-3,7.4,6.1],[-42,.2,10.6,8.9],[-23,3,16.2,14],[-3,4,21.3,19],[18,4,24.7,22.2],[33,4.6,25.3,23.1],[44,5.3,23.1,21.9],[52,5.2,19.3,18.8],[58,3.1,13.1,15.3],[61,1.5,9.6,13.5],[65,1.4,7.7,12],[76,2.5,6.4,9.1],[82,4,5.2,6.6],[85,4.5,3.6,4.2],[86.5,4.6,.12,.1]];function i(v,p){const k=v*(p.length-1),z=Math.floor(k),j=k-z,_=p[oe(0,z-1)],q=p[z],V=p[ze(z+1,p.length-1)],D=p[ze(z+2,p.length-1)];return _.map((U,E)=>.5*(2*q[E]+(-U+V[E])*j+(2*U-5*q[E]+4*V[E]-D[E])*j*j+(-U+3*q[E]-3*V[E]+D[E])*j*j*j))}function x(v){return-1.6+d((v+27)*.061)*2.35+oe(0,v-62)*.237}function u(v){const[p,k,z,j]=i(v,l);return{x:p,y:k,h:z,w:j}}t.grid(60,32,(v,p)=>{const{x:k,y:z,h:j,w:_}=u(v),q=p*M,V=z+j*d(q),D=_*r(q);let U=L(o,n,le(.09+.94*(1-Y(d(q)-.19)*1.35),0,1));U=L(U,c,.23*oe(0,d(q))+.12);const E=x(k);V<E?U=L(P(9756662),f,le((E-V)*.28+.25,0,1)):V-E<1.7&&(U=L(n,c,.41)),t.vertex(k,V,D,U)});function h(v,p,k,z,j=0){t.grid(11,10,(_,q)=>{const[V,D,U,E,ht]=i(_,v),we=q*M,$e=r(we)*ht;let ke=L(k,z,_);ke=L(ke,c,oe(0,d(we))**5*.38),t.vertex(V+E*d(we),D+(p?0:$e),U+(p?$e:0),ke,j*_)})}h([[0,17,0,21,5.2],[-4,25,0,13.7,4.3],[-10,34,0,8.1,2.8],[-20,42,0,4,1.4],[-27,45,0,.1,.1]],!0,n,o);for(const v of[-1,1]){h([[-75,-4,0,10,4.2],[-82,-4.1,v*10,14,3.8],[-86,-4.8,v*21,12.9,2.9],[-92,-3,v*30,7.4,1.8],[-101,1,v*37,.15,.1]],!1,n,o),h([[11,-2,v*13,13,6],[5,-6,v*22,12.5,5.6],[-5,-11,v*29,11.5,4.2],[-17,-16,v*36,7,2.7],[-29,-18,v*38,.16,.16]],!1,n,s,3.1);const p=(z,j,_,q)=>t.ball(z,j,v*_,q,q*.74,q*.41,c,6,4);p(-4,12,17.9,2.5),p(-13,10.8,15.2,1.65),p(-20,9.6,13.35,.95),p(2,15.6,17.7,1.3),p(-8,16.5,13.73,1.1);const k=[];for(let z=0;z<=16;z++){const{x:j,y:_,h:q,w:V}=u(.51+.487*z/16),D=x(j)+4.1*oe(0,1-z/3)**2+.38;k.push([j,D,v*(.31+V*We(oe(.01,1-((D-_)/q)**2)))])}t.tube(k,z=>.25+.74*de(r(I*(.12+z*.84)),.48),1585752,7,23),t.ball(...k[0],1.47,1.32,1.4,1323873),t.ball(27,1,v*22.9,4.7,1.94,1.05,e===1?16730475:16750733,10,6),a.ball(40,10.1,v*21.5,7.6,8.65,3.5,16383994,16,10,-.06),a.ball(40.85,10.7,v*23.25,6.7,7.76,3.55,265515,18,12,-.08),a.ball(41,8.9,v*24.7,5.23,5.4,2.51,e===1?7349340:546702,16,8),a.ball(41.3,11.2,v*25,4.95,5.76,2.85,200228,16,9),a.ball(43.1,14,v*27.36,2.39,2.16,1.1,16777215,10,6),a.ball(38.7,8.3,v*27.3,1.12,1.1,.63,13369343,8,5)}const y=je(),g={offset:{value:e*2.4},amplitude:{value:17}},S=$(Le,st,g);S.vertexShader=`uniform float offset, amplitude;
`+S.vertexShader,R(t.build(),S,y);const m=R(a.build(),$("c+=vec3(.072,.105,.185)*rim;"),y);return{obj:y,motion:g,eye:m}}const Ne=[0,1,2].map(nt);function qe(e,o,n,c,s,t,a=1,f=!1,l=!1){const{obj:i,motion:x,eye:u}=Ne[e];B(i,o,n,21-e*44,t),i.lookAt(G.position),i.rotateZ(-c),i.rotateX(.24+.088*r(s*3.05+e*3.2)),i.scale.x*=a,i.visible=!0,x.amplitude.value=f?23:15;const h=l?.36:le(Y((s+.59*e)%4.3-3.65)*16,.08,1);u.scale.y=h,u.position.y=10*(1-h)}const Ve=P(16762195),be=$(`
    float shine=pow(spec,13.)*.54+pow(spec,73.);
    float sky=smoothstep(.25,.46,reflect(-V,N).y);
    c*=.65+.39*sun;
    c+=vec3(.3,.34,.28)*sky+vec3(1.,1.,.91)*shine;
    c+=vec3(.87,.94,.88)*rim*.78;
  `);function re(e,o,n,c,s=0,t=0,a=1,f=56,l=10){e.grid(f,l,(i,x)=>{const u=ue(t,a,i)*M,h=x*M,y=o+d(h)*n;e.vertex(d(u)*y,r(u)*y,s+n*r(h),typeof c=="function"?c(i,x,h):c)})}function at(e){const o=new X,n=P(e?16720489:59135),c=P(e?10164057:25522);re(o,45,6.7,(s,t,a)=>L(c,n,.24+.76*Y(r(a))),0,0,1,51,10),re(o,45,1.48,16776161,6.41,0,1,46,5);for(let s=0;s<4;s++){const t=s*.25;re(o,45,7.35,Ve,0,t-.018,t+.018,4);const a=45*d(t*M),f=45*r(t*M);o.ball(a,f,7.1,5.1,5.1,3.85,16773288,8,5),o.ball(a,f,9.3,3.54,3.54,3.29,n,7,4)}return o.build()}const Fe=[0,1].map(e=>{const o=at(e),n=new X,c=e?16745389:6683903;for(const t of[-1,1])n.tube([[-5,t*10,0],[4,0,0]],3.35,c,8,1),n.ball(-5,t*10,0,3.37,3.37,3.37,c);n.ball(4,0,0,3.4,3.4,3.4,c);const s=n.build();return Array.from({length:5},()=>{const t=je(),a=R(o,be,t),f=R(s,be,t);return{obj:t,ring:a,mark:f}})}),Ge=[];function _e(e,o,n,c,s,t,a=tt){const f=R(e,a);B(f,o,n,c),Ge.push({o:f,x:o,y:n,z:c,rate:s,period:t})}function xe(e,o,n,c,s,t,a,f=9){const l=b(0,6.28);e.grid(5,f,(i,x)=>{const u=x*M,h=(i-.5)*I,y=s*d(h)*(.95+.13*r(4*u+l)+.11*d(3*u+l+i*3)),g=L(P(398912),P(a),i**1.2);e.vertex(o+y*d(u),n+t*r(h)+r(3*u+i*3)*t*.14*d(h),c+y*r(u)*.64,g)})}function ve(e,o,n,c,s,t,a,f,l=6){const i=b(0,M);e.grid(l,2,(x,u)=>{const h=r(x*I)**.67,y=r(x*6.2+i)*h*s*.095;e.vertex(o+t*x+y+(u-.5)*a*h,n+s*x,c+h*r(i+x*3)*a*.46+Y(u-.5)*a*.47,L(P(337737),P(f),(.28+.72*x)*(u===.5?1:.83)),x*x*s*.14)},!1)}function De(e,o,n,c,s,t,a,f=3){const l=P(t),i=P(a);function x(u,h,y,g,S,m,v){const p=u+g*r(S),k=h+g*d(S),z=y+b(-.2,.2)*g;e.tube([[u,h,y],[u+(p-u)*.61,h+(k-h)*.49,y],[p,k,z]],j=>m*(1-j*(v?.34:.59)),j=>L(l,i,(j*.76+3-v)*.24),5,3),v?(x(p,k,z,g*b(.76,.98),S*.61+b(.22,.72),m*.69,v-1),x(p,k,z,g*b(.75,.88),S*.57-b(.24,.73),m*.75,v-1)):e.ball(p,k,z,m*.68,m*.85,m*.68,a,4,3)}for(let u=0;u<f;u++)x(o+b(-8,8),n,c+b(-5,5),s*b(.26,.39),u*.81-(f-1)*.405,s*.068,3)}function ft(e,o,n,c,s,t){for(let a=0;a<6;a++){const f=o+(a-2.5)*10,l=c+b(-9,11),i=b(-.36,.36),x=s*b(.38,1),u=x*b(.17,.24)+2.1,h=[[0,.8,0],[.52,.74,.34],[.88,1,.72],[1,1,1],[1,.68,1],[.87,.63,-.46],[.58,.52,-.88],[.52,0,-.98]];e.grid(7,9,(y,g,S)=>{const[m,v,p]=h[S],k=g*M;let z=p>=0?L(P(t),P(16768406),p**3):L(P(t),P(1640502),-p);e.vertex(f+u*v*d(k)+i*m*x,n+x*m-u*v*d(k)*i+.95*d(3*k),l+u*v*r(k),z,m*1.1)})}}function lt(e,o,n,c,s){for(let t=0;t<6;t++){const a=b(15,31),f=b(0,6),l=o+r(t*2.5)*14;e.grid(4,12,(i,x)=>{const u=x*M,h=a*r(i*I*.67)*(1+.11*r(5*u+f)),y=L(P(s),P(16772512),i===.75?.82:.11);e.vertex(l+h*d(u),n+t*6+6*i+r(4*u+f)*i*2.2,c+h*r(u),y)})}}const Re=$(`
    float h=smoothstep(328.,725.,screen.y);
    vec3 water=mix(vec3(.018,.59,.76),vec3(.022,.113,.337),h);
    c=c*(.52+sun*.66);
    c=mix(c,water,.59+rim*.18);
    c+=vec3(.034,.13,.13)*caustic(vLocal.xy*.018,t*.41);
  `,"p.x+=sway*sin(t*1.64+p.x*.02);");for(let e=0;e<6;e++){const o=new X,n=e*375-160;for(let c=-2;c<=2;c++){const s=c*93,t=b(81,179)+72*d(1.8*e+.9*c);xe(o,s,4,-53,137,t,1139089,10),xe(o,s+52,1,31,127,t*.68,1200775,8);for(let a=-3;a<4;a++)ve(o,s+a*6,t-20,0,b(19,61),a*7,b(7,16),2271403,4)}if(e%2===0){const c=e===0?-12:20;o.grid(19,9,(s,t)=>{const a=s*I,f=t*M,l=37+11*d(5*a)+7*r(13*a+3*f),i=166+l*d(f);o.vertex(c+d(a)*i,43+r(a)*i+32*r(2*a),l*r(f)+12,1205392)});for(let s=0;s<26;s++){const t=b(.5,2.6);ve(o,c+190*d(t),43+182*r(t)+32*r(2*t),45,b(18,64),b(-24,25),12,1745565)}}_e(o.build(),n,693,-1290,.2,2250,Re)}for(let e=0;e<6;e++){const o=new X,n=e*322-153,c=[3374746,1205632,1408131,5343138];for(let t=-2;t<=2;t++){const a=t*74,f=44+19*r((e*4+t)*1.11)+b(-6,10);xe(o,a,-14,-16,87,f+35,c[(t+e+4)%4],10),xe(o,a+29,-3,39,54,f*.9,c[(t+e+5)%4],8);for(let l=-3;l<4;l++){const i=b(17,74);ve(o,a+l*4,f-2,-5,i,l*12,b(9,24),l%2?3268e3:1879736)}for(let l=0;l<3;l++)o.ball(a+b(-24,35),8+b(0,24),60,b(9,19),b(7,12),8,c[(e+l)%4],6,4)}De(o,-104+16*d(e*2.6),26,28,83+23*r(e*7),e%2?12917360:15152451,e%2?16750489:16760955),ft(o,1+15*r(e*1.12),21,43,67+13*d(e*3.3),e%2?8663743:13721910),lt(o,106+16*r(e*3.74),24+12*r(e*6.51),32,e%2?16742693:12403405);const s=r(e*3.73)*40+69;e%3!==2&&De(o,s,25,67,40+13*r(e*3.1),8069005,16750317,2);for(let t=0;t<12;t++){const a=t*2.39,f=s+d(a)*34;o.ball(f,9+9*r(a),71,4+F()*5,5+F()*6,7,t%3?14176360:16751944,6,4)}for(let t=0;t<28;t++){const a=b(-164,164);ve(o,a,-14,74,b(23,69),b(-43,43),b(11,23),t%2?1659772:1075569)}_e(o.build(),n,723,-211,.69,1932)}const ye=[];for(let e=0;e<3;e++){const o=new X;for(let c=0;c<11;c++){const s=c*23+b(-18,18),t=b(-37,37),a=b(-40,40),f=b(5.2,12.3),l=e%2?6871777:1340053;o.ball(s,t,a,f,f*.43,f*.26,l,6,4),o.grid(2,4,(i,x)=>{o.vertex(s+f*(.65+.95*i),t+i*d(x*M)*f*.58,a+r(x*M)*f*.12,l,i*4)})}const n=R(o.build(),Re);ye.push(n)}const ne=new w.InstancedBufferGeometry,Ee=new w.PlaneGeometry(2,2);ne.setIndex(Ee.index),ne.setAttribute("position",Ee.attributes.position);const ge=(e,o)=>{const n=new w.InstancedBufferAttribute(new Float32Array(1600*o),o);return n.setUsage(w.DynamicDrawUsage),ne.setAttribute(e,n),n},Ie=ge("centerSize",4),Oe=ge("pigment",4),Ue=ge("kind",3),Xe=R(ne,se(`
    attribute vec4 centerSize,pigment;
    attribute vec3 kind;
    varying vec2 uvp;
    varying vec4 tone;
    varying float type;
    void main(){
      float a=kind.y;
      vec2 xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*centerSize.zw);
      vec2 p=centerSize.xy+xy;
      vec4 clip=projectionMatrix*vec4(0.,0.,kind.z-1420.,1.);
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
    }`,{},{transparent:!0,depthWrite:!1}));Xe.frustumCulled=!1,Xe.renderOrder=6;let ee=0;function N(e,o,n,c,s,t,a=1,f=0,l=90){ee>=1600||a<.008||c<=0||s<=0||o<-c-s||o>1280+c+s||n>720+c+s||n<-c-s||(Ie.setXYZW(ee,o,n,c,s),Oe.setXYZW(ee,(t>>16)/255,(t>>8&255)/255,(t&255)/255,a),Ue.setXYZ(ee++,e,f,l))}const te=[5832703,16743598];function Be(e,o,n,c,s,t,a=1){for(let f=0;f<t;f++){const l=n*2.1+f*M/t,i=(6.1+4*r(n*6.2+f*4.7))*a;N(2,e+d(l)*s,o+r(l)*s*.64,i,i*1.43,f%3?c:16777215,a,.21*r(l))}}const Ye=Array.from({length:298},()=>[b(0,1460),b(0,423),b(.1,1),b(0,6)]);function it(e,o){for(let n=0;n<Ye.length;n++){const[c,s,t,a]=Ye[n],f=n%6===0,l=(c+1460-e.scroll*(.19+.58*t)%1460)%1460-80+r(a+o*1.6)*7,i=675-(s+o*(f?24:7)*t)%420,x=f?1.2+3.8*t:.55+t*1.76;N(f?1:3,l,i,x,x,13172735,(f?.23:.08)+t*.28,0,-120)}for(let n=0;n<26;n++){const c=(n*293+1330-e.scroll*.47%1330)%1330-25,s=195+r(n*7.6)*17,t=4.4+4.35*r(o*5+n*2.74);N(2,c,s,t*.94,t*1.45,16777172,.94)}}function rt(e,o,n,c){const s=o.trail.length,t=o.kick||o.phase;for(let a=0;a<s;a++){const f=o.trail[a],l=o.trail[ze(a+1,s-1)],i=(a+1)/s,x=Math.atan2(l[1]-f[1],l[0]-f[0]),u=a===s-1?o.angle:x,h=f[0]-e.scroll-d(u)*70,y=f[1]-r(u)*70;if(y<ce+3)continue;const g=t?24:13,S=(t?33:17)*(1.35-.67*i);for(const m of[-1,1]){const v=S*r(a*7.63+c*4.6+m),p=(1.4+2*Y(d(a*2.64+m)))*(t?1.44:1);N(1,h+m*a*.41,y+v,p,p,13631487,.32+.6*i,0,-45),N(4,h,y+m*S*.47,g,t?5.5:2.4,te[n],i*(t?.64:.35),u,-54)}N(0,h,y,g*1.9,g*1.6,te[n],i*.31,0,-51)}}const xt=[0,1].map(()=>{const e=se(`
      uniform float age;
      varying vec2 q;
      void main(){
        float a=uv.x*6.283185, u=uv.y;
        float finger=.39+.28*pow(.5+.5*sin(a*9.+age*2.),1.7)+.17*sin(a*5.+.7)+.069*cos(17.*a);
        float height=sin(3.14159*pow(age,.65))*98.;
        float radius=13.+age*61.+u*u*60.*finger;
        vec3 p=vec3(radius*cos(a),u*height*finger-8.,radius*sin(a)*.39);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        q=uv;
      }`,`
      uniform float age;
      varying vec2 q;
      void main(){
        float crest=smoothstep(.47,.94,q.y);
        vec3 c=mix(vec3(.15,.84,.93),vec3(.97,1.,1.),crest);
        c+=vec3(.23,.11,.1)*sin(q.x*115.+q.y);
        gl_FragColor=vec4(c,(.56+.43*crest)*(1.-age*age));
      }`,{age:{value:0}},{transparent:!0,depthWrite:!1,forceSinglePass:!0}),o=R(new w.PlaneGeometry(1,1,82,6),e);return o.frustumCulled=!1,o.renderOrder=4,o});function vt(e,o,n,c){const s=xt[n];if(s.visible=o.splash>0,!s.visible)return;const t=o.sx-e.scroll,a=1-o.splash/.74;B(s,t,ce,-37),s.material.uniforms.age.value=a;for(let f=0;f<94;f++){const l=.5+.49*r(411.9*f+n),i=f%2?1:-1,x=(.22+.76*Y(d(2.72*f)))*i*177,u=245+l*272,h=t+x*a,y=ce-a*u+a*a*570+4,g=(1.4+3.67*Y(r(f*3.8)))*(1-.67*a);y<ce+6?N(3,h,y,g*.73,g*1.58,f%3?9500159:16777215,1-a*.63,Math.atan2(x,u-a*1140),f%4?-42:97):N(1,h,ce+5+r(f*12)*14+g*6,g,g,15400959,(1-a)*.82)}for(let f=0;f<38;f++){const l=f*3.51,i=(31+110*a)*d(l);N(3,t+i,ce+r(l)*6+r(c*14+f)*4,8+7*d(f),2+2*r(f*8),15400959,1-a*a)}}const H=new X;H.grid(13,32,(e,o)=>{const n=o*M,c=r(e*I*.546)*(29+1.85*d(n*8)*e),s=29*d(e*I*.546)+3*d(n*8)*e**3,t=L(P(16749267),P(10820012),e);H.vertex(c*d(n),s,c*r(n),e>.91?16751551:t)});for(let e=0;e<9;e++){const o=M*e/9,n=d(o)*21,c=r(o)*20;H.tube([[n,0,c],[n+4,-11,c],[n-3,-24,c],[n+2,-32-r(e)*6,c]],s=>3.4-2.4*s,s=>L(P(13512893),P(16760980),s),6,10,6),H.ball(n*.79,18,c*.79,3.7,3.25,3.7,16765924,6,4)}for(const e of[-1,1])H.ball(e*9,5,27,3.2,4.5,2.1,2756667),H.tube([[5*e,8,27],[10*e,11,25],[15*e,15,20]],1.9,3151934,6,4);H.tube([[-4,-2,29],[0,1.1,30],[4,-2,29]],1.35,3212610,6,4);const pt=H.build(),ut=$(Le,"p.x+=sway*sin(t*5.+p.y*.22+p.z*.13);p.z+=sway*cos(t*4.+p.y*.2+p.x*.3);"),Ze=Array.from({length:5},()=>R(pt,ut)),W=new X;re(W,69,4.2,Ve);for(let e=0;e<12;e++)W.ball(d(e*M/12)*69,r(e*M/12)*69,3,5,5,5,e%2?16749158:16776144);for(const e of[-1,1])for(let o=-3;o<=3;o++){const n=o*17,c=We(4225-n*n);W.tube([[(n-c)*.707,(n+c)*e*.707,-16],[n*.707,n*e*.707,-42],[(n+c)*.707,(n-c)*e*.707,-16]],1.13,15979927,5,3)}W.tube([[-9,-59,18],[-8,-47,18],[0,-42,18],[8,-47,18],[9,-59,18]],3.3,16772531,8,18),W.ball(0,-65,19,18,15,7,16758072,15,9),W.ball(0,-62,26,4.1,4.1,2,6700102),W.tube([[0,-62,27],[0,-70,27]],2,6700102,6,2);const pe=R(W.build(),be);function dt(e,o){if(Ne[2].obj.visible=pe.visible=!1,!e.arrivals&&!e.release)return;const n=e.release?1-e.release/1.74:0,c=1016+400*(1-e.arrivals)**3+n*n*452,s=411+r(o*3)*9-r(n*I)*98;if(qe(2,c,s,n===0?-.11:-.49*d(n*I),o,.654,n===0?-1:1,!0,!1),n===0)pe.visible=!0,B(pe,c,s,-102),pe.lookAt(G.position),N(5,c,s,69,69,16774087,.81,0,61),N(0,c,s,135,135,16768612,.74,0,-165),Be(c,s,o,16773027,84,7);else{for(let t=0;t<34;t++){const a=t*2.4+o*.13,f=65+(150+r(t*14.2)*58)*n;N(2,1016+d(a)*f,411+r(a)*f,11*(1-n),15*(1-n),t%2?16770199:16777215,1-n,a*.4)}N(0,c,s,118,118,16773045,.47,0,-168)}}function mt(e,o,n){const c=T.value=o.time??e.t;C.value=e.scroll;for(const{o:s,x:t,y:a,z:f,speed:l,scale:i}of Se)B(s,t-e.scroll*l,a,f,i);for(const{o:s,x:t,y:a,z:f,rate:l,period:i}of Ge){const x=(t+335-e.scroll*l%i+i)%i-335;B(s,x,a,f)}for(let s=0;s<ye.length;s++){const t=((s*681+956-e.scroll*.26-c*42)%1990+1990)%1990-302;B(ye[s],t,364+81*s+r(c*1.15+s)*21,-840)}ee=0,it(e,c),dt(e,c);for(let s=0;s<Ze.length;s++){const t=e.jellies[s],a=Ze[s];if(a.visible=!!t,!t)continue;const f=t.y+r(t.phase+e.t*2.7)*41,l=r(c*5+t.phase)*.073;B(a,t.x,f,-23),a.lookAt(G.position),a.scale.x*=1+l,a.scale.y*=1-l,N(0,t.x,f,83,84,16731642,.61,0,-65)}for(let s=0;s<2;s++){const t=e.p[s],a=t.rings>=Je[e.saved];qe(s,t.x,t.y,t.angle,c,1.06,1,t.kick||t.phase,t.lit>.2),rt(e,t,s,c),vt(e,t,s,c);const f=t.lit>0||a;N(0,t.x,t.y,111,70,a?16767586:te[s],f||t.kick?.86:.23,t.angle,-94),f&&Be(t.x,t.y,c,16772511,81,8),t.sting&&N(0,t.x,t.y,133,105,16726388,.44+.42*r(e.t*33),0,84);for(let l=0;l<Fe[s].length;l++){const i=e.gates[l],{obj:x,ring:u,mark:h}=Fe[s][l];if(x.visible=!!i&&!i.got[s]&&!a&&!e.release,!i)continue;const y=i.x,g=i.y[s];if(i.pulse[s]){const m=1-i.pulse[s]/.48,v=47+64*m;N(5,y,g,v*(.65+.35*m),v,te[s],.85*(1-m));for(let p=0;p<18;p++){const k=p*2.4,z=39+m*(67+21*r(p*8.6));N(2,y+d(k)*z,g+r(k)*z,8*(1-m),12*(1-m),p%3?16775358:te[s],1-m,k+.41*c)}}if(!x.visible)continue;B(x,y,g,-68),x.lookAt(G.position);const S=.935+.08*d(c*2+l*3.1);u.rotation.set(.03,S,.085),h.position.x=2.1*r(c*4.2),N(0,y,g,76,90,te[s],s?.67:.55,0,-131);for(let m=0;m<3;m++){const v=c*1.8+m*M/3+s,p=8+3*r(v*3);N(2,y+d(S)*45*d(v),g+45*r(v),p,p*1.39,16776930,.97,.14)}}}ne.instanceCount=ee,Ie.needsUpdate=Oe.needsUpdate=Ue.needsUpdate=!0,A.render(Z,G),gt(n,e),o.cover||kt(n,e,o)}return{scene:Z,draw:mt}}function kt(w,A,Pe){w.save(),wt(w,A),w.lineCap="round",w.lineJoin="round";const Z="#042946ed",K="#ffe58b",Q=Je[le(A.saved-(A.release?1:0),0,4)];for(let C=0;C<2;C++){const F=A.p[C],b=F.y+(F.y<303?58:-61),O=F.x,L=fe[C];if(F.phase)continue;const P=A.solo&&C?48:39;ae(w,O-P*.5,b-12,P,24,Z,10),J(w,A.solo&&C?"CPU":"P"+(C+1),O,b,14,L),F.cool&&ae(w,O-15,b+9,30*(1-F.cool/.87),2.5,L,1)}ae(w,22,16,436,54,Z,17),J(w,"CALVES",69,43,15,"#abe9ed"),J(w,A.saved+" / 5",144,43,22,"#fff9d1"),bt(w,185,28,185,58,"#4792ac",1.4);for(let C=0;C<2;C++){const F=A.p[C],b=218+129*C;J(w,A.solo&&C?"CPU":"P"+(C+1),b,43,16,fe[C]);for(let O=0;O<Q;O++)yt(w,b+29+O*15,43,5.8,O<F.rings?fe[C]:"#12345a",O<F.rings?"#fff9de":fe[C],1.5)}ae(w,900,16,192,54,Z,17),J(w,"TIDE",948,43,16,"#abe9ed"),J(w,Math.ceil(A.life)+"s",1028,43,26,A.life<=15||A.penalty?"#ff8c91":"#fff9d1"),A.penalty&&J(w,"−1.25s",1028,91-17*(1-A.penalty),21,"#9a1d4f");let G="",T="#fff9d1";if(A.release)G=A.perfect?"Perfect leap!  +345":"Calf freed!  +245",T=K;else if(A.p.every(C=>C.rings>=Q)){const C=A.p.findIndex(F=>F.phase===2||F.phase===1);G=C!==-1&&!A.solo?"P"+(2-C)+"  •  Leap now!":Pe.local?"Leap together!    Shift  +  /":A.solo?"Leap with your partner!    Shift":"Leap together!    Shift",T=C!==-1&&!A.solo?fe[1-C]:K}else A.t<5?G="Swim through your color":A.jellies.length&&A.saved===1&&A.t<21&&(G="Dodge the jellies!");if(G){w.font="800 23px Outfit, sans-serif";const C=w.measureText(G).width+55;ae(w,640-C/2,647,C,51,Z,19),J(w,G,640,673,23,T)}w.restore()}export{Nt as createScene};
