import type { AtomKind } from './atoms'
import { BALANCE } from './balance'

const count = (atoms: readonly AtomKind[], kind: AtomKind): number =>
  atoms.reduce((sum, atom) => sum + (atom === kind ? 1 : 0), 0)

const growth = (atoms: readonly AtomKind[]): number => 1 + BALANCE.growthPerAtom * (atoms.length - 1)

/** Energy the entity gets by itself, per second. */
export function incomeOf(atoms: readonly AtomKind[]): number {
  return BALANCE.income.always + BALANCE.income.perOxygen * count(atoms, 'O')
}

/** What one more atom costs. */
export function priceOf(kind: AtomKind, atoms: readonly AtomKind[]): number {
  return Math.round(BALANCE.atomPrice[kind] * growth(atoms))
}

/** The most energy the entity can hold. */
export function storeOf(atoms: readonly AtomKind[]): number {
  const { timesDearestAtom, perCarbon } = BALANCE.store
  return Math.round(timesDearestAtom * BALANCE.atomPrice.C * growth(atoms) + perCarbon * count(atoms, 'C'))
}
