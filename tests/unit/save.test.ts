import { describe, expect, it } from 'vitest'
import { become, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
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

  it('never has more energy than its store', () => {
    const world = newWorld()
    restore(world, { ...saveOf(playedWorld(), 5000), energy: 1e300 }, createRandom(3))
    expect(world.player.energy).toBe(storeFor(world.player))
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
