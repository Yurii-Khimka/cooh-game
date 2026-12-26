import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { CELL, ORGANISM, RARE } from '../../src/rules/balance'
import { createAtom } from '../../src/rules/atoms'
import { createOrganelle, type Organelle } from '../../src/rules/organelles'
import { FAMILIES, readOrganism } from '../../src/rules/organism'
import { isRare, newPath, RARE_FAMILIES, rareFormOf, readPath, TASTES, waysOf } from '../../src/rules/path'
import type { Life, Path, RareFamily } from '../../src/rules/path'
import { become, fit } from '../../src/rules/player'
import { noEvolution } from '../../src/rules/evolution'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { wake } from '../../src/rules/sleep'
import { STEP } from '../../src/rules/time'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const random = createRandom(12)
const LETTERS: Record<string, AcidName> = { g: 'glycine', a: 'alanine', s: 'serine', v: 'valine' }
const made = (chain: string): Organelle =>
  createOrganelle(
    [...chain].map((letter) => LETTERS[letter] ?? 'glycine'),
    random,
  )
const three = (...chains: string[]): Organelle[] => chains.map(made)
const mixed = three('gsgagvggsa', 'asavaagasg', 'sgsasvssga')

const life = (parts: Partial<Omit<Life, 'path'>>, path: Partial<Path> = {}): Life => ({
  organelles: mixed,
  own: mixed,
  hasGuest: false,
  discovered: 8,
  time: 36_000,
  ...parts,
  path: { ...newPath(), lived: 10_000, steered: 3000, eaten: 900, ...path },
})

const EXAMPLES: Record<RareFamily, Life> = {
  waterBear: life({}, { slept: 7.5 }),
  wheel: life({}, { sparks: 1500 }),
  trumpet: life({}, { ownEaten: 700 }),
  bells: life({}, { caught: 40 }),
  spiral: life({ own: [...mixed, made('sagggggggg')] }),
  diatom: life({}, { tastes: [...TASTES] }),
  crystal: life({ own: [...mixed, made('vvvvvvvvvv')] }),
  wanderer: life({}, { steered: 9500 }),
  aurora: life({ organelles: three('gggagsggva', 'sggggaggvs', 'ggsgagvggs') }),
  lantern: life({ discovered: 45 }),
  lotus: life({}, { full: 9000 }),
  galaxy: life({ hasGuest: true }),
  knot: life({ own: three('gsgagvggsg', 'asavaagasa', 'sgsasvssgs') }),
  shell: life({ organelles: [...mixed, made('vgvsvavvgs')] }),
  veil: life({}, { steered: 0 }),
  coral: life({}, { bigEaten: 800 }),
}

describe('the way to a rare form', () => {
  it('an ordinary life goes no way', () => {
    expect(waysOf(life({}))).toEqual([])
    expect(waysOf(life({}, { lived: 0, steered: 0, eaten: 0 }))).toEqual([])
  })

  it('the pure organelles of a cell that joined are not the work of the player', () => {
    const organelles = [...mixed, ...three('gggggggggg', 'ssssssssss', 'aaaaaaaaaa')]
    expect(waysOf(life({ organelles, hasGuest: true }))).toEqual(['galaxy'])
  })

  it.each(RARE_FAMILIES)('%s has its own way', (family) => {
    expect(waysOf(EXAMPLES[family])).toContain(family)
  })

  it('luck brings one of 25, the way one of 4 of the same form', () => {
    const count = 20_000
    const formsOf = (one: Life) => Array.from({ length: count }, () => rareFormOf(one, random))
    const lucky = formsOf(life({})).filter((form) => form !== null)
    expect(lucky.length / count).toBeCloseTo(RARE.byLuck, 1.7)
    expect(new Set(lucky)).toEqual(new Set(RARE_FAMILIES))
    const knots = formsOf(EXAMPLES.knot).filter((form) => form === 'knot')
    expect(knots.length / count).toBeGreaterThan(RARE.onWay - 0.02)
    expect(knots.length / count).toBeLessThan(RARE.onWay + 0.02)
  })

  it('rare forms are a group of their own', () => {
    expect(FAMILIES.rare).toEqual(RARE_FAMILIES)
    expect(isRare('bean')).toBe(false)
    const one = { family: 'aurora', seed: 3, version: 1, name: 'Lara', evolution: noEvolution() }
    expect(readOrganism(one)).toEqual(one)
  })
})

function creature(cells: number): World {
  const world = createWorld({ width: 1000, height: 700 }, createRandom(1))
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  Object.assign(player, { chain: [], organelles: three('gggggggggg', 'gggggggggg', 'gggggggggg') })
  player.cell = {
    look: 0,
    layout: 'brick',
    copy: 0,
    others: Array.from({ length: cells - 1 }, () => ({ look: 0, organelles: mixed })),
  }
  fit(player)
  return world
}

describe('the path', () => {
  it('counts the life of a cell and what the player steers', () => {
    const world = creature(1)
    for (let i = 0; i < 10 / STEP; i++) stepWorld(world, i < 4 / STEP ? { x: 500, y: 300 } : null, random)
    expect(world.player.path.lived).toBeCloseTo(10)
    expect(world.player.path.steered).toBeCloseTo(4)
  })

  it('remembers what the cell ate', () => {
    const world = creature(1)
    const { player } = world
    for (let i = 0; i < 60; i++) {
      player.energy = CELL.store
      world.atoms.list = [createAtom('O', player.x, player.y - player.radius)]
      Object.assign(world, { strangers: [] })
      for (let step = 0; step < 5 / STEP; step++) stepWorld(world, { x: 500, y: 350 }, random)
    }
    const { eaten, ownEaten, tastes, bigEaten } = player.path
    expect(eaten).toBe(player.cell?.copy)
    expect(tastes).toContain('O')
    // Oxygen has the colour of mitochondria.
    expect(ownEaten).toBeGreaterThan(0)
    expect(bigEaten).toBeLessThanOrEqual(eaten)
  })

  it('goes with the save, and old saves have none', () => {
    const world = creature(1)
    Object.assign(world.player.path, { caught: 3, tastes: ['H', 'acid'], slept: 2.5 })
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 1))))
    if (!save) throw new Error('not a good save')
    const next = createWorld(world.size, random)
    restore(next, save, random)
    expect(next.player.path).toEqual(world.player.path)
    expect(readSave({ ...save, path: undefined })?.path).toEqual(newPath())
    expect(readPath({ caught: -1, sparks: 'many', tastes: ['H', 'stone'] })).toEqual({
      ...newPath(),
      tastes: ['H'],
    })
  })

  it('keeps the longest anabiosis of a cell; a molecule only waits', () => {
    const day = 24 * 3600 * 1000
    const save = saveOf(creature(1), 0)
    const awake = wake(save, 8 * day)
    expect(awake.path.slept).toBe(8)
    expect(wake(awake, 9 * day).path.slept).toBe(8)
    expect(wake({ ...save, cell: null }, 8 * day).path.slept).toBe(0)
  })

  it('makes a real creature with a way rare much more often', () => {
    const world = creature(4)
    let births = 0
    for (let seed = 0; seed < 60; seed++) {
      const { player } = world
      Object.assign(player, { organism: null, rising: null })
      // Something can hold the cells for a while, so the birth may start later.
      const longest = (4 * (ORGANISM.waits + ORGANISM.birthSeconds)) / STEP
      for (let i = 0; i < longest && !player.organism; i++) {
        stepWorld(world, null, random)
      }
      expect(player.organism).not.toBeNull()
      if (player.organism && isRare(player.organism.family)) births += 1
    }
    // Luck alone would give two or three of 60, the way gives about 17.
    expect(births).toBeGreaterThan(7)
    expect(births).toBeLessThan(30)
  })
})
