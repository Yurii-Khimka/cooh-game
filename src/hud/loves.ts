import { mainKindOf } from '../rules/cell'
import { familyOfKind } from '../rules/organelles'
import { LOVED_ATOM, UNLOVED_ATOM } from '../rules/organism'
import { texts } from '../texts/en'

/** What the organism of this colour loves to eat. */
export function lovesOf(player: Parameters<typeof mainKindOf>[0]): string {
  const kind = mainKindOf(player)
  return texts.loves(
    texts.atoms[LOVED_ATOM[kind]],
    texts.aminoAcids[familyOfKind(kind)],
    texts.atoms[UNLOVED_ATOM[kind]],
  )
}
