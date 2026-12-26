import { moleculeOf } from './molecules'
import { buildShape, type Shape } from './shape'

/** Amino acids that swim in the water and join the chain. Valine is too big to be built atom by atom. */
export const ACIDS = ['glycine', 'alanine', 'serine', 'valine'] as const
export type AcidName = (typeof ACIDS)[number]

/** The amino acids that the player can become, and their formulas in the table. */
const FORMULAS: Readonly<Record<Exclude<AcidName, 'valine'>, string>> = {
  glycine: 'NH₂CH₂COOH',
  alanine: 'CH₃CHNH₂COOH',
  serine: 'HOCH₂CHNH₂COOH',
}
const VALINE_BONDS = 'H₃C-CH(CH₃)-CH(NH₂)-C(=O)-O-H'

let valine: Shape | null = null

export function shapeOfAcid(name: AcidName): Shape {
  if (name !== 'valine') return moleculeOf(FORMULAS[name]).shape
  valine ??= buildShape(VALINE_BONDS)
  return valine
}

export const isAcidName = (value: unknown): value is AcidName => ACIDS.some((name) => name === value)

/** The amino acid with this formula, or null. */
export const acidOf = (formula: string): AcidName | null =>
  ACIDS.find((name) => name !== 'valine' && FORMULAS[name] === formula) ?? null
