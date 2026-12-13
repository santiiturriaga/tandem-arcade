import * as T from 'three'
import {atelier,noise,oval,path,radial,surface,PI,tau,sides} from '../mystery/world/noirKit.js'

export const flat=[-PI/2,0,0],half=PI/2
export const brass=0xc18c52,iron=0x3a383a,ink=0x17171e,wax=0xffdcaa,limestone=0xb0a18a
export const ease=n=>n<=0?0:n>=1?1:n*n*(3-2*n)
const {sin,cos,abs,max,min}=Math

// Hand-laid courses with broken arrises, recessed mortar, running salt
// streaks and grit. The same relief also drives the grazing torch light.
function stone(k,rows,cols){
  const {rnd}=k
  const N=rows===1?256:768
  const map=surface(N,N,(c,w,h)=>{
    c.fillStyle='#342f2c';c.fillRect(0,0,w,h)
    for(let row=0;row<rows;row++){
      const y=row*h/rows,ht=h/rows
      const cuts=Array.from({length:cols+1},(_,j)=>(j+(row%2?.47:0)+(j===0||j===cols?0:(rnd()-.5)*.28))*w/cols)
      for(let i=0;i<cols;i++){
        const width=cuts[i+1]-cuts[i],shade=158+Math.floor(rnd()*59)
        const cell=document.createElement('canvas')
        cell.width=Math.ceil(width);cell.height=Math.ceil(ht)
        const q=cell.getContext('2d'),d=rows===1?1.1:1.6
        const chip=()=>d+rnd()**3*min(width,ht)*.095
        const edge=[]
        for(let j=1;j<11;j++)edge.push([width*j/11,chip()])
        for(let j=1;j<9;j++)edge.push([width-chip(),ht*j/9])
        for(let j=10;j>0;j--)edge.push([width*j/11,ht-chip()])
        for(let j=8;j>0;j--)edge.push([chip(),ht*j/9])
        const grad=q.createLinearGradient(0,0,width*.11,ht)
        for(const [off,l] of [[0,1.27],[.12,1.01],[.63,.97],[1,.64]]){
          const a=Math.round(shade*l)
          grad.addColorStop(off,'rgb('+a+','+(a-3)+','+(a-9)+')')
        }
        path(q,edge,grad,'#655c55',1)
        q.clip()
        path(q,edge.slice(0,11),null,'#fffeed93',2.2)
        path(q,edge.slice(18,29),null,'#2d251ed0',5)
        for(let j=0;j<190;j++){
          const x=rnd()*width,b=rnd()*ht,r=1+rnd()**3*ht*.28
          oval(q,x,b,r,r*(.09+rnd()*.74),j%2?'#30261c16':'#fff8de13',rnd()*.5)
        }
        for(let j=0;j<3;j++){
          let x=rnd()*width,b=j?ht:0
          const fracture=[[x,b]],dx=(rnd()-.5)*7
          for(let i=0;i<4+rnd()*10;i++){
            x+=dx+rnd()*12-6;b+=(j?-1:1)*ht*.048
            fracture.push([x,b])
          }
          path(q,fracture,null,'#f4efd452',2.4);path(q,fracture,null,'#100f0c8c',1.24)
        }
        c.drawImage(cell,cuts[i],y)
        if(cuts[i+1]>w)c.drawImage(cell,cuts[i]-w,y)
      }
    }
    for(let j=0;j<1300;j++){
      const x=rnd()*w,y=rnd()*h
      oval(c,x,y,rnd()*13,4+rnd()**3*76,j%2?'#342c1e0e':'#edd7ac0c',.009)
    }
    for(let j=0;j<4200;j++){
      const x=rnd()*w,y=rnd()*h,r=.4+rnd()**2*1.9
      oval(c,x,y,r,r*.67,'#2b1e104f')
    }
    noise(c,w,h,rnd,39)
  },true)
  return k.phong(map,rows===4?32:9,rows===4?0x444d51:0x191919,{bumpMap:map,bumpScale:rows===1?.013:.028})
}

function lace(k){
  const map=surface(512,512,(c,w,h)=>{
    const rays=Array.from({length:15},(_,j)=>j*half/14+(j&&j<14?(k.rnd()-.5)*.048:0))
    const sweep=(a,u)=>[cos(a)*u*501,sin(a)*u*494+u*23*sin(2*a)]
    for(const a of rays){
      const [x,y]=sweep(a,1)
      c.strokeStyle='#e6f4ffaf';c.lineWidth=1.74;c.beginPath()
      c.moveTo(0,0);c.quadraticCurveTo(x*.5,y*.51+8,x,y);c.stroke()
    }
    for(let j=1;j<19;j++){
      const u=j/19
      for(let i=0;i<rays.length-1;i++){
        if(k.rnd()<.12+u**4*.55)continue
        const [x,y]=sweep(rays[i],u),[a,b]=sweep(rays[i+1],u)
        c.strokeStyle=j%3?'#dfecff89':'#f1efe9a6';c.lineWidth=.78+k.rnd()*1.09
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((a+x)*.479,(y+b)*.486+u*38,a,b);c.stroke()
        if(k.rnd()>.56)oval(c,a,b,1.8,2.8,'#e3efffe0')
      }
    }
  })
  return k.unlit(map,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.44,forceSinglePass:true})
}

export function cryptKit(scene,lower){
  const batch=new T.Group(),k=atelier(batch,lower?1718:1892)
  const glow=[],pulse={value:1}
  k.wall=stone(k,8,5)
  k.paving=stone(k,4,4)
  k.rock=stone(k,1,1)
  k.web=lace(k)
  // Vertex irradiance from stationary candles avoids a dynamic point
  // light per niche. Store it separately so a moving torch stays white.
  for(const mat of [k.wall,k.rock,k.paving,k.matte,k.wood,k.gold,k.marble]){
    mat.customProgramCacheKey=()=> 'crypt-masonry'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.candlePulse=pulse
      shader.vertexShader='attribute vec3 spill; varying vec3 ember;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nember=spill;')
      shader.fragmentShader='uniform float candlePulse; varying vec3 ember;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*ember*candlePulse;
        #include <opaque_fragment>
      `)
    }
  }
  k.lightAt=(x,y,z,r,tint,strength)=>{
    const col=new T.Color(tint).multiplyScalar(strength)
    const e=k.matrix(x,y,z,1,1,1).elements
    glow.push({x:e[12],y:e[13],z:e[14],r,red:col.r,green:col.g,blue:col.b})
  }
  k.flush=(name,x=0,y=0,z=0)=>{
    k.finish()
    const root=new T.Group()
    root.name=name;root.position.set(x,y,z)
    root.add(...batch.children.slice());scene.add(root)
    for(const obj of root.children){
      if(obj.material.isMeshBasicMaterial)continue
      const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal
      const heat=new Float32Array(p.count*3)
      for(const lamp of glow){
        const dx=lamp.x-x,dy=lamp.y-y,dz=lamp.z-z,r=lamp.r,inv=1/(r*r)
        for(let i=0;i<p.count;i++){
          const a=dx-p.getX(i)
          if(abs(a)>r)continue
          const b=dy-p.getY(i),c=dz-p.getZ(i),d=(a*a+b*b+c*c)*inv
          if(d>1)continue
          const side=max(.16,min(1,.33+(a*n.getX(i)+b*n.getY(i)+c*n.getZ(i))/Math.sqrt(.04+d*r*r)))
          const w=side*(1-d)**2/(.63+7*d)
          heat[i*3]+=w*lamp.red;heat[i*3+1]+=w*lamp.green;heat[i*3+2]+=w*lamp.blue
        }
      }
      g.setAttribute('spill',new T.BufferAttribute(heat,3))
    }
    glow.length=0
    return root
  }
  k.tick=(t,reduced)=>{pulse.value=reduced?1:1+.043*sin(8.1*t)+.027*sin(17.3*t)+.014*sin(t*24.65)}
  return k
}

export function candle(k,x,y,z,h=.23){
  const {cyl,ball,halo,rod,basic}=k
  cyl(x,y+h/2,z,.043,h,0xeed2a6,k.matte,8,.039)
  cyl(x,y+h,z,.041,.02,0xffbf62,basic,8,.032)
  for(let i=0;i<3;i++)ball(x+.039*sin(i*2),y+h-.021,z+.038*cos(i*2),.008,.021+i*.012,.01,wax,k.matte,5)
  rod([x,y+h,z],[x+.005,y+h+.025,z],.004,ink)
  ball(x,y+h+.064,z,.025,.069,.025,0xff952f,basic,7,[0,0,-.12])
  ball(x,y+h+.049,z,.026,.035,.026,0xfff6ce,basic,7)
  halo(x,y+h+.05,z,1.1,1.48,0xff722b,.58)
  halo(x,y+h+.04,z,.45,.73,0xffd373,.77)
}

export function candles(k,x,y,z,n=3){
  const {rnd}=k
  for(let i=0;i<n;i++)candle(k,x+.138*(i-(n-1)/2),y,z+rnd()*.11,.11+rnd()*.288)
  k.lightAt(x,y+.41,z+.11,3.52,0xff813a,3.36+n*.38)
  if(y<.1)k.shade(x,z,n*.22+.4,.68,.008)
}

// One wedge per voussoir, including the underside. Joint outlines are
// physical gaps over a darker backing vault, visible from either end.
export function arch(k,r,spring,thickness,depth,count=13){
  const {at,face,box,rock,choose}=k
  const outer=r+thickness
  for(const side of sides){
    const n=Math.ceil(spring/.417),h=spring/n
    box(side*(r+thickness/2),spring/2,0,thickness-.02,spring,depth-.028,0x413c38)
    for(let i=0;i<n;i++)
      box(side*(r+thickness/2),h*(i+.5),0,thickness,h-.012,depth+.025*k.rnd(),choose([0x837f74,0x978d80,0xb3a694,0x968a7c]),rock)
    for(const [y,h,w] of [[.148,.29,.11],[.33,.067,.064],[spring-.133,.09,.071],[spring-.028,.068,.12]])
      box(side*(r+thickness*.51),y,0,thickness+w,h,depth+w,0xa39986,rock)
  }
  const polar=(r,a)=>[r*cos(a),spring+r*sin(a)]
  for(let j=0;j<count;j++){
    const a=PI*j/count+.004,b=PI*(j+1)/count-.004,key=j===(count-1)/2
    const inner=r-(key?.056:0),top=outer+(key?.048:0),d=depth+.032*k.rnd()+(key?.082:0)
    at(0,0,-d/2,0,()=>face([polar(inner,a),polar(inner,b),polar(top,b),polar(top,a)],
      d,key?0xd7c5a6:choose([0xb3ab99,0x8d877e,0xb3a693,0x958f83]),rock))
  }
}

// Aged dust motes are advected entirely in one GPU pass.
export function dust(scene,k,lower){
  const pos=[],time={value:0}
  for(let i=0;i<(lower?1850:468);i++)
    pos.push((k.rnd()-.5)*(lower?28:13),k.rnd()*4,(lower?384:354)+k.rnd()*(lower?32:13))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const m=new T.ShaderMaterial({
    uniforms:{time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float time;
      varying float alpha;
      void main(){
        vec3 p=position;
        float dur=time*.15+p.z;
        p.x+=.21*sin(dur*1.53+p.y);
        p.y=mod(p.y+.15*dur,4.)-.04;
        p.z+=.18*sin(dur+p.x);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float d=-mv.z;
        alpha=smoothstep(.22,1.,d)*(1.-smoothstep(2.,7.,d))*(.14+.11*sin(time*1.1+p.x*7.));
        gl_PointSize=clamp(5./max(.2,d),1.,6.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float alpha;
      void main(){gl_FragColor=vec4(.92,.84,.7,alpha*(1.-smoothstep(.16,.5,length(gl_PointCoord-.5))));}`
  })
  const dust=new T.Points(g,m)
  dust.name='Dust in suspension';scene.add(dust)
  return (t,fast,reduced)=>{time.value=reduced?0:t;dust.visible=!fast}
}
