import { describe, expect, it } from 'vitest'
import { createAtom } from '../../src/rules/atoms'
import { CELL, LUCK, ORGANISM } from '../../src/rules/balance'
import { worthOf } from '../../src/rules/cell'
import { createRandom } from '../../src/rules/random'
import { createWaterMolecule, energyOf } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld } from '../../src/rules/world'

describe('nothing is the same twice', () => {
  it('gives each thing its own luck, and it stays', () => {
    const random = createRandom(1)
    const world = createWorld({ width: 1280, height: 800 }, random)
    world.atoms.list = Array.from({ length: 200 }, () => createAtom('O', 100, 100))
    const all = [...world.atoms.list]
    stepWorld(world, null, random)
    const lucks = all.map(({ luck }) => luck ?? 0)
    expect(new Set(lucks).size).toBeGreaterThan(190)
    expect(Math.min(...lucks)).toBeGreaterThanOrEqual(LUCK.from)
    expect(Math.max(...lucks)).toBeLessThanOrEqual(LUCK.to)
    expect(lucks.reduce((sum, one) => sum + one, 0) / lucks.length).toBeCloseTo(1, 1)
    stepWorld(world, null, random)
    expect(all.map(({ luck }) => luck)).toEqual(lucks)
  })

  it('a molecule with fewer atoms has less energy, costs less and gives less', () => {
    const [small, big] = [createWaterMolecule('H₂O', 300, 0, 0), createWaterMolecule('CH₃OH', 300, 0, 0)]
    expect(energyOf(big) / energyOf(small)).toBeCloseTo(2)
    expect(worthOf(big) / worthOf(small)).toBeCloseTo(2)
    expect(worthOf(small) * CELL.tries.molecule.price).toBeLessThan(CELL.tries.molecule.price)
    expect(worthOf(small) * ORGANISM.food.molecule).toBeLessThan(ORGANISM.food.molecule)
  })
})
