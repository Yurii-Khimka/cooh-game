import { describe, expect, it } from 'vitest'
import { FAR, GUEST } from '../../src/rules/balance'
import { farEdge } from '../../src/rules/crowd'
import { createTraveller, rivalOf } from '../../src/rules/far'
import { mainKinds } from '../../src/rules/organism'
import { become } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createWorld, stepWorld } from '../../src/rules/world'

describe('two other organisms', () => {
  it('come together, hold each other, and one of them stays', () => {
    let strongerWon = 0
    const all = 40
    for (let seed = 0; seed < all; seed++) {
      const random = createRandom(seed)
      const world = createWorld({ width: 1280, height: 800 }, random)
      world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
      become(world.player, 'H₂O')
      const one = createTraveller('organism', random, 0)
      const two = rivalOf(one, random)
      Object.assign(one, { x: 400, y: 300, vx: 20, force: 1.2 })
      Object.assign(two, { x: 850, y: 350, vx: -20, force: 0.4 })
      world.far = { travellers: [one, two], next: 1000 }
      let [held, deepest] = [0, 0]
      let first = null
      for (let i = 0; i < 60 * 40; i++) {
        Object.assign(world.player, { x: 60, y: 740, vx: 0, vy: 0 })
        stepWorld(world, { x: 60, y: 740 }, random)
        if (one.duel) held += 1 / 60
        const angle = Math.atan2(two.y - one.y, two.x - one.x)
        const edges = farEdge(one)(angle) + farEdge(two)(angle + Math.PI)
        deepest = Math.max(deepest, edges - Math.hypot(two.x - one.x, two.y - one.y))
        if (!first && world.far.travellers.length === 1) [first = null] = world.far.travellers
      }
      expect(held).toBeGreaterThan(GUEST.holds.from - 0.1)
      expect(held).toBeLessThan(GUEST.holds.to + 0.1)
      expect(deepest).toBeLessThan(6)
      if (first === one) strongerWon += 1
      // The winner is still here.
      expect(first?.stays).toBeGreaterThan(0)
      expect(first?.stays).toBeLessThan(FAR.duel.stays.to)
    }
    expect(strongerWon / all).toBeGreaterThan(0.7)
  })

  it('have different colours', () => {
    const random = createRandom(1)
    const colour = ({ kind }: ReturnType<typeof rivalOf>) =>
      kind.type === 'organism' ? mainKinds(kind.organelles)[0] : null
    for (let i = 0; i < 30; i++) {
      const one = createTraveller('organism', random, 0)
      expect(colour(rivalOf(one, random))).not.toBe(colour(one))
    }
  })
})
