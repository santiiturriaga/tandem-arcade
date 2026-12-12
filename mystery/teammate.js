import * as T from 'three'
import {Batch,group,tone} from './world/castKit.js'
import {colors} from './group.js'

// Three draw calls per extra detective. The coat, face, hat and accessories
// share a vertex-colored mesh. Only the boots and trouser legs need pivots.
export function teammate(i){
  const root=new T.Group(),upper=group(root),b=new Batch()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85})
  const trim=colors[i],coat=tone(trim,.32),dark='#222133',leather='#462d2a',gold='#efba62'
  const skin=['#d29162','#935333','#e9aa7e','#b07352','#f3b788','#ac6543'][i-2]
  root.scale.setScalar(.001)
  b.body([[655,0,0],[660,225,159],[780,212,154],[1090,164,121],[1290,201,137],[1370,221,116],[1430,107,86],[1432,0,0]],coat)
  b.body([[1040,174,131],[1090,171,129]],leather)
  b.gem(0,1065,132,32,22,6,gold)
  b.body([[1384,142,123],[1435,124,113],[1460,106,90]],trim)
  b.body([[1448,55,61,26],[1481,80,86,20],[1562,102,106,13],[1666,103,95],[1716,21,26]],skin)
  b.gem(0,1606,-52,109,126,96,leather)
  b.gem(0,1549,117,16,23,18,skin)
  b.gem(0,1631,0,196,18,204,dark,24)
  b.body([[1632,136,148],[1740,117,124],[1747,0,0]],coat)
  b.body([[1640,137,148],[1671,132,141]],trim)
  for(const side of [-1,1]){
    b.gem(41*side,1577,110,9,6,5,dark)
    b.gem(41*side,1594,110,22,4,5,leather)
    b.cord([[151*side,1342,0],[213*side,1310,0],[250*side,1090,0],[265*side,880,45,.76]],65,coat,10)
    b.gem(264*side,903,40,53,24,52,trim)
    b.gem(265*side,838,53,42,74,49,leather)
    b.cord([[95*side,1420,77],[80*side,1360,113],[0,1170,139]],14,trim)
  }
  for(let j=0;j<3;j++)b.gem(21,1130+j*83,136,10,10,8,gold)
  b.mesh(upper,material)
  const legs=[-1,1].map(side=>{
    const leg=group(root,side*94,774,0),l=new Batch()
    l.body([[-705,57,58],[-375,67,80],[0,91,100]],dark,12)
    l.gem(0,-716,30,69,58,147,leather,12)
    l.mesh(leg,material)
    return leg
  })
  return {root,animate(t,step,moving){
    const stride=moving?Math.sin(step):0
    legs[0].rotation.x=.35*stride;legs[1].rotation.x=-.35*stride
    upper.rotation.y=.085*stride
    upper.position.y=3*Math.sin(2*t+i)-12*stride*stride
  }}
}
