import type { Texture } from 'pixi.js'
import type { OrganismForm } from '../rules/organismForm'
import { createRandom } from '../rules/random'
import { drawTexture, withAlpha } from './bubble'
import type { Colours } from './creatureColours'
import { theme } from './theme'

type Point = readonly [x: number, y: number]
/** How far the edge of a body of radius 1 is at an angle. */
type Edge = (angle: number) => number

const FULL = Math.PI * 2
const CORES = 4
/** The texture is drawn for this radius and then scaled a little. */
export const ORGANISM_PICTURE_RADIUS = 170
/** Threads and the glow reach this many radii. */
export const ORGANISM_REACH = 1.75

/** Everything is drawn for a body of radius 1. */
interface Brush {
  ctx: CanvasRenderingContext2D
  form: OrganismForm
  main: string
  second: string
}

export interface OrganismPicture {
  texture: Texture
  /** Where the four cells shine, for a body of radius 1. */
  cores: readonly Point[]
}

/** The body without its cores: they move by themselves. The caller owns the texture. */
export function drawOrganism(form: OrganismForm, [main, second]: Colours): OrganismPicture {
  const r = ORGANISM_PICTURE_RADIUS
  const half = Math.ceil(r * ORGANISM_REACH)
  let cores: readonly Point[] = []
  const texture = drawTexture(half * 2, half * 2, 2, (ctx) => {
    ctx.translate(half, half)
    // A form with long threads has a smaller body, so all of it has room.
    const size = r * (form.threads.count > 0 && isRound(form) ? 0.82 : 1)
    ctx.scale(size, size)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const brush: Brush = { ctx, form, main, second }
    paintHalo(ctx, 0, 0, 1, main, 0.26)
    paintHalo(ctx, 0, 0, 0.6, main, 0.2)
    cores = PAINTERS[form.family](brush).map(([x, y]) => [(x * size) / r, (y * size) / r])
  })
  return { texture, cores }
}

const isRound = ({ family }: OrganismForm): boolean => PAINTERS[family] === paintRound

const PAINTERS: Record<OrganismForm['family'], (brush: Brush) => Point[]> = {
  drop: paintRound,
  flower: paintRound,
  cloud: paintRound,
  veil: paintRound,
  star: paintRound,
  ring: paintRing,
  spiral: paintSpiral,
  chain: paintChain,
  coral: paintCoral,
  shell: paintShell,
}

function edgeOf({ family, lobes, phases, sizes, puffs, stretch }: OrganismForm): Edge {
  const [a = 0, b = 0, c = 0, d = 0] = phases
  const [big = 0, small = 0, third = 0] = sizes
  const wave: Edge = (z) => 0.02 * Math.sin(3 * z + a) + 0.016 * Math.sin(5 * z + b)
  const shape: Edge = (z) => {
    switch (family) {
      case 'flower':
        return 0.62 + 0.36 * (0.5 + 0.5 * Math.cos(lobes * z)) ** (0.45 + big * 0.7)
      case 'star':
        return 0.5 + 0.46 * (0.5 + 0.5 * Math.cos(lobes * z)) ** (2 + small * 3)
      case 'veil': {
        const down = Math.max(0, Math.sin(z))
        return 0.72 + 0.1 * third - 0.2 * down ** 2 + 0.1 * Math.abs(Math.sin(z * lobes)) * down
      }
      case 'cloud': {
        // Round parts that melt into one another.
        let sum = Math.exp(9 * 0.5)
        for (const { angle, distance, radius } of puffs) {
          const inside = radius ** 2 - (distance * Math.sin(z - angle)) ** 2
          const far = distance * Math.cos(z - angle) + Math.sqrt(Math.max(0, inside))
          if (inside > 0 && far > 0) sum += Math.exp(9 * far) * Math.min(1, (inside / radius ** 2) * 2)
        }
        return (Math.log(sum) / 9) * 0.98
      }
      default:
        return (
          0.82 * (1 + (0.1 + 0.13 * big) * Math.sin(2 * z + c) + (0.05 + 0.09 * small) * Math.sin(3 * z + d))
        )
    }
  }
  const [wide, high] = [Math.min(1, stretch), Math.min(1, 1 / stretch)]
  const isStretched = family !== 'cloud' && family !== 'star'
  return (z) => {
    const round = shape(z) + wave(z)
    return isStretched ? round * Math.hypot(Math.cos(z) * wide, Math.sin(z) * high) : round
  }
}

const place = (angle: number, distance: number): Point => [
  Math.cos(angle) * distance,
  Math.sin(angle) * distance,
]

function trace(ctx: CanvasRenderingContext2D, edge: Edge): void {
  ctx.beginPath()
  for (let i = 0; i < 180; i++) ctx.lineTo(...place((i / 180) * FULL, edge((i / 180) * FULL)))
  ctx.closePath()
}

function stroke(ctx: CanvasRenderingContext2D, colour: string | CanvasGradient, width: number): void {
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.stroke()
}

/** Drop, flower, cloud, veil and star: one soft body with lines inside, sometimes with threads. */
function paintRound(brush: Brush): Point[] {
  const { ctx, form, main, second } = brush
  const { layers, twist, dots, seed, phases, cores } = form
  const edge = edgeOf(form)
  paintThreads(brush, edge)

  const glass = ctx.createRadialGradient(-0.35, -0.45, 0.05, 0, 0, 1.15)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.42)')
  glass.addColorStop(0.3, withAlpha(main, 0.46))
  glass.addColorStop(0.75, withAlpha(main, 0.34))
  glass.addColorStop(1, withAlpha(main, 0.2))
  trace(ctx, edge)
  ctx.fillStyle = glass
  ctx.fill()
  stroke(ctx, withAlpha(main, 0.9), 0.011)

  for (let i = 1; i <= layers; i++) {
    const colour = i % 2 ? second : main
    trace(ctx, (z) => edge(z + twist * i * 0.4) * (1 - i / (layers + 1.4)))
    ctx.fillStyle = withAlpha(main, 0.1)
    ctx.fill()
    stroke(ctx, withAlpha(colour, 0.42), 0.006)
  }
  const random = createRandom(seed + 99)
  for (let i = 0; i < dots; i++) {
    const angle = random() * FULL
    paintDot(ctx, place(angle, edge(angle) * (0.45 + random() * 0.45)), random)
  }
  paintHalo(ctx, 0, 0, 0.16, '#FFE2A8', 0.55)
  paintLight(ctx, edge, 0.88)
  return Array.from({ length: CORES }, (_, i) => place((i / CORES) * FULL + (phases[0] ?? 0), cores))
}

function paintThreads({ ctx, form, main, second }: Brush, edge: Edge): void {
  const { family, threads, phases } = form
  const hangs = family === 'veil'
  for (let i = 0; i < threads.count; i++) {
    const angle = hangs
      ? Math.PI * (0.16 + (0.68 * (i + 0.5)) / threads.count)
      : (i / threads.count) * FULL + 0.2
    const start = edge(angle) * 0.96
    const long = threads.length * (0.65 + 0.35 * Math.sin(i * 2.4 + (phases[4] ?? 0)))
    const [dx, dy] = hangs ? [0, 1] : place(angle, 1)
    const [x, y] = place(angle, start)
    let end: Point = [x, y]
    ctx.beginPath()
    for (let k = 0; k <= 18; k++) {
      const part = k / 18
      const swing = Math.sin(part * 5 + i) * 0.13 * part * (0.5 + threads.length * 0.5)
      end = [x + dx * long * part - dy * swing, y + dy * long * part + dx * swing]
      ctx.lineTo(...end)
    }
    const fade = ctx.createRadialGradient(0, 0, start * 0.7, 0, 0, start + long)
    fade.addColorStop(0, withAlpha(main, 0.75))
    fade.addColorStop(1, withAlpha(second, 0.12))
    stroke(ctx, fade, 0.014)
    ctx.beginPath()
    ctx.arc(...end, 0.016, 0, FULL)
    ctx.fillStyle = withAlpha(second, 0.85)
    ctx.fill()
  }
}

function paintRing({ ctx, form, main, second }: Brush): Point[] {
  const { lobes, phases, sizes, twist, dots, seed } = form
  const [a = 0, b = 0] = phases
  const [big = 0, small = 0] = sizes
  const wave: Edge = (z) => 0.03 * Math.sin(3 * z + a) + (0.02 + 0.06 * big) * Math.sin(lobes * z + b)
  const outer: Edge = (z) => 0.86 + wave(z)
  const inner: Edge = (z) => 0.36 + 0.1 * small + wave(z + 1) * 0.7
  const between = (z: number, part: number): Point => place(z, inner(z) + (outer(z) - inner(z)) * part)

  trace(ctx, outer)
  for (let i = 0; i <= 180; i++) {
    const angle = -(i / 180) * FULL
    ctx[i ? 'lineTo' : 'moveTo'](...place(angle, inner(angle)))
  }
  ctx.closePath()
  const glass = ctx.createRadialGradient(-0.3, -0.4, 0.1, 0, 0, 1)
  glass.addColorStop(0, withAlpha(main, 0.6))
  glass.addColorStop(1, withAlpha(main, 0.32))
  ctx.fillStyle = glass
  ctx.fill()
  stroke(ctx, withAlpha(main, 0.9), 0.011)
  for (let k = 1; k < 4; k++) {
    trace(ctx, (z) => {
      const from = inner(z + k * twist * 0.2)
      return from + (outer(z) - from) * (k / 4)
    })
    stroke(ctx, withAlpha(k % 2 ? second : main, 0.4), 0.006)
  }
  const random = createRandom(seed + 99)
  for (let i = 0; i < 16 + dots; i++) {
    paintDot(ctx, between(random() * FULL, 0.12 + random() * 0.76), random)
  }
  paintLight(ctx, outer, 0.93)
  return Array.from({ length: CORES }, (_, i) => between((i / CORES) * FULL + 0.6, 0.5))
}

function paintSpiral(brush: Brush): Point[] {
  const { form } = brush
  const [big = 0] = form.sizes
  const turns = 1.5 + big * 0.9
  const at = (part: number): Point => place(part * FULL * turns + (form.phases[0] ?? 0), 0.08 + 0.76 * part)
  const width = (part: number): number =>
    (0.24 - 0.05 * turns) *
    Math.sin(Math.PI * (0.12 + part * 0.86)) ** 0.6 *
    (1 + 0.12 * Math.sin(part * form.lobes * 9))
  paintTube(brush, at, width)
  paintDotsAlong(brush, at, () => 0.06)
  paintHalo(brush.ctx, 0, 0, 0.14, '#FFE2A8', 0.35)
  return [0.35, 0.55, 0.74, 0.91].map(at)
}

function paintChain(brush: Brush): Point[] {
  const { form } = brush
  const [big = 0, small = 0] = form.sizes
  const links = CORES + (form.lobes % 3)
  const at = (part: number): Point => [
    (part - 0.5) * 1.75,
    Math.sin(part * (2 + big * 1.5) + (form.phases[1] ?? 0)) * 0.16,
  ]
  const width = (part: number): number =>
    (0.1 + (0.11 + 0.05 * small) * Math.sin(part * Math.PI * links) ** 2) *
    (0.75 + 0.4 * Math.sin(Math.PI * part)) *
    Math.sqrt(Math.max(0, Math.min(1, part * 14, (1 - part) * 14)))
  paintTube(brush, at, width)
  paintDotsAlong(brush, at, (part) => width(part) * 0.75)
  const first = Math.floor((links - CORES) / 2)
  return Array.from({ length: CORES }, (_, i) => at((first + i + 0.5) / links))
}

/** A soft pipe along a line, with a second one inside. */
function paintTube(brush: Brush, at: (part: number) => Point, width: (part: number) => number): void {
  const { ctx, main, second } = brush
  const outline = (share: number): void => {
    const left: Point[] = []
    const right: Point[] = []
    for (let i = 0; i <= 140; i++) {
      const part = i / 140
      const [x, y] = at(part)
      const [fromX, fromY] = at(Math.max(0, part - 0.007))
      const [toX, toY] = at(Math.min(1, part + 0.007))
      const angle = Math.atan2(toY - fromY, toX - fromX) + Math.PI / 2
      const [dx, dy] = place(angle, width(part) * share)
      left.push([x + dx, y + dy])
      right.unshift([x - dx, y - dy])
    }
    ctx.beginPath()
    for (const point of [...left, ...right]) ctx.lineTo(...point)
    ctx.closePath()
  }
  const glass = ctx.createRadialGradient(-0.35, -0.45, 0.05, 0, 0, 1)
  glass.addColorStop(0, withAlpha(main, 0.62))
  glass.addColorStop(1, withAlpha(main, 0.38))
  outline(1)
  ctx.fillStyle = glass
  ctx.fill()
  stroke(ctx, withAlpha(main, 0.9), 0.011)
  outline(0.5)
  ctx.fillStyle = withAlpha(main, 0.2)
  ctx.fill()
  stroke(ctx, withAlpha(second, 0.45), 0.006)
}

function paintDotsAlong(
  { ctx, form }: Brush,
  at: (part: number) => Point,
  far: (part: number) => number,
): void {
  const random = createRandom(form.seed + 99)
  for (let i = 0; i < 16 + form.dots; i++) {
    const part = random()
    const [x, y] = at(part)
    paintDot(ctx, [x, y + (random() * 2 - 1) * far(part)], random)
  }
}

function paintCoral({ ctx, form, main, second }: Brush): Point[] {
  const random = createRandom(form.seed + 5)
  const ends: Point[] = []
  // All branches are one outline, so the places where they meet cannot be seen.
  const pipes: { from: Point; middle: Point; to: Point; width: number }[] = []
  const branch = ([x, y]: Point, angle: number, long: number, width: number, depth: number): void => {
    const turned = angle + (random() - 0.5) * 0.5
    const [mx, my] = place((angle * 2 + turned) / 3, long * 0.5)
    const [ex, ey] = place(turned, long)
    const end: Point = [x + ex, y + ey]
    pipes.push({ from: [x, y], middle: [x + mx, y + my], to: end, width })
    if (depth === 2) {
      ends.push(end)
      return
    }
    branch(end, turned - 0.5 - random() * 0.3, long * 0.68, width * 0.68, depth + 1)
    branch(end, turned + 0.5 + random() * 0.3, long * 0.68, width * 0.68, depth + 1)
  }
  const arms = 3 + (form.lobes % 3)
  for (let i = 0; i < arms; i++) {
    branch([0, 0], (i / arms) * FULL + (form.phases[0] ?? 0), 0.4, 0.16, 0)
  }
  const lines = (colour: string, extra: number): void => {
    for (const { from, middle, to, width } of pipes) {
      ctx.beginPath()
      ctx.moveTo(...from)
      ctx.quadraticCurveTo(...middle, ...to)
      stroke(ctx, colour, width + extra)
    }
  }
  lines(mix(main, '#FFFFFF', 0.15), 0.022)
  lines(mix(main, theme.water.stops[1][1], 0.52), 0)
  lines(withAlpha(second, 0.28), -0.06)
  for (const [x, y] of ends) paintGlassBall(ctx, x, y, 0.058, second)
  paintGlassBall(ctx, 0, 0, 0.27, main)
  paintHalo(ctx, 0, 0, 0.14, '#FFE2A8', 0.35)
  return Array.from({ length: CORES }, (_, i) => place((i / CORES) * FULL + 0.4, 0.135))
}

function paintShell({ ctx, form, main, second }: Brush): Point[] {
  const { lobes, phases, sizes, seed, dots } = form
  const layers = 5 + (lobes % 4)
  const [, small = 0] = sizes
  const edge: Edge = (z) =>
    0.8 +
    0.05 * Math.sin(2 * z + (phases[1] ?? 0)) +
    (0.03 + 0.03 * small) * Math.cos((8 + lobes * 2) * z) * Math.max(0, -Math.sin(z))
  for (let i = 0; i < layers; i++) {
    const share = 1 - i / (layers + 0.6)
    const colour = i % 2 ? second : main
    ctx.save()
    ctx.translate(0, 0.62 * (1 - share))
    trace(ctx, (z) => edge(z) * share)
    ctx.restore()
    const glass = ctx.createRadialGradient(0, 0.5, 0.1, 0, 0, 1)
    glass.addColorStop(0, 'rgba(255, 226, 168, 0.16)')
    glass.addColorStop(1, withAlpha(main, 0.3))
    ctx.fillStyle = glass
    ctx.fill()
    stroke(ctx, withAlpha(colour, 0.8), 0.011)
  }
  const random = createRandom(seed + 99)
  for (let i = 0; i < 16 + dots; i++) {
    const angle = random() * FULL
    paintDot(ctx, place(angle, edge(angle) * 0.85 * random()), random)
  }
  paintLight(ctx, edge, 0.93)
  return [0, 1, 2, 3].map((i) => [(i - 1.5) * 0.17, 0.4 - (i % 3 ? 0.1 : 0)])
}

function paintDot(ctx: CanvasRenderingContext2D, point: Point, random: () => number): void {
  ctx.beginPath()
  ctx.arc(...point, 0.007 + random() * 0.012, 0, FULL)
  ctx.fillStyle = `rgba(255, 240, 210, ${0.25 + 0.45 * random()})`
  ctx.fill()
}

function paintHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colour: string,
  alpha: number,
): void {
  const reach = radius * ORGANISM_REACH
  const halo = ctx.createRadialGradient(x, y, radius * 0.3, x, y, reach)
  halo.addColorStop(0, withAlpha(colour, alpha))
  halo.addColorStop(1, withAlpha(colour, 0))
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(x, y, reach, 0, FULL)
  ctx.fill()
}

function paintGlassBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colour: string,
): void {
  const glass = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.6)')
  glass.addColorStop(0.4, withAlpha(colour, 0.6))
  glass.addColorStop(1, withAlpha(colour, 0.3))
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, FULL)
  ctx.fillStyle = glass
  ctx.fill()
  stroke(ctx, withAlpha(colour, 0.85), 0.008)
}

/** The same light at the top left as on every bubble. */
function paintLight(ctx: CanvasRenderingContext2D, edge: Edge, share: number): void {
  ctx.beginPath()
  for (let i = 0; i <= 14; i++) {
    const angle = Math.PI * (1.12 + (i / 14) * 0.24)
    ctx.lineTo(...place(angle, edge(angle) * share))
  }
  stroke(ctx, 'rgba(255, 255, 255, 0.45)', 0.016)
}

/** `part` of the first colour, the rest is the second one. */
function mix(one: string, two: string, part: number): string {
  const channel = (colour: string, i: number): number =>
    Number.parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16)
  return `rgb(${[0, 1, 2].map((i) => Math.round(channel(one, i) * part + channel(two, i) * (1 - part))).join(', ')})`
}
