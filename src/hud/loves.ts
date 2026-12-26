import { ACIDS } from '../rules/acids'
import { mainKindOf } from '../rules/cell'
import { ORGANELLE_OF } from '../rules/organelles'
import { LOVED_ATOM } from '../rules/organism'
import type { Player } from '../rules/player'
import { texts } from '../texts/en'

/** What the organism of this colour loves to eat. */
export function lovesOf(player: Player): string {
  const kind = mainKindOf(player)
  const acid = ACIDS.find((name) => ORGANELLE_OF[name] === kind) ?? 'glycine'
  return texts.loves(texts.atoms[LOVED_ATOM[kind]], texts.aminoAcids[acid])
}
