import { MeshRope, Point, type Texture } from 'pixi.js'
import { drawTexture } from '../bubble'

/** A clear line above and below keeps the edges of the ribbon soft. */
const SOFT_EDGE = 2

/** A long soft band. Move its points; the shape follows by itself. */
export class Ribbon extends MeshRope {
  readonly points: Point[]

  constructor(pointCount: number, width: number, colour: string, alpha: number) {
    const points = Array.from({ length: pointCount }, () => new Point())
    super({ texture: band(width), points })
    this.points = points
    this.tint = colour
    this.alpha = alpha
  }
}

function band(width: number): Texture {
  return drawTexture(4, width + SOFT_EDGE * 2, 1, (ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, SOFT_EDGE, 4, width)
  })
}
