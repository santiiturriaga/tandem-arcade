import * as T from 'three'
import {rng} from '../lib/kit.js'
import {mesh,range,pi} from './renderKit.js'
import {coast} from './oceanCoast.js'

export const spacing=.74

// Periodic wind ripples. RG holds slopes, B is ridge elevation and A is an
// independent value-noise lattice for the cloud layer and surface breakup.
function windMap(){
  const n=256,rand=rng(8141),values=new Float32Array(n*n),bytes=new Uint8Array(n*n*4)
  for(const size of [4,8,16,32,64,128]){
    const data=Float32Array.from({length:size*size},()=>rand()-.5)
    const at=(x,y)=>data[(x%size)+size*(y%size)]
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i*size/n,v=j*size/n,x=Math.floor(u),y=Math.floor(v)
      const a=T.MathUtils.smoothstep(u-x,0,1),b=T.MathUtils.smoothstep(v-y,0,1)
      values[j*n+i]+=((1-b)*((1-a)*at(x,y)+a*at(x+1,y))+b*((1-a)*at(x,y+1)+a*at(x+1,y+1)))*Math.pow(4/size,.68)
    }
  }
  const at=(x,y)=>values[((x+n)%n)+((y+n)%n)*n]
  const channel=v=>T.MathUtils.clamp(128+v*127,0,255)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=(i+j*n)*4
    bytes[k]=channel((at(i+1,j)-at(i-1,j))*8)
    bytes[k+1]=channel((at(i,j+1)-at(i,j-1))*8)
    bytes[k+2]=channel(at(i,j)*1.45)
    bytes[k+3]=rand()*256
  }
  const tex=new T.DataTexture(bytes,n,n)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}

const skyVertex=`
  varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
    gl_Position.z=gl_Position.w;
  }`
const skyFragment=`
  uniform sampler2D wind;
  uniform vec3 sun;
  uniform float clock;
  varying vec3 ray;
  float noise(vec2 p){
    vec2 f=fract(p);
    return texture2D(wind,(floor(p)+f*f*(3.-2.*f)+.5)/256.).a;
  }
  float clouds(vec2 p){
    mat2 r=mat2(1.63,1.24,-1.24,1.63);
    float v=.49*noise(p); p=r*p;
    v+=.26*noise(p); p=r*p;
    v+=.145*noise(p); p=r*p;
    v+=.076*noise(p);
    return v+.04*noise(r*p);
  }
  void main(){
    vec3 d=normalize(ray);
    float h=max(.0,d.y),angle=max(dot(d,sun),.0);
    float flare=pow(angle,12.);
    vec3 edge=mix(vec3(.62,.79,.90),vec3(1.,.66,.34),flare);
    vec3 color=mix(edge,vec3(.036,.177,.347),1.-exp(-h*4.5));
    vec2 p=d.xz/(h+.085)*1.45+vec2(clock*.024,4.);
    float a=clouds(p),b=clouds(p+sun.xz*.17);
    float cloud=smoothstep(.415,.635,a)*smoothstep(.003,.075,h);
    float rim=clamp((a-b)*3.+.54-(a-.54)*1.9,.0,1.);
    vec3 storm=mix(vec3(.104,.185,.273),vec3(.85,.89,.935),rim);
    storm=mix(storm,vec3(1.,.72,.47),flare*(.64-.42*cloud));
    color=mix(color,storm,cloud*.96);
    color+=vec3(1.,.58,.22)*(.23*flare+.64*pow(angle,170.)+1.35*pow(angle,1390.))*(1.-cloud*.73);
    color+=vec3(1.,.89,.65)*3.*(1.-smoothstep(.010,.012,length(d-sun)));
    gl_FragColor=vec4(mix(edge,color,smoothstep(-.025,.015,d.y)),1.);
    #include <colorspace_fragment>
  }`

const seaVertex=`
  uniform float clock;
  varying vec3 sea;
  varying vec3 waves;
  void swell(vec2 k,float rate,float amp,vec2 p){
    float u=dot(p,k)+rate*clock,s=sin(u);
    waves+=amp*vec3(k*cos(u)*(1.+.55*s),s+.275*s*s);
  }
  void main(){
    vec2 p=position.xz;
    waves=vec3(0.);
    swell(vec2(1.92,3.56),-1.86,.053,p);
    swell(vec2(2.46,-1.18),1.36,.037,p);
    swell(vec2(-4.39,7.42),-2.54,.018,p);
    swell(vec2(9.3,5.8),-2.92,.012,p);
    swell(vec2(-4.3,17.34),-3.6,.006,p);
    float farSea=smoothstep(3.02,6.,max(abs(p.x),abs(p.y)));
    // The chart follows sea level to keep grazing-angle cell picks accurate.
    sea=vec3(p.x,waves.z*mix(.078,.92,farSea)*(1.-smoothstep(10.,28.,length(p)))-.004,p.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(sea,1.);
  }`
const seaFragment=`
  uniform sampler2D wind;
  uniform vec3 sun;
  uniform float clock;
  uniform vec4 hulls[7];
  uniform float gridOpacity;
  uniform vec4 impact;
  varying vec3 sea;
  varying vec3 waves;
  const float stepSize=${spacing};
  void main(){
    vec2 p=sea.xz;
    vec3 v=normalize(cameraPosition-sea);
    float dist=length(cameraPosition-sea);
    float chop=1.-smoothstep(16.,56.,dist);
    vec3 a=texture2D(wind,p*vec2(.117,.209)+clock*vec2(.014,-.052)).rgb-.5;
    vec3 b=texture2D(wind,p.yx*vec2(.58,.307)+a.b*.06+clock*vec2(-.083,.038)).rgb-.5;
    vec3 c=texture2D(wind,p*vec2(1.08,2.65)+b.b*.063+clock*vec2(.057,-.23)).rgb-.5;
    // Fade out undersampled facets before the horizon. Keep a crosswind
    // ripple at that distance so the glint remains broken into fine streaks.
    float nearWave=1.-smoothstep(7.,26.,length(p));
    vec2 slope=waves.xy*(.08+.38*nearWave)+(vec2(a.r,a.g*1.6)*.196+b.gr*.215+c.rg*.18)*chop;
    vec3 cap=texture2D(wind,p*vec2(.81,1.87)+clock*vec2(.013,-.136)).rgb-.5;
    slope+=cap.rg*.087;
    float wash=0.;
    if(impact.w>.0){
      vec2 delta=p-impact.xy;
      float r=length(delta),phase=r-impact.z+.027*(b.b+c.b);
      float front=1.-smoothstep(.009,.057,abs(phase));
      float tail=(1.-smoothstep(-.12,.0,phase))*smoothstep(-.52,-.16,phase);
      float curl=cos(phase*54.);
      slope+=delta/max(r,.001)*impact.w*(.26*front+.19*curl*tail);
      wash=impact.w*(front+.72*tail*max(.0,curl))*smoothstep(-.38,.18,c.b+cap.g);
    }
    vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
    vec3 refl=reflect(-v,N);
    float fresnel=.035+.965*pow(1.-clamp(dot(N,v),0.,1.),4.6);
    float facing=max(.0,dot(refl,sun));
    float horizon=1.-smoothstep(.0,.64,refl.y);
    vec3 sky=mix(vec3(.076,.266,.448),vec3(.51,.72,.88),horizon*horizon);
    sky=mix(sky,vec3(1.,.57,.26),pow(facing,19.)*.71);
    float trough=clamp(.36+waves.z*3.28+a.b*.46+slope.y*.56,.0,1.);
    vec3 below=mix(vec3(.002,.021,.060),vec3(.011,.194,.225),trough);
    vec3 color=mix(below,sky,min(.77,fresnel*.82));
    float sunPath=pow(facing,84.)*.26+pow(facing,620.)*1.05+pow(facing,2700.)*4.;
    color+=vec3(1.,.73,.42)*sunPath;
    float ridge=waves.z+a.b*.032+b.b*.049+c.b*.062;
    float foam=smoothstep(.076,.176,ridge)*smoothstep(-.095,.32,c.b+cap.b)*chop;
    foam+=.23*smoothstep(.064,.14,ridge)*smoothstep(.13,.39,cap.g+b.g);
    // A hull's local coordinates also drive the bow curl, stern wash and
    // reflected dark shape. Hidden ships never enter the uniform list.
    for(int i=0;i<7;i++){
      vec4 h=hulls[i];
      vec2 q=p-h.xy;
      if(h.w>.001 && dot(q,q)<h.z*h.z*7.){
        if(h.z<.0)q=vec2(q.y,-q.x);
        float len=abs(h.z),size=h.w;
        float x=q.x/len,z=abs(q.y)/size;
        float contour=.24*(1.-smoothstep(.42,1.05,x)*.99-.37*smoothstep(.73,1.05,-x));
        float width=contour+.043*(a.b+b.b)+.17*max(0.,-x-.5);
        float bow=1.-smoothstep(.024,.105,abs(z-width));
        float stream=1.-smoothstep(.04,.34,z);
        float taper=smoothstep(-2.36,-.75,x)*(1.-smoothstep(.92,1.12,x));
        color*=1.-.66*(1.-smoothstep(.16,.49,z+b.b*.09))*smoothstep(-1.18,-.76,x)*(1.-smoothstep(.74,1.2,x));
        foam+=taper*(bow*.9+stream*smoothstep(.78,1.35,-x))*smoothstep(-.34,.17,b.b+c.b+.09);
      }
    }
    color=mix(color,vec3(.69,.91,.96),clamp(foam+wash,.0,.93));
    color=mix(color,vec3(.45,.64,.745),smoothstep(15.,104.,dist)*.84);
    vec2 g=p/stepSize,aa=max(fwidth(g),vec2(.0001));
    vec2 e=abs(fract(g+.5)-.5)/aa;
    float r=max(abs(g.x),abs(g.y)),border=(4.-r)/max(fwidth(r),.0001);
    float chart=smoothstep(-1.,1.,border)*gridOpacity;
    float line=(1.-smoothstep(.1,1.03,min(e.x,e.y)))*chart;
    float crosshair=(1.-smoothstep(2.1,3.35,max(e.x,e.y)))*chart;
    float frame=(1.-smoothstep(.22,1.45,abs(border)))*gridOpacity;
    color=mix(color,color*vec3(.46,.69,.80)+vec3(.001,.015,.026),chart*.87);
    color=mix(color,vec3(.44,.91,.99),max(max(line*(.46+crosshair*.53),frame*.81),.87*(1.-smoothstep(.65,1.48,length(e)))*chart));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`

export function openSea(world){
  const sun=new T.DirectionalLight(0xffdfac,2.65)
  sun.position.set(8.3,7,-18)
  world.add(sun,new T.HemisphereLight(0xe2f2ff,0x527485,1.67))
  const uniforms={
    sun:{value:new T.Vector3(.421,.078,-1).normalize()},
    wind:{value:windMap()},clock:{value:0},gridOpacity:{value:1},impact:{value:new T.Vector4(0,0,0,0)},
    hulls:{value:range(7).map(()=>new T.Vector4(0,0,0,0))}
  }
  world.userData.hulls=uniforms.hulls.value
  world.userData.gridOpacity=uniforms.gridOpacity
  world.userData.impact=uniforms.impact.value
  const sky=new T.ShaderMaterial({uniforms,vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false})
  const vault=mesh(world,new T.SphereGeometry(90,36,20),sky)
  vault.frustumCulled=false
  vault.renderOrder=2
  const water=new T.ShaderMaterial({uniforms,vertexShader:seaVertex,fragmentShader:seaFragment})
  const ocean=new T.PlaneGeometry(20,20,236,236).rotateX(-pi/2),pts=ocean.attributes.position
  const expand=t=>t+Math.sign(t)*Math.max(0,Math.abs(t)-5.7)**3*1.55
  for(let i=0;i<pts.count;i++)pts.setXYZ(i,expand(pts.getX(i)),0,expand(pts.getZ(i)))
  mesh(world,ocean,water)
  const shore=coast(world)
  return {update(time){uniforms.clock.value=time;shore.update(time)}}
}
