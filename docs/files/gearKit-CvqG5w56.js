import{s as y,c as C,T as z,P as L}from"./castKit-cJ63LwxT.js";import{ap as b,h as B,f as G,X as R,d as T,P as V,K as $,V as q}from"./three.core-isjm6Ccj.js";const K="#cf984e",X="#ffe0a1",D="#53351e",F="#b9bdc0",H="#15181c",J="#203937",N="#ffebbe",m="#684436",A="#9a6748",S="#24191a",E="#c19869";function O(r,a,o,e,t=48,l=!1,f=0){r.grid(t,e.length-1,(i,d,c,n)=>{const[s,h,u,v=0,w=1]=e[n],g=i*z,p=v*(1-C(g*f))*.5,x=h-p;return l?[a+x*y(g),s,o+x*C(g),u,w/(1+p*.85)]:[a+x*C(g),o+x*y(g),s,u,w/(1+p*.85)]},!0)}function Q(r,a,o,e,t,l,f,i,d,c=.6){const n=Math.min(c,f*.45,i*.8),s=4;function h(v,w,g=!1){return p=>{const x=p%(s*4),k=Math.floor(x/s),P=(k+x%s/(s-1))*L/2,j=g?0:1;return[a+j*((k===0||k===3?1:-1)*(t*.5-i)+(i-w)*C(P)),o+j*((k<2?1:-1)*(l*.5-i)+(i-w)*y(P)),v,d]}}const u=[h(e-f/2,n),h(e-f/2+n,0),h(e+f/2-n,0),h(e+f/2,n)];r.grid(s*4,3,(v,w,g,p)=>u[p](g),!0);for(const v of[-1,1]){const w=u[v<0?0:3],g=h(e+v*f/2,0,!0);r.grid(s*4,1,(p,x,k,P)=>(P?g:w)(v<0?s*4-k:k),!0)}}function W(r,a,o,e,t,l,f){const i=document.createElement("canvas");i.width=384,i.height=Math.round(384*l/t);const d=i.getContext("2d");d.scale(384/t,384/t),d.translate(t/2,l/2),d.textAlign="center",d.textBaseline="middle",f(d);const c=new G(i);c.colorSpace=R,c.anisotropy=4;const n=new T(new V(t,l),new b({map:c,shininess:14,specular:1381653}));return n.position.set(a,o,e),r.add(n),n}function Y(r){const a=new b({vertexColors:!0,side:B,specular:r?13286561:2301472,shininess:r?70:16});return a.onBeforeCompile=o=>{o.vertexShader=`varying vec3 work;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      work = position;`),o.fragmentShader=`varying vec3 work;
`+o.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 hash = fract(floor(work * ${r?"vec3(1.4,1.4,3.2)":"vec3(2.1)"})*vec3(.1031,.1136,.0973));
      hash += dot(hash, hash.yzx + 33.33);
      float grit = fract((hash.x + hash.y)*hash.z);
      diffuseColor.rgb *= .85+.30*grit;
      ${r?`
        float wear=sin(work.x*.32+work.y*.51+work.z*.13)*sin(work.z*.74+work.y*.39);
        float patina=smoothstep(.51,.94,wear*grit);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.045,.032),patina*.86);
      `:""}`).replace("#include <opaque_fragment>",`
      vec3 v=normalize(vViewPosition);
      vec3 r=reflect(-v,normal);
      float rim=1.-abs(dot(normal,v));
      outgoingLight += diffuseColor.rgb*.095;
      ${r?`
        float cool=smoothstep(.76,.96,r.y-.25*r.x);
        float window=pow(max(0.,1.-abs(r.x+.40*r.z+.19)),9.)*smoothstep(-.6,.3,r.y);
        float warm=pow(max(0.,1.-abs(r.x-.47*r.z-.40)),14.);
        outgoingLight+=diffuseColor.rgb*(.18+.13*sin(11.*r.x+4.*r.y)+cool*vec3(.52,.75,1.2)+window*1.52+warm*vec3(1.45,.92,.58));
        outgoingLight+=vec3(.10,.15,.19)*rim*rim*(.42+.45*grit);
      `:`
        outgoingLight+=vec3(.045,.063,.084)*rim*rim*max(0.,normal.y-normal.x*.43);
      `}
      #include <opaque_fragment>`)},a.customProgramCacheKey=()=>r?"meridian-machined":"meridian-hide",a}function M(r,a,o,e,t){function l(f,i,d){r.body(f.map(([c,n,s])=>[e+c,n,n*.86,t-c*.66,o-c*.62,s]),i,32,(c,n,s,h)=>{const u=y(n*5+s*2)+.52*C(n*9-s*4);return c[0]+=d*u*y(n),c[2]+=d*u*C(n),c[4]*=.9+.1*u,c})}l([[-20,31,1],[-5,31,.68],[0,30,.89],[2,28,.64]],"#c3ab83",.6),l([[-145,63,.66],[-65,50,.95],[-51,52,.65],[-43,47,.38],[-38,49,1],[-29,46,.92],[-23,42,.56],[-13,40,1],[-8,40,.8],[-7,33,.7]],"#273538",2),l([[-26,44,.56],[-24,45,1],[-14,42,1],[-13,39,.65]],S,.4),a.gem(o-18,e-20,t+42,5,5,2,K,14,7),a.gem(o-18,e-20,t+43.5,3.3,3.3,1,D,12,5)}function _(r,a){r.cord(a,.62,A,5,16);const o=new $(a.map(e=>new q(...e)));for(let e=0;e<11;e++)r.cord([o.getPointAt(e/11).toArray(),o.getPointAt((e+.48)/11).toArray()],.76,E,4,1)}function Z(r,a){r.body([[-68,26,28,42,36],[-49,31,36,31,31],[-29,30,45,20,26],[-14,25,44,15,24],[1,21,40,13,23],[11,15,33,7,24],[16,9,27,5,26],[18,1,13,4,26]],m,28,(o,e,t)=>(o[4]=.77+.16*y(e*5+t*3)+.12*C(e*9-t*3),o));for(let o=0;o<4;o++){const e=-22+18*o,t=[9.5,10,9.5,8.4][o];r.cord([[28,1,e+2],[23,-15,e],[5,-24,e],[-12,-22,e],[-22,-12,e],[-26,-3+o,e,.94]],t,m,14,16),r.gem(-25,-3+o,e,8.9,10.5,t*.96,m,16,10,-.08),r.cord([[-16,-24,e-5,.15],[-25,-15,e-6],[-29,-6,e-5],[-32,2+o,e-4],[-26,6+o,e-4,.2]],.55,A,5,9),r.cord([[-29,-11,e-6,.1],[-33,-9+o,e-2],[-33,-9+o,e+3],[-30,-10+o,e+6,.2]],.48,S,4,7)}r.cord([[27,-24,43,1.45],[21,-3,37,1.4],[11,13,26,1.15],[-4,24,12,1.03],[-11,25,1,.96],[-13,23,-10,.93]],12,m,20,20),r.gem(-13,23,-10,11.3,11.3,11.2,m,20,12),_(r,[[17,-5,53],[6,12,37],[-10,24,24],[-18,29,14],[-23,29,2],[-24,26,-9],[-21,25,-17],[-14,24,-21]]);for(let o=0;o<3;o++){const e=11+o*2.5;r.cord([[-18,29,e,.1],[-10,36-o*.5,e],[-4,36-o*.4,e-2],[2,33,e-3,.13]],.53,S,4,8)}M(r,a,36,-33,28)}function e1(r,a){r.body([[-68,25,25,26,76],[-47,31,31,20,74],[-22,29,39,11,72],[1,24,38,5,72],[14,20,26,-5,71],[20,3,16,-5,69]],m,28,(o,e,t)=>(o[4]=.83+.19*y(e*4-t*3)+.12*y(9*e+t),o));for(let o=0;o<4;o++){const e=21-o*17;r.cord([[78,e-9,1],[81,e-4,-19],[71,e,-33],[55,e,-35],[47,e+3,-29,.49],[46,e+5,-25,.09]],9.9,m,12,15)}r.cord([[76,-29,34,1.36],[73,-12,42,1.33],[66,2,43,1.07],[57,16,42,.99],[51,27,42,.93]],12,m,18,18),r.gem(51,27,42,11.3,12.3,10.8,m,16,12,-.54),_(r,[[65,-28,45],[63,-13,55],[59,1,54],[51,12,53],[43,23,50],[41,32,46],[45,37,44],[52,38,43]]);for(let o=0;o<3;o++)r.cord([[53,9+o*2,51,.05],[58,7+o*2,54],[66,7+o*2,55],[70,9+o*2,53,.13]],.44,S,4,7);M(r,a,76,-34,24)}export{e1 as a,H as b,Q as c,Z as d,X as e,Y as f,K as g,F as h,N as i,J as j,D as o,W as p,O as t};
