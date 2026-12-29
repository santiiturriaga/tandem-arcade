import{s as M,c as z,T as F,P as U}from"./castKit-CmzuQNno.js";import{ap as b,h as G,f as L,X as T,d as j,P as q,K as D,V as P,E as V,D as I,b as R,B as $,e as E,S as K,A as W,m as X,an as H}from"./three.core-isjm6Ccj.js";import{r as J}from"./navigation-BK0vJqwm.js";const N="#cf984e",oe="#ffe0a1",O="#53351e",se="#b9bdc0",ne="#15181c",ie="#203937",re="#ffebbe",y="#684436",A="#9a6748",C="#24191a",Q="#c19869";function ce(a,o,t,e,s=48,m=!1,n=0){a.grid(s,e.length-1,(l,h,d,i)=>{const[r,f,c,p=0,u=1]=e[i],g=l*F,w=p*(1-z(g*n))*.5,v=f-w;return m?[o+v*M(g),r,t+v*z(g),c,u/(1+w*.85)]:[o+v*z(g),t+v*M(g),r,c,u/(1+w*.85)]},!0)}function le(a,o,t,e,s,m,n,l,h,d=.6){const i=Math.min(d,n*.45,l*.8),r=4;function f(p,u,g=!1){return w=>{const v=w%(r*4),x=Math.floor(v/r),k=(x+v%r/(r-1))*U/2,S=g?0:1;return[o+S*((x===0||x===3?1:-1)*(s*.5-l)+(l-u)*z(k)),t+S*((x<2?1:-1)*(m*.5-l)+(l-u)*M(k)),p,h]}}const c=[f(e-n/2,i),f(e-n/2+i,0),f(e+n/2-i,0),f(e+n/2,i)];a.grid(r*4,3,(p,u,g,w)=>c[w](g),!0);for(const p of[-1,1]){const u=c[p<0?0:3],g=f(e+p*n/2,0,!0);a.grid(r*4,1,(w,v,x,k)=>(k?g:u)(p<0?r*4-x:x),!0)}}function de(a,o,t,e,s,m,n){const l=document.createElement("canvas");l.width=384,l.height=Math.round(384*m/s);const h=l.getContext("2d");h.scale(384/s,384/s),h.translate(s/2,m/2),h.textAlign="center",h.textBaseline="middle",n(h);const d=new L(l);d.colorSpace=T,d.anisotropy=4;const i=new j(new q(s,m),new b({map:d,shininess:14,specular:1381653}));return i.position.set(o,t,e),a.add(i),i}function ue(a){const o=new b({vertexColors:!0,side:G,specular:a?13286561:2301472,shininess:a?70:16});return o.onBeforeCompile=t=>{t.vertexShader=`varying vec3 work;
`+t.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      work = position;`),t.fragmentShader=`varying vec3 work;
`+t.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 hash = fract(floor(work * ${a?"vec3(1.4,1.4,3.2)":"vec3(2.1)"})*vec3(.1031,.1136,.0973));
      hash += dot(hash, hash.yzx + 33.33);
      float grit = fract((hash.x + hash.y)*hash.z);
      diffuseColor.rgb *= .85+.30*grit;
      ${a?`
        float wear=sin(work.x*.32+work.y*.51+work.z*.13)*sin(work.z*.74+work.y*.39);
        float patina=smoothstep(.51,.94,wear*grit);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.045,.032),patina*.86);
      `:""}`).replace("#include <opaque_fragment>",`
      vec3 v=normalize(vViewPosition);
      vec3 r=reflect(-v,normal);
      float rim=1.-abs(dot(normal,v));
      outgoingLight += diffuseColor.rgb*.095;
      ${a?`
        float cool=smoothstep(.76,.96,r.y-.25*r.x);
        float window=pow(max(0.,1.-abs(r.x+.40*r.z+.19)),9.)*smoothstep(-.6,.3,r.y);
        float warm=pow(max(0.,1.-abs(r.x-.47*r.z-.40)),14.);
        outgoingLight+=diffuseColor.rgb*(.18+.13*sin(11.*r.x+4.*r.y)+cool*vec3(.52,.75,1.2)+window*1.52+warm*vec3(1.45,.92,.58));
        outgoingLight+=vec3(.10,.15,.19)*rim*rim*(.42+.45*grit);
      `:`
        outgoingLight+=vec3(.045,.063,.084)*rim*rim*max(0.,normal.y-normal.x*.43);
      `}
      #include <opaque_fragment>`)},o.customProgramCacheKey=()=>a?"meridian-machined":"meridian-hide",o}function _(a,o,t,e,s){function m(n,l,h){a.body(n.map(([d,i,r])=>[e+d,i,i*.86,s-d*.66,t-d*.62,r]),l,32,(d,i,r,f)=>{const c=M(i*5+r*2)+.52*z(i*9-r*4);return d[0]+=h*c*M(i),d[2]+=h*c*z(i),d[4]*=.9+.1*c,d})}m([[-20,31,1],[-5,31,.68],[0,30,.89],[2,28,.64]],"#c3ab83",.6),m([[-145,63,.66],[-65,50,.95],[-51,52,.65],[-43,47,.38],[-38,49,1],[-29,46,.92],[-23,42,.56],[-13,40,1],[-8,40,.8],[-7,33,.7]],"#273538",2),m([[-26,44,.56],[-24,45,1],[-14,42,1],[-13,39,.65]],C,.4),o.gem(t-18,e-20,s+42,5,5,2,N,14,7),o.gem(t-18,e-20,s+43.5,3.3,3.3,1,O,12,5)}function B(a,o){a.cord(o,.62,A,5,16);const t=new D(o.map(e=>new P(...e)));for(let e=0;e<11;e++)a.cord([t.getPointAt(e/11).toArray(),t.getPointAt((e+.48)/11).toArray()],.76,Q,4,1)}function me(a,o){a.body([[-68,26,28,42,36],[-49,31,36,31,31],[-29,30,45,20,26],[-14,25,44,15,24],[1,21,40,13,23],[11,15,33,7,24],[16,9,27,5,26],[18,1,13,4,26]],y,28,(t,e,s)=>(t[4]=.77+.16*M(e*5+s*3)+.12*z(e*9-s*3),t));for(let t=0;t<4;t++){const e=-22+18*t,s=[9.5,10,9.5,8.4][t];a.cord([[28,1,e+2],[23,-15,e],[5,-24,e],[-12,-22,e],[-22,-12,e],[-26,-3+t,e,.94]],s,y,14,16),a.gem(-25,-3+t,e,8.9,10.5,s*.96,y,16,10,-.08),a.cord([[-16,-24,e-5,.15],[-25,-15,e-6],[-29,-6,e-5],[-32,2+t,e-4],[-26,6+t,e-4,.2]],.55,A,5,9),a.cord([[-29,-11,e-6,.1],[-33,-9+t,e-2],[-33,-9+t,e+3],[-30,-10+t,e+6,.2]],.48,C,4,7)}a.cord([[27,-24,43,1.45],[21,-3,37,1.4],[11,13,26,1.15],[-4,24,12,1.03],[-11,25,1,.96],[-13,23,-10,.93]],12,y,20,20),a.gem(-13,23,-10,11.3,11.3,11.2,y,20,12),B(a,[[17,-5,53],[6,12,37],[-10,24,24],[-18,29,14],[-23,29,2],[-24,26,-9],[-21,25,-17],[-14,24,-21]]);for(let t=0;t<3;t++){const e=11+t*2.5;a.cord([[-18,29,e,.1],[-10,36-t*.5,e],[-4,36-t*.4,e-2],[2,33,e-3,.13]],.53,C,4,8)}_(a,o,36,-33,28)}function fe(a,o){a.body([[-68,25,25,26,76],[-47,31,31,20,74],[-22,29,39,11,72],[1,24,38,5,72],[14,20,26,-5,71],[20,3,16,-5,69]],y,28,(t,e,s)=>(t[4]=.83+.19*M(e*4-s*3)+.12*M(9*e+s),t));for(let t=0;t<4;t++){const e=21-t*17;a.cord([[78,e-9,1],[81,e-4,-19],[71,e,-33],[55,e,-35],[47,e+3,-29,.49],[46,e+5,-25,.09]],9.9,y,12,15)}a.cord([[76,-29,34,1.36],[73,-12,42,1.33],[66,2,43,1.07],[57,16,42,.99],[51,27,42,.93]],12,y,18,18),a.gem(51,27,42,11.3,12.3,10.8,y,16,12,-.54),B(a,[[65,-28,45],[63,-13,55],[59,1,54],[51,12,53],[43,23,50],[41,32,46],[45,37,44],[52,38,43]]);for(let t=0;t<3;t++)a.cord([[53,9+t*2,51,.05],[58,7+t*2,54],[66,7+t*2,55],[70,9+t*2,53,.13]],.44,C,4,7);_(a,o,76,-34,24)}function Y(){const o=new Uint8Array(262144),{sin:t,cos:e,exp:s,atan2:m}=Math;for(let l=0;l<256;l++)for(let h=0;h<256;h++){const d=(h+.5)*2/256-1,i=(l+.5)*2/256-1,r=m(i,d),f=Math.hypot(d,i),c=f*(1+.012*t(r*5)+.006*e(r*8+.3)),p=s(-8.6*((d+.024)**2+(i-.022)**2)),u=.024*t(c*36-.57*e(r*3))+.009*e(c*61),g=.113*s(-(((c-.41)/.061)**2))+.071*s(-(((c-.718)/.076)**2)),w=t(31*r+.7*t(3*r))*.011+e(7*r)*.028,v=1-.72*V.smoothstep(f,.66,.995),x=(.397+.588*p+g+u+w*f)*v,k=4*(h+l*256);for(let S=0;S<3;S++)o[k+S]=255*Math.min(1,x*(.928+.072*p+.022*S));o[k+3]=255}const n=new I(o,256,256);return n.magFilter=n.minFilter=R,n.needsUpdate=!0,n}function Z(){const a=J(194917),o=new Float32Array(1680*3);for(let n=0;n<o.length;n++)o[n]=(a()-.5)*12;const t=new $;t.setAttribute("position",new E(o,3));const e={clock:{value:0},strength:{value:0},emitter:{value:new P},axis:{value:new P},width:{value:.52}},s=new K({uniforms:e,transparent:!0,depthWrite:!1,blending:W,vertexShader:`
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
      }`}),m=new X(t,s);return m.name="Dust in the torch beam",m.frustumCulled=!1,m}function he(a,o,t){const e=Y(),s=Z(),m=new WeakSet,{shadow:n}=o,l=a.shadowMap.enabled,h=a.shadowMap.type;o.map=e,t&&(t.map=e),n.mapSize.set(768,768),n.camera.near=.18,n.normalBias=.022,n.bias=-43e-5,n.autoUpdate=!1;function d(f){m.has(f)||(m.add(f),f.traverse(c=>{const p=c.material,u=c.geometry;!c.isMesh||p?.transparent||!u?.attributes.normal||!(p?.isMeshPhongMaterial||p?.isMeshStandardMaterial)||(c.receiveShadow=!0,!p.alphaTest&&u.index&&u.attributes.position.count>96&&u.attributes.color&&!u.attributes.joint&&!u.attributes.skinIndex&&!c.isSkinnedMesh&&!c.isInstancedMesh&&(c.castShadow=!0))}))}function i(f,c,p,u,g){s.parent!==f&&f.add(s);const w=p&&o.intensity>.01;s.visible=w&&!u&&!g,s.material.uniforms.clock.value=c.t,s.material.uniforms.strength.value=Math.min(.79,o.intensity*.037);const v=s.material.uniforms;v.emitter.value.copy(o.position),v.axis.value.subVectors(o.target.position,o.position).normalize(),v.width.value=Math.tan(o.angle),a.shadowMap.enabled=o.castShadow=!u,!u&&(a.shadowMap.type=H,d(f),n.needsUpdate=w||!n.map)}function r(){a.shadowMap.enabled=l,a.shadowMap.type=h,e.dispose(),n.dispose(),s.geometry.dispose(),s.material.dispose()}return{update:i,dispose:r}}export{fe as a,ne as b,le as c,me as d,oe as e,ue as f,N as g,se as h,re as i,ie as j,he as k,O as o,de as p,Y as r,ce as t};
