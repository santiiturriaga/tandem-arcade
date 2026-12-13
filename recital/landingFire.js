import * as T from 'three'

// One camera-facing mesh batch for all the wicks in a room. A narrow blue
// cup sits below the white core. Only the hot tip bends in the draught.
export function candleFire(k){
  const clock={value:0},fire=k.unlit(null,{transparent:true,depthWrite:false})
  const quad=new T.PlaneGeometry()
  quad.attributes.position.array.fill(0)
  fire.onBeforeCompile=shader=>{
    shader.uniforms.fireTime=clock
    const vars='uniform float fireTime; varying vec2 flameUV; varying float phase;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      phase=dot(position,vec3(7.13,1.7,2.73));
      flameUV=uv;
      mvPosition.xy+=(uv-vec2(.5,.09))*vec2(.123,.159);
      gl_Position=projectionMatrix*mvPosition;
    `)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <color_fragment>',`
      float t=fireTime+phase;
      float h=flameUV.y/(.87+.057*sin(9.2*t)+.047*sin(14.9*t));
      float axis=.5+h*h*(.13*sin(t*5.1)+.065*sin(t*10.7+h*5.));
      float w=.231*pow(max(0.,sin(3.14159*clamp(h,.0,1.))),.54)*(1.-.82*h);
      float d=abs(flameUV.x-axis)/max(.002,w);
      float a=(1.-smoothstep(.66,1.2,d))*(1.-smoothstep(.69,1.,h))*smoothstep(.0,.11,h);
      vec3 core=mix(vec3(1.,.25,.022),vec3(1.,.96,.69),1.-smoothstep(.15,1.,d+.65*h));
      diffuseColor=vec4(mix(vec3(.18,.33,1.),core,smoothstep(.04,.22,h)),a);
    `)
  }
  function flame(x,y,z){
    k.add(quad,k.matrix(x,y,z,1,1,1),0xffffff,fire)
    k.halo(x,y+.055,z,.78,.99,0xff7625,.34)
    k.halo(x,y+.042,z,.21,.35,0xffd987,.88)
    k.pool(x,y+.036,z,1.75,0xff9435,8.6)
  }
  return {flame,flicker:(t,reduced)=>{clock.value=reduced?0:t}}
}
