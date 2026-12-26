import { describe, expect, it } from 'vitest'
import { EVOLUTION } from '../../src/rules/balance'
import { choicesOf } from '../../src/rules/choices'
import { change, changePrice, changesOf, noEvolution, readEvolution, WAYS } from '../../src/rules/evolution'
import { addEnergy, incomeFor, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { leftAfter } from '../../src/rules/sleep'
import { createWorld, stepWorld } from '../../src/rules/world'

const DAY = 24 * 3600 * 1000

function organism(seed = 1) {
  const random = createRandom(seed)
  const save = choicesOf(5, random, 0)[0]
  if (!save) throw new Error('No organism')
  const world = createWorld({ width: 1440, height: 850 }, random)
  restore(world, save, random)
  const { player } = world
  if (!player.organism) throw new Error('No organism')
  return { world, player, random, evolution: player.organism.evolution }
}

describe('evolution', () => {
  it('eats only the energy that has no place in the store', () => {
    const { player, evolution } = organism()
    player.energy = 0
    expect(addEnergy(player, 1000)).toBe(1000)
    expect(evolution.stored).toBe(0)
    player.energy = storeFor(player) - 100
    expect(addEnergy(player, 1000)).toBe(100)
    expect(evolution.stored).toBeCloseTo(900)
  })

  it('goes the way that the player chose, and by luck without a choice', () => {
    const random = createRandom(3)
    const chosen = { ...noEvolution(), chosen: 'keep' as const }
    for (let i = 0; i < 20; i++) expect(change(chosen, false, random).way).toBe('keep')
    const free = noEvolution()
    for (let i = 0; i < 60; i++) change(free, false, random)
    for (const way of WAYS) expect(free.ways[way].count).toBeGreaterThan(8)
  })

  it('is always good: 3 to 7 percent, and keeps its first drawing', () => {
    const random = createRandom(4)
    const evolution = noEvolution()
    const marks = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const { gain, mark } = change(evolution, true, random)
      expect(gain).toBeGreaterThanOrEqual(EVOLUTION.gain.from)
      expect(gain).toBeLessThanOrEqual(EVOLUTION.gain.to)
      marks.add(mark)
    }
    expect(marks.size).toBe(WAYS.length)
    // A ball has a cloud, never a shell.
    expect(evolution.ways.keep.mark).toBe('cloud')
  })

  it('costs more each time, and several ready changes come one by one', () => {
    const { world, random, evolution } = organism()
    const first = changePrice(evolution)
    expect(first).toBe(EVOLUTION.price)
    evolution.stored = first * 4
    const changes = (seconds: number): number => {
      let count = 0
      for (let i = 0; i < seconds * 60; i++) {
        stepWorld(world, null, random)
        count += world.news.splice(0).filter(({ type }) => type === 'changed').length
      }
      return count
    }
    expect(changes(8)).toBe(1)
    expect(changePrice(evolution)).toBeGreaterThan(first * 2)
    expect(changes(14)).toBe(1)
    expect(changesOf(evolution)).toBe(2)
  })

  it('really helps in each way', () => {
    const { player, evolution, world } = organism()
    const [income, store] = [incomeFor(player), storeFor(player)]
    const before = leftAfter(saveOf(world, 0), 5 * DAY)
    for (const way of WAYS) evolution.ways[way] = { count: 4, gain: 0.2, mark: null }
    expect(incomeFor(player) / income).toBeCloseTo(1.2)
    expect(storeFor(player) / store).toBeCloseTo(1.2, 3)
    expect(1 - before).toBeCloseTo((1 - leftAfter(saveOf(world, 0), 5 * DAY)) * 1.2)
  })

  it('stays in the save, and an older save has none', () => {
    const { world, evolution, random } = organism()
    evolution.chosen = 'hold'
    change(evolution, false, random)
    evolution.stored = 1234
    const save = saveOf(world, 5)
    expect(readSave(JSON.parse(JSON.stringify(save)))?.organism?.evolution).toEqual(evolution)
    // The save does not change together with the game.
    evolution.stored = 0
    expect(save.organism?.evolution.stored).toBe(1234)
    const old = JSON.parse(JSON.stringify(save)) as { organism: Record<string, unknown> }
    delete old.organism.evolution
    expect(readSave(old)?.organism?.evolution).toEqual(noEvolution())
  })

  it('leaves out what is broken', () => {
    const bad = {
      stored: -5,
      chosen: 'fly',
      ways: { hold: { count: 2, gain: 99, mark: 'beads' }, keep: { count: 1.5 } },
    }
    const read = readEvolution(bad)
    expect(read.stored).toBe(0)
    expect(read.chosen).toBeNull()
    expect(read.ways.hold.gain).toBeCloseTo(0.14)
    expect(read.ways.keep.count).toBe(0)
    expect(readEvolution(null)).toEqual(noEvolution())
  })
})
