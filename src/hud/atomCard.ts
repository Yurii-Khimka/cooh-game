import type { Atom } from '../rules/atoms'
import { JOINING } from '../rules/balance'
import { forecast } from '../rules/joining'
import { stageOf } from '../rules/molecules'
import type { Size } from '../rules/motion'
import type { Player } from '../rules/player'
import { texts } from '../texts/en'
import { theme } from '../view/theme'
import { element, setText } from './dom'

const GAP = 18
/** The card is never wider or higher than this; the same as in style.css. */
const CARD: Size = { width: 260, height: 150 }

/** A small card about the atom under the cursor. */
export class AtomCard {
  private readonly name = element('b')
  private readonly gives = element('span')
  private readonly result = element('span')
  private readonly chance = element('em')
  private readonly note = element('small')
  private readonly node = element(
    'div',
    'atom-card glass',
    this.name,
    this.gives,
    this.result,
    this.chance,
    this.note,
  )

  constructor(parent: HTMLElement) {
    this.node.hidden = true
    parent.append(this.node)
  }

  hide(): void {
    if (!this.node.hidden) this.node.hidden = true
  }

  show(atom: Atom, player: Player, cursor: { x: number; y: number }, screen: Size): void {
    const plan = forecast(player, atom.kind)
    const words = texts.card
    setText(this.name, `${texts.atoms[atom.kind]} · ${atom.kind}`)
    this.name.style.color = theme.atoms[atom.kind]
    setText(this.gives, words.gives[atom.kind])
    if (plan) {
      const { chance, price, reaction } = plan
      setText(
        this.result,
        reaction.out
          ? texts.placePlan(atom.kind, reaction.out, price)
          : texts.joinPlan(player.molecule.formula, reaction.result, price),
      )
      setText(this.chance, texts.chance(chance))
      setText(this.note, noteFor(atom, player, price))
    } else {
      setText(this.result, stageOf(player.molecule) === 'aminoAcid' ? texts.full : texts.noPlace(atom.kind))
      setText(this.chance, '')
      setText(this.note, '')
    }
    this.node.hidden = false
    const x = cursor.x + GAP + CARD.width > screen.width ? cursor.x - GAP - CARD.width : cursor.x + GAP
    const y = Math.min(cursor.y + GAP, screen.height - CARD.height)
    this.node.style.transform = `translate(${Math.max(8, x)}px, ${Math.max(8, y)}px)`
  }
}

function noteFor(atom: Atom, player: Player, price: number): string {
  const { inPair, first, hopeless, halfBack } = texts.card
  if (atom.pair || atom.held) return inPair
  if (!player.hasTried) return first
  return player.energy < price * JOINING.enoughEnergy ? hopeless : halfBack
}
