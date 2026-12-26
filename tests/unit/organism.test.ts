import { describe, expect, it } from 'vitest'
import { ACIDS, type AcidName } from '../../src/rules/acids'
import { CHAIN, ORGANELLE, ORGANISM, STRANGER } from '../../src/rules/balance'
import type { Cell } from '../../src/rules/cell'
import { LAYOUTS, type Layout } from '../../src/rules/cellShape'
import { cleanName, FAMILIES, familyOf, mainKinds, readOrganism, type Family } from '../../src/rules/organism'
import { createOrganelle, type Organelle } from '../../src/rules/organelles'
import { become, fit, playerStage, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createStranger } from '../../src/rules/strangers'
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

  it('no other cell takes it in; the cell swims away', () => {
    const world = creature(4)
    live(world, 30)
    const one = createStranger(0, three(), random)
    Object.assign(one, { away: 0, x: world.player.x + 50, y: world.player.y })
    world.strangers = [one]
    expect(live(world, 5)).not.toContain('caught')
    const distance = Math.hypot(one.x - world.player.x, one.y - world.player.y)
    expect(distance).toBeGreaterThan(STRANGER.radius)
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
    world.player.organism = { family: 'bean', seed: 1, version: 1, name: 'Lara' }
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
