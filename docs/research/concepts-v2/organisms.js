// New organisms: soft, round, made of real cells. No eyes, no spikes.
import { TAU, at, centre, outlineOf, settle, soften, split } from './geometry.js'
import { ball, glass, halo, mix, rgba, stroke } from './paint.js'
import { light } from './tissue.js'

const luck = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let m = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  m = (m + Math.imul(m ^ (m >>> 7), 61 | m)) ^ m
  return ((m ^ (m >>> 14)) >>> 0) / 4294967296
}

/** Round balls that melt into one body. Seen from the middle. */
const puffs = (list, soft = 9) => (z) => {
  let sum = 0
  for (const [x, y, r] of list) {
    const a = Math.atan2(y, x)
    const d = Math.hypot(x, y)
    const inside = r * r - (d * Math.sin(z - a)) ** 2
    if (inside <= 0) continue
    const far = d * Math.cos(z - a) + Math.sqrt(inside)
    if (far > 0) sum += Math.exp(soft * far) * Math.min(1, (inside / (r * r)) * 3)
  }
  return Math.log(sum + 1) / soft
}
const ring = (n, d, r, turn = 0) => Array.from({ length: n }, (_, i) => [...at((i / n) * TAU + turn, d), r])

export const MOSAIC = [
  { name: 'Квасолинка', cells: 26, edge: (z) => 0.86 * (1 + 0.1 * Math.cos(2 * z) - 0.22 * Math.exp(-(((z - 4.71) / 0.55) ** 2))) },
  { name: 'Квітка', cells: 31, edge: puffs([[0, 0, 0.55], ...ring(5, 0.56, 0.36, -Math.PI / 2)]) },
  { name: 'Хмаринка', cells: 28, edge: puffs([[0, 0.1, 0.6], [-0.52, 0.16, 0.4], [0.52, 0.18, 0.4], [-0.2, -0.36, 0.42], [0.32, -0.28, 0.38]]) },
  { name: 'Грибочок', cells: 27, edge: puffs([[0, -0.2, 0.62], [-0.42, -0.12, 0.44], [0.42, -0.12, 0.44], [0, 0.42, 0.34], [0, 0.58, 0.3]]) },
  { name: 'Крапелька', cells: 24, edge: (z) => 0.78 * (1 + 0.36 * Math.exp(-(((z - 4.712) / 0.42) ** 2)) + 0.05 * Math.sin(z)) },
  { name: 'Конюшина', cells: 30, edge: puffs([[0, 0, 0.42], ...ring(4, 0.48, 0.42, Math.PI / 4)]) },
]

export function makeMosaic(index, seed) {
  const { cells, edge } = MOSAIC[index]
  const random = luck(seed)
  const still = outlineOf(edge, 140)
  const sites = settle(still, cells, 4, 0.045, random).map((s) => ({ ...s, tint: random(), p: random() * TAU }))
  return { edge, sites }
}

export function drawMosaic(c, { edge, sites }, { main, deep }, t) {
  const live = (z) => edge(z) * (1 + 0.014 * Math.sin(3 * z + t * 0.8) + 0.012 * Math.sin(2 * z - t * 0.6))
  const outline = outlineOf(live, 140)
  halo(c, 0, 0, 1.3, main, 0.26)
  // The clear jelly that holds everything together.
  const skin = outlineOf((z) => live(z) + 0.085, 120)
  glass(c, skin, 0, 0, 1, main, { fill: 0.5, line: 0.011, edge: 0.75 })
  const moved = sites.map((s, i) => ({ ...s, x: s.x + 0.012 * Math.sin(t * 0.7 + s.p), y: s.y + 0.012 * Math.cos(t * 0.6 + s.p), i }))
  split(outline, moved, 0.016).forEach((raw, i) => {
    const mother = i < 4
    const points = soften(raw, mother ? 0.06 : 0.04, 56)
    if (points.length < 3) return
    const m = centre(points)
    const size = Math.sqrt(m.area / Math.PI)
    const colour = mother ? mix('#FFD39A', main, 0.12) : mix(main, deep, sites[i].tint * 0.8)
    glass(c, points, m.x, m.y, size * 1.2, colour, { fill: mother ? 1.5 : 1.45, line: 0.009, edge: 0.85 })
    const shine = 0.85 + 0.15 * Math.sin(t * 0.9 + sites[i].p)
    if (mother) halo(c, m.x, m.y, size * 1.3, '#FFE2A8', 0.4 * shine)
    ball(c, m.x, m.y, size * (mother ? 0.36 : 0.27) * shine, mother ? '#FFD58F' : mix(colour, '#FFFFFF', 0.3), mother ? 1 : 0.7)
  })
  light(c, skin, { x: 0, y: 0 }, 0.7, 0.965)
}

// ---- Living balls: a see-through ball of small cells with four young ones inside.
const golden = Math.PI * (3 - Math.sqrt(5))
const sphere = (n) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2
    const r = Math.sqrt(1 - y * y)
    return [Math.cos(i * golden) * r, y, Math.sin(i * golden) * r]
  })
export const BALLS = [
  { name: 'Куля життя', points: sphere(110).map((p) => p.map((v) => v * 0.9)), inside: ring(4, 0.36, 0.2, 0.5) },
  { name: 'Грушка', points: sphere(110).map(([x, y, z]) => { const k = 0.66 + 0.2 * y - 0.05 * y * y; return [x * k * 1.05, y * 0.98, z * k * 1.05] }), inside: [[0, -0.42, 0.15], [-0.27, 0.16, 0.2], [0.27, 0.2, 0.2], [0, 0.56, 0.2]] },
  { name: 'Гарбузик', points: sphere(130).map(([x, y, z]) => { const k = 0.95 * (1 + 0.09 * Math.cos(6 * Math.atan2(z, x))); return [x * k, y * 0.74, z * k] }), inside: ring(4, 0.38, 0.19, 0.8).map(([x, y, r]) => [x * 1.15, y * 0.75, r]) },
  { name: 'Бублик', points: Array.from({ length: 150 }, (_, i) => { const u = (i / 150) * TAU * 1; const v = i * golden; const r = 0.62 + 0.3 * Math.cos(v); return [Math.cos(u) * r, 0.3 * Math.sin(v), Math.sin(u) * r] }), inside: [], tilt: 0.95 },
]
for (const shape of BALLS) {
  // Neighbours hold hands with a thin thread.
  shape.links = []
  shape.points.forEach((p, i) => {
    shape.points
      .map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), j])
      .sort((a, b) => a[0] - b[0])
      .slice(1, 6)
      .forEach(([, j]) => j > i && shape.links.push([i, j]))
  })
}

export function drawBall(c, { points, links, inside, tilt = 0.35 }, { main, deep }, t) {
  const [cy, sy] = [Math.cos(t * 0.22), Math.sin(t * 0.22)]
  const [cx, sx] = [Math.cos(tilt), Math.sin(tilt)]
  const breath = 1 + 0.015 * Math.sin(t * 0.9)
  const seen = points.map(([x, y, z]) => {
    const X = (x * cy + z * sy) * breath
    const Z = (-x * sy + z * cy) * breath
    return [X, y * breath * cx - Z * sx, y * breath * sx + Z * cx]
  })
  halo(c, 0, 0, 1.3, main, 0.26)
  const cell = (i, front) => {
    const [x, y, z] = seen[i]
    if (z > 0 !== front) return
    const near = (z + 1) / 2
    if (!inside.length && i % 37 === 1 && i < 148) {
      halo(c, x, y, 0.26, '#FFE2A8', 0.4 * near)
      return ball(c, x, y, 0.085 + 0.03 * near, '#FFD39A', 0.4 + 0.6 * near)
    }
    ball(c, x, y, 0.034 + 0.04 * near, mix(deep, main, near), 0.25 + 0.75 * near)
  }
  const thread = ([i, j], front) => {
    const z = (seen[i][2] + seen[j][2]) / 2
    if (z > 0 !== front) return
    c.beginPath()
    c.moveTo(seen[i][0], seen[i][1])
    c.lineTo(seen[j][0], seen[j][1])
    c.strokeStyle = rgba(main, 0.08 + 0.2 * Math.max(0, z + 0.4))
    c.lineWidth = 0.008
    c.stroke()
  }
  links.forEach((l) => thread(l, false))
  points.forEach((_, i) => cell(i, false))
  inside.forEach(([x, y, r], i) => {
    const X = x + 0.03 * Math.sin(t * 0.5 + i * 2)
    const Y = y + 0.03 * Math.cos(t * 0.45 + i)
    halo(c, X, Y, r * 2, '#FFE2A8', 0.28)
    const round = outlineOf((z) => r * (1 + 0.03 * Math.sin(3 * z + t + i)), 50).map(([u, v]) => [u + X, v + Y])
    const colour = mix('#FFD39A', main, 0.15)
    glass(c, round, X, Y, r, colour, { fill: 1.3, line: 0.01 })
    for (let k = 0; k < 9; k++) {
      const [u, v] = k < 6 ? at((k / 6) * TAU + t * 0.2 + i, r * 0.62) : at((k / 3) * TAU + i, r * 0.24)
      ball(c, X + u, Y + v, r * 0.17, '#FFD9A0', 0.8)
    }
  })
  // One clear skin around the ball.
  if (inside.length) {
    let far = 0
    for (const p of seen) far = Math.max(far, Math.hypot(p[0], p[1]))
    halo(c, -far * 0.4, -far * 0.45, far * 0.8, '#FFFFFF', 0.13)
  }
  links.forEach((l) => thread(l, true))
  points.forEach((_, i) => cell(i, true))
}

// ---- Jelly: a clear body, and in it the four cells of the player.
export const JELLY = [
  { name: 'Медузка', cells: [0, -0.24, 0.44], edge: (z) => puffs([[0, -0.2, 0.68], [-0.32, -0.02, 0.5], [0.32, -0.02, 0.5]])(z) },
  { name: 'Кульбабка', cells: [0, 0, 0.42], edge: () => 0.6 },
  { name: 'Туфелька', cells: [0, 0, 0.42], edge: (z) => ((Math.abs(Math.cos(z)) / 0.98) ** 2.3 + (Math.abs(Math.sin(z)) / 0.56) ** 2.3) ** (-1 / 2.3) * (1 + 0.05 * Math.sin(2 * z + 0.6)) },
  { name: 'Зірочка-пухнастик', cells: [0, 0, 0.4], edge: puffs([[0, 0, 0.6], ...ring(5, 0.6, 0.31, -Math.PI / 2)], 7) },
]

export function drawJelly(c, index, { main, deep }, t) {
  const { edge, cells } = JELLY[index]
  const live = (z) => edge(z) * (1 + 0.015 * Math.sin(3 * z + t * 0.8) + 0.02 * Math.sin(2 * z + t * 1.1))
  const body = outlineOf(live, 150)
  halo(c, 0, 0, 1.3, main, 0.26)
  if (index === 0) ribbons(c, main, deep, t)
  if (index === 1) crown(c, main, deep, t)
  if (index === 2) hairs(c, body, main, t)
  glass(c, body, 0, 0, 0.95, main, { fill: 0.95, line: 0.014 })
  // Small light cells under the skin.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU
    const r = live(a) - 0.085
    const [x, y] = at(a, r)
    ball(c, x, y, 0.026 + 0.012 * Math.sin(i * 2.1), mix(main, '#FFFFFF', 0.35), 0.75)
  }
  const [mx, my, size] = cells
  halo(c, mx, my, size * 1.9, '#FFE2A8', 0.35)
  const round = outlineOf((z) => size * (1 + 0.02 * Math.sin(2 * z + t)), 90)
  const sites = [[-0.42, -0.32], [-0.32, 0.42], [0.32, -0.42], [0.42, 0.32]].map(([x, y], i) => ({ x: x * size + 0.008 * Math.sin(t + i), y: y * size }))
  split(round, sites, 0.016).forEach((raw, i) => {
    const points = soften(raw, 0.05, 60).map(([x, y]) => [x + mx, y + my])
    const m = centre(points)
    const r = Math.sqrt(m.area / Math.PI)
    const colour = i % 3 ? mix(main, '#FFFFFF', 0.15) : mix('#FFD39A', main, 0.15)
    glass(c, points, m.x, m.y, r * 1.2, colour, { fill: 1.5, line: 0.011 })
    ball(c, m.x, m.y, r * 0.38, '#FFD58F')
    for (let k = 0; k < 3; k++) {
      const [u, v] = at((k / 3) * TAU + i + t * 0.15, r * 0.64)
      ball(c, m.x + u, m.y + v, r * 0.13, mix(colour, '#FFFFFF', 0.4), 0.85)
    }
  })
  light(c, body, { x: 0, y: 0 }, 0.7, 0.95)
}

function ribbons(c, main, deep, t) {
  c.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.21
    const long = i % 2 ? 0.62 : 0.8
    const points = Array.from({ length: 22 }, (_, k) => {
      const u = k / 21
      return [x * (1 + u * 0.25) + Math.sin(u * 5 - t * 1.3 + i) * 0.07 * u, 0.32 + u * long]
    })
    stroke(c, points, rgba(i % 2 ? deep : main, 0.3), 0.1, true)
    stroke(c, points, rgba(main, 0.65), 0.02, true)
    const [ex, ey] = points[21]
    ball(c, ex, ey, 0.045, i % 2 ? '#FFD9A0' : main)
  }
}

function crown(c, main, deep, t) {
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU + Math.sin(t * 0.8 + i * 0.7) * 0.05
    const far = 0.9 + 0.07 * Math.sin(i * 2.3) + 0.015 * Math.sin(t + i)
    const [x, y] = at(a, 0.58)
    const [u, v] = at(a + 0.03 * Math.sin(t + i), far)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = rgba(main, 0.5)
    c.lineWidth = 0.014
    c.stroke()
    ball(c, u, v, 0.052 + 0.012 * Math.sin(i * 1.7), i % 3 ? mix(main, deep, 0.3) : '#FFD9A0')
  }
}

function hairs(c, body, main, t) {
  c.lineCap = 'round'
  body.forEach(([x, y], i) => {
    if (i % 3) return
    const a = Math.atan2(y, x) + 0.35 * Math.sin(t * 2.2 - i * 0.25)
    const [u, v] = at(a, 0.12)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + u * 0.7, y + v * 0.7, x + u, y + v)
    c.strokeStyle = rgba(main, 0.6)
    c.lineWidth = 0.013
    c.stroke()
  })
}
