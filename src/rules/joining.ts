import type { Atom, AtomKind, Atoms } from './atoms'
import { CALM, JOINING } from './balance'
import { fitsCalmly, isCalmReady, restCalmly } from './calm'
import { chanceOf, priceOf } from './energy'
import { reactionOf, type Reaction } from './molecules'
import { eaterOf } from './grazing'
import type { Lead } from './motion'
import { addEnergy, become, distanceTo, helped, isBusy, looseAtom, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/** How a try and a temporary bond look and feel. Prototype values. */
export const TIE = {
  attempt: { lasts: { from: 1.4, to: 3.2 }, spin: 3, gap: 4, shake: { size: 2, speed: 30 }, flyAway: 120 },
  latch: { chance: 0.45, lasts: { from: 2, to: 6 }, spin: 1.2, gap: 6, flyAway: 110 },
  /** Seconds in which the player and an atom do not touch each other again. */
  rest: { failed: 2.5, left: 4, noPlace: 2, bounced: 0.6 },
  bounceSpeed: 40,
} as const

/** The chance, the price and the result of a try with this kind of atom, or null if it has no place. */
export function forecast(
  player: Player,
  kind: AtomKind,
  luck = 1,
): { chance: number; price: number; reaction: Reaction } | null {
  const reaction = reactionOf(player.molecule, kind)
  if (!reaction) return null
  const { atoms } = player.molecule
  const price = Math.round(priceOf(kind, atoms) * luck)
  return {
    price,
    reaction,
    chance: player.hasTried ? helped(player, chanceOf(player.energy, price, atoms)) : 1,
  }
}

/** Moves everything that is tied to the player and looks for new contacts. */
export function stepJoining(player: Player, water: Atoms, lead: Lead, random: Random, news: News[]): void {
  if (player.latched.length > 0) stepLatched(player, water, random, news)
  if (player.attempt) stepAttempt(player, water, random, news)
  else if (!isBusy(player) && !player.cell) touch(player, water, lead !== null, random, news)
}

function stepAttempt(player: Player, water: Atoms, random: Random, news: News[]): void {
  const { attempt } = player
  if (!attempt) return
  const { spin, gap, shake, flyAway } = TIE.attempt
  attempt.timeLeft -= STEP
  attempt.angle += spin * STEP
  placeAt(player, attempt.atom, attempt.angle, gap + Math.sin(attempt.timeLeft * shake.speed) * shake.size)
  if (attempt.timeLeft > 0) return

  player.attempt = null
  const { atom, chance, spent } = attempt
  if (random() < chance && join(player, water, atom, news)) return
  const returned = Math.round(spent * between(JOINING.returned, random))
  addEnergy(player, returned)
  letGo(atom, attempt.angle, flyAway, TIE.rest.failed)
  news.push({ type: 'failed', x: atom.x, y: atom.y, returned })
}

function stepLatched(player: Player, water: Atoms, random: Random, news: News[]): void {
  const { spin, gap, flyAway } = TIE.latch
  for (const tie of [...player.latched]) {
    const { atom } = tie
    tie.timeLeft -= STEP
    tie.angle += spin * STEP
    placeAt(player, atom, tie.angle, gap)
    const canStay = fitsCalmly(player, atom.kind)
    // While the player waits for the answer of a try, nothing else changes.
    if (canStay && (tie.timeLeft > 0 || player.attempt)) continue

    player.latched.splice(player.latched.indexOf(tie), 1)
    if (tie.calmTry) {
      const { chance, spent } = tie.calmTry
      restCalmly(player, random)
      if (canStay && random() < chance && join(player, water, atom, news)) continue
      const returned = Math.round(spent * between(JOINING.returned, random))
      addEnergy(player, returned)
      letGo(atom, tie.angle, flyAway, TIE.rest.left)
      news.push({ type: 'failed', x: atom.x, y: atom.y, returned })
      continue
    }
    letGo(atom, tie.angle, flyAway, TIE.rest.left)
    news.push({ type: 'left', x: atom.x, y: atom.y })
  }
}

/** The first free atom that touches the player starts a try, latches on or bounces off. */
function touch(player: Player, water: Atoms, led: boolean, random: Random, news: News[]): void {
  for (const atom of water.list) {
    if (atom.tied || atom.held || atom.pair || atom.rest > 0) continue
    if (atom.waits && !led) continue
    // An organelle eats it.
    if (eaterOf(player, atom.kind)) continue
    const angle = Math.atan2(atom.y - player.y, atom.x - player.x)
    if (distanceTo(player, atom) >= atom.radius) continue

    const plan = forecast(player, atom.kind, atom.luck)
    if (plan && led) return startTry(player, atom, angle, plan, random)
    if (plan && fitsCalmly(player, atom.kind) && random() < TIE.latch.chance) {
      atom.tied = true
      const spent = Math.min(player.energy, plan.price)
      const calmTry = isCalmReady(player, plan.price) ? { chance: plan.chance * CALM.share, spent } : null
      if (calmTry) player.energy -= spent
      player.latched.push({ atom, angle, timeLeft: between(TIE.latch.lasts, random), calmTry })
      news.push({ type: 'latched', kind: atom.kind })
      return
    }
    if (!plan) news.push({ type: 'noPlace', x: atom.x, y: atom.y, kind: atom.kind })
    const push = player.vx * Math.cos(angle) + player.vy * Math.sin(angle)
    const speed = Math.max(TIE.bounceSpeed, Math.hypot(atom.vx, atom.vy), push)
    letGo(atom, angle, speed, plan ? TIE.rest.bounced : TIE.rest.noPlace)
  }
}

function startTry(
  player: Player,
  atom: Atom,
  angle: number,
  { chance, price }: { chance: number; price: number },
  random: Random,
): void {
  const spent = Math.min(player.energy, price)
  player.energy -= spent
  player.hasTried = true
  atom.tied = true
  player.attempt = { atom, angle, chance, spent, timeLeft: between(TIE.attempt.lasts, random) }
}

/** The atom becomes a part of the player. Returns false if it has no place. */
function join(player: Player, water: Atoms, atom: Atom, news: News[]): boolean {
  const angle = Math.atan2(atom.y - player.y, atom.x - player.x)
  if (!takeAtom(player, water, atom.kind, angle, news)) return false
  water.list = water.list.filter((other) => other !== atom)
  return true
}

/** Adds an atom that comes from the side of `angle`. Returns false if it has no place. */
export function takeAtom(player: Player, water: Atoms, kind: AtomKind, angle: number, news: News[]): boolean {
  const from = player.molecule
  const reaction = reactionOf(from, kind)
  if (!reaction) return false
  if (reaction.out) looseAtom(player, water, reaction.result, reaction.out, angle)
  else become(player, reaction.result)

  const to = player.molecule
  const isDiscovery = to.stable && !player.discovered.has(to.formula)
  if (isDiscovery) player.discovered.add(to.formula)
  news.push({ type: 'joined', kind, out: reaction.out, from, to, isDiscovery })
  return true
}

function letGo(atom: Atom, angle: number, speed: number, rest: number): void {
  atom.tied = false
  atom.rest = rest
  atom.vx = Math.cos(angle) * speed
  atom.vy = Math.sin(angle) * speed
}

function placeAt(player: Player, atom: Atom, angle: number, gap: number): void {
  const distance = player.radius + atom.radius + gap
  atom.x = player.x + Math.cos(angle) * distance
  atom.y = player.y + Math.sin(angle) * distance
}
