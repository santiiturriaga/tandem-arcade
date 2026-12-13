import * as T from 'three'
import { Batch, front, group, random, sample } from '../mystery/world/castKit.js'
import { makeFace } from './face.js'
import { vestments } from './hauntingMasks.js'
import { radial, surface } from '../mystery/world/noirKit.js'

const { sin, cos, PI, max } = Math
const sides = [-1, 1]
const wool = '#211f27', satin = '#37323b', ink = '#110f17', silk = '#b4aa91'
const brass = '#af8350', bone = '#9e9586', tie = '#4b1926'

function jacket(b) {
  const coat = [
    [-89, 150, 104, -12], [-75, 155, 107, -12], [0, 146, 103, -8],
    [68, 127, 87, 0], [150, 121, 87, 4], [267, 135, 99, 6],
    [381, 158, 121, 3], [502, 186, 133, 2], [564, 212, 120, 0],
    [615, 228, 101, 6], [655, 210, 90, 7], [691, 114, 83, 23], [699, 43, 63, 38]
  ]
  b.body(coat, wool, 34, (p, a, v) => {
    const pleat = sin(18 * a + v * 2.7) + .65 * sin(31 * a - 4 * v)
    p[2] += 2.3 * pleat
    p[4] = .94 + .18 * pleat
    return p
  })
  b.body([[647, 70, 67, 49], [727, 58, 65, 62], [802, 54, 59, 96], [891, 62, 65, 116]], '#6b5f58')
  b.body([[631, 77, 72, 42], [693, 82, 78, 60], [711, 77, 74, 67],
    [716, 78, 77, 69], [721, 72, 71, 69], [724, 45, 49, 68]], silk, 24,
    (p, a, v) => {
      p[1] += v * (22 * (1 - cos(a)) + 6 * cos(2 * a))
      p[4] = .75 - .42 * v
      return p
    })
  // Folded shirtfront, pearl studs and curved satin facings fitted on the coat.
  function panel(rows, color, relief, width, folds = 0) {
    b.grid(16, 30, (u, v) => {
      const y = rows[0][0] + v * (rows.at(-1)[0] - rows[0][0])
      const [, inner, outer] = sample(rows, y)
      const x = width * (inner + (outer - inner) * u)
      const z = front(coat, x, y) + relief + 4 * sin(u * PI) + folds * cos(14 * PI * u)
      return [x, y, z, color, .7 + .32 * v + .1 * sin(PI * u * 9)]
    })
  }
  for (const s of sides) {
    panel([[260, 0, 1], [455, 0, 64], [539, 0, 80], [682, 0, 94]], silk, 7, s, 2.2)
    panel([[156, 1, 2], [341, 22, 56], [533, 72, 159], [576, 82, 176], [600, 81, 114], [685, 57, 93]], satin, 14, s)
    panel([[548, 123, 150], [599, 81, 166], [682, 54, 91]], '#49414a', 20, s)
    const edge = []
    for (let i = 0; i <= 24; i++) {
      const y = 165 + i * 21
      const x = sample([[165, 0], [341, 22], [533, 72], [576, 82], [600, 81], [685, 57]], y)[1] * s
      edge.push([x, y, front(coat, x, y) + 15, .7 + .25 * sin(i / 9)])
    }
    b.cord(edge, 2, '#746053', 5, 26)
    for (let i = 0; i < 3; i++) {
      const x = s * (41 + i * 6), y = 30 + i * 65
      b.gem(x, y, front(coat, x, y) + 4, 8, 8, 4, brass)
    }
    b.gem(s * 42, 641, 152, 49, 34, 19, tie, 14, 7, s * .21)
    b.cord([[s * 15, 637, 172], [s * 53, 658, 172], [s * 83, 667, 161, .1]], 3, '#7c3944')
    b.cord([[s * 8, 650, 128], [s * 33, 630, 156], [s * 56, 569, 151, .06]], 18, silk)
    b.cord([[s * 18, 701, 145], [s * 31, 768, 140], [s * 54, 868, 128]], 6, '#8d7d70')
    b.cord([[s * 11, 695, 149], [s * 55, 686, 135], [s * 78, 704, 100]], 2, '#d5c5a5')
    b.cord([[s * 13, 657, 160], [s * 40, 697, 160], [s * 85, 630, 161, .05]], 20, '#a99b84')
  }
  b.gem(0, 640, 169, 24, 24, 18, '#652333', 12, 6)
  for (let i = 0; i < 5; i++) {
    const y = 368 + i * 51
    b.gem(0, y, front(coat, 0, y) + 14, 6, 6, 4, ink)
  }
  for (const d of [0, 14]) {
    const chain = []
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, x = -55 - f * 64, y = 158 + f * 95 - (90 + d) * sin(PI * f)
      chain.push([x, y, front(coat, x, y) + 11])
    }
    b.cord(chain, 1.7, brass, 4, 24)
  }
}

function hand(b, s) {
  b.body([[-116, 0, 0], [-112, 33, 10], [-97, 51, 18], [-62, 48, 21], [-18, 33, 21], [12, 29, 23]], bone, 14)
  // The fingertips curl independently around an invisible keyboard.
  for (let j = 0; j < 4; j++) {
    const start = b.p.length
    const x = s * (-34 + 23 * j), spread = (j - 1.35) * s
    const l = [131, 149, 134, 107][j], z = [6, 1, -1, 5][j]
    b.cord([[x * .42, 2, 18, .2], [x * .76, -56, 19], [x, -100, 13, .2]], 3, '#b0a18d')
    const digit = [
      [x, -97, z, 1.15], [x + spread * 13, -99 - l * .32, z + 9, .97],
      [x + spread * 20, -99 - l * .56, z + 8, 1.02],
      [x + spread * 24, -99 - l * .79, z - 11, .86],
      [x + spread * 23, -99 - l * .92, z - 27, .77],
      [x + spread * 21, -99 - l, z - 43, .34]
    ]
    b.cord(digit, 9.1, bone, 7, 13)
    for (const k of [1, 2, 3]) {
      const [px, py, pz] = digit[k]
      b.gem(px, py, pz, 9, 10, 9, '#978776', 7, 4)
    }
    b.cord([digit[4], digit[5], [x + spread * 19, -101 - l, z - 51, .02]], 6.7, '#45373b')
    // Each tendon pulls the two distal joints around the knuckle. All four
    // poses stay in the hand's local coordinates as the wrist swings.
    const flex = b.morph[j] = Array(start).fill(0)
    for (let i = start; i < b.p.length; i += 3) {
      const y = b.p[i + 1] + 100 + l * .28, depth = b.p[i + 2] - z - 9
      const angle = Math.min(1, Math.max(0, -y / l * 1.8)) * .92
      flex.push(0, y * (cos(angle) - 1) - depth * sin(angle), y * sin(angle) + depth * (cos(angle) - 1))
    }
  }
  b.cord([[-s * 22, -33, 0, 1.5], [-s * 62, -69, 0], [-s * 83, -103, -14, .82],
    [-s * 89, -129, -45, .52], [-s * 90, -132, -51, .03]], 14, bone, 8)
}

// Millimetres inside the rig. The caller moves only the metre-scale root.
// A single material is shared by all rigid parts, one draw per moving joint.
export function createVisitor() {
  const root = new T.Group(), rig = group(root), spine = group(rig, 0, 1020, 0)
  const head = group(spine, 0, 893, 139), focus = group(head, 0, -33, 78)
  const rand = random(7911)
  rig.scale.setScalar(.001)
  head.scale.setScalar(1.21)
  // Small repeated weave in millimetre coordinates. Mipmaps take over as
  // the visitor recedes so the fabric won't shimmer at corridor distance.
  const weave = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < weave.length; i += 4) {
    const x = (i / 4) % 128, y = Math.floor(i / 512)
    const dye = 184 + 36 * rand() + 15 * sin((x + y) * PI / 4) + 13 * cos((x - y) * PI / 2)
    weave.set([dye, dye, dye, 255], i)
  }
  const cloth = new T.DataTexture(weave, 128, 128)
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping
  cloth.generateMipmaps = true
  cloth.magFilter = T.LinearFilter
  cloth.minFilter = T.LinearMipmapLinearFilter
  cloth.needsUpdate = true
  const mat = new T.MeshPhongMaterial({ map: cloth, vertexColors: true, side: T.DoubleSide, specular: 0x09080a, shininess: 18 })
  function piece(parent, x, y, z, shape) {
    const joint = group(parent, x, y, z), b = new Batch()
    shape(b)
    for (let i = 0, j = 0; i < b.p.length; i += 3, j += 2) {
      b.uv[j] = (b.p[i] + b.p[i + 2] * .47) / 89
      b.uv[j + 1] = b.p[i + 1] / 89
    }
    b.mesh(joint, mat)
    return joint
  }
  const coat = piece(spine, 0, 0, 0, jacket)
  const pianist = group(head), jaw = makeFace(pianist), limbs = []
  const masks = vestments(head,spine)
  // Knock back the white of the pianist's eyes, keeping only the tiny wet
  // highlights bright. His stare should read from a dark doorway.
  const eyes = pianist.children[0].geometry.attributes
  for(let i=0;i<eyes.position.count;i++){
    const l=Math.abs(eyes.position.getX(i)), y=eyes.position.getY(i)
    const r=Math.hypot(l-29.7,y-.34), gain=r>6?.082:r>3?.29:1
    eyes.color.setXYZ(i,eyes.color.getX(i)*gain,eyes.color.getY(i)*gain,eyes.color.getZ(i)*gain)
  }
  const shade = new T.MeshBasicMaterial({
    map:surface(64,64,c=>radial(c,32,32,32,[[0,'#030307ee'],[.38,'#030307b4'],[1,'#03030700']])),
    transparent:true,depthWrite:false,opacity:.85
  })
  const shadow = new T.Mesh(new T.PlaneGeometry(1.14,.81),shade)
  root.add(shadow)
  shadow.rotation.x=-PI/2
  shadow.position.set(0,.028,.03)
  for (const s of sides) {
    const tail = piece(spine, 0, 35, -12, b => {
      const fringe = Array.from({length: 23}, () => rand() ** 2 * 86)
      b.grid(22, 10, (u, v, i) => {
        const a = u * 1.63, fold = 9 * sin(11 * a + v)
        return [s * (145 + (1 - v) * 50 + fold) * sin(a), -(1 - v) * (567 + fringe[i] - 184 * u ** 3),
          -102 * cos(a) + fold - 42 * (1 - v), wool, .85 + fold * .025]
      })
    })
    const thigh = piece(rig, s * 79, 1020, 0, b => {
      b.body([[-497, 52, 56], [-445, 58, 62], [-404, 53, 65], [-326, 60, 68],
        [-144, 71, 84], [-48, 74, 92], [6, 64, 74]], wool, 16)
      b.cord([[s * 69, -20, 0], [s * 71, -148, 7], [s * 53, -443, 1]], 4, satin)
    })
    const shin = piece(thigh, 0, -467, 0, b => {
      b.body([[-466, 62, 69], [-429, 57, 64], [-410, 63, 60], [-393, 52, 57],
        [-272, 48, 51], [-154, 53, 58], [-68, 51, 56], [-36, 61, 60], [24, 53, 54]], wool, 14)
    })
    const shoe = piece(shin, 0, -461, 0, b => {
      b.body([[-88, 55, 139, 75], [-76, 59, 141, 75], [-64, 58, 140, 75],
        [-39, 55, 119, 55], [-18, 51, 88, 26], [18, 48, 60]], ink, 16)
      b.gem(0, -84, 74, 55, 9, 136, '#37282a', 12, 5)
    })
    const shoulder = piece(spine, s * 204, 586, 4, b => {
      b.body([[-411, 52, 51], [-360, 55, 56], [-333, 61, 51], [-314, 53, 57],
        [-220, 57, 61], [-88, 67, 78], [-12, 72, 85], [28, 66, 76], [61, 42, 54], [69, 0, 0]], wool, 18)
    })
    const elbow = piece(shoulder, 0, -377, 0, b => {
      b.body([[-356, 51, 53], [-343, 54, 55], [-308, 49, 48], [-207, 45, 49],
        [-94, 55, 59], [-68, 63, 54], [-47, 54, 56], [-9, 56, 59], [32, 44, 46]], wool, 16)
      b.body([[-395, 14, 14], [-395, 43, 42], [-385, 46, 45], [-344, 43, 44]], silk, 14)
      b.body([[-390, 46, 45], [-386, 47, 46]], '#5b524b', 14)
      b.gem(s * 44, -371, 0, 5, 8, 8, brass)
      for (let j = 0; j < 4; j++) b.gem(s * 50, -336 + j * 16, 1, 5, 6, 6, brass)
    })
    const wrist = piece(elbow, 0, -384, 0, b => hand(b, s))
    limbs.push({s, tail, thigh, shin, shoe, shoulder, elbow, wrist})
  }
  function animate(t, attack = 0, pace = 0, kind = 0, reduced = false) {
    const step = t * 5.8, walk = pace * (1 - .38 * attack)
    const sway = sin(step), breath = sin(2.5 * t), claw = kind===2
    const bent = kind===4, lean = (claw?.56:bent?.73:.18) + .24 * attack + .04 * walk
    const twitch = reduced?0:sin(t * 22) * sin(t * 3.3) ** 12
    const y = 1002 - 67 * attack - (claw?126:bent?212:0) - walk * (31 + 23 * sway ** 2)
    const list = (claw?.11:bent?-.21:.023)*cos(1.08*t)
    const weight = 28 * walk * cos(step) + 11*sin(1.3*t)
    spine.position.set(weight, y + 4 * breath, 0)
    spine.rotation.set(lean + .016 * breath, -.082 * walk * sway, list-.052 * walk * cos(step))
    head.rotation.set(-lean + .075 * (1 - attack) + .039 * twitch,
      .074 * sin(t * 1.8) + .074 * walk * sway, -.14 + .093 * sin(t * 1.4) + .12 * attack + .068 * twitch, 'YXZ')
    pianist.visible=coat.visible=kind===0
    if(pianist.visible)jaw(.015 + .04 * (.5 + .5 * breath) + attack * (.93 + .02 * sin(24 * t)))
    masks(kind,t,.03+.028*breath+.94*attack,lean)
    for (const {s, tail, thigh, shin, shoe, shoulder, elbow, wrist} of limbs) {
      const stride = s * sway * walk, lift = max(0, s * cos(step)) * walk
      // Solve each knee from its ankle target. The supporting heel stays
      // on the carpet as the torso stoops, even in the lowest posture.
      const reach = 240*stride+s*(claw?161:74), dy=y-92-118*lift
      const spread = s*(claw?137:bent?104:41)-weight
      const height = Math.hypot(dy,spread)
      const bend = Math.acos(T.MathUtils.clamp((height**2+reach**2-467**2-461**2)/(2*467*461),-1,1))
      thigh.position.set(s*79+weight,y,0)
      thigh.rotation.set(-Math.atan2(reach,height)-Math.atan2(461*sin(bend),467+461*cos(bend)),
        0,Math.atan2(spread,dy),'ZXY')
      shin.rotation.x = bend
      shoe.rotation.set(-thigh.rotation.x-bend+.18*lift,.089*s,-thigh.rotation.z,'XZY')
      tail.rotation.x = -lean + .14 * stride + .09 * sin(t * 3.4 + s)
      const raise=claw?.76+.25*s:bent?.31-.27*s:.13
      shoulder.rotation.set(-lean-raise+.47*stride-(claw?.63:1.29)*attack+.12*s,
        -.06*s,s*((claw?.93:.22)+.074*breath+.18*attack))
      elbow.rotation.set(-.43-.2*stride-.34*attack-.169*s,s*-.14,-s*((claw?.76:.17)+.49*attack))
      wrist.rotation.set(.48-.41*attack+.19*sin(t*4.3+s)+.07*twitch,s*(.6-.48*attack),s*.14)
      const flex = wrist.children[0].morphTargetInfluences
      for (let j = 0; j < 4; j++) {
        const key = .5 + .5 * sin(8 * t + 1.57 * j + s * 2.2)
        flex[j] = .08 + .55 * key ** 3 + .28 * attack
      }
    }
  }
  animate(0)
  return { root, animate, focus }
}
