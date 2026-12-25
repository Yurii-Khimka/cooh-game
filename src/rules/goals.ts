import type { AtomKind } from './atoms'

/** The amino acids that can be built atom by atom. Source: discovering/10_MOLECULES.md. */
export const AMINO_ACIDS = {
  glycine: { C: 2, H: 5, N: 1, O: 2 },
  alanine: { C: 3, H: 7, N: 1, O: 2 },
  serine: { C: 3, H: 7, N: 1, O: 3 },
} as const satisfies Record<string, Record<AtomKind, number>>

export type AminoAcid = keyof typeof AMINO_ACIDS

export interface Goal {
  name: AminoAcid
  /** For each kind of atom: how many the entity has and how many the goal needs. */
  parts: { kind: AtomKind; have: number; need: number }[]
}

const ORDER: readonly AtomKind[] = ['C', 'H', 'N', 'O']

/** The amino acid with the fewest atoms left to find. */
export function nearestGoal(atoms: readonly AtomKind[]): Goal {
  const goals = (Object.keys(AMINO_ACIDS) as AminoAcid[]).map((name) => {
    const parts = ORDER.map((kind) => {
      const need = AMINO_ACIDS[name][kind]
      return { kind, need, have: Math.min(need, atoms.filter((atom) => atom === kind).length) }
    })
    return { name, parts, missing: parts.reduce((sum, { need, have }) => sum + need - have, 0) }
  })
  const { name, parts } = goals.reduce((best, goal) => (goal.missing < best.missing ? goal : best))
  return { name, parts }
}
