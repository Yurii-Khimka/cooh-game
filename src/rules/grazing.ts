import { createAtom, type AtomKind } from './atoms'
import { CELL, ORGANELLE } from './balance'
import { BONDING, letGo } from './bonding'
import { TIE } from './joining'
import { isCalmReady } from './calm'
import { atomsOf, typeOf, type Cling, type Food } from './cell'
import type { Lead } from './motion'
import { anyAcid } from './acids'
import { clusterShape, placesBeside, type Organelle } from './organelles'
import { isGreen, lovedAtom, thrownOut } from './organism'
import { addEnergy, distanceTo, helped, incomeFor, isBusy, isHeld, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'
import { distantAcid, forecastAcid } from './waterAcids'
import { anyMolecule } from './far'
import { createWaterMolecule, MOLECULE_LIFE, scatter } from './waterMolecules'
import type { World } from './world'

/**
 * An organelle makes energy from the atoms it loves. What it touches circles around it first. A free atom mostly goes in. A molecule or an amino acid is
 * sometimes taken apart: the loved and the usual atoms go in, the unloved ones scatter. A protein rarely goes in whole.
 * Source: discovering/03_MECHANICS.md → What an organelle eats.
 */

/** The organelle that eats this kind of atom: the one that loves it, or the green one. In a cell and an organism everything is different: see cell.ts. */
export function eaterOf({ organelles, cell, birth }: Player, kind: AtomKind): Organelle | null {
  if (cell || birth) return null
  return (
    organelles.find((organelle) => lovedAtom(organelle.kind) === kind) ??
    organelles.find((organelle) => isGreen(organelle.kind)) ??
    null
  )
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
  const loved = atomsOf(food).filter((kind) => eaterOf(player, kind))
  if (loved.length === 0) return null
  // What falls apart gives its usual atoms too; only what the organelles do not use flies away.
  const out = thrownOut(player.organelles)
  const taken = type === 'molecule' || type === 'acid' ? atomsOf(food).filter((kind) => kind !== out) : loved
  const worth = (kind: AtomKind): number =>
    ORGANELLE.atomSeconds[kind] * (isGreen(eaterOf(player, kind)?.kind) ? ORGANELLE.greenShare : 1)
  const seconds =
    loved.reduce((sum, kind) => sum + worth(kind), 0) + (taken.length - loved.length) * ORGANELLE.usualSeconds
  return {
    taken,
    energy: Math.round(incomeFor(player) * seconds * (food.luck ?? 1)),
    chance: helped(player, type === 'atom' ? ORGANELLE.atomChance : CELL.tries[type].chance),
  }
}

export function stepGrazing(world: World, lead: Lead, random: Random): void {
  const { player, size, atoms, molecules, acids, visitors } = world
  if (player.cell || player.organelles.length === 0) return
  if (player.x < size.width * 0.35) player.side = 1
  else if (player.x > size.width * 0.65) player.side = -1
  for (const cling of [...player.clinging]) {
    if (cling.dive) stepDive(world, cling)
    else stepCircle(world, cling, random)
  }
  // One thing at a time, as with atoms.
  if (isBusy(player) || player.clinging.some(({ dive }) => !dive)) return
  // What can join the chain now is not food: the chain comes first.
  const join = forecastAcid(player)
  const isChainFirst = join?.isEnough && (lead !== null || isCalmReady(player, join.price))
  const isHere = ({ away }: { away: number }): boolean => away <= 0
  const food = [
    ...atoms.list.filter((atom) => !atom.tied && !atom.held && !atom.pair),
    ...molecules.filter(isHere),
    ...(isChainFirst ? [] : [...acids.filter(isHere), ...visitors.filter(isHere)]),
  ].find(
    (one) =>
      one.rest <= 0 &&
      !isHeld(player, one) &&
      distanceTo(player, one) < one.radius &&
      forecastGrazing(player, one),
  )
  if (!food) return
  if ('tied' in food) food.tied = true
  player.clinging.push({
    food,
    angle: Math.atan2(food.y - player.y, food.x - player.x),
    timeLeft: between(TIE.attempt.lasts, random),
    chance: forecastGrazing(player, food)?.chance ?? 0,
    dive: null,
  })
}

/** Everything circles around the player like an atom, until luck decides. */
function stepCircle(world: World, cling: Cling, random: Random): void {
  const { player, molecules, acids, news } = world
  const { food } = cling
  const { spin, gap, shake, flyAway } = TIE.attempt
  cling.timeLeft -= STEP
  cling.angle += ('kind' in food ? spin : BONDING.spin) * STEP
  const distance = player.radius + food.radius + gap + Math.sin(cling.timeLeft * shake.speed) * shake.size
  food.x = player.x + Math.cos(cling.angle) * distance
  food.y = player.y + Math.sin(cling.angle) * distance
  food.vx = food.vy = 0
  if (cling.timeLeft > 0) return

  player.clinging = player.clinging.filter((one) => one !== cling)
  const plan = forecastGrazing(player, food)
  if (!plan || random() >= cling.chance) {
    if ('tied' in food) food.tied = false
    letGo(food, cling.angle, 'kind' in food ? flyAway : BONDING.flyAway, BONDING.rest)
    news.push({ type: 'refused', x: food.x, y: food.y, isBig: !('kind' in food) })
  } else if ('kind' in food) dive(player, food, food.kind)
  else if ('brings' in food) dive(player, food, plan.taken[0] ?? 'H')
  else if ('molecule' in food) {
    takeApart(world, food, food.turn, plan)
    // Another one is on its way.
    const next = createWaterMolecule(anyMolecule(food.molecule.atoms.length, random), food.energy, 0, 0)
    next.away = between(MOLECULE_LIFE.away, random)
    next.growIn = food.growIn
    molecules[molecules.indexOf(food)] = next
  } else {
    takeApart(world, food, 0, plan)
    // Some amino acids always stay for the player.
    acids[acids.indexOf(food)] = { ...distantAcid(anyAcid(random), random), growIn: food.growIn }
  }
}

/** What the organelles use goes in, the rest flies to all sides. */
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
  // A usual atom goes to the first one.
  return places[organelle ? organelles.indexOf(organelle) : 0] ?? { x: 0, y: 0 }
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
  news.push({ type: 'fed', x: food.x, y: food.y, energy, isBig, isLoved: true, row: 0 })
}
