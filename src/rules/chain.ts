import { CHAIN } from './balance'

/** An amino acid of the chain is a ball of this size. */
export const BEAD_RADIUS = 40
/** Between the middles of two neighbours, and between two turns of the coil. */
const BEAD_STEP = 92

interface Point {
  x: number
  y: number
}

export interface ChainShape {
  places: readonly Point[]
  /** From the middle to the outer edge. */
  reach: number
}

const known = new Map<number, ChainShape>()

/**
 * The chain folds into a soft coil, as a real protein does, so ten amino acids still fit on the screen.
 * The middle of the coil is at 0, 0.
 */
export function chainShape(length: number): ChainShape {
  let shape = known.get(length)
  if (!shape) {
    shape = coil(length)
    known.set(length, shape)
  }
  return shape
}

function coil(length: number): ChainShape {
  const places: Point[] = []
  let angle = 0
  for (let i = 0; i < length; i++) {
    const at = (a: number): Point => {
      const distance = BEAD_STEP * (0.5 + a / (Math.PI * 2))
      return { x: Math.cos(a) * distance, y: Math.sin(a) * distance }
    }
    const last = places.at(-1)
    if (last) {
      while (Math.hypot(at(angle).x - last.x, at(angle).y - last.y) < BEAD_STEP) angle += 0.005
    }
    places.push(at(angle))
  }
  const middle = {
    x: (Math.min(...places.map(({ x }) => x)) + Math.max(...places.map(({ x }) => x))) / 2,
    y: (Math.min(...places.map(({ y }) => y)) + Math.max(...places.map(({ y }) => y))) / 2,
  }
  const moved = places.map(({ x, y }) => ({ x: x - middle.x, y: y - middle.y }))
  return { places: moved, reach: Math.max(...moved.map(({ x, y }) => Math.hypot(x, y))) + BEAD_RADIUS }
}

export interface PlayerChain extends ChainShape {
  /** How big the coil is, compared with the full one. */
  scale: number
  /** The radius of one ball. */
  bead: number
}

const fitted = new Map<number, PlayerChain>()

/** The chain of the player. A long one is drawn smaller, so it is never much bigger than an organism. */
export function playerChain(length: number): PlayerChain {
  let chain = fitted.get(length)
  if (!chain) {
    const { places, reach } = chainShape(length)
    const { from, perAcid } = CHAIN.size
    const scale = Math.min(1, (from + perAcid * length) / reach)
    chain = {
      places: places.map(({ x, y }) => ({ x: x * scale, y: y * scale })),
      reach: reach * scale,
      scale,
      bead: BEAD_RADIUS * scale,
    }
    fitted.set(length, chain)
  }
  return chain
}
