import{r as S}from"./navigation-DTjvjTZB.js";import{E as z,D as b,b as P,B as A,e as F,V as x,S as B,A as U,m as C,an as _}from"./three.core-isjm6Ccj.js";function D(){const t=new Uint8Array(262144),{sin:o,cos:r,exp:a,atan2:l}=Math;for(let p=0;p<256;p++)for(let u=0;u<256;u++){const h=(u+.5)*2/256-1,f=(p+.5)*2/256-1,m=l(f,h),n=Math.hypot(h,f),s=n*(1+.012*o(m*5)+.006*r(m*8+.3)),d=a(-8.6*((h+.024)**2+(f-.022)**2)),i=.024*o(s*36-.57*r(m*3))+.009*r(s*61),M=.113*a(-(((s-.41)/.061)**2))+.071*a(-(((s-.718)/.076)**2)),g=o(31*m+.7*o(3*m))*.011+r(7*m)*.028,v=1-.72*z.smoothstep(n,.66,.995),k=(.397+.588*d+M+i+g*n)*v,y=4*(u+p*256);for(let w=0;w<3;w++)t[y+w]=255*Math.min(1,k*(.928+.072*d+.022*w));t[y+3]=255}const e=new b(t,256,256);return e.magFilter=e.minFilter=P,e.needsUpdate=!0,e}function V(){const c=S(194917),t=new Float32Array(1680*3);for(let e=0;e<t.length;e++)t[e]=(c()-.5)*12;const o=new A;o.setAttribute("position",new F(t,3));const r={clock:{value:0},strength:{value:0},emitter:{value:new x},axis:{value:new x},width:{value:.52}},a=new B({uniforms:r,transparent:!0,depthWrite:!1,blending:U,vertexShader:`
      uniform float clock;
      uniform vec3 emitter,axis;
      uniform float width;
      varying float opacity;
      void main(){
        float seed=dot(position,vec3(8.13,47.3,12.7));
        vec3 dust=position+vec3(.17*sin(seed+.67*clock),.117*cos(seed+.4*clock)-.046*clock,.14*cos(seed+.78*clock));
        vec3 d=mod(dust-cameraPosition+6.,12.)-6.;
        vec3 v=mat3(viewMatrix)*d;
        float distance=length(d);
        vec3 delta=d+cameraPosition-emitter;
        float ahead=dot(delta,axis);
        float r=length(delta-ahead*axis)/max(.04,ahead);
        opacity=(1.-smoothstep(.04,width,r))*smoothstep(.26,.82,ahead)*(1.-smoothstep(3.9,5.9,distance));
        opacity*=.42+.23*cos(seed*3.4+.9*clock);
        gl_Position=projectionMatrix*vec4(v,1.);
        gl_PointSize=clamp((7.4+4.*sin(seed))/max(.36,distance),1.6,12.);
      }`,fragmentShader:`
      varying float opacity;
      uniform float strength;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(.72,.88,1.,strength*opacity*(1.-smoothstep(.01,1.,length(q))));
      }`}),l=new C(o,a);return l.name="Dust in the torch beam",l.frustumCulled=!1,l}function I(c,t,o){const r=D(),a=V(),l=new WeakSet,{shadow:e}=t,p=c.shadowMap.enabled,u=c.shadowMap.type;t.map=r,o&&(o.map=r),e.mapSize.set(768,768),e.camera.near=.18,e.normalBias=.022,e.bias=-43e-5,e.autoUpdate=!1;function h(n){l.has(n)||(l.add(n),n.traverse(s=>{const d=s.material,i=s.geometry;!s.isMesh||d?.transparent||!i?.attributes.normal||!(d?.isMeshPhongMaterial||d?.isMeshStandardMaterial)||(s.receiveShadow=!0,!d.alphaTest&&i.index&&i.attributes.position.count>96&&i.attributes.color&&!i.attributes.joint&&!i.attributes.skinIndex&&!s.isSkinnedMesh&&!s.isInstancedMesh&&(s.castShadow=!0))}))}function f(n,s,d,i,M){a.parent!==n&&n.add(a);const g=d&&t.intensity>.01;a.visible=g&&!i&&!M,a.material.uniforms.clock.value=s.t,a.material.uniforms.strength.value=Math.min(.79,t.intensity*.037);const v=a.material.uniforms;v.emitter.value.copy(t.position),v.axis.value.subVectors(t.target.position,t.position).normalize(),v.width.value=Math.tan(t.angle),c.shadowMap.enabled=t.castShadow=!i,!i&&(c.shadowMap.type=_,h(n),e.needsUpdate=g||!e.map)}function m(){c.shadowMap.enabled=p,c.shadowMap.type=u,r.dispose(),e.dispose(),a.geometry.dispose(),a.material.dispose()}return{update:f,dispose:m}}export{D as r,I as t};
