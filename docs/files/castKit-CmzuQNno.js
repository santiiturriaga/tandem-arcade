import{G as O,ap as R,h as T,K as U,V as S,B as I,d as L,C as Z,F as q,e as F,Z as N,z as V,O as X}from"./three.core-isjm6Ccj.js";const{PI:D,sin:v,cos:y,abs:H,min:P,max:C,sqrt:Y,pow:J,exp:Q}=Math,M=D*2,w=(a,e,i)=>a+(e-a)*i,G=a=>C(0,P(1,a));function ee(a){return()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296}const B=new Map;function _(a){return a.isColor?a:(B.has(a)||B.set(a,new Z(a)),B.get(a))}const te=(a,e,i)=>_(a).clone().lerp(_(e),i),re=(a,e)=>_(a).clone().multiplyScalar(e);function k(a,e){let i=1;for(;i<a.length-1&&a[i][0]<e;)i++;const o=a[i-1],r=a[i],t=G((e-o[0])/(r[0]-o[0]));return[e,w(o[1],r[1],t),w(o[2],r[2],t),w(o[3]||0,r[3]||0,t),w(o[4]||0,r[4]||0,t),w(o[5]??1,r[5]??1,t)]}function ie(a,e,i){const[,o,r,t,f]=k(a,i);return t+r*Y(C(.001,1-((e-f)/o)**2))}function oe(a,e=0,i=0,o=0){const r=new O;return a.add(r),r.position.set(e,i,o),r}function E(a,e=1184020,i,o){const r=new R({map:a,vertexColors:!0,specular:e,shininess:22,side:T});return r.userData.woven=!i,r.onBeforeCompile=t=>{i?(t.uniforms.expression={value:i},t.vertexShader=`uniform vec3 expression;
`+t.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        if (uv.y > .24 && uv.y < .38) vMapUv -= expression.xy;
        if (uv.y > .39) {
          float jaw = smoothstep(55.,92.,-position.y)*smoothstep(-42.,54.,position.z)*expression.z;
          transformed.y -= 5.8*jaw;
          transformed.z -= 1.1*jaw;
        }
      `),t.fragmentShader=t.fragmentShader.replace("#include <specularmap_fragment>",`
        #include <specularmap_fragment>
        // A softer highlight on skin, a sharp wet catch along the iris.
        float cornea = step(.24,vMapUv.y) * step(vMapUv.y,.38);
        specularStrength *= 1. + 9.*cornea;
        #ifndef ROOM_LIT_CAST
          totalEmissiveRadiance += .17*cornea*diffuseColor.rgb;
        #endif
      `)):(t.uniforms.frames={value:o},t.vertexShader=`attribute float joint; uniform mat4 frames[${o.length}];
        attribute float thread; varying vec3 tailoring;
      `+t.vertexShader.replace("#include <beginnormal_vertex>",`
        #include <beginnormal_vertex>
        mat4 frame=frames[int(joint)];
        objectNormal=mat3(frame)*objectNormal;
      `).replace("#include <begin_vertex>",`
        vec3 transformed=(frame*vec4(position,1.)).xyz;
        tailoring=vec3(position.x+.48*position.z,position.y,thread);
      `),t.fragmentShader=`varying vec3 tailoring;
`+t.fragmentShader.replace("#include <map_fragment>",`
        vec3 dye=texture2D(map,vMapUv).rgb*1.25;
        diffuseColor.rgb*=mix(vec3(1.),dye,max(0.,tailoring.z-1.));
      `).replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 grain=tailoring.xy*1.12;
        float visibility=1.-smoothstep(.8,3.,length(fwidth(grain)));
        float weave=sin(grain.y+grain.x)*sin(grain.x-grain.y);
        diffuseColor.rgb*=.975+min(1.,tailoring.z)*visibility*.112*weave;
      `)),t.fragmentShader=t.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 eyeDir=normalize(vViewPosition);
      float rim=1.-clamp(abs(dot(normal,eyeDir)),0.,1.);
      float fill=max(0.,dot(normal,vec3(-.59,.61,.53)));
      vec3 bounce=diffuseColor.rgb*(vec3(.105,.098,.121)+vec3(.263,.187,.142)*fill);
      bounce+=vec3(.047,.081,.12)*rim*rim*max(0.,normal.x+.42*normal.y);
      bounce+=diffuseColor.rgb*vec3(.26,.159,.091)*rim*fill;
      #ifdef ROOM_LIT_CAST
        // Modulate the portrait fill by incident light, independently of
        // the fabric dye. A torch can still catch one lapel in a dark room.
        vec3 incident=irradiance+PI*reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.008));
        ${i?"bounce+=.17*cornea*diffuseColor.rgb;":""}
        bounce*=smoothstep(vec3(.0),vec3(.68),incident);
      #endif
      outgoingLight+=bounce;
      #include <opaque_fragment>`)},r.customProgramCacheKey=()=>i?"cast-skin":"cast-cloth-"+o.length,r}function ne(a,e,i,o){const r=[],t=[e.matrix],f=[0];let n=new K(o.skin,o.cloth);function u(s,m,c,p){const g=new X;g.position.set(m,c,p);const d=s===e?e.matrix:s?.matrixWorld;return r.push({obj:g,relative:d}),t.push(g.matrixWorld),f.push(n.p.length/3),g}function h(){const s=n.mesh(a,E(i,920592,null,t)),m=new Uint8Array(n.p.length/3);for(let c=0;c<f.length;c++)m.fill(c,f[c],f[c+1]);return s.geometry.setAttribute("joint",new F(m,1)),s.geometry.boundingSphere=new N(new S(0,763,0),985),s.geometry.boundingBox=new V(new S(-470,0,-465),new S(470,1510,580)),s.streetPose=()=>{const c=r.filter(l=>l.relative===e.matrix),p=r.filter(l=>!l.relative),g=l=>r.find(b=>b.relative===l.obj.matrixWorld),d=[e.matrix];for(const l of c)d.push(l.obj.matrixWorld,g(l).obj.matrixWorld);for(const l of p){const b=g(l),j=g(b);d.push(l.obj.matrixWorld,b.obj.matrixWorld,j.obj.matrixWorld)}if(d.length!==11)throw Error("Unexpected street rig layout");const x=r.filter(l=>!d.includes(l.obj.matrixWorld));return s.onBeforeRender=()=>{for(const{obj:l,relative:b}of x)l.updateMatrix(),l.matrixWorld.multiplyMatrices(b,l.matrix)},d},n=null,()=>{e.updateMatrix();for(let c=0;c<r.length;c++){const{obj:p,relative:g}=r[c];p.updateMatrix(),g?p.matrixWorld.multiplyMatrices(g,p.matrix):p.matrixWorld.copy(p.matrix)}}}return{batch:n,joint:u,finish:h}}class K{p=[];c=[];ix=[];uv=[];morph=[];seams=[];thread=[];constructor(e,i){this.skin=e,this.textile=i}vertex(e,i,o,r,t=1,f=.998,n=.002,...u){const h=_(r);this.c.push(h.r*t,h.g*t,h.b*t),this.p.push(e,i,o),this.uv.push(f,n),this.thread.push(r===this.skin?0:r===this.textile?2:1);for(let s=0;s<u.length;s++){const m=u[s];if(!m)continue;const c=this.morph[s]??=[];for(;c.length<this.p.length-3;)c.push(0);c.push(m[0]-e,m[1]-i,m[2]-o)}}grid(e,i,o,r=!1,t=!1){const f=this.p.length/3;for(let n=0;n<=i;n++){const u=f+n*(e+1);r&&this.seams.push(u,u+e);for(let h=0;h<=e;h++){if(this.vertex(...o(h/e,n/i,h,n)),h===e||n===i)continue;const s=u+h,m=s+e+1;(!t||n>0)&&this.ix.push(s,s+1,m),(!t||n<i-1)&&this.ix.push(m,s+1,m+1)}}}body(e,i,o=20,r){const t=i===this.textile?Math.round(M*C(...e.map(f=>f[1]))/101):0;this.grid(o,e.length-1,(f,n,u,h)=>{const[s,m,c,p=0,g=0,d=1]=e[h],x=M*f,l=[g+m*v(x),s,p+c*y(x),i,d];return t&&l.push(f*t,s/104),r?r(l,x,n,h):l},!0)}gem(e,i,o,r,t,f,n,u=8,h=5,s=0){const m=v(s),c=y(s);this.grid(u,h,(p,g)=>{const d=p*M,x=D*(g-.5),l=r*v(d)*y(x),b=t*v(x);return[e+l*c-b*m,i+b*c+l*m,o+f*y(d)*y(x),n,.72+.42*g]},!0,!0)}cord(e,i,o,r=5,t=e.length*2,f=!1){const n=new U(e.map(s=>new S(...s)));n.arcLengthDivisions=C(12,t*3);const u=n.computeFrenetFrames(t,!1),h=n.getSpacedPoints(t);this.grid(r,t,(s,m,c,p)=>{const g=s*M,d=m*(e.length-1),x=Math.floor(d),l=i*w(e[x][3]??1,e[P(e.length-1,x+1)][3]??1,d-x),b=h[p],j=u.normals[p],z=u.binormals[p],A=l*y(g),W=l*v(g);return[b.x+A*j.x+W*z.x,b.y+A*j.y+W*z.y,b.z+A*j.z+W*z.z,o,f?.68+.45*v(m*D):1,f?s*.94+.021:void 0,f?.031+m*.18:void 0]},!0)}mesh(e,i){const o=new I,r=(n,u=3)=>new q(n,u);o.setAttribute("position",r(this.p)),o.setAttribute("color",r(this.c)),i.map&&o.setAttribute("uv",r(this.uv,2)),i.userData.woven&&o.setAttribute("thread",r(this.thread,1)),this.morph.length&&(o.morphAttributes.position=this.morph.map(n=>{for(;n.length<this.p.length;)n.push(0);return r(n)}),o.morphTargetsRelative=!0),o.setIndex(this.ix),o.computeVertexNormals();const t=o.attributes.normal;for(let n=0;n<this.seams.length;n+=2){const u=this.seams[n],h=this.seams[n+1],s=t.getX(u)+t.getX(h),m=t.getY(u)+t.getY(h),c=t.getZ(u)+t.getZ(h);t.setXYZ(u,s,m,c),t.setXYZ(h,s,m,c)}o.normalizeNormals();const f=new L(o,i);return e.add(f),f}}export{K as B,D as P,M as T,G as a,C as b,y as c,k as d,ne as e,ie as f,oe as g,E as h,H as i,Q as j,Y as k,w as l,te as m,J as p,ee as r,v as s,re as t};
