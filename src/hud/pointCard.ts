import { pullsOf, WAYS } from '../rules/evolution'
import { forecastPrey, organellesOf, type PreyPlan } from '../rules/prey'
import type { Stranger } from '../rules/strangers'
import type { Atom, AtomKind } from '../rules/atoms'
import { forecastGrazing } from '../rules/grazing'
import { GUEST, JOINING, MEETING, ORGANELLE, ORGANISM } from '../rules/balance'
import { chanceAgainst, rivalPower, stakesOf, type Guest } from '../rules/guests'
import { forecast } from '../rules/joining'
import { stageOf } from '../rules/molecules'
import type { Size } from '../rules/motion'
import { familyOfKind, kindOfAcid, type Organelle } from '../rules/organelles'
import { helped, isAminoAcid, type Player } from '../rules/player'
import { enoughFor, forecastAcid, type Acid } from '../rules/waterAcids'
import { canAbsorb, energyOf, powerOf, type WaterMolecule } from '../rules/waterMolecules'
import type { Traveller } from '../rules/far'
import { forecastVisitor, takenFrom, type Visitor } from '../rules/visitors'
import { asAcids } from './hud'
import { forecastFood, isUnloved, rejectedBy, takenBy, wayOfColour, type Food } from '../rules/cell'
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

/** What a fight can give and take, or how much energy it needs. */
export function stakes(player: Player): string {
  const { gives, takes, isEnough } = stakesOf(player)
  return isEnough ? texts.guest.stakes(gives, takes) : texts.guest.tooWeak(GUEST.fight.needs)
}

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

  /** Everything in the space is food for a cell. */
  showFood(food: Food, name: string, player: Player, cursor: Point, screen: Size): void {
    const plan = forecastFood(player, food)
    const { full, loved, own, notUsed, out, unloved } = texts.card.food
    const rejected = rejectedBy(player, food)
    const body = player.organism ? 'organism' : 'cell'
    setText(this.name, name)
    this.name.style.color = theme.joy.gold
    setText(
      this.gives,
      !plan
        ? rejected.length > 0
          ? notUsed(body)
          : full
        : player.organism
          ? texts.fedPlan(plan.energy, plan.price)
          : texts.foodPlan(asAcids(plan.material), plan.price),
    )
    setText(
      this.result,
      isUnloved(player, food)
        ? unloved(player.unlovedRow, ORGANISM.unwell.after)
        : plan?.isOwn
          ? player.organism
            ? loved
            : own
          : '',
    )
    setText(this.chance, plan ? texts.chance(plan.chance) : '')
    const thrown = rejected.length > 0 ? out(countAtoms(rejected)) : ''
    const how = player.organism
      ? [feedsOf(takenBy(player, food)), thrown].filter(Boolean).join(' · ')
      : thrown || texts.card.food.how
    setText(this.note, !plan ? '' : plan.isEnough ? how : texts.foodPoor(plan.price))
    this.place(cursor, screen)
  }

  showStranger(cursor: Point, screen: Size): void {
    const { note, takes } = texts.card.stranger
    setText(this.name, texts.stranger)
    this.name.style.color = theme.meeting.colour
    setText(this.gives, takes)
    setText(this.result, '')
    setText(this.chance, '')
    setText(this.note, note)
    this.place(cursor, screen)
  }

  /** Someone on a long way through the big world. */
  showTraveller(traveller: Traveller, player: Player, cursor: Point, screen: Size): void {
    const { kind } = traveller
    const { names, note } = texts.traveller
    const count = kind.type === 'cells' ? 1 + kind.cell.others.length : 1
    setText(this.name, count > 1 ? texts.traveller.cells(count) : names[kind.type])
    this.name.style.color = theme.meeting.colour
    for (const line of [this.gives, this.result, this.chance]) setText(line, '')
    const isDanger = kind.type === 'organism' && player.cell && !player.organism
    const power = rivalPower(traveller, player)
    if (power !== null) {
      setText(this.gives, texts.guest.strength(chanceAgainst({ power }, player)))
      setText(this.result, stakes(player))
      setText(this.chance, winOver(traveller))
    }
    const { fights } = texts.traveller
    const words = power !== null ? texts.guest.rival : isDanger ? texts.card.stranger.takes : note
    setText(this.note, traveller.duel ? fights : words)
    this.place(cursor, screen)
  }

  /** Another organism that wants the light. */
  showGuest(guest: Guest, player: Player, cursor: Point, screen: Size): void {
    const { name, own, strength, peace, takesLight } = texts.guest
    setText(this.name, guest.isOwn ? own : name)
    this.name.style.color = guest.isOwn ? theme.joy.gold : theme.meeting.colour
    setText(this.gives, guest.isOwn ? peace : strength(chanceAgainst(guest, player)))
    setText(this.result, guest.isOwn ? (guest.mood === 'stays' ? takesLight : '') : stakes(player))
    setText(this.chance, guest.isOwn ? '' : winOver(guest))
    setText(this.note, guestNote(guest))
    this.place(cursor, screen)
  }

  /** A cell that swims away from an organism. */
  showPrey(prey: Stranger | Traveller, player: Player, cursor: Point, screen: Size): void {
    const plan = forecastPrey(player, prey)
    if (!plan) return this.hide()
    const { names, pullsTo } = texts.evolution
    const { gives, takes, flees, group } = texts.prey
    setText(this.name, preyTitle(plan))
    this.name.style.color = plan.isGood ? theme.joy.gold : theme.meeting.colour
    setText(this.gives, (plan.isGood ? gives : takes)(plan.cells))
    const way = wayOfColour(organellesOf(prey))
    setText(this.result, way ? pullsTo(names[way]) : '')
    setText(this.chance, texts.chance(plan.chance))
    setText(this.note, plan.cells > 1 ? group : flees)
    this.place(cursor, screen)
  }

  showAcid({ name, luck }: Acid, player: Player, cursor: Point, screen: Size): void {
    const words = texts.card.acid
    const plan = forecastAcid(player, luck)
    setText(this.name, `${words.title} · ${texts.aminoAcids[name]}`)
    this.name.style.color = theme.acids[name]
    setText(this.gives, words.gives(texts.organelles[kindOfAcid(name)].name.toLowerCase()))
    const isDone = player.organelles.length >= ORGANELLE.most
    const reason = isDone ? words.done : isAminoAcid(player) ? words.full : words.notYet
    setText(this.result, plan ? texts.acidPlan(plan.price) : reason)
    setText(this.chance, plan ? texts.chance(plan.chance) : '')
    const poor = plan && !plan.isEnough
    setText(this.note, !plan ? '' : poor ? texts.acidPoor(enoughFor(plan.price)) : texts.card.halfBack)
    this.place(cursor, screen)
  }

  showOrganelle({ kind }: Organelle, cursor: Point, screen: Size): void {
    const words = texts.card.organelle
    const { name, gives } = texts.organelles[kind]
    setText(this.name, name)
    this.name.style.color = theme.organelle.kinds[kind]
    setText(this.gives, words.always)
    setText(this.result, gives)
    setText(this.chance, '')
    const family = familyOfKind(kind)
    setText(this.note, family ? words.from(texts.aminoAcids[family]) : words.green)
    this.place(cursor, screen)
  }

  showVisitor(visitor: Visitor, player: Player, cursor: Point, screen: Size): void {
    const { brings } = visitor
    const plan = forecastVisitor(player, visitor)
    if (brings.type === 'protein') {
      setText(this.name, texts.proteinOf(brings.chain.length))
      this.name.style.color = theme.joy.gold
      setText(this.gives, texts.card.visitor.protein)
    } else {
      const { name, gives } = texts.organelles[brings.organelle.kind]
      setText(this.name, name)
      this.name.style.color = theme.organelle.kinds[brings.organelle.kind]
      setText(this.gives, `${gives}. ${texts.card.visitor.organelle}`)
    }
    const isPlan = typeof plan === 'object'
    setText(this.result, isPlan ? visitorPlan(visitor, player, plan.price) : texts.noFit[plan])
    setText(this.chance, isPlan && plan.isEnough ? texts.chance(plan.chance) : '')
    const poor = isPlan && !plan.isEnough
    setText(
      this.note,
      !isPlan ? '' : poor ? texts.acidPoor(visitorNeeds(visitor, plan.price)) : texts.card.halfBack,
    )
    this.place(cursor, screen)
  }

  showMolecule(one: WaterMolecule, player: Player, cursor: Point, screen: Size): void {
    const words = texts.card.molecule
    const { name, formula } = one.molecule
    setText(this.name, `${name} · ${formula}`)
    this.name.style.color = theme.meeting.colour
    setText(this.gives, words.power(Math.floor(energyOf(one)), Math.floor(powerOf(player))))
    const isFull = isAminoAcid(player)
    const graze = isFull && forecastGrazing(player, one)
    if (graze) {
      const { apart, out } = texts.card.graze
      const thrown = one.molecule.atoms.filter((kind) => !graze.taken.includes(kind))
      setText(this.gives, apart(countAtoms(graze.taken), graze.energy))
      setText(this.result, '')
      setText(this.chance, texts.chance(graze.chance))
      setText(this.note, thrown.length > 0 ? out(countAtoms(thrown)) : '')
      return this.place(cursor, screen)
    }
    const absorbs = !isFull && canAbsorb(player, one)
    setText(this.result, isFull ? words.full : words.meeting)
    setText(this.chance, absorbs ? texts.chance(helped(player, MEETING.absorb.chance)) : '')
    setText(this.note, absorbs ? words.absorb : '')
    this.place(cursor, screen)
  }

  showAtom(atom: Atom, player: Player, cursor: Point, screen: Size): void {
    const plan = forecast(player, atom.kind, atom.luck)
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
      const graze = forecastGrazing(player, atom)
      const isFull = stageOf(player.molecule) === 'aminoAcid'
      const no =
        player.organelles.length > 0 ? texts.notEaten : isFull ? texts.full : texts.noPlace(atom.kind)
      if (graze) setText(this.gives, words.graze.atom(graze.energy))
      else if (player.organelles.length > 0) setText(this.gives, '')
      setText(this.result, graze ? '' : no)
      setText(this.chance, graze ? texts.chance(graze.chance) : '')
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

/** Hydrogen 5, oxygen 2: as short as in a formula. */
export function countAtoms(atoms: readonly AtomKind[]): string {
  const count = (kind: AtomKind): number => atoms.filter((one) => one === kind).length
  return [...new Set(atoms)].map((kind) => (count(kind) > 1 ? `${kind} × ${count(kind)}` : kind)).join(', ')
}

/** One cell, or some of them together. */
export const preyTitle = ({ cells, isOwn }: PreyPlan): string =>
  cells > 1 ? texts.prey.more(cells, isOwn) : isOwn ? texts.prey.own : texts.prey.other

/** What a win over this organism does. */
function winOver({ kind }: Traveller): string {
  const { names, winPulls } = texts.evolution
  const way = kind.type === 'organism' ? wayOfColour(kind.organelles) : null
  return way ? winPulls(names[way]) : ''
}

/** What the player can do about a guest now. */
export function guestNote({ mood, isOwn, rest }: Guest): string {
  const { comes, push, again, rests, leaves, holds } = texts.guest
  if (mood === 'leaves') return leaves
  if (mood === 'holds') return holds
  if (isOwn) return push
  return mood === 'comes' ? comes : rest > 0 ? rests : again
}

/** What the player gets for the price. */
export function visitorPlan({ brings }: Visitor, player: Player, price: number): string {
  if (brings.type === 'organelle') return texts.organellePlan(price)
  return texts.proteinPlan(takenFrom(brings.chain, player).length, price)
}

/** The least energy for a try. */
export const visitorNeeds = ({ brings }: Visitor, price: number): number =>
  brings.type === 'organelle' ? price : enoughFor(price)

function noteFor(atom: Atom, player: Player, price: number): string {
  const { inPair, first, hopeless, halfBack } = texts.card
  if (atom.pair || atom.held) return inPair
  if (!player.hasTried) return first
  return player.energy < price * JOINING.enoughEnergy ? hopeless : halfBack
}

/** Which mutations this food brings closer. */
function feedsOf(atoms: readonly AtomKind[]): string {
  if (atoms.length === 0) return ''
  const pulls = pullsOf(atoms)
  const { pulls: words, names } = texts.evolution
  const most = Math.max(...Object.values(pulls))
  // In a mixed meal no way is strong: then the strongest ones are shown.
  const strong = WAYS.filter((way) => pulls[way] >= Math.min(0.3, most - 0.01)).sort(
    (a, b) => pulls[b] - pulls[a],
  )
  return words(strong.map((way) => names[way]))
}
