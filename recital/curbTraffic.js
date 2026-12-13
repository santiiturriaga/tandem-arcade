import * as T from 'three'
import {PI,sides} from '../mystery/world/noirKit.js'

// Shallow relief on the far lane keeps each sedan down to three material
// batches, with one shared reflection map for the wet chrome and glass.
export function traffic(k,scene,flush){
  const {box,ball,cyl,face,at,matte,gold,basic,shade}=k
  const fleet=[]
  for(const [i,color] of [0x66302f,0x245155,0x2a3443].entries()){
    const shell=new T.Group()
    const trim=0xaca995,ink=0x191b23
    at(0,0,-.765,0,()=>face([[-2.06,.4],[-2.01,.92],[-.94,1],[-.71,1.55],[.88,1.54],[1.58,.98],[1.95,.77],[2,.37]],1.53,color,matte,.066))
    box(.067,1.59,0,1.78,.09,1.55,ink,gold)
    box(-.844,1.267,0,.024,.509,1.431,0x536472,gold,[0,0,-.412])
    box(1.24,1.278,0,.029,.738,1.448,0x344654,gold,[0,0,.871])
    for(const s of sides){
      for(const x of [-.392,.512]){
        box(x,1.272,s*.836,.712,.441,.018,0x394d5c,gold)
        box(x+.212,.851,s*.849,.139,.026,.025,trim,gold)
      }
      box(0,.974,s*.842,2.24,.036,.017,trim,gold)
      box(0,.31,s*.883,2.36,.078,.2,ink)
      for(const x of [-1.42,1.38]){
        ball(x,.636,s*.792,.65,.248,.232,ink,matte,12)
        cyl(x,.363,s*.86,.36,.253,ink,matte,16,.36,[PI/2,0,0])
        cyl(x,.363,s*.992,.241,.018,0xbab29c,matte,16,.241,[PI/2,0,0])
        ball(x,.363,s*1.007,.155,.155,.033,trim,gold)
      }
      ball(-2.084,.73,s*.612,.062,.119,.118,0xffedbc,basic)
      ball(2.019,.718,s*.63,.035,.069,.063,0xea462d,basic)
      box(s*2.127,.401,0,.108,.089,1.81,trim,gold)
    }
    box(-2.13,.715,0,.033,.407,.549,ink)
    for(let a=-4;a<=4;a++)box(-2.151,.71,a*.057,.02,.411,.022,trim,gold)
    flush(shell)
    if(!i){
      shade(0,0,6.5,3.46,.012)
      flush(shell)
    }else shell.add(fleet[0].children.at(-1).clone())
    shell.name='Crosstown sedan'
    shell.rotation.y=PI
    shell.scale.setScalar([.93,1,.89][i])
    scene.add(shell);fleet.push(shell)
  }
  const train=new T.Group()
  for(const z of [-9.48,0,9.48]){
    box(0,1.46,z,2.98,2.52,9.18,0x423c32)
    box(0,2.779,z,3.07,.24,9.28,0x262832)
    box(0,.18,z,2.67,.38,8.73,0x191a22)
    for(const y of [.96,2.4])box(-1.496,y,z,.025,.048,9.16,0xd2a662)
    for(let i=-4;i<=4;i++){
      box(-1.501,1.781,z+i,.026,.943,.741,i%4?0xdbaa73:0x56646d,basic)
      box(-1.519,1.983,z+i,.033,.049,.746,0x372b25)
    }
  }
  train.name='Uptown elevated';flush(train);scene.add(train)
  return t=>{
    fleet.forEach((o,i)=>o.position.set((t*6.75+[16,41,66][i])%75-37.5,-.125,-27.27))
    train.position.set(25,5.71,-77+(t*9.6+34)%106)
  }
}
