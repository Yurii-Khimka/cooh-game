import { anyOrganelle, type Traveller } from './far'
import { ACID_FAMILIES, acidFrom } from './acids'
import { CHAIN, EVOLUTION, LUCK, ORGANELLE, ORGANISM, STRANGER } from './balance'
import { mainKindOf, randomLook, tasteColour, type Cell } from './cell'
import { MOST_CELLS } from './cellShape'
import { isOutside, swimIn, type Body, type Lead, type Size } from './motion'
import { mainKinds } from './organism'
import { strengthOfWay } from './evolution'
import { createOrganelle, ORGANELLE_OF, type Organelle } from './organelles'
import {
  addEnergy,
  distanceTo,
  fit,
  helped,
  incomeFor,
  isBusy,
  priceOfWill,
  type News,
  type Player,
} from './player'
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
  /** An organism takes it in: seconds until it is gone. */
  eaten?: number
}

/** The player is inside another cell for a few seconds. */
export interface Caught {
  /** Another cell, or an organism from far away. */
  stranger: Stranger | Traveller
  timeLeft: number
}

/** What the player lost inside, besides energy. */
export type Lost = 'acid' | 'material' | 'cell' | null

/** It waits outside the screen first. */
export function createStranger(look: number, organelles: readonly Organelle[], random: Random): Stranger {
  const { radius, away } = STRANGER
  const place = { x: -1000, y: -1000, fromX: -1000, fromY: -1000, vx: 0, vy: 0 }
  return { look, organelles, ...place, radius, away: between(away, random), rest: 0 }
}

/** A cell for an organism: all its organelles have one colour, often the same as the organism. */
export function createPrey(player: Player, random: Random): Stranger {
  const own = mainKindOf(player)
  const isOwn = random() < ORGANISM.prey.ownColour
  const families = ACID_FAMILIES.filter((family) => (ORGANELLE_OF[family] === own) === isOwn)
  const family = families[Math.floor(random() * families.length)] ?? 'glycine'
  const three = Array.from({ length: ORGANELLE.most }, () =>
    createOrganelle(
      Array.from({ length: CHAIN.length }, () => acidFrom(family, random)),
      random,
    ),
  )
  const one = createStranger(randomLook(random), three, random)
  one.radius = ORGANISM.prey.radius
  one.away = between(ORGANISM.prey.away, random)
  return one
}

/** A cell from far away, with three organelles of any kind. */
function distantStranger(random: Random): Stranger {
  const three = Array.from({ length: ORGANELLE.most }, () => anyOrganelle(random))
  return createStranger(randomLook(random), three, random)
}

export function stepStrangers(
  strangers: Stranger[],
  player: Player,
  size: Size,
  random: Random,
  news: News[],
  lead: Lead = null,
): void {
  const arrives = player.organism ? ORGANISM.prey.arrives : STRANGER.arrives
  if (player.cell && strangers.length < STRANGER.most && random() < STEP / arrives) {
    strangers.push(player.organism ? createPrey(player, random) : distantStranger(random))
  }
  if (player.caught) stepCaught(player, player.caught, size, random, news)
  for (const one of [...strangers]) {
    if (player.caught?.stranger === one) continue
    if (one.eaten !== undefined) {
      stepEaten(one, one.eaten, strangers, player, random, news)
      continue
    }
    if (one.away > 0) {
      one.away -= STEP
      if (one.away <= 0) swimIn(one, size, STRANGER.speed, random)
      continue
    }
    one.rest = Math.max(0, one.rest - STEP)
    const distance = Math.hypot(player.x - one.x, player.y - one.y)
    if (player.organism) meetOrganism(one, player, lead)
    else if (one.rest === 0 && distance < STRANGER.sees + player.radius) turnTo(one, player, distance)
    one.x += one.vx * STEP
    one.y += one.vy * STEP
    if (isOutside(one, size)) {
      // It swims on for good. Sometimes another one is already on its way.
      const place = strangers.indexOf(one)
      if (random() < STRANGER.leaves) strangers.splice(place, 1)
      else strangers[place] = player.organism ? createPrey(player, random) : distantStranger(random)
    } else if (
      !player.organism &&
      one.rest === 0 &&
      distanceTo(player, one) < one.radius &&
      !isBusy(player)
    ) {
      // Not every touch ends inside.
      one.rest = STRANGER.rest
      if (random() < helped(player, joinChance(player.cell))) {
        joinPlayer(one, strangers, player, news)
        continue
      }
      if (random() >= STRANGER.swallows) continue
      player.caught = { stranger: one, timeLeft: between(STRANGER.holds, random) }
      player.path.caught += 1
      news.push({ type: 'caught' })
    }
  }
}

/** A cell does not want to be eaten: it swims away. The organism catches it on purpose or in a real crash. */
function meetOrganism(one: Stranger, player: Player, lead: Lead): void {
  const { prey } = ORGANISM
  // A cell that was here before the organism was born is not bigger than it for long.
  one.radius += (prey.radius - one.radius) * STEP
  const [dx, dy] = [one.x - player.x, one.y - player.y]
  const distance = Math.hypot(dx, dy) || 1
  const [nx, ny] = [dx / distance, dy / distance]
  const touches = distanceTo(player, one) < one.radius
  if (touches && one.rest === 0) {
    const closing = (player.vx - one.vx) * nx + (player.vy - one.vy) * ny
    const isHunt = isHunted(one, player, lead)
    if (isHunt || closing >= prey.crash) {
      if (isHunt) player.energy -= priceOfWill(player, prey.costs, one)
      one.eaten = prey.swallowSeconds
      return
    }
  }
  if (touches) {
    // A soft touch: the two slide apart.
    one.vx = nx * STRANGER.partingSpeed
    one.vy = ny * STRANGER.partingSpeed
  } else if (distance < prey.sees + player.radius) {
    one.vx += nx * prey.push * STEP
    one.vy += ny * prey.push * STEP
    slowTo(one, prey.topSpeed)
  }
}

/** The player steers right at this cell. */
function isHunted(one: Stranger, player: Player, lead: Lead): boolean {
  if (!lead) return false
  if (Math.hypot(lead.x - one.x, lead.y - one.y) < one.radius) return true
  const towards = Math.atan2(one.y - player.y, one.x - player.x)
  const steers = Math.atan2(lead.y - player.y, lead.x - player.x)
  return Math.cos(steers - towards) > 0.8
}

/** It melts in the middle of the organism. Its colour decides what comes out of it. */
function stepEaten(
  one: Stranger,
  timeLeft: number,
  strangers: Stranger[],
  player: Player,
  random: Random,
  news: News[],
): void {
  const { prey } = ORGANISM
  one.eaten = timeLeft - STEP
  const pull = 1 - Math.exp(-STEP / 0.35)
  one.x += (player.x - one.x) * pull
  one.y += (player.y - one.y) * pull
  one.vx = one.vy = 0
  one.radius = prey.radius * (0.15 + 0.85 * Math.max(0, one.eaten / prey.swallowSeconds))
  if (one.eaten > 0) return
  strangers.splice(strangers.indexOf(one), 1)
  const isOwn = isOfColour(one, player)
  const amount = incomeFor(player) * between(isOwn ? prey.gives : prey.takes, random)
  const energy = isOwn
    ? addEnergy(player, amount)
    : -Math.min(amount, player.energy * prey.mostShare) / strengthOfWay(player, 'keep')
  if (!isOwn) player.energy += energy
  const { ownCell, otherCell } = EVOLUTION.taste.colour
  const way = tasteColour(player, one.organelles, isOwn ? ownCell : otherCell)
  news.push({ type: 'ateCell', energy: Math.round(energy), isOwn, way })
}

/** True when the cell and the organism have the same colour. */
export const isOfColour = ({ organelles }: Stranger, player: Player): boolean =>
  mainKinds(organelles)[0] === mainKindOf(player)

function slowTo(one: Stranger, topSpeed: number): void {
  const speed = Math.hypot(one.vx, one.vy)
  if (speed <= topSpeed) return
  one.vx *= topSpeed / speed
  one.vy *= topSpeed / speed
}

/** It turns slowly, so there is always time to swim away. */
function turnTo(one: Stranger, player: Player, distance: number): void {
  one.vx += ((player.x - one.x) / (distance || 1)) * STRANGER.pull * STEP
  one.vy += ((player.y - one.y) / (distance || 1)) * STRANGER.pull * STEP
  slowTo(one, STRANGER.topSpeed)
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
  // An organism takes only a part of the energy.
  const isOrganism = 'kind' in stranger
  const eaten = !isOrganism && random() < eatChance(player) && loseCell(player)
  // It is full: it leaves the energy alone.
  const energy = eaten ? 0 : Math.round(lossOf(player) * between(LUCK, random))
  player.energy -= energy
  const lost = eaten ? 'cell' : !isOrganism && random() < STRANGER.takesPart ? losePart(player) : null
  // The player leaves to the side with more water.
  const angle = Math.atan2(size.height / 2 - player.y, size.width / 2 - player.x) + (random() - 0.5)
  player.vx = Math.cos(angle) * STRANGER.partingSpeed
  player.vy = Math.sin(angle) * STRANGER.partingSpeed
  stranger.vx = -Math.cos(angle) * STRANGER.topSpeed
  stranger.vy = -Math.sin(angle) * STRANGER.topSpeed
  stranger.rest = STRANGER.rest
  news.push({ type: 'released', energy, lost, isOrganism })
}

/** Part of the energy, never more than a few minutes of income. Defence makes it smaller. */
export function lossOf(player: Player): number {
  const { share, mostSeconds } = STRANGER.takes
  return Math.min(player.energy * share, incomeFor(player) * mostSeconds) * openness(player)
}

/** From 1 with no defence down to 0. */
const openness = ({ defence }: Player): number =>
  STRANGER.takes.halfDefence / (STRANGER.takes.halfDefence + defence)

/** One cell alone never joins with another. Four cells need nobody. */
const joinChance = (cell: Cell | null): number =>
  cell && cell.others.length > 0 && cell.others.length < MOST_CELLS - 1 ? STRANGER.joins : 0

/** The last cell is never eaten, and four cells hold together. */
export const eatChance = (player: Player): number =>
  joinChance(player.cell) > 0 ? STRANGER.eats * openness(player) : 0

/** Another cell becomes a cell of the player. */
export function joinPlayer(one: Stranger, strangers: Stranger[], player: Player, news: News[]): void {
  const { cell } = player
  if (!cell || cell.others.length >= MOST_CELLS - 1) return
  strangers.splice(strangers.indexOf(one), 1)
  const { look, organelles } = one
  cell.others.push({ look, organelles, isGuest: true, from: { x: one.x - player.x, y: one.y - player.y } })
  fit(player)
  news.push({ type: 'cellJoined', organelles, count: 1 + cell.others.length })
}

/** The youngest cell is gone. The material stays. */
export function loseCell(player: Player): boolean {
  const gone = player.cell?.others.pop()
  if (gone) fit(player)
  return gone !== undefined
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
