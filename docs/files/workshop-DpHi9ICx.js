import{R}from"./RoundedBoxGeometry-CHxlC7rH.js";import{a as q}from"./exploration-BHaz6pEb.js";function P(t,w){const f=(i,e,o)=>new t.Vector3(i,-e,o);function v(i,e,o,n){return i.position.set(e,-o,n),i}function S(i=w,e=0,o=0,n=0){const r=v(new t.Group,e,o,n);return i.add(r),r}function z(i,e,o){const n=document.createElement("canvas");n.width=i*1.5,n.height=e*1.5;const r=n.getContext("2d");r.scale(1.5,1.5),r.lineCap="round",r.lineJoin="round",o(r);const s=new t.CanvasTexture(n);return s.colorSpace=t.SRGBColorSpace,s}function C(i,e,o,n,r,s,c=!1){const a=new t.Mesh(new t.PlaneGeometry(e,o),new t.MeshBasicMaterial({map:i,alphaTest:c?.1:0}));return w.add(a),v(a,n,r,s)}const B=new t.ShaderMaterial({side:t.DoubleSide,vertexShader:`
      attribute vec4 tint;
      varying vec4 hue;
      varying vec3 n;
      void main(){
        hue=tint;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec4 hue;
      varying vec3 n;
      void main(){
        vec3 N=normalize(n);
        if(N.z<0.)N=-N;
        float k=max(dot(N,vec3(-.56,.704,.438)),0.);
        float rim=pow(max(0.,1.-N.z),2.);
        float shine=hue.a;
        vec3 rgb=hue.rgb*(vec3(.60,.54,.60)+vec3(.56,.56,.45)*k+vec3(.07,.07,.094)*N.z);
        rgb+=max(0.,dot(N,vec3(.50,.77,-.35)))*vec3(.37,.19,.063)*(.32+shine);
        rgb+=rim*(vec3(.13,.11,.15)+vec3(.09,.12,.18)*shine);
        float spec=dot(N,vec3(-.33,.435,.837));
        float band=pow(max(0.,1.-abs(N.y-.36)*2.35),5.);
        rgb+=shine*(vec3(1.,.88,.67)*pow(max(0.,spec),30.)*.73+band*vec3(.27,.25,.22));
        if(shine>1.5)rgb=hue.rgb;
        gl_FragColor=vec4(rgb,1.);
      }`}),p={box:new t.BoxGeometry(1,1,1),soft:new R(1,1,1,1,.135),ball:new t.SphereGeometry(1,14,10),dot:new t.SphereGeometry(1,8,6),drum:new t.CylinderGeometry(1,1,1,14),rod:new t.CylinderGeometry(1,1,1,7),stone:new t.IcosahedronGeometry(1,0),orb:new t.DodecahedronGeometry(1,0)},g=new Map;function M(i){if(!g.has(i)){const e=parseInt(i.slice(1),16);g.set(i,[(e>>16)/255,(e>>8&255)/255,(e&255)/255])}return g.get(i)}class V{constructor(){this.p=[],this.n=[],this.c=[],this.i=[]}add(e,o,n,r,s,c,a,h,d=0,u=0,y=0,j=0){const N=u?.isQuaternion?u:new t.Quaternion().setFromEuler(new t.Euler(u,y,j)),l=new t.Vector3,b=e.attributes,F=this.p.length/3,x=M(o);for(let m=0;m<b.position.count;m++)l.fromBufferAttribute(b.position,m),l.set(l.x*c,l.y*a,l.z*h).applyQuaternion(N),this.p.push(n+l.x,-r+l.y,s+l.z),l.fromBufferAttribute(b.normal,m),l.set(l.x/c,l.y/a,l.z/h).applyQuaternion(N).normalize(),this.n.push(l.x,l.y,l.z),this.c.push(x[0],x[1],x[2],d);const G=e.index?.array;for(let m=0;m<(G?.length??b.position.count);m++)this.i.push(F+(G?G[m]:m))}box(...e){this.add(p.box,...e)}soft(...e){this.add(p.soft,...e)}ball(...e){this.add(p.ball,...e)}dot(...e){this.add(p.dot,...e)}rock(...e){this.add(p.stone,...e)}cyl(e,o,n,r,s,c,a=0,h=0,d=0,u=0){this.add(p.drum,e,o,n,r,s,c,s,a,h,d,u)}link(e,o,n,r,s=0,c=0){const a=f(...o),h=f(...n).sub(a),d=a.clone().addScaledVector(h,.5),u=h.length();if(u<1e-4)return;const y=new t.Quaternion().setFromUnitVectors(new t.Vector3(0,1,0),h.normalize());this.add(s?p.box:p.rod,e,d.x,-d.y,d.z,r,u,s||r,c,y)}tri(e,o,n,r,s=0){const c=this.p.length/3,a=M(r),h=f(...o).sub(f(...e)).cross(f(...n).sub(f(...e))).normalize();for(const d of[e,o,n])this.p.push(d[0],-d[1],d[2]),this.n.push(h.x,h.y,h.z),this.c.push(a[0],a[1],a[2],s);this.i.push(c,c+1,c+2)}mesh(e=w,o=0,n=0,r=0){const s=new t.BufferGeometry;for(const[a,h,d]of[["position",this.p,3],["normal",this.n,3],["tint",this.c,4]])s.setAttribute(a,new t.Float32BufferAttribute(h,d));s.setIndex(this.i);const c=v(new t.Mesh(s,B),o,n,r);return e.add(c),c}}const k=z(80,80,i=>{const e=i.createRadialGradient(40,40,0,40,40,40);for(const[o,n]of[[0,1],[.22,.7],[.55,.26],[.8,.062],[1,0]])e.addColorStop(o,"rgba(255,255,255,"+n+")");q(i,0,0,80,80,e)}),A=new t.PlaneGeometry(1,1);function Q(i,e,o,n,r,s,c,a,h=!0){const d=new t.MeshBasicMaterial({color:c,map:k,transparent:!0,opacity:a,depthWrite:!1,blending:h?t.AdditiveBlending:t.NormalBlending}),u=v(new t.Mesh(A,d),e,o,n);return u.scale.set(r,s,1),i.add(u),u}return{Batch:V,prim:p,place:v,group:S,vec:f,canvasTexture:z,panel:C,halo:Q,surface:B}}export{P as w};
