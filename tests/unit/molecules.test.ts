import { describe, expect, it } from 'vitest'
import { moleculeOf, reactionOf, stageOf } from '../../src/rules/molecules'
import { MOLECULE_TABLE } from '../../src/rules/moleculeTable'
import { readBonds } from '../../src/rules/shape'
import { FIRST_ATOMS } from '../../src/rules/world'

const all = Object.keys(MOLECULE_TABLE).map(moleculeOf)
const digits = '₀₁₂₃₄₅₆₇₈₉'

function countFormula(formula: string): Record<string, number> {
  const counts: Record<string, number> = {}
  // (CHO)₂ is the only formula with a bracket.
  const flat = formula.replace(/\((.+)\)₂/, '$1$1')
  for (const [, kind = '', amount = ''] of flat.matchAll(/([CHNO])([₀-₉]?)/g)) {
    counts[kind] = (counts[kind] ?? 0) + (amount ? digits.indexOf(amount) : 1)
  }
  return counts
}

describe('the molecule table', () => {
  // `npm run check` also compares the table with 10_MOLECULES.md.
  it('has every entry', () => {
    expect(all).toHaveLength(105)
  })

  it('has bond pictures with the same atoms as the formulas', () => {
    for (const { formula, atoms } of all) {
      const counts: Record<string, number> = {}
      for (const kind of atoms) counts[kind] = (counts[kind] ?? 0) + 1
      expect(counts, formula).toEqual(countFormula(formula))
    }
  })

  it('leads to an amino acid from every entry', () => {
    const reachesGoal = new Set(all.filter((m) => stageOf(m) === 'aminoAcid').map((m) => m.formula))
    expect(reachesGoal.size).toBe(3)
    for (let before = 0; before !== reachesGoal.size;) {
      before = reachesGoal.size
      for (const molecule of all) {
        const results = (['C', 'H', 'N', 'O'] as const).map((kind) => reactionOf(molecule, kind)?.result)
        if (results.some((result) => result && reachesGoal.has(result))) reachesGoal.add(molecule.formula)
      }
    }
    expect(reachesGoal.size).toBe(105)
    for (const kind of FIRST_ATOMS) expect(reachesGoal.has(kind)).toBe(true)
  })
})

describe('the shape of a molecule', () => {
  it('reads bond formulas', () => {
    const { kinds, bonds } = readBonds('H₃C-C(=O)-O-H')
    expect(kinds.join('')).toBe('CHHHCOOH')
    expect(bonds.filter(({ order }) => order === 2)).toEqual([{ from: 4, to: 5, order: 2 }])
    expect(bonds).toHaveLength(7)
  })

  it('has no atoms on top of each other and equal bonds', () => {
    for (const { formula, shape } of all) {
      expect(shape.bonds).toHaveLength(shape.atoms.length - 1)
      shape.atoms.forEach((a, i) => {
        shape.atoms.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.x - b.x, a.y - b.y), formula).toBeGreaterThan(a.radius + b.radius - 2)
        })
      })
      for (const { from, to } of shape.bonds) {
        const [a, b] = [shape.atoms[from], shape.atoms[to]]
        if (a && b) expect(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 43), formula).toBeLessThan(5)
      }
    }
  })

  it('stays small enough for the screen', () => {
    expect(Math.max(...all.map(({ shape }) => shape.reach))).toBeLessThan(170)
  })
})
