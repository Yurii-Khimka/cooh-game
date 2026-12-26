import { SHELL, type Layout } from '../rules/cellShape'
import type { Organelle } from '../rules/organelles'
import { ORGANELLE_RADIUS } from '../rules/organelles'
import { withAlpha } from './bubble'
import { placesInCell } from './cellPicture'
import {
  FULL,
  middleOf,
  outlineOf,
  place,
  soften,
  split,
  type Edge,
  type Point,
  type Site,
  type Spot,
} from './geometry'
import { paintGlass, paintGlow, paintLine, paintShine, shrink } from './glass'
import { drawOrganelle } from './organellePicture'

/** Organelles in a cell between others stand like in this look. */
export const TISSUE_LOOK = 0

/** What lies on the membrane, by the look of the cell. The names are in 11_ORGANISMS.md. */
type Skin = 'dots' | 'cilia' | 'rays' | 'lines' | 'layers'
const SKINS: readonly Skin[] = [
  'dots',
  'cilia',
  'dots',
  'dots',
  'lines',
  'layers',
  'rays',
  'dots',
  'lines',
  'dots',
]

export interface TissueCell extends Site {
  colour: string
  /** Null: another view draws them. */
  organelles: readonly Organelle[] | null
}

export interface Tissue {
  layout: Layout
  look: number
  /** The common outline of the cells. */
  edge: Edge
  cells: readonly TissueCell[]
}

/** Cells that share their walls, like under a microscope. Returns where each one is. */
export function paintTissue(
  ctx: CanvasRenderingContext2D,
  { layout, look, edge, cells }: Tissue,
  time: number,
): (Spot & { radius: number })[] {
  const colour = cells[0]?.colour ?? '#8FE3F0'
  const skin = SKINS[look] ?? 'dots'
  const live: Edge = (z) =>
    edge(z) * (1 + 0.012 * Math.sin(3 * z + time * 0.8) + 0.01 * Math.sin(5 * z - time * 0.6))
  const outline = outlineOf(live, 200)
  paintGlow(ctx, { x: 0, y: 0 }, 1.36, colour, 0.22)
  if (layout === 'embryo') {
    const shell = outlineOf((z) => live(z) + SHELL, 120)
    paintGlass(ctx, shell, { x: 0, y: 0 }, 1.1, colour, { fill: 0.28, line: 0.01, edge: 0.45 })
  }
  if (skin === 'cilia' || skin === 'rays') paintHairs(ctx, outline, colour, skin === 'rays', time)

  const moved = cells.map((cell, i) => ({
    ...cell,
    x: cell.x + 0.008 * Math.sin(time * 0.7 + i * 2),
    y: cell.y + 0.008 * Math.cos(time * 0.6 + i),
  }))
  return split(outline, moved, cells.length > 1 ? 0.02 : 0).map((part, i) => {
    const cell = moved[i]
    const points = soften(part, layout === 'brick' ? 0.085 : 0.075, 110)
    const middle = middleOf(points)
    if (!cell || points.length === 0) return middle
    paintGlass(ctx, points, middle, middle.radius * 1.15, cell.colour, { fill: 1, line: 0.013, edge: 0.92 })
    paintSkin(ctx, points, middle, skin, cell.colour)
    paintInside(ctx, points, middle, cell.organelles, time + i * 3)
    paintShine(ctx, points, middle, 0.55, 0.88)
    return middle
  })
}

function paintSkin(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  middle: Spot,
  skin: Skin,
  colour: string,
): void {
  paintLine(ctx, shrink(points, middle, 0.93), withAlpha(colour, 0.32), 0.007)
  if (skin === 'dots' || skin === 'cilia') {
    ctx.fillStyle = 'rgba(235, 250, 255, 0.6)'
    shrink(points, middle, 0.965).forEach((point, i) => {
      if (i % 2 === 0) dot(ctx, point, 0.0085)
    })
  }
  if (skin === 'layers') {
    for (const share of [0.8, 0.66]) {
      paintLine(ctx, shrink(points, middle, share), withAlpha(colour, 0.22), 0.006)
    }
  }
  if (skin === 'lines') {
    const inner = shrink(points, middle, 0.8)
    shrink(points, middle, 0.93).forEach((point, i) => {
      const end = inner[i]
      if (end && i % 4 === 0) paintLine(ctx, [point, end], withAlpha(colour, 0.4), 0.008, true)
    })
  }
}

function dot(ctx: CanvasRenderingContext2D, point: Point, radius: number): void {
  ctx.beginPath()
  ctx.arc(...point, radius, 0, FULL)
  ctx.fill()
}

/** Cilia are short and soft. Rays are longer, with a light at the end. */
function paintHairs(
  ctx: CanvasRenderingContext2D,
  outline: readonly Point[],
  colour: string,
  isRay: boolean,
  time: number,
): void {
  outline.forEach(([x, y], i) => {
    if (i % (isRay ? 8 : 3) !== 0) return
    const angle = Math.atan2(y, x) + Math.sin(time * 2 + i * 0.3) * (isRay ? 0.1 : 0.25)
    const [dx, dy] = place(angle, isRay ? 0.16 : 0.1)
    const end: Point = [x + dx, y + dy]
    paintLine(ctx, [[x, y], end], withAlpha(colour, 0.55), 0.009, true)
    if (!isRay) return
    ctx.fillStyle = withAlpha(colour, 0.9)
    dot(ctx, end, 0.017)
  })
}

function paintInside(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  middle: Spot & { radius: number },
  organelles: readonly Organelle[] | null,
  time: number,
): void {
  let [wide, high] = [0, 0]
  for (const [x, y] of points) {
    wide = Math.max(wide, Math.abs(x - middle.x))
    high = Math.max(high, Math.abs(y - middle.y))
  }
  for (let i = 0; i < 14; i++) {
    const [x, y] = place(i * 2.4, Math.sqrt((i + 0.5) / 14) * 0.78)
    ctx.fillStyle = `rgba(255, 226, 168, ${0.2 + 0.3 * Math.abs(Math.sin(time * 0.7 + i))})`
    dot(ctx, [middle.x + x * wide, middle.y + y * high], 0.006 + (i % 3) * 0.003)
  }
  paintGlow(ctx, middle, middle.radius * 0.6, '#FFE2A8', 0.28)
  if (!organelles) return
  const { places, size } = placesInCell(TISSUE_LOOK, time)
  organelles.forEach((organelle, i) => {
    const spot = places[i]
    if (!spot) return
    const { image, reach } = organellePicture(organelle)
    const half = size * middle.radius * reach
    ctx.save()
    ctx.translate(middle.x + spot.x * middle.radius, middle.y + spot.y * middle.radius)
    ctx.rotate(Math.sin(time * 0.4 + i * 2) * 0.09)
    ctx.drawImage(image, -half, -half, half * 2, half * 2)
    ctx.restore()
  })
}

const pictures = new WeakMap<Organelle, { image: HTMLCanvasElement; reach: number }>()

/** The drawing of an organelle, kept as long as the organelle lives. */
export function organellePicture(organelle: Organelle): { image: HTMLCanvasElement; reach: number } {
  const known = pictures.get(organelle)
  if (known) return known
  const texture = drawOrganelle(organelle)
  const picture = {
    image: texture.source.resource as HTMLCanvasElement,
    reach: texture.width / 2 / ORGANELLE_RADIUS,
  }
  // Only the drawing is needed, not its place on the graphics card.
  texture.destroy()
  pictures.set(organelle, picture)
  return picture
}
