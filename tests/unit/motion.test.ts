import { describe, expect, it } from 'vitest'
import { stepPlayer, type Body } from '../../src/rules/motion'
import { createRandom } from '../../src/rules/random'
import { createWorld, FIRST_ATOMS, resizeWorld, stepWorld } from '../../src/rules/world'
import prototype from './fixtures/prototype-motion.json'

const water = { width: 1280, height: 800 }

describe('the player', () => {
  it('moves exactly like the prototype for 30 seconds', () => {
    // The same journey as in scripts/record-prototype.mjs.
    const body: Body = { x: 576, y: 400, fromX: 576, fromY: 400, vx: 30, vy: -20, radius: 28 }
    const seconds: number[][] = []
    for (let i = 0; i < 1800; i++) {
      const lead = i < 300 ? { x: 1000, y: 250 } : i >= 600 && i < 900 ? { x: 20, y: 790 } : null
      stepPlayer(body, lead, water, () => 0.75)
      if (i % 60 === 59) seconds.push([body.x, body.y, body.vx, body.vy])
    }
    expect(seconds).toHaveLength(prototype.length)
    seconds.flat().forEach((value, i) => expect(value).toBeCloseTo(prototype.flat()[i] ?? Number.NaN, 4))
  })

  it('never leaves the water, even when the window becomes small', () => {
    const random = createRandom(5)
    const world = createWorld(water, random)
    for (let i = 0; i < 20_000; i++) {
      if (i === 10_000) resizeWorld(world, { width: 500, height: 300 })
      const lead = random() < 0.5 ? { x: random() * 4000 - 1000, y: random() * 4000 - 1000 } : null
      stepWorld(world, lead, random)
      const { x, y, radius } = world.player
      expect(x >= radius && x <= world.size.width - radius).toBe(true)
      expect(y >= radius && y <= world.size.height - radius).toBe(true)
    }
  })

  it('keeps swimming when it drifts', () => {
    const random = createRandom(9)
    const world = createWorld(water, random)
    for (let i = 0; i < 60 * 120; i++) {
      stepWorld(world, null, random)
      if (i > 300) {
        const speed = Math.hypot(world.player.vx, world.player.vy)
        expect(speed).toBeGreaterThan(20)
        expect(speed).toBeLessThan(62)
      }
    }
  })
})

describe('the first atom', () => {
  it('is oxygen, carbon or hydrogen, about equally often', () => {
    const random = createRandom(1)
    const count: Record<string, number> = {}
    for (let i = 0; i < 6000; i++) {
      const [atom = '-'] = createWorld(water, random).player.molecule.atoms
      count[atom] = (count[atom] ?? 0) + 1
    }
    expect(Object.keys(count).sort()).toEqual([...FIRST_ATOMS].sort())
    for (const n of Object.values(count)) expect(Math.abs(n - 2000)).toBeLessThan(200)
  })
})
