import { familyOfAcid, type AcidFamily, type AcidName } from './acids'
import type { AtomKind } from './atoms'
import { BALANCE, RARE } from './balance'
import type { Organelle } from './organelles'
import type { Random } from './random'

/** Very rare organisms. Source: discovering/11_ORGANISMS.md → Very rare organisms. */
export const RARE_FAMILIES = [
  'waterBear',
  'wheel',
  'trumpet',
  'bells',
  'spiral',
  'diatom',
  'crystal',
  'wanderer',
  'aurora',
  'lantern',
  'lotus',
  'galaxy',
  'knot',
  'shell',
  'veil',
  'coral',
] as const
export type RareFamily = (typeof RARE_FAMILIES)[number]

export const isRare = (family: string): family is RareFamily => RARE_FAMILIES.some((one) => one === family)

/** Everything a cell can eat; atoms are of four kinds. */
export const TASTES = ['H', 'O', 'C', 'N', 'molecule', 'acid', 'protein', 'organelle'] as const
export type Taste = AtomKind | 'molecule' | 'acid' | 'protein' | 'organelle'

/** How the creature lived until now: it decides which rare form it is close to. */
export interface Path {
  /** The longest anabiosis, in days. */
  slept: number
  /** Golden sparks it caught. */
  sparks: number
  /** How often another cell held it. */
  caught: number
  /** Seconds of play as a cell, and in how many of them the player steered. */
  lived: number
  steered: number
  /** Seconds as a cell with a full store of energy. */
  full: number
  /** What the cell ate. */
  tastes: Taste[]
  /** Material it ate, in atoms; how much of it had the colour of the cell, and how much was amino acids or bigger. */
  eaten: number
  ownEaten: number
  bigEaten: number
}

export const newPath = (): Path => ({
  slept: 0,
  sparks: 0,
  caught: 0,
  lived: 0,
  steered: 0,
  full: 0,
  tastes: [],
  eaten: 0,
  ownEaten: 0,
  bigEaten: 0,
})

/** The creature at the moment when four cells become one body. */
export interface Life {
  path: Path
  /** The organelles of all four cells. */
  organelles: readonly Organelle[]
  /** The organelles that the player made. Those of a cell that joined are always pure, so they do not count here. */
  own: readonly Organelle[]
  hasGuest: boolean
  discovered: number
  /** Seconds of play. */
  time: number
}

/** The rules count families, so a chain of one colour is a pure chain. */
const inFamilies = (chain: readonly AcidName[]): AcidFamily[] => chain.map(familyOfAcid)
const longestRow = (chain: readonly AcidName[]): number => {
  let [longest, row] = [0, 0]
  const all = inFamilies(chain)
  all.forEach((family, i) => {
    row = family === all[i - 1] ? row + 1 : 1
    longest = Math.max(longest, row)
  })
  return longest
}
const kindsOf = (organelles: readonly Organelle[]): number => new Set(organelles.map(({ kind }) => kind)).size
const mostEqual = (chain: readonly AcidName[]): number =>
  Math.max(...inFamilies(chain).map((family, _, all) => all.filter((other) => other === family).length))

const SPARK_EVERY = (BALANCE.spark.every.from + BALANCE.spark.every.to) / 2
const share = (part: number, whole: number): number => (whole > 0 ? part / whole : 0)

const { ways } = RARE
/** The favourite way of each rare form. The player sees only a clue: texts.rare.clues. */
const WAYS: Record<RareFamily, (life: Life) => boolean> = {
  waterBear: ({ path }) => path.slept >= ways.sleptDays,
  wheel: ({ path, time }) => share(path.sparks * SPARK_EVERY, time) >= ways.sparks,
  trumpet: ({ path }) => share(path.ownEaten, path.eaten) >= ways.ownFood,
  bells: ({ path }) => path.caught >= ways.caught,
  spiral: ({ own }) => own.some(({ chain }) => longestRow(chain) >= ways.row),
  diatom: ({ path }) => TASTES.every((taste) => path.tastes.includes(taste)),
  crystal: ({ own }) => own.some(({ chain }) => new Set(inFamilies(chain)).size === 1),
  wanderer: ({ path }) => share(path.steered, path.lived) >= ways.steered,
  aurora: ({ organelles }) =>
    kindsOf(organelles) === 1 && organelles.every(({ chain }) => mostEqual(chain) >= ways.pure),
  lantern: ({ discovered }) => discovered >= ways.discovered,
  lotus: ({ path }) => share(path.full, path.lived) >= ways.full,
  galaxy: ({ hasGuest }) => hasGuest,
  knot: ({ own }) => own.every(({ chain }) => inFamilies(chain)[0] === inFamilies(chain).at(-1)),
  shell: ({ organelles }) => kindsOf(organelles) === 4,
  veil: ({ path }) => path.lived > 0 && path.steered / path.lived <= ways.drifted,
  coral: ({ path }) => share(path.bigEaten, path.eaten) >= ways.bigFood,
}

/** The rare forms whose way this creature went. */
export const waysOf = (life: Life): RareFamily[] => RARE_FAMILIES.filter((family) => WAYS[family](life))

/** Luck can make any creature a rare one. Who went the way of a form has a much better chance for this form. */
export function rareFormOf(life: Life, random: Random): RareFamily | null {
  const pick = (all: readonly RareFamily[]): RareFamily | null =>
    all[Math.floor(random() * all.length)] ?? null
  const gone = waysOf(life)
  if (gone.length > 0 && random() < RARE.onWay) return pick(gone)
  return random() < RARE.byLuck ? pick(RARE_FAMILIES) : null
}

/** Checks data that comes from outside. Older saves have no path. */
export function readPath(data: unknown): Path {
  const from = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>
  const amount = (name: keyof Path): number => {
    const value = from[name]
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
  }
  const { tastes } = from
  return {
    slept: amount('slept'),
    sparks: amount('sparks'),
    caught: amount('caught'),
    lived: amount('lived'),
    steered: amount('steered'),
    full: amount('full'),
    tastes: Array.isArray(tastes) ? TASTES.filter((taste) => tastes.includes(taste)) : [],
    eaten: amount('eaten'),
    ownEaten: amount('ownEaten'),
    bigEaten: amount('bigEaten'),
  }
}
