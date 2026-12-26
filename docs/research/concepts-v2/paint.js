import { TAU } from './geometry.js'

export const KINDS = [
  { id: 'mitochondrion', name: 'Мітохондрія', main: '#8FE3F0', deep: '#4FB9DE' },
  { id: 'vacuole', name: 'Вакуоля', main: '#F2B880', deep: '#F08F6A' },
  { id: 'ribosome', name: 'Рибосома', main: '#B8A6F5', deep: '#8E7BEA' },
  { id: 'chloroplast', name: 'Хлоропласт', main: '#9BE0B0', deep: '#4DBE93' },
]
export const rgba = (h, a) => {
  const n = parseInt(h.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
}
export const mix = (a, b, t) => {
  const c = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return '#' + [0, 1, 2].map((i) => Math.round(c(a, i) * (1 - t) + c(b, i) * t).toString(16).padStart(2, '0')).join('')
}

export function path(c, points) {
  c.beginPath()
  points.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
  c.closePath()
}

export function halo(c, x, y, r, colour, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, rgba(colour, alpha))
  g.addColorStop(1, rgba(colour, 0))
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

export function ball(c, x, y, r, colour, alpha = 1) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r)
  g.addColorStop(0, `rgba(255,255,255,${0.9 * alpha})`)
  g.addColorStop(0.45, rgba(colour, 0.85 * alpha))
  g.addColorStop(1, rgba(colour, 0.45 * alpha))
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

/** A soft glass body: light from the top left, a bright edge. `size`: about its radius. */
export function glass(c, points, x, y, size, colour, { fill = 1, line = 0.012, edge = 0.9 } = {}) {
  if (points.length < 3) return
  const g = c.createRadialGradient(x - size * 0.4, y - size * 0.5, size * 0.05, x, y, size * 1.25)
  g.addColorStop(0, `rgba(255,255,255,${0.42 * fill})`)
  g.addColorStop(0.35, rgba(colour, 0.4 * fill))
  g.addColorStop(1, rgba(colour, 0.2 * fill))
  path(c, points)
  c.fillStyle = g
  c.fill()
  if (!line) return
  c.strokeStyle = rgba(colour, edge)
  c.lineWidth = line
  c.stroke()
}

export function stroke(c, points, colour, width, open = false) {
  c.beginPath()
  points.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
  if (!open) c.closePath()
  c.strokeStyle = colour
  c.lineWidth = width
  c.stroke()
}
