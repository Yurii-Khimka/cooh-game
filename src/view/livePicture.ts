import { Sprite, Texture } from 'pixi.js'

/** So many pictures a second are enough for slow life. */
const FRAME = 1 / 30
/** Picture dots in one game pixel: fewer on a simple screen, so a weak computer has less to do. */
const SHARPNESS = Math.min(2, Math.max(1.5, globalThis.devicePixelRatio || 1))

export type Paint = (ctx: CanvasRenderingContext2D) => void

/** A sprite that is painted again and again: for soft bodies that change their form. */
export class LivePicture extends Sprite {
  private readonly ctx: CanvasRenderingContext2D
  private wait = 0
  /** The frame of the screen in which some picture was painted last. */
  private static busyFrame: CSSNumberish | null = null
  private hasYielded = false

  /** `half`: from the middle to the edge of the picture, in game pixels. */
  constructor(
    private readonly half: number,
    private readonly frame = FRAME,
  ) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = Math.round(half * 2 * SHARPNESS)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('No 2D canvas for a picture')
    super({ texture: Texture.from({ resource: canvas, resolution: SHARPNESS }, true), anchor: 0.5 })
    this.ctx = ctx
  }

  /** `unit`: how many game pixels the painter calls 1. */
  paint(seconds: number, unit: number, paint: Paint): void {
    this.wait -= seconds
    if (this.wait > 0) return
    // Two pictures in one frame could make it late: the second one waits, and then they take turns.
    const now = document.timeline.currentTime
    if (now !== null && now === LivePicture.busyFrame && !this.hasYielded) {
      this.hasYielded = true
      return
    }
    LivePicture.busyFrame = now
    this.hasYielded = false
    this.wait = this.frame
    const { ctx, half } = this
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    const scale = unit * SHARPNESS
    ctx.setTransform(scale, 0, 0, scale, half * SHARPNESS, half * SHARPNESS)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    paint(ctx)
    this.texture.source.update()
  }

  remove(): void {
    this.destroy({ texture: true, textureSource: true })
  }
}
