import { describe, expect, it } from 'vitest'
import { become } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { growWhileAway, readSave, restore, saveOf } from '../../src/rules/save'
import { createWorld } from '../../src/rules/world'

const newWorld = (seed = 1) => createWorld({ width: 1280, height: 800 }, createRandom(seed))

function playedWorld() {
  const world = newWorld()
  become(world.player, 'CH₃OH')
  world.player.energy = 432.5
  world.player.hasTried = true
  world.player.discovered = new Set(['CO', 'CH₃OH'])
  world.time = 777
  return world
}

describe('a save', () => {
  it('brings back the same creature', () => {
    const save = readSave(JSON.parse(JSON.stringify(saveOf(playedWorld(), 5000))))
    if (!save) throw new Error('The save cannot be read')
    const world = newWorld(2)
    restore(world, save, createRandom(3))
    expect(saveOf(world, 5000)).toEqual(save)
    expect(world.player.molecule.formula).toBe('CH₃OH')
    expect(world.player.radius).toBeGreaterThan(50)
  })

  it('gives the energy back for a try without an answer', () => {
    const world = playedWorld()
    const [atom] = world.atoms.list
    if (!atom) throw new Error('No atom')
    world.player.attempt = { atom, angle: 0, timeLeft: 1, chance: 0.5, spent: 100 }
    expect(saveOf(world, 0)).toMatchObject({ energy: 532.5, hasTried: true })
    // The first try, which always holds, is not lost.
    world.player.attempt.chance = 1
    expect(saveOf(world, 0).hasTried).toBe(false)
  })

  it('refuses bad data', () => {
    const good = saveOf(playedWorld(), 5000)
    expect(readSave(good)).toEqual(good)
    const bad = [
      null,
      7,
      [],
      {},
      { ...good, version: 2 },
      { ...good, energy: -1 },
      { ...good, energy: Number.NaN },
      { ...good, formula: 'toString' },
      { ...good, discovered: 'CO' },
      { ...good, savedAt: '5' },
    ]
    for (const data of bad) expect(readSave(data)).toBeNull()
    // A save of the first version, without a chain.
    expect(readSave({ ...good, chain: undefined, acids: undefined, defence: undefined })).toEqual(good)
    expect(readSave({ ...good, discovered: ['CO', 'XX', 3] })?.discovered).toEqual(['CO'])
  })
})

describe('energy while the player is away', () => {
  // One oxygen: 0.4 a second, half of it while away.
  it.each([
    ['a short break', 20, 0],
    ['an hour', 3600, 720],
    ['a clock that went back', -500, 0],
  ])('after %s', (_, seconds, expected) => {
    expect(growWhileAway(playedWorld(), seconds * 1000)).toBeCloseTo(expected)
  })

  it('stops after 8 hours and never goes over the store', () => {
    const world = playedWorld()
    expect(growWhileAway(world, 100 * 3600 * 1000)).toBeCloseTo(1670 - 432.5)
    // Hydrogen alone: 0.125 a second, and a store that is big enough to see the limit.
    const long = newWorld()
    become(long.player, 'C₃H₆')
    long.player.energy = 0
    expect(growWhileAway(long, 8 * 3600 * 1000)).toBe(growWhileAwayFresh(100))
  })
})

function growWhileAwayFresh(hours: number): number {
  const world = newWorld()
  become(world.player, 'C₃H₆')
  world.player.energy = 0
  return growWhileAway(world, hours * 3600 * 1000)
}
