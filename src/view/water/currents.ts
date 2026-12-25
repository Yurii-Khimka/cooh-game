import { Container } from 'pixi.js'
import type { Size } from '../../rules/motion'
import { theme } from '../theme'
import { Ribbon } from './ribbon'

const GAP = 30

/** Wide light waves that slowly move across the water. */
export class Currents extends Container<Ribbon> {
  private size: Size = { width: 0, height: 0 }

  resize(size: Size): void {
    this.size = size
    for (const ribbon of this.removeChildren()) ribbon.destroy({ texture: true, textureSource: true })
    const count = Math.ceil((size.width + GAP * 2) / GAP) + 1
    for (let k = 0; k < theme.currents.count; k++) {
      this.addChild(new Ribbon(count, 18 - k * 5, theme.currents.colour, 0.05 + k * 0.015))
    }
  }

  update(time: number): void {
    this.children.forEach((ribbon, k) => {
      const level = this.size.height * (0.35 + k * 0.18)
      ribbon.points.forEach((point, i) => {
        const x = (i - 1) * GAP
        point.x = x
        point.y = level + Math.sin(x * 0.004 + time * 0.25 + k) * 40 + Math.sin(x * 0.011 + k * 2) * 14
      })
    })
  }
}
