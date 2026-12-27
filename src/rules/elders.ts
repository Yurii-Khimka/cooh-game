import { bounceBoth } from './crowd'
import type { Traveller } from './far'
import type { Body } from './motion'
import { distanceTo, isAminoAcid, isBusy, isHeld, type Player } from './player'
import { stageOf } from './molecules'
import type { Stranger } from './strangers'
import type { Visitor } from './visitors'
import type { Acid } from './waterAcids'
import { energyOf, powerOf, type WaterMolecule } from './waterMolecules'
import type { World } from './world'

/**
 * What is older or stronger than the player does not give way: the player bounces off and has to swim around it.
 * Source: discovering/03_MECHANICS.md → Older and stronger things.
 */
export const ELDER = { push: 170, slowest: 12 } as const

type Thing = WaterMolecule | Acid | Visitor | Stranger

export function isElder(player: Player, thing: Thing): boolean {
  // A creature of two cells or more is not smaller than one cell.
  if ('look' in thing) return !player.organism && (player.cell?.others.length ?? 0) === 0
  if (player.cell) return false
  const isAcid = isAminoAcid(player) || stageOf(player.molecule) === 'aminoAcid'
  if ('molecule' in thing) return !isAcid && energyOf(thing) > powerOf(player)
  if ('name' in thing) return !isAcid
  if (player.organelles.length > 0) return false
  const { brings } = thing
  return brings.type === 'organelle' || !isAcid || brings.chain.length > Math.max(1, player.chain.length)
}

/** Someone from far away: a bigger group of cells is older than a smaller one, an organism is older than all cells. */
export function isElderTraveller(player: Player, { kind }: Traveller): boolean {
  if (player.organism) return false
  if (kind.type === 'organism') return true
  const others = player.cell?.others.length ?? 0
  if (kind.type === 'cells') return others === 0 || kind.cell.others.length > others
  if (player.cell || player.organelles.length > 0) return false
  if (kind.type === 'organelle') return true
  const isAcid = isAminoAcid(player) || stageOf(player.molecule) === 'aminoAcid'
  return !isAcid || (kind.type === 'protein' && kind.chain.length > Math.max(1, player.chain.length))
}

/** The player flies off to the side of the hit; the other one keeps its way. */
export function knockBack(player: Player, by: Body): void {
  const [dx, dy] = [player.x - by.x, player.y - by.y]
  const distance = Math.hypot(dx, dy) || 1
  const [nx, ny] = [dx / distance, dy / distance]
  const missing = ELDER.push - (player.vx * nx + player.vy * ny)
  if (missing <= 0) return
  player.vx += nx * missing
  player.vy += ny * missing
}

/** Nobody swims through something older. What a touch brings (a hook, a capture) is decided before this. */
export function stepElders({ player, molecules, acids, visitors, strangers }: World): void {
  if (player.caught) return
  // Two creatures of cells: both bounce, whatever the player is doing.
  for (const one of strangers) {
    if (player.organism || one.away > 0 || one.rest <= 0 || distanceTo(player, one) >= one.radius) continue
    if (isElder(player, one) && !isBusy(player)) continue
    bounceBoth(player, one)
  }
  if (isBusy(player)) return
  for (const one of [...molecules, ...acids, ...visitors, ...strangers]) {
    if (one.away > 0 || one.rest <= 0 || isHeld(player, one) || one.swallowed) continue
    if (distanceTo(player, one) >= one.radius || !isElder(player, one)) continue
    knockBack(player, one)
    if (Math.hypot(one.vx, one.vy) >= ELDER.slowest) continue
    // What almost stands swims on, so no way stays closed for good.
    const angle = Math.atan2(one.y - player.y, one.x - player.x)
    one.vx = Math.cos(angle) * ELDER.slowest
    one.vy = Math.sin(angle) * ELDER.slowest
  }
}
