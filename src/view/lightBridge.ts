import { Graphics } from 'pixi.js'
import { createRandom } from '../rules/random'
import type { Spot } from './geometry'
import { theme } from './theme'

const PARTS = 14

/** Thin soft whiskers of light that appear between two organisms. They look like the light from the source, only small. */
export class LightBridge extends Graphics {
  /** `from` and `to`: the middles; `edges`: where the bodies end on the line between them, from 0 to 1. */
  update(from: Spot, to: Spot, edges: readonly [number, number], strength: number, time: number): void {
    this.visible = strength > 0.02
    if (!this.visible) return
    this.clear()
    const { count, life, inside, spread, bend, widths, alpha } = theme.guest.whiskers
    const colours = [theme.guest.glow, theme.stream.colour]
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const distance = Math.hypot(dx, dy) || 1
    const [ux, uy] = [dx / distance, dy / distance]
    for (let i = 0; i < count; i++) {
      // Each whisker grows out, lives for a moment and melts; then another one comes a little aside.
      const age = time / life + i * 0.618
      const part = age % 1
      const random = createRandom(Math.floor(age) * 31 + i * 1009 + 1)
      const light = Math.sin(part * Math.PI) * strength
      const side = (((i + 0.5) / count) * 2 - 1) * spread + (random() - 0.5) * 8
      const curve = (random() - 0.5) * 2 * bend
      const first = edges[0] * distance - inside * (0.6 + 0.4 * random())
      const last = edges[1] * distance + inside * (0.6 + 0.4 * random())
      // Half of them grow from the player, half from the guest.
      const grown = 1 - (1 - Math.min(1, part * 2.2)) ** 2
      const [begin, end] =
        i % 2 ? [last, last + (first - last) * grown] : [first, first + (last - first) * grown]
      for (let j = 0; j < PARTS; j++) {
        const t = j / (PARTS - 1)
        const along = begin + (end - begin) * t
        const across = side + Math.sin(t * Math.PI) * curve + Math.sin(time * 1.6 + t * 3 + i) * 1.5
        const x = from.x + ux * along - uy * across
        const y = from.y + uy * along + ux * across
        if (j === 0) this.moveTo(x, y)
        else this.lineTo(x, y)
      }
      const width = widths[i % widths.length] ?? 2
      this.stroke({ width, color: colours[i % 2], alpha: alpha * light, cap: 'round', join: 'round' })
    }
  }
}
