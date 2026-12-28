import { createAtom, type AtomKind, type Atoms } from './atoms'
import { CELL, FAR, ORGANISM } from './balance'
import { typeOf, type Food } from './cell'
import { bodyOf, GROUP_UNIT } from './cellShape'
import { organismBody } from './organismShape'
import type { Kind, Traveller } from './far'
import type { Body } from './motion'
import { cellsIn, chanceToEat } from './prey'
import type { Stranger } from './strangers'
import { isGreen, mainKinds, thrownOut, unlovedAtom } from './organism'
import { isHeld } from './player'
import type { Random } from './random'

import { STEP } from './time'
import { scatter, type WaterMolecule } from './waterMolecules'
import type { World } from './world'

/**
 * Other cells and organisms live by the same rule as the player: what touches them goes in or bounces off.
 * Nobody swims through anybody. Source: discovering/03_MECHANICS.md → Nobody swims through others.
 */
export const CROWD = {
  /** Two bodies part at least so fast, in pixels per second. */
  parting: 45,
  /** Small things keep their usual slow pace, so they do not leave the screen too soon. */
  small: 25,
} as const

/** Something that another cell or organism takes in. */
export interface Swallowed {
  by: Body
  timeLeft: number
  /** Where it was let in, from the middle of the big one. */
  x: number
  y: number
}

interface Big {
  body: Stranger | Traveller
  /** The atom that a cell throws out. An organism eats everything. */
  out: AtomKind | null
  edge: (angle: number) => number
}

/** The outline of someone from far away. */
function edgeOf(kind: Kind, { radius }: Body, size: number): Big['edge'] {
  if (kind.type === 'organism') return organismBody(kind.organism.family, ORGANISM.radius * size).edge
  if (kind.type !== 'cells') return () => radius
  const { look, layout, others } = kind.cell
  const { edge } = bodyOf(look, layout, 1 + others.length)
  return (angle) => (edge(angle) * FAR.cellUnit * size) / GROUP_UNIT
}

export const farEdge = (one: Traveller): Big['edge'] => edgeOf(one.kind, one, one.size)

/** Pushes `one` away from the other body, if they are not parting already. Returns true when they came together. */
export function bounceOff(one: Body, from: Body, parting: number = CROWD.parting): boolean {
  const [dx, dy] = [one.x - from.x, one.y - from.y]
  const distance = Math.hypot(dx, dy) || 1
  const [nx, ny] = [dx / distance, dy / distance]
  const speed = (one.vx - from.vx) * nx + (one.vy - from.vy) * ny
  if (speed >= parting) return false
  one.vx += nx * (parting - speed)
  one.vy += ny * (parting - speed)
  return speed < 0
}

/** Both bodies fly apart, each by a half of the push. Returns true when they came together. */
export function bounceBoth(a: Body, b: Body, parting: number = CROWD.parting): boolean {
  const [ax, ay] = [a.vx, a.vy]
  const isHit = bounceOff(a, b, parting)
  const [dx, dy] = [(a.vx - ax) / 2, (a.vy - ay) / 2]
  a.vx -= dx
  a.vy -= dy
  b.vx -= dx
  b.vy -= dy
  return isHit
}

/** The atom that it throws out of a molecule. */
function outOf(kind: Kind): AtomKind | null {
  if (kind.type === 'cells') return thrownOut(kind.organelles)
  if (kind.type !== 'organism') return null
  const [main] = mainKinds(kind.organelles)
  return main ? unlovedAtom(main) : null
}

export function stepCrowd(world: World, random: Random): void {
  const { player, atoms, molecules, acids, visitors, strangers, far, guests } = world
  const small: Food[] = [...atoms.list, ...molecules, ...acids, ...visitors]
  for (const food of small) if (food.swallowed) stepSwallowed(world, food, food.swallowed)

  const all: Big[] = far.travellers
    .filter(({ eaten }) => !eaten)
    .map((body) => ({ body, edge: farEdge(body), out: outOf(body.kind) }))
  if (guests.now)
    all.push({
      body: guests.now,
      edge: farEdge(guests.now),
      out: outOf(guests.now.kind),
    })
  for (const body of strangers) {
    if (body.away <= 0 && !body.eaten)
      all.push({ body, edge: () => body.radius, out: thrownOut(body.organelles) })
  }
  const touches = ({ body, edge }: Big, { x, y }: Body, radius: number): boolean =>
    Math.hypot(x - body.x, y - body.y) < edge(Math.atan2(y - body.y, x - body.x)) + radius

  all.forEach((big, i) => {
    for (const other of all.slice(i + 1)) {
      const angle = Math.atan2(big.body.y - other.body.y, big.body.x - other.body.x)
      if (!touches(big, other.body, other.edge(angle))) continue
      if (!bounceBoth(big.body, other.body)) continue
      if (!eatsCells(big.body, other.body, random)) eatsCells(other.body, big.body, random)
    }
    const eats = !('kind' in big.body) || ['cells', 'organism'].includes(big.body.kind.type)
    for (const food of small) {
      if (food.swallowed || isHeld(player, food) || player.hook?.partner === food) continue
      if ('away' in food && food.away > 0) continue
      if ('tied' in food && (food.tied || food.waits)) continue
      if (!touches(big, food, food.radius)) continue
      // The second atom of a pair follows the first one.
      const isPair = 'kind' in food && (food.held || food.pair !== null)
      const moves =
        'kind' in food && food.held ? (atoms.list.find((a) => a.pair?.partner === food) ?? food) : food
      if (!bounceOff(moves, big.body, CROWD.small) || isPair || !eats) continue
      if (random() >= CELL.tries[typeOf(food)].chance) continue
      if ('kind' in food && food.kind === big.out) continue
      if ('molecule' in food && food.molecule.atoms.every((kind) => kind === big.out)) continue
      if ('molecule' in food && big.out && food.molecule.atoms.includes(big.out)) {
        fallApart(food, big, big.out, atoms)
      } else swallow(food, big.body)
    }
  })
}

/** Another organism takes in cells too, by the same luck as the player's. */
function eatsCells(one: Big['body'], other: Big['body'], random: Random): boolean {
  if (!('kind' in one) || one.kind.type !== 'organism') return false
  const cells = cellsIn(other)
  if (cells === 0 || random() >= chanceToEat(cells, isGreen(mainKinds(one.kind.organelles)[0]))) return false
  other.eaten = { by: one, timeLeft: ORGANISM.prey.swallowSeconds, radius: other.radius }
  return true
}

function swallow(food: Food, by: Body): void {
  food.swallowed = { by, timeLeft: CELL.swallowSeconds, x: food.x - by.x, y: food.y - by.y }
  if ('tied' in food) food.tied = true
}

/** As at the player's membrane: the atoms that the cell does not use fly to all sides. */
function fallApart(one: WaterMolecule, { body }: Big, out: AtomKind, atoms: Atoms): void {
  const { atoms: all } = one.molecule
  const taken = all.filter((kind) => kind !== out)
  scatter(
    one,
    all.filter((kind) => kind === out),
    atoms,
  )
  taken.forEach((kind, i) => {
    const angle = one.turn + (i / taken.length) * Math.PI * 2
    const [dx, dy] = [Math.cos(angle) * one.radius * 0.5, Math.sin(angle) * one.radius * 0.5]
    const atom = createAtom(kind, one.x + dx, one.y + dy)
    swallow(atom, body)
    atoms.list.push(atom)
  })
  one.x = one.fromX = GONE
}

/** It dives to the middle and melts. After that the water treats it as gone: another one is on its way. */
function stepSwallowed({ atoms }: World, food: Food, swallowed: Swallowed): void {
  swallowed.timeLeft -= STEP
  const left = Math.max(0, swallowed.timeLeft / CELL.swallowSeconds)
  food.x = swallowed.by.x + swallowed.x * left
  food.y = swallowed.by.y + swallowed.y * left
  food.vx = food.vy = 0
  food.scale = 0.15 + 0.85 * left
  // Nobody else can touch it.
  food.rest = 1
  if (left > 0) return
  if ('kind' in food) atoms.list = atoms.list.filter((atom) => atom !== food)
  else food.x = food.fromX = GONE
}

/** So far outside the screen that it swims off in the next step. */
const GONE = -10_000
