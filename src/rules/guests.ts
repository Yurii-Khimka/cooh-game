import { knockBack } from './elders'
import { EVOLUTION, FAR, GUEST, LUCK } from './balance'
import { mainKindOf, tasteColour } from './cell'
import { changesOf, strengthOfWay } from './evolution'
import { createTraveller, type FarWorld, type Traveller } from './far'
import { isOutside, keepInside, swimIn, type Lead, type Size } from './motion'
import { mainKinds } from './organism'
import {
  addEnergy,
  distanceTo,
  incomeFor,
  isBusy,
  priceOfWill,
  storeFor,
  type News,
  type Player,
} from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * Another organism, led by the game. It wants the light of this place: energy decides, always with luck.
 * Source: discovering/03_MECHANICS.md → Meetings with other organisms.
 */
export interface Guest extends Traveller {
  /** Its energy. */
  power: number
  /** The same colour as the player: it comes in peace. */
  isOwn: boolean
  /** It comes, holds on to the player, takes a half of the light, or swims away. */
  mood: 'comes' | 'holds' | 'stays' | 'leaves'
  /** Seconds until this mood ends. */
  timeLeft: number
  /** Seconds that it still wanted to stay when the player tried again. */
  stayLeft: number
  /** Seconds until the player can try again. */
  rest: number
  /** It has already pushed the player away once. */
  hasWon: boolean
  /** It only swam by; the player went to it. */
  isTraveller: boolean
}

export interface Guests {
  now: Guest | null
  /** Seconds until the next one. */
  next: number
}

/** Pure luck: sometimes two come soon one after another, sometimes nobody for an hour or more. */
export const nextGuest = (random: Random): number => -Math.log(1 - random()) * GUEST.every
export const noGuests = (random: Random): Guests => ({ now: null, next: nextGuest(random) })

/** The store of a usual organism that has changed as many times as the player's, each way equally. */
function usualStore(player: Player): number {
  const changes = player.organism ? changesOf(player.organism.evolution) : 0
  return (storeFor(player) / strengthOfWay(player, 'hold')) * (1 + changes * GUEST.perChange)
}

/** How bright it glows: from 0, the weakest, to 1, the strongest. */
export const glowOf = ({ power }: Guest, player: Player): number => {
  const { from, to } = GUEST.power
  return Math.min(1, Math.max(0, (power / usualStore(player) - from) / (to - from)))
}

/** More energy gives a better chance, but nothing is ever sure. */
export function chanceAgainst({ power }: Pick<Guest, 'power'>, { energy }: Pick<Player, 'energy'>): number {
  const { from, to } = GUEST.chance
  return Math.min(to, Math.max(from, energy ** 2 / (energy ** 2 + power ** 2)))
}

/** The part of the income that a guest takes now. */
export const lightTaken = ({ now }: Guests, player: Player): number =>
  now?.mood === 'stays' ? GUEST.light / strengthOfWay(player, 'keep') : 0

export function createGuest(player: Player, random: Random): Guest {
  const own = player.organism ? changesOf(player.organism.evolution) : 0
  const changes = Math.min(GUEST.mostChanges, Math.round(own * between(GUEST.changes, random)))
  const one = createTraveller('organism', random, changes)
  return asGuest(one, player, false)
}

function asGuest(one: Traveller, player: Player, isTraveller: boolean): Guest {
  return {
    ...one,
    power: usualStore(player) * one.force,
    isOwn: isOwnColour(one, player),
    isTraveller,
    mood: 'comes',
    timeLeft: GUEST.patience,
    stayLeft: 0,
    rest: 0,
    hasWon: false,
  }
}

function isOwnColour({ kind }: Traveller, player: Player): boolean {
  return kind.type === 'organism' && mainKinds(kind.organelles)[0] === mainKindOf(player)
}

/** The power of a traveller that the organism of the player can meet by its own will, or null. */
export function rivalPower(one: Traveller, player: Player): number | null {
  if (!player.organism || one.kind.type !== 'organism' || isOwnColour(one, player)) return null
  return usualStore(player) * one.force
}

/** The player steers right at an organism that only swims by: a meeting begins, by the rules of guests. */
export function stepRivals(
  { travellers }: FarWorld,
  guests: Guests,
  player: Player,
  lead: Lead,
  random: Random,
  news: News[],
): void {
  if (!lead || guests.now || isBusy(player)) return
  for (const one of travellers) {
    if (one.duel || rivalPower(one, player) === null || distanceTo(player, one) >= one.radius) continue
    const towards = Math.atan2(one.y - player.y, one.x - player.x)
    const steers = Math.atan2(lead.y - player.y, lead.x - player.x)
    const isOnIt = Math.hypot(lead.x - one.x, lead.y - one.y) < one.radius
    if (!isOnIt && Math.cos(steers - towards) < GUEST.aims) continue
    travellers.splice(travellers.indexOf(one), 1)
    guests.now = asGuest(one, player, true)
    player.energy -= priceOfWill(player, GUEST.costs, one)
    hold(guests.now, random, news)
    return
  }
}

function hold(one: Guest, random: Random, news: News[]): void {
  one.stayLeft = one.timeLeft
  one.mood = 'holds'
  one.timeLeft = between(GUEST.holds, random)
  news.push({ type: 'guestHolds' })
}

export function stepGuests(
  guests: Guests,
  player: Player,
  lead: Lead,
  size: Size,
  random: Random,
  news: News[],
): void {
  if (!player.organism) return
  if (!guests.now) {
    guests.next -= STEP
    if (guests.next > 0) return
    guests.now = createGuest(player, random)
    swimIn(guests.now, size, FAR.speed, random)
  }
  const one = guests.now
  one.timeLeft -= STEP
  one.rest = Math.max(0, one.rest - STEP)
  if (one.mood === 'holds') {
    turnTogether(one, player, size)
    if (one.timeLeft <= 0) decide(one, player, random, news)
    return
  }
  one.x += one.vx * STEP
  one.y += one.vy * STEP
  if (one.mood === 'leaves') {
    speedUpTo(one, GUEST.leaveSpeed)
    if (isOutside(one, size)) {
      guests.now = null
      // A traveller changes nothing for the next guest.
      if (!one.isTraveller) guests.next = GUEST.rest + nextGuest(random)
    }
    return
  }
  if (one.timeLeft <= 0) {
    if (one.mood === 'stays') news.push({ type: 'guestLeft', isPushed: false })
    leave(one, player)
    return
  }
  meet(one, player, lead, size, random, news)
}

function meet(one: Guest, player: Player, lead: Lead, size: Size, random: Random, news: News[]): void {
  const [dx, dy] = [one.x - player.x, one.y - player.y]
  const distance = Math.hypot(dx, dy) || 1
  const [nx, ny] = [dx / distance, dy / distance]
  const gap = distanceTo(player, one) - one.radius * GUEST.touch
  const isPeaceful = one.isOwn || one.mood === 'stays'
  if (one.mood === 'comes' && one.isOwn && gap < GUEST.beside.to) {
    stay(one, random)
    news.push({ type: 'guestStays' })
  }
  if (gap < 0) {
    // In peace only the player pushes, and only on purpose.
    if (one.isOwn && lead) {
      player.energy -= priceOfWill(player, GUEST.costs, one)
      news.push({ type: 'guestLeft', isPushed: true })
      leave(one, player)
      return
    }
    if (!one.isOwn && one.rest === 0 && (one.mood === 'comes' || lead) && !isBusy(player)) {
      // To defend is free.
      if (lead) player.energy -= priceOfWill(player, GUEST.costs, one)
      hold(one, random, news)
      return
    }
    // Who has won is stronger: it does not give way.
    if (one.hasWon) return knockBack(player, one)
    one.vx += nx * GUEST.slide * STEP
    one.vy += ny * GUEST.slide * STEP
  } else {
    // A stranger comes right to the player; in peace it swims at some distance.
    const wish = !isPeaceful || gap > GUEST.beside.to ? -1 : gap < GUEST.beside.from ? 1 : 0
    one.vx += nx * wish * GUEST.pull * STEP
    one.vy += ny * wish * GUEST.pull * STEP
  }
  const speed = Math.hypot(one.vx, one.vy)
  const slower = Math.min(1, GUEST.topSpeed / (speed || 1))
  one.vx *= slower
  one.vy *= slower
  if (one.mood === 'stays') keepInside(one, size)
}

/** The two hold each other and turn around their middle. */
function turnTogether(one: Guest, player: Player, size: Size): void {
  const [dx, dy] = [one.x - player.x, one.y - player.y]
  const distance = Math.hypot(dx, dy) || 1
  const angle = Math.atan2(dy, dx) + GUEST.turn * STEP
  // Distance to the edge of the player at this angle, so the two forms almost touch.
  const wanted = distance - distanceTo(player, one) + one.radius * GUEST.touch + GUEST.holdGap
  const near = distance + (wanted - distance) * (1 - Math.exp(-STEP / 0.3))
  const middle = { x: player.x + dx / 2, y: player.y + dy / 2 }
  const [hx, hy] = [(Math.cos(angle) * near) / 2, (Math.sin(angle) * near) / 2]
  Object.assign(player, { x: middle.x - hx, y: middle.y - hy, vx: 0, vy: 0 })
  keepInside(player, size)
  Object.assign(one, { x: player.x + 2 * hx, y: player.y + 2 * hy, vx: 0, vy: 0 })
}

function decide(one: Guest, player: Player, random: Random, news: News[]): void {
  const income = incomeFor(player)
  if (random() < chanceAgainst(one, player)) {
    if (one.kind.type === 'organism') {
      const way = tasteColour(player, one.kind.organelles, EVOLUTION.taste.colour.won)
      if (way) news.push({ type: 'pulled', way })
    }
    // Energy comes only from the first meeting: a second try just gives the light back.
    if (one.hasWon) news.push({ type: 'guestLeft', isPushed: true })
    else {
      const energy = addEnergy(player, income * GUEST.gives * between(LUCK, random))
      news.push({ type: 'guestGave', energy: Math.round(energy) })
    }
    leave(one, player)
    return
  }
  let energy = 0
  if (!one.hasWon) {
    energy =
      Math.min(income * GUEST.takes * between(LUCK, random), player.energy * GUEST.mostShare) /
      strengthOfWay(player, 'keep')
    player.energy -= energy
    stay(one, random)
  } else {
    one.mood = 'stays'
    // It does not stay longer because of the try, but the player sees the answer.
    one.timeLeft = Math.max(GUEST.leastStay, one.stayLeft)
  }
  one.hasWon = true
  one.rest = GUEST.tryAgain
  part(one, player, GUEST.partingSpeed)
  news.push({ type: 'guestTook', energy: Math.round(energy) })
}

function stay(one: Guest, random: Random): void {
  one.mood = 'stays'
  one.timeLeft = between(GUEST.stays, random)
}

function leave(one: Guest, player: Player): void {
  one.mood = 'leaves'
  part(one, player, GUEST.leaveSpeed)
}

/** The two slide apart. */
function part(one: Guest, player: Player, speed: number): void {
  const angle = Math.atan2(one.y - player.y, one.x - player.x)
  one.vx = Math.cos(angle) * speed
  one.vy = Math.sin(angle) * speed
  player.vx = -one.vx / 2
  player.vy = -one.vy / 2
}

function speedUpTo(one: Guest, speed: number): void {
  const now = Math.hypot(one.vx, one.vy) || 1
  one.vx *= speed / now
  one.vy *= speed / now
}
