import type { Texture } from 'pixi.js'
import { createRandom } from '../rules/random'
import { drawTexture, withAlpha } from './bubble'
import { theme } from './theme'

type Point = readonly [x: number, y: number]
/** How far the edge is at an angle, for a cell of radius 1. */
type Edge = (angle: number) => number

/** The glow, the rays and the threads reach this many radii. */
const REACH = 1.9
const FULL = Math.PI * 2
/** The texture is drawn for this radius and then scaled a little. */
export const CELL_PICTURE_RADIUS = 160

interface Brush {
  ctx: CanvasRenderingContext2D
  main: string
  second: string
  /** A place on the way from the middle (0) to the edge (1). */
  at: (angle: number, share: number) => Point
  line: (from: Point, to: Point, width: number, colour: string) => void
  dot: (place: Point, size: number, colour: string) => void
  outline: (share: number) => void
}

interface Look {
  colours: readonly [string, string]
  edge: Edge
  /** What stands behind the glass and what lies on it. */
  behind?: (brush: Brush) => void
  above?: (brush: Brush) => void
  /** The organelles inside: how far from the middle and how big, as a share of the radius. */
  inside?: { distance: number; size: number; inRow?: boolean }
}

const wave: Edge = (z) => 0.02 * Math.sin(2 * z) + 0.016 * Math.sin(3 * z) + 0.01 * Math.sin(5 * z)

const oval =
  (wide: number, high: number, square: number): Edge =>
  (z) =>
    ((Math.abs(Math.cos(z)) / wide) ** square + (Math.abs(Math.sin(z)) / high) ** square) ** (-1 / square)

function honeycomb(z: number): number {
  const sixth = FULL / 6
  return Math.cos(Math.PI / 6) / Math.cos((((z % sixth) + sixth) % sixth) - Math.PI / 6)
}

/** Ten looks from the approved concept: docs/research/concepts-v1. The names are in 11_ORGANISMS.md. */
const LOOKS: readonly Look[] = [
  { colours: ['#8FE3F0', '#3FA99D'], edge: (z) => 1 + wave(z) * 1.4, above: paintSkin },
  { colours: ['#9BE0B0', '#62D2F0'], edge: (z) => 0.86 * oval(1.1, 0.9, 2)(z) + wave(z), behind: paintCilia },
  {
    colours: ['#B8A6F5', '#62D2F0'],
    edge: (z) => 0.82 + 0.12 * Math.sin(3 * z) + 0.08 * Math.sin(5 * z + 1) + wave(z),
    above: paintSkin,
  },
  {
    colours: ['#62D2F0', '#A57BF0'],
    edge: (z) => oval(1.3, 0.62, 4)(z) * 0.98 + wave(z) * 0.6,
    inside: { distance: 0.62, size: 0.225, inRow: true },
  },
  {
    colours: ['#F2B880', '#62D2F0'],
    edge: (z) => 0.837 * honeycomb(z) + 0.08 + wave(z) * 0.6,
    above: ({ at, line, main }) => {
      for (let i = 0; i < 6; i++)
        line(at((i / 6) * FULL, 0.3), at((i / 6) * FULL, 0.93), 0.012, withAlpha(main, 0.28))
    },
  },
  {
    colours: ['#E9E4DA', '#B8A6F5'],
    edge: (z) => 0.95 + wave(z) * 0.5,
    above: ({ ctx, outline, main, second }) => {
      for (let i = 1; i < 5; i++) {
        outline(1 - i * 0.17)
        ctx.strokeStyle = withAlpha(i % 2 ? second : main, 0.4)
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
    },
  },
  {
    colours: ['#8FE3F0', '#A57BF0'],
    edge: (z) => 0.74 + wave(z),
    behind: paintRays,
    inside: { distance: 0.4, size: 0.2 },
  },
  {
    colours: ['#F59AA3', '#B8A6F5'],
    edge: (z) => 0.88 + 0.045 * Math.cos(18 * z) + wave(z),
    above: paintSkin,
  },
  {
    colours: ['#FFC56B', '#9BE0B0'],
    edge: (z) => oval(1.12, 0.86, 2)(z) * 0.96 + wave(z) * 0.3,
    above: ({ at, line, main }) => {
      for (let i = 0; i < 28; i++)
        line(at((i / 28) * FULL, 0.72), at((i / 28) * FULL, 0.93), 0.01, withAlpha(main, 0.45))
    },
  },
  {
    colours: ['#A57BF0', '#8FE3F0'],
    edge: (z) => 0.8 + 0.1 * Math.sin(z + Math.PI) + wave(z),
    behind: paintThreads,
    inside: { distance: 0.4, size: 0.2 },
  },
]

export const colourOfCell = (look: number): string => LOOKS[look]?.colours[0] ?? theme.player.shell.colour

/** Where the three organelles float in a cell of radius 1, and how big they are. */
export function placesInCell(
  look: number,
  time: number,
): { places: { x: number; y: number }[]; size: number } {
  const { distance, size, inRow } = { distance: 0.47, size: 0.235, inRow: false, ...LOOKS[look]?.inside }
  const places = [0, 1, 2].map((i) => {
    if (inRow) return { x: (i - 1) * distance, y: Math.sin(time * 0.4 + i * 2) * 0.05 }
    const angle = (i / 3) * FULL - 1.2 + time * 0.06
    // In a narrow place an organelle moves closer to the middle, so it never crosses the membrane.
    const room = (LOOKS[look]?.edge(angle) ?? 1) - size - 0.08
    const far = Math.min(distance, room)
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far }
  })
  return { places, size }
}

/** The body of a cell without its organelles. The caller owns the texture. */
export function drawCell(look: number): Texture {
  const r = CELL_PICTURE_RADIUS
  const half = Math.ceil(r * REACH)
  return drawTexture(half * 2, half * 2, 2, (ctx) => {
    ctx.translate(half, half)
    const style = LOOKS[look]
    if (!style) return
    const [main, second] = style.colours
    const { edge } = style
    const brush: Brush = {
      ctx,
      main,
      second,
      at: (angle, share) => [
        Math.cos(angle) * edge(angle) * r * share,
        Math.sin(angle) * edge(angle) * r * share,
      ],
      line: (from, to, width, colour) => {
        ctx.beginPath()
        ctx.moveTo(...from)
        ctx.lineTo(...to)
        ctx.strokeStyle = colour
        ctx.lineWidth = r * width
        ctx.stroke()
      },
      dot: (place, size, colour) => {
        ctx.beginPath()
        ctx.arc(...place, r * size, 0, FULL)
        ctx.fillStyle = colour
        ctx.fill()
      },
      outline: (share) => {
        ctx.beginPath()
        for (let i = 0; i < 180; i++) ctx.lineTo(...brush.at((i / 180) * FULL, share))
        ctx.closePath()
      },
    }
    ctx.lineCap = 'round'
    paintHalo(ctx, r, REACH, main, 0.22)
    style.behind?.(brush)
    paintGlass(brush, r)
    style.above?.(brush)
    paintDust(brush, look)
    paintHalo(ctx, r * 0.28, REACH, look % 2 ? main : '#FFC56B', 0.4)
    paintLight(brush)
  })
}

function paintHalo(
  ctx: CanvasRenderingContext2D,
  r: number,
  reach: number,
  colour: string,
  alpha: number,
): void {
  const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * reach)
  halo.addColorStop(0, withAlpha(colour, alpha))
  halo.addColorStop(1, withAlpha(colour, 0))
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, 0, r * reach, 0, FULL)
  ctx.fill()
}

function paintGlass({ ctx, main, second, outline }: Brush, r: number): void {
  const glass = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.15)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
  glass.addColorStop(0.3, withAlpha(main, 0.34))
  glass.addColorStop(0.75, withAlpha(second, 0.24))
  glass.addColorStop(1, withAlpha(second, 0.1))
  outline(1)
  ctx.fillStyle = glass
  ctx.fill()
  ctx.strokeStyle = withAlpha(main, 0.9)
  ctx.lineWidth = r * 0.012
  ctx.stroke()
  outline(0.945)
  ctx.strokeStyle = withAlpha(main, 0.35)
  ctx.lineWidth = 1.1
  ctx.stroke()
}

/** Small golden lights inside. */
function paintDust({ at, dot }: Brush, look: number): void {
  const random = createRandom(3 + look)
  for (let i = 0; i < 40; i++) {
    const place = at(random() * FULL, Math.sqrt(random()) * 0.84)
    dot(place, 0.006 + random() * 0.012, `rgba(255, 226, 168, ${0.15 + random() * 0.4})`)
  }
}

/** The same light at the top left as on every bubble. */
function paintLight({ ctx, at }: Brush): void {
  ctx.beginPath()
  for (let i = 0; i <= 16; i++) ctx.lineTo(...at(Math.PI * (1.1 + (i / 16) * 0.32), 0.84))
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 3
  ctx.stroke()
}

/** A row of light dots between the two lines of the membrane. */
function paintSkin({ at, dot }: Brush): void {
  for (let i = 0; i < 72; i++) dot(at((i / 72) * FULL, 0.972), 0.0095, 'rgba(235, 250, 255, 0.55)')
}

function paintCilia({ at, line, main }: Brush): void {
  for (let i = 0; i < 54; i++) {
    const angle = (i / 54) * FULL
    line(at(angle, 1), at(angle + Math.sin(i * 0.5) * 0.05, 1.15), 0.009, withAlpha(main, 0.6))
  }
}

function paintRays({ at, line, dot, main, second }: Brush): void {
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * FULL
    const end = at(angle, i % 2 ? 1.36 : 1.2)
    line(at(angle, 0.96), end, 0.012, withAlpha(main, 0.55))
    dot(end, 0.018, withAlpha(second, 0.9))
  }
}

function paintThreads({ ctx, at, main }: Brush): void {
  const r = CELL_PICTURE_RADIUS
  for (let i = 0; i < 7; i++) {
    const [x, y] = at(Math.PI * (0.3 + (0.4 * i) / 6), 0.97)
    ctx.beginPath()
    for (let k = 0; k <= 16; k++) {
      const u = k / 16
      ctx.lineTo(x + Math.sin(u * 5 + i) * r * 0.05 * u, y + r * 0.5 * u * (0.7 + 0.3 * Math.sin(i * 2)))
    }
    ctx.strokeStyle = withAlpha(main, 0.45)
    ctx.lineWidth = r * 0.011
    ctx.stroke()
  }
}
