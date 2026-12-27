import { describe, expect, it } from 'vitest'
import {
  ACID_FAMILIES,
  ACIDS,
  anyAcid,
  familyOfAcid,
  shapeOfAcid,
  type AcidName,
} from '../../src/rules/acids'
import { CHAIN, ORGANISM } from '../../src/rules/balance'
import { BEAD_RADIUS, chainShape, playerChain } from '../../src/rules/chain'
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
  const acid = Object.assign(createAcid('valine', 640 + player.radius + 50, 400), { luck: 1 })
  world.acids = [acid]
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, acid, random }
}

describe('the numbers of the chain from 06_ENERGY_MATH.md', () => {
  it('counts price, store and income', () => {
    const { player } = meet('NH₂CH₂COOH', 0, 1)
    expect([acidPrice(player), storeFor(player)]).toEqual([3600, 5040])
    // 0.25 always, 0.3 from two oxygens, 0.2 from the amino acid.
    expect(incomeFor(player)).toBeCloseTo(0.75)
    extendChain(player, 'valine')
    expect([acidPrice(player), storeFor(player)]).toEqual([5400, 7560])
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
    const atomsOf = (name: AcidName): string => {
      const all = shapeOfAcid(name).atoms.map(({ kind }) => kind)
      return (['C', 'H', 'N', 'O'] as const).map((kind) => all.filter((one) => one === kind).length).join(' ')
    }
    // C, H, N, O of the real ones.
    expect(Object.fromEntries(ACIDS.map((name) => [name, atomsOf(name)]))).toEqual({
      glycine: '2 5 1 2',
      asparticAcid: '4 7 1 4',
      glutamicAcid: '5 9 1 4',
      glutamine: '5 10 2 3',
      proline: '5 9 1 2',
      alanine: '3 7 1 2',
      lysine: '6 14 2 2',
      arginine: '6 14 4 2',
      histidine: '6 9 3 2',
      serine: '3 7 1 3',
      threonine: '4 9 1 3',
      asparagine: '4 8 2 3',
      tyrosine: '9 11 1 3',
      valine: '5 11 1 2',
      leucine: '6 13 1 2',
      isoleucine: '6 13 1 2',
      phenylalanine: '9 11 1 2',
      tryptophan: '11 12 2 2',
    })
  })

  it('all four families come equally often, and each member of a family too', () => {
    const random = createRandom(7)
    const all = Array.from({ length: 8000 }, () => anyAcid(random))
    for (const family of ACID_FAMILIES) {
      expect(all.filter((name) => familyOfAcid(name) === family).length / all.length).toBeCloseTo(0.25, 1)
    }
    expect(new Set(all).size).toBe(ACIDS.length)
  })

  it('keeps a long chain of the player about as big as an organism', () => {
    for (let length = 1; length <= CHAIN.length; length++) {
      const { reach, places, bead } = playerChain(length)
      expect(reach).toBeLessThanOrEqual(ORGANISM.radius * 1.12)
      expect(places.length).toBe(length)
      expect(bead).toBeGreaterThan(20)
    }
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
  it('follows the chance and gives a part of the energy back', () => {
    let joined = 0
    for (let seed = 0; seed < 300; seed++) {
      const { world, player, acid, random } = meet('NH₂CH₂COOH', 5040, seed)
      stepWorld(world, { x: 640, y: 400 }, random)
      // 40%, 12% for the energy over the price, 5% for five hydrogens.
      expect(player.bonding?.chance).toBeCloseTo(0.57)
      for (let i = 0; i < 215 && player.bonding; i++) stepWorld(world, { x: player.x, y: player.y }, random)
      expect(player.bonding).toBeNull()
      if (player.chain.length === 2) {
        joined += 1
        expect(player.chain).toEqual(['glycine', 'valine'])
        expect(world.acids).not.toContain(acid)
        expect(player.energy).toBeLessThan(1450)
      } else {
        expect(world.acids).toContain(acid)
        expect(player.energy).toBeGreaterThan(5040 - 3600 * 0.7 - 1)
      }
    }
    expect(joined / 300).toBeGreaterThan(0.49)
    expect(joined / 300).toBeLessThan(0.65)
  })

  it('needs 60% of the price', () => {
    const poor = meet('NH₂CH₂COOH', 1000, 1)
    stepWorld(poor.world, { x: 640, y: 400 }, poor.random)
    expect(poor.player.bonding).toBeNull()
    expect(poor.world.news).toContainEqual(expect.objectContaining({ type: 'acidTooDear', energy: 2160 }))
  })

  it('stops at ten', () => {
    const { world, player, random } = meet('NH₂CH₂COOH', 99999, 1, 10)
    for (let i = 0; i < 300; i++) stepWorld(world, { x: 700, y: 400 }, random)
    expect(player.chain).toHaveLength(10)
    expect(player.energy).toBe(99999)
  })
})

describe('amino acids in the water', () => {
  it('are at most three, and come back from outside', () => {
    const random = createRandom(5)
    const world = createWorld(water, random)
    world.acids = (['glycine', 'alanine', 'serine'] as const).map((name) => createAcid(name, 640, 100))
    let most = 0
    let longestAway = 0
    for (let i = 0; i < 2 * 3600 * 60; i++) {
      stepWorld(world, null, random)
      world.news.length = 0
      most = Math.max(most, world.acids.length)
      for (const { away } of world.acids) longestAway = Math.max(longestAway, away)
    }
    expect(most).toBe(ACID_LIFE.most)
    expect(longestAway).toBeGreaterThan(15)
    // A molecule can become an amino acid outside the screen; it was on a longer way.
    expect(longestAway).toBeLessThanOrEqual(90)
  }, 20000)

  it('stay in the save together with the chain', () => {
    const { world } = meet('HOCH₂CHNH₂COOH', 500, 1, 4)
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(next.player.chain).toEqual(['serine', 'serine', 'serine', 'serine'])
    expect(next.player.radius).toBe(playerChain(4).reach)
    expect(next.acids.map(({ name }) => name)).toEqual(['valine'])
    expect(next.acids[0]?.away).toBeGreaterThan(0)
  })
})
