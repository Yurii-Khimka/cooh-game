import { mainKinds } from '../rules/organism'
import type { Organelle } from '../rules/organelles'
import { theme } from './theme'

export type Colours = readonly [main: string, second: string]

/** The colour of a creature says what it is made of: its most common kind of organelle. The second colour is a deeper one. */
export function coloursOf(organelles: readonly Organelle[]): Colours {
  const [first = 'mitochondrion'] = mainKinds(organelles)
  const { kinds, deepKinds } = theme.organelle
  return [kinds[first], deepKinds[first]]
}
