import { Sprite } from 'pixi.js'
import type { Size } from '../rules/motion'
import { drawTexture } from './bubble'
import { theme } from './theme'

const TEXTURE_SIZE = 1024

/** The dark before life: only the player is seen in its own light. */
export class Darkness extends Sprite {
  private strength = 1

  constructor() {
    super()
    this.anchor.set(0.5)
    this.visible = false
  }

  /** The dark reaches every corner wherever the player is, also when the window grows. */
  start(size: Size): void {
    const { screen } = window
    const width = Math.max(size.width, size.height, screen.width, screen.height) * 2.5
    const scale = TEXTURE_SIZE / width
    const { colour, light, edge } = theme.darkness
    this.texture = drawTexture(TEXTURE_SIZE, TEXTURE_SIZE, 1, (ctx) => {
      const middle = TEXTURE_SIZE / 2
      const glow = ctx.createRadialGradient(middle, middle, light * scale, middle, middle, edge * scale)
      glow.addColorStop(0, `rgba(${colour}, 0)`)
      glow.addColorStop(1, `rgba(${colour}, 0.96)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE)
    })
    this.width = width
    this.height = width
    this.strength = 1
    this.visible = true
  }

  update(isDark: boolean, seconds: number, x: number, y: number): void {
    if (!this.visible) return
    this.position.set(x, y)
    if (!isDark) this.strength -= seconds / theme.darkness.fade
    this.alpha = Math.max(0, this.strength)
    if (this.strength > 0) return
    this.visible = false
    this.texture.destroy(true)
  }
}
