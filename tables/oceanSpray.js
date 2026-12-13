import * as T from 'three'

// A single dynamic cloud handles funnels, drifting distress smoke, the light
// trail and the impact spray. Size is in world units for the close-up camera.
export function particles(root,count=1152){
  const points=new Float32Array(count*3),colors=new Float32Array(count*4),radii=new Float32Array(count)
  const g=new T.BufferGeometry()
  for(const [key,arr,size] of [['position',points,3],['shade',colors,4],['radius',radii,1]])
    g.setAttribute(key,new T.BufferAttribute(arr,size).setUsage(T.DynamicDrawUsage))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 shade;
      attribute float radius;
      varying vec4 tint;
      uniform float height;
      void main(){
        tint=shade;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(height*projectionMatrix[1][1]*radius/gl_Position.w,1.,240.);
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.05,1.,r))*(.79+.34*grain));
        #include <colorspace_fragment>
      }`,
    uniforms:{height:{value:800}}
  })
  const cloud=new T.Points(g,m),size=new T.Vector2()
  cloud.frustumCulled=false
  cloud.renderOrder=3
  cloud.onBeforeRender=renderer=>{m.uniforms.height.value=renderer.getDrawingBufferSize(size).y}
  root.add(cloud)
  let n=0
  return {
    dot(x,y,z,r,red,green,blue,alpha){
      points[n*3]=x;points[n*3+1]=y;points[n*3+2]=z
      radii[n]=r
      colors[n*4]=red;colors[n*4+1]=green;colors[n*4+2]=blue;colors[n*4+3]=alpha
      n++
    },
    end(){
      g.setDrawRange(0,n)
      for(const a of Object.values(g.attributes))a.needsUpdate=true
      n=0
    }
  }
}
