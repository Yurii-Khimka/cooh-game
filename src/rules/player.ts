import { isAcidName, type AcidName } from './acids'
import { createAtom, type Atom, type AtomKind, type Atoms } from './atoms'
import { CHAIN } from './balance'
import { BEAD_RADIUS, chainShape } from './chain'
import { incomeOf, storeOf } from './energy'
import { moleculeOf, type Molecule } from './molecules'
import type { Body } from './motion'
import type { Acid } from './waterAcids'
import type { Hook } from './waterMolecules'

/** The shell of glass is this much bigger than the body that touches things. */
export const SHELL_EXTRA = 16
/** Radius of the player while it is one atom. */
export const SINGLE_ATOM_RADIUS = 28

/** An atom that lost its place. */
const LOOSE_ATOM = { gap: 24, speed: 110, rest: 4 }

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

/** A try to add an amino acid to the chain. */
export interface Bonding {
  acid: Acid
  angle: number
  timeLeft: number
  chance: number
  spent: number
}

export interface Player extends Body {
  molecule: Molecule
  /** Empty until the player becomes an amino acid; then the first one is the player's own. */
  chain: AcidName[]
  bonding: Bonding | null
  /** A molecule from the water that holds the player for a while. */
  hook: Hook | null
  energy: number
  /** Experience of meetings with molecules. */
  defence: number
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
  | { type: 'acidBorn'; x: number; y: number; name: AcidName }
  | { type: 'acidTooDear'; x: number; y: number; energy: number }
  | { type: 'pushed'; x: number; y: number; name: AcidName; out: AtomKind | null }
  | { type: 'acidJoined'; name: AcidName; length: number }
  | { type: 'hooked'; x: number; y: number; molecule: Molecule }
  | { type: 'absorbed'; molecule: Molecule; atoms: number; energy: number }
  | { type: 'parted'; molecule: Molecule; how: 'gave' | 'fellApart' | 'swamOn'; kind: AtomKind | null }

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
  player.energy = Math.min(Math.max(before, storeFor(player)), before + energy)
  return player.energy - before
}

export function become(player: Player, formula: string): void {
  player.molecule = moleculeOf(formula)
  player.radius = radiusOf(player.molecule)
  const { name } = player.molecule
  player.chain = isAcidName(name) ? [name] : []
}

/** Adds an amino acid to the chain. */
export function extendChain(player: Player, name: AcidName): void {
  player.chain.push(name)
  player.radius = chainShape(player.chain.length).reach
}

/** What one more amino acid costs. */
export function acidPrice({ chain }: Player): number {
  return Math.round(CHAIN.joinPrice * (1 + CHAIN.growthPerAcid * (chain.length - 1)))
}

/** The most energy the player can hold now. */
export function storeFor(player: Player): number {
  if (player.chain.length === 0) return storeOf(player.molecule.atoms)
  return Math.round(CHAIN.storeTimesPrice * acidPrice(player))
}

/** Energy the player gets by itself, per second. */
export function incomeFor({ molecule, chain }: Player): number {
  return incomeOf(molecule.atoms) + CHAIN.incomePerAcid * chain.length
}

/** From the edge of the player to a point. A chain has the edges of its balls. */
export function distanceTo(player: Player, { x, y }: { x: number; y: number }): number {
  const dx = x - player.x
  const dy = y - player.y
  if (player.chain.length < 2) return Math.hypot(dx, dy) - player.radius
  let least = Number.POSITIVE_INFINITY
  for (const place of chainShape(player.chain.length).places) {
    least = Math.min(least, Math.hypot(dx - place.x, dy - place.y))
  }
  return least - BEAD_RADIUS
}

/** The player loses an atom; it swims away on the other side of `angle`. */
export function looseAtom(player: Player, water: Atoms, result: string, out: AtomKind, angle: number): void {
  become(player, result)
  const { gap, speed, rest } = LOOSE_ATOM
  const away = angle + Math.PI
  const distance = player.radius + gap
  const atom = createAtom(out, player.x + Math.cos(away) * distance, player.y + Math.sin(away) * distance)
  atom.vx = Math.cos(away) * speed
  atom.vy = Math.sin(away) * speed
  atom.rest = rest
  water.list.push(atom)
}

/** A molecule is as big as its real shape, so the edge of the screen never cuts an atom. */
export function radiusOf({ atoms, shape }: Molecule): number {
  return atoms.length === 1 ? SINGLE_ATOM_RADIUS : shape.reach
}
