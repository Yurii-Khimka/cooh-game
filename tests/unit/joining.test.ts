import { JOINING } from '../../src/rules/balance'
import { describe, expect, it } from 'vitest'
import { createAtom, type Atom, type AtomKind } from '../../src/rules/atoms'
import { storeOf } from '../../src/rules/energy'
import { forecast } from '../../src/rules/joining'
import { reactionOf, stageOf } from '../../src/rules/molecules'
import { become, type News } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

/** A world with one atom next to the player and no others on the way. */
function meet(formula: string, kind: AtomKind, energy: number, seed = 1) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, formula)
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy, hasTried: true })
  const atom = Object.assign(createAtom(kind, 640 + player.radius + 10, 400), { luck: 1 })
  world.atoms.list = [atom]
  world.atoms.nextArrival = Number.POSITIVE_INFINITY
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, atom, random }
}

function finishTry(world: World, random: () => number): News[] {
  for (let i = 0; i < 300 && world.player.attempt; i++) {
    stepWorld(world, { x: world.player.x, y: world.player.y }, random)
  }
  return world.news.filter(({ type }) => type === 'joined' || type === 'failed')
}

describe('a try', () => {
  it('takes the price and ends with a join or with a part of the energy back', () => {
    let joined = 0
    for (let seed = 0; seed < 400; seed++) {
      const { world, player, atom, random } = meet('OH', 'H', 600, seed)
      const plan = forecast(player, 'H')
      stepWorld(world, { x: 700, y: 400 }, random)
      expect(player.attempt?.atom).toBe(atom)
      const spent = player.attempt?.spent ?? 0
      expect(spent).toBe(220)
      const [news] = finishTry(world, random)
      if (news?.type === 'joined') {
        joined += 1
        expect(player.molecule.formula).toBe('H₂O')
        expect(world.atoms.list).not.toContain(atom)
        expect(player.energy).toBeLessThan(390)
      } else {
        expect(news).toMatchObject({ type: 'failed' })
        if (news?.type !== 'failed') continue
        expect(news.returned).toBeGreaterThanOrEqual(220 * JOINING.returned.from)
        expect(news.returned).toBeLessThanOrEqual(220 * JOINING.returned.to)
        expect(player.molecule.formula).toBe('OH')
        expect(world.atoms.list).toContain(atom)
        expect(atom.tied).toBe(false)
        expect(player.energy).toBeGreaterThan(440)
      }
      expect(plan?.chance).toBeCloseTo(0.56, 2)
    }
    expect(joined / 400).toBeGreaterThan(0.48)
    expect(joined / 400).toBeLessThan(0.64)
  })

  it('always holds the first time', () => {
    for (let seed = 0; seed < 50; seed++) {
      const { world, player, random } = meet('O', 'C', 5, seed)
      player.hasTried = false
      stepWorld(world, { x: 700, y: 400 }, random)
      expect(finishTry(world, random)[0]?.type).toBe('joined')
    }
  })

  it('puts the knocked-out atom back into the water', () => {
    const { world, player, random } = meet('CH₃OH', 'N', 9999)
    player.hasTried = false
    stepWorld(world, { x: 700, y: 400 }, random)
    expect(finishTry(world, random)[0]).toMatchObject({ type: 'joined', out: 'H', isDiscovery: true })
    expect(player.molecule.formula).toBe('HCONH₂')
    expect(world.atoms.list.map(({ kind }) => kind)).toEqual(['H'])
  })

  it('does not start when the atom has no place', () => {
    const { world, player, atom, random } = meet('O₃', 'H', 9999)
    stepWorld(world, { x: 700, y: 400 }, random)
    expect(player.attempt).toBeNull()
    expect(world.news).toContainEqual(expect.objectContaining({ type: 'noPlace', kind: 'H' }))
    expect(atom.vx).toBeGreaterThan(0)
  })
})

describe('a drifting player', () => {
  it('sometimes gets an atom for a while, and it never takes a place', () => {
    let latched = 0
    for (let seed = 0; seed < 400; seed++) {
      const { world, player, atom, random } = meet('OH', 'H', 300, seed)
      stepWorld(world, null, random)
      expect(player.attempt).toBeNull()
      if (player.latched.length === 0) continue
      latched += 1
      for (let i = 0; i < 6.1 * 60; i++) stepWorld(world, null, random)
      // There is too little energy, so the atom only visits.
      expect(player.molecule.formula).toBe('OH')
      expect(atom.tied).toBe(false)
    }
    expect(latched / 400).toBeGreaterThan(0.37)
    expect(latched / 400).toBeLessThan(0.53)
    const { world, player, random } = meet('CH₃OH', 'N', 9999)
    for (let i = 0; i < 60; i++) stepWorld(world, null, random)
    expect(player.latched).toHaveLength(0)
  })
})

/** Hunts the nearest atom that has a place. The energy is always full, so the test is short. */
function playToAminoAcid(seed: number): { tries: number; formula: string } {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  let tries = 0
  let wasTrying = false
  for (let i = 0; i < 60 * 60 * 60; i++) {
    player.energy = storeOf(player.molecule.atoms)
    let target: Atom | null = null
    let best = Number.POSITIVE_INFINITY
    for (const atom of world.atoms.list) {
      if (atom.held || atom.pair || atom.tied || !reactionOf(player.molecule, atom.kind)) continue
      const distance = Math.hypot(atom.x - player.x, atom.y - player.y)
      if (distance < best) [best, target] = [distance, atom]
    }
    stepWorld(world, target, random)
    if (player.attempt && !wasTrying) tries += 1
    wasTrying = player.attempt !== null
    const tied = world.atoms.list.filter((atom) => atom.tied && !atom.swallowed).length
    expect(tied).toBe(player.latched.length + (player.attempt ? 1 : 0))
    world.news.length = 0
    if (stageOf(player.molecule) === 'aminoAcid') return { tries, formula: player.molecule.formula }
  }
  throw new Error(`Seed ${seed} is stuck at ${player.molecule.formula}`)
}

describe('the way to the amino acid', () => {
  it('is always open', () => {
    for (let seed = 0; seed < 12; seed++) {
      const { tries } = playToAminoAcid(seed)
      expect(tries).toBeGreaterThan(8)
      expect(tries).toBeLessThan(150)
    }
  })
})
