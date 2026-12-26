import { describe, expect, it } from 'vitest'
import { EVOLUTION } from '../../src/rules/balance'
import { choicesOf } from '../../src/rules/choices'
import { liveAway } from '../../src/rules/away'
import {
  change,
  changesOf,
  mutationRate,
  noEvolution,
  readEvolution,
  stepEvolution,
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
    // A full store: ten times more than with just enough.
    expect((rates[4] ?? 0) / (rates[2] ?? 1)).toBeCloseTo(10)
    player.energy = storeFor(player) - 100
    expect(addEnergy(player, 1000)).toBe(100)
    expect(player.energy).toBe(storeFor(player))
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

  it('happens by itself and takes its price out of the store', () => {
    const { player, random, evolution } = organism()
    const news: News[] = []
    for (let i = 0; i < 20 * 3600 * 60 && news.length === 0; i++) {
      player.energy = storeFor(player)
      stepEvolution(player, false, random, news)
    }
    expect(news).toMatchObject([{ type: 'changed', energy: EVOLUTION.price }])
    expect(player.energy).toBe(storeFor(player) - EVOLUTION.price)
    expect(changesOf(evolution)).toBe(1)
  })

  it('each one makes the next more rare', () => {
    const { player, evolution, random } = organism()
    player.energy = storeFor(player)
    const first = mutationRate(player)
    for (let i = 0; i < 4; i++) change(evolution, false, random)
    player.energy = storeFor(player)
    expect(mutationRate(player)).toBeLessThan(first / 5)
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
    expect(all / 60).toBeGreaterThan(0.7)
    expect(all / 60).toBeLessThan(2.5)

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
      chosen: 'fly',
      ways: { hold: { count: 2, gain: 99, mark: 'beads' }, keep: { count: 1.5 } },
    }
    const read = readEvolution(bad)
    expect(read.waiting).toBe(0)
    // Energy that an older save kept apart becomes a mutation.
    expect(readEvolution({ stored: 50000 }).waiting).toBe(1)
    expect(read.chosen).toBeNull()
    expect(read.ways.hold.gain).toBeCloseTo(0.14)
    expect(read.ways.keep.count).toBe(0)
    expect(readEvolution(null)).toEqual(noEvolution())
  })
})
