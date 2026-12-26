import { CELL } from './balance'
import { copiesOf, copyNeeds, type CellBody } from './cell'
import { groupShape, isPairUpright } from './cellShape'
import type { Organelle } from './organelles'
import { fit, isBusy, looksOf, type News, type Player } from './player'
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
function originsOf(looks: readonly number[]): readonly number[] {
  if (looks.length === 1) return [0, 0]
  if (looks.length === 3) return [0, 0, 2, 1]
  return isPairUpright(looks) ? [0, 0, 1, 1] : [0, 1, 0, 1]
}

/** The same cell once more, with organelles of its own. */
const copy = ({ look, organelles }: CellBody): CellBody => ({
  look,
  organelles: organelles.map((one): Organelle => ({ ...one })),
})

export function startDivision(player: Player): void {
  const { cell } = player
  if (!cell || copiesOf(cell) === 0) return
  const old: CellBody[] = [{ look: cell.look, organelles: player.organelles }, ...cell.others]
  const origins = originsOf(looksOf(cell))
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
  const from = groupShape(looksOf(cell)).reach
  const to = groupShape(division.cells.map(({ look }) => look)).reach
  player.radius = from + (to - from) * Math.min(1, division.time / CELL.divisionSeconds)
  if (division.time < CELL.divisionSeconds) return
  player.division = null
  cell.others = division.cells.slice(1)
  cell.copy = 0
  fit(player)
  news.push({ type: 'divided', count: 1 + cell.others.length })
}
