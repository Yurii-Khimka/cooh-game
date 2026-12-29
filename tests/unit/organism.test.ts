import { describe, expect, it } from 'vitest'
import { ACIDS, type AcidName } from '../../src/rules/acids'
import { CHAIN, EVOLUTION, ORGANELLE, ORGANISM } from '../../src/rules/balance'
import { createAtom, type AtomKind } from '../../src/rules/atoms'
import { forecastFood, mainKindOf, wayOfColour, type Cell } from '../../src/rules/cell'
import { LAYOUTS, type Layout } from '../../src/rules/cellShape'
import { cleanName, FAMILIES, familyOf, mainKinds, readOrganism, type Family } from '../../src/rules/organism'
import { createOrganelle, type Organelle } from '../../src/rules/organelles'
import { become, fit, incomeFor, lifeOf, playerStage, type News, storeFor } from '../../src/rules/player'
import { noEvolution } from '../../src/rules/evolution'
import { forecastPrey } from '../../src/rules/prey'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createPrey, type Stranger } from '../../src/rules/strangers'
import { STEP } from '../../src/rules/time'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const random = createRandom(4)
const made = (acid: AcidName): Organelle =>
  createOrganelle(new Array<AcidName>(CHAIN.length).fill(acid), random)
const three = (): Organelle[] => ACIDS.slice(0, ORGANELLE.most).map(made)

function creature(cells: number): World {
  const world = createWorld({ width: 1000, height: 700 }, createRandom(1))
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  player.chain = []
  player.organelles = three()
  player.cell = {
    look: 0,
    layout: 'brick',
    copy: 0,
    others: Array.from({ length: cells - 1 }, () => ({ look: 1, organelles: three() })),
  }
  fit(player)
  return world
}

function live(world: World, seconds: number): string[] {
  const seen: string[] = []
  for (let i = 0; i < seconds / STEP; i++) {
    stepWorld(world, null, random)
    seen.push(...world.news.map(({ type }) => type))
    world.news.length = 0
  }
  return seen
}

describe('the birth of an organism', () => {
  it('four cells become one body by themselves', () => {
    const world = creature(4)
    const seen = live(world, ORGANISM.waits + ORGANISM.birthSeconds + 5)
    expect(seen.filter((type) => type === 'organismBorn')).toHaveLength(1)
    expect(playerStage(world.player)).toBe('organism')
    expect(world.player.radius).toBe(ORGANISM.radius)
    expect(world.player.organism?.name).not.toBe('')
  })

  it('three cells are not enough', () => {
    const world = creature(3)
    live(world, ORGANISM.waits + ORGANISM.birthSeconds + 5)
    expect(world.player.organism).toBeNull()
  })

  it('goes on living: it swims and gets energy', () => {
    const world = creature(4)
    live(world, 30)
    const { energy } = world.player
    live(world, 30)
    expect(world.player.energy).toBeGreaterThan(energy)
    expect(world.player.energy).toBeLessThanOrEqual(storeFor(world.player))
  })
})

describe('the save', () => {
  it('keeps the organism', () => {
    const world = creature(4)
    live(world, 30)
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 1))))
    if (!save) throw new Error('not a good save')
    const next = createWorld(world.size, createRandom(2))
    restore(next, save, random)
    expect(next.player.organism).toEqual(world.player.organism)
    expect(next.player.radius).toBe(ORGANISM.radius)
  })

  it('leaves out an organism without its four cells, and bad data', () => {
    const world = creature(2)
    world.player.organism = { family: 'bean', seed: 1, version: 1, name: 'Lara', evolution: noEvolution() }
    expect(readSave(JSON.parse(JSON.stringify(saveOf(world, 1))))?.organism).toBeNull()
    expect(readOrganism({ family: 'bean', seed: -1, version: 1, name: 'Lara' })).toBeNull()
    expect(readOrganism({ family: 'bean', seed: 1, version: 1, name: '  ' })).toBeNull()
    expect(readOrganism({ family: 'bean', seed: 1, version: 2, name: 'Lara' })).toBeNull()
    expect(readOrganism({ family: 'dragon', seed: 1, version: 1, name: 'Lara' })).toBeNull()
  })
})

describe('the look', () => {
  const cellsOf = (layout: Layout, look = 0, isGuest = false): Cell => ({
    look,
    layout,
    copy: 0,
    others: [{ look, organelles: three(), isGuest }],
  })
  const formsOf = (cell: Cell): Set<Family> =>
    new Set(Array.from({ length: 200 }, () => familyOf(cell, random)))

  it('how the cells stood decides the group, and every form can come', () => {
    expect(formsOf(cellsOf('brick'))).toEqual(new Set(FAMILIES.mosaic))
    expect(formsOf(cellsOf('thread'))).toEqual(new Set(FAMILIES.long))
    expect(formsOf(cellsOf('embryo'))).toEqual(new Set(FAMILIES.ball))
  })

  it('a cell that joined or a pearl makes jelly', () => {
    for (const layout of LAYOUTS) {
      expect(formsOf(cellsOf(layout, 0, true))).toEqual(new Set(FAMILIES.jelly))
    }
    expect(formsOf(cellsOf('brick', 5))).toEqual(new Set(FAMILIES.jelly))
  })

  it('the most common organelle gives the colour; of two equal ones the older', () => {
    const [glycine, serine] = [made('glycine'), made('serine')]
    expect(mainKinds([glycine, serine, serine])).toEqual(['ribosome', 'mitochondrion'])
    expect(mainKinds([glycine, serine])).toEqual(['mitochondrion', 'ribosome'])
  })
})

describe('the name', () => {
  it('is short and without extra spaces', () => {
    expect(cleanName('  My   friend ')).toBe('My friend')
    expect(cleanName('   ')).toBeNull()
    expect(Array.from(cleanName('🌊'.repeat(50)) ?? '')).toHaveLength(20)
  })
})

describe('the food of an organism', () => {
  /** A blue organism in quiet water, with some energy. */
  function grown(): World {
    const world = creature(4)
    live(world, ORGANISM.waits + ORGANISM.birthSeconds + 5)
    const { player } = world
    Object.assign(player, { x: 500, y: 350, vx: 0, vy: 0, energy: 10_000 })
    world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
    world.sparks = { ...world.sparks, list: [], nextBig: Number.POSITIVE_INFINITY }
    Object.assign(world, { acids: [], molecules: [], visitors: [], strangers: [] })
    expect(mainKindOf(player)).toBe('mitochondrion')
    return world
  }
  const energyOf = (world: World, kind: AtomKind): number =>
    forecastFood(world.player, createAtom(kind, 0, 0))?.energy ?? 0

  it('gives energy, twice as much for the loved atom, and every try has the same price', () => {
    const world = grown()
    expect(energyOf(world, 'H')).toBe(Math.round(incomeFor(world.player) * ORGANISM.food.atom))
    expect(energyOf(world, 'O') / energyOf(world, 'H')).toBeCloseTo(2, 1)
    const price = (kind: AtomKind) => forecastFood(world.player, createAtom(kind, 0, 0))?.price
    expect([price('O'), price('H')]).toEqual([ORGANISM.prices.atom, ORGANISM.prices.atom])
    world.player.energy = ORGANISM.prices.atom - 1
    expect(forecastFood(world.player, createAtom('O', 0, 0))?.isEnough).toBe(false)
  })

  it('eats some of the atoms that it meets', () => {
    const world = grown()
    const fed: News[] = []
    for (let i = 0; i < 60; i++) {
      world.atoms.list = [createAtom('O', world.player.x, world.player.y - 60)]
      for (let step = 0; step < 5 / STEP; step++) {
        stepWorld(world, { x: 500, y: 350 }, random)
        fed.push(...world.news.splice(0).filter(({ type }) => type === 'fed'))
      }
    }
    expect(fed.length).toBeGreaterThan(3)
    expect(fed.length).toBeLessThan(30)
    expect(fed.filter((one) => one.type === 'fed' && one.isLoved && !one.isBig).length).toBeGreaterThan(3)
  })

  function preyOf(world: World, isOwn: boolean): Stranger {
    for (;;) {
      const one = createPrey(world.player, random)
      if (forecastPrey(world.player, one)?.isOwn !== isOwn) continue
      const place = { x: 850, y: 350 }
      Object.assign(one, place, { fromX: place.x, fromY: place.y, away: 0 })
      world.strangers = [one]
      return one
    }
  }
  function ateIn(world: World, seconds: number, hunts: boolean) {
    const [one] = world.strangers
    for (let i = 0; i < seconds / STEP; i++) {
      stepWorld(world, hunts && one ? { x: one.x, y: one.y } : null, random)
      const eaten = world.news.splice(0).find((item) => item.type === 'ateCell')
      if (eaten) return eaten
    }
    return null
  }

  it('catches a cell on purpose: its own colour gives energy, another one takes some', () => {
    for (const isOwn of [true, false]) {
      // It is never sure: a cell can get away, but another one comes.
      let [world, one] = [grown(), null as Stranger | null]
      let eaten: ReturnType<typeof ateIn> = null
      for (let i = 0; i < 20 && !eaten; i++) {
        world = grown()
        one = preyOf(world, isOwn)
        eaten = ateIn(world, 20, true)
      }
      expect(eaten).toMatchObject({ isOwn })
      expect(Math.sign(eaten?.energy ?? 0)).toBe(isOwn ? 1 : -1)
      expect(world.player.energy).toBeGreaterThan(0)
      expect(world.strangers).toHaveLength(0)
      // It pulls the next mutation to the way of its colour, another colour more than the own one.
      expect(eaten?.way).toBe(wayOfColour(one?.organelles ?? []))
      const { ownCell, otherCell } = EVOLUTION.taste.colour
      const { tastes } = world.player.organism?.evolution ?? noEvolution()
      expect(tastes[eaten?.way ?? 'collect']).toBeGreaterThan((isOwn ? ownCell : otherCell) * 0.97)
      if (isOwn) expect(tastes[eaten?.way ?? 'collect']).toBeLessThan(otherCell)
    }
  })

  it('a cell swims away from a drifting organism, and a soft touch is no catch', () => {
    let caught = 0
    for (let i = 0; i < 20; i++) {
      const world = grown()
      const one = preyOf(world, true)
      Object.assign(one, { x: 700, vx: -18 })
      if (ateIn(world, 10, false)) caught += 1
      expect(world.player.caught).toBeNull()
    }
    expect(caught).toBe(0)
  })

  it('a real crash is a catch without steering', () => {
    let caught = 0
    for (let i = 0; i < 40; i++) {
      const world = grown()
      const one = preyOf(world, true)
      Object.assign(one, { x: 780, vx: -30 })
      world.player.vx = 100
      if (ateIn(world, 6, false)) caught += 1
    }
    const [chance = 0] = ORGANISM.prey.chance
    expect(Math.abs(caught / 40 - chance)).toBeLessThan(0.25)
  })
})

describe('the energy of an organism', () => {
  it('its life takes energy: without the player the store stays about half full', () => {
    const world = creature(4)
    live(world, ORGANISM.waits + ORGANISM.birthSeconds + 5)
    const { player } = world
    const balance = (part: number): number => {
      player.energy = storeFor(player) * part
      return incomeFor(player) - lifeOf(player)
    }
    expect(balance(0)).toBeGreaterThan(0)
    expect(balance(0.4)).toBeGreaterThan(0)
    expect(balance(0.8)).toBeLessThan(0)
  })
})
