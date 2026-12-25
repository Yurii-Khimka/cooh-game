import { isAcidName, type AcidName } from './acids'
import { BALANCE, CHAIN, ORGANELLE } from './balance'
import { MOLECULE_TABLE } from './moleculeTable'
import { readOrganelles, type Organelle } from './organelles'
import { addEnergy, become, extendChain, fit, incomeFor } from './player'
import type { Random } from './random'
import { ACID_LIFE, distantAcid } from './waterAcids'
import type { World } from './world'

const VERSION = 1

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
}

export function saveOf({ time, player, acids }: World, now: number): Save {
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
  }
}

/** Checks data that comes from outside. Returns null if it is not a good save. */
export function readSave(data: unknown): Save | null {
  if (typeof data !== 'object' || data === null) return null
  const { version, savedAt, time, formula, energy, hasTried, defence, discovered, chain, acids, organelles } =
    data as Record<string, unknown>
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
  }
}

/** Puts a save into a new world. */
export function restore(world: World, save: Save, random: Random): void {
  const { player } = world
  become(player, save.formula)
  if (player.chain.length > 0) {
    if (save.organelles.length > 0) player.chain = []
    player.organelles = [...save.organelles]
    for (const name of save.chain) extendChain(player, name)
    fit(player)
  }
  world.acids = save.acids.map((name) => distantAcid(name, random))
  player.energy = save.energy
  player.hasTried = save.hasTried
  player.defence = save.defence
  player.discovered = new Set(save.discovered)
  world.time = save.time
}

/** The energy for the time the player was away. Returns how much was added. */
export function growWhileAway(world: World, awayMs: number): number {
  const { share, most, least } = BALANCE.away
  const seconds = Math.min(most, awayMs / 1000)
  if (!(seconds >= least)) return 0
  return addEnergy(world.player, incomeFor(world.player) * share * seconds)
}
