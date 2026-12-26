import { describe, expect, it } from 'vitest'
import { FAR } from '../../src/rules/balance'
import { choicesOf } from '../../src/rules/choices'
import { createTraveller, shareOf } from '../../src/rules/far'
import { isRare } from '../../src/rules/path'
import { createRandom } from '../../src/rules/random'
import { restore, saveOf } from '../../src/rules/save'
import { levelOf } from '../../src/rules/space'
import { createAcid } from '../../src/rules/waterAcids'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1440, height: 850 }

/** A creature of this stage after a break. Its water holds only simple things. */
function comeBack(level: number, seed: number): { world: World; random: () => number } {
  const random = createRandom(seed)
  const [save] = choicesOf(level, random, 0)
  if (!save) throw new Error('No creature')
  const world = createWorld(water, random)
  restore(world, { ...save, time: 5000 }, random)
  return { world, random }
}

function play(world: World, random: () => number, seconds: number, look: () => void): void {
  for (let i = 0; i < seconds * 60; i++) {
    world.player.energy = 0
    stepWorld(world, null, random)
    world.news.length = 0
    if (i % 60 === 0) look()
  }
}

describe('the big world', () => {
  it('shows everything to an organism in an hour or two, also cells and other organisms', () => {
    const { world, random } = comeBack(5, 3)
    const seen = new Set<string>()
    // In about one hour of sixteen luck brings no organelle.
    play(world, random, 7200, () => {
      for (const { away } of world.molecules) if (away <= 0) seen.add('molecule')
      for (const { away } of world.acids) if (away <= 0) seen.add('acid')
      for (const { away, brings } of world.visitors) if (away <= 0) seen.add(brings.type)
      for (const { away } of world.strangers) if (away <= 0) seen.add('cell')
      for (const { kind } of world.far.travellers) seen.add(kind.type)
    })
    for (const kind of ['molecule', 'acid', 'protein', 'organelle', 'cell', 'organism']) {
      expect(seen).toContain(kind)
    }
  }, 60000)

  it('shows a molecule what is ahead of it, and gives it nothing', () => {
    const { world, random } = comeBack(1, 5)
    const seen = new Set<string>()
    let most = 0
    play(world, random, 5400, () => {
      most = Math.max(most, world.far.travellers.length)
      for (const { kind } of world.far.travellers) seen.add(kind.type)
    })
    expect(seen.size).toBeGreaterThan(2)
    expect(most).toBe(FAR.most)
    expect(world.player.organelles).toHaveLength(0)
    // They are only guests: the space itself is at most one level ahead, as before.
    expect(world.space.level).toBeLessThanOrEqual(levelOf(world.player) + 1)
  }, 20000)

  it('comes soon after a break, but lets a new player begin in peace', () => {
    const { world } = comeBack(3, 1)
    expect(world.far.next).toBeLessThanOrEqual(FAR.back.to)
    expect(createWorld(water, createRandom(1)).far.next).toBe(FAR.first)
    expect(saveOf(world, 0)).not.toHaveProperty('far')
  })

  it('never sends the same one back', () => {
    const { world, random } = comeBack(2, 2)
    const one = createAcid('glycine', water.width + 500, 100)
    world.acids = [one]
    stepWorld(world, null, random)
    expect(world.acids).not.toContain(one)
    expect(world.acids[0]?.away).toBeGreaterThan(0)
  })

  it('mostly brings what is one level ahead, and keeps rare forms a secret', () => {
    expect(shareOf('protein', 2)).toBeGreaterThan(shareOf('organelle', 2))
    expect(shareOf('organelle', 2)).toBeGreaterThan(shareOf('organism', 2))
    expect(shareOf('acid', 2)).toBe(0)
    expect(shareOf('cells', 6)).toBeGreaterThan(0)
    const random = createRandom(4)
    for (let i = 0; i < 300; i++) {
      const { kind } = createTraveller('organism', random)
      if (kind.type === 'organism') expect(isRare(kind.organism.family)).toBe(false)
    }
  })

  it('has cells of one, two, three and four', () => {
    const random = createRandom(6)
    const counts = new Set<number>()
    for (let i = 0; i < 60; i++) {
      const { kind } = createTraveller('cells', random)
      if (kind.type === 'cells') counts.add(1 + kind.cell.others.length)
    }
    expect([...counts].sort()).toEqual([1, 2, 3, 4])
  })
})
