import{j as T,u as ne,r as je,T as We}from"./navigation-oCQWXUoJ.js";import{C as Pe,D as Ue,E as I,F as xe,T as ke,G as Be,H as Ye,I as Oe,J as De,K as Qe,L as Ze,M as He}from"./index-BUzRjeV7.js";import{c as Je,f as Ke,k as Te}from"./froth-CeBNUdv7.js";import{g as et,s as tt}from"./gravelly_sand_diff-CN3u5dxG.js";import{n as ot}from"./rock_boulder_dry_nor_gl-DkqLI-3f.js";import{f as at,g as st,c as nt}from"./aerial_grass_rock_diff-mI8kcU65.js";import"./fittings-LyuovMLe.js";import"./preload-helper-fuI49dHP.js";import"./modulepreload-polyfill-B5Qt9EMX.js";import"./groupRoom-mwT51spL.js";import"./audio-1DtSTJXz.js";import"./RoundedBoxGeometry-BEbPhDfj.js";import"./three.module-BWdmQDvW.js";import"./three.core-OUUqUR3o.js";const rt=`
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
  float jut=(.21+4.54*fold)*steep;
  float sheet=.2*sin(x*3.82+time*2.43)+.14*cos(x*2.77-time*2.84);
  vec2 lip=vec2(-1.69+jut+.14*sheet,max(.021,h+(.17-.88*fold-crash*3.54+r+.41*sheet)*steep));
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
    seam=smoothstep(.64,.984,a);
  }else if(row<=3.){
    float a=row-2.;
    v=cubic(lip,lip+vec2(.18,.4+fold*2.6)*steep,crest+vec2(-.27,1.96)*steep,crest+vec2(-1.4,.25)*steep,a);
    u=2.+a;wave=1.;back=a;
    seam=1.-smoothstep(.12,.68,a);
  }else{
    float a=row-3.;
    v=vec2(-1.69-1.4*steep-9.*a-144.*a*a*a,(h+.25*steep)*(1.-smoothstep(0.,.59,a)));
    u=3.+a*3.;back=1.;wave=1.-smoothstep(.0,.5,a);
  }
  float chop=.055*sin(x*1.72+v.x*1.63+time*2.7)+.036*cos(2.42*x-v.x*1.18-time*2.36);
  float detail=sin(x*5.2-time*2.8)+.69*sin(x*8.2+time*3.7)+.31*cos(x*16.5-time*5.2);
  v.y+=chop+seam*steep*detail*.105+.014*wave*sin(x*10.+v.x*4.+time*3.6);
  v.x+=seam*steep*(detail*.12+.21*sin(time*3.1+x));
  world=vec3(x,v.y,v.x);
  foamData=vec4(seam*steep,fold,crash,wave);
  chart=vec2(u,h);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,Le=`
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
`,it=`
uniform sampler2D foam;
uniform float time,travel,peak,level,intensity;
uniform vec4 body[2];
varying vec3 world;
varying vec4 foamData;
varying vec2 chart;
${Je}
${Le}
void main(){
  vec3 toEye=cameraPosition-world;
  float dist=length(toEye);
  vec3 V=toEye/dist;
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  if(dot(n,V)<0.)n=-n;
  float lip=foamData.x,fold=foamData.y,crash=foamData.z,wall=foamData.w;
  float u=chart.x,h=chart.y;
  float X=world.x+travel*.48;
  vec2 openUV=vec2(X,world.z-time*1.31);
  vec2 curlUV=vec2(X+sin(u*4.5+time*1.3)*.22,4.16*u+time*.92);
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
  vec3 aqua=mix(vec3(.018,.346,.415),vec3(.021,.274,.382),sunset);
  float zlight=clamp(.47+world.y*.14+n.y*.19+n.x*.12-.28*fold,0.,1.);
  float thickness=max(.21,4.68-world.y*.96+1.27*fold);
  vec3 transmission=exp(-lakeOpticalDepth(thickness,thickness*.53,thickness*.29));
  float subsurface=.46+.54*smoothstep(.22,.86,dot(-V,sun));
  vec3 backlit=vec3(.09,.75,.61)*transmission*(.71+.59*subsurface);
  vec3 col=mix(aqua*.67,aqua+backlit,zlight);
  float stripes=sin(uv.x*6.+A.r*8.+uv.y*1.2)*.5+.5;
  float caustic=exp(-abs(A.r-B.g)*22.)*(.28+.72*stripes);
  col+=vec3(.02,.108,.108)*caustic*wall;
  float ridge=1.-smoothstep(.0,.27,abs(u-.76));
  col+=vec3(.03,.125,.075)*ridge*(.33+.67*A.g);
  col*=.84+.14*B.g;
  col+=vec3(.014,.12,.16)*(A.r-.34);
  col*=.84+.18*n.y+.14*n.x;
  float inside=fold*smoothstep(.18,.9,u)*(1.-smoothstep(1.35,1.94,u));
  col*=1.-inside*.39;
  col+=vec3(.044,.19,.164)*smoothstep(1.05,1.56,u)*(1.-smoothstep(1.77,2.09,u));
  col=mix(col,mirror,clamp(fresnel*(1.-wall*.66)+.09,.06,.84));
  col+=vec3(1.,.84,.57)*(.44*pow(sunGlint,75.)+2.4*pow(sunGlint,870.));
  float shallow=(1.-smoothstep(-.6,.1,u))*.145;
  col+=shallow*vec3(.03,.54,.43)*caustic;
  // Thin lacing on the face advects down from the lip. The end of the
  // curling sheet and the impact zone use progressively denser froth.
  float lacery=smoothstep(.41,.83,A.r*.55+B.r*.47+C.r*.44);
  float stream=smoothstep(.58,.88,texture2D(foam,vec2(uv.x*.43+u*.17,u*.44-time*.21)).r+A.g*.34);
  float jet=smoothstep(.125,.61,texture2D(foam,uv*.63+vec2(.0,-time*.19)).g);
  float foamLine=lip*(.35+.52*A.r+.36*B.r+.23*jet)+wall*stream*.34;
  foamLine+=crash*(.76+A.r*.63+lacery*.33)*intensity;
  foamLine+=lacery*(.13+wall*.19+lip*.35);
  foamLine+=smoothstep(.68,.99,u)*(1.-smoothstep(1.,1.26,u))*.17;
  float lit=clamp(.31+.36*dot(n,sun)+.37*n.y+.19*jet+.17*B.g,0.,1.);
  vec3 chalk=mix(vec3(.42,.62,.63),vec3(.966,.98,.929),lit);
  float shore=-20.7-8.9*exp(-pow(abs((world.x+3.)/10.),2.))+2.8*sin(.17*world.x)+1.47*cos(world.x*.274);
  float shallows=world.z-shore;
  float swash=exp(-abs(shallows-1.66-.53*sin(time*1.2+world.x*.68)-.83*A.g)*1.64);
  col=mix(col,vec3(.21,.59,.58),.47*(1.-smoothstep(.2,6.,shallows)));
  foamLine+=swash*(.43+1.41*C.g);
  float shadeUnder=0.;
  float bead=0.;
  for(int j=0;j<2;j++){
    vec2 d=world.xz-body[j].xy;
    d.y+=d.x*body[j].w;
    float contact=1.-smoothstep(.02,.37,body[j].z);
    float boat=length(d*vec2(1.05,3.74));
    float pressure=exp(-boat*boat)*contact;
    float rail=exp(-abs(boat-.96-.41*C.g)*4.51)*contact;
    shadeUnder=max(shadeUnder,pressure);
    bead+=rail*(.39+.76*C.r);
    foamLine+=bead*.49;
    col+=vec3(.12,.14,.11)*bead;
  }
  col=mix(col,chalk,clamp(foamLine,0.,1.));
  col=mix(col,vec3(.025,.134,.175),shadeUnder*.67);
  col+=bead*.04;
  float mist=smoothstep(20.,100.,dist);
  col=mix(col,mix(vec3(.41,.72,.8),vec3(.78,.65,.61),sunset),mist*.86);
  gl_FragColor=vec4(col,1.);
}`;function ct(t,y,w){const e={time:{value:0},travel:{value:0},level:{value:0},peak:{value:0},intensity:{value:.3},sun:{value:new t.Vector3},sunset:{value:0},foam:{value:w.foam},body:{value:[new t.Vector4,new t.Vector4]}},c=[],i=[],m=[[-1,0,22],[0,1,46],[1,2,38],[2,3,26],[3,4,25]];let u=0;for(const[l,a,f]of m)for(let s=l===-1?0:1;s<=f;s++,u++){const b=l+(a-l)*s/f;for(let n=0;n<=242;n++){const v=n/121-1,d=13*v+Math.sign(v)*Math.abs(v)**9*169;c.push(d,b,0);const r=c.length/3-1;n&&u&&i.push(r-244,r-243,r,r-244,r,r-1)}}const o=new t.BufferGeometry;o.setAttribute("position",new t.Float32BufferAttribute(c,3)),o.setIndex(i);const h=new t.ShaderMaterial({uniforms:e,vertexShader:rt,fragmentShader:it,side:t.DoubleSide}),p=new t.Mesh(o,h);p.frustumCulled=!1,y.add(p);const x=new t.Mesh(new t.SphereGeometry(300,32,20),new t.ShaderMaterial({uniforms:e,side:t.BackSide,depthWrite:!1,vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
      }`,fragmentShader:`
      varying vec3 ray;
      uniform sampler2D foam;
      uniform float time;
      ${Le}
      void main(){
        vec3 n=normalize(ray);
        vec3 color=atmosphere(n);
        vec2 uv=n.xz/(max(.01,n.y)+.068)*vec2(.094,.24)+vec2(time*.003,0.);
        float mist=texture2D(foam,uv*.29).b*.61+texture2D(foam,uv*.88).r*.29+texture2D(foam,uv*1.8).g*.16;
        float cloud=smoothstep(.25,.64,mist)*smoothstep(.03,.21,n.y);
        vec3 painted=mix(vec3(1.,.985,.86),vec3(1.,.69,.45),sunset*.78);
        color=mix(color,painted,cloud*.72);
        gl_FragColor=vec4(color,1.);
      }`}));return y.add(x),x.renderOrder=-15,x.frustumCulled=!1,(l,a)=>{e.time.value=l.t,e.travel.value=l.travel,e.level.value=l.stage,e.peak.value=Pe(l),e.intensity.value=Ue(l),e.sunset.value=l.stage===2?.91:l.stage===1?.32:.03,e.sun.value.set(.492,l.stage===2?.149:.255,-.9).normalize(),a.forEach((f,s)=>e.body.value[s].set(f.x,f.z,f.altitude,l.p[s].yaw*.99))}}const{PI:W,sin:R,cos:he,sqrt:lt,abs:J,max:pe,min:ft}=Math,H="#102334",qe="#18384a",Ce="#fff0ce",ve="#fbb64c",ut=[{top:"#04ccb6",shade:"#046780",hat:"#ffb230",hair:"#31202b",skin:"#bc6848",light:"#e39162",stripe:"#f6edc4"},{top:"#ff4c47",shade:"#9e2548",hat:"#f96548",hair:"#53211e",skin:"#e69a68",light:"#fdb985",stripe:"#ffc361"}];function dt(t,y,w=14){const e=[],c=[];for(let m=0;m<y.length;m++)for(let u=0;u<w;u++){const[o,h,p,x=0,l=0]=y[m],a=u*ke/w;if(e.push(x+h*he(a),o,l+p*R(a)),m){const f=m*w+u,s=m*w+(u+1)%w;c.push(f-w,f,s,s,s-w,f-w)}}const i=new t.BufferGeometry;return i.setAttribute("position",new t.Float32BufferAttribute(e,3)),i.setIndex(c),i.computeVertexNormals(),i}function mt(t,y,w,e,c){const{group:i,Batch:m}=w,u=i(y),o=[],h=[],p=[],x=89,l=38;for(let d=0;d<=x;d++){const r=d/x,g=-1.03+r*2.21,M=Math.pow(pe(.001,R(W*r)),.51),k=.273*(1-.12*g)*M*(1-.16*pe(0,g-.41)),A=.004+.028*g*g+.109*Math.pow(pe(0,g/1.18),4)+.019*Math.pow(pe(0,-g),5);for(let B=0;B<l;B++){const j=B/l*ke,D=he(j)*k,z=.023+.009*R(W*r),F=.063*Math.exp(-r*46)*(1-Math.abs(D)/.3);if(o.push(g+F,A+R(j)*z*(R(j)<0?.86:1),D),h.push(r,.5+D/.66),d){const q=d*l+B,C=d*l+(B+1)%l;p.push(q-l,C-l,q,C-l,C,q)}}}const a=new t.BufferGeometry;a.setAttribute("position",new t.Float32BufferAttribute(o,3)),a.setAttribute("uv",new t.Float32BufferAttribute(h,2)),a.setIndex(p),a.computeVertexNormals();const f=document.createElement("canvas");f.width=1024,f.height=256;const s=f.getContext("2d");s.fillStyle=e.top,s.fillRect(0,0,1024,256),s.fillStyle=Ce,s.fillRect(0,49,1024,158);for(let d=0;d<185;d++)s.fillStyle=d%2?"#ac693712":"#ffecc025",s.fillRect(d*131%512,41+d*31%158,253+d*61%258,1);s.fillStyle=e.shade,s.fillRect(0,37,1024,8),s.fillRect(0,211,1024,8),s.fillRect(0,123,1024,10),s.fillStyle=ve,s.fillRect(0,126,1024,4);for(let d=0;d<5;d++)s.fillStyle=d%2?e.shade:H,s.fillRect(118,63+d*27,238,23);for(const[d,r]of[[56,e.shade],[47,e.top],[38,Ce],[28,H],[15,ve]])s.beginPath(),s.arc(821,128,d,0,ke),s.fillStyle=r,s.fill();s.fillStyle=e.shade,s.beginPath(),s.moveTo(904,0),s.lineTo(1024,0),s.lineTo(1024,256),s.lineTo(963,256),s.fill();for(let d=0;d<570;d++){const r=103+d*89%594,g=77+d*23%102;s.fillStyle=d%2?"#ffffff54":"#76644d1f",s.fillRect(r,g,2+d%8,1)}for(const d of[64,192])s.fillStyle="#284448",s.fillRect(0,d,1024,2);s.fillStyle="#fff6d9",s.font="italic 900 23px Arial",s.textAlign="center",s.fillText(c?"02":"01",167,135);const b=new t.CanvasTexture(f);b.colorSpace=t.SRGBColorSpace,b.anisotropy=4;const n=new t.Mesh(a,new t.MeshPhongMaterial({map:b,side:t.DoubleSide,specular:9740203,shininess:68}));u.add(n);const v=new m;for(const d of[-1,0,1]){const r=-.82+J(d)*.18,g=new t.Shape;g.moveTo(.105,.01),g.quadraticCurveTo(.025,-.098,-.147,-.125),g.quadraticCurveTo(-.063,-.055,-.077,.011),g.closePath();const M=new t.ExtrudeGeometry(g,{depth:.012,bevelSegments:1,bevelThickness:.003,bevelSize:.003,curveSegments:7});v.add(M,d?e.shade:ve,r,-.003,d*.118,1,1,1,d*.11),M.dispose()}return v.cyl(H,-.91,.074,0,.025,.025),v.mesh(u),u}function pt(t,y,w,e,c){const{Batch:i,group:m}=y,u=m(w),o=new i;function h(n,v,d){const r=dt(t,d,18);n.add(r,v,0,0,0,1,1,1),r.dispose()}const p=c?.88:1;h(o,H,[[-.092,.111,.073],[-.061,.16,.112],[.014,.179,.12],[.097,.157,.113],[.142,.147,.109]]),h(o,e.top,[[.064,.159,.116],[.103,.158,.116],[.169,.148*p,.098],[.241,.16*p,.104],[.328,.193*p,.123,0,.011],[.392,.204*p,.124,0,.012],[.451,.204*p,.112],[.497,.184*p,.098],[.526,.126,.081],[.548,.074,.06]]),h(o,e.shade,[[.044,.171,.121],[.067,.165,.117],[.103,.161,.119]]),h(o,e.stripe,[[.103,.16,.119],[.111,.161,.119]]),h(o,e.skin,[[.492,.107,.071,0,-.01],[.551,.069,.06,0,.002],[.591,.062,.06,0,.011],[.641,.067,.062,0,.025]]),o.cyl(e.shade,0,.535,0,.086,.021);for(const n of[-1,1]){const v=[[.071,.529,.057],[.139,.472,.081],[.164,.407,.089],[.143,.355,.094],[.12,.269,.082],[.119,.123,.068]];for(let d=1;d<v.length;d++){const[r,g,M]=v[d-1],[k,A,B]=v[d];o.bar(e.shade,[n*r*p,g,M],[n*k*p,A,B],.0055)}o.bar(e.stripe,[n*.069,.529,.062],[n*.154*p,.455,.086],.0034),o.ball(e.top,n*.181*p,.443,0,.065,.068,.078),o.ball(H,n*.081,-.017,-.029,.09,.097,.103)}o.cyl(H,-.079,.391,.13,.035,.013,W/2),o.cyl(e.stripe,-.079,.391,.139,.024,.007,W/2),o.cyl(e.top,-.079,.391,.144,.016,.006,W/2),o.soft(e.shade,0,.324,-.114,.056,.325,.016),o.soft(H,0,.344,-.126,.009,.302,.012),o.soft(ve,0,.471,-.134,.019,.048,.008);const x=o.mesh(u);x.material.specular.setHex(1451567),x.material.shininess=21;const l=m(u,0,.619,.04),a=new i;h(a,e.skin,[[-.029,.028,.03,0,.052],[-.016,.049,.054,0,.038],[.007,.073,.078,0,.021],[.041,.081,.088,0,.015],[.073,.086,.096,0,.009],[.098,.087,.098,0,.002],[.13,.089,.101,0,.003],[.165,.088,.102],[.195,.071,.084],[.217,.037,.056],[.225,.002,.002]]),h(a,e.skin,[[.046,.014,.009,0,.105],[.054,.017,.018,0,.112],[.069,.012,.016,0,.111],[.111,.007,.006,0,.099]]),a.ball(c?"#9a4d3c":"#673a31",0,.019,.103,.024,.004,.004),a.ball(e.light,0,.014,.104,.019,.003,.003);for(const n of[-1,1])a.ball(e.skin,n*.089,.079,-.002,.016,.029,.018),a.ball("#975a43",n*.102,.082,0,.004,.017,.009),a.ball("#f9e3c6",n*.035,.089,.094,.015,.006,.006),a.ball("#261d21",n*.035+.004,.089,.099,.005,.006,.003),a.bar(e.hair,[n*.017,.109,.103],[n*.048,.112,.091],.0042),a.bar(e.hair,[n*.048,.112,.091],[n*.057,.106,.081],.003),a.ball("#fff3d0",n*.036+.006,.091,.103,.0017,.0017,.0017),c&&a.ball(ve,n*.098,.054,.001,.006,.006,.006);h(a,e.hair,[[.002,.048,.039,0,-.048],[.043,.087,.063,0,-.049],[.119,.098,.092,0,-.028],[.15,.099,.114,0,-.009],[.189,.091,.109,0,-.013],[.224,.063,.078,0,-.017],[.238,.005,.004,0,-.027]]);for(let n=-8;n<=8;n++){const v=n*.0108,d=.105-.054*(n/8)**2,r=.139-.032*(n/8)**2,g=n%4===0?c?"#79391e":"#453439":e.hair,M=[[v,r,d],[v+.006,r+.04,d-.005],[v+.014,.228-J(v)*.57,.04],[v+.011,.239-J(v)*.61,-.025],[v*.88,.19-J(v)*.49,-.107]];for(let k=1;k<M.length;k++)a.bar(g,M[k-1],M[k],.0075)}if(c){a.cyl("#c04e32",0,.157,-.102,.036,.065,W/2),h(a,e.hair,[[.071,.048,.035,0,-.158],[.111,.073,.07,0,-.154],[.162,.082,.083,0,-.151],[.193,.063,.065,0,-.153],[.211,.019,.03,0,-.144]]),a.cyl(e.hat,0,.167,-.023,.111,.015);for(let n=0;n<4;n++)a.bar("#8b4a2d",[-.046+.007*n,.18,-.218],[.053,.156-.012*n,-.215],.003)}else{h(a,e.hat,[[.138,.103,.113,0,-.002],[.159,.101,.116,0,-.002]]),a.soft(e.shade,0,.151,.116,.046,.016,.004),a.bar(e.hat,[-.016,.144,-.104],[-.093,.068,-.135],.009),a.bar(e.hat,[0,.143,-.108],[-.031,.09,-.152],.008);for(let n=-6;n<=6;n++)a.bar("#653e31",[n*.008,-.008,.09-J(n)*.003],[n*.008,-.022,.077-J(n)*.003],.0026)}const f=a.mesh(l);f.material.shininess=25,f.material.specular.setHex(1643021);const s=[];function b(n,v,d=[]){const r=new i;h(r,v,n);for(const[M,k,A,B]of d)r.cyl(M,0,k,0,A,B);return r.mesh(w)}for(const n of[-1,1]){const v=b([[-.12,.045,.055],[.03,.094,.09],[.28,.104,.1],[.52,.092,.091],[.91,.07,.068],[1.06,.03,.04]],qe,[[e.shade,.55,.094,.12],[e.top,.665,.087,.051]]),d=b([[-.07,.043,.05],[.07,.067,.068],[.31,.076,.078],[.62,.059,.062],[.98,.037,.043],[1.06,.033,.036]],H,[[e.shade,.34,.076,.065],[e.top,.789,.053,.041]]),r=m(w),g=new i;g.ball(qe,0,0,0,.071,.077,.076),g.mesh(r);const M=new i;M.ball(e.skin,0,.052,.037,.054,.043,.133),M.ball(e.skin,0,.084,-.006,.048,.066,.064),M.ball(e.skin,0,.036,.157,.059,.024,.055);for(let z=0;z<5;z++)M.ball(e.light,(z-2)*.019,.031,.19-.004*z,.011,.014,.022);n===-1&&M.cyl(H,0,.105,0,.055,.035);const k=M.mesh(w),A=b([[-.11,.037,.035],[0,.081,.079],[.37,.074,.071],[.77,.058,.064],[.98,.046,.049],[1.07,.04,.04]],e.top,[[e.shade,.59,.066,.125],[e.stripe,.76,.062,.052]]),B=b([[-.14,.023,.025],[.04,.049,.052],[.28,.054,.055],[.73,.041,.042],[1.02,.033,.033]],e.skin,[[e.shade,.859,.04,.095]]),j=new i;h(j,e.skin,[[-.092,.036,.016],[-.058,.044,.019],[-.026,.034,.021],[.01,.027,.02]]);for(let z=0;z<4;z++){const F=(z-1.5)*.018,q=[.073,.085,.078,.061][z],C=[F,-.08,.002],E=[F*1.18,-.08-q*.48,.009],_=[F*1.31,-.08-q*.78,.017],$=[F*1.29,-.08-q,.028];j.bar(e.skin,C,E,.009),j.bar(e.skin,E,_,.0079),j.bar(e.light,_,$,.0064),j.ball(e.light,...$,.0064,.0063,.006)}j.bar(e.skin,[-n*.021,-.026,0],[-n*.047,-.049,.009],.014),j.bar(e.skin,[-n*.047,-.049,.009],[-n*.058,-.084,.026],.0105);const D=j.mesh(w);s.push({d:n,upper:v,lower:d,thigh:r,ankle:k,arm:A,fore:B,palm:D})}return{joints:s,body:u,head:l}}function Ve(t,y,w,e){const c=ut[e],i=w.group(y),m=mt(t,i,w,c,e),{joints:u,body:o,head:h}=pt(t,w,i,c,e),p=(..._)=>new t.Vector3(..._),x=p(0,1,0),l=p(),a=p(),f=p(),s=p(),b=p(),n=p(),v=p(),d=p(),r=p(),g=p(),M=p(),k=p(),A=p(),B=new t.Matrix4,j=new t.Quaternion,D=new t.BufferGeometry,z=new t.BufferAttribute(new Float32Array(48),3);D.setAttribute("position",z);const F=new t.Line(D,new t.LineBasicMaterial({color:"#272331"}));F.frustumCulled=!1,i.add(F);const q=new t.Mesh(new t.CircleGeometry(1,30),new t.MeshBasicMaterial({transparent:!0,opacity:.31,color:14411,depthWrite:!1,side:t.DoubleSide}));q.scale.set(1.02,.26,1),y.add(q);function C(_,$,S){l.copy(S).sub($),_.position.copy($),_.scale.y=l.length(),_.quaternion.setFromUnitVectors(x,l.normalize())}function E(_,$,S,N,O){a.copy(_).lerp($,.5),l.copy($).sub(_);const ie=l.length()*.5;l.normalize(),f.copy(S).addScaledVector(l,-l.dot(S)).normalize(),N.copy(a).addScaledVector(f,lt(pe(36e-5,O*O-ie*ie)))}return function($,S,N){const O=$.t,ie=N.altitude;S.fallen&&1-I(0,.55,S.fallen);const Z=S.air?1-S.air/S.span:0,ae=R(Z*W),we=$.mode!=="ride",G=T(S.stance*.86+ae*.54+(S.grab?.26:0)+S.wet*.72+J(S.v)*.2,0,1),ce=N.y+.01;i.position.set(N.x,ce,N.z),i.rotation.y=-S.spin;const se=xe($,S.x-.4,T(S.u-S.yaw*.12,0,1)),ye=xe($,S.x+.4,T(S.u+S.yaw*.12,0,1));k.set(.8,ye.y-se.y,ye.z-se.z).normalize();const ue=N.angle*.82+.031*R(O*3+e)-.09*S.yaw;M.set(0,-R(ue),he(ue)),A.crossVectors(M,k).normalize(),M.crossVectors(k,A).normalize(),m.quaternion.setFromRotationMatrix(B.makeBasis(k,A,M)),S.air&&(j.setFromEuler(m.rotation.clone().set(.13*R(Z*ke),-.27*R(Z*W),.52*he(Z*W))),m.quaternion.slerp(j,I(0,.22,Z)*(1-I(.7,1,Z)))),S.fallen&&(m.rotation.z+=R(S.fallen*9)*.39),q.position.set(S.x,N.y-ie+.004,N.z+.017),q.rotation.x=-W*.5+N.angle,q.material.opacity=0,q.visible=!1;const le=S.fallen?ft(1,S.fallen*2.1):0,X=T(S.v*.55+S.vx*.084,-.82,.82),Ee=.775-.261*G-.075*J(X)+.014*R(O*3.7+e);o.position.set(-.061-.096*G+.071*X,Ee-le*.82,.037-.035*G-.046*X),o.rotation.set(.223+.67*G-.16*X,.55+.32*S.yaw,-.146-.26*X+.038*R(O*2+e)),h.rotation.set(-o.rotation.x*.82+.039*he(O*2),.42+.11*R(O*1.6+e)-.21*S.yaw,.046);for(const V of u){const P=V.d;if(n.set(P*.382-.039,.034,P*.026),V.ankle.position.copy(n).applyQuaternion(m.quaternion),V.ankle.quaternion.copy(m.quaternion),V.ankle.rotateY(P===1?.79:.044),n.copy(V.ankle.position).add(s.set(0,.096,0).applyQuaternion(V.ankle.quaternion)),b.set(.109*P,-.026,0).applyQuaternion(o.quaternion).add(o.position),E(b,n,s.set(P===1?.83:-.08,.16,.95),v,.446),V.thigh.position.copy(v),C(V.upper,b,v),C(V.lower,v,n),P===-1){const de=s.set(-.91,.071,0).applyQuaternion(m.quaternion);for(let ge=0;ge<16;ge++){const me=ge/15;z.setXYZ(ge,ne(de.x,n.x,me),ne(de.y,n.y,me)+R(W*me)*.097,ne(de.z,n.z,me)-R(W*me)*.091)}z.needsUpdate=!0}d.set(P*.203,.425,-.015).applyQuaternion(o.quaternion).add(o.position);const Ne=we?.47:.64+.059*J(X),Xe=P===1?1.02:.87;r.set(P*Ne-.06*G,Xe-G*(P===1?.49:.72)+P*.105*R(O*2.2+e)+P*X*.36,P===1?.183+X*.14:-.183-.259*G),S.grab&&P===-1&&r.set(-.29,.086,.199).applyQuaternion(m.quaternion),S.air&&P===1&&(r.y+=.276*ae),we&&(r.y-=.201),r.y-=le*.78,l.copy(r).sub(d).clampLength(.16,.651),r.copy(d).add(l),E(d,r,s.set(P*.19,-1,-.34),g,.327),C(V.arm,d,g),C(V.fore,g,r),V.palm.position.copy(r),V.palm.rotation.set(-.31,P*.39,P*(.85-.29*X));for(const de of[V.thigh,V.ankle,V.lower,V.upper,V.arm,V.fore,V.palm])de.visible=le<.76}return i}}const{sin:Me,min:Re,max:$e,abs:ht}=Math;function Fe(t,y,w,e){const c=new t.BufferGeometry,i=new t.BufferAttribute(new Float32Array(280*3),3),m=new t.BufferAttribute(new Float32Array(280*2),2),u=[];for(let l=0;l<39;l++)for(let a=0;a<6;a++){const f=l*7+a;u.push(f,f+7,f+1,f+7,f+1,f+8)}c.setAttribute("position",i),c.setAttribute("uv",m),c.setIndex(u);const o={value:0},h={value:0},p=new t.ShaderMaterial({uniforms:{foam:{value:w},time:o,power:h,accent:{value:new t.Color(e?"#ff9576":"#65ffdd")}},depthWrite:!1,side:t.DoubleSide,transparent:!0,vertexShader:`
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
      }`}),x=new t.Mesh(c,p);return x.frustumCulled=!1,y.add(x),l=>{const a=l.p[e].trail;let f=0,s=null;for(let b=a.length-1;b>=0;b--){const n=a[b],v=l.t-n.t;if(s&&s-n.t>.12)break;s=n.t;for(let d=0;d<7;d++){const r=(d-3)/3,g=n.x+l.travel-2*v-.51-v*9.6,M=T(n.u+r*(n.width+v*.61)/5.4,0,.99),k=xe(l,g,M);i.setXYZ(f*7+d,g,k.y+.049,k.z+.016),m.setXY(f*7+d,r,v)}f++}o.value=l.t,h.value=Re(1,l.p[e].wind),c.setDrawRange(0,$e(0,f-1)*36),i.needsUpdate=m.needsUpdate=!0,x.visible=l.mode==="ride"||l.mode==="out"}}function vt(t,y){const e=new t.BufferGeometry,c=new t.BufferAttribute(new Float32Array(6700*3),3),i=new t.BufferAttribute(new Float32Array(6700*3),3);c.setUsage(t.DynamicDrawUsage),i.setUsage(t.DynamicDrawUsage),e.setAttribute("position",c),e.setAttribute("sizeAlpha",i);const m=new t.ShaderMaterial({transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),u=new t.Points(e,m);u.frustumCulled=!1,u.renderOrder=8,y.add(u);let o=0;return{add(h,p,x,l,a,f=0){a<.01||l<.002||o>=6700||(c.setXYZ(o,h,p,x),i.setXYZ(o++,l,a,f))},flush(){e.setDrawRange(0,o),o=0,c.needsUpdate=i.needsUpdate=!0}}}function xt(t,y,w){const e=[Fe(t,y,w,0),Fe(t,y,w,1)],c=vt(t,y),i=je(129),m=Array.from({length:6700},()=>[i(),i(),i(),i(),i()]);let u=!1;return{detail(o){u=o},update(o,h){const p=o.t,x=Ue(o),l=Pe(o);for(const s of e)s(o);let a=0;const f=u?62:110;for(let s=0;s<f;s++){const b=-8.5+(l+10.7)*s/f,n=Be(o,b),v=I(.2,2.4,n.h),d=-1.69+(.17+4.31*n.fold)*v,r=$e(.02,n.h+(.24-.98*n.fold-n.crash*3.44)*v),g=(.13+.74*n.crash+.19*n.fold)*x;for(let M=0;M<30;M++){const[k,A,B,j,D]=m[a++],z=(k+p*(.72+1.06*A))%1,F=b+(B-.5)*.44-z*.83,q=r+(.07+j*.34)*Me(12*b+p*3.4)+(4.3*A*z-5.6*z*z)*g,C=d+z*(.28+D*.98)+Me(6*b+p*3)*.17,E=M%6===0;c.add(F,q,C,E?.41+.81*z:.019+B*.051,(1-z)*(E?.24:.69)*v,E?1:0)}}for(let s=0;s<(u?370:1100);s++){const[b,n,v,d,r]=m[a++],g=-8+15*v,M=(p*.84+b)%1,k=Be(o,g);c.add(g-.74*M,k.h+.32+Me(M*3.14)*(.3+r*.69),-2.1-n*M*.84,d>.92?.68:.011+n*.039,(1-M)*.39*x,d>.92?1:0)}for(let s=0;s<2;s++){const b=o.p[s],n=h[s],v=T((.37-n.altitude)*4,0,1),d=(o.mode==="ride"?.41:.11)+.42*ht(b.v)+b.foam*1.27+b.wet+Re(1,b.fallen);for(let r=0;r<(u?214:590);r++){const[g,M,k,A,B]=m[a++],j=(g+p*(1.66+M*1.31))%1,D=r%2?1:-1,z=n.x-.35-j*(1.2+k*1.32),F=T(b.u-b.yaw*j*.3+D*j*(.05+A*.14),0,1),q=xe(o,z,F),C=r%8===0,E=Me(j*3.14)*(.12+A*.76)*d;c.add(z,q.y+.036+E,q.z+.062+D*j*.32,C?.39+j*.52:.022+B*.033,(1-j)*(C?.39:.95)*v,C?1:0)}}c.flush()}}}const{abs:Ae,sin:L,cos:K,max:Ie,pow:_e,PI:ee}=Math,be=t=>-20.7-8.9*Math.exp(-(((t+3)/10)**2))+2.8*L(.17*t)+1.47*K(t*.274),Ge=(t,y)=>Math.exp(-((t/y)**2));function Se(t,y){return .37*K(.46*t+.26*y)+.31*L(.28*t-.41*y)+.19*K(1.33*t+.82*y)+.074*L(t*2.9+y*1.77)+.036*K(t*6.7-y*4.41)}function fe(t,y){const w=be(t)-y;if(w<0)return w*.19;const e=Ge(t-12,7.4)+.92*Ge(t+24,9.5),c=3.8+2.1*L(t*.23+1)+.36*K(t*1.3)-1.6*e,i=Se(t,y),m=I(c-.4,c+2.56,w);let u=.135*w+i*.095+m*(.49+3.28*e+i*(.7+e));return u+=I(6,26,w)*(.41+.4*e)*Ie(0,6+9*L(t*.16+1.4)+3.74*L(t*.36+y*.14)+i*7.9),u}function bt(t,y,w){const i=[],m=[],u=[],o=[];for(let x=0;x<=65;x++)for(let l=0;l<=276;l++){const a=-56+l*116/276,f=-2.65+9*x/65+38*(x/65)**2,s=be(a)-f,b=fe(a,s);i.push(a,b,s),u.push(a*.118,(s-1.37*b)*.116);const n=i.length/3-1;o.push(I(.06,1.42,b)),x&&l&&m.push(n-276-2,n-276-1,n,n,n-1,n-276-2)}const h=new t.BufferGeometry;h.setAttribute("position",new t.Float32BufferAttribute(i,3)),h.setAttribute("uv",new t.Float32BufferAttribute(u,2)),h.setAttribute("wet",new t.Float32BufferAttribute(o,1)),h.setIndex(m),h.computeVertexNormals();const p=new t.MeshStandardMaterial({map:w.grass,side:t.DoubleSide,roughness:.91});p.onBeforeCompile=x=>{x.uniforms.beach={value:w.sand},x.uniforms.bedrock={value:w.rock},x.vertexShader=`attribute float wet; varying float dry; varying vec3 coast,N;
`+x.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 dry=wet;coast=position;N=normal;`),x.fragmentShader=`varying float dry; varying vec3 coast,N; uniform sampler2D beach,bedrock;
`+x.fragmentShader.replace("#include <map_fragment>",`
      float slope=1.-abs(normalize(N).y);
      vec3 base=texture2D(map,vMapUv).rgb*vec3(.68,.92,.62);
      vec3 shore=texture2D(beach,vMapUv*1.7).rgb*vec3(1.37,1.23,1.09);
      vec3 rocks=texture2D(bedrock,vMapUv*1.04).rgb*vec3(.86,.83,.8);
      float striations=.81+.19*smoothstep(.1,.95,sin(coast.y*6.3+.52*coast.x+rocks.r*3.2));
      float grit=smoothstep(.13,.43,slope+.17*base.g);
      vec3 bank=mix(base,rocks*striations,grit);
      bank=mix(shore,bank,smoothstep(.49,1.4,coast.y+.22*base.r+.13*grit));
      diffuseColor.rgb*=bank*(.55+.45*dry);
    `)},y.add(new t.Mesh(h,p))}function wt(t,y,w,e,c){const i=[],m=[],u=[],o=[];for(let x=0;x<=25;x++)for(let l=0;l<=218;l++){const a=x/25,f=-139+l*1.2,s=-55-c*24-a*17-4.14*L(.079*f+c)+3.2*Se(.49*f,x*.37),b=Se(f*.51,s*.32),n=7+5*c+5*L(.103*f+c*7.4)+2.9*L(.195*f+.42*s*.2),v=.46+.51*I(1,19,Ae(f+6+c*7)),d=-1.66+a*(n*v+3.4*b)+.68*e();i.push(f,d,s),m.push(.082*f+.023*s,.122*d+.069*s);const r=.72+.23*b+.037*d;o.push(.48*r,.78*r,.79*r);const g=i.length/3-1;l&&x&&u.push(g-220,g-219,g,g,g-1,g-220)}const h=new t.BufferGeometry;for(const[x,l,a]of[["position",i,3],["uv",m,2],["color",o,3]])h.setAttribute(x,new t.Float32BufferAttribute(l,a));h.setIndex(u),h.computeVertexNormals();const p=new t.MeshLambertMaterial({map:w.grass,vertexColors:!0,side:t.DoubleSide});y.add(new t.Mesh(h,p))}function yt(t,y,w,e){const c=new t.DodecahedronGeometry(1,1),i=c.getAttribute("position");for(let x=0;x<i.count;x++){const l=i.getX(x),a=i.getY(x),f=i.getZ(x),s=.071*L(12*l+14*a)+.088*K(f*12-a*4.6);i.setXYZ(x,l*(1+s),Math.min(a*.91,.69)+s,f*(1+.4*s))}c.computeVertexNormals();const m=new t.MeshStandardMaterial({map:w.rock,normalMap:w.normal,normalScale:new t.Vector2(.77,.77),roughness:.87}),u=new t.InstancedMesh(c,m,336),o=new t.Object3D,h=new t.Color;let p=0;for(const[x,l]of[[-28,15],[-14,4],[10,7],[18,14],[31,10],[44,9]])for(let a=0;a<55;a++){const f=x+l*(e()-.5),s=e()*6.9-1.58,b=be(f)-s,n=.086+_e(e(),2.8)*(1.18+Ie(0,s)*.29);o.position.set(f,fe(f,b)-n*.21,b),o.scale.set(1.27*n,(.61+e()*.61)*n,n),o.rotation.set(e()*.37,e()*ee,.27*e()),o.updateMatrix(),u.setMatrixAt(p,o.matrix);const v=(s<1?.41:.61)+e()*.4;u.setColorAt(p++,h.setRGB(v,.98*v,.95*v))}u.count=p,y.add(u)}function gt(t,y,w,e){const c=[],i=[],m=[],u=[],o=[];function h(l,a,f,s,b,n,v,d,r,g,M){const k=c.length/3,A=s*.5*K(n),B=s*.5*L(n),j=.025*b*L(4*l+f);c.push(l-A,a,f-B,l+A,a,f+B,l+A+j,a+b,f+B,l-A+j,a+b,f-B),u.push(k,k+1,k+2,k,k+2,k+3),i.push(v,1-d-g,v+r,1-d-g,v+r,1-d,v,1-d);for(let D=0;D<4;D++){o.push(0,.72,.69);const z=M*(D<2?.36:1.11);m.push(z*.8,z*.94,z*.83)}}for(let l=0;l<2400;l++){const a=e()*104-56,f=be(a)-2-e()**1.17*39,s=fe(a,f);if(s<1.14||s>17||Ae(a-8)<5&&f>-29||Ae(a)<6&&f>-35)continue;const b=Math.floor(e()*6),n=.67+e()*1.51,v=n*(b===5?2.4:3.1),d=e()*ee,r=.66+.24*e()+.11*L(a);for(const g of[d,d+ee*.5])h(a,s-n*.18,f,n,v,g,b*.15625+.001,.001,.153,.395,r)}for(let l=0;l<1020;l++){const a=e()*83-39,f=be(a)-1.4-12*e(),s=fe(a,f);if(s<.72||a>4&&a<10&&f>-28)continue;const b=.42+e()*1.7,n=Math.floor(e()*4),v=e()*ee;for(const d of[v,v+ee*.5])h(a,s-.14,f,b,b*.9,d,.25*n+.001,.801,.247,.196,.92+e()*.21)}const p=new t.BufferGeometry;for(const[l,a,f]of[["position",c,3],["uv",i,2],["normal",o,3],["color",m,3]])p.setAttribute(l,new t.Float32BufferAttribute(a,f));p.setIndex(u);const x=new t.MeshLambertMaterial({map:w.forest,side:t.DoubleSide,alphaTest:.39,vertexColors:!0});y.add(new t.Mesh(p,x))}function Mt(t,y,w,e,c){const i=je(c);for(let o=0;o<3;o++)wt(t,y,w,i,o);bt(t,y,w),yt(t,y,w,i),gt(t,y,w,i);const m=new t.Group;y.add(m);const u=[];for(let o=0;o<3;o++){const h=new t.ShaderMaterial({transparent:!0,depthWrite:!1,uniforms:{time:{value:0},foam:{value:w.foam},warm:{value:0}},vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`
      varying vec2 q;uniform sampler2D foam;uniform float time,warm;
      void main(){
        float v=texture2D(foam,q*vec2(2.6,.42)+vec2(time*.0028,0.)).g;
        float a=pow(max(.0,1.-q.y),2.8)*(.38+v*.46);
        gl_FragColor=vec4(mix(vec3(.72,.875,.89),vec3(.97,.739,.53),warm),a);
      }`}),p=new t.Mesh(new t.PlaneGeometry(196,17+o*2.2),h);p.position.set(-3,7.7+o,-36-o*21),u.push(h),m.add(p)}return o=>{for(const h of u)h.uniforms.time.value=o.t,h.uniforms.warm.value=o.stage===2?1:0}}function kt(t,y,w,e){const c=new w.Batch(!0),i=[],m=[],u=[],o=new t.Color;for(const[p,x,l]of[[-18,-26,5.2],[-16,-25,3.88],[-12,-26,5.22],[3,-25,4.18],[5,-26,4.76],[13,-22,4.63],[15,-21,6.14],[19,-23,5.02],[22,-22,4.63]]){const a=fe(p,x);if(a<.22)continue;const f=l*(e()-.54)*.44;let s=[p,a-.25,x];for(let v=1;v<=21;v++){const d=v/21,r=[p+f*(2*d-d*d),a+l*d,x+.28*L(ee*d)];c.bar(v%3?"#674d39":"#987257",s,r,l*(.024-d*.009)),s=r}const b=p+f,n=a+l;for(let v=0;v<17;v++){const d=v*2.4,r=l*(.32+.17*e()),g=.39-v*.036,M=(k,A)=>[b+K(d)*r*k+L(d)*A,n+r*(.415*L(k*ee*.91)+g*k)-Ae(A)*.79,x+L(d)*r*k-K(d)*A];for(let k=0;k<13;k++){const A=k/13,B=(k+1)/13;for(const j of[-1,1]){const D=r*.13*j*_e(L(ee*(A+.025)),.67),z=i.length/3;i.push(...M(A,0),...M(B+.07,D),...M(B+.092,D*.92),...M(B,0)),m.push(z,z+1,z+2,z,z+2,z+3),o.set(["#466839","#63943b","#314c32","#9cb846"][v%4]).multiplyScalar(.61+e()*.57);for(let F=0;F<4;F++)u.push(o.r,o.g,o.b)}}}}const h=new t.BufferGeometry;h.setAttribute("position",new t.Float32BufferAttribute(i,3)),h.setAttribute("color",new t.Float32BufferAttribute(u,3)),h.setIndex(m),h.computeVertexNormals(),y.add(new t.Mesh(h,new t.MeshLambertMaterial({vertexColors:!0,side:t.DoubleSide}))),c.mesh(y)}const{sin:U,cos:Y,abs:At,PI:re,max:zt}=Math,ze="#623929",te="#c83c21",oe="#fff7e4",Q="#20374a";function St(t,y,w){const e=new y.Batch(!0),c=18,i=-18,m=4.32;e.box("#ba9570",c,m-.18,i,5,.62,4);for(let o=0;o<21;o++){const h=c-2.8-o*.39,p=m-.065*o;e.box("#9a8a73",h,p-.04,i+2.12,.48,.15,.98),o%3||e.cyl(ze,h,p+.46,i+2.57,.038,.97),o&&e.bar("#5e4834",[h,p+.85,i+2.57],[h+.4,p+.92,i+2.57],.023)}for(let o=0;o<5;o++){const h=1.27-o*.117,p=new t.CylinderGeometry(h-.117,h,1.64,24);e.add(p,o%2?te:oe,c,m+.82+o*1.64,i,1,1,1),p.dispose(),e.cyl("#7c4840",c,m+o*1.64+.013,i,h+.01,.037);for(const x of[-1,1])e.box(Q,c+x*(h-.036),m+o*1.64+.99,i,.109,.572,.354),e.box("#91bac1",c+x*(h+.018),m+o*1.64+.99,i,.024,.439,.199);e.box(Q,c,m+1.02+o*1.64,i+h-.02,.29,.47,.14)}e.cyl(Q,c,m+8.17,i,1.3,.22),e.cyl(oe,c,m+8.34,i,1.15,.16),e.cyl("#6e9aa2",c,m+8.96,i,.74,1.22);for(let o=0;o<13;o++){const h=o*re*2/13;e.cyl(Q,c+Y(h)*.757,m+9,i+U(h)*.757,.039,1.26),e.cyl(Q,c+Y(h)*1.22,m+8.58,i+U(h)*1.22,.031,.7);const p=h+re*2/13;e.bar(Q,[c+Y(h)*1.22,m+8.93,i+U(h)*1.22],[c+Y(p)*1.22,m+8.93,i+U(p)*1.22],.039)}e.cyl(Q,c,m+9.64,i,1.07,.19),e.ball(te,c,m+9.69,i,1.05,.58,1.05),e.cyl(Q,c,m+10.46,i,.046,.78),e.ball("#ffc361",c,m+10.92,i,.118,.18,.118),e.box(oe,14.8,m+1.03,i,3.42,2,2.85),e.box(Q,14.49,m+.76,i+1.42,.77,1.52,.069),e.box("#50878b",15.6,m+1.21,i+1.46,.82,.76,.04);for(const o of[-1,1])e.box(te,14.84+o*.88,m+2.21,i,2.08,.2,3.38,0,0,-o*.39);e.mesh(w);const u=new t.Mesh(new t.SphereGeometry(.37,10,8),new t.MeshBasicMaterial({color:16770195}));return u.position.set(c,m+8.94,i+.69),w.add(u),u}function jt(t,y,w){const e=new t.Batch(!0),c=(i,m,u,o,h,p,x)=>e.box(x,i,m,u,o,h,p);for(const i of[-8,9,25]){for(let u=0;u<5;u++){const o=i+u*1.44;e.cyl(ze,o,1.29,-17,.107,3.12),e.cyl(oe,o,2.75,-17,.124,.28),c(o,1.84,-19,1.43,.26,5.2,"#8e6744")}c(i+2.51,3.27,-19,4.63,2.7,3.4,oe);for(let u=0;u<3;u++)c(i+1.3+u*1.31,3.59,-19+1.72,.92,1.25,.11,"#457982");for(const u of[-1,1])e.box(i===9?te:"#246975",i+2.5+u*1.28,4.95,-19,3.21,.18,4.28,0,0,-u*.41)}for(const i of[-1,1]){const m=-27+i*1.14;for(const u of[6,25])c(u,6.4,m,.52,13,.63,te),c(u,12.31,m,1.21,.51,.81,"#e35f39"),c(u,1.15,m,1.52,2.8,1.59,Q);c(15,5.44,m,58,.48,.48,te);for(let u=0;u<58;u++){const o=u-14,h=6.18+6.46*(.5+.5*Y((o-6)*re*2/19));u%2===0&&c(o,5.6+(h-5.6)*.5,m,.072,h-5.6,.072,"#7b3b2f");const p=6.18+6.46*(.5+.5*Y((o-5)*re*2/19));e.bar(te,[o,h,m],[o+1,p,m],.079)}}c(15,5.42,-27,58,.24,2.36,ze),e.mesh(y)}function Bt(t,y,w,e,c){const i=[],m=[],u=[];for(let a=0;a<128;a++)for(let f=0;f<34;f++){const s=a/127,b=(.029+s*.942)*re,n=f*We/34,v=2.03+At(Y(b))*1.76+.21*U(12*b)+.22*U(n*6+a*.31)+c()*.19,d=14+Y(b)*(7.47+Y(n)*v),r=U(b)*(9.16+Y(n)*v)-.93,g=-12+U(n)*v*1.12+.86*U(4*b);i.push(d,r,g),m.push(d*.23+g*.117,r*.24+g*.09);const M=a*34+f,k=a*34+(f+1)%34;a&&u.push(M-34,k-34,M,k-34,k,M)}const p=new t.BufferGeometry;p.setAttribute("position",new t.Float32BufferAttribute(i,3)),p.setAttribute("uv",new t.Float32BufferAttribute(m,2)),p.setIndex(u),p.computeVertexNormals();const x=new t.Mesh(p,new t.MeshStandardMaterial({map:e.rock,normalMap:e.normal,side:t.DoubleSide,color:"#dcc4aa"}));y.add(x);const l=new w.Batch(!0);for(let a=0;a<16;a++){const f=10.1+c()*6.9,s=-11.7+c()*1.5,b=10.24-.056*(f-14)**2;l.bar("#594230",[f,b-1.23,s],[f+.05,b+.4,s],.036),a%2===0&&l.bar("#8d7656",[f,b+.28,s],[f+.64,b+.16,s],.022)}l.mesh(y)}function Dt(t,y,w){const e=new t.Batch(!0);e.ball(w?te:"#1b5676",0,.22,0,1.98,.47,.63),e.box(oe,0,.53,0,3.36,.19,1.08),e.bar(ze,[.14,.49,0],[.14,4.49,0],.043);for(let c=0;c<28;c++){const i=c/28,m=.81+i*3.45,u=1.57*(1-i);e.box(w?"#fff0b9":c%8<2?"#2b9abb":oe,.16+u*.5,m,.116*U(i*re),u,.13,.039),e.box(oe,.083-u*.47,m,-.15,u*.87,.13,.04)}e.mesh(y)}function qt(t,y,w,e){const c=je(2153),i=w.group(y),m=Mt(t,i,e,w,87231);kt(t,i,w,c);const u=[0,1,2].map(()=>w.group(i)),o=St(t,w,u[0]);u[0].scale.setScalar(.76),u[0].position.set(9-18*.76,fe(9,-23.2)-4.32*.76,-23.2+18*.76),jt(w,u[1]),u[1].position.set(-7,-.36,4.34),Bt(t,u[2],w,e,c),u[2].scale.setScalar(.84),u[2].position.set(-8,0,-6);const h=[0,1,2].map(l=>{const a=w.group(y);return Dt(w,a,l!==1),a}),p=new t.InstancedMesh(new t.ConeGeometry(.124,1.23,4),new t.MeshPhongMaterial({color:"#f6f1d7"}),24);p.frustumCulled=!1,y.add(p);const x=new t.Object3D;return l=>{const a=l.t;u.forEach((f,s)=>f.visible=s===l.stage),o.scale.setScalar(.77+zt(0,Y(a*1.92))**19*1.11),i.position.x=-1.24*U(a*.104)-l.phase*.042,m(l),h.forEach((f,s)=>{f.position.set(-17+13.41*s+U(.24*a+s),.17+.12*U(a*1.12+s),-8.5-s*1.39),f.rotation.set(.09*U(s+a),.33+.31*Y(s+a*.36),U(s*3.49+a*1.32)*.099),f.scale.setScalar(.57+s*.06)});for(let f=0;f<12;f++){const s=(f*5.4+a*2.09)%83-44,b=6.8+U(3.1*f)*2+.41*U(a*.77+f);for(let n=0;n<2;n++){const v=n?1:-1,d=.37+.39*U(5.61*a+f);x.position.set(s+v*.48,b,-17-f*1.78),x.scale.set(.44,.73,.74),x.rotation.set(0,.31,v*(re/2+d)),x.updateMatrix(),p.setMatrixAt(f*2+n,x.matrix)}}p.instanceMatrix.needsUpdate=!0}}function Wt(t,y,w){const e=new t.Scene,c=new t.PerspectiveCamera(42,16/9,.055,440),i=new t.TextureLoader,m=[],u={};for(const[r,g]of Object.entries({foam:Ke,stone:nt,grass:st,rock:tt,normal:ot,sand:et,forest:at}))m.push(new Promise((M,k)=>{const A=u[r]=i.load(g,M,void 0,k);A.wrapS=A.wrapT=r==="forest"?t.ClampToEdgeWrapping:t.RepeatWrapping,r!=="foam"&&r!=="normal"&&(A.colorSpace=t.SRGBColorSpace),A.anisotropy=4}));const o=Te(t),h=ct(t,e,u),p=qt(t,e,o,u),x=xt(t,e,u.foam),l=[Ve(t,e,o,0),Ve(t,e,o,1)];o.release();const a=new t.DirectionalLight("#ffedbd",2.35),f=new t.HemisphereLight("#edf8ff","#4eb8bb",1.71),s=new t.DirectionalLight("#fff2ec",1.21);a.position.set(12,13,-8),s.position.set(-7,6,9),e.add(f,a,s),e.fog=new t.FogExp2("#c0e4e7",.018);const b=new t.Vector3,n=new t.Vector3,v=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function d(r,g,M){const k=r.t,A=r.p.map(G=>({...Oe(r,G),altitude:Ye(G)})),B=Math.max(...A.map(G=>G.y)),j=I(1.66,3.37,B),D=r.mode==="ending",z=r.mode==="out",F=D?1:z?I(0,3.95,r.phase):r.mode==="intro"?1-I(De[r.stage].span-.3,De[r.stage].span+1,r.phase):1-I(0,1.55,r.phase),q=r.mode==="intro"?1-I(0,1.08,r.phase):z?I(3.05,4.1,r.phase):D?1-I(0,1,r.phase):0,C=F*(v?.44:1),E=Math.abs(r.p[0].x-r.p[1].x),_=Math.max(0,E-4.68)*.54,$=ne(8.81+_+j*.55,D?8.64:9.18,C),S=r.stage===2?1.09:0,N=ne(2.21+S+.34*Math.sin(k*.34),-.72+1.2*Math.cos(k*.26)+r.orbit*3.65,C),O=ne(1.83+j*.84,D?1.19:1.53+.19*Math.cos(.54*k),C),ie=(r.p[0].x+r.p[1].x)*.5,Z=T(ie*.45,-.67,.67);c.position.set(N+Z,O,$),n.set(Z+.36,ne(1.96+.84*j,D?1.15:1.78,C),.33),c.fov=41.6+C*1.2+j*1.31,c.updateProjectionMatrix(),c.lookAt(n),c.updateMatrixWorld();const ae=r.stage===2;a.color.set(ae?"#ffc687":"#fff1ce"),a.intensity=ae?2.4:2.04,s.color.set(ae?"#ffdac3":"#fff6e9"),e.fog.color.set(ae?"#ffce97":"#c9e6ea"),h(r,A),p(r),l.forEach((G,ce)=>G(r,r.p[ce],A[ce])),x.update(r,A),y.render(e,c);const we=A.map((G,ce)=>{const se=r.p[ce],ye=se.fallen?.65:1.95-se.stance*.45;b.set(G.x,G.y+ye,G.z).project(c);const ue={x:(1+b.x)*640,y:(1-b.y)*360};if(r.stage===2){const le=(se.side?2.13:-2.13)+Qe(r,se),X=xe(r,le,Ze(r));b.set(le,X.y,X.z).project(c),ue.ring={x:(1+b.x)*640,y:(1-b.y)*360}}return ue});He(M,r,g,we),q>0&&!g.cover&&(M.save(),M.fillStyle="#092436",M.globalAlpha=q,M.fillRect(0,0,1280,720),M.restore())}return{scene:e,draw:d,preload:()=>Promise.all(m),performance:r=>x.detail(r),dispose(){for(const r of Object.values(u))r.dispose()}}}export{Wt as createScene};
