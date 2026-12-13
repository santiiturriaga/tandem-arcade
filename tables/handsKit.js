import * as T from 'three'

const vec = (x, y, z) => new T.Vector3(x, y, z)
const mix = T.MathUtils.lerp
const tau = Math.PI * 2

// Every cross section starts at the left edge, travels across the back of
// the hand, and returns under the palm. Stitching shared indices across the
// four webs lets the knuckles move without opening seams in the skin.
export function surface() {
  const positions = [], indices = [], colors = [], uv = []
  function point(v, color, light = 1, u = v.x, t = v.z) {
    const c = new T.Color(color).multiplyScalar(light)
    colors.push(c.r, c.g, c.b)
    uv.push(u, t)
    return positions.push(v.x, v.y, v.z) / 3 - 1
  }
  function bridge(a, b, closed = true) {
    if (!a) return
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length
      indices.push(a[i], a[j], b[i], b[i], a[j], b[j])
    }
  }
  function ring(n, sample, prev) {
    const row = Array.from({ length: n }, (_, i) => sample(i * tau / n, i))
    bridge(prev, row)
    return row
  }
  function geometry() {
    const g = new T.BufferGeometry()
    g.setIndex(indices)
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  }
  return { point, ring, bridge, geometry }
}

const widths = [.127, .128, .117, .099]
const knuckleX = [.056, .311, .556, .772]
const knuckleY = [.772, .791, .757, .693]
const knuckleZ = [.416, .371, .411, .501]
const subdivisions = 10

function palm(mesh, skin) {
  const m = 4 * subdivisions
  const roots = widths.map(() => [])
  let row
  // z, height, x center, half width, half thickness, tendon relief
  for (const [z, y, x, w, h, relief] of [
    [2.08,.778,.393,.383,.308,0], [1.81,.773,.39,.371,.288,.002],
    [1.65,.768,.386,.352,.266,.004], [1.56,.769,.391,.348,.256,.008],
    [1.46,.766,.396,.365,.25,.01], [1.35,.761,.395,.392,.248,.012],
    [1.19,.759,.39,.433,.248,.013], [.99,.76,.392,.467,.241,.013],
    [.81,.761,.4,.478,.226,.016], [.665,.762,.407,.481,.21,.025],
    [.57,.765,.409,.479,.192,.036], [.491,.765,.409,.475,.17,.032]
  ]) {
    row = mesh.ring(2*m, (a,i) => {
      const t = Math.min(i,2*m-i)/m
      const q = 2*t-1
      const lateral = mix(-Math.cos(Math.PI*t),q,.18 + .82*T.MathUtils.smoothstep(1.55-z,0,1))
      const arch = Math.sqrt(Math.max(0,1 - lateral**2))
      const tendon = Math.sin(t*4*Math.PI)**4
      const dorsal = i<m ? h*arch + relief*tendon : -h*arch*(.98+.18*Math.abs(q))
      const ridge = T.MathUtils.smoothstep(1.45-z,0,.95)
      const v = vec(x+w*lateral,y+dorsal-ridge*(.06*q+.049*q*q),z+ridge*.075*q*q)
      return mesh.point(v,skin,.78+.21*arch + .045*tendon - .17*T.MathUtils.smoothstep(z,1.48,1.74))
    },row)
  }
  const web = []
  for (let i=0; i<2*m; i++) {
    const j = Math.min(i,2*m-i)
    const f = Math.min(3,Math.floor(j/subdivisions))
    const k = j-f*subdivisions, a = Math.PI*k/subdivisions
    const s = Math.sin(a)
    if (i>m && k===0) {
      web.push(web[j])
      continue
    }
    const x = knuckleX[f]-widths[f]*Math.cos(a)
    const y = .777-.088*x*x + (i<m ? 1 : -1)*(.145-.007*f)*s
    web.push(mesh.point(vec(x,y,knuckleZ[f]-.024*s),skin,.66+.35*s))
  }
  mesh.bridge(row,web)
  for (let i=0; i<4; i++) {
    const base = i*subdivisions
    for (let j=0; j<=subdivisions; j++) roots[i].push(web[base+j])
    for (let j=subdivisions-1; j>0; j--) roots[i].push(web[2*m-base-j])
  }
  return roots
}

// The pads of the thumb and forefinger oppose one another around the
// origin. The other three fingers close progressively, following the palm.
function joints(f, grip, radius, card, resting) {
  const open = 1-grip, r = radius
  if(resting){
    // At rest the fingertips fall in a loose cascade, with the little
    // finger more curled than the index and the thumb alongside the palm.
    if(f===4)return [vec(.195,.724,1.32),vec(-.049,.629,1.036),
      vec(-.276,.48,.782),vec(-.379,.351,.521),vec(-.356,.217,.225)]
    const x=knuckleX[f],y=knuckleY[f],z=knuckleZ[f]
    const spread=(f-1.5)*.048, bend=f*.062, reach=[.47,.49,.454,.382][f]
    return [vec(x,y,z),vec(x+spread,y-.084-bend*.33,z-reach),
      vec(x+spread*1.54,y-.283-bend*.68,z-1.63*reach+bend*.53),
      vec(x+spread*1.66,y-.499-bend*.52,z-2*reach+bend*1.63)]
  }
  if (f===4) return [
    vec(.195,.724,1.32), vec(-.049,.629,1.036),
    vec(-.234-.103*open,.467,.774),
    vec(-.292-.179*open,.261-(card?.158*grip:0),.422+.064*open),
    vec(-.54*r-.31*open,.012+.098*open-(card?.078*grip:0),.52*r+.162*open)
  ]
  const root = vec(knuckleX[f],knuckleY[f],knuckleZ[f])
  if (f===0) return [root,vec(.068-.033*open,.717,-.024-.062*open),
    vec(.111-.086*open,.444,-r*.88-.198*open),
    vec(.614*r-.167*open,.007+.141*open,-.839*r-.34*open)]
  if (f===1) return [root,vec(.359+.021*open,.688,-.081-.07*open),
    vec(.389+.021*open,.37,-.171-.227*open),
    vec(.321+.035*open,.027+.14*open,.002-.46*open)]
  if (f===2) return [root,vec(.639+.058*open,.641,.02-.065*open),
    vec(.638+.092*open,.361,-.017-.237*open),
    vec(.545+.17*open,.188+.02*open,.18-.505*open)]
  return [root,vec(.859+.048*open,.565,.213-.063*open),
    vec(.842+.106*open,.353,.238-.206*open),
    vec(.738+.215*open,.269+.015*open,.41-.442*open)]
}

// A smoothly transported oval section avoids ball joints. The nail follows
// the distal phalanx and has a flattened bed, a curved edge and a pale rim.
function digit(mesh, root, path, f, skin, nail) {
  const thumb = f===4
  const size = thumb ? .138 : widths[f]
  const n = subdivisions*2
  const curve = new T.CatmullRomCurve3(path,false,'catmullrom',.41)
  const segments = path.length-1
  const pigment = new T.Color(skin).lerp(new T.Color(0xc36155),.14)
  function frame(t) {
    const u = Math.min(1,t/segments)
    const center = curve.getPoint(u), axis = curve.getTangent(u)
    const right = thumb ? axis.clone().cross(vec(-1,.25,0)).normalize() : vec(1,0,0)
    const top = right.clone().cross(axis).normalize()
    right.crossVectors(axis,top)
    return { center, right, top }
  }
  let row = root
  const sections = thumb ? [[0,.72],[.42,1.34],[.79,1.43],[1.09,1.36],[1.47,1.24],[1.85,1.09],[2,1.1]] :
    [[.23,.981],[.47,.922],[.72,.868],[.875,.908],[1,.946]]
  const p = segments-2
  sections.push([p+.12,.892],[p+.19,.866],[p+.41,.82],[p+.68,.786],
    [p+.886,.825],[p+1,.831],[p+1.15,.788],[p+1.39,.766],
    [p+1.62,.768],[p+1.77,.707],[p+1.875,.55],[segments,.03])
  for (const [t,scale] of sections) {
    const { center,right,top } = frame(t)
    const knuckle = Math.min(Math.abs(t-p),Math.abs(t-p-1))
    row = mesh.ring(n,(a) => {
      const h = Math.sin(a), pad = h<0 ? 1.035 : .918
      const v = center.clone().addScaledVector(right,-Math.cos(a)*size*scale)
        .addScaledVector(top,h*size*scale*pad)
      const crease = knuckle<.04 ? .06 : 0
      const shade = .931+.091*h-crease-.1*(1-Math.abs(h))*Math.max(0,1-t)
      return mesh.point(v,knuckle<.22 || t>p+1.47 ? pigment : skin,shade)
    },row)
  }
  const last = segments-1
  let prev
  for (const [u,w,h] of [[.302,.16,.732],[.36,.414,.746],[.51,.514,.751],
    [.71,.506,.718],[.78,.456,.686],[.825,.36,.633],[.852,.18,.593]]) {
    const {center,top,right} = frame(last+u)
    const line = []
    for(let j=0;j<=8;j++) {
      const q = j/4-1
      const v = center.clone().addScaledVector(top,(h-.63*w*w*q*q)*size)
        .addScaledVector(right,q*w*size)
      line.push(mesh.point(v,nail,(u>.777?1.23:1)-.1*q*q))
    }
    mesh.bridge(prev,line,false)
    prev=line
  }
}

export function handGeometry(skin, nail, radius, grip, card, resting=false) {
  const mesh = surface()
  const roots = palm(mesh,skin)
  for(let f=0;f<5;f++) digit(mesh,roots[f],joints(f,grip,radius,card,resting),f,skin,nail)
  return mesh.geometry()
}
