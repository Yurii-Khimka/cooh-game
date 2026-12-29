import { describe, expect, it } from 'vitest'
import { EVOLUTION, LUCK } from '../../src/rules/balance'
import { choicesOf } from '../../src/rules/choices'
import { liveAway } from '../../src/rules/away'
import {
  change,
  changesOf,
  mutationRate,
  noEvolution,
  oddsOf,
  pullsOf,
  readEvolution,
  stepEvolution,
  taste,
  WAYS,
} from '../../src/rules/evolution'
import { addEnergy, incomeFor, storeFor, type News } from '../../src/rules/player'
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
  it('has one energy: nothing is kept apart, and enough of it gives a chance', () => {
    const { player } = organism()
    const rates = [0, EVOLUTION.price - 1, EVOLUTION.price, 35000, storeFor(player)].map((energy) => {
      player.energy = energy
      return mutationRate(player)
    })
    expect(rates.slice(0, 2)).toEqual([0, 0])
    expect(rates[2]).toBeGreaterThan(0)
    expect(rates[3]).toBeGreaterThan(rates[2] ?? 0)
    // A full store: much more than with just enough.
    expect((rates[4] ?? 0) / (rates[2] ?? 1)).toBeCloseTo(1 / EVOLUTION.least)
    player.energy = storeFor(player) - 100
    expect(addEnergy(player, 1000)).toBe(100)
    expect(player.energy).toBe(storeFor(player))
  })

  it('luck chooses the way, each equally often', () => {
    const random = createRandom(3)
    const evolution = noEvolution()
    for (let i = 0; i < 90; i++) change(evolution, false, random)
    for (const way of WAYS) expect(evolution.ways[way].count).toBeGreaterThan(11)
  })

  it('is always good: 3 to 7 percent, and keeps its first drawing', () => {
    const random = createRandom(4)
    const evolution = noEvolution()
    const marks = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const { way, gain, mark } = change(evolution, true, random)
      const times = way === 'recover' ? EVOLUTION.recovery : 1
      expect(gain).toBeGreaterThanOrEqual(EVOLUTION.gain.from * times)
      expect(gain).toBeLessThanOrEqual(EVOLUTION.gain.to * times + 1e-9)
      marks.add(mark)
    }
    expect(marks.size).toBe(WAYS.length)
    // A ball has a cloud, never a shell.
    expect(evolution.ways.keep.mark).toBe('cloud')
  })

  it('happens by itself and takes its price out of the store', () => {
    const { player, random, evolution } = organism()
    const news: News[] = []
    const full = storeFor(player)
    for (let i = 0; i < 20 * 3600 * 60 && news.length === 0; i++) {
      player.energy = storeFor(player)
      stepEvolution(player, false, random, news)
    }
    const spent = news[0]?.type === 'changed' ? news[0].energy : 0
    expect(spent).toBeGreaterThan(EVOLUTION.price * LUCK.from - 1)
    expect(spent).toBeLessThan(EVOLUTION.price * LUCK.to + 1)
    expect(player.energy).toBe(full - spent)
    expect(changesOf(evolution)).toBe(1)
  })

  it('each one makes the next more rare', () => {
    const { player, evolution, random } = organism()
    player.energy = storeFor(player)
    const first = mutationRate(player)
    for (let i = 0; i < 4; i++) change(evolution, false, random)
    player.energy = storeFor(player)
    expect(mutationRate(player)).toBeLessThan(first / 3)
  })

  it('goes on while the game is closed, and the player sees the mutations one by one', () => {
    let all = 0
    for (let seed = 1; seed <= 60; seed++) {
      const { player, evolution, random } = organism(seed)
      liveAway(player, DAY, random)
      all += evolution.waiting
      expect(player.energy).toBeLessThanOrEqual(storeFor(player))
      expect(changesOf(evolution)).toBe(0)
    }
    expect(all / 60).toBeGreaterThan(0.4)
    expect(all / 60).toBeLessThan(2)

    const { world, random, evolution } = organism()
    evolution.waiting = 2
    const changes = (seconds: number): number => {
      let count = 0
      for (let i = 0; i < seconds * 60; i++) {
        world.player.energy = 0
        stepWorld(world, null, random)
        count += world.news.splice(0).filter(({ type }) => type === 'changed').length
      }
      return count
    }
    expect(changes(8)).toBe(1)
    expect(changes(14)).toBe(1)
    expect(changes(14)).toBe(0)
  })

  it('really helps in each way', () => {
    const { player, evolution, world } = organism()
    // Recovery has a test of its own.
    player.energy = 1e6
    const [income, store] = [incomeFor(player), storeFor(player)]
    const before = leftAfter(saveOf(world, 0), 5 * DAY)
    for (const way of WAYS) evolution.ways[way] = { count: 4, gain: 0.2, mark: null }
    expect(incomeFor(player) / income).toBeCloseTo(1.2)
    expect(storeFor(player) / store).toBeCloseTo(1.2, 3)
    expect(1 - before).toBeCloseTo((1 - leftAfter(saveOf(world, 0), 5 * DAY)) * 1.2)
  })

  it('stays in the save, and an older save has none', () => {
    const { world, evolution, random } = organism()
    change(evolution, false, random)
    evolution.waiting = 3
    const save = saveOf(world, 5)
    expect(readSave(JSON.parse(JSON.stringify(save)))?.organism?.evolution).toEqual(evolution)
    // The save does not change together with the game.
    evolution.waiting = 0
    expect(save.organism?.evolution.waiting).toBe(3)
    const old = JSON.parse(JSON.stringify(save)) as { organism: Record<string, unknown> }
    delete old.organism.evolution
    expect(readSave(old)?.organism?.evolution).toEqual(noEvolution())
  })

  it('leaves out what is broken', () => {
    const bad = {
      waiting: -5,
      ways: { hold: { count: 2, gain: 99, mark: 'beads' }, keep: { count: 1.5 } },
    }
    const read = readEvolution(bad)
    expect(read.waiting).toBe(0)
    // Energy that an older save kept apart becomes a mutation.
    expect(readEvolution({ stored: 50000 }).waiting).toBe(1)
    expect(read.ways.hold.gain).toBeCloseTo(0.14)
    expect(read.ways.keep.count).toBe(0)
    expect(readEvolution(null)).toEqual(noEvolution())
    // Damaged data never gives endless strength.
    const huge = { waiting: 1e300, ways: { collect: { count: 1e300, gain: 1e300, mark: 'cilia' } } }
    expect(readEvolution(huge)).toEqual(noEvolution())
  })

  it('goes where the food pulls, but never surely', () => {
    const evolution = noEvolution()
    for (const way of WAYS) expect(oddsOf(evolution)[way]).toBeCloseTo(0.25)
    for (let i = 0; i < 300; i++) taste(evolution, ['N'], 1)
    const odds = oddsOf(evolution)
    expect(odds.keep).toBeGreaterThan(0.6)
    for (const way of WAYS) expect(odds[way]).toBeGreaterThanOrEqual(EVOLUTION.taste.least)
    expect(WAYS.reduce((sum, way) => sum + odds[way], 0)).toBeCloseTo(1)
    // After a mutation the count begins again.
    change(evolution, false, createRandom(5))
    expect(oddsOf(evolution).keep).toBeCloseTo(0.25)
  })

  it('a meal pulls by its atoms, and rare ones count for more', () => {
    const water = pullsOf(['H', 'H', 'O'])
    expect(water.collect + water.recover).toBeCloseTo(1)
    expect(pullsOf(['N', 'H', 'H', 'H']).keep).toBeGreaterThan(0.5)
  })

  it('recovery makes the next mutation come sooner, and gives no energy', () => {
    const { player, evolution } = organism()
    player.energy = storeFor(player)
    const [rate, income] = [mutationRate(player), incomeFor(player)]
    evolution.ways.recover = { count: 0, gain: 0.5, mark: 'veins' }
    expect(mutationRate(player)).toBeCloseTo(rate * 1.5)
    expect(incomeFor(player)).toBeCloseTo(income)
    player.energy = EVOLUTION.price - 1
    expect(mutationRate(player)).toBe(0)
  })
})
