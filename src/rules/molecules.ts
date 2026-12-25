import type { AtomKind } from './atoms'
import { AMINO_ACIDS } from './goals'
import { MOLECULE_TABLE } from './moleculeTable'
import { buildShape, type Shape } from './shape'

/** What the player is now: one atom, a molecule or an amino acid. */
export interface Molecule {
  formula: string
  name: string
  /** False for a fragment: a particle with a free bond. */
  stable: boolean
  atoms: readonly AtomKind[]
  shape: Shape
}

/** What happens when an atom joins: the result, and the atom that loses its place. */
export interface Reaction {
  result: string
  out: AtomKind | null
}

const known = new Map<string, Molecule>()

/** Finds a molecule by its formula. Its shape is built once. */
export function moleculeOf(formula: string): Molecule {
  let molecule = known.get(formula)
  if (!molecule) {
    const row = MOLECULE_TABLE[formula]
    if (!row) throw new Error(`No molecule ${formula}`)
    const shape = buildShape(row.bonds)
    const atoms = shape.atoms.map(({ kind }) => kind)
    molecule = { formula, name: row.name, stable: row.stable, atoms, shape }
    known.set(formula, molecule)
  }
  return molecule
}

export function reactionOf(molecule: Molecule, kind: AtomKind): Reaction | null {
  const found = MOLECULE_TABLE[molecule.formula]?.joins[kind]
  return found ? { result: found[0], out: found[1] } : null
}

const countsKey = (atoms: readonly AtomKind[]): string => [...atoms].sort().join('')
const byCounts = new Map<string, string>()

/** The molecule or fragment that is left without one atom, or null when there is no such one. */
export function withoutAtom(atoms: readonly AtomKind[], index: number): string | null {
  if (byCounts.size === 0) {
    for (const formula of Object.keys(MOLECULE_TABLE)) {
      byCounts.set(countsKey(moleculeOf(formula).atoms), formula)
    }
  }
  return byCounts.get(countsKey(atoms.filter((_, i) => i !== index))) ?? null
}

/** What is left when an atom is knocked out. Only real molecules may stay; null when there is no such way. */
export function knockOutPlan(molecule: Molecule, luck: number): { result: string; out: AtomKind } | null {
  const plans = molecule.atoms.flatMap((out, i) => {
    const result = withoutAtom(molecule.atoms, i)
    return result ? [{ result, out }] : []
  })
  return plans[Math.floor(luck * plans.length)] ?? null
}

/** Stable molecules of 3 to 5 atoms: these swim in the water, as in the prototype. */
export const SMALL_MOLECULES: readonly string[] = Object.keys(MOLECULE_TABLE).filter((formula) => {
  const { stable, atoms } = moleculeOf(formula)
  return stable && atoms.length >= 3 && atoms.length <= 5
})

export type Stage = 'atom' | 'molecule' | 'aminoAcid' | 'organelle'

export function stageOf({ name, atoms }: Molecule): Exclude<Stage, 'organelle'> {
  if (name in AMINO_ACIDS) return 'aminoAcid'
  return atoms.length > 1 ? 'molecule' : 'atom'
}
