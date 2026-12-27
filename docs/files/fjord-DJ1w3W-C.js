import{m as E}from"./BufferGeometryUtils-BG4tso36.js";import{c as oe,g as re,f as ae}from"./aerial_grass_rock_diff-mI8kcU65.js";import{C as ne}from"./index-4FloPT7k.js";import{p as N}from"./navigation-D4Mi0ddU.js";import{ACESFilmicToneMapping as ie,DirectionalLight as se,HemisphereLight as ce,FogExp2 as le,Mesh as W,SphereGeometry as fe,ShaderMaterial as O,BackSide as pe,MeshStandardMaterial as ue,MeshLambertMaterial as me,DoubleSide as V,MeshBasicMaterial as ve,Object3D as de,Color as Y,BufferGeometry as xe,Float32BufferAttribute as U,InstancedMesh as ge,WebGLRenderTarget as he,UnsignedByteType as ye,PerspectiveCamera as we,Vector3 as $,Matrix4 as be,PlaneGeometry as H,BoxGeometry as G,ConeGeometry as Me,DataTexture as Se,RepeatWrapping as Q,LinearFilter as ze,LinearMipmapLinearFilter as Ce,TextureLoader as ke,SRGBColorSpace as De}from"./three.module-Dcbj-bkz.js";const R=Math.PI,_e=2*R,I=new $(.093,.125,-1).normalize();function Le(a,t){t.toneMapping=ie,t.toneMappingExposure=1.12;const o=new se(16768929,2.7);o.position.copy(I).multiplyScalar(100),a.add(o,new ce(13165823,16764331,1.32)),a.fog=new le(12825769,.00179);const e=new W(new fe(2200,42,28),new O({depthWrite:!1,side:pe,uniforms:{sun:{value:I}},vertexShader:`varying vec3 ray;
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
      }`}));return e.renderOrder=-8,a.add(e),e}function L(a){let t;const o=new Promise(i=>t=i),e=new ke().load(a,t,void 0,()=>t());return e.userData.ready=o,e.wrapS=e.wrapT=Q,e.colorSpace=De,e.anisotropy=4,e}function je(){const a=new H(.37,1).translate(0,.5,0);return E([a,a.clone().rotateY(R*.5)])}function Fe(){const a=N(164),t=512,o=new Uint8Array(t*t*4),e=Array.from({length:8},(l,p)=>{const s=4<<p,c=Float32Array.from({length:s*s},()=>a()),n=(f,u)=>c[f%s+s*(u%s)];return(f,u)=>{const v=f*s,x=u*s,g=v|0,w=x|0,r=v-g,b=x-w;return((1-r)*n(g,w)+r*n(g+1,w))*(1-b)+((1-r)*n(g,w+1)+r*n(g+1,w+1))*b}});for(let l=0;l<t*t;l++){const p=l%t/t,s=(l/t|0)/t;let c=0,n=0;for(let f=0;f<8;f++){const u=e[f](p,s);c+=Math.abs(u*2-1)*Math.pow(.72,f)*.31,n+=(u-.5)*Math.pow(.79,f)*.34}o[4*l]=Math.min(255,c*255),o[4*l+1]=Math.max(0,Math.min(255,(n+.5)*255)),o[4*l+2]=a()*255,o[4*l+3]=255}const i=new Se(o,t,t);return i.wrapS=i.wrapT=Q,i.generateMipmaps=!0,i.magFilter=ze,i.minFilter=Ce,i.needsUpdate=!0,i}function Ae(){const a=[];function t(o,e,i,l,p,s=0){o.index&&(o=o.toNonIndexed()),o.rotateY(s),o.translate(e,i,l);const c=new Y(p),n=[];for(let f=0;f<o.attributes.position.count;f++)n.push(c.r,c.g,c.b);o.setAttribute("color",new U(n,3)),a.push(o)}t(new G(7,7,5),0,2,0,12012595),t(new Me(5.9,3,4).scale(1,.9,.8),0,6.8,0,2506056,0);for(const o of[-1,1]){t(new G(.26,3.6,.26),o*3.48,3.8,2.5,16773074);for(const e of[-1,1])t(new G(1.2,1.33,.17),e*1.85,3.51,o*2.54,16770458)}return t(new G(1.02,1,.79),1.44,7,0,8877157),E(a)}function Ue(a,t){const o=ne(),e=N(t^407),i=je(),l=Ae(),p=new ue({vertexColors:!0,roughness:.96}),s=Fe(),c=L(oe),n=L(re);p.userData.strata=s,p.onBeforeCompile=r=>{r.uniforms.strata={value:s},r.uniforms.rock={value:c},r.uniforms.grass={value:n},r.vertexShader=`varying vec3 cliff;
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
      diffuseColor.rgb*=mix(.46,1.,smoothstep(-2.,22.,cliff.y));
    `)};const f=new me({vertexColors:!0,side:V}),u=new ve({map:L(ae),alphaTest:.28,side:V});u.onBeforeCompile=r=>{r.vertexShader=r.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
      vMapUv=vec2((vMapUv.x*.92+.04+mod(float(gl_InstanceID),5.))*.15625,.601+vMapUv.y*.398);
    `)};const v=new de,x=new Y,g=[],w=[];for(let r of[-1,1])for(let b=0;b<12;b++){const z=b*265-230,A=265,T=56,C=60,h=[],k=[],P=[];for(let _=0;_<=T;_++){const m=z+A*_/T,X=o.course(m),J=o.width(m);for(let j=0;j<=C;j++){const q=j/C,K=-5+132*q+780*q*q*q,d=X+r*(J+K),y=o.height(d,m,t),Z=(o.height(d+2,m,t)-o.height(d-2,m,t))*.25,ee=(o.height(d,m+2,t)-o.height(d,m-2,t))*.25,F=1/Math.hypot(Z,ee,1),B=.5+.34*Math.sin(m*.032+d*.053)+.15*Math.cos(d*.22-m*.051),te=y+F*80+17*B>251;if(x.set(te?14342876:y<5?4734515:F>.62&&y<113?B>.36?5003831:7631173:5064777),x.multiplyScalar((.6+.36*F+.16*e())*(.72+.28*B)),h.push(d,y,-m),k.push(x.r,x.g,x.b),_&&j){const M=h.length/3-1,S=M-C-1;r===1?P.push(S-1,S,M,S-1,M,M-1):P.push(S-1,M,S,S-1,M-1,M)}j<29&&_&&F>.51&&y>3&&y<114&&e()<.44+.31*B&&(F>.84&&y<32&&Math.cos(m*.023)>.35&&e()<.3?w.push([d,y,m]):g.push([d,y,m,4+e()*9]))}}const D=new xe;D.setAttribute("position",new U(h,3)),D.setAttribute("color",new U(k,3)),D.setIndex(P),D.computeVertexNormals(),a.add(new W(D,p))}for(const[r,b]of[[g,i],[w,l]]){const z=new ge(b,r===g?u:f,r.length);r.forEach(([A,T,C,h],k)=>{v.position.set(A,T-(h?h*.125:.86),-C),v.rotation.y=h?e()*_e:Math.sign(-A)*1.57,v.scale.setScalar(h||.7+e()*.48),v.updateMatrix(),z.setMatrixAt(k,v.matrix),z.setColorAt(k,x.setScalar(h?.42+.61*e():.62+.6*e()))}),a.add(z)}return{ready:Promise.all([c,n,u.map].map(r=>r.userData.ready)),dispose(){s.dispose(),c.dispose(),n.dispose()}}}function Ie(a,t){const o=new he(592,288,{type:ye}),e=new we,i=new $,l=new be,p={reflected:{value:o.texture},mirror:{value:l},time:{value:0},sun:{value:I},fast:{value:0}},s=new O({uniforms:p,vertexShader:`varying vec3 point;varying vec4 reflection;uniform mat4 mirror;
  void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;reflection=mirror*p;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform sampler2D reflected;uniform vec3 sun;uniform float time,fast;
  varying vec3 point;varying vec4 reflection;
  void main(){
    vec3 v=normalize(cameraPosition-point);
    vec2 p=point.xz;
    float x=.0,z=.0;
    float t=time*.9;
    for(int j=0;j<5;j++){
      float u=sin(p.x*.28+p.y*.86+sin(p.x*.09+t)+t);
      float b=cos(p.x*.62-p.y*.46+u*.86-t);
      x+=u;z+=b;
      p=mat2(1.45,1.26,-1.26,1.45)*p;t*=1.24;
    }
    float farSea=smoothstep(35.,550.,length(point-cameraPosition));
    vec3 n=normalize(vec3(x*.014,1.,z*.036));
    vec2 uv=reflection.xy/reflection.w*.5+.5;
    uv+=vec2(x*.0015,z*.0045)*(1.-farSea);
    vec3 sky=texture2D(reflected,clamp(uv,.003,.997)).rgb;
    sky=mix(sky,vec3(.33,.45,.53),fast);
    float fres=pow(1.-max(0.,dot(n,v)),3.);
    vec3 body=mix(vec3(.006,.032,.057),vec3(.024,.113,.134),.4+.11*x+.05*z);
    vec3 c=mix(body,sky,.115+.61*fres);
    float sparkle=pow(max(0.,dot(reflect(-v,n),sun)),460.);
    c+=vec3(4.,2.6,1.15)*sparkle;
    c=mix(c,vec3(.63,.49,.387),farSea*.88);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}),c=new W(new H(2e3,4600).rotateX(-R/2),s);return c.position.z=-1300,a.add(c),{draw(n,f,u,v){p.time.value=f,p.fast.value=u?1:0,u||(e.copy(n),e.position.y*=-1,n.getWorldDirection(i),i.y*=-1,e.up.set(0,1,0).applyQuaternion(n.quaternion),e.up.set(-e.up.x,e.up.y,-e.up.z),e.lookAt(i.add(e.position)),e.updateMatrixWorld(),l.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),v.position.copy(e.position),c.visible=!1,t.setRenderTarget(o),t.render(a,e),t.setRenderTarget(null),c.visible=!0),v.position.copy(n.position)},dispose(){o.dispose()}}}export{Ie as a,Le as l,Ue as s};
