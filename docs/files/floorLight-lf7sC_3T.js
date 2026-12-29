import{r as W}from"./navigation-DTjvjTZB.js";import{P as V,r as Z,y as R,C as T,ar as X,s as G,B as O,F as C,V as S,S as I,A as Y,i as E,m as N,aI as $,L as K,t as H,j,h as A,d as B,aH as k,E as J}from"./three.core-isjm6Ccj.js";const P=(...r)=>new S(...r),_=[-1,1],U=`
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
`;function D(r,l){const t=new Z(1,20,12),e=[],o=[];for(const[i,a,u,d,n,f,c,h]of l){const m=P(...i),p=P(...a),g=p.clone().sub(m).normalize(),y=P().crossVectors(g,P(...c)).normalize(),M=P().crossVectors(y,g);o.push(new R().makeBasis(M.multiplyScalar(u),y.multiplyScalar(d),g.multiplyScalar(m.distanceTo(p)*.5)).setPosition(m.lerp(p,.5))),e.push(...new T(n).toArray(),h?-f:f)}t.setAttribute("light",new X(new Float32Array(e),4));const s=r("Light in the air",t,`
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
    ${U}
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
    }`,{side:G},l.length);return o.forEach((i,a)=>s.setMatrixAt(a,i)),s}function pe(r,l){const t={value:0},e={value:new S(1,1,1)},o=D((s,i,a,u,d,n)=>{const f=new I({transparent:!0,depthWrite:!1,blending:Y,...d,uniforms:{time:t,transmission:e},vertexShader:a,fragmentShader:`uniform float time;uniform vec3 transmission;
`+u.replace("vec4(hue.rgb,abs(hue.a)*density)","vec4(hue.rgb*transmission,abs(hue.a)*density)")}),c=new E(i,f,n);return c.name=s,c.renderOrder=3,c.frustumCulled=!1,r.add(c),c},l);return(s,i,a,u)=>{t.value=s,o.visible=!i&&a>.04,e.value.set(u?1:.38,u?.89:.73,u?.72:1.48).multiplyScalar(a)}}function Q(r,l){const t=new V,e=[],o=[];for(const[i,a,u,d,n,f,c,h,m,p=.012]of l){const g=P(d,0,-u).multiplyScalar(n),y=P(u+d*c,0,d-u*c).multiplyScalar(f);o.push(new R().makeBasis(g,y,P(0,-1,0)).setPosition(P(i,p,a).addScaledVector(y,.5))),e.push(n,f,h,m)}t.setAttribute("pattern",new X(new Float32Array(e),4));const s=r("Reflected light",t,`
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
    }`,{side:G},l.length);o.forEach((i,a)=>s.setMatrixAt(a,i)),s.renderOrder=0}function q(r,l,t,e,o,s){const i=new O;i.setAttribute("position",new C(t,3)),i.setAttribute("seed",new C(e,4));const a=r(l,i,`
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
    }`);a.frustumCulled=!1}function ee(r,l,t,e){const o=[],s=[],i=[],a=[];function u(f,c,h,m,p,g){const y=(x,b,w)=>[f+x*p+w*m,b,c-x*m+w*p],M=p?.24:-.155,z=(x,b,w)=>y(x+M*w,b,w),v=[p,0,-m];l(z(0,5.86,-1.65),z(0,.24,6.91),h*.78,1.91,6331903,.134*g,v);for(const[x,b,w,F]of[[-.19,.21,.088,4.2],[.044,.108,.072,5.37],[.21,.142,.07,4.16]])l(z(h*x,F+1.1,-1.2),z(h*x,.055,F*1.44),h*b,.56,10476799,w*g,v);t.push([f,c,m,p,h,8.42,M,0,.24*g]);for(let x=0;x<95;x++)o.push(...y((e()-.5)*(h-.19),0,.148)),s.push(e(),e(),p,m);for(let x=0;x<90;x++){const b=e()*4.9+1.05,w=4.65-b*.65+1.95*(e()-.5);i.push(...z((e()-.5)*h*.68,w,b)),a.push(e(),e(),e(),g)}}for(const f of _){u(f*3.94,-8,2.563,0,1,f>0?1.14:.91),u(-12+f*3.93,-8,2.62,0,1,.78);for(const c of[2.114,5.74])u(-18,f*c,3.027,1,0,.69)}u(18,0,3.831,-1,0,1.08),q(r,"Flurries beyond the glass",o,s,`
    float f=fract(seed.x-time*(.071+.054*seed.y));
    p.y=.89+f*5.54;
    p.xz+=vec2(seed.z,-seed.w)*(.049*sin(time*1.5+seed.x*74.)+.022*cos(time*.8+seed.y*55.));
    float dist=length(cameraPosition-p);
    energy=(.3+.51*seed.y)*smoothstep(0.,.15,f)*(1.-smoothstep(.76,.97,f));
    energy*=1.-smoothstep(10.,22.,dist);
    gl_PointSize=clamp((11.+17.*seed.y)/dist,1.,5.);
    `,"gl_FragColor=vec4(.71,.89,1.,energy*(1.-smoothstep(.1,1.,length(q))));"),q(r,"Silver in the window light",i,a,`
    float t=seed.x*81.+time*(.33+seed.y*.61);
    p+=vec3(.199*sin(t),.192*sin(t*.61),.229*cos(t*.65));
    float dist=length(cameraPosition-p);
    float glint=pow(.5+.5*sin(t*2.1+seed.z*9.),4.);
    energy=(.09+.71*glint)*seed.w*smoothstep(.88,2.9,dist);
    gl_PointSize=clamp((12.+18.*seed.z)/dist,1.,4.4);
    `,"gl_FragColor=vec4(.59,.83,1.,energy*(1.-smoothstep(.0,1.,length(q))));");const d=[],n=[];for(let f=0;f<41;f++)d.push((e()-.5)*1.72,.51+e()*.125,-6.38-e()*.21),n.push(e(),e(),e(),e());q(r,"Hearth embers",d,n,`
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
    gl_FragColor=vec4(1.,.2+hot*.53,.02+hot*.15,energy*(hot+.29*glow));`),t.push([0,-6.1,0,1,5.83,4.75,0,2,.46])}function te(r,l){for(const t of[-12,0,12]){for(const e of[-3,-1,1]){const o=t+e,s=e===-3,i=t<0?10680011:t===0?16764020:12302591;r([o,10.08,-3.79],[o+3.68,.33,-1.73],s?1.59:1.14,1.32,i,s?.21:.099),s&&r([o+.41,9.77,-3.64],[o+4.09,1.21,-1.83],.38,.68,16772283,.082)}for(const[e,o,s,i,a]of[[-2.87,-.68,1.9,10213375,.142],[-2.6,.63,.53,15073276,.101],[-1.55,-.71,.29,16772538,.106],[.73,.55,1.27,16761963,.135],[2.28,-.17,.67,16772273,.1]])r([t+e,11,o],[t+e+4.392,-1.2,o+2.562],s,1.12,i,a);for(const e of _){const o=t+e*3;r([o,5.67,4.48],[o,1.14,4.48],1.54,1.54,16760185,.081),l.push([o,2.61,0,1,3.93,3.61,0,4,.11])}}for(const t of _)for(const e of[-4.898,0,4.898])r([t*18.35,5.1,e],[t*11.61,.24,e+1.4],1.52,1.95,6934527,.095,[0,0,1])}function oe(r,l){for(const t of _)r([t*2.01,.54,-7.43],[t*.83,3.26,-7.98],1.44,.98,16746326,.196),r([t*2.43,.77,-7.16],[t*.52,1.29,-7.41],.72,.85,12555775,.12,[0,1,0]),r([t*12,6.53,0],[t*12,.84,0],2.95,2.54,16758607,.086),r([t*12,2.89,-7.31],[t*12,1.22,-4.86],2.47,1.11,16757098,.105),l.push([t*12,-2.88,0,1,7.02,6.84,0,4,.119]);l.push([0,-6.5,0,1,11.2,7,0,5,.27],[0,-8.93,0,1,4.3,3.12,0,4,.42,.581])}function se(r,l,t){for(const e of _){for(const o of[8,12,16])r([e*o,6.41,-23.2],[e*(o-2),.21,-14.1],1.43,1.18,8244223,.146);for(const o of[-13.85,-8.75,-3.65,1.45])r([e*18,6.79,o],[e*10.71,.04,o+2.04],1.2,1.54,7986680,.108,[0,0,1])}for(const e of[-10.1,-13.7,-17.2])for(let o=-13;o<15;o+=4.47){const s=.09+t()*.33,i=.5+t()*.64;r([o-4,s,e],[o+4,s+.31,e+t()*2-1],i,2.43,10091007,.109,[0,1,0],!0)}l.push([0,-7.89,0,1,30,4.71,0,6,.132,.013]);for(const e of[-12,0,12])r([e,7.93,-4],[e,.91,-4],2.38,2.78,9433087,.078),l.push([e,1.49,0,1,5.99,4.82,0,4,.114])}function ie(r,l,t){for(let a=-3;a<=3;a++)l([a*15,37.7,-123.2],[a*12,-5.4,-76],11.52,19.3,9424127,.132);const e=[],o=[];for(let a=0;a<3700;a++)e.push(t()*61-30.5,0,-8.75-29*t()),o.push(t(),t(),t(),t());q(r,"Rain over the stands",e,o,`
    float h=fract(seed.x-time*(.29+.22*seed.y));
    p.y=19.*h-6.;
    p.x+=3.1*(1.-h)+.41*cos(seed.z+time*.64);
    float dist=length(p-cameraPosition);
    energy=(.16+.25*seed.w)*smoothstep(.0,.29,h)*(1.-smoothstep(.78,1.,h));
    gl_PointSize=clamp((79.+seed.z*47.)/dist,1.8,12.);
    `,`
    float d=length(vec2((q.x-.16*q.y)*5.4,q.y));
    gl_FragColor=vec4(.57,.76,1.,energy*(1.-smoothstep(.0,1.,d)));`);const s=[],i=[];for(let a=0;a<280;a++){const u=t(),d=a%3,n=16.53+d*11.5+u*14,f=-4.34+d*13.6+u*10.45,c=(t()-.5)*Math.PI;s.push((t()<.5?-1:1)*t()*44,f,-98-n),s.push(Math.sign(c)*(45+Math.abs(Math.sin(c))*n),f,-98-Math.cos(c)*n);for(let h=0;h<2;h++)i.push(t(),t(),t(),t())}q(r,"Grandstand reflections",s,i,`
    float t=fract(seed.x+time*(.013+.029*seed.y));
    energy=(1.-smoothstep(0.,.012,abs(t-.5)))*.84;
    gl_PointSize=6.+seed.z*8.;
    `,`
    float f=exp(-dot(q,q)*6.)+exp(-dot(q,q)*49.);
    gl_FragColor=vec4(.68,.82,1.,energy*f);`)}function ae(r,l,t){for(const o of _){for(const i of[-1,0,1]){const a=o*12+i*3.765;l([a,4.47,-8.3],[a+1.74,1.77,.1],1.72,1.53,7056639,.124)}const s=o*2.25;l([s,3.43,-8.14],[s+2.47,.51,4.09],2.33,1.96,7380735,.105),l([s-.41,3.09,-8.29],[s+1.99,.34,3.17],.55,.71,11788287,.067)}t.push([.52,-5.23,0,1,11.11,12.34,.196,3,.155]);const e=new V(166,54).translate(0,28,-108);r("Northern lights",e,`
    varying vec2 v;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 v;
    ${U}
    void main(){
      float x=v.x*14.+time*.061;
      float y=v.y-.39-.103*sin(1.18*x)-.072*cos(2.66*x-.18*time)-.067*noise(vec2(x*3.,time*.064));
      float threads=.41+.59*noise(vec2(x*24.,y*1.81+time*.19));
      float f=smoothstep(-.071,.0,y)*(1.-smoothstep(.0,.38,y));
      f*=smoothstep(.0,.23,min(v.x,1.-v.x));
      vec3 color=mix(vec3(.019,.95,.57),vec3(.12,.14,1.),smoothstep(.0,.23,y));
      gl_FragColor=vec4(color,.31*threads*f*(.62+.38*sin(x*.84)));
      #include <colorspace_fragment>
    }`,{},1)}function ue(r,l){const t={value:0},e=W(31217+l);function o(u,d,n,f,c={},h=0){const m=new I({transparent:!0,depthWrite:!1,blending:Y,uniforms:{time:t},vertexShader:`uniform float time;
`+n,fragmentShader:`uniform float time;
`+f,...c}),p=h?new E(d,m,h):new N(d,m);return p.name=u,p.renderOrder=3,r.add(p),p}const s=[],i=[],a=(u,d,n,f,c,h,m=[1,0,0],p=!1)=>s.push([u,d,n,f,c,h,m,p]);return l===0&&ee(o,a,i,e),l===1&&te(a,i),l===2&&oe(a,i),l===3&&se(a,i,e),l===4&&ie(o,a,e),l===5&&ae(o,a,i),s.length&&D(o,s),i.length&&Q(o,i),function(d,n,f){t.value=d}}function ne(r){const l=[],t=[],e=[],o=[],s=new S,i=new S,a=new S;for(const d of r){let z=function(v){if(g[v]>=0)return g[v];const x=l.length/3;g[v]=x,l.push(c.getX(v),-c.getY(v),c.getZ(v));const b=y?1.8:n.isMeshBasicMaterial?.34:.26+.13*m.getY(v);return t.push(Math.min(255,255*h.getX(v)*b),Math.min(255,255*h.getY(v)*b),Math.min(255,255*h.getZ(v)*b)),e.push(y?255*J.smoothstep(Math.max(h.getX(v),h.getY(v),h.getZ(v)),.24,.84):0),x};const n=d.material,f=d.geometry;if(!d.isMesh||!f.index||n.transparent||n.userData?.reflectedGlass||!(n.isMeshBasicMaterial||n.isMeshPhongMaterial))continue;const{position:c,color:h,normal:m}=f.attributes;if(!c||!h||!m)continue;const p=f.index.array,g=new Int32Array(c.count).fill(-1),y=n.isMeshBasicMaterial&&!n.map,M=y?15e-8:9e-6;for(let v=0;v<p.length;v+=3){const x=p[v],b=p[v+1],w=p[v+2];s.fromBufferAttribute(c,x),!(s.y>13||Math.abs(s.x)>29||Math.abs(s.z)>24)&&(i.fromBufferAttribute(c,b),a.fromBufferAttribute(c,w),!(Math.max(s.y,i.y,a.y)<.045||Math.min(s.y,i.y,a.y)<-.08)&&(i.sub(s).cross(a.sub(s)).lengthSq()<M||o.push(z(x),z(b),z(w))))}}const u=new O;return u.setAttribute("position",new C(l,3)),u.setAttribute("color",new k(t,3,!0)),u.setAttribute("emitter",new k(e,1,!0)),u.setIndex(o),u}const L=`varying vec4 bounceClip; varying vec2 bounceXZ;
`,re=`
  #include <normal_fragment_maps>
  vec2 buffP=bounceXZ;
  vec2 trace=sin(buffP*vec2(13.8,18.1)+buffP.yx*2.3)+sin(buffP.yx*32.2+buffP*8.6)*.37;
  float buff=.53+.21*sin(dot(buffP,vec2(1.67,.74)))+.12*trace.x;
  vec2 tilt=trace*.004;
  float seam=0.;
  #if defined(USE_MAP) && defined(TILE_COUNT)
    vec2 joints=vMapUv*TILE_COUNT;
    vec2 gr=fract(joints)-.5,edge=.5-abs(gr),footprint=fwidth(joints);
    vec2 lip=(1.-smoothstep(vec2(.004),vec2(.031)+footprint*.34,edge))
      *(1.-smoothstep(vec2(.027),vec2(.123),footprint));
    vec2 bed=fract((floor(joints)*mat2(.127,.726,.941,.349)))-.5;
    vec2 slope=sign(gr)*lip*.086+gr*.007+.011*bed;
    vec2 gridX=vec2(dFdx(joints.x),dFdy(joints.x));
    vec2 gridY=vec2(dFdx(joints.y),dFdy(joints.y));
    vec3 tangent=dFdx(-vViewPosition)*gridY.y-dFdy(-vViewPosition)*gridY.x;
    vec3 binormal=dFdy(-vViewPosition)*gridX.x-dFdx(-vViewPosition)*gridX.y;
    float hand=sign(gridX.x*gridY.y-gridX.y*gridY.x);
    normal=normalize(normal+hand*(slope.x*normalize(tangent)+slope.y*normalize(binormal)));
    seam=max(lip.x,lip.y);
    diffuseColor.rgb*=1.+bed.x*.078-.19*seam;
    buff+=.29*bed.y;
    tilt+=slope;
  #else
    // Fine elongated grain varies with the local varnish. Keep the scratches
    // below the pixel footprint from crawling at the far end of the room.
    float scratch=dot(buffP,vec2(142.,54.))+2.*trace.y;
    float line=sin(scratch)*(1.-smoothstep(.32,2.8,fwidth(scratch)));
    tilt.x+=line*.006;
    normal=normalize(normal+mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y));
    buff+=line*.106;
  #endif
  buff=clamp(buff-.6*seam,.08,1.);
  specularStrength*=.36+1.07*buff;
`,le=`
  if(bounceStrength>0.){
    vec2 uvGloss=bounceClip.xy/bounceClip.w*.5+.5;
    vec2 uvWarp=uvGloss+tilt*vec2(.47,.67);
    vec4 sharpImage=textureLod(bounceRoom,uvWarp,1.48-.98*buff);
    vec4 softImage=textureLod(bounceRoom,uvWarp,3.21);
    vec4 image=mix(softImage,sharpImage,.32+.53*buff);
    vec3 reflection=image.rgb*(1.+2.24*image.a)+.46*softImage.rgb*softImage.a;
    float angle=1.-abs(dot(normal,normalize(vViewPosition)));
    float polished=.55+.36*buff+.35*clamp(diffuseColor.r,.0,1.);
    float strength=bounceStrength*polished*(.132+.342*angle*angle)*(1.-.77*seam);
    outgoingLight=mix(outgoingLight,reflection*bouncePower,strength);
  }
  #include <opaque_fragment>
`;function he(r,l){const t={value:0},e={value:1},o={value:null};let s,i;const a=r.filter(n=>n.material?.userData?.reflectedGlass);for(const[n,f,c=n.userData.tileCount]of l){const h=n.onBeforeCompile,m=n.customProgramCacheKey();n.customProgramCacheKey=()=>m+"|floor-light-"+f+"|"+(c||0),n.onBeforeCompile=(p,g)=>{h.call(n,p,g),Object.assign(p.uniforms,{bounceStrength:t,bouncePower:e,bounceRoom:o}),p.vertexShader=L+p.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        bounceClip=gl_Position;
        bounceXZ=position.xz;
      `);const y=c?"#define TILE_COUNT "+c.toFixed(1)+`
`:"";p.fragmentShader=y+`#define ROOM_BOUNCE 1
`+L+`uniform sampler2D bounceRoom; uniform float bouncePower,bounceStrength;
`+p.fragmentShader.replace("#include <normal_fragment_maps>",re).replace("#include <opaque_fragment>",le.replace("bounceStrength*polished",f.toFixed(3)+"*bounceStrength*polished"))}}function u(n,f,c,h=!1){if(t.value=0,h||c<.025||!l.length||f.position.y<=.08)return;if(!s){s=new $(416,240,{generateMipmaps:!0,minFilter:K}),i=new H,i.background=new T(2367530);const p=new j({vertexColors:!0,side:A});p.onBeforeCompile=g=>{g.vertexShader=`attribute float emitter; varying float energy;
`+g.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
energy=emitter;`),g.fragmentShader=`varying float energy;
`+g.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
gl_FragColor.a=energy;`)},i.add(new B(ne(r),p));for(const g of a){const y=new B(g.geometry,new j({map:g.material.map,side:A,color:g.material.color}));y.material.onBeforeCompile=M=>{M.fragmentShader=M.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
gl_FragColor.a=.06;`)},y.scale.y=-1,i.add(y)}o.value=s.texture}const m=n.getRenderTarget();try{n.setRenderTarget(s),n.render(i,f),e.value=c,t.value=1}finally{n.setRenderTarget(m)}}function d(){if(s){i.children[0].geometry.dispose();for(const n of i.children)n.material.dispose();s.dispose(),o.value=i=s=null}}return{draw:u,dispose:d}}export{ue as a,he as f,pe as r};
