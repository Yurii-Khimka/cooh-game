import { describe, expect, it } from 'vitest'
import { liveAway } from '../../src/rules/away'
import { MOLECULE_TABLE } from '../../src/rules/moleculeTable'
import { become, extendChain, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createWorld } from '../../src/rules/world'

const HOUR = 3600_000
const DAY = 24 * HOUR

function creature(formula: string, energy = 0, hasTried = true) {
  const { player } = createWorld({ width: 1280, height: 800 }, createRandom(1))
  become(player, formula)
  Object.assign(player, { energy, hasTried })
  return player
}

describe('the first hours away', () => {
  // One oxygen: 0.4 a second, half of it while away.
  it.each([
    ['a short break', 20_000, 0],
    ['an hour', HOUR, 720],
    ['a clock that went back', -500_000, 0],
  ])('bring energy after %s', (_, ms, expected) => {
    const story = liveAway(creature('CH₃OH', 432.5), ms, createRandom(1))
    expect(story.energy).toBeCloseTo(expected)
    expect(story.atoms).toEqual([])
  })

  it('bring nothing else for a night', () => {
    const player = creature('CH₃OH', 432.5)
    expect(liveAway(player, 8 * HOUR, createRandom(1)).energy).toBeCloseTo(1670 - 432.5)
    expect(player.molecule.formula).toBe('CH₃OH')
  })
})

describe('a long time away', () => {
  it('adds a few atoms in a day', () => {
    let joined = 0
    for (let seed = 0; seed < 200; seed++) {
      const player = creature('CH₄')
      const story = liveAway(player, DAY, createRandom(seed))
      joined += story.atoms.length
      expect(Object.hasOwn(MOLECULE_TABLE, player.molecule.formula)).toBe(true)
      expect(player.energy).toBeLessThanOrEqual(storeFor(player) + 1000)
    }
    expect(joined / 200).toBeGreaterThan(2)
    expect(joined / 200).toBeLessThan(8)
  })

  it('stops at a full chain, however long it is', () => {
    const player = creature('NH₂CH₂COOH')
    const { acids } = liveAway(player, 1000 * DAY, createRandom(1))
    expect(acids).toHaveLength(9)
    expect(player.chain).toHaveLength(10)
    expect(player.organelles).toHaveLength(0)
  })

  it('does not grow a full chain or a finished creature', () => {
    const player = creature('NH₂CH₂COOH')
    for (let i = 0; i < 9; i++) extendChain(player, 'serine')
    expect(liveAway(player, 30 * DAY, createRandom(1)).acids).toEqual([])
    const done = creature('NH₂CH₂COOH')
    done.organelles = [1, 2, 3].map((look) => ({ kind: 'vacuole', look, chain: ['alanine'] }))
    done.chain = []
    expect(liveAway(done, 30 * DAY, createRandom(1)).acids).toEqual([])
  })

  it('leaves the first join to the player', () => {
    const player = creature('C', 0, false)
    expect(liveAway(player, 30 * DAY, createRandom(1)).atoms).toEqual([])
    expect(player.molecule.formula).toBe('C')
  })

  it('goes on for a creature that grew by itself', () => {
    const player = creature('NH₂CH₂COOH', 0, false)
    expect(liveAway(player, 30 * DAY, createRandom(1)).acids.length).toBeGreaterThan(3)
  })
})
