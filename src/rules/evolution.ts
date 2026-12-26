import { EVOLUTION } from './balance'
import { storeFor, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * An organism changes little by little, without an end. It happens by itself: enough energy gives a chance, a full store the biggest one.
 * Source: discovering/03_MECHANICS.md → Evolution.
 */
export const WAYS = ['collect', 'hold', 'keep'] as const
export type Way = (typeof WAYS)[number]

/** The drawings of each way. Luck chooses one at the first change, and later it only grows. */
export const MARKS = {
  collect: ['feelers', 'cilia', 'tendrils'],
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
  /** What the player wants. Null: luck decides. */
  chosen: Way | null
  ways: Record<Way, Growth>
}

const nothing = (): Growth => ({ count: 0, gain: 0, mark: null })
export const noEvolution = (): Evolution => ({
  waiting: 0,
  chosen: null,
  ways: { collect: nothing(), hold: nothing(), keep: nothing() },
})
export const copyOf = ({ waiting, chosen, ways }: Evolution): Evolution => ({
  waiting,
  chosen,
  ways: { collect: { ...ways.collect }, hold: { ...ways.hold }, keep: { ...ways.keep } },
})

export const changesOf = ({ ways }: Evolution): number => WAYS.reduce((sum, way) => sum + ways[way].count, 0)

/**
 * The chance of a mutation in one hour of play, as a rate. There is none without enough energy;
 * the fuller the store, the bigger the chance, and with a full one it is the biggest.
 */
export function mutationRate(player: Player): number {
  const { organism, energy } = player
  const { price, wait, least } = EVOLUTION
  if (!organism || energy < price) return 0
  const { evolution } = organism
  const part = Math.min(1, (energy - price) / Math.max(1, storeFor(player) - price))
  const hours = wait.first + wait.more * (changesOf(evolution) + evolution.waiting)
  return (least + (1 - least) * part ** 2) / hours
}

/** The same as a chance from 0 to 1. */
export const chanceInHour = (player: Player): number => 1 - Math.exp(-mutationRate(player))

/** Luck decides, and the energy is spent. `seconds`: the time that has passed. */
export function mutates(player: Player, seconds: number, random: Random): boolean {
  const rate = mutationRate(player)
  if (rate === 0 || random() >= 1 - Math.exp((-rate * seconds) / 3600)) return false
  player.energy -= EVOLUTION.price
  return true
}

/** 1 and more: how much better the organism is in this. */
export const strengthOfWay = ({ organism }: Pick<Player, 'organism'>, way: Way): number =>
  1 + (organism?.evolution.ways[way].gain ?? 0)

/** One change. `isBall`: a ball always gets the cloud. */
export function change(
  evolution: Evolution,
  isBall: boolean,
  random: Random,
): { way: Way; gain: number; mark: Mark; isFirst: boolean } {
  const way = evolution.chosen ?? WAYS[Math.floor(random() * WAYS.length)] ?? 'collect'
  const growth = evolution.ways[way]
  const gain = Math.round(between(EVOLUTION.gain, random) * 1000) / 1000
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
  if (player.changeRest > 0 || !(isOld || mutates(player, STEP, random))) return
  if (isOld) evolution.waiting -= 1
  player.changeRest = EVOLUTION.rest
  const energy = isOld ? 0 : EVOLUTION.price
  news.push({ type: 'changed', energy, ...change(evolution, isBall, random) })
}

/** Checks data that comes from outside. An organism from an older save has not changed yet. */
export function readEvolution(data: unknown): Evolution {
  const result = noEvolution()
  if (typeof data !== 'object' || data === null) return result
  const { waiting, stored, chosen, ways } = data as Record<string, unknown>
  const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  if (isAmount(waiting) && Number.isInteger(waiting)) result.waiting = waiting
  // In older saves energy for the next change was kept apart: it is not lost.
  else if (isAmount(stored) && stored >= EVOLUTION.price) result.waiting = 1
  result.chosen = WAYS.find((way) => way === chosen) ?? null
  const all = (typeof ways === 'object' && ways !== null ? ways : {}) as Record<string, unknown>
  for (const way of WAYS) {
    const { count, gain, mark } = (all[way] ?? {}) as Record<string, unknown>
    const marks: readonly Mark[] = MARKS[way]
    const known = marks.find((one) => one === mark)
    if (!known || !isAmount(count) || !Number.isInteger(count) || count === 0 || !isAmount(gain)) continue
    result.ways[way] = { count, gain: Math.min(gain, count * EVOLUTION.gain.to), mark: known }
  }
  return result
}
