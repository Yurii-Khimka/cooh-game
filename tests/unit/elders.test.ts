import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { createTraveller } from '../../src/rules/far'
import { isElder, isElderTraveller } from '../../src/rules/elders'
import type { Organelle } from '../../src/rules/organelles'
import { become, extendChain, fit } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createStranger } from '../../src/rules/strangers'
import { createVisitor } from '../../src/rules/visitors'
import { createAcid } from '../../src/rules/waterAcids'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld } from '../../src/rules/world'

const glycines = (count: number): AcidName[] => Array.from({ length: count }, () => 'glycine')
const organelle: Organelle = { kind: 'mitochondrion', look: 0, chain: glycines(10) }
const theirs = createVisitor({ type: 'organelle', organelle }, 700, 400)
const protein = (length: number) => createVisitor({ type: 'protein', chain: glycines(length) }, 700, 400)

function play(formula: string) {
  const random = createRandom(3)
  const world = createWorld({ width: 1280, height: 800 }, random)
  const { player } = world
  become(player, formula)
  Object.assign(player, { x: 500, y: 400, vx: 0, vy: 0, hasTried: true, meetRest: 10_000 })
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  const run = (seconds: number, lead: { x: number; y: number } | null) => {
    for (let i = 0; i < seconds * 60; i++) stepWorld(world, lead, random)
  }
  return { world, player, run }
}

describe('older and stronger things', () => {
  it('knows who is older at each step', () => {
    const { player } = play('H₂O')
    const molecule = (energy: number) => createWaterMolecule('CO₂', energy, 0, 0)
    player.energy = 50
    expect([molecule(10), molecule(500)].map((one) => isElder(player, one))).toEqual([false, true])
    expect([createAcid('serine', 0, 0), protein(2), theirs].every((one) => isElder(player, one))).toBe(true)

    become(player, 'NH₂CH₂COOH')
    extendChain(player, 'glycine')
    extendChain(player, 'serine')
    const { length } = player.chain
    expect(isElder(player, molecule(9999))).toBe(false)
    expect([protein(length), protein(length + 1)].map((one) => isElder(player, one))).toEqual([false, true])
    expect(isElder(player, theirs)).toBe(true)

    const cell = createStranger(0, [organelle], createRandom(1))
    player.organelles = [organelle]
    fit(player)
    expect([theirs, protein(9), cell].map((one) => isElder(player, one))).toEqual([false, false, true])
    player.cell = { look: 0, layout: 'brick', copy: 0, others: [{ look: 0, organelles: [organelle] }] }
    expect(isElder(player, cell)).toBe(false)
  })

  it('closes the straight way: the player bounces, the other keeps its course', () => {
    const { world, player, run } = play('H₂O')
    const one = { ...theirs, vx: 0, vy: 15, y: 380 }
    world.visitors = [one]
    run(3, { x: 950, y: 400 })
    expect(player.x).toBeLessThan(700)
    expect([one.vx, one.vy, one.x]).toEqual([0, 15, 700])
  })

  it('is the same for travellers: an organism does not give way to a cell', () => {
    const { world, player, run } = play('NH₂CH₂COOH')
    const mate = { look: 0, organelles: [organelle] }
    player.organelles = [organelle, organelle, organelle]
    for (const others of [[], [mate], [mate, mate]]) {
      player.cell = { look: 0, layout: 'brick', copy: 0, others }
      fit(player)
      Object.assign(player, { x: 300, y: 400, vx: 0, vy: 0 })
      const one = createTraveller('organism', createRandom(4), 0)
      Object.assign(one, { x: 750, y: 400, vx: 0, vy: 15 })
      world.far = { travellers: [one], next: 1000 }
      run(3, { x: 1100, y: 400 })
      expect(player.x).toBeLessThan(750)
      expect([one.vx, one.vy]).toEqual([0, 15])
    }
  })

  it('an organism rarely takes a cell in: it keeps a part of the energy and nothing else', () => {
    let caught = 0
    for (let seed = 0; seed < 600; seed++) {
      const { world, player } = play('NH₂CH₂COOH')
      const random = createRandom(seed)
      player.organelles = [organelle, organelle, organelle]
      const mate = { look: 0, organelles: [organelle] }
      player.cell = { look: 0, layout: 'brick', copy: 7, others: [mate] }
      fit(player)
      player.energy = 9000
      const one = createTraveller('organism', createRandom(4), 0)
      Object.assign(one, { x: player.x + 100, y: 400, vx: 0, vy: 15 })
      world.far = { travellers: [one], next: 1000 }
      world.news = []
      for (let i = 0; i < 60 * 8; i++) stepWorld(world, i < 60 ? one : null, random)
      const released = world.news.filter((news) => news.type === 'released')
      expect(released.length).toBeLessThanOrEqual(1)
      expect(player.caught).toBeNull()
      expect(player.cell).toMatchObject({ copy: 7, others: [mate] })
      if (!released[0]) continue
      caught += 1
      expect(released[0]).toMatchObject({ lost: null, isOrganism: true })
      expect(released[0].energy).toBeGreaterThan(0)
      expect(player.energy).toBeLessThan(9000)
    }
    expect(caught / 600).toBeGreaterThan(0.11)
    expect(caught / 600).toBeLessThan(0.19)
  })

  it('lets smaller travellers give way', () => {
    const { player } = play('NH₂CH₂COOH')
    const mate = { look: 0, organelles: [organelle] }
    player.cell = { look: 0, layout: 'brick', copy: 0, others: [mate, mate, mate] }
    const groups = Array.from({ length: 20 }, (_, i) => createTraveller('cells', createRandom(i), 0))
    expect(groups.some((one) => isElderTraveller(player, one))).toBe(false)
    expect(isElderTraveller(player, createTraveller('acid', createRandom(1), 0))).toBe(false)
    player.cell.others = []
    expect(groups.every((one) => isElderTraveller(player, one))).toBe(true)
  })

  it('lets the player swim around', () => {
    const { world, player, run } = play('H₂O')
    world.visitors = [{ ...theirs, vx: 0, vy: 0 }]
    run(3, { x: 600, y: 150 })
    run(4, { x: 950, y: 200 })
    run(4, { x: 950, y: 400 })
    expect(player.x).toBeGreaterThan(850)
  })

  it('never holds a player at the edge for good', () => {
    const { world, player, run } = play('H₂O')
    player.x = 40
    world.visitors = [{ ...theirs, x: 200, vx: -20, vy: 0 }]
    run(25, null)
    run(6, { x: 900, y: 400 })
    expect(player.x).toBeGreaterThan(600)
  })
})
