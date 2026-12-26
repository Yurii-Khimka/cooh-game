import type { Atoms } from './atoms'
import { CALM, JOINING } from './balance'
import { isCalmReady, restCalmly } from './calm'
import type { Food } from './cell'
import type { Body } from './motion'
import { addEnergy, extendChain, fit, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import { takenFrom, type Visitor } from './visitors'
import type { Acid } from './waterAcids'

/** Big things that join the player: an amino acid, a protein or an organelle. */
export type Partner = Acid | Visitor

/** How a try with something big looks and feels. Prototype values. */
export const BONDING = {
  lasts: { from: 2, to: 3.5 },
  spin: 1.5,
  gap: 6,
  shake: { size: 2, speed: 20 },
  flyAway: 60,
  rest: 4,
  bounce: { speed: 40, rest: 2 },
} as const

export interface Plan {
  chance: number
  price: number
  isEnough: boolean
}

/** A try begins when the player steers into something, or when it came by itself. Returns false if it does not. */
export function startBonding(
  player: Player,
  partner: Partner,
  { chance, price, isEnough }: Plan,
  led: boolean,
  random: Random,
): boolean {
  if (!isEnough || (!led && !isCalmReady(player, price))) return false
  const spent = Math.min(player.energy, price)
  player.energy -= spent
  player.bonding = {
    partner,
    angle: Math.atan2(partner.y - player.y, partner.x - player.x),
    timeLeft: between(BONDING.lasts, random),
    chance: chance * (led ? 1 : CALM.share),
    spent,
    isCalm: !led,
  }
  return true
}

const isPartner = (one: Partner | Food): one is Partner => 'name' in one || 'brings' in one

export function stepBonding(
  player: Player,
  water: { acids: Acid[]; visitors: Visitor[]; atoms: Atoms },
  random: Random,
  news: News[],
): void {
  const { bonding } = player
  // A cell takes things in another way: see cell.ts.
  if (!bonding || player.cell) return
  const { partner } = bonding
  if (!isPartner(partner)) return
  const { spin, gap, shake, flyAway, rest } = BONDING
  const { chance, spent, isCalm } = bonding
  bonding.timeLeft -= STEP
  bonding.angle += spin * STEP
  const distance =
    player.radius + partner.radius + gap + Math.sin(bonding.timeLeft * shake.speed) * shake.size
  partner.x = player.x + Math.cos(bonding.angle) * distance
  partner.y = player.y + Math.sin(bonding.angle) * distance
  if (bonding.timeLeft > 0) return

  player.bonding = null
  if (isCalm) restCalmly(player, random)
  if (random() < chance) return join(player, partner, water, news)
  const returned = Math.round(spent * JOINING.returned)
  addEnergy(player, returned)
  letGo(partner, bonding.angle, flyAway, rest)
  news.push({ type: 'failed', x: partner.x, y: partner.y, returned })
}

function join(
  player: Player,
  partner: Partner,
  { acids, visitors }: { acids: Acid[]; visitors: Visitor[] },
  news: News[],
): void {
  if ('name' in partner) {
    acids.splice(acids.indexOf(partner), 1)
    extendChain(player, partner.name)
    news.push({ type: 'acidJoined', name: partner.name, length: player.chain.length })
    return
  }
  visitors.splice(visitors.indexOf(partner), 1)
  const { brings } = partner
  if (brings.type === 'organelle') {
    player.organelles.push(brings.organelle)
    fit(player)
    news.push({ type: 'organelleJoined', organelle: brings.organelle, count: player.organelles.length })
    return
  }
  const taken = takenFrom(brings.chain, player)
  for (const name of taken) extendChain(player, name)
  news.push({ type: 'proteinJoined', count: taken.length, length: player.chain.length })
}

export function letGo(body: Body & { rest: number }, angle: number, speed: number, rest: number): void {
  body.vx = Math.cos(angle) * speed
  body.vy = Math.sin(angle) * speed
  body.rest = rest
}
