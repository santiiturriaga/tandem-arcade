import{j as F,r as te}from"./navigation-oCQWXUoJ.js";import{P as $,r as oe,y as E,C as Y,ar as K,s as N,B as U,F as R,V as C,S as H,A as J,i as Q,m as se,aG as ne,L as ie,t as ae,d as T,j as W,h as D,aF as re}from"./three.core-OUUqUR3o.js";const{sin:_,cos:G,atan2:le,exp:X}=Math,ce=c=>le(_(c),G(c)),k=Object.freeze({x:0,y:0,z:0,yaw:0,pitch:0,roll:0});function we(c,i,t,e,o,s,n,a){const r=c.wrist,u=r?s-r.t:0;if(!n||a||i.hidden||i.map||i.arrival>0||i.reach>0)return c.wrist=null,k;if(!r||u<0||u>.18||t!==r.area)return c.wrist={yaw:e,pitch:o,t:s,area:t,step:i.step,pace:0,a:0,b:0,result:k},k;if(u<1e-6)return r.result;const f=c.focus||0,l=1-.89*f,p=22+22*f,g=X(-p*u);function h(z,P,j,A){const L=F(ce(r[z]-P),-A,A),V=r[j]+p*L,O=F((L+u*V)*g,-A,A);return r[z]=P+O,r[j]=(r[j]-u*p*V)*g,O}const d=h("yaw",e,"a",.132*l),x=h("pitch",o,"b",.094*l),M=F((i.step-r.step)/(2.21*u),0,5);r.pace+=(M-r.pace)*(1-X(-9.3*u));const y=r.pace*.31*l,m=F((r.pace-2.31)/1.65,0,1)*l,w=_(s*1.51+.29*_(s*.83))*.69+.31*_(s*2.01),v=G(i.step*2-.46),b=_(i.step-.4);return r.result={x:d*.244+.022*b*y,y:x*.212+.013*v*y+.004*w*l-.024*m,z:.019*m+.006*G(i.step)*y,yaw:d+.016*b*y+.0035*w*l,pitch:x+.011*v*y-.039*m+.004*w*l,roll:-d*.58+.024*b*y+.006*w*l},r.step=i.step,r.t=s,r.result}const q=(...c)=>new C(...c),S=[-1,1],I=`
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
`;function ee(c,i){const t=new oe(1,20,12),e=[],o=[];for(const[n,a,r,u,f,l,p,g]of i){const h=q(...n),d=q(...a),x=d.clone().sub(h).normalize(),M=q().crossVectors(x,q(...p)).normalize(),y=q().crossVectors(M,x);o.push(new E().makeBasis(y.multiplyScalar(r),M.multiplyScalar(u),x.multiplyScalar(h.distanceTo(d)*.5)).setPosition(h.lerp(d,.5))),e.push(...new Y(f).toArray(),g?-l:l)}t.setAttribute("light",new K(new Float32Array(e),4));const s=c("Light in the air",t,`
    attribute vec4 light;
    varying vec3 local,eye,world;
    varying vec4 hue;
    void main(){
      hue=light;
      local=position;
      vec3 a=instanceMatrix[0].xyz,b=instanceMatrix[1].xyz,c=instanceMatrix[2].xyz;
      vec3 delta=cameraPosition-instanceMatrix[3].xyz;
      eye=vec3(dot(delta,a),dot(delta,b),dot(delta,c))/vec3(dot(a,a),dot(b,b),dot(c,c));
      world=(instanceMatrix*vec4(local,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,`
    varying vec3 local,eye,world;
    varying vec4 hue;
    uniform mat4 projectionMatrix;
    ${I}
    void main(){
      vec3 dir=normalize(local-eye);
      float mid=-dot(dir,eye);
      vec3 p=eye+dir*mid;
      float r2=max(0.,1.-dot(p,p));
      float r=sqrt(r2);
      float density=r2*r2*r*smoothstep(-r-.001,r+.001,mid);
      vec3 q=world-.62*(world-cameraPosition)*min(1.,2.*r/length(local-eye));
      vec4 depth=projectionMatrix*viewMatrix*vec4(q,1.);
      gl_FragDepth=.5+.5*depth.z/depth.w;
      if(hue.a<0.){
        // The mist curls upward in layers over the warm water.
        vec2 uv=vec2(q.x+.47*q.z,q.y*2.8+.31*q.z)-time*vec2(.091,.17);
        float curl=noise(uv*.66+vec2(0.,time*.2));
        float veil=.63*noise(uv+curl)+.24*noise(2.8*uv-curl)+.13*noise(6.*uv);
        density*=smoothstep(.24,.68,veil)*1.7;
      }else{
        density*=1.-.68*p.z;
        density*=.81+.36*noise(q.xz*.53+q.y*.42+time*vec2(.032,-.041));
      }
      gl_FragColor=vec4(hue.rgb,abs(hue.a)*density);
      #include <colorspace_fragment>
    }`,{side:N},i.length);return o.forEach((n,a)=>s.setMatrixAt(a,n)),s}function Me(c,i){const t={value:0},e={value:new C(1,1,1)},o=ee((s,n,a,r,u,f)=>{const l=new H({transparent:!0,depthWrite:!1,blending:J,...u,uniforms:{time:t,transmission:e},vertexShader:a,fragmentShader:`uniform float time;uniform vec3 transmission;
`+r.replace("vec4(hue.rgb,abs(hue.a)*density)","vec4(hue.rgb*transmission,abs(hue.a)*density)")}),p=new Q(n,l,f);return p.name=s,p.renderOrder=3,p.frustumCulled=!1,c.add(p),p},i);return(s,n,a,r)=>{t.value=s,o.visible=!n&&a>.04,e.value.set(r?1:.38,r?.89:.73,r?.72:1.48).multiplyScalar(a)}}function fe(c,i){const t=new $,e=[],o=[];for(const[n,a,r,u,f,l,p,g,h,d=.012]of i){const x=q(u,0,-r).multiplyScalar(f),M=q(r+u*p,0,u-r*p).multiplyScalar(l);o.push(new E().makeBasis(x,M,q(0,-1,0)).setPosition(q(n,d,a).addScaledVector(M,.5))),e.push(f,l,g,h)}t.setAttribute("pattern",new K(new Float32Array(e),4));const s=c("Reflected light",t,`
    attribute vec4 pattern;
    varying vec2 pos;
    varying vec4 pane;
    void main(){
      pane=pattern;
      pos=vec2(position.x,uv.y)*pane.xy;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 pos;
    varying vec4 pane;
    float gap(float x,float pitch,float blur){
      float d=abs(fract(x/pitch+.5)-.5)*pitch;
      return smoothstep(.0,blur+min(.15,fwidth(x)),d);
    }
    void main(){
      float x=pos.x,d=pos.y,r=pane.x*.5;
      vec2 uv=vec2(x/r,2.*d/pane.y-1.);
      vec3 tint=vec3(.17,.46,1.);
      float level=1.;
      if(pane.z<.5){
        // Six lights across each arched Blackwood window.
        float h=d*.78;
        float edge=length(vec2(x,max(0.,h-5.43)));
        float bar=gap(x,r/3.,.064+.011*d)*gap(h-.87,.912,.095+.011*d);
        float halo=smoothstep(1.7,3.6,d)*(1.-smoothstep(4.6,8.4,d));
        level=(1.-smoothstep(.58*r,r,edge))*halo*(.26+.74*bar);
      }else if(pane.z<1.5){
        // Skylight ribs following the museum's barrel vault.
        float lattice=gap(x+1.,2.,.28)*gap(d-1.,1.53,.19);
        level=pow(max(0.,1.-dot(uv,uv)),1.7)*(.21+.79*lattice);
        tint=vec3(.34,.8,1.);
      }else if(pane.z<2.5){
        // The brass guard casts a fan of flickering shadows.
        float heat=1.+.1*sin(7.8*time)+.05*sin(17.3*time)+.08*sin(3.17*time);
        float bars=gap(x/(1.+d*.38),.19,.066);
        level=heat*smoothstep(0.,.55,d)*pow(max(0.,1.-d/pane.y),2.)*
          (1.-smoothstep(.11,1.,abs(uv.x)))*(.68+.32*bars);
        tint=vec3(1.,.142,.009);
      }else if(pane.z<3.5){
        // Long silhouettes of the observatory's window uprights.
        float bar=max(1.-smoothstep(.3,.65,abs(x)),gap(x,1.545,.21));
        level=pow(max(0.,1.-dot(uv,uv)),1.4)*(.29+.71*bar);
      }else if(pane.z>5.5){
        // Ripples throw thin, broken lines of reflected light onto the tiled lip.
        float phase=.66*sin(3.1*x+4.7*d+time*.71)+.44*sin(2.1*d-1.7*x-time*.38);
        float ripple=sin(d*8.1+1.5*phase)+.64*sin(5.76*x+2.8*d-time*.98+phase);
        float streak=pow(max(0.,1.-abs(ripple)),4.);
        level=(.18+.82*streak)*smoothstep(.0,.51,d)*(1.-smoothstep(.4,pane.y,d));
        level*=1.-smoothstep(.71,1.,abs(uv.x));
        tint=vec3(.09,.88,1.);
      }else if(pane.z>4.5){
        // Grazing reflections of the footlights along the polished apron.
        float t=.686/max(cameraPosition.y,.1);
        float px=x+t*(x-cameraPosition.x);
        float pz=.068+d+t*(-6.5+d-cameraPosition.z);
        float blur=.06+.015*d;
        float glass=1.-gap(px,.297,blur);
        level=(.34+.66*glass)*exp(-abs(pz)*1.21);
        level*=smoothstep(.0,.4,d)*(1.-smoothstep(3.94,5.1,abs(px)));
        level*=1.-smoothstep(.83,1.,abs(uv.x));
        tint=vec3(1.,.33,.08);
      }else{
        float radius=dot(uv,uv);
        level=pow(max(0.,1.-radius),2.);
        tint=vec3(1.,.53,.21);
      }
      gl_FragColor=vec4(tint,pane.w*level);
      #include <colorspace_fragment>
    }`,{side:N},i.length);o.forEach((n,a)=>s.setMatrixAt(a,n)),s.renderOrder=0}function B(c,i,t,e,o,s){const n=new U;n.setAttribute("position",new R(t,3)),n.setAttribute("seed",new R(e,4));const a=c(i,n,`
    attribute vec4 seed;
    varying float energy;
    void main(){
      vec3 p=position;
      ${o}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,`
    varying float energy;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      ${s}
      #include <colorspace_fragment>
    }`);a.frustumCulled=!1}function ue(c,i,t,e){const o=[],s=[],n=[],a=[];function r(l,p,g,h,d,x){const M=(v,b,z)=>[l+v*d+z*h,b,p-v*h+z*d],y=d?.24:-.155,m=(v,b,z)=>M(v+y*z,b,z),w=[d,0,-h];i(m(0,5.86,-1.65),m(0,.24,6.91),g*.78,1.91,6331903,.134*x,w);for(const[v,b,z,P]of[[-.19,.21,.088,4.2],[.044,.108,.072,5.37],[.21,.142,.07,4.16]])i(m(g*v,P+1.1,-1.2),m(g*v,.055,P*1.44),g*b,.56,10476799,z*x,w);t.push([l,p,h,d,g,8.42,y,0,.24*x]);for(let v=0;v<95;v++)o.push(...M((e()-.5)*(g-.19),0,.148)),s.push(e(),e(),d,h);for(let v=0;v<90;v++){const b=e()*4.9+1.05,z=4.65-b*.65+1.95*(e()-.5);n.push(...m((e()-.5)*g*.68,z,b)),a.push(e(),e(),e(),x)}}for(const l of S){r(l*3.94,-8,2.563,0,1,l>0?1.14:.91),r(-12+l*3.93,-8,2.62,0,1,.78);for(const p of[2.114,5.74])r(-18,l*p,3.027,1,0,.69)}r(18,0,3.831,-1,0,1.08),B(c,"Flurries beyond the glass",o,s,`
    float f=fract(seed.x-time*(.071+.054*seed.y));
    p.y=.89+f*5.54;
    p.xz+=vec2(seed.z,-seed.w)*(.049*sin(time*1.5+seed.x*74.)+.022*cos(time*.8+seed.y*55.));
    float dist=length(cameraPosition-p);
    energy=(.3+.51*seed.y)*smoothstep(0.,.15,f)*(1.-smoothstep(.76,.97,f));
    energy*=1.-smoothstep(10.,22.,dist);
    gl_PointSize=clamp((11.+17.*seed.y)/dist,1.,5.);
    `,"gl_FragColor=vec4(.71,.89,1.,energy*(1.-smoothstep(.1,1.,length(q))));"),B(c,"Silver in the window light",n,a,`
    float t=seed.x*81.+time*(.33+seed.y*.61);
    p+=vec3(.199*sin(t),.192*sin(t*.61),.229*cos(t*.65));
    float dist=length(cameraPosition-p);
    float glint=pow(.5+.5*sin(t*2.1+seed.z*9.),4.);
    energy=(.09+.71*glint)*seed.w*smoothstep(.88,2.9,dist);
    gl_PointSize=clamp((12.+18.*seed.z)/dist,1.,4.4);
    `,"gl_FragColor=vec4(.59,.83,1.,energy*(1.-smoothstep(.0,1.,length(q))));");const u=[],f=[];for(let l=0;l<41;l++)u.push((e()-.5)*1.72,.51+e()*.125,-6.38-e()*.21),f.push(e(),e(),e(),e());B(c,"Hearth embers",u,f,`
    float f=fract(seed.x+time*(.62+.51*seed.z));
    p.y+=f*(.63+.56*seed.w);
    p.x+=f*(.071*sin(12.*f+seed.x*9.)+.45*(seed.y-.5));
    float dist=length(cameraPosition-p);
    energy=smoothstep(.04,.35,f)*(1.-smoothstep(.58,1.,f))*(.73+.26*cos(f*16.));
    gl_PointSize=clamp((35.+24.*seed.y)/dist,2.,15.);
    `,`
    q.x+=q.y*.14;
    float hot=1.-smoothstep(.0,.62,length(q*vec2(2.,.77)));
    float glow=1.-smoothstep(.0,1.,length(q));
    gl_FragColor=vec4(1.,.2+hot*.53,.02+hot*.15,energy*(hot+.29*glow));`),t.push([0,-6.1,0,1,5.83,4.75,0,2,.46])}function pe(c,i){for(const t of[-12,0,12]){for(const e of[-3,-1,1]){const o=t+e,s=e===-3,n=t<0?10680011:t===0?16764020:12302591;c([o,10.08,-3.79],[o+3.68,.33,-1.73],s?1.59:1.14,1.32,n,s?.21:.099),s&&c([o+.41,9.77,-3.64],[o+4.09,1.21,-1.83],.38,.68,16772283,.082)}for(const[e,o,s,n,a]of[[-2.87,-.68,1.9,10213375,.142],[-2.6,.63,.53,15073276,.101],[-1.55,-.71,.29,16772538,.106],[.73,.55,1.27,16761963,.135],[2.28,-.17,.67,16772273,.1]])c([t+e,11,o],[t+e+4.392,-1.2,o+2.562],s,1.12,n,a);for(const e of S){const o=t+e*3;c([o,5.67,4.48],[o,1.14,4.48],1.54,1.54,16760185,.081),i.push([o,2.61,0,1,3.93,3.61,0,4,.11])}}for(const t of S)for(const e of[-4.898,0,4.898])c([t*18.35,5.1,e],[t*11.61,.24,e+1.4],1.52,1.95,6934527,.095,[0,0,1])}function he(c,i){for(const t of S)c([t*2.01,.54,-7.43],[t*.83,3.26,-7.98],1.44,.98,16746326,.196),c([t*2.43,.77,-7.16],[t*.52,1.29,-7.41],.72,.85,12555775,.12,[0,1,0]),c([t*12,6.53,0],[t*12,.84,0],2.95,2.54,16758607,.086),c([t*12,2.89,-7.31],[t*12,1.22,-4.86],2.47,1.11,16757098,.105),i.push([t*12,-2.88,0,1,7.02,6.84,0,4,.119]);i.push([0,-6.5,0,1,11.2,7,0,5,.27],[0,-8.93,0,1,4.3,3.12,0,4,.42,.581])}function de(c,i,t){for(const e of S){for(const o of[8,12,16])c([e*o,6.41,-23.2],[e*(o-2),.21,-14.1],1.43,1.18,8244223,.146);for(const o of[-13.85,-8.75,-3.65,1.45])c([e*18,6.79,o],[e*10.71,.04,o+2.04],1.2,1.54,7986680,.108,[0,0,1])}for(const e of[-10.1,-13.7,-17.2])for(let o=-13;o<15;o+=4.47){const s=.09+t()*.33,n=.5+t()*.64;c([o-4,s,e],[o+4,s+.31,e+t()*2-1],n,2.43,10091007,.109,[0,1,0],!0)}i.push([0,-7.89,0,1,30,4.71,0,6,.132,.013]);for(const e of[-12,0,12])c([e,7.93,-4],[e,.91,-4],2.38,2.78,9433087,.078),i.push([e,1.49,0,1,5.99,4.82,0,4,.114])}function ge(c,i,t){for(let a=-3;a<=3;a++)i([a*15,37.7,-123.2],[a*12,-5.4,-76],11.52,19.3,9424127,.132);const e=[],o=[];for(let a=0;a<3700;a++)e.push(t()*61-30.5,0,-8.75-29*t()),o.push(t(),t(),t(),t());B(c,"Rain over the stands",e,o,`
    float h=fract(seed.x-time*(.29+.22*seed.y));
    p.y=19.*h-6.;
    p.x+=3.1*(1.-h)+.41*cos(seed.z+time*.64);
    float dist=length(p-cameraPosition);
    energy=(.16+.25*seed.w)*smoothstep(.0,.29,h)*(1.-smoothstep(.78,1.,h));
    gl_PointSize=clamp((79.+seed.z*47.)/dist,1.8,12.);
    `,`
    float d=length(vec2((q.x-.16*q.y)*5.4,q.y));
    gl_FragColor=vec4(.57,.76,1.,energy*(1.-smoothstep(.0,1.,d)));`);const s=[],n=[];for(let a=0;a<280;a++){const r=t(),u=a%3,f=16.53+u*11.5+r*14,l=-4.34+u*13.6+r*10.45,p=(t()-.5)*Math.PI;s.push((t()<.5?-1:1)*t()*44,l,-98-f),s.push(Math.sign(p)*(45+Math.abs(Math.sin(p))*f),l,-98-Math.cos(p)*f);for(let g=0;g<2;g++)n.push(t(),t(),t(),t())}B(c,"Grandstand reflections",s,n,`
    float t=fract(seed.x+time*(.013+.029*seed.y));
    energy=(1.-smoothstep(0.,.012,abs(t-.5)))*.84;
    gl_PointSize=6.+seed.z*8.;
    `,`
    float f=exp(-dot(q,q)*6.)+exp(-dot(q,q)*49.);
    gl_FragColor=vec4(.68,.82,1.,energy*f);`)}function me(c,i,t){for(const o of S){for(const n of[-1,0,1]){const a=o*12+n*3.765;i([a,4.47,-8.3],[a+1.74,1.77,.1],1.72,1.53,7056639,.124)}const s=o*2.25;i([s,3.43,-8.14],[s+2.47,.51,4.09],2.33,1.96,7380735,.105),i([s-.41,3.09,-8.29],[s+1.99,.34,3.17],.55,.71,11788287,.067)}t.push([.52,-5.23,0,1,11.11,12.34,.196,3,.155]);const e=new $(166,54).translate(0,28,-108);c("Northern lights",e,`
    varying vec2 v;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 v;
    ${I}
    void main(){
      float x=v.x*14.+time*.061;
      float y=v.y-.39-.103*sin(1.18*x)-.072*cos(2.66*x-.18*time)-.067*noise(vec2(x*3.,time*.064));
      float threads=.41+.59*noise(vec2(x*24.,y*1.81+time*.19));
      float f=smoothstep(-.071,.0,y)*(1.-smoothstep(.0,.38,y));
      f*=smoothstep(.0,.23,min(v.x,1.-v.x));
      vec3 color=mix(vec3(.019,.95,.57),vec3(.12,.14,1.),smoothstep(.0,.23,y));
      gl_FragColor=vec4(color,.31*threads*f*(.62+.38*sin(x*.84)));
      #include <colorspace_fragment>
    }`,{},1)}function ze(c,i){const t={value:0},e=te(31217+i);function o(r,u,f,l,p={},g=0){const h=new H({transparent:!0,depthWrite:!1,blending:J,uniforms:{time:t},vertexShader:`uniform float time;
`+f,fragmentShader:`uniform float time;
`+l,...p}),d=g?new Q(u,h,g):new se(u,h);return d.name=r,d.renderOrder=3,c.add(d),d}const s=[],n=[],a=(r,u,f,l,p,g,h=[1,0,0],d=!1)=>s.push([r,u,f,l,p,g,h,d]);return i===0&&ue(o,a,n,e),i===1&&pe(a,n),i===2&&he(a,n),i===3&&de(a,n,e),i===4&&ge(o,a,e),i===5&&me(o,a,n),s.length&&ee(o,s),n.length&&fe(o,n),function(u,f,l){t.value=u}}function ve(c){const i=[],t=[],e=[],o=new C,s=new C,n=new C;for(const r of c){let y=function(m){if(d[m]>=0)return d[m];const w=i.length/3;d[m]=w,i.push(l.getX(m),-l.getY(m),l.getZ(m));const v=x?1.8:u.isMeshBasicMaterial?.34:.26+.13*g.getY(m);return t.push(Math.min(255,255*p.getX(m)*v),Math.min(255,255*p.getY(m)*v),Math.min(255,255*p.getZ(m)*v)),w};const u=r.material,f=r.geometry;if(!r.isMesh||!f.index||u.transparent||u.userData?.reflectedGlass||!(u.isMeshBasicMaterial||u.isMeshPhongMaterial))continue;const{position:l,color:p,normal:g}=f.attributes;if(!l||!p||!g)continue;const h=f.index.array,d=new Int32Array(l.count).fill(-1),x=u.isMeshBasicMaterial&&!u.map,M=x?15e-8:9e-6;for(let m=0;m<h.length;m+=3){const w=h[m],v=h[m+1],b=h[m+2];o.fromBufferAttribute(l,w),!(o.y>13||Math.abs(o.x)>29||Math.abs(o.z)>24)&&(s.fromBufferAttribute(l,v),n.fromBufferAttribute(l,b),!(Math.max(o.y,s.y,n.y)<.045||Math.min(o.y,s.y,n.y)<-.08)&&(s.sub(o).cross(n.sub(o)).lengthSq()<M||e.push(y(w),y(v),y(b))))}}const a=new U;return a.setAttribute("position",new R(i,3)),a.setAttribute("color",new re(t,3,!0)),a.setIndex(e),a}const Z=`varying vec4 bounceClip; varying vec2 bounceXZ;
`,xe=`
  if(bounceStrength>0.){
    vec2 uvGloss=bounceClip.xy/bounceClip.w*.5+.5;
    // Broad buffing marks stay fixed to the stone as the reflected lights
    // move over them. Sample two mip levels for a soft, broken highlight.
    vec2 q=bounceXZ;
    vec2 wave=sin(q*vec2(13.8,18.1)+q.yx*2.3)+sin(q.yx*32.2+q*8.6)*.37;
    float buff=.53+.21*sin(dot(q,vec2(1.67,.74)))+.12*wave.x;
    vec2 uvWarp=uvGloss+wave*vec2(.0016,.0028);
    vec3 reflection=textureLod(bounceRoom,uvWarp,1.05).rgb;
    vec3 diffuseBounce=textureLod(bounceRoom,uvWarp,2.92).rgb;
    reflection=mix(diffuseBounce,reflection,.26+.59*buff);
    float angle=1.-abs(dot(normal,normalize(vViewPosition)));
    float polished=.55+.36*buff+.35*clamp(diffuseColor.r,.0,1.);
    float strength=bounceStrength*polished*(.099+.295*angle*angle);
    outgoingLight=mix(outgoingLight,reflection*bouncePower,strength);
  }
  #include <opaque_fragment>
`;function qe(c,i){const t={value:0},e={value:1},o={value:null};let s,n;const a=c.filter(f=>f.material?.userData?.reflectedGlass);for(const[f,l]of i){const p=f.onBeforeCompile,g=f.customProgramCacheKey();f.customProgramCacheKey=()=>g+"|floor-light-"+l,f.onBeforeCompile=(h,d)=>{p.call(f,h,d),Object.assign(h.uniforms,{bounceStrength:t,bouncePower:e,bounceRoom:o}),h.vertexShader=Z+h.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        bounceClip=gl_Position;
        bounceXZ=position.xz;
      `),h.fragmentShader=`#define ROOM_BOUNCE 1
`+Z+`uniform sampler2D bounceRoom; uniform float bouncePower,bounceStrength;
`+h.fragmentShader.replace("#include <opaque_fragment>",xe.replace("bounceStrength*polished",l.toFixed(3)+"*bounceStrength*polished"))}}function r(f,l,p,g=!1){if(t.value=0,g||p<.025||!i.length||l.position.y<=.08)return;if(!s){s=new ne(320,192,{generateMipmaps:!0,minFilter:ie}),n=new ae,n.background=new Y(2367530),n.add(new T(ve(c),new W({vertexColors:!0,side:D})));for(const d of a){const x=new T(d.geometry,new W({map:d.material.map,side:D,color:d.material.color}));x.scale.y=-1,n.add(x)}o.value=s.texture}const h=f.getRenderTarget();try{f.setRenderTarget(s),f.render(n,l),e.value=p,t.value=1}finally{f.setRenderTarget(h)}}function u(){if(s){n.children[0].geometry.dispose();for(const f of n.children)f.material.dispose();s.dispose(),o.value=n=s=null}}return{draw:r,dispose:u}}export{ze as a,qe as f,we as l,Me as r};
