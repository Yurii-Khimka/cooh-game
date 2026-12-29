import { EVOLUTION, ORGANISM } from './balance'
import { mainKindOf, tasteColour } from './cell'
import { bounceBoth } from './crowd'
import { strengthOfWay } from './evolution'
import type { Traveller } from './far'
import type { Body, Lead } from './motion'
import type { Organelle } from './organelles'
import { isGreen, mainKinds } from './organism'
import { addEnergy, helped, incomeFor, priceOfWill, type News, type Player } from './player'
import { between, type Random } from './random'
import type { Stranger } from './strangers'
import { STEP } from './time'

/**
 * An organism takes in other cells: one, or some that live together. It is never sure: the more cells, the more rarely.
 * Source: discovering/03_MECHANICS.md → Cells as food.
 */

/** Someone takes it in: seconds until it is gone, and its size before. */
export interface Eaten {
  by: Body
  timeLeft: number
  radius: number
}

type Prey = Stranger | Traveller

/** How many cells it has; 0 when it is not made of cells. */
export function cellsIn(one: Prey): number {
  if (!('kind' in one)) return 1
  return one.kind.type === 'cells' ? 1 + one.kind.cell.others.length : 0
}

export const organellesOf = (one: Prey): readonly Organelle[] =>
  !('kind' in one) ? one.organelles : one.kind.type === 'cells' ? one.kind.organelles : []

/** The chance to take in so many cells. A green organism does it more rarely. */
export function chanceToEat(cells: number, isGreenEater: boolean): number {
  const { chance, green } = ORGANISM.prey
  const usual = chance[Math.min(cells, chance.length) - 1] ?? 0
  return isGreenEater ? usual * green.chance : usual
}

/** What a hunt takes. */
export const priceOfHunt = (cells: number): number =>
  ORGANISM.prey.costs[Math.min(cells, ORGANISM.prey.costs.length) - 1] ?? 0

export interface PreyPlan {
  cells: number
  chance: number
  /** It gives energy: it has the colour of the organism, or the organism is green. */
  isGood: boolean
  /** The colours are the same. */
  isOwn: boolean
}

/** What the organism of the player can expect from it. Null when it is not made of cells. */
export function forecastPrey(player: Player, one: Prey): PreyPlan | null {
  const cells = cellsIn(one)
  if (!player.organism || cells === 0) return null
  const own = mainKindOf(player)
  const isOwn = mainKinds(organellesOf(one))[0] === own
  return {
    cells,
    chance: helped(player, chanceToEat(cells, isGreen(own))),
    isGood: isOwn || isGreen(own),
    isOwn,
  }
}

/** The player steers right at it. */
export function isHunted(one: Body, player: Player, lead: Lead): boolean {
  if (!lead) return false
  if (Math.hypot(lead.x - one.x, lead.y - one.y) < one.radius) return true
  const towards = Math.atan2(one.y - player.y, one.x - player.x)
  const steers = Math.atan2(lead.y - player.y, lead.x - player.x)
  return Math.cos(steers - towards) > 0.8
}

/** The two touch: a hunt or a real crash is a try. Returns false when it is only a soft touch. */
export function tryToEat(one: Prey, player: Player, lead: Lead, random: Random, news: News[]): boolean {
  const plan = one.rest > 0 ? null : forecastPrey(player, one)
  if (!plan) return false
  const [dx, dy] = [one.x - player.x, one.y - player.y]
  const distance = Math.hypot(dx, dy) || 1
  const closing = ((player.vx - one.vx) * dx + (player.vy - one.vy) * dy) / distance
  const isHunt = isHunted(one, player, lead)
  const { prey } = ORGANISM
  if (!isHunt && closing < prey.crash) return false
  if (isHunt) player.energy -= priceOfWill(player, priceOfHunt(plan.cells), one)
  if (random() < plan.chance) {
    one.eaten = { by: player, timeLeft: prey.swallowSeconds, radius: one.radius }
  } else {
    bounceBoth(player, one, prey.escapes)
    one.rest = prey.rest
    news.push({ type: 'escaped', x: one.x, y: one.y })
  }
  return true
}

/** It melts in the middle of the one that eats it. Returns true when it is gone. */
export function stepEaten(one: Body, eaten: Eaten): boolean {
  eaten.timeLeft -= STEP
  const pull = 1 - Math.exp(-STEP / 0.35)
  one.x += (eaten.by.x - one.x) * pull
  one.y += (eaten.by.y - one.y) * pull
  one.vx = one.vy = 0
  one.radius = eaten.radius * partLeft(eaten)
  return eaten.timeLeft <= 0
}

/** How much of it is still there: from 1 to 0.15. */
export const partLeft = ({ timeLeft }: Eaten): number =>
  0.15 + 0.85 * Math.max(0, timeLeft / ORGANISM.prey.swallowSeconds)

/** The player took it in. Its colour decides what comes out of it, and all of it is bigger for more cells. */
export function digest(one: Prey, player: Player, random: Random, news: News[]): void {
  const plan = forecastPrey(player, one)
  if (!plan) return
  const { prey } = ORGANISM
  const { cells, isGood, isOwn } = plan
  const less = isGreen(mainKindOf(player)) ? prey.green.gives : 1
  const amount = incomeFor(player) * cells * between(isGood ? prey.gives : prey.takes, random)
  const energy = isGood
    ? addEnergy(player, amount * less)
    : -Math.min(amount, player.energy * prey.mostShare) / strengthOfWay(player, 'keep')
  if (!isGood) player.energy += energy
  const { ownCell, otherCell } = EVOLUTION.taste.colour
  const way = tasteColour(player, organellesOf(one), cells * (isOwn ? ownCell : otherCell))
  news.push({ type: 'ateCell', energy: Math.round(energy), isOwn: isGood, way })
}
