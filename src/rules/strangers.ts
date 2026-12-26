import { ORGANELLE, STRANGER } from './balance'
import { isLook } from './cell'
import { isOutside, swimIn, type Body, type Size } from './motion'
import { readOrganelles, type Organelle } from './organelles'
import { fit, incomeFor, isBusy, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/** A cell that grew in the space: big, slow and curious. Source: discovering/03_MECHANICS.md → Other cells. */
export interface Stranger extends Body {
  look: number
  organelles: readonly Organelle[]
  /** Seconds outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can touch the player again. */
  rest: number
}

/** The player is inside another cell for a few seconds. */
export interface Caught {
  stranger: Stranger
  timeLeft: number
}

/** It waits outside the screen first. */
export function createStranger(look: number, organelles: readonly Organelle[], random: Random): Stranger {
  const { radius, away } = STRANGER
  const place = { x: -1000, y: -1000, fromX: -1000, fromY: -1000, vx: 0, vy: 0 }
  return { look, organelles, ...place, radius, away: between(away, random), rest: 0 }
}

export function stepStrangers(
  strangers: Stranger[],
  player: Player,
  size: Size,
  random: Random,
  news: News[],
): void {
  if (player.caught) stepCaught(player, player.caught, size, random, news)
  for (const one of [...strangers]) {
    if (player.caught?.stranger === one) continue
    if (one.away > 0) {
      one.away -= STEP
      if (one.away <= 0) swimIn(one, size, STRANGER.speed, random)
      continue
    }
    one.rest = Math.max(0, one.rest - STEP)
    const distance = Math.hypot(player.x - one.x, player.y - one.y)
    if (one.rest === 0 && distance < STRANGER.sees + player.radius) turnTo(one, player, distance)
    one.x += one.vx * STEP
    one.y += one.vy * STEP
    if (isOutside(one, size)) {
      if (random() < STRANGER.leaves) strangers.splice(strangers.indexOf(one), 1)
      else one.away = between(STRANGER.away, random)
    } else if (one.rest === 0 && distance < one.radius + player.radius * 0.5 && !isBusy(player)) {
      // Not every touch ends inside.
      one.rest = STRANGER.rest
      if (random() >= STRANGER.swallows) continue
      player.caught = { stranger: one, timeLeft: between(STRANGER.holds, random) }
      news.push({ type: 'caught' })
    }
  }
}

/** It turns slowly, so there is always time to swim away. */
function turnTo(one: Stranger, player: Player, distance: number): void {
  one.vx += ((player.x - one.x) / (distance || 1)) * STRANGER.pull * STEP
  one.vy += ((player.y - one.y) / (distance || 1)) * STRANGER.pull * STEP
  const speed = Math.hypot(one.vx, one.vy)
  if (speed <= STRANGER.topSpeed) return
  one.vx *= STRANGER.topSpeed / speed
  one.vy *= STRANGER.topSpeed / speed
}

function stepCaught(player: Player, caught: Caught, size: Size, random: Random, news: News[]): void {
  const { stranger } = caught
  caught.timeLeft -= STEP
  // The two slowly swim together; the player is pulled to the middle.
  const pull = 1 - Math.exp(-STEP / 0.4)
  stranger.x += (player.x - stranger.x) * pull * 0.5
  stranger.y += (player.y - stranger.y) * pull * 0.5
  player.x += (stranger.x - player.x) * pull
  player.y += (stranger.y - player.y) * pull
  player.vx = player.vy = 0
  if (caught.timeLeft > 0) return

  player.caught = null
  const energy = Math.round(lossOf(player))
  player.energy -= energy
  const lost = random() < STRANGER.takesPart ? losePart(player) : null
  // The player leaves to the side with more water.
  const angle = Math.atan2(size.height / 2 - player.y, size.width / 2 - player.x) + (random() - 0.5)
  player.vx = Math.cos(angle) * STRANGER.partingSpeed
  player.vy = Math.sin(angle) * STRANGER.partingSpeed
  stranger.vx = -Math.cos(angle) * STRANGER.topSpeed
  stranger.vy = -Math.sin(angle) * STRANGER.topSpeed
  stranger.rest = STRANGER.rest
  news.push({ type: 'released', energy, lost })
}

/** Part of the energy, never more than a few minutes of income. Defence makes it smaller. */
export function lossOf(player: Player): number {
  const { share, mostSeconds, halfDefence } = STRANGER.takes
  const most = Math.min(player.energy * share, incomeFor(player) * mostSeconds)
  return (most * halfDefence) / (halfDefence + player.defence)
}

/** The last amino acid of the chain or a little material. Never a finished organelle, never the last thing. */
function losePart(player: Player): 'acid' | 'material' | null {
  if (player.cell) {
    if (player.cell.copy === 0) return null
    player.cell.copy = Math.max(0, player.cell.copy - STRANGER.takes.material)
    return 'material'
  }
  if (player.folding || player.chain.length < 2) return null
  player.chain.pop()
  fit(player)
  return 'acid'
}

/** Checks data that comes from outside. */
export function readStrangers(data: unknown): Pick<Stranger, 'look' | 'organelles'>[] {
  if (!Array.isArray(data)) return []
  return data
    .flatMap((one: unknown) => {
      const { look, organelles } = (one ?? {}) as Record<string, unknown>
      const good = readOrganelles(organelles, ORGANELLE.most)
      return isLook(look) && good.length === ORGANELLE.most ? [{ look, organelles: good }] : []
    })
    .slice(0, STRANGER.most)
}
