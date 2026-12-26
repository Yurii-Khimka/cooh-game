import { bodyOf, groupEdge, GROUP_UNIT, GROUPS } from '../rules/cellShape'
import { BEAD_RADIUS, chainShape } from '../rules/chain'
import type { AcidName } from '../rules/acids'
import type { Cell } from '../rules/cell'
import { bodiesOf } from '../rules/cell'
import { clusterShape, ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import { chainOf } from '../rules/sleep'
import type { RareFamily } from '../rules/path'
import type { Save } from '../rules/save'
import { withAlpha } from './bubble'
import { coloursOf } from './creatureColours'
import { FULL } from './geometry'
import { paintBall, paintGlow } from './glass'
import { createEvolvedPainter } from './evolutionMarks'
import { createPainter, PAINTER_REACH } from './organismPicture'
import { organismColours } from './organismView'
import { theme } from './theme'
import { organellePicture, paintTissue } from './tissuePicture'

/** A still picture of a creature, for the page with all creatures. */
const SHARPNESS = 2
/** From the middle of the picture to its edge, in units of a body. A shell has nothing around it, so it fills the picture. */
const REACH = 1.45
const SHELL_REACH = 1.06
/** In its sleep the creature is small and has a clear shell around it. */
const ASLEEP = 0.62
export const SHELL_RADIUS = 1

export function drawPortrait(save: Save, isAsleep: boolean, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size * SHARPNESS
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const unit = (size * SHARPNESS) / 2 / (isAsleep ? SHELL_REACH : REACH)
  ctx.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.save()
  if (isAsleep) ctx.scale(ASLEEP, ASLEEP)
  const { organism, cell, organelles } = save
  if (organism && cell) {
    const colours = organismColours(cell, organelles)
    const { paint, reach } = createEvolvedPainter(organism, colours)
    // Long feelers fit in the picture too.
    ctx.scale(PAINTER_REACH / reach, PAINTER_REACH / reach)
    paint(ctx, colours, 2)
  } else if (cell) paintCells(ctx, cell, organelles)
  else if (organelles.length > 0) paintOrganelles(ctx, organelles)
  else paintChain(ctx, chainOf(save))
  ctx.restore()
  if (isAsleep) paintShell(ctx, coloursOf(organelles)[0])
  return canvas
}

/** The dark shape of a rare form that the player does not have yet. */
export function drawSilhouette(family: RareFamily, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size * SHARPNESS
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const unit = (size * SHARPNESS) / 2 / REACH
  ctx.setTransform(unit, 0, 0, unit, canvas.width / 2, canvas.height / 2)
  ctx.lineCap = ctx.lineJoin = 'round'
  const { main, deep } = theme.rare.shadow
  createPainter(family, theme.rare.seed)(ctx, { main, deep, mothers: [deep, deep, deep, deep] }, 2)
  // Everything becomes one dark colour; only its light and shade stay a little.
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = theme.rare.shadow.cover
  ctx.fillRect(-REACH, -REACH, REACH * 2, REACH * 2)
  return canvas
}

export function paintCells(
  ctx: CanvasRenderingContext2D,
  cell: Cell,
  organelles: readonly Organelle[],
  time = 2,
): void {
  const { look, layout } = cell
  const all = bodiesOf(cell, organelles)
  const shape = GROUPS[layout][all.length - 1] ?? GROUPS.brick[0]
  const alone = bodyOf(look, layout, 1)
  paintTissue(
    ctx,
    {
      layout: all.length > 1 ? layout : 'brick',
      look,
      edge: all.length > 1 ? groupEdge(shape) : (angle) => alone.edge(angle) / GROUP_UNIT,
      cells: all.map((one, i) => ({
        ...(shape.places[i] ?? { x: 0, y: 0 }),
        weight: 0,
        colour: coloursOf(one.organelles)[0],
        organelles: one.organelles,
      })),
    },
    time,
  )
}

function paintOrganelles(ctx: CanvasRenderingContext2D, organelles: readonly Organelle[]): void {
  const { places, reach, scale: size } = clusterShape(organelles.length)
  const scale = 1 / Math.max(reach, ORGANELLE_RADIUS * 1.4)
  organelles.forEach((organelle, i) => {
    const { image, reach: glow } = organellePicture(organelle)
    const half = ORGANELLE_RADIUS * size * glow * scale
    const { x, y } = places[i] ?? { x: 0, y: 0 }
    ctx.drawImage(image, x * scale - half, y * scale - half, half * 2, half * 2)
  })
}

function paintChain(ctx: CanvasRenderingContext2D, chain: readonly AcidName[]): void {
  const { places, reach } = chainShape(chain.length)
  const scale = 1 / Math.max(reach, BEAD_RADIUS * 1.8)
  chain.forEach((name, i) => {
    const { x, y } = places[i] ?? { x: 0, y: 0 }
    const spot = { x: x * scale, y: y * scale }
    paintGlow(ctx, spot, BEAD_RADIUS * scale * 1.7, theme.acids[name], 0.3)
    paintBall(ctx, spot, BEAD_RADIUS * scale * 0.9, theme.acids[name])
  })
}

/** The clear shell of a sleeping creature, like the shell of a spore. Under it the light is weaker. */
export function paintShell(ctx: CanvasRenderingContext2D, colour: string): void {
  const circle = (radius: number): void => {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, FULL)
  }
  const shade = ctx.createRadialGradient(-0.35, -0.4, 0.05, 0, 0, SHELL_RADIUS)
  shade.addColorStop(0, 'rgba(190, 225, 240, 0.16)')
  shade.addColorStop(0.5, 'rgba(8, 34, 52, 0.42)')
  shade.addColorStop(1, 'rgba(8, 34, 52, 0.62)')
  ctx.fillStyle = shade
  circle(SHELL_RADIUS)
  ctx.fill()
  ctx.strokeStyle = withAlpha(colour, 0.75)
  ctx.lineWidth = 0.03
  ctx.stroke()
  ctx.strokeStyle = withAlpha(colour, 0.35)
  ctx.lineWidth = 0.014
  circle(SHELL_RADIUS * 0.9)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 0.028
  ctx.beginPath()
  ctx.arc(0, 0, SHELL_RADIUS * 0.82, Math.PI * 1.08, Math.PI * 1.4)
  ctx.stroke()
}
