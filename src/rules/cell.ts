import type { Atom } from './atoms'
import { CELL, CHAIN, JOINING, ORGANELLE } from './balance'
import { BONDING, letGo } from './bonding'
import { isCalmReady, restCalmly } from './calm'
import { drawCloser, type Lead } from './motion'
import type { Organelle } from './organelles'
import { addEnergy, distanceTo, fit, isBusy, type News, type Player } from './player'
import type { Random } from './random'
import { STEP } from './time'
import type { Visitor } from './visitors'
import type { Acid } from './waterAcids'
import type { WaterMolecule } from './waterMolecules'
import type { World } from './world'

/**
 * The cell: three organelles in one membrane. It takes in everything around it to make a copy of itself.
 * Source: discovering/03_MECHANICS.md → The cell.
 */
export interface Cell {
  /** From 0 to 9. A look changes no numbers. */
  look: number
  /** Material for the copy, in atoms: an amino acid counts as ten. */
  copy: number
}

export const CELL_LOOKS = 10
/** So much material makes a copy, in atoms: three organelles of ten amino acids. */
export const COPY_NEEDS = ORGANELLE.most * CHAIN.length * CELL.atomsPerAcid

/** Everything a cell can take in. */
export type Food = Atom | WaterMolecule | Acid | Visitor

export const randomLook = (random: Random): number => Math.floor(random() * CELL_LOOKS)

/** The more different the organelles, the stronger the cell. */
export const strengthOf = (organelles: readonly Organelle[]): number =>
  CELL.strengthPerKind * new Set(organelles.map(({ kind }) => kind)).size

/** Three organelles pull together and a membrane grows around them. */
export function stepCellBirth(player: Player, random: Random, news: News[]): void {
  if (player.cell || player.organelles.length < ORGANELLE.most) return
  if (!player.birth) {
    if (isBusy(player)) return
    player.birth = { look: randomLook(random), time: 0 }
  }
  player.birth.time += STEP
  if (player.birth.time < CELL.birthSeconds) return
  // Amino acids of a chain that was not finished are not lost: they are the first material.
  const copy = Math.min(COPY_NEEDS, player.chain.length * CELL.atomsPerAcid)
  player.cell = { look: player.birth.look, copy }
  player.birth = null
  player.chain = []
  fit(player)
  news.push({ type: 'cellBorn' })
}

export function typeOf(food: Food): keyof typeof CELL.price {
  if ('molecule' in food) return 'molecule'
  if ('name' in food) return 'acid'
  return 'kind' in food ? 'atom' : food.brings.type
}

/** How much material it gives, in atoms. */
export function materialOf(food: Food): number {
  if ('molecule' in food) return food.molecule.atoms.length
  if ('name' in food) return CELL.atomsPerAcid
  if ('kind' in food) return 1
  const { brings } = food
  return CELL.atomsPerAcid * (brings.type === 'protein' ? brings.chain.length : CHAIN.length)
}

/** What it costs to take this in. Null when the copy needs nothing more. */
export function forecastFood(
  player: Player,
  food: Food,
): { material: number; price: number; isEnough: boolean } | null {
  if (!player.cell || player.cell.copy >= COPY_NEEDS) return null
  const material = materialOf(food)
  const price = CELL.price[typeOf(food)] * material
  return { material, price, isEnough: player.energy >= price }
}

/** The cell looks for food and takes it in. */
export function stepFeeding(world: World, lead: Lead, random: Random): void {
  const { player, news } = world
  if (!player.cell) return
  if (player.bonding) return swallow(world, random)
  if (isBusy(player)) return
  const led = lead !== null
  const foods = lead ? foodOf(world).filter((food) => isChosen(food, lead)) : best(foodOf(world))
  for (const food of foods) {
    if (food.rest > 0) continue
    const plan = forecastFood(player, food)
    const isReady = plan !== null && plan.isEnough && (led || isCalmReady(player, plan.price))
    if (distanceTo(player, food) >= food.radius) {
      if (isReady && !led) drawCloser(food, player)
      continue
    }
    if (!plan || !isReady) {
      if (led && plan) news.push({ type: 'foodTooDear', x: food.x, y: food.y, energy: plan.price })
      const angle = Math.atan2(food.y - player.y, food.x - player.x)
      letGo(food, angle, BONDING.bounce.speed, BONDING.bounce.rest)
      continue
    }
    player.energy -= plan.price
    if ('tied' in food) food.tied = true
    const { x, y } = player
    player.bonding = {
      partner: food,
      angle: Math.atan2(food.y - y, food.x - x),
      timeLeft: CELL.swallowSeconds,
      chance: led ? 1 : CELL.calmChance,
      spent: plan.price,
      isCalm: !led,
      from: Math.hypot(food.x - x, food.y - y),
    }
    return
  }
}

/** The player takes in only what the cursor points at, so nothing small eats the energy saved for a big thing. */
const isChosen = (food: Food, lead: { x: number; y: number }): boolean =>
  Math.hypot(food.x - lead.x, food.y - lead.y) < food.radius + CELL.aim

/** Without the player the cell saves energy for amino acids and proteins, and takes simpler things when there are none. */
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

/** The food goes through the membrane to the middle and melts. */
function swallow(world: World, random: Random): void {
  const { player, news } = world
  const { bonding, cell } = player
  if (!bonding || !cell) return
  bonding.timeLeft -= STEP
  const { partner, from = 0, angle, chance, spent, isCalm } = bonding
  const left = Math.max(0, bonding.timeLeft / CELL.swallowSeconds)
  partner.x = player.x + Math.cos(angle) * from * left
  partner.y = player.y + Math.sin(angle) * from * left
  partner.vx = partner.vy = 0
  partner.scale = 0.15 + 0.85 * left
  if (bonding.timeLeft > 0) return

  player.bonding = null
  if (isCalm) restCalmly(player, random, CELL.calmRest)
  if (random() < chance) {
    const material = Math.min(materialOf(partner), COPY_NEEDS - cell.copy)
    cell.copy += material
    remove(world, partner)
    news.push({ type: 'ate', x: partner.x, y: partner.y, material, isBig: !('kind' in partner) })
    if (cell.copy >= COPY_NEEDS) news.push({ type: 'copyReady' })
    return
  }
  const returned = Math.round(spent * JOINING.returned)
  addEnergy(player, returned)
  partner.scale = 1
  if ('tied' in partner) partner.tied = false
  const distance = player.radius + partner.radius + BONDING.gap
  partner.x = player.x + Math.cos(angle) * distance
  partner.y = player.y + Math.sin(angle) * distance
  letGo(partner, angle, BONDING.flyAway, BONDING.rest)
  news.push({ type: 'failed', x: partner.x, y: partner.y, returned })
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
    Math.floor(energy / CELL.price.atom),
    CELL.awayMost * CELL.atomsPerAcid,
    COPY_NEEDS - cell.copy,
  )
  cell.copy += material
  return material
}

/** Checks data that comes from outside. */
export function readCell(data: unknown): Cell | null {
  if (typeof data !== 'object' || data === null) return null
  const { look, copy } = data as Record<string, unknown>
  if (!isLook(look) || typeof copy !== 'number' || !(copy >= 0)) return null
  return { look, copy: Math.min(COPY_NEEDS, Math.floor(copy)) }
}

export const isLook = (look: unknown): look is number =>
  Number.isInteger(look) && Number(look) >= 0 && Number(look) < CELL_LOOKS
