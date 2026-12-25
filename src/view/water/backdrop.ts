import { Container, Sprite, Texture } from 'pixi.js'
import type { Size } from '../../rules/motion'
import { drawTexture } from '../bubble'

/** Soft gradients do not need every pixel: they are drawn small and stretched. */
const SHARPNESS = 0.5

interface Glow {
  x: number
  y: number
  radius: number
  stops: readonly (readonly [number, string])[]
}

/** One soft round gradient over the screen. It is drawn again only when the window changes its size. */
export class Backdrop extends Container {
  private readonly sprite = new Sprite()

  constructor(private readonly glowFor: (size: Size) => Glow) {
    super()
    this.addChild(this.sprite)
  }

  resize(size: Size, share = 1): void {
    const width = size.width * share
    const { x, y, radius, stops } = this.glowFor(size)
    const old = this.sprite.texture
    this.sprite.texture = drawTexture(width, size.height, SHARPNESS, (ctx) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
      for (const [offset, colour] of stops) gradient.addColorStop(offset, colour)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width + 2, size.height + 2)
    })
    if (old !== Texture.EMPTY) old.destroy(true)
    this.sprite.setSize(width, size.height)
  }
}
