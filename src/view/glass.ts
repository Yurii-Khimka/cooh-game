import { withAlpha } from './bubble'
import { FULL, type Point, type Spot } from './geometry'

/** Glass and light for soft bodies. Everything is painted for a body of about radius 1. */

/** `part` of the second colour in the first one. */
export function mix(one: string, two: string, part: number): string {
  const channels = (colour: string): number[] =>
    [1, 3, 5].map((start) => Number.parseInt(colour.slice(start, start + 2), 16))
  const other = channels(two)
  const mixed = channels(one).map((value, i) => Math.round(value + ((other[i] ?? 0) - value) * part))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export function trace(ctx: CanvasRenderingContext2D, points: readonly Point[], isOpen = false): void {
  ctx.beginPath()
  for (const point of points) ctx.lineTo(...point)
  if (!isOpen) ctx.closePath()
}

export function paintLine(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  colour: string,
  width: number,
  isOpen = false,
): void {
  trace(ctx, points, isOpen)
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.stroke()
}

export function paintGlow(
  ctx: CanvasRenderingContext2D,
  { x, y }: Spot,
  radius: number,
  colour: string,
  alpha: number,
): void {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, withAlpha(colour, alpha))
  glow.addColorStop(1, withAlpha(colour, 0))
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, FULL)
  ctx.fill()
}

export function paintBall(
  ctx: CanvasRenderingContext2D,
  { x, y }: Spot,
  radius: number,
  colour: string,
  alpha = 1,
): void {
  const glass = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.05, x, y, radius)
  glass.addColorStop(0, `rgba(255, 255, 255, ${0.9 * alpha})`)
  glass.addColorStop(0.45, withAlpha(colour, 0.85 * alpha))
  glass.addColorStop(1, withAlpha(colour, 0.45 * alpha))
  ctx.fillStyle = glass
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, FULL)
  ctx.fill()
}

/** A soft glass body with light from the top left. `size`: about its radius. */
export function paintGlass(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  { x, y }: Spot,
  size: number,
  colour: string,
  { fill, line, edge }: { fill: number; line: number; edge: number },
): void {
  const glass = ctx.createRadialGradient(x - size * 0.4, y - size * 0.5, size * 0.05, x, y, size * 1.25)
  glass.addColorStop(0, `rgba(255, 255, 255, ${0.42 * fill})`)
  glass.addColorStop(0.35, withAlpha(colour, 0.4 * fill))
  glass.addColorStop(1, withAlpha(colour, 0.2 * fill))
  trace(ctx, points)
  ctx.fillStyle = glass
  ctx.fill()
  ctx.strokeStyle = withAlpha(colour, edge)
  ctx.lineWidth = line
  ctx.stroke()
}

/** The part of the edge that looks to the top left shines. */
export function paintShine(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  middle: Spot,
  alpha: number,
  share: number,
): void {
  const count = points.length
  const towards = ([x, y]: Point): number => -(x - middle.x) - (y - middle.y) * 1.2
  let best = 0
  points.forEach((point, i) => {
    if (towards(point) > towards(points[best] ?? point)) best = i
  })
  const half = Math.round(count * 0.07)
  const arc = Array.from({ length: half * 2 + 1 }, (_, i) => points[(best - half + i + count) % count])
  paintLine(
    ctx,
    shrink(
      arc.filter((point) => point !== undefined),
      middle,
      share,
    ),
    `rgba(255, 255, 255, ${alpha})`,
    0.02,
    true,
  )
}

export const shrink = (points: readonly Point[], { x, y }: Spot, share: number): Point[] =>
  points.map((point) => [x + (point[0] - x) * share, y + (point[1] - y) * share])
