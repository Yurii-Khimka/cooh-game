import type { Atom } from '../rules/atoms'
import { JOINING, MEETING } from '../rules/balance'
import { forecast } from '../rules/joining'
import { stageOf } from '../rules/molecules'
import type { Size } from '../rules/motion'
import type { Player } from '../rules/player'
import { enoughFor, forecastAcid, type Acid } from '../rules/waterAcids'
import { canAbsorb, powerOf, type WaterMolecule } from '../rules/waterMolecules'
import { texts } from '../texts/en'
import { theme } from '../view/theme'
import { element, setText } from './dom'

interface Point {
  x: number
  y: number
}

const GAP = 18
/** The hint at the bottom stays free. */
const HINT_ROOM = 72
/** The card is never wider or higher than this; the same as in style.css. */
const CARD: Size = { width: 260, height: 150 }

/** A small card about the thing under the cursor. */
export class PointCard {
  private readonly name = element('b')
  private readonly gives = element('span')
  private readonly result = element('span')
  private readonly chance = element('em')
  private readonly note = element('small')
  private readonly node = element(
    'div',
    'point-card glass',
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

  showAcid({ name }: Acid, player: Player, cursor: Point, screen: Size): void {
    const words = texts.card.acid
    const plan = forecastAcid(player)
    setText(this.name, `${words.title} · ${texts.aminoAcids[name]}`)
    this.name.style.color = theme.acids[name]
    setText(this.gives, words.gives)
    const reason = player.chain.length === 0 ? words.notYet : words.full
    setText(this.result, plan ? texts.acidPlan(plan.price) : reason)
    setText(this.chance, plan ? texts.chance(plan.chance) : '')
    const poor = plan && !plan.isEnough
    setText(this.note, !plan ? '' : poor ? texts.acidPoor(enoughFor(plan.price)) : texts.card.halfBack)
    this.place(cursor, screen)
  }

  showMolecule(one: WaterMolecule, player: Player, cursor: Point, screen: Size): void {
    const words = texts.card.molecule
    const { name, formula } = one.molecule
    setText(this.name, `${name} · ${formula}`)
    this.name.style.color = theme.meeting.colour
    setText(this.gives, words.power(one.energy, Math.floor(powerOf(player))))
    const isFull = player.chain.length > 0
    const absorbs = !isFull && canAbsorb(player, one)
    setText(this.result, isFull ? words.full : words.meeting)
    setText(this.chance, absorbs ? texts.chance(MEETING.absorb.chance) : '')
    setText(this.note, absorbs ? words.absorb : '')
    this.place(cursor, screen)
  }

  showAtom(atom: Atom, player: Player, cursor: Point, screen: Size): void {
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
    this.place(cursor, screen)
  }

  private place(cursor: Point, screen: Size): void {
    this.node.hidden = false
    const x = cursor.x + GAP + CARD.width > screen.width ? cursor.x - GAP - CARD.width : cursor.x + GAP
    const y = Math.min(cursor.y + GAP, screen.height - CARD.height - HINT_ROOM)
    this.node.style.transform = `translate(${Math.max(8, x)}px, ${Math.max(8, y)}px)`
  }
}

function noteFor(atom: Atom, player: Player, price: number): string {
  const { inPair, first, hopeless, halfBack } = texts.card
  if (atom.pair || atom.held) return inPair
  if (!player.hasTried) return first
  return player.energy < price * JOINING.enoughEnergy ? hopeless : halfBack
}
