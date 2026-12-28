import { describe, expect, it } from 'vitest'
import { createAtom } from '../../src/rules/atoms'
import type { Body } from '../../src/rules/motion'
import { become } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createVisitor } from '../../src/rules/visitors'
import { createAcid } from '../../src/rules/waterAcids'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

/** The player waits far away in a corner, and nothing wants to grow. */
function play(): { world: World; run: (seconds: number, look?: () => void) => void } {
  const random = createRandom(5)
  const world = createWorld({ width: 1280, height: 800 }, random)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  become(world.player, 'H₂O')
  Object.assign(world.player, { x: 60, y: 740, vx: 0, vy: 0, hasTried: true })
  const run = (seconds: number, look?: () => void): void => {
    for (let i = 0; i < seconds * 60; i++) {
      Object.assign(world.player, { x: 60, y: 740, vx: 0, vy: 0 })
      stepWorld(world, { x: 60, y: 740 }, random)
      look?.()
    }
  }
  return { world, run }
}
const sleeping = <T extends Body>(one: T, x: number, vx: number): T =>
  Object.assign(one, { x, y: 300, vx, vy: 0, growIn: 1000 })
const gap = (a: Body, b: Body): number => Math.hypot(a.x - b.x, a.y - b.y) - a.radius - b.radius

describe('things in the water', () => {
  it('hit each other and fly apart', () => {
    const makes = {
      acid: () => {
        const one = sleeping(createAcid('serine', 0, 0), 700, 0)
        return { one, put: (world: World) => (world.acids = [one]) }
      },
      organelle: () => {
        const chain = Array.from({ length: 10 }, () => 'glycine' as const)
        const organelle = { kind: 'mitochondrion', look: 0, chain } as const
        const one = sleeping(createVisitor({ type: 'organelle', organelle }, 0, 0), 700, 0)
        return { one, put: (world: World) => (world.visitors = [one]) }
      },
      molecule: () => {
        const one = sleeping(createWaterMolecule('CO₂', 10, 0, 0), 700, 0)
        return { one, put: (world: World) => (world.molecules = [one]) }
      },
    }
    for (const make of Object.values(makes)) {
      const { world, run } = play()
      const { one, put } = make()
      put(world)
      const molecule = sleeping(createWaterMolecule('H₂O', 10, 0, 0), 450, 30)
      world.molecules = [...world.molecules, molecule]
      let least = 1000
      run(8, () => (least = Math.min(least, gap(one, molecule))))
      expect(least).toBeLessThan(0)
      expect(least).toBeGreaterThan(-8)
      expect(molecule.vx).toBeLessThan(0)
      expect(one.vx).toBeGreaterThan(0)
    }
  })

  it('a molecule never swims into a protein', () => {
    const { world, run } = play()
    const chain = Array.from({ length: 8 }, () => 'serine' as const)
    const protein = sleeping(createVisitor({ type: 'protein', chain }, 0, 0), 700, 0)
    const molecule = sleeping(createWaterMolecule('CO₂', 10, 0, 0), 400, 30)
    Object.assign(world, { visitors: [protein], molecules: [molecule] })
    let nearest = 1000
    run(12, () => (nearest = Math.min(nearest, Math.hypot(protein.x - molecule.x, protein.y - molecule.y))))
    expect(nearest).toBeGreaterThan(protein.radius * 0.6)
    expect(molecule.vx).toBeLessThan(0)
    // It takes only amino acids.
    expect(protein.brings).toMatchObject({ type: 'protein', chain })
  })

  it('a single atom bounces off an amino acid, and the bigger one hardly moves', () => {
    const { world, run } = play()
    const acid = sleeping(createAcid('serine', 0, 0), 700, 0)
    const atom = sleeping(createAtom('O', 0, 0), 560, 40)
    world.acids = [acid]
    world.atoms.list = [atom]
    run(4)
    expect(atom.vx).toBeLessThan(0)
    expect(Math.abs(acid.vx)).toBeLessThan(Math.abs(atom.vx))
  })
})
