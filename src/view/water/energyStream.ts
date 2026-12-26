import { Container } from 'pixi.js'
import type { Body, Size } from '../../rules/motion'
import { theme } from '../theme'
import { Ribbon } from './ribbon'

const POINTS = 32

/** Ribbons of light from the energy source to the player. */
export class EnergyStream extends Container<Ribbon> {
  constructor(colour: string = theme.stream.colour) {
    super()
    for (let k = 0; k < theme.stream.count; k++) {
      this.addChild(new Ribbon(POINTS, 10 - k * 3, colour, 0.1 - k * 0.025))
    }
  }

  update(time: number, player: Pick<Body, 'x' | 'y' | 'radius'>, size: Size): void {
    const middle = size.height / 2
    this.children.forEach((ribbon, k) => {
      const offset = (k - 1) * 26
      const x1 = size.width * 0.15
      const y1 = middle + offset * 3 + Math.sin(time * 0.8 + k) * 30
      const x2 = player.x - 180
      const y2 = player.y + offset + Math.cos(time * 0.6 + k) * 30
      const x3 = player.x - player.radius * 0.6
      const y3 = player.y + offset * 0.3
      ribbon.points.forEach((point, i) => {
        const t = i / (POINTS - 1)
        point.x = curve(t, 0, x1, x2, x3)
        point.y = curve(t, middle + offset * 2, y1, y2, y3)
      })
    })
  }
}

function curve(t: number, a: number, b: number, c: number, d: number): number {
  const s = 1 - t
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d
}
