import * as T from 'three'
import { Batch, clamp, lerp, random, sample, tone } from '../mystery/world/castKit.js'

const { PI, sin, cos, abs, min, max, exp, sqrt } = Math
const sides = [-1, 1]
const fall = (x, w) => exp(-((x / w) ** 2))
const white = '#ffffff'
const socket = '#100e12'

// The chalk and the cracks are painted in the same millimetre coordinates
// as the sculpt. The last few pixels are reserved for unpainted geometry.
function greasepaint(rand) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  c.fillStyle = '#b4afa0'
  c.fillRect(0, 0, 1024, 1024)
  c.translate(512, 512)
  c.scale(4, 4)
  function stain(x, y, w, h, color, angle = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(w, h)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function stroke(x, y, a, b, u, v, color, width) {
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(a, b, u, v)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  stain(0, -26, 88, 125, '#eee4c9dc')
  stain(0, 110, 76, 31, '#31262cdd')
  stain(0, 42, 22, 8, '#331b23f4')
  stain(0, 31, 14, 12, '#d5b497a2')
  stain(0, 48, 4, 12, '#46282b9f')
  stain(0, 60, 61, 17, '#29161ddf')
  stain(0, 77, 30, 9, '#1d1520dc')
  stain(0, 89, 31, 14, '#e7dfcee3')
  for (const s of sides) {
    c.save()
    c.scale(s, 1)
    stain(69, -9, 22, 116, '#19171fe1')
    stain(58, -41, 26, 68, '#342b31cf', -.28)
    stain(39, 46, 12, 38, '#34222bbc', .23)
    stain(53, 48, 17, 43, '#1c1e22ee', .46)
    stain(46, 25, 29, 8, '#fff5dbb6', -.4)
    stain(21, 32, 5, 28, '#4b383493', -.56)
    stain(14, 26, 7, 24, '#341d26be', -.18)
    stain(11, 40, 7, 5, '#1a0f15fa')
    stain(44, 53, 15, 13, '#241517f3')
    stain(35, 6, 36, 32, '#3e3238ff')
    stain(32, 3, 33, 26, '#18161dff')
    stain(30, 0, 31, 22, '#100b10ff')
    stain(30, 0, 26, 21, '#040306ff')
    stain(29, -14, 27, 12, '#100d13e4', -.22)
    stain(30, -22, 25, 5, '#fff1d572', -.15)
    for (let i = 0; i < 3; i++) {
      const a = 19 + i * 2
      stroke(a, 38, 29 + i * 3, 46, 35 + i, 54 + i, '#34212473', .48)
      stroke(14, 7, 28, 26 + 3 * i, 49, 10 + 3 * i, '#36232ec8', .7)
      stroke(16, 10 + 2 * i, 31, 26 + 3 * i, 47, 13 + 3 * i, '#eee7d665', .48)
      stroke(43, 1, 55, 8 + 2 * i, 65, -5 + 7 * i, '#2218229a', .6)
      stroke(2 + 3 * i, -15, 2 + i * 3, -22, i * 6, -32, '#503b3475', .68)
    }
    // Fine vertical runs in the eye paint have different lengths on each side.
    for (let i = 0; i < 27; i++) {
      const x = 16 + rand() * 32, k = rand() * 3, y = 13 + rand() ** 2 * (x > 32 ? 44 : 29)
      stroke(x, 1, x + k, 15, x + k * 1.7, y, '#1a11195d', rand() * 1.6)
      if (i % 4 === 0) stain(x + k, y * .6, 2, y * .6, '#30232abc', -.09)
    }
    for (let i = 0; i < 115; i++) {
      const x = rand() * 42 + 9, y = -15 - 6 * sin((x - 7) / 14) + 5 * rand()
      stroke(x, y, x + 4, y - 5, x + rand() * 9, y - 2, '#20191d9c', .18 + .4 * rand())
    }
    c.restore()
  }
  for (let j = 0; j < 4; j++) {
    const y = -34 - j * 7
    stroke(-34 + j, y, -7, y - 3, 32, y - 2, '#4b382f78', .6)
    stroke(-33 + j, y + .8, -7, y - 2, 32, y - 1, '#ffeac99e', .36)
  }
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 150 - 75, y = rand() * 185 - 85
    stain(x, y, rand() * 5 + .4, rand() * 5 + .5, i % 3 ? '#3a23301c' : '#f6f2de3c')
  }
  // Broken varnish in the old pancake makeup. Branches get finer at the tips.
  function crack(x, y, a, n, width) {
    for (let i = 0; i < n; i++) {
      a += rand() * 1.45 - .725
      const length = rand() * 4 + .7, u = x + cos(a) * length, v = y + sin(a) * length
      stroke(x + .3, y + .25, x, y, u + .3, v + .25, '#ffffed7d', width * .7)
      stroke(x, y, x, y, u, v, '#2a1922ae', width)
      if (width > .26 && rand() < .25) crack(u, v, a + 1.4, 4, width * .55)
      x = u
      y = v
      width *= .91
    }
  }
  for (let i = 0; i < 42; i++) crack(rand() * 128 - 64, rand() * 168 - 80, rand() * 6, 11, .7 * rand() + .22)
  const pixels = c.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (rand() - .5) * 19
    for (let j = 0; j < 3; j++) pixels.data[i + j] += grain
  }
  c.putImageData(pixels, 0, 0)
  c.fillStyle = white
  c.fillRect(109, 109, 19, 19)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// Horizontal sections of the cranium, and a second set for the nasal ridge.
const skull = [
  [-113, 1, 63, 61], [-110, 17, 77, 40], [-103, 31, 84, 14],
  [-94, 42, 87, -11], [-78, 53, 83, -37], [-69, 57, 85, -47],
  [-57, 60, 86, -60], [-43, 63, 85, -79], [-28, 69, 85, -91],
  [-17, 74, 84, -99], [0, 73, 84, -105], [18, 73, 86, -109],
  [45, 75, 84, -108], [64, 73, 77, -102], [89, 64, 63, -87],
  [106, 49, 45, -72], [118, 34, 29, -56], [124, 18, 11, -35], [127, 0, -12, -12]
]
const nose = [[-47, 0, 6], [-43, 8, 6], [-40, 21, 8], [-37, 26, 9], [-32, 27, 9],
  [-23, 23, 8], [-14, 17, 7], [0, 10, 7], [10, 5, 8], [24, 0, 14]]
function relief(x, y) {
  const [, w, f, b] = sample(skull, y), l = abs(x)
  const z = (f + b) / 2 + (f - b) / 2 * max(0, 1 - (x / (w || 1)) ** 2) ** .41
  if (y < -108 || y > 70) return z
  const [, peak, size] = sample(nose, y)
  const depth = peak * fall(l, size) + 11 * fall(l - 12, 5.2) * fall(y + 37, 5)
    + fall(l - 31, 19) * (-15 * fall(y, 12.5) + 6 * fall(y - 18, 7))
    + 9 * fall(l - 46, 15) * fall(y + 21, 11) - 11 * fall(l - 50, 12) * fall(y + 44, 15)
    - 3.5 * fall(l - 17 + (y + 40) * .68, 2.3) * fall(y + 43, 10)
    + 3.2 * fall(l - 4, 2.5) * fall(y + 47, 6) + 3 * fall(l, 20) * fall(y + 94, 11)
    + .54 * sin(.93 * y + x * .017) * fall(y - 41, 14) * fall(l, 30)
  return z + depth * clamp((w - l) / 11)
}

// A shared boundary between the cheeks, black inner mouth, lips and teeth.
// A second position per vertex lets one morph open the entire mandible.
function mask(face, rand) {
  const columns = 96
  function border(q, lower, open) {
    const r = min(1, abs(q) / .76), x = q * 60
    const seam = -50 + 1.5 * q - 19 * open
    const edge = lower ? -69 - 60 * open + (19 + 41 * open) * r ** 2.6
      : -53 + 3 * r ** 2 + 1.8 * fall(abs(x) - 8, 6) - open * (19 * r ** 3 - 4 * (1 - r))
    return lerp(edge + 1.5 * q, seam, clamp((r - .95) * 20))
  }
  function surface(q, lower, d, open) {
    const y0 = border(q, lower, 0), y1 = border(q, lower, open)
    const y = lower ? lerp(y0, -113, d) : lerp(y0, 127, d)
    const rise = lower ? lerp(y1 - y0, -43 * open, d) : (y1 - y0) * max(0, 1 - d * 5) ** 2
    const x = q * sample(skull, y)[1]
    const lip = clamp((.8 - abs(q)) * 9)
    const edge = abs(y - y0)
    const z = relief(x, y) + lip * (4.7 * fall(edge - 2, 3.3) + .39 * sin(x * 2.4) * fall(edge, 6))
    const retreat = lower ? open * (9 + d * 5) : 0
    return [x, y + rise, z - retreat * clamp(1 - abs(q) ** 4)]
  }
  for (const lower of [false, true]) {
    const n = lower ? 20 : 68
    face.grid(columns, n, (u, v) => {
      const q = sin((u - .5) * PI), d = (lower ? 1 - v : v) ** 1.4
      const p = surface(q, lower, d, 0), t = surface(q, lower, d, 1)
      const edge = abs(p[1] - border(q, lower, 0))
      const lipstick = clamp((.82 - abs(q)) * 14) * clamp((6 - edge + rand() * 1.8) / 4)
      const color = new T.Color(white).lerp(new T.Color('#4d2935'), lipstick)
      return [...p, color, 1 - .45 * q ** 6, .5 + p[0] / 256, .5 + p[1] / 256, t]
    })
  }
  // The throat has actual depth. Sides return to the lip so a three-quarter
  // view cannot see through the corners when the jaw is unhinged.
  face.grid(columns, 10, (u, v) => {
    const q = sin((u - .5) * PI)
    function throat(open) {
      const lo = surface(q, true, 0, open), hi = surface(q, false, 0, open)
      const p = lo.map((x, i) => lerp(x, hi[i], v))
      p[2] -= 37 * clamp((.76 - abs(q)) * 6) * sin(PI * v) ** .4
      return p
    }
    return [...throat(0), '#080407', 1, .998, .002, throat(1)]
  })
  for (const lower of [false, true]) for (const s of sides) {
    let x = 0
    for (let i = 0; i < 6; i++) {
      const w = [9.8, 8.3, 7.6, 7.5, 6.7, 5][i] * (lower ? .91 : 1)
      const h = (lower ? 8 : 11.5) + rand() * 2 - i * .65 + (i === 2 ? 3 : 0)
      x += w * .5 + .38
      const q = x / (lower ? 57 : 60) * s
      // Space the incisors by arc length. Without this, teeth on the
      // ascending part of the jaw separate as the mouth stretches.
      function anchor(open) {
        const k = lower ? q * (1 - open * .26 * (abs(q) / .74) ** 1.5) : q
        const p = surface(k, lower, 0, open)
        const a = surface(k - .01, lower, 0, open), b = surface(k + .01, lower, 0, open)
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
        return { p, c: cos(angle), s: sin(angle) }
      }
      const start = anchor(0), end = anchor(1)
      const tilt = rand() * .16 - .08
      const enamel = tone('#dfcda5', .67 + .28 * rand())
      face.grid(10, 6, (u, v, k, j) => {
        const r = [0, .87, 1, .98, .95, .83, 0][j]
        const a = 2 * PI * u, dx = .5 * w * r * Math.sign(sin(a)) * abs(sin(a)) ** .66
        const point = ({ p, c, s }, open) => {
          const dy = (lower ? 1 : -1) * (v * h * (.72 + .39 * open) - 1.2)
          return [
            p[0] + dx * c - dy * s * .57 + tilt * v * h,
            p[1] + dx * s + dy * c,
            p[2] - 6 + 3.2 * r * cos(a) - dx * q * 1.4
          ]
        }
        return [...point(start, 0), enamel, [.15, .29, .54, .79, .94, .92, .78][j] * (1 - i * .115),
          .998, .002, point(end, 1)]
      }, true, true)
      x += w * .5
    }
  }
  // Back of the head. The rear jaw hinges close to the ears.
  for (const lower of [false, true]) {
    face.grid(24, lower ? 20 : 68, (u, v) => {
      const a = u * PI, q = cos(a), d = (lower ? 1 - v : v) ** 1.4
      const y = lerp(border(q < 0 ? -1 : 1, lower, 0), lower ? -113 : 127, d)
      const [, w, f, b] = sample(skull, y)
      const z = (f + b) / 2 - (f - b) / 2 * sin(a)
      const dy = (lower ? lerp(-19, -43, d) : -19 * max(0, 1 - d * 5) ** 2) * (1 - .67 * sin(a))
      return [w * q, y, z, '#817974', 1, .998, .002, [w * q, y + dy, z]]
    })
  }
}

function stare(head, face, rand) {
  const glass = new Batch()
  for (const s of sides) {
    const cx = 31 * s, cy = s > 0 ? .8 : -.4
    const dome = (x, y) => 81 - (x * x + y * y) / 36 - x * s * .24
    for (const dir of sides) {
      const line = [], wet = []
      for (let j = 0; j <= 19; j++) {
        const u = j / 19, dx = (u - .5) * 36
        const dy = sin(PI * u) ** .69 * (dir > 0 ? 11.8 : -9.6) + s * dx * .05
        const z = dome(dx, dy)
        line.push([cx + dx, cy + dy, z, .17 + sin(PI * u)])
        wet.push([cx + dx, cy + dy - .38, z + 1.3, sin(PI * u)])
      }
      face.cord(line, 1.62, dir > 0 ? socket : '#463034', 6, 22)
      if (dir < 0) face.cord(wet, .26, '#bc9894', 4, 18)
    }
    glass.grid(42, 24, (u, v) => {
      const dx = (u - .5) * 36
      const dy = sin(PI * u) ** .69 * lerp(-9.6, 11.8, v) + s * dx * .05
      const d = Math.hypot(dx, dy)
      const gain = max(.035, 1 - d * d / 260) * (.98 - v * .44)
      return [cx + dx, cy + dy, dome(dx, dy), '#c8b392', gain]
    })
    // An opaque ring of pale fibres around a stationary, ink-black pupil.
    glass.grid(84, 8, (u, v, i, j) => {
      const a = 2 * PI * u, r = [0, 2, 2.47, 2.75, 4, 5.4, 6.4, 7, 7.4][j]
      const dx = r * sin(a) - s * 1.3, dy = r * cos(a) + .34
      const iris = ['#020104', '#020204', '#19100d', '#e4dccc', '#e6e6ce', '#95a39e', '#353234', '#18171a', '#322a28']
      return [cx + dx, cy + dy, dome(dx, dy) + .19 + (1 - v) * .6, iris[j], .58 + rand() * .68]
    }, true)
    glass.gem(cx - 2.8, cy + 2.1, dome(-2.8, 2.1) + .68, .95, .68, .48, '#fff9e9')
    glass.gem(cx + 2.6, cy - 2.4, dome(2.6, -2.4) + .7, .41, .34, .29, '#fffffa')
    const nx = s * 10
    face.gem(nx, -40.1, relief(nx, -40.1) + .6, 4.1, 1.82, 1.88, '#180d13', 12, 5, s * .22)
    face.gem(s * 73, -12, 1, 13, 29, 10, '#958077', 12, 7, -s * .25)
    face.gem(s * 78, -11, 8, 7, 19, 4, '#483137', 12, 7, -s * .25)
  }
  // Illuminate the iris independently of the dark sockets, even when the
  // visitor has stepped out of the flashlight beam.
  const mat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 84, specular: 0x363637, side: T.DoubleSide })
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight += diffuseColor.rgb * vec3(.36, .40, .42);\n#include <opaque_fragment>')
  }
  glass.mesh(head, mat)
}

function hair(head, rand) {
  const locks = new Batch()
  locks.grid(52, 13, (u, v) => {
    const a = u * 2 * PI
    const b = v * (1.54 - .89 * cos(a) + .045 * sin(11 * a))
    return [81 * sin(a) * sin(b), 12 + 123 * cos(b), -16 + 108 * cos(a) * sin(b),
      '#201d20', .7 + .28 * sin(31 * a)]
  }, true)
  for (const s of sides) {
    // Strands swept back from a receding part, falling loose over one eye.
    for (let i = 0; i < 72; i++) {
      const f = i / 71, a = .1 + 2.99 * f
      const x = s * sin(a), z = cos(a)
      const w = i % 3 || i < 6 ? .39 + rand() * .78 : 3.4 + rand() * 4.6
      const reach = 52 + rand() * 125, k = rand() * 7
      const hue = i % 13 === 0 && w < 2 ? '#554e49' : i % 5 ? '#191619' : '#2c2529'
      const points = [
        [20 + x * 18, 128 + rand() * 5, -5 + z * 32, .32],
        [x * 65, 101 + k, z * 64 - 6],
        [x * 81, 54 + k, z * 91 - 13],
        [x * 83, 4, z * 94 - 12],
        [x * 93 + k, -reach * .54, z * 98 - 22 + k, .77],
        [x * 99 - s * k, -reach, z * 89 - 1 + k, .04]
      ]
      if (f < .32) {
        const wisp = s < 0 && i < 9
        points[2][0] = s * (44 + f * 98 + k)
        points[2][2] = 90 - f * 130
        points[3][0] = s * (wisp ? 46 + k : 63 + f * 52 + k)
        points[3][2] = wisp ? 83 - k : 63 - f * 98
        points[4][0] = s * (wisp ? 56 + k : 71 + f * 28 + k)
        points[4][2] = 85 - f * 132
        points[5][0] = s * (wisp ? 55 - k : 65 + f * 60)
        points[5][2] = 84 - f * 121
      }
      locks.cord(points, w, hue, w > 2 ? 5 : 3, f < .34 ? 21 : 11)
    }
    for (let i = 0; i < 22; i++) {
      const k = rand() * 16, a = (s === 1 ? 42 : 29) + k
      const strand = [
        [17 + k, 124 + rand() * 8, 17, .68], [s * (a - 16), 94, 69 + rand() * 7],
        [s * a, 42, 87 - .3 * k], [s * (a + 14), 13, 85 - .56 * k],
        [s * (a + 13), -27, 83 - k], [s * (a + 20 + k * .6), -74, 78 - k],
        [s * (a + k), -98 - rand() * 93, 68 + rand() * 31, .02]
      ]
      locks.cord(strand, .25 + .53 * rand(), i % 4 ? '#181419' : '#4c413c', 3, 19)
    }
  }
  locks.mesh(head, new T.MeshPhongMaterial({ vertexColors: true, specular: 0x131218, shininess: 22, side: T.DoubleSide }))
}

export function makeFace(head) {
  const rand = random(4589), face = new Batch()
  mask(face, rand)
  stare(head, face, rand)
  hair(head, rand)
  const mat = new T.MeshPhongMaterial({
    map: greasepaint(rand), vertexColors: true, side: T.DoubleSide, specular: 0x070608, shininess: 23
  })
  const mesh = face.mesh(head, mat)
  return amount => { mesh.morphTargetInfluences[0] = amount }
}
