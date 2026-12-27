import { isAcidName, type AcidName } from './acids'
import { CHAIN, ORGANELLE, VISITORS } from './balance'
import { BONDING, letGo, startBonding, type Plan } from './bonding'
import { isCalmReady } from './calm'
import { chainShape } from './chain'
import { isElder } from './elders'
import { chanceOf } from './energy'
import { anyOrganelle, anyProtein } from './far'
import { drawCloser, isOutside, swimIn, type Body, type Lead, type Size } from './motion'
import { ORGANELLE_RADIUS, readOrganelles, type Organelle } from './organelles'
import { distanceTo, helped, isBusy, isHeld, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import { forecastAcid } from './waterAcids'

/** What a visitor gives if it joins. */
export type Brings =
  { type: 'protein'; chain: readonly AcidName[] } | { type: 'organelle'; organelle: Organelle }

/** A protein or an organelle that swims through the water. Source: discovering/03_MECHANICS.md → The space grows up. */
export interface Visitor extends Body {
  brings: Brings
  /** Seconds outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can grow again. */
  growIn: number
  /** Seconds until it can touch the player again. */
  rest: number
}

/** In the water a protein is smaller than the player's own chain. */
export const PROTEIN_SCALE = 0.5

export function createVisitor(brings: Brings, x: number, y: number): Visitor {
  const radius =
    brings.type === 'organelle' ? ORGANELLE_RADIUS : chainShape(brings.chain.length).reach * PROTEIN_SCALE
  return { brings, x, y, fromX: x, fromY: y, vx: 0, vy: 0, radius, away: 0, growIn: 0, rest: 0 }
}

/** The amino acids of a protein that still have a place in the player's chain. */
export const takenFrom = (chain: readonly AcidName[], player: Player): readonly AcidName[] =>
  chain.slice(0, CHAIN.length - player.chain.length)

/** Why something does not join at all. */
export type NoFit = 'notYet' | 'sameKind' | 'full'

const shareOf = (length: number): number =>
  Math.min(VISITORS.protein.mostShare, VISITORS.protein.share / length)

/** The price and the chance of a visitor, or the reason why it never joins now. */
export function forecastVisitor(player: Player, { brings, luck = 1 }: Visitor): Plan | NoFit {
  if (brings.type === 'protein') {
    const plan = forecastAcid(player, luck)
    if (!plan) return player.organelles.length + player.chain.length > 0 ? 'full' : 'notYet'
    return { ...plan, chance: Math.min(1, plan.chance * shareOf(brings.chain.length)) }
  }
  const { organelles, energy, molecule, folding } = player
  if (organelles.length === 0) return 'notYet'
  if (organelles.length >= ORGANELLE.most || folding) return 'full'
  if (organelles.some(({ kind }) => kind === brings.organelle.kind)) return 'sameKind'
  const price = Math.round(CHAIN.joinPrice * luck)
  return {
    price,
    chance: helped(player, chanceOf(energy, price, molecule.atoms) * VISITORS.organelle.share),
    isEnough: energy >= price,
  }
}

export function stepVisitors(
  visitors: Visitor[],
  player: Player,
  lead: Lead,
  size: Size,
  random: Random,
  news: News[],
): void {
  for (const visitor of [...visitors]) {
    if (isHeld(player, visitor)) continue
    if (visitor.away > 0) {
      visitor.away -= STEP
      if (visitor.away <= 0) swimIn(visitor, size, VISITORS.speed, random)
      continue
    }
    visitor.rest = Math.max(0, visitor.rest - STEP)
    const plan = forecastVisitor(player, visitor)
    const isDrawn = !lead && typeof plan === 'object' && isCalmReady(player, plan.price)
    if (isDrawn && visitor.rest === 0) drawCloser(visitor, player)
    visitor.x += visitor.vx * STEP
    visitor.y += visitor.vy * STEP
    if (isOutside(visitor, size)) swimOff(visitor, visitors, random)
    else if (visitor.rest === 0 && distanceTo(player, visitor) < visitor.radius) {
      meet(visitor, plan, player, lead !== null, random, news)
    }
  }
}

/** It swims on for good, and another one is on its way. After an organelle its place is sometimes free, so one can form here. */
function swimOff(visitor: Visitor, visitors: Visitor[], random: Random): void {
  const { type } = visitor.brings
  const place = visitors.indexOf(visitor)
  if (type === 'organelle' && random() < VISITORS.organelle.leaves) return void visitors.splice(place, 1)
  const next = createVisitor(
    type === 'organelle' ? { type, organelle: anyOrganelle(random) } : { type, chain: anyProtein(random) },
    0,
    0,
  )
  next.away = between(VISITORS[type].away, random)
  next.growIn = visitor.growIn
  visitors[place] = next
}

function meet(
  visitor: Visitor,
  plan: Plan | NoFit,
  player: Player,
  led: boolean,
  random: Random,
  news: News[],
): void {
  // One thing at a time: the answer of a try comes first.
  if (isBusy(player) || player.cell) return
  if (typeof plan === 'object' && startBonding(player, visitor, plan, led, random)) return
  if (led) news.push({ type: 'visitorPassed', visitor, plan })
  if (isElder(player, visitor)) {
    visitor.rest = BONDING.bounce.rest
    return
  }
  const angle = Math.atan2(visitor.y - player.y, visitor.x - player.x)
  letGo(visitor, angle, BONDING.bounce.speed, BONDING.bounce.rest)
}

/** Checks data that comes from outside. */
export function readBrings(data: unknown): Brings | null {
  if (typeof data !== 'object' || data === null) return null
  const { type, chain, organelle } = data as Record<string, unknown>
  if (type === 'organelle') {
    const [good] = readOrganelles([organelle], 1)
    return good ? { type, organelle: good } : null
  }
  if (type !== 'protein' || !Array.isArray(chain)) return null
  const acids = chain.filter(isAcidName).slice(0, CHAIN.length)
  return acids.length > 1 ? { type, chain: acids } : null
}
