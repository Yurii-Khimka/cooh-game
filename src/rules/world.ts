import { createAtoms, stepAtoms, type AtomKind, type Atoms } from './atoms'
import { keepInside, stepPlayer, type Body, type Lead, type Size } from './motion'
import type { Random } from './random'
import { STEP } from './time'

/** The first atom is one of these, with equal chances. Source: discovering/10_MOLECULES.md. */
export const FIRST_ATOMS = ['O', 'C', 'H'] as const satisfies readonly AtomKind[]

/** Radius of the player while it is one atom. */
export const SINGLE_ATOM_RADIUS = 28

export interface Player extends Body {
  atom: AtomKind
}

/** Everything that lives in the water. */
export interface World {
  /** Seconds of play. */
  time: number
  size: Size
  player: Player
  atoms: Atoms
}

export function createWorld(size: Size, random: Random): World {
  const x = size.width * 0.45
  const y = size.height * 0.5
  const player: Player = {
    atom: FIRST_ATOMS[Math.floor(random() * FIRST_ATOMS.length)] ?? 'O',
    x,
    y,
    fromX: x,
    fromY: y,
    vx: 30,
    vy: -20,
    radius: SINGLE_ATOM_RADIUS,
  }
  return { time: 0, size, player, atoms: createAtoms(size, player, random) }
}

export function stepWorld(world: World, lead: Lead, random: Random): void {
  world.time += STEP
  remember(world.player)
  for (const atom of world.atoms.list) remember(atom)
  stepPlayer(world.player, lead, world.size, random)
  stepAtoms(world.atoms, world.player, lead, world.size, random)
}

export function resizeWorld(world: World, size: Size): void {
  world.size = size
  keepInside(world.player, size)
  remember(world.player)
}

function remember(body: Body): void {
  body.fromX = body.x
  body.fromY = body.y
}
