import * as T from 'three'
import {rng} from '../lib/kit.js'
import {mesh,range,pi} from './renderKit.js'
import {coast} from './oceanCoast.js'
import {spacing} from './fleetVessels.js'
import {seaSize} from './deploy.js'

export {spacing}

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


// Tileable pockets of air in the foam. The two nearest bubbles define
// thin walls that stretch apart as a crest breaks.
function spindrift(){
  const n=256,k=15,random=rng(47),data=new Uint8Array(n*n)
  const sites=Array.from({length:k*k},()=>[random(),random()])
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i*k/n,v=j*k/n
    let a=8,b=8
    for(let y=Math.floor(v)-1;y<=Math.floor(v)+1;y++)for(let x=Math.floor(u)-1;x<=Math.floor(u)+1;x++){
      const pt=sites[(x+k)%k+((y+k)%k)*k]
      const r=(x+pt[0]-u)**2+(y+pt[1]-v)**2
      if(r<a){b=a;a=r}else if(r<b)b=r
    }
    data[j*n+i]=255*Math.min(1,.13*random()+Math.exp(-6*(Math.sqrt(b)-Math.sqrt(a))))
  }
  const tex=new T.DataTexture(data,n,n,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=tex.needsUpdate=true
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
    vec2 p=d.xz/(h+.085)*1.76+vec2(clock*.024,4.);
    p+=.24*texture2D(wind,p*.093).rg;
    float a=clouds(p),b=clouds(p+sun.xz*.17);
    float cloud=smoothstep(.415,.635,a)*smoothstep(.003,.075,h);
    float rim=clamp((a-b)*3.+.54-(a-.54)*1.9,.0,1.);
    vec3 storm=mix(vec3(.104,.185,.273),vec3(.85,.89,.935),rim);
    storm=mix(storm,vec3(1.,.72,.47),flare*(.64-.42*cloud));
    color=mix(color,storm,cloud*.96);
    color+=vec3(1.,.58,.22)*(.12*flare+.36*pow(angle,170.)+.74*pow(angle,1390.))*(1.-cloud*.73);
    color+=vec3(1.,.89,.65)*3.*(1.-smoothstep(.010,.012,length(d-sun)));
    gl_FragColor=vec4(mix(edge,color,smoothstep(-.025,.015,d.y)),1.);
    #include <colorspace_fragment>
  }`

const seaVertex=`
  uniform float gridOpacity;
  uniform vec4 impact;
  uniform float clock;
  varying vec3 sea;
  varying vec3 waves;
  void swell(vec2 k,float rate,float amp,vec2 p){
    float u=dot(p,k)+rate*clock*.57,s=sin(u);
    waves+=amp*vec3(k*cos(u)*(1.+.23*s),s+.115*s*s);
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
    float scale=mix(mix(.12,.043,gridOpacity),.39,farSea);
    float y=waves.z*scale*(1.-smoothstep(10.,28.,length(p)))-.004;
    if(impact.w>0.){
      float r=length(p-impact.xy)-impact.z;
      y+=impact.w*.048*cos(r*13.)*exp(-13.*r*r);
    }
    sea=vec3(p.x,y,p.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(sea,1.);
  }`
const seaFragment=`
  uniform sampler2D wind;
  uniform vec3 sun;
  uniform float clock;
  uniform vec4 hulls[7];
  uniform sampler2D bubbles;
  uniform sampler2D coastMap;
  uniform vec4 wreck;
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
    float driftTime=clock*.43;
    vec3 a=texture2D(wind,p*vec2(.117,.209)+driftTime*vec2(.014,-.052)).rgb-.5;
    vec3 b=texture2D(wind,p.yx*vec2(.58,.307)+a.b*.06+driftTime*vec2(-.083,.038)).rgb-.5;
    vec3 c=texture2D(wind,p*vec2(1.08,2.65)+b.b*.063+driftTime*vec2(.057,-.23)).rgb-.5;
    // Fade out undersampled facets before the horizon. Keep a crosswind
    // ripple at that distance so the glint remains broken into fine streaks.
    float nearWave=1.-smoothstep(7.,26.,length(p));
    vec2 slope=waves.xy*(.044+.14*nearWave)+(vec2(a.r,a.g*1.4)*.097+b.gr*.1+c.rg*.061)*chop;
    vec3 cap=texture2D(wind,p*vec2(.81,1.87)+driftTime*vec2(.013,-.136)).rgb-.5;
    vec3 fine=texture2D(wind,p*vec2(1.94,4.53)+driftTime*vec2(.21,-.57)+c.b*.078,-.8).rgb-.5;
    slope+=cap.rg*.033+fine.rg*.043;
    vec2 drift=p*vec2(.97,1.47)+.092*b.bb+.04*c.bg+.014*cap.rg;
    float lace=texture2D(bubbles,drift+vec2(.013,-.18)*driftTime).r;
    float froth=texture2D(bubbles,drift.yx*2.75+.15*b.rg+driftTime*.29).r;
    float turbulence=clamp(.48+c.b*.92+cap.b*.66+fine.b*.61+.36*lace,.0,1.);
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
    float trough=clamp(.345+waves.z*1.82+a.b*.38+slope.y*.47+fine.b*.11,.0,1.);
    vec3 below=mix(vec3(.001,.017,.049),vec3(.008,.172,.193),trough);
    vec3 color=mix(below,sky,min(.77,fresnel*.82));
    float sunPath=pow(facing,84.)*.26+pow(facing,620.)*1.05+pow(facing,2700.)*4.;
    color+=vec3(1.,.68,.36)*min(1.17,sunPath*.84);
    float ridge=waves.z*.78+a.b*.032+b.b*.036+c.b*.038;
    float foam=smoothstep(.087,.168,ridge)*smoothstep(.27,.96,turbulence+.21*lace)*chop;
    foam+=.36*smoothstep(.072,.147,ridge)*smoothstep(.62,1.07,cap.g+b.g+lace*.47);
    // Approximate the broken reflection from the local hull profile and
    // view slope. Only disclosed hulls contribute to reflections or wakes.
    for(int i=0;i<7;i++){
      vec4 h=hulls[i];
      vec2 q=p-h.xy;
      if(h.w>.001 && dot(q,q)<h.z*h.z*8.5+1.){
        vec2 eye=v.xz;
        if(h.z<.0){q=vec2(q.y,-q.x);eye=vec2(eye.y,-eye.x);}
        float len=abs(h.z),size=h.w;
        float x=q.x/len,z=abs(q.y)/size;
        float beam=i==3?.133:(i==0||i==5?.205:.176);
        float contour=beam*(1.-smoothstep(.385,1.045,x)*.99-.56*smoothstep(.77,1.03,-x));
        float side=z-contour;
        float fade=smoothstep(-1.08,-.92,x)*(1.-smoothstep(.9,1.04,x));
        float shadow=(1.-smoothstep(-.04,.22,side+.09*b.b))*fade;
        vec2 bounce=q-eye*(.16+.47*turbulence)/(.56+v.y)+slope*.48+fine.rg*.16;
        float reflected=(1.-smoothstep(.11,.38,abs(bounce.y)/size))*(1.-smoothstep(.57,1.04,abs(bounce.x)/len));
        color=mix(color,vec3(.011,.019,.027),max(shadow*.81,reflected*.78));
        color+=reflected*.108*vec3(1.,.83,.53)*smoothstep(.63,.96,turbulence+.13*froth);
        float boundary=side+.048*(b.b+c.b+fine.b)-.016;
        float skirt=(1.-smoothstep(.006,.092,abs(boundary)))*fade;
        float bow=1.-smoothstep(.014,.061,abs(z-.25*(1.02-x)+.058*c.b));
        bow*=smoothstep(-.9,.73,x)*(1.-smoothstep(.91,1.09,x));
        float fan=max(0.,-x-.55);
        float wave=1.-smoothstep(.016,.139,abs(z-.21-.21*fan+.087*(b.b+c.b)));
        float trail=smoothstep(.76,1.23,-x)*(1.-smoothstep(.04,.39,z+.13*b.b));
        float taper=smoothstep(-2.54,-.93,x);
        foam+=skirt*(.17+turbulence*.66+.11*lace)+bow*(.1+.35*turbulence);
        float wake=(trail*.68+wave*smoothstep(.0,.61,fan))*taper*(.12+turbulence*.49+.15*lace);
        foam+=wake*(i<5?.54:1.);
      }
    }
    if(wreck.w>0.){
      vec2 q=p-wreck.xy;
      float r=length(q)+.086*(b.b+2.*c.b);
      foam+=wreck.w*(1.-smoothstep(.06,1.02,r))*(.43+turbulence+lace);
      foam+=wreck.w*(1.-smoothstep(.02,.23,abs(r-wreck.z)))*turbulence;
    }
    // The shoreline field is baked from the same rock footprints as the
    // geometry. Shoaling turquoise water breaks against the ledges in sets.
    float shoal=texture2D(coastMap,p/80.+.5).r;
    float setWave=sin(9.*shoal-clock*1.59+p.x*.81+p.y*.62+b.b*1.7);
    color=mix(color,vec3(.025,.245,.231),shoal*.48);
    foam+=smoothstep(.12,.82,shoal+.13*setWave+.16*b.b)*(.22+turbulence*.69+.17*lace);
    foam+=smoothstep(.09,.4,shoal)*smoothstep(.48,1.,setWave)*(.11+turbulence*.66);
    float white=clamp(foam+wash,0.,1.);
    vec3 foamColor=mix(vec3(.34,.61,.65),vec3(.94,.99,1.),clamp(.36+.47*lace+.38*froth+fine.b*.83,.0,1.));
    color=mix(color,foamColor,smoothstep(.0,1.,white)*.92);
    color=mix(color,vec3(.45,.64,.745),smoothstep(15.,104.,dist)*.84);
    vec2 g=p/stepSize,aa=max(fwidth(g),vec2(.0001));
    vec2 e=abs(fract(g+.5)-.5)/aa;
    float r=max(abs(g.x),abs(g.y)),border=(${(seaSize/2).toFixed(1)}-r)/max(fwidth(r),.0001);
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
    wind:{value:windMap()},bubbles:{value:spindrift()},wreck:{value:new T.Vector4(0,0,0,0)},clock:{value:0},gridOpacity:{value:1},impact:{value:new T.Vector4(0,0,0,0)},
    hulls:{value:range(7).map(()=>new T.Vector4(0,0,0,0))}
  }
  world.userData.wreck=uniforms.wreck.value
  world.userData.hulls=uniforms.hulls.value
  world.userData.gridOpacity=uniforms.gridOpacity
  world.userData.impact=uniforms.impact.value
  const sky=new T.ShaderMaterial({uniforms,vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false})
  const vault=mesh(world,new T.SphereGeometry(90,36,20),sky)
  vault.frustumCulled=false
  vault.renderOrder=2
  const water=new T.ShaderMaterial({uniforms,vertexShader:seaVertex,fragmentShader:seaFragment})
  const ocean=new T.PlaneGeometry(20,20,214,214).rotateX(-pi/2),pts=ocean.attributes.position
  const expand=t=>t+Math.sign(t)*Math.max(0,Math.abs(t)-5.7)**3*1.55
  for(let i=0;i<pts.count;i++)pts.setXYZ(i,expand(pts.getX(i)),0,expand(pts.getZ(i)))
  mesh(world,ocean,water)
  const shore=coast(world,uniforms.wind.value)
  uniforms.coastMap={value:shore.coastMap}
  return {update(time){uniforms.clock.value=time;shore.update(time)}}
}
