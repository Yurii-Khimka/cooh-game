import { describe, expect, it } from 'vitest'
import { familyOfAcid, type AcidName } from '../../src/rules/acids'
import { CELL, ORGANISM } from '../../src/rules/balance'
import {
  allOrganelles,
  type CellBody,
  COPY_NEEDS,
  copyNeeds,
  forecastFood,
  ownAcids,
} from '../../src/rules/cell'
import { bodyOf, LAYOUTS, MOST_CELLS, type Layout } from '../../src/rules/cellShape'
import { createOrganelle } from '../../src/rules/organelles'
import { become, distanceTo, fit, incomeFor, type News } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createStranger, eatChance, joinPlayer, loseCell, stepStrangers } from '../../src/rules/strangers'
import { STEP } from '../../src/rules/time'
import { createAcid } from '../../src/rules/waterAcids'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }
const threeOf = (acid: AcidName) =>
  [1, 2, 3].map((seed) => createOrganelle(new Array<AcidName>(10).fill(acid), createRandom(seed)))

/** A creature of so many cells in quiet water. */
function setUp(count: number, seed = 1, look = 0, layout: Layout = 'brick') {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, hasTried: true, energy: 10000, chain: [] })
  player.organelles = threeOf('glycine')
  const others: CellBody[] = Array.from({ length: count - 1 }, () => ({
    look,
    organelles: threeOf('glycine'),
  }))
  const cell = { look, layout, copy: 0, others }
  player.cell = cell
  fit(player)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, cell, random }
}

function play(world: World, seconds: number, random: () => number) {
  const news: News[] = []
  for (let i = 0; i < seconds / STEP; i++) {
    stepWorld(world, null, random)
    news.push(...world.news.splice(0))
  }
  return news
}

describe('division', () => {
  it('needs 30 amino acids for one cell and 60 for two', () => {
    expect([1, 2, 3, 4].map((count) => copyNeeds(setUp(count).cell))).toEqual([300, 600, 300, 0])
  })

  it.each([
    [1, 2],
    [2, 4],
    [3, 4],
  ])('makes %i cells into %i', (count, after) => {
    for (const layout of LAYOUTS) {
      const { world, player, cell, random } = setUp(count, 1, 3, layout)
      const income = incomeFor(player)
      cell.copy = copyNeeds(cell)
      const news = play(world, CELL.divisionSeconds + 0.2, random)
      expect(news.filter(({ type }) => type === 'divided')).toEqual([{ type: 'divided', count: after }])
      expect(cell.others).toHaveLength(after - 1)
      expect(cell.copy).toBe(0)
      expect(new Set(allOrganelles(player)).size).toBe(after * 3)
      expect(incomeFor(player)).toBeCloseTo(income + CELL.income * (after - count))
      expect(player.radius).toBe(bodyOf(3, layout, after).reach)
    }
  })

  it('begins again after a visit that ended in the middle', () => {
    const { world, player, cell, random } = setUp(1)
    cell.copy = COPY_NEEDS
    play(world, 3, random)
    expect(player.division).not.toBeNull()
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(next.player.cell).toMatchObject({ copy: COPY_NEEDS, others: [] })
    play(next, CELL.divisionSeconds + 1, random)
    expect(next.player.cell?.others).toHaveLength(1)
  })

  it('needs no more food with four cells', () => {
    const { player } = setUp(4)
    expect(forecastFood(player, createAcid('serine', 0, 0))).toBeNull()
  })

  it('keeps the cells together, and small enough for a narrow screen', () => {
    for (const layout of LAYOUTS) {
      for (let count = 1; count <= MOST_CELLS; count++) {
        const { player } = setUp(count, 1, 0, layout)
        expect(player.radius).toBeLessThanOrEqual(ORGANISM.radius * 1.2)
        const { places, edge, reach } = bodyOf(0, layout, count)
        expect(places).toHaveLength(count)
        for (const { x, y } of places) {
          expect(distanceTo(player, { x: 640 + x, y: 400 + y })).toBeLessThan(-20)
        }
        // Nothing of the outline is further out than the radius that the screen keeps free.
        for (let z = 0; z < 6.3; z += 0.1) {
          expect(Math.abs(Math.cos(z) * edge(z))).toBeLessThan(reach * 1.06)
          expect(Math.abs(Math.sin(z) * edge(z))).toBeLessThan(reach * 1.06)
        }
      }
    }
  })

  it('a copy of a cell that joined is a guest too', () => {
    const { world, player, cell, random } = setUp(1)
    cell.others.push({ look: 2, organelles: threeOf('serine'), isGuest: true })
    fit(player)
    cell.copy = copyNeeds(cell)
    play(world, CELL.divisionSeconds + 0.2, random)
    expect(cell.others.map(({ isGuest }) => isGuest === true)).toEqual([false, true, true])
  })
})

describe('another cell and a creature of some cells', () => {
  function meet(count: number, seed: number) {
    const all = setUp(count, seed)
    const one = createStranger(2, threeOf('serine'), all.random)
    Object.assign(one, { away: 0, x: 640 + one.radius + 60, y: 400, fromX: 0, fromY: 0 })
    all.world.strangers = [one]
    return { ...all, one }
  }

  it('joins now and then, but never one cell alone and never a creature of four', () => {
    const joined = [1, 2, 4].map((count) => {
      let times = 0
      for (let seed = 0; seed < 200; seed++) {
        const { world, random } = meet(count, seed)
        if (play(world, 6, random).some(({ type }) => type === 'cellJoined')) times += 1
      }
      return times
    })
    expect(joined[0]).toBe(0)
    expect(joined[2]).toBe(0)
    expect(joined[1]).toBeGreaterThan(2)
    expect(joined[1]).toBeLessThan(20)
  })

  it('comes from far away about once in two hours, and only to a player with a cell', () => {
    const arrivals = [true, false].map((isCell) => {
      let times = 0
      for (let seed = 0; seed < 40; seed++) {
        const { world, player, random } = setUp(1, seed)
        if (!isCell) {
          player.cell = null
          player.organelles = player.organelles.slice(0, 1)
        }
        for (let i = 0; i < 600 / STEP; i++) stepStrangers(world.strangers, player, water, random, world.news)
        times += world.strangers.length
      }
      return times
    })
    expect(arrivals[0]).toBeGreaterThan(0)
    expect(arrivals[0]).toBeLessThan(12)
    expect(arrivals[1]).toBe(0)
  })

  it('brings its own organelles, so the creature knows more', () => {
    const { world, player, one } = meet(2, 1)
    expect(new Set(ownAcids(player).map(familyOfAcid))).toEqual(new Set(['glycine']))
    joinPlayer(one, world.strangers, player, world.news)
    expect(world.strangers).toHaveLength(0)
    expect(player.cell?.others).toHaveLength(2)
    expect(new Set(ownAcids(player).map(familyOfAcid))).toEqual(new Set(['glycine', 'serine']))
  })

  it('can keep one cell of two or three, but never the last one', () => {
    expect([1, 2, 3, 4].map((count) => eatChance(setUp(count).player) > 0)).toEqual([
      false,
      true,
      true,
      false,
    ])
    const { player, cell } = setUp(2)
    const chance = eatChance(player)
    player.defence = 40
    expect(eatChance(player)).toBeCloseTo(chance / 2)
    cell.copy = 100
    expect(loseCell(player)).toBe(true)
    expect(loseCell(player)).toBe(false)
    expect(cell).toMatchObject({ copy: 100, others: [] })
  })
})
