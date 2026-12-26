import { EVOLUTION } from './balance'
import type { News, Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * An organism changes little by little, without an end: energy that has no place in the store feeds the next change.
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
  /** Energy for the next change. */
  stored: number
  /** What the player wants. Null: luck decides. */
  chosen: Way | null
  ways: Record<Way, Growth>
}

const nothing = (): Growth => ({ count: 0, gain: 0, mark: null })
export const noEvolution = (): Evolution => ({
  stored: 0,
  chosen: null,
  ways: { collect: nothing(), hold: nothing(), keep: nothing() },
})
export const copyOf = ({ stored, chosen, ways }: Evolution): Evolution => ({
  stored,
  chosen,
  ways: { collect: { ...ways.collect }, hold: { ...ways.hold }, keep: { ...ways.keep } },
})

export const changesOf = ({ ways }: Evolution): number => WAYS.reduce((sum, way) => sum + ways[way].count, 0)

/** What the next change costs: each one more than the last. */
export const changePrice = (evolution: Evolution): number =>
  Math.round(EVOLUTION.price * (changesOf(evolution) + 1) ** EVOLUTION.power)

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
  const price = changePrice(evolution)
  if (player.changeRest > 0 || evolution.stored < price) return
  evolution.stored -= price
  player.changeRest = EVOLUTION.rest
  news.push({ type: 'changed', ...change(evolution, isBall, random) })
}

/** Checks data that comes from outside. An organism from an older save has not changed yet. */
export function readEvolution(data: unknown): Evolution {
  const result = noEvolution()
  if (typeof data !== 'object' || data === null) return result
  const { stored, chosen, ways } = data as Record<string, unknown>
  const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  if (isAmount(stored)) result.stored = stored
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
