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

export type Stage = 'atom' | 'molecule' | 'aminoAcid'

export function stageOf({ name, atoms }: Molecule): Stage {
  if (name in AMINO_ACIDS) return 'aminoAcid'
  return atoms.length > 1 ? 'molecule' : 'atom'
}
