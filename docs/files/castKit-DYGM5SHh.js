import{Group as R,MeshPhongMaterial as U,DoubleSide as I,CatmullRomCurve3 as L,Vector3 as S,BufferGeometry as O,Mesh as q,Float32BufferAttribute as N,Color as W,BufferAttribute as X,Sphere as Y,Box3 as Z,Object3D as k}from"./three.module-Dcbj-bkz.js";const{PI:P,sin:x,cos:y,abs:H,min:T,max:C,sqrt:F,pow:J,exp:Q}=Math,M=P*2,w=(a,t,i)=>a+(t-a)*i,V=a=>C(0,T(1,a));function ee(a){return()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296}const B=new Map;function _(a){return a.isColor?a:(B.has(a)||B.set(a,new W(a)),B.get(a))}const te=(a,t,i)=>_(a).clone().lerp(_(t),i),ie=(a,t)=>_(a).clone().multiplyScalar(t);function G(a,t){let i=1;for(;i<a.length-1&&a[i][0]<t;)i++;const r=a[i-1],n=a[i],e=V((t-r[0])/(n[0]-r[0]));return[t,w(r[1],n[1],e),w(r[2],n[2],e),w(r[3]||0,n[3]||0,e),w(r[4]||0,n[4]||0,e),w(r[5]??1,n[5]??1,e)]}function re(a,t,i){const[,r,n,e,c]=G(a,i);return e+n*F(C(.001,1-((t-c)/r)**2))}function ne(a,t=0,i=0,r=0){const n=new R;return a.add(n),n.position.set(t,i,r),n}function $(a,t=1184020,i,r){const n=new U({map:a,vertexColors:!0,specular:t,shininess:22,side:I});return n.userData.woven=!i,n.onBeforeCompile=e=>{i?(e.uniforms.expression={value:i},e.vertexShader=`uniform vec3 expression;
`+e.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        if (uv.y > .24 && uv.y < .38) vMapUv -= expression.xy;
        if (uv.y > .39) {
          float jaw = smoothstep(55.,92.,-position.y)*smoothstep(-42.,54.,position.z)*expression.z;
          transformed.y -= 5.8*jaw;
          transformed.z -= 1.1*jaw;
        }
      `),e.fragmentShader=e.fragmentShader.replace("#include <specularmap_fragment>",`
        #include <specularmap_fragment>
        // A softer highlight on skin, a sharp wet catch along the iris.
        float cornea = step(.24,vMapUv.y) * step(vMapUv.y,.38);
        specularStrength *= 1. + 9.*cornea;
        #ifndef ROOM_LIT_CAST
          totalEmissiveRadiance += .17*cornea*diffuseColor.rgb;
        #endif
      `)):(e.uniforms.frames={value:r},e.vertexShader=`attribute float joint; uniform mat4 frames[${r.length}];
        attribute float thread; varying vec3 tailoring;
      `+e.vertexShader.replace("#include <beginnormal_vertex>",`
        #include <beginnormal_vertex>
        mat4 frame=frames[int(joint)];
        objectNormal=mat3(frame)*objectNormal;
      `).replace("#include <begin_vertex>",`
        vec3 transformed=(frame*vec4(position,1.)).xyz;
        tailoring=vec3(position.x+.48*position.z,position.y,thread);
      `),e.fragmentShader=`varying vec3 tailoring;
`+e.fragmentShader.replace("#include <map_fragment>",`
        vec3 dye=texture2D(map,vMapUv).rgb*1.25;
        diffuseColor.rgb*=mix(vec3(1.),dye,max(0.,tailoring.z-1.));
      `).replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 grain=tailoring.xy*1.12;
        float visibility=1.-smoothstep(.8,3.,length(fwidth(grain)));
        float weave=sin(grain.y+grain.x)*sin(grain.x-grain.y);
        diffuseColor.rgb*=.975+min(1.,tailoring.z)*visibility*.112*weave;
      `)),e.fragmentShader=e.fragmentShader.replace("#include <opaque_fragment>",`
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
      #include <opaque_fragment>`)},n.customProgramCacheKey=()=>i?"cast-skin":"cast-cloth-"+r.length,n}function oe(a,t,i,r){const n=[],e=[t.matrix],c=[0];let o=new E(r.skin,r.cloth);function u(s,l,m,f){const g=new k;g.position.set(l,m,f);const d=s===t?t.matrix:s?.matrixWorld;return n.push({obj:g,relative:d}),e.push(g.matrixWorld),c.push(o.p.length/3),g}function h(){const s=o.mesh(a,$(i,920592,null,e)),l=new Uint8Array(o.p.length/3);for(let m=0;m<c.length;m++)l.fill(m,c[m],c[m+1]);return s.geometry.setAttribute("joint",new X(l,1)),s.geometry.boundingSphere=new Y(new S(0,763,0),985),s.geometry.boundingBox=new Z(new S(-470,0,-465),new S(470,1510,580)),o=null,()=>{t.updateMatrix();for(let m=0;m<n.length;m++){const{obj:f,relative:g}=n[m];f.updateMatrix(),g?f.matrixWorld.multiplyMatrices(g,f.matrix):f.matrixWorld.copy(f.matrix)}}}return{batch:o,joint:u,finish:h}}class E{p=[];c=[];ix=[];uv=[];morph=[];seams=[];thread=[];constructor(t,i){this.skin=t,this.textile=i}vertex(t,i,r,n,e=1,c=.998,o=.002,...u){const h=_(n);this.c.push(h.r*e,h.g*e,h.b*e),this.p.push(t,i,r),this.uv.push(c,o),this.thread.push(n===this.skin?0:n===this.textile?2:1);for(let s=0;s<u.length;s++){const l=u[s];if(!l)continue;const m=this.morph[s]??=[];for(;m.length<this.p.length-3;)m.push(0);m.push(l[0]-t,l[1]-i,l[2]-r)}}grid(t,i,r,n=!1,e=!1){const c=this.p.length/3;for(let o=0;o<=i;o++){const u=c+o*(t+1);n&&this.seams.push(u,u+t);for(let h=0;h<=t;h++){if(this.vertex(...r(h/t,o/i,h,o)),h===t||o===i)continue;const s=u+h,l=s+t+1;(!e||o>0)&&this.ix.push(s,s+1,l),(!e||o<i-1)&&this.ix.push(l,s+1,l+1)}}}body(t,i,r=20,n){const e=i===this.textile?Math.round(M*C(...t.map(c=>c[1]))/101):0;this.grid(r,t.length-1,(c,o,u,h)=>{const[s,l,m,f=0,g=0,d=1]=t[h],p=M*c,v=[g+l*x(p),s,f+m*y(p),i,d];return e&&v.push(c*e,s/104),n?n(v,p,o,h):v},!0)}gem(t,i,r,n,e,c,o,u=8,h=5,s=0){const l=x(s),m=y(s);this.grid(u,h,(f,g)=>{const d=f*M,p=P*(g-.5),v=n*x(d)*y(p),b=e*x(p);return[t+v*m-b*l,i+b*m+v*l,r+c*y(d)*y(p),o,.72+.42*g]},!0,!0)}cord(t,i,r,n=5,e=t.length*2,c=!1){const o=new L(t.map(s=>new S(...s)));o.arcLengthDivisions=C(12,e*3);const u=o.computeFrenetFrames(e,!1),h=o.getSpacedPoints(e);this.grid(n,e,(s,l,m,f)=>{const g=s*M,d=l*(t.length-1),p=Math.floor(d),v=i*w(t[p][3]??1,t[T(t.length-1,p+1)][3]??1,d-p),b=h[f],z=u.normals[f],A=u.binormals[f],j=v*y(g),D=v*x(g);return[b.x+j*z.x+D*A.x,b.y+j*z.y+D*A.y,b.z+j*z.z+D*A.z,r,c?.68+.45*x(l*P):1,c?s*.94+.021:void 0,c?.031+l*.18:void 0]},!0)}mesh(t,i){const r=new O,n=(o,u=3)=>new N(o,u);r.setAttribute("position",n(this.p)),r.setAttribute("color",n(this.c)),i.map&&r.setAttribute("uv",n(this.uv,2)),i.userData.woven&&r.setAttribute("thread",n(this.thread,1)),this.morph.length&&(r.morphAttributes.position=this.morph.map(o=>{for(;o.length<this.p.length;)o.push(0);return n(o)}),r.morphTargetsRelative=!0),r.setIndex(this.ix),r.computeVertexNormals();const e=r.attributes.normal;for(let o=0;o<this.seams.length;o+=2){const u=this.seams[o],h=this.seams[o+1],s=e.getX(u)+e.getX(h),l=e.getY(u)+e.getY(h),m=e.getZ(u)+e.getZ(h);e.setXYZ(u,s,l,m),e.setXYZ(h,s,l,m)}r.normalizeNormals();const c=new q(r,i);return t.add(c),c}}export{E as B,P,M as T,V as a,C as b,y as c,G as d,oe as e,re as f,ne as g,$ as h,H as i,Q as j,F as k,w as l,te as m,J as p,ee as r,x as s,ie as t};
