import { FULL, middleOf, outlineOf, place, soften, split, type Point, type Spot } from './geometry'
import { mix, paintBall, paintGlass, paintGlow } from './glass'
import type { OrganismColours } from './organismPicture'

/** What only the very rare organisms have. Source: discovering/11_ORGANISMS.md → Very rare organisms. */
export const WARM = '#FFD39A'
export const LIGHT = '#FFE2A8'
export const NUCLEUS = '#FFD58F'
export const ZERO: Spot = { x: 0, y: 0 }
export const GOLDEN = Math.PI * (3 - Math.sqrt(5))
export type Deep = readonly [x: number, y: number, z: number]
export const range = (length: number): number[] => Array.from({ length }, (_, i) => i)
export const spotOf = ([x, y]: Point): Spot => ({ x, y })

/** Mother-of-pearl: soft colours that flow one into another. Only rare organisms have them. */
const PEARL = ['#8FEBF5', '#BDB2FF', '#FFB8DE', '#FFDDA6', '#A9F2C6']
export const pearl = (at: number): string => {
  const p = (((at % 1) + 1) % 1) * PEARL.length
  const i = Math.floor(p)
  return mix(PEARL[i % PEARL.length] ?? WARM, PEARL[(i + 1) % PEARL.length] ?? WARM, p - i)
}
export const sheen = (main: string, at: number, part = 0.55): string => mix(main, pearl(at), part)

/** A point of a deep body after a turn. */
export const turned = ([x, y, z]: Deep, spin: number, tilt: number): Deep => {
  const u = x * Math.cos(spin) + z * Math.sin(spin),
    w = -x * Math.sin(spin) + z * Math.cos(spin)
  return [u, y * Math.cos(tilt) - w * Math.sin(tilt), y * Math.sin(tilt) + w * Math.cos(tilt)]
}

/** The four first cells side by side. */
export function fourCells(
  ctx: CanvasRenderingContext2D,
  { main, mothers }: OrganismColours,
  at: Spot,
  r: number,
  time: number,
  turn = 0,
): void {
  paintGlow(ctx, at, r * 2.1, LIGHT, 0.4)
  const round = outlineOf((z) => r * (1 + 0.02 * Math.sin(2 * z + time)), 90)
  const sites = range(4).map((i) => {
    const [x, y] = place((i / 4) * FULL + 0.65 + turn, r * 0.52)
    return { x, y, weight: 0 }
  })
  split(round, sites, r * 0.045).forEach((part, i) => {
    const points = soften(part, r * 0.13, 50).map(([u, v]): Point => [u + at.x, v + at.y])
    const middle = middleOf(points)
    const colour = mothers[i] ?? mix(WARM, main, 0.12)
    paintGlass(ctx, points, middle, middle.radius * 1.2, colour, { fill: 1.6, line: r * 0.03, edge: 0.9 })
    paintBall(ctx, middle, middle.radius * 0.4, NUCLEUS)
  })
}

/** One of the four first cells, alone. */
export function oneCell(
  ctx: CanvasRenderingContext2D,
  colour: string | null | undefined,
  at: Spot,
  r: number,
  time: number,
): void {
  paintGlow(ctx, at, r * 2.3, LIGHT, 0.42)
  const round = outlineOf((a) => r * (1 + 0.03 * Math.sin(3 * a + time)), 40).map(([u, v]): Point => [
    u + at.x,
    v + at.y,
  ])
  paintGlass(ctx, round, at, r, colour ?? WARM, { fill: 1.6, line: r * 0.07, edge: 0.95 })
  paintBall(ctx, at, r * 0.4, NUCLEUS)
}

/** A closed line with round corners. */
export const smooth = (points: readonly Point[], round: number, count = 120): Point[] =>
  soften(points, round, count)

/** A soft tube along a line; `wide` gives its half width at each part. */
export function tube(line: readonly Point[], wide: (part: number) => number): Point[] {
  const n = line.length - 1
  const side = (sign: number): Point[] =>
    line.map(([x, y], k): Point => {
      const [a, b] = [line[k - 1] ?? [x, y], line[k + 1] ?? [x, y]]
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
      const far = Math.hypot(dx, dy) || 1
      const w = wide(k / n) * sign
      return [x - (dy / far) * w, y + (dx / far) * w]
    })
  return [...side(1), ...side(-1).reverse()]
}
