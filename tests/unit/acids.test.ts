import { describe, expect, it } from 'vitest'
import { ACIDS, shapeOfAcid } from '../../src/rules/acids'
import { BEAD_RADIUS, chainShape } from '../../src/rules/chain'
import { knockOutPlan, moleculeOf } from '../../src/rules/molecules'
import { MOLECULE_TABLE } from '../../src/rules/moleculeTable'
import { acidPrice, become, extendChain, incomeFor, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { ACID_LIFE, createAcid } from '../../src/rules/waterAcids'
import { createWorld, stepWorld } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

/** The player and one amino acid that already touches it, with nothing else in the water. */
function meet(formula: string, energy: number, seed: number, chain = 1) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, formula)
  for (let i = 1; i < chain; i++) extendChain(player, 'serine')
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy, hasTried: true })
  const acid = createAcid('valine', 640 + player.radius + 50, 400)
  world.acids = [acid]
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, acid, random }
}

describe('the numbers of the chain from 06_ENERGY_MATH.md', () => {
  it('counts price, store and income', () => {
    const { player } = meet('NH₂CH₂COOH', 0, 1)
    expect([acidPrice(player), storeFor(player)]).toEqual([1800, 2520])
    // 0.25 always, 0.3 from two oxygens, 0.2 from the amino acid.
    expect(incomeFor(player)).toBeCloseTo(0.75)
    extendChain(player, 'valine')
    expect([acidPrice(player), storeFor(player)]).toEqual([2700, 3780])
    expect(incomeFor(player)).toBeCloseTo(0.95)
  })
})

describe('the shape of the chain', () => {
  it('has no balls on each other and stays small enough to swim', () => {
    for (let n = 2; n <= 10; n++) {
      const { places, reach } = chainShape(n)
      expect(places).toHaveLength(n)
      expect(reach).toBeLessThan(250)
      places.forEach((a, i) => {
        places.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(BEAD_RADIUS * 2 - 0.5)
        })
      })
    }
  })

  it('knows the real shape of each amino acid', () => {
    expect(ACIDS.map((name) => shapeOfAcid(name).atoms.length)).toEqual([10, 13, 14, 19])
  })
})

describe('a meeting before the player is an amino acid', () => {
  it('pushes the player away and sometimes knocks out one atom', () => {
    let knocked = 0
    for (let seed = 0; seed < 400; seed++) {
      const { world, player, random } = meet('CH₃OH', 400, seed)
      stepWorld(world, { x: 640, y: 400 }, random)
      expect(player.vx).toBeLessThan(-150)
      expect(player.energy).toBeGreaterThan(399)
      const [out] = world.atoms.list
      if (!out) continue
      knocked += 1
      expect(moleculeOf('CH₃OH').atoms).toContain(out.kind)
      expect(player.molecule.atoms).toHaveLength(5)
      expect(out.x).toBeLessThan(player.x)
    }
    expect(knocked / 400).toBeGreaterThan(0.06)
    expect(knocked / 400).toBeLessThan(0.15)
  })

  it('only pushes a player who drifts', () => {
    for (let seed = 0; seed < 100; seed++) {
      const { world, player, random } = meet('CH₃OH', 400, seed)
      stepWorld(world, null, random)
      expect(player.vx).toBeLessThan(-150)
      expect(player.molecule.formula).toBe('CH₃OH')
    }
  })

  it('leaves only real molecules', () => {
    for (const formula of Object.keys(MOLECULE_TABLE)) {
      const { atoms } = moleculeOf(formula)
      for (const luck of [0, 0.3, 0.6, 0.99]) {
        const plan = knockOutPlan(moleculeOf(formula), luck)
        if (!plan) continue
        expect([...moleculeOf(plan.result).atoms, plan.out].sort()).toEqual([...atoms].sort())
      }
    }
    expect(knockOutPlan(moleculeOf('O'), 0.5)).toBeNull()
  })
})

describe('a try to join the chain', () => {
  it('follows the chance and gives half of the energy back', () => {
    let joined = 0
    for (let seed = 0; seed < 300; seed++) {
      const { world, player, acid, random } = meet('NH₂CH₂COOH', 2520, seed)
      stepWorld(world, { x: 640, y: 400 }, random)
      // 40%, 12% for the energy over the price, 5% for five hydrogens.
      expect(player.bonding?.chance).toBeCloseTo(0.57)
      for (let i = 0; i < 215 && player.bonding; i++) stepWorld(world, { x: player.x, y: player.y }, random)
      expect(player.bonding).toBeNull()
      if (player.chain.length === 2) {
        joined += 1
        expect(player.chain).toEqual(['glycine', 'valine'])
        expect(world.acids).toHaveLength(0)
        expect(player.energy).toBeLessThan(730)
      } else {
        expect(world.acids).toEqual([acid])
        expect(player.energy).toBeGreaterThan(1615)
      }
    }
    expect(joined / 300).toBeGreaterThan(0.49)
    expect(joined / 300).toBeLessThan(0.65)
  })

  it('needs 60% of the price and a player who steers', () => {
    const poor = meet('NH₂CH₂COOH', 1000, 1)
    stepWorld(poor.world, { x: 640, y: 400 }, poor.random)
    expect(poor.player.bonding).toBeNull()
    expect(poor.world.news).toContainEqual(expect.objectContaining({ type: 'acidTooDear', energy: 1080 }))
    const calm = meet('NH₂CH₂COOH', 2520, 1)
    stepWorld(calm.world, null, calm.random)
    expect(calm.player.bonding).toBeNull()
  })

  it('stops at ten', () => {
    const { world, player, random } = meet('NH₂CH₂COOH', 99999, 1, 10)
    for (let i = 0; i < 300; i++) stepWorld(world, { x: 700, y: 400 }, random)
    expect(player.chain).toHaveLength(10)
    expect(player.energy).toBe(99999)
  })
})

describe('amino acids in the water', () => {
  it('are born rarely, at most three, and come back from outside', () => {
    const random = createRandom(5)
    const world = createWorld(water, random)
    let born = 0
    let most = 0
    let longestAway = 0
    for (let i = 0; i < 2 * 3600 * 60; i++) {
      stepWorld(world, null, random)
      for (const { type } of world.news) if (type === 'acidBorn') born += 1
      world.news.length = 0
      most = Math.max(most, world.acids.length)
      for (const { away } of world.acids) longestAway = Math.max(longestAway, away)
    }
    expect(born).toBe(3)
    expect(most).toBe(ACID_LIFE.most)
    expect(longestAway).toBeGreaterThan(15)
    expect(longestAway).toBeLessThanOrEqual(55)
  }, 20000)

  it('stay in the save together with the chain', () => {
    const { world } = meet('HOCH₂CHNH₂COOH', 500, 1, 4)
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(next.player.chain).toEqual(['serine', 'serine', 'serine', 'serine'])
    expect(next.player.radius).toBe(chainShape(4).reach)
    expect(next.acids.map(({ name }) => name)).toEqual(['valine'])
    expect(next.acids[0]?.away).toBeGreaterThan(0)
  })
})
