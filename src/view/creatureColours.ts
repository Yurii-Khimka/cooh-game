import { mainKinds } from '../rules/organism'
import type { Organelle } from '../rules/organelles'
import { theme } from './theme'

export type Colours = readonly [main: string, second: string]

/** The colour of a creature says what it is made of: its two most common kinds of organelles. */
export function coloursOf(organelles: readonly Organelle[]): Colours {
  const [first = 'mitochondrion', next] = mainKinds(organelles)
  const { kinds, deepKinds } = theme.organelle
  return [kinds[first], next ? kinds[next] : deepKinds[first]]
}
