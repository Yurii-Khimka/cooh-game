import { describe, expect, it } from 'vitest'
import { BALANCE } from '../../src/rules/balance'
import { chanceOf, incomeOf, priceOf, storeOf } from '../../src/rules/energy'
import { nearestGoal } from '../../src/rules/goals'
import { createRandom } from '../../src/rules/random'
import { STEP } from '../../src/rules/time'
import { addEnergy } from '../../src/rules/player'
import { createWorld, stepWorld } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

describe('energy numbers from 06_ENERGY_MATH.md', () => {
  it('counts the income', () => {
    expect(incomeOf(['H'])).toBeCloseTo(0.25)
    expect(incomeOf(['O', 'H', 'O'])).toBeCloseTo(0.55)
  })

  it('counts prices', () => {
    expect(priceOf('H', ['O'])).toBe(180)
    expect(priceOf('C', ['O', 'H', 'H'])).toBe(720)
  })

  it('counts the chance', () => {
    expect(chanceOf(0, 180, ['O'])).toBe(0.005)
    expect(chanceOf(90, 180, ['O'])).toBeCloseTo(0.02 * (0.5 / 0.6))
    expect(chanceOf(108, 180, ['O'])).toBeCloseTo(0.1)
    expect(chanceOf(180, 180, ['O'])).toBeCloseTo(0.4)
    expect(chanceOf(180, 180, ['O', 'H', 'H'])).toBeCloseTo(0.42)
    expect(chanceOf(9999, 180, ['O'])).toBeCloseTo(0.55)
    expect(chanceOf(9999, 180, Array(20).fill('H'))).toBeCloseTo(0.7)
  })

  it('counts the store', () => {
    expect(storeOf(['O'])).toBe(700)
    expect(storeOf(['C'])).toBe(900)
    expect(storeOf(['C', 'O'])).toBe(1054)
  })
})

describe('energy in play', () => {
  it('grows by the income when no spark is caught', () => {
    const random = createRandom(2)
    const world = createWorld(water, random)
    world.sparks.nextBig = Number.POSITIVE_INFINITY
    for (let i = 0; i < 100 / STEP; i++) stepWorld(world, null, random)
    expect(world.player.energy).toBeCloseTo(
      BALANCE.energyAtStart + 100 * incomeOf(world.player.molecule.atoms),
      3,
    )
    const told = world.news.reduce((sum, item) => sum + (item.type === 'income' ? item.energy : 0), 0)
    expect(Math.abs(told - 100 * incomeOf(world.player.molecule.atoms))).toBeLessThan(2)
  })

  it('never goes over the store', () => {
    const world = createWorld(water, createRandom(2))
    addEnergy(world.player, 1e6)
    expect(world.player.energy).toBe(storeOf(world.player.molecule.atoms))
    expect(addEnergy(world.player, 40)).toBe(0)
  })

  it('gives the energy of a big spark once, and nothing for the small ones', () => {
    const random = createRandom(3)
    const world = createWorld(water, random)
    // No atoms: a try would take energy.
    world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
    let caught = 0
    for (let i = 0; i < 600 / STEP; i++) {
      const target = world.sparks.list.find((spark) => spark.big)
      const income = incomeOf(world.player.molecule.atoms) * STEP
      const before = world.player.energy
      stepWorld(world, target ?? { x: 200, y: 400 }, random)
      const gained = world.player.energy - before
      const sparks = world.news.filter((item) => item.type === 'spark')
      const found = sparks.reduce((sum, { energy }) => sum + energy, 0)
      expect(gained).toBeCloseTo(income + found, 6)
      caught += sparks.length
      world.news.length = 0
      world.player.energy = 100
    }
    // One spark every 14–26 seconds: about 30 in ten minutes.
    expect(caught).toBeGreaterThan(18)
    expect(caught).toBeLessThan(43)
  })

  it('keeps the number of sparks small', () => {
    const random = createRandom(4)
    const world = createWorld(water, random)
    for (let i = 0; i < 600 / STEP; i++) {
      stepWorld(world, null, random)
      expect(world.sparks.list.length).toBeLessThan(30)
    }
  })
})

describe('the nearest goal', () => {
  it('is glycine at the start', () => {
    const goal = nearestGoal(['C'])
    expect(goal.name).toBe('glycine')
    expect(goal.parts.map(({ have, need }) => `${have}/${need}`)).toEqual(['1/2', '0/5', '0/1', '0/2'])
  })
})
