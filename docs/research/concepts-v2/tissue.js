// Divided cells: soft bricks that share their walls.
import { TAU, at, centre, outlineOf, soften, split } from './geometry.js'
import { glass, halo, rgba, stroke } from './paint.js'

const soft = (v) => {
  const t = Math.min(1, Math.max(0, v))
  return t * t * (3 - 2 * t)
}
const box = (w, h, n) => (z) => ((Math.abs(Math.cos(z)) / w) ** n + (Math.abs(Math.sin(z)) / h) ** n) ** (-1 / n)
const lerp = (a, b, t) => a + (b - a) * t

/** Where the cells are for 1, 2 and 4, and the outline of all of them. */
const LAYOUTS = {
  brick: [
    { w: 0.74, h: 0.68, n: 2.3, sites: [[0, 0], [0, 0], [0, 0], [0, 0]] },
    { w: 1.02, h: 0.62, n: 3.6, sites: [[-0.5, 0], [-0.5, 0], [0.5, 0.02], [0.5, 0.02]] },
    { w: 1.02, h: 0.88, n: 4.2, sites: [[-0.44, -0.43], [-0.58, 0.45], [0.58, -0.45], [0.44, 0.43]] },
  ],
  embryo: [
    { w: 0.8, h: 0.8, n: 2, sites: [[0, 0], [0, 0], [0, 0], [0, 0]] },
    { w: 0.84, h: 0.8, n: 2.1, sites: [[-0.4, 0], [-0.4, 0], [0.4, 0], [0.4, 0]] },
    { w: 0.88, h: 0.88, n: 2.2, sites: [[-0.42, -0.32], [-0.32, 0.42], [0.32, -0.42], [0.42, 0.32]] },
  ],
  thread: [
    { w: 0.62, h: 0.52, n: 2.8, sites: [[0, 0], [0, 0], [0, 0], [0, 0]] },
    { w: 0.86, h: 0.46, n: 4, sites: [[-0.42, 0], [-0.42, 0], [0.42, 0], [0.42, 0]] },
    { w: 1.36, h: 0.38, n: 6, sites: [[-1.0, 0], [-0.34, 0], [0.34, 0], [1.0, 0]] },
  ],
}

/** `stage`: from 0 (one cell) over 1 (two) to 2 (four). */
export function drawTissue(c, layout, look, stage, colour, organelles, t, guest = null) {
  const list = LAYOUTS[layout]
  const i = Math.min(1, Math.floor(stage))
  const part = soft(stage - i)
  const [a, b] = [list[i], list[i + 1]]
  const [w, h, n] = ['w', 'h', 'n'].map((k) => lerp(a[k], b[k], part))
  const wave = (z) => 1 + 0.012 * Math.sin(3 * z + t * 0.8) + 0.01 * Math.sin(5 * z - t * 0.6)
  const edge = box(w, h, n)
  const outline = outlineOf((z) => edge(z) * wave(z), 200)
  // Cells that are not parted yet share one site.
  const pairs = i === 0 ? [[0, 1], [2, 3]] : [[0], [1], [2], [3]]
  const isWhole = i === 0 && part < 0.02
  const groups = isWhole ? [[0, 1, 2, 3]] : i === 1 && part < 0.02 ? [[0, 1], [2, 3]] : pairs
  const site = (k) => {
    const [x, y] = a.sites[k]
    const [u, v] = b.sites[k]
    // The new cells need a little distance at once, so the wall stands in the right place.
    const early = Math.max(part, 0.08)
    return { x: lerp(x, u, early) + 0.008 * Math.sin(t * 0.7 + k * 2), y: lerp(y, v, early) + 0.008 * Math.cos(t * 0.6 + k) }
  }
  const sites = groups.map((g) => site(g[0]))
  const parted = groups.length === 1 ? 0 : 1
  const wall = i === 0 ? soft(part / 0.7) : 1
  const parts = groups.length === 1 ? [outline] : split(outline, sites, 0.02 * (i === 1 ? 1 : wall))

  halo(c, 0, 0, 1.36, colour, 0.22)
  if (layout === 'embryo') {
    // The clear shell of an embryo.
    const shell = outlineOf((z) => edge(z) * wave(z) + 0.1, 120)
    glass(c, shell, 0, 0, 1.1, colour, { fill: 0.28, line: 0.01, edge: 0.45 })
  }
  if (look === 'cilia') hairs(c, outline, colour, t)
  const alpha = parted ? 0.25 + 0.75 * wall : 1
  const own = colour
  parts.forEach((raw, k) => {
    const colour = guest && groups.length === 4 && k === 3 ? guest : own
    const round = layout === 'brick' ? 0.085 : 0.075
    const points = soften(raw, groups.length === 1 ? 0.05 : round * (i === 1 && part < 1 ? 1 : lerp(0.5, 1, wall)), 110)
    const m = centre(points)
    const size = Math.sqrt(m.area / Math.PI)
    c.save()
    c.globalAlpha = 1
    glass(c, points, m.x, m.y, size * 1.15, colour, { line: 0.013, edge: 0.92 * alpha })
    membrane(c, points, m, look, colour)
    inside(c, m, size, points, organelles, t + k * 3)
    light(c, points, m)
    c.restore()
  })
}

function membrane(c, points, m, look, colour) {
  const near = points.map(([x, y]) => [m.x + (x - m.x) * 0.93, m.y + (y - m.y) * 0.93])
  stroke(c, near, rgba(colour, 0.32), 0.007)
  if (look === 'skin' || look === 'cilia') {
    const half = points.map(([x, y]) => [m.x + (x - m.x) * 0.965, m.y + (y - m.y) * 0.965])
    c.fillStyle = 'rgba(235,250,255,.6)'
    half.forEach(([x, y], i) => {
      if (i % 2) return
      c.beginPath()
      c.arc(x, y, 0.0085, 0, TAU)
      c.fill()
    })
  }
  if (look === 'layers')
    for (const s of [0.8, 0.66])
      stroke(c, points.map(([x, y]) => [m.x + (x - m.x) * s, m.y + (y - m.y) * s]), rgba(colour, 0.22), 0.006)
}

function hairs(c, outline, colour, t) {
  outline.forEach(([x, y], i) => {
    if (i % 3) return
    const a = Math.atan2(y, x) + Math.sin(t * 2 + i * 0.3) * 0.25
    const [dx, dy] = at(a, 0.1)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + dx * 0.6, y + dy * 0.6, x + dx, y + dy)
    c.strokeStyle = rgba(colour, 0.55)
    c.lineWidth = 0.009
    c.stroke()
  })
}

function inside(c, m, size, points, organelles, t) {
  let [wide, high] = [0, 0]
  for (const [x, y] of points) [wide, high] = [Math.max(wide, Math.abs(x - m.x)), Math.max(high, Math.abs(y - m.y))]
  // Golden dust.
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4
    const r = Math.sqrt((i + 0.5) / 14) * 0.78
    c.fillStyle = `rgba(255,226,168,${0.2 + 0.3 * Math.abs(Math.sin(t * 0.7 + i))})`
    c.beginPath()
    c.arc(m.x + Math.cos(a) * r * wide, m.y + Math.sin(a) * r * high, 0.006 + (i % 3) * 0.003, 0, TAU)
    c.fill()
  }
  halo(c, m.x, m.y, size * 0.6, '#FFE2A8', 0.28)
  organelles.forEach((image, i) => {
    const a = (i / 3) * TAU - 1.2 + Math.sin(t * 0.2) * 0.15
    const x = m.x + Math.cos(a) * wide * 0.45
    const y = m.y + Math.sin(a) * high * 0.45
    const r = size * 0.62
    c.save()
    c.translate(x, y)
    c.rotate(Math.sin(t * 0.4 + i * 2) * 0.12)
    c.drawImage(image, -r, -r, r * 2, r * 2)
    c.restore()
  })
}

export function light(c, points, m, alpha = 0.55, share = 0.88) {
  const n = points.length
  // The part of the edge that looks to the top left.
  let best = 0
  let most = -Infinity
  points.forEach(([x, y], i) => {
    const v = -(x - m.x) - (y - m.y) * 1.2
    if (v > most) [most, best] = [v, i]
  })
  const half = Math.round(n * 0.07)
  const arc = Array.from({ length: half * 2 + 1 }, (_, k) => {
    const [x, y] = points[(best - half + k + n) % n]
    return [m.x + (x - m.x) * share, m.y + (y - m.y) * share]
  })
  c.lineCap = 'round'
  stroke(c, arc, `rgba(255,255,255,${alpha})`, 0.02, true)
}
