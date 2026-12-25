import type { Texture } from 'pixi.js'
import { ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import { createRandom } from '../rules/random'
import { drawTexture, paintBubble, withAlpha } from './bubble'
import { theme } from './theme'

type Point = readonly [x: number, y: number]
type Curve = (part: number) => Point

const FULL = Math.PI * 2
/** The glow reaches this many radii. */
const REACH = 1.9
const THREAD = 'rgba(255, 226, 168, 0.85)'

/** Everything a look needs to paint the inside. `r` is the radius of the organelle. */
interface Brush {
  ctx: CanvasRenderingContext2D
  r: number
  main: string
  second: string
  /** One amino acid of the chain, by its number. */
  bead: (place: Point, index: number, size?: number) => void
  curve: (at: Curve, width: number, colour: string) => void
}

interface Look {
  /** Half width, half height and how square the capsule is. */
  body: readonly [number, number, number]
  colours: readonly [string, string]
  paint: (brush: Brush) => void
}

const round = (angle: number, distance: number): Point => [
  Math.cos(angle) * distance,
  Math.sin(angle) * distance,
]

/** Ten looks from the approved concept: docs/research/concepts-v1. The names are in 11_ORGANISMS.md. */
const LOOKS: readonly Look[] = [
  { body: [1.25, 0.72, 3], colours: ['#FFC56B', '#62D2F0'], paint: paintRibbon },
  { body: [1.3, 0.68, 2.4], colours: ['#F0A35A', '#F59AA3'], paint: paintFolds },
  { body: [0.98, 0.98, 2], colours: ['#9BE0B0', '#62D2F0'], paint: paintShell },
  { body: [1.22, 0.7, 4], colours: ['#9BE0B0', '#FFC56B'], paint: paintDiscs },
  { body: [1, 0.95, 2.3], colours: ['#A57BF0', '#62D2F0'], paint: paintClusters },
  { body: [1.05, 0.92, 2], colours: ['#62D2F0', '#B8A6F5'], paint: paintBeads },
  { body: [1.32, 0.6, 2.6], colours: ['#B8A6F5', '#F2B880'], paint: paintDoubleThread },
  { body: [0.98, 0.98, 2], colours: ['#FFC56B', '#F0A35A'], paint: paintSun },
  { body: [1.05, 0.86, 3.4], colours: ['#8FE3F0', '#9BE0B0'], paint: paintNet },
  { body: [1, 0.94, 2], colours: ['#F59AA3', '#B8A6F5'], paint: paintPetals },
]

export const colourOfLook = (look: number): string => LOOKS[look]?.colours[0] ?? theme.player.shell.colour

/** A soft glass capsule with the ten amino acids of its chain inside. The caller owns the texture. */
export function drawOrganelle({ look, chain }: Organelle): Texture {
  const r = ORGANELLE_RADIUS
  const half = Math.ceil(r * REACH)
  return drawTexture(half * 2, half * 2, 2, (ctx) => {
    ctx.translate(half, half)
    const style = LOOKS[look]
    if (!style) return
    const [main, second] = style.colours
    paintCapsule(ctx, r, style)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    style.paint({
      ctx,
      r,
      main,
      second,
      bead: ([x, y], index, size = 0.095) => {
        const colour = theme.acids[chain[index % chain.length] ?? 'glycine']
        ctx.save()
        ctx.translate(x, y)
        paintBubble(ctx, { radius: r * size, colour, glow: 0.45 })
        ctx.restore()
      },
      curve: (at, width, colour) => {
        ctx.beginPath()
        for (let i = 0; i <= 100; i++) ctx.lineTo(...at(i / 100))
        ctx.strokeStyle = colour
        ctx.lineWidth = r * width
        ctx.stroke()
      },
    })
    paintLight(ctx, r, style)
  })
}

const edgeOf =
  ([wide, high, square]: Look['body']) =>
  (angle: number): number => {
    const x = (Math.abs(Math.cos(angle)) / wide) ** square
    const y = (Math.abs(Math.sin(angle)) / high) ** square
    const wave = 1 + 0.02 * Math.sin(3 * angle) + 0.015 * Math.sin(5 * angle)
    return (x + y) ** (-1 / square) * wave
  }

function paintCapsule(ctx: CanvasRenderingContext2D, r: number, { body, colours }: Look): void {
  const [main, second] = colours
  const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * REACH)
  halo.addColorStop(0, withAlpha(main, 0.24))
  halo.addColorStop(1, withAlpha(main, 0))
  ctx.fillStyle = halo
  ctx.fillRect(-r * REACH, -r * REACH, r * REACH * 2, r * REACH * 2)

  const edge = edgeOf(body)
  const outline = (share: number): void => {
    ctx.beginPath()
    for (let i = 0; i < 140; i++) {
      const angle = (i / 140) * FULL
      ctx.lineTo(...round(angle, edge(angle) * r * share))
    }
    ctx.closePath()
  }
  const glass = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.25)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.42)')
  glass.addColorStop(0.3, withAlpha(main, 0.42))
  glass.addColorStop(0.75, withAlpha(second, 0.3))
  glass.addColorStop(1, withAlpha(second, 0.12))
  outline(1)
  ctx.fillStyle = glass
  ctx.fill()
  ctx.strokeStyle = withAlpha(main, 0.95)
  ctx.lineWidth = 1.5
  ctx.stroke()
  outline(0.88)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 1
  ctx.stroke()
}

/** The same light at the top left as on every bubble. */
function paintLight(ctx: CanvasRenderingContext2D, r: number, { body }: Look): void {
  const edge = edgeOf(body)
  ctx.beginPath()
  for (let i = 0; i <= 12; i++) {
    const angle = Math.PI * (1.1 + (i / 12) * 0.32)
    ctx.lineTo(...round(angle, edge(angle) * r * 0.8))
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 2
  ctx.stroke()
}

function paintRibbon({ r, curve, bead }: Brush): void {
  const at: Curve = (u) => [
    (u - 0.5) * r * 1.75,
    Math.sin(u * Math.PI * 5) * r * 0.4 * Math.sin(Math.PI * (u * 0.8 + 0.1)),
  ]
  curve(at, 0.17, 'rgba(255, 214, 140, 0.2)')
  curve(at, 0.075, THREAD)
  for (let i = 0; i < 10; i++) bead(at((i + 0.5) / 10), i)
}

function paintFolds({ r, main, second, curve, bead }: Brush): void {
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.4 * r
    const side = i % 2 ? 1 : -1
    const height = r * 0.46 * (1 - Math.abs(i - 2) * 0.13)
    const at: Curve = (u) => [x + Math.sin(u * 3 + i) * r * 0.03, side * height * (1 - u * 1.55)]
    curve(at, 0.2, withAlpha(second, 0.25))
    curve(at, 0.11, withAlpha(main, 0.75))
    bead(at(0.95), i * 2)
    bead(at(0.3), i * 2 + 1)
  }
}

function paintShell({ r, main, curve, bead }: Brush): void {
  const at: Curve = (u) => round(u * FULL * 2.2, r * (0.1 + u * 0.62))
  curve(at, 0.13, withAlpha(main, 0.25))
  curve(at, 0.05, THREAD)
  for (let i = 0; i < 10; i++) bead(at(0.08 + i * 0.1), i)
}

function paintDiscs({ ctx, r, main, second, bead }: Brush): void {
  let index = 0
  for (const [column, count] of [3, 4, 3].entries()) {
    for (let i = 0; i < count; i++) {
      const x = (column - 1) * r * 0.68
      const y = (i - (count - 1) / 2) * r * 0.25
      ctx.beginPath()
      ctx.ellipse(x, y, r * 0.27, r * 0.085, 0, 0, FULL)
      ctx.fillStyle = withAlpha(i % 2 ? main : second, 0.5)
      ctx.fill()
      ctx.strokeStyle = withAlpha(main, 0.9)
      ctx.lineWidth = 1.2
      ctx.stroke()
      bead([x, y], index++, 0.06)
    }
  }
}

function paintClusters({ r, bead }: Brush): void {
  const random = createRandom(4)
  for (let i = 0; i < 10; i++) bead(round(i * 2.4, r * 0.2 * Math.sqrt(i)), i, 0.11 + random() * 0.09)
}

function paintBeads({ ctx, r, main, curve, bead }: Brush): void {
  const at: Curve = (u) => [Math.cos(u * FULL) * r * 0.62, Math.sin(u * FULL) * r * 0.52]
  curve(at, 0.03, THREAD)
  for (let i = 0; i < 10; i++) bead(at(i / 10), i, 0.12)
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.45)
  light.addColorStop(0, withAlpha(main, 0.5))
  light.addColorStop(1, withAlpha(main, 0))
  ctx.fillStyle = light
  ctx.fillRect(-r / 2, -r / 2, r, r)
}

function paintDoubleThread({ r, main, second, curve, bead }: Brush): void {
  const thread =
    (turn: number): Curve =>
    (u) => [(u - 0.5) * r * 2.1, Math.sin(u * Math.PI * 4 + turn) * r * 0.32]
  const [one, two] = [thread(0), thread(Math.PI)]
  for (let i = 0; i < 14; i++) {
    const [a, b] = [one((i + 0.5) / 14), two((i + 0.5) / 14)]
    curve((u) => [a[0], a[1] + (b[1] - a[1]) * u], 0.02, 'rgba(255, 255, 255, 0.28)')
  }
  curve(one, 0.05, withAlpha(main, 0.95))
  curve(two, 0.05, withAlpha(second, 0.95))
  for (let i = 0; i < 5; i++) {
    bead(one((i + 0.5) / 5), i * 2)
    bead(two((i + 0.5) / 5), i * 2 + 1)
  }
}

function paintSun({ r, main, curve, bead }: Brush): void {
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * FULL
    const length = r * (0.7 + 0.05 * Math.sin(i * 2))
    curve((u) => round(angle, r * 0.12 + (length - r * 0.12) * u), 0.06, withAlpha(main, 0.75))
    bead(round(angle, length), i, 0.09)
  }
}

function paintNet({ r, main, curve, bead }: Brush): void {
  const knots: Point[] = [[0, 0]]
  for (let i = 0; i < 9; i++) {
    const [x, y] = round((i / 9) * FULL + 0.2, r * (i % 2 ? 0.62 : 0.42))
    knots.push([x, y * 0.9])
  }
  knots.forEach((a, i) => {
    for (const b of knots.slice(i + 1)) {
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > r * 0.56) continue
      curve((u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], 0.025, withAlpha(main, 0.55))
    }
  })
  knots.forEach((knot, i) => bead(knot, i, 0.1))
}

function paintPetals({ ctx, r, main, second, bead }: Brush): void {
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * FULL
    ctx.save()
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.ellipse(r * 0.42, 0, r * 0.34, r * 0.18, 0, 0, FULL)
    ctx.fillStyle = withAlpha(i % 2 ? main : second, 0.35)
    ctx.fill()
    ctx.strokeStyle = withAlpha(main, 0.9)
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.restore()
    bead(round(angle, r * 0.3), i * 2, 0.075)
    bead(round(angle, r * 0.58), i * 2 + 1, 0.075)
  }
}
