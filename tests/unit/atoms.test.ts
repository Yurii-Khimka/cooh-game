import { describe, expect, it } from 'vitest'
import { WATER_LIFE, type Atom } from '../../src/rules/atoms'
import type { Lead } from '../../src/rules/motion'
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
    play(1800, 3, ({ atoms }) => {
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
        if (atoms.list.includes(atom)) continue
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

  it('is shy of the player', () => {
    const random = createRandom(8)
    const world = createWorld(water, random)
    const atom = world.atoms.list[0]
    if (!atom) throw new Error('no atom')
    Object.assign(atom, { x: world.player.x + 150, y: world.player.y, vx: 0, vy: 0 })
    world.atoms.list = [atom]
    for (let i = 0; i < 120; i++) stepWorld(world, null, random)
    expect(atom.vx).toBeGreaterThan(20)
  })

  it('survives a window that changes its size and a wild player', () => {
    const random = createRandom(11)
    const world = createWorld(water, random)
    for (let i = 0; i < 60_000; i++) {
      if (i % 5000 === 0) resizeWorld(world, { width: 300 + random() * 1500, height: 300 + random() * 900 })
      stepWorld(world, i % 600 < 400 ? { x: random() * 1500, y: random() * 900 } : null, random)
      for (const { x, y, vx, vy } of world.atoms.list) {
        expect([x, y, vx, vy].every(Number.isFinite)).toBe(true)
        expect(Math.hypot(vx, vy)).toBeLessThan(200)
      }
    }
  })
})
