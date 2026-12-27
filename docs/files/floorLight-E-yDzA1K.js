import{p as O}from"./navigation-D4Mi0ddU.js";import{PlaneGeometry as k,SphereGeometry as $,Matrix4 as F,Color as j,InstancedBufferAttribute as R,BackSide as L,BufferGeometry as V,Float32BufferAttribute as C,Vector3 as P,ShaderMaterial as G,AdditiveBlending as T,InstancedMesh as W,Points as D,WebGLRenderTarget as Y,LinearMipmapLinearFilter as E,Scene as K,Mesh as H,MeshBasicMaterial as N,DoubleSide as U,Uint8BufferAttribute as J}from"./three.module-Dcbj-bkz.js";const M=(...r)=>new P(...r),S=[-1,1],X=`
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
`;function Z(r,a){const t=new $(1,20,12),e=[],o=[];for(const[s,n,h,c,p,l,f,u]of a){const d=M(...s),g=M(...n),x=g.clone().sub(d).normalize(),b=M().crossVectors(x,M(...f)).normalize(),z=M().crossVectors(b,x);o.push(new F().makeBasis(z.multiplyScalar(h),b.multiplyScalar(c),x.multiplyScalar(d.distanceTo(g)*.5)).setPosition(d.lerp(g,.5))),e.push(...new j(p).toArray(),u?-l:l)}t.setAttribute("light",new R(new Float32Array(e),4));const i=r("Light in the air",t,`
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
    ${X}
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
    }`,{side:L},a.length);return o.forEach((s,n)=>i.setMatrixAt(n,s)),i}function ce(r,a){const t={value:0},e={value:new P(1,1,1)},o=Z((i,s,n,h,c,p)=>{const l=new G({transparent:!0,depthWrite:!1,blending:T,...c,uniforms:{time:t,transmission:e},vertexShader:n,fragmentShader:`uniform float time;uniform vec3 transmission;
`+h.replace("vec4(hue.rgb,abs(hue.a)*density)","vec4(hue.rgb*transmission,abs(hue.a)*density)")}),f=new W(s,l,p);return f.name=i,f.renderOrder=3,f.frustumCulled=!1,r.add(f),f},a);return(i,s,n,h)=>{t.value=i,o.visible=!s&&n>.04,e.value.set(h?1:.38,h?.89:.73,h?.72:1.48).multiplyScalar(n)}}function Q(r,a){const t=new k,e=[],o=[];for(const[s,n,h,c,p,l,f,u,d,g=.012]of a){const x=M(c,0,-h).multiplyScalar(p),b=M(h+c*f,0,c-h*f).multiplyScalar(l);o.push(new F().makeBasis(x,b,M(0,-1,0)).setPosition(M(s,g,n).addScaledVector(b,.5))),e.push(p,l,u,d)}t.setAttribute("pattern",new R(new Float32Array(e),4));const i=r("Reflected light",t,`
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
    }`,{side:L},a.length);o.forEach((s,n)=>i.setMatrixAt(n,s)),i.renderOrder=0}function _(r,a,t,e,o,i){const s=new V;s.setAttribute("position",new C(t,3)),s.setAttribute("seed",new C(e,4));const n=r(a,s,`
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
      ${i}
      #include <colorspace_fragment>
    }`);n.frustumCulled=!1}function I(r,a,t,e){const o=[],i=[],s=[],n=[];function h(l,f,u,d,g,x){const b=(m,y,w)=>[l+m*g+w*d,y,f-m*d+w*g],z=g?.24:-.155,v=(m,y,w)=>b(m+z*w,y,w),q=[g,0,-d];a(v(0,5.86,-1.65),v(0,.24,6.91),u*.78,1.91,6331903,.134*x,q);for(const[m,y,w,B]of[[-.19,.21,.088,4.2],[.044,.108,.072,5.37],[.21,.142,.07,4.16]])a(v(u*m,B+1.1,-1.2),v(u*m,.055,B*1.44),u*y,.56,10476799,w*x,q);t.push([l,f,d,g,u,8.42,z,0,.24*x]);for(let m=0;m<95;m++)o.push(...b((e()-.5)*(u-.19),0,.148)),i.push(e(),e(),g,d);for(let m=0;m<90;m++){const y=e()*4.9+1.05,w=4.65-y*.65+1.95*(e()-.5);s.push(...v((e()-.5)*u*.68,w,y)),n.push(e(),e(),e(),x)}}for(const l of S){h(l*3.94,-8,2.563,0,1,l>0?1.14:.91),h(-12+l*3.93,-8,2.62,0,1,.78);for(const f of[2.114,5.74])h(-18,l*f,3.027,1,0,.69)}h(18,0,3.831,-1,0,1.08),_(r,"Flurries beyond the glass",o,i,`
    float f=fract(seed.x-time*(.071+.054*seed.y));
    p.y=.89+f*5.54;
    p.xz+=vec2(seed.z,-seed.w)*(.049*sin(time*1.5+seed.x*74.)+.022*cos(time*.8+seed.y*55.));
    float dist=length(cameraPosition-p);
    energy=(.3+.51*seed.y)*smoothstep(0.,.15,f)*(1.-smoothstep(.76,.97,f));
    energy*=1.-smoothstep(10.,22.,dist);
    gl_PointSize=clamp((11.+17.*seed.y)/dist,1.,5.);
    `,"gl_FragColor=vec4(.71,.89,1.,energy*(1.-smoothstep(.1,1.,length(q))));"),_(r,"Silver in the window light",s,n,`
    float t=seed.x*81.+time*(.33+seed.y*.61);
    p+=vec3(.199*sin(t),.192*sin(t*.61),.229*cos(t*.65));
    float dist=length(cameraPosition-p);
    float glint=pow(.5+.5*sin(t*2.1+seed.z*9.),4.);
    energy=(.09+.71*glint)*seed.w*smoothstep(.88,2.9,dist);
    gl_PointSize=clamp((12.+18.*seed.z)/dist,1.,4.4);
    `,"gl_FragColor=vec4(.59,.83,1.,energy*(1.-smoothstep(.0,1.,length(q))));");const c=[],p=[];for(let l=0;l<41;l++)c.push((e()-.5)*1.72,.51+e()*.125,-6.38-e()*.21),p.push(e(),e(),e(),e());_(r,"Hearth embers",c,p,`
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
    gl_FragColor=vec4(1.,.2+hot*.53,.02+hot*.15,energy*(hot+.29*glow));`),t.push([0,-6.1,0,1,5.83,4.75,0,2,.46])}function ee(r,a){for(const t of[-12,0,12]){for(const e of[-3,-1,1]){const o=t+e,i=e===-3,s=t<0?10680011:t===0?16764020:12302591;r([o,10.08,-3.79],[o+3.68,.33,-1.73],i?1.59:1.14,1.32,s,i?.21:.099),i&&r([o+.41,9.77,-3.64],[o+4.09,1.21,-1.83],.38,.68,16772283,.082)}for(const[e,o,i,s,n]of[[-2.87,-.68,1.9,10213375,.142],[-2.6,.63,.53,15073276,.101],[-1.55,-.71,.29,16772538,.106],[.73,.55,1.27,16761963,.135],[2.28,-.17,.67,16772273,.1]])r([t+e,11,o],[t+e+4.392,-1.2,o+2.562],i,1.12,s,n);for(const e of S){const o=t+e*3;r([o,5.67,4.48],[o,1.14,4.48],1.54,1.54,16760185,.081),a.push([o,2.61,0,1,3.93,3.61,0,4,.11])}}for(const t of S)for(const e of[-4.898,0,4.898])r([t*18.35,5.1,e],[t*11.61,.24,e+1.4],1.52,1.95,6934527,.095,[0,0,1])}function te(r,a){for(const t of S)r([t*2.01,.54,-7.43],[t*.83,3.26,-7.98],1.44,.98,16746326,.196),r([t*2.43,.77,-7.16],[t*.52,1.29,-7.41],.72,.85,12555775,.12,[0,1,0]),r([t*12,6.53,0],[t*12,.84,0],2.95,2.54,16758607,.086),r([t*12,2.89,-7.31],[t*12,1.22,-4.86],2.47,1.11,16757098,.105),a.push([t*12,-2.88,0,1,7.02,6.84,0,4,.119]);a.push([0,-6.5,0,1,11.2,7,0,5,.27],[0,-8.93,0,1,4.3,3.12,0,4,.42,.581])}function oe(r,a,t){for(const e of S){for(const o of[8,12,16])r([e*o,6.41,-23.2],[e*(o-2),.21,-14.1],1.43,1.18,8244223,.146);for(const o of[-13.85,-8.75,-3.65,1.45])r([e*18,6.79,o],[e*10.71,.04,o+2.04],1.2,1.54,7986680,.108,[0,0,1])}for(const e of[-10.1,-13.7,-17.2])for(let o=-13;o<15;o+=4.47){const i=.09+t()*.33,s=.5+t()*.64;r([o-4,i,e],[o+4,i+.31,e+t()*2-1],s,2.43,10091007,.109,[0,1,0],!0)}a.push([0,-7.89,0,1,30,4.71,0,6,.132,.013]);for(const e of[-12,0,12])r([e,7.93,-4],[e,.91,-4],2.38,2.78,9433087,.078),a.push([e,1.49,0,1,5.99,4.82,0,4,.114])}function se(r,a,t){for(let n=-3;n<=3;n++)a([n*15,37.7,-123.2],[n*12,-5.4,-76],11.52,19.3,9424127,.132);const e=[],o=[];for(let n=0;n<3700;n++)e.push(t()*61-30.5,0,-8.75-29*t()),o.push(t(),t(),t(),t());_(r,"Rain over the stands",e,o,`
    float h=fract(seed.x-time*(.29+.22*seed.y));
    p.y=19.*h-6.;
    p.x+=3.1*(1.-h)+.41*cos(seed.z+time*.64);
    float dist=length(p-cameraPosition);
    energy=(.16+.25*seed.w)*smoothstep(.0,.29,h)*(1.-smoothstep(.78,1.,h));
    gl_PointSize=clamp((79.+seed.z*47.)/dist,1.8,12.);
    `,`
    float d=length(vec2((q.x-.16*q.y)*5.4,q.y));
    gl_FragColor=vec4(.57,.76,1.,energy*(1.-smoothstep(.0,1.,d)));`);const i=[],s=[];for(let n=0;n<280;n++){const h=t(),c=n%3,p=16.53+c*11.5+h*14,l=-4.34+c*13.6+h*10.45,f=(t()-.5)*Math.PI;i.push((t()<.5?-1:1)*t()*44,l,-98-p),i.push(Math.sign(f)*(45+Math.abs(Math.sin(f))*p),l,-98-Math.cos(f)*p);for(let u=0;u<2;u++)s.push(t(),t(),t(),t())}_(r,"Grandstand reflections",i,s,`
    float t=fract(seed.x+time*(.013+.029*seed.y));
    energy=(1.-smoothstep(0.,.012,abs(t-.5)))*.84;
    gl_PointSize=6.+seed.z*8.;
    `,`
    float f=exp(-dot(q,q)*6.)+exp(-dot(q,q)*49.);
    gl_FragColor=vec4(.68,.82,1.,energy*f);`)}function ie(r,a,t){for(const o of S){for(const s of[-1,0,1]){const n=o*12+s*3.765;a([n,4.47,-8.3],[n+1.74,1.77,.1],1.72,1.53,7056639,.124)}const i=o*2.25;a([i,3.43,-8.14],[i+2.47,.51,4.09],2.33,1.96,7380735,.105),a([i-.41,3.09,-8.29],[i+1.99,.34,3.17],.55,.71,11788287,.067)}t.push([.52,-5.23,0,1,11.11,12.34,.196,3,.155]);const e=new k(166,54).translate(0,28,-108);r("Northern lights",e,`
    varying vec2 v;
    void main(){
      v=uv;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,`
    varying vec2 v;
    ${X}
    void main(){
      float x=v.x*14.+time*.061;
      float y=v.y-.39-.103*sin(1.18*x)-.072*cos(2.66*x-.18*time)-.067*noise(vec2(x*3.,time*.064));
      float threads=.41+.59*noise(vec2(x*24.,y*1.81+time*.19));
      float f=smoothstep(-.071,.0,y)*(1.-smoothstep(.0,.38,y));
      f*=smoothstep(.0,.23,min(v.x,1.-v.x));
      vec3 color=mix(vec3(.019,.95,.57),vec3(.12,.14,1.),smoothstep(.0,.23,y));
      gl_FragColor=vec4(color,.31*threads*f*(.62+.38*sin(x*.84)));
      #include <colorspace_fragment>
    }`,{},1)}function fe(r,a){const t={value:0},e=O(31217+a);function o(h,c,p,l,f={},u=0){const d=new G({transparent:!0,depthWrite:!1,blending:T,uniforms:{time:t},vertexShader:`uniform float time;
`+p,fragmentShader:`uniform float time;
`+l,...f}),g=u?new W(c,d,u):new D(c,d);return g.name=h,g.renderOrder=3,r.add(g),g}const i=[],s=[],n=(h,c,p,l,f,u,d=[1,0,0],g=!1)=>i.push([h,c,p,l,f,u,d,g]);return a===0&&I(o,n,s,e),a===1&&ee(n,s),a===2&&te(n,s),a===3&&oe(n,s,e),a===4&&se(o,n,e),a===5&&ie(o,n,s),i.length&&Z(o,i),s.length&&Q(o,s),function(c,p,l){t.value=c}}function ne(r){const a=[],t=[],e=[],o=new P,i=new P,s=new P;for(const h of r){let z=function(v){if(g[v]>=0)return g[v];const q=a.length/3;g[v]=q,a.push(l.getX(v),-l.getY(v),l.getZ(v));const m=x?1.8:c.isMeshBasicMaterial?.34:.26+.13*u.getY(v);return t.push(Math.min(255,255*f.getX(v)*m),Math.min(255,255*f.getY(v)*m),Math.min(255,255*f.getZ(v)*m)),q};const c=h.material,p=h.geometry;if(!h.isMesh||!p.index||c.transparent||!(c.isMeshBasicMaterial||c.isMeshPhongMaterial))continue;const{position:l,color:f,normal:u}=p.attributes;if(!l||!f||!u)continue;const d=p.index.array,g=new Int32Array(l.count).fill(-1),x=c.isMeshBasicMaterial&&!c.map,b=x?15e-8:9e-6;for(let v=0;v<d.length;v+=3){const q=d[v],m=d[v+1],y=d[v+2];o.fromBufferAttribute(l,q),!(o.y>13||Math.abs(o.x)>29||Math.abs(o.z)>24)&&(i.fromBufferAttribute(l,m),s.fromBufferAttribute(l,y),!(Math.max(o.y,i.y,s.y)<.045||Math.min(o.y,i.y,s.y)<-.08)&&(i.sub(o).cross(s.sub(o)).lengthSq()<b||e.push(z(q),z(m),z(y))))}}const n=new V;return n.setAttribute("position",new C(a,3)),n.setAttribute("color",new J(t,3,!0)),n.setIndex(e),n}const A=`varying vec4 bounceClip; varying vec2 bounceXZ;
`,ae=`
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
`;function ue(r,a){const t={value:0},e={value:1},o={value:null};let i,s;for(const[c,p]of a){const l=c.onBeforeCompile,f=c.customProgramCacheKey();c.customProgramCacheKey=()=>f+"|floor-light-"+p,c.onBeforeCompile=(u,d)=>{l.call(c,u,d),Object.assign(u.uniforms,{bounceStrength:t,bouncePower:e,bounceRoom:o}),u.vertexShader=A+u.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        bounceClip=gl_Position;
        bounceXZ=position.xz;
      `),u.fragmentShader=A+`uniform sampler2D bounceRoom; uniform float bouncePower,bounceStrength;
`+u.fragmentShader.replace("#include <opaque_fragment>",ae.replace("bounceStrength*polished",p.toFixed(3)+"*bounceStrength*polished"))}}function n(c,p,l,f=!1){if(t.value=0,f||l<.025||!a.length||p.position.y<=.08)return;i||(i=new Y(320,192,{generateMipmaps:!0,minFilter:E}),s=new K,s.background=new j(2367530),s.add(new H(ne(r),new N({vertexColors:!0,side:U}))),o.value=i.texture);const u=c.getRenderTarget();try{c.setRenderTarget(i),c.render(s,p),e.value=l,t.value=1}finally{c.setRenderTarget(u)}}function h(){i&&(s.children[0].geometry.dispose(),s.children[0].material.dispose(),i.dispose(),o.value=s=i=null)}return{draw:n,dispose:h}}export{fe as a,ue as f,ce as r};
