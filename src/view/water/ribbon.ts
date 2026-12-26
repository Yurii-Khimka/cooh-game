import { MeshRope, Point, type Texture } from 'pixi.js'
import { drawTexture } from '../bubble'

/** A clear line above and below keeps the edges of the ribbon soft. */
const SOFT_EDGE = 2

/** A long soft band. Move its points; the shape follows by itself. */
export class Ribbon extends MeshRope {
  readonly points: Point[]

  /** `fades`: both ends melt into the water. */
  constructor(pointCount: number, width: number, colour: string, alpha: number, fades = false) {
    const points = Array.from({ length: pointCount }, () => new Point())
    super({ texture: fades ? fadingBand(width) : band(width), points })
    this.points = points
    this.tint = colour
    this.alpha = alpha
  }
}

function fadingBand(width: number): Texture {
  return drawTexture(64, width + SOFT_EDGE * 2, 1, (ctx) => {
    const light = ctx.createLinearGradient(0, 0, 64, 0)
    light.addColorStop(0, 'rgba(255, 255, 255, 0)')
    light.addColorStop(0.3, '#ffffff')
    light.addColorStop(0.7, '#ffffff')
    light.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = light
    ctx.fillRect(0, SOFT_EDGE, 64, width)
  })
}

function band(width: number): Texture {
  return drawTexture(4, width + SOFT_EDGE * 2, 1, (ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, SOFT_EDGE, 4, width)
  })
}
