import { ACIDS, type AcidName } from './acids'
import type { Atom, Atoms } from './atoms'
import { CALM, CHAIN, JOINING, ORGANELLE } from './balance'
import { isCalmReady, restCalmly } from './calm'
import { chanceOf } from './energy'
import { knockOutPlan, stageOf } from './molecules'
import { drawCloser, type Body, type Lead, type Size } from './motion'
import { countOf } from './organelles'
import {
  acidPrice,
  addEnergy,
  distanceTo,
  extendChain,
  isAminoAcid,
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
  /** A pair of atoms becomes an amino acid this often, per second. */
  birth: 1 / 400,
  /** Births happen only this far from the edges, where the player can see them. */
  birthMargin: 80,
  birthSpeed: 30,
  exitMargin: 130,
  entryMargin: 70,
  /** Seconds outside the screen. */
  away: { from: 15, to: 55 },
  speed: { from: 12, to: 22 },
  /** A meeting with a player who is not an amino acid yet. */
  push: { player: 170, acid: 25, rest: 2.5, knockOut: 0.1 },
  /** A try to join the chain. */
  attempt: {
    lasts: { from: 2, to: 3.5 },
    spin: 1.5,
    gap: 6,
    shake: { size: 2, speed: 20 },
    flyAway: 60,
    rest: 4,
  },
  bounce: { speed: 40, rest: 2 },
} as const

export interface Acid extends Body {
  name: AcidName
  /** Seconds until it comes back from outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can touch the player again. */
  rest: number
}

export function createAcid(name: AcidName, x: number, y: number): Acid {
  return { name, x, y, fromX: x, fromY: y, vx: 0, vy: 0, radius: ACID_LIFE.radius, away: 0, rest: 0 }
}

/** An amino acid that is outside now and will swim in. */
export function distantAcid(name: AcidName, random: Random): Acid {
  return { ...createAcid(name, -1000, -1000), away: between(ACID_LIFE.away, random) }
}

/** The least energy for a try. */
export const enoughFor = (price: number): number => Math.ceil(price * JOINING.enoughEnergy)

/** What a try to add one more amino acid costs, and its chance. Null when the chain takes no more. */
export function forecastAcid(player: Player): { chance: number; price: number; isEnough: boolean } | null {
  const { chain, organelles } = player
  if (!isAminoAcid(player) || chain.length >= CHAIN.length || organelles.length >= ORGANELLE.most) return null
  const price = acidPrice(player)
  const isEnough = player.energy >= price * JOINING.enoughEnergy
  const chance = chanceOf(player.energy, price, player.molecule.atoms)
  const bonus = ORGANELLE.ribosome.chance * countOf(organelles, 'ribosome')
  return {
    price,
    chance: Math.min(JOINING.chance.most, chance + (isEnough ? bonus : 0)),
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
  if (acids.length < ACID_LIFE.most) giveBirth(acids, water, size, random, news)
  const plan = forecastAcid(player)
  const isDrawn = !lead && plan !== null && isCalmReady(player, plan.price)
  for (const acid of acids) {
    if (player.bonding?.acid === acid) continue
    if (acid.away > 0) {
      acid.away -= STEP
      if (acid.away <= 0) swimIn(acid, size, random)
      continue
    }
    acid.rest = Math.max(0, acid.rest - STEP)
    if (isDrawn && acid.rest === 0) drawCloser(acid, player)
    acid.x += acid.vx * STEP
    acid.y += acid.vy * STEP
    if (isOutside(acid, size)) acid.away = between(ACID_LIFE.away, random)
    else if (acid.rest === 0 && distanceTo(player, acid) < acid.radius) {
      meet(acid, player, water, lead !== null, random, news)
    }
  }
  stepBonding(acids, player, random, news)
}

/** Rarely, a pair of atoms in the water becomes an amino acid by itself. */
function giveBirth(acids: Acid[], water: Atoms, size: Size, random: Random, news: News[]): void {
  const { birth, birthMargin: margin, birthSpeed } = ACID_LIFE
  const isSeen = ({ x, y }: Atom): boolean =>
    x > margin && x < size.width - margin && y > margin && y < size.height - margin
  for (const atom of water.list) {
    if (!atom.pair || random() >= birth * STEP || !isSeen(atom)) continue
    const { partner } = atom.pair
    water.list = water.list.filter((other) => other !== atom && other !== partner)
    const name = ACIDS[Math.floor(random() * ACIDS.length)] ?? 'glycine'
    const acid = createAcid(name, (atom.x + partner.x) / 2, (atom.y + partner.y) / 2)
    acid.vx = (random() - 0.5) * birthSpeed
    acid.vy = (random() - 0.5) * birthSpeed
    acid.rest = 3
    acids.push(acid)
    news.push({ type: 'acidBorn', x: acid.x, y: acid.y, name })
    return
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
  if (player.attempt || player.bonding || player.hook) return
  const angle = Math.atan2(acid.y - player.y, acid.x - player.x)
  if (stageOf(player.molecule) !== 'aminoAcid') return pushAway(acid, player, water, angle, led, random, news)

  const plan = forecastAcid(player)
  const comesByItself = !led && plan !== null && isCalmReady(player, plan.price)
  if (plan?.isEnough && (led || comesByItself)) {
    const spent = Math.min(player.energy, plan.price)
    player.energy -= spent
    const timeLeft = between(ACID_LIFE.attempt.lasts, random)
    player.bonding = {
      acid,
      angle,
      timeLeft,
      chance: plan.chance * (led ? 1 : CALM.share),
      spent,
      isCalm: !led,
    }
    return
  }
  if (plan && !plan.isEnough) {
    news.push({ type: 'acidTooDear', x: acid.x, y: acid.y, energy: enoughFor(plan.price) })
  }
  letGo(acid, angle, ACID_LIFE.bounce.speed, ACID_LIFE.bounce.rest)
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
  player.vx = -Math.cos(angle) * push.player
  player.vy = -Math.sin(angle) * push.player
  letGo(acid, angle, push.acid, push.rest)
  const plan = led && random() < push.knockOut ? knockOutPlan(player.molecule, random()) : null
  if (plan) looseAtom(player, water, plan.result, plan.out, angle)
  news.push({ type: 'pushed', x: acid.x, y: acid.y, name: acid.name, out: plan?.out ?? null })
}

function stepBonding(acids: Acid[], player: Player, random: Random, news: News[]): void {
  const { bonding } = player
  if (!bonding) return
  const { spin, gap, shake, flyAway, rest } = ACID_LIFE.attempt
  const { acid, chance, spent, isCalm } = bonding
  bonding.timeLeft -= STEP
  bonding.angle += spin * STEP
  const distance = player.radius + acid.radius + gap + Math.sin(bonding.timeLeft * shake.speed) * shake.size
  acid.x = player.x + Math.cos(bonding.angle) * distance
  acid.y = player.y + Math.sin(bonding.angle) * distance
  if (bonding.timeLeft > 0) return

  player.bonding = null
  if (isCalm) restCalmly(player, random)
  if (random() < chance) {
    acids.splice(acids.indexOf(acid), 1)
    extendChain(player, acid.name)
    news.push({ type: 'acidJoined', name: acid.name, length: player.chain.length })
    return
  }
  const returned = Math.round(spent * JOINING.returned)
  addEnergy(player, returned)
  letGo(acid, bonding.angle, flyAway, rest)
  news.push({ type: 'failed', x: acid.x, y: acid.y, returned })
}

function letGo(acid: Acid, angle: number, speed: number, rest: number): void {
  acid.vx = Math.cos(angle) * speed
  acid.vy = Math.sin(angle) * speed
  acid.rest = rest
}
