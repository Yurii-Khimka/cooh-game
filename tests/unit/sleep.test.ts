import { describe, expect, it } from 'vitest'
import type { Cell } from '../../src/rules/cell'
import { createRandom } from '../../src/rules/random'
import { saveOf, type Save } from '../../src/rules/save'
import { chainOf, isStill, leftAfter, wake } from '../../src/rules/sleep'
import { createWorld } from '../../src/rules/world'

const DAY = 24 * 3600 * 1000

const atom = (): Save => ({
  ...saveOf(createWorld({ width: 800, height: 600 }, createRandom(1)), 0),
  energy: 1000,
})
const cell = (): Save => ({
  ...atom(),
  cell: { look: 0, layout: 'brick', copy: 0, others: [] } as unknown as Cell,
})

describe('anabiosis', () => {
  it('spends one per cent of the energy in a day', () => {
    expect(wake(cell(), DAY).energy).toBeCloseTo(990)
    expect(wake(cell(), 10 * DAY).energy).toBeCloseTo(900)
  })

  it('stops at a half, so a sleeping creature never dies', () => {
    expect(isStill(cell(), 49 * DAY)).toBe(false)
    expect(isStill(cell(), 51 * DAY)).toBe(true)
    expect(wake(cell(), 5000 * DAY).energy).toBe(500)
  })

  it('takes nothing from what does not live yet', () => {
    expect(leftAfter(atom(), 5000 * DAY)).toBe(1)
  })

  it('never gives energy when the clock of the computer goes back', () => {
    expect(wake({ ...cell(), savedAt: 5 * DAY }, 0).energy).toBe(1000)
  })

  it('changes nothing else', () => {
    const save = cell()
    expect(wake(save, DAY)).toEqual({ ...save, energy: 990, savedAt: DAY, path: { ...save.path, slept: 1 } })
  })

  it('knows the first amino acid of a chain', () => {
    expect(chainOf({ ...atom(), formula: 'NH₂CH₂COOH', chain: ['serine'] })).toEqual(['glycine', 'serine'])
    expect(chainOf(atom())).toEqual([])
  })
})
