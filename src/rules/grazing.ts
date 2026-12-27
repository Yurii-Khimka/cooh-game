import { createAtom, type AtomKind } from './atoms'
import { CELL, ORGANELLE } from './balance'
import { letGo } from './bonding'
import { isCalmReady } from './calm'
import { atomsOf, typeOf, type Cling, type Food } from './cell'
import type { Lead } from './motion'
import { anyAcid } from './acids'
import { clusterShape, placesBeside, type Organelle } from './organelles'
import { LOVED_ATOM } from './organism'
import { addEnergy, distanceTo, incomeFor, isBusy, isHeld, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import { distantAcid, forecastAcid } from './waterAcids'
import { anyMolecule } from './far'
import { createWaterMolecule, MOLECULE_LIFE, scatter } from './waterMolecules'
import type { World } from './world'

/**
 * An organelle makes energy from the atoms it loves. A free atom mostly goes in. A molecule or an amino acid is
 * sometimes taken apart: the loved atoms go in, the rest scatter. A protein rarely goes in whole.
 * Source: discovering/03_MECHANICS.md → What an organelle eats.
 */

/** The organelle that eats this kind of atom. In a cell and an organism everything is different: see cell.ts. */
export function eaterOf({ organelles, cell, birth }: Player, kind: AtomKind): Organelle | null {
  if (cell || birth) return null
  return organelles.find((organelle) => LOVED_ATOM[organelle.kind] === kind) ?? null
}

export interface GrazePlan {
  /** The atoms that go in. */
  taken: readonly AtomKind[]
  energy: number
  chance: number
}

/** What the organelles of the player get from this. Null when there is nothing for them. */
export function forecastGrazing(player: Player, food: Food): GrazePlan | null {
  const type = typeOf(food)
  if (player.organelles.length === 0 || type === 'organelle') return null
  const taken = atomsOf(food).filter((kind) => eaterOf(player, kind))
  if (taken.length === 0) return null
  const seconds = taken.reduce((sum, kind) => sum + ORGANELLE.atomSeconds[kind], 0)
  return {
    taken,
    energy: Math.round(incomeFor(player) * seconds),
    chance: type === 'atom' ? ORGANELLE.atomChance : CELL.tries[type].chance,
  }
}

export function stepGrazing(world: World, lead: Lead, random: Random): void {
  const { player, size, atoms, molecules, acids, visitors } = world
  if (player.cell || player.organelles.length === 0) return
  if (player.x < size.width * 0.35) player.side = 1
  else if (player.x > size.width * 0.65) player.side = -1
  for (const cling of [...player.clinging]) stepDive(world, cling)
  if (isBusy(player)) return
  const isFree = (food: Food): boolean =>
    food.rest <= 0 && !isHeld(player, food) && distanceTo(player, food) < food.radius
  for (const atom of [...atoms.list]) {
    if (atom.tied || atom.held || atom.pair || !isFree(atom)) continue
    const plan = forecastGrazing(player, atom)
    if (!plan) continue
    if (random() < plan.chance) {
      atom.tied = true
      dive(player, atom, atom.kind)
    } else bounce(player, atom)
  }
  const isHere = ({ away }: { away: number }): boolean => away <= 0
  for (const one of molecules.filter((food) => isHere(food) && isFree(food))) {
    const plan = forecastGrazing(player, one)
    if (!plan) continue
    if (random() < plan.chance) {
      takeApart(world, one, one.turn, plan)
      // Another one is on its way.
      const next = createWaterMolecule(anyMolecule(one.molecule.atoms.length, random), one.energy, 0, 0)
      next.away = between(MOLECULE_LIFE.away, random)
      next.growIn = one.growIn
      molecules[molecules.indexOf(one)] = next
    } else bounce(player, one)
  }
  // What can join the chain now is not food: the chain comes first.
  const join = forecastAcid(player)
  if (join?.isEnough && (lead !== null || isCalmReady(player, join.price))) return
  for (const acid of acids.filter((food) => isHere(food) && isFree(food))) {
    const plan = forecastGrazing(player, acid)
    if (!plan || random() >= plan.chance) continue
    takeApart(world, acid, 0, plan)
    // Some amino acids always stay for the player.
    acids[acids.indexOf(acid)] = { ...distantAcid(anyAcid(random), random), growIn: acid.growIn }
  }
  for (const visitor of visitors.filter((food) => isHere(food) && isFree(food))) {
    const plan = forecastGrazing(player, visitor)
    if (plan && random() < plan.chance) dive(player, visitor, plan.taken[0] ?? 'H')
  }
}

/** Not this time: it swims away and may come again. */
function bounce(player: Player, food: Food): void {
  const { speed, rest } = MOLECULE_LIFE.bounce
  letGo(food, Math.atan2(food.y - player.y, food.x - player.x), speed, rest)
}

/** The loved atoms go in, the others fly to all sides. */
function takeApart(
  { player, atoms, news }: World,
  food: Food,
  turn: number,
  { taken, energy }: GrazePlan,
): void {
  const { x, y, radius } = food
  taken.forEach((kind, i) => {
    const angle = turn + (i / taken.length) * Math.PI * 2
    const atom = createAtom(kind, x + Math.cos(angle) * radius * 0.5, y + Math.sin(angle) * radius * 0.5)
    atom.tied = true
    atoms.list.push(atom)
    dive(player, atom, kind).isPaid = true
  })
  const rest = atomsOf(food).filter((kind) => !taken.includes(kind))
  scatter({ x, y, turn, radius }, rest, atoms)
  news.push({ type: 'broken', x, y, energy: Math.round(addEnergy(player, energy)), taken })
}

/** It goes to the organelle that loves this kind of atom. */
function dive(player: Player, food: Food, kind: AtomKind): Cling {
  food.vx = food.vy = 0
  const from = { x: food.x - player.x, y: food.y - player.y }
  const cling: Cling = {
    food,
    angle: Math.atan2(from.y, from.x),
    timeLeft: CELL.swallowSeconds,
    chance: 1,
    dive: { from, to: placeOf(player, eaterOf(player, kind)) },
  }
  player.clinging.push(cling)
  return cling
}

/** Where an organelle is now, from the middle of the player. */
function placeOf(
  { organelles, chain, radius, side }: Player,
  organelle: Organelle | null,
): { x: number; y: number } {
  const { length } = organelles
  const places = chain.length > 0 ? placesBeside(length, radius, side) : clusterShape(length).places
  return (organelle && places[organelles.indexOf(organelle)]) ?? { x: 0, y: 0 }
}

function stepDive(world: World, cling: Cling): void {
  const { player, atoms, news } = world
  const { food, dive: way } = cling
  if (!way) return
  cling.timeLeft -= STEP
  const left = Math.max(0, cling.timeLeft / CELL.swallowSeconds)
  food.x = player.x + way.to.x + (way.from.x - way.to.x) * left
  food.y = player.y + way.to.y + (way.from.y - way.to.y) * left
  food.scale = 0.15 + 0.85 * left
  if (left > 0) return
  const plan = forecastGrazing(player, food)
  player.clinging = player.clinging.filter((one) => one !== cling)
  atoms.list = atoms.list.filter((one) => one !== food)
  world.visitors = world.visitors.filter((one) => one !== food)
  if (cling.isPaid) return
  const energy = Math.round(addEnergy(player, plan?.energy ?? 0))
  const isBig = typeOf(food) !== 'atom'
  news.push({ type: 'fed', x: food.x, y: food.y, energy, isBig, isLoved: true })
}
