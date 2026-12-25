import { Sprite, Texture } from 'pixi.js'
import { theme } from './theme'

/** The glow around a bubble reaches this many radii. */
const GLOW_REACH = 2.1
/** Drawn larger than shown, so the edge stays sharp on dense screens. */
const SHARPNESS = 2

interface BubbleLook {
  radius: number
  colour: string
  glow: number
  letter?: string
}

const textures = new Map<string, Texture>()

/** A glass bubble. Each look is drawn once and then shared. */
export function createBubble(look: BubbleLook): Sprite {
  const key = JSON.stringify(look)
  let texture = textures.get(key)
  if (!texture) {
    texture = drawBubble(look)
    textures.set(key, texture)
  }
  const sprite = new Sprite(texture)
  sprite.anchor.set(0.5)
  return sprite
}

export function withAlpha(colour: string, alpha: number): string {
  const value = Number.parseInt(colour.slice(1), 16)
  return `rgba(${value >> 16}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

/** Makes a texture from a small 2D drawing. Sizes are in game pixels. */
export function drawTexture(
  width: number,
  height: number,
  sharpness: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(width * sharpness))
  canvas.height = Math.max(1, Math.ceil(height * sharpness))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No 2D canvas for a texture')
  ctx.scale(sharpness, sharpness)
  draw(ctx)
  return Texture.from({ resource: canvas, resolution: sharpness }, true)
}

function drawBubble(look: BubbleLook): Texture {
  const half = Math.ceil(look.radius * GLOW_REACH) + 1
  return drawTexture(half * 2, half * 2, SHARPNESS, (ctx) => {
    ctx.translate(half, half)
    paintBubble(ctx, look)
  })
}

/** Paints a glass bubble around 0, 0. */
export function paintBubble(
  ctx: CanvasRenderingContext2D,
  { radius, colour, glow, letter }: BubbleLook,
): void {
  const circle = (size: number): void => {
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
  }

  const halo = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * GLOW_REACH)
  halo.addColorStop(0, withAlpha(colour, glow))
  halo.addColorStop(1, withAlpha(colour, 0))
  ctx.fillStyle = halo
  circle(radius * GLOW_REACH)
  ctx.fill()

  const glass = ctx.createRadialGradient(-radius * 0.35, -radius * 0.4, radius * 0.1, 0, 0, radius)
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.55)')
  glass.addColorStop(0.35, withAlpha(colour, 0.45))
  glass.addColorStop(1, withAlpha(colour, 0.14))
  ctx.fillStyle = glass
  circle(radius)
  ctx.fill()
  ctx.strokeStyle = withAlpha(colour, 0.85)
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.78, Math.PI * 1.1, Math.PI * 1.45)
  ctx.stroke()

  if (letter) {
    ctx.fillStyle = theme.text
    ctx.font = `${theme.font.weight} ${Math.round(radius * 0.85)}px ${theme.font.name}, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter, 0, 1)
  }
}
