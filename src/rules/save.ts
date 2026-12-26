import { isAcidName, type AcidName } from './acids'
import { copiesOf, readBodies, readCell, type Cell } from './cell'
import { createStranger, type Stranger } from './strangers'
import { CHAIN, FAR, ORGANELLE, SPACE, STRANGER } from './balance'
import { MOLECULE_TABLE } from './moleculeTable'
import { copyOf } from './evolution'
import { noGuests } from './guests'
import { readOrganism, type Organism } from './organism'
import { readOrganelles, type Organelle } from './organelles'
import { readPath, type Path } from './path'
import { become, extendChain, fit, storeFor } from './player'
import { between, type Random } from './random'
import { ACID_LIFE, distantAcid } from './waterAcids'
import { TOP_LEVEL } from './space'
import { createVisitor, readBrings, type Brings } from './visitors'
import { createWaterMolecule } from './waterMolecules'
import type { World } from './world'

export const VERSION = 1

/** Everything that is kept between two visits. The water is new each time. */
export interface Save {
  version: typeof VERSION
  /** Milliseconds, as in Date.now(). */
  savedAt: number
  time: number
  formula: string
  energy: number
  hasTried: boolean
  defence: number
  discovered: string[]
  /** The amino acids of the chain. The player's own first one is not here: the molecule brings it. */
  chain: AcidName[]
  organelles: Organelle[]
  /** Amino acids in the water: they are rare, so they wait for the player. */
  acids: AcidName[]
  /** Molecules, proteins and organelles of the space. They come back from outside the screen. */
  molecules: string[]
  visitors: Brings[]
  spaceLevel: number
  cell: Cell | null
  strangers: Pick<Stranger, 'look' | 'organelles'>[]
  organism: Organism | null
  path: Path
}

export function saveOf(
  { time, player, acids, molecules, visitors, strangers, space }: World,
  now: number,
): Save {
  const { attempt, bonding, latched, chain, organelles, energy, molecule, hasTried, defence, discovered } =
    player
  const visits = latched.reduce((sum, { calmTry }) => sum + (calmTry?.spent ?? 0), 0)
  const paid = (attempt?.spent ?? 0) + (bonding?.spent ?? 0) + visits
  return {
    version: VERSION,
    savedAt: now,
    time,
    formula: molecule.formula,
    // A try that has no answer yet did not happen: the player gets the whole price back.
    energy: energy + paid,
    hasTried: hasTried && attempt?.chance !== 1,
    defence,
    discovered: [...discovered],
    chain: organelles.length > 0 ? [...chain] : chain.slice(1),
    organelles: [...organelles],
    acids: acids.map(({ name }) => name),
    molecules: molecules.map(({ molecule: { formula } }) => formula),
    visitors: visitors.map(({ brings }) => brings),
    spaceLevel: space.level,
    cell: player.cell && {
      ...player.cell,
      others: player.cell.others.map(({ look, organelles: inside, isGuest }) => ({
        look,
        organelles: inside,
        isGuest: isGuest === true,
      })),
    },
    strangers: strangers.map(({ look, organelles: inside }) => ({ look, organelles: inside })),
    organism: player.organism && { ...player.organism, evolution: copyOf(player.organism.evolution) },
    path: { ...player.path, tastes: [...player.path.tastes] },
  }
}

/** Checks data that comes from outside. Returns null if it is not a good save. */
export function readSave(data: unknown): Save | null {
  if (typeof data !== 'object' || data === null) return null
  const {
    version,
    savedAt,
    time,
    formula,
    energy,
    hasTried,
    defence,
    discovered,
    chain,
    acids,
    organelles,
    molecules,
    visitors,
    spaceLevel,
    cell,
    strangers,
    organism,
    path,
  } = data as Record<string, unknown>
  const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  const isFormula = (value: unknown): value is string =>
    typeof value === 'string' && Object.hasOwn(MOLECULE_TABLE, value)
  if (version !== VERSION || !isAmount(savedAt) || !isAmount(time) || !isAmount(energy)) return null
  if (!isFormula(formula) || typeof hasTried !== 'boolean' || !Array.isArray(discovered)) return null
  // The first saves had no chain and no amino acids in the water.
  const names = (value: unknown, most: number): AcidName[] =>
    Array.isArray(value) ? value.filter(isAcidName).slice(0, most) : []
  const finished = readOrganelles(organelles, ORGANELLE.most)
  const goodCell = finished.length === ORGANELLE.most ? readCell(cell) : null
  return {
    version,
    savedAt,
    time,
    formula,
    energy,
    hasTried,
    // The first saves had no meetings with molecules.
    defence: isAmount(defence) ? defence : 0,
    discovered: discovered.filter(isFormula),
    chain: names(chain, finished.length > 0 ? CHAIN.length : CHAIN.length - 1),
    organelles: finished,
    acids: names(acids, ACID_LIFE.most),
    molecules: Array.isArray(molecules) ? molecules.filter(isFormula).slice(0, SPACE.molecule.most) : [],
    visitors: readVisitors(visitors),
    spaceLevel: isAmount(spaceLevel) ? Math.min(TOP_LEVEL, Math.floor(spaceLevel)) : 0,
    cell: goodCell,
    strangers: readBodies(strangers, STRANGER.most),
    organism: goodCell && copiesOf(goodCell) === 0 ? readOrganism(organism) : null,
    path: readPath(path),
  }
}

function readVisitors(data: unknown): Brings[] {
  const all = Array.isArray(data) ? data.map(readBrings) : []
  return all.filter((one) => one !== null).slice(0, SPACE.protein.most + SPACE.organelle.most)
}

/** Puts a save into a new world. */
export function restore(world: World, save: Save, random: Random): void {
  const { player } = world
  become(player, save.formula)
  if (player.chain.length > 0) {
    if (save.organelles.length > 0) player.chain = []
    player.organelles = [...save.organelles]
    for (const name of save.chain) extendChain(player, name)
    if (save.cell) {
      player.cell = { ...save.cell, others: [...save.cell.others] }
      player.chain = []
      player.organism = save.organism && { ...save.organism, evolution: copyOf(save.organism.evolution) }
    }
    fit(player)
  }
  world.acids = save.acids.map((name) => {
    const one = distantAcid(name, random)
    return { ...one, away: between(FAR.returns.acid, random) }
  })
  player.energy = Math.min(save.energy, storeFor(player))
  player.hasTried = save.hasTried
  player.defence = save.defence
  player.discovered = new Set(save.discovered)
  player.path = { ...save.path, tastes: [...save.path.tastes] }
  world.time = save.time
  world.strangers = save.strangers.map(({ look, organelles }) => {
    const one = createStranger(look, organelles, random)
    return { ...one, away: between(player.organism ? FAR.returns.cell : STRANGER.away, random) }
  })
  // A creature that is just an atom has seen nothing yet; the others meet somebody soon.
  if (save.time > 0) world.far.next = between(FAR.back, random)
  // Nobody stays while the game is closed.
  world.guests = noGuests(random)
  world.space = { level: Math.max(save.spaceLevel, save.acids.length > 0 ? 2 : 0) }
  // Everything waits outside the screen and swims in little by little.
  world.molecules = save.molecules.map((formula) => {
    const one = createWaterMolecule(formula, between(SPACE.molecule.energy, random), 0, 0)
    one.away = between(FAR.returns.molecule, random)
    one.growIn = random() * between(SPACE.molecule.step, random)
    return one
  })
  world.visitors = save.visitors.map((brings) => {
    const one = createVisitor(brings, 0, 0)
    one.away = between(FAR.returns[brings.type], random)
    // It has already waited for a part of its time.
    one.growIn = random() * between(SPACE.protein.step, random)
    return one
  })
}
