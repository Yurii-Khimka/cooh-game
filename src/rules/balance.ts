import type { AtomKind } from './atoms'

/** Every energy number of the game. They must match discovering/06_ENERGY_MATH.md. */
export const BALANCE = {
  energyAtStart: 120,
  income: { always: 0.25, perOxygen: 0.15 },
  spark: { energy: 40, first: 8, every: { from: 14, to: 26 } },
  /** While the game is closed. Source: 06_ENERGY_MATH.md → While the game is closed. */
  away: {
    /** First only energy: a share of the normal income, in seconds of absence. */
    share: 0.5,
    least: 30,
    most: 8 * 3600,
    /** After that so many seconds of absence are worth one second of play. */
    pace: 16,
    /** Energy per second from sparks, as a typical player catches them. */
    sparks: 1,
    /** Seconds of play to find the next one. */
    findAtom: 30,
    findAcid: 90,
  },
  atomPrice: { H: 180, O: 240, N: 420, C: 500 } satisfies Record<AtomKind, number>,
  /** Each atom the player already has makes the next one more expensive. */
  growthPerAtom: 0.22,
  store: { timesDearestAtom: 1.4, perCarbon: 200 },
} as const

/** The chain of amino acids. Source: 06_ENERGY_MATH.md → Balance for v0.1. */
export const CHAIN = {
  /** So many amino acids make a protein. */
  length: 10,
  joinPrice: 1800,
  growthPerAcid: 0.5,
  storeTimesPrice: 1.4,
  incomePerAcid: 0.2,
} as const

/** Organelles. Source: 06_ENERGY_MATH.md → Balance for v0.1 and Organelles. */
export const ORGANELLE = {
  /** So many organelles make a cell. */
  most: 3,
  /** The change from a full chain to an organelle, in seconds. */
  foldSeconds: 5,
  /** Energy per second from each one. */
  income: 0.5,
  /** What each kind gives on top of that; several of one kind add up. */
  mitochondrion: { income: 0.2 },
  vacuole: { store: 0.1 },
  ribosome: { chance: 0.04 },
  chloroplast: { spark: 0.2 },
} as const

/** Meetings with molecules. Source: 06_ENERGY_MATH.md → Molecules in the water. */
export const MEETING = {
  /** Seconds of play before the first one; then a new one comes about every 8 minutes. */
  arrival: { first: 180, perSecond: 0.002 },
  /** Energy of a molecule; it grows with every second of play. */
  energy: { least: 150, spread: 350, growth: 0.4 },
  powerPerDefence: 40,
  absorb: { chance: 0.1, energy: 0.3 },
  /** Energy per second while the two hold each other. */
  hookIncome: 3,
  /** Chances at the parting; otherwise the molecule swims on. */
  gift: 0.3,
  fallApart: 0.2,
} as const

/** Chance and price of a try. `r` is the energy of the player divided by the price. */
export const JOINING = {
  /** Below this r a try is almost hopeless. */
  enoughEnergy: 0.6,
  chance: {
    hopeless: 0.02,
    atEnough: 0.1,
    atFullPrice: 0.4,
    /** For each extra price in the store, up to the most. */
    perExtra: 0.3,
    mostExtra: 0.15,
    perHydrogen: 0.01,
    mostFromHydrogen: 0.15,
    least: 0.005,
    most: 0.7,
  },
  /** Share of the energy that comes back after a failed try. */
  returned: 0.5,
} as const

/** Growth while the player does not steer. Source: 06_ENERGY_MATH.md → The calm way. */
export const CALM = {
  /** What came by itself stays with this share of the normal chance. */
  share: 0.25,
  /** It begins with this much of the price, or with a full store. */
  enoughEnergy: 1.4,
  /** Seconds between two tries. */
  rest: { from: 60, to: 120 },
  /** Seconds without steering before it begins: nobody takes the energy a player saves for a try. */
  afterSteering: 20,
  /** How things come closer: distance in pixels, pixels per second², pixels per second. */
  reach: 320,
  pull: 15,
  topSpeed: 50,
} as const
