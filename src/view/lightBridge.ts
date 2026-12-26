import { Container } from 'pixi.js'
import type { Spot } from './geometry'
import { theme } from './theme'
import { Ribbon } from './water/ribbon'

const POINTS = 28

/** Rays of light between two organisms that hold each other: the same soft ribbons that come from the source. */
export class LightBridge extends Container<Ribbon> {
  constructor() {
    super()
    theme.guest.rays.forEach(({ width, alpha }, i) => {
      const colour = i % 2 ? theme.stream.colour : theme.guest.glow
      // Light adds to light, so gold stays gold on the blue water.
      this.addChild(new Ribbon(POINTS, width, colour, alpha, true)).blendMode = 'add'
    })
  }

  /** `strength`: from 0, no light, to 1. */
  update(from: Spot, to: Spot, strength: number, time: number): void {
    this.visible = strength > 0.02
    if (!this.visible) return
    this.alpha = strength
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const distance = Math.hypot(dx, dy) || 1
    const [nx, ny] = [-dy / distance, dx / distance]
    this.children.forEach((ribbon, i) => {
      const bend =
        (theme.guest.rays[i]?.bend ?? 0) * (0.4 + 0.6 * strength) + Math.sin(time * 0.8 + i * 1.7) * 5
      ribbon.points.forEach((point, j) => {
        const t = j / (POINTS - 1)
        // A slow wave runs along the ray, so the light seems to flow.
        const wave = Math.sin(t * 6 - time * 2.2 + i * 2.1) * 6
        const side = Math.sin(t * Math.PI) * (bend + wave)
        point.x = from.x + dx * t + nx * side
        point.y = from.y + dy * t + ny * side
      })
    })
  }
}
