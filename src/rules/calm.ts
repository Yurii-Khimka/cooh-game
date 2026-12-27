import type { AtomKind, Mood } from './atoms'
import { BALANCE, CALM } from './balance'
import { priceOf } from './energy'
import { reactionOf, type Molecule } from './molecules'
import { eaterOf } from './grazing'
import type { Lead } from './motion'
import { isBusy, storeFor, type Player } from './player'
import { between, type Random } from './random'

/**
 * The calm way: the creature also grows while the player does not steer, only slower.
 * Source: discovering/03_MECHANICS.md → The calm way.
 */

const KINDS = Object.keys(BALANCE.atomPrice) as AtomKind[]

/** An atom that came by itself takes a free place. It pushes another atom out only when no place is free. */
export const fitsCalmly = ({ molecule }: Player, kind: AtomKind): boolean => freeFit(molecule, kind)

export function freeFit(molecule: Molecule, kind: AtomKind): boolean {
  const reaction = reactionOf(molecule, kind)
  if (!reaction) return false
  return reaction.out === null || !KINDS.some((other) => reactionOf(molecule, other)?.out === null)
}

/** The calm way is open when there is enough energy for this price and the player has not steered or tried anything for a while. */
export function isCalmReady(player: Player, price: number): boolean {
  if (player.calmRest > 0 || isBusy(player) || player.latched.length > 0) return false
  return player.energy >= Math.min(storeFor(player) - 1, price * CALM.enoughEnergy)
}

/** How free atoms take the player now. A drifting player scares only the atoms that have no place. */
export function moodOf(player: Player, lead: Lead): (kind: AtomKind) => Mood {
  if (lead) return () => 'hunted'
  // A resting cell scares nobody.
  if (player.cell) return () => 'calm'
  return (kind) =>
    eaterOf(player, kind)
      ? 'drawn'
      : !fitsCalmly(player, kind)
        ? 'afraid'
        : isCalmReady(player, priceOf(kind, player.molecule.atoms))
          ? 'drawn'
          : 'calm'
}

/** After each answer the player draws nothing for a while. */
export function restCalmly(
  player: Player,
  random: Random,
  rest: { from: number; to: number } = CALM.rest,
): void {
  player.calmRest = between(rest, random)
}
