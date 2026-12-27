import { describe, expect, it } from 'vitest'
import { createAtom } from '../../src/rules/atoms'
import { CALM, JOINING } from '../../src/rules/balance'
import { priceOf } from '../../src/rules/energy'
import { MOLECULE_TABLE } from '../../src/rules/moleculeTable'
import { moleculeOf } from '../../src/rules/molecules'
import { fitsCalmly } from '../../src/rules/calm'
import { become, extendChain, isAminoAcid, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { saveOf } from '../../src/rules/save'
import { createAcid } from '../../src/rules/waterAcids'
import { createWorld, stepWorld } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

function rest(formula: string, seed: number) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, formula)
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, hasTried: true })
  player.energy = storeFor(player)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, random }
}

describe('a player who does nothing', () => {
  it('still becomes an amino acid', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const random = createRandom(seed)
      const world = createWorld(water, random)
      let steps = 0
      while (!isAminoAcid(world.player) && steps < 20 * 3600 * 60) {
        stepWorld(world, null, random)
        world.news.length = 0
        steps += 1
      }
      expect(isAminoAcid(world.player)).toBe(true)
    }
  }, 60_000)

  it('can always go on: some atom fits every molecule on the way', () => {
    for (const [formula, { joins }] of Object.entries(MOLECULE_TABLE)) {
      if (Object.keys(joins).length === 0) continue
      const player = { molecule: moleculeOf(formula) } as Parameters<typeof fitsCalmly>[0]
      expect((['H', 'O', 'C', 'N'] as const).some((kind) => fitsCalmly(player, kind))).toBe(true)
    }
  })

  it('pays for an atom like in a try, and gets a part back if it does not hold', () => {
    let stayed = 0
    let came = 0
    for (let seed = 0; seed < 300; seed++) {
      const { world, player, random } = rest('OH', seed)
      const before = player.energy
      const price = priceOf('H', player.molecule.atoms)
      world.atoms.list = [Object.assign(createAtom('H', 640 + player.radius + 10, 400), { luck: 1 })]
      stepWorld(world, null, random)
      if (!player.latched[0]?.calmTry) continue
      came += 1
      expect(player.energy).toBeCloseTo(before - price, 0)
      // A closed game gives it back.
      expect(saveOf(world, 0).energy).toBeCloseTo(before, 0)
      for (let i = 0; i < 6.1 * 60; i++) stepWorld(world, null, random)
      if (player.molecule.formula === 'H₂O') stayed += 1
      else expect(player.energy).toBeGreaterThan(before - price * (1 - JOINING.returned.from) - 1)
      expect(player.calmRest).toBeGreaterThan(CALM.rest.from - 10)
    }
    expect(came).toBeGreaterThan(80)
    // 25% of the normal chance.
    expect(stayed / came).toBeGreaterThan(0.06)
    expect(stayed / came).toBeLessThan(0.23)
  })

  it('draws amino acids into the chain', () => {
    let joined = 0
    for (let seed = 0; seed < 200; seed++) {
      const { world, player, random } = rest('NH₂CH₂COOH', seed)
      extendChain(player, 'serine')
      player.energy = storeFor(player)
      world.acids = [createAcid('valine', 640 + player.radius + 90, 400)]
      for (let i = 0; i < 15 * 60; i++) stepWorld(world, null, random)
      if (player.chain.length === 3) joined += 1
    }
    expect(joined / 200).toBeGreaterThan(0.05)
    expect(joined / 200).toBeLessThan(0.25)
  })

  it('keeps the energy while the player steers or has only just stopped', () => {
    const { world, player, random } = rest('OH', 1)
    stepWorld(world, { x: 640, y: 400 }, random)
    world.atoms.list = [createAtom('H', 640 + player.radius + 90, 400)]
    for (let i = 0; i < (CALM.afterSteering - 1) * 60; i++) stepWorld(world, null, random)
    expect(player.latched.every(({ calmTry }) => calmTry === null)).toBe(true)
    expect(player.energy).toBeGreaterThan(storeFor(player) - 1)
  })
})
