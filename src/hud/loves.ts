import { mainKindOf } from '../rules/cell'
import { familyOfKind } from '../rules/organelles'
import { lovedAtom, unlovedAtom } from '../rules/organism'
import { texts } from '../texts/en'

/** What the organism of this colour loves to eat. */
export function lovesOf(player: Parameters<typeof mainKindOf>[0]): string {
  const kind = mainKindOf(player)
  const [loved, unloved, family] = [lovedAtom(kind), unlovedAtom(kind), familyOfKind(kind)]
  if (!loved || !unloved || !family) return texts.lovesAll
  return texts.loves(texts.atoms[loved], texts.aminoAcids[family], texts.atoms[unloved])
}
