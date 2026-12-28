import { type Food } from './cell'
import { BEAD_RADIUS, chainShape } from './chain'
import type { Body } from './motion'
import type { Player } from './player'
import { PROTEIN_SCALE } from './visitors'
import type { World } from './world'

/**
 * Atoms, molecules, amino acids, proteins and organelles are bodies too: they hit each other and fly apart.
 * Single atoms do it among themselves in atoms.ts. Source: discovering/03_MECHANICS.md → Nobody swims through others.
 */
export const HIT = {
  /** They go this deep into each other, in pixels: so things that want to join can do it first (see space.ts). */
  overlap: 4,
  /** They part at least so fast, and no hit makes a thing faster than this, in pixels per second. */
  parting: 14,
  fastest: 50,
} as const

interface Thing {
  /** What moves: for the second atom of a pair it is the first one. */
  body: Body
  food: Food
  /** The player holds it: it does not give way. */
  isFixed: boolean
}

interface Circle {
  x: number
  y: number
  radius: number
}

export function stepCollisions({ player, atoms, molecules, acids, visitors }: World): void {
  const things: Thing[] = []
  for (const food of atoms.list) {
    if (food.waits || food.swallowed || isInside(player, food)) continue
    const body = food.held ? (atoms.list.find((one) => one.pair?.partner === food) ?? food) : food
    things.push({ body, food, isFixed: food.tied })
  }
  for (const food of [...molecules, ...acids, ...visitors]) {
    if (food.away > 0 || food.swallowed || isInside(player, food)) continue
    things.push({ body: food, food, isFixed: isHolding(player, food) })
  }
  things.forEach((one, i) => {
    for (const other of things.slice(i + 1)) {
      if ('kind' in one.food && 'kind' in other.food) continue
      if (one.isFixed && other.isFixed) continue
      hit(one, other)
    }
  })
}

/** It is already on its way into the player. */
const isInside = ({ clinging }: Player, one: object): boolean =>
  clinging.some(({ food, dive }) => food === one && dive !== null)

const isHolding = ({ hook, bonding, clinging }: Player, one: object): boolean =>
  hook?.partner === one || bonding?.partner === one || clinging.some(({ food }) => food === one)

function hit(one: Thing, other: Thing): void {
  const [a, b] = [one.food, other.food]
  // Most things are far from each other.
  if (Math.hypot(a.x - b.x, a.y - b.y) >= a.radius + b.radius - HIT.overlap) return
  for (const first of circlesOf(a)) {
    for (const second of circlesOf(b)) {
      const [dx, dy] = [first.x - second.x, first.y - second.y]
      const distance = Math.hypot(dx, dy)
      if (distance >= first.radius + second.radius - HIT.overlap) continue
      push(one, other, dx / (distance || 1), dy / (distance || 1))
      return
    }
  }
}

/** A protein has the edges of its balls. */
function circlesOf(food: Food): readonly Circle[] {
  if (!('brings' in food) || food.brings.type !== 'protein') return [food]
  return chainShape(food.brings.chain.length).places.map(({ x, y }) => ({
    x: food.x + x * PROTEIN_SCALE,
    y: food.y + y * PROTEIN_SCALE,
    radius: BEAD_RADIUS * PROTEIN_SCALE,
  }))
}

/** As two balls: the smaller one flies off faster. */
function push(one: Thing, other: Thing, nx: number, ny: number): void {
  const [a, b] = [one.body, other.body]
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
  if (closing <= -HIT.parting) return
  const change = closing + Math.max(closing, HIT.parting)
  const [heavy, light] = [a.radius ** 2, b.radius ** 2]
  const share = one.isFixed ? 0 : other.isFixed ? 1 : light / (heavy + light)
  move(a, nx * change * share, ny * change * share)
  move(b, -nx * change * (1 - share), -ny * change * (1 - share))
}

function move(body: Body, x: number, y: number): void {
  if (x === 0 && y === 0) return
  const most = Math.max(HIT.fastest, Math.hypot(body.vx, body.vy))
  body.vx += x
  body.vy += y
  const slower = Math.min(1, most / (Math.hypot(body.vx, body.vy) || 1))
  body.vx *= slower
  body.vy *= slower
}
