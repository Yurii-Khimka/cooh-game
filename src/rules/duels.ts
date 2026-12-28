import { FAR, GUEST } from './balance'
import { farEdge } from './crowd'
import type { FarWorld, Traveller } from './far'
import { keepInside, type Body, type Size } from './motion'
import { mainKinds } from './organism'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * Two other organisms of different colours can meet, hold each other and try who is stronger, just as with the player.
 * One flies away, and the other one stays for a while. Source: discovering/03_MECHANICS.md → Two others meet.
 */
export interface Duel {
  partner: Traveller
  timeLeft: number
}

const colourOf = ({ kind }: Traveller) => (kind.type === 'organism' ? mainKinds(kind.organelles)[0] : null)

/** Each organism does it only once in a visit. */
export const wantsDuel = (a: Traveller, b: Traveller): boolean =>
  a.kind.type === 'organism' &&
  b.kind.type === 'organism' &&
  !a.duel &&
  !b.duel &&
  !a.hasFought &&
  !b.hasFought &&
  colourOf(a) !== colourOf(b)

/** The middle of the body is on the screen. */
const isHere = ({ x, y }: Body, { width, height }: Size): boolean => x > 0 && x < width && y > 0 && y < height

export function stepDuels({ travellers }: FarWorld, size: Size, random: Random): void {
  travellers.forEach((one, i) => {
    if (one.stays !== undefined && one.stays > 0) rest(one, size)
    for (const other of travellers.slice(i + 1)) {
      if (one.duel?.partner === other) hold(one, other, one.duel, size, random)
      else if (wantsDuel(one, other) && isHere(one, size) && isHere(other, size)) {
        comeCloser(one, other)
        comeCloser(other, one)
        if (gapOf(one, other) < GUEST.holdGap) begin(one, other, random)
      }
    }
  })
}

/** The water between the edges of the two. */
function gapOf(a: Traveller, b: Traveller): number {
  const angle = Math.atan2(b.y - a.y, b.x - a.x)
  return Math.hypot(b.x - a.x, b.y - a.y) - farEdge(a)(angle) - farEdge(b)(angle + Math.PI)
}

function comeCloser(one: Traveller, to: Body): void {
  const [dx, dy] = [to.x - one.x, to.y - one.y]
  const distance = Math.hypot(dx, dy) || 1
  one.vx += (dx / distance) * GUEST.pull * STEP
  one.vy += (dy / distance) * GUEST.pull * STEP
  const slower = Math.min(1, GUEST.topSpeed / (Math.hypot(one.vx, one.vy) || 1))
  one.vx *= slower
  one.vy *= slower
}

function begin(a: Traveller, b: Traveller, random: Random): void {
  const timeLeft = between(GUEST.holds, random)
  a.duel = { partner: b, timeLeft }
  b.duel = { partner: a, timeLeft }
  a.hasFought = b.hasFought = true
}

/** They turn around their middle, as with the player. */
function hold(a: Traveller, b: Traveller, duel: Duel, size: Size, random: Random): void {
  const angle = Math.atan2(b.y - a.y, b.x - a.x) + GUEST.turn * STEP
  const now = Math.hypot(b.x - a.x, b.y - a.y)
  const wanted = farEdge(a)(angle) + farEdge(b)(angle + Math.PI) + GUEST.holdGap
  const near = now + (wanted - now) * (1 - Math.exp(-STEP / 0.3))
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const [hx, hy] = [(Math.cos(angle) * near) / 2, (Math.sin(angle) * near) / 2]
  Object.assign(a, { x: middle.x - hx, y: middle.y - hy, vx: 0, vy: 0 })
  Object.assign(b, { x: middle.x + hx, y: middle.y + hy, vx: 0, vy: 0 })
  duel.timeLeft -= STEP
  if (duel.timeLeft > 0) return
  // The stronger one wins more often, but nothing is ever sure.
  const isFirst = random() < a.force ** 2 / (a.force ** 2 + b.force ** 2)
  const [winner, loser, side] = isFirst ? [a, b, 1] : [b, a, -1]
  a.duel = b.duel = undefined
  const [nx, ny] = [Math.cos(angle) * side, Math.sin(angle) * side]
  loser.vx = nx * GUEST.leaveSpeed
  loser.vy = ny * GUEST.leaveSpeed
  winner.vx = -nx * FAR.speed.from
  winner.vy = -ny * FAR.speed.from
  winner.stays = between(FAR.duel.stays, random)
  keepInside(winner, size)
}

/** The winner looks around for a while. Then it swims on. */
function rest(one: Traveller, size: Size): void {
  one.stays = (one.stays ?? 0) - STEP
  keepInside(one, size)
}
