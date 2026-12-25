import { describe, expect, it } from 'vitest'
import { moleculeOf } from '../../src/rules/molecules'
import { become } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import {
  createWorld,
  bringFirstAtom,
  emptyWater,
  FIRST_ATOMS,
  openWater,
  stepWorld,
} from '../../src/rules/world'

const water = { width: 1280, height: 800 }

describe('the first minute', () => {
  it('begins in empty water', () => {
    const random = createRandom(1)
    const world = createWorld(water, random)
    emptyWater(world)
    for (let i = 0; i < 60 * 60; i++) stepWorld(world, null, random)
    expect(world.atoms.list).toHaveLength(0)
    expect(world.sparks.list.some(({ big }) => big)).toBe(false)
    expect(world.player.molecule.atoms).toHaveLength(1)
  })

  it.each(FIRST_ATOMS)('ends with a real molecule for a player who swims to the atom near %s', (kind) => {
    for (let seed = 0; seed < 30; seed++) {
      const random = createRandom(seed)
      const world = createWorld(seed % 2 ? water : { width: 390, height: 700 }, random)
      become(world.player, kind)
      emptyWater(world)
      bringFirstAtom(world)
      const [atom] = world.atoms.list
      if (!atom) throw new Error('No atom for the first join')
      const { x, y } = atom
      // It waits, whatever the player does.
      for (let i = 0; i < 60 * 60; i++) stepWorld(world, null, random)
      expect([atom.x, atom.y]).toEqual([x, y])
      expect(world.player.molecule.atoms).toHaveLength(1)

      let i = 0
      for (; i < 15 * 60 && world.player.molecule.atoms.length === 1; i++) stepWorld(world, { x, y }, random)
      expect(world.player.molecule.atoms).toHaveLength(2)
      expect(moleculeOf(world.player.molecule.formula).stable).toBe(true)
    }
  })

  it('then lets life in', () => {
    const random = createRandom(1)
    const world = createWorld(water, random)
    emptyWater(world)
    openWater(world)
    for (let i = 0; i < 30 * 60; i++) stepWorld(world, null, random)
    expect(world.atoms.list.length).toBeGreaterThan(1)
  })
})
