import type { AtomKind } from './atoms'
import { BALANCE, JOINING } from './balance'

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

/** The chance that a try holds. */
export function chanceOf(energy: number, price: number, atoms: readonly AtomKind[]): number {
  const { enoughEnergy, chance } = JOINING
  const r = energy / price
  if (r < enoughEnergy) return Math.max(chance.least, (chance.hopeless * r) / enoughEnergy)
  const base =
    r < 1
      ? chance.atEnough + ((r - enoughEnergy) / (1 - enoughEnergy)) * (chance.atFullPrice - chance.atEnough)
      : chance.atFullPrice + Math.min(chance.mostExtra, (r - 1) * chance.perExtra)
  const bonus = Math.min(chance.mostFromHydrogen, chance.perHydrogen * count(atoms, 'H'))
  return Math.min(chance.most, base + bonus)
}

/** The most energy the entity can hold. */
export function storeOf(atoms: readonly AtomKind[]): number {
  const { timesDearestAtom, perCarbon } = BALANCE.store
  return Math.round(timesDearestAtom * BALANCE.atomPrice.C * growth(atoms) + perCarbon * count(atoms, 'C'))
}
