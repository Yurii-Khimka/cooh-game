import { describe, expect, it } from 'vitest'
import { BALANCE } from '../../src/rules/balance'
import { incomeOf, priceOf, storeOf } from '../../src/rules/energy'
import { nearestGoal } from '../../src/rules/goals'
import { createRandom } from '../../src/rules/random'
import { STEP } from '../../src/rules/time'
import { addEnergy, createWorld, stepWorld } from '../../src/rules/world'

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
    expect(world.player.energy).toBeCloseTo(BALANCE.energyAtStart + 100 * incomeOf(world.player.atoms), 3)
    const told = world.news.reduce((sum, item) => sum + (item.type === 'income' ? item.energy : 0), 0)
    expect(Math.abs(told - 100 * incomeOf(world.player.atoms))).toBeLessThan(2)
  })

  it('never goes over the store', () => {
    const world = createWorld(water, createRandom(2))
    addEnergy(world.player, 1e6)
    expect(world.player.energy).toBe(storeOf(world.player.atoms))
    expect(addEnergy(world.player, 40)).toBe(0)
  })

  it('gives 40 for a big spark, once, and nothing for the small ones', () => {
    const random = createRandom(3)
    const world = createWorld(water, random)
    let caught = 0
    for (let i = 0; i < 600 / STEP; i++) {
      const target = world.sparks.list.find((spark) => spark.big)
      const income = incomeOf(world.player.atoms) * STEP
      const before = world.player.energy
      stepWorld(world, target ?? { x: 200, y: 400 }, random)
      const gained = world.player.energy - before
      const news = world.news.filter((item) => item.type === 'spark').length
      expect(gained).toBeCloseTo(income + news * 40, 6)
      caught += news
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
