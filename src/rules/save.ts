import { BALANCE } from './balance'
import { incomeOf, storeOf } from './energy'
import { MOLECULE_TABLE } from './moleculeTable'
import { addEnergy, become } from './player'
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
  discovered: string[]
}

export function saveOf({ time, player }: World, now: number): Save {
  const { attempt, energy, molecule, hasTried, discovered } = player
  return {
    version: VERSION,
    savedAt: now,
    time,
    formula: molecule.formula,
    // A try that has no answer yet did not happen: the player gets the whole price back.
    energy: energy + (attempt?.spent ?? 0),
    hasTried: hasTried && attempt?.chance !== 1,
    discovered: [...discovered],
  }
}

/** Checks data that comes from outside. Returns null if it is not a good save. */
export function readSave(data: unknown): Save | null {
  if (typeof data !== 'object' || data === null) return null
  const { version, savedAt, time, formula, energy, hasTried, discovered } = data as Record<string, unknown>
  const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  const isFormula = (value: unknown): value is string =>
    typeof value === 'string' && Object.hasOwn(MOLECULE_TABLE, value)
  if (version !== VERSION || !isAmount(savedAt) || !isAmount(time) || !isAmount(energy)) return null
  if (!isFormula(formula) || typeof hasTried !== 'boolean' || !Array.isArray(discovered)) return null
  return { version, savedAt, time, formula, energy, hasTried, discovered: discovered.filter(isFormula) }
}

/** Puts a save into a new world. */
export function restore(world: World, save: Save): void {
  const { player } = world
  become(player, save.formula)
  player.energy = Math.min(save.energy, storeOf(player.molecule.atoms))
  player.hasTried = save.hasTried
  player.discovered = new Set(save.discovered)
  world.time = save.time
}

/** The energy for the time the player was away. Returns how much was added. */
export function growWhileAway(world: World, awayMs: number): number {
  const { share, most, least } = BALANCE.away
  const seconds = Math.min(most, awayMs / 1000)
  if (!(seconds >= least)) return 0
  return addEnergy(world.player, incomeOf(world.player.molecule.atoms) * share * seconds)
}
