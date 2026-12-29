import{m as N}from"./BufferGeometryUtils-D0mkNUuL.js";import{c as re,g as se,f as ie}from"./aerial_grass_rock_diff-mI8kcU65.js";import{bv as ne}from"./index-CoTL7VPK.js";import{r as X}from"./navigation-DGG2K9eV.js";import{aA as ce,ai as le,aj as fe,ah as pe,d as E,r as me,S as Y,s as ue,M as ve,g as de,h as O,j as xe,O as he,C as $,B as ge,F as V,i as ye,aI as we,aJ as be,ag as Me,V as H,y as ke,c as Se,P as J,W as U,aB as ze,D as _e,a as Q,b as Ce,L as De,T as Fe,X as je,E as Te}from"./three.core-isjm6Ccj.js";const R=Math.PI,qe=2*R,C=new H(.093,.125,-1).normalize();function Ve(i,e){e.toneMapping=ce,e.toneMappingExposure=1.12;const t=new le(16768929,2.7);t.position.copy(C).multiplyScalar(100),i.add(t,new fe(13165823,16764331,1.32)),i.fog=new pe(12825769,.00179);const o=new E(new me(2200,42,28),new Y({depthWrite:!1,side:ue,uniforms:{sun:{value:C}},vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 ray;
      uniform vec3 sun;
      float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 v=normalize(ray);float y=max(0.,v.y);
        vec3 dusk=mix(vec3(1.20,.61,.31),vec3(.045,.22,.47),smoothstep(.015,.353,y));
        vec3 c=mix(dusk,vec3(.032,.12,.28),smoothstep(.36,.98,y));
        float r=length(v-sun);
        vec2 p=v.xz/(y+.035)*vec2(1.07,1.63);
        float n=0.,a=.54;
        for(int j=0;j<5;j++){n+=a*noise(p);p=p*2.08+7.2;a*=.51;}
        float density=smoothstep(.44,.76,n)*smoothstep(.035,.22,y);
        c=mix(c,mix(vec3(1.20,.78,.49),vec3(.335,.32,.39),smoothstep(.47,.87,n)),density);
        c+=vec3(1.,.55,.22)*(1.-density*.86)*(.62*exp(-r*3.)+2.9*exp(-r*21.)+9.*(1.-smoothstep(.022,.025,r)));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));return o.renderOrder=-8,i.add(o),o}function I(i){let e;const t=new Promise(a=>e=a),o=new Fe().load(i,e,void 0,()=>e());return o.userData.ready=t,o.wrapS=o.wrapT=Q,o.colorSpace=je,o.anisotropy=4,o}function Ae(){const i=new J(.37,1).translate(0,.5,0);return N([i,i.clone().rotateY(R*.5)])}function Be(){const i=X(164),e=512,t=new Uint8Array(e*e*4),o=Array.from({length:8},(f,u)=>{const s=4<<u,p=Float32Array.from({length:s*s},()=>i()),n=(c,v)=>p[c%s+s*(v%s)];return(c,v)=>{const h=c*s,l=v*s,d=h|0,x=l|0,D=h-d,r=l-x;return((1-D)*n(d,x)+D*n(d+1,x))*(1-r)+((1-D)*n(d,x+1)+D*n(d+1,x+1))*r}});for(let f=0;f<e*e;f++){const u=f%e/e,s=(f/e|0)/e;let p=0,n=0;for(let c=0;c<8;c++){const v=o[c](u,s);p+=Math.abs(v*2-1)*Math.pow(.72,c)*.31,n+=(v-.5)*Math.pow(.79,c)*.34}t[4*f]=Math.min(255,p*255),t[4*f+1]=Math.max(0,Math.min(255,(n+.5)*255)),t[4*f+2]=i()*255,t[4*f+3]=255}const a=new _e(t,e,e);return a.wrapS=a.wrapT=Q,a.generateMipmaps=!0,a.magFilter=Ce,a.minFilter=De,a.needsUpdate=!0,a}function Pe(){const i=[];function e(t,o,a,f,u,s=0){t.index&&(t=t.toNonIndexed()),t.rotateY(s),t.translate(o,a,f);const p=new $(u),n=[];for(let c=0;c<t.attributes.position.count;c++)n.push(p.r,p.g,p.b);t.setAttribute("color",new V(n,3)),i.push(t)}e(new U(7,7,5),0,2,0,12012595),e(new ze(5.9,3,4).scale(1,.9,.8),0,6.8,0,2506056,0);for(const t of[-1,1]){e(new U(.26,3.6,.26),t*3.48,3.8,2.5,16773074);for(const o of[-1,1])e(new U(1.2,1.33,.17),o*1.85,3.51,t*2.54,16770458)}return e(new U(1.02,1,.79),1.44,7,0,8877157),N(i)}function Ee(i,e){const t=ne(),o=X(e^407),a=Ae(),f=Pe(),u=new ve({vertexColors:!0,roughness:.96}),s=Be(),p=I(re),n=I(se);u.userData.strata=s,u.onBeforeCompile=r=>{r.uniforms.strata={value:s},r.uniforms.rock={value:p},r.uniforms.grass={value:n},r.vertexShader=`varying vec3 cliff;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
cliff=position;`),r.fragmentShader=`uniform sampler2D strata,rock,grass; varying vec3 cliff;
`+r.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 st=vec2(cliff.z+cliff.x*.58,cliff.y+.11*cliff.x+.093*cliff.z);
      vec3 a=texture2D(strata,st*vec2(.0037,.0061)).rgb;
      vec3 b=texture2D(strata,st*vec2(.014,.031)+a.r*.031).rgb;
      vec3 grit=texture2D(strata,st*vec2(.061,.12)).rgb;
      float fault=smoothstep(.185,.42,b.r*.66+a.r*.34);
      float talus=smoothstep(.31,.66,a.g+.23*(b.g-.5));
      diffuseColor.rgb*=.25+.7*fault+.58*(grit.g-.22)+.33*(b.b-.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.93,.86),talus*.76);
      vec2 slopeUV=(vec2(cliff.x*.71+cliff.z,cliff.y+.17*cliff.z)+.37*b.gr)/27.;
      vec3 stone=texture2D(rock,slopeUV).rgb;
      vec3 bed=texture2D(grass,(cliff.xz+.24*a.gr)/19.).rgb;
      float meadow=smoothstep(.36,.79,abs(normalize(cross(dFdx(cliff),dFdy(cliff))).y));
      vec3 tex=mix(stone,bed,meadow);
      diffuseColor.rgb*=mix(clamp(tex*4.2,vec3(.21),vec3(1.8)),vec3(1.),smoothstep(130.,215.,cliff.y));
      float highWater=1.-smoothstep(.12,3.7,cliff.y+grit.r*1.47);
      diffuseColor.rgb*=mix(vec3(.34,.50,.61),vec3(1.),smoothstep(-2.,22.,cliff.y));
      diffuseColor.rgb*=1.-highWater*.39;
    `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor=mix(.91-.14*fault,.59,highWater);
    `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      // The same scree ridges that break up the cliff tint catch the
      // low key light. Fade their relief before they become subpixel.
      vec3 bend=vec3(grit.g-.5,b.r-.34,grit.r-.34);
      normal=normalize(normal+mat3(viewMatrix)*bend*.32*(1.-meadow*.8)*(1.-smoothstep(90.,320.,length(vViewPosition))));
    `)};const c=new de({vertexColors:!0,side:O}),v=new xe({map:I(ie),alphaTest:.28,side:O});v.onBeforeCompile=r=>{r.vertexShader=r.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
      vMapUv=vec2((vMapUv.x*.92+.04+mod(float(gl_InstanceID),5.))*.15625,.601+vMapUv.y*.398);
    `)};const h=new he,l=new $,d=[],x=[];function D(r,k,S){let b=-1;for(const M of[8,23,58,124,233]){const z=t.height(r+M*C.x,S-M*C.z,e);b=Math.max(b,(z-k)/M)}return 1-Te.smoothstep(b,C.y-.085,C.y+.13)}for(let r of[-1,1])for(let k=0;k<12;k++){const S=k*265-230,b=265,M=56,z=60,y=[],F=[],j=[];for(let A=0;A<=M;A++){const m=S+b*A/M,K=t.course(m),Z=t.width(m);for(let B=0;B<=z;B++){const W=B/z,ee=-5+132*W+780*W*W*W,g=K+r*(Z+ee),w=t.height(g,m,e),te=(t.height(g+2,m,e)-t.height(g-2,m,e))*.25,oe=(t.height(g,m+2,e)-t.height(g,m-2,e))*.25,P=1/Math.hypot(te,oe,1),G=.5+.34*Math.sin(m*.032+g*.053)+.15*Math.cos(g*.22-m*.051),ae=w+P*80+17*G>251;l.set(ae?14342876:w<5?4734515:P>.62&&w<113?G>.36?5003831:7631173:5064777);const L=D(g,w,m);if(l.r*=.46+.63*L,l.g*=.61+.43*L,l.b*=.83+.137*L,l.multiplyScalar((.6+.36*P+.16*o())*(.72+.28*G)),y.push(g,w,-m),F.push(l.r,l.g,l.b),A&&B){const _=y.length/3-1,T=_-z-1;r===1?j.push(T-1,T,_,T-1,_,_-1):j.push(T-1,_,T,T-1,_-1,_)}B<29&&A&&P>.51&&w>3&&w<114&&o()<.44+.31*G&&(P>.84&&w<32&&Math.cos(m*.023)>.35&&o()<.3?x.push([g,w,m]):d.push([g,w,m,4+o()*9,L]))}}const q=new ge;q.setAttribute("position",new V(y,3)),q.setAttribute("color",new V(F,3)),q.setIndex(j),q.computeVertexNormals(),i.add(new E(q,u))}for(const[r,k]of[[d,a],[x,f]]){const S=new ye(k,r===d?v:c,r.length);r.forEach(([b,M,z,y,F],j)=>{h.position.set(b,M-(y?y*.18:.86),-z),h.rotation.y=y?o()*qe:Math.sign(-b)*1.57,h.scale.setScalar(y||.7+o()*.48),h.updateMatrix(),l.setScalar(y?.42+.61*o():.62+.6*o()),y&&(l.r*=.37+.48*F,l.g*=.48+.38*F,l.b*=.64+.29*F),S.setMatrixAt(j,h.matrix),S.setColorAt(j,l)}),i.add(S)}return{strata:s,ready:Promise.all([p,n,v.map].map(r=>r.userData.ready)),dispose(){s.dispose(),p.dispose(),n.dispose()}}}function Re(i,e,t){const o=new we(592,288,{type:be}),a=new Me,f=new H,u=new ke,s={reflected:{value:o.texture},mirror:{value:u},time:{value:0},sun:{value:C},fast:{value:0},skim:{value:new Se},gusts:{value:t}},p=new Y({uniforms:s,vertexShader:`varying vec3 point;varying vec4 reflection;uniform mat4 mirror;
  void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;reflection=mirror*p;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform sampler2D reflected,gusts;uniform vec3 sun;uniform float time,fast;uniform vec4 skim;
  varying vec3 point;varying vec4 reflection;
  void main(){
    vec3 v=normalize(cameraPosition-point);
    vec2 p=point.xz;
    float x=.0,z=.0;
    float distanceToEye=length(point-cameraPosition);
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    float frequency=1.;
    float t=time*.9;
    vec2 wind=texture2D(gusts,p*vec2(.012,.027)+time*vec2(.002,.005)).rg-.37;
    vec2 ripple=texture2D(gusts,p*vec2(.064,.14)-time*vec2(.006,.025)).rg-.37;
    p+=wind*3.;
    for(int j=0;j<5;j++){
      float u=sin(p.x*.28+p.y*.86+sin(p.x*.09+t)+t);
      float b=cos(p.x*.62-p.y*.46+u*.86-t);
      float resolved=1.-smoothstep(.53,2.85,frequency*footprint);
      x+=u*resolved;z+=b*resolved;
      p=mat2(1.45,1.26,-1.26,1.45)*p;t*=1.24;frequency*=1.92;
    }
    float farSea=smoothstep(35.,550.,distanceToEye);
    float behind=point.z+skim.y;
    float side=abs(point.x-skim.x+skim.z*behind);
    float wake=skim.w*smoothstep(.1,4.,behind)*(1.-smoothstep(6.,27.,behind))
      *exp(-abs(side-2.22-.42*behind)*.91);
    vec2 chop=(wind*.089+ripple*.18)*(1.-farSea);
    vec3 n=normalize(vec3(x*.014+chop.x,1.,z*.032+chop.y+wake*.13));
    vec2 uv=reflection.xy/reflection.w*.5+.5;
    uv+=n.xz*vec2(.097,.13)*(1.-farSea);
    vec3 sky=texture2D(reflected,clamp(uv,.003,.997)).rgb;
    float bank=abs(point.x-27.*sin(-point.z*.009)-12.*sin(-point.z*.018-.65));
    float width=78.+13.*sin(-point.z*.014)+10.*sin(-point.z*.042);
    float edge=width-bank;
    vec3 reflectedSky=mix(vec3(.046,.089,.125),mix(vec3(.69,.48,.30),vec3(.18,.33,.45),smoothstep(.06,.71,v.y)),smoothstep(-7.,39.,edge));
    sky=mix(sky,reflectedSky,fast);
    float fres=pow(1.-max(0.,dot(n,v)),3.);
    vec3 body=mix(vec3(.006,.038,.069),vec3(.021,.131,.145),.4+.11*x+.05*z);
    body=mix(vec3(.014,.092,.087),body,smoothstep(-3.,23.,edge));
    vec3 c=mix(body,sky,.115+.61*fres);
    float sparkle=pow(max(0.,dot(reflect(-v,n),sun)),mix(460.,112.,farSea));
    c+=vec3(3.1,1.79,.84)*sparkle*(1.-.79*farSea);
    c=mix(c,vec3(.32,.64,.67),wake*(.44+.12*x));
    c=mix(c,vec3(.63,.49,.387),farSea*.88);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}),n=new E(new J(2e3,4600).rotateX(-R/2),p);return n.position.z=-1300,i.add(n),{draw(c,v,h,l,d,x){s.time.value=v,s.fast.value=h?1:0,s.skim.value.set(x.x,d.distance,x.vx/d.speed,x.wake),h||(a.copy(c),a.position.y*=-1,c.getWorldDirection(f),f.y*=-1,a.up.set(0,1,0).applyQuaternion(c.quaternion),a.up.set(-a.up.x,a.up.y,-a.up.z),a.lookAt(f.add(a.position)),a.updateMatrixWorld(),u.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),l.position.copy(a.position),n.visible=!1,e.setRenderTarget(o),e.render(i,a),e.setRenderTarget(null),n.visible=!0),l.position.copy(c.position)},dispose(){o.dispose()}}}export{Re as a,Ve as l,Ee as s};
