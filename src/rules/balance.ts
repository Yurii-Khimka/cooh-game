import type { AtomKind } from './atoms'

/** Every energy number of the game. They must match discovering/06_ENERGY_MATH.md. */
export const BALANCE = {
  energyAtStart: 120,
  income: { always: 0.25, perOxygen: 0.15 },
  spark: { energy: 40, first: 8, every: { from: 14, to: 26 } },
  atomPrice: { H: 180, O: 240, N: 420, C: 500 } satisfies Record<AtomKind, number>,
  /** Each atom the player already has makes the next one more expensive. */
  growthPerAtom: 0.22,
  store: { timesDearestAtom: 1.4, perCarbon: 200 },
} as const
