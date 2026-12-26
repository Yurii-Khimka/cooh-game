import { ACIDS, acidOf, type AcidName } from './acids'
import { createAtom, WATER_LIFE, type Atom, type AtomKind, type Atoms } from './atoms'
import { CHAIN, FAR, SPACE, STRANGER } from './balance'
import { BONDING, letGo } from './bonding'
import { randomLook } from './cell'
import { createStranger, type Stranger } from './strangers'
import { freeFit } from './calm'
import { anyAcid, anyMolecule, anyOrganelle, anyProtein, comes } from './far'
import { nearestGoal } from './goals'
import { moleculeOf, reactionOf } from './molecules'
import { drawCloser, type Body } from './motion'
import { createOrganelle } from './organelles'
import { isHeld, isAminoAcid, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import { createVisitor, type Brings, type Visitor } from './visitors'
import { createAcid, distantAcid, type Acid } from './waterAcids'
import { createWaterMolecule, scatter, type WaterMolecule } from './waterMolecules'

/**
 * The space around the player lives by the same rules as the player: atoms become molecules, molecules grow into
 * amino acids, these make proteins, and a full protein folds into an organelle.
 * Three organelles make a cell.
 * Source: discovering/03_MECHANICS.md → The space grows up.
 */
export interface Space {
  /** The highest thing that has formed: 0 atoms, 1 molecules, 2 amino acids, 3 proteins, 4 organelles, 5 cells. */
  level: number
}

export const TOP_LEVEL = 5

export interface Inhabitants {
  player: Player
  atoms: Atoms
  molecules: WaterMolecule[]
  acids: Acid[]
  visitors: Visitor[]
  strangers: Stranger[]
  space: Space
}

/** Something that grows step by step. */
interface Grower extends Body {
  /** Seconds outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can grow again. */
  growIn: number
  rest: number
}

export function levelOf(player: Player): number {
  if (player.cell) return 5
  if (player.organelles.length > 0) return 4
  if (player.chain.length >= SPACE.proteinFrom) return 3
  if (isAminoAcid(player)) return 2
  return player.molecule.atoms.length > 1 ? 1 : 0
}

export function stepSpace(all: Inhabitants, random: Random, news: News[]): void {
  const { player, atoms, molecules, acids, visitors, strangers, space } = all
  const ahead = space.level - levelOf(player)
  atoms.most = SPACE.mostAtoms[space.level] ?? WATER_LIFE.most
  // A space that is behind the player hurries.
  const time = STEP * (ahead < 0 ? SPACE.hurry : 1)
  /** Nothing in the space is more than one level ahead of the player. */
  const may = (level: number): boolean => level <= levelOf(player) + 1
  const reach = (level: number): void => {
    if (level <= space.level) return
    space.level = level
    news.push({ type: 'spaceGrew', level })
  }

  // It came from far away.
  if (strangers.some(({ away }) => away <= 0)) reach(5)
  if (molecules.length < SPACE.molecule.most && may(1)) {
    if (joinPairs(atoms, molecules, random, news)) reach(1)
  }
  for (const one of [...molecules]) {
    // Another molecule could take this one a moment ago.
    const isTaken = player.hook?.partner === one || isHeld(player, one)
    if (isTaken || !molecules.includes(one) || !isReady(one, time)) continue
    const partner = nearestMolecule(one, all)
    if (partner && touches(one, partner)) {
      if (joinMolecules(one, partner, all)) tellGrowth(one, news)
      one.growIn = between(SPACE.molecule.step, random)
      continue
    }
    if (partner) drawCloser(partner, one)
    const kind = nextAtom(one, atoms, random)
    if (!kind || !growMolecule(one, kind, all, may(2), random)) continue
    if (!molecules.includes(one)) reach(2)
    tellGrowth(one, news)
  }
  growValine(acids, player, time, random, news)
  for (const acid of [...acids]) {
    const isFree = !isHeld(player, acid) && acids.includes(acid)
    // Some amino acids always stay for the player.
    const hasRoom = countProteins(visitors) < SPACE.protein.most && acids.length >= SPACE.acid.keep + 1
    if (!isFree || !hasRoom || !may(3) || !isReady(acid, time)) continue
    const names = nextAcid(acid, acids, player, random)
    if (!names) continue
    acids.splice(acids.indexOf(acid), 1)
    const protein = createVisitor({ type: 'protein', chain: [acid.name, ...names] }, acid.x, acid.y)
    become(protein, acid, random)
    visitors.push(protein)
    reach(3)
    tellGrowth(protein, news)
  }
  for (const visitor of [...visitors]) {
    if (visitor.brings.type !== 'protein' || isHeld(player, visitor)) continue
    if (!isReady(visitor, time)) continue
    const { chain } = visitor.brings
    const isLast = chain.length >= CHAIN.length - 1
    const organelles = visitors.length - countProteins(visitors)
    const waiting = visitors.filter((one) => one.brings.type === 'organelle' && one.away > 0)
    const isCell =
      organelles >= SPACE.organelle.most &&
      waiting.length === organelles &&
      visitor.away > 0 &&
      strangers.length < STRANGER.most &&
      may(5)
    if (isLast && (!may(4) || (organelles >= SPACE.organelle.most && !isCell))) continue
    const names = nextAcid(visitor, acids, player, random)
    if (!names) continue
    const longer = [...chain, ...names]
    if (isLast && isCell) {
      // The third organelle: outside the screen the three become a cell.
      const three = waiting.flatMap(({ brings }) => (brings.type === 'organelle' ? [brings.organelle] : []))
      three.push(createOrganelle(longer, random))
      strangers.push(createStranger(randomLook(random), three, random))
      for (const used of [visitor, ...waiting]) visitors.splice(visitors.indexOf(used), 1)
      reach(5)
      break
    }
    const brings = isLast
      ? ({ type: 'organelle', organelle: createOrganelle(longer, random) } as const)
      : ({ type: 'protein', chain: longer } as const)
    const next = createVisitor(brings, visitor.x, visitor.y)
    become(next, visitor, random)
    visitors[visitors.indexOf(visitor)] = next
    if (isLast) reach(4)
    tellGrowth(next, news)
  }
}

/** What the player's level should already have around it does not only grow here: it also comes from far away. */
export function stepArrivals(
  { player, molecules, acids, visitors, space }: Inhabitants,
  random: Random,
): void {
  const level = levelOf(player)
  const { arrives } = FAR
  const add = (minimum: number, count: number, most: number, every: number, make: () => void): void => {
    if (level < minimum || !comes(count, most, every, random)) return
    make()
    space.level = Math.max(space.level, minimum)
  }
  const proteins = countProteins(visitors)
  add(1, molecules.length, SPACE.molecule.most, arrives.molecule, () => {
    const formula = anyMolecule(between({ from: 3, to: 7 }, random), random)
    const one = createWaterMolecule(formula, between(SPACE.molecule.energy, random), 0, 0)
    molecules.push(Object.assign(one, { away: 1, growIn: between(SPACE.molecule.step, random) }))
  })
  add(2, acids.length, SPACE.acid.most, arrives.acid, () => {
    acids.push({ ...distantAcid(anyAcid(random), random), growIn: between(SPACE.protein.step, random) })
  })
  const bring = (brings: Brings): void => {
    const one = createVisitor(brings, 0, 0)
    visitors.push(Object.assign(one, { away: 1, growIn: between(SPACE.protein.step, random) }))
  }
  add(3, proteins, SPACE.protein.most, arrives.protein, () =>
    bring({ type: 'protein', chain: anyProtein(random) }),
  )
  add(4, visitors.length - proteins, SPACE.organelle.most, arrives.organelle, () =>
    bring({ type: 'organelle', organelle: anyOrganelle(random) }),
  )
}

/** Counts down. A thing outside the screen or in a rest grows too, but not while it is held. */
function isReady(one: Grower, time: number): boolean {
  one.growIn = Math.max(0, one.growIn - time)
  return one.growIn <= 0
}

/** Some pairs of atoms do not part: they are the first two atoms of a molecule. */
function joinPairs(atoms: Atoms, molecules: WaterMolecule[], random: Random, news: News[]): boolean {
  for (const atom of atoms.list) {
    const { pair } = atom
    if (!pair || pair.timeLeft > STEP || atom.tied) continue
    const { partner } = pair
    const formula = twoAtoms(atom.kind, partner.kind)
    if (!formula || random() >= SPACE.pairStays) continue
    atoms.list = atoms.list.filter((other) => other !== atom && other !== partner)
    const one = createWaterMolecule(formula, 0, (atom.x + partner.x) / 2, (atom.y + partner.y) / 2)
    one.energy = between(SPACE.molecule.energy, random)
    one.growIn = between(SPACE.molecule.step, random)
    one.rest = BONDING.rest
    one.vx = atom.vx
    one.vy = atom.vy
    molecules.push(one)
    tellGrowth(one, news)
    return true
  }
  return false
}

/** The molecule of two atoms, or null if there is no such one. A single N is not in the table, so it comes second. */
function twoAtoms(a: AtomKind, b: AtomKind): string | null {
  const [first, second] = a === 'N' ? [b, a] : [a, b]
  return first === 'N' ? null : (reactionOf(moleculeOf(first), second)?.result ?? null)
}

/** The atom that joins a molecule now: one that touches it, or an unseen one outside the screen. */
function nextAtom(one: WaterMolecule, atoms: Atoms, random: Random): AtomKind | null {
  if (one.away > 0) return pickFitting(one, random)
  const atom = nearest(one, atoms.list, (other) => isFreeAtom(other) && freeFit(one.molecule, other.kind))
  if (!atom) return null
  if (!touches(one, atom)) {
    drawCloser(atom, one)
    return null
  }
  if (random() >= SPACE.holds) {
    bounce(atom, one)
    one.growIn = SPACE.afterFailure
    return null
  }
  atoms.list = atoms.list.filter((other) => other !== atom)
  return atom.kind
}

const nearestMolecule = (one: WaterMolecule, { molecules, player }: Inhabitants): WaterMolecule | null => {
  if (one.away > 0) return null
  const isNear = (other: WaterMolecule): boolean =>
    Math.hypot(other.x - one.x, other.y - one.y) < SPACE.moleculeReach
  const isFree = (other: WaterMolecule): boolean =>
    other !== one &&
    other.away <= 0 &&
    other.rest <= 0 &&
    player.hook?.partner !== other &&
    !isHeld(player, other)
  return nearest(one, molecules, (other) => isFree(other) && isNear(other))
}

/**
 * Two molecules meet. The first takes only the atoms that it needs for the nearest amino acid and has a place for.
 * The rest fly to all sides. The last atom of an amino acid always comes alone.
 */
function joinMolecules(one: WaterMolecule, other: WaterMolecule, { molecules, atoms }: Inhabitants): boolean {
  const rest: AtomKind[] = []
  let taken = 0
  for (const kind of other.molecule.atoms) {
    const part = nearestGoal(one.molecule.atoms).parts.find((candidate) => candidate.kind === kind)
    const reaction = reactionOf(one.molecule, kind)
    const isNeeded = part !== undefined && part.have < part.need
    if (isNeeded && reaction && reaction.out === null && !acidOf(reaction.result)) {
      one.molecule = moleculeOf(reaction.result)
      taken += 1
    } else rest.push(kind)
  }
  if (taken === 0) {
    bounce(other, one)
    return false
  }
  one.radius = createWaterMolecule(one.molecule.formula, 0, 0, 0).radius
  molecules.splice(molecules.indexOf(other), 1)
  scatter(other, rest, atoms)
  return true
}

/** Valine is alanine with two more carbons and four hydrogens (C₂H₄), so it grows from alanine. */
function growValine(acids: Acid[], player: Player, time: number, random: Random, news: News[]): void {
  if (acids.some(({ name }) => name === 'valine')) return
  const index = acids.findIndex((acid) => acid.name === 'alanine' && !isHeld(player, acid))
  const old = acids[index]
  if (!old || random() >= time / SPACE.valine) return
  const next = createAcid('valine', old.x, old.y)
  become(next, old, random)
  acids[index] = next
  tellGrowth(next, news)
}

/** Returns false when it cannot grow now. */
function growMolecule(
  one: WaterMolecule,
  kind: AtomKind,
  { acids, molecules, atoms }: Inhabitants,
  mayBeAcid: boolean,
  random: Random,
): boolean {
  const reaction = reactionOf(one.molecule, kind)
  one.growIn = between(SPACE.molecule.step, random)
  if (!reaction) return false
  const next = moleculeOf(reaction.result)
  const name = acidOf(reaction.result)
  if (name && (!mayBeAcid || acids.length >= SPACE.acid.most)) {
    one.growIn = SPACE.afterFailure
    if (one.away <= 0) atoms.list.push(createAtom(kind, one.x + one.radius + 30, one.y))
    return false
  }
  if (reaction.out && one.away <= 0) {
    const out = createAtom(reaction.out, one.x - one.radius - 24, one.y)
    out.vx = -40
    out.rest = 2
    atoms.list.push(out)
  }
  one.molecule = next
  one.radius = createWaterMolecule(reaction.result, 0, 0, 0).radius
  if (!name) return true
  molecules.splice(molecules.indexOf(one), 1)
  const acid = createAcid(name, one.x, one.y)
  become(acid, one, random)
  acids.push(acid)
  return true
}

/** The amino acids that join a chain now. Outside the screen they come from the unseen space. */
function nextAcid(one: Grower, acids: Acid[], player: Player, random: Random): AcidName[] | null {
  if (one.away > 0) {
    one.growIn = between(SPACE.protein.step, random)
    return [ACIDS[Math.floor(random() * ACIDS.length)] ?? 'glycine']
  }
  if (acids.length <= SPACE.acid.keep) return null
  const isFree = (acid: Acid): boolean => acid !== one && acid.away <= 0 && !isHeld(player, acid)
  const acid = nearest(one, acids, isFree)
  if (!acid) return null
  if (!touches(one, acid)) {
    drawCloser(acid, one)
    return null
  }
  if (random() >= SPACE.holds) {
    bounce(acid, one)
    one.growIn = SPACE.afterFailure
    return null
  }
  acids.splice(acids.indexOf(acid), 1)
  return [acid.name]
}

/** The next form keeps the place and the way of the old one. */
function become(next: Grower, old: Grower, random: Random): void {
  const { x, y, fromX, fromY, vx, vy, away } = old
  Object.assign(next, { x, y, fromX, fromY, vx, vy, away, rest: BONDING.rest })
  next.growIn = between(SPACE.protein.step, random)
}

function tellGrowth(one: Grower, news: News[]): void {
  if (one.away <= 0) news.push({ type: 'grewNearby', one: one as WaterMolecule | Acid | Visitor })
}

function pickFitting({ molecule }: WaterMolecule, random: Random): AtomKind | null {
  const { weights } = WATER_LIFE
  const fitting = (['H', 'O', 'C', 'N'] as const).filter((kind) => freeFit(molecule, kind))
  let roll = random() * fitting.reduce((sum, kind) => sum + weights[kind], 0)
  for (const kind of fitting) {
    roll -= weights[kind]
    if (roll < 0) return kind
  }
  return fitting[0] ?? null
}

const countProteins = (visitors: readonly Visitor[]): number =>
  visitors.filter(({ brings }) => brings.type === 'protein').length

const isFreeAtom = (atom: Atom): boolean =>
  !atom.tied && !atom.held && !atom.pair && !atom.waits && atom.rest <= 0

const touches = (a: Body, b: Body): boolean => Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius

function bounce(body: Body & { rest: number }, from: Body): void {
  letGo(body, Math.atan2(body.y - from.y, body.x - from.x), BONDING.bounce.speed, BONDING.bounce.rest)
}

function nearest<T extends Body>(one: Body, list: readonly T[], fits: (other: T) => boolean): T | null {
  let best: T | null = null
  let least = Infinity
  for (const other of list) {
    const distance = Math.hypot(other.x - one.x, other.y - one.y)
    if (distance < least && fits(other)) [least, best] = [distance, other]
  }
  return best
}
