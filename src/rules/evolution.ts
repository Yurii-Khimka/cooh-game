import type { AtomKind } from './atoms'
import { EVOLUTION, LUCK } from './balance'
import { storeFor, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * An organism changes little by little, without an end. It happens by itself: enough energy gives a chance, a full store the biggest one.
 * Source: discovering/03_MECHANICS.md → Evolution.
 */
export const WAYS = ['collect', 'recover', 'hold', 'keep'] as const
export type Way = (typeof WAYS)[number]

/** Each atom of the food pulls the next mutation its own way. */
export const FEEDS = { H: 'collect', O: 'recover', C: 'hold', N: 'keep' } as const satisfies Record<
  AtomKind,
  Way
>
const KINDS = Object.keys(FEEDS) as AtomKind[]
export const atomOfWay = (way: Way): AtomKind => KINDS.find((kind) => FEEDS[kind] === way) ?? 'H'

/** The drawings of each way. Luck chooses one at the first change, and later it only grows. */
export const MARKS = {
  collect: ['feelers', 'cilia', 'tendrils'],
  recover: ['breath', 'veins'],
  hold: ['beads', 'lamp', 'buds'],
  keep: ['shell', 'cloud'],
} as const satisfies Record<Way, readonly string[]>
export type Mark = (typeof MARKS)[Way][number]

export interface Growth {
  /** How many changes went this way. */
  count: number
  /** All of them together: 0.05 is 5%. */
  gain: number
  mark: Mark | null
}

export interface Evolution {
  /** Mutations that came while the game was closed: the player sees them one by one. */
  waiting: number
  ways: Record<Way, Growth>
  /** What it ate after the last mutation, in points for each way. */
  tastes: Record<Way, number>
}

const forEachWay = <T>(make: (way: Way) => T): Record<Way, T> => ({
  collect: make('collect'),
  recover: make('recover'),
  hold: make('hold'),
  keep: make('keep'),
})
const nothing = (): Growth => ({ count: 0, gain: 0, mark: null })
export const noEvolution = (): Evolution => ({
  waiting: 0,
  ways: forEachWay(nothing),
  tastes: forEachWay(() => 0),
})
export const copyOf = ({ waiting, ways, tastes }: Evolution): Evolution => ({
  waiting,
  ways: forEachWay((way) => ({ ...ways[way] })),
  tastes: { ...tastes },
})

const timesOf = (way: Way): number => (way === 'recover' ? EVOLUTION.recovery : 1)

export const changesOf = ({ ways }: Evolution): number => WAYS.reduce((sum, way) => sum + ways[way].count, 0)

/**
 * The chance of a mutation in one hour of play, as a rate. There is none without enough energy;
 * the fuller the store, the bigger the chance, and with a full one it is the biggest. Recovery makes it bigger.
 */
export function mutationRate(player: Player): number {
  const { organism, energy } = player
  const { price, wait, least } = EVOLUTION
  if (!organism || energy < price) return 0
  const { evolution } = organism
  const part = Math.min(1, (energy - price) / Math.max(1, storeFor(player) - price))
  const hours = wait.first + wait.more * (changesOf(evolution) + evolution.waiting)
  return ((least + (1 - least) * part ** 2) * strengthOfWay(player, 'recover')) / hours
}

/** The same as a chance from 0 to 1. */
export const chanceInHour = (player: Player): number => 1 - Math.exp(-mutationRate(player))

/** Luck decides. Returns the energy that is spent, 0 without a mutation. `seconds`: the time that has passed. */
export function mutates(player: Player, seconds: number, random: Random): number {
  const rate = mutationRate(player)
  if (rate === 0 || random() >= 1 - Math.exp((-rate * seconds) / 3600)) return 0
  const spent = Math.round(Math.min(player.energy, EVOLUTION.price * between(LUCK, random)))
  player.energy -= spent
  return spent
}

/** A meal: each of its atoms pulls its own way. Rare atoms count for more. */
export function taste(evolution: Evolution, atoms: readonly AtomKind[], points: number): void {
  const { memory } = EVOLUTION.taste
  const { tastes } = evolution
  if (atoms.length === 0) return
  const pulls = pullsOf(atoms)
  for (const way of WAYS) tastes[way] = tastes[way] * (1 - points / memory) + points * pulls[way]
}

/** How a meal is divided between the ways: together 1. */
export function pullsOf(atoms: readonly AtomKind[]): Record<Way, number> {
  const { common } = EVOLUTION.taste
  const pulls = forEachWay(() => 0)
  const all = atoms.reduce((sum, kind) => sum + 1 / common[kind], 0)
  for (const kind of atoms) pulls[FEEDS[kind]] += 1 / common[kind] / all
  return pulls
}

/** The chance of each way for the next mutation: together 1. */
export function oddsOf({ tastes }: Evolution): Record<Way, number> {
  const { least, before } = EVOLUTION.taste
  const weight = (way: Way): number => (before + tastes[way]) ** 2
  const all = WAYS.reduce((sum, way) => sum + weight(way), 0)
  return forEachWay((way) => least + (1 - least * WAYS.length) * (weight(way) / all))
}

function pickWay(evolution: Evolution, random: Random): Way {
  const odds = oddsOf(evolution)
  let roll = random()
  for (const way of WAYS) {
    roll -= odds[way]
    if (roll < 0) return way
  }
  return 'keep'
}

/** 1 and more: how much better the organism is in this. */
export const strengthOfWay = ({ organism }: Pick<Player, 'organism'>, way: Way): number =>
  1 + (organism?.evolution.ways[way].gain ?? 0)

/** One change; luck chooses the way, and the food turns the luck. `isBall`: a ball always gets the cloud. */
export function change(
  evolution: Evolution,
  isBall: boolean,
  random: Random,
): { way: Way; gain: number; mark: Mark; isFirst: boolean } {
  const way = pickWay(evolution, random)
  evolution.tastes = forEachWay(() => 0)
  const growth = evolution.ways[way]
  const gain = Math.round(between(EVOLUTION.gain, random) * timesOf(way) * 1000) / 1000
  const marks: readonly Mark[] = MARKS[way]
  const isFirst = growth.mark === null
  const mark =
    growth.mark ??
    (way === 'keep' && isBall ? 'cloud' : (marks[Math.floor(random() * marks.length)] ?? 'feelers'))
  growth.count += 1
  growth.gain += gain
  growth.mark = mark
  return { way, gain, mark, isFirst }
}

/** `isBall` comes from the form of the organism. */
export function stepEvolution(player: Player, isBall: boolean, random: Random, news: News[]): void {
  const { organism } = player
  if (!organism) return
  // After a long absence several changes are ready: the player sees them one by one.
  player.changeRest = Math.max(0, player.changeRest - STEP)
  const { evolution } = organism
  const isOld = evolution.waiting > 0
  if (player.changeRest > 0) return
  const energy = isOld ? 0 : mutates(player, STEP, random)
  if (!isOld && energy === 0) return
  if (isOld) evolution.waiting -= 1
  player.changeRest = EVOLUTION.rest
  news.push({ type: 'changed', energy, ...change(evolution, isBall, random) })
}

/** Checks data that comes from outside. An organism from an older save has not changed yet. */
export function readEvolution(data: unknown): Evolution {
  const result = noEvolution()
  if (typeof data !== 'object' || data === null) return result
  const { waiting, stored, ways, tastes } = data as Record<string, unknown>
  const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  // Even in ten years there are fewer: more than this is damaged data.
  const isWhole = (value: unknown): value is number =>
    isAmount(value) && Number.isInteger(value) && value <= 1000
  if (isWhole(waiting)) result.waiting = waiting
  // In older saves energy for the next change was kept apart: it is not lost.
  else if (isAmount(stored) && stored >= EVOLUTION.price) result.waiting = 1
  const eaten = (typeof tastes === 'object' && tastes !== null ? tastes : {}) as Record<string, unknown>
  const all = (typeof ways === 'object' && ways !== null ? ways : {}) as Record<string, unknown>
  for (const way of WAYS) {
    const points = eaten[way]
    if (isAmount(points)) result.tastes[way] = Math.min(points, EVOLUTION.taste.memory)
    const { count, gain, mark } = (all[way] ?? {}) as Record<string, unknown>
    const marks: readonly Mark[] = MARKS[way]
    const known = marks.find((one) => one === mark)
    if (!known || !isWhole(count) || count === 0 || !isAmount(gain)) continue
    result.ways[way] = { count, gain: Math.min(gain, count * EVOLUTION.gain.to * timesOf(way)), mark: known }
  }
  return result
}
