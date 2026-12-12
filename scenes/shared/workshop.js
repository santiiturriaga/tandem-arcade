import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {rect} from '../../lib/kit.js'

export function workshop(T,scene){
  const vec=(x,y,z)=>new T.Vector3(x,-y,z)
  function place(o,x,y,z){o.position.set(x,-y,z);return o}
  function group(parent=scene,x=0,y=0,z=0) {
    const o=place(new T.Group(),x,y,z);parent.add(o);return o
  }
  function canvasTexture(w,h,paint) {
    const cv=document.createElement('canvas')
    cv.width=w*1.5;cv.height=h*1.5
    const c=cv.getContext('2d');c.scale(1.5,1.5);c.lineCap='round';c.lineJoin='round'
    paint(c)
    const tex=new T.CanvasTexture(cv)
    tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  function panel(tex,w,h,x,y,z,alpha=false){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:alpha?.1:0}))
    scene.add(mesh);return place(mesh,x,y,z)
  }

  // Colors are specified in display space. A soft warm key, blue bounce and narrow
  // grazing reflections keep small enamel and brass details legible at game size.
  const surface=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      attribute vec4 tint;
      varying vec4 hue;
      varying vec3 n;
      void main(){
        hue=tint;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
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
      }`
  })
  const prim={
    box:new T.BoxGeometry(1,1,1),soft:new RoundedBoxGeometry(1,1,1,1,.135),
    ball:new T.SphereGeometry(1,14,10),dot:new T.SphereGeometry(1,8,6),
    drum:new T.CylinderGeometry(1,1,1,14),rod:new T.CylinderGeometry(1,1,1,7),
    stone:new T.IcosahedronGeometry(1,0),orb:new T.DodecahedronGeometry(1,0)
  }
  const colorCache=new Map()
  function rgb(s){
    if(!colorCache.has(s)){
      const n=parseInt(s.slice(1),16)
      colorCache.set(s,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255])
    }
    return colorCache.get(s)
  }
  // Build one indexed mesh per rigid, animated part. Scene coordinates count
  // down from the top edge, matching the game simulations.
  class Batch{
    constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
    add(geo,color,x,y,z,w,h,d,shine=0,rx=0,ry=0,rz=0){
      const q=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
      const p=new T.Vector3(),a=geo.attributes,offset=this.p.length/3,t=rgb(color)
      for(let j=0;j<a.position.count;j++){
        p.fromBufferAttribute(a.position,j)
        p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q)
        this.p.push(x+p.x,-y+p.y,z+p.z)
        p.fromBufferAttribute(a.normal,j)
        p.set(p.x/w,p.y/h,p.z/d).applyQuaternion(q).normalize()
        this.n.push(p.x,p.y,p.z)
        this.c.push(t[0],t[1],t[2],shine)
      }
      const ix=geo.index?.array
      for(let j=0;j<(ix?.length??a.position.count);j++)this.i.push(offset+(ix?ix[j]:j))
    }
    box(...args){this.add(prim.box,...args)}
    soft(...args){this.add(prim.soft,...args)}
    ball(...args){this.add(prim.ball,...args)}
    dot(...args){this.add(prim.dot,...args)}
    rock(...args){this.add(prim.stone,...args)}
    cyl(color,x,y,z,r,h,shine=0,rx=0,ry=0,rz=0){
      this.add(prim.drum,color,x,y,z,r,h,r,shine,rx,ry,rz)
    }
    link(color,a,b,w,d=0,shine=0){
      const p=vec(...a),q=vec(...b).sub(p),mid=p.clone().addScaledVector(q,.5),len=q.length()
      if(len<.0001)return
      const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.normalize())
      this.add(d?prim.box:prim.rod,color,mid.x,-mid.y,mid.z,w,len,d||w,shine,rot)
    }
    tri(a,b,c,color,shine=0){
      const j=this.p.length/3,t=rgb(color)
      const normal=vec(...b).sub(vec(...a)).cross(vec(...c).sub(vec(...a))).normalize()
      for(const p of [a,b,c]){
        this.p.push(p[0],-p[1],p[2])
        this.n.push(normal.x,normal.y,normal.z)
        this.c.push(t[0],t[1],t[2],shine)
      }
      this.i.push(j,j+1,j+2)
    }
    mesh(parent=scene,x=0,y=0,z=0){
      const g=new T.BufferGeometry()
      for(const [name,buf,n] of [['position',this.p,3],['normal',this.n,3],['tint',this.c,4]])
        g.setAttribute(name,new T.Float32BufferAttribute(buf,n))
      g.setIndex(this.i)
      const o=place(new T.Mesh(g,surface),x,y,z)
      parent.add(o);return o
    }
  }
  const haloTexture=canvasTexture(80,80,c=>{
    const g=c.createRadialGradient(40,40,0,40,40,40)
    for(const [p,a] of [[0,1],[.22,.7],[.55,.26],[.8,.062],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
    rect(c,0,0,80,80,g)
  })
  const square=new T.PlaneGeometry(1,1)
  function halo(parent,x,y,z,w,h,color,a,plus=true){
    const m=new T.MeshBasicMaterial({color,map:haloTexture,transparent:true,opacity:a,depthWrite:false,blending:plus?T.AdditiveBlending:T.NormalBlending})
    const o=place(new T.Mesh(square,m),x,y,z)
    o.scale.set(w,h,1);parent.add(o);return o
  }


  return {Batch,prim,place,group,vec,canvasTexture,panel,halo,surface}
}
