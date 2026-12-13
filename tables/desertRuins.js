import * as T from 'three'

const {sin,cos,PI,min,max}=Math
const tau=2*PI

// Static masonry and foliage share geometry buffers. A separate vertex at
// each face edge keeps the blocks faceted without per-block draw calls.
function batch(world,material){
  const positions=[],colors=[],coords=[],indices=[]
  const tint=new T.Color()
  function quad(a,b,c,d,color,factor=1,uv=[0,0,1,1]){
    const i=positions.length/3
    positions.push(...a,...b,...c,...d)
    tint.set(color).multiplyScalar(factor)
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
    const [l,y,r,t]=uv
    coords.push(l,y,r,y,r,t,l,t)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    world.add(mesh)
    return mesh
  }
  return {quad,finish}
}

function inscriptions(canvas){
  // Recessed figurative bands on a single shaft. All marks are drawn here
  // so no system hieroglyph font or downloaded artwork is needed.
  const map=canvas(256,2048,(c,w,h)=>{
    c.fillStyle='#fff'
    c.fillRect(0,0,w,h)
    c.lineWidth=6
    c.lineJoin='round'
    c.lineCap='round'
    c.strokeStyle='#835e46'
    c.shadowColor='#fffbd8'
    c.shadowOffsetX=2
    c.shadowOffsetY=4
    function line(...a){
      c.beginPath()
      for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
      c.stroke()
    }
    function oval(x,y,w,h){
      c.beginPath()
      c.ellipse(x,y,w,h,0,0,tau)
      c.stroke()
    }
    for(const x of [27,38,218,229])line(x,0,x,h)
    c.translate(128,0)
    for(let j=0;j<3;j++){
      c.save()
      c.translate(0,j*680)
      // Sun disk, wings and ankh
      oval(0,52,30,30)
      oval(0,52,8,8)
      for(const s of [-1,1])for(let i=0;i<4;i++)line(35*s,44+i*10,77*s,23+i*11)
      oval(0,131,27,35)
      line(0,168,0,244)
      line(-59,174,59,174)
      line(-75,263,75,263)
      // Eye with cheek spiral
      line(-66,321,-18,287,18,289,72,318,19,338,-21,338,-66,321)
      oval(0,314,20,20)
      line(-12,339,-12,399,-26,369)
      line(12,339,33,379,55,389,70,379,68,366,58,367)
      // Falcon
      line(-65,456,-49,431,-18,431,6,456,22,495,72,544,10,520,-34,524,-45,492,-39,459,-65,456)
      line(-22,469,7,479,34,514,0,500,-22,469)
      oval(-33,446,4,4)
      line(-21,526,-21,554,-42,554)
      line(0,524,9,554,-7,554)
      line(-70,570,70,570)
      for(let i=0;i<3;i++)line(-72,588+i*22,-47,600+i*22,-20,588+i*22,6,600+i*22,32,588+i*22,61,600+i*22)
      c.restore()
    }
  })
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function necropolis({world,c,random,stone,height,light,canvas}){
  const warm=0xe1b178,pale=0xf1cf9b,red=0xbb8056
  const pick=a=>a[Math.floor(random()*a.length)]
  const rocks=batch(world,stone)
  const glyphs=stone.clone()
  glyphs.map=inscriptions(canvas)
  glyphs.onBeforeCompile=stone.onBeforeCompile
  glyphs.customProgramCacheKey=()=> 'giza-glyphs'
  const etched=batch(world,glyphs)
  const ashlar=stone.clone()
  ashlar.onBeforeCompile=shader=>{
    stone.onBeforeCompile(shader)
    shader.vertexShader='varying vec2 course;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ncourse=uv;')
    shader.fragmentShader='varying vec2 course;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      vec2 brick=floor(course);
      float salt=fract(sin(dot(brick,vec2(12.9898,78.233)))*43758.545);
      vec2 seam=abs(fract(course+.06*(fleck.g-.5))-.5);
      float joint=smoothstep(.43,.49,max(seam.x,seam.y));
      float shade=1.-smoothstep(.38,1.2,max(fwidth(course.x),fwidth(course.y)));
      diffuseColor.rgb*=mix(.93,.76+.37*salt-.28*joint,shade);
      #include <normal_fragment_begin>
    `)
  }
  ashlar.customProgramCacheKey=()=> 'giza-ashlar'
  const pyramids=batch(world,ashlar)
  const local=(x,y,z,a)=>(u,h,v)=>[x+u*cos(a)+v*sin(a),y+h,z+v*cos(a)-u*sin(a)]
  function tier(p,w,d,h,y,color,scale=1,draw=rocks,brightness=1){
    const corner=(i,t)=>p((i===0||i===3?-1:1)*w*.5*(t?scale:1),y+t*h,(i<2?1:-1)*d*.5*(t?scale:1))
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      draw.quad(corner(i,0),corner(j,0),corner(j,1),corner(i,1),color,brightness)
    }
    if(scale>0)rocks.quad(corner(0,1),corner(1,1),corner(2,1),corner(3,1),color,brightness)
  }
  // Project tall silhouettes onto the terrain atlas. The live shadow map
  // stays tightly fitted to the chess pieces, even on a wide orbit.
  function shadow(x,z,y,r,opacity=.55){
    const dx=-light.x*y/light.y,dz=-light.z*y/light.y
    c.save()
    c.lineCap='round'
    for(const [blur,alpha] of [[1.35,.13],[1.13,.26],[1,.74]]){
      c.beginPath()
      c.moveTo(x,z)
      c.lineTo(x+dx,z+dz)
      c.lineWidth=r*2*blur
      c.strokeStyle='rgba(0,0,0,'+opacity*alpha+')'
      c.stroke()
    }
    c.restore()
  }
  // The nearby wall casts a six-sided silhouette. Start at the sunward
  // corner and connect the footprint to the projected top of the stone.
  function blockShadow(p,w,d,h){
    const dx=-light.x*h/light.y,dz=-light.z*h/light.y
    const axis=(u,v)=>{
      const a=p(u,0,v),b=p(-u,0,-v)
      return Math.sign((a[0]-b[0])*dx+(a[2]-b[2])*dz)
    }
    const u=w*.5*axis(1,0),v=d*.5*axis(0,1)
    c.save()
    c.beginPath()
    for(const [x,z,t] of [[-u,-v,0],[u,-v,0],[u,-v,1],[u,v,1],[-u,v,1],[-u,v,0]]){
      const [px,,pz]=p(x,0,z)
      c.lineTo(px+dx*t,pz+dz*t)
    }
    c.closePath()
    c.fillStyle='rgba(0,0,0,.66)'
    c.shadowBlur=3
    c.shadowColor='rgba(0,0,0,.42)'
    c.fill()
    c.restore()
  }

  // The west pyramid retains an irregular patch of pale outer casing.
  // Each course has its own riser, shoulder, width and seam offset.
  function pyramid(x,y,z,h,a,rows,casing=false){
    const unit=h/rows
    const half=h*.79
    for(let side=0;side<4;side++){
      const p=local(x,y,z,a+side*PI/2)
      for(let i=0;i<rows;i++){
        const w=half*(1-i/rows),next=half*(1-(i+1)/rows)
        const floor=i*unit,top=floor+unit
        const cap=casing&&i>=rows*.81+sin(side*4)*1.6
        const shade=.82+random()*.24
        const width=unit*(1.8+random()*.8)
        const seed=random()*60
        const steps=Math.ceil(w/unit/6)
        const lip=cap?next:w
        let left=p(-w,floor,w),lTop=p(-lip,top,lip),lEdge=p(-next,top,next)
        for(let j=1;j<=steps;j++){
          const t=j*2/steps-1
          const bevel=j===steps?0:random()**2*.32*unit
          const right=p(w*t,floor,w),rTop=p(lip*t,top-bevel,lip-bevel),rEdge=p(next*t,top,next)
          const uv=[seed+w*(t-2/steps)/width,i,seed+w*t/width,i+1]
          pyramids.quad(left,right,rTop,lTop,cap?0xffe1af:0xd3a064,shade,uv)
          if(!cap)pyramids.quad(lTop,rTop,rEdge,lEdge,0xf4c688,shade*.85,uv)
          left=right
          lTop=rTop
          lEdge=rEdge
        }
      }
    }
    shadow(x,z,h,half*.95,.67)
  }
  pyramid(-4.25,-5.2,-36,13.3,.56,112)
  pyramid(22,-5.7,-47,14.8,.54,114,true)
  pyramid(40,-4.9,-31,9.7,.54,78)
  for(let j=0;j<3;j++)pyramid(-22-j*5,-4.9,-34+j*2,4.9-j*.55,.5,32)
  for(let j=0;j<3;j++)pyramid(29+j*4,-4.6,-29,4.9-j*.4,.55,29)

  function obelisk(x,z,h,a){
    const y=height(x,z)-.43
    const p=local(x,y,z,a)
    const w=h*.102
    tier(p,w*2.2,w*2.2,h*.116,0,warm,.96)
    tier(p,w*1.61,w*1.61,h*.058,h*.116,red)
    tier(p,w*1.18,w*1.18,h*.022,h*.174,pale)
    tier(p,w,w,h*.764,h*.196,0xe3a66a,.67,etched)
    tier(p,w*.67,w*.67,h*.09,h*.96,0xf4c581,0)
    shadow(x,z,h,w*.44,.91)
    shadow(x,z,.12,w)
  }
  obelisk(-10.6,-13.35,5.91,.14)
  obelisk(16.54,-14.9,5.4,-.24)
  obelisk(8.25,18.6,7.9,.27)
  obelisk(-7.4,18.9,7.8,-.17)

  function drum(p,y,h,r,b,color,n=18){
    const pt=(i,t)=>p((t?b:r)*sin(i*tau/n),y+t*h,(t?b:r)*cos(i*tau/n))
    for(let j=0;j<n;j++){
      rocks.quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),color,j%2?.94:1)
      if(b>0)rocks.quad(pt(j,1),pt(j+1,1),p(0,y+h,0),p(0,y+h,0),color)
    }
  }
  function column(x,z,h,intact){
    const p=local(x,height(x,z)-.45,z,random())
    const w=.716
    tier(p,1.8,1.8,.7,0,warm,.958)
    drum(p,.7,.224,w,w*.9,pale)
    const layers=Math.ceil(h/.52)
    for(let j=0;j<layers;j++){
      const r=.565-.113*j/layers
      drum(p,.924+j*h/layers,h/layers,r,r-.01,pick([pale,warm,warm,0xecc28d]))
    }
    if(intact){
      drum(p,h+.924,.18,.5,.5,0x727e72)
      drum(p,h+1.104,.16,.492,.512,warm)
      drum(p,h+1.264,.61,.508,.812,0xeaba7a)
      drum(p,h+1.874,.132,.823,.824,pale)
      tier(p,1.22,1.22,.31,h+2.006,warm)
    }
    shadow(x,z,h+1,.59,.83)
    shadow(x,z,.3,.92)
  }
  for(let j=0;j<9;j++){
    const x=-17.3+sin(j*.42)*1.12,z=-13.5+3.05*j
    column(x,z,j===1||j===2||j===6?3.6:random()*2.53,j===1||j===2||j===6)
  }
  for(let j=0;j<8;j++)column(-10.45+j*2.94,25.3,j<2||j===5?1.75:4.3,j>=2&&j!==5)
  // A pylon gate and pillared court opposite the three pyramids.
  for(const s of [-1,1]){
    const x=6.8*s,z=31.2
    const p=local(x,-4.87,z,0)
    tier(p,10.3,6.2,12.5,0,warm,.79)
    tier(p,8.33,5.08,.2,12.46,0x906447)
    tier(p,8.59,5.32,.76,12.66,pale,1.08)
    for(let i=-1;i<=1;i++){
      const border=(h,u)=>p(i*2.27+u,4+h,-3.12+.052*(h+4))
      etched.quad(border(0,.46),border(0,-.46),border(8.4,-.46),border(8.4,.46),0xe0b27c)
    }
  }
  tier(local(0,4.93,31.2,0),6,3.4,1.32,0,pale)

  // Broken courses of a low retaining wall disappear under the sand.
  // Clip the corners, then erode the lip separately from the foot. Keep the
  // original terrain seed independent of the number of bevels in a block.
  function fragment(p,w,d,base,color,phase){
    const a=w*.5,b=d*.5
    const outline=[[-a+.071,b],[a-.095,b],[a,b-.063],[a,-b+.077],
      [a-.046,-b],[-a+.064,-b],[-a,-b+.057],[-a,b-.036]]
    const rings=[[],[],[]]
    outline.forEach(([x,z],j)=>{
      const loss=.026+.054*sin(phase+j*5.6)**4
      rings[0].push(p(x,base,z))
      rings[1].push(p(.96*x,.327-loss,.96*z))
      rings[2].push(p((.95-loss)*x,.303+.026*sin(phase*4+j),(.95-loss)*z))
    })
    const center=p(0,.317,0)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      for(let k=0;k<2;k++){
        const u=rings[k],v=rings[k+1]
        rocks.quad(u[i],u[j],v[j],v[i],color,k?.98:.87)
      }
      rocks.quad(rings[2][i],rings[2][j],center,center,color)
    }
  }
  for(const [x,z,count,a] of [[-5.5,-6.1,5,2.96],[5.9,-6.5,6,.12],[-6.58,-2,6,-1.54],[5.6,3.9,6,-.24],[21,-14,8,-.458],[-13,9.4,6,-2.71]]){
    const ox=cos(a),oz=-sin(a)
    for(let j=0;j<count;j++){
      const xx=x+j*ox,zz=z+j*oz
      const elev=height(xx,zz)
      const n=random()<.45?2:1
      for(let k=0;k<n;k++){
        const px=xx+k*ox*.107,pz=zz+k*oz*.107
        const p=local(px,elev-.21+k*.314,pz,a+random()*.079)
        const w=.917+random()*.053,d=.66+random()*.107
        const embed=k===0?.53:0
        fragment(p,w,d,-embed,pick([warm,pale,red]),xx+zz*3.15+k)
        blockShadow(p,w,d,.15+k*.32)
      }
    }
  }

  // Wind-eroded gravel gathers in pockets at the edges of the court.
  for(let pocket=0;pocket<110;pocket++){
    const a=random()*tau,d=3.65+random()**1.7*16
    const ox=d*cos(a),oz=d*sin(a)
    for(let j=0;j<9;j++){
      const x=ox+(random()-.5)*1.76,z=oz+(random()-.5)*1.44
      if(Math.abs(x)<4.45&&Math.abs(z)<3.37)continue
      const y=height(x,z),r=(.013+random()**4*.126)*min(2.6,d/6)
      const p=local(x,y-r*.4,z,random()*tau)
      const col=pick([warm,pale,0x986746,0xc19364,0xa5784b])
      const outline=Array.from({length:5},(_,i)=>{
        const b=i*tau/5
        return p(r*cos(b),r*(.54+random()*.4),r*sin(b)*.72)
      })
      const top=p(r*.2,r*1.21,0),base=p(0,-r*.62,0)
      for(let i=0;i<5;i++){
        const v=outline[i],u=outline[(i+1)%5]
        rocks.quad(v,u,base,base,col)
        rocks.quad(u,v,top,top,col)
      }
      shadow(x,z,r*.7,r*.91,.74)
    }
  }
  for(let i=0;i<38;i++){
    const x=-4.13-i*.279+sin(i*.31)*.22+(i%2)*.18,z=3.46+i*.332
    c.save()
    c.translate(x,z)
    c.rotate(.55+random()*.13)
    c.fillStyle='rgba(99,63,29,.29)'
    c.beginPath()
    c.ellipse(0,0,.077,.142,0,0,tau)
    c.fill()
    c.fillStyle='rgba(255,255,255,.54)'
    c.beginPath()
    c.ellipse(.025,.032,.056,.111,0,0,tau)
    c.fill()
    c.restore()
  }

  // Feather palms on the lower terraces. The tip of each leaflet sags
  // independently of the arch of the central rib.
  const fronds=batch(world,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  function palm(x,z,h){
    const y=height(x,z)-.15,a=random()*tau
    const trunk=local(x,y,z,a)
    const p=(u,t,v)=>trunk(u+.12*h*sin(t/h*1.71),t,v)
    for(let j=0;j<16;j++){
      const r=h*(.031-.009*j/16)
      drum(p,j*h/16,h/16,r,r*.88,j<13?0x855938:0x624632,6)
    }
    const [cx,cy,cz]=p(0,h,0)
    shadow(x,z,h,.098,.77)
    for(let j=0;j<21;j++){
      const b=a+2.4*j
      const len=h*(.33+.178*random())*(1-.57*(j/21)**3)
      const lift=.83+j*.045
      const col=pick(j<3?[0x987134,0x79502b]:[0x606137,0x70712a,0x455833,0x576233,0x535a21])
      const rib=(t,side,droop)=>[
        cx+len*(sin(b)*t+cos(b)*side),
        cy+len*(lift*t-1.35*t*t-droop),
        cz+len*(cos(b)*t-sin(b)*side)]
      for(let k=0;k<11;k++){
        const t=k/11,v=(k+1)/11
        const half=.013*(1-t)
        fronds.quad(rib(t,-half,0),rib(t,half,0),rib(v,half,0),rib(v,-half,0),col,1.41)
        const breadth=.132*Math.pow(sin(PI*v),.58)
        for(const s of [-1,1]){
          const d=breadth*s*(.78+.38*random())
          fronds.quad(rib(t,0,0),rib(v,0,0),rib(v+.118,d,.127),rib(v+.096,d,.112),col,.74+random()*.49)
        }
      }
      const [tx,ty,tz]=rib(1,0,0)
      c.beginPath()
      c.moveTo(cx-light.x*h/light.y,cz-light.z*h/light.y)
      c.lineTo(tx-light.x*(ty-y)/light.y,tz-light.z*(ty-y)/light.y)
      c.lineWidth=.17
      c.strokeStyle='rgba(31,22,12,.34)'
      c.stroke()
    }
  }
  for(const [x,z,h] of [[-13.9,-14.7,4.13],[-12.3,-16.6,3.21],[-13.5,-18.7,3.72],
    [17.28,-11.4,3.63],[19.32,-11.3,4.31],[17.8,-9.7,2.62],[18.9,-7.21,3.1],
    [19.4,7.45,4.97],[19.2,9.68,3.6],[17.1,11.3,4.48],[-11.73,14.12,3.75],
    [-12.9,13.21,4.64],[-15.39,14.21,4.11]])palm(x,z,h)
  fronds.finish()
  rocks.finish()
  etched.finish()
  pyramids.finish()
}
