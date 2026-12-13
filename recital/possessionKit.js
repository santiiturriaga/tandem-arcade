import * as T from 'three'
import {atelier,noise,oval,path,radial,sides,surface} from '../mystery/world/noirKit.js'
import {sitter} from './corridorArt.js'

const {sin,cos,PI}=Math
const black=0x1b1820,walnut=0x5b2d28,brass=0xc99353,foil=0xffdea0

// A wall-mounted exchange, with a dial, a Bakelite handset and a slack lead.
function exchange(k){
  const {box,ball,rod,pipe,ring,wood,gold,plane,phong,matte}=k
  box(0,0,0,.265,.355,.068,walnut,wood)
  box(0,0,.038,.239,.327,.035,black,matte)
  box(0,0,.058,.221,.31,.008,brass,gold)
  box(0,0,.066,.213,.302,.017,black,matte)
  const dial=phong(surface(256,256,c=>{
    oval(c,128,128,127,127,'#c79459')
    for(let j=0;j<10;j++){
      const a=j*.51+.36,x=128+95*cos(a),y=128-95*sin(a)
      oval(c,x,y,21,21,'#312325')
      oval(c,x,y,18,18,'#efd9ad')
      c.font='bold 23px Georgia';c.fillStyle='#271920';c.textAlign='center'
      c.fillText(String((j+1)%10),x,y+8)
    }
    oval(c,128,128,59,59,'#352527');oval(c,128,128,48,48,'#ffe8bd')
    c.font='bold 19px Georgia';c.fillText('DESK',128,135)
  }),18,0x31221c,{alphaTest:.5})
  plane(0,-.04,.083,.163,.163,0xffffff,dial)
  for(const r of [.037,.083])ring(0,-.04,.085,r,.004,brass,gold)
  for(const s of sides){
    rod([s*.064,.093,.06],[s*.064,.125,.139],.009,brass,gold)
    ball(s*.064,.128,.14,.014,.014,.014,foil,gold)
    rod([s*.14,.148,.126],[s*.161,.093,.158],.031,black,matte,20,.053)
    rod([s*.16,.097,.156],[s*.165,.085,.163],.052,brass,gold,20)
    ball(s*.163,.084,.168,.052,.021,.046,black,matte,20)
  }
  pipe([[-.145,.127,.123],[-.126,.158,.11],[0,.165,.108],[.126,.158,.11],[.145,.127,.123]],.023,black,matte,20,12)
  pipe([[-.166,.13,.125],[-.206,.095,.109],[-.225,-.17,.094],[-.182,-.4,.117],[-.079,-.326,.115],[0,-.17,.038]],.006,black,matte,40)
}

export function seventhFloor(scene){
  const k=atelier(scene,707)
  const {rnd,at,plane,box,ball,ring,rod,halo,phong,unlit,wood,gold,finish}=k
  const glass=unlit(),paint=phong(sitter(rnd,false),9,0x060605)
  const paper=phong(surface(192,256,(c,w,h)=>{
    c.fillStyle='#375553';c.fillRect(0,0,w,h)
    for(let j=-1;j<4;j++)for(let i=-1;i<3;i++){
      const x=96*i+(j&1)*48,y=128*j
      for(let n=-4;n<=4;n++){
        const a=n*.245
        path(c,[[x,y+63],[x+55*sin(a),y+15-55*cos(a)]],null,'#90704d',1.5)
        oval(c,x+55*sin(a),y+15-55*cos(a),3.6,10,'#9b875d',a)
      }
      path(c,[[x-48,y],[x,y+86],[x+48,y]],null,'#233438',3)
    }
    noise(c,w,h,rnd,20,true)
  },true))
  const plaque=unlit(surface(512,240,(c,w,h)=>{
    c.fillStyle='#231c1e';c.fillRect(0,0,w,h)
    c.strokeStyle='#d59c58';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)
    c.lineWidth=2;c.strokeRect(15,15,w-30,h-30)
    c.fillStyle='#ffdb93';c.textAlign='center';c.font='174px Georgia'
    c.fillText('707',256,175)
    for(const x of [53,459])oval(c,x,120,7,7,'#d79e58')
    noise(c,w,h,rnd,21)
  }))
  const shade=unlit(surface(128,128,c=>radial(c,64,64,64,[[0,'#090409ff'],[.5,'#07040aba'],[1,'#09051300']])),
    {transparent:true,depthWrite:false})
  function border(x,y,z,w,h,t,col,mat){
    for(const s of sides){
      box(x+s*w/2,y,z,t,h+t,t,col,mat)
      box(x,y+s*h/2,z,w,t,t,col,mat)
    }
  }
  at(0,0,-1.53,0,()=>{
    plane(0,1.5,0,6,3,0xffffff,paper,null,7,3.5,36,20)
    box(0,.45,.026,6,.9,.049,walnut,wood)
    for(const y of [.82,.91,2.39,2.46]){
      box(0,y,.07,6,.067,.082,black,wood)
      box(0,y+.016,.114,6,.009,.009,brass,gold)
    }
    for(const side of sides){
      const x=side*1.138
      for(const n of [0,.077,.713,.775,1.28]){
        box(x+side*n,1.45,.06,.059,2.9,.14,black,wood)
        box(x+side*n,1.45,.138,.012,2.9,.016,brass,gold)
      }
      at(x+side*.033,1.624,.14,0,()=>{
        plane(0,0,.005,.68,1.23,0xffffff,shade)
        for(let n=-2;n<=2;n++){
          const h=.37-.052*Math.abs(n)
          box(.033*n,.018,.063,.029,h,.063,0xffe1a3,glass)
          for(const s of sides)box(.033*n,.018+s*h*.5,.063,.036,.019,.077,brass,gold)
        }
        box(0,-.215,.048,.048,.118,.067,brass,gold)
        box(0,-.27,.047,.033,.093,.04,brass,gold,[0,0,PI/4])
        halo(0,.021,.12,.8,1.12,0xff9e53,.5)
        k.light(0,.01,.154,0xffbb73,1.3,2.25)
      })
    }
    const x=-.55
    box(x,1.22,.056,1.02,2.44,.108,0x60352d,wood)
    border(x,1.21,.112,1.04,2.44,.077,black,wood)
    border(x,1.21,.154,1.045,2.44,.011,brass,gold)
    for(const [y,h] of [[1.637,1.14],[.554,.86]]){
      border(x,y,.126,.824,h,.032,black,wood)
      border(x,y,.147,.809,h-.012,.009,brass,gold)
      border(x,y,.12,.74,h-.09,.017,walnut,wood)
    }
    for(const r of [.217,.23])ring(x,1.641,.126,r,.004,brass,gold)
    for(let i=0;i<28;i++){
      const a=i*PI/14
      rod([x+.235*sin(a),1.641+.235*cos(a),.123],[x+.314*sin(a),1.641+.314*cos(a),.123],.003,brass,gold)
    }
    box(x,1.641,.132,.389,.184,.028,brass,gold)
    plane(x,1.641,.148,.38,.178,0xffffff,plaque)
    box(x-.405,1.104,.164,.087,.252,.026,brass,gold)
    ball(x-.405,1.14,.218,.052,.052,.052,brass,gold,18)
    rod([x-.392,1.14,.247],[x-.226,1.14,.247],.017,brass,gold)
    plane(.409,1.725,.012,.835,1.122,0xffffff,shade)
    box(.403,1.772,.042,.535,.688,.058,black,wood)
    border(.403,1.772,.081,.486,.639,.037,brass,gold)
    border(.403,1.772,.085,.44,.594,.009,foil,gold)
    plane(.403,1.772,.076,.417,.574,0xffffff,paint)
    plane(.773,1.318,.012,.591,.875,0xffffff,shade)
    at(.805,1.354,.02,0,()=>exchange(k))
  })
  finish()
  const lamps=scene.children.filter(o=>o.isPointLight)
  const glow=scene.children.find(o=>o.renderOrder===4).material
  // The spill on the wall has two moving silhouettes, even after the
  // Visitor has gone inside the guest. Keep the penumbra in wall space
  // so it crosses the raised picture frame and the wallpaper together.
  const shadow=new T.Vector4(),other=new T.Vector3()
  for(const mesh of scene.children){
    const mat=mesh.material
    if(!mat?.isMeshPhongMaterial)continue
    mat.onBeforeCompile=shader=>{
      shader.uniforms.guestShadow={value:shadow}
      shader.uniforms.secondShadow={value:other}
      shader.vertexShader='varying vec3 wallPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nwallPoint=position;')
      shader.fragmentShader=`
        varying vec3 wallPoint;
        uniform vec4 guestShadow;
        uniform vec3 secondShadow;
        float silhouette(vec2 p,float angle){
          vec2 h=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
          float head=length(h*vec2(4.65,3.24));
          float trunk=length(vec2(p.x*1.81,max(0.,p.y+.74)*2.67));
          float neck=length(vec2(p.x*7.2,(p.y+.305)*3.7));
          return 1.-smoothstep(.77,1.32,min(head,min(trunk,neck)));
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 point=wallPoint.xy+vec2(.24,.18)*(wallPoint.z+1.41);
        float host=silhouette(point-guestShadow.xy,guestShadow.z);
        float ghost=silhouette(point-secondShadow.xy,-.37)*secondShadow.z;
        outgoingLight*=1.-max(.68*host,.89*ghost);
        outgoingLight*=1.-.36*guestShadow.w;
        #include <opaque_fragment>
      `)
    }
  }
  return (dark,y,tilt,size,x,exit)=>{
    shadow.set(.28,y-.085,.35*tilt,dark)
    other.set(.27+x+.24*tilt,y+.19+.53*exit,Math.min(1,size+tilt))
    glass.color.setRGB(1-.93*dark,1-.96*dark,1-.956*dark)
    glow.opacity=1-dark*.94
    plaque.color.setRGB(.82-.38*dark,.73-.24*dark,.66-.08*dark)
    for(const lamp of lamps)lamp.intensity=1.25-1.11*dark
  }
}
