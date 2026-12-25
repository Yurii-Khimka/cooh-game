import { Container, Sprite, Texture } from 'pixi.js'
import { theme } from './theme'

/** Soft gradients do not need every pixel: they are drawn small once and stretched. */
const TEXTURE_SCALE = 0.5

type Stops = readonly (readonly [number, string])[]

function fillRadial(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  stops: Stops,
  width: number,
  height: number,
): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  for (const [offset, colour] of stops) gradient.addColorStop(offset, colour)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

/** The water behind everything: a deep gradient and the warm light of the energy source. */
export class Water extends Container {
  private readonly sprite = new Sprite()

  constructor() {
    super()
    this.addChild(this.sprite)
  }

  resize(width: number, height: number): void {
    const w = Math.max(1, Math.round(width * TEXTURE_SCALE))
    const h = Math.max(1, Math.round(height * TEXTURE_SCALE))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('No 2D canvas for the water texture')

    const { water, energySource } = theme
    fillRadial(ctx, w * water.centre.x, h * water.centre.y, Math.max(w, h) * water.radius, water.stops, w, h)
    fillRadial(ctx, 0, h / 2, h * energySource.radius, energySource.stops, w * energySource.maxWidth, h)

    const old = this.sprite.texture
    this.sprite.texture = Texture.from(canvas, true)
    if (old !== Texture.EMPTY) old.destroy(true)
    this.sprite.setSize(width, height)
  }
}
