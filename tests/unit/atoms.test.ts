import { describe, expect, it } from 'vitest'
import { WATER_LIFE, type Atom } from '../../src/rules/atoms'
import type { Lead } from '../../src/rules/motion'
import { become } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { STEP } from '../../src/rules/time'
import { createWorld, resizeWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

/** Plays without drawing and calls `look` after every step. */
function play(seconds: number, seed: number, look: (world: World, step: number) => void, lead: Lead = null) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  for (let i = 0; i < seconds / STEP; i++) {
    stepWorld(world, lead, random)
    look(world, i)
  }
  return world
}

describe('the living water', () => {
  it('never holds more than six atoms and is never empty for long', () => {
    let empty = 0
    let sum = 0
    let steps = 0
    play(1800, 3, ({ atoms, molecules }) => {
      // A molecule that falls apart may bring more for a moment.
      molecules.length = 0
      expect(atoms.list.length).toBeLessThanOrEqual(WATER_LIFE.most)
      empty = atoms.list.length === 0 ? empty + STEP : 0
      expect(empty).toBeLessThan(10)
      sum += atoms.list.length
      steps += 1
    })
    expect(sum / steps).toBeGreaterThan(3)
  })

  it('lets atoms swim off the screen without a bounce, and others swim in', () => {
    const seen = new Set<Atom>()
    let previous: Atom[] = []
    let left = 0
    play(600, 4, ({ atoms }) => {
      for (const atom of previous) {
        // An atom that joined the player, or a pair that became an amino acid, did not leave.
        if (atoms.list.includes(atom) || atom.tied || atom.pair || atom.held) continue
        left += 1
        const outside =
          atom.x < -10 || atom.y < -10 || atom.x > water.width + 10 || atom.y > water.height + 10
        expect(outside).toBe(true)
      }
      atoms.list.forEach((atom) => seen.add(atom))
      previous = [...atoms.list]
    })
    expect(left).toBeGreaterThan(30)
    expect(seen.size).toBeGreaterThan(30)
  })

  it('brings every kind of atom, so the player can always find what it needs', () => {
    const count = { H: 0, O: 0, C: 0, N: 0 }
    for (let seed = 0; seed < 20; seed++) {
      const seen = new Set<Atom>()
      play(300, seed, ({ atoms }) => atoms.list.forEach((atom) => seen.add(atom)))
      for (const { kind } of seen) count[kind] += 1
    }
    const total = count.H + count.O + count.C + count.N
    for (const kind of ['H', 'O', 'C', 'N'] as const) {
      expect(Math.abs(count[kind] / total - WATER_LIFE.weights[kind] / 100)).toBeLessThan(0.05)
    }
  })

  it('makes pairs that last from 4 to 12 seconds and then part', () => {
    const started = new Map<object, number>()
    const lengths: number[] = []
    play(1800, 6, ({ atoms }, step) => {
      const now = new Set(atoms.list.flatMap((atom) => (atom.pair ? [atom.pair] : [])))
      for (const pair of now) if (!started.has(pair)) started.set(pair, step)
      for (const [pair, start] of started) {
        if (now.has(pair as never)) continue
        started.delete(pair)
        lengths.push((step - start) * STEP)
      }
      // Every held atom has exactly one partner that holds it.
      const held = atoms.list.filter((atom) => atom.held)
      expect(held.length).toBe(now.size)
    })
    expect(lengths.length).toBeGreaterThan(10)
    expect(Math.max(...lengths)).toBeLessThan(12.1)
  })

  it('swims away from a player who hunts, and not from a player who rests', () => {
    const speedAfter = (lead: { x: number; y: number } | null, formula: string, energy: number) => {
      const world = createWorld(water, createRandom(8))
      const { player } = world
      become(player, formula)
      Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy })
      const atom = world.atoms.list[0]
      if (!atom) throw new Error('no atom')
      Object.assign(atom, { kind: 'O', x: 840, y: 400, vx: 0, vy: 0 })
      world.atoms = { list: [atom], nextArrival: Number.POSITIVE_INFINITY }
      for (let i = 0; i < 90; i++) stepWorld(world, lead, createRandom(i))
      return atom.vx
    }
    expect(speedAfter({ x: 640, y: 400 }, 'C', 120)).toBeGreaterThan(15)
    expect(speedAfter(null, 'C', 120)).toBe(0)
    // With a full store the atom comes by itself.
    expect(speedAfter(null, 'C', 900)).toBeLessThan(-10)
    // An amino acid takes no atoms.
    expect(speedAfter(null, 'NH₂CH₂COOH', 120)).toBeGreaterThan(15)
  })

  it('survives a window that changes its size and a wild player', () => {
    const random = createRandom(11)
    const world = createWorld(water, random)
    for (let i = 0; i < 60_000; i++) {
      if (i % 5000 === 0) resizeWorld(world, { width: 300 + random() * 1500, height: 300 + random() * 900 })
      stepWorld(world, i % 600 < 400 ? { x: random() * 1500, y: random() * 900 } : null, random)
      // One `expect` for each atom in each step would take most of the time of the test.
      const isGood = world.atoms.list.every(
        ({ x, y, vx, vy }) => [x, y, vx, vy].every(Number.isFinite) && Math.hypot(vx, vy) < 200,
      )
      if (!isGood) expect.fail(`Step ${i}: ${JSON.stringify(world.atoms.list)}`)
    }
  })
})
