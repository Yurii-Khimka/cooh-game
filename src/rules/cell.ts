import { ACIDS, shapeOfAcid, type AcidName } from './acids'
import { createAtom, type Atom, type AtomKind } from './atoms'
import { CELL, CHAIN, EVOLUTION, LUCK, ORGANELLE, ORGANISM, USUAL } from './balance'
import { BONDING, letGo } from './bonding'
import { isCalmReady, restCalmly } from './calm'
import { LAYOUTS, MOST_CELLS, type CellPlace, type Layout } from './cellShape'
import { drawCloser, type Lead } from './motion'
import { FEEDS, strengthOfWay, taste, type Way } from './evolution'
import { kindOfAcid, readOrganelles, type Organelle, type OrganelleKind } from './organelles'
import { isGreen, lovedAtom, mainKinds, thrownOut, unlovedAtom } from './organism'
import {
  addEnergy,
  bodyOfCreature,
  distanceTo,
  fit,
  helped,
  incomeFor,
  isBusy,
  isHeld,
  type News,
  type Player,
} from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import type { Visitor } from './visitors'
import type { Acid } from './waterAcids'
import { scatter, type WaterMolecule } from './waterMolecules'
import type { World } from './world'

/**
 * The cell: three organelles in one membrane. It takes in everything around it to make a copy of itself.
 * Source: discovering/03_MECHANICS.md → The cell.
 */
export interface Cell {
  /** From 0 to 9. A look changes no numbers. */
  look: number
  /** How its cells will stand when it divides. */
  layout: Layout
  /** Material for the copies, in atoms: an amino acid counts as ten. */
  copy: number
  /** The other cells of the creature. The organelles of the first one are the player's own. */
  others: CellBody[]
}

/** One more cell of the creature: a copy, or a cell that joined. */
export interface CellBody {
  look: number
  organelles: readonly Organelle[]
  /** It is another cell that joined, or its copy. */
  isGuest?: boolean
  /** Where it was when it joined, from the middle of the player. Only for the picture. */
  from?: { x: number; y: number }
}

/** Something at the membrane: it waits for the answer, or it is already let in. */
export interface Cling {
  food: Food
  /** On which side of the creature it is. */
  angle: number
  timeLeft: number
  chance: number
  /** Null until it is let in; then where it began to dive and the middle of the cell that eats it. */
  dive: { from: CellPlace; to: CellPlace } | null
  /** Its energy was already given, together with the other atoms of a molecule. */
  isPaid?: boolean
}

export const CELL_LOOKS = 10
/** So much material makes a copy of one cell, in atoms: three organelles of ten amino acids. */
export const COPY_NEEDS = ORGANELLE.most * CHAIN.length * CELL.atomsPerAcid

/** How many new cells the next division makes: every cell divides, but there are never more than four. */
export const copiesOf = ({ others }: Cell): number =>
  Math.min(1 + others.length, MOST_CELLS - 1 - others.length)

/** The material for the next division. Zero when all four cells are there. */
export const copyNeeds = (cell: Cell): number => copiesOf(cell) * COPY_NEEDS

/** All cells of the creature; the first one is the oldest. */
export const bodiesOf = (cell: Cell, organelles: readonly Organelle[]): CellBody[] => [
  { look: cell.look, organelles },
  ...cell.others,
]

/** The organelles of all cells. */
export const allOrganelles = ({
  organelles,
  cell,
}: Pick<Player, 'organelles' | 'cell'>): readonly Organelle[] =>
  cell ? [...organelles, ...cell.others.flatMap((other) => other.organelles)] : organelles

/** Everything a cell can take in. */
export type Food = Atom | WaterMolecule | Acid | Visitor

/** Bricks come as often as the other two together. */
export const randomLayout = (random: Random): Layout =>
  random() < 0.5 ? 'brick' : random() < 0.5 ? 'embryo' : 'thread'

export const randomLook = (random: Random): number => Math.floor(random() * CELL_LOOKS)

/** The more different the organelles, the stronger the cell. */
export const strengthOf = (organelles: readonly Organelle[]): number =>
  CELL.strengthPerKind * new Set(organelles.map(({ kind }) => kind)).size

/** Three organelles pull together and a membrane grows around them. */
export function stepCellBirth(player: Player, random: Random, news: News[]): void {
  if (player.cell || player.organelles.length < ORGANELLE.most) return
  if (!player.birth) {
    if (isBusy(player)) return
    player.birth = { look: randomLook(random), layout: randomLayout(random), time: 0 }
  }
  player.birth.time += STEP
  if (player.birth.time < CELL.birthSeconds) return
  // Amino acids of a chain that was not finished are not lost: they are the first material.
  const copy = Math.min(COPY_NEEDS, player.chain.length * CELL.atomsPerAcid)
  const { look, layout } = player.birth
  player.cell = { look, layout, copy, others: [] }
  player.birth = null
  player.chain = []
  fit(player)
  news.push({ type: 'cellBorn' })
}

export function typeOf(food: Food): keyof typeof CELL.tries {
  if ('molecule' in food) return 'molecule'
  if ('name' in food) return 'acid'
  return 'kind' in food ? 'atom' : food.brings.type
}

/** The atoms of a molecule that the creature throws out; an atom that a cell does not take at all. A single one an organism may eat. */
export function rejectedBy(player: Player, food: Food): AtomKind[] {
  const type = typeOf(food)
  if (!player.cell || (type !== 'molecule' && type !== 'atom')) return []
  if (player.organism && type === 'atom') return []
  const out = player.organism ? unlovedAtom(mainKindOf(player)) : thrownOut(allOrganelles(player))
  return atomsOf(food).filter((kind) => kind === out)
}

/** The atoms that go in. */
export function takenBy(player: Player, food: Food): AtomKind[] {
  const rejected = rejectedBy(player, food)
  return atomsOf(food).filter((kind) => !rejected.includes(kind))
}

/** A single atom that the organism does not use. It may eat it, but not too many. */
export const isUnloved = (player: Player, food: Food): boolean =>
  player.organism !== null && 'kind' in food && food.kind === unlovedAtom(mainKindOf(player))

/** How much material it gives, in atoms. */
export function materialOf(food: Food): number {
  if ('molecule' in food) return food.molecule.atoms.length
  if ('name' in food) return CELL.atomsPerAcid
  if ('kind' in food) return 1
  const { brings } = food
  return CELL.atomsPerAcid * (brings.type === 'protein' ? brings.chain.length : CHAIN.length)
}

/** Every atom of it. */
export function atomsOf(food: Food): AtomKind[] {
  if ('molecule' in food) return [...food.molecule.atoms]
  if ('kind' in food) return [food.kind]
  const names =
    'name' in food
      ? [food.name]
      : food.brings.type === 'protein'
        ? food.brings.chain
        : food.brings.organelle.chain
  return names.flatMap((name) => shapeOfAcid(name).atoms.map(({ kind }) => kind))
}

/** The amino acids that the cell knows: its organelles are made mostly of them. */
export function ownAcids(player: Player): AcidName[] {
  const organelles = allOrganelles(player)
  return ACIDS.filter((name) => organelles.some(({ kind }) => kind === kindOfAcid(name)))
}

/** The atoms that the cell loves: each of its organelles loves one kind. */
const ownAtoms = (player: Player): (AtomKind | null)[] =>
  allOrganelles(player).map(({ kind }) => lovedAtom(kind))

/** Which part of the food the cell knows, from 0 to 1. */
export function knownShare(player: Player, food: Food): number {
  if (isGreen(mainKindOf(player))) return CELL.greenKnows
  if ('molecule' in food) {
    const own = ownAtoms(player)
    const { atoms } = food.molecule
    return atoms.filter((kind) => own.includes(kind)).length / atoms.length
  }
  if ('kind' in food) return ownAtoms(player).includes(food.kind) ? 1 : 0
  const names =
    'name' in food
      ? [food.name]
      : food.brings.type === 'protein'
        ? food.brings.chain
        : food.brings.organelle.chain
  const own = ownAcids(player)
  return names.filter((name) => own.includes(name)).length / names.length
}

/** The colour of the creature: its most common kind of organelle. */
export const mainKindOf = (player: Pick<Player, 'organelles' | 'cell'>): OrganelleKind =>
  mainKinds(allOrganelles(player))[0] ?? 'mitochondrion'

/** Which part of the food has the colour of the organism, from 0 to 1. */
export function lovedShare(player: Player, food: Food): number {
  const kind = mainKindOf(player)
  if (isGreen(kind)) return ORGANISM.green
  const share = <T>(all: readonly T[], isLoved: (one: T) => boolean): number =>
    all.filter(isLoved).length / all.length
  const isAtom = (atom: AtomKind): boolean => atom === lovedAtom(kind)
  const isAcid = (name: AcidName): boolean => kindOfAcid(name) === kind
  if ('molecule' in food) return share(food.molecule.atoms, isAtom)
  if ('name' in food) return share([food.name], isAcid)
  if ('kind' in food) return share([food.kind], isAtom)
  return share(food.brings.type === 'protein' ? food.brings.chain : food.brings.organelle.chain, isAcid)
}

/** Every piece of food is different: its own luck, and a big one costs and gives more than a small one. */
export function worthOf(food: Food): number {
  const luck = food.luck ?? 1
  if ('molecule' in food) return (luck * food.molecule.atoms.length) / USUAL.molecule
  if ('brings' in food && food.brings.type === 'protein') {
    return (luck * food.brings.chain.length) / USUAL.protein
  }
  return luck
}

export interface FoodPlan {
  /** For a copy of a cell. */
  material: number
  /** An organism makes energy from its food. */
  energy: number
  chance: number
  price: number
  isEnough: boolean
  /** The cell knows at least a half of it, or the organism loves it. */
  isOwn: boolean
}

/** What a try costs and gives. Null when the copy needs nothing more. */
export function forecastFood(player: Player, food: Food): FoodPlan | null {
  if (player.organism) {
    const type = typeOf(food)
    const price = Math.round(ORGANISM.prices[type] * worthOf(food))
    const loved = lovedShare(player, food)
    const taken = takenBy(player, food).length / atomsOf(food).length
    if (taken === 0) return null
    // What is thrown out gives nothing; a single unloved atom gives less than a usual one.
    const worth = (isUnloved(player, food) ? ORGANISM.unloved : taken) + ORGANISM.loves * loved
    return {
      material: 0,
      energy: Math.round(incomeFor(player) * ORGANISM.food[type] * worth * worthOf(food)),
      chance: helped(player, CELL.tries[type].chance),
      price,
      isEnough: player.energy >= price,
      isOwn: loved >= 0.5,
    }
  }
  if (!player.cell || player.cell.copy >= copyNeeds(player.cell)) return null
  const material = materialOf(food) - rejectedBy(player, food).length
  if (material === 0) return null
  const { chance, price: usual } = CELL.tries[typeOf(food)]
  const price = Math.round(usual * worthOf(food))
  const known = knownShare(player, food)
  return {
    material,
    energy: 0,
    chance: helped(player, chance * (1 + CELL.own * known)),
    price,
    isEnough: player.energy >= price,
    isOwn: known >= 0.5,
  }
}

/** Everything that touches the membrane holds on to it. Some of it is let in. */
export function stepFeeding(world: World, lead: Lead, random: Random): void {
  const { player, news } = world
  if (!player.cell) return
  for (const cling of [...player.clinging]) stepCling(world, cling, random)
  if (isBusy(player)) return
  const led = lead !== null
  const foods = foodOf(world).filter((food) => food.rest <= 0 && !isHeld(player, food))
  const drawn = led ? [] : best(foods)
  for (const food of foods) {
    const plan = forecastFood(player, food)
    // Without the player an organism leaves alone what is not good for it.
    const isWise = led || !isUnloved(player, food)
    const isReady = plan !== null && plan.isEnough && isWise && (led || isCalmReady(player, plan.price))
    if (distanceTo(player, food) >= food.radius) {
      if (isReady && drawn.includes(food)) drawCloser(food, player)
      continue
    }
    if (!plan || !isReady || !hasRoom(player, food)) {
      const angle = Math.atan2(food.y - player.y, food.x - player.x)
      if (led && plan && !plan.isEnough) {
        news.push({ type: 'foodTooDear', x: food.x, y: food.y, energy: plan.price })
      }
      letGo(food, angle, BONDING.bounce.speed, BONDING.bounce.rest)
      continue
    }
    player.energy -= plan.price
    if (!led) restCalmly(player, random, (player.organism ? ORGANISM : CELL).calmRest)
    if ('tied' in food) food.tied = true
    food.vx = food.vy = 0
    player.clinging.push({
      food,
      angle: Math.atan2(food.y - player.y, food.x - player.x),
      timeLeft: between(CELL.clings, random),
      chance: plan.chance,
      dive: null,
    })
  }
}

/** Two things never sit on the same place of the membrane. */
const hasRoom = ({ clinging }: Player, food: Food): boolean =>
  clinging.length < CELL.clings.most &&
  clinging.every(({ food: other, dive }) => {
    return (
      dive !== null || Math.hypot(other.x - food.x, other.y - food.y) > (food.radius + other.radius) * 0.8
    )
  })

/** Without the player the cell looks for amino acids and proteins, then for simpler things. */
function best(foods: Food[]): Food[] {
  const big = foods.filter((food) => ['acid', 'protein'].includes(typeOf(food)))
  if (big.length > 0) return big
  const molecules = foods.filter((food) => typeOf(food) === 'molecule')
  return molecules.length > 0 ? molecules : foods
}

/** What is on the screen and free. */
function foodOf({ atoms, molecules, acids, visitors }: World): Food[] {
  const isHere = ({ away }: { away: number }): boolean => away <= 0
  return [
    ...atoms.list.filter((atom) => !atom.pair && !atom.held && !atom.tied),
    ...molecules.filter(isHere),
    ...acids.filter(isHere),
    ...visitors.filter(isHere),
  ]
}

/** First it trembles at the membrane. Then it dives to the middle and melts, or swims away. */
function stepCling(world: World, cling: Cling, random: Random): void {
  const { player, news } = world
  const { cell } = player
  const { food, angle } = cling
  if (!cell) return
  const body = bodyOfCreature(player, cell)
  cling.timeLeft -= STEP
  const { gap, shake, flyAway, rest } = BONDING
  const atEdge = body.edge(angle) + food.radius + gap
  const left = Math.max(0, cling.timeLeft / CELL.swallowSeconds)
  const { dive } = cling
  if (dive) {
    food.x = player.x + dive.to.x + (dive.from.x - dive.to.x) * left
    food.y = player.y + dive.to.y + (dive.from.y - dive.to.y) * left
    food.scale = 0.15 + 0.85 * left
  } else {
    const distance = atEdge + Math.sin(cling.timeLeft * shake.speed) * shake.size
    food.x = player.x + Math.cos(angle) * distance
    food.y = player.y + Math.sin(angle) * distance
  }
  food.vx = food.vy = 0
  if (cling.timeLeft > 0) return

  const isHungry = player.organism !== null || cell.copy < copyNeeds(cell)
  if (!dive && isHungry && random() < cling.chance) {
    if ('molecule' in food && rejectedBy(player, food).length > 0)
      return fallApart(world, cling, food, random)
    const from = { x: food.x - player.x, y: food.y - player.y }
    const far = ({ x, y }: CellPlace): number => Math.hypot(x - from.x, y - from.y)
    const to = body.places.reduce((best, place) => (far(place) < far(best) ? place : best))
    cling.dive = { from, to }
    cling.timeLeft = CELL.swallowSeconds
    return
  }
  player.clinging = player.clinging.filter((one) => one !== cling)
  if (cling.isPaid) return remove(world, food)
  if (!dive) {
    if ('tied' in food) food.tied = false
    letGo(food, angle, flyAway, rest)
    news.push({ type: 'refused', x: food.x, y: food.y, isBig: !('kind' in food) })
    return
  }
  remove(world, food)
  takeIn(player, cell, food, random, news)
}

/** It is inside: an organism gets energy, a cell gets material. */
function takeIn(player: Player, cell: Cell, food: Food, random: Random, news: News[]): void {
  if (!player.organism) return gainMaterial(player, cell, food, news)
  const plan = forecastFood(player, food)
  taste(player.organism.evolution, takenBy(player, food), EVOLUTION.taste.points[typeOf(food)])
  const energy = Math.round(addEnergy(player, plan?.energy ?? 0))
  const row = countUnloved(player, food)
  const isBig = !('kind' in food)
  news.push({ type: 'fed', x: food.x, y: food.y, energy, isBig, isLoved: plan?.isOwn ?? false, row })
  if (row >= ORGANISM.unwell.after) feelUnwell(player, random, news)
}

function gainMaterial(player: Player, cell: Cell, food: Food, news: News[]): void {
  const whole = materialOf(food) - rejectedBy(player, food).length
  const material = Math.min(whole, copyNeeds(cell) - cell.copy)
  cell.copy += material
  tasted(player, food)
  if (material === 0) return
  news.push({ type: 'ate', x: food.x, y: food.y, material, isBig: !('kind' in food) })
  if (cell.copy >= copyNeeds(cell)) news.push({ type: 'copyReady' })
}

/** At the membrane the molecule falls apart: what the creature uses dives in atom by atom, the rest flies to all sides. */
function fallApart(world: World, cling: Cling, food: WaterMolecule, random: Random): void {
  const { player, atoms, news } = world
  const { cell } = player
  if (!cell) return
  const out = rejectedBy(player, food)
  const { places } = bodyOfCreature(player, cell)
  player.clinging = player.clinging.filter((one) => one !== cling)
  remove(world, food)
  const taken = takenBy(player, food)
  taken.forEach((kind, i) => {
    const angle = food.turn + (i / taken.length) * Math.PI * 2
    const atom = createAtom(
      kind,
      food.x + Math.cos(angle) * food.radius * 0.5,
      food.y + Math.sin(angle) * food.radius * 0.5,
    )
    atom.tied = true
    atoms.list.push(atom)
    const from = { x: atom.x - player.x, y: atom.y - player.y }
    const far = ({ x, y }: CellPlace): number => Math.hypot(x - from.x, y - from.y)
    const to = places.reduce((best, place) => (far(place) < far(best) ? place : best))
    const dive = { from, to }
    const timeLeft = CELL.swallowSeconds
    player.clinging.push({ food: atom, angle, timeLeft, chance: 1, dive, isPaid: true })
  })
  scatter(food, out, atoms)
  takeIn(player, cell, food, random, news)
}

/** Something loved begins the row again; usual atoms change nothing. */
function countUnloved(player: Player, food: Food): number {
  if (lovedShare(player, food) > 0) player.unlovedRow = 0
  if (!isUnloved(player, food)) return 0
  player.unlovedRow += 1
  return player.unlovedRow
}

/** Too much of what it does not use: the organism loses some energy, and the row begins again. */
function feelUnwell(player: Player, random: Random, news: News[]): void {
  const { takes, mostShare } = ORGANISM.unwell
  player.unlovedRow = 0
  const loss = Math.min(incomeFor(player) * takes * between(LUCK, random), player.energy * mostShare)
  const energy = Math.round(loss / strengthOfWay(player, 'keep'))
  player.energy -= energy
  const kind = unlovedAtom(mainKindOf(player))
  if (kind) news.push({ type: 'unwell', energy, kind })
}

/** Each colour has its way of evolution: the one of the atom that it loves. Green pulls nowhere. */
export function wayOfColour(organelles: readonly Organelle[]): Way | null {
  const atom = lovedAtom(mainKinds(organelles)[0] ?? 'mitochondrion')
  return atom && FEEDS[atom]
}

/** Another creature pulls the next mutation to the way of its colour. */
export function tasteColour(player: Player, organelles: readonly Organelle[], points: number): Way | null {
  const atom = lovedAtom(mainKinds(organelles)[0] ?? 'mitochondrion')
  if (player.organism && atom) taste(player.organism.evolution, [atom], points)
  return wayOfColour(organelles)
}

/** The path of the creature remembers what it ate. */
function tasted(player: Player, food: Food): void {
  const { path } = player
  const type = typeOf(food)
  const taste = 'kind' in food ? food.kind : type === 'atom' ? null : type
  if (taste && !path.tastes.includes(taste)) path.tastes.push(taste)
  const material = materialOf(food) - rejectedBy(player, food).length
  path.eaten += material
  path.ownEaten += material * lovedShare(player, food)
  if (type !== 'atom' && type !== 'molecule') path.bigEaten += material
}

function remove(world: World, food: Food): void {
  const without = <T>(list: readonly T[]): T[] => list.filter((one) => one !== food)
  world.atoms.list = without(world.atoms.list)
  world.molecules = without(world.molecules)
  world.acids = without(world.acids)
  world.visitors = without(world.visitors)
}

/** Slow life of the cell while the game is closed. Returns the new material. */
export function feedAlone(player: Player, energy: number): number {
  const { cell } = player
  if (!cell) return 0
  const material = Math.min(
    Math.floor(energy / CELL.awayPrice),
    CELL.awayMost * CELL.atomsPerAcid,
    copyNeeds(cell) - cell.copy,
  )
  cell.copy += material
  return material
}

/** Checks data that comes from outside. */
export function readCell(data: unknown): Cell | null {
  if (typeof data !== 'object' || data === null) return null
  const { look, layout, copy, others } = data as Record<string, unknown>
  if (!isLook(look) || typeof copy !== 'number' || !(copy >= 0)) return null
  // The first saves with a cell had no layout.
  const kept = LAYOUTS.find((one) => one === layout) ?? 'brick'
  const cell: Cell = { look, layout: kept, copy: 0, others: readBodies(others, MOST_CELLS - 1) }
  cell.copy = Math.min(copyNeeds(cell), Math.floor(copy))
  return cell
}

/** Good cells with three organelles each. */
export function readBodies(data: unknown, most: number): CellBody[] {
  if (!Array.isArray(data)) return []
  return data
    .flatMap((one: unknown) => {
      const { look, organelles, isGuest } = (one ?? {}) as Record<string, unknown>
      const good = readOrganelles(organelles, ORGANELLE.most)
      return isLook(look) && good.length === ORGANELLE.most
        ? [{ look, organelles: good, ...(isGuest === true && { isGuest }) }]
        : []
    })
    .slice(0, most)
}

export const isLook = (look: unknown): look is number =>
  Number.isInteger(look) && Number(look) >= 0 && Number(look) < CELL_LOOKS
