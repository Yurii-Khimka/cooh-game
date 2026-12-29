import { WAYS, type Evolution, type Mark, type Way } from '../rules/evolution'
import type { Family } from '../rules/organism'
import { createRandom } from '../rules/random'
import { withAlpha } from './bubble'
import { FULL, type Spot } from './geometry'
import { paintBall, paintGlow } from './glass'
import { createPainter, PAINTER_REACH, type OrganismColours, type OrganismPainter } from './organismPicture'
import { theme } from './theme'

/** What evolution adds to the picture of an organism. Each drawing follows the real edge of the form. */
type Edge = (angle: number) => number
interface Scene {
  ctx: CanvasRenderingContext2D
  edge: Edge
  /** A wide and calm line around everything, also around legs. */
  around: Edge
  hasLegs: boolean
  colour: string
  time: number
  /** How many changes went this way, at most `MOST`: later ones do not make the drawing bigger. */
  count: number
  seed: number
}

const MOST = 8
/** Feelers and tendrils reach further than the form itself. */
const LONG_REACH = 2.05
const LONG: readonly (Mark | null)[] = ['feelers', 'tendrils']
/** On these forms everything grows from the back. */
const WITH_LEGS: readonly Family[] = ['waterBear', 'jellyfish', 'wanderer']
/** Behind the body; the others are over it. */
const BEHIND: readonly Mark[] = ['feelers', 'cilia', 'tendrils']
const ORDER: readonly Way[] = WAYS

const at = (angle: number, distance: number): Spot => ({
  x: Math.cos(angle) * distance,
  y: Math.sin(angle) * distance,
})

function line(ctx: CanvasRenderingContext2D, points: readonly Spot[], colour: string, width: number): void {
  ctx.beginPath()
  for (const { x, y } of points) ctx.lineTo(x, y)
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.stroke()
}

/** Places around the body, each with two numbers of its own. */
function placesOf(count: number, seed: number, isBack: boolean): { angle: number; a: number; b: number }[] {
  const random = createRandom(seed)
  return Array.from({ length: count }, (_, i) => {
    const part = (i + 0.25 + random() * 0.5) / count
    return {
      angle: isBack ? Math.PI * (0.97 + 1.06 * part) : part * FULL,
      a: random(),
      b: random(),
    }
  })
}

const thickOf = (count: number): number => 0.045 + 0.016 * count

/** How far the picture reaches with these marks, so that nothing is cut off at its edge. */
export function reachOf(marks: readonly { mark: Mark; count: number }[], around: Edge): number {
  const widest = Math.max(...Array.from({ length: ANGLES }, (_, i) => around((i / ANGLES) * FULL)))
  return Math.max(
    PAINTER_REACH,
    ...marks.map(({ mark, count }) => {
      if (mark === 'shell') return widest * 1.09 + thickOf(count) + 0.03
      if (mark === 'cloud') return widest * 1.28 + 0.06
      return LONG.includes(mark) ? LONG_REACH : PAINTER_REACH
    }),
  )
}

const PAINT: Record<Mark, (scene: Scene) => void> = {
  feelers({ ctx, edge, hasLegs, colour, time, count, seed }) {
    for (const { angle, a, b } of placesOf(4 + count, seed, hasLegs)) {
      const long = 0.28 + 0.035 * count + a * 0.14
      const points = Array.from({ length: 17 }, (_, i) => {
        const part = i / 16
        const wave = Math.sin(time * 0.9 + a * 9 - part * 3) * 0.16 * part
        return at(angle + wave + (b - 0.5) * 0.5 * part * part, edge(angle) * 0.93 + long * part)
      })
      line(ctx, points, withAlpha(colour, 0.7), 0.018)
      drop(ctx, points.at(-1), 0.026, 0.09)
    }
  },
  cilia({ ctx, edge, hasLegs, colour, time, count }) {
    const all = 46 + count * 9
    const long = 0.07 + 0.012 * count
    for (let i = 0; i < all; i++) {
      const angle = (i / all) * FULL
      if (hasLegs && Math.sin(angle) > 0.12) continue
      const wave = Math.sin(time * 2.2 - i * 0.42)
      const from = edge(angle) * 0.97
      const points = [
        at(angle, from),
        at(angle + wave * 0.03, from + long * 0.55),
        at(angle + wave * 0.085, from + long),
      ]
      line(ctx, points, withAlpha(colour, 0.75), 0.011)
    }
  },
  tendrils({ ctx, edge, hasLegs, colour, time, count, seed }) {
    for (const { angle, a, b } of placesOf(2 + Math.floor(count * 0.4), seed + 3, hasLegs)) {
      const step = (0.5 + 0.03 * count + a * 0.12) / 26
      const points = [at(angle, edge(angle) * 0.92)]
      for (let i = 1; i <= 26; i++) {
        const part = i / 26
        const turn = angle + (b - 0.5) * 1.5 * part + Math.sin(time * 0.55 + a * 9 - part * 5) * 0.2 * part
        const last = points.at(-1) ?? { x: 0, y: 0 }
        points.push({ x: last.x + Math.cos(turn) * step, y: last.y + Math.sin(turn) * step })
      }
      line(ctx, points, withAlpha(colour, 0.65), 0.014)
      for (let i = 8; i < 26; i += 6) paintBall(ctx, points[i] ?? { x: 0, y: 0 }, 0.015, '#FFFFFF', 0.85)
      drop(ctx, points.at(-1), 0.03, 0.1)
    }
  },
  /** Small clear bubbles rise from the back and melt away. */
  breath({ ctx, edge, time, count, seed }) {
    const colour = theme.atoms.O
    for (const { angle, a, b } of placesOf(4 + count * 2, seed + 5, true)) {
      const way = (time * (0.07 + b * 0.05) + a) % 1
      const from = at(angle, edge(angle) * 0.92)
      const spot = {
        x: from.x * (1 - way * 0.25) + Math.sin(time * 0.8 + b * 9) * 0.03,
        y: from.y - way * 0.42,
      }
      const seen = Math.sin(Math.PI * Math.min(1, way * 1.05))
      paintBall(ctx, spot, (0.045 + b * 0.035) * (0.6 + 0.5 * way), colour, 0.9 * seen)
    }
  },
  /** Thin threads under the skin, and light runs along them. */
  veins({ ctx, edge, time, count, seed }) {
    const colour = theme.atoms.O
    for (const { angle, a, b } of placesOf(4 + count, seed + 7, false)) {
      const points = Array.from({ length: 15 }, (_, i) => {
        const part = i / 14
        const turn = angle + Math.sin(part * 4 + a * 6) * 0.22 * part
        return at(turn, edge(turn) * (0.2 + 0.72 * part))
      })
      line(ctx, points, withAlpha(colour, 0.5), 0.016)
      const light = points[Math.floor(((time * 0.22 + b) % 1) * points.length)]
      if (!light) continue
      paintGlow(ctx, light, 0.09, colour, 0.7)
      paintBall(ctx, light, 0.022, '#FFFFFF')
    }
  },
  beads({ ctx, edge, time, count }) {
    const all = 5 + count * 2
    for (let i = 0; i < all; i++) {
      const angle = (i / all) * FULL + time * 0.04
      drop(ctx, at(angle, edge(angle) * 0.86), 0.044 + 0.006 * Math.sin(time * 1.3 + i * 2), 0.13)
    }
  },
  lamp({ ctx, time, count }) {
    const { gold } = theme.evolution
    const wide = 0.42 + 0.04 * count
    paintGlow(ctx, { x: 0, y: 0 }, wide * (1 + 0.08 * Math.sin(time * 1.1)), gold, 0.62 + 0.03 * count)
    for (let i = 0; i < 2 + count; i++) {
      const turn = time * 0.25 + (i / (2 + count)) * FULL
      const spot = { x: Math.cos(turn) * wide * 0.62, y: Math.sin(turn * 1.3 + i) * wide * 0.4 }
      paintGlow(ctx, spot, 0.08, gold, 0.6)
      paintBall(ctx, spot, 0.026, '#FFF1D0')
    }
  },
  buds({ ctx, edge, hasLegs, colour, time, count, seed }) {
    for (const { angle, a, b } of placesOf(2 + count, seed, hasLegs)) {
      const radius = 0.06 + a * 0.045
      const spot = at(angle + Math.sin(time * 0.5 + b * 7) * 0.015, edge(angle) * 0.98 + radius * 0.35)
      paintGlow(ctx, spot, radius * 1.7, colour, 0.3)
      paintBall(ctx, spot, radius, colour, 0.8)
      paintBall(ctx, spot, radius * 0.45, theme.evolution.gold)
    }
  },
  /** One layer that becomes thicker. */
  shell({ ctx, around, colour, time, count }) {
    const thick = thickOf(count)
    const middle = Array.from({ length: 121 }, (_, i) => {
      const angle = (i / 120) * FULL
      return { angle, distance: around(angle) * (1.08 + 0.01 * Math.sin(3 * angle + time * 0.8)) + thick / 2 }
    })
    const rim = (side: number): Spot[] =>
      middle.map(({ angle, distance }) => at(angle, distance + (side * thick) / 2))
    line(ctx, rim(0), withAlpha(colour, 0.28), thick)
    line(ctx, rim(1), withAlpha(colour, 0.75), 0.012)
    line(ctx, rim(0.35).slice(68, 84), 'rgba(255, 255, 255, 0.7)', Math.max(0.014, thick * 0.22))
  },
  cloud({ ctx, around, colour, time, count, seed }) {
    for (const { angle, a, b } of placesOf(18 + count * 7, seed, false)) {
      const turn = angle + time * (0.05 + b * 0.05)
      const spot = at(turn, around(turn) * (1.12 + a * 0.16) + Math.sin(time + b * 9) * 0.012)
      paintBall(ctx, spot, 0.014 + b * 0.015, b > 0.75 ? '#FFFFFF' : colour, 0.85)
    }
  },
}

function drop(ctx: CanvasRenderingContext2D, spot: Spot | undefined, radius: number, glow: number): void {
  if (!spot) return
  paintGlow(ctx, spot, glow, theme.evolution.gold, 0.5)
  paintBall(ctx, spot, radius, theme.evolution.gold)
}

const ANGLES = 120
const SIZE = 240
const UNIT = 80
/** Fainter than this is only a glow. */
const SOLID = 70

/** Paints the form once and looks where it ends. */
function edgesOf(paint: OrganismPainter, colours: OrganismColours): { edge: Edge; around: Edge } {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { edge: () => 1, around: () => 1 }
  ctx.setTransform(UNIT, 0, 0, UNIT, SIZE / 2, SIZE / 2)
  ctx.lineCap = ctx.lineJoin = 'round'
  paint(ctx, colours, 0)
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE)
  const isSolid = (x: number, y: number): boolean =>
    (data[(Math.floor(SIZE / 2 + y) * SIZE + Math.floor(SIZE / 2 + x)) * 4 + 3] ?? 0) > SOLID
  const found = Array.from({ length: ANGLES }, (_, i) => {
    const { x, y } = at((i / ANGLES) * FULL, 1)
    let distance = SIZE / 2 - 2
    while (distance > 20 && !isSolid(x * distance, y * distance)) distance--
    return distance / UNIT
  })
  const near = (all: readonly number[], i: number, wide: number): number[] =>
    Array.from({ length: wide * 2 + 1 }, (_, k) => all[(i + k - wide + ANGLES) % ANGLES] ?? 1)
  const smooth = (all: readonly number[], wide: number): number[] =>
    all.map((_, i) => near(all, i, wide).reduce((sum, one) => sum + one, 0) / (wide * 2 + 1))
  const widest = found.map((_, i) => Math.max(...near(found, i, 9)))
  return { edge: lookIn(smooth(found, 2)), around: lookIn(smooth(widest, 9)) }
}

const lookIn =
  (all: readonly number[]): Edge =>
  (angle) => {
    const place = ((((angle / FULL) * ANGLES) % ANGLES) + ANGLES) % ANGLES
    const i = Math.floor(place)
    const [a = 1, b = 1] = [all[i], all[(i + 1) % ANGLES]]
    return a + (b - a) * (place - i)
  }

export interface EvolvedPainter {
  paint: OrganismPainter
  /** How far the picture reaches, in radii of the body. */
  reach: number
}

/** The organism with everything that evolution gave it. */
export function createEvolvedPainter(
  { family, seed, evolution }: { family: Family; seed: number; evolution: Evolution },
  colours: OrganismColours,
): EvolvedPainter {
  const body = createPainter(family, seed)
  const marks = ORDER.flatMap((way) => {
    const { mark, count } = evolution.ways[way]
    return mark ? [{ mark, count: Math.min(count, MOST) }] : []
  })
  if (marks.length === 0) return { paint: body, reach: PAINTER_REACH }
  const edges = edgesOf(body, colours)
  const hasLegs = WITH_LEGS.includes(family)
  const paint: OrganismPainter = (ctx, now, time) => {
    const add = (isBehind: boolean): void => {
      for (const { mark, count } of marks) {
        if (BEHIND.includes(mark) !== isBehind) continue
        PAINT[mark]({ ctx, ...edges, hasLegs, colour: now.main, time, count, seed })
      }
    }
    add(true)
    body(ctx, now, time)
    add(false)
  }
  return { paint, reach: reachOf(marks, edges.around) }
}

/** The look changes only when this does. */
export const looksOf = ({ ways }: Evolution): string =>
  ORDER.map((way) => `${ways[way].mark ?? ''}${Math.min(ways[way].count, MOST)}`).join()
