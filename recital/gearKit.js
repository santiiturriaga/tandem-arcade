import * as T from 'three'
import {Batch,TAU,PI,sin,cos,group} from '../mystery/world/castKit.js'

export {Batch,group,PI,TAU,sin,cos}
export const gold='#cf984e',edge='#ffe0a1',oxide='#53351e',chrome='#b9bdc0',black='#15181c',jade='#203937',ivory='#ffebbe'
const hide='#684436',welt='#9a6748',crease='#24191a',thread='#c19869'

// A lathe profile runs away from the subject towards the photographer (+Z).
// The same tool cuts the flutes on winding knobs and the reflector's scallops.
export function turn(b,x,y,profile,n=48,up=false,flutes=0){
  b.grid(n,profile.length-1,(u,v,i,j)=>{
    const [z,r,c,depth=0,gain=1]=profile[j],a=u*TAU
    const k=depth*(1-cos(a*flutes))*.5,R=r-k
    return up?[x+R*sin(a),z,y+R*cos(a),c,gain/(1+k*.85)]:
      [x+R*cos(a),y+R*sin(a),z,c,gain/(1+k*.85)]
  },true)
}

// Rounded cabinet with a rolled edge. Separate vertices keep the lid flat.
export function casework(b,x,y,z,w,h,d,r,c,bevel=.6){
  const a=Math.min(bevel,d*.45,r*.8),steps=4
  function loop(z0,inset,flat=false){
    return (i)=>{
      const k=i%(steps*4),j=Math.floor(k/steps),t=(j+k%steps/(steps-1))*PI/2
      const s=flat?0:1
      return [x+s*((j===0||j===3?1:-1)*(w*.5-r)+(r-inset)*cos(t)),
        y+s*((j<2?1:-1)*(h*.5-r)+(r-inset)*sin(t)),z0,c]
    }
  }
  const rows=[loop(z-d/2,a),loop(z-d/2+a,0),loop(z+d/2-a,0),loop(z+d/2,a)]
  b.grid(steps*4,3,(u,v,i,j)=>rows[j](i),true)
  for(const s of [-1,1]){
    const face=rows[s<0?0:3],center=loop(z+s*d/2,0,true)
    b.grid(steps*4,1,(u,v,i,j)=>(j?center:face)(s<0?steps*4-i:i),true)
  }
}

export function plate(parent,x,y,z,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=Math.round(384*h/w)
  const ctx=canvas.getContext('2d')
  ctx.scale(384/w,384/w);ctx.translate(w/2,h/2)
  ctx.textAlign='center';ctx.textBaseline='middle'
  draw(ctx)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({map,shininess:14,specular:0x151515}))
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}

// Fixed bands of reflected window light move over the machined shoulders as
// the wrist rolls. The grain is object-space so it stays on the surface.
export function finish(metal){
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:metal?0xcabca1:0x231e20,shininess:metal?70:16})
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 work;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      work = position;`)
    s.fragmentShader='varying vec3 work;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 hash = fract(floor(work * ${metal?'vec3(1.4,1.4,3.2)':'vec3(2.1)'})*vec3(.1031,.1136,.0973));
      hash += dot(hash, hash.yzx + 33.33);
      float grit = fract((hash.x + hash.y)*hash.z);
      diffuseColor.rgb *= .85+.30*grit;
      ${metal?`
        float wear=sin(work.x*.32+work.y*.51+work.z*.13)*sin(work.z*.74+work.y*.39);
        float patina=smoothstep(.51,.94,wear*grit);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.045,.032),patina*.86);
      `:''}`).replace('#include <opaque_fragment>',`
      vec3 v=normalize(vViewPosition);
      vec3 r=reflect(-v,normal);
      float rim=1.-abs(dot(normal,v));
      outgoingLight += diffuseColor.rgb*.095;
      ${metal?`
        float cool=smoothstep(.76,.96,r.y-.25*r.x);
        float window=pow(max(0.,1.-abs(r.x+.40*r.z+.19)),9.)*smoothstep(-.6,.3,r.y);
        float warm=pow(max(0.,1.-abs(r.x-.47*r.z-.40)),14.);
        outgoingLight+=diffuseColor.rgb*(.18+.13*sin(11.*r.x+4.*r.y)+cool*vec3(.52,.75,1.2)+window*1.52+warm*vec3(1.45,.92,.58));
        outgoingLight+=vec3(.10,.15,.19)*rim*rim*(.42+.45*grit);
      `:`
        outgoingLight+=vec3(.045,.063,.084)*rim*rim*max(0.,normal.y-normal.x*.43);
      `}
      #include <opaque_fragment>`)
  }
  mat.customProgramCacheKey=()=>metal?'meridian-machined':'meridian-hide'
  return mat
}

function coat(b,m,x,y,z){
  // Offset each cross section towards the elbow. Around the cuff the wool
  // bunches in broad pleats, with a flash of woven linen at the wrist.
  function band(profile,color,fold){
    b.body(profile.map(([h,r,k])=>[y+h,r,r*.86,z-h*.66,x-h*.62,k]),color,32,(p,a,v,j)=>{
      const wave=sin(a*5+v*2)+.52*cos(a*9-v*4)
      p[0]+=fold*wave*sin(a);p[2]+=fold*wave*cos(a)
      p[4]*=.9+.1*wave
      return p
    })
  }
  band([[-20,31,1],[-5,31,.68],[0,30,.89],[2,28,.64]],'#c3ab83',.6)
  band([[-145,63,.66],[-65,50,.95],[-51,52,.65],[-43,47,.38],[-38,49,1],[-29,46,.92],
    [-23,42,.56],[-13,40,1],[-8,40,.8],[-7,33,.7]],'#273538',2)
  band([[-26,44,.56],[-24,45,1],[-14,42,1],[-13,39,.65]],crease,.4)
  m.gem(x-18,y-20,z+42,5,5,2,gold,14,7)
  m.gem(x-18,y-20,z+43.5,3.3,3.3,1,oxide,12,5)
}

function seam(b,path){
  b.cord(path,.62,welt,5,16)
  const c=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  for(let j=0;j<11;j++)b.cord([c.getPointAt(j/11).toArray(),c.getPointAt((j+.48)/11).toArray()],.76,thread,4,1)
}

export function grasp(b,m){
  b.body([[-68,26,28,42,36],[-49,31,36,31,31],[-29,30,45,20,26],[-14,25,44,15,24],
    [1,21,40,13,23],[11,15,33,7,24],[16,9,27,5,26],[18,1,13,4,26]],hide,28,(p,a,v)=>{
      p[4]=.77+.16*sin(a*5+v*3)+.12*cos(a*9-v*3)
      return p
    })
  // Fingers fold under the barrel from the far knuckles to the thumb side.
  for(let i=0;i<4;i++){
    const z=-22+18*i,r=[9.5,10,9.5,8.4][i]
    b.cord([[28,1,z+2],[23,-15,z],[5,-24,z],[-12,-22,z],[-22,-12,z],[-26,-3+i,z,.94]],r,hide,14,16)
    b.gem(-25,-3+i,z,8.9,10.5,r*.96,hide,16,10,-.08)
    b.cord([[-16,-24,z-5,.15],[-25,-15,z-6],[-29,-6,z-5],[-32,2+i,z-4],[-26,6+i,z-4,.2]],.55,welt,5,9)
    b.cord([[-29,-11,z-6,.1],[-33,-9+i,z-2],[-33,-9+i,z+3],[-30,-10+i,z+6,.2]],.48,crease,4,7)
  }
  // Thumb passes over the palm and lands just behind the sliding UV filter.
  b.cord([[27,-24,43,1.45],[21,-3,37,1.4],[11,13,26,1.15],[-4,24,12,1.03],
    [-11,25,1,.96],[-13,23,-10,.93]],12,hide,20,20)
  b.gem(-13,23,-10,11.3,11.3,11.2,hide,20,12)
  seam(b,[[17,-5,53],[6,12,37],[-10,24,24],[-18,29,14],[-23,29,2],[-24,26,-9],[-21,25,-17],[-14,24,-21]])
  for(let j=0;j<3;j++){
    const z=11+j*2.5
    b.cord([[-18,29,z,.1],[-10,36-j*.5,z],[-4,36-j*.4,z-2],[2,33,z-3,.13]],.53,crease,4,8)
  }
  coat(b,m,36,-33,28)
}

export function cameraGrip(b,m){
  b.body([[-68,25,25,26,76],[-47,31,31,20,74],[-22,29,39,11,72],
    [1,24,38,5,72],[14,20,26,-5,71],[20,3,16,-5,69]],hide,28,(p,a,v)=>{
      p[4]=.83+.19*sin(a*4-v*3)+.12*sin(9*a+v)
      return p
    })
  for(let j=0;j<4;j++){
    const y=21-j*17
    b.cord([[78,y-9,1],[81,y-4,-19],[71,y,-33],[55,y,-35],[47,y+3,-29,.49],[46,y+5,-25,.09]],9.9,hide,12,15)
  }
  b.cord([[76,-29,34,1.36],[73,-12,42,1.33],[66,2,43,1.07],[57,16,42,.99],
    [51,27,42,.93]],12,hide,18,18)
  b.gem(51,27,42,11.3,12.3,10.8,hide,16,12,-.54)
  seam(b,[[65,-28,45],[63,-13,55],[59,1,54],[51,12,53],[43,23,50],[41,32,46],[45,37,44],[52,38,43]])
  for(let n=0;n<3;n++)b.cord([[53,9+n*2,51,.05],[58,7+n*2,54],[66,7+n*2,55],[70,9+n*2,53,.13]],.44,crease,4,7)
  coat(b,m,76,-34,24)
}
