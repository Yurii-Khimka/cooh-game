import { knockBack } from './elders'
import { anyAcid, type AcidName } from './acids'
import type { Atoms } from './atoms'
import { CHAIN, JOINING, ORGANELLE } from './balance'
import { BONDING, letGo, startBonding, type Plan } from './bonding'
import { isCalmReady } from './calm'
import { chanceOf } from './energy'
import { knockOutPlan, stageOf } from './molecules'
import { drawCloser, type Body, type Lead, type Size } from './motion'
import { countOf } from './organelles'
import {
  acidPrice,
  distanceTo,
  helped,
  isAminoAcid,
  isBusy,
  isHeld,
  looseAtom,
  type News,
  type Player,
} from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/** Life of the amino acids in the water. Prototype values; source: discovering/03_MECHANICS.md. */
export const ACID_LIFE = {
  most: 3,
  radius: 58,
  exitMargin: 130,
  entryMargin: 70,
  /** Seconds outside the screen. */
  away: { from: 15, to: 55 },
  speed: { from: 12, to: 22 },
  /** A meeting with a player who is not an amino acid yet. */
  push: { rest: 2.5, knockOut: 0.1 },
} as const

export interface Acid extends Body {
  name: AcidName
  /** Seconds until it comes back from outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can touch the player again. */
  rest: number
  /** Seconds until it can begin a protein. */
  growIn: number
}

export function createAcid(name: AcidName, x: number, y: number): Acid {
  return {
    name,
    x,
    y,
    fromX: x,
    fromY: y,
    vx: 0,
    vy: 0,
    radius: ACID_LIFE.radius,
    away: 0,
    rest: 0,
    growIn: 0,
  }
}

/** An amino acid that is outside now and will swim in. */
export function distantAcid(name: AcidName, random: Random): Acid {
  return { ...createAcid(name, -1000, -1000), away: between(ACID_LIFE.away, random) }
}

/** The least energy for a try. */
export const enoughFor = (price: number): number => Math.ceil(price * JOINING.enoughEnergy)

/** What a try to add one more amino acid costs, and its chance. Null when the chain takes no more. */
export function forecastAcid(player: Player, luck = 1): Plan | null {
  const { chain, organelles } = player
  if (!isAminoAcid(player) || chain.length >= CHAIN.length || organelles.length >= ORGANELLE.most) return null
  const price = Math.round(acidPrice(player) * luck)
  const isEnough = player.energy >= price * JOINING.enoughEnergy
  const chance = chanceOf(player.energy, price, player.molecule.atoms)
  const bonus = ORGANELLE.ribosome.chance * countOf(organelles, 'ribosome')
  return {
    price,
    chance: helped(player, Math.min(JOINING.chance.most, chance + (isEnough ? bonus : 0))),
    isEnough,
  }
}

export function stepAcids(
  acids: Acid[],
  player: Player,
  water: Atoms,
  lead: Lead,
  size: Size,
  random: Random,
  news: News[],
): void {
  for (const [i, acid] of acids.entries()) {
    if (isHeld(player, acid)) continue
    if (acid.away > 0) {
      acid.away -= STEP
      if (acid.away <= 0) swimIn(acid, size, random)
      continue
    }
    acid.rest = Math.max(0, acid.rest - STEP)
    const plan = !lead && acid.rest === 0 ? forecastAcid(player, acid.luck) : null
    if (plan && isCalmReady(player, plan.price)) drawCloser(acid, player)
    acid.x += acid.vx * STEP
    acid.y += acid.vy * STEP
    if (isOutside(acid, size)) acids[i] = { ...distantAcid(anyAcid(random), random), growIn: acid.growIn }
    else if (acid.rest === 0 && distanceTo(player, acid) < acid.radius) {
      meet(acid, player, water, lead !== null, random, news)
    }
  }
}

function swimIn(acid: Acid, size: Size, random: Random): void {
  const { entryMargin: margin, speed } = ACID_LIFE
  const side = Math.floor(random() * 4)
  const along = 0.15 + random() * 0.7
  acid.x = side === 0 ? -margin : side === 1 ? size.width + margin : along * size.width
  acid.y = side === 2 ? -margin : side === 3 ? size.height + margin : along * size.height
  acid.fromX = acid.x
  acid.fromY = acid.y
  const angle = Math.atan2(
    size.height / 2 - acid.y + (random() - 0.5) * size.height * 0.6,
    size.width / 2 - acid.x + (random() - 0.5) * size.width * 0.6,
  )
  const pace = between(speed, random)
  acid.vx = Math.cos(angle) * pace
  acid.vy = Math.sin(angle) * pace
  acid.away = 0
}

function isOutside({ x, y }: Acid, size: Size): boolean {
  const margin = ACID_LIFE.exitMargin
  return x < -margin || x > size.width + margin || y < -margin || y > size.height + margin
}

function meet(acid: Acid, player: Player, water: Atoms, led: boolean, random: Random, news: News[]): void {
  // One thing at a time: the answer of a try comes first.
  if (isBusy(player) || player.cell) return
  const angle = Math.atan2(acid.y - player.y, acid.x - player.x)
  if (stageOf(player.molecule) !== 'aminoAcid') return pushAway(acid, player, water, angle, led, random, news)

  const plan = forecastAcid(player, acid.luck)
  if (plan && startBonding(player, acid, plan, led, random)) return
  if (plan && !plan.isEnough) {
    news.push({ type: 'acidTooDear', x: acid.x, y: acid.y, energy: enoughFor(plan.price) })
  }
  letGo(acid, angle, BONDING.bounce.speed, BONDING.bounce.rest)
}

function pushAway(
  acid: Acid,
  player: Player,
  water: Atoms,
  angle: number,
  led: boolean,
  random: Random,
  news: News[],
): void {
  const { push } = ACID_LIFE
  // It keeps its way; the player flies off.
  knockBack(player, acid)
  acid.rest = push.rest
  const plan = led && random() < push.knockOut ? knockOutPlan(player.molecule, random()) : null
  if (plan) looseAtom(player, water, plan.result, plan.out, angle)
  news.push({ type: 'pushed', x: acid.x, y: acid.y, name: acid.name, out: plan?.out ?? null })
}
