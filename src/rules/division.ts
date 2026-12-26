import { CELL } from './balance'
import { bodiesOf, copiesOf, copyNeeds, type CellBody } from './cell'
import { bodyOf } from './cellShape'
import type { Organelle } from './organelles'
import { cellsBody, fit, isBusy, type News, type Player } from './player'
import { STEP } from './time'

/** The cells divide now. */
export interface Division {
  /** In seconds from the start. */
  time: number
  /** All cells after it, and the number of the old cell that each one comes from. */
  cells: readonly CellBody[]
  origins: readonly number[]
}

/** Which old cells the new ones come from. The two halves of a cell always stand side by side. */
const ORIGINS: Record<number, readonly number[]> = { 1: [0, 0], 2: [0, 0, 1, 1], 3: [0, 0, 1, 2] }

/** The same cell once more, with organelles of its own. */
const copy = ({ look, organelles, isGuest }: CellBody): CellBody => ({
  look,
  isGuest: isGuest === true,
  organelles: organelles.map((one): Organelle => ({ ...one })),
})

export function startDivision(player: Player): void {
  const { cell } = player
  if (!cell || copiesOf(cell) === 0) return
  const old = bodiesOf(cell, player.organelles)
  const origins = ORIGINS[old.length] ?? []
  const cells = origins.flatMap((origin, i) => {
    const one = old[origin]
    if (!one) return []
    return [origins.indexOf(origin) === i ? one : copy(one)]
  })
  player.division = { time: 0, cells, origins }
}

/**
 * When there is enough material, every cell becomes two: 1 → 2 → 4.
 * Source: discovering/03_MECHANICS.md → Division.
 */
export function stepDivision(player: Player, news: News[]): void {
  const { cell } = player
  if (!cell) return
  if (!player.division) {
    const needs = copyNeeds(cell)
    // First everything at the membrane gets its answer.
    if (needs === 0 || cell.copy < needs || player.clinging.length > 0 || isBusy(player)) return
    startDivision(player)
  }
  const { division } = player
  if (!division) return
  division.time += STEP
  const from = cellsBody(cell).reach
  const to = bodyOf(cell.look, cell.layout, division.cells.length).reach
  player.radius = from + (to - from) * Math.min(1, division.time / CELL.divisionSeconds)
  if (division.time < CELL.divisionSeconds) return
  player.division = null
  cell.others = division.cells.slice(1)
  cell.copy = 0
  fit(player)
  news.push({ type: 'divided', count: 1 + cell.others.length })
}
