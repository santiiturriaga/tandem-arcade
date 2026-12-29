import{c as M}from"./navigation-BK0vJqwm.js";import{c as P,u as B,B as E,F as q,n as V,C as G,V as _,S as H,d as N,aI as R,aN as X,aL as I,L as J}from"./three.core-isjm6Ccj.js";const{sin:T,cos:S,atan2:K,exp:O}=Math,Q=e=>K(T(e),S(e)),L=Object.freeze({x:0,y:0,z:0,yaw:0,pitch:0,roll:0});function ae(e,s,v,x,w,p,a,A){const t=e.wrist,n=t?p-t.t:0;if(!a||A||s.hidden||s.map||s.arrival>0||s.reach>0)return e.wrist=null,L;if(!t||n<0||n>.18||v!==t.area)return e.wrist={yaw:x,pitch:w,t:p,area:v,step:s.step,pace:0,a:0,b:0,result:L},L;if(n<1e-6)return t.result;const r=e.focus||0,o=1-.89*r,m=22+22*r,z=O(-m*n);function c(y,W,D,C){const k=M(Q(t[y]-W),-C,C),j=t[D]+m*k,F=M((k+n*j)*z,-C,C);return t[y]=W+F,t[D]=(t[D]-n*m*j)*z,F}const f=c("yaw",x,"a",.132*o),u=c("pitch",w,"b",.094*o),d=M((s.step-t.step)/(2.21*n),0,5);t.pace+=(d-t.pace)*(1-O(-9.3*n));const h=t.pace*.31*o,l=M((t.pace-2.31)/1.65,0,1)*o,i=T(p*1.51+.29*T(p*.83))*.69+.31*T(p*2.01),b=S(s.step*2-.46),g=T(s.step-.4);return t.result={x:f*.244+.022*g*h,y:u*.212+.013*b*h+.004*i*o-.024*l,z:.019*l+.006*S(s.step)*h,yaw:f+.016*g*h+.0035*i*o,pitch:u+.011*b*h-.039*l+.004*i*o,roll:-f*.58+.024*g*h+.006*i*o},t.step=s.step,t.t=p,t.result}const Y=`
  varying vec2 coord;
  void main(){
    coord=position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }
`,U=`
  varying vec2 coord;
  uniform sampler2D roomColour,roomDepth;
  uniform vec2 pixel,scale,clipPair;
  float distanceAt(vec2 uv){
    float z=texture2D(roomDepth,uv).x;
    return clipPair.x/(1.-z*clipPair.y);
  }
  vec3 eyeAt(vec2 uv){
    return vec3((uv-.5)*scale,-1.)*distanceAt(uv);
  }
`,Z=U+`
  uniform vec3 lampOrigin,lampAxis,lampTint;
  uniform float lampWidth;
  vec3 gradient(vec3 p,vec2 stepUV){
    vec3 a=eyeAt(coord+stepUV)-p,b=p-eyeAt(coord-stepUV);
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    vec3 p=eyeAt(coord);
    float shade=0.;
    if(p.z> -24.){
      vec3 a=gradient(p,vec2(pixel.x,0.));
      vec3 b=gradient(p,vec2(0.,pixel.y));
      vec3 axis=cross(a,b);
      vec3 n=axis*inversesqrt(max(1.e-18,dot(axis,axis)));
      // Inner taps pick up the join around feet and brass trim. The outer
      // taps soften the shadow in a recess or under a table. All in metres.
      vec2 stepUV=1./(scale*max(.57,-p.z));
      vec2 dir=vec2(.919,.394);
      for(int i=0;i<16;++i){
        float t=(float(i)+.5)/16.;
        vec2 uv=coord+dir*stepUV*(.029+.71*t*t);
        vec3 delta=eyeAt(uv)-p;
        float d2=dot(delta,delta);
        float above=max(0.,dot(delta,n)*inversesqrt(.00018+d2)-.091);
        shade+=above*(1.-smoothstep(.009,.67,d2));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      shade*=1.-smoothstep(13.,24.,-p.z);
    }
    // Preserve fixture colour outside the bright core, before display clipping.
    vec3 light=texture2D(roomColour,coord).rgb;
    float peak=max(light.r,max(light.g,light.b));
    vec3 scatter=light*(min(3.,max(0.,peak-.72))/max(.001,peak));
    // Integrate dust between the eye and the visible receiver, starting
    // from the moving lens, not the centre of the screen. The near taps
    // resolve the separate rays at the hand when walking up to a wall.
    if(lampWidth>0.){
      vec3 ray=normalize(p);
      float end=min(length(p),9.);
      float mist=0.;
      for(int i=0;i<6;i++){
        float u=(float(i)+.5)/6.;
        vec3 r=ray*(end*u*u)-lampOrigin;
        float range=dot(r,lampAxis);
        float width=max(.01,range*lampWidth);
        vec3 radial=r-lampAxis*range;
        float off=dot(radial,radial)/(width*width);
        float beam=(1.-smoothstep(.03,.94,off))/(1.+off*5.5);
        mist+=beam*smoothstep(.13,.61,range)*u/(1.+.48*range*range);
      }
      scatter+=lampTint*(end*mist*.026);
    }
    gl_FragColor=vec4(scatter,clamp(shade*.136,0.,.64));
  }
`,$=U+`
  uniform sampler2D irradiance;
  void main(){
    vec3 light=texture2D(roomColour,coord).rgb;
    float z=distanceAt(coord);
    float ao=0.,weight=.0001;
    vec3 halo=vec3(0.);
    // Reject coverage from the far side of silhouettes. The softer lamp
    // aureole crosses silhouettes but is deliberately independent of depth.
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 delta=vec2(float(i),float(j));
      vec2 uv=coord+delta*pixel*1.72;
      vec4 sampleLight=texture2D(irradiance,uv);
      float w=1./(1.+dot(delta,delta));
      halo+=sampleLight.rgb*w;
      float depthError=abs(distanceAt(uv)-z);
      w*=1.-smoothstep(.019+.014*z,.095+.036*z,depthError);
      ao+=sampleLight.a*w;
      weight+=w;
    }
    halo=halo*.231+textureLod(irradiance,coord,2.6).rgb*.64+
      textureLod(irradiance,coord,4.16).rgb*.62;
    // A dark alcove keeps its ambient fill. A direct flashlight hit,
    // sunlight and self-lit lettering should not be darkened like a recess.
    vec3 diffuse=light/(1.+1.65*light);
    light-=diffuse*(ao/weight)*1.16;
    light+=halo*.088;
    // Smooth rolloff in linear light. Leave midtones and black levels alone.
    vec3 excess=max(light-.72,vec3(0.));
    light=min(vec3(.72),light)+excess/(1.+excess*3.57);
    gl_FragColor=vec4(light,1.);
    #include <colorspace_fragment>
  }
`;function oe(e){const s=e.extensions.has("EXT_color_buffer_float"),v=new P,x=new P,w=new B,p=new E;p.setAttribute("position",new q([-1,-1,0,3,-1,0,-1,3,0],3));const a={roomColour:{value:null},roomDepth:{value:null},irradiance:{value:null},lampOrigin:{value:new _},lampAxis:{value:new _},lampTint:{value:new G},lampWidth:{value:0},pixel:{value:new V},scale:{value:new V},clipPair:{value:new V}};function A(c){const f=new H({uniforms:a,vertexShader:Y,fragmentShader:c,depthWrite:!1,depthTest:!1,toneMapped:!1}),u=new N(p,f);return u.frustumCulled=!1,u}const t=A(Z),n=A($);let r,o;function m(){r?.dispose(),o?.dispose(),r=o=null,a.roomColour.value=a.roomDepth.value=a.irradiance.value=null}function z(c,f,u,d){if(f||!s||e.getRenderTarget())return f&&r&&m(),u();e.getViewport(v);const h=e.getScissorTest(),l=h?Math.ceil(e.domElement.width/2):v.z,i=v.w;if(l<2||i<2)return u();const b=Math.ceil(l/2),g=Math.ceil(i/2);r||(r=new R(l,i,{type:I,depthTexture:new X(l,i),samples:e.getContext().getContextAttributes().antialias&&l*i<=4e6?4:0}),o=new R(b,g,{type:I,depthBuffer:!1,generateMipmaps:!0,minFilter:J}),a.roomColour.value=r.texture,a.roomDepth.value=r.depthTexture,a.irradiance.value=o.texture),r.setSize(l,i),o.setSize(b,g),a.pixel.value.set(1/l,1/i);const y=c.projectionMatrix.elements;a.scale.value.set(2/y[0],2/y[5]),a.clipPair.value.set(c.near,1-c.near/c.far),a.lampWidth.value=0,d?.intensity>.01&&(a.lampWidth.value=Math.tan(d.angle),a.lampOrigin.value.copy(d.position).applyMatrix4(c.matrixWorldInverse),a.lampAxis.value.subVectors(d.target.position,d.position).transformDirection(c.matrixWorldInverse),a.lampTint.value.copy(d.color).multiplyScalar(Math.min(1,d.intensity/29))),e.getScissor(x);try{e.setViewport(0,0,l,i),e.setScissorTest(!1),e.setRenderTarget(r),u(),e.setRenderTarget(o),e.render(t,w)}finally{e.setRenderTarget(null),e.setViewport(v),e.setScissor(x),e.setScissorTest(h)}e.render(n,w)}return{capture:z,dispose(){m(),p.dispose(),t.material.dispose(),n.material.dispose()}}}export{oe as i,ae as l};
