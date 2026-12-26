import { createRandom } from './random'

/** Ten families of form. Source: discovering/11_ORGANISMS.md → The look. */
export const FAMILIES = [
  'drop',
  'flower',
  'cloud',
  'veil',
  'star',
  'ring',
  'spiral',
  'chain',
  'coral',
  'shell',
] as const
export type Family = (typeof FAMILIES)[number]

/** Everything that the seed decides about the look. */
export interface OrganismForm {
  seed: number
  family: Family
  lobes: number
  twist: number
  /** Width to height. */
  stretch: number
  /** Lines inside the body. */
  layers: number
  /** Angles that turn the parts of the form. */
  phases: readonly number[]
  /** Numbers from 0 to 1 that make the parts bigger or smaller. */
  sizes: readonly number[]
  threads: { count: number; length: number }
  /** The round parts of a cloud. */
  puffs: readonly { angle: number; distance: number; radius: number }[]
  dots: number
  /** How far the four cores stand from the middle. */
  cores: number
}

/** The same seed always gives the same form. Never change the order of the calls: old organisms would look different. */
export function formOf(seed: number): OrganismForm {
  const random = createRandom(seed)
  const whole = (from: number, count: number): number => from + Math.floor(random() * count)
  const six = (size: number): number[] => Array.from({ length: 6 }, () => random() * size)
  const family = FAMILIES[whole(0, FAMILIES.length)] ?? 'drop'
  const lobes = family === 'star' ? whole(5, 6) : whole(3, 5)
  const twist = (random() - 0.5) * 1.5
  const stretch = 0.8 + random() * 0.45
  const layers = whole(2, 4)
  const phases = six(Math.PI * 2)
  const sizes = six(1)
  const hasThreads = random() < 0.45
  const count = family === 'veil' ? whole(7, 7) : hasThreads ? lobes * whole(1, 2) : 0
  const threads = { count, length: 0.35 + random() * 0.6 }
  const puffs = Array.from({ length: whole(4, 4) }, () => ({
    angle: random() * Math.PI * 2,
    distance: 0.35 + random() * 0.3,
    radius: 0.3 + random() * 0.25,
  }))
  const dots = random() < 0.6 ? whole(14, 30) : 0
  const cores = 0.22 + random() * 0.1
  return { seed, family, lobes, twist, stretch, layers, phases, sizes, threads, puffs, dots, cores }
}
