import { Container, Graphics } from 'pixi.js'
import type { Size } from '../../rules/motion'
import type { Random } from '../../rules/random'
import { theme } from '../theme'

const MARGIN = 60

interface Drifter {
  shape: Graphics
  speed: number
}

/** Pale molecule shapes far behind. They only decorate the water. */
export class PaleMolecules extends Container {
  private readonly drifters: Drifter[]
  private size: Size = { width: 1, height: 1 }

  constructor(random: Random) {
    super()
    this.drifters = Array.from({ length: theme.paleMolecules.count }, () => {
      const shape = drawMolecule(5 + random() * 9, 2 + Math.floor(random() * 3), random)
      shape.position.set(random(), random())
      shape.rotation = random() * 6
      shape.alpha = 0.06 + random() * 0.08
      this.addChild(shape)
      return { shape, speed: 3 + random() * 7 }
    })
  }

  resize(size: Size): void {
    for (const { shape } of this.drifters) {
      shape.x *= size.width / this.size.width
      shape.y *= size.height / this.size.height
    }
    this.size = size
  }

  update(seconds: number): void {
    for (const { shape, speed } of this.drifters) {
      shape.x -= speed * seconds
      shape.rotation += 0.05 * seconds
      if (shape.x < -MARGIN) shape.x = this.size.width + MARGIN
    }
  }
}

function drawMolecule(radius: number, arms: number, random: Random): Graphics {
  const { colour } = theme.paleMolecules
  const shape = new Graphics()
  const ends = Array.from({ length: arms }, (_, i) => {
    const angle = (i / arms) * Math.PI * 2 + random() * 0.6
    return { x: Math.cos(angle) * radius * 2.2, y: Math.sin(angle) * radius * 2.2 }
  })
  for (const { x, y } of ends) shape.moveTo(0, 0).lineTo(x, y)
  shape.stroke({ color: colour, width: radius * 0.35 })
  shape.circle(0, 0, radius).fill(colour)
  for (const { x, y } of ends) shape.circle(x, y, radius * 0.7).fill(colour)
  return shape
}
