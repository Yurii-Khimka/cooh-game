import type { CreatureBody, Edge } from './cellShape'
import type { Family } from './organism'

/** Half of the width and of the height of each form, for a radius of 1: things hold on to this edge. */
const SIZES: Record<Family, readonly [wide: number, high: number]> = {
  bean: [1, 0.85],
  flower: [0.95, 0.95],
  cloud: [0.98, 0.85],
  mushroom: [0.9, 0.92],
  drop: [0.85, 0.98],
  clover: [0.92, 0.92],
  caterpillar: [1.2, 0.56],
  sprout: [1.22, 0.56],
  sphere: [0.95, 0.95],
  pear: [0.82, 1],
  pumpkin: [1, 0.8],
  ringlet: [0.95, 0.85],
  jellyfish: [0.85, 0.72],
  dandelion: [0.95, 0.95],
  slipper: [1.05, 0.65],
  starlet: [0.9, 0.9],
}

const ellipse =
  (wide: number, high: number): Edge =>
  (angle) =>
    1 / Math.hypot(Math.cos(angle) / wide, Math.sin(angle) / high)

/** The body of an organism in pixels. It has one middle, where the food melts. */
export function organismBody(family: Family, radius: number): CreatureBody {
  const edge = ellipse(...SIZES[family])
  return { edge: (angle) => radius * edge(angle), places: [{ x: 0, y: 0 }], reach: radius }
}
