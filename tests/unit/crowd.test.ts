import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { createAtom } from '../../src/rules/atoms'
import { createTraveller, type Traveller } from '../../src/rules/far'
import type { Body } from '../../src/rules/motion'
import type { Organelle } from '../../src/rules/organelles'
import { become, distanceTo, fit } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createStranger } from '../../src/rules/strangers'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld } from '../../src/rules/world'

const chain: AcidName[] = Array.from({ length: 10 }, () => 'glycine')
const organelle: Organelle = { kind: 'mitochondrion', look: 0, chain }
const mate = { look: 0, organelles: [organelle] }

/** The player waits far away in a corner. */
function play(seed: number) {
  const random = createRandom(seed)
  const world = createWorld({ width: 1280, height: 800 }, random)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  become(world.player, 'NH₂CH₂COOH')
  Object.assign(world.player, { x: 100, y: 700, vx: 0, vy: 0, hasTried: true })
  const step = (): void => stepWorld(world, null, random)
  return { world, player: world.player, step }
}

function bring<T extends Traveller>(one: T, place: Partial<Body>): T {
  return Object.assign(one, { vx: 0, vy: 0, ...place })
}
const gap = (a: Body, b: Body): number => Math.hypot(a.x - b.x, a.y - b.y)

describe('other cells and organisms', () => {
  it('take in a part of the molecules that touch them, and push the others away', () => {
    let eaten = 0
    let pushed = 0
    for (let seed = 0; seed < 300; seed++) {
      const { world, step } = play(seed)
      const one = bring(createTraveller('organism', createRandom(4), 0), { x: 800, y: 300 })
      world.far = { travellers: [one], next: 1000 }
      const molecule = createWaterMolecule('CO₂', 10, 500, 300)
      Object.assign(molecule, { vx: 60, growIn: 1000 })
      world.molecules = [molecule]
      let nearest = 1000
      for (let i = 0; i < 60 * 8; i++) {
        step()
        if (world.molecules.includes(molecule) && !molecule.swallowed)
          nearest = Math.min(nearest, gap(molecule, one))
      }
      // Nobody swims through it.
      expect(nearest).toBeGreaterThan(one.radius * 0.4)
      if (world.molecules.includes(molecule)) {
        pushed += 1
        expect(molecule.vx).toBeLessThan(0)
      } else {
        eaten += 1
        // Another one is on its way.
        expect(world.molecules.some(({ away }) => away > 0)).toBe(true)
      }
    }
    expect(eaten + pushed).toBe(300)
    expect(eaten / 300).toBeGreaterThan(0.08)
    expect(eaten / 300).toBeLessThan(0.24)
  })

  it('leave nothing of an atom that went in', () => {
    let eaten = 0
    for (let seed = 0; seed < 60; seed++) {
      const { world, step } = play(seed)
      const cell = createStranger(0, [organelle], createRandom(1))
      Object.assign(cell, { away: 0, x: 800, y: 300, rest: 1000 })
      world.strangers = [cell]
      const atom = createAtom('O', 600, 300)
      atom.vx = 60
      world.atoms.list = [atom]
      for (let i = 0; i < 60 * 6; i++) step()
      if (!atom.swallowed) continue
      eaten += 1
      expect(world.atoms.list).not.toContain(atom)
    }
    expect(eaten).toBeGreaterThan(3)
    expect(eaten).toBeLessThan(25)
  })

  it('bounce off each other', () => {
    const { world, step } = play(1)
    const one = bring(createTraveller('organism', createRandom(4), 0), { x: 850, y: 300, vx: -30 })
    const cell = createStranger(0, [organelle], createRandom(1))
    Object.assign(cell, { away: 0, x: 500, y: 300, vx: 20, rest: 1000 })
    world.far = { travellers: [one], next: 1000 }
    world.strangers = [cell]
    for (let i = 0; i < 60 * 8; i++) step()
    // The organism took it in, or both flew apart.
    if (!world.strangers.includes(cell)) return
    expect(cell.vx).toBeLessThan(0)
    expect(one.vx).toBeGreaterThan(0)
  })

  it('never swim through a creature of some cells, also when they are smaller', () => {
    for (const kind of ['stranger', 'traveller'] as const) {
      const { world, player } = play(2)
      const random = createRandom(2)
      player.organelles = [organelle, organelle, organelle]
      player.cell = { look: 0, layout: 'brick', copy: 0, others: [mate, mate, mate] }
      fit(player)
      Object.assign(player, { x: 300, y: 400 })
      const cell = createStranger(0, [organelle], createRandom(1))
      const far = createTraveller('cells', createRandom(3), 0)
      const one: Body = kind === 'stranger' ? cell : far
      Object.assign(one, { x: 700, y: 400, vx: 0, vy: 0 })
      Object.assign(cell, { away: 0, rest: 1000 })
      world.strangers = kind === 'stranger' ? [cell] : []
      world.far = { travellers: kind === 'traveller' ? [far] : [], next: 1000 }
      let deepest = 1000
      for (let i = 0; i < 60 * 8; i++) {
        stepWorld(world, { x: 1000, y: 400 }, random)
        deepest = Math.min(deepest, distanceTo(player, one) - one.radius)
      }
      // They did touch: the other one moves away in the same step.
      expect(deepest).toBeLessThan(5)
      expect(deepest).toBeGreaterThan(-15)
    }
  })
})
