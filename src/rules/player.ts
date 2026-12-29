import { between, type Random } from './random'
import { isAcidName, type AcidName } from './acids'
import { createAtom, type Atom, type AtomKind, type Atoms } from './atoms'
import { BALANCE, CELL, CHAIN, HELP, ORGANELLE, ORGANISM } from './balance'
import type { Partner, Plan } from './bonding'
import { bodyOf, type CreatureBody, type Layout } from './cellShape'
import type { Division } from './division'
import type { Cell, Cling } from './cell'
import type { Caught, Lost } from './strangers'
import { strengthOfWay, type Mark, type Way } from './evolution'
import { playerChain } from './chain'
import { incomeOf, storeOf } from './energy'
import { moleculeOf, stageOf, type Molecule, type Stage } from './molecules'
import type { Body } from './motion'
import { clusterShape, countOf, type Organelle } from './organelles'
import type { Organism } from './organism'
import type { Path } from './path'
import { organismBody } from './organismShape'
import type { NoFit, Visitor } from './visitors'
import type { Acid } from './waterAcids'
import type { Hook, WaterMolecule } from './waterMolecules'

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

/** An atom that came by itself while the player was drifting. */
export interface Latched extends Tie {
  /** Set when the atom may stay: its price is already paid. Otherwise it only visits. */
  calmTry: { chance: number; spent: number } | null
}

/** A try: the player has paid and waits for the answer. */
export interface Attempt extends Tie {
  chance: number
  spent: number
}

/** A try to add an amino acid to the chain. */
export interface Bonding {
  partner: Partner
  angle: number
  timeLeft: number
  chance: number
  spent: number
  /** True when the amino acid came by itself while the player was drifting. */
  isCalm: boolean
}

export interface Player extends Body {
  molecule: Molecule
  /** Empty until the player becomes an amino acid; then the first one is the player's own. Later chains start empty. */
  chain: AcidName[]
  /** Finished organelles. */
  organelles: Organelle[]
  /** A full chain that becomes an organelle now; `time` in seconds from the start. */
  folding: { organelle: Organelle; time: number } | null
  bonding: Bonding | null
  /** Three organelles that become a cell now; `time` in seconds from the start. */
  birth: { look: number; layout: Layout; time: number } | null
  cell: Cell | null
  /** What holds on to the membrane of the cell now. */
  clinging: Cling[]
  /** The side of the chain where the organelles swim, away from the edge of the screen: 1 is right, -1 is left. */
  side: 1 | -1
  division: Division | null
  /** Four cells that become an organism now; `time` in seconds from the start. */
  rising: { organism: Organism; time: number } | null
  organism: Organism | null
  /** How many atoms that it does not use the organism ate, with nothing loved between them. It is not saved. */
  unlovedRow: number
  /** Seconds until the next change of the organism can come. */
  changeRest: number
  /** Another cell holds the player inside. */
  caught: Caught | null
  /** Seconds of help from a secret code. It is not saved. */
  helpLeft: number
  /** Seconds in which another secret code keeps the store full. It is not saved. */
  fullLeft: number
  /** Seconds until the drifting player draws atoms and amino acids again. */
  calmRest: number
  /** Seconds until the player can meet a molecule again. */
  meetRest: number
  /** A molecule from the water that holds the player for a while. */
  hook: Hook | null
  energy: number
  /** Experience of meetings with molecules. */
  defence: number
  attempt: Attempt | null
  /** Atoms that came by themselves while the player was drifting. */
  latched: Latched[]
  /** The first try always holds. Source: discovering/07_UI_UX.md → Onboarding. */
  hasTried: boolean
  /** Formulas of the stable molecules the player has already been. */
  discovered: Set<string>
  /** How it lived: it decides which rare form it is close to. */
  path: Path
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
  | { type: 'acidTooDear'; x: number; y: number; energy: number }
  | { type: 'pushed'; x: number; y: number; name: AcidName; out: AtomKind | null }
  | { type: 'acidJoined'; name: AcidName; length: number }
  | { type: 'proteinJoined'; count: number; length: number }
  | { type: 'organelleJoined'; organelle: Organelle; count: number }
  | { type: 'visitorPassed'; visitor: Visitor; plan: Plan | NoFit }
  | { type: 'spaceGrew'; level: number }
  | { type: 'grewNearby'; one: WaterMolecule | Acid | Visitor }
  | { type: 'organelleBorn'; organelle: Organelle; count: number }
  | { type: 'cellBorn' }
  | { type: 'divided'; count: number }
  | { type: 'organismBorn'; name: string }
  | { type: 'changed'; energy: number; way: Way; gain: number; mark: Mark; isFirst: boolean }
  | { type: 'cellJoined'; organelles: readonly Organelle[]; count: number }
  | { type: 'broken'; x: number; y: number; energy: number; taken: readonly AtomKind[] }
  | { type: 'ate'; x: number; y: number; material: number; isBig: boolean }
  | { type: 'fed'; x: number; y: number; energy: number; isBig: boolean; isLoved: boolean; row: number }
  | { type: 'unwell'; energy: number; kind: AtomKind }
  | { type: 'ateCell'; energy: number; isOwn: boolean; way: Way | null }
  /** A won meeting pulls the next mutation. */
  | { type: 'escaped'; x: number; y: number }
  | { type: 'pulled'; way: Way }
  | { type: 'guestHolds' }
  | { type: 'guestStays' }
  | { type: 'guestGave'; energy: number }
  | { type: 'guestTook'; energy: number }
  | { type: 'guestLeft'; isPushed: boolean }
  | { type: 'refused'; x: number; y: number; isBig: boolean }
  | { type: 'foodTooDear'; x: number; y: number; energy: number }
  | { type: 'copyReady' }
  | { type: 'caught' }
  | { type: 'released'; energy: number; lost: Lost; isOrganism: boolean }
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

/** The chance that something joins the player or goes in, with the help of a secret code. */
export const helped = ({ helpLeft }: Player, chance: number): number =>
  helpLeft > 0 ? Math.min(1, chance * HELP.times) : chance

/** One thing at a time: the answer of a try, a meeting or a big change comes first. */
export function isBusy(player: Player): boolean {
  const { attempt, bonding, hook, caught, folding, birth, division, rising } = player
  return Boolean(attempt ?? bonding ?? hook ?? caught ?? folding ?? birth ?? division ?? rising)
}

/** True when the player holds this thing in a try. */
export const isHeld = ({ bonding, clinging }: Player, one: object): boolean =>
  bonding?.partner === one || clinging.some(({ food }) => food === one)

/** The body of the player's cells. */
export const cellsBody = ({ look, layout, others }: Cell): CreatureBody =>
  bodyOf(look, layout, 1 + others.length)

/** The body of a cell, of some cells or of an organism. */
export const bodyOfCreature = ({ organism }: Player, cell: Cell): CreatureBody =>
  organism ? organismBody(organism.family, ORGANISM.radius) : cellsBody(cell)

/** Adds energy, but never more than the store can hold. Returns how much went in. */
export function addEnergy(player: Player, energy: number): number {
  const before = player.energy
  player.energy = Math.min(Math.max(before, storeFor(player)), before + energy)
  return player.energy - before
}

/** What the player does by its own will takes energy: the same from everybody. */
export const priceOfWill = (player: Player, price: number, { luck = 1 }: Pick<Body, 'luck'>): number =>
  Math.round(Math.min(player.energy, price * luck))

/** What the life of an organism takes in a second. The fuller the store, the more. */
export const lifeOf = (player: Player): number =>
  player.organism ? (ORGANISM.life * player.energy) / storeFor(player) : 0

export function become(player: Player, formula: string): void {
  player.molecule = moleculeOf(formula)
  const { name } = player.molecule
  player.chain = isAcidName(name) ? [name] : []
  fit(player)
}

/** Adds an amino acid to the chain. */
export function extendChain(player: Player, name: AcidName): void {
  player.chain.push(name)
  fit(player)
}

/** The size of the player follows from what it is now. */
export function fit(player: Player): void {
  const { chain, organelles, molecule, cell } = player
  if (player.organism) {
    player.radius = ORGANISM.radius
    return
  }
  if (cell) {
    player.radius = cellsBody(cell).reach
    return
  }
  if (organelles.length > 0) {
    player.radius = chain.length > 0 ? playerChain(chain.length).reach : clusterShape(organelles.length).reach
  } else player.radius = chain.length > 1 ? playerChain(chain.length).reach : radiusOf(molecule)
}

/** From the first amino acid on, the player joins only with amino acids. */
export function isAminoAcid({ chain, organelles }: Player): boolean {
  return chain.length > 0 || organelles.length > 0
}

export function playerStage(player: Player): Stage {
  if (player.organism) return 'organism'
  if (player.cell) return 'cell'
  return player.organelles.length > 0 ? 'organelle' : stageOf(player.molecule)
}

/** What one more amino acid costs. */
export function acidPrice({ chain }: Player): number {
  return Math.round(CHAIN.joinPrice * (1 + CHAIN.growthPerAcid * Math.max(0, chain.length - 1)))
}

/** The most energy the player can hold now. */
export function storeFor(player: Player): number {
  if (!isAminoAcid(player)) return storeOf(player.molecule.atoms)
  const more = 1 + ORGANELLE.vacuole.store * countOf(player.organelles, 'vacuole')
  if (player.cell) return Math.round(CELL.store * more * strengthOfWay(player, 'hold'))
  return Math.round(CHAIN.storeTimesPrice * acidPrice(player) * more)
}

/** Energy the player gets by itself, per second. */
export function incomeFor(player: Player): number {
  const { molecule, chain, organelles, cell } = player
  const { income, mitochondrion } = ORGANELLE
  return (
    strengthOfWay(player, 'collect') *
    (incomeOf(molecule.atoms) +
      CHAIN.incomePerAcid * chain.length +
      income * organelles.length +
      (cell ? CELL.income * (1 + cell.others.length) : 0) +
      mitochondrion.income * countOf(organelles, 'mitochondrion'))
  )
}

/** Energy of one big spark: a surprise, sometimes a big one. */
export function sparkFor({ organelles }: Player, random: Random): number {
  const { rare, energy } = BALANCE.spark
  const found = between(random() < rare.chance ? rare.energy : energy, random)
  const more =
    1 +
    ORGANELLE.droplet.spark * countOf(organelles, 'droplet') +
    ORGANELLE.chloroplast.spark * countOf(organelles, 'chloroplast')
  return Math.round(found * more)
}

/** From the edge of the player to a point. A chain has the edges of its balls. */
export function distanceTo(player: Player, { x, y }: { x: number; y: number }): number {
  const dx = x - player.x
  const dy = y - player.y
  if (player.cell) {
    return Math.hypot(dx, dy) - bodyOfCreature(player, player.cell).edge(Math.atan2(dy, dx))
  }
  if (player.chain.length < 2 || player.folding) return Math.hypot(dx, dy) - player.radius
  let least = Number.POSITIVE_INFINITY
  const { places, bead } = playerChain(player.chain.length)
  for (const place of places) least = Math.min(least, Math.hypot(dx - place.x, dy - place.y))
  return least - bead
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
