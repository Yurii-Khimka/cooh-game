import type { Atom, AtomKind } from './atoms'
import { storeOf } from './energy'
import { moleculeOf, type Molecule } from './molecules'
import type { Body } from './motion'

/** The shell of glass is this much bigger than the body that touches things. */
export const SHELL_EXTRA = 16
/** Radius of the player while it is one atom. */
export const SINGLE_ATOM_RADIUS = 28

/** An atom that spins around the player and will soon stay or leave. */
export interface Tie {
  atom: Atom
  angle: number
  timeLeft: number
}

/** A try: the player has paid and waits for the answer. */
export interface Attempt extends Tie {
  chance: number
  spent: number
}

export interface Player extends Body {
  molecule: Molecule
  energy: number
  attempt: Attempt | null
  /** Atoms that came by themselves while the player was drifting. */
  latched: Tie[]
  /** The first try always holds. Source: discovering/07_UI_UX.md → Onboarding. */
  hasTried: boolean
  /** Formulas of the stable molecules the player has already been. */
  discovered: Set<string>
}

/** Something the player should see. The screen reads the news after every frame and clears them. */
export type News =
  | { type: 'spark'; energy: number }
  | { type: 'income'; energy: number }
  | { type: 'pair'; x: number; y: number; kinds: string }
  | { type: 'latched'; kind: AtomKind }
  | { type: 'left'; x: number; y: number }
  | { type: 'noPlace'; x: number; y: number; kind: AtomKind }
  | { type: 'failed'; x: number; y: number; returned: number }
  | Joined

export interface Joined {
  type: 'joined'
  kind: AtomKind
  /** The atom that lost its place. */
  out: AtomKind | null
  from: Molecule
  to: Molecule
  isDiscovery: boolean
}

/** Adds energy, but never more than the store can hold. Returns how much went in. */
export function addEnergy(player: Player, energy: number): number {
  const before = player.energy
  player.energy = Math.min(Math.max(before, storeOf(player.molecule.atoms)), before + energy)
  return player.energy - before
}

export function become(player: Player, formula: string): void {
  player.molecule = moleculeOf(formula)
  player.radius = radiusOf(player.molecule)
}

/** A molecule is as big as its real shape, so the edge of the screen never cuts an atom. */
export function radiusOf({ atoms, shape }: Molecule): number {
  return atoms.length === 1 ? SINGLE_ATOM_RADIUS : shape.reach
}
