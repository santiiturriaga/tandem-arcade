import{q as te,t as ee,p as De,T as Le}from"./navigation-CPwh--Bv.js";import{C as qe,D as Ce,E as L,F as de,T as pe,G as ge,H as Re,I as _e,J as ze,K as $e}from"./index-U95gZl1t.js";import{c as Ie,f as Ee,k as Xe}from"./froth-CeBNUdv7.js";import{g as Ye,c as Ne}from"./aerial_grass_rock_diff-DAACsoGx.js";import"./fittings-umWlGX2P.js";import"./preload-helper-fuI49dHP.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./groupRoom-mwT51spL.js";import"./audio-1DtSTJXz.js";import"./RoundedBoxGeometry-BEbPhDfj.js";import"./three.module-BWdmQDvW.js";import"./three.core-OUUqUR3o.js";const Oe=`
uniform float time,travel,level,peak,intensity;
varying vec3 world;
varying vec4 foamData;
varying vec2 chart;
float ease(float a,float b,float x){return smoothstep(a,b,x);}
vec2 cubic(vec2 a,vec2 b,vec2 c,vec2 d,float f){
  float m=1.-f;
  return m*m*m*a+3.*f*m*m*b+3.*f*f*m*c+f*f*f*d;
}
void main(){
  float x=position.x;
  float row=position.y;
  float h=(3.1+level*.32+.20*sin(.84*x+time*1.63)+.12*cos(x*1.34-time*.84))*
    (1.-.94*ease(2.4+peak*.33,10.8+peak*.24,x))*intensity;
  float fold=ease(-2.15,1.8,peak-x);
  float crash=1.-ease(-8.4,-4.25,x);
  float steep=ease(.2,2.4,h);
  float r=sin(.5*x-time*1.3)*.08+cos(x*1.62-time*.94)*.04;
  vec2 crest=vec2(-1.69,h);
  float jut=(.17+4.31*fold)*steep;
  vec2 lip=vec2(-1.69+jut,max(.02,h+(.24-.98*fold-crash*3.44+r)*steep));
  vec2 v;
  float seam=0.,back=0.,u=0.,wave=0.;
  if(row<0.){
    float a=-row;
    v=vec2(2.78+5.*a+25.*a*a,0.);
    u=-a*1.4;
  }else if(row<=1.){
    u=row;
    v=vec2(2.78-6.05*u+1.58*u*u,h*(.14*u+.86*u*u));
    wave=smoothstep(.01,.5,u);
  }else if(row<=2.){
    float a=row-1.;
    v=cubic(crest,crest+vec2(-.38,1.34)*steep,lip+vec2(-.29-.29*fold,.35+1.02*fold)*steep,lip,a);
    u=1.+a;wave=1.;
    seam=smoothstep(.43,.97,a);
  }else if(row<=3.){
    float a=row-2.;
    v=cubic(lip,lip+vec2(.18,.4+fold*2.6)*steep,crest+vec2(-.27,1.96)*steep,crest+vec2(-1.4,.25)*steep,a);
    u=2.+a;wave=1.;back=a;
    seam=1.-smoothstep(.19,.87,a);
  }else{
    float a=row-3.;
    v=vec2(-1.69-1.4*steep-9.*a-144.*a*a*a,(h+.25*steep)*(1.-smoothstep(0.,.59,a)));
    u=3.+a*3.;back=1.;wave=1.-smoothstep(.0,.5,a);
  }
  float chop=.055*sin(x*1.72+v.x*1.63+time*2.7)+.036*cos(2.42*x-v.x*1.18-time*2.36);
  float detail=sin(x*5.2-time*2.8)+.69*sin(x*8.2+time*3.7)+.31*cos(x*16.5-time*5.2);
  v.y+=chop+seam*steep*detail*.079;
  v.x+=seam*steep*(detail*.104+.21*sin(time*3.1+x));
  world=vec3(x,v.y,v.x);
  foamData=vec4(seam*steep,fold,crash,wave);
  chart=vec2(u,h);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,Ve=`
uniform vec3 sun;
uniform float sunset;
vec3 atmosphere(vec3 n){
  float h=clamp(n.y,0.,1.);
  float shine=max(0.,dot(n,sun));
  vec3 horizon=mix(vec3(.94,.91,.78),vec3(1.,.68,.466),sunset);
  vec3 zenith=mix(vec3(.075,.422,.696),vec3(.225,.248,.517),sunset);
  vec3 c=mix(horizon,zenith,pow(smoothstep(.0,.88,h),.47));
  c+=vec3(.79,.47,.21)*pow(shine,18.)*(.44+.65*sunset);
  c+=vec3(.71,.49,.24)*pow(shine,193.);
  c+=vec3(1.,.97,.84)*smoothstep(.99914,.99938,shine);
  return c;
}
`,Qe=`
uniform sampler2D foam;
uniform float time,travel,peak,level,intensity;
uniform vec4 body[2];
varying vec3 world;
varying vec4 foamData;
varying vec2 chart;
${Ie}
${Ve}
void main(){
  vec3 toEye=cameraPosition-world;
  float dist=length(toEye);
  vec3 V=toEye/dist;
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  if(dot(n,V)<0.)n=-n;
  float lip=foamData.x,fold=foamData.y,crash=foamData.z,wall=foamData.w;
  float u=chart.x,h=chart.y;
  float X=world.x+travel*.72;
  vec2 openUV=vec2(X,world.z-time*1.31);
  vec2 curlUV=vec2(X,3.05*u-time*1.14);
  vec2 uv=mix(openUV,curlUV,smoothstep(-.16,.16,u)*(1.-smoothstep(3.,3.38,u)));
  vec3 A=texture2D(foam,uv*vec2(.059,.092)+time*vec2(.009,.04)).rgb;
  vec3 B=texture2D(foam,uv.yx*vec2(.21,.14)-time*vec2(.032,.041)).rgb;
  vec3 C=texture2D(foam,uv*vec2(.42,.31)+A.rg*.032-time*vec2(.09,.01)).rgb;
  vec2 ripple=vec2(A.x-B.y,A.z-B.x)*.156+(C.xz-.48)*.081;
  ripple+=vec2(sin(uv.y*14.+time),cos(uv.x*10.2+time*2.))*.016;
  n+=mix(vec3(ripple.x,0.,ripple.y),vec3(ripple.x,ripple.y,0.),wall*.83);
  n=normalize(n);
  float NdotV=max(0.,dot(V,n));
  float fresnel=.021+.82*pow(1.-NdotV,3.9);
  vec3 reflection=reflect(-V,n);
  vec3 mirror=atmosphere(reflection);
  float sunGlint=max(.0,dot(reflection,sun));
  vec3 aqua=mix(vec3(.01,.39,.48),vec3(.02,.277,.41),sunset);
  float zlight=clamp(.47+world.y*.14+n.y*.19+n.x*.12-.28*fold,0.,1.);
  float thickness=max(.21,4.68-world.y*.96+1.27*fold);
  vec3 transmission=exp(-lakeOpticalDepth(thickness,thickness*.53,thickness*.29));
  vec3 backlit=vec3(.16,.96,.83)*transmission*1.74;
  vec3 col=mix(aqua*.67,aqua+backlit,zlight);
  float stripes=sin(uv.x*6.+A.r*8.+uv.y*1.2)*.5+.5;
  float caustic=exp(-abs(A.r-B.g)*22.)*(.28+.72*stripes);
  col+=vec3(.02,.13,.116)*caustic*wall;
  col+=vec3(.014,.12,.16)*(A.r-.34);
  col*=.84+.18*n.y+.14*n.x;
  float inside=fold*smoothstep(.18,.9,u)*(1.-smoothstep(1.35,1.94,u));
  col*=1.-inside*.39;
  col+=vec3(.08,.32,.32)*smoothstep(1.05,1.56,u)*(1.-smoothstep(1.77,2.09,u));
  col=mix(col,mirror,clamp(fresnel*(1.-wall*.66)+.09,.06,.84));
  col+=vec3(1.,.84,.57)*(.44*pow(sunGlint,75.)+2.4*pow(sunGlint,870.));
  float shallow=(1.-smoothstep(-.6,.1,u))*.145;
  col+=shallow*vec3(.03,.54,.43)*caustic;
  // Thin lacing on the face advects down from the lip. The end of the
  // curling sheet and the impact zone use progressively denser froth.
  float lacery=smoothstep(.41,.83,A.r*.55+B.r*.47+C.r*.44);
  float stream=smoothstep(.58,.88,texture2D(foam,vec2(uv.x*.43+u*.17,u*.44-time*.21)).r+A.g*.34);
  float foamLine=lip*(.39+.76*A.r+.56*B.r)+wall*stream*.47;
  foamLine+=crash*(.76+A.r*.63+lacery*.33)*intensity;
  foamLine+=lacery*(.17+wall*.21+lip*.49);
  foamLine+=smoothstep(.68,.99,u)*(1.-smoothstep(1.,1.26,u))*.17;
  vec3 chalk=mix(vec3(.67,.82,.86),vec3(1.,.992,.921),.44+.48*n.y+.34*B.g);
  for(int j=0;j<2;j++){
    vec2 d=(world.xz-body[j].xy)*vec2(.91,1.7);
    float shadow=1.-smoothstep(.22,1.,length(d));
    col*=1.-shadow*.42*(1.-smoothstep(.14,1.1,body[j].z));
    foamLine+=exp(-abs(length(d)-.68)*8.)*(.35+.71*C.r)*body[j].w;
  }
  col=mix(col,chalk,clamp(foamLine,0.,1.));
  float mist=smoothstep(20.,100.,dist);
  col=mix(col,mix(vec3(.41,.72,.8),vec3(.78,.65,.61),sunset),mist*.86);
  gl_FragColor=vec4(col,1.);
}`;function We(t,w,y){const e={time:{value:0},travel:{value:0},level:{value:0},peak:{value:0},intensity:{value:.3},sun:{value:new t.Vector3},sunset:{value:0},foam:{value:y.foam},body:{value:[new t.Vector4,new t.Vector4]}},o=[],r=[],c=[[-1,0,22],[0,1,46],[1,2,38],[2,3,26],[3,4,25]];let u=0;for(const[f,s,a]of c)for(let n=f===-1?0:1;n<=a;n++,u++){const v=f+(s-f)*n/a;for(let d=0;d<=242;d++){const b=d/121-1,m=13*b+Math.sign(b)*Math.abs(b)**9*169;o.push(m,v,0);const l=o.length/3-1;d&&u&&r.push(l-244,l-243,l,l-244,l,l-1)}}const i=new t.BufferGeometry;i.setAttribute("position",new t.Float32BufferAttribute(o,3)),i.setIndex(r);const x=new t.ShaderMaterial({uniforms:e,vertexShader:Oe,fragmentShader:Qe,side:t.DoubleSide}),p=new t.Mesh(i,x);p.frustumCulled=!1,w.add(p);const h=new t.Mesh(new t.SphereGeometry(300,32,20),new t.ShaderMaterial({uniforms:e,side:t.BackSide,depthWrite:!1,vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
      }`,fragmentShader:`
      varying vec3 ray;
      uniform sampler2D foam;
      uniform float time;
      ${Ve}
      void main(){
        vec3 n=normalize(ray);
        vec3 color=atmosphere(n);
        vec2 uv=n.xz/(max(.01,n.y)+.068)*vec2(.094,.24)+vec2(time*.003,0.);
        float mist=texture2D(foam,uv*.29).b*.61+texture2D(foam,uv*.88).r*.29+texture2D(foam,uv*1.8).g*.16;
        float cloud=smoothstep(.25,.64,mist)*smoothstep(.03,.21,n.y);
        vec3 painted=mix(vec3(1.,.985,.86),vec3(1.,.69,.45),sunset*.78);
        color=mix(color,painted,cloud*.72);
        gl_FragColor=vec4(color,1.);
      }`}));return w.add(h),h.renderOrder=-15,h.frustumCulled=!1,(f,s)=>{e.time.value=f.t,e.travel.value=f.travel,e.level.value=f.stage,e.peak.value=qe(f),e.intensity.value=Ce(f),e.sunset.value=f.stage===2?.91:f.stage===1?.32:.03,e.sun.value.set(.492,f.stage===2?.149:.255,-.9).normalize(),s.forEach((a,n)=>e.body.value[n].set(a.x,a.z,a.altitude,a.altitude<.2?1:0))}}const{PI:X,sin:C,cos:ae,sqrt:Ze,abs:be,max:xe,min:Me}=Math,Q="#102334",ke="#18384a",Ae="#fff0ce",ve="#fbb64c",He=[{top:"#04ccb6",shade:"#046780",hat:"#ffb230",hair:"#31202b",skin:"#bc6848",light:"#e39162",stripe:"#f6edc4"},{top:"#ff4c47",shade:"#9e2548",hat:"#f96548",hair:"#53211e",skin:"#e69a68",light:"#fdb985",stripe:"#ffc361"}];function Je(t,w,y=14){const e=[],o=[];for(let c=0;c<w.length;c++)for(let u=0;u<y;u++){const[i,x,p,h=0,f=0]=w[c],s=u*pe/y;if(e.push(h+x*ae(s),i,f+p*C(s)),c){const a=c*y+u,n=c*y+(u+1)%y;o.push(a-y,a,n,n,n-y,a-y)}}const r=new t.BufferGeometry;return r.setAttribute("position",new t.Float32BufferAttribute(e,3)),r.setIndex(o),r.computeVertexNormals(),r}function Ke(t,w,y,e,o){const{group:r,Batch:c}=y,u=r(w),i=[],x=[],p=[],h=62,f=32;for(let m=0;m<=h;m++){const l=m/h,M=-1.04+l*2.32,g=.291*(1-.08*M)*Math.pow(xe(5e-4,C(X*l)),.5),A=.017+.04*M*M+.111*Math.pow(xe(0,M/1.28),5);for(let S=0;S<f;S++){const B=S/f*pe,j=ae(B)*g;if(i.push(M,A+C(B)*(.036+.009*C(X*l)),j),x.push(l,.5+j/.66),m){const F=m*f+S,D=m*f+(S+1)%f;p.push(F-f,D-f,F,D-f,D,F)}}}const s=new t.BufferGeometry;s.setAttribute("position",new t.Float32BufferAttribute(i,3)),s.setAttribute("uv",new t.Float32BufferAttribute(x,2)),s.setIndex(p),s.computeVertexNormals();const a=document.createElement("canvas");a.width=1024,a.height=256;const n=a.getContext("2d");n.fillStyle=e.top,n.fillRect(0,0,1024,256),n.fillStyle=Ae,n.fillRect(0,49,1024,158);for(let m=0;m<185;m++)n.fillStyle=m%2?"#ac693712":"#ffecc025",n.fillRect(m*131%512,41+m*31%158,253+m*61%258,1);n.fillStyle=e.shade,n.fillRect(0,37,1024,8),n.fillRect(0,211,1024,8),n.fillRect(0,123,1024,10),n.fillStyle=ve,n.fillRect(0,126,1024,4);for(let m=0;m<5;m++)n.fillStyle=m%2?e.shade:Q,n.fillRect(118,63+m*27,238,23);for(const[m,l]of[[56,e.shade],[47,e.top],[38,Ae],[28,Q],[15,ve]])n.beginPath(),n.arc(821,128,m,0,pe),n.fillStyle=l,n.fill();n.fillStyle=e.shade,n.beginPath(),n.moveTo(904,0),n.lineTo(1024,0),n.lineTo(1024,256),n.lineTo(963,256),n.fill();const v=new t.CanvasTexture(a);v.colorSpace=t.SRGBColorSpace,v.anisotropy=4;const d=new t.Mesh(s,new t.MeshPhongMaterial({map:v,side:t.DoubleSide,specular:9740203,shininess:68}));u.add(d);const b=new c;for(const m of[-1,0,1]){const l=-.82+be(m)*.18;b.soft(m?e.shade:ve,l,-.101,m*.103,.204,.164,.021,m*.11,0,.39)}return b.cyl(Q,-.91,.074,0,.025,.025),b.mesh(u),u}function Te(t,w,y,e,o){const{Batch:r,group:c}=w,u=c(y),i=new r;function x(a,n,v){const d=Je(t,v,18);a.add(d,n,0,0,0,1,1,1),d.dispose()}x(i,Q,[[-.102,.111,.091],[-.056,.165,.124],[.04,.154,.108],[.105,.146,.098],[.26,.164,.102],[.36,.191,.124],[.44,.211,.112],[.51,.182,.081],[.55,.069,.061]]),x(i,e.top,[[.108,.149,.102],[.145,.155,.099],[.265,.171,.108,0,.004],[.35,.196,.127,0,.006],[.439,.217,.114],[.498,.192,.089],[.548,.097,.073]]),x(i,e.shade,[[.065,.156,.11],[.092,.155,.104],[.123,.158,.106]]),x(i,e.stripe,[[.099,.158,.109],[.114,.157,.109]]),x(i,e.skin,[[.505,.096,.075,0,.007],[.589,.064,.061,0,.008],[.648,.065,.059,0,.019]]),i.cyl(e.shade,0,.539,0,.089,.026);for(const a of[-1,1])i.bar(e.shade,[a*.179,.469,.058],[a*.101,.223,.083],.012),i.bar(e.stripe,[a*.18,.472,.064],[a*.112,.367,.114],.007),i.ball(e.top,a*.187,.432,0,.079,.073,.078),i.ball(Q,a*.081,-.022,-.015,.103,.114,.106);i.cyl(Q,-.083,.39,.129,.044,.01,X/2),i.cyl(e.stripe,-.083,.39,.135,.034,.008,X/2),i.cyl(e.top,-.083,.39,.141,.021,.006,X/2),i.mesh(u);const p=c(u,0,.602,.039),h=new r;x(h,e.skin,[[-.024,.034,.046,0,.043],[.001,.076,.079,0,.035],[.047,.095,.098,0,.017],[.104,.103,.118,0,.004],[.172,.099,.113],[.215,.076,.079],[.235,.022,.031]]),h.ball(e.light,0,.083,.121,.018,.025,.018),h.ball("#6a342d",0,.035,.113,.032,.006,.005);for(const a of[-1,1])h.ball(e.skin,a*.099,.092,.003,.019,.032,.019),h.ball(Q,a*.041,.111,.114,.011,.011,.008),h.bar(e.hair,[a*.021,.13,.117],[a*.064,.135,.1],.007),h.ball("#fff3d0",a*.044,.115,.121,.0024,.0024,.0024);h.ball(e.hair,0,.157,-.044,.128,.134,.139);for(let a=0;a<23;a++){const n=a*2.402,v=.044+.019*C(a*8);h.ball(a%4?e.hair:o?"#7d3424":"#432732",ae(n)*.091,.193+C(a*17)*.043,C(n)*.098-.025,v,.066,v)}o?(h.ball(e.hair,-.023,.257,-.116,.104,.095,.098),h.ball("#833923",-.051,.279,-.111,.061,.055,.068),h.cyl(e.hat,-.028,.22,-.091,.075,.023)):(h.soft(e.hat,0,.198,.051,.229,.054,.151),h.soft(e.hat,0,.177,.165,.225,.014,.134,.103),h.soft(e.shade,0,.191,.131,.069,.031,.008)),h.cyl(e.hat,0,.173,-.009,.127,.035),h.mesh(p);const f=[];function s(a,n,v=[]){const d=new r;x(d,n,a);for(const[m,l,M,g]of v)d.cyl(m,0,l,0,M,g);return d.mesh(y)}for(const a of[-1,1]){const n=s([[-.12,.045,.055],[.03,.094,.09],[.28,.104,.1],[.52,.092,.091],[.91,.07,.068],[1.06,.03,.04]],ke,[[e.shade,.55,.094,.12],[e.top,.665,.087,.051]]),v=s([[-.07,.043,.05],[.07,.067,.068],[.31,.076,.078],[.62,.059,.062],[.98,.037,.043],[1.06,.033,.036]],Q,[[e.shade,.34,.076,.065],[e.top,.789,.053,.041]]),d=c(y),b=new r;b.ball(ke,0,0,0,.071,.077,.076),b.mesh(d);const m=new r;m.ball(e.skin,0,.052,.037,.054,.043,.133),m.ball(e.skin,0,.084,-.006,.048,.066,.064),m.ball(e.skin,0,.036,.157,.059,.024,.055);for(let B=0;B<5;B++)m.ball(e.light,(B-2)*.019,.031,.19-.004*B,.011,.014,.022);a===-1&&m.cyl(Q,0,.105,0,.055,.035);const l=m.mesh(y),M=s([[-.11,.037,.035],[0,.081,.079],[.37,.074,.071],[.77,.058,.064],[.98,.046,.049],[1.07,.04,.04]],e.top,[[e.shade,.59,.066,.125],[e.stripe,.76,.062,.052]]),g=s([[-.14,.023,.025],[.04,.049,.052],[.28,.054,.055],[.73,.041,.042],[1.02,.033,.033]],e.skin,[[e.shade,.859,.04,.095]]),A=new r;A.ball(e.skin,0,-.041,.005,.046,.068,.022);for(let B=0;B<4;B++){const j=(B-1.5)*.019;A.bar(e.light,[j,-.075,0],[j*1.35,-.15+.009*be(1.5-B),.016],.0098)}A.bar(e.skin,[-a*.034,-.031,0],[-a*.066,-.077,.023],.013);const S=A.mesh(y);f.push({d:a,upper:n,lower:v,thigh:d,ankle:l,arm:M,fore:g,palm:S})}return{joints:f,body:u,head:p}}function Se(t,w,y,e){const o=He[e],r=y.group(w),c=Ke(t,r,y,o),{joints:u,body:i,head:x}=Te(t,y,r,o,e),p=(...I)=>new t.Vector3(...I),h=p(0,1,0),f=p(),s=p(),a=p(),n=p(),v=p(),d=p(),b=p(),m=p(),l=p(),M=p(),g=p(),A=p(),S=p(),B=new t.Matrix4,j=new t.Quaternion,F=new t.BufferGeometry,D=new t.BufferAttribute(new Float32Array(48),3);F.setAttribute("position",D);const Z=new t.Line(F,new t.LineBasicMaterial({color:"#272331"}));Z.frustumCulled=!1,r.add(Z);const R=new t.Mesh(new t.CircleGeometry(1,30),new t.MeshBasicMaterial({transparent:!0,opacity:.31,color:14411,depthWrite:!1,side:t.DoubleSide}));R.scale.set(.88,.217,1),w.add(R);function P(I,_,z){f.copy(z).sub(_),I.position.copy(_),I.scale.y=f.length(),I.quaternion.setFromUnitVectors(h,f.normalize())}function Y(I,_,z,$,E){s.copy(I).lerp(_,.5),f.copy(_).sub(I);const K=f.length()*.5;f.normalize(),a.copy(z).addScaledVector(f,-f.dot(z)).normalize(),$.copy(s).addScaledVector(a,Ze(xe(36e-5,E*E-K*K)))}return function(_,z,$){const E=_.t,K=$.altitude;z.fallen&&1-L(0,.55,z.fallen);const N=z.air?1-z.air/z.span:0,T=C(N*X),ce=_.mode!=="ride",V=te(z.stance*.86+T*.54+(z.grab?.26:0)+z.wet*.72+be(z.v)*.2,0,1),oe=$.y+.023;r.position.set($.x,oe,$.z),r.rotation.y=-z.spin;const se=de(_,z.x-.4,te(z.u-z.yaw*.12,0,1)),le=de(_,z.x+.4,te(z.u+z.yaw*.12,0,1));A.set(.8,le.y-se.y,le.z-se.z).normalize();const we=$.angle*.84+.045*C(E*3+e);g.set(0,-C(we),ae(we)),S.crossVectors(g,A).normalize(),g.crossVectors(A,S).normalize(),c.quaternion.setFromRotationMatrix(B.makeBasis(A,S,g)),z.air&&(j.setFromEuler(c.rotation.clone().set(.13*C(N*pe),-.27*C(N*X),.52*ae(N*X))),c.quaternion.slerp(j,L(0,.22,N)*(1-L(.7,1,N)))),z.fallen&&(c.rotation.z+=C(z.fallen*9)*.39),R.position.set(z.x,$.y-K+.015,et($.z)),R.rotation.x=-X*.5+$.angle,R.material.opacity=.27*(1-Me(1,K*.42));const he=z.fallen?Me(1,z.fallen*2.1):0;i.position.set(-.034-.051*V,.732-.267*V+.019*C(E*3.7+e)-he*.82,-.011-.043*V),i.rotation.set(.148+.56*V-.19*z.yaw,.39+.24*z.yaw,-.115-.18*z.yaw+.049*C(E*2+e)),x.rotation.set(-i.rotation.x*.78+.039*ae(E*2),.63+.1*C(E*1.6+e),-.105);for(const q of u){const U=q.d;if(d.set(U*.35-.045,.062,U*.026),q.ankle.position.copy(d).applyQuaternion(c.quaternion),q.ankle.quaternion.copy(c.quaternion),q.ankle.rotateY(U===1?.66:-.15),d.copy(q.ankle.position).add(n.set(0,.096,0).applyQuaternion(q.ankle.quaternion)),v.set(.109*U,-.026,0).applyQuaternion(i.quaternion).add(i.position),Y(v,d,n.set(.33*U,.18,1),b,.434),q.thigh.position.copy(b),P(q.upper,v,b),P(q.lower,b,d),U===-1){const ne=n.set(-.91,.071,0).applyQuaternion(c.quaternion);for(let fe=0;fe<16;fe++){const re=fe/15;D.setXYZ(fe,ee(ne.x,d.x,re),ee(ne.y,d.y,re)+C(X*re)*.097,ee(ne.z,d.z,re)-C(X*re)*.091)}D.needsUpdate=!0}m.set(U*.203,.425,-.015).applyQuaternion(i.quaternion).add(i.position);const Ue=ce?.53:.69;l.set(U*Ue-.083*V,.9+(U===1?.12:0)-V*.39+U*.13*C(E*2.2+e)+z.yaw*.17,U===1?.164:-.225-.156*V),z.grab&&U===-1&&l.set(-.31,.102,.176).applyQuaternion(c.quaternion),z.air&&U===1&&(l.y+=.276*T),ce&&(l.y-=.201),l.y-=he*.78,f.copy(l).sub(m).clampLength(.16,.651),l.copy(m).add(f),Y(m,l,n.set(U*.19,-1,-.34),M,.327),P(q.arm,m,M),P(q.fore,M,l),q.palm.position.copy(l),q.palm.rotation.set(-.44,U*.23,U*.89);for(const ne of[q.thigh,q.ankle,q.lower,q.upper,q.arm,q.fore,q.palm])ne.visible=he<.76}return r}}function et(t){return t+.004}const{sin:ue,min:Fe,max:Ge,abs:tt}=Math;function je(t,w,y,e){const o=new t.BufferGeometry,r=new t.BufferAttribute(new Float32Array(280*3),3),c=new t.BufferAttribute(new Float32Array(280*2),2),u=[];for(let f=0;f<39;f++)for(let s=0;s<6;s++){const a=f*7+s;u.push(a,a+7,a+1,a+7,a+1,a+8)}o.setAttribute("position",r),o.setAttribute("uv",c),o.setIndex(u);const i={value:0},x={value:0},p=new t.ShaderMaterial({uniforms:{foam:{value:y},time:i,power:x,accent:{value:new t.Color(e?"#ff9576":"#65ffdd")}},depthWrite:!1,side:t.DoubleSide,transparent:!0,vertexShader:`
      varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`
      varying vec2 q;
      uniform vec3 accent;
      uniform sampler2D foam;
      uniform float time,power;
      void main(){
        float x=abs(q.x),age=q.y;
        float l=texture2D(foam,q*vec2(.51,.96)+vec2(.02,time*.66)).r;
        float b=texture2D(foam,q.yx*vec2(2.4,.82)-time*.15).r;
        float rim=exp(-abs(x-.76+.19*l)*10.);
        float glow=exp(-x*x*4.6);
        float a=(rim*.6+.4+glow*.51)*clamp(l*1.1+b*1.36,.33,1.);
        a*=1.-smoothstep(.69,.99,x);
        a*=1.-smoothstep(.07,1.24,age);
        vec3 c=mix(vec3(.81,.98,1.),accent,power*.36+glow*.061);
        gl_FragColor=vec4(c,a);
      }`}),h=new t.Mesh(o,p);return h.frustumCulled=!1,w.add(h),f=>{const s=f.p[e].trail;let a=0,n=null;for(let v=s.length-1;v>=0;v--){const d=s[v],b=f.t-d.t;if(n&&n-d.t>.12)break;n=d.t;for(let m=0;m<7;m++){const l=(m-3)/3,M=d.x+f.travel-2*b-.51-b*9.6,g=te(d.u+l*(d.width+b*.61)/5.4,0,.99),A=de(f,M,g);r.setXYZ(a*7+m,M,A.y+.049,A.z+.016),c.setXY(a*7+m,l,b)}a++}i.value=f.t,x.value=Fe(1,f.p[e].wind),o.setDrawRange(0,Ge(0,a-1)*36),r.needsUpdate=c.needsUpdate=!0,h.visible=f.mode==="ride"||f.mode==="out"}}function ot(t,w){const e=new t.BufferGeometry,o=new t.BufferAttribute(new Float32Array(6700*3),3),r=new t.BufferAttribute(new Float32Array(6700*3),3);o.setUsage(t.DynamicDrawUsage),r.setUsage(t.DynamicDrawUsage),e.setAttribute("position",o),e.setAttribute("sizeAlpha",r);const c=new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 sizeAlpha;
      varying vec2 state;
      void main(){
        vec4 v=viewMatrix*vec4(position,1.);
        state=sizeAlpha.yz;
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(760.*sizeAlpha.x/max(.8,-v.z),.86,78.);
      }`,fragmentShader:`
      varying vec2 state;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float r=length(q);
        float density=(1.-smoothstep(.015,1.,r));
        float a=mix(1.-smoothstep(.58,.98,r),density*density,state.y);
        vec3 c=mix(vec3(.83,.98,.99),vec3(1.,.98,.88),max(0.,-q.y));
        gl_FragColor=vec4(c,a*state.x);
      }`}),u=new t.Points(e,c);u.frustumCulled=!1,u.renderOrder=8,w.add(u);let i=0;return{add(x,p,h,f,s,a=0){s<.01||f<.002||i>=6700||(o.setXYZ(i,x,p,h),r.setXYZ(i++,f,s,a))},flush(){e.setDrawRange(0,i),i=0,o.needsUpdate=r.needsUpdate=!0}}}function at(t,w,y){const e=[je(t,w,y,0),je(t,w,y,1)],o=ot(t,w),r=De(129),c=Array.from({length:6700},()=>[r(),r(),r(),r(),r()]);let u=!1;return{detail(i){u=i},update(i,x){const p=i.t,h=Ce(i),f=qe(i);for(const n of e)n(i);let s=0;const a=u?62:110;for(let n=0;n<a;n++){const v=-8.5+(f+10.7)*n/a,d=ge(i,v),b=L(.2,2.4,d.h),m=-1.69+(.17+4.31*d.fold)*b,l=Ge(.02,d.h+(.24-.98*d.fold-d.crash*3.44)*b),M=(.13+.74*d.crash+.19*d.fold)*h;for(let g=0;g<30;g++){const[A,S,B,j,F]=c[s++],D=(A+p*(.72+1.06*S))%1,Z=v+(B-.5)*.44-D*.83,R=l+(.07+j*.32)*ue(12*v+p*3.4)+(4.1*S*D-4.5*D*D)*M,P=m+D*(.28+F*.98)+ue(6*v+p*3)*.17,Y=g%6===0;o.add(Z,R,P,Y?.38+.79*D:.023+B*.057,(1-D)*(Y?.31:.79)*b,Y?1:0)}}for(let n=0;n<(u?370:1100);n++){const[v,d,b,m,l]=c[s++],M=-8+15*b,g=(p*.84+v)%1,A=ge(i,M);o.add(M-.74*g,A.h+.32+ue(g*3.14)*(.3+l*.69),-2.1-d*g*.84,m>.92?.68:.011+d*.039,(1-g)*.39*h,m>.92?1:0)}for(let n=0;n<2;n++){const v=i.p[n],d=x[n],b=te((.37-d.altitude)*4,0,1),m=(i.mode==="ride"?.46:.12)+.3*tt(v.v)+v.foam*1.71+v.wet+Fe(1,v.fallen);for(let l=0;l<(u?214:590);l++){const[M,g,A,S,B]=c[s++],j=(M+p*(1.66+g*1.31))%1,F=l%2?1:-1,D=d.x-.35-j*(1.2+A*1.32),Z=te(v.u-v.yaw*j*.3+F*j*(.05+S*.14),0,1),R=de(i,D,Z),P=l%8===0,Y=ue(j*3.14)*(.12+S*.76)*m;o.add(D,R.y+.036+Y,R.z+.062+F*j*.32,P?.39+j*.52:.022+B*.033,(1-j)*(P?.39:.95)*b,P?1:0)}}o.flush()}}}const{sin:k,cos:G,abs:Pe,PI:W,max:st}=Math,ye="#623929",H="#c83c21",J="#fff7e4",O="#20374a",me=["#275344","#3f713e","#478231","#719834","#779c41","#a2b446"];function nt(t,w,y,e,o){const r=new t.DodecahedronGeometry(1,2),c=r.attributes.position;for(let s=0;s<c.count;s++){const a=c.getX(s),n=c.getY(s),v=c.getZ(s),d=.049*k(a*9.73+n*18.44)+.09*k(v*7+a*4.2);c.setXYZ(s,a*(1+d),n*(1+d),v*(1+d*.71))}r.computeVertexNormals();const u=new t.MeshStandardMaterial({map:y.stone,roughness:.83});u.onBeforeCompile=s=>{s.vertexShader=`varying vec3 local;
`+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 local=position;`),s.fragmentShader=`varying vec3 local;
`+s.fragmentShader.replace("#include <map_fragment>",`
      vec3 basalt=texture2D(map,vMapUv*vec2(3.6,1.9)).rgb;
      vec3 color=basalt*(.61+.51*local.y);
      color=mix(color,vec3(.075,.185,.052),smoothstep(.52,.86,local.y+.31*basalt.r)*.8);
      diffuseColor.rgb*=color;
    `)};const i=new t.InstancedMesh(r,u,173),x=new t.Object3D;let p=0;function h(s,a,n,v,d,b){x.scale.set(v,d,b),x.position.set(s,a,n),x.rotation.set(-.26*o(),o()*.41,o()*.2-.1),x.updateMatrix(),i.setMatrixAt(p++,x.matrix)}for(let s=0;s<108;s++){const a=s*.74-13.5,n=1.2+2.1*o(),v=-22+k(s*.093)*5+o()*2;h(a,-.2,v,n*.95,n*(.5+o()*.8),n)}for(const[s,a,n,v,d,b]of[[-4,2,-26,8,5,6],[4,1,-24,6,3.4,5],[16,1,-20,9,4.8,6],[23,3,-23,6,8,9],[31,4,-27,9,9,10],[39,7,-29,8,10,10],[-19,4,-35,12,10,9],[-26,7,-37,9,10,8]])h(s,a,n,v,d,b);i.count=p,w.add(i);const f=new e.Batch(!0);for(let s=0;s<204;s++){const a=14+o()*23,n=-21+o()*6,v=4+L(16,30,a)*8+k(a*2)*.36,d=.37+o()*1.27;f.ball(me[s%6],a,v-1.1+o(),n,d,d*(.55+o()*.67),d)}f.mesh(w)}function Be(t,w,y,e,o){const r=new t.BufferGeometry,c=[],u=[],i=[];for(let p=0;p<26;p++)for(let h=0;h<=180;h++){const f=p/25,s=h*1.48-118,a=.34*k(s*.19+o)+.2*k(s*.56)+.15*G(s*.78),n=15.1+8.7*k(s*.14+o)+3.75*G(s*.27)+a*7,v=(-2+f*n+e()*.71)*(.48+.66*L(4,23,Pe(s-17))),d=-63-o*22-f*9+k(h*.41)*1.8+5.74*a+e()*1.32;c.push(s,v,d),u.push(s*.18+f*.02,v*.153);const b=c.length/3-1;h&&p&&i.push(b-182,b-181,b,b-182,b,b-1)}r.setAttribute("position",new t.Float32BufferAttribute(c,3)),r.setAttribute("uv",new t.Float32BufferAttribute(u,2)),r.setIndex(i),r.computeVertexNormals();const x=new t.MeshLambertMaterial({map:y.grass,color:o?"#567078":"#699961",side:t.DoubleSide});w.add(new t.Mesh(r,x))}function ie(t,w,y,e,o,r){let c=w,u=y;const i=(r()-.5)*o*.41;for(let x=1;x<=7;x++){const p=x/7,h=w+i*(1-(1-p)**2),f=y+p*o;t.bar(x%2?"#765036":"#98603c",[c,u,e],[h,f,e],o*(.024-.008*p)),c=h,u=f}for(let x=0;x<13;x++){const p=x*2.399,h=o*(.23+r()*.19),f=x%4*.11-.16;for(let s=0;s<6;s++){const a=s/6,n=(s+1)/6,v=m=>[c+G(p)*h*m,u+h*(.3*k(W*m)+f*m),e+k(p)*h*m],d=v(a),b=v(n);t.bar(me[2+x%3],d,b,o*.0089);for(const m of[-1,1]){const l=h*.22*k(n*W);t.bar(me[(x+s)%6],d,[b[0]+k(p)*m*l,b[1]-l*.87,b[2]-G(p)*m*l],h*.039)}}}}function rt(t,w,y){const e=new w.Batch(!0),o=18,r=-18,c=4.32;e.box("#ba9570",o,c-.18,r,5,.62,4);for(let i=0;i<5;i++){const x=1.27-i*.117,p=new t.CylinderGeometry(x-.117,x,1.64,24);e.add(p,i%2?H:J,o,c+.82+i*1.64,r,1,1,1),p.dispose(),e.box(O,o,c+1.02+i*1.64,r+x-.02,.29,.47,.14)}e.cyl(O,o,c+8.17,r,1.3,.22),e.cyl(J,o,c+8.34,r,1.15,.16),e.cyl("#6e9aa2",o,c+8.96,r,.74,1.22);for(let i=0;i<13;i++){const x=i*W*2/13;e.cyl(O,o+G(x)*.757,c+9,r+k(x)*.757,.039,1.26),e.cyl(O,o+G(x)*1.22,c+8.58,r+k(x)*1.22,.031,.7);const p=x+W*2/13;e.bar(O,[o+G(x)*1.22,c+8.93,r+k(x)*1.22],[o+G(p)*1.22,c+8.93,r+k(p)*1.22],.039)}e.cyl(O,o,c+9.64,r,1.07,.19),e.ball(H,o,c+9.69,r,1.05,.58,1.05),e.cyl(O,o,c+10.46,r,.046,.78),e.ball("#ffc361",o,c+10.92,r,.118,.18,.118),e.box(J,14.8,c+1.03,r,3.42,2,2.85),e.box(O,14.49,c+.76,r+1.42,.77,1.52,.069),e.box("#50878b",15.6,c+1.21,r+1.46,.82,.76,.04);for(const i of[-1,1])e.box(H,14.84+i*.88,c+2.21,r,2.08,.2,3.38,0,0,-i*.39);e.mesh(y);const u=new t.Mesh(new t.SphereGeometry(.37,10,8),new t.MeshBasicMaterial({color:16770195}));return u.position.set(o,c+8.94,r+.69),y.add(u),u}function it(t,w,y){const e=new t.Batch(!0),o=(r,c,u,i,x,p,h)=>e.box(h,r,c,u,i,x,p);for(const r of[-8,9,25]){for(let u=0;u<5;u++){const i=r+u*1.44;e.cyl(ye,i,1.29,-17,.107,3.12),e.cyl(J,i,2.75,-17,.124,.28),o(i,1.84,-19,1.43,.26,5.2,"#8e6744")}o(r+2.51,3.27,-19,4.63,2.7,3.4,J);for(let u=0;u<3;u++)o(r+1.3+u*1.31,3.59,-19+1.72,.92,1.25,.11,"#457982");for(const u of[-1,1])e.box(r===9?H:"#246975",r+2.5+u*1.28,4.95,-19,3.21,.18,4.28,0,0,-u*.41)}for(const r of[-1,1]){const c=-27+r*1.14;for(const u of[6,25])o(u,6.4,c,.52,13,.63,H),o(u,12.31,c,1.21,.51,.81,"#e35f39"),o(u,1.15,c,1.52,2.8,1.59,O);o(15,5.44,c,58,.48,.48,H);for(let u=0;u<58;u++){const i=u-14,x=6.18+6.46*(.5+.5*G((i-6)*W*2/19));u%2===0&&o(i,5.6+(x-5.6)*.5,c,.072,x-5.6,.072,"#7b3b2f");const p=6.18+6.46*(.5+.5*G((i-5)*W*2/19));e.bar(H,[i,x,c],[i+1,p,c],.079)}}o(15,5.42,-27,58,.24,2.36,ye);for(let r=0;r<10;r++){const c=19+y()*13;ie(e,c,5.7,-19+y()*3,2.6+y()*3.2,y)}e.mesh(w)}function ct(t,w,y,e,o){const r=[],c=[],u=[];for(let s=0;s<61;s++)for(let a=0;a<15;a++){const n=s/60,v=(.029+n*.942)*W,d=a*Le/15,b=2.03+Pe(G(v))*1.76+.32*k(12*v)+.31*k(d*6+s*.6)+o()*.635,m=14+G(v)*(7.47+G(d)*b),l=k(v)*(9.16+G(d)*b)-.93,M=-12+k(d)*b*1.12+.86*k(4*v);r.push(m,l,M),c.push(m*.23+M*.117,l*.24+M*.09);const g=s*15+a,A=s*15+(a+1)%15;s&&u.push(g-15,A-15,g,A-15,A,g)}const p=new t.BufferGeometry;p.setAttribute("position",new t.Float32BufferAttribute(r,3)),p.setAttribute("uv",new t.Float32BufferAttribute(c,2)),p.setIndex(u),p.computeVertexNormals();const h=new t.Mesh(p,new t.MeshStandardMaterial({map:e.stone,side:t.DoubleSide,color:"#c88660"}));w.add(h);const f=new y.Batch(!0);for(let s=0;s<41;s++){const a=.49+o()*2.11,n=14+G(a)*9.68,v=k(a)*12.02-1.14;f.ball(me[s%5],n,v,-12,.54+o()*.53,.39+o()*.51,.66)}ie(f,17,10.15,-12,3.54,o),ie(f,15.7,10.78,-12,2.67,o),f.mesh(w)}function lt(t,w,y){const e=new t.Batch(!0);e.ball(y?H:"#1b5676",0,.22,0,1.98,.47,.63),e.box(J,0,.53,0,3.36,.19,1.08),e.bar(ye,[.14,.49,0],[.14,4.49,0],.043);for(let o=0;o<28;o++){const r=o/28,c=.81+r*3.45,u=1.57*(1-r);e.box(y?"#fff0b9":o%8<2?"#2b9abb":J,.16+u*.5,c,.116*k(r*W),u,.13,.039),e.box(J,.083-u*.47,c,-.15,u*.87,.13,.04)}e.mesh(w)}function ft(t,w,y,e){const o=De(2153);Be(t,w,e,o,0),Be(t,w,e,o,1);const r=y.group(w),c=[0,1,2].map(()=>y.group(r));nt(t,r,e,y,o);const u=rt(t,y,c[0]);it(y,c[1],o),ct(t,c[2],y,e,o);const i=new y.Batch(!0);for(let f=0;f<21;f++){const s=22+o()*17;ie(i,s,6.4+L(21,32,s)*6.7,-20+o()*6,2.73+o()*4.29,o)}for(let f=0;f<7;f++)ie(i,1+o()*3,1.72,-22+o()*1.7,2.3+o()*2.41,o);i.mesh(r);const x=[0,1,2].map(f=>{const s=y.group(w);return lt(y,s,f!==1),s}),p=new t.InstancedMesh(new t.ConeGeometry(.124,1.23,4),new t.MeshPhongMaterial({color:"#f6f1d7"}),24);p.frustumCulled=!1,w.add(p);const h=new t.Object3D;return f=>{const s=f.t;c.forEach((a,n)=>a.visible=n===f.stage),u.scale.setScalar(.77+st(0,G(s*1.92))**19*1.11),r.position.x=-1.7*k(s*.12)-1.44,x.forEach((a,n)=>{a.position.set(-17+13.41*n+k(.24*s+n),.17+.12*k(s*1.12+n),-8.5-n*1.39),a.rotation.set(.09*k(n+s),.33+.31*G(n+s*.36),k(n*3.49+s*1.32)*.099),a.scale.setScalar(.66+n*.092)});for(let a=0;a<12;a++){const n=(a*5.4+s*2.09)%83-44,v=6.8+k(3.1*a)*2+.41*k(s*.77+a);for(let d=0;d<2;d++){const b=d?1:-1,m=.37+.39*k(5.61*s+a);h.position.set(n+b*.48,v,-17-a*1.78),h.scale.set(.44,.73,.74),h.rotation.set(0,.31,b*(W/2+m)),h.updateMatrix(),p.setMatrixAt(a*2+d,h.matrix)}}p.instanceMatrix.needsUpdate=!0}}function Mt(t,w,y){const e=new t.Scene,o=new t.PerspectiveCamera(42,16/9,.055,440),r=new t.TextureLoader,c=[],u={};for(const[l,M]of Object.entries({foam:Ee,stone:Ne,grass:Ye}))c.push(new Promise((g,A)=>{const S=u[l]=r.load(M,g,void 0,A);S.wrapS=S.wrapT=t.RepeatWrapping,l!=="foam"&&(S.colorSpace=t.SRGBColorSpace),S.anisotropy=4}));const i=Xe(t),x=We(t,e,u),p=ft(t,e,i,u),h=at(t,e,u.foam),f=[Se(t,e,i,0),Se(t,e,i,1)];i.release();const s=new t.DirectionalLight("#ffedbd",2.35),a=new t.HemisphereLight("#edf8ff","#4eb8bb",1.71),n=new t.DirectionalLight("#fff2ec",1.21);s.position.set(12,13,-8),n.position.set(-7,6,9),e.add(a,s,n),e.fog=new t.FogExp2("#c0e4e7",.018);const v=new t.Vector3,d=new t.Vector3,b=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function m(l,M,g){const A=l.t,S=l.p.map(V=>({..._e(l,V),altitude:Re(V)})),B=Math.max(...S.map(V=>V.y)),j=L(1.66,3.37,B),F=l.mode==="ending",D=l.mode==="out",Z=F?1:D?L(0,3.95,l.phase):l.mode==="intro"?1-L(ze[l.stage].span-.3,ze[l.stage].span+1,l.phase):1-L(0,1.55,l.phase),R=l.mode==="intro"?1-L(0,1.08,l.phase):D?L(3.05,4.1,l.phase):F?1-L(0,1,l.phase):0,P=Z*(b?.44:1),Y=Math.abs(l.p[0].x-l.p[1].x),I=Math.max(0,Y-4.68)*.54,_=ee(9.51+I+j*.5,F?8.32:9.6,P),z=l.stage===2?1.14:0,$=ee(.83+z+.39*Math.sin(A*.46),-2.35+1.5*Math.cos(A*.24)+l.orbit*3.85,P),E=ee(2.28+j*.87,F?1.41:1.72+.24*Math.cos(.54*A),P),K=(l.p[0].x+l.p[1].x)*.5,N=te(K*.45,-.67,.67);o.position.set($+N,E,_),d.set(N+.15,ee(1.93+.79*j,F?.94:1.55,P),.27),o.fov=41+P*3+j*1.31,o.updateProjectionMatrix(),o.lookAt(d),o.updateMatrixWorld();const T=l.stage===2;s.color.set(T?"#ffc687":"#fff1ce"),s.intensity=T?2.4:2.04,n.color.set(T?"#ffdac3":"#fff6e9"),e.fog.color.set(T?"#ffce97":"#c9e6ea"),x(l,S),p(l),f.forEach((V,oe)=>V(l,l.p[oe],S[oe])),h.update(l,S),w.render(e,o);const ce=S.map((V,oe)=>{const se=l.p[oe],le=se.fallen?.65:1.95-se.stance*.45;return v.set(V.x,V.y+le,V.z).project(o),{x:(1+v.x)*640,y:(1-v.y)*360}});$e(g,l,M,ce),R>0&&!M.cover&&(g.save(),g.fillStyle="#092436",g.globalAlpha=R,g.fillRect(0,0,1280,720),g.restore())}return{scene:e,draw:m,preload:()=>Promise.all(c),performance:l=>h.detail(l),dispose(){for(const l of Object.values(u))l.dispose()}}}export{Mt as createScene};
