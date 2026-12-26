import { moleculeOf } from './molecules'
import type { Random } from './random'
import { buildDrawn, buildShape, type Shape } from './shape'

/**
 * Amino acids that swim in the water and join the chain: all of life's twenty that are made of C, H, N and O.
 * Each belongs to one of four families. The family decides the organelle, so it is what the rules count.
 * Source: discovering/02_STAGES.md → Amino acids.
 */
export const FAMILIES_OF_ACIDS = {
  glycine: ['glycine', 'asparticAcid', 'glutamicAcid', 'glutamine', 'proline'],
  alanine: ['alanine', 'lysine', 'arginine', 'histidine'],
  serine: ['serine', 'threonine', 'asparagine', 'tyrosine'],
  valine: ['valine', 'leucine', 'isoleucine', 'phenylalanine', 'tryptophan'],
} as const

/** The first one of a family gives it its name. */
export type AcidFamily = keyof typeof FAMILIES_OF_ACIDS
export type AcidName = (typeof FAMILIES_OF_ACIDS)[AcidFamily][number]

export const ACID_FAMILIES = ['glycine', 'alanine', 'serine', 'valine'] as const satisfies AcidFamily[]
export const ACIDS: readonly AcidName[] = ACID_FAMILIES.flatMap((family) => [...FAMILIES_OF_ACIDS[family]])

const families = new Map<AcidName, AcidFamily>(
  ACID_FAMILIES.flatMap((family) => FAMILIES_OF_ACIDS[family].map((name) => [name, family] as const)),
)
export const familyOfAcid = (name: AcidName): AcidFamily => families.get(name) ?? 'glycine'

/** Any amino acid of this family. */
export function acidFrom(family: AcidFamily, random: Random): AcidName {
  const all: readonly AcidName[] = FAMILIES_OF_ACIDS[family]
  return all[Math.floor(random() * all.length)] ?? family
}

export const anyFamily = (random: Random): AcidFamily =>
  ACID_FAMILIES[Math.floor(random() * ACID_FAMILIES.length)] ?? 'glycine'

/** All four families come equally often, however many members they have. */
export const anyAcid = (random: Random): AcidName => acidFrom(anyFamily(random), random)

/** The amino acids that the player can become, and their formulas in the table. */
const FORMULAS: Partial<Record<AcidName, string>> = {
  glycine: 'NH₂CH₂COOH',
  alanine: 'CH₃CHNH₂COOH',
  serine: 'HOCH₂CHNH₂COOH',
}

const END = 'CH(NH₂)-C(=O)-O-H'
/** The others are too big to be built atom by atom. */
const BONDS: Partial<Record<AcidName, string>> = {
  asparticAcid: `H-O-C(=O)-CH₂-${END}`,
  glutamicAcid: `H-O-C(=O)-CH₂-CH₂-${END}`,
  glutamine: `H₂N-C(=O)-CH₂-CH₂-${END}`,
  lysine: `H₂N-CH₂-CH₂-CH₂-CH₂-${END}`,
  arginine: `H₂N-C(=NH)-NH-CH₂-CH₂-CH₂-${END}`,
  threonine: `H₃C-CH(O-H)-${END}`,
  asparagine: `H₂N-C(=O)-CH₂-${END}`,
  valine: `H₃C-CH(CH₃)-${END}`,
  leucine: `H₃C-CH(CH₃)-CH₂-${END}`,
  isoleucine: `H₃C-CH₂-CH(CH₃)-${END}`,
}

/**
 * Those with a ring are drawn by hand: each heavy atom with its place, in lengths of a bond, then the bonds.
 * The hydrogens find their places by themselves.
 */
const HEAD = 'C 0 0, C 0.87 -0.5, O 0.87 -1.5, O 1.73 0, N -0.87 -0.5, C 0 1'
const HEAD_BONDS = '0-1 1=2 1-3 0-4 0-5'
const DRAWN: Partial<Record<AcidName, readonly [atoms: string, bonds: string]>> = {
  proline: [
    'C 0 0, C 0.95 -0.31, O 1.16 -1.29, O 1.69 0.36, N -0.95 -0.31, C -1.54 0.5, C -0.95 1.31, C 0 1',
    '0-1 1=2 1-3 0-4 4-5 5-6 6-7 7-0',
  ],
  phenylalanine: [
    `${HEAD}, C 0.87 1.5, C 1.73 1, C 2.6 1.5, C 2.6 2.5, C 1.73 3, C 0.87 2.5`,
    `${HEAD_BONDS} 5-6 6=7 7-8 8=9 9-10 10=11 11-6`,
  ],
  tyrosine: [
    `${HEAD}, C 0.87 1.5, C 1.73 1, C 2.6 1.5, C 2.6 2.5, C 1.73 3, C 0.87 2.5, O 3.47 3`,
    `${HEAD_BONDS} 5-6 6=7 7-8 8=9 9-10 10=11 11-6 9-12`,
  ],
  histidine: [
    `${HEAD}, C 0.87 1.5, N 1.78 1.09, C 2.45 1.84, N 1.95 2.7, C 0.97 2.5`,
    `${HEAD_BONDS} 5-6 6-7 7-8 8=9 9-10 10=6`,
  ],
  tryptophan: [
    `${HEAD}, C 0.87 1.5, C 1.78 1.09, N 2.45 1.84, C 1.95 2.7, C 0.97 2.5, C 0.22 3.16, C 0.43 4.14, C 1.38 4.45, C 2.12 3.78`,
    `${HEAD_BONDS} 5-6 6=7 7-8 8-9 9-10 10-6 10=11 11-12 12=13 13-14 14=9`,
  ],
}

const shapes = new Map<AcidName, Shape>()

export function shapeOfAcid(name: AcidName): Shape {
  const formula = FORMULAS[name]
  if (formula) return moleculeOf(formula).shape
  let shape = shapes.get(name)
  if (!shape) {
    const drawn = DRAWN[name]
    shape = drawn ? buildDrawn(...drawn) : buildShape(BONDS[name] ?? END)
    shapes.set(name, shape)
  }
  return shape
}

export const isAcidName = (value: unknown): value is AcidName => ACIDS.some((name) => name === value)

/** The amino acid with this formula, or null. */
export const acidOf = (formula: string): AcidName | null =>
  ACIDS.find((name) => FORMULAS[name] === formula) ?? null
