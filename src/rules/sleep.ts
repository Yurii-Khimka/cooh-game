import { isAcidName, type AcidName } from './acids'
import { SLEEP } from './balance'
import type { Diary } from './diary'
import { strengthOfWay } from './evolution'
import { moleculeOf } from './molecules'
import type { Save } from './save'

/** A creature that the player put aside, with its diary. Source: discovering/03_MECHANICS.md → Anabiosis. */
export interface Sleeper {
  save: Save
  diary: Diary
}

const DAY = 24 * 3600 * 1000

/** Only a cell and an organism live, so only they spend energy in their sleep. A molecule simply waits. */
export const isAlive = ({ cell }: Save): boolean => cell !== null

export const sleptFor = ({ savedAt }: Save, now: number): number => Math.max(0, now - savedAt)

/** Which part of its energy is left. It becomes smaller very slowly and stops: a sleeping creature never dies. */
export function leftAfter(save: Save, now: number): number {
  if (!isAlive(save)) return 1
  return Math.max(SLEEP.least, 1 - (SLEEP.perDay * sleptFor(save, now)) / DAY / strengthOfWay(save, 'keep'))
}

/** Life stands still now: nothing more is spent. */
export const isStill = (save: Save, now: number): boolean => leftAfter(save, now) <= SLEEP.least

/** The creature wakes up in the same state, only with a little less energy. */
export const wake = (save: Save, now: number): Save => ({
  ...save,
  energy: save.energy * leftAfter(save, now),
  savedAt: now,
  // Only a living creature is in anabiosis; a molecule simply waits.
  path: isAlive(save)
    ? { ...save.path, slept: Math.max(save.path.slept, sleptFor(save, now) / DAY) }
    : save.path,
})

/** The whole chain of amino acids. A save leaves out the first one when the molecule brings it. */
export function chainOf({ formula, chain, organelles }: Save): AcidName[] {
  const { name } = moleculeOf(formula)
  return organelles.length === 0 && isAcidName(name) ? [name, ...chain] : [...chain]
}
