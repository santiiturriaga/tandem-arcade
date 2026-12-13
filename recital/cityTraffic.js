import * as T from 'three'
import {PI,sides,surface,radial} from '../mystery/world/noirKit.js'

const half=PI/2,flat=[-half,0,0],iron=0x111a25,nickel=0xb1b8b3

// A closed course round the block. The quarter circles have a common
// centre on each corner, so the two streams never cross, even on bends.
function course(radius,extend=0){
  const straight=[44,20,44,20].map(w=>w+2*extend),arc=half*radius,perimeter=128+8*extend+4*arc
  const corner=[[18+extend,-10-extend],[18+extend,10+extend],[-26-extend,10+extend],[-26-extend,-10-extend]]
  const pose=(frame,distance,height,reverse,scale)=>{
    let d=(distance%perimeter+perimeter)%perimeter
    for(let j=0;j<4;j++){
      const [cx,cz]=corner[j],line=straight[j]
      if(d<=line+arc){
        const a=j*half+Math.max(0,d-line)/radius,back=Math.min(0,d-line)
        frame.makeRotationY((reverse?PI:0)-a).scale(scale)
        frame.setPosition(cx+Math.cos(a)*back+radius*Math.sin(a),height,cz+Math.sin(a)*back-radius*Math.cos(a))
        return
      }
      d-=line+arc
    }
  }
  return {pose,perimeter}
}

// Cross sections describe the changing width, rolled shoulders and
// raked windshield of a late-thirties saloon, facing local +X.
function coachwork(k,m,paint,panels){
  const xyz=[],indices=[]
  for(const [x,b,y,w,top] of panels){
    const n=xyz.length/3
    for(const s of sides)xyz.push(x,b,s*w*.91,x,b+(y-b)*.33,s*w,x,b+(y-b)*.84,s*(w+top)*.5,x,y,s*top)
    if(!n)continue
    for(const [a,b] of [[0,1],[1,2],[2,3],[3,7],[7,6],[6,5],[5,4],[4,0]])
      indices.push(n-8+a,n+a,n+b,n-8+a,n+b,n-8+b)
  }
  for(const n of [0,xyz.length/3-8])for(let a=0;a<3;a++)indices.push(n+a,n+4+a,n+5+a,n+a,n+5+a,n+a+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(xyz.length/3*2),2))
  // The cabin alone catches a moving strip of reflected shop light.
  if(paint===0x334b60){
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,4,i%4/3)
  }
  g.setIndex(indices);g.computeVertexNormals()
  k.add(g,k.matrix(0,0,0,1,1,1),paint,m)
}

function motor(k,m,type,paint,letters,glare){
  const {box,ball,rod,cyl,plane}=k,taxi=type===0,wagon=type===2
  const roof=wagon?1.81:1.61,back=wagon?-1.72:-1.04
  coachwork(k,m,paint,[[-2.19,.39,.82,.68,.59],[-2.03,.31,1.02,.79,.72],[-1.51,.28,1.1,.86,.78],
    [.68,.28,1.09,.84,.76],[1.56,.32,1.01,.76,.64],[2.1,.38,.91,.64,.54]])
  coachwork(k,m,0x334b60,[[back-(wagon?.17:.67),.93,.99,.76,.74],[back,.96,roof,.791,.674],
    [.51,.96,roof,.788,.663],[.982,.94,1.067,.737,.702]])
  coachwork(k,m,wagon?0x7c5038:iron,[[back-.117,roof-.074,roof-.03,.727,.673],[back+.116,roof-.05,roof+.063,.758,.675],
    [.37,roof-.046,roof+.058,.753,.668],[.59,roof-.042,roof-.015,.699,.681]])
  for(const s of sides){
    box(.04,.331,s*.899,2.407,.079,.205,iron,m)
    box(-.15,1.031,s*.843,2.694,.027,.029,nickel,m)
    for(const x of [back,-.19,.53]){
      rod([x,1.02,s*.811],[x,roof,s*.69],.041,paint,m,5)
      box(x,.719,s*.851,.014,.561,.019,iron,m)
    }
    for(const x of [-.893,.293])box(x,.952,s*.859,.155,.031,.034,nickel,m)
    for(const x of [-1.418,1.436]){
      ball(x,.636,s*.767,.732,.326,.247,wagon?paint:iron,m,8)
      cyl(x,.382,s*.91,.379,.243,0x0b1017,m,12,.379,flat)
      cyl(x,.382,s*1.039,.264,.016,0xd7d0b8,m,12,.264,flat)
      cyl(x,.382,s*1.052,.203,.018,0x222935,m,12,.203,flat)
      ball(x,.382,s*1.066,.158,.158,.059,nickel,m,7)
    }
    if(taxi){
      plane(-.516,.737,s*.86,.54,.338,0xffffff,letters,[0,s<0?PI:0,0])
      for(let i=0;i<17;i++)box(-.883+i*.076,1.093+(i%2)*.05,s*.801,.076,.05,.016,i%2?0xf5d583:iron,m)
    }
    box(2.157*s,.418,0,.111,.094,1.846,nickel,m)
    ball(1.98,.815,s*.654,.167,.158,.157,nickel,m,7)
    ball(2.093,.821,s*.656,.083,.125,.122,0xffefb2,m,6)
    ball(-2.18,.713,s*.594,.046,.078,.075,0xff4328,m,7)
    plane(2.176,.81,s*.653,.941,.941,0xffda93,glare,[0,half,0])
    plane(3.06,.017,s*.63,3.84,.948,0xffcc84,glare,flat)
    plane(-2.29,.013,s*.62,1.73,.632,0xff3331,glare,flat)
  }
  box(2.114,.736,0,.034,.551,.541,iron,m)
  for(let j=-4;j<=4;j++)box(2.142,.73,j*.061,.037,.522,.021,nickel,m)
  if(taxi){
    box(-.15,1.723,0,.583,.176,.267,0xffd675,m)
    for(const s of sides)plane(-.15,1.724,.137*s,.529,.159,0xffffff,letters,[0,s<0?PI:0,0])
  }
  k.shade(0,0,6.83,3.764,.008)
}

function walker(k,m,coat,umbrella){
  const {ball,cyl,rod,box}=k,skin=0xb17b5e
  // Mark each leg in its unused UVs. One vertex program animates all
  // walkers with the phase carried by an instanced attribute.
  for(const s of sides){
    const leg=new T.CylinderGeometry(.083,.052,.872,6,2)
    const uv=leg.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,s*3)
    k.add(leg,k.matrix(0,.489,s*.096,1,1,1),iron,m)
    const shoe=new T.SphereGeometry(1,7,4)
    for(let i=0;i<shoe.attributes.uv.count;i++)shoe.attributes.uv.setX(i,s*3)
    k.add(shoe,k.matrix(.064,.063,s*.096,.153,.068,.08),0x0b1015,m)
    const bent=s===1&&umbrella
    rod([0,1.367,s*.187],[.044,1.071,s*.237],.083,coat,m,6,.061)
    rod([.044,1.07,s*.237],[bent?.307:.109,bent?1.258:.84,s*.191],.068,coat,m,6,.052)
    ball(bent?.307:.109,bent?1.258:.84,s*.191,.051,.074,.052,skin,m,6)
  }
  cyl(0,.983,0,.253,.782,coat,m,8,.163)
  ball(0,1.254,0,.158,.207,.226,coat,m,8)
  cyl(0,1.451,0,.116,.117,0x754636,m,7,.08)
  ball(.034,1.584,0,.119,.156,.107,skin,m,8)
  ball(-.018,1.635,0,.117,.141,.121,iron,m,7)
  // Profile, ears and a turned-up collar remain visible at the near curb.
  for(const q of sides){
    ball(.035,1.578,.107*q,.024,.036,.017,skin,m,5)
    box(.14,1.612,q*.057,.017,.016,.025,iron,m)
    rod([.095,1.426,q*.122],[.173,1.243,q*.019],.024,0x95654a,m,4)
    box(.161,1.012+q*.079,.003,.024,.028,.025,nickel,m)
  }
  ball(.151,1.576,0,.034,.035,.024,skin,m,5)
  box(.151,1.531,0,.013,.011,.053,0x5e342e,m)
  if(umbrella){
    ball(-.099,1.586,0,.071,.081,.087,iron,m,6)
    rod([.309,1.18,.19],[.076,2.204,.071],.012,nickel,m,5)
    cyl(.12,1.926,.071,.714,.243,coat,m,12,.401)
    cyl(.12,2.092,.071,.401,.093,coat,m,12,.046)
    for(let j=0;j<12;j++){
      const a=j*PI/6,dx=Math.cos(a),dz=Math.sin(a)
      rod([.12+.397*dx,2.052,.071+.397*dz],[.12+.716*dx,1.802,.071+.716*dz],.007,iron,m,4)
    }
  }else{
    cyl(0,1.704,0,.218,.03,iron,m,10)
    cyl(0,1.778,0,.134,.131,iron,m,10,.109)
    box(.108,.74,-.213,.418,.294,.113,0x5d3d31,m)
  }
  k.shade(0,0,1.397,.779,.009)
}

function taxiDetails(k){
  const letters=k.unlit(surface(192,80,(c,w,h)=>{
    c.fillStyle='#ffce54';c.fillRect(0,0,w,h)
    c.fillStyle='#171a22';c.font='bold 72px Georgia';c.textAlign='center';c.fillText('TAXI',96,66,181)
  }),{fog:false})
  const glare=k.unlit(surface(96,96,c=>radial(c,48,48,48,[[0,'#ffedccc8'],[.21,'#ffdd9d74'],[1,'#ffbb6500']])),
    {fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  return {letters,glare}
}

// The cross street passes under the lift. A cab pulls away from the kerb
// as the car starts climbing. Both views of the hotel share the same models.
export function liftTraffic(k,blocks){
  const {letters,glare}=taxiDetails(k)
  const body=k.unlit(null,{fog:false,side:T.DoubleSide})
  const street=new T.Group(),cab=new T.Group()
  function collect(parent){
    const start=blocks.children.length
    k.finish()
    parent.add(...blocks.children.slice(start))
  }
  for(const [x,z,coat,yaw,rain] of [
    [-12.86,-6.55,0x342238,.21,false],[-12.96,-8.72,0x66273d,.65,true],
    [-14.34,1.16,0x2a3148,-.91,false],[-14.02,1.79,0x743a29,1.04,false],
    [-10.61,1.22,0x732831,1.46,true],[-6.27,-6.88,0x4c5c43,-1.4,false]
  ])k.at(x,.001,z,yaw,()=>walker(k,body,coat,rain))
  k.at(-6.82,-.231,-4.89,PI,()=>motor(k,body,1,0x452328,letters,glare))
  collect(street)
  motor(k,body,0,0xd99422,letters,glare)
  collect(cab)
  cab.scale.setScalar(.937)
  street.add(cab)
  blocks.add(street)
  return (t,storm,sinceOutage)=>{
    const sec=Math.max(0,t-9.52)
    const journey=sec<2?.9*sec*sec:3.6*(sec-1)
    cab.position.set(-14.12+journey,-.23,-.92-Math.min(.67,.097*journey))
    cab.visible=journey<15
    const light=1-.67*storm
    body.color.setScalar(light)
    glare.visible=letters.visible=sinceOutage<.14
  }
}

export function boulevard(k,house){
  const {letters,glare}=taxiDetails(k)
  const bodies=k.unlit(null,{fog:false,side:T.DoubleSide})
  const coats=k.unlit(null,{fog:false,side:T.DoubleSide})
  const light={value:1}
  for(const m of [bodies,coats]){
    m.customProgramCacheKey=()=>m===coats?'pedestrians':'saloon'
    m.onBeforeCompile=s=>{
      s.uniforms.cityLight=light
      s.vertexShader='varying vec3 cabin; attribute float stride; uniform float cityLight;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`
          #include <begin_vertex>
          ${m===coats?`
            if(abs(uv.x)>2.){
              float phase=stride+step(0.,uv.x)*3.14159;
              float reach=clamp(1.-position.y/.915,0.,1.);
              transformed.x+=reach*sin(phase)*.321;
              transformed.y+=reach*max(0.,cos(phase))*.117;
            }
            transformed.y+=.021*sin(stride*2.)*smoothstep(.12,1.43,position.y);
          `:''}
          vec3 streetNormal=normalize(mat3(instanceMatrix)*normal);
          vec3 place=(instanceMatrix*vec4(transformed,1.)).xyz;
          float warm=.5+.5*cos((place.x+place.z)*.667);
          vColor.rgb*=cityLight*(.61+.36*abs(streetNormal.y)+.28*max(0.,dot(streetNormal,vec3(.56,.65,.34))))*
              mix(vec3(.66,.811,1.),vec3(1.41,1.14,.872),warm);
          vColor.rgb+=vec3(.064,.088,.121)*pow(max(streetNormal.y,0.),7.);
          cabin=vec3(0.);
          if(uv.x>3.5){
            cabin=position;
            float shimmer=pow(.5+.5*cos(1.4*(place.x+place.z)+uv.y),4.);
            vColor.rgb*=.39+.62*uv.y;
            vColor.rgb+=vec3(.11,.125,.136)*(shimmer*.71+uv.y*uv.y*.336);
          }
        `)
      if(m===bodies)s.fragmentShader='varying vec3 cabin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        if(abs(cabin.z)>.61 && cabin.y>1.02){
          vec2 face=(cabin.xy-vec2(.108,1.344))*vec2(8.6,7.);
          vec2 coat=(cabin.xy-vec2(.026,1.052))*vec2(4.85,5.);
          float person=1.-smoothstep(.82,1.12,min(length(face),length(coat)));
          float streak=pow(.5+.5*sin(15.*cabin.x-9.*cabin.y),17.);
          outgoingLight=mix(outgoingLight,vec3(.009,.017,.026),person*.78)+streak*.021;
        }
        #include <opaque_fragment>
      `)
    }
  }
  const lanes=[course(5.29),course(9.42),course(1.529),course(1.25,11.31)]
  const models=[],frame=new T.Matrix4()
  const dye=[0xffffff,0xd6ebff,0xffd9ac,0xc7afa7,0xadcae4].map(c=>new T.Color(c))
  k.finish()
  function batch(name,build,instances,pedestrian=false){
    const start=house.children.length
    build();k.finish()
    const meshes=[]
    for(const source of house.children.slice(start)){
      house.remove(source)
      const mesh=new T.InstancedMesh(source.geometry,source.material,instances.length)
      mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=source.renderOrder
      if(source.material===coats)mesh.geometry.setAttribute('stride',new T.InstancedBufferAttribute(new Float32Array(instances.length),1))
      house.add(mesh);meshes.push(mesh)
    }
    models.push({meshes,instances,pedestrian})
  }
  const cars=[[],[],[]],people=[[],[],[]]
  for(let lane=0;lane<4;lane++){
    const count=[10,11,12,16][lane],size=lane<2?cars:people
    const length=lanes[lane].perimeter
    for(let i=0;i<count;i++){
      const scale=.921+.146*k.rnd()
      size[(i*2+lane)%3].push({lane,tint:dye[(lane+i)%dye.length],offset:(i+.28*k.rnd())*length/count+lane*7.95,
        scale:new T.Vector3(scale,scale,scale),speed:[4.26,-5.36,1.173,-1.349][lane]})
    }
  }
  for(const [i,paint] of [0xe69c22,0x79302f,0x244958].entries())
    batch(['Checker cabs','Crosstown coupes','Station wagons'][i],()=>motor(k,bodies,i,paint,letters,glare),cars[i])
  for(const [i,coat] of [0x732e43,0x1d2a3c,0x6a593e].entries())
    batch('Midnight commuters',()=>walker(k,coats,coat,i!==2),people[i],true)
  // The renderer uploads instance buffers before mesh.onBeforeRender.
  // Compact the visible instances once per camera at the scene hook so
  // shared-screen players each get their own correctly culled street.
  const frustum=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere()
  let attached=false,time=0
  function prepare(camera){
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(house.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    for(const {meshes,instances,pedestrian} of models){
      const phase=meshes[0].geometry.attributes.stride
      let count=0
      bounds.radius=pedestrian?1.51:4.92
      for(const o of instances){
        const d=o.offset+time*o.speed
        lanes[o.lane].pose(frame,d,pedestrian?-.332:-.578,o.speed<0,o.scale)
        bounds.center.setFromMatrixPosition(frame)
        bounds.center.y+=.94
        if(!frustum.intersectsSphere(bounds))continue
        if(phase)phase.setX(count,d*4.83*Math.sign(o.speed))
        for(const mesh of meshes){
          mesh.setMatrixAt(count,frame)
          if(mesh.material===bodies||mesh.material===coats)mesh.setColorAt(count,o.tint)
        }
        count++
      }
      if(phase)phase.needsUpdate=true
      for(const mesh of meshes){
        mesh.visible=count>0
        mesh.count=count
        if(count)mesh.instanceMatrix.needsUpdate=true
        if(count&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      }
    }
  }
  return (t,brightness)=>{
    light.value=brightness
    time=t??0
    if(!attached&&house.parent?.isScene){
      const scene=house.parent,previous=scene.onBeforeRender
      scene.onBeforeRender=function(renderer,world,camera,target){
        previous.call(this,renderer,world,camera,target)
        prepare(camera)
      }
      attached=true
    }
  }
}
