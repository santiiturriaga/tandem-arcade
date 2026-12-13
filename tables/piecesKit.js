import * as T from 'three'

export const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const vec = xyz => new T.Vector3(...xyz)
const boxGeo = new T.BoxGeometry()
const balls = new Map()

// Bake the carved surfaces into one indexed mesh per design. Keep the vertex
// normals at hard edges separate (notably rims, stone courses and deckhouses).
export function sculpt() {
  const points = [], indices = [], colors = [], normals = []
  const matrix = new T.Matrix4(), p = new T.Vector3(), tint = new T.Color()
  const normalMatrix = new T.Matrix3()
  let frame = new T.Matrix4()
  function local([x, y, z], scale, angle, build) {
    const parent = frame
    frame = frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,z))
      .multiply(new T.Matrix4().makeRotationY(angle)).scale(vec(scale))
    build()
    frame = parent
  }
  function add(color, geometry, position, scale, rotation) {
    const offset = points.length / 3
    const {position: a, normal: b} = geometry.attributes
    matrix.compose(vec(position), rotation || new T.Quaternion(), vec(scale)).premultiply(frame)
    normalMatrix.getNormalMatrix(matrix)
    tint.set(color)
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a,i).applyMatrix4(matrix)
      points.push(p.x,p.y,p.z)
      p.fromBufferAttribute(b,i).applyNormalMatrix(normalMatrix)
      normals.push(p.x,p.y,p.z)
      colors.push(tint.r,tint.g,tint.b)
    }
    for (const i of geometry.index.array) indices.push(offset+i)
  }
  function box(c,x,y,z,w,h,d,ry=0,rx=0,rz=0) {
    add(c,boxGeo,[x,y,z],[w,h,d],new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
  }
  function ball(c,x,y,z,w,h=w,d=w,rx=0,rz=0,n=8) {
    if (!balls.has(n)) balls.set(n,new T.SphereGeometry(1,n,Math.ceil(n*.7)))
    add(c,balls.get(n),[x,y,z],[w,h,d],new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)))
  }
  function rod(c,a,b,r,s=r,n=8) {
    const dir = vec(b).sub(vec(a))
    const q = new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize())
    add(c,new T.CylinderGeometry(s,r,1,n),vec(a).lerp(vec(b),.5).toArray(),[1,dir.length(),1],q)
  }
  function path(c,coords,r,n=6) {
    for (let i=1;i<coords.length;i++) rod(c,coords[i-1],coords[i],r,r,n)
  }
  function loft(c,rings,capped=true) {
    const a=[],idx=[],n=rings[0].length
    for (const ring of rings) {
      const k=a.length/3
      for (let i=0;i<n;i++) {
        a.push(...ring[i])
        const l=k+i, m=k+(i+1)%n
        if (k) idx.push(l-n,m-n,l,l,m-n,m)
      }
    }
    if (capped) {
      for (const [ring,top] of [[rings[0],false],[rings.at(-1),true]]) {
        const k=a.length/3
        for (const pt of ring) a.push(...pt)
        for(let j=1;j<n-1;j++) idx.push(k,k+j+(top?0:1),k+j+(top?1:0))
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(a,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    add(c,g,[0,0,0],[1,1,1])
  }
  // Sections are [height, lateral radius, depth radius, forward offset, sideways offset].
  function form(c,rows,n=16) {
    loft(c,rows.map(([y,w,d=w,z=0,x=0]) => Array.from({length:n},(_,i)=>
      [x+w*Math.sin(tau*i/n),y,z+d*Math.cos(tau*i/n)])))
  }
  function geometry() {
    const g = new T.BufferGeometry()
    g.setIndex(indices)
    for(const [key,array] of Object.entries({position:points,normal:normals,color:colors}))
      g.setAttribute(key,new T.Float32BufferAttribute(array,3))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
  return {box,ball,rod,path,loft,form,local,geometry}
}
