import { ACIDS, type AcidName } from './acids'
import { CHAIN, ORGANELLE, SPACE, STRANGER } from './balance'
import { randomLook } from './cell'
import { MOLECULE_TABLE } from './moleculeTable'
import { moleculeOf, stageOf } from './molecules'
import { createOrganelle, type Organelle } from './organelles'
import { between, type Random } from './random'
import { levelOf } from './space'
import { createPrey, createStranger } from './strangers'
import { createVisitor, type Brings } from './visitors'
import { distantAcid } from './waterAcids'
import { createWaterMolecule } from './waterMolecules'
import type { World } from './world'

/** Seconds: everything swims in soon, but not at the same moment. A cell gives the player time to look around. */
const ARRIVES = {
  acid: { from: 1, to: 14 },
  protein: { from: 3, to: 18 },
  organelle: { from: 6, to: 24 },
  molecule: { from: 2, to: 24 },
  cell: { from: 14, to: 24 },
} as const
/** Atoms in a molecule that has already grown a little. */
const GROWN = { from: 3, to: 7 }

const times = <T>(count: number, make: () => T): T[] => Array.from({ length: count }, make)

/**
 * The water of a creature that came through the secret door: everything that would have formed around it.
 * Source: discovering/03_MECHANICS.md → The secret door.
 */
export function fillWater(world: World, random: Random): void {
  const { player } = world
  const level = levelOf(player)
  world.space = { level }
  const pick = <T>(all: readonly T[]): T | undefined => all[Math.floor(random() * all.length)]
  const randomChain = (length: number): AcidName[] => times(length, () => pick(ACIDS) ?? 'glycine')
  const randomOrganelle = (): Organelle => createOrganelle(randomChain(CHAIN.length), random)

  const formulas = Object.keys(MOLECULE_TABLE).filter((formula) => {
    const molecule = moleculeOf(formula)
    const { length } = molecule.atoms
    return molecule.stable && stageOf(molecule) === 'molecule' && length >= GROWN.from && length <= GROWN.to
  })
  world.molecules = times(level >= 1 ? SPACE.molecule.most / 2 : 0, () => {
    const one = createWaterMolecule(pick(formulas) ?? 'H₂O', between(SPACE.molecule.energy, random), 0, 0)
    return Object.assign(one, {
      away: between(ARRIVES.molecule, random),
      growIn: between(SPACE.molecule.step, random),
    })
  })
  world.acids = randomChain(level >= 2 ? SPACE.acid.most : 0).map((name) =>
    Object.assign(distantAcid(name, random), {
      away: between(ARRIVES.acid, random),
      growIn: between(SPACE.protein.step, random),
    }),
  )
  const visitors: Brings[] = [
    ...times(level >= 3 ? SPACE.protein.most : 0, () => {
      const length = between({ from: 2, to: CHAIN.length - 1 }, random)
      return { type: 'protein', chain: randomChain(Math.floor(length)) } as const
    }),
    ...times(
      level >= 4 ? SPACE.organelle.most : 0,
      () => ({ type: 'organelle', organelle: randomOrganelle() }) as const,
    ),
  ]
  world.visitors = visitors.map((brings) =>
    Object.assign(createVisitor(brings, 0, 0), {
      away: between(ARRIVES[brings.type], random),
      growIn: between(SPACE.protein.step, random),
    }),
  )
  world.strangers = times(level >= 5 ? STRANGER.most : 0, () => {
    const one = player.organism
      ? createPrey(player, random)
      : createStranger(randomLook(random), times(ORGANELLE.most, randomOrganelle), random)
    return Object.assign(one, { away: between(ARRIVES.cell, random) })
  })
}
