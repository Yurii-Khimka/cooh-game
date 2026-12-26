import type { Random } from '../rules/random'

/** Shapes that press against each other like cells under a microscope. */
export type Point = readonly [x: number, y: number]
export type Edge = (angle: number) => number
export interface Spot {
  x: number
  y: number
}
/** The middle of one part. A heavier one gets more room. */
export interface Site extends Spot {
  weight: number
}

export const FULL = Math.PI * 2

export const place = (angle: number, distance: number): Point => [
  Math.cos(angle) * distance,
  Math.sin(angle) * distance,
]

export const outlineOf = (edge: Edge, count = 160): Point[] =>
  Array.from({ length: count }, (_, i) => place((i / count) * FULL, edge((i / count) * FULL)))

/** Calls `use` with every point and the next one. */
function eachSide(points: readonly Point[], use: (from: Point, to: Point) => void): void {
  let from = points.at(-1)
  for (const to of points) {
    if (from) use(from, to)
    from = to
  }
}

/** Keeps the part of a polygon where nx·x + ny·y is not more than `limit`. */
function clip(points: readonly Point[], nx: number, ny: number, limit: number): Point[] {
  const kept: Point[] = []
  eachSide(points, (a, b) => {
    const da = nx * a[0] + ny * a[1] - limit
    const db = nx * b[0] + ny * b[1] - limit
    if (da <= 0) kept.push(a)
    if (da <= 0 === db <= 0) return
    const part = da / (da - db)
    kept.push([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part])
  })
  return kept
}

/** Every site gets its part of the outline; `gap` stays free between neighbours. */
export function split(outline: readonly Point[], sites: readonly Site[], gap: number): Point[][] {
  return sites.map((site) => {
    let part = [...outline]
    for (const other of sites) {
      if (other === site || part.length === 0) continue
      const [dx, dy] = [other.x - site.x, other.y - site.y]
      const far = Math.hypot(dx, dy) || 1e-6
      const squares = other.x ** 2 + other.y ** 2 - site.x ** 2 - site.y ** 2
      const middle = (squares + site.weight - other.weight) / (2 * far)
      part = clip(part, dx / far, dy / far, middle - gap / 2)
    }
    return part
  })
}

/** Makes corners round: evenly spaced points, and each one moves to the middle of its neighbours. */
export function soften(points: readonly Point[], round: number, count: number): Point[] {
  if (points.length < 3) return []
  const sides: { from: Point; to: Point; start: number; long: number }[] = []
  let whole = 0
  eachSide(points, (from, to) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1])
    sides.push({ from, to, start: whole, long })
    whole += long
  })
  let side = 0
  const even: [number, number][] = []
  for (let i = 0; i < count; i++) {
    const goal = (i / count) * whole
    while (side < sides.length - 1 && (sides[side + 1]?.start ?? whole) <= goal) side += 1
    const here = sides[side]
    if (!here) continue
    const part = here.long ? (goal - here.start) / here.long : 0
    even.push([
      here.from[0] + (here.to[0] - here.from[0]) * part,
      here.from[1] + (here.to[1] - here.from[1]) * part,
    ])
  }
  const reach = Math.max(1, Math.min(Math.floor(count / 5), Math.round((round / whole) * count)))
  return average(average(even, reach), reach)
}

function average(points: readonly Point[], reach: number): Point[] {
  const count = points.length
  return points.map((_, i) => {
    let [x, y] = [0, 0]
    for (let step = -reach; step <= reach; step++) {
      const point = points[(i + step + count) % count]
      x += point?.[0] ?? 0
      y += point?.[1] ?? 0
    }
    return [x / (2 * reach + 1), y / (2 * reach + 1)]
  })
}

/** The middle of a polygon, and the radius of a circle of the same size. */
export function middleOf(points: readonly Point[]): Spot & { radius: number } {
  let [x, y, area] = [0, 0, 0]
  eachSide(points, (a, b) => {
    const cross = a[0] * b[1] - b[0] * a[1]
    area += cross
    x += (a[0] + b[0]) * cross
    y += (a[1] + b[1]) * cross
  })
  if (Math.abs(area) < 1e-9) return { x: 0, y: 0, radius: 0 }
  return { x: x / (3 * area), y: y / (3 * area), radius: Math.sqrt(Math.abs(area / 2) / Math.PI) }
}

const MOTHERS = 4
const MOTHER = { distance: 0.23, turn: 0.6, weight: 0.045 }

/** Middles of cells that fill the outline evenly. The first four are the mothers: bigger, in the middle. */
export function settle(outline: readonly Point[], count: number, random: Random): Site[] {
  const middle = middleOf(outline)
  const homes = Array.from({ length: MOTHERS }, (_, i) =>
    place((i / MOTHERS) * FULL + MOTHER.turn, MOTHER.distance),
  )
  const anywhere = (): Point => place(random() * FULL, 0.35 + random() * 0.45)
  const sites = Array.from({ length: count }, (_, i): Site => {
    const [x, y] = homes[i] ?? anywhere()
    return { x: middle.x + x, y: middle.y + y, weight: i < MOTHERS ? MOTHER.weight : 0 }
  })
  for (let round = 0; round < 40; round++) {
    const parts = split(outline, sites, 0)
    sites.forEach((site, i) => {
      const part = parts[i] ?? []
      const home = homes[i]
      const [x, y] = anywhere()
      const own = part.length < 3 ? { x: middle.x + x, y: middle.y + y } : middleOf(part)
      site.x = home ? (own.x + middle.x + home[0]) / 2 : own.x
      site.y = home ? (own.y + middle.y + home[1]) / 2 : own.y
    })
  }
  return sites
}

export const soft = (value: number): number => {
  const part = Math.min(1, Math.max(0, value))
  return part * part * (3 - 2 * part)
}
